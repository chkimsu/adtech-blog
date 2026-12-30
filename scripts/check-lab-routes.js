#!/usr/bin/env node
// 화면이 부르는 랩 API 경로가 가상 랩의 경로 표나 기록 파일, 「아직 답하지 않는 경로」 목록에 있는지 본다.
// 기록 파일(js/lab-rec-pipeline.js, 있으면 둘째 기록 파일 js/lab-rec-pipeline-b.js 도)의 items 가 답하는 경로도 답하는 경로로 친다(recFits).
// 랩마다 화면 코드, 엔진, 기록 파일, 허용 목록이 아래 LABS 의 한 줄에 있다. 그 줄에 적은 파일이 저장소에 없으면 그 랩은 실패한다(건너뛰지 않는다).
// 줄에 적지 않은 파일(아직 없는 엔진과 기록 파일)은 요구하지 않는다. 만든 쪽이 파일을 더하면서 줄에도 적는다.
//
// 모으는 자리는 각 랩의 화면 코드(js/lab-pipeline-ui.js 등)와 길잡이가 준비됐다고 적은 페이지의 인라인 스크립트다.
// api(, get(, post(, exchange(, fetch(, getJSON( 의 첫 인자 안에서 / 로 시작하는 문자열과 템플릿을 모두 모은다.
// getJSON 은 입문 페이지의 인라인 스크립트가 fetch 를 감싼 함수다. jget 과 jpost 는 투 타워 페이지의 인라인 스크립트가 fetch 를 감싼 함수이고 jget 은 GET, jpost 는 POST 다.
// call 은 피처와 학습 데이터 페이지의 인라인 스크립트가 fetch 를 감싼 함수이고 언제나 POST 다(. 뒤의 call, 곧 Function.prototype.call 은 세지 않는다).
// mApi 와 mPost 는 화면 스크립트의 모델 상자가 exchange 를 감싼 함수다. mApi 는 api 처럼 둘째 인자의 method: 값(없으면 GET)이고 mPost 는 언제나 POST 다.
// 콘솔(API 테스트)의 예시 목록 const PRESETS = [ … ] 은 항목마다 method 와 path 를 부르는 경로로 모은다(scanPresets).
// 콘솔은 그 목록에 있는 메서드와 경로만 보내기 때문이다.
// 모델 API 스펙 페이지의 인라인 스크립트는 const PRESETS = { 이름: { path: "/…", body: … }, … } 꼴의 엔드포인트 목록을 두고
// post(p, body) 로 그 경로(와 PRESETS[…].path + (… ? "?debug=1" : "") 로 붙이는 쿼리)를 보낸다. 그 목록의 path 도 POST 로 모은다(scanEndpointPresets).
// 삼항식이면 양쪽을 다 모으고, "/features/" + id 처럼 이어 붙이면 붙는 값을 ${…} 처럼 본다.
// 쿼리(? 뒤)를 떼고 ${…} 나 붙는 값이 든 경로 마디는 {x} 로 바꾼다. 메서드는 post( 면 POST, get( 이면 GET 이고,
// api(, exchange(, fetch(, getJSON( 은 둘째 인자의 method: 값이며 둘째 인자나 method: 가 없으면 GET 이다.
// 경로 표와 목록의 {x} 는 경로 한 마디에 맞는다. 그래서 /scenario/sample 은 표의 /scenario/{x} 에 맞는다.
// 모은 경로는 경로 표와 목록 가운데 정확히 한 곳에 맞아야 하고, 목록의 줄은 화면이 부르는 경로에 맞아야 한다.
// 첫 인자에 그런 글자가 하나도 없으면(변수 하나 같은 꼴) 「경로를 읽지 못했습니다」로 실패한다. 아래 ALLOW 에
// 이유와 함께 적은 자리만 예외다.
//
//   node scripts/check-lab-routes.js
//   시험: node scripts/test-check-lab-routes.js (이 파일의 scanCode 와 applyAllow 를 작은 코드 조각으로 돌린다)
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const key = (m, p) => m + ' ' + p;

// 표의 줄 하나(row)가 화면이 부르는 경로 하나(k)에 맞는지 본다. 표의 {x} 는 비지 않은 마디 하나에 맞고,
// 화면 쪽의 {x}(템플릿으로 채우는 마디)는 표의 {x} 에만 맞는다.
function fits(row, k) {
  const [rm, rp] = row.split(' '), [km, kp] = k.split(' ');
  const a = rp.split('/'), b = kp.split('/');
  return rm === km && a.length === b.length && a.every((s, i) => (s === '{x}' ? b[i] !== '' : s === b[i]));
}

// 기록 파일의 items 를 [메서드, 쿼리를 뗀 경로] 목록으로 바꾼다
const recPaths = (items) => (items || []).map((it) => [String(it.m).toUpperCase(), String(it.p).split('?')[0]]);

// dir 의 기록 파일 items 를 파일 순서대로 이어 붙인다. names 는 js/ 아래 파일 이름이고 기본은 파이프라인 랩의 둘이다.
// 첫 파일은 꼭 있어야 하고 둘째 파일부터는 있을 때만 읽는다
function recItemsIn(dir, names) {
  const files = (names || ['lab-rec-pipeline.js', 'lab-rec-pipeline-b.js']).map((f) => path.join(dir, 'js', f));
  return files.filter((f, i) => i === 0 || fs.existsSync(f)).reduce((all, f) => all.concat(require(f).items || []), []);
}

