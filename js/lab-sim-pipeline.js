// ===================================================================
// 가상 랩 엔진 — 스트림 파이프라인 랩
//   js/lab-sim-pipeline.js
//
// DOM 을 모른다. node 에서 require 되어 scripts/test-lab-sim-pipeline.js 가
// 시험한다. 화면은 따로 있고, 이 파일은 브라우저 안에서 백엔드 대신 답한다.
// 앞쪽은 순수 함수다 — 파티션 계산, 이벤트 한 건의 집계 규칙, 파이썬과 같은
// 반올림과 float 표기, 파이썬과 같은 JSON 읽기와 값 표기, 추천 점수,
// 고정 난수, 토큰 서명에 쓰는 SHA-256 과 HMAC.
// 뒤쪽은 그 위의 엔진이다 — 상수와 예제, 피처 Redis, Kafka 로그, 처리기,
// 시계, Flink 가상 모델, 요청 검사, 서킷 브레이커, 추천, 게이트웨이, 토큰 인증, 경로,
// 저장과 되살리기.
// 추천 점수의 가중치는 js/lab-model-pipeline.js 에 있다. node 에서는 require 로,
// 브라우저에서는 먼저 읽은 그 파일의 LAB_MODEL_PIPELINE 으로 받는다.
// ===================================================================
(function (root, factory) {
  const node = typeof module === 'object' && module.exports;
  const api = factory(node ? require('./lab-model-pipeline.js') : root.LAB_MODEL_PIPELINE);
  if (node) module.exports = api;
  else root.LabSimPipeline = api;
})(typeof self !== 'undefined' ? self : globalThis, function (MODEL) {
  'use strict';

  // ---- 파티션 ----------------------------------------------------
  // 메시지 키를 UTF-8 바이트로 보고 murmur2 해시를 낸다. 시드와 상수는
  // 카프카 클라이언트의 기본 파티셔너와 같다.
  const SEED = 0x9747b28c;
  const M = 0x5bd1e995;

  function utf8(str) {
    return Array.from(new TextEncoder().encode(String(str)));
  }

  function murmur2(str) {
    const data = utf8(str);
    const len = data.length;
    let h = (SEED ^ len) >>> 0;
    const body = len & ~3;
    for (let i = 0; i < body; i += 4) {
      let k = (data[i] | (data[i + 1] << 8) | (data[i + 2] << 16) | (data[i + 3] << 24)) >>> 0;
      k = Math.imul(k, M) >>> 0;
      k = (k ^ (k >>> 24)) >>> 0;
      k = Math.imul(k, M) >>> 0;
      h = Math.imul(h, M) >>> 0;
      h = (h ^ k) >>> 0;
    }
    const rest = len & 3;
    if (rest === 3) h = (h ^ (data[body + 2] << 16)) >>> 0;
    if (rest >= 2) h = (h ^ (data[body + 1] << 8)) >>> 0;
    if (rest >= 1) {
      h = (h ^ data[body]) >>> 0;
      h = Math.imul(h, M) >>> 0;
    }
    h = (h ^ (h >>> 13)) >>> 0;
    h = Math.imul(h, M) >>> 0;
    h = (h ^ (h >>> 15)) >>> 0;
    return h;
  }

  function partitionOf(key, n) {
    return (murmur2(key) & 0x7fffffff) % (n === undefined ? 4 : n);
  }

  // ---- 집계 규칙 -------------------------------------------------
  // (사용자, 영상)마다 상태를 하나 들고, 이벤트가 올 때마다 한 건씩 적용한다.
  const EMPTY = { playtime_sec: 0, completed: 0, open_play_ts: null, last_ts: null, events: 0 };

  // 새 상태와 { added, note }를 돌려준다. 받은 상태는 고치지 않는다.
  function applyRule(state, action, ts) {
    const s = Object.assign({}, state || EMPTY);
    let added = 0;
    let note;
    if (action === 'START') {
      s.open_play_ts = null;
      note = 'start';
    } else if (action === 'PLAY') {
      if (s.open_play_ts === null) {
        s.open_play_ts = ts;
        note = 'open';
      } else {
        note = 'already_open';
      }
    } else if (action === 'PAUSE' || action === 'END') {
      const start = s.open_play_ts;
      if (start !== null && ts >= start) {
        added = ts - start;
        s.playtime_sec += added;
        note = 'close';
      } else {
        note = 'no_open_play';
      }
      s.open_play_ts = null;
      if (action === 'END') s.completed = 1;
    } else {
      note = 'unknown_action';
    }
    s.last_ts = ts;
    s.events += 1;
    return [s, { added: added, note: note }];
  }

  // ---- 파이썬식 숫자 -----------------------------------------------
  // round(x, nd): 이진 값의 정확한 십진 전개를 보고 정확히 절반일 때만 짝수 쪽으로 보낸다.
  function pyRound(x, nd) {
    if (!isFinite(x)) return x;
    const neg = x < 0;
    const parts = Math.abs(x).toFixed(100).split('.');
    const keep = BigInt(parts[0] + parts[1].slice(0, nd));
    const tail = parts[1].slice(nd);
    const half = '5' + '0'.repeat(tail.length - 1);
    let up = false;
    if (tail > half) up = true;
    else if (tail === half) up = keep % 2n === 1n;
    const n = (up ? keep + 1n : keep).toString().padStart(nd + 1, '0');
    const text = nd > 0 ? n.slice(0, n.length - nd) + '.' + n.slice(n.length - nd) : n;
    const out = Number(text);
    return neg ? -out : out;
  }

  // 파이썬이 float 를 찍는 모양: 정수값이면 소수점 아래 0 하나를 붙인다.
  function pyNum(x) {
    return Number.isInteger(x) ? x + '.0' : String(x);
  }

  // 0 보다 큰 유한한 수를 파이썬 format(x, 'g') 의 모양으로 쓴다. 유효 숫자 6자리로 반올림하고, 지수가 -4 이상 6 미만이면
  // 소수로, 아니면 1e+06 꼴로 쓰며 끝의 0 은 지운다. 반올림은 JS 의 toExponential 을 따르므로 일곱째 자리가 딱 절반인 값은
  // 파이썬(짝수 쪽)과 다를 수 있다.
  function pyG(x) {
    const strip = (s) => (s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s);
    const [mant, e] = x.toExponential(5).split('e'), exp = Number(e);
    if (exp >= -4 && exp < 6) return strip(x.toFixed(5 - exp));
    return strip(mant) + 'e' + (exp < 0 ? '-' : '+') + String(Math.abs(exp)).padStart(2, '0');
  }

  // ---- 파이썬식 JSON 읽기 ----------------------------------------------
  // 처리기가 Kafka 의 날것 메시지를 읽는 json.loads 다. 읽으면 { ok: 값, type: 파이썬 자료형 이름 },
  // 못 읽으면 파이썬 3.12 와 같은 오류 문장 { err: 'Expecting value: line 1 column 1 (char 0)' } 을 돌려준다.
  // 위치는 파이썬처럼 코드 포인트로 센다. 객체는 프로토타입이 없는 객체에 담는다.
  // 객체와 배열이 이보다 깊게 겹치면 재귀 한도의 문장으로 멈춘다. 파이썬의 한도는 그쪽 설정을 따르므로 가상 랩은 1000 으로 둔다.
  const JSON_DEPTH = 1000;

  function JsonStop(msg, pos) {
    this.msg = msg;
    this.pos = pos;
  }

  function pyLoads(text) {
    const s = Array.from(String(text)), n = s.length;
    const stop = (msg, pos) => { throw new JsonStop(msg, pos); };
    const ws = (i) => { while (i < n && (s[i] === ' ' || s[i] === '\t' || s[i] === '\n' || s[i] === '\r')) i++; return i; };
    const digit = (c) => c !== undefined && c >= '0' && c <= '9';
    const word = (i, w) => s.slice(i, i + w.length).join('') === w;
    const hex4 = (i) => { const h = s.slice(i, i + 4).join(''); return /^[0-9a-fA-F]{4}$/.test(h) ? parseInt(h, 16) : -1; };
    const ESC = { '"': '"', '\\': '\\', '/': '/', b: '\b', f: '\f', n: '\n', r: '\r', t: '\t' };
    let depth = 0;

    // i 는 여는 따옴표 다음 자리다. [글자, 닫는 따옴표 다음 자리] 를 돌려준다.
    function str(i) {
      const begin = i - 1;
      let out = '';
      for (;;) {
        let j = i;
        while (j < n && s[j] !== '"' && s[j] !== '\\') {
          if (s[j].codePointAt(0) <= 0x1f) stop('Invalid control character at', j);
          j++;
        }
        if (j >= n || j + 1 === n && s[j] === '\\') stop('Unterminated string starting at', begin);
        out += s.slice(i, j).join('');
        if (s[j] === '"') return [out, j + 1];
        const c = s[j + 1];   // j 는 역슬래시 자리다
        if (c !== 'u') {
          if (!has(ESC, c)) stop('Invalid \\escape', j);
          out += ESC[c];
          i = j + 2;
          continue;
        }
        let u = j + 6 >= n ? -1 : hex4(j + 2);
        if (u < 0) stop('Invalid \\uXXXX escape', j + 1);
        i = j + 6;
        if (u >= 0xd800 && u <= 0xdbff && i + 6 < n && s[i] === '\\' && s[i + 1] === 'u') {
          const low = hex4(i + 2);
          if (low < 0) stop('Invalid \\uXXXX escape', i + 1);
          if (low >= 0xdc00 && low <= 0xdfff) {
            u = 0x10000 + ((u - 0xd800) << 10) + (low - 0xdc00);
            i += 6;
          }
        }
        out += String.fromCodePoint(u);
      }
    }

    // [값, 다음 자리, 숫자면 float 인가] 를 돌려준다
    function value(i) {
      const c = s[i];
      if (c === '"') return str(i + 1);
      if (c === '{' || c === '[') {
        if (++depth > JSON_DEPTH) stop(`maximum recursion depth exceeded while decoding a JSON ${c === '{' ? 'object' : 'array'} from a unicode string`, null);
        const out = c === '{' ? obj(i + 1) : arr(i + 1);
        depth -= 1;
        return out;
      }
      if (c === 'n' && word(i, 'null')) return [null, i + 4];
      if (c === 't' && word(i, 'true')) return [true, i + 4];
      if (c === 'f' && word(i, 'false')) return [false, i + 5];
      if (c === 'N' && word(i, 'NaN')) return [NaN, i + 3, true];
      if (c === 'I' && word(i, 'Infinity')) return [Infinity, i + 8, true];
      if (c === '-' && word(i, '-Infinity')) return [-Infinity, i + 9, true];
      let j = s[i] === '-' ? i + 1 : i;
      if (s[j] === '0') j += 1;
      else if (digit(s[j])) { while (digit(s[j])) j++; }
      else stop('Expecting value', i);
      let float = false;
      if (s[j] === '.' && digit(s[j + 1])) {
        float = true;
        j += 2;
        while (digit(s[j])) j++;
      }
      if (s[j] === 'e' || s[j] === 'E') {
        let k = j + 1;
        if (s[k] === '-' || s[k] === '+') k++;
        if (digit(s[k])) {
          float = true;
          while (digit(s[k])) k++;
          j = k;
        }
      }
      return [Number(s.slice(i, j).join('')), j, float];
    }

    function obj(i) {
      const out = dict();
      i = ws(i);
      if (s[i] === '}') return [out, i + 1];
      for (;;) {
        if (s[i] !== '"') stop('Expecting property name enclosed in double quotes', i);
        const [key, afterKey] = str(i + 1);
        i = ws(afterKey);
        if (s[i] !== ':') stop("Expecting ':' delimiter", i);
        const [v, end] = value(ws(i + 1));
        out[key] = v;
        i = ws(end);
        if (s[i] === '}') return [out, i + 1];
        if (s[i] !== ',') stop("Expecting ',' delimiter", i);
        i = ws(i + 1);
      }
    }

    function arr(i) {
      const out = [];
      i = ws(i);
      if (s[i] === ']') return [out, i + 1];
      for (;;) {
        const [v, end] = value(i);
        out.push(v);
        i = ws(end);
        if (s[i] === ']') return [out, i + 1];
        if (s[i] !== ',') stop("Expecting ',' delimiter", i);
        i = ws(i + 1);
      }
    }

    try {
      if (s[0] === '\ufeff') stop('Unexpected UTF-8 BOM (decode using utf-8-sig)', 0);
      const [v, end, float] = value(ws(0));
      const after = ws(end);
      if (after !== n) stop('Extra data', after);
      const type = v === null ? 'NoneType' : typeof v === 'boolean' ? 'bool' : typeof v === 'number' ? (float ? 'float' : 'int')
        : typeof v === 'string' ? 'str' : Array.isArray(v) ? 'list' : 'dict';
      return { ok: v, type: type };
    } catch (err) {
      if (!(err instanceof JsonStop)) throw err;
      if (err.pos === null) return { err: err.msg };
      const before = s.slice(0, err.pos);
      const line = before.filter((c) => c === '\n').length + 1;
      return { err: `${err.msg}: line ${line} column ${err.pos - before.lastIndexOf('\n')} (char ${err.pos})` };
    }
  }

  // 파이썬 int(x) 가 받는 값이면 정수, 아니면 null 이다. 글자는 앞뒤 공백과 숫자 사이 밑줄을 받는다.
  function pyInt(x) {
    if (typeof x === 'boolean') return x ? 1 : 0;
    if (typeof x === 'number') return Number.isFinite(x) ? Math.trunc(x) : null;
    if (typeof x === 'string' && /^\s*[+-]?\d+(?:_\d+)*\s*$/.test(x)) return parseInt(x.replace(/_/g, ''), 10);
    return null;
  }

  // 파이썬 repr 의 모양이다. 글자는 작은따옴표로 감싸고, 작은따옴표만 들어 있으면 큰따옴표로 감싼다.
  // 화면에 찍히지 않는 글자(제어 문자, 줄 구분 문자, 공백이 아닌 빈칸 등)는 \x, \u, \U 로 적는다.
  const NOT_PRINTABLE = /[\p{Cc}\p{Cf}\p{Cs}\p{Co}\p{Cn}\p{Zl}\p{Zp}\p{Zs}]/u;

  function pyRepr(x) {
    if (x === null || x === undefined) return 'None';
    if (typeof x === 'boolean') return x ? 'True' : 'False';
    if (typeof x === 'number') return Number.isNaN(x) ? 'nan' : x === Infinity ? 'inf' : x === -Infinity ? '-inf' : String(x);
    if (Array.isArray(x)) return '[' + x.map(pyRepr).join(', ') + ']';
    if (typeof x !== 'string') return '{' + Object.keys(x).map((k) => pyRepr(k) + ': ' + pyRepr(x[k])).join(', ') + '}';
    const q = x.includes("'") && !x.includes('"') ? '"' : "'";
    let out = '';
    for (const ch of x) {
      const c = ch.codePointAt(0);
      if (ch === q || ch === '\\') out += '\\' + ch;
      else if (ch === '\n') out += '\\n';
      else if (ch === '\r') out += '\\r';
      else if (ch === '\t') out += '\\t';
      else if (ch !== ' ' && NOT_PRINTABLE.test(ch)) out += c < 0x100 ? '\\x' + c.toString(16).padStart(2, '0') : c < 0x10000 ? '\\u' + c.toString(16).padStart(4, '0') : '\\U' + c.toString(16).padStart(8, '0');
      else out += ch;
    }
    return q + out + q;
  }

  // 코드 포인트로 앞 n 자를 자른다(파이썬의 s[:n])
  function pyCut(text, n) {
    return Array.from(String(text)).slice(0, n).join('');
  }

  // 파이썬 float 의 repr 이다. 정수 값이면 .0 을 붙이고, 1e-4 보다 작거나 1e16 이상이면 1e-05 꼴로 쓴다.
  function pyFloat(x) {
    if (Object.is(x, -0)) return '-0.0';
    const a = Math.abs(x);
    if (a !== 0 && (a < 1e-4 || a >= 1e16)) {
      const [mant, e] = x.toExponential().split('e'), exp = Number(e);
      return mant + 'e' + (exp < 0 ? '-' : '+') + String(Math.abs(exp)).padStart(2, '0');
    }
    const s = String(x);
    return /[.e]/.test(s) ? s : s + '.0';
  }

  // ---- 추천 점수 -------------------------------------------------------
  // score(model, x) 는 x(길이 6)에 w1(6 x 256), w2(256 x 128), w3(128)을 차례로 곱한다. 앞의 두 층 뒤에는 relu, 끝에는
  // sigmoid 를 두고, 곱셈과 덧셈 결과마다 Math.fround 를 불러 float32 값으로 둔다. 가중치 파일에 편향 칸이 없어 더하는 값도 없다.
  // 덧셈 차례가 numpy 와 같다는 보장은 없어서 마지막 비트가 다를 수 있고, pyRound(…, 4) 를 거친 값만 같다고 본다.
  const WEIGHTS = new WeakMap();   // 가중치 파일 객체마다 한 번만 base64 를 푼다

  function floatsOf(text) {
    const bin = typeof atob === 'function' ? atob(text) : Buffer.from(text, 'base64').toString('binary');
    const view = new DataView(new ArrayBuffer(bin.length));
    for (let i = 0; i < bin.length; i++) view.setUint8(i, bin.charCodeAt(i));
    const out = new Float32Array(bin.length / 4);
    for (let i = 0; i < out.length; i++) out[i] = view.getFloat32(i * 4, true);
    return out;
  }

  function weightsOf(model) {
    let w = WEIGHTS.get(model);
    if (!w) {
      w = { w1: floatsOf(model.w1), w2: floatsOf(model.w2), w3: floatsOf(model.w3) };
      WEIGHTS.set(model, w);
    }
    return w;
  }

  // user 의 completion_rate, avg_playtime / 3600, n_videos / 20 과 video 의 log1p(total_playtime) / 15, viewers / 100,
  // completion_rate 를 차례로 담은 길이 6 의 배열을 낸다. 1 을 넘는 나눗셈은 1 로 자르고, 없는 키는 0 으로 보며, 값마다 Math.fround 를 거친다.
  function featurize(user, video) {
    const u = user || {}, v = video || {}, num = (o, k) => Number(o[k] || 0);
    return [
      num(u, 'completion_rate'), Math.min(num(u, 'avg_playtime') / 3600, 1), Math.min(num(u, 'n_videos') / 20, 1),
      Math.log1p(num(v, 'total_playtime')) / 15, Math.min(num(v, 'viewers') / 100, 1), num(v, 'completion_rate'),
    ].map(Math.fround);
  }

  // 돌려주는 값은 sigmoid 출력을 pyRound(…, 4) 한 수다.
  function score(model, x) {
    const { w1, w2, w3 } = weightsOf(model), f = Math.fround;
    const n1 = w1.length / 6, n2 = w3.length, h1 = new Float32Array(n1), h2 = new Float32Array(n2);
    for (let j = 0; j < n1; j++) {
      let acc = 0;
      for (let i = 0; i < 6; i++) acc = f(acc + f(f(x[i]) * w1[i * n1 + j]));
      h1[j] = acc > 0 ? acc : 0;
    }
    for (let k = 0; k < n2; k++) {
      let acc = 0;
      for (let j = 0; j < n1; j++) acc = f(acc + f(h1[j] * w2[j * n2 + k]));
      h2[k] = acc > 0 ? acc : 0;
    }
    let z = 0;
    for (let k = 0; k < n2; k++) z = f(z + f(h2[k] * w3[k]));
    return pyRound(f(1 / f(1 + f(Math.exp(-z)))), 4);
  }

  // ---- 고정 난수 -------------------------------------------------------
  // zlib.crc32 와 같다. 이름에서 정해지는 성향 값에 쓴다.
  let CRC_TABLE = null;

  function crc32(str) {
    if (!CRC_TABLE) {
      CRC_TABLE = [];
      for (let i = 0; i < 256; i++) {
        let c = i;
        for (let k = 0; k < 8; k++) c = c & 1 ? (0xedb88320 ^ (c >>> 1)) >>> 0 : c >>> 1;
        CRC_TABLE.push(c >>> 0);
      }
    }
    let crc = 0xffffffff;
    for (const b of utf8(str)) crc = (CRC_TABLE[(crc ^ b) & 0xff] ^ (crc >>> 8)) >>> 0;
    return (crc ^ 0xffffffff) >>> 0;
  }

  // 씨앗이 정해진 난수열(mulberry32)이다. 0 이상 1 미만을 돌려주는 함수를 낸다.
  function seeded(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---- SHA-256 과 HMAC -------------------------------------------------
  // 토큰 서명(HS256)에 쓴다. 바이트 배열(Array 나 Uint8Array)을 받아 32바이트 Uint8Array 를 돌려준다. 외부 스크립트 없이
  // 브라우저와 node 에서 같은 값을 내도록 엔진 안에 둔다. 시험이 node 의 crypto 와 맞대 본다.
  const SHA_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const SHA_H0 = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];

  function sha256(bytes) {
    const n = bytes.length, size = Math.ceil((n + 9) / 64) * 64;
    const m = new Uint8Array(size), dv = new DataView(m.buffer);
    m.set(bytes);
    m[n] = 0x80;
    dv.setUint32(size - 8, Math.floor(n / 0x20000000));   // 메시지 길이(비트)의 위 32비트
    dv.setUint32(size - 4, (n * 8) >>> 0);
    const h = SHA_H0.slice(), w = new Uint32Array(64);
    const rotr = (x, k) => (x >>> k) | (x << (32 - k));
    for (let at = 0; at < size; at += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(at + i * 4);
      for (let i = 16; i < 64; i++) {
        const x = w[i - 15], y = w[i - 2];
        w[i] = w[i - 16] + (rotr(x, 7) ^ rotr(x, 18) ^ (x >>> 3)) + w[i - 7] + (rotr(y, 17) ^ rotr(y, 19) ^ (y >>> 10));
      }
      let [a, b, c, d, e, f, g, k] = h;
      for (let i = 0; i < 64; i++) {
        const t1 = (k + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + SHA_K[i] + w[i]) >>> 0;
        const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
        k = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      [a, b, c, d, e, f, g, k].forEach((x, i) => { h[i] = (h[i] + x) >>> 0; });
    }
    const out = new Uint8Array(32), ov = new DataView(out.buffer);
    h.forEach((x, i) => ov.setUint32(i * 4, x));
    return out;
  }

  // 블록 크기 64바이트의 HMAC 이다. 열쇠가 64바이트보다 길면 해시를 열쇠로 쓴다.
  function hmacSha256(key, msg) {
    const k = Array.from(key.length > 64 ? sha256(key) : key);
    while (k.length < 64) k.push(0);
    const inner = sha256(k.map((x) => x ^ 0x36).concat(Array.from(msg)));
    return sha256(k.map((x) => x ^ 0x5c).concat(Array.from(inner)));
  }

  // 끝의 = 를 뺀 URL 안전 base64 다. 읽을 때 알파벳 밖의 글자가 있으면 null 이다.
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

  function b64url(bytes) {
    let out = '';
    for (let i = 0; i < bytes.length; i += 3) {
      const x = (bytes[i] << 16) | ((i + 1 < bytes.length ? bytes[i + 1] : 0) << 8) | (i + 2 < bytes.length ? bytes[i + 2] : 0);
      out += B64[(x >> 18) & 63] + B64[(x >> 12) & 63] + (i + 1 < bytes.length ? B64[(x >> 6) & 63] : '') + (i + 2 < bytes.length ? B64[x & 63] : '');
    }
    return out;
  }

  function b64urlBytes(text) {
    const out = [];
    let acc = 0, bits = 0;
    for (const c of String(text)) {
      const v = B64.indexOf(c);
      if (v < 0) return null;
      acc = ((acc << 6) | v) & 0xffff;
      bits += 6;
      if (bits >= 8) {
        bits -= 8;
        out.push((acc >> bits) & 0xff);
      }
    }
    return out;
  }

  // =================================================================
  // 엔진
  // 시계는 advance 로만 간다. 정수 밀리초로 세고 0.25초 경계마다 처리기를
  // 한 바퀴 돌린다. 무작위 값, 지금 시각, 타이머를 쓰지 않는다. 나중에 할 일은
  // 상태에 예약해 두고 시계가 그 시각에 닿으면 한다.
  // =================================================================

  // ---- 상수 --------------------------------------------------------
  const VERSION = 5;
  const TOPIC = 'play_events';
  const DLQ_TOPIC = 'play_events_dlq';
  const GROUP_ID = 'playtime-agg';
  const FLINK_GROUP_ID = 'flink-agg';
  const INSTANCE = 'processor';
  const INSTANCE_2 = 'processor-2';   // 12번 실험이 더하는 둘째 처리기. 원본의 컨테이너 이름은 cp-processor-2 이고 처리기 이름은 이 값이다
  const N_PARTS = 4;
  const ACTIONS = ['START', 'PLAY', 'PAUSE', 'END'];
  const TICK_MS = 250;          // 처리기 한 바퀴
  // 파티션마다 들고 있는 최근 메시지 수다. 고정 1000건(5번 실험)이 어느 파티션에서도 잘리지 않는 가장 작은
  // 100의 배수에 100을 더했다(가장 많이 가는 파티션이 312건이라 400 + 100). 재처리(7번)는 이만큼 남은 메시지로 집계를
  // 다시 만든다.
  const LOG_KEEP = 500;
  const MAX_POLL = 500;         // 한 바퀴에 처리기 한 대가 Kafka 에서 받는 메시지 수의 한도
  const DLQ_KEEP = 100;         // DLQ 토픽에서 들고 있는 최근 메시지 수. 끝 오프셋은 모두 센다
  const DONE_KEEP = 20;         // 예약한 일을 보낸 기록(done)에 두는 최근 건수
  const RECENT_DLQ_KEEP = 20;   // recent:dlq 리스트의 길이
  const REBALANCE_MS = 3000;    // 처리기가 합류하거나 빠질 때 파티션을 다시 나누는 동안 읽기가 서는 시간
  const HEARTBEAT_TTL_SEC = 10; // 처리기 심장박동 키는 이 시간 동안 다시 쓰지 않으면 사라진다
  const DEDUPE_TTL_SEC = 300;
  const TAG_CHARS = 'abcdefghjkmnpqrstuvwxyz23456789';   // 시나리오 사용자 이름 뒤에 붙는 네 글자의 글자 표
  const FLOOD_SEED = 1000;      // 고정 1000건의 난수 씨앗. 누를 때마다 이 씨앗에서 다시 시작한다
  const RAW_DEFAULT = '{"user_id": "x", "video_id": "v1", "action": "PLAY", "ts": "abc"}';   // /events/raw 의 본문 기본값
  const CACHE_PREFIXES = ['cache:', 'gw:quota:'];   // 이 이름으로 시작하는 키는 캐시 Redis 에 있다
  const REPLAY_CLEAR_PREFIXES = ['feat:', 'viewers:', 'dedupe:', 'cache:', 'idx:'];   // 재처리가 지우는 집계 키
  const POPULAR_EVERY_SEC = 5;  // 폴백용 인기순 목록을 새로 채우는 간격
  const CTL_PROC_DEFAULTS = { paused: '0', replay: '0', hold_sec: '2', delay_ms: '0' };
  const CTL_API_DEFAULTS = {
    slow_ms: '0', feature_timeout_ms: '200', cache_ttl_sec: '30', model_backend: 'numpy',
    rate_limit_rps: '0', rate_limit_burst: '5', quota_per_min: '0', max_body_kb: '64', model_fail: '0',
    bulkhead_client: '0', model_pool: '0', coalesce_ms: '0',
    history_timeout_ms: '0', history_retries: '0', history_slow_ms: '0', history_slow_once: '0',
    model_target: 'code', candidate_source: 'popular',
  };
  // 토픽 설정 표다. 값은 브로커 기본값이고 이 랩은 브로커가 하나라 복제본과 ISR 이 늘 [1] 이다.
  const TOPIC_CONFIG = [
    ['retention.ms', '604800000', '보관 기간', '이 시간이 지난 메시지는 읽었든 안 읽었든 지우며 604800000ms는 7일입니다'],
    ['retention.bytes', '-1', '보관 크기', '-1은 크기 제한이 없다는 뜻이며 이때는 기간으로만 지웁니다'],
    ['cleanup.policy', 'delete', '정리 방식', 'delete는 오래된 것을 지우고 compact는 키마다 마지막 값만 남기며 상태 토픽에 씁니다'],
    ['segment.bytes', '1073741824', '세그먼트 크기', '파티션은 이 크기의 파일(세그먼트) 단위로 디스크에 쌓이며 1073741824는 1GB입니다'],
    ['segment.ms', '604800000', '세그먼트 시간', '크기가 안 차도 이 시간이 지나면 새 파일로 넘어갑니다'],
    ['min.insync.replicas', '1', '최소 동기 복제 수', 'acks=all로 보낼 때는 이 수만큼 복제본이 받아야 성공하며 이 랩은 브로커가 하나라 1이고 운영에서는 보통 2입니다'],
    ['max.message.bytes', '1048588', '메시지 최대 크기', '이 값(약 1MB)보다 큰 메시지는 거절합니다'],
    ['message.timestamp.type', 'CreateTime', '시각 기준', 'CreateTime은 프로듀서가 찍은 시각이고 LogAppendTime은 브로커가 받은 시각입니다'],
    ['compression.type', 'producer', '압축', 'producer는 프로듀서의 압축 설정을 그대로 둡니다'],
  ];
  // 원본 랩의 터미널에서 Kafka 도구를 부르는 앞부분이다. 토픽 설명과 메시지 읽기 명령이 같이 쓴다.
  const KAFKA_CLI = (tool) => `podman exec cp-kafka /opt/kafka/bin/${tool} --bootstrap-server localhost:29092`;
  const TOPIC_COMMAND = `${KAFKA_CLI('kafka-topics.sh')} --describe --topic ${TOPIC}`;
  const GW_GUARDED = ['/features', '/recommend', '/secure', '/events'];
  const QUOTA_TTL_SEC = 120;    // 분 단위 쿼터 카운터 키(gw:quota:<호출자>:<분>)의 수명
  const NOISY_MAX = 2000;       // 폭주 한 번에 보내는 피처 조회 수의 상한
  const NOISY_PAIRS = 50;       // 폭주가 돌아가며 부르는 시청 기록 쌍의 수
  // 토큰 서명 열쇠는 블로그 판만의 상수다. 페이지에 그대로 실리는 값이라 비밀이 아니다.
  const JWT_KEY = 'virtual-lab-hs256-key';
  const JWT_HEAD = { alg: 'HS256', typ: 'JWT' };
  const SVC_TOKEN_SEC = 3600;   // 서비스 토큰의 수명
  const SVC_RENEW_SEC = 60;     // 서비스 토큰의 남은 시간이 이보다 적으면 새로 만든다
  // API 상자가 세지 않는 경로다. 원본 서버의 지연 미들웨어가 요청 수에 넣지 않는 상태 조회 경로와 같다.
  const NOISE_PATHS = ['/state', '/health', '/scenarios', '/favicon.ico', '/inspect/redis/overview', '/latency/ping', '/latency/work', '/latency/remote',
    '/inspect/kafka/tail', '/inspect/redis/picture', '/trace/status', '/inspect/kafka/topic', '/flink/status',
    '/metrics', '/monitor/alerts', '/monitor/health', '/batch/health', '/batch/runs', '/batch/log', '/inspect/kafka/dlq',
    '/model-api/v0/status', '/model-api/v0/features', '/model-api/v0/model', '/ctr/runs', '/blocks/runs'];
  // 가상 랩만 세지 않는 경로다.
  //   /fallback   실험 페이지가 1초마다 읽는 경로다. 세면 상태가 1초마다 저장되고 다른 탭이 그때마다 상태를 다시 읽는다. 원본은 센다.
  //   /ctl/scale  블로그 판에만 있는 경로다. 원본은 터미널 스크립트로 처리기를 더하므로 API 에 이 요청이 오지 않는다.
  //   /flink/sim-status  블로그 판에만 있는 경로다. 같은 칸을 내는 원본의 /flink/status 를 세지 않는다.
  const LAB_UNCOUNTED_PATHS = ['/fallback', '/ctl/scale', '/flink/sim-status'];
  const REQ_KEEP = 30;    // 저장하는 최근 요청 수
  const REQ_SHOWN = 12;   // /state 가 보이는 최근 요청 수
  // 폴백 모델(numpy 3층 MLP 200-256-128-1)의 가중치 모양이다. float32 라 값 하나가 4바이트다.
  const NUMPY_SHAPES = [[200, 256], [256], [256, 128], [128], [128, 1], [1]];

  const K = {
    userVideo: (u, v) => `feat:user:${u}:video:${v}`,
    video: (v) => `feat:video:${v}`,
    viewers: (v) => `viewers:${v}`,
    userVideos: (u) => `idx:user:${u}`,
    dedupe: (id) => `dedupe:${id}`,
    gwQuota: (client, minute) => `gw:quota:${client}:${minute}`,
    cache: (u) => `cache:recommend:${u}`,
    cacheAnn: (u) => `cache:recommend:${u}:ann`,
    RANK: 'rank:videos',
    HOT: 'hot:keys',
    STAT: 'stat',
    PAIRS: 'idx:pairs',
    VIDEOS: 'idx:videos',
    RECENT_PROCESSED: 'recent:processed',
    RECENT_PRODUCED: 'recent:produced',
    RECENT_DLQ: 'recent:dlq',
    PROC_INFO: 'proc:info',
    CTL_PROC: 'ctl:processor',
    CTL_API: 'ctl:api',
    GW_STAT: 'gw:stat',
    SAMPLE_RUNS: 'meta:sample_runs',
    flFeat: (u, v) => `fl:feat:user:${u}:video:${v}`,
    FL_STAT: 'fl:stat',
    FL_RECENT: 'fl:recent',
    FL_LATE: 'fl:late',
    FL_PAIRS: 'fl:idx:pairs',
    FL_WM: 'fl:wm',
    FL_MAXTS: 'fl:maxts',
    FL_INFO: 'fl:info',
    FL_RUNS: 'meta:flink_runs',
    FL_BASES: 'meta:flink_bases',
  };

  // 처리기 수마다의 컨슈머 그룹 구성원이다. 이름 순서로 적었고, range 배정은 멤버 id 순서로 앞 멤버가 앞 파티션을
  // 받으므로 두 순서가 같다. 멤버 id 의 끝 네 자리와 주소는 고정 값이다.
  const MEMBERS = {
    1: [{ name: INSTANCE, id: '0001', host: '/10.0.0.1', parts: [0, 1, 2, 3] }],
    2: [{ name: INSTANCE, id: '0001', host: '/10.0.0.1', parts: [0, 1] }, { name: INSTANCE_2, id: '0002', host: '/10.0.0.2', parts: [2, 3] }],
  };

  // 1번 실험이 보내는 예제 한 벌과 기대 답이다. 기대 답은 위 집계 규칙으로 계산한 값이다.
  const SAMPLE = {
    events: [
      ['a1', 'c1', 'START', 1750000000], ['a1', 'c1', 'PLAY', 1750000005], ['a1', 'c1', 'PAUSE', 1750000095],
      ['a1', 'c1', 'PLAY', 1750000120], ['a1', 'c1', 'PAUSE', 1750000180], ['a1', 'c1', 'PLAY', 1750000200],
      ['a1', 'c1', 'END', 1750000440],
      ['a2', 'c1', 'START', 1750000030], ['a2', 'c1', 'PLAY', 1750000040], ['a2', 'c1', 'PAUSE', 1750000220],
      ['a3', 'c2', 'START', 1750000010], ['a3', 'c2', 'PLAY', 1750000015], ['a3', 'c2', 'END', 1750000265],
      ['a2', 'c2', 'START', 1750000300], ['a2', 'c2', 'PLAY', 1750000310], ['a2', 'c2', 'END', 1750000400],
    ],
    part1: [['a1', 'c1', 390, true], ['a2', 'c1', 180, false], ['a2', 'c2', 90, true], ['a3', 'c2', 250, true]],
    part2: [['c1', 2, 570, 285.0, 0.5], ['c2', 2, 340, 170.0, 1.0]],
  };

  const SCENARIOS = {
    sample: {
      title: '예제 전송',
      what: '예제 이벤트 16건을 보내고 기대 답 a1 c1 390 True 등과 대조해 검증합니다.',
      watch: 'Redis 피처 표, 검증 결과',
    },
    duplicate: {
      title: '중복 전송',
      what: 'START, PLAY, PAUSE 3건을 보낸 뒤 마지막 PAUSE를 같은 event_id로 두 번 더 보내면 재생 시간은 60초 그대로이고 중복 버림만 2 오릅니다.',
      watch: '처리기 카운터 dup_dropped',
    },
    out_of_order: {
      title: '순서 바꿔 전송',
      what: 'PAUSE를 PLAY보다 먼저 보내면 hold_sec가 0일 때는 재생 시간이 0이 되고 2초일 때는 시각순으로 다시 정렬해 60초가 나옵니다.',
      watch: 'Redis 피처 표, 처리기 reordered',
    },
    late: {
      title: '늦게 도착',
      what: 'START, PLAY, END를 보내고 처리가 끝난 뒤에 그 사이 시각의 PAUSE를 보내면, 이 PAUSE는 이미 지난 시각이라 버려지고 late_dropped가 1 오르며 재생 시간은 90초 그대로입니다.',
      watch: '처리기 카운터 late_dropped',
    },
    flood: {
      title: '1000건 한꺼번에 전송',
      what: '사용자 50명(f00~f49), 영상 10편(m01~m10)의 이벤트 1000건을 한 번에 보내며, 처리기를 느리게(delay_ms) 해 두면 lag가 자라는 것이 보입니다.',
      watch: 'Kafka 파티션 막대, lag',
    },
  };

  // ---- 피처 Redis ----------------------------------------------------
  // st.db 는 키 하나에 값 하나다. 값의 꼴은 자료형마다 하나다.
  //   해시 { h: { 필드: '문자열' } }, 집합 { s: { 원소: 1 } }, 정렬 집합 { z: { 원소: 점수 } },
  //   문자열 { v: '문자열', x: 사라지는 시각(ms) }, 리스트 { l: [값, ...] }(앞이 최근)
  // 사용자가 정한 id 가 원소 이름이 되므로 프로토타입이 없는 객체에 담는다.
  function dict(o) {
    return Object.assign(Object.create(null), o || {});
  }

  function has(o, k) {
    return Object.prototype.hasOwnProperty.call(o, k);
  }

  function slot(st, key, kind) {
    if (!st.db[key]) st.db[key] = kind === 'l' ? { l: [] } : { [kind]: dict() };
    return st.db[key];
  }

  // 시간이 지난 키를 지우고, 남아 있으면 값을 돌려준다.
  function live(st, key) {
    const e = st.db[key];
    if (e && e.x !== undefined && e.x <= st.ms) {
      delete st.db[key];
      return undefined;
    }
    return e;
  }

  function purge(st) {
    for (const key of Object.keys(st.db)) live(st, key);
  }

  function hgetall(st, key) {
    const e = st.db[key];
    return e && e.h ? e.h : dict();
  }

  function hset(st, key, map) {
    Object.assign(slot(st, key, 'h').h, map);
  }

  function hincrby(st, key, field, n) {
    const h = slot(st, key, 'h').h;
    h[field] = String(parseInt(field in h ? h[field] : '0', 10) + n);
  }

  function sadd(st, key, member) {
    slot(st, key, 's').s[member] = 1;
  }

  function smembers(st, key) {
    const e = st.db[key];
    return e && e.s ? Object.keys(e.s) : [];
  }

  function scard(st, key) {
    return smembers(st, key).length;
  }

  function zaddNx(st, key, member, score) {
    const z = slot(st, key, 'z').z;
    if (!(member in z)) z[member] = score;
  }

  function zincrby(st, key, member, n) {
    const z = slot(st, key, 'z').z;
    z[member] = (member in z ? z[member] : 0) + n;
  }

  // 점수가 큰 것부터이고, 점수가 같으면 원소 이름의 역순이다.
  function zrevrange(st, key, start, stop) {
    const e = st.db[key];
    if (!e || !e.z) return [];
    const all = zsorted(e.z);
    return all.slice(start, stop < 0 ? all.length + stop + 1 : stop + 1);
  }

  function zscore(st, key, member) {
    const e = st.db[key];
    return e && e.z && member in e.z ? e.z[member] : null;
  }

  // 0부터 세는 순위다. 점수 순서는 zrevrange 와 같다. 없으면 null 이다.
  function zrevrank(st, key, member) {
    const i = zrevrange(st, key, 0, -1).findIndex((x) => x[0] === member);
    return i < 0 ? null : i;
  }

  function zcard(st, key) {
    const e = st.db[key];
    return e && e.z ? Object.keys(e.z).length : 0;
  }

  // Redis 의 TTL 과 같다. 없는 키는 -2, 수명이 없는 키는 -1, 남은 시간은 반올림한 초다.
  function ttlOf(st, key) {
    const e = live(st, key);
    return e ? ttlOfEntry(st, e) : -2;
  }

  function ttlOfEntry(st, e) {
    return e.x === undefined ? -1 : Math.floor((e.x - st.ms + 500) / 1000);
  }

  // 값 하나의 자료형과 크기(Redis 의 TYPE 과 HLEN, SCARD, ZCARD, LLEN, STRLEN)다. 글자 수는 UTF-8 바이트로 센다.
  function typeOfEntry(e) {
    return e.h ? 'hash' : e.s ? 'set' : e.z ? 'zset' : e.l ? 'list' : 'string';
  }

  function sizeOfEntry(e) {
    const m = e.h || e.s || e.z;
    return m ? Object.keys(m).length : e.l ? e.l.length : utf8(e.v).length;
  }

  // 정렬 집합의 [원소, 점수] 를 점수가 큰 것부터, 점수가 같으면 원소 이름의 역순으로 늘어놓는다.
  function zsorted(z) {
    return Object.keys(z).sort((a, b) => z[b] - z[a] || (a < b ? 1 : a > b ? -1 : 0)).map((m) => [m, z[m]]);
  }

  function storeOf(key) {
    return CACHE_PREFIXES.some((x) => String(key).startsWith(x)) ? 'cache' : 'feat';
  }

  function sismember(st, key, member) {
    const e = st.db[key];
    return Boolean(e && e.s && member in e.s);
  }

  function sget(st, key) {
    const e = live(st, key);
    return e && typeof e.v === 'string' ? e.v : null;
  }

  function setNxEx(st, key, sec) {
    if (live(st, key)) return false;
    st.db[key] = { v: '1', x: st.ms + sec * 1000 };
    return true;
  }

  // Redis 의 INCR 처럼 수명(x)이 있으면 그대로 둔다.
  function incr(st, key) {
    const e = live(st, key), n = parseInt(sget(st, key) || '0', 10) + 1;
    st.db[key] = e && e.x !== undefined ? { v: String(n), x: e.x } : { v: String(n) };
    return n;
  }

  function expire(st, key, sec) {
    const e = live(st, key);
    if (e) e.x = st.ms + sec * 1000;
  }

  // 한 건씩 앞에 넣고 keep 건만 남긴다.
  function lpush(st, key, items, keep) {
    const l = slot(st, key, 'l').l;
    for (const x of items) l.unshift(x);
    if (l.length > keep) l.length = keep;
  }

  function lrange(st, key, start, stop) {
    const e = st.db[key];
    return e && e.l ? e.l.slice(start, stop + 1) : [];
  }

  function readCtl(st, key, defaults) {
    const raw = hgetall(st, key);
    const out = {};
    for (const f of Object.keys(defaults)) out[f] = f in raw ? raw[f] : defaults[f];
    return out;
  }

  // 제어 플래그 값(글자)을 수로 읽는다. 비었거나 수로 읽히지 않으면 dflt 다.
  function ctlFloat(x, dflt) {
    const v = x === undefined || x === null || x === '' ? dflt : parseFloat(x);
    return Number.isFinite(v) ? v : dflt;
  }

  function ctlInt(x, dflt) {
    return Math.trunc(ctlFloat(x, dflt));
  }

  function intsOf(h) {
    const out = {};
    for (const k of Object.keys(h)) out[k] = parseInt(h[k], 10);
    return out;
  }

  // 해시에는 문자열만 든다. 값이 null 인 칸은 빈 문자열로 적는다.
  function stateFromHash(h) {
    if (!h || !Object.keys(h).length) return null;
    const int = (f) => parseInt(f in h ? h[f] : '0', 10);
    const opt = (f) => (f in h && h[f] !== '' ? parseInt(h[f], 10) : null);
    return { playtime_sec: int('playtime_sec'), completed: int('completed'), open_play_ts: opt('open_play_ts'), last_ts: opt('last_ts'), events: int('events') };
  }

  function stateToHash(s) {
    const h = {};
    for (const k of Object.keys(s)) h[k] = s[k] === null ? '' : String(s[k]);
    return h;
  }

  // ---- Kafka 로그 ----------------------------------------------------
  // 파티션마다 { base, log, committed, pos } 를 든다. log[i] 는 오프셋 base + i 의 메시지
  // [키, 값, 보낸 시각(ms)] 이다. 값은 이벤트 객체이고, /events/raw 로 넣은 것은 받은 글자 그대로다.
  // Flink 페이지가 보낸 메시지는 Flink 가 이벤트 시각으로 읽도록 보낸 시각 자리에 이벤트 시각(ts)을 넣는다.
  // begin 은 base, end 는 base + log.length 다.
  // committed 는 처리기 그룹이 커밋한 오프셋, pos 는 처리기가 다음에 받을 오프셋이다.
  function endOf(part) {
    return part.base + part.log.length;
  }

  // 최근 LOG_KEEP 건만 남긴다. 처리기가 아직 받지 않은 메시지는 지우지 않으므로 멈춘 동안에는 그 너머로 쌓인다.
  function trimLog(part) {
    const drop = Math.min(part.log.length - LOG_KEEP, part.pos - part.base);
    if (drop > 0) {
      part.log.splice(0, drop);
      part.base += drop;
    }
  }

  function produce(st, events, eventTime) {
    const sent = [];
    for (const ev of events) {
      const key = String(ev.user_id);
      const p = partitionOf(key, N_PARTS);
      const part = st.parts[p];
      const offset = endOf(part);
      part.log.push([key, ev, eventTime ? ev.ts * 1000 : st.ms]);
      trimLog(part);
      sent.push({ partition: p, offset: offset, key: ev.user_id, event: ev });
    }
    lpush(st, K.RECENT_PRODUCED, sent.slice(-100), 100);
    if (sent.length) st.rev += 1;
    return sent;
  }

  // ---- 예약한 일 ------------------------------------------------------
  // 가상 시계가 at(ms)에 닿으면 advance 가 events 를 Kafka 에 보낸다. 4번 실험의 늦은 이벤트가 이렇게 간다.
  // 예약은 상태(due)에 들어 있어 저장된다. 그래서 요청을 받은 탭이 아니어도, 그 상태를 읽어 온 탭의 시계가 그 시각을 지나면 보내고
  // 어느 탭이 보냈든 한 번만 들어간다. due 는 시각 순서로 놓는다.
  // 번호는 예약할 때의 rev 다. 대역은 처음으로 되돌릴 때도 rev 를 이어 가므로 되돌리기 전의 번호와 겹치지 않는다.
  // fl 이 참이면 Flink 페이지가 보내는 이벤트다. 그 표시(fl: 1)가 붙은 예약은 Flink 가상 모델에도 넣는다.
  function schedule(st, at, events, fl) {
    st.rev += 1;
    const job = { id: st.rev, at: at, events: events };
    if (fl) job.fl = 1;
    let i = st.due.length;
    while (i > 0 && st.due[i - 1].at > at) i -= 1;
    st.due.splice(i, 0, job);
    return job.id;
  }

  // 예약한 일을 보내고 [번호, 보낸 자리([파티션, 오프셋])의 목록]을 done 에 남긴다. 기다리던 요청이 그 자리를 답에 싣는다.
  // 최근 DONE_KEEP 건만 둔다. Flink 페이지의 예약은 보낸 기록을 남기지 않는다. 한 번에 15건까지 예약해 4번 실험의 기록을
  // 밀어내지 않게 하려는 것이고, 기다리던 요청은 보낸 자리를 Kafka 로그에서 찾는다.
  function deliver(st, job) {
    if (job.fl) {
      flinkDeliver(st, job.events);
      return;
    }
    const sent = produce(st, job.events);
    st.done.push([job.id, sent.map((x) => [x.partition, x.offset])]);
    if (st.done.length > DONE_KEEP) st.done.splice(0, st.done.length - DONE_KEEP);
  }

  // 검사 없이 받은 글자를 키의 파티션에 넣는다. 원본도 따로 보내므로 프로듀서 상자의 최근 목록에는 넣지 않는다.
  function produceRaw(st, key, text) {
    const p = partitionOf(key, N_PARTS), part = st.parts[p], offset = endOf(part);
    part.log.push([key, text, st.ms]);
    trimLog(part);
    st.rev += 1;
    return { partition: p, offset: offset };
  }

  // 메시지를 읽는 쪽이 보는 값이다. 글자로 넣은 것은 JSON 으로 읽히면 그 값, 아니면 글자 그대로다.
  function messageValue(v) {
    if (typeof v !== 'string') return Object.assign({}, v);
    const got = pyLoads(v);
    return 'ok' in got ? got.ok : v;
  }

  // 이벤트 한 건을 만든다. event_id 의 끝 네 자리는 엔진 카운터의 16진수다.
  function makeEvent(st, u, v, action, ts) {
    st.nonce += 1;
    const t = Math.trunc(ts);
    return {
      event_id: `${u}-${v}-${t}-${action}-${st.nonce.toString(16).padStart(4, '0')}`,
      user_id: String(u), video_id: String(v), action: action, ts: t, sent_at: st.ms / 1000,
    };
  }

  function kafkaState(st) {
    const rows = st.parts.map((part, p) => {
      const end = endOf(part);
      return { partition: p, begin: part.base, end: end, committed: part.committed, lag: end - part.committed };
    });
    return {
      topic: TOPIC, group: GROUP_ID, partitions: rows,
      lag_total: rows.reduce((a, x) => a + x.lag, 0), end_total: rows.reduce((a, x) => a + x.end, 0),
    };
  }

  // ---- 처리기 --------------------------------------------------------
  // 원본 처리기와 같은 규칙이다. tick 한 번이 처리기 루프 한 번이고, 처리기가 둘이면 대마다 자기 파티션을 돈다.
  //   재처리: 플래그가 켜져 있으면 그 바퀴에는 집계를 지우고 읽는 자리와 커밋을 파티션의 시작으로 되돌리기만 한다.
  //   읽기: 멈춤이 아니면 맡은 파티션마다 pos 부터 끝까지(대마다 합쳐서 MAX_POLL 건까지) 읽는다. 읽지 못하는 메시지는
  //         DLQ 로 보내고 넘어가며, 읽은 것은 버퍼로 옮긴다. 버퍼 한 칸은 [도착 시각(ms), 오프셋, 이벤트]다.
  //         멈춘 동안에도 버퍼는 계속 비운다.
  //   보류: 도착 시각 + hold_sec <= 지금인 칸만 꺼낸다. hold_sec > 0 이면 (ts, 오프셋), 0 이면 오프셋 기준으로 정렬한다.
  //   적용: 파티션을 차례로 돌며 한 건씩 processOne 에 넘긴다. delay_ms 가 0 이면 꺼낸 칸을 그 바퀴에 다 쓰고, 0 보다 크면
  //         건마다 delay_ms 가 든다고 보고 그 바퀴에 들어가는 만큼만 쓴다(20ms 면 한 대가 초당 50건). 남은 칸은 버퍼로 돌아간다.
  //   reordered: 쓴 칸을 오프셋 순으로 볼 때 같은 (사용자, 영상)의 앞선 ts 보다 작은 ts 의 수다. hold_sec > 0 일 때만 더한다.
  //   커밋: 버퍼에 남은 칸이 있으면 그 안의 최소 오프셋, 없으면 이번에 쓴 최대 오프셋 + 1 이다. 버퍼가 비었는데 DLQ 로
  //         보낸 메시지가 그 뒤에 있으면 읽은 자리(pos)까지 커밋한다. 원본은 쓴 칸만 보고 커밋하므로 DLQ 로 보낸 메시지가
  //         파티션의 마지막이면 다음 메시지가 올 때까지 lag 1 이 남는다. 가상 랩은 재처리와 일시정지 실험의 「lag 0」
  //         기다림이 끝나도록 DLQ 로 보낸 메시지도 끝난 것으로 본다.
  //   처리기를 더하거나 뺀 뒤 REBALANCE_MS 동안은 배정이 없어 읽지도 쓰지도 않는다.

  // 날것 메시지를 이벤트로 읽는다. { ev } 또는 읽지 못한 이유 { why } 이고 이유 문장은 원본과 같다.
  function readMessage(raw) {
    let ev;
    if (typeof raw === 'string') {
      const got = pyLoads(raw);
      if ('err' in got) return { why: `JSON이 아닙니다: ${pyCut(got.err, 80)}` };
      if (got.type !== 'dict') return { why: `JSON이지만 객체가 아닙니다: ${got.type}` };
      ev = got.ok;
    } else {
      ev = Object.assign(dict(), raw);
    }
    const missing = ['user_id', 'video_id', 'action', 'ts'].filter((k) => !has(ev, k));
    if (missing.length) return { why: `필드가 빠졌습니다: ${missing.join(', ')}` };
    const ts = pyInt(ev.ts);   // 정렬과 reordered 는 정수 ts 로 센다
    if (ts === null) return { why: `ts가 정수가 아닙니다: ${pyRepr(ev.ts)}` };
    ev.ts = ts;
    if (!has(ev, 'event_id')) ev.event_id = `${ev.user_id}-${ev.video_id}-${ev.ts}-${ev.action}-noid`;
    return { ev: ev };
  }

  // 읽지 못한 메시지를 원문과 이유, 온 자리와 함께 DLQ 토픽에 넣는다. 처리기 카운터 dlq 와 recent:dlq 도 같이 쓴다.
  function toDlq(st, p, offset, key, raw, why, instance) {
    const text = typeof raw === 'string' ? raw : JSON.stringify(raw);
    const rec = { why: why, from_topic: TOPIC, partition: p, offset: offset, key: key, raw: pyCut(text, 2000), failed_at: st.ms / 1000, instance: instance };
    st.dlq.log.push([st.ms, key, rec]);
    if (st.dlq.log.length > DLQ_KEEP) st.dlq.log.splice(0, st.dlq.log.length - DLQ_KEEP);
    st.dlq.end += 1;
    hincrby(st, K.STAT, 'dlq', 1);
    lpush(st, K.RECENT_DLQ, [Object.assign({}, rec)], RECENT_DLQ_KEEP);
  }

  // 처음부터 다시 읽기다. 원본처럼 집계 키를 지우고 보류 중인 것을 버리고, 읽는 자리와 커밋을 파티션의 시작으로 되돌린다.
  // 원본은 재처리 횟수(stat 의 replays)도 같이 지워져 두 번째부터는 1에서 늘지 않는다. 가상 랩은 이 수만 이어서 센다.
  function replay(st) {
    const replays = parseInt(hgetall(st, K.STAT).replays || '0', 10) || 0;
    for (const key of Object.keys(st.db)) {
      if (REPLAY_CLEAR_PREFIXES.some((x) => key.startsWith(x))) delete st.db[key];
    }
    [K.RANK, K.STAT, K.RECENT_PROCESSED].forEach((key) => { delete st.db[key]; });
    st.parts.forEach((part, p) => {
      part.pos = part.base;
      part.committed = part.base;
      st.bufs[p] = [];
    });
    hset(st, K.STAT, { replays: String(replays + 1) });
    hset(st, K.CTL_PROC, { replay: '0' });
    st.rev += 1;
  }

  function rebalancing(st) {
    return st.ms < st.rebalanceUntil;
  }

  // 처리기 한 대(m)가 맡은 파티션에서 읽는다. 읽은 건수를 돌려준다.
  function poll(st, m) {
    let polled = 0;
    for (const p of m.parts) {
      const part = st.parts[p];
      while (polled < MAX_POLL && part.pos < endOf(part)) {
        const offset = part.pos, msg = part.log[offset - part.base];
        part.pos += 1;
        polled += 1;
        const got = readMessage(msg[1]);
        if (got.why) toDlq(st, p, offset, msg[0], msg[1], got.why, m.name);
        else st.bufs[p].push([st.ms, offset, got.ev]);
      }
      trimLog(part);
    }
    return polled;
  }

  // 처리기 한 대(m)가 맡은 파티션의 버퍼에서 보류가 끝난 칸을 쓰고 커밋한다. 쓴 줄은 recent 에 더한다.
  function work(st, m, hold, delay, recent) {
    const holdMs = Math.round(hold * 1000);
    const queues = [];
    for (const p of m.parts) {
      const ready = st.bufs[p].filter((x) => x[0] + holdMs <= st.ms);
      if (!ready.length) continue;
      const waiting = st.bufs[p].filter((x) => x[0] + holdMs > st.ms);
      const ordered = hold > 0 ? ready.sort((a, b) => a[2].ts - b[2].ts || a[1] - b[1]) : ready.sort((a, b) => a[1] - b[1]);
      queues.push({ p: p, ordered: ordered, i: 0, waiting: waiting });
    }

    // 이 바퀴에 쓸 수 있는 건수다. 바퀴의 끝 시각까지 delay 마다 한 건이므로 오래 보면 초당 1000 / delay 건이다
    let room = delay > 0 ? Math.floor(st.ms / delay) - Math.floor((st.ms - TICK_MS) / delay) : Infinity;
    let active = queues.slice();
    while (active.length && room > 0) {
      for (const q of active.slice()) {
        if (room <= 0) break;
        const [, offset, ev] = q.ordered[q.i];
        recent.push(processOne(st, ev, q.p, offset));
        q.i += 1;
        room -= 1;
        if (q.i >= q.ordered.length) active = active.filter((x) => x !== q);
      }
    }

    for (const q of queues) {
      const done = q.ordered.slice(0, q.i), left = q.waiting.concat(q.ordered.slice(q.i));
      const maxTs = new Map();
      let reordered = 0;
      for (const [, , ev] of done.slice().sort((a, b) => a[1] - b[1])) {
        const pair = JSON.stringify([ev.user_id, ev.video_id]);
        if (maxTs.has(pair) && ev.ts < maxTs.get(pair)) reordered += 1;
        maxTs.set(pair, Math.max(maxTs.has(pair) ? maxTs.get(pair) : ev.ts, ev.ts));
      }
      if (reordered && hold > 0) hincrby(st, K.STAT, 'reordered', reordered);
      st.bufs[q.p] = left;
      if (left.length) st.parts[q.p].committed = left.reduce((a, x) => Math.min(a, x[1]), Infinity);
      else if (done.length) st.parts[q.p].committed = done.reduce((a, x) => Math.max(a, x[1]), -Infinity) + 1;
    }
    // 버퍼가 빈 파티션은 읽은 메시지가 모두 끝났다(쓰거나 DLQ 로 보냈다). DLQ 로 보낸 것이 뒤에 있으면 여기서 커밋이 지나간다
    for (const p of m.parts) {
      const part = st.parts[p];
      if (!st.bufs[p].length && part.committed < part.pos) part.committed = part.pos;
    }
  }

  function processOne(st, ev, partition, offset) {
    const u = ev.user_id, v = ev.video_id, action = ev.action, ts = Math.trunc(ev.ts);
    const row = { event_id: ev.event_id, user_id: u, video_id: v, action: action, ts: ts, partition: partition, offset: offset, at: st.ms / 1000 };

    // TICK 은 세기만 하고 건너뛴다.
    if (action === 'TICK') {
      hincrby(st, K.STAT, 'ticks', 1);
      return Object.assign(row, { note: 'tick_skipped', added: 0 });
    }
    // 같은 event_id 가 300초 안에 다시 오면 버린다.
    if (!setNxEx(st, K.dedupe(ev.event_id), DEDUPE_TTL_SEC)) {
      hincrby(st, K.STAT, 'dup_dropped', 1);
      return Object.assign(row, { note: 'dup_dropped', added: 0 });
    }
    const key = K.userVideo(u, v);
    const cur = stateFromHash(hgetall(st, key));
    // 이 (사용자, 영상)의 마지막 시각보다 과거면 버린다.
    if (cur && cur.last_ts !== null && ts < cur.last_ts) {
      hincrby(st, K.STAT, 'late_dropped', 1);
      return Object.assign(row, { note: 'late_dropped', added: 0, playtime_sec: cur.playtime_sec });
    }
    const [next, delta] = applyRule(cur, action, ts);
    hset(st, key, stateToHash(next));
    sadd(st, K.PAIRS, `${u}|${v}`);
    sadd(st, K.VIDEOS, v);
    sadd(st, K.userVideos(u), v);
    sadd(st, K.viewers(v), u);
    zaddNx(st, K.RANK, v, 0);
    if (delta.added) {
      hincrby(st, K.video(v), 'total_playtime', delta.added);
      zincrby(st, K.RANK, v, delta.added);
    }
    const invalidate = action === 'END' && !(cur && cur.completed);
    if (invalidate) hincrby(st, K.video(v), 'completed_count', 1);
    hincrby(st, K.STAT, 'processed', 1);
    // invalidate 가 참이면 st.db 에서 K.cache(u) 와 K.cacheAnn(u) 두 키를 delete 한다
    if (invalidate) {
      delete st.db[K.cache(u)];
      delete st.db[K.cacheAnn(u)];
    }
    return Object.assign(row, { note: delta.note, added: delta.added, playtime_sec: next.playtime_sec, completed: next.completed });
  }

  function tick(st) {
    if (rebalancing(st)) return;
    const ctl = readCtl(st, K.CTL_PROC, CTL_PROC_DEFAULTS);
    if (ctl.replay === '1') {
      replay(st);
      return;
    }
    const hold = parseFloat(ctl.hold_sec), delay = Math.trunc(parseFloat(ctl.delay_ms)) || 0;
    const recent = [];
    let polled = 0;
    for (const m of MEMBERS[st.procs]) {
      if (ctl.paused !== '1') polled += poll(st, m);
      work(st, m, hold, delay, recent);
    }
    if (recent.length) lpush(st, K.RECENT_PROCESSED, recent, 50);
    if (polled || recent.length) st.rev += 1;
  }

  // ---- 시계 ----------------------------------------------------------
  // 0.25초 경계마다 처리기를 한 바퀴 돌리고, 예약한 일은 그 시각에 보낸다. 같은 시각이면 처리기 바퀴가 먼저다.
  // 바퀴 앞에서 Flink 가상 모델의 워터마크도 다시 본다. 조용해진 파티션이 빠지면 워터마크가 오를 수 있다.
  function advance(st, sec) {
    const add = Math.round(Number(sec) * 1000);
    if (!(add > 0)) return;
    const target = st.ms + add;
    let t = (Math.floor(st.ms / TICK_MS) + 1) * TICK_MS;   // 다음 바퀴의 시각
    for (;;) {
      const job = st.due[0];
      if (job && job.at <= target && job.at < t) {
        st.ms = Math.max(st.ms, job.at);
        deliver(st, st.due.shift());
      } else if (t <= target) {
        st.ms = t;
        flinkWatermark(st);
        tick(st);
        t += TICK_MS;
      } else break;
    }
    st.ms = target;
  }

  // ---- Flink 가상 모델 -----------------------------------------------
  // Flink 페이지가 보내는 데이터와 시계 이벤트(TICK)만 보는 Flink 작업이다. 같은 이벤트는 가상 Kafka 에도 들어가 처리기가 평소처럼 적용한다.
  // 결과는 피처 Redis 의 fl: 키(fl:feat:user:*, fl:stat, fl:recent, fl:late, fl:idx:pairs, fl:wm, fl:maxts, fl:info)와
  // meta:flink_runs, meta:flink_bases 에 쓰고, Flink 안에만 있는 상태는 st.fl 에 둔다.
  //   parts  파티션마다 [본 가장 큰 이벤트 시각(ms), 마지막으로 이벤트를 본 가상 시각(ms)]. 본 것이 없으면 [null, null]
  //   src    Kafka 소스 서브태스크마다 낸 워터마크(ms). 아직 없으면 null 이고 뒤로 가지 않는다
  //   op     연산자 워터마크(ms). 아직 없으면 null 이고 뒤로 가지 않는다
  //   keys   키(사용자|영상)마다 { s: 적용한 상태, q: 기다리는 이벤트, t: 걸어 둔 타이머 시각(ms)의 오름차순 }
  //   ids    이 상태에서 보낸 Flink 데이터마다 마지막 예약의 번호(최근 FLINK_IDS_KEEP 건). 기다리던 답이 자기 요청의 상태인지 이것으로 본다
  // 규칙은 다음과 같다.
  //   워터마크    파티션마다 가장 큰 이벤트 시각 - 2초 - 1ms 다(Flink 의 bounded out-of-orderness 가 1ms 를 더 뺀다). 5초 넘게 이벤트가 없는
  //              파티션은 조용하다. 소스도 병렬도 2 라서 Kafka 소스가 파티션을 번호 % 2 로 나눠 맡는다({0, 2}, {1, 3}). 소스는 조용하지 않은
  //              자기 파티션의 가장 작은 값을 내고 그 값은 내려가지 않으며, 파티션이 모두 조용하면 소스도 조용하다. 연산자는 조용하지 않은
  //              소스의 가장 작은 값을 쓰고, 소스가 모두 조용하면 그대로 둔다. 그래서 한쪽 소스가 조용할 때 다른 쪽이 혼자 올려 둔 값은
  //              나중에 그 소스의 다른 파티션이 깨어나도 내려가지 않는다. Flink 는 워터마크를 0.2초마다 내고 이벤트는 0.4초 간격으로
  //              오므로, 가상 랩은 이벤트를 받은 바로 뒤에 올리고 시계의 0.25초 경계마다 다시 본다
  //   늦은 데이터  이벤트 시각이 받을 때의 연산자 워터마크보다 이르거나 그 키에서 마지막으로 적용한 시각보다 이르면 집계하지 않고 fl:late 에 남긴다.
  //              둘째 조건은 이 모델에서 걸리지 않지만(적용한 시각은 늘 워터마크 아래다) 답의 why 칸이 두 값을 그대로 갖도록 둔다
  //   타이머      늦지 않은 이벤트는 키마다 쌓아 두고 이벤트 시각에 타이머를 둔다. 연산자 워터마크가 그 시각에 닿으면 그 키에 쌓인 것 가운데
  //              워터마크까지의 이벤트를 (ts, 받은 시각) 순서로 집계 규칙에 넣는다. 여러 키가 함께 울리면 가장 이른 타이머의 키부터다
  //   서브태스크  병렬도 2 다. 실제 Flink 는 키 그룹 해시로 정하는데, 가상 랩은 키를 파티션 계산에 넣어 2로 나눈 나머지로 정한다
  //   기다린 초    최근 적용의 wait_sec 은 받은 가상 시각에서 적용한 가상 시각까지다
  //   하트비트    이벤트를 받을 때마다(늦은 데이터로 빠지는 것도) fl:info 에 받은 가상 시각을 전체 칸과 그 서브태스크의 칸에 적는다. TICK 은
  //              작업에 닿기 전에 걸러지므로 적지 않는다. 상태 조회는 마지막으로 적은 뒤 15초가 되기 전까지 살아 있다고 본다
  const FLINK_GAP_SEC = 0.4;     // 이벤트 사이 간격. 워터마크가 한 번 나간 뒤에 다음 이벤트가 온다
  const FLINK_LAG_MS = 2000;
  const FLINK_IDLE_MS = 5000;
  const FLINK_ALIVE_SEC = 15;    // 하트비트가 이만큼 끊기면 응답 없음
  const FLINK_PARALLEL = 2;      // 소스와 연산자의 병렬도
  const FLINK_IDS_KEEP = 20;
  const FLINK_RECENT_KEEP = 50;  // fl:recent 에 두는 건수
  const FLINK_LATE_KEEP = 20;    // fl:late 에 두는 건수
  const FLINK_RECENT_SHOWN = 20, FLINK_LATE_SHOWN = 10, FLINK_ROWS = 16;   // 상태 조회가 보이는 건수
  // 데이터 4가지다. 이벤트는 [사용자, 영상, action, 시작 시각에서 지난 초]이고 보내는 순서대로다. gaps 는 그 차례의 이벤트 앞에서 기본 간격 대신
  // 기다리는 초다. 파일 순서는 1번 실험의 예제 16건을 첫 시각을 0으로 둔 것이고, 시각순은 그것을 시각으로 정렬한 것이다.
  const FLINK_SAMPLE = SAMPLE.events.map(([u, v, a, t]) => [u, v, a, t - SAMPLE.events[0][3]]);
  const FLINK_DATA = {
    sorted: {
      title: '예제 16건, 시각순 도착',
      expect: '앞서 보낸 데이터나 시계 돌리기가 5초 넘게 없을 때 보내면, 다 보낸 직후에는 가장 느린 p1의 워터마크(+397)에 맞춰 a2 c2의 END(+400)도 기다리다가 p1에 5초 넘게 이벤트가 없으면 적용되고, 마지막 2초 안의 이벤트인 a1 c1의 END(+440)까지 「시계 돌리기」로 적용하면 a1 c1 390초 완주, a2 c1 180초, a3 c2 250초 완주, a2 c2 90초 완주가 나옵니다. 다른 파티션이 마지막 이벤트(시계 돌리기 포함)를 받은 지 5초가 안 되어 계산에 남아 있으면 그 파티션이 조용해질 때까지 더 많은 이벤트가 기다리지만 결과는 같습니다.',
      events: FLINK_SAMPLE.slice().sort((x, y) => x[3] - y[3]),
    },
    file: {
      title: '예제 16건, 파일 순서 도착',
      expect: '앞서 보낸 데이터나 시계 돌리기가 5초 넘게 없을 때 보내면 a1의 7건이 p3으로 먼저 와 워터마크가 +437까지 오르는 동안 p1은 계산에서 빠져 있으므로 뒤에 p1로 온 a2와 a3의 9건이 모두 늦은 데이터로 빠지고, 「시계 돌리기」 뒤 Flink에는 a1 c1 390초 완주만 남습니다. p1의 이벤트가 올 때까지 p1이나 다른 파티션이 마지막 이벤트(시계 돌리기 포함)를 받은 지 5초가 안 되어 계속 계산에 남아 있으면 그 파티션이 워터마크를 붙잡아 늦은 데이터가 줄거나 생기지 않으며, 시각순을 보낸 바로 뒤라면 a2의 PAUSE(+220) 뒤에 온 a3의 START(+10)와 PLAY(+15) 2건만 늦습니다. Python 처리기는 시청 기록마다 이벤트가 시각순으로 도착하므로 어느 경우에도 a1 c1 390초, a2 c1 180초, a3 c2 250초, a2 c2 90초를 냅니다.',
      events: FLINK_SAMPLE,
    },
    ooo: {
      title: '순서 뒤바뀜 1초',
      expect: '어느 상태에서 보내도 먼저 온 PAUSE(+11)와 뒤에 온 PLAY(+10)는 워터마크가 둘을 지날 때까지 기다렸다가 시각순으로 적용되므로 「시계 돌리기」 뒤 Flink의 재생 시간은 1초입니다. 앞서 보낸 데이터나 시계 돌리기가 5초 넘게 없을 때는 다 보낸 직후에 START(+0)만 적용되어 있고, 다른 파티션이 마지막 이벤트를 받은 지 5초가 안 되어 계산에 남아 있으면 START도 그 파티션이 조용해질 때까지 기다립니다. Python 처리기는 0.4초 간격으로 따로 도착한 두 건을 도착 순서대로 적용하므로 PLAY(+10)를 이 시청 기록의 마지막 시각보다 과거라 버리고 0초를 냅니다.',
      events: [['u9', 'v1', 'START', 0], ['u9', 'v1', 'PAUSE', 11], ['u9', 'v1', 'PLAY', 10]],
    },
    late: {
      title: '늦은 이벤트',
      expect: '앞서 보낸 데이터나 시계 돌리기가 5초 넘게 없을 때 보내면 END(+100)를 받아 워터마크가 +97로 오른 뒤에 PAUSE(+50)가 도착하므로 이 PAUSE는 늦은 데이터로 빠지고, 「시계 돌리기」 뒤에 END(+100)까지 적용하면 90초 완주입니다. PAUSE가 도착하는 때(보낸 지 2.3초 뒤)에 다른 파티션이 마지막 이벤트(시계 돌리기 포함)를 받은 지 5초가 안 되어 계산에 남아 있으면 그 파티션이 워터마크를 붙잡아 PAUSE가 늦지 않고 시각순으로 적용되므로 40초 완주가 됩니다. Python 처리기는 어느 경우에도 이 PAUSE를 이 시청 기록의 마지막 시각보다 과거라 버리므로 90초 완주를 냅니다.',
      events: [['u8', 'v1', 'START', 0], ['u8', 'v1', 'PLAY', 10], ['u8', 'v1', 'END', 100], ['u8', 'v1', 'PAUSE', 50]],
      gaps: { 3: 1.5 },   // END 뒤에 워터마크가 오른 다음 오게 한다
    },
  };

  function flinkFresh() {
    return { parts: Array.from({ length: N_PARTS }, () => [null, null]), src: Array.from({ length: FLINK_PARALLEL }, () => null), op: null, keys: dict(), ids: [] };
  }

  function subtaskOf(key) {
    return partitionOf(key, FLINK_PARALLEL);
  }

  // 글자를 코드 단위 순서로 비교한다
  function byText(a, b) {
    return a < b ? -1 : a > b ? 1 : 0;
  }

  // fl:wm 과 fl:maxts 는 지금 값보다 클 때만 바꾼다. 화면이 읽는 두 값이 줄어드는 일이 없게 하려는 것이다
  function forward(st, key, value) {
    const cur = sget(st, key);
    if (cur === null || value > parseInt(cur, 10)) st.db[key] = { v: String(value) };
  }

  // 소스가 파티션 p 에서 이벤트 시각 tsMs 를 본다
  function flinkSee(st, p, tsMs) {
    const max = st.fl.parts[p][0];
    st.fl.parts[p] = [max === null ? tsMs : Math.max(max, tsMs), st.ms];
  }

  // 소스마다 조용하지 않은 자기 파티션의 가장 작은 값으로 소스 워터마크를 올리고, 조용하지 않은 소스의 가장 작은 값으로 연산자 워터마크를
  // 올린다. 연산자 워터마크가 올랐으면 타이머를 울린다
  function flinkWatermark(st) {
    const fl = st.fl, low = fl.src.map(() => null);
    fl.parts.forEach(([max, last], p) => {
      if (last === null || st.ms - last > FLINK_IDLE_MS) return;
      const s = p % FLINK_PARALLEL;
      low[s] = low[s] === null ? max : Math.min(low[s], max);
    });
    let changed = false, opLow = null;
    low.forEach((max, s) => {
      if (max === null) return;
      const wm = max - FLINK_LAG_MS - 1;
      if (fl.src[s] === null || wm > fl.src[s]) {
        fl.src[s] = wm;
        changed = true;
      }
      opLow = opLow === null ? fl.src[s] : Math.min(opLow, fl.src[s]);
    });
    if (opLow !== null && (fl.op === null || opLow > fl.op)) {
      fl.op = opLow;
      flinkFire(st);
      changed = true;
    }
    if (changed) st.rev += 1;
  }

  // 워터마크까지 온 타이머를 울린다. 적용한 줄은 fl:recent 에, 키의 상태 복사본은 fl:feat:user:* 에 쓴다
  function flinkFire(st) {
    const fl = st.fl, op = fl.op, now = st.ms / 1000, wm = Math.floor(op / 1000);
    const keys = Object.keys(fl.keys).filter((k) => fl.keys[k].t.length && fl.keys[k].t[0] <= op)
      .sort((a, b) => fl.keys[a].t[0] - fl.keys[b].t[0] || byText(a, b));
    if (!keys.length) return;
    forward(st, K.FL_WM, wm);
    for (const key of keys) {
      const ks = fl.keys[key], sub = subtaskOf(key);
      ks.t = ks.t.filter((t) => t > op);
      const ready = ks.q.filter((e) => e.ts * 1000 <= op).sort((a, b) => a.ts - b.ts || a.arrived - b.arrived);
      if (!ready.length) continue;
      ks.q = ks.q.filter((e) => e.ts * 1000 > op);
      let s = ks.s;
      const rows = ready.map((e) => {
        const [next, delta] = applyRule(s, e.action, e.ts);
        s = next;
        return Object.assign({}, e, {
          note: delta.note, added: delta.added, playtime_sec: s.playtime_sec, completed: s.completed, wm: wm, at: now,
          wait_sec: pyRound((st.ms - Math.round(e.arrived * 1000)) / 1000, 1), subtask: sub,
        });
      });
      ks.s = s;
      lpush(st, K.FL_RECENT, rows, FLINK_RECENT_KEEP);
      hset(st, K.flFeat(ready[0].user_id, ready[0].video_id), Object.assign(stateToHash(s), {
        pending: String(ks.q.length), wm: String(wm), updated_at: pyNum(now), subtask: String(sub),
      }));
      hincrby(st, K.FL_STAT, 'processed', ready.length);
      hincrby(st, K.FL_STAT, 'timers', 1);
    }
  }

  // 이벤트 한 건을 받는다. p 는 그 이벤트가 들어간 Kafka 파티션이다. 늦은 데이터 판정은 이 이벤트를 보기 전의 워터마크로 하고,
  // 이 이벤트의 시각은 그 뒤에 소스의 워터마크에 들어간다.
  function flinkTake(st, ev, p) {
    const fl = st.fl, now = st.ms / 1000, op = fl.op, wm = op === null ? null : Math.floor(op / 1000);
    const u = String(ev.user_id), v = String(ev.video_id), action = String(ev.action).toUpperCase(), ts = Math.trunc(ev.ts), eid = String(ev.event_id);
    const key = `${u}|${v}`, sub = subtaskOf(key);
    hset(st, K.FL_INFO, { alive_at: pyNum(now), subtask: String(sub), [`alive_at_${sub}`]: pyNum(now) });
    if (wm !== null) forward(st, K.FL_WM, wm);
    forward(st, K.FL_MAXTS, ts);
    const ks = fl.keys[key], last = ks && ks.s ? ks.s.last_ts : null;
    const byWm = op !== null && ts * 1000 < op, byKey = last !== null && ts < last;
    if (byWm || byKey) {
      lpush(st, K.FL_LATE, [{
        user_id: u, video_id: v, action: action, ts: ts, event_id: eid, wm: wm,
        late_sec: op === null ? null : Math.floor((op - ts * 1000) / 1000), why: byWm ? 'watermark' : 'key_frontier', at: now,
      }], FLINK_LATE_KEEP);
      hincrby(st, K.FL_STAT, 'late_dropped', 1);
      hincrby(st, K.flFeat(u, v), 'late', 1);
    } else {
      const k = ks || (fl.keys[key] = { s: null, q: [], t: [] });
      k.q.push({ user_id: u, video_id: v, action: action, ts: ts, event_id: eid, arrived: now });
      if (!k.t.includes(ts * 1000)) k.t = k.t.concat([ts * 1000]).sort((a, b) => a - b);
      hset(st, K.flFeat(u, v), { pending: String(k.q.length), wm: wm === null ? '' : String(wm) });
    }
    sadd(st, K.FL_PAIRS, key);
    flinkSee(st, p, ts * 1000);
    flinkWatermark(st);
    st.rev += 1;
  }

  // 이벤트를 Kafka 에 이벤트 시각으로 넣고, 들어간 차례대로 Flink 에도 넣는다
  function flinkDeliver(st, events) {
    const sent = produce(st, events, true);
    sent.forEach((x) => flinkTake(st, x.event, x.partition));
    return sent;
  }

  // POST /flink/send/{name}. 실행 번호 run 을 올리고 영상 이름에 _f<run> 을 붙여, 같은 데이터를 다시 보내도 앞 실행의 시청 기록과 섞이지 않게 한다.
  // 이벤트 시각의 시작(base)은 지금(초)과 fl:maxts + 10초 가운데 큰 값이다. 연산자 워터마크는 내려가지 않으므로 앞 실행보다 이른 시각으로 보내면
  // 모두 늦은 데이터가 된다. 첫 이벤트는 바로 넣고 나머지는 간격마다 예약하며, 답은 마지막 이벤트를 넣은 뒤에 끝나므로 later 를 돌려주고
  // handle 이 resume 으로 바꾼다. 시작 시각은 보내는 도중에도 화면이 +N 으로 보일 수 있게 처음에 적는다.
  function flinkSend(st, name) {
    if (!has(FLINK_DATA, name)) throw new HttpError(404, `모르는 데이터 ${name}이며 데이터 이름은 ${pyRepr(Object.keys(FLINK_DATA))} 중 하나여야 합니다`);
    const d = FLINK_DATA[name], run = incr(st, K.FL_RUNS), suffix = `_f${run}`;
    const base = Math.max(Math.floor(st.ms / 1000), parseInt(sget(st, K.FL_MAXTS) || '0', 10) + 10);
    hset(st, K.FL_BASES, { [suffix]: String(base) });
    let wait = 0;
    const plan = d.events.map(([u, v, a, t], i) => {
      if (i) wait += Math.round((d.gaps && has(d.gaps, i) ? d.gaps[i] : FLINK_GAP_SEC) * 1000);
      return [wait, Object.assign(makeEvent(st, u, v + suffix, a, base + t), { sent_at: (st.ms + wait) / 1000 })];
    });
    const first = flinkDeliver(st, [plan[0][1]]);
    let last = null;
    for (const [w, ev] of plan.slice(1)) last = schedule(st, st.ms + w, [ev], true);
    if (last !== null) {
      st.fl.ids.push(last);
      if (st.fl.ids.length > FLINK_IDS_KEEP) st.fl.ids.splice(0, st.fl.ids.length - FLINK_IDS_KEEP);
    }
    const seen = new Set(), pairs = [];
    for (const [u, v] of d.events) {
      if (seen.has(u + '|' + v)) continue;
      seen.add(u + '|' + v);
      pairs.push({ user_id: u, video_id: v + suffix });
    }
    pairs.sort((x, y) => byText(x.user_id, y.user_id) || byText(x.video_id, y.video_id));
    const body = { name: name, title: d.title, expect: d.expect, run: run, suffix: suffix, base: base, count: 0, sent: [], pairs: pairs, gap_sec: FLINK_GAP_SEC };
    // 이벤트가 한 건뿐인 데이터는 기다릴 것이 없으므로 바로 답한다
    if (last === null) return ok(Object.assign(body, { count: first.length, sent: first }));
    return { cost_ms: wait, later: { id: last, flink: true, events: plan.map((x) => x[1]), body: body } };
  }

  // flinkSend 의 답을 끝낸다. 예약이 남아 있으면 시계를 마지막 예약 시각까지 보낸다. 보낸 자리는 그 사용자의 파티션 로그에서 event_id 로 찾는다.
  // 마지막 예약의 번호가 이 상태의 ids 에 없으면 그 요청 뒤에 처음으로 되돌린 상태다. 되돌린 뒤 같은 가상 초에 같은 데이터를 다시 보내면 이벤트
  // 이름까지 같아지므로 로그를 찾지 않고 보낸 것이 없는 답을 돌려주며 세지 않는다. 마지막 이벤트가 들어가 있으면 API 상자에 한 번 센다.
  function flinkSettle(st, ticket) {
    if (!st.fl.ids.includes(ticket.id)) return ok(Object.assign(ticket.body, { count: 0, sent: [] }));
    const job = st.due.filter((j) => j.id === ticket.id)[0];
    if (job) advance(st, (job.at - st.ms) / 1000);
    const sent = [];
    for (const ev of ticket.events) {
      const p = partitionOf(String(ev.user_id), N_PARTS), part = st.parts[p];
      const i = part.log.findIndex((m) => isObj(m[1]) && m[1].event_id === ev.event_id);
      if (i >= 0) sent.push({ partition: p, offset: part.base + i, key: ev.user_id, event: ev });
    }
    const res = ok(Object.assign(ticket.body, { count: sent.length, sent: sent }));
    const lastIn = sent.length > 0 && sent[sent.length - 1].event === ticket.events[ticket.events.length - 1];
    if (lastIn && ticket.note) noteRequest(st, ticket.note[0], ticket.note[1], ticket.note[2], res.status);
    return res;
  }

  // POST /flink/tick. 파티션 4개에 시각 fl:maxts + 3초의 TICK 을 한 건씩 넣는다. 메시지 시각도 그 값이라 모든 파티션의 워터마크가
  // fl:maxts 위로 올라가고, 그래서 기다리던 타이머가 모두 울린다. 처리기는 TICK 을 세기만 하고 Flink 는 워터마크에만 쓴다.
  function flinkTick(st) {
    const maxts = sget(st, K.FL_MAXTS);
    if (maxts === null) throw new HttpError(409, 'Flink가 아직 본 이벤트가 없으니 먼저 데이터를 보냅니다');
    const ts = parseInt(maxts, 10) + 3, sent = [];
    for (let p = 0; p < N_PARTS; p++) {
      const ev = makeEvent(st, 'tick', '-', 'TICK', ts), part = st.parts[p];
      sent.push({ partition: p, offset: endOf(part), key: 'tick', event: ev });
      part.log.push(['tick', ev, ts * 1000]);
      trimLog(part);
    }
    lpush(st, K.RECENT_PRODUCED, sent, 100);
    st.rev += 1;
    sent.forEach((x) => flinkSee(st, x.partition, ts * 1000));
    flinkWatermark(st);
    return { ts: ts, watermark_after: ts - 2, count: sent.length, sent: sent };
  }

  // GET /flink/sim-status. 원본 상태 조회의 칸 가운데 Flink 작업이 Redis 에 쓴 것만 같은 모양으로 낸다. by_subtask 는 블로그 판에만 있는 칸이고
  // 서브태스크마다 적용한 수와 늦어서 버린 수다. 줄은 Flink 가 본 시청 기록마다 Flink 쪽과 처리기 쪽 값이다. 하트비트의 지난 초(alive_sec_ago 와
  // subtasks 의 값)는 fl:info 의 시각에서 가상 시계의 지금까지를 소수 한 자리로 반올림한 것이고, 적은 것이 없으면 null 과 빈 객체다
  function flinkStatus(st) {
    const num = (key) => { const x = sget(st, key); return x === null ? null : parseInt(x, 10); };
    const now = st.ms / 1000, info = hgetall(st, K.FL_INFO), aliveAt = parseFloat(info.alive_at || '0') || 0, subtasks = {};
    Object.keys(info).forEach((k) => {
      if (k.startsWith('alive_at_') && info[k]) subtasks[k.split('_').pop()] = pyRound(now - parseFloat(info[k]), 1);
    });
    const bases = {}, bh = hgetall(st, K.FL_BASES), by = {};
    Object.keys(bh).forEach((k) => { bases[k] = parseInt(bh[k], 10); });
    for (let i = 0; i < FLINK_PARALLEL; i++) by[i] = { processed: 0, late_dropped: 0 };
    const rows = smembers(st, K.FL_PAIRS).sort().map((pair) => {
      const i = pair.indexOf('|'), u = pair.slice(0, i), v = pair.slice(i + 1);
      const h = hgetall(st, K.flFeat(u, v)), n = (f) => parseInt(h[f] || '0', 10) || 0;
      by[subtaskOf(pair)].processed += n('events');
      by[subtaskOf(pair)].late_dropped += n('late');
      return {
        user_id: u, video_id: v,
        flink: Object.assign({}, stateFromHash(h) || {}, {
          pending: n('pending'), late: n('late'), wm: h.wm || null,
          updated_at: parseFloat(h.updated_at || '0') || null, subtask: has(h, 'subtask') ? h.subtask : null,
        }),
        python: stateFromHash(hgetall(st, K.userVideo(u, v))),
      };
    });
    // 마지막으로 적용한 시각이 늦은 것부터, 같으면 영상 이름의 역순이다
    rows.sort((x, y) => (y.flink.updated_at || 0) - (x.flink.updated_at || 0) || (x.video_id < y.video_id ? 1 : x.video_id > y.video_id ? -1 : 0));
    return {
      now: now, alive: !!aliveAt && now - aliveAt < FLINK_ALIVE_SEC, alive_sec_ago: aliveAt ? pyRound(now - aliveAt, 1) : null,
      stat: intsOf(hgetall(st, K.FL_STAT)), watermark: num(K.FL_WM), max_ts: num(K.FL_MAXTS), runs: num(K.FL_RUNS) || 0, bases: bases,
      recent: lrange(st, K.FL_RECENT, 0, FLINK_RECENT_SHOWN - 1).map((x) => Object.assign({}, x)),
      late: lrange(st, K.FL_LATE, 0, FLINK_LATE_SHOWN - 1).map((x) => Object.assign({}, x)),
      subtasks: subtasks, by_subtask: by, rows: rows.slice(0, FLINK_ROWS), lag_sec: FLINK_LAG_MS / 1000, idle_sec: FLINK_IDLE_MS / 1000,
    };
  }

  // ---- 요청 검사 -----------------------------------------------------
  // 원본 API 의 본문과 질의 검사와 같은 꼴로 오류를 모은다. 오류가 있으면 422 로 답한다.
  const PD = {
    missing: 'Field required',
    string_type: 'Input should be a valid string',
    int_type: 'Input should be a valid integer',
    int_parsing: 'Input should be a valid integer, unable to parse string as an integer',
    int_from_float: 'Input should be a valid integer, got a number with a fractional part',
    float_type: 'Input should be a valid number',
    float_parsing: 'Input should be a valid number, unable to parse string as a number',
    bool_type: 'Input should be a valid boolean',
    bool_parsing: 'Input should be a valid boolean, unable to interpret input',
    list_type: 'Input should be a valid list',
    model_attributes_type: 'Input should be a valid dictionary or object to extract fields from',
  };
  const TRUE_WORDS = ['1', 'on', 't', 'true', 'y', 'yes'];
  const FALSE_WORDS = ['0', 'off', 'f', 'false', 'n', 'no'];

  function Invalid(detail) {
    this.detail = detail;
  }

  // headers 는 답에 붙일 응답 머리다(없어도 된다).
  function HttpError(status, detail, headers) {
    this.status = status;
    this.detail = detail;
    this.headers = headers;
  }

  function problem(where, type) {
    return { where: where, msg: PD[type], type: type };
  }

  // 값 하나를 정한 꼴로 바꾼다. { ok: 값 } 또는 { err: 오류 종류 } 를 돌려준다.
  function coerce(kind, x) {
    if (kind === 'str') return typeof x === 'string' ? { ok: x } : { err: 'string_type' };
    if (kind === 'bool') {
      if (typeof x === 'boolean') return { ok: x };
      if (x === 0 || x === 1) return { ok: x === 1 };
      if (typeof x === 'string') {
        const w = x.trim().toLowerCase();
        if (TRUE_WORDS.includes(w)) return { ok: true };
        if (FALSE_WORDS.includes(w)) return { ok: false };
        return { err: 'bool_parsing' };
      }
      return { err: typeof x === 'number' ? 'bool_parsing' : 'bool_type' };
    }
    if (typeof x === 'boolean') return { ok: x ? 1 : 0 };
    if (kind === 'int') {
      if (typeof x === 'number') return !Number.isFinite(x) ? { err: 'int_type' } : Number.isInteger(x) ? { ok: x } : { err: 'int_from_float' };
      if (typeof x === 'string') return /^\s*[+-]?\d+\s*$/.test(x) ? { ok: parseInt(x, 10) } : { err: 'int_parsing' };
      return { err: 'int_type' };
    }
    if (typeof x === 'number') return { ok: x };
    if (typeof x === 'string') return x.trim() !== '' && Number.isFinite(Number(x)) ? { ok: Number(x) } : { err: 'float_parsing' };
    return { err: 'float_type' };
  }

  // fields 는 [이름, 꼴, 꼭 있어야 하나] 의 목록이다. 없는 선택 칸은 null 이 된다.
  function parseBody(body, fields) {
    if (body === null || body === undefined) throw new Invalid([problem('body', 'missing')]);
    if (typeof body !== 'object' || Array.isArray(body)) throw new Invalid([problem('body', 'model_attributes_type')]);
    const out = {}, detail = [];
    for (const [name, kind, required] of fields) {
      const x = has(body, name) ? body[name] : undefined;
      if (x === undefined || (x === null && !required)) {
        if (required) detail.push(problem('body.' + name, 'missing'));
        out[name] = null;
        continue;
      }
      const c = coerce(kind, x);
      if ('err' in c) detail.push(problem('body.' + name, c.err));
      else out[name] = c.ok;
    }
    if (detail.length) throw new Invalid(detail);
    return out;
  }

  function queryInt(q, name, dflt) {
    if (!has(q, name) || q[name] === undefined) return dflt;
    const c = coerce('int', q[name]);
    if ('err' in c) throw new Invalid([problem('query.' + name, c.err)]);
    return c.ok;
  }

  // fields 는 [이름, 꼴, 기본값] 의 목록이다. 기본값이 없으면 꼭 있어야 하는 칸이다.
  function parseQuery(q, fields) {
    const out = {}, detail = [];
    for (const [name, kind, dflt] of fields) {
      if (!has(q, name) || q[name] === undefined) {
        if (dflt === undefined) detail.push(problem('query.' + name, 'missing'));
        else out[name] = dflt;
        continue;
      }
      const c = kind === 'str' ? { ok: String(q[name]) } : coerce(kind, q[name]);
      if ('err' in c) detail.push(problem('query.' + name, c.err));
      else out[name] = c.ok;
    }
    if (detail.length) throw new Invalid(detail);
    return out;
  }

  // 본문이 모양과 다르면 게이트웨이 카운터 422 를 올리고 원본과 같은 꼴로 답한다.
  function schemaInvalid(st, detail) {
    hincrby(st, K.GW_STAT, '422', 1);
    st.rev += 1;
    return {
      status: 422,
      body: { error: 'schema_invalid', detail: detail, why: '본문이 정해진 모양(스키마)과 다르며 게이트웨이가 이 요청을 뒤 서비스로 보내기 전에 여기서 돌려보냅니다' },
    };
  }

  // ---- 서킷 브레이커 ---------------------------------------------------
  // 연속 실패 3번에 열림, 10초 뒤 한 번 시험, 성공하면 닫힘. st.breaker 는 { state, failures, openedAt, stats, log } 이다.
  // state 는 BREAKER_STATES 가운데 하나, openedAt 은 open 으로 바뀐 st.ms(처음에는 null), log 는 breakerNote 가 앞에 넣는
  // { at, state, what } 의 배열로 BREAKER_LOG_KEEP 개를 넘으면 뒤를 자른다.
  const BREAKER_THRESHOLD = 3;
  const BREAKER_OPEN_SEC = 10;
  const BREAKER_LOG_KEEP = 20;
  const BREAKER_LOG_SHOWN = 8;
  const BREAKER_STATES = ['closed', 'open', 'half_open'];
  const BREAKER_STATS = ['calls', 'failures', 'short_circuits', 'opened', 'closed'];

  function breakerFresh() {
    return { state: 'closed', failures: 0, openedAt: null, stats: { calls: 0, failures: 0, short_circuits: 0, opened: 0, closed: 0 }, log: [] };
  }

  function breakerNote(st, what) {
    const b = st.breaker;
    b.log.unshift({ at: pyRound(st.ms / 1000, 3), state: b.state, what: what });
    if (b.log.length > BREAKER_LOG_KEEP) b.log.length = BREAKER_LOG_KEEP;
  }

  // state 가 open 이 아니면 true 다. open 이고 st.ms - openedAt 이 BREAKER_OPEN_SEC 초 이상이면 half_open 으로 바꾸고 true,
  // 그보다 짧으면 stats.short_circuits 를 1 올리고 false 다.
  function breakerAllow(st) {
    const b = st.breaker;
    if (b.state !== 'open') return true;
    if (st.ms - b.openedAt >= BREAKER_OPEN_SEC * 1000) {
      b.state = 'half_open';
      breakerNote(st, `열린 지 ${pyG(BREAKER_OPEN_SEC)}초가 지나 반쯤 열림 — 한 번 시험해 봅니다`);
      return true;
    }
    b.stats.short_circuits += 1;
    return false;
  }

  function breakerOk(st) {
    const b = st.breaker;
    b.stats.calls += 1;
    b.failures = 0;
    if (b.state === 'half_open') {
      b.state = 'closed';
      b.stats.closed += 1;
      breakerNote(st, '시험 호출 성공 — 닫힘. 다시 모델 서버를 호출합니다');
    }
  }

  function breakerFail(st, why) {
    const b = st.breaker;
    b.stats.calls += 1;
    b.stats.failures += 1;
    b.failures += 1;
    if (b.state === 'half_open' || b.failures >= BREAKER_THRESHOLD) {
      b.state = 'open';
      b.openedAt = st.ms;
      b.stats.opened += 1;
      b.failures = 0;
      breakerNote(st, `열림 — ${pyG(BREAKER_OPEN_SEC)}초 동안 모델 서버를 부르지 않고 바로 폴백합니다. 이유: ${pyCut(why, 80)}`);
    } else {
      breakerNote(st, `실패 ${b.failures}/${BREAKER_THRESHOLD}. 이유: ${pyCut(why, 80)}`);
    }
  }

  // /state 와 /fallback 에 싣는 객체다. half_open_in_sec 는 open 일 때만 수이고, log 는 앞 BREAKER_LOG_SHOWN 개를 복사한다.
  function breakerSnapshot(st) {
    const b = st.breaker;
    return {
      state: b.state, failures: b.failures, threshold: BREAKER_THRESHOLD, open_sec: BREAKER_OPEN_SEC,
      half_open_in_sec: b.state === 'open' ? pyRound(Math.max(0, BREAKER_OPEN_SEC - (st.ms - b.openedAt) / 1000), 1) : null,
      stats: Object.assign({}, b.stats), log: b.log.slice(0, BREAKER_LOG_SHOWN).map((x) => Object.assign({}, x)),
    };
  }

  function breakerReset(st) {
    st.breaker = breakerFresh();
    st.rev += 1;
    return breakerSnapshot(st);
  }

  // ---- 추천 ------------------------------------------------------------
  // recommend() 가 GET /recommend/{user_id} 를 맡는다. 순서는 K.cache(u) 읽기 → historyBudget → candidates → scoreCandidates →
  // K.cache(u) 쓰기다. 실제로 멈추지 않고, slow_ms 와 historyBudget 의 ms 를 더한 wait 를 답의 cost_ms 와 timings.total_ms 에
  // 적는다. wait 가 feature_timeout_ms 를 넘으면 candidates 를 부르지 않고 popularItems 로 답한다.
  // timings 의 redis_ms, model_ms, model_server_ms 는 늘 null 이고, served 경로(bentoml 성공)의 c.score 도 null 이다.
  const RECOMMEND_IN = [['k', 'int', 5], ['nocache', 'int', 0], ['retrieval', 'str', null]];
  const MODEL_FAIL_WHY = 'model_fail=1 — 모델 서버 장애 주입';
  const CACHE_ITEM_KEYS = ['video_id', 'popularity', 'user_playtime_sec', 'score'];

  // K.RANK 의 점수 순서 앞 10개를 { video_id, score(소수 첫째 자리), why } 로 바꾼다. recommend() 와 fallbackState() 가 같이 쓴다.
  function popularItems(st) {
    return zrevrange(st, K.RANK, 0, 9).map(([v, s]) => ({ video_id: v, score: pyRound(s, 1), why: '인기순' }));
  }

  // String(value).trim() 이 빈 글자이거나 ':' 를 품으면 HttpError(400) 을 던진다. 키를 만들 때는 trim 전의 value 를 쓴다.
  function checkId(value) {
    const v = String(value || '').trim();
    if (!v || v.includes(':')) throw new HttpError(400, 'user_id에는 콜론(:)을 쓸 수 없고 비워 둘 수도 없습니다');
  }

  // K.userVideos(u) 의 원소를 정렬한 차례로 K.userVideo(u, v) 해시를 읽어 rows[v] = { label: completed, playtime: playtime_sec } 를 채운다.
  function userRows(st, u) {
    const rows = dict();
    for (const v of smembers(st, K.userVideos(u)).sort()) {
      const s = stateFromHash(hgetall(st, K.userVideo(u, v))) || {};
      rows[v] = { label: s.completed || 0, playtime: s.playtime_sec || 0 };
    }
    return rows;
  }

  // rows 에서 키가 exclude 인 줄을 거른 나머지로 n_videos(줄 수), completion_rate(label 평균), avg_playtime(playtime 평균)을 낸다.
  function userStats(rows, exclude) {
    const xs = Object.keys(rows).filter((v) => v !== exclude).map((v) => rows[v]);
    if (!xs.length) return { n_videos: 0, completion_rate: 0, avg_playtime: 0 };
    const sum = (f) => xs.reduce((a, r) => a + r[f], 0);
    return { n_videos: xs.length, completion_rate: sum('label') / xs.length, avg_playtime: sum('playtime') / xs.length };
  }

  // videos 마다 K.video(v) 의 total_playtime, completed_count 와 K.viewers(v) 의 원소 수를 읽는다. u 가 그 집합에 있으면
  // viewers 에서 1, total 에서 rows[v].playtime, done 에서 rows[v].label 을 덜고(rows 에 v 가 없으면 0) 0 아래는 0 으로 둔다.
  function videoStats(st, videos, u, rows) {
    const out = dict();
    for (const v of videos) {
      const h = hgetall(st, K.video(v));
      let viewers = scard(st, K.viewers(v));
      let total = parseInt(h.total_playtime || '0', 10) || 0, done = parseInt(h.completed_count || '0', 10) || 0;
      if (sismember(st, K.viewers(v), u)) {
        const mine = has(rows, v) ? rows[v] : { label: 0, playtime: 0 };
        viewers -= 1;
        total -= mine.playtime;
        done -= mine.label;
      }
      viewers = Math.max(viewers, 0);
      out[v] = { total_playtime: Math.max(total, 0), viewers: viewers, completion_rate: viewers ? Math.max(done, 0) / viewers : 0 };
    }
    return out;
  }

  // K.RANK 앞 max(k*3, 10)개를 top 으로 읽고, completed 가 참인 것은 건너뛰며 cands 와 xs(featurize 결과)를 같은 차례로 쌓는다.
  // rows 가 null 이면 후보마다 K.userVideo 해시를 읽고 userRows 로 rows 를 채운다. null 이 아니면 받은 rows 에서 completed 와
  // playtime_sec 를 꺼낸다(recommend 가 historyBudget 뒤에 넘긴 값이고, 실패했으면 빈 dict).
  function candidates(st, u, k, rows) {
    const top = zrevrange(st, K.RANK, 0, Math.max(k * 3, 10) - 1);
    let mine;
    if (rows === null) {
      mine = top.map(([v]) => stateFromHash(hgetall(st, K.userVideo(u, v))) || {});
      rows = userRows(st, u);
    } else {
      mine = top.map(([v]) => (has(rows, v) ? { completed: rows[v].label, playtime_sec: rows[v].playtime } : {}));
    }
    const vstats = videoStats(st, top.map(([v]) => v), u, rows);
    const cands = [], xs = [];
    top.forEach(([v, s], i) => {
      if (mine[i].completed) return;
      cands.push({ video_id: v, popularity: pyRound(s, 1), user_playtime_sec: has(mine[i], 'playtime_sec') ? mine[i].playtime_sec : 0 });
      xs.push(featurize(userStats(rows, v), vstats[v]));
    });
    return { cands: cands, xs: xs.length ? xs : null, timings: { redis_ms: null, candidates: top.length } };
  }

  // cands 에 score 를 붙이고 info 를 돌려준다. info 의 키 순서는 recommend() 가 timings 를 만들 때 그대로 쓰인다.
  // backend 가 bentoml 이면 breakerAllow → (model_fail 이 '1' 이면 breakerFail, 아니면 breakerOk) 차례로 부르고 info.breaker 를 적는다.
  // served 가 참(breakerOk 경로)이면 모든 c.score 를 null 로 두고 cands 순서를 그대로 둔다. 그 밖에는 score(MODEL, xs[i]) 로 채운다.
  function scoreCandidates(st, cands, xs, backend, ctl) {
    const info = { backend: backend };
    if (xs === null) return info;
    let served = false;
    if (backend === 'bentoml') {
      if (!breakerAllow(st)) {
        Object.assign(info, { backend: 'numpy', breaker: 'open', backend_error: '서킷 브레이커가 열려 있어 모델 서버를 부르지 않고 numpy로 대신 계산했습니다' });
      } else if (ctl.model_fail === '1') {
        breakerFail(st, MODEL_FAIL_WHY);
        Object.assign(info, { backend: 'numpy', backend_error: `모델 서버에 연결하지 못해 numpy로 대신 계산했습니다: ${MODEL_FAIL_WHY}` });
      } else {
        Object.assign(info, { model_server_ms: null, model_server: ctl.model_target === 'image' ? 'image' : 'code' });
        breakerOk(st);
        served = true;
      }
      info.breaker = st.breaker.state;
    }
    if (served) {
      cands.forEach((c) => { c.score = null; });
      return info;
    }
    info.model_ms = null;
    cands.forEach((c, i) => { c.score = score(MODEL, xs[i]); });
    cands.sort((a, b) => b.score - a.score);   // Array.prototype.sort 는 안정 정렬이라 같은 score 끼리는 top 의 차례가 남는다
    return info;
  }

  // { ok, attempts, ms } 를 계산한다. late(n) 은 n 번째 시도의 지연으로 slowMs 이고, slowOnce 가 참이면 n > 1 에서 0 이다.
  // timeoutMs <= 0 이면 attempts 1, ms 는 late(1) 이다. 아니면 n = 1..1+retries 를 돌며 late(n) <= timeoutMs 인 첫 n 에서 ok 로
  // 끝내고, 넘는 시도마다 ms 에 timeoutMs 를 더한다. 모두 넘으면 ok 가 false 다.
  function historyBudget(timeoutMs, slowMs, slowOnce, retries) {
    const late = (n) => (slowMs && !(slowOnce && n > 1) ? slowMs : 0);
    if (timeoutMs <= 0) return { ok: true, attempts: 1, ms: late(1) };
    const tries = 1 + Math.max(0, retries);
    let ms = 0;
    for (let n = 1; n <= tries; n++) {
      if (late(n) <= timeoutMs) return { ok: true, attempts: n, ms: ms + late(n) };
      ms += timeoutMs;
    }
    return { ok: false, attempts: tries, ms: ms };
  }

  // 캐시에 넣는 글자다. 파이썬 json.dumps(items) 와 같은 글자라 크기(STRLEN)도 원본과 같다.
  function cacheText(items) {
    const one = (c) => '{' + [
      `"video_id": ${pyDumps(c.video_id)}`, `"popularity": ${pyFloat(c.popularity)}`,
      `"user_playtime_sec": ${c.user_playtime_sec}`, `"score": ${c.score === null ? 'null' : pyFloat(c.score)}`,
    ].join(', ') + '}';
    return '[' + items.map(one).join(', ') + ']';
  }

  function recommend(st, u, q) {
    const a = parseQuery(q, RECOMMEND_IN);
    checkId(u);
    const ctl = readCtl(st, K.CTL_API, CTL_API_DEFAULTS);
    const slowMs = ctlInt(ctl.slow_ms, 0), timeoutMs = ctlInt(ctl.feature_timeout_ms, 200), ttl = ctlInt(ctl.cache_ttl_sec, 30);
    const mode = a.retrieval || ctl.candidate_source || 'popular';
    if (mode !== 'popular' && mode !== 'ann') throw new HttpError(400, 'retrieval은 popular, ann 중 하나여야 합니다');
    if (mode === 'ann') return null;   // ANN 후보는 벡터 DB 를 옮기는 단계가 맡는다
    const key = K.cache(u);
    if (!a.nocache) {
      const e = live(st, key);
      if (e && typeof e.v === 'string' && e.v) {
        return ok({ user_id: u, items: pyLoads(e.v).ok, cache: 'HIT', source: 'cache', ttl_sec: ttlOfEntry(st, e), retrieval: mode, timings: { total_ms: null } });
      }
    }
    const backend = ctl.model_backend || 'numpy';
    const hTimeout = ctlFloat(ctl.history_timeout_ms, 0), hSlow = ctlFloat(ctl.history_slow_ms, 0);
    let rows = null, history = null, degraded = [], wait = slowMs;
    if (hTimeout > 0 || hSlow > 0) {
      const b = historyBudget(hTimeout, hSlow, ctl.history_slow_once === '1', ctlInt(ctl.history_retries, 0));
      wait += b.ms;
      history = { ms: b.ms, attempts: b.attempts, timeout_ms: hTimeout };
      if (b.ok) rows = userRows(st, u);
      else {
        rows = dict();
        degraded = ['history_timeout'];
      }
    }
    // timeoutMs 가 0 이하일 때도 이 분기로 간다(asyncio.wait_for 에 0 이하를 주면 바로 TimeoutError 가 나는 것에 맞춘다)
    if (timeoutMs <= 0 || wait > timeoutMs) {
      const cost = Math.max(timeoutMs, 0);
      return withCost({
        user_id: u, items: popularItems(st).slice(0, a.k), cache: 'MISS', source: 'fallback', backend: backend,
        timed_out_after_ms: timeoutMs, retrieval: mode, timings: { slow_ms: slowMs, total_ms: cost || null },
      }, cost);
    }
    const got = candidates(st, u, a.k, rows);
    const info = scoreCandidates(st, got.cands, got.xs, backend, ctl);
    const items = got.cands.slice(0, a.k);
    let cacheError = null;
    if (!a.nocache && !degraded.length) {
      // ttl 이 0 이하면 키를 쓰지 않고 cacheError 를 채운다(Redis 의 SET EX 가 0 이하를 오류로 거절하는 것에 맞춘다)
      if (ttl > 0) st.db[key] = { v: cacheText(items), x: st.ms + ttl * 1000 };
      else cacheError = '캐시 Redis가 답하지 않아(ResponseError) 결과를 캐시에 넣지 못했습니다';
    }
    st.rev += 1;
    const out = {
      user_id: u, items: items, cache: cacheError ? 'SKIP' : 'MISS', source: 'model', backend: info.backend,
      backend_error: info.backend_error === undefined ? null : info.backend_error, cache_error: cacheError, ttl_sec: ttl, retrieval: mode,
    };
    if (ctlInt(ctl.coalesce_ms, 0) > 0) out.coalesced = 'leader';   // handle() 이 요청을 하나씩 끝까지 처리해 follower 가 생기지 않는다
    if (degraded.length) out.degraded = degraded;
    if (history) out.history = history;
    const timings = Object.assign({}, got.timings);
    for (const f of Object.keys(info)) if (f !== 'backend' && f !== 'backend_error') timings[f] = info[f];
    out.timings = Object.assign(timings, { slow_ms: slowMs, total_ms: wait || null });
    return withCost(out, wait);
  }

  function withCost(body, cost) {
    const res = ok(body);
    if (cost > 0) res.cost_ms = cost;
    return res;
  }

  // st.db 에서 'cache:' 로 시작하는 키만 delete 하고 지운 수를 돌려준다. 'gw:quota:' 키는 같은 저장소에 있어도 그대로다.
  function flushCache(st) {
    purge(st);
    const keys = Object.keys(st.db).filter((k) => k.startsWith('cache:'));
    keys.forEach((k) => { delete st.db[k]; });
    st.rev += 1;
    return { deleted: keys.length };
  }

  function resetHot(st) {
    delete st.db[K.HOT];
    st.rev += 1;
    return { ok: true };
  }

  // ---- 경로 ----------------------------------------------------------
  const EVENT_IN = [['user_id', 'str', true], ['video_id', 'str', true], ['action', 'str', true], ['ts', 'int', false]];
  const CTL_PROC_IN = [['paused', 'bool', false], ['replay', 'bool', false], ['hold_sec', 'float', false], ['delay_ms', 'int', false]];
  const ACTIONS_TEXT = '(' + ACTIONS.map((a) => `'${a}'`).join(', ') + ')';

  function pyBool(b) {
    return b ? 'True' : 'False';
  }

  // 검사를 마친 칸(e)의 action 을 대문자로 바꿔 돌려준다. 정한 action 이 아니면 400 이다.
  function actionOf(e) {
    const action = e.action.toUpperCase();
    if (!ACTIONS.includes(action)) throw new HttpError(400, `action은 ${ACTIONS_TEXT} 중 하나여야 합니다`);
    return action;
  }

  function toEvent(st, e) {
    return makeEvent(st, e.user_id, e.video_id, actionOf(e), e.ts !== null ? e.ts : Math.floor(st.ms / 1000));
  }

  function eventFromBody(st, body) {
    return toEvent(st, parseBody(body, EVENT_IN));
  }

  function postEvent(st, body) {
    return produce(st, [eventFromBody(st, body)])[0];
  }

  function bodyObject(body) {
    if (body === null || body === undefined) throw new Invalid([problem('body', 'missing')]);
    if (typeof body !== 'object' || Array.isArray(body)) throw new Invalid([problem('body', 'model_attributes_type')]);
    return body;
  }

  // 본문의 events 를 먼저, lines(한 줄에 「사용자 영상 action ts」)를 다음으로 보낸다. 칸 검사는 본문 전체를 먼저 본다.
  // lines 의 action 은 대문자로만 바꾸고, ts 가 정수가 아닌 줄이 있으면 원본처럼 서버 오류(500)다.
  function postBatch(st, body) {
    bodyObject(body);
    const list = has(body, 'events') ? body.events : null, lines = has(body, 'lines') ? body.lines : null;
    const detail = [], items = [];
    if (list !== null && !Array.isArray(list)) detail.push(problem('body.events', 'list_type'));
    else if (list) {
      list.forEach((item, i) => {
        if (!isObj(item)) {
          detail.push(problem(`body.events.${i}`, 'model_attributes_type'));
          return;
        }
        try {
          items.push(parseBody(item, EVENT_IN));
        } catch (err) {
          if (!(err instanceof Invalid)) throw err;
          err.detail.forEach((d) => detail.push(Object.assign({}, d, { where: `body.events.${i}` + d.where.slice('body'.length) })));
        }
      });
    }
    if (lines !== null && typeof lines !== 'string') detail.push(problem('body.lines', 'string_type'));
    if (detail.length) throw new Invalid(detail);
    items.forEach(actionOf);
    const events = items.map((e) => toEvent(st, e));
    for (const line of (lines || '').split(/\r\n|[\n\r\v\f\x1c-\x1e\x85\u2028\u2029]/)) {
      const f = line.trim().split(/\s+/);
      if (f.length !== 4) continue;
      const ts = pyInt(f[3]);
      if (ts === null) throw new HttpError(500, 'Internal Server Error');
      events.push(makeEvent(st, f[0], f[1], f[2].toUpperCase(), ts));
    }
    if (!events.length) throw new HttpError(400, '보낼 이벤트가 없습니다');
    return { count: events.length, sent: produce(st, events) };
  }

  // 검사 없이 받은 글자를 그대로 넣는다(16번 실험). 칸이 없으면 원본의 기본값이고, key 는 null 이어도 되며
  // 비거나 null 이면 Kafka 키를 broken 으로 넣는다.
  function postRaw(st, body) {
    bodyObject(body);
    const key = has(body, 'key') ? body.key : 'broken', text = has(body, 'value') ? body.value : RAW_DEFAULT, detail = [];
    if (key !== null && typeof key !== 'string') detail.push(problem('body.key', 'string_type'));
    if (typeof text !== 'string') detail.push(problem('body.value', 'string_type'));
    if (detail.length) throw new Invalid(detail);
    const at = produceRaw(st, key || 'broken', text);
    return { partition: at.partition, offset: at.offset, key: key, raw: text, note: '검사 없이 그대로 넣었고 처리기가 읽지 못하면 원문과 이유를 붙여 DLQ 토픽으로 보냅니다' };
  }

  // 시나리오 사용자 이름 뒤에 붙는 네 글자다. 누른 횟수에서 정해지고 누를 때마다 다르다.
  // 곱하는 수 7919 는 31^4 와 서로소라서 31^4 번 누를 때까지 겹치지 않는다.
  function scenarioTag(st) {
    const base = TAG_CHARS.length;
    st.tag += 1;
    let x = (st.tag * 7919) % (base ** 4), out = '';
    for (let i = 0; i < 4; i++) {
      out = TAG_CHARS[x % base] + out;
      x = Math.floor(x / base);
    }
    return out;
  }

  // 이름에서 정해지는 성향 값 lo~hi 다. 원본과 같은 식이라 같은 이름은 늘 같은 값이다.
  function trait(name, lo, hi) {
    return lo + (hi - lo) * ((crc32(name) % 1000) / 999);
  }

  // 5번 실험의 1000건이다. 원본과 같은 순서로 만들되(사용자 f00~f49 를 차례로, 영상 m01~m10, 세션 단위, 다음 세션은
  // 앞 세션이 끝난 뒤) 난수는 고정 씨앗에서 시작한다. 그래서 n 이 같으면 사용자, 영상, action, 시각 간격이 매번 같다.
  function floodEvents(st, n) {
    const rnd = seeded(FLOOD_SEED), int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
    const users = [], videos = [];
    for (let i = 0; i < 50; i++) users.push('f' + String(i).padStart(2, '0'));
    for (let i = 1; i <= 10; i++) videos.push('m' + String(i).padStart(2, '0'));
    const events = [];
    let t = Math.floor(st.ms / 1000) - 3600, i = 0;
    while (events.length < n) {
      const u = users[i % users.length], v = videos[Math.floor(rnd() * videos.length)];
      i += 1;
      t += int(1, 30);
      const finish = rnd() < 0.5 * trait(u, 0.15, 0.95) + 0.5 * trait(v, 0.25, 0.9);
      const seq = [['START', t], ['PLAY', t + 5]];
      let cur = t + 5;
      for (let k = int(0, 2); k > 0; k--) {
        cur += int(30, 300);
        seq.push(['PAUSE', cur]);
        cur += int(5, 60);
        seq.push(['PLAY', cur]);
      }
      cur += finish ? int(300, 900) : int(10, 240);
      seq.push([finish ? 'END' : 'PAUSE', cur]);
      for (const [a, ts] of seq) if (events.length < n) events.push(makeEvent(st, u, v, a, ts));
      t = cur;
    }
    return events;
  }

  // 시나리오의 답이다. 원본처럼 앞쪽 칸(plan) 다음에 이름과 설명, 보낸 것, 나중에 보낸 것, 건수가 온다.
  function scenarioBody(name, plan, sent) {
    return Object.assign(plan, { name: name }, SCENARIOS[name], { sent: sent, then: null, count: sent.length });
  }

  // 4번(late)은 첫 세 건을 보내고, 원본 서버가 hold_sec + 1.5 초를 잔 뒤 보내는 늦은 PAUSE 를 그 시각에 예약한다.
  // 답은 그만큼 기다렸다 끝나므로 status 대신 later(예약 번호, 예약한 이벤트, 답의 본문과 then 의 앞 칸)를 돌려주고 handle 이 resume 으로 바꾼다.
  function runScenario(st, name, q) {
    const n = queryInt(q, 'n', 1000);
    if (!has(SCENARIOS, name)) throw new HttpError(404, `모르는 시나리오 ${name}`);
    if (name === 'sample') return ok(runSample(st, name));
    if (name === 'flood') return ok(scenarioBody(name, { expected: { processed_delta: n } }, produce(st, floodEvents(st, n))));
    const u = `${{ duplicate: 'dup', out_of_order: 'ooo', late: 'late' }[name]}-${scenarioTag(st)}`;
    const v = { duplicate: 'v1', out_of_order: 'v2', late: 'v3' }[name];
    const now = Math.floor(st.ms / 1000), ev = (a, dt) => makeEvent(st, u, v, a, now + dt);
    if (name === 'duplicate') {
      const e3 = [ev('START', 0), ev('PLAY', 10), ev('PAUSE', 70)];
      return ok(scenarioBody(name, { user_id: u, video_id: v, expected: { playtime_sec: 60, dup_dropped_delta: 2 } }, produce(st, e3.concat([e3[2], e3[2]]))));
    }
    if (name === 'out_of_order') {
      const e3 = [ev('START', 0), ev('PLAY', 10), ev('PAUSE', 70)];
      return ok(scenarioBody(name, { user_id: u, video_id: v, expected: { hold_sec_0: 0, hold_sec_2: 60 } }, produce(st, [e3[0], e3[2], e3[1]])));
    }
    const wait = parseFloat(readCtl(st, K.CTL_PROC, CTL_PROC_DEFAULTS).hold_sec) + 1.5;
    const first = [ev('START', 0), ev('PLAY', 10), ev('END', 100)], late = [ev('PAUSE', 50)];
    const out = scenarioBody(name, { user_id: u, video_id: v, expected: { playtime_sec: 90, late_dropped_delta: 1 } }, produce(st, first));
    const cost = Math.round(wait * 1000);
    return { cost_ms: cost, later: { id: schedule(st, st.ms + cost, late), events: late, body: out, then: { waited_sec: wait } } };
  }

  function runSample(st, name) {
    const run = incr(st, K.SAMPLE_RUNS);
    const suffix = run === 1 ? '' : `_${run}`;
    const sent = produce(st, SAMPLE.events.map(([u, v, a, t]) => makeEvent(st, u + suffix, v + suffix, a, t)));
    const part1 = {}, part2 = {};
    for (const [u, v, p, c] of SAMPLE.part1) part1[`${u}${suffix} ${v}${suffix}`] = `${p} ${pyBool(c)}`;
    for (const [v, a, b, c, d] of SAMPLE.part2) part2[`${v}${suffix}`] = `${a} ${b} ${pyNum(c)} ${pyNum(d)}`;
    return Object.assign({ run: run, suffix: suffix, expected: { part1: part1, part2: part2 }, name: name }, SCENARIOS[name],
      { sent: sent, then: null, count: sent.length });
  }

  // idx:pairs 를 정렬해 앞에서 limit 줄을 읽는다. 영상 줄의 평균과 완주율은 해시와 시청자 수로 그때 계산한다.
  function allFeatures(st, limit) {
    const all = smembers(st, K.PAIRS).sort();
    const rows = all.slice(0, limit).map((p) => {
      const i = p.indexOf('|');
      const u = p.slice(0, i), v = p.slice(i + 1);
      return Object.assign({ user_id: u, video_id: v }, stateFromHash(hgetall(st, K.userVideo(u, v))) || {});
    });
    const videos = smembers(st, K.VIDEOS).sort().map((v) => {
      const h = hgetall(st, K.video(v));
      const viewers = scard(st, K.viewers(v));
      const total = parseInt(h.total_playtime || '0', 10) || 0;
      const done = parseInt(h.completed_count || '0', 10) || 0;
      return {
        video_id: v, unique_viewers: viewers, total_playtime_sec: total,
        avg_playtime_sec: viewers ? pyRound(total / viewers, 2) : 0,
        completion_rate: viewers ? pyRound(done / viewers, 3) : 0, completed_count: done,
      };
    });
    return { pairs: rows, videos: videos, pair_count: all.length, shown: rows.length };
  }

  // 단건 조회는 핫키 기록(hot:keys)도 올린다.
  function getFeature(st, u, v) {
    const key = K.userVideo(u, v);
    const h = hgetall(st, key);
    const out = { key: key, exists: Object.keys(h).length > 0, features: stateFromHash(h) || {}, redis_ms: null, round_trips: 2 };
    zincrby(st, K.HOT, key, 1);
    st.rev += 1;
    return out;
  }

  // 배치 조회다. pairs 는 [사용자, 영상] 의 목록이고, 원본은 HGETALL 과 핫키 기록을 파이프라인 하나에 담아 왕복이 1번이다.
  // 둘로 풀리지 않는 항목이 있으면 원본처럼 서버 오류(500)다.
  function featuresBatch(st, body) {
    bodyObject(body);
    const pairs = has(body, 'pairs') ? body.pairs : undefined, detail = [];
    if (pairs === undefined) detail.push(problem('body.pairs', 'missing'));
    else if (!Array.isArray(pairs)) detail.push(problem('body.pairs', 'list_type'));
    else {
      pairs.forEach((p, i) => {
        if (!Array.isArray(p)) detail.push(problem(`body.pairs.${i}`, 'list_type'));
        else p.forEach((x, j) => { if (typeof x !== 'string') detail.push(problem(`body.pairs.${i}.${j}`, 'string_type')); });
      });
    }
    if (detail.length) throw new Invalid(detail);
    if (pairs.some((p) => p.length !== 2)) throw new HttpError(500, 'Internal Server Error');
    const items = pairs.map(([u, v]) => {
      const key = K.userVideo(u, v), h = hgetall(st, key);
      zincrby(st, K.HOT, key, 1);
      return { key: key, exists: Object.keys(h).length > 0, features: stateFromHash(h) || {} };
    });
    if (items.length) st.rev += 1;
    return { count: items.length, items: items, redis_ms: null, round_trips: 1 };
  }

  function checkSample(st, run) {
    if (run === null) run = parseInt(sget(st, K.SAMPLE_RUNS) || '1', 10);
    const suffix = run === 1 ? '' : `_${run}`;
    const rows = [];
    let ok = true;
    for (const [u, v, pt, done] of SAMPLE.part1) {
      const s = stateFromHash(hgetall(st, K.userVideo(u + suffix, v + suffix))) || {};
      const seen = Object.keys(s).length > 0;
      const actual = `${seen ? s.playtime_sec : '-'} ${seen ? pyBool(Boolean(s.completed)) : '-'}`;
      const good = s.playtime_sec === pt && Boolean(s.completed || 0) === done;
      ok = ok && good;
      rows.push({ part: 1, key: `${u}${suffix} ${v}${suffix}`, expected: `${pt} ${pyBool(done)}`, actual: actual, ok: good });
    }
    for (const [v, viewers, total, avg, rate] of SAMPLE.part2) {
      const h = hgetall(st, K.video(v + suffix));
      const n = scard(st, K.viewers(v + suffix));
      const t = parseInt(h.total_playtime || '0', 10) || 0;
      const d = parseInt(h.completed_count || '0', 10) || 0;
      const actual = `${n} ${t} ${n ? pyNum(pyRound(t / n, 1)) : '-'} ${n ? pyNum(pyRound(d / n, 2)) : '-'}`;
      const good = n === viewers && t === total && n > 0 && Math.abs(t / n - avg) < 1e-6 && Math.abs(d / n - rate) < 1e-6;
      ok = ok && good;
      rows.push({ part: 2, key: `${v}${suffix}`, expected: `${viewers} ${total} ${pyNum(avg)} ${pyNum(rate)}`, actual: actual, ok: good });
    }
    return { ok: ok, run: run, rows: rows };
  }

  // 보낸 칸만 바꾼다. replay 는 플래그만 켜고, 처리기가 다음 바퀴에 다시 읽은 뒤 끈다.
  function ctlProcessor(st, body) {
    const b = parseBody(body, CTL_PROC_IN);
    const mapping = {};
    if (b.paused !== null) mapping.paused = b.paused ? '1' : '0';
    if (b.replay) mapping.replay = '1';
    if (b.hold_sec !== null) mapping.hold_sec = pyNum(Math.max(0, b.hold_sec));
    if (b.delay_ms !== null) mapping.delay_ms = String(Math.max(0, b.delay_ms));
    if (Object.keys(mapping).length) {
      hset(st, K.CTL_PROC, mapping);
      st.rev += 1;
    }
    return readCtl(st, K.CTL_PROC, CTL_PROC_DEFAULTS);
  }

  // 처리기는 0.25초 경계마다 돌므로 마지막 경계가 마지막 심장박동이다.
  function lastBeatMs(st) {
    return Math.floor(st.ms / TICK_MS) * TICK_MS;
  }

  const SCALE_IN = [['on', 'bool', true]];

  // 블로그 판의 처리기 추가 버튼(12번 실험)이다. 원본은 터미널의 scripts/scale.sh 가 둘째 처리기를 켜고 끈다.
  // 수가 바뀌면 그때부터 REBALANCE_MS 동안 파티션을 다시 나눈다.
  function ctlScale(st, body) {
    const procs = parseBody(body, SCALE_IN).on ? 2 : 1;
    if (procs !== st.procs) {
      st.procs = procs;
      st.rebalanceUntil = st.ms + REBALANCE_MS;
      st.rev += 1;
    }
    return { instances: st.procs };
  }

  // 처리기마다의 심장박동이다. 다시 나누는 동안은 배정이 비어 있고, 버퍼는 파티션을 맡은 대의 것으로 센다.
  function instanceRows(st, ctl) {
    const settling = rebalancing(st), aliveAt = lastBeatMs(st) / 1000, paused = ctl.paused === '1';
    return MEMBERS[st.procs].map((m) => ({
      instance: m.name, alive: true, alive_at: aliveAt, assignment: settling ? [] : m.parts.slice(),
      buffered: m.parts.reduce((a, p) => a + st.bufs[p].length, 0), paused: paused,
    }));
  }

  // 원본 API 가 심장박동들을 합친 모양이다. 수는 숫자로, 나머지 칸은 해시에 적힌 글자로 낸다.
  function procInfo(st, ctl) {
    const rows = instanceRows(st, ctl);
    const all = [].concat(...rows.map((r) => r.assignment)).sort((a, b) => a - b);
    return {
      alive_at: lastBeatMs(st) / 1000, buffered: rows.reduce((a, r) => a + r.buffered, 0), paused: ctl.paused === '1' ? '1' : '0',
      hold_sec: pyNum(parseFloat(ctl.hold_sec)), delay_ms: String(Math.trunc(parseFloat(ctl.delay_ms))),
      assignment: '[' + all.join(', ') + ']', instances: rows,
    };
  }

  // 처리기 심장박동 키(proc:info:<이름>)와 값이다. 처리기가 바퀴마다 다시 쓰고 HEARTBEAT_TTL_SEC 동안 쓰지 않으면
  // 사라지는 해시라서 저장하지 않고 읽을 때 만든다.
  function heartbeats(st) {
    const ctl = readCtl(st, K.CTL_PROC, CTL_PROC_DEFAULTS), beat = lastBeatMs(st);
    return instanceRows(st, ctl).map((r) => [`${K.PROC_INFO}:${r.instance}`, {
      h: dict({
        instance: r.instance, alive_at: pyNum(beat / 1000), buffered: String(r.buffered), paused: r.paused ? '1' : '0',
        hold_sec: pyNum(parseFloat(ctl.hold_sec)), delay_ms: String(Math.trunc(parseFloat(ctl.delay_ms))), assignment: '[' + r.assignment.join(', ') + ']',
      }),
      x: beat + HEARTBEAT_TTL_SEC * 1000,
    }]);
  }

  // 저장소 하나(피처 Redis 'feat', 캐시 Redis 'cache')의 [키, 값] 목록이다. 피처 Redis 에는 심장박동 키도 있다.
  function redisView(st, store) {
    purge(st);
    const out = Object.keys(st.db).filter((k) => storeOf(k) === store).map((k) => [k, st.db[k]]);
    return store === 'feat' ? out.concat(heartbeats(st)) : out;
  }

  // e.v 를 pyLoads 로 읽어 ok 가 있으면 그 값, 없으면 e.v 를 돌려준다.
  function cacheValue(e) {
    const got = typeof e.v === 'string' ? pyLoads(e.v) : {};
    return 'ok' in got ? got.ok : e.v;
  }

  function redisState(st) {
    purge(st);
    const keys = Object.keys(st.db);
    return {
      features: allFeatures(st, 200),
      rank: zrevrange(st, K.RANK, 0, 9).map(([v, s]) => ({ video_id: v, score: pyRound(s, 1) })),
      hot: zrevrange(st, K.HOT, 0, 9).map(([k, c]) => ({ key: k, count: Math.trunc(c) })),
      cache: keys.filter((k) => k.startsWith('cache:')).sort().slice(0, 20).map((k) => ({ key: k, ttl_sec: ttlOf(st, k), value: cacheValue(st.db[k]) })),
      cache_store: {
        alive: true, dbsize: redisView(st, 'cache').length, memory_used: 0, maxmemory: '32.00M', policy: 'allkeys-lru',
        evicted_keys: 0, hits: 0, misses: 0, hit_rate: null, errors: { get: 0, set: 0, quota: 0 },
      },
      dedupe_keys: keys.filter((k) => k.startsWith('dedupe:')).length,
      dbsize: redisView(st, 'feat').length,   // 처리기 심장박동 키(proc:info:<이름>)도 센다
      memory_used: null,
    };
  }

  // 벌크헤드와 요청 합치기 칸이다. 가상 랩은 요청을 하나씩 끝까지 처리하므로 처리 중인 요청 수(inflight), 막은 수, 합친 수가 늘 0 이다.
  function bulkheadState(ctl) {
    return { client_limit: ctlInt(ctl.bulkhead_client, 0), model_pool: ctlInt(ctl.model_pool, 0), inflight: {}, rejected: 0, model_inflight: 0, model_full: 0 };
  }

  function coalesceState(ctl) {
    return {
      window_ms: ctlInt(ctl.coalesce_ms, 0), requests: 0, model_calls: 0, rows: 0, followers: 0,
      groups: {}, avg_group: null, inflight_users: 0,
    };
  }

  // 걸린 시간과 초당 건수는 장비가 측정하던 값이라 null 로 둔다. 요청 수만 센다.
  // 게이트웨이 칸의 clients 는 토큰 버킷을 가진 호출자 수다.
  function apiState(st) {
    const ctl = readCtl(st, K.CTL_API, CTL_API_DEFAULTS);
    const byPath = {};
    Object.keys(st.reqs.paths).sort().forEach((p) => { byPath[p] = { n: st.reqs.paths[p], p50: null, p99: null }; });
    return {
      ctl: ctl, count: st.reqs.count, qps_10s: null,
      latency_ms: { p50: null, p95: null, p99: null, max: null },
      by_path: byPath, recent: st.reqs.recent.slice(0, REQ_SHOWN).map((r) => Object.assign({}, r)),
      uptime_sec: pyRound((st.ms - st.t0) / 1000, 0),
      breaker: breakerSnapshot(st),
      gw: { stat: intsOf(hgetall(st, K.GW_STAT)), guarded: GW_GUARDED.slice(), clients: Object.keys(st.buckets).length },
      bulkhead: bulkheadState(ctl),
      coalesce: coalesceState(ctl),
    };
  }

  function getState(st) {
    purge(st);
    const ctl = readCtl(st, K.CTL_PROC, CTL_PROC_DEFAULTS);
    const info = procInfo(st, ctl);
    const ago = (st.ms - lastBeatMs(st)) / 1000;
    return {
      now: st.ms / 1000,
      kafka: Object.assign(kafkaState(st), { recent_produced: lrange(st, K.RECENT_PRODUCED, 0, 19) }),
      processor: {
        alive: ago < 5, alive_sec_ago: pyRound(ago, 1), info: info,
        ctl: Object.assign({}, CTL_PROC_DEFAULTS, hgetall(st, K.CTL_PROC)),
        stat: intsOf(hgetall(st, K.STAT)),
        recent: lrange(st, K.RECENT_PROCESSED, 0, 19),
      },
      redis: redisState(st),
      api: apiState(st),
    };
  }

  // 폴백 상태를 돌려준다. 인기순 목록은 rank:videos 위 10개이고, 새로 채운 시각은 5초 경계로 본다.
  function fallbackState(st) {
    const ctl = readCtl(st, K.CTL_API, CTL_API_DEFAULTS);
    const every = POPULAR_EVERY_SEC * 1000;
    const atMs = st.t0 + Math.floor((st.ms - st.t0) / every) * every;
    const params = NUMPY_SHAPES.reduce((a, s) => a + s.reduce((x, y) => x * y, 1), 0);
    return {
      popular: {
        items: popularItems(st),
        refreshed_at: atMs / 1000, age_sec: pyRound((st.ms - atMs) / 1000, 1), every_sec: POPULAR_EVERY_SEC,
        from: '피처 Redis의 rank:videos 위 10개',
      },
      numpy: { params: params, bytes: params * 4, seed: 42, made_at: st.t0 / 1000 },
      breaker: breakerSnapshot(st), backend: ctl.model_backend || 'numpy',
      timeout_ms: Math.trunc(parseFloat(ctl.feature_timeout_ms || '200')), pid: null,
    };
  }

  // ---- 이벤트 추적과 저장소 조회 ---------------------------------------
  function plain(h) {
    return Object.assign({}, h);
  }

  function hashOrNull(st, key) {
    const h = hgetall(st, key);
    return Object.keys(h).length ? plain(h) : null;
  }

  // 파티션 로그에서 오프셋 하나를 읽는다. 로그에 없으면 null 이다.
  function kafkaMessage(st, p, offset) {
    const part = st.parts[p];
    if (!part || offset < part.base || offset >= endOf(part)) return null;
    const m = part.log[offset - part.base];
    return { partition: p, offset: offset, timestamp_ms: m[2], key: m[0], value: messageValue(m[1]) };
  }

  const MAX_SCAN = 50000;   // 메시지 읽기 한 번에 훑는 메시지 수의 한도

  // 파티션 하나를 start 부터 읽는다. keep 이 있으면 끝까지 훑으며 맞는 것을 모으고, 없으면 n 건에서 멈춘다.
  // 읽기만 하므로 처리기의 커밋과 읽는 자리는 움직이지 않는다.
  function readPartition(st, p, start, n, keep) {
    const part = st.parts[p], begin = part.base, end = endOf(part);
    const from = Math.max(begin, Math.min(start, end)), messages = [];
    let at = from, scanned = 0;
    while (at < end && scanned < MAX_SCAN && (keep || messages.length < n)) {
      const m = part.log[at - begin];
      scanned += 1;
      if (!keep || keep(m)) messages.push(kafkaMessage(st, p, at));
      at += 1;
    }
    return { begin: begin, end: end, from_offset: from, read_until: at, scanned: scanned, messages: messages };
  }

  function clamp(x, lo, hi) {
    return Math.max(lo, Math.min(x, hi));
  }

  const PARTS_TEXT = '[' + Array.from({ length: N_PARTS }, (_, p) => p).join(', ') + ']';
  const MESSAGES_IN = [['partition', 'int', 0], ['offset', 'int', 0], ['n', 'int', 20]];

  // 파티션 하나의 offset 부터 n 건이다. offset 이 음수면 끝에서 n 건이다.
  function kafkaMessages(st, q) {
    const a = parseQuery(q, MESSAGES_IN), n = clamp(a.n, 1, 200);
    const info = kafkaState(st).partitions.find((x) => x.partition === a.partition);
    if (!info) throw new HttpError(404, `파티션은 ${PARTS_TEXT} 중 하나여야 합니다`);
    const res = readPartition(st, a.partition, a.offset < 0 ? Math.max(info.begin, info.end - n) : a.offset, n, null);
    const command = `${KAFKA_CLI('kafka-console-consumer.sh')} --topic ${TOPIC} --partition ${a.partition} --offset ${res.from_offset} --max-messages ${n} `
      + '--property print.offset=true --property print.key=true --property print.timestamp=true';
    return Object.assign({ topic: TOPIC, partition: a.partition, committed: info.committed, lag: info.lag, n: n, command: command }, res);
  }

  const BY_KEY_IN = [['user_id', 'str'], ['n', 'int', 30]];

  // 키(user_id)가 가는 파티션을 계산하고 그 파티션을 처음부터 읽어 그 키의 메시지 끝 n 건을 돌려준다.
  function kafkaByKey(st, q) {
    const a = parseQuery(q, BY_KEY_IN), n = clamp(a.n, 1, 200);
    const hash = (murmur2(a.user_id) & 0x7fffffff) >>> 0, p = partitionOf(a.user_id, N_PARTS);
    const res = readPartition(st, p, 0, n, (m) => m[0] === a.user_id), messages = res.messages;
    delete res.messages;
    return Object.assign({
      user_id: a.user_id, hash: hash, partitions: N_PARTS, partition: p,
      rule: `murmur2(${pyRepr(a.user_id)}) = ${hash}, ${hash} % ${N_PARTS} = ${p}`,
      matched: messages.length, messages: messages.slice(-n),
    }, res);
  }

  // DLQ 토픽(파티션 하나)의 끝에서 n 건이다. 최근 것이 먼저다.
  function kafkaDlq(st, q) {
    const n = clamp(queryInt(q, 'n', 20), 1, 100), d = st.dlq, begin = d.end - d.log.length, messages = [];
    for (let o = Math.max(begin, d.end - n); o < d.end; o++) {
      const [ms, key, rec] = d.log[o - begin];
      messages.push({ partition: 0, offset: o, timestamp_ms: ms, key: key, value: Object.assign({}, rec) });
    }
    const stat = parseInt(hgetall(st, K.STAT).dlq || '0', 10) || 0;
    return { topic: DLQ_TOPIC, end: d.end, stat_dlq: stat, messages: messages.reverse() };
  }

  // UTF-8 바이트 하나를 글자 하나로 옮긴 문자열이다. Redis 의 패턴은 바이트 단위로 맞추므로 패턴과 키를 이 모양으로 바꿔 비교한다.
  function bytesOf(text) {
    return utf8(text).map((b) => String.fromCharCode(b)).join('');
  }

  // Redis 의 glob 패턴(*, ?, [abc], [a-z], [^a], 역슬래시 이스케이프)을 바이트 문자열에 맞추는 정규식으로 바꾼다.
  // Redis 와 같이 ? 는 한 바이트이고, [ 가 닫히지 않으면 패턴 끝에서 닫고, 범위의 양 끝이 거꾸로면 바꿔 읽는다.
  function globRe(pattern) {
    const s = Array.from(bytesOf(pattern)), esc = (c) => c.replace(/[\\^$.*+?()[\]{}|\/-]/g, '\\$&');
    let out = '';
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '*') out += '[\\s\\S]*';
      else if (c === '?') out += '[\\s\\S]';
      else if (c === '\\' && i + 1 < s.length) out += esc(s[++i]);
      else if (c !== '[') out += esc(c);
      else {
        let j = i + 1, body = '';
        const not = s[j] === '^';
        if (not) j += 1;
        while (j < s.length && s[j] !== ']') {
          if (s[j] === '\\' && j + 1 < s.length) {
            body += esc(s[j + 1]);
            j += 2;
          } else if (j + 2 < s.length && s[j + 1] === '-') {
            const [lo, hi] = [s[j], s[j + 2]].sort((x, y) => x.charCodeAt(0) - y.charCodeAt(0));
            body += `${esc(lo)}-${esc(hi)}`;
            j += 3;
          } else {
            body += esc(s[j]);
            j += 1;
          }
        }
        out += body ? `[${not ? '^' : ''}${body}]` : not ? '[\\s\\S]' : '(?!)';
        i = j;
      }
    }
    return new RegExp('^' + out + '$');
  }

  const KEYS_IN = [['pattern', 'str', 'feat:user:*'], ['limit', 'int', 100]];
  const SCAN_CAP = 20000;   // 패턴에 맞는 키를 세는 한도

  // 패턴에 맞는 키를 이름 순서로 앞 limit 개 보여 준다. 키마다 자료형, TTL, 크기를 붙인다.
  function redisKeys(st, q) {
    const a = parseQuery(q, KEYS_IN), limit = clamp(a.limit, 1, 500), re = globRe(a.pattern);
    const rows = redisView(st, storeOf(a.pattern)).filter(([k]) => re.test(bytesOf(k))).slice(0, SCAN_CAP)
      .sort(([x], [y]) => (x < y ? -1 : x > y ? 1 : 0));
    const keys = rows.slice(0, limit).map(([k, e]) => ({ key: k, type: typeOfEntry(e), ttl: ttlOfEntry(st, e), size: sizeOfEntry(e) }));
    return { pattern: a.pattern, matched: rows.length, shown: keys.length, keys: keys, command: `scripts/redis-cli.sh --scan --pattern '${a.pattern}'` };
  }

  const KEY_CAP = 200;   // 키 하나의 값에서 보여 주는 원소 수

  // 키 하나의 값이다. 자료형마다 읽는 명령이 다르고, 리스트 원소와 문자열은 JSON 으로 읽히면 읽은 값이다.
  function redisKey(st, q) {
    const name = parseQuery(q, [['name', 'str']]).name;
    const hit = redisView(st, storeOf(name)).find(([k]) => k === name);
    if (!hit) throw new HttpError(404, `${name}은 TTL이 다 됐거나 지워져서 없는 키입니다`);
    const e = hit[1], type = typeOfEntry(e), size = sizeOfEntry(e);
    const loads = (x) => { const got = pyLoads(x); return 'ok' in got ? got.ok : x; };
    let command, value;
    if (type === 'hash') {
      command = `HGETALL ${name}`;
      value = plain(e.h);
    } else if (type === 'set') {
      command = `SMEMBERS ${name}`;
      value = Object.keys(e.s).sort().slice(0, KEY_CAP);
    } else if (type === 'zset') {
      command = `ZREVRANGE ${name} 0 ${KEY_CAP - 1} WITHSCORES`;
      value = zsorted(e.z).slice(0, KEY_CAP).map(([m, score], i) => ({ rank: i + 1, member: m, score: score }));
    } else if (type === 'list') {
      command = `LRANGE ${name} 0 ${KEY_CAP - 1}`;
      value = e.l.slice(0, KEY_CAP).map((x) => (typeof x === 'string' ? loads(x) : JSON.parse(JSON.stringify(x))));
    } else {
      command = `GET ${name}`;
      value = loads(e.v);
    }
    return { key: name, type: type, ttl: ttlOfEntry(st, e), size: size, truncated: size > KEY_CAP && type !== 'string', command: `scripts/redis-cli.sh ${command}`, value: value };
  }

  // Redis 키 종류 표다. 줄마다 [패턴, 자료형, 무엇을 담는지, 누가 쓰고 읽는지]이고 원본 랩의 표와 같은 순서다.
  // 키 하나는 위에서부터 처음 맞는 패턴의 줄에 센다
  const REDIS_FAMILIES = Object.freeze([
    ['feat:user:*', 'hash', '사용자 한 명이 영상 하나를 본 시청 기록의 상태이며 필드는 playtime_sec, completed, open_play_ts, last_ts, events입니다', '처리기가 쓰고 API가 읽습니다'],
    ['feat:video:*', 'hash', '영상 하나의 누적값이며 total_playtime과 completed_count를 HINCRBY로 더합니다', '처리기가 쓰고 API가 읽습니다'],
    ['viewers:*', 'set', '영상을 본 사용자 집합이고 고유 시청자 수는 SCARD로 셉니다', '처리기가 쓰고 API가 읽습니다'],
    ['idx:pairs', 'set', 'KEYS 명령 없이 피처 표를 그릴 때 쓰는 시청 기록(user|video) 목록입니다', '처리기가 쓰고 API가 읽습니다'],
    ['idx:videos', 'set', '영상 목록', '처리기가 쓰고 API가 읽습니다'],
    ['idx:user:*', 'set', '사용자가 본 영상 목록이며 추천할 때는 이 목록으로 그 사용자의 다른 영상 완주율, 평균 재생 시간, 본 영상 수를 셉니다', '처리기가 쓰고 API가 읽습니다'],
    ['rank:videos', 'zset', '총 재생 시간을 점수로 쓰는 영상 랭킹이며, 추천은 위에서부터 k의 3배(적어도 10편)를 후보로 읽으므로 기본 k=5면 상위 15편이 후보입니다', '처리기가 더하고 API가 읽습니다'],
    ['hot:keys', 'zset', '피처 키마다 조회된 횟수이며 핫키 실험(11번)에서 이 값을 봅니다', 'API가 씁니다'],
    ['cache:recommend:*', 'string', '캐시 Redis(cp-redis-cache)에 있는 추천 결과 캐시이며 TTL은 30초이고 그 사용자가 영상을 끝까지 보면 바로 지웁니다', 'API가 쓰고 읽습니다'],
    ['dedupe:*', 'string', 'TTL이 300초인 중복 제거 표시이며 같은 event_id가 또 오면 버립니다', '처리기가 SET NX로 씁니다'],
    ['stat', 'hash', '처리기 카운터이며 필드는 processed, dup_dropped, late_dropped, reordered, ticks, dlq, replays, cache_errors입니다', '처리기가 씁니다'],
    ['proc:info:*', 'hash', '인스턴스마다 하나씩 있는 처리기 심장박동이며 필드는 instance, alive_at, buffered, paused, hold_sec, delay_ms, assignment입니다', '처리기가 루프를 돌 때마다(대개 0.25초마다) 쓰며 10초 동안 새로 쓰지 않으면 사라집니다'],
    ['ctl:processor', 'hash', '처리기 제어 플래그이고 필드는 paused, replay, hold_sec, delay_ms입니다', '화면이 바꾸고 처리기가 읽습니다'],
    ['ctl:api', 'hash', 'API 제어 플래그이고 필드는 slow_ms, feature_timeout_ms, cache_ttl_sec, model_backend, model_target, candidate_source, model_fail, bulkhead_client, model_pool, coalesce_ms, history_timeout_ms, history_retries, history_slow_ms, history_slow_once와 게이트웨이 한도입니다', '화면이 바꾸고 API가 읽습니다'],
    ['gw:stat', 'hash', '게이트웨이가 막은 횟수이며 필드는 429_rate, 429_quota, 429_bulkhead, 413, 422, 401, 403입니다', 'API 미들웨어가 씁니다'],
    ['gw:quota:*', 'string', '분당 쿼터에 쓰는 클라이언트별 이번 분 요청 수로, 캐시 Redis에 있고 TTL은 120초입니다', 'API가 INCR로 씁니다'],
    ['recent:processed', 'list', '처리기가 방금 적용한 이벤트 50건이며 처리기 상자의 「자세히」가 이 목록을 보여 줍니다', '처리기가 씁니다'],
    ['recent:produced', 'list', 'API가 방금 보낸 메시지 100건이며 프로듀서 상자의 「자세히」가 이 목록을 보여 줍니다', 'API가 씁니다'],
    ['recent:dlq', 'list', '처리기가 DLQ로 보낸 메시지의 원문과 이유 20건이며 이 목록을 읽는 화면은 없고 정본은 DLQ 토픽입니다', '처리기가 씁니다'],
    ['contract:item:*', 'string', '모델 API 영상 저장소의 영상 문서 JSON입니다', 'API가 씁니다'],
    ['contract:items:by_processed', 'zset', '영상 ID를 바뀐 시각 순서로 두며 모델 API 캐시가 지난 폴링 뒤에 바뀐 문서만 읽을 때 씁니다', 'API가 씁니다'],
    ['contract:impressions', 'list', 'Kafka impressions 토픽과 같은 줄을 담은 노출 로그 최근 5000줄이며 새로 들어온 줄이 앞에 옵니다', 'API의 serve/show가 씁니다'],
    ['retrieval:index', 'hash', 'ANN 색인 컬렉션 이름과 모델 버전입니다', '인덱서가 씁니다'],
    ['retrieval:indexer', 'hash', '인덱서 상태이며 중계한 수와 읽은 수, 남은 아웃박스, 마지막 오류가 들어 있습니다', '인덱서가 씁니다'],
    ['meta:sample_runs', 'string', '예제(1번 실험)를 보낸 횟수입니다', 'API가 씁니다'],
    ['fl:feat:user:*', 'hash', 'Flink가 쓴 시청 기록(user, video) 상태의 복사본이며 필드는 playtime_sec, completed, open_play_ts, last_ts, events와 pending(대기), wm(워터마크), late입니다', 'Flink 작업이 쓰고 원본 상태는 Flink 안(ValueState)에 있습니다'],
    ['fl:stat', 'hash', 'Flink 카운터이며 필드는 processed, late_dropped, timers, bad_records입니다', 'Flink 작업이 씁니다'],
    ['fl:dlq', 'list', 'Flink 작업이 읽지 못한 메시지의 원문과 이유 20건이며 이런 메시지의 수는 fl:stat의 bad_records로 셉니다', 'Flink 작업이 씁니다'],
    ['fl:savepoints', 'list', '찍은 세이브포인트의 경로와 시각이며 scripts/flink.sh restore는 이 가운데 가장 최근 것을 씁니다', 'API가 씁니다'],
    ['fl:recent', 'list', 'Flink가 방금 적용한 이벤트 50건이며 기다린 초(wait_sec)와 그때의 워터마크가 함께 있습니다', 'Flink 작업이 씁니다'],
    ['fl:late', 'list', 'Flink가 늦은 데이터로 뺀 이벤트 20건이며 도착 때의 워터마크와 늦은 초가 함께 있습니다', 'Flink 작업이 씁니다'],
    ['fl:idx:pairs', 'set', 'Flink가 본 시청 기록(user|video) 목록', 'Flink 작업이 씁니다'],
    ['fl:wm', 'string', 'Flink 연산자가 마지막으로 본 워터마크(초)', 'Flink 작업이 씁니다'],
    ['fl:maxts', 'string', 'Flink가 본 가장 큰 ts이며 시계 이벤트(TICK)와 다음 데이터의 시작 시각을 이 값으로 정합니다', 'Flink 작업이 씁니다'],
    ['fl:info', 'hash', 'Flink 작업의 심장박동이며 필드는 alive_at, subtask와 서브태스크 번호가 붙은 alive_at_0, alive_at_1입니다', 'Flink 작업이 씁니다'],
    ['meta:flink_runs', 'string', 'Flink 페이지에서 데이터를 보낸 횟수이며 이 번호가 영상 이름 뒤에 _f번호로 붙습니다', 'API가 씁니다'],
    ['meta:flink_bases', 'hash', 'Flink 페이지에서 보낸 데이터마다의 시작 시각이며 화면의 +N 표시에 씁니다', 'API가 씁니다'],
    ['hist_h:current', 'string', '시간 단위 이력 적재에서 지금 읽을 세대 이름이며 새 세대를 다 쓴 뒤에 이 값 하나를 바꿉니다', '배치가 씁니다'],
    ['hist_h:meta', 'hash', '마지막 시간 단위 적재의 정각, 사용자 수, 시청 기록 수, 걸린 시간입니다', '배치가 씁니다'],
    ['hist_h:g*', 'hash', '시간 단위로 올린 사용자 한 명의 시청 기록으로, 세대마다 키가 따로 있고 필드는 영상이며 값은 라벨, 재생 시간, 마지막 시각입니다', '배치가 쓰고 API가 비교할 때 읽습니다'],
    ['blocks:log', 'list', '구조 블록 랭킹 모델의 학습 로그 줄', '학습이 씁니다'],
    ['blocks:runs', 'list', '구조 블록 랭킹 모델의 학습 기록(모델 2개의 지표)', '학습이 씁니다'],
    ['ctr:log', 'list', '클릭 모델 학습 로그 줄', '학습이 씁니다'],
    ['ctr:runs', 'list', '클릭 모델 학습 기록(지표, 관문 결과, 등록 여부)', '학습이 씁니다'],
    ['ctr:sent', 'hash', '노출 로그와 클릭 로그로 보낸 줄 수', 'API가 씁니다'],
    ['model:log', 'list', '학습 로그 줄', '학습이 씁니다'],
    ['model:runs', 'list', '학습 기록(태그, 행 수, 정확도)', '학습이 씁니다'],
    ['batch:log', 'list', '배치 진행 줄 300줄입니다', '배치가 씁니다'],
    ['batch:runs', 'list', '배치 실행 기록 30개이며 단계마다 성공 여부와 걸린 시간이 들어 있습니다', '배치가 씁니다'],
    ['batch:kafka_dates', 'hash', '배치가 Kafka에서 본 날짜별 이벤트 수입니다', '배치가 씁니다'],
  ].map((r) => Object.freeze(r)));
  const FAMILY_RES = REDIS_FAMILIES.map(([pattern]) => [pattern, globRe(pattern)]);
  const OTHER_FAMILY = '그 외';

  // 두 저장소의 키를 모두 읽어 모양마다 개수와 이름 순서로 첫 키를 센다. 표에 없는 모양의 키는 저장소마다 그 외 줄로 표 뒤에 붙인다.
  // 메모리는 장비가 측정하는 값이라 null 이다
  function redisOverview(st) {
    const groups = new Map(), stores = {};
    let scanned = 0;
    const familyOf = (key) => {
      const b = bytesOf(key), hit = FAMILY_RES.find(([, re]) => re.test(b));
      return hit ? hit[0] : OTHER_FAMILY;
    };
    for (const store of ['feat', 'cache']) {
      const view = redisView(st, store);
      const rows = view.slice(0, SCAN_CAP).sort(([x], [y]) => (x < y ? -1 : x > y ? 1 : 0));
      stores[store] = { alive: true, dbsize: view.length, memory_used: null };
      scanned += rows.length;
      for (const [key, entry] of rows) {
        const id = store + ' ' + familyOf(key);
        if (!groups.has(id)) groups.set(id, { count: 0, types: {}, example: key });
        const g = groups.get(id), type = typeOfEntry(entry);
        g.count += 1;
        g.types[type] = (g.types[type] || 0) + 1;
      }
    }
    const families = REDIS_FAMILIES.map(([pattern, type, what, who]) => {
      const store = storeOf(pattern), g = groups.get(store + ' ' + pattern);
      return { pattern: pattern, type: type, store: store, count: g ? g.count : 0, example: g ? g.example : null, what: what, who: who };
    });
    for (const store of ['feat', 'cache']) {
      const g = groups.get(store + ' ' + OTHER_FAMILY);
      if (g) families.push({ pattern: OTHER_FAMILY, type: Object.keys(g.types).sort().join(','), store: store, count: g.count, example: g.example, what: '위 모양에 안 맞는 키', who: '' });
    }
    return { dbsize: stores.feat.dbsize, scanned: scanned, memory_used: null, stores: stores, families: families,
      command: 'scripts/redis-cli.sh --scan | sort    (캐시 Redis는 scripts/redis-cli.sh --cache --scan)' };
  }

  // 한 건을 보내고 보내기 전의 해시를 같이 돌려준다. 장비가 측정하던 produce_ms 는 null 이다.
  function traceSend(st, body) {
    const ev = eventFromBody(st, body);
    const key = K.userVideo(ev.user_id, ev.video_id);
    const before = hashOrNull(st, key);
    const sent = produce(st, [ev])[0];
    return {
      event: ev, key: key, partition: sent.partition, offset: sent.offset,
      sent_at: st.ms / 1000, acked_at: st.ms / 1000, produce_ms: null, before: before,
    };
  }

  const TRACE_IN = [['partition', 'int'], ['offset', 'int'], ['event_id', 'str'], ['user_id', 'str'], ['video_id', 'str'], ['kafka', 'int', 1]];

  function traceStatus(st, q) {
    purge(st);
    const a = parseQuery(q, TRACE_IN);
    const key = K.userVideo(a.user_id, a.video_id);
    const info = kafkaState(st).partitions.find((x) => x.partition === a.partition) || {};
    const rec = a.kafka ? kafkaMessage(st, a.partition, a.offset) : null;
    const row = lrange(st, K.RECENT_PROCESSED, 0, 99).find((x) => x.event_id === a.event_id);
    const ctl = readCtl(st, K.CTL_PROC, CTL_PROC_DEFAULTS);
    const rank = zrevrank(st, K.RANK, a.video_id);
    const orNull = (x) => (x === undefined ? null : x);
    const committed = orNull(info.committed);
    return {
      now: st.ms / 1000,
      kafka: rec,
      partition: { partition: a.partition, end: orNull(info.end), committed: committed, lag: orNull(info.lag), passed: committed !== null && committed > a.offset },
      applied: row ? Object.assign({}, row) : null,
      processor: { paused: ctl.paused === '1', hold_sec: parseFloat(ctl.hold_sec) || 0, delay_ms: Math.trunc(parseFloat(ctl.delay_ms)) || 0, alive: st.ms - lastBeatMs(st) < 5000 },
      redis: {
        key: key, hash: hashOrNull(st, key),
        video: { key: K.video(a.video_id), hash: hashOrNull(st, K.video(a.video_id)) },
        viewers: { key: K.viewers(a.video_id), count: scard(st, K.viewers(a.video_id)), has_user: sismember(st, K.viewers(a.video_id), a.user_id) },
        rank: { key: K.RANK, score: zscore(st, K.RANK, a.video_id), rank: rank === null ? null : rank + 1 },
        dedupe: { key: K.dedupe(a.event_id), ttl: ttlOf(st, K.dedupe(a.event_id)) },
        cache: { key: K.cache(a.user_id), ttl: ttlOf(st, K.cache(a.user_id)) },
      },
    };
  }

  // 파티션마다 마지막 n 건을 돌려준다. 읽기만 하므로 커밋과 처리 위치는 움직이지 않는다.
  function kafkaTail(st, q) {
    const n = Math.max(1, Math.min(queryInt(q, 'n', 12), 40));
    const rows = kafkaState(st).partitions.map((p) => {
      const start = Math.max(p.begin, p.end - n);
      const messages = [];
      for (let o = start; o < p.end && messages.length < n; o++) messages.push(kafkaMessage(st, p.partition, o));
      return Object.assign({}, p, { from_offset: start, messages: messages });
    });
    return { topic: TOPIC, group: GROUP_ID, n: n, partitions: rows, at: st.ms / 1000 };
  }

  // 처음 나온 순서를 지키며 중복 없이 앞 limit 개를 고른다.
  function firstUnique(xs, limit) {
    const out = [];
    for (const x of xs) if (!out.includes(x)) out.push(x);
    return out.slice(0, limit);
  }

  function countPrefix(st, prefix) {
    return Object.keys(st.db).filter((k) => k.startsWith(prefix)).length;
  }

  function redisPicture(st) {
    purge(st);
    const recent = lrange(st, K.RECENT_PROCESSED, 0, 19);
    const pairs = firstUnique(recent.map((r) => JSON.stringify([r.user_id, r.video_id])), 3).map((x) => JSON.parse(x));
    const videos = firstUnique(recent.map((r) => r.video_id), 2);
    const evIds = firstUnique(recent.map((r) => r.event_id), 3);
    // 원본은 이 캐시 줄의 TTL 과 값을 피처 Redis 에서 읽어 늘 -2 와 None 이 나온다. 가상 랩은 캐시 쪽에서 읽은 값을 보인다
    const cacheRows = Object.keys(st.db).filter((k) => k.startsWith('cache:recommend:')).sort().slice(0, 6).map((k) => {
      const v = cacheValue(st.db[k]);
      return { key: k, ttl: ttlOf(st, k), items: Array.isArray(v) ? v.map((x) => (isObj(x) && has(x, 'video_id') ? x.video_id : x)) : v };
    });
    const viewers = videos.length
      ? { key: K.viewers(videos[0]), count: scard(st, K.viewers(videos[0])), members: smembers(st, K.viewers(videos[0])).sort().slice(0, 12) }
      : null;
    return {
      at: st.ms / 1000,
      last_applied: recent.length ? Object.assign({}, recent[0]) : null,
      counts: {
        'feat:user:*': countPrefix(st, 'feat:user:'), 'feat:video:*': countPrefix(st, 'feat:video:'), 'viewers:*': countPrefix(st, 'viewers:'),
        'cache:recommend:*': countPrefix(st, 'cache:recommend:'), 'dedupe:*': countPrefix(st, 'dedupe:'),
      },
      feat_user: pairs.map(([u, v]) => ({ key: K.userVideo(u, v), fields: plain(hgetall(st, K.userVideo(u, v))) })),
      feat_video: videos.map((v) => ({ key: K.video(v), fields: plain(hgetall(st, K.video(v))) })),
      viewers: viewers,
      rank: zrevrange(st, K.RANK, 0, 4).map(([m, s]) => ({ member: m, score: pyRound(s, 1) })),
      rank_n: zcard(st, K.RANK),
      cache: cacheRows,
      dedupe: evIds.map((id) => ({ key: K.dedupe(id), ttl: ttlOf(st, K.dedupe(id)) })),
      stat: plain(hgetall(st, K.STAT)),
    };
  }

  // 토픽 설정과 컨슈머 그룹이다. 구성원은 MEMBERS 의 처리기들이고, 다시 나누는 동안은 그룹이 PreparingRebalance 이고
  // 배정이 비어 있다.
  function kafkaTopic(st) {
    const partitions = [], settling = rebalancing(st);
    for (let p = 0; p < N_PARTS; p++) partitions.push(p);
    return {
      topic: TOPIC, replication_factor: 1,
      partitions: partitions.map((p) => ({ partition: p, leader: 1, replicas: [1], isr: [1] })),
      configs: TOPIC_CONFIG.map(([name, value, ko, what]) => ({ name: name, value: value, ko: ko, what: what })),
      group: {
        id: GROUP_ID, state: settling ? 'PreparingRebalance' : 'Stable', protocol: 'range',
        members: MEMBERS[st.procs].map((m) => ({
          member_id: `cp-processor-${m.name}-${m.id}`, client_id: `cp-processor-${m.name}`, host: m.host, partitions: settling ? [] : m.parts.slice(),
        })),
      },
      flink_group: { id: FLINK_GROUP_ID, state: 'Empty', protocol: '', members: [] },
      command: TOPIC_COMMAND, command_group: 'scripts/kafka-groups.sh',
    };
  }

  function ok(body) {
    return { status: 200, body: body };
  }

  // ---- 게이트웨이 ----------------------------------------------------
  // GW_GUARDED 로 시작하는 경로만 본다. 보는 순서는 본문 크기(POST, PUT), 호출자별 토큰 버킷, 호출자별 분 카운터,
  // 호출자별 동시 한도다. 막으면 그 답을, 지나가면 null 을 돌려준다. 막을 때마다 gw:stat 의 그 종류 칸을 1 올린다.
  // 원본에서 이 검사는 요청 수를 적는 미들웨어보다 바깥에 있어 막힌 요청은 API 상자에 들지 않는다. handle 도 그렇게 한다.
  //   호출자    x-client-id 머리, 없으면 anon. 원본은 머리가 없으면 접속한 주소를 쓴다
  //   토큰 버킷  st.buckets[호출자] = [남은 토큰, 마지막으로 본 시각(ms)]. 요청마다 지난 가상 시간(초) x rps 를 더하고
  //             burst 에서 자른 뒤, 1 개 이상이면 1 을 빼고 지나가고 모자라면 429 다
  //   분 카운터  캐시 쪽 저장의 gw:quota:<호출자>:<floor(초 / 60)> 문자열 키. 처음 올릴 때 수명을 QUOTA_TTL_SEC 로 둔다
  //   동시 한도  handle 은 요청을 하나씩 끝까지 처리하므로 같은 호출자의 처리 중인 요청이 늘 0건이다. 그래서 한도가
  //             1 이상이면 언제나 지나가고 이 함수에는 그 검사가 없다
  function gateway(st, method, path, headers) {
    if (!GW_GUARDED.some((p) => path.startsWith(p))) return null;
    const ctl = readCtl(st, K.CTL_API, CTL_API_DEFAULTS), client = headers['x-client-id'] || 'anon';
    const block = (field, res) => {
      hincrby(st, K.GW_STAT, field, 1);
      st.rev += 1;
      return res;
    };
    if (method === 'POST' || method === 'PUT') {
      const size = pyInt(headers['content-length'] || '0') || 0, limitKb = ctlInt(ctl.max_body_kb, 0);
      if (limitKb && size > limitKb * 1024) {
        return block('413', { status: 413, body: {
          error: 'payload_too_large', size_bytes: size, limit_kb: limitKb,
          why: '본문이 한도보다 크며 게이트웨이는 큰 요청을 뒤 서비스로 넘기지 않고 여기서 막습니다',
        } });
      }
    }
    const rps = ctlFloat(ctl.rate_limit_rps, 0);
    if (rps > 0) {
      const burst = Math.max(1, ctlInt(ctl.rate_limit_burst, 5)), had = st.buckets[client] || [burst, st.ms];
      const tokens = Math.min(burst, had[0] + (st.ms - had[1]) / 1000 * rps);
      st.rev += 1;
      if (tokens < 1) {
        st.buckets[client] = [tokens, st.ms];
        const retry = (1 - tokens) / rps;
        return block('429_rate', { status: 429, headers: { 'Retry-After': String(Math.max(1, Math.trunc(retry + 0.999))) }, body: {
          error: 'rate_limited', client: client, limit: `초당 ${pyG(rps)}건, 버스트 ${burst}건`, retry_after_ms: pyRound(retry * 1000, 0),
          why: '이 클라이언트의 토큰 버킷이 비었으니 Retry-After만큼 기다렸다가 다시 보냅니다',
        } });
      }
      st.buckets[client] = [tokens - 1, st.ms];
    }
    const quota = ctlInt(ctl.quota_per_min, 0);
    if (quota > 0) {
      const sec = st.ms / 1000, key = K.gwQuota(client, Math.floor(sec / 60)), n = incr(st, key);
      if (n === 1) expire(st, key, QUOTA_TTL_SEC);
      st.rev += 1;
      if (n > quota) {
        return block('429_quota', { status: 429, body: {
          error: 'quota_exceeded', client: client, quota_per_min: quota, used: n, resets_in_sec: 60 - Math.floor(sec % 60),
          why: '이 클라이언트가 이번 분 쿼터를 다 썼는데 쿼터는 순간 속도를 보는 레이트 리밋과 달리 기간 총량을 봅니다',
        } });
      }
    }
    return null;
  }

  // 본문의 칸 순서는 원본 CtlApi 와 같다. 오류가 여럿이면 이 순서로 나온다.
  const CTL_API_IN = [
    ['candidate_source', 'str'], ['slow_ms', 'int'], ['feature_timeout_ms', 'int'], ['cache_ttl_sec', 'int'], ['model_backend', 'str'],
    ['rate_limit_rps', 'float'], ['rate_limit_burst', 'int'], ['quota_per_min', 'int'], ['max_body_kb', 'int'], ['model_fail', 'int'],
    ['bulkhead_client', 'int'], ['model_pool', 'int'], ['model_target', 'str'], ['history_timeout_ms', 'int'], ['history_retries', 'int'],
    ['history_slow_ms', 'int'], ['history_slow_once', 'int'], ['coalesce_ms', 'int'],
  ].map(([name, kind]) => [name, kind, false]);
  const CTL_API_CHOICES = [
    ['model_backend', ['numpy', 'bentoml'], 'model_backend는 numpy, bentoml 중 하나여야 합니다'],
    ['model_target', ['code', 'image'], 'model_target은 code, image 중 하나여야 합니다'],
    ['candidate_source', ['popular', 'ann'], 'candidate_source는 popular, ann 중 하나여야 합니다'],
  ];

  // 보낸 칸만 글자로 바꿔 ctl:api 에 쓰고 모든 칸의 지금 값을 돌려준다. 실수 칸은 파이썬 str(float) 처럼 2.0 꼴로 적는다.
  // 고르는 칸이 허용 값 밖이면 아무것도 쓰지 않고 400 이다.
  function ctlApi(st, body) {
    const b = parseBody(body, CTL_API_IN), mapping = {};
    for (const [name, kind] of CTL_API_IN) if (b[name] !== null) mapping[name] = kind === 'float' ? pyNum(b[name]) : String(b[name]);
    for (const [name, allowed, why] of CTL_API_CHOICES) if (name in mapping && !allowed.includes(mapping[name])) throw new HttpError(400, why);
    if (Object.keys(mapping).length) {
      hset(st, K.CTL_API, mapping);
      st.rev += 1;
    }
    return readCtl(st, K.CTL_API, CTL_API_DEFAULTS);
  }

  // 원본이 0 으로 되돌리는 칸(벌크헤드가 막은 수, 모델 슬롯이 찬 수, 요청 합치기의 수)은 가상 랩에서 늘 0 이라 바꿀 것이 없다.
  function resetBulkhead(st) {
    const ctl = readCtl(st, K.CTL_API, CTL_API_DEFAULTS);
    return { bulkhead: bulkheadState(ctl), coalesce: coalesceState(ctl) };
  }

  // concurrency 는 원본과 같은 검사(정수가 아니면 422)만 하고 쓰지 않는다.
  const NOISY_IN = [['n', 'int', 200], ['client', 'str', 'noisy'], ['concurrency', 'int', 20]];

  // i 번째 요청은 pairs[i % 쌍 수] 의 GET /features/<사용자>/<영상> 이고, x-client-id 를 client 로 둔 머리와 함께 handle 로
  // 처리한 뒤 답의 상태 코드마다 센다. 그래서 요청마다 게이트웨이를 지나고, 지나간 요청은 API 상자에 든다. pairs 는 idx:pairs 를
  // 정렬한 앞 NOISY_PAIRS 개이고 비었으면 u1, v1 하나다. n 건이 모두 같은 가상 시각이라 그 사이에 토큰 버킷이 차지 않는다.
  // 걸린 시간은 측정하지 않아 ms 는 null 이다.
  function chaosNoisy(st, q) {
    const a = parseQuery(q, NOISY_IN), n = clamp(a.n, 1, NOISY_MAX);
    const pairs = smembers(st, K.PAIRS).sort().slice(0, NOISY_PAIRS).map((p) => [p.slice(0, p.indexOf('|')), p.slice(p.indexOf('|') + 1)]);
    if (!pairs.length) pairs.push(['u1', 'v1']);
    const counts = {};
    for (let i = 0; i < n; i++) {
      const [u, v] = pairs[i % pairs.length];
      const res = handle(st, 'GET', `/features/${u}/${v}`, {}, null, { 'x-client-id': a.client });
      const code = String(res ? res.status : 404);   // 경로 한 마디가 되지 않는 id(빈 값, / 가 든 값)는 경로 표에 맞지 않아 404 로 센다
      counts[code] = (counts[code] || 0) + 1;
    }
    const ctl = readCtl(st, K.CTL_API, CTL_API_DEFAULTS);
    return {
      client: a.client, sent: n, status_counts: counts, ms: null,
      ctl: { rate_limit_rps: ctl.rate_limit_rps, rate_limit_burst: ctl.rate_limit_burst, quota_per_min: ctl.quota_per_min },
    };
  }

  // ---- 토큰 인증 -------------------------------------------------------
  // 토큰은 머리.본문.서명 꼴의 HS256 JWT 다. 머리와 본문은 파이썬 json.dumps(separators=(",", ":")) 와 같은 글자이고,
  // 시각(iat, exp)은 가상 시계의 초다.

  // 공백 없는 JSON 이고, 공백부터 ~ 까지의 ASCII 밖 글자는 \uXXXX 로 쓴다(파이썬 ensure_ascii 와 같다). 제어 문자는
  // JSON.stringify 가 이미 바꿔 두고, BMP 밖의 글자는 서로게이트 둘로 나뉘어 둘 다 바뀐다.
  function pyDumps(x) {
    return JSON.stringify(x).replace(/[^ -~]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  }

  function jwtSig(head, body) {
    return b64url(hmacSha256(utf8(JWT_KEY), utf8(`${head}.${body}`)));
  }

  function jwtSign(payload) {
    const head = b64url(utf8(pyDumps(JWT_HEAD))), body = b64url(utf8(pyDumps(payload)));
    return `${head}.${body}.${jwtSig(head, body)}`;
  }

  // 마디 수, 서명, 본문 읽기, 만료를 이 순서로 보고 처음 걸린 검사의 문장(원본과 같다)을 why 에 담는다. 다 지나면 claims 를 담는다.
  // 서명이 맞는 토큰은 엔진이 만든 것뿐이라 본문 읽기에서 걸리는 일은 없지만, 걸리면 그 문장으로 401 이 된다.
  function jwtVerify(st, token) {
    const parts = String(token).split('.');
    if (parts.length !== 3) return { why: '토큰 모양이 아니며 점으로 나뉜 세 조각(헤더.본문.서명)이어야 합니다' };
    if (jwtSig(parts[0], parts[1]) !== parts[2]) return { why: '토큰을 다른 비밀키로 만들었거나 본문이 바뀌어 서명이 맞지 않습니다' };
    let got = null;
    try {
      const bytes = b64urlBytes(parts[1]);
      got = bytes && pyLoads(new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes)));
    } catch (err) {
      got = null;
    }
    if (!got || got.type !== 'dict') return { why: '본문을 읽을 수 없습니다' };
    const claims = got.ok, now = st.ms / 1000;
    if (Number(has(claims, 'exp') ? claims.exp : 0) < now) return { why: `만료됨 (exp ${pyRepr(claims.exp)}, 지금 ${Math.floor(now)})` };
    return { claims: claims };
  }

  // 원본은 처음 부를 때 만들고, 남은 시간이 SVC_RENEW_SEC 보다 적어지면 그다음 부를 때 새로 만든다. 가상 랩은 상태를 두지 않으려고
  // 엔진 시계의 시작부터 (SVC_TOKEN_SEC - SVC_RENEW_SEC) 초마다 새로 만든 것으로 계산한다. 그래서 같은 구간에서는 같은 토큰이다.
  function serviceToken(st) {
    const t0 = Math.floor(st.t0 / 1000), now = Math.floor(st.ms / 1000), every = SVC_TOKEN_SEC - SVC_RENEW_SEC;
    const iat = t0 + Math.floor((now - t0) / every) * every;
    return jwtSign({ iss: 'cp-api', sub: 'cp-api', aud: 'cp-model', scope: 'model:predict', iat: iat, exp: iat + SVC_TOKEN_SEC });
  }

  // POST /auth/token 의 본문이다. 칸이 없으면 기본값이고, null 은 기본값이 아니라 꼴이 틀린 값이다.
  function tokenIn(body) {
    bodyObject(body);
    const pick = (k, dflt) => (has(body, k) ? body[k] : dflt), detail = [];
    const client = pick('client', 'web-app'), scopes = pick('scopes', ['features:read']), ttl = coerce('int', pick('ttl_sec', 600));
    if (typeof client !== 'string') detail.push(problem('body.client', 'string_type'));
    if (!Array.isArray(scopes)) detail.push(problem('body.scopes', 'list_type'));
    else scopes.forEach((x, i) => { if (typeof x !== 'string') detail.push(problem(`body.scopes.${i}`, 'string_type')); });
    if ('err' in ttl) detail.push(problem('body.ttl_sec', ttl.err));
    if (detail.length) throw new Invalid(detail);
    return { client: client, scopes: scopes, ttl_sec: ttl.ok };
  }

  // 수명은 5초에서 86400초 사이로 맞춘다. jti 는 원본에서 무작위 16진수 8자리다. 엔진은 무작위 값을 쓰지 않으므로
  // 엔진 카운터(nonce)를 16진수 8자리로 쓴다.
  function authToken(st, body) {
    const b = tokenIn(body), now = Math.floor(st.ms / 1000);
    st.nonce += 1;
    st.rev += 1;
    const payload = {
      iss: 'cplab-auth', sub: b.client, aud: 'cp-api', scope: b.scopes.join(' '), iat: now,
      exp: now + Math.max(5, Math.min(b.ttl_sec, 86400)), jti: st.nonce.toString(16).padStart(8, '0'),
    };
    return {
      token: jwtSign(payload), header: Object.assign({}, JWT_HEAD), payload: payload,
      how: 'Authorization: Bearer <token> 헤더에 넣어 /secure/* 를 호출합니다',
      note: '실제 서비스에서는 SSO나 인증 서버가 발급하고 API는 공개키로 검증만 하지만 여기서는 설명용으로 API가 직접 만듭니다',
    };
  }

  function serviceTokenReply(st) {
    const token = serviceToken(st);
    return {
      token: token, payload: jwtVerify(st, token).claims || null,
      used_for: 'API가 모델 서버 /predict를 부를 때 Authorization 헤더에 붙이는 토큰으로, 이 랩의 BentoML 서버는 검사하지 않지만 실제 서비스는 검사해 모르는 호출자를 걸러냅니다.',
    };
  }

  // authorization 머리의 Bearer 토큰을 검사해 claims 를 돌려준다. 없거나 틀리면 401, 범위(scope)에 need 가 없으면 403 을
  // 던지고 gw:stat 의 401, 403 칸을 올린다. 이 검사는 게이트웨이를 지난 뒤에 하므로 API 상자에 든다.
  function requireScope(st, headers, need) {
    const auth = headers.authorization || '';
    const token = auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : '';
    const deny = (status, detail) => {
      hincrby(st, K.GW_STAT, String(status), 1);
      st.rev += 1;
      return new HttpError(status, detail, status === 401 ? { 'WWW-Authenticate': 'Bearer' } : undefined);
    };
    if (!token) throw deny(401, { error: 'unauthorized', why: 'Authorization: Bearer 헤더가 없습니다', how: 'POST /auth/token으로 토큰을 받아 헤더에 추가합니다' });
    const v = jwtVerify(st, token);
    if (v.why) throw deny(401, { error: 'unauthorized', why: v.why });
    const claim = (k) => (has(v.claims, k) ? v.claims[k] : null);
    const have = String(claim('scope') || '').split(/\s+/).filter(Boolean);
    if (!have.includes(need)) {
      throw deny(403, {
        error: 'forbidden', need: need, have: have, sub: claim('sub'),
        why: `토큰은 유효하지만 ${need} 권한(스코프)이 없어서 누구인지는 맞아도(인증) 할 수 있는 일이 아닙니다(인가)`,
      });
    }
    return v.claims;
  }

  function secureFeature(st, headers, u, v) {
    const claims = requireScope(st, headers, 'features:read');
    const claim = (k) => (has(claims, k) ? claims[k] : null);
    return Object.assign(getFeature(st, u, v), { auth: { sub: claim('sub'), scope: claim('scope'), exp: claim('exp') } });
  }

  // ---- API 상자가 세는 요청 -----------------------------------------
  // 원본 서버의 지연 미들웨어와 같은 규칙으로 적는다. 정적 파일과 NOISE_PATHS 는 세지 않는다.
  // 가상 랩은 LAB_UNCOUNTED_PATHS 도 세지 않는다.
  // 원본은 최근 5,000건 안에서만 세지만 가상 랩은 합계와 경로 틀마다의 수만 두고 상한이 없다.
  function counted(path) {
    return !(path === '/' || /\.(?:html|js|css)$/.test(path) || NOISE_PATHS.indexOf(path) >= 0 || LAB_UNCOUNTED_PATHS.indexOf(path) >= 0);
  }

  // 원본 서버의 경로 틀 규칙이다. 경로 변수의 값과 같은 조각을 차례로 {이름} 으로 바꾼다.
  function pathTemplate(path, params) {
    let segs = String(path).split('/');
    for (const [name, val] of params) segs = segs.map((s) => (s === val ? `{${name}}` : s));
    return segs.join('/');
  }

  // 시각은 가상 랩의 시계이고 걸린 시간(ms)은 측정하지 않아 null 이다.
  function noteRequest(st, method, path, template, status) {
    st.reqs.count += 1;
    st.reqs.paths[template] = (st.reqs.paths[template] || 0) + 1;
    st.reqs.recent.unshift({ at: st.ms / 1000, method: method, path: path, status: status, ms: null });
    if (st.reqs.recent.length > REQ_KEEP) st.reqs.recent.length = REQ_KEEP;
    st.rev += 1;
  }

  // 경로 표다. 줄마다 [메서드, 경로 틀, 종류]이고 엔진이 답하는 경로는 이 표 하나에만 적는다.
  // 틀의 {x} 는 비지 않은 경로 한 마디다. 종류 sim 은 원본 랩에 있는 경로, blog 는 블로그 판에만 있는 경로다.
  const ROUTES = Object.freeze([
    ['GET', '/state', 'sim'], ['GET', '/health', 'sim'], ['GET', '/batch/health', 'sim'], ['GET', '/fallback', 'sim'],
    ['GET', '/scenarios', 'sim'], ['GET', '/features', 'sim'], ['GET', '/features/{x}/{x}', 'sim'], ['GET', '/check/sample', 'sim'],
    ['GET', '/trace/status', 'sim'], ['GET', '/inspect/kafka/tail', 'sim'], ['GET', '/inspect/redis/picture', 'sim'],
    ['GET', '/inspect/kafka/topic', 'sim'], ['GET', '/inspect/kafka/messages', 'sim'], ['GET', '/inspect/kafka/by-key', 'sim'],
    ['GET', '/inspect/kafka/dlq', 'sim'], ['GET', '/inspect/redis/keys', 'sim'], ['GET', '/inspect/redis/key', 'sim'],
    ['GET', '/inspect/redis/overview', 'sim'],
    ['POST', '/events', 'sim'], ['POST', '/events/batch', 'sim'], ['POST', '/events/raw', 'sim'], ['POST', '/features/batch', 'sim'],
    ['POST', '/trace/send', 'sim'], ['POST', '/ctl/processor', 'sim'], ['POST', '/scenario/{x}', 'sim'], ['POST', '/ctl/scale', 'blog'],
    ['POST', '/ctl/api', 'sim'], ['POST', '/ctl/reset-bulkhead', 'sim'], ['POST', '/auth/token', 'sim'], ['GET', '/auth/service-token', 'sim'],
    ['GET', '/secure/whoami', 'sim'], ['GET', '/secure/features/{x}/{x}', 'sim'], ['POST', '/chaos/noisy', 'sim'],
    ['GET', '/recommend/{x}', 'sim'], ['POST', '/ctl/flush-cache', 'sim'], ['POST', '/ctl/reset-hot', 'sim'], ['POST', '/ctl/breaker/reset', 'sim'],
    ['POST', '/flink/send/{x}', 'sim'], ['POST', '/flink/tick', 'sim'], ['GET', '/flink/sim-status', 'blog'],
  ].map((r) => Object.freeze(r)));

  function listed(method, path) {
    const segs = String(path).split('/');
    return ROUTES.some(([m, p]) => {
      const want = p.split('/');
      return m === method && want.length === segs.length && want.every((s, i) => (s === '{x}' ? segs[i] !== '' : s === segs[i]));
    });
  }

  // 경로 표에 없는 경로는 분기에 닿기 전에 null 이다. 표에 있어도 분기가 아직 맡지 않으면 null 이다.
  // 맡은 요청은 API 상자가 세도록 적어 둔다.
  // headers 는 요청 머리이고 키는 소문자다(없어도 된다). 답에는 { status, body } 말고도 칸이 붙을 수 있다:
  //   headers  응답 머리({ 'Retry-After': '1' })
  //   cost_ms  설정에서 정해지는 걸린 시간(ms). 장비가 내는 시간은 넣지 않는다
  //   resume   cost_ms 만큼 지난 뒤에 불러야 답이 끝나는 요청. 이런 답에는 status 가 없고 resume() 이 { status, body } 를 낸다
  // resume 이 있는 답은 여기서 세지 않고, 끝날 때 한 번 끝난 상태 코드로 센다. resume() 을 다시 불러도 요청을 다시
  // 보내지 않고 처음 끝낸 답을 그대로 돌려준다.
  // resume(engine) 처럼 다른 엔진을 넘기면 그 엔진의 상태에서 끝낸다. 기다리는 동안 다른 탭이 저장한 상태를 읽어 와
  // 엔진이 바뀐 대역이 지금 엔진을 넘긴다. 넘기지 않으면 요청을 받은 이 엔진에서 끝낸다(settle).
  // 경로 표에 있는 요청은 먼저 게이트웨이를 지난다. 게이트웨이가 막은 답은 세지 않고 그대로 돌려준다.
  function handle(st, method, path, query, body, headers) {
    if (!listed(method, path)) return null;
    const h = headers || {};
    const blocked = gateway(st, method, path, h);
    if (blocked) return blocked;
    const params = [];
    const res = route(st, method, path, query, body, h, params);
    if (res === null) return res;
    const tpl = pathTemplate(path, params), note = counted(path);
    if (!res.later) {
      if (note) noteRequest(st, method, path, tpl, res.status);
      return res;
    }
    const ticket = Object.assign({ note: note ? [method, path, tpl] : null }, res.later);
    let out = null;
    return {
      cost_ms: res.cost_ms,
      resume: (engine) => {
        if (!out) out = engine && typeof engine.settle === 'function' ? engine.settle(ticket) : settle(st, ticket);
        return out;
      },
    };
  }

  // 기다렸다 끝나는 요청을 이 상태에서 끝낸다. ticket 은 handle 이 만든 { id, events, body, then, note } 다.
  //   예약이 아직 남아 있으면 시계를 예약 시각까지 보낸다. 그러면 advance 가 예약한 이벤트를 보낸다.
  //   보낸 기록(done)에 그 번호가 있으면 보낸 자리를 답의 then.sent 에 싣고 API 상자에 한 번 센다.
  //   예약도 보낸 기록도 없으면 그 요청 뒤에 처음으로 되돌린 상태다. 아무것도 바꾸지 않고 보낸 것이 없는 답을 돌려준다.
  // Flink 페이지의 보내기는 flinkSettle 이 끝낸다.
  function settle(st, ticket) {
    if (ticket.flink) return flinkSettle(st, ticket);
    const job = st.due.filter((j) => j.id === ticket.id)[0];
    if (job) advance(st, (job.at - st.ms) / 1000);
    const hit = st.done.filter((d) => d[0] === ticket.id)[0];
    const sent = hit ? ticket.events.map((ev, i) => ({ partition: hit[1][i][0], offset: hit[1][i][1], key: ev.user_id, event: ev })) : [];
    const res = ok(Object.assign(ticket.body, { then: Object.assign({}, ticket.then, { sent: sent }) }));
    if (hit && ticket.note) noteRequest(st, ticket.note[0], ticket.note[1], ticket.note[2], res.status);
    return res;
  }

  // params 에는 경로 변수의 [이름, 값] 을 담는다. 원본 경로 정의의 변수 이름을 쓴다.
  function route(st, method, path, query, body, headers, params) {
    const q = query || {};
    const seg = String(path).split('/');
    try {
      if (method === 'GET') {
        switch (path) {
          case '/state': return ok(getState(st));
          case '/health': return ok({ ok: true, kafka: true, redis: true, cache_redis: true });
          case '/batch/health': return ok({ ok: true, running: null });
          case '/fallback': return ok(fallbackState(st));
          case '/scenarios': return ok(JSON.parse(JSON.stringify(SCENARIOS)));
          case '/features': return ok(allFeatures(st, queryInt(q, 'limit', 300)));
          case '/check/sample': return ok(checkSample(st, queryInt(q, 'run', null)));
          case '/trace/status': return ok(traceStatus(st, q));
          case '/inspect/kafka/tail': return ok(kafkaTail(st, q));
          case '/inspect/redis/picture': return ok(redisPicture(st));
          case '/inspect/kafka/topic': return ok(kafkaTopic(st));
          case '/inspect/kafka/messages': return ok(kafkaMessages(st, q));
          case '/inspect/kafka/by-key': return ok(kafkaByKey(st, q));
          case '/inspect/kafka/dlq': return ok(kafkaDlq(st, q));
          case '/inspect/redis/keys': return ok(redisKeys(st, q));
          case '/inspect/redis/key': return ok(redisKey(st, q));
          case '/inspect/redis/overview': return ok(redisOverview(st));
          case '/auth/service-token': return ok(serviceTokenReply(st));
          case '/flink/sim-status': return ok(flinkStatus(st));
          case '/secure/whoami': return ok({ claims: requireScope(st, headers, 'features:read'), note: '토큰이 유효하고 features:read 스코프가 있어 통과했습니다' });
        }
        if (seg.length === 4 && seg[0] === '' && seg[1] === 'features' && seg[2] && seg[3]) {
          params.push(['user_id', seg[2]], ['video_id', seg[3]]);
          return ok(getFeature(st, seg[2], seg[3]));
        }
        if (seg.length === 5 && seg[0] === '' && seg[1] === 'secure' && seg[2] === 'features' && seg[3] && seg[4]) {
          params.push(['user_id', seg[3]], ['video_id', seg[4]]);
          return ok(secureFeature(st, headers, seg[3], seg[4]));
        }
        if (seg.length === 3 && seg[0] === '' && seg[1] === 'recommend' && seg[2]) {
          params.push(['user_id', seg[2]]);
          return recommend(st, seg[2], q);
        }
      } else if (method === 'POST') {
        switch (path) {
          case '/events': return ok(postEvent(st, body));
          case '/events/batch': return ok(postBatch(st, body));
          case '/events/raw': return ok(postRaw(st, body));
          case '/features/batch': return ok(featuresBatch(st, body));
          case '/trace/send': return ok(traceSend(st, body));
          case '/ctl/processor': return ok(ctlProcessor(st, body));
          case '/ctl/scale': return ok(ctlScale(st, body));
          case '/ctl/api': return ok(ctlApi(st, body));
          case '/ctl/reset-bulkhead': return ok(resetBulkhead(st));
          case '/ctl/flush-cache': return ok(flushCache(st));
          case '/ctl/reset-hot': return ok(resetHot(st));
          case '/ctl/breaker/reset': return ok(breakerReset(st));
          case '/auth/token': return ok(authToken(st, body));
          case '/chaos/noisy': return ok(chaosNoisy(st, q));
          case '/flink/tick': return ok(flinkTick(st));
        }
        if (seg.length === 3 && seg[0] === '' && seg[1] === 'scenario' && seg[2]) {
          params.push(['name', seg[2]]);
          return runScenario(st, seg[2], q);
        }
        if (seg.length === 4 && seg[0] === '' && seg[1] === 'flink' && seg[2] === 'send' && seg[3]) {
          params.push(['name', seg[3]]);
          return flinkSend(st, seg[3]);
        }
      }
      return null;
    } catch (err) {
      if (err instanceof Invalid) return schemaInvalid(st, err.detail);
      if (err instanceof HttpError) {
        const res = { status: err.status, body: { detail: err.detail } };
        if (err.headers) res.headers = err.headers;
        return res;
      }
      throw err;
    }
  }

  // ---- 저장과 되살리기 -----------------------------------------------
  // 저장 형식: { v, ms, t0, rev, nonce, tag, procs, rebalanceUntil, parts, bufs, dlq, db, reqs, buckets, breaker, due, done, fl }. JSON 으로 그대로 남길 수 있다.
  //   tag             시나리오를 누른 횟수. 시나리오 사용자 이름의 네 글자를 정한다
  //   procs           처리기 수(1 또는 2)
  //   rebalanceUntil  파티션을 다시 나누는 것이 끝나는 시각(ms)
  //   dlq             DLQ 토픽 { end: 끝 오프셋, log: [[보낸 시각(ms), 키, 기록], ...] }(최근 DLQ_KEEP 건)
  //   reqs            API 상자가 센 요청 { count, paths: { 경로 틀: 수 }, recent: [최근 요청, ...] }(앞이 최근)
  //   buckets         게이트웨이의 토큰 버킷 { 호출자: [남은 토큰, 마지막으로 본 시각(ms)] }
  //   breaker         서킷 브레이커 { state, failures, openedAt, stats, log }(서킷 브레이커 절)
  //   due             예약한 일 [{ id: 번호, at: 보낼 시각(ms), events: [이벤트, ...] }, ...](시각 순서, 예약한 일 절). Flink 페이지의 예약은 fl: 1 이 붙는다
  //   done            예약한 일을 보낸 기록 [[번호, [[파티션, 오프셋], ...]], ...](최근 DONE_KEEP 건)
  //   fl              Flink 안에만 있는 상태 { parts, src, op, keys, ids }(Flink 가상 모델 절)
  // 쿼터 카운터(gw:quota:*), 막은 수(gw:stat), 추천 캐시 키(cache:recommend:*), 핫키 zset(hot:keys)과 Flink 의 fl: 키는 db 에 있다.
  function fromSeed(seed) {
    const ms = seed.clock0 * 1000;
    const st = {
      ms: ms, t0: ms, rev: 0, nonce: 0, tag: 0, procs: 1, rebalanceUntil: 0,
      parts: seed.partitions.map((n) => ({ base: n, committed: n, pos: n, log: [] })),
      bufs: seed.partitions.map(() => []),
      dlq: { end: 0, log: [] },
      db: dict(),
      reqs: { count: 0, paths: dict(), recent: [] },
      buckets: dict(),
      breaker: breakerFresh(),
      due: [],
      done: [],
      fl: flinkFresh(),
    };
    hset(st, K.CTL_PROC, CTL_PROC_DEFAULTS);
    hset(st, K.CTL_API, CTL_API_DEFAULTS);
    let events = 0;
    for (const [u, v, playtime, completed, openTs, lastTs, n] of seed.pairs) {
      hset(st, K.userVideo(u, v), stateToHash({ playtime_sec: playtime, completed: completed, open_play_ts: openTs, last_ts: lastTs, events: n }));
      sadd(st, K.PAIRS, `${u}|${v}`);
      sadd(st, K.VIDEOS, v);
      sadd(st, K.userVideos(u), v);
      sadd(st, K.viewers(v), u);
      zaddNx(st, K.RANK, v, 0);
      events += n;
    }
    for (const v of Object.keys(seed.videos)) {
      const [total, done] = seed.videos[v];
      hset(st, K.video(v), { total_playtime: String(total), completed_count: String(done) });
      zincrby(st, K.RANK, v, total);
    }
    hset(st, K.STAT, { processed: String(events), dup_dropped: '0', late_dropped: '0', reordered: '0' });
    return st;
  }

  function isObj(x) {
    return x !== null && typeof x === 'object' && !Array.isArray(x);
  }

  // 추천 캐시의 글자가 추천 목록(칸 넷이 이 순서인 객체의 목록)으로 읽히는지 본다. 모델 서버가 낸 목록은 점수가 null 이다.
  function cacheTextOk(text) {
    const got = pyLoads(text);
    return 'ok' in got && Array.isArray(got.ok) && got.ok.every((c) => isObj(c) && Object.keys(c).join() === CACHE_ITEM_KEYS.join() &&
      typeof c.video_id === 'string' && Number.isFinite(c.popularity) && Number.isSafeInteger(c.user_playtime_sec) &&
      (c.score === null || Number.isFinite(c.score)));
  }

  // 저장한 브레이커의 모양을 본다. 연속 실패 수는 문턱보다 작고, 열렸거나 반쯤 열린 브레이커는 지금보다 늦지 않은 연 시각이 있다.
  function breakerShapeOk(b, now) {
    const int = Number.isSafeInteger, count = (n) => int(n) && n >= 0;
    if (!isObj(b) || Object.keys(b).sort().join() !== 'failures,log,openedAt,state,stats') return false;
    if (!BREAKER_STATES.includes(b.state) || !count(b.failures) || b.failures >= BREAKER_THRESHOLD) return false;
    if (b.openedAt === null ? b.state !== 'closed' : !(int(b.openedAt) && b.openedAt <= now)) return false;
    if (!isObj(b.stats) || Object.keys(b.stats).join() !== BREAKER_STATS.join() || !BREAKER_STATS.every((k) => count(b.stats[k]))) return false;
    return Array.isArray(b.log) && b.log.length <= BREAKER_LOG_KEEP && b.log.every((x) => isObj(x) && Object.keys(x).join() === 'at,state,what' &&
      Number.isFinite(x.at) && BREAKER_STATES.includes(x.state) && typeof x.what === 'string');
  }

  // 저장한 Flink 상태의 모양을 본다. 파티션은 둘 다 정수이거나 둘 다 null, 소스와 연산자의 워터마크는 정수나 null 이고, 키마다 적용한 상태(없으면 null),
  // 기다리는 이벤트의 목록, 겹치지 않는 오름차순 타이머 시각을 든다. 보낸 데이터의 번호는 1 이상이고 rev 를 넘지 않는 오름차순이다.
  function flinkShapeOk(fl, rev) {
    const int = Number.isSafeInteger, intOrNull = (x) => x === null || int(x);
    if (!isObj(fl) || Object.keys(fl).sort().join() !== 'ids,keys,op,parts,src' || !intOrNull(fl.op) || !isObj(fl.keys)) return false;
    if (!Array.isArray(fl.src) || fl.src.length !== FLINK_PARALLEL || !fl.src.every(intOrNull)) return false;
    if (!Array.isArray(fl.ids) || fl.ids.length > FLINK_IDS_KEEP || !fl.ids.every((x, i) => int(x) && x >= 1 && x <= rev && (i === 0 || fl.ids[i - 1] < x))) return false;
    if (!Array.isArray(fl.parts) || fl.parts.length !== N_PARTS) return false;
    if (!fl.parts.every((x) => Array.isArray(x) && x.length === 2 && intOrNull(x[0]) && intOrNull(x[1]) && (x[0] === null) === (x[1] === null))) return false;
    const stateOk = (s) => isObj(s) && Object.keys(s).join() === Object.keys(EMPTY).join() && int(s.playtime_sec) && int(s.completed) && intOrNull(s.open_play_ts) &&
      intOrNull(s.last_ts) && int(s.events);
    const waitOk = (e) => isObj(e) && ['user_id', 'video_id', 'action', 'event_id'].every((k) => typeof e[k] === 'string') && int(e.ts) && Number.isFinite(e.arrived);
    return Object.keys(fl.keys).every((k) => {
      const x = fl.keys[k];
      return isObj(x) && Object.keys(x).sort().join() === 'q,s,t' && (x.s === null || stateOk(x.s)) && Array.isArray(x.q) && x.q.every(waitOk) &&
        Array.isArray(x.t) && x.t.every((t, i) => int(t) && (i === 0 || x.t[i - 1] < t));
    });
  }

  // 모양이 하나라도 어긋나면 null 이다. 그러면 시드에서 시작한다.
  function restore(saved) {
    if (!isObj(saved) || saved.v !== VERSION) return null;
    try {
      const s = JSON.parse(JSON.stringify(saved));
      const int = Number.isSafeInteger;
      if (![s.ms, s.t0, s.rev, s.nonce].every((x) => int(x))) return null;
      if (!int(s.tag) || s.tag < 0 || !(s.procs === 1 || s.procs === 2) || !int(s.rebalanceUntil) || s.rebalanceUntil < 0) return null;
      if (!Array.isArray(s.parts) || s.parts.length !== N_PARTS || !Array.isArray(s.bufs) || s.bufs.length !== N_PARTS) return null;
      for (const part of s.parts) {
        if (!isObj(part) || ![part.base, part.committed, part.pos].every((x) => int(x)) || !Array.isArray(part.log)) return null;
        if (!part.log.every((m) => Array.isArray(m) && typeof m[0] === 'string' && (isObj(m[1]) || typeof m[1] === 'string') && int(m[2]))) return null;
        if (part.pos < part.base || part.pos > endOf(part)) return null;
      }
      const d = s.dlq;
      if (!isObj(d) || !int(d.end) || !Array.isArray(d.log) || d.log.length > DLQ_KEEP || d.end < d.log.length) return null;
      if (!d.log.every((m) => Array.isArray(m) && int(m[0]) && typeof m[1] === 'string' && isObj(m[2]))) return null;
      for (const buf of s.bufs) {
        if (!Array.isArray(buf) || !buf.every((x) => Array.isArray(x) && int(x[0]) && int(x[1]) && isObj(x[2]))) return null;
      }
      if (!isObj(s.db)) return null;
      const db = dict();
      const digits = (x) => typeof x === 'string' && /^\d+$/.test(x);
      for (const key of Object.keys(s.db)) {
        const e = s.db[key];
        if (!isObj(e)) return null;
        if (isObj(e.h)) db[key] = { h: dict(e.h) };
        else if (isObj(e.s)) db[key] = { s: dict(e.s) };
        else if (isObj(e.z)) db[key] = { z: dict(e.z) };
        else if (Array.isArray(e.l)) db[key] = { l: e.l };
        else if (typeof e.v === 'string' && (e.x === undefined || int(e.x))) db[key] = e.x === undefined ? { v: e.v } : { v: e.v, x: e.x };
        else return null;
        // 쿼터 카운터는 만료 시각이 붙은 0 이상의 정수 글자이고, 막은 수는 칸마다 0 이상의 정수 글자인 해시다
        if (key.startsWith('gw:quota:') && !(digits(e.v) && int(e.x))) return null;
        if (key === K.GW_STAT && !(isObj(e.h) && Object.values(e.h).every(digits))) return null;
        // 추천 캐시는 만료 시각이 붙은 추천 목록 글자이고, 핫키 기록은 조회 수가 1 이상의 정수인 zset 이다
        if (key.startsWith('cache:') && !(typeof e.v === 'string' && int(e.x) && cacheTextOk(e.v))) return null;
        if (key === K.HOT && !(isObj(e.z) && Object.values(e.z).every((n) => int(n) && n >= 1))) return null;
      }
      const r = s.reqs;
      if (!isObj(r) || !int(r.count) || r.count < 0 || !isObj(r.paths) || !Array.isArray(r.recent) || r.recent.length > REQ_KEEP) return null;
      if (!Object.keys(r.paths).every((p) => int(r.paths[p]) && r.paths[p] > 0)) return null;
      if (!r.recent.every((x) => isObj(x) && typeof x.at === 'number' && typeof x.method === 'string' && typeof x.path === 'string' && int(x.status) && x.ms === null)) return null;
      const reqs = { count: r.count, paths: dict(r.paths), recent: r.recent };
      // 남은 토큰은 0 이상의 유한한 수, 마지막으로 본 시각은 지금보다 늦지 않은 정수 ms 다
      const b = s.buckets;
      if (!isObj(b) || !Object.keys(b).every((c) => Array.isArray(b[c]) && b[c].length === 2 && Number.isFinite(b[c][0]) && b[c][0] >= 0 && int(b[c][1]) && b[c][1] <= s.ms)) return null;
      if (!breakerShapeOk(s.breaker, s.ms)) return null;
      const br = s.breaker;
      // 예약한 일의 번호는 1 이상이고 지금 rev 를 넘지 않는 정수, 시각은 지금보다 늦은 정수 ms 이고 시각 순서로 놓인다.
      // 이벤트는 사용자가 적힌 객체의 비지 않은 목록이다. Flink 표시는 없거나 1 이다
      if (!Array.isArray(s.due) || !s.due.every((j, i) => isObj(j) && int(j.id) && j.id >= 1 && j.id <= s.rev && int(j.at) && j.at > s.ms && (i === 0 || s.due[i - 1].at <= j.at) &&
        Array.isArray(j.events) && j.events.length > 0 && j.events.every((ev) => isObj(ev) && typeof ev.user_id === 'string') && (j.fl === undefined || j.fl === 1))) return null;
      // 보낸 기록은 [번호, 보낸 자리의 목록]이고 자리는 [파티션, 0 이상의 오프셋]이다
      if (!Array.isArray(s.done) || s.done.length > DONE_KEEP || !s.done.every((x) => Array.isArray(x) && x.length === 2 && int(x[0]) && x[0] >= 1 && x[0] <= s.rev && Array.isArray(x[1]) &&
        x[1].every((at) => Array.isArray(at) && at.length === 2 && int(at[0]) && at[0] >= 0 && at[0] < N_PARTS && int(at[1]) && at[1] >= 0))) return null;
      if (!flinkShapeOk(s.fl, s.rev)) return null;
      return {
        ms: s.ms, t0: s.t0, rev: s.rev, nonce: s.nonce, tag: s.tag, procs: s.procs, rebalanceUntil: s.rebalanceUntil,
        parts: s.parts, bufs: s.bufs, dlq: { end: d.end, log: d.log }, db: db, reqs: reqs, buckets: dict(b),
        breaker: { state: br.state, failures: br.failures, openedAt: br.openedAt, stats: br.stats, log: br.log },
        due: s.due.map((j) => (j.fl ? { id: j.id, at: j.at, events: j.events, fl: 1 } : { id: j.id, at: j.at, events: j.events })), done: s.done,
        fl: { parts: s.fl.parts, src: s.fl.src, op: s.fl.op, keys: dict(s.fl.keys), ids: s.fl.ids },
      };
    } catch (err) {
      return null;
    }
  }

  function snapshot(st) {
    purge(st);
    return JSON.parse(JSON.stringify({
      v: VERSION, ms: st.ms, t0: st.t0, rev: st.rev, nonce: st.nonce, tag: st.tag, procs: st.procs, rebalanceUntil: st.rebalanceUntil,
      parts: st.parts, bufs: st.bufs, dlq: st.dlq, db: st.db, reqs: st.reqs, buckets: st.buckets, breaker: st.breaker,
      due: st.due, done: st.done, fl: st.fl,
    }));
  }

  // ctl() 은 지금 스위치 값이다. 원본 read_ctl 과 같이 모든 칸이 글자인 { api, processor } 를 새 객체로 돌려준다.
  // settle(ticket) 은 기다렸다 끝나는 요청을 이 엔진의 상태에서 끝낸다. 다른 엔진이 받은 요청의 resume 이 부른다(handle 의 설명).
  function create(seed, saved) {
    const st = restore(saved) || fromSeed(seed);
    return {
      handle: (method, path, query, body, headers) => handle(st, method, path, query, body, headers),
      produce: (events) => produce(st, events),
      advance: (sec) => advance(st, sec),
      now: () => st.ms / 1000,
      rev: () => st.rev,
      snapshot: () => snapshot(st),
      ctl: () => ({ api: readCtl(st, K.CTL_API, CTL_API_DEFAULTS), processor: readCtl(st, K.CTL_PROC, CTL_PROC_DEFAULTS) }),
      settle: (ticket) => settle(st, ticket),
    };
  }

  return {
    murmur2: murmur2,
    partitionOf: partitionOf,
    EMPTY: EMPTY,
    applyRule: applyRule,
    pyRound: pyRound,
    pyNum: pyNum,
    sha256: sha256,
    hmacSha256: hmacSha256,
    score: score,
    featurize: featurize,
    VERSION: VERSION,
    LOG_KEEP: LOG_KEEP,
    ROUTES: ROUTES,
    create: create,
  };
});
