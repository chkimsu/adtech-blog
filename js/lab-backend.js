// ===================================================================
// 백엔드 대역 — 랩 API 경로를 브라우저 안에서 답한다
//   js/lab-backend.js
//
// 저장소, 시계, 탭 사이 상태를 맡고 그 아래에서 가상 랩 엔진을 부른다.
// 화면 코드는 fetch('/state') 를 그대로 부르고, install 이 window.fetch 를
// 감싸 랩 경로만 여기서 답한다. 앞쪽 create 는 순수하다. 지금 시각과
// 저장소는 밖에서 받고, 실제 시계와 localStorage 는 install 만 만진다.
// ===================================================================
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.LabBackend = api;
    if (typeof window !== 'undefined' && window.document) api.install(window);
  }
})(typeof self !== 'undefined' ? self : globalThis, function () {
  'use strict';

  // 한 번에 보내는 시계의 상한(초). 오래 비운 탭이 돌아와도 이만큼만 간다.
  const MAX_STEP_SEC = 10;
  // 페이지의 data-lab 값마다 엔진, 시드, 기록 파일이 놓이는 전역 이름. 기록 파일은 여럿이고 이 순서로 읽는다.
  // seed 가 null 인 랩은 시드 없이 엔진을 만든다(engine.create(null)). 엔진이나 기록 전역이 페이지에 없으면 그 전역은 건너뛴다
  const LABS = {
    pipeline: { engine: 'LabSimPipeline', seed: 'LAB_SEED_PIPELINE', rec: ['LAB_REC_PIPELINE', 'LAB_REC_PIPELINE_B'] },
    search: { engine: 'LabSimSearch', seed: null, rec: ['LAB_REC_SEARCH', 'LAB_REC_SEARCH_B'] },
    agent: { engine: 'LabSimAgent', seed: null, rec: ['LAB_REC_AGENT'] },
  };

  // ---- 엔진 계약 ------------------------------------------------------------
  // 대역이 엔진(LABS 의 engine 전역, UMD)에게 요구하는 것이다. 엔진은 화면과 저장소와 실제 시계를 모르고, 시간은 대역이 보내 준다.
  //
  // 엔진 모듈(engineApi)
  //   VERSION         숫자. 저장해 둔 meta 의 v 와 같을 때만 저장된 상태를 되살린다
  //   ROUTES          선택. [[메서드, 경로 틀], …] 이고 틀의 {x} 는 비지 않은 경로 한 마디다. 있으면 이 표에 없는 경로는 기록 파일에서 먼저 찾고
  //                   거기에 없을 때만 엔진에 묻는다. 없으면 모든 경로를 엔진에 묻는다
  //   create(seed, saved)
  //                   엔진 하나를 만든다. saved 가 없으면 시드에서 처음 상태를 만들고, 있으면 snapshot() 이 돌려준 값으로 되살린다.
  //                   seed 는 LABS 의 seed 전역의 값이고, 시드가 없는 랩(seed: null)이면 null 이다
  // 엔진(create 가 돌려주는 객체)
  //   now()           가상 시계(초)
  //   advance(sec)    가상 시계를 sec 초 보내고, 그 사이에 일어날 일을 처리한다
  //   rev()           정수. 상태가 바뀔 때마다 늘어난다. 대역은 이 값이 달라졌을 때만 상태를 저장한다
  //   snapshot()      저장할 수 있는 순수 JSON 값이고 rev 와 ms(가상 시계 밀리초)를 꼭 담는다. create(seed, snapshot()) 은 rev() 와 now() * 1000 이
  //                   같은 엔진이어야 한다. 다르면 저장된 상태를 버리고 처음 상태로 시작한다. 처음으로 되돌릴 때는 create(seed).snapshot() 의 rev 만
  //                   저장된 회차 다음 번호로 바꿔 create(seed, 그 값)에 넘기므로, rev 를 바꾼 snapshot 도 그 rev 로 되살아나야 한다
  //   handle(method, path, query, body, headers)
  //                   요청 하나에 답한다. method 는 대문자, path 는 퍼센트 인코딩을 푼 경로, query 는 ? 뒤를 푼 { 키: 값 } 객체(같은 키는 마지막 값, 없으면 {}),
  //                   body 는 JSON 으로 읽은 값(본문이 없으면 null), headers 는 키를 소문자로 바꾼 객체다.
  //                   이 엔진이 답하지 않는 요청이면 null 이다(대역이 기록 파일에서 찾고, 거기도 없으면 501 을 돌려준다).
  //                   답은 { status, body, headers?, cost_ms? } 이다. headers 는 [이름]: 값 객체이고, cost_ms 가 0보다 크면 대역이
  //                   그만큼 실제로 기다린 뒤 답하며 X-Lab-Cost-Ms 머리로 알린다.
  //                   기다렸다 끝나는 요청은 { cost_ms, resume(eng) } 를 돌려준다. 대역이 cost_ms 만큼 기다린 뒤 지금 엔진을 resume 에 넘기고
  //                   그 답({ status, body, headers? })을 쓴다
  //   ctl()           선택. { api: { 스위치: 글자 값, … } } 이다. 있으면 기록 항목의 when 과 처음 값을 견준다
  // 기록 파일이 답하는 때는 셋이다. 경로 표에 없는 경로, 기록 항목에 over 가 있는 경로(엔진보다 먼저), 엔진이 null 을 돌려준 경로.
  // 시드가 있는 랩의 엔진은 기록 파일을 읽지 않는다. 시드가 없는 랩(seed: null)의 엔진은 답할 때 기록 전역(LABS 의 rec 전역)과 window.LabRec.scene 을 읽고, 전역이 페이지에 없으면 그 경로는 null 로 답한다.
  // 화면 코드가 장면의 조각이 필요하면 window.LabRec.frag(주제, 장면) 으로 읽는다. 대역은 그 안의 칸 이름을 해석하지 않는다

  function safeDecode(s) {
    try { return decodeURIComponent(s); } catch (err) { return s; }
  }

  // 주소를 경로와 query 로 나눈다. 경로 조각과 query 값은 퍼센트 인코딩을 푼다.
  // pairs 는 query 의 [키, 값] 을 나온 순서 그대로 모두 담고 raw 는 퍼센트 인코딩을 풀기 전의 쌍 글자다.
  // query 객체는 같은 키가 여러 번 나오면 마지막 값만 남는다.
  function splitUrl(url) {
    let rest = String(url);
    const hash = rest.indexOf('#');
    if (hash >= 0) rest = rest.slice(0, hash);
    const mark = rest.indexOf('?');
    const rawPath = mark >= 0 ? rest.slice(0, mark) : rest;
    const rawQuery = mark >= 0 ? rest.slice(mark + 1) : '';
    const query = {}, pairs = [];
    for (const pair of rawQuery.split('&')) {
      if (!pair) continue;
      const eq = pair.indexOf('=');
      const key = safeDecode((eq >= 0 ? pair.slice(0, eq) : pair).replace(/\+/g, ' '));
      const value = safeDecode((eq >= 0 ? pair.slice(eq + 1) : '').replace(/\+/g, ' '));
      pairs.push({ key: key, value: value, raw: pair });
      if (key === '__proto__') continue;
      query[key] = value;
    }
    return { path: rawPath.split('/').map(safeDecode).join('/'), query: query, pairs: pairs };
  }

  // query 쌍을 키 순으로(키가 같으면 값 순으로) 정렬한다. 기록과 요청의 쿼리를 이 순서로 맞대 본다
  function sortedPairs(pairs) {
    const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
    return pairs.slice().sort((a, b) => cmp(a.key, b.key) || cmp(a.value, b.value));
  }
  const queryKey = (pairs) => JSON.stringify(sortedPairs(pairs).map((p) => [p.key, p.value]));

  // JSON 값을 객체의 키를 정렬한 JSON 글자로 쓴다. 기록 항목의 q 와 요청 본문을 이 글자로 맞대 보므로 키 순서와 \u 이스케이프는 따지지 않는다
  function canon(x) {
    if (Array.isArray(x)) return '[' + x.map(canon).join(',') + ']';
    if (x && typeof x === 'object') return '{' + Object.keys(x).sort().map((k) => JSON.stringify(k) + ':' + canon(x[k])).join(',') + '}';
    return JSON.stringify(x);
  }

  // 엔진의 경로 표(ROUTES)에 맞는 요청인지 본다. 표의 {x} 는 비지 않은 경로 한 마디다.
  // 표를 내보내지 않는 엔진이면 알 수 없으므로 true 로 보고 엔진에 묻는다
  function routed(engineApi, method, path) {
    const table = engineApi && engineApi.ROUTES;
    if (!Array.isArray(table)) return true;
    const segs = String(path).split('/');
    return table.some((r) => {
      const want = String(r[1]).split('/');
      return r[0] === method && want.length === segs.length && want.every((s, i) => (s === '{x}' ? segs[i] !== '' : s === segs[i]));
    });
  }

  // ---- 기록 재생 ----------------------------------------------------------
  // 기록 항목이 답할지 정할 때 처음 값과 견주지 않는 스위치다.
  //   model_backend     기록 재생 카드의 처리 함수가 요청 앞뒤로 바꿨다 되돌리는 값이고, 기록한 요청은 모두 모델 서버(bentoml)로 보낸 것이다.
  //   rate_limit_burst  초당 한도(rate_limit_rps)가 0 이면 쓰이지 않는 값이다. 한도가 켜져 있으면 rate_limit_rps 가 처음 값과 달라 그쪽에서 걸린다.
  //                     13번 실험은 한도를 끌 때 이 값을 3 으로 남기므로, 견주면 13번을 누른 뒤의 17번과 18번이 기록을 보여 주지 못한다.
  const REC_FREE = ['model_backend', 'rate_limit_burst'];

  // 원본 랩에서 기록한 응답을 메서드, 경로, 쿼리, 본문, when, 장면으로 찾는다. parts 는 기록 파일(LAB_REC_PIPELINE 모양)의 배열이고
  // items 는 파일 순서대로 이어 붙이고 series 와 topics 는 합친다. 두 파일에 같은 이름이 있으면 던진다.
  // clock 은 가상 시계(초)를 읽는 함수다. find 의 switches 는 엔진의 지금 스위치 값(ctl().api)이고 값은 문자열이다.
  // initial 은 엔진의 처음 스위치 값을 돌려주는 함수다. 주지 않으면 처음 값과 견주지 않는다.
  // store 는 장면 저장의 { read, write } 다. read 는 저장을 읽을 수 없으면 undefined, 저장이 없거나 깨졌으면 null 을 돌려준다.
  // 알림 타임라인을 재생 중이면 GET /monitor/alerts 의 규칙 상태를 그 타임라인의 지난 시간에 맞춰 바꾼다.
  // 알림 타임라인의 재생 상태와 frames 를 읽은 자리는 이 객체 안에만 있고 저장하지 않는다.
  function recorder(parts, clock, initial, store) {
    const own = (o, k) => !!o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);
    const copy = (x) => (x === undefined ? null : JSON.parse(JSON.stringify(x)));
    const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
    // 파일마다의 칸을 하나로 합친다. 프로토타입이 없는 객체라 constructor 같은 이름은 기록에 있을 때만 읽힌다
    const merge = (name) => {
      const out = Object.create(null);
      parts.forEach((d) => {
        const box = isObj(d[name]) ? d[name] : {};
        Object.keys(box).forEach((k) => {
          if (k in out) throw new Error(`기록 파일 둘의 ${name} 이름이 겹칩니다: ${k}`);
          out[k] = box[k];
        });
      });
      return out;
    };
    const series = merge('series');
    // 주제마다 장면 이름을 기록한 순서대로 둔다. 첫 이름이 처음 장면이다. 이름 목록이 비었거나 글자가 아닌 주제는 쓰지 않는다
    const topics = merge('topics');
    Object.keys(topics).forEach((t) => {
      if (!Array.isArray(topics[t]) || !topics[t].length || !topics[t].every((x) => typeof x === 'string')) delete topics[t];
    });
    const topicNames = Object.keys(topics);
    // 장면 저장의 판. 장면이 든 기록 파일의 recorded_at 이라 그 파일을 다시 기록하면 저장해 둔 옛 장면을 버린다
    const version = parts.filter((d) => isObj(d.topics) && Object.keys(d.topics).length).map((d) => String(d.recorded_at)).join('|');
    let playing = null, start = 0;

    // 재생 중인 타임라인에서 지난 시간 이하의 가장 늦은 줄. 첫 줄 전이면 null 이다
    function rowNow() {
      if (playing === null) return null;
      const t = clock() - start;
      let best = null;
      for (const r of series[playing].watch) {
        if (r && typeof r.s === 'number' && r.s <= t && r.states && typeof r.states === 'object' && (!best || r.s >= best.s)) best = r;
      }
      return best;
    }

    // 알림 답의 규칙마다 state 만 그 줄의 상태로 바꾸고 firing, pending 을 바뀐 상태로 다시 센다. 다른 칸은 기록 그대로다
    function alerts(body) {
      const row = rowNow();
      if (!row || !body || !Array.isArray(body.rules)) return body;
      const out = copy(body);
      out.rules.forEach((rule) => { if (rule && own(row.states, rule.name)) rule.state = row.states[rule.name]; });
      out.firing = out.rules.filter((rule) => rule && rule.state === 'firing').length;
      out.pending = out.rules.filter((rule) => rule && rule.state === 'pending').length;
      return out;
    }

    // 스위치 값 둘이 같은지 본다. 둘 다 숫자로 읽히면 값으로 견준다. 엔진이 소수 스위치를 '0.0' 으로 적어도 처음 값 '0' 과 같다
    function sameValue(a, b) {
      const x = String(a).trim(), y = String(b).trim();
      return x === y || (x !== '' && y !== '' && Number.isFinite(Number(x)) && Number(x) === Number(y));
    }

    // 그 항목을 기록할 때 켜지 않은 스위치, 곧 when 에 없는 스위치 가운데 처음 값과 다른 것이 있는지 본다.
    // 기록은 그 단추가 켜는 스위치만 바꾸고 나머지는 처음 값으로 둔 채 쟀으므로, 다른 스위치가 켜져 있으면 기록한 수가 지금 설정의 결과가 아니다.
    // REC_FREE 의 스위치는 견주지 않는다
    function others(when, switches) {
      const base = typeof initial === 'function' ? initial() : null;
      if (!base || typeof base !== 'object') return false;
      return Object.keys(base).some((k) => !own(when, k) && REC_FREE.indexOf(k) < 0 && !(own(switches, k) && sameValue(switches[k], base[k])));
    }

    // 알림 타임라인을 재생하는 동안 답을 바꾸는 경로. 키는 '메서드 경로'이고 값은 기록한 본문을 받아 지금 보일 본문을 돌려주는 함수다
    const LIVE = { 'GET /monitor/alerts': alerts };

    // 본문 열쇠(q)는 JSON 으로 읽어 키를 정렬한 글자로 둔다. JSON 이 아니면 글자 그대로다
    const bodyKey = (q) => { try { return canon(JSON.parse(q)); } catch (err) { return q; } };

    // 항목마다 기록 파일 번호(part), 메서드와 풀어 쓴 경로, loose 의 키를 뺀 정렬한 쿼리(맞대 볼 열쇠)와 보여 줄 쿼리 글자,
    // 본문 열쇠, 장면 칸(sc, at, to), 타임라인 재생 중에 답을 바꾸는 함수(live)를 미리 만든다
    const items = [];
    parts.forEach((d, part) => (Array.isArray(d.items) ? d.items : []).forEach((it) => {
      if (!it || typeof it.m !== 'string' || typeof it.p !== 'string') return;
      const a = splitUrl(it.p), m = it.m.toUpperCase();
      const loose = Array.isArray(it.loose) ? it.loose.map(String) : [];
      items.push({
        n: items.length, part: part, m: m, path: a.path, loose: loose,
        key: queryKey(a.pairs.filter((p) => loose.indexOf(p.key) < 0)), query: sortedPairs(a.pairs).map((p) => p.raw).join('&'),
        q: typeof it.q === 'string' ? bodyKey(it.q) : null,
        when: it.when && typeof it.when === 'object' ? it.when : {}, status: it.status, body: it.body,
        frames: Array.isArray(it.frames) && it.frames.length ? it.frames : null,
        sc: typeof it.sc === 'string' ? it.sc : null, at: typeof it.at === 'string' ? it.at : null, to: typeof it.to === 'string' ? it.to : null,
        over: it.over === true, live: own(LIVE, m + ' ' + a.path) ? LIVE[m + ' ' + a.path] : null,
      });
    }));
    // over 항목이 있는 '메서드 경로'. 엔진이 답하는 경로 가운데 이것만 엔진보다 먼저 기록을 본다
    const overs = new Set(items.filter((it) => it.over).map((it) => it.m + ' ' + it.path));

    // ---- 장면 ----
    // scenes 는 주제마다 지금 장면 이름이다. fresh 는 그 장면을 이 탭의 동작이 옮겼는지이고, 그런 장면의 frames 만 처음부터 답한다.
    // seen 은 항목 번호마다 frames 를 읽은 횟수다
    const scenes = Object.create(null), fresh = Object.create(null), seen = new Map();
    function startScenes() {
      topicNames.forEach((t) => { scenes[t] = topics[t][0]; fresh[t] = false; });
      seen.clear();
    }
    startScenes();
    const forget = (topic) => items.forEach((it) => { if (it.sc === topic) seen.delete(it.n); });

    // 저장된 장면을 읽어 다른 탭이나 앞 페이지가 옮긴 장면을 따른다. 저장을 읽을 수 없으면 메모리의 장면 그대로다.
    // 저장이 없거나(다른 탭이 처음으로 되돌렸다) 판이 다르거나 모르는 이름이면 처음 장면이다. 바뀐 주제는 마지막 frame 을 답한다
    function pull() {
      if (!topicNames.length || !store) return;
      const got = store.read();
      if (got === undefined) return;
      const at = isObj(got) && got.v === version && isObj(got.at) ? got.at : {};
      topicNames.forEach((t) => {
        const want = own(at, t) && topics[t].indexOf(at[t]) >= 0 ? at[t] : topics[t][0];
        if (want === scenes[t]) return;
        scenes[t] = want;
        fresh[t] = false;
        forget(t);
      });
    }

    // 장면을 옮기고 저장한다. byAction 이면 이 탭의 동작이 옮긴 장면이라 그 장면의 frames 를 처음부터 답한다
    function moveTo(topic, name, byAction) {
      scenes[topic] = name;
      fresh[topic] = byAction;
      forget(topic);
      if (!store) return;
      const at = {};
      topicNames.forEach((t) => { at[t] = scenes[t]; });
      store.write({ v: version, at: at });
    }

    // 장면으로 고를 때의 순위. at 이 지금 장면과 같으면 가장 높고, 지금 장면보다 앞선 장면이면 늦은 장면일수록 높고, at 이 없으면 0 이다.
    // 지금 장면보다 뒤의 장면이거나 모르는 주제, 모르는 장면이면 -1 이라 고르지 않는다
    function rank(it) {
      if (it.at === null) return 0;
      const list = it.sc !== null && own(topics, it.sc) ? topics[it.sc] : null;
      const at = list ? list.indexOf(it.at) : -1;
      if (at < 0) return -1;
      const now = list.indexOf(scenes[it.sc]);
      return at === now ? list.length + 1 : at < now ? at + 1 : -1;
    }

    // 메서드와 경로가 같은 항목(same)과 그 가운데 찾는 순서대로 고른 항목(hit, 없으면 null)을 돌려준다.
    // 기록에 그 메서드와 경로가 없으면 null 이다. body 는 요청 본문을 읽은 값이고 없으면 null 이다
    function pick(method, addr, switches, body) {
      const same = items.filter((it) => it.m === method && it.path === addr.path);
      if (!same.length) return null;
      // 쿼리는 항목의 loose 키를 양쪽에서 빼고 견준다
      let cands = same.filter((it) => it.key === queryKey(addr.pairs.filter((p) => it.loose.indexOf(p.key) < 0)));
      // q 가 있는 항목은 본문이 같을 때만 후보다. 그런 후보가 있으면 q 가 없는 후보는 버린다
      const text = body === null || body === undefined ? null : canon(body);
      const byBody = cands.filter((it) => it.q !== null && it.q === text);
      cands = byBody.length ? byBody : cands.filter((it) => it.q === null);
      // when 은 엔진의 스위치 값과 모두 같아야 한다
      cands = cands.filter((it) => Object.keys(it.when).every((k) => own(switches, k) && String(switches[k]) === String(it.when[k])));
      // 순위가 가장 높은 것, 순위가 같으면 앞의 것이다. 장면이 없는 항목끼리는 기록 순서의 첫 항목이다
      let hit = null, best = -1;
      cands.forEach((it) => {
        const r = rank(it);
        if (r > best) { hit = it; best = r; }
      });
      return { same: same, hit: hit };
    }

    // 고른 항목의 답 한 벌. frames 는 이 탭의 동작이 옮긴 지금 장면의 항목이면 읽을 때마다 다음 것을, 끝에서는 마지막 것을 답한다.
    // 앞선 장면의 항목이거나 저장에서 읽어 온 장면이면 마지막 것이다
    function frameOf(it) {
      if (!it.frames) return { status: it.status, body: it.body };
      const last = it.frames.length - 1;
      if (it.sc === null || !own(topics, it.sc) || !fresh[it.sc] || it.at !== scenes[it.sc]) return it.frames[last];
      const k = seen.get(it.n) || 0;
      seen.set(it.n, k + 1);
      return it.frames[Math.min(k, last)];
    }

    // 고른 항목으로 답하고, to 가 그 주제의 장면 이름이면 장면을 옮긴다
    function answer(it) {
      const f = frameOf(it);
      const body = it.live ? it.live(f.body) : f.body;
      if (it.to !== null && it.sc !== null && own(topics, it.sc) && topics[it.sc].indexOf(it.to) >= 0) moveTo(it.sc, it.to, true);
      return { status: f.status, body: body, source: 'rec' };
    }

    // 기록에 그 메서드와 경로가 없으면 null 이다. 있으면 찾는 순서대로 고른 항목의 답, 고른 것이 없으면 409 의 본문을 돌려준다.
    // 첫 파일의 when 이 있는 항목은 when 에 없는 스위치가 처음 값일 때만 답하고, 아니면 409 의 본문에 reason: 'settings' 를 더한다.
    // 둘째 파일부터의 항목은 이 확인을 하지 않는다. 그 파일의 단추는 모델 서버 쪽 스위치만 바꾸고 답이 다른 스위치에 기대지 않는다.
    // when 이 빈 항목은 스위치와 상관없이 답한다. overOnly 이면 over 항목을 고른 때만 답하고 그 밖에는 아무것도 바꾸지 않고 null 이다
    function find(method, addr, switches, body, overOnly) {
      pull();
      const p = pick(method, addr, switches, body);
      if (!p) return null;
      const hit = p.hit;
      const settings = !!hit && hit.part === 0 && Object.keys(hit.when).length > 0 && others(hit.when, switches);
      if (overOnly) return hit && hit.over && !settings ? answer(hit) : null;
      const listed = p.same.map((it) => ({ query: it.query, when: copy(it.when) }));
      if (!hit) return { status: 409, body: { error: 'lab_not_recorded', recorded: listed }, source: 'none' };
      if (settings) return { status: 409, body: { error: 'lab_not_recorded', reason: 'settings', recorded: listed }, source: 'none' };
      return answer(hit);
    }

    const face = {
      at: parts[0].recorded_at,
      lab: copy(parts[0].lab),
      // 기록 파일마다 기록한 날과 그때 랩에 쌓여 있던 양. 파일 순서대로다
      parts: parts.map((d) => ({ at: d.recorded_at, lab: copy(d.lab) })),
      series: (name) => (own(series, name) ? copy(series[name]) : null),
      // 기록 파일의 frag[주제][장면] 객체의 복사본. frag 가 있는 첫 파일에서 찾고, 없으면 null 이다. 칸 이름은 읽지 않고 그대로 돌려준다
      frag: (topic, scene) => {
        if (typeof topic !== 'string' || typeof scene !== 'string') return null;
        for (const d of parts) {
          if (isObj(d.frag) && own(d.frag, topic) && isObj(d.frag[topic]) && own(d.frag[topic], scene) && isObj(d.frag[topic][scene])) return copy(d.frag[topic][scene]);
        }
        return null;
      },
      // 알림 타임라인을 지금부터 재생한다. watch 줄이 없는 이름이면 false 이고 아무것도 바꾸지 않는다
      play: (name) => {
        if (!own(series, name) || !series[name] || !Array.isArray(series[name].watch)) return false;
        playing = name;
        start = clock();
        return true;
      },
      playing: () => playing,
      // 그 주제의 지금 장면 이름. 모르는 주제면 null 이다
      scene: (topic) => {
        if (typeof topic !== 'string' || !own(topics, topic)) return null;
        pull();
        return scenes[topic];
      },
      // 장면을 바꾸고 저장한다. 화면 코드가 엔진이 답하는 경로(POST /events, POST /ctl/api) 뒤에 부른다.
      // 모르는 주제나 이름이면 false 이고 아무것도 바꾸지 않는다. 기록의 동작이 옮긴 장면이 아니므로 그 장면의 frames 는 마지막 것을 답한다
      setScene: (topic, name) => {
        if (typeof topic !== 'string' || !own(topics, topic) || topics[topic].indexOf(name) < 0) return false;
        pull();
        moveTo(topic, name, false);
        return true;
      },
    };
    return { face: face, find: find, hasOver: (method, path) => overs.has(method + ' ' + path), resetScenes: startScenes };
  }

  function owns(url) {
    return typeof url === 'string' && url[0] === '/' && url[1] !== '/';
  }

  function reply(status, body, source) {
    return {
      status: status,
      headers: { 'Content-Type': 'application/json', 'X-Lab-Source': source },
      text: JSON.stringify(body),
    };
  }

  // 엔진 답의 머리 가운데 이 셋은 대역이 정하므로 엔진의 값을 옮기지 않는다
  const OWN_HEADERS = ['content-type', 'x-lab-source', 'x-lab-cost-ms'];

  // 설정에서 정해지는 걸린 시간(ms). 엔진 답에 0보다 큰 수로 있을 때만 그 값이고 아니면 0이다
  function costOf(res) {
    const c = res.cost_ms;
    return typeof c === 'number' && Number.isFinite(c) && c > 0 ? c : 0;
  }

  // 엔진의 답 { status, body, headers } 를 대역의 답으로 바꾼다. 걸린 시간이 있으면 X-Lab-Cost-Ms 로 낸다
  function engineReply(res, cost) {
    const out = reply(res.status, res.body, 'sim');
    const extra = res.headers && typeof res.headers === 'object' ? res.headers : {};
    for (const k of Object.keys(extra)) {
      if (OWN_HEADERS.indexOf(k.toLowerCase()) < 0) out.headers[k] = String(extra[k]);
    }
    if (cost > 0) out.headers['X-Lab-Cost-Ms'] = String(cost);
    return out;
  }

  // 요청 머리를 소문자 키의 객체로 바꾼다. 일반 객체, Headers, [이름, 값] 쌍의 배열을 받는다
  function lowerHeaders(h) {
    const out = {};
    const put = (k, v) => { const key = String(k).toLowerCase(); if (key !== '__proto__') out[key] = String(v); };
    if (!h || typeof h !== 'object') return out;
    if (Array.isArray(h)) h.forEach((pair) => { if (Array.isArray(pair) && pair.length === 2) put(pair[0], pair[1]); });
    else if (typeof h.forEach === 'function') h.forEach((v, k) => put(k, v));
    else Object.keys(h).forEach((k) => put(k, h[k]));
    return out;
  }

  // 저장소에 쓰고 지워 볼 수 있으면 true 다. 대역을 만들 때 한 번만 부른다.
  function probe(storage) {
    if (!storage) return false;
    try {
      storage.setItem('lab:probe', '1');
      storage.removeItem('lab:probe');
      return true;
    } catch (err) {
      return false;
    }
  }

  // ---- 백엔드 ----------------------------------------------------------
  // 저장 키는 lab:<랩>:state(엔진 snapshot)와 lab:<랩>:meta({ v, rev, wall, clock }), 기록 재생의 장면 lab:<랩>:scenes({ v, at }).
  // state 를 먼저 쓰고 meta 를 나중에 써서 다른 탭이 옛 state 를 가리키는 새 meta 를 읽지 않게 한다.
  function create(opts) {
    const engineApi = opts.engine, seed = opts.seed, wall = opts.wall;
    const storage = opts.storage || null;
    const KEY_STATE = `lab:${opts.lab}:state`, KEY_META = `lab:${opts.lab}:meta`, KEY_SCENES = `lab:${opts.lab}:scenes`;
    // 저장을 쓸 수 있는지는 여기서 한 번 본다. 요청과 reset 은 다시 보지 않고, 쓰다가 실패하면 그때 false 로 바꾼다
    let storageOk = probe(storage);
    let eng = null, savedRev = 0, lastWall = 0, unhandled = [];
    // 기록 파일을 받았을 때만 기록 재생을 한다. rec 이 배열이면 기록 파일 여럿이고 그 순서로 읽는다. 알림 타임라인의 지난 시간은 가상 시계(now)의 차이다
    // 처음 스위치 값은 엔진이 시드에서 만든 처음 상태에서 한 번 읽어 둔다. 스위치를 내보내지 않는 엔진이면 null 이다
    let firstCtl;
    const initialCtl = () => {
      if (firstCtl === undefined) {
        const e0 = engineApi.create(seed);
        firstCtl = typeof e0.ctl === 'function' ? e0.ctl().api : null;
      }
      return firstCtl;
    };
    // 장면 저장. 저장을 쓸 수 없으면 읽기는 undefined 이고 쓰기는 하지 않으므로 장면은 메모리에만 남는다. 쓰다가 실패하면 엔진 저장과 함께 그만둔다
    const sceneStore = {
      read: () => {
        if (!storageOk) return undefined;
        try { return parse(storage.getItem(KEY_SCENES)); } catch (err) { storageOk = false; return undefined; }
      },
      write: (value) => {
        if (!storageOk) return;
        try { storage.setItem(KEY_SCENES, JSON.stringify(value)); } catch (err) { storageOk = false; }
      },
    };
    const recParts = (Array.isArray(opts.rec) ? opts.rec : [opts.rec]).filter((x) => !!x && typeof x === 'object');
    const rec = recParts.length ? recorder(recParts, () => now(), initialCtl, sceneStore) : null;

    function readRaw(key) {
      if (!storageOk) return null;
      try { return storage.getItem(key); } catch (err) { storageOk = false; return null; }
    }

    function parse(text) {
      try { return JSON.parse(text); } catch (err) { return null; }
    }

    function readMeta() {
      const m = parse(readRaw(KEY_META));
      const num = (x) => typeof x === 'number' && Number.isFinite(x);
      return m && m.v === engineApi.VERSION && num(m.rev) && num(m.wall) && num(m.clock) ? m : null;
    }

    // 저장된 state 로 엔진을 되살린다. 깨졌거나 rev 가 meta 의 rev 보다 작으면 null 이다.
    // 다른 탭이 state 를 쓰고 meta 를 아직 쓰지 않은 사이에 읽으면 state 의 rev 가 meta 보다 크다. 그 state 는 받아들인다.
    function load() {
      const meta = readMeta();
      const saved = meta && parse(readRaw(KEY_STATE));
      if (!saved || !(saved.rev >= meta.rev)) return null;
      const e = engineApi.create(seed, saved);
      if (e.rev() !== saved.rev || e.now() * 1000 !== saved.ms) return null;
      return { eng: e, meta: meta };
    }

    function write(withState) {
      if (!storageOk) return;
      try {
        if (withState) storage.setItem(KEY_STATE, JSON.stringify(eng.snapshot()));
        storage.setItem(KEY_META, JSON.stringify({ v: engineApi.VERSION, rev: eng.rev(), wall: lastWall, clock: eng.now() }));
        savedRev = eng.rev();
      } catch (err) {
        storageOk = false;
      }
    }

    // 저장된 meta 의 회차. 버전이 달라도 숫자면 읽는다.
    function storedRev() {
      const m = parse(readRaw(KEY_META));
      return m && Number.isSafeInteger(m.rev) ? m.rev : 0;
    }

    // 시드에서 다시 시작한다. 회차는 저장된 것과 내가 가진 것 중 큰 쪽 다음 번호로 이어서,
    // 같은 회차가 다른 상태를 가리키는 일이 없게 한다.
    function fresh(stored) {
      const base = Math.max(stored, eng ? eng.rev() : 0);
      const snap = engineApi.create(seed).snapshot();
      snap.rev = base + 1;
      eng = engineApi.create(seed, snap);
      savedRev = eng.rev();
      lastWall = wall();
      write(true);
    }

    // 다른 탭이 바꿨으면 state 를 다시 읽고 지금 meta 를 돌려준다. 시계를 보내거나 저장소에 쓰지 않는다
    function follow() {
      let meta = readMeta();
      if (meta && meta.rev !== savedRev) {
        const l = load();
        if (l) { eng = l.eng; savedRev = eng.rev(); meta = l.meta; }
      }
      return meta;
    }

    // 요청과 finish 가 엔진을 부르기 전에 한다
    function sync() {
      // 1. 다른 탭이 바꿨으면 state 를 다시 읽는다
      const meta = follow();
      // 2. 다른 탭이 보낸 시계까지 따라간 뒤, 실제로 지난 시간만큼 보낸다
      if (meta && eng.now() < meta.clock) eng.advance(meta.clock - eng.now());
      const now = wall();
      eng.advance(Math.min(Math.max(now - (meta ? meta.wall : lastWall), 0), MAX_STEP_SEC));
      lastWall = now;
    }

    // 지금 요청이 온다면 가상 시계가 가 있을 자리(초). sync 의 2와 같은 셈이고 아무것도 바꾸거나 쓰지 않는다
    function now() {
      const meta = readMeta();
      const base = meta ? Math.max(eng.now(), meta.clock) : eng.now();
      return base + Math.min(Math.max(wall() - (meta ? meta.wall : lastWall), 0), MAX_STEP_SEC);
    }

    // 기록에서 답을 찾는다. 기록이 없거나 그 메서드와 경로를 기록하지 않았으면 null 이다. overOnly 이면 over 항목의 답만 낸다.
    // 다른 탭이 바꾼 스위치 값을 읽으려고 state 는 다시 읽지만 엔진을 부르거나 시계를 보내거나 엔진 상태를 저장하지 않는다.
    // 저장하는 것은 동작이 옮긴 장면뿐이다
    function replay(method, addr, body, overOnly) {
      if (!rec) return null;
      follow();
      const r = rec.find(method, addr, typeof eng.ctl === 'function' ? eng.ctl().api : {}, body, overOnly);
      return r ? reply(r.status, r.body, r.source) : null;
    }

    function request(method, url, bodyText, headers) {
      let body = null;
      if (bodyText !== null && bodyText !== undefined && bodyText !== '') {
        try { body = JSON.parse(bodyText); } catch (err) { return reply(400, { error: 'lab_bad_json' }, 'none'); }
      }
      const addr = splitUrl(url), m = String(method).toUpperCase(), listed = routed(engineApi, m, addr.path);

      // 경로 표에 없는 경로는 엔진이 답하지 않으므로 먼저 기록에서 찾는다. 경로 표에 있는 경로는 기록의 over 항목을 고른 때만 엔진보다 먼저 답한다
      if (rec && (!listed || rec.hasOver(m, addr.path))) {
        const r = replay(m, addr, body, listed);
        if (r) return r;
      }

      sync();

      // 3. 엔진이 답한다. 요청 머리는 키를 소문자로 바꿔 넘기고, 본문이 있으면 브라우저처럼 content-length 에 UTF-8 바이트 수를 채운다
      const h = lowerHeaders(headers);
      if (bodyText !== null && bodyText !== undefined && bodyText !== '') h['content-length'] = String(new TextEncoder().encode(String(bodyText)).length);
      const res = eng.handle(m, addr.path, addr.query, body, h);
      let out;
      if (res === null) {
        // 경로 표에 있어도 엔진이 답하지 않은 요청은 기록에서 찾고, 기록에도 없으면 501 이다
        out = listed ? replay(m, addr, body, false) : null;
        if (!out) {
          if (unhandled.indexOf(addr.path) < 0) unhandled.push(addr.path);
          out = reply(501, { error: 'lab_route_not_ready', path: addr.path }, 'none');
        }
      } else if (typeof res.resume === 'function') {
        out = { pending: pending(res) };
      } else {
        out = engineReply(res, costOf(res));
      }

      // 4. 바뀐 것을 저장한다
      write(eng.rev() !== savedRev);
      return out;
    }

    // cost_ms 만큼 지난 뒤에 끝나는 요청. 요청 때의 시계를 기억해 두고, finish 가 시계를 그보다 cost_ms 만큼
    // 앞서 있게 한 뒤 resume 을 부르고 저장한다. 두 번 불러도 한 번만 끝낸다.
    // 기다리는 동안 다른 탭이 저장한 상태를 읽어 왔거나 처음으로 되돌려서 엔진이 바뀌었으면, 요청을 받은 엔진은 버려진 상태다.
    // 그때는 시계를 맞추지 않고 지금 엔진을 resume 에 넘겨 지금 상태에서 끝내게 한다. 엔진은 예약한 일이 그 상태에 남아 있으면
    // 그 시각까지 시계를 보내 한 번 하고, 이미 했으면 다시 하지 않고, 처음으로 되돌린 상태면 아무것도 바꾸지 않는다.
    function pending(res) {
      const owner = eng, cost = costOf(res), start = eng.now();
      let done = null;
      return {
        ms: cost,
        finish: () => {
          if (done) return done;
          sync();
          if (eng === owner) {
            // 기다리는 동안 다른 요청이 시계를 보냈으면 모자란 만큼만 보낸다
            const need = start + cost / 1000 - owner.now();
            if (need > 0) owner.advance(need);
          }
          const r = res.resume(eng);
          write(eng.rev() !== savedRev);
          done = engineReply(r, cost);
          return done;
        },
      };
    }

    // 처음 상태로 되돌린다. 기록 재생의 장면도 저장과 메모리 모두 처음 장면으로 돌린다
    function reset() {
      storageOk = !!storage;
      unhandled = [];
      const stored = storedRev();
      if (storageOk) {
        try { storage.removeItem(KEY_STATE); storage.removeItem(KEY_META); storage.removeItem(KEY_SCENES); } catch (err) { storageOk = false; }
      }
      if (rec) rec.resetScenes();
      fresh(stored);
    }

    // 기록 재생의 장면만 처음으로 되돌린다. 저장된 장면 값도 지우고 가상 랩의 상태와 시계는 건드리지 않는다. 기록 재생이 없으면 아무 일도 하지 않는다
    function resetScenes() {
      if (!rec) return;
      storageOk = !!storage;   // 앞서 저장이 막혔어도 처음 되돌리기처럼 다시 시도한다
      if (storageOk) {
        try { storage.removeItem(KEY_SCENES); } catch (err) { storageOk = false; }
      }
      rec.resetScenes();
    }

    function info() {
      return { now: eng.now(), rev: eng.rev(), unhandled: unhandled.slice(), storageOk: storageOk };
    }

    const l = load();
    if (l) { eng = l.eng; savedRev = eng.rev(); lastWall = l.meta.wall; } else fresh(storedRev());
    const out = { owns: owns, request: request, reset: reset, resetScenes: resetScenes, info: info, now: now };
    if (rec) out.rec = rec.face;
    return out;
  }

  // ---- 브라우저 어댑터 -------------------------------------------------
  // 실제 시계와 localStorage 는 여기서만 쓴다.
  function install(win) {
    let lab = null;
    try { lab = win.document.documentElement.getAttribute('data-lab'); } catch (err) { lab = null; }
    if (typeof lab !== 'string' || !Object.prototype.hasOwnProperty.call(LABS, lab)) return null;
    const names = LABS[lab];
    // 엔진 전역은 꼭 있어야 하고, 시드 전역은 이 랩이 시드를 쓸 때(names.seed 가 글자일 때)만 꼭 있어야 한다
    if (!win[names.engine] || (names.seed && !win[names.seed]) || typeof win.fetch !== 'function') return null;

    let storage = null;
    try { storage = win.localStorage || null; } catch (err) { storage = null; }
    // 기록 파일(LABS 의 rec 전역)을 읽은 페이지에서만 기록 재생을 켠다. 읽지 않은 파일은 건너뛴다
    const recData = (Array.isArray(names.rec) ? names.rec : [names.rec]).map((n) => win[n]).filter((x) => !!x && typeof x === 'object');
    const backend = create({
      lab: lab, engine: win[names.engine], seed: names.seed ? win[names.seed] : null, storage: storage,
      wall: () => Date.now() / 1000, rec: recData.length ? recData : null,
    });

    const original = win.fetch;
    const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
    const toResponse = (r) => new win.Response(r.text, { status: r.status, headers: r.headers });
    win.fetch = function (input, init) {
      const addr = typeof input === 'string' ? input : input && input.url;
      if (!owns(addr)) return original.apply(win, arguments);
      const method = init && init.method ? String(init.method) : 'GET';
      const body = init && typeof init.body === 'string' ? init.body : null;
      const headers = init && init.headers ? init.headers : null;
      try {
        const r = backend.request(method, addr, body, headers);
        // 설정에서 정해지는 걸린 시간만큼 실제로 기다렸다가 답한다. resume 이 있는 답은 기다린 뒤에 끝낸다
        if (r.pending) return wait(r.pending.ms).then(() => toResponse(r.pending.finish()));
        const res = toResponse(r), cost = Number(r.headers['X-Lab-Cost-Ms']) || 0;
        return cost > 0 ? wait(cost).then(() => res) : Promise.resolve(res);
      } catch (err) {
        return Promise.reject(err);
      }
    };
    win.LAB_BACKEND = backend;
    // 화면 코드는 window.LabBackend.now() 로 가상 시계(초)를 읽는다
    api.now = backend.now;
    // 화면 코드는 window.LabRec 으로 기록한 날, 그때의 양, 측정값, 알림 타임라인, 기록 파일마다의 날과 양(parts), 장면을 읽는다
    if (backend.rec) win.LabRec = backend.rec;
    return backend;
  }

  const api = { create: create, install: install };
  return api;
});