// 화면이 부르는 경로 틀 하나(k)가 기록한 경로 하나 이상에 맞는지 본다. 기록한 경로는 템플릿이 채워진 실제 경로라
// 틀의 {x} 마디를 비지 않은 아무 한 마디로 본 정규식에 맞춰 보고, 메서드도 같아야 한다.
function recFits(k, recs) {
  const [km, kp] = k.split(' ');
  const re = new RegExp('^' + kp.split('/').map((s) => (s === '{x}' ? '[^/]+' : s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).join('/') + '$');
  return recs.some(([m, p]) => m === km && re.test(p));
}

// 쿼리 글자를 [키, 값] 쌍으로 나눈다. 글자는 퍼센트 인코딩을 풀지 않은 그대로다
const queryPairs = (q) => q.split('&').filter(Boolean).map((s) => { const i = s.indexOf('='); return i < 0 ? [s, ''] : [s.slice(0, i), s.slice(i + 1)]; });
// 채워지는 값(HOLE)을 아무 글자에 맞추는 정규식
const holeRe = (text) => new RegExp('^' + text.split(HOLE).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$');

// 화면이 부르는 쿼리 글자(query)가 기록 항목 가운데 하나의 쿼리와 같은지 본다. k 는 화면 쪽 경로 틀이고 메서드와 경로를 recFits 와 같은 규칙으로 맞춘다.
// 기록 재생처럼 쿼리를 쌍으로 나눠 순서는 보지 않고, 항목의 loose 키는 화면 쪽과 기록 쪽 양쪽에서 빼고 견준다.
// 값 자리의 채워지는 값(HOLE)은 그 값만 아무 글자에 맞춘다. 키 자리에 HOLE 이 있으면 어느 쌍인지 알 수 없어 쓴 순서 그대로 글자 전체를 맞춘다.
function queryInRec(k, query, items) {
  const [km, kp] = k.split(' ');
  const re = new RegExp('^' + kp.split('/').map((s) => (s === '{x}' ? '[^/]+' : s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).join('/') + '$');
  const want = queryPairs(query);
  const wild = want.some(([key]) => key.indexOf(HOLE) >= 0);
  return (items || []).some((it) => {
    const [p, q = ''] = String(it.p).split(/\?(.*)/s);
    if (String(it.m).toUpperCase() !== km || !re.test(p)) return false;
    if (wild) return holeRe(query).test(q);
    const loose = Array.isArray(it.loose) ? it.loose.map(String) : [];
    const mine = want.filter(([key]) => loose.indexOf(key) < 0);
    const left = queryPairs(q).filter(([key]) => loose.indexOf(key) < 0);
    if (mine.length !== left.length) return false;
    // 값이 정해진 쌍부터 맞춘다. 쌍마다 남은 기록 쌍 가운데 키가 같고 값이 맞는 것 하나를 쓴다
    const order = mine.slice().sort((a, b) => (a[1].indexOf(HOLE) >= 0) - (b[1].indexOf(HOLE) >= 0));
    return order.every(([key, val]) => {
      const vre = holeRe(val), at = left.findIndex(([k2, v2]) => k2 === key && vre.test(v2));
      if (at < 0) return false;
      left.splice(at, 1);
      return true;
    });
  });
}

// ---- 자바스크립트 조각 읽기 -------------------------------------------------
// 따옴표 하나로 시작하는 문자열의 끝 다음 자리를 돌려준다. 템플릿의 ${…} 안도 따라간다.
function endOfQuoted(code, i) {
  const q = code[i];
  i += 1;
  while (i < code.length) {
    const c = code[i];
    if (c === '\\') { i += 2; continue; }
    if (c === q) return i + 1;
    if (q === '`' && c === '$' && code[i + 1] === '{') { i = endOfGroup(code, i + 2); continue; }
    i += 1;
  }
  return i;
}

// 여는 괄호 바로 다음 자리에서 시작해 그 괄호를 닫는 글자 다음 자리를 돌려준다.
function endOfGroup(code, i) {
  let depth = 0;
  while (i < code.length) {
    const c = code[i];
    if (c === '"' || c === "'" || c === '`') { i = endOfQuoted(code, i); continue; }
    if (c === '/' && code[i + 1] === '/') { const j = code.indexOf('\n', i); i = j < 0 ? code.length : j; continue; }
    if (c === '/' && code[i + 1] === '*') { const j = code.indexOf('*/', i + 2); i = j < 0 ? code.length : j + 2; continue; }
    if (c === '(' || c === '[' || c === '{') depth += 1;
    else if (c === ')' || c === ']' || c === '}') {
      if (depth === 0) return i + 1;
      depth -= 1;
    }
    i += 1;
  }
  return i;
}

// 호출의 여는 괄호 바로 다음 자리에서 인자들의 원문을 나눠 돌려준다.
function argsAt(code, at) {
  const end = endOfGroup(code, at) - 1;
  const out = [];
  let start = at, depth = 0, i = at;
  while (i < end) {
    const c = code[i];
    if (c === '"' || c === "'" || c === '`') { i = endOfQuoted(code, i); continue; }
    if (c === '(' || c === '[' || c === '{') depth += 1;
    else if (c === ')' || c === ']' || c === '}') depth -= 1;
    else if (c === ',' && depth === 0) { out.push(code.slice(start, i)); start = i + 1; }
    i += 1;
  }
  out.push(code.slice(start, end));
  return out.map((s) => s.trim());
}

// ---- 첫 인자에서 경로 틀 읽기 ---------------------------------------------------
// HOLE 은 채워지는 값(${…}, 이어 붙이는 변수) 한 자리다. 그 자리가 든 경로 마디는 {x} 가 된다.
const HOLE = '\u0000';
const skipWs = (code, i) => { while (i < code.length && /\s/.test(code[i])) i += 1; return i; };
const prevSig = (code, i) => { let k = i - 1; while (k >= 0 && /\s/.test(code[k])) k -= 1; return k >= 0 ? code[k] : ''; };
const quote = (c) => c === '"' || c === "'" || c === '`';

// 문자열이나 템플릿 하나의 글자. 템플릿의 ${…} 는 HOLE 이다.
function literalText(lit) {
  const q = lit[0];
  let text = '';
  for (let i = 1; i < lit.length - 1;) {
    if (q === '`' && lit[i] === '$' && lit[i + 1] === '{') { text += HOLE; i = endOfGroup(lit, i + 2); continue; }
    if (lit[i] === '\\') { text += lit[i + 1]; i += 2; continue; }
    text += lit[i];
    i += 1;
  }
  return text;
}

// + 뒤의 값 하나. 문자열이면 그 글자를, 이름과 호출, 괄호 같은 값이면 HOLE 을 돌려준다. 읽을 수 없으면 null 이다.
function operandAt(code, i) {
  if (quote(code[i])) { const e = endOfQuoted(code, i); return { end: e, text: literalText(code.slice(i, e)) }; }
  let j = i;
  while (j < code.length && /[!~+\-]/.test(code[j])) j += 1;
  const start = j;
  while (j < code.length) {
    const d = code[j];
    if (/[\w$.]/.test(d)) { j += 1; continue; }
    if (d === '?' && code[j + 1] === '.') { j += 2; continue; }
    if (d === '(' || d === '[') { j = endOfGroup(code, j + 1); continue; }
    break;
  }
  return j > start ? { end: j, text: HOLE } : null;
}

// 쿼리 글자(? 뒤)다. 없으면 빈 글자이고 채워지는 값은 HOLE 로 남긴다.
const queryOf = (text) => (text.indexOf('?') < 0 ? '' : text.slice(text.indexOf('?') + 1));
const toPattern = (text) => text.split('?')[0].split('/').map((s) => (s.indexOf(HOLE) >= 0 ? '{x}' : s)).join('/');

// 괄호 안이 「조건 ? 글자 : 글자」 꼴이고 두 갈래가 쿼리(? 로 시작하거나 빈 글자)인 문자열 하나씩이면 두 글자를 돌려주고 아니면 null 이다.
function ternaryTexts(inner) {
  const m = /^\s*[\w$.!]+\s*\?\s*("[^"\\]*"|'[^'\\]*')\s*:\s*("[^"\\]*"|'[^'\\]*')\s*$/.exec(inner);
  const t = m ? [literalText(m[1]), literalText(m[2])] : null;
  return t && t.every((x) => x === '' || x[0] === '?') ? t : null;
}

// 첫 인자 안의 경로를 모두 읽는다. / 로 시작하는 문자열이나 템플릿이 경로의 시작이고(앞이 + 이면 다른 값의 뒷부분이라
// 시작이 아니다), 뒤에 + 로 이어 붙인 값까지 한 경로다. 경로 뒤에 . 이나 [ 같은 것이 더 붙어 있으면 경로를 다 읽을 수
// 없으므로 bad 다. queries 는 paths 와 같은 순서이고, 첫 인자 전체가 경로 하나일 때만 그 쿼리 글자를 담는다.
// 삼항식이나 다른 함수에 넣은 경로처럼 쿼리를 다 알 수 없으면 null 이다.
function pathsIn(arg) {
  const paths = [], queries = [];
  let bad = false, i = 0;
  while (i < arg.length) {
    const c = arg[i];
    if (c === '/' && arg[i + 1] === '/') { const j = arg.indexOf('\n', i); i = j < 0 ? arg.length : j; continue; }
    if (c === '/' && arg[i + 1] === '*') { const j = arg.indexOf('*/', i + 2); i = j < 0 ? arg.length : j + 2; continue; }
    if (!quote(c)) { i += 1; continue; }
    const end = endOfQuoted(arg, i);
    if (arg[i + 1] !== '/' || prevSig(arg, i) === '+') { i = end; continue; }
    let texts = [literalText(arg.slice(i, end))], j = end;
    for (;;) {
      const k = skipWs(arg, j);
      if (arg[k] !== '+') break;
      const at = skipWs(arg, k + 1);
      // (조건 ? "쿼리" : "") 처럼 양쪽이 글자 하나인 삼항식을 이어 붙이면 두 갈래를 각각 한 경로로 본다
      const alt = arg[at] === '(' ? ternaryTexts(arg.slice(at + 1, endOfGroup(arg, at + 1) - 1)) : null;
      if (alt) { texts = texts.flatMap((t) => alt.map((a) => t + a)); j = endOfGroup(arg, at + 1); continue; }
      const o = operandAt(arg, at);
      if (!o) { bad = true; break; }
      texts = texts.map((t) => t + o.text);
      j = o.end;
    }
    const next = skipWs(arg, j);
    if (next < arg.length && !/[)\]},:?;|&]/.test(arg[next])) bad = true;
    else {
      // 삼항식의 갈래처럼 글자 하나가 한 갈래를 이루면(앞이 ( ? : 이거나 인자의 시작이고 뒤가 : ) 이거나 인자의 끝) 그 경로의 쿼리를 다 안다
      const before = prevSig(arg, i), after = arg[next] || '';
      for (const text of texts) {
        paths.push(toPattern(text));
        queries.push({ text, from: i, to: j, branch: (before === '' || /[(?:]/.test(before)) && (after === '' || /[:)]/.test(after)) });
      }
    }
    i = j;
  }
  const whole = queries.length > 0 && queries.every((q) => q.from === queries[0].from) && skipWs(arg, 0) === queries[0].from && skipWs(arg, queries[0].to) === arg.length;
  const ternary = /\?[^?.]/.test(arg.replace(/"[^"]*"|'[^']*'|`[^`]*`/g, '""')) && arg.replace(/"[^"]*"|'[^']*'|`[^`]*`/g, '""').indexOf(':') >= 0;
  return { paths, queries: queries.map((q) => (whole || (ternary && q.branch) ? queryOf(q.text) : null)), bad };
}

function methodOf(name, args) {
  if (name === 'post' || name === 'jpost' || name === 'call' || name === 'mPost') return 'POST';
  if (name === 'get' || args.length < 2) return 'GET';
  if (!/\bmethod\s*:/.test(args[1])) return 'GET';
  const m = /\bmethod\s*:\s*(["'`])([A-Za-z]+)\1/.exec(args[1]);
  return m ? m[2].toUpperCase() : null;
}

// ---- 호출 자리 읽기 ----------------------------------------------------------
// 코드 조각 하나(src 의 from~to)에서 호출을 모은다. 돌려주는 것은
//   calls  — ['METHOD /경로 틀', '파일:줄'] 의 목록
//   reads  — calls 와 같은 순서로 { key, at, query }. 쿼리 글자를 읽을 수 있으면 query 가 글자이고 아니면 null 이다
//   fails  — 경로나 메서드를 다 읽을 수 없는 자리
//   unread — 첫 인자에 경로가 없어 읽지 못한 자리 { at, name, arg }. 허용 목록과의 대조는 applyAllow 가 한다
// 다음 셋은 랩 API 호출이 아니므로 처음부터 세지 않는다.
//   - 정의: 닫는 괄호 바로 뒤가 { 이다(function exchange(path, opts) {, 객체 안의 get(k) {)
//   - 다른 객체의 get: 앞이 . 이다(Map, FormData, Headers, localStorage 를 감싼 객체의 get)
//   - / 로 시작하지 않는 글자 하나: 첫 인자가 ${…} 없는 문자열 하나다. 가상 랩 백엔드는 / 로 시작하는 주소만
//     맡으므로 이런 요청(페이지 파일, 헤더 이름)은 가상 랩에 닿지 않는다
function scanCode(file, src, from, to) {
  const out = { calls: [], reads: [], fails: [], unread: [] };
  const code = src.slice(from === undefined ? 0 : from, to === undefined ? src.length : to);
  const base = from || 0;
  const lineOf = (i) => src.slice(0, base + i).split('\n').length;
  const re = /(?<![\w$])(getJSON|jget|jpost|call|mApi|mPost|api|get|post|exchange|fetch)\s*\(/g;
  let m;
  while ((m = re.exec(code))) {
    const name = m[1], close = endOfGroup(code, re.lastIndex);
    if (code[skipWs(code, close)] === '{') continue;
    const args = argsAt(code, re.lastIndex), arg = args[0] || '';
    const at = `${file}:${lineOf(m.index)}`;
    const found = pathsIn(arg);
    if (found.bad) { out.fails.push(`${at} — ${name}( 의 첫 인자에서 경로를 다 읽을 수 없습니다`); continue; }
    if (!found.paths.length) {
      if ((name === 'get' || name === 'call') && prevSig(code, m.index) === '.') continue;
      if (quote(arg[0]) && endOfQuoted(arg, 0) === arg.length && literalText(arg).indexOf(HOLE) < 0) continue;
      out.unread.push({ at, name, arg: arg.replace(/\s+/g, ' ') });
      continue;
    }
    const method = methodOf(name, args);
    if (!method) { out.fails.push(`${at} — ${name}( 의 method: 값을 읽을 수 없습니다`); continue; }
    found.paths.forEach((p, n) => {
      out.calls.push([key(method, p), at]);
      out.reads.push({ key: key(method, p), at, query: found.queries[n] });
    });
  }
  return out;
}

// ---- 콘솔의 예시 요청 목록 -------------------------------------------------------
// 객체 글자의 안쪽(중괄호 사이)에서 맨 바깥 칸의 이름과 값의 원문을 모은다. 값 안의 문자열과 괄호는 건너뛴다.
function topFields(body) {
  const out = {};
  let i = 0;
  while (i < body.length) {
    const k = /^\s*([A-Za-z_$][\w$]*)\s*:\s*/.exec(body.slice(i));
    if (!k) break;
    i += k[0].length;
    const start = i;
    let depth = 0;
    while (i < body.length) {
      const c = body[i];
      if (quote(c)) { i = endOfQuoted(body, i); continue; }
      if (c === '(' || c === '[' || c === '{') depth += 1;
      else if (c === ')' || c === ']' || c === '}') depth -= 1;
      else if (c === ',' && depth === 0) break;
      i += 1;
    }
    out[k[1]] = body.slice(start, i).trim();
    i += 1;
  }
  return out;
}

// 콘솔(API 테스트)은 const PRESETS = [ … ] 배열에 있는 메서드와 경로만 보낸다(쿼리와 본문은 바꿀 수 있다).
// readPresets 는 배열의 항목마다 method 와 path 를 읽는다. 둘 다 따옴표 글자 하나여야 하고 path 는 쿼리를 떼지 않은 채로 둔다.
// const PRESETS = { 꼴(다른 화면의 SQL 예시)은 경로 목록이 아니라 보지 않는다. 돌려주는 모양은 { items: [{ method, path, at }], fails } 다.
function readPresets(file, src) {
  const out = { items: [], fails: [] };
  const lineOf = (i) => src.slice(0, i).split('\n').length;
  const re = /\bconst\s+PRESETS\s*=\s*\[/g;
  let m;
  while ((m = re.exec(src))) {
    const end = endOfGroup(src, re.lastIndex) - 1;
    let i = re.lastIndex;
    while (i < end) {
      const c = src[i];
      if (quote(c)) { i = endOfQuoted(src, i); continue; }
      if (c === '/' && src[i + 1] === '/') { const j = src.indexOf('\n', i); i = j < 0 ? end : j; continue; }
      if (c !== '{') { i += 1; continue; }
      const close = endOfGroup(src, i + 1);
      const f = topFields(src.slice(i + 1, close - 1));
      const method = /^"([A-Z]+)"$/.exec(f.method || ''), p = /^"(\/[^"\\$`]*)"$/.exec(f.path || '');
      const at = `${file}:${lineOf(i)}`;
      if (!method || !p) out.fails.push(`${at} — PRESETS 항목의 method 와 path 를 읽을 수 없습니다`);
      else out.items.push({ method: method[1], path: p[1], at });
      i = close;
    }
  }
  return out;
}

// 경로 검사는 readPresets 가 읽은 항목마다 쿼리를 뗀 경로를 화면이 부르는 경로로 모은다. 돌려주는 모양은 scanCode 의 calls, fails 와 같다.
function scanPresets(file, src) {
  const r = readPresets(file, src);
  return {
    calls: r.items.map((x) => [key(x.method, toPattern(x.path)), x.at]),
    reads: r.items.map((x) => ({ key: key(x.method, toPattern(x.path)), at: x.at, query: queryOf(x.path) })),
    fails: r.fails,
  };
}

// 인라인 스크립트의 엔드포인트 목록 const PRESETS = { 이름: { path: "/…", body: … }, … } 에서 path 를 읽는다.
// 이 꼴은 post(p, body) 가 p 를 변수로 받아 보내므로 첫 인자에서는 경로를 읽을 수 없다. 목록의 path 는 따옴표 글자 하나여야 하고,
// 같은 스크립트에 PRESETS[…].path + (… "?쿼리" …) 가 있으면 그 쿼리를 붙인 경로도 보내는 것으로 본다(없는 쿼리와 있는 쿼리 둘 다).
// 보내는 메서드는 POST 다. path 칸이 없는 항목(다른 화면의 SQL 예시 같은 것)은 경로 목록이 아니라 보지 않는다.
// 돌려주는 모양은 scanCode 의 calls, reads, fails 와 같다.
function scanEndpointPresets(file, src, from, to) {
  const out = { calls: [], reads: [], fails: [] };
  const base = from || 0, code = src.slice(base, to === undefined ? src.length : to);
  const lineOf = (i) => src.slice(0, base + i).split('\n').length;
  const re = /\bconst\s+PRESETS\s*=\s*\{/g;
  let m;
  while ((m = re.exec(code))) {
    const end = endOfGroup(code, re.lastIndex) - 1;
    // 쿼리는 목록 바깥의 PRESETS[…].path + (…) 에서 읽는다
    const queries = [''];
    for (const u of code.matchAll(/\bPRESETS\[[^\]]*\]\.path\s*\+\s*\(/g)) {
      const inner = code.slice(u.index + u[0].length, endOfGroup(code, u.index + u[0].length) - 1);
      for (const lit of inner.matchAll(/(["'`])\?([^"'`]*)\1/g)) if (queries.indexOf(lit[2]) < 0) queries.push(lit[2]);
    }
    let i = re.lastIndex;
    while (i < end) {
      const c = code[i];
      if (c === '/' && code[i + 1] === '/') { const j = code.indexOf('\n', i); i = j < 0 ? end : j; continue; }
      const k = /^\s*(?:"[^"]*"|'[^']*'|[A-Za-z_$][\w$-]*)\s*:\s*\{/.exec(code.slice(i, end));
      if (!k) { i += 1; continue; }
      const open = i + k[0].length, close = endOfGroup(code, open);
      const f = topFields(code.slice(open, close - 1));
      i = close;
      if (!('path' in f)) continue;
      const at = `${file}:${lineOf(open)}`, p = /^"(\/[^"\\$`]*)"$/.exec(f.path);
      if (!p) { out.fails.push(`${at} — PRESETS 항목의 path 를 읽을 수 없습니다`); continue; }
      for (const q of queries) {
        out.calls.push([key('POST', toPattern(p[1])), at]);
        out.reads.push({ key: key('POST', toPattern(p[1])), at, query: q });
      }
    }
  }
  return out;
}

// ---- 경로를 읽지 못해도 되는 자리 -------------------------------------------------
// 줄마다 [파일, 함수 이름, 첫 인자(빈칸은 하나로), 자리 수, 이유]. 자리 수가 정확히 맞아야 하므로 같은 꼴의 호출이
// 새로 생기면 실패한다. 여기 적는 것은 받은 경로를 그대로 넘기는 감싸개와, 경로가 화면 코드에 없는 자리뿐이다.
const ALLOW = [
  ['js/lab-pipeline-ui.js', 'fetch', 'path', 1, 'exchange 가 받은 경로를 그대로 넘긴다. 경로는 exchange, api, post 를 부르는 자리에서 모은다'],
  ['js/lab-pipeline-ui.js', 'exchange', 'path', 2, 'api 와 mApi 가 받은 경로를 그대로 넘긴다'],
  ['js/lab-pipeline-ui.js', 'api', 'path', 1, 'post 가 받은 경로를 그대로 넘긴다'],
  ['js/lab-pipeline-ui.js', 'mApi', 'path', 1, 'mPost 가 받은 경로를 그대로 넘긴다. 경로는 mApi, mPost 를 부르는 자리에서 모은다'],
  ['js/lab-pipeline-ui.js', 'exchange', 'p', 1,
    '콘솔(API 테스트)이 경로 칸의 글자를 보낸다. 예시 목록(PRESETS)에 있는 메서드와 경로일 때만 보내므로 경로는 PRESETS 에서 모은다'],
  ['js/lab-pipeline-ui.js', 'fetch', 'p', 4, '배치 화면과 모니터링 화면 안의 get, post 감싸개가 받은 경로를 그대로 넘긴다'],
  ['lab-pipeline-two-tower.html', 'fetch', 'url', 2, '투 타워 페이지의 jget, jpost 가 받은 주소를 그대로 넘긴다. 경로는 jget(GET), jpost(POST)를 부르는 자리에서 모은다'],
  ['lab-pipeline-features.html', 'fetch', 'url', 1, '피처와 학습 데이터 페이지의 call 이 받은 주소를 그대로 넘긴다. 경로는 call(POST)을 부르는 자리에서 모은다'],
  ['lab-pipeline-easy.html', 'fetch', 'path', 1, '입문 페이지의 getJSON 이 받은 경로를 그대로 넘긴다. 경로는 getJSON 을 부르는 자리에서 모은다'],
  ['lab-pipeline-contract.html', 'fetch', 'path', 1, '모델 API 스펙 페이지의 call 이 받은 경로를 그대로 넘긴다. 경로는 post(POST), get(GET)을 부르는 자리에서 모은다'],
  ['lab-pipeline-contract.html', 'call', 'path', 2, '모델 API 스펙 페이지의 post, get 이 받은 경로를 그대로 넘긴다. 경로는 post, get 을 부르는 자리에서 모은다'],
  ['lab-pipeline-contract.html', 'post', 'p', 1,
    '모델 API 스펙 페이지의 엔드포인트 호출 단추가 엔드포인트 목록(PRESETS)의 path 에 ?debug=1 을 붙이거나 말아 보낸다. 경로와 쿼리는 scanEndpointPresets 가 목록에서 모은다'],
  ['lab-pipeline-easy.html', 'getJSON', 'q', 1,
    '입문 페이지가 /trace/status 쿼리 틀을 q 에 만들어 둔 뒤 넘긴다. 같은 경로는 이벤트 추적 화면이 부르는 자리에서 모은다'],
];

// 읽지 못한 자리를 허용 목록과 맞춘다. 목록에 없는 자리와 자리 수가 다른 목록 줄은 실패다.
function applyAllow(unread, allow) {
  const fails = [];
  const used = allow.map(() => 0);
  for (const u of unread) {
    const file = u.at.slice(0, u.at.lastIndexOf(':'));
    const k = allow.findIndex(([f, n, a]) => f === file && n === u.name && a === u.arg);
    if (k < 0) fails.push(`${u.name}(${u.arg}) — 경로를 읽지 못했습니다 (${u.at})`);
    else used[k] += 1;
  }
  allow.forEach(([f, n, a, count], k) => {
    if (used[k] !== count) fails.push(`${f} ${n}(${a}) — 허용 목록에는 ${count}곳인데 ${used[k]}곳에 있습니다`);
  });
  return fails;
}

// ---- 화면이 부르는 경로 ------------------------------------------------------
// 한 랩의 화면 코드 전체를 읽어 Map<'METHOD /경로 틀', ['파일:줄', …]> 과 실패 목록을 돌려준다.
// L 은 LABS 의 랩 줄({ ui, allow })이고 id 는 길잡이 데이터의 랩 id 다
function called(dir, G, id, L) {
  const seen = new Map(), fails = [], unread = [], reads = [];
  let sites = 0;
  const add = (r) => {
    for (const [k, at] of r.calls) {
      sites += 1;
      if (!seen.has(k)) seen.set(k, []);
      seen.get(k).push(at);
    }
    fails.push(...r.fails);
    reads.push(...r.reads);
  };
  const scan = (file, src, from, to) => {
    const r = scanCode(file, src, from, to);
    add(r);
    unread.push(...r.unread);
  };
  const ui = L.ui, uiSrc = fs.readFileSync(path.join(dir, ui), 'utf8');
  scan(ui, uiSrc, 0, uiSrc.length);
  if (L.presets !== false) add(scanPresets(ui, uiSrc));
  const lab = G.labs.filter((l) => l.id === id)[0];
  for (const pid of Object.keys((lab && lab.pages) || {})) {
    const page = lab.pages[pid];
    if (!page.ready) continue;
    const src = fs.readFileSync(path.join(dir, page.file), 'utf8');
    for (const s of src.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
      const from = s.index + s[0].indexOf('>') + 1;
      scan(page.file, src, from, from + s[1].length);
      add(scanEndpointPresets(page.file, src, from, from + s[1].length));
    }
  }
  fails.push(...applyAllow(unread, L.allow));
  return { seen, fails, sites, reads };
}

// 기록에만 있는 경로를 부르는 자리 가운데 화면 코드의 쿼리를 읽지 못해 대조를 건너뛴 곳의 허용 수. 0이라서 새로 생기면 실패한다.
const QUERY_UNREAD_ALLOWED = 0;
function queryUnreadFails(count) {
  return count > QUERY_UNREAD_ALLOWED ? [`기록 쿼리 대조를 건너뛴 자리가 ${count}곳입니다 (허용 ${QUERY_UNREAD_ALLOWED}곳). 쿼리를 읽을 수 있게 고칩니다`] : [];
}

// 화면이 부르는 경로 틀 하나(k)가 어디에 맞는지 보고 문제가 있으면 글을, 없으면 null 을 돌려준다.
// pending 은 아직 답하지 않는 경로, gone 은 블로그 판에서 조작부를 없애 답하지 않는 것이 맞는 경로다. 둘 다 경로 표나 기록 파일과 겹치면 안 된다
function routeFail(k, routes, recs, pending, gone, at) {
  const inRoutes = routes.some((r) => fits(r, k)), inRec = recFits(k, recs), inPending = pending.some((r) => fits(r, k)), inGone = gone.some((r) => fits(r, k));
  if (inRoutes && inPending) return `${k} — 경로 표와 pending 둘 다에 있습니다`;
  if (inRec && inPending) return `${k} — 기록 파일과 pending 둘 다에 있습니다`;
  if (inGone && (inRoutes || inRec)) return `${k} — gone 에 있지만 경로 표나 기록 파일이 답합니다`;
  if (inGone && inPending) return `${k} — pending 과 gone 둘 다에 있습니다`;
  if (!inRoutes && !inRec && !inPending && !inGone) return `${k} — 어디에도 없습니다${at ? ` (${at})` : ''}`;
  return null;
}

// 목록(pending, gone)의 줄 가운데 화면이 부르는 경로에 하나도 맞지 않는 것
function unusedFails(rows, seen, name) {
  const called = [...seen];   // seen 이 Map 의 keys() 같은 한 번만 읽히는 값이어도 줄마다 처음부터 견준다
  return rows.filter((k) => !called.some((s) => fits(k, s))).map((k) => `${k} — ${name}에 있지만 화면이 부르지 않습니다`);
}
const goneUnusedFails = (rows, seen) => unusedFails(rows, seen, 'gone');

// ---- 랩마다 한 줄 -------------------------------------------------------------
// ui 는 화면 코드, engine 은 경로 표(ROUTES)를 내보내는 엔진, rec 는 js/ 아래 기록 파일 이름들, allow 는 경로를 읽지 못해도 되는 자리(ALLOW 와 같은 꼴)다.
// ui 와 allow 는 꼭 적고, engine 과 rec 는 있는 랩만 적는다. 줄에 적은 파일은 모두 저장소에 있어야 한다
// 검색 랩 화면 코드의 공통 도우미(exchange, api, post)가 받은 경로를 그대로 넘기는 자리. 경로는 exchange, api, post 를 부르는 자리에서 모은다
const SEARCH_ALLOW = [
  ['js/lab-search-ui.js', 'fetch', 'path', 1, 'exchange 가 받은 경로를 그대로 넘긴다'],
  ['js/lab-search-ui.js', 'exchange', 'path', 1, 'api 가 받은 경로를 그대로 넘긴다'],
  ['js/lab-search-ui.js', 'api', 'path', 1, 'post 가 받은 경로를 그대로 넘긴다'],
];
// 에이전트 랩 화면 코드의 공통 도우미(exchange, api, get, post)가 받은 경로를 그대로 넘기는 자리. 경로는 get 과 post 를 부르는 자리에서 모은다
const AGENT_ALLOW = [
  ['js/lab-agent-ui.js', 'fetch', 'path', 1, 'exchange 가 받은 경로를 그대로 넘긴다'],
  ['js/lab-agent-ui.js', 'exchange', 'path', 1, 'api 가 받은 경로를 그대로 넘긴다'],
  ['js/lab-agent-ui.js', 'api', 'path', 2, 'get 과 post 가 받은 경로를 그대로 넘긴다'],
];
const LABS = {
  pipeline: { ui: 'js/lab-pipeline-ui.js', engine: 'js/lab-sim-pipeline.js', rec: ['lab-rec-pipeline.js', 'lab-rec-pipeline-b.js'], allow: ALLOW },
  // presets: false 는 화면 코드의 const PRESETS 가 Elasticsearch 로 보낼 요청의 목록이라 가상 랩의 경로 목록이 아니라는 뜻이다. 그 요청은 POST /console 한 경로로 나간다
  search: { ui: 'js/lab-search-ui.js', engine: 'js/lab-sim-search.js', rec: ['lab-rec-search.js', 'lab-rec-search-b.js'], allow: SEARCH_ALLOW, presets: false },
  agent: { ui: 'js/lab-agent-ui.js', engine: 'js/lab-sim-agent.js', rec: ['lab-rec-agent.js'], allow: AGENT_ALLOW },
};

// 랩 줄에 적은 파일 가운데 dir 에 없는 것
function missingLabFiles(dir, L) {
  const files = [L.ui].concat(L.engine ? [L.engine] : [], (L.rec || []).map((f) => 'js/' + f));
  return files.filter((f) => !fs.existsSync(path.join(dir, f)));
}

// 한 랩을 대조하는 데 쓸 경로 표, 기록한 경로와 항목, pending, gone 을 모은다. 표에 없는 랩은 null 이다.
// 줄에 적은 파일이 없으면 실패이므로 labFails 가 먼저 막는다. 줄에 적지 않은 엔진은 경로 표가 비고, 기록 파일은 항목이 빈다
function labPlan(dir, G, id) {
  const L = LABS[id];
  if (!L) return null;
  const S = L.engine ? require(path.join(dir, L.engine)) : null;
  const recItems = L.rec ? recItemsIn(dir, L.rec) : [];
  const rows = (box) => ((box || {})[id] || []).map(([m, p]) => key(m, p));
  return { L, routes: ((S && S.ROUTES) || []).map(([m, p]) => key(m, p)), recItems, recs: recPaths(recItems), pending: rows(G.pending), gone: rows(G.gone) };
}

// 한 랩의 대조를 돌려 { fails, seen, sites, queryChecked, queryUnread } 로 돌려준다. 줄에 적은 파일이 없으면 그것만 알리고 끝낸다
function labFails(dir, G, id) {
  const L = LABS[id];
  const miss = L ? missingLabFiles(dir, L) : [];
  if (miss.length) return { fails: miss.map((f) => `${id} 랩 — 검사 표(LABS)에 적힌 ${f} 가 없습니다`), seen: new Map(), sites: 0, queryChecked: 0, queryUnread: 0 };
  const plan = labPlan(dir, G, id);
  if (!plan) return { fails: [], seen: new Map(), sites: 0, queryChecked: 0, queryUnread: 0 };
  const { routes, recItems, recs, pending, gone } = plan;
  const { seen, fails, sites, reads } = called(dir, G, id, plan.L);
  for (const [k, at] of seen) {
    const f = routeFail(k, routes, recs, pending, gone, at[0]);
    if (f) fails.push(f);
  }
  // 기록에만 있는 경로는 쿼리까지 같아야 답한다. 쿼리 글자를 읽을 수 있는 자리는 기록 항목의 쿼리와 대조한다
  let queryChecked = 0, queryUnread = 0;
  for (const r of reads) {
    if (routes.some((x) => fits(x, r.key)) || !recFits(r.key, recs) || pending.some((x) => fits(x, r.key)) || gone.some((x) => fits(x, r.key))) continue;
    if (r.query === null) { queryUnread += 1; continue; }
    queryChecked += 1;
    if (!queryInRec(r.key, r.query, recItems)) fails.push(`${r.key} — 기록 항목에 같은 쿼리가 없습니다: ${r.query.split(HOLE).join('{x}') || '(쿼리 없음)'} (${r.at})`);
  }
  fails.push(...queryUnreadFails(queryUnread));
  fails.push(...unusedFails(pending, seen.keys(), 'pending'), ...goneUnusedFails(gone, seen.keys()));
  return { fails, seen, sites, queryChecked, queryUnread };
}

function main() {
  const G = require(path.join(root, 'js', 'lab-guide-data.js'));
  const fails = [];
  let paths = 0, sites = 0, queryChecked = 0, queryUnread = 0;
  for (const id of Object.keys(LABS)) {
    const r = labFails(root, G, id);
    fails.push(...r.fails);
    paths += r.seen.size; sites += r.sites; queryChecked += r.queryChecked; queryUnread += r.queryUnread;
  }
  fails.forEach((f) => console.log('✗ ' + f));
  console.log(fails.length ? `경로 대조 실패 ${fails.length}건` : `경로 대조 통과 — 화면이 부르는 경로 ${paths}개, 부르는 자리 ${sites}곳, 기록 쿼리 대조 ${queryChecked}곳(쿼리를 읽지 못해 건너뜀 ${queryUnread}곳)`);
  process.exit(fails.length ? 1 : 0);
}

module.exports = { missingLabFiles, routeFail, goneUnusedFails, queryInRec, scanCode, scanPresets, scanEndpointPresets, readPresets, applyAllow, queryUnreadFails, QUERY_UNREAD_ALLOWED, pathsIn, recPaths, recFits, recItemsIn, ALLOW, LABS, labPlan, labFails };
if (require.main === module) main();
