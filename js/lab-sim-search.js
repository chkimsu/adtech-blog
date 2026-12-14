// ===================================================================
// 가상 랩 엔진 — 검색 랩
//   js/lab-sim-search.js
//
// DOM 을 모른다. node 에서 require 되어 scripts/test-lab-sim-search.js 가
// 시험한다. 이 랩은 서버를 돌려서 기록한 응답을 다시 보여 준다. 엔진이 새로
// 계산하는 것은 후보군 추출뿐이다. 기록해 둔 BM25 목록과 kNN 목록으로 RRF,
// 서빙 컷, 항 6개, 가중합, 정렬을 다시 계산한다. 단계별 ms 와 total_ms 는
// 기록한 값을 그대로 싣고, 들어온 수와 나간 수는 새로 센다.
// 앞쪽은 순수 함수다 — 파이썬과 같은 반올림, RRF, 컷, 항, 점수, 순위,
// 후보군 응답, /state 조합, 시계열. 뒤쪽은 그 위의 엔진이고 기록 전역
// (LAB_REC_SEARCH, LAB_REC_SEARCH_B)과 대역의 장면(LabRec.scene)을 답할 때 읽는다.
// ===================================================================
(function (root, factory) {
  const node = typeof module === 'object' && module.exports;
  const api = factory(root);
  if (node) module.exports = api;
  else root.LabSimSearch = api;
})(typeof self !== 'undefined' ? self : globalThis, function (G) {
  'use strict';

  const own = (o, k) => !!o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);
  const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const copy = (x) => (x === undefined ? null : JSON.parse(JSON.stringify(x)));

  // ---- 파이썬식 반올림 --------------------------------------------------
  // round(x, nd): 이진 값의 정확한 십진 전개를 보고 정확히 절반일 때만 짝수 쪽으로 보낸다.
  // Math.round(x * 10 ** nd) 는 이진 값의 오차 때문에 넷째 자리가 어긋나는 일이 있다.
  function pyRound(x, nd) {
    if (!isFinite(x) || Math.abs(x) >= 1e21) return x;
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

  // ---- 후보군 추출 ------------------------------------------------------
  // id 목록 여럿(앞에서부터 1등)을 받아 [id, 점수] 쌍을 돌려준다. 점수는 목록마다 1 / (k + 순위)를 더한 값이고, 정렬은 점수 내림차순에 같으면 id 오름차순이다.
  function rrf(rankings, k) {
    const kk = k === undefined ? 60 : k;
    const s = new Map();
    rankings.forEach((ranking) => ranking.forEach((id, i) => { s.set(id, (s.get(id) || 0) + 1 / (kk + i + 1)); }));
    return Array.from(s.entries()).sort((a, b) => (a[1] !== b[1] ? b[1] - a[1] : a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  }

  // 후보 목록에서 group_cnt 가 cut 이상인 것만 남긴다. requireActive 가 참이면 status 가 active 인 것으로 한 번 더 거른다. 순서는 그대로다.
  function applyCut(cands, cut, requireActive) {
    return cands.filter((c) => (c.group_cnt || 0) >= cut && (!requireActive || c.status === 'active'));
  }

  const WEIGHTS = Object.freeze({ rrf: 1.0, log_req_cnt: 0.3, log_group_cnt: 0.3, log_median_bid: 0.2, click_factor: 0.2, bm25_norm: 0.5 });

  // 후보 한 건에서 가중합에 들어가는 항 여섯 개를 만든다. rrf 항은 후보의 rrf 칸(소수 다섯째 자리로 반올림한 값)에 30.5 를 곱해 1 에서 막고, 나머지는 로그나 나눗셈으로 0 에서 1 사이로 옮긴다.
  function termsOf(cand) {
    return {
      rrf: Math.min(1.0, (cand.rrf || 0) * 30.5),
      log_req_cnt: Math.log1p(cand.req_cnt || 0) / Math.log1p(100000),
      log_group_cnt: Math.log1p(cand.group_cnt || 0) / Math.log1p(1000),
      log_median_bid: Math.log1p(cand.median_bid || 0) / Math.log1p(10000),
      click_factor: (cand.click_factor || 0) / 3.0,
      bm25_norm: cand.bm25_norm || 0,
    };
  }

  function score(cand) {
    const t = termsOf(cand);
    return Object.keys(WEIGHTS).reduce((sum, k) => sum + WEIGHTS[k] * t[k], 0);
  }

  // 후보마다 terms(항 여섯 개)와 score 를 붙여 top 개를 돌려준다. 둘 다 소수 넷째 자리로 반올림하고 정렬은 점수 내림차순, 같으면 id 오름차순이다.
  function rank(cands, top) {
    const out = cands.map((c) => {
      const d = Object.assign({}, c);
      const t = termsOf(c);
      d.terms = {};
      Object.keys(t).forEach((k) => { d.terms[k] = pyRound(t[k], 4); });
      d.score = pyRound(score(c), 4);
      return d;
    });
    const id = (d) => (d.id === undefined ? '' : d.id);
    out.sort((a, b) => (a.score !== b.score ? b.score - a.score : id(a) < id(b) ? -1 : id(a) > id(b) ? 1 : 0));
    return out.slice(0, top === undefined ? 10 : top);
  }

  // 기록한 두 목록(bm25 는 score 가 있는 문서, knn 은 순서만)으로 융합, 컷, 순위를 다시 계산한다.
  // fused 는 RRF 로 합친 후보 전체, kept 는 컷을 통과한 후보, dropped 는 빠진 후보, final 은 순위 위 top 개다.
  // 후보는 기록한 문서의 칸에 rrf(소수 다섯째 자리), rank_bm25, rank_knn, bm25_norm(소수 넷째 자리)을 붙인 것이다.
  function retrieve(bm25, knn, cut, requireActive, top, k) {
    const docs = new Map(), rb = new Map(), rk = new Map(), bscore = new Map();
    bm25.forEach((d, i) => { docs.set(d.id, d); rb.set(d.id, i + 1); bscore.set(d.id, d.score); });
    knn.forEach((d, i) => { docs.set(d.id, d); rk.set(d.id, i + 1); });
    const maxB = (bm25.length ? Math.max.apply(null, bm25.map((d) => d.score)) : 1) || 1;
    const fused = rrf([bm25.map((d) => d.id), knn.map((d) => d.id)], k).map(([id, s]) => {
      const c = Object.assign({}, docs.get(id));
      delete c.score;
      c.rrf = pyRound(s, 5);
      c.rank_bm25 = rb.has(id) ? rb.get(id) : null;
      c.rank_knn = rk.has(id) ? rk.get(id) : null;
      c.bm25_norm = pyRound((bscore.get(id) || 0) / maxB, 4);
      return c;
    });
    const kept = applyCut(fused, cut, requireActive);
    const keptIds = new Set(kept.map((c) => c.id));
    return { fused: fused, kept: kept, dropped: fused.filter((c) => !keptIds.has(c.id)), final: rank(kept, top) };
  }

  // 파이썬의 bool() 처럼 0, 빈 글자, 빈 목록, 빈 객체, null 은 거짓이다.
  function truthy(v) {
    if (Array.isArray(v)) return v.length > 0;
    if (isObj(v)) return Object.keys(v).length > 0;
    return !!v;
  }

  const intOr = (v, fallback) => {
    const n = Math.trunc(Number(v));
    return v === null || v === undefined || v === '' || !Number.isFinite(n) ? fallback : n;
  };

  // 원본 서버의 /candidates 와 같은 모양으로 답한다. rec 은 join 이 만든 기록이고 body 는 요청 본문이다.
  // 돌려주는 값은 { status, body } 다. 단계 표의 ms 와 total_ms 는 기록한 값이고 들어온 수와 나간 수는 센 값이다.
  // 질의 한 개의 기록으로만 답하므로 n_each, filters, index 는 읽지 않는다.
  function candidates(rec, body) {
    const p = isObj(body) ? body : {};
    const q = String(p.q === undefined || p.q === null ? '' : p.q).trim();
    if (!q) return { status: 400, body: { error: 'q(질의)가 비어 있습니다' } };
    const all = isObj(rec.cands) ? rec.cands : {};
    if (!own(all, q)) return { status: 409, body: { error: 'lab_not_recorded', recorded: Object.keys(all) } };
    const c = all[q], ctl = isObj(rec.ctl) ? rec.ctl : {};
    const cut = intOr(p.group_cnt_cut, intOr(ctl.group_cnt_cut, 11));
    const requireActive = p.require_active === undefined ? true : truthy(p.require_active);
    const top = Math.max(0, intOr(p.top, 10));
    const r = retrieve(c.bm25, c.knn, cut, requireActive, top, intOr(ctl.rrf_k, 60));
    const stages = (Array.isArray(c.stages) ? c.stages : []).map((s) => {
      const x = Object.assign({}, s);
      if (s.name === 'bm25') x.out = c.bm25.length;
      else if (s.name === 'knn') x.out = c.knn.length;
      else if (s.name === 'rrf') { x.in = c.bm25.length + c.knn.length; x.out = r.fused.length; }
      else if (s.name === 'cut') { x.in = r.fused.length; x.out = r.kept.length; x.cut = cut; x.require_active = requireActive; }
      else if (s.name === 'score') { x.in = r.kept.length; x.out = r.final.length; }
      return x;
    });
    return {
      status: 200,
      body: {
        q: q, stages: stages, total_ms: c.total_ms, candidates: r.kept.slice(0, 50), dropped: r.dropped.slice(0, 20), final: r.final,
        cut: cut, dsl: copy(c.dsl), docs_total: null,
      },
    };
  }

  // ---- 기록 읽기 -------------------------------------------------------
  // 기록 파일 둘(A: 장면, frag, 시계열, ctl, B: 후보군)을 하나로 합친다. 어느 쪽이든 없을 수 있다.
  function join(a, b) {
    const A = isObj(a) ? a : {}, B = isObj(b) ? b : {};
    return { topics: A.topics, frag: A.frag, ctl: A.ctl, series: Object.assign({}, A.series, B.series), cands: B.cands };
  }

  // 그 주제의 장면 이름. 모르는 장면이면 처음 장면이다. 주제를 모르면 null 이다.
  function sceneName(rec, topic, scene) {
    const list = isObj(rec.topics) && Array.isArray(rec.topics[topic]) ? rec.topics[topic] : null;
    if (!list || !list.length) return null;
    return list.indexOf(scene) >= 0 ? scene : list[0];
  }

  // /state. 주제를 기록한 순서대로 지금 장면의 frag 조각을 얕게 합친다. 칸 이름은 읽지 않는다.
  function state(rec, sceneOf) {
    const out = {};
    const frag = isObj(rec.frag) ? rec.frag : {};
    Object.keys(isObj(rec.topics) ? rec.topics : {}).forEach((t) => {
      const name = sceneName(rec, t, typeof sceneOf === 'function' ? sceneOf(t) : null);
      if (name === null || !own(frag, t) || !isObj(frag[t]) || !own(frag[t], name) || !isObj(frag[t][name])) return;
      const piece = copy(frag[t][name]);
      Object.keys(piece).forEach((k) => { if (k !== '__proto__') out[k] = piece[k]; });
    });
    return out;
  }

  // /load/series. 기록한 시계열의 시각은 시작 기준 상대 초다. 마지막 점(점이 없으면 마지막 표시)이 가상 시계 now 에 오도록
  // 모든 시각을 같은 만큼 옮기고, now - since 보다 앞선 점과 표시는 뺀다. upto 가 있으면(긴 실험) 같은 만큼 옮겨 그대로 싣는다.
  // topic 은 load, exp15, exp17 이다. 그 장면의 시계열이 기록에 없으면 점이 없는 빈 시계열이다.
  // 호출하는 쪽은 since 로 topic 을 고른다: 240 은 실험 15, 300 은 실험 17, 그 밖은 부하 그래프다(화면 코드는 색인 교체 쪽에 600 을 보낸다).
  function loadSeries(rec, topic, scene, now, since) {
    const name = sceneName(rec, topic, scene);
    const series = isObj(rec.series) ? rec.series : {};
    let s = null;
    if (name !== null) {
      if (topic === 'load') s = own(series, 'load.' + name) ? series['load.' + name] : null;
      else if (own(series, 'load.' + topic) && isObj(series['load.' + topic]) && own(series['load.' + topic], name)) s = series['load.' + topic][name];
    }
    if (!isObj(s) || !Array.isArray(s.t)) return { series: [], marks: [], running: false, qps: 0, stats: {} };
    const col = (k, i) => (Array.isArray(s[k]) && s[k][i] !== undefined ? s[k][i] : null);
    const marks = Array.isArray(s.marks) ? s.marks.filter((m) => isObj(m) && typeof m.t === 'number') : [];
    const last = s.t.concat(marks.map((m) => m.t)).reduce((a, b) => Math.max(a, b), -Infinity);
    const shift = Number.isFinite(last) ? now - last : 0;
    const at = (t) => Math.round((t + shift) * 1000) / 1000;
    const from = now - (Number.isFinite(since) ? since : 600);
    const out = {
      series: s.t.map((t, i) => ({ t: at(t), n: col('n', i), p50: col('p50', i), p99: col('p99', i), err: col('err', i) })).filter((p) => p.t >= from),
      marks: marks.map((m) => ({ t: at(m.t), label: m.label })).filter((m) => m.t >= from),
      running: s.running === undefined ? false : s.running, qps: s.qps === undefined ? 0 : s.qps, stats: copy(isObj(s.stats) ? s.stats : {}),
    };
    if (Array.isArray(s.upto)) out.upto = s.upto.map(at);
    return out;
  }

  // ---- 엔진 -----------------------------------------------------------
  // 시계는 advance 로만 간다. 정수 밀리초로 센다. 상태는 시계뿐이고 요청은 상태를 바꾸지 않는다.
  const VERSION = 1;

  // 경로 표다. 줄마다 [메서드, 경로 틀]이다. 엔진이 답하는 경로는 이 표 하나에만 적는다.
  const ROUTES = Object.freeze([
    ['GET', '/state'], ['POST', '/candidates'], ['GET', '/ctl'], ['GET', '/load/series'],
  ].map((r) => Object.freeze(r)));

  const listed = (method, path) => ROUTES.some((r) => r[0] === method && r[1] === path);

  const sceneOf = (topic) => (G && G.LabRec && typeof G.LabRec.scene === 'function' ? G.LabRec.scene(topic) : null);

  // 경로 표에 없는 요청과 기록 전역이 페이지에 없는 요청은 null 이다(대역이 기록 파일에서 찾는다).
  function handle(st, method, path, query, body) {
    if (!listed(method, path)) return null;
    const a = G ? G.LAB_REC_SEARCH : undefined, b = G ? G.LAB_REC_SEARCH_B : undefined;
    if (path === '/candidates') {
      if (!isObj(b) || !isObj(b.cands)) return null;
      return candidates(join(a, b), body);
    }
    if (!isObj(a)) return null;
    if (path === '/state') return isObj(a.topics) && isObj(a.frag) ? { status: 200, body: state(join(a, b), sceneOf) } : null;
    if (path === '/ctl') return isObj(a.ctl) ? { status: 200, body: copy(a.ctl) } : null;
    if (!isObj(a.series)) return null;
    const since = parseInt(query && query.since, 10);
    // since 가 240 이면 실험 15, 300 이면 실험 17, 그 밖이면 부하 그래프의 시계열이다. 화면 코드의 값과 맞춰 두어야 한다
    const topic = since === 240 ? 'exp15' : since === 300 ? 'exp17' : 'load';
    return { status: 200, body: loadSeries(join(a, b), topic, sceneOf(topic), st.ms / 1000, Number.isFinite(since) ? since : 600) };
  }

  // 모양이 어긋나면 null 이다. 그러면 처음 상태로 시작한다.
  function restore(saved) {
    if (!isObj(saved) || saved.v !== VERSION) return null;
    const int = Number.isSafeInteger;
    if (!int(saved.ms) || saved.ms < 0 || !int(saved.rev) || saved.rev < 0) return null;
    return { ms: saved.ms, rev: saved.rev };
  }

  function create(seed, saved) {
    const st = restore(saved) || { ms: 0, rev: 0 };
    return {
      handle: (method, path, query, body) => handle(st, method, path, query, body),
      advance: (sec) => {
        const add = Math.round(Number(sec) * 1000);
        if (add > 0) st.ms += add;
      },
      now: () => st.ms / 1000,
      rev: () => st.rev,
      snapshot: () => ({ v: VERSION, ms: st.ms, rev: st.rev }),
    };
  }

  return {
    pyRound: pyRound,
    rrf: rrf,
    applyCut: applyCut,
    termsOf: termsOf,
    score: score,
    rank: rank,
    retrieve: retrieve,
    candidates: candidates,
    join: join,
    state: state,
    loadSeries: loadSeries,
    WEIGHTS: WEIGHTS,
    VERSION: VERSION,
    ROUTES: ROUTES,
    create: create,
  };
});
