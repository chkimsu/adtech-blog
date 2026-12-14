#!/usr/bin/env node
// 검색 랩 엔진(js/lab-sim-search.js) 시험. DOM 이 없어도 돈다.
// 앞쪽은 파일 없이 도는 시험이다. 순수 함수와 경로를 작게 지어낸 기록으로 본다.
// 뒤쪽은 기록 파일 두 개(js/lab-rec-search.js, js/lab-rec-search-b.js)가 있을 때만 돈다. 없으면 건너뛰고 통과한다.
//
//   node scripts/test-lab-sim-search.js [A 파일] [B 파일]      다른 파일을 보려면 경로를 인자로 준다
const fs = require('fs'), path = require('path');
const S = require('../js/lab-sim-search.js'), BE = require('../js/lab-backend.js');
const fileA = path.resolve(process.argv[2] || path.join(__dirname, '..', 'js', 'lab-rec-search.js'));
const fileB = path.resolve(process.argv[3] || path.join(__dirname, '..', 'js', 'lab-rec-search-b.js'));

let pass = 0, fail = 0;
function eq(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  ok ? pass++ : fail++;
  console.log(`   ${ok ? '✓' : '✗'} ${name}${ok ? '' : `\n       기대 ${JSON.stringify(want)}\n       실제 ${JSON.stringify(got)}`}`);
}
const near = (name, got, want, tol) => eq(name, Math.abs(got - want) <= (tol || 1e-9), true);
const copy = (x) => JSON.parse(JSON.stringify(x));
const store = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; }, m }; };
const clock = (t) => { const c = () => c.t; c.t = t; return c; };
const J = (b, m, u, body) => JSON.parse(b.request(m, u, body ? JSON.stringify(body) : null).text);
const R = (b, m, u, body) => { const r = b.request(m, u, body ? JSON.stringify(body) : null); return { status: r.status, body: JSON.parse(r.text), headers: r.headers }; };
const ids = (list) => list.map((d) => d.id);
const GLOBALS = ['LAB_REC_SEARCH', 'LAB_REC_SEARCH_B', 'LabRec'];
const clearGlobals = () => GLOBALS.forEach((g) => { delete globalThis[g]; });

// ---- 지어낸 작은 기록 -------------------------------------------------------------
// 문서 네 개. a 는 group 20, b 는 5, c 는 11 이지만 쉬는 중, d 는 3 이다
const doc = (id, g, st, req, bid, clk, score) => {
  const d = { id, title: 't-' + id, category: 'c', status: st, group_cnt: g, req_cnt: req, median_bid: bid, click_factor: clk };
  if (score !== undefined) d.score = score;
  return d;
};
const DA = doc('a', 20, 'active', 100, 50, 1.5, 10), DB = doc('b', 5, 'active', 1000, 400, 3, 8), DC = doc('c', 11, 'paused', 10, 5, 0.3, 5), DD = doc('d', 3, 'active', 7, 1, 0.9);
const noScore = (d) => { const x = copy(d); delete x.score; return x; };
const STAGES = [
  { name: 'bm25', in: 812, out: 100, ms: 1.1 }, { name: 'encode', in: 1, out: 384, ms: 2.2 }, { name: 'knn', in: 'num_candidates 100', out: 100, ms: 3.3 },
  { name: 'rrf', in: 200, out: 160, ms: 0.04 }, { name: 'cut', in: 160, out: 26, ms: 0.02, cut: 11, require_active: true }, { name: 'score', in: 26, out: 10, ms: 0.03 },
];
const col = (t, extra) => Object.assign({ t, n: t.map(() => 3), p50: t.map((x) => 4 + x), p99: t.map((x) => 9 + x), err: t.map(() => 0), marks: [], running: false, qps: 0, stats: { running: false } }, extra || {});
function fakeRec() {
  const A = {
    recorded_at: '2026-12-14', lab: { docs: 100, queries: 1 },
    topics: { idx: ['base', 'batch'], node: ['up'], load: ['off', 'on'], exp15: ['idle', 'run1'], exp17: ['idle'] },
    frag: {
      idx: { base: { docs: 1, job: null, only_base: true }, batch: { docs: 2, job: { state: 'done' } } },
      node: { up: { es: true } },
      load: { off: { load: { running: false } }, on: { load: { running: true, qps: 5 } } },
      exp15: { idle: {}, run1: { x15: 1 } }, exp17: { idle: {} },
    },
    ctl: { query_encoder: 'auto', group_cnt_cut: 11, rrf_k: 60, n_each: 100 },
    items: [],
    series: {
      'load.off': col([]), 'load.on': col([0, 1, 2, 3], { running: true, qps: 5, marks: [{ t: 1, label: '표시' }], stats: { running: true, p99: 12 } }),
      'load.exp15': { run1: col([0, 100, 200, 300], { upto: [0, 100, 300] }) }, 'load.exp17': { idle: col([]) },
    },
  };
  const Bf = {
    recorded_at: '2026-12-14', lab: { docs: 100, queries: 1 }, items: [], series: { 'rt.lat': { n: 0, q: [], rows: [], cand: [] } },
    cands: { '질의 하나': { bm25: [DA, DB, DC], knn: [DB, DD, DA].map(noScore), stages: STAGES, total_ms: 7.7, dsl: { bm25: { size: 100 }, knn: { k: 100 } }, docs_total: 100 } },
  };
  return { A, B: Bf };
}
const fake = fakeRec();
const REC = S.join(fake.A, fake.B);

// ---- 순수 함수 ------------------------------------------------------------------------
console.log('순수 함수 — 반올림, RRF, 컷, 항, 점수, 순위');
{
  eq('반올림은 파이썬과 같다(정확한 절반은 짝수 쪽, 이진 값은 정확한 십진 전개로)',
    [[0.125, 2], [0.375, 2], [2.675, 2], [0.65625, 3], [783.8125, 2], [0.345, 2], [1.005, 2], [28 / 33, 3], [2.5, 0], [0.00005, 4], [0.00015, 4], [1.00005, 4]].map(([x, n]) => S.pyRound(x, n)),
    [0.12, 0.38, 2.67, 0.656, 783.81, 0.34, 1.0, 0.848, 2, 0.0001, 0.0001, 1.0001]);
  eq('반올림은 음수도 대칭이고 유한하지 않은 값은 그대로', [S.pyRound(-0.125, 2), S.pyRound(Infinity, 2), Number.isNaN(S.pyRound(NaN, 2))], [-0.12, Infinity, true]);

  const rr = S.rrf([['b', 'a', 'c'], ['b', 'd', 'a']], 60);
  eq('RRF 순서는 점수 내림차순', rr.map((p) => p[0]), ['b', 'a', 'd', 'c']);
  near('b 는 두 목록 1등이라 2/61', rr[0][1], 2 / 61);
  near('a 는 BM25 2등, kNN 3등이라 1/62 + 1/63', rr[1][1], 1 / 62 + 1 / 63);
  near('d 는 knn 2등만이라 1/62', rr[2][1], 1 / 62);
  eq('RRF 점수가 같으면 id 오름차순', S.rrf([['x', 'y'], ['y', 'x']], 60).map((p) => p[0]), ['x', 'y']);
  near('k 를 바꾸면 따라간다', S.rrf([['a']], 10)[0][1], 1 / 11);
  eq('빈 목록이면 빈 결과', S.rrf([[], []], 60), []);

  const pool = [DA, DB, DC, DD];
  eq('컷 11, 활성 체크는 a 만 남긴다(c 는 쉬는 중)', ids(S.applyCut(pool, 11, true)), ['a']);
  eq('컷 11, 활성 체크 없으면 a 와 c', ids(S.applyCut(pool, 11, false)), ['a', 'c']);
  eq('컷 0 이면 활성인 셋', ids(S.applyCut(pool, 0, true)), ['a', 'b', 'd']);
  eq('컷은 이상(>=)이다 — 5 는 b 가 남는다', ids(S.applyCut(pool, 5, true)), ['a', 'b']);
  eq('컷 50 에 활성 체크 없으면 0건', S.applyCut(pool, 50, false), []);
  eq('group_cnt 가 없으면 0 으로 본다', ids(S.applyCut([{ id: 'z', status: 'active' }], 0, true)), ['z']);

  const top = { rrf: 1 / 30.5, req_cnt: 100000, group_cnt: 1000, median_bid: 10000, click_factor: 3, bm25_norm: 1 };
  eq('항 여섯 이름과 순서', Object.keys(S.termsOf(top)), ['rrf', 'log_req_cnt', 'log_group_cnt', 'log_median_bid', 'click_factor', 'bm25_norm']);
  const tt = S.termsOf(top);
  eq('끝값이면 항이 모두 1', Object.values(tt).map((v) => Math.round(v * 1e9) / 1e9), [1, 1, 1, 1, 1, 1]);
  near('가중합은 1.0 + 0.3 + 0.3 + 0.2 + 0.2 + 0.5', S.score(top), 2.5);
  eq('rrf 항은 1 에서 막힌다', S.termsOf({ rrf: 0.5 }).rrf, 1);
  near('click_factor 항은 3 으로 나눈다', S.termsOf({ click_factor: 1.5 }).click_factor, 0.5);
  near('log_group_cnt 항은 log1p(g) / log1p(1000)', S.termsOf({ group_cnt: 20 }).log_group_cnt, Math.log1p(20) / Math.log1p(1000));
  eq('빈 후보는 점수 0', S.score({}), 0);

  const ranked = S.rank([Object.assign({}, noScore(DA), { rrf: 0.03, rank_bm25: 1, rank_knn: 3, bm25_norm: 1 }), Object.assign({}, noScore(DB), { rrf: 0.03, rank_bm25: 2, rank_knn: 1, bm25_norm: 0.8 }), Object.assign({}, noScore(DD), { rrf: 0.02, rank_bm25: null, rank_knn: 2, bm25_norm: 0 })], 2);
  eq('rank 은 top 개만, 점수 내림차순', ranked.length, 2);
  eq('rank 의 점수는 소수 넷째 자리까지, terms 도 넷째 자리까지', ranked.every((d) => d.score === S.pyRound(d.score, 4) && Object.values(d.terms).every((v) => v === S.pyRound(v, 4))), true);
  eq('rank 은 원래 칸을 두고 terms 와 score 를 더한다', Object.keys(ranked[0]).slice(-2), ['terms', 'score']);
  const tie = S.rank([{ id: 'q2' }, { id: 'q1' }, { id: 'q3', req_cnt: 5 }], 10);
  eq('점수가 같으면 id 오름차순, 점수 높은 것이 앞', ids(tie), ['q3', 'q1', 'q2']);
  eq('원래 후보를 바꾸지 않는다', Object.keys(DA), ['id', 'title', 'category', 'status', 'group_cnt', 'req_cnt', 'median_bid', 'click_factor', 'score']);
}

// ---- 후보군 ---------------------------------------------------------------------------
console.log('/candidates — 지어낸 기록으로 다시 계산');
{
  const r = S.candidates(REC, { q: '질의 하나', group_cnt_cut: 11, require_active: true });
  eq('상태 200', r.status, 200);
  const b = r.body;
  eq('응답의 칸과 순서', Object.keys(b), ['q', 'stages', 'total_ms', 'candidates', 'dropped', 'final', 'cut', 'dsl', 'docs_total']);
  eq('q, cut, dsl 은 요청과 기록 그대로, docs_total 은 서버처럼 null', [b.q, b.cut, b.dsl, b.docs_total], ['질의 하나', 11, { bm25: { size: 100 }, knn: { k: 100 } }, null]);
  eq('total_ms 는 기록한 값', b.total_ms, 7.7);
  eq('단계 이름', b.stages.map((s) => s.name), ['bm25', 'encode', 'knn', 'rrf', 'cut', 'score']);
  eq('bm25 단계는 기록한 in 에 나간 수 3', [b.stages[0].in, b.stages[0].out, b.stages[0].ms], [812, 3, 1.1]);
  eq('encode 단계는 기록 그대로', b.stages[1], { name: 'encode', in: 1, out: 384, ms: 2.2 });
  eq('knn 단계는 기록한 in 에 나간 수 3', [b.stages[2].in, b.stages[2].out, b.stages[2].ms], ['num_candidates 100', 3, 3.3]);
  eq('rrf 단계는 들어온 수 6(3 + 3), 나간 수 4', [b.stages[3].in, b.stages[3].out, b.stages[3].ms], [6, 4, 0.04]);
  eq('cut 단계는 4 에서 1(a 만), 컷과 활성 체크는 요청 값', b.stages[4], { name: 'cut', in: 4, out: 1, ms: 0.02, cut: 11, require_active: true });
  eq('score 단계는 1 에서 1', [b.stages[5].in, b.stages[5].out, b.stages[5].ms], [1, 1, 0.03]);
  eq('통과한 후보는 a 하나', ids(b.candidates), ['a']);
  eq('빠진 후보는 RRF 순서로 b, d, c', ids(b.dropped), ['b', 'd', 'c']);
  eq('최종도 a 하나', ids(b.final), ['a']);
  eq('후보 문서의 칸', Object.keys(b.candidates[0]), ['id', 'title', 'category', 'status', 'group_cnt', 'req_cnt', 'median_bid', 'click_factor', 'rrf', 'rank_bm25', 'rank_knn', 'bm25_norm']);
  eq('a 의 순위와 항(RRF 는 다섯째 자리, BM25 정규화는 넷째 자리)', [b.candidates[0].rrf, b.candidates[0].rank_bm25, b.candidates[0].rank_knn, b.candidates[0].bm25_norm], [0.03227, 1, 3, 1]);
  eq('최종 문서의 칸은 후보 칸 뒤에 terms 와 score', Object.keys(b.final[0]).slice(-2), ['terms', 'score']);
  eq('a 의 항 여섯 개(손으로 계산: rrf 는 0.03227 에 30.5 를 곱한 0.984235)', b.final[0].terms, { rrf: 0.9842, log_req_cnt: 0.4009, log_group_cnt: 0.4407, log_median_bid: 0.4269, click_factor: 0.5, bm25_norm: 1 });
  eq('a 의 최종 점수는 1.9221(반올림 전 rrf 로 계산하면 1.922 라 다르다)', b.final[0].score, 1.9221);
  near('a 의 최종 점수', b.final[0].score, S.pyRound(S.score(b.candidates[0]), 4));

  const open = S.candidates(REC, { q: '질의 하나', group_cnt_cut: 0, require_active: false }).body;
  eq('컷 0 활성 체크 없음이면 4건이 모두 남고 빠진 것은 0', [open.candidates.length, open.dropped.length, open.stages[4].out], [4, 0, 4]);
  eq('최종은 점수 내림차순(점수가 같으면 id 오름차순)', open.final.every((d, i) => i === 0 || open.final[i - 1].score > d.score || (open.final[i - 1].score === d.score && open.final[i - 1].id < d.id)), true);
  eq('knn 에만 있는 d 는 BM25 순위가 null, BM25 정규화 0', [open.candidates.find((d) => d.id === 'd').rank_bm25, open.candidates.find((d) => d.id === 'd').bm25_norm], [null, 0]);
  eq('BM25 에만 있는 c 는 kNN 순위가 null', open.candidates.find((d) => d.id === 'c').rank_knn, null);
  near('b 의 BM25 정규화는 8 / 10', open.candidates.find((d) => d.id === 'b').bm25_norm, 0.8);
  eq('RRF 순서로 b 가 첫 후보', open.candidates[0].id, 'b');

  eq('top 으로 최종 건수를 줄인다', S.candidates(REC, { q: '질의 하나', group_cnt_cut: 0, require_active: false, top: 2 }).body.final.length, 2);
  eq('컷과 활성 체크를 빼면 기본은 기록한 설정(컷 11, 활성 체크 켜짐)', ids(S.candidates(REC, { q: '질의 하나' }).body.final), ['a']);
  eq('질의 앞뒤 공백은 지운다', S.candidates(REC, { q: '  질의 하나 ' }).status, 200);
  eq('컷 50 과 활성 체크를 뺀 경우 후보 0건', ((x) => [x.candidates, x.final, x.stages[4].out, x.stages[5].out, ids(x.dropped)])(S.candidates(REC, { q: '질의 하나', group_cnt_cut: 50, require_active: false }).body), [[], [], 0, 0, ['b', 'a', 'd', 'c']]);

  const miss = S.candidates(REC, { q: '없는 질의' });
  eq('기록하지 않은 질의는 409 lab_not_recorded', [miss.status, miss.body.error], [409, 'lab_not_recorded']);
  eq('409 는 기록한 질의 목록을 싣는다', miss.body.recorded, ['질의 하나']);
  eq('질의 이름이 Object 의 내장 이름이어도 409', S.candidates(REC, { q: 'constructor' }).status, 409);
  eq('질의가 비면 400', [S.candidates(REC, { q: '  ' }).status, S.candidates(REC, {}).status, S.candidates(REC, null).status], [400, 400, 400]);
  eq('기록은 바뀌지 않는다', JSON.stringify(REC.cands['질의 하나'].bm25[0]), JSON.stringify(DA));
}

// ---- /state, /load/series ------------------------------------------------------------------
console.log('/state 조합과 /load/series — 지어낸 기록');
{
  const scenes = {};
  const of = (t) => (t in scenes ? scenes[t] : null);
  eq('처음 장면의 조각을 주제 순서대로 합친다', S.state(REC, of), { docs: 1, job: null, only_base: true, es: true, load: { running: false } });
  scenes.idx = 'batch';
  eq('idx 장면을 바꾸면 그 조각으로 바뀐다(옛 장면에만 있던 칸은 사라진다)', S.state(REC, of), { docs: 2, job: { state: 'done' }, es: true, load: { running: false } });
  scenes.load = 'on'; scenes.exp15 = 'run1';
  eq('여러 주제를 따로 바꿔도 합쳐진다', S.state(REC, of), { docs: 2, job: { state: 'done' }, es: true, load: { running: true, qps: 5 }, x15: 1 });
  scenes.idx = 'nowhere';
  eq('모르는 장면이면 그 주제의 처음 장면 조각', S.state(REC, of).docs, 1);
  eq('장면을 모르면(null) 처음 장면', S.state(REC, () => null).load, { running: false });
  eq('주제는 rec.topics 순서대로 합친다(뒤 주제가 앞 칸을 덮는다)', Object.keys(S.state(REC, () => null)), ['docs', 'job', 'only_base', 'es', 'load']);
  const s1 = S.state(REC, () => null); s1.load.running = true;
  eq('돌려준 값을 바꿔도 기록은 그대로', REC.frag.load.off.load.running, false);
  const noFrag = S.join({ topics: { t: ['a'], u: ['a'] }, frag: { t: { a: { x: 1 } } } }, {});
  eq('frag 가 없는 주제는 건너뛴다', S.state(noFrag, () => null), { x: 1 });

  const now = 1000;
  const s = S.loadSeries(REC, 'load', 'on', now, 600);
  eq('시계열의 칸', Object.keys(s), ['series', 'marks', 'running', 'qps', 'stats']);
  eq('마지막 점이 엔진의 지금(1000)에 오도록 상대 초를 옮긴다', s.series.map((p) => p.t), [997, 998, 999, 1000]);
  eq('점의 칸은 t, n, p50, p99, err', Object.keys(s.series[0]), ['t', 'n', 'p50', 'p99', 'err']);
  eq('표시선도 같은 만큼 옮긴다', s.marks, [{ t: 998, label: '표시' }]);
  eq('running, qps, stats 는 기록 그대로', [s.running, s.qps, s.stats], [true, 5, { running: true, p99: 12 }]);
  eq('since 보다 오래된 점은 뺀다(since 2 면 마지막 세 점)', S.loadSeries(REC, 'load', 'on', now, 2).series.map((p) => p.t), [998, 999, 1000]);
  eq('시계가 달라도 같은 모양으로 옮긴다', S.loadSeries(REC, 'load', 'on', 5.5, 600).series.map((p) => p.t), [2.5, 3.5, 4.5, 5.5]);
  const empty = S.loadSeries(REC, 'load', 'off', now, 600);
  eq('점이 없는 장면은 빈 시계열(running 도 기록 그대로)', [empty.series, empty.marks, empty.running], [[], [], false]);
  const x15 = S.loadSeries(REC, 'exp15', 'run1', now, 240);
  eq('exp15 는 load.exp15 의 그 장면 시계열(since 240 안의 점)이고 upto 도 같은 만큼 옮긴다', [x15.series.map((p) => p.t), x15.upto], [[800, 900, 1000], [700, 800, 1000]]);
  eq('이 장면의 시계열이 기록에 없으면 빈 시계열', S.loadSeries(REC, 'exp15', 'idle', now, 240).series, []);
  eq('load 장면이 기록에 없으면 처음 장면의 시계열', S.loadSeries(REC, 'load', 'nowhere', now, 600).series, []);
  eq('upto 가 없는 장면에는 upto 칸이 없다', 'upto' in S.loadSeries(REC, 'load', 'on', now, 600), false);
  eq('기록은 바뀌지 않는다', REC.series['load.on'].t, [0, 1, 2, 3]);
}

// ---- 엔진 ----------------------------------------------------------------------------------
console.log('엔진 — 경로, 기록 전역 읽기, 시계, 저장');
{
  clearGlobals();
  eq('경로 표', S.ROUTES.map((r) => r.join(' ')), ['GET /state', 'POST /candidates', 'GET /ctl', 'GET /load/series']);
  eq('VERSION 은 숫자', typeof S.VERSION, 'number');
  const e0 = S.create(null);
  eq('기록 전역이 페이지에 없으면 경로마다 null(오류를 던지지 않는다)',
    [['GET', '/state'], ['POST', '/candidates'], ['GET', '/ctl'], ['GET', '/load/series']].map(([m, p]) => e0.handle(m, p, p === '/load/series' ? { since: '600' } : {}, p === '/candidates' ? { q: '질의 하나' } : null, {})), [null, null, null, null]);
  eq('엔진이 ctl() 을 내보내지 않는다(대역이 스위치 값으로 오해하지 않게)', typeof e0.ctl, 'undefined');

  globalThis.LAB_REC_SEARCH = fake.A;
  eq('A 만 있으면 B 가 있어야 하는 후보군은 null, 나머지는 답한다', [e0.handle('POST', '/candidates', {}, { q: '질의 하나' }, {}), e0.handle('GET', '/state', {}, null, {}).status, e0.handle('GET', '/ctl', {}, null, {}).status], [null, 200, 200]);
  globalThis.LAB_REC_SEARCH_B = fake.B;
  const e = S.create(null);
  eq('후보군 답', [e.handle('POST', '/candidates', {}, { q: '질의 하나', group_cnt_cut: 0, require_active: false }, {}).status, ids(e.handle('POST', '/candidates', {}, { q: '질의 하나', group_cnt_cut: 11 }, {}).body.final)], [200, ['a']]);
  eq('LabRec 이 없으면 처음 장면으로 /state 를 답한다', e.handle('GET', '/state', {}, null, {}).body.docs, 1);
  eq('/ctl 은 기록한 설정 그대로', e.handle('GET', '/ctl', {}, null, {}).body, fake.A.ctl);
  eq('경로 표에 없는 경로와 메서드는 null', [e.handle('GET', '/candidates', {}, null, {}), e.handle('POST', '/state', {}, {}, {}), e.handle('GET', '/health', {}, null, {}), e.handle('GET', '/load/series/x', {}, null, {})], [null, null, null, null]);
  const noCtl = Object.assign({}, fake.A);
  delete noCtl.ctl;
  globalThis.LAB_REC_SEARCH = noCtl;
  eq('/ctl 은 기록에 ctl 이 없으면 null', S.create(null).handle('GET', '/ctl', {}, null, {}), null);
  globalThis.LAB_REC_SEARCH = fake.A;

  const scenes = { idx: 'batch', load: 'on', exp15: 'run1' };
  globalThis.LabRec = { scene: (t) => (t in scenes ? scenes[t] : null) };
  eq('LabRec.scene 에서 장면을 읽어 /state 를 만든다', e.handle('GET', '/state', {}, null, {}).body, { docs: 2, job: { state: 'done' }, es: true, load: { running: true, qps: 5 }, x15: 1 });
  const ser = (since) => e.handle('GET', '/load/series', { since: since }, null, {}).body;
  eq('since=600 은 load 장면의 시계열이고 마지막 점이 가상 시계(0)', ser('600').series.map((p) => p.t), [-3, -2, -1, 0]);
  e.advance(10);
  eq('시계가 가면 시계열도 지금에 맞춰 옮겨진다', ser('600').series.map((p) => p.t), [7, 8, 9, 10]);
  eq('since=240 은 exp15 장면의 시계열(upto 포함)', [ser('240').series.map((p) => p.t), ser('240').upto], [[-190, -90, 10], [-290, -190, 10]]);
  eq('since=300 은 exp17 장면의 시계열', ser('300').series, []);
  eq('since 가 없으면 600 처럼 load 장면', ser(undefined).series.length, 4);

  eq('가상 시계는 advance 로만 간다', [e0.now(), (e0.advance(2.5), e0.now()), (e0.advance(0), e0.now()), (e0.advance(-3), e0.now())], [0, 2.5, 2.5, 2.5]);
  eq('rev 는 요청과 시계로 늘지 않는다', [e.rev(), (e.handle('POST', '/candidates', {}, { q: '질의 하나' }, {}), e.rev())], [0, 0]);
  const snap = e.snapshot();
  eq('snapshot 은 순수 JSON 이고 rev 와 ms 를 담는다', [snap.rev, snap.ms, typeof snap.v, JSON.stringify(JSON.parse(JSON.stringify(snap))) === JSON.stringify(snap)], [0, 10000, 'number', true]);
  const back = S.create(null, snap);
  eq('create(null, snapshot) 은 rev 와 now()*1000 이 같다', [back.rev(), back.now() * 1000], [snap.rev, snap.ms]);
  eq('rev 를 바꾼 snapshot 도 그 rev 로 되살아난다', S.create(null, Object.assign({}, snap, { rev: 7 })).rev(), 7);
  eq('버전이 다르거나 모양이 깨진 저장은 처음 상태', [S.create(null, Object.assign({}, snap, { v: snap.v + 1 })).now(), S.create(null, { v: snap.v, ms: 'x', rev: 0 }).now(), S.create(null, 'x').now(), S.create(null, null).now()], [0, 0, 0, 0]);
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'lab-sim-search.js'), 'utf8');
  eq('엔진이 브라우저 시간을 읽지 않는다', /Date\.now|new Date|performance\.now|Math\.random/.test(src), false);
  clearGlobals();
}

// ---- 대역 위에서 ---------------------------------------------------------------------------
console.log('대역 위에서 — fetch 가 가는 길, 장면, 저장과 되살리기');
{
  clearGlobals();
  globalThis.LAB_REC_SEARCH = fake.A; globalThis.LAB_REC_SEARCH_B = fake.B;
  const st = store(), w = clock(1000);
  const mk = () => BE.create({ lab: 'search', engine: S, seed: null, storage: st, wall: w, rec: [fake.A, fake.B] });
  const k = mk();
  globalThis.LabRec = k.rec;
  eq('/state 는 처음 장면의 조각', J(k, 'GET', '/state'), { docs: 1, job: null, only_base: true, es: true, load: { running: false } });
  eq('출처 머리는 sim', k.request('GET', '/state', null).headers['X-Lab-Source'], 'sim');
  k.rec.setScene('idx', 'batch'); k.rec.setScene('load', 'on');
  eq('대역의 장면을 바꾸면 /state 가 바뀐다', J(k, 'GET', '/state'), { docs: 2, job: { state: 'done' }, es: true, load: { running: true, qps: 5 } });
  const c = R(k, 'POST', '/candidates', { q: '질의 하나', group_cnt_cut: 11, require_active: true });
  eq('POST /candidates 가 엔진의 답', [c.status, ids(c.body.final)], [200, ['a']]);
  eq('기록하지 않은 질의는 409', [R(k, 'POST', '/candidates', { q: '없는 질의' }).status, R(k, 'POST', '/candidates', { q: '없는 질의' }).body.error], [409, 'lab_not_recorded']);
  eq('GET /ctl', J(k, 'GET', '/ctl'), fake.A.ctl);
  eq('GET /load/series?since=600 은 load 장면의 시계열이고 마지막 점이 가상 시계', J(k, 'GET', '/load/series?since=600').series.map((p) => p.t).slice(-1)[0], 0);
  w.t += 5;
  eq('실제 시계가 지나면 가상 시계도 가고 시계열이 따라간다', J(k, 'GET', '/load/series?since=600').series.map((p) => p.t).slice(-1)[0], 5);
  clearGlobals();
  eq('기록 전역을 요청마다 다시 읽는다(전역이 없으면 엔진은 답하지 않고 대역이 501)', k.request('GET', '/ctl', null).status, 501);
  globalThis.LAB_REC_SEARCH = fake.A; globalThis.LAB_REC_SEARCH_B = fake.B; globalThis.LabRec = k.rec;

  // 저장과 되살리기: 같은 저장소로 다른 탭(대역 하나 더)을 만든다
  const k2 = mk();
  globalThis.LabRec = k2.rec;
  eq('다른 탭은 저장된 장면을 따른다', J(k2, 'GET', '/state').docs, 2);
  eq('다른 탭의 가상 시계도 이어진다', J(k2, 'GET', '/load/series?since=600').series.map((p) => p.t).slice(-1)[0], 5);
  const metaKey = 'lab:search:meta';
  eq('저장 키는 lab:search: 접두어', Object.keys(st.m).filter((x) => x.indexOf('lab:search:') !== 0).length, 0);
  eq('meta 에 엔진 VERSION 이 적힌다', JSON.parse(st.m[metaKey]).v, S.VERSION);
  clearGlobals();
}

// ---- 기록 파일(있을 때만) -------------------------------------------------------------------
console.log('기록 파일 — 있을 때만');
let tail = Promise.resolve();
if (!fs.existsSync(fileA) || !fs.existsSync(fileB)) console.log('   - 기록 파일이 아직 없어 건너뜀');
else {
  const A = require(fileA), Bf = require(fileB);
  const rec = S.join(A, Bf);
  const queries = Object.keys(Bf.cands), exact = queries.filter((q) => Bf.cands[q].exact !== false);
  const CUTS = [0, 3, 11, 30], ACTS = [1, 0];
  console.log(`   (질의 ${queries.length}개, exact 질의 ${exact.length}개, A 항목 ${A.items.length}건, B 항목 ${Bf.items.length}건)`);

  let combos = 0, idBad = 0, scoreBad = 0, cntBad = 0;
  exact.forEach((q) => CUTS.forEach((cut) => ACTS.forEach((a) => {
    const ch = Bf.cands[q].check[`${cut}:${a}`];
    const r = S.candidates(rec, { q: q, group_cnt_cut: cut, require_active: a === 1 }).body;
    combos++;
    const got = r.final.map((d) => [d.id, d.score]);
    if (got.length !== ch.final.length || got.some((p, i) => p[0] !== ch.final[i][0])) idBad++;
    else if (got.some((p, i) => p[1] !== ch.final[i][1])) scoreBad++;
    const st = {};
    r.stages.forEach((s) => { st[s.name] = s; });
    if (st.cut.out !== ch.kept || st.rrf.out - st.cut.out !== ch.dropped) cntBad++;
  })));
  eq(`exact 질의 ${exact.length}개 x 8조합(${combos}칸)의 최종 10건 id 와 순서가 기록한 값과 같다`, idBad, 0);
  eq('같은 조합의 점수가 허용 오차 없이 같다', scoreBad, 0);
  eq('같은 조합의 통과 수와 빠진 수가 같다', cntBad, 0);

  let shape = 0, sorted = 0, sums = 0, ms = 0, tops = 0;
  queries.forEach((q) => CUTS.concat([50]).forEach((cut) => ACTS.forEach((a) => {
    const c = Bf.cands[q], r = S.candidates(rec, { q: q, group_cnt_cut: cut, require_active: a === 1 }).body;
    if (Object.keys(r).join() !== 'q,stages,total_ms,candidates,dropped,final,cut,dsl,docs_total') shape++;
    if (r.final.length > 10 || r.final.some((d, i) => i > 0 && !(r.final[i - 1].score > d.score || (r.final[i - 1].score === d.score && r.final[i - 1].id < d.id)))) sorted++;
    const st = {};
    r.stages.forEach((s) => { st[s.name] = s; });
    if (st.cut.in !== st.rrf.out || st.score.in !== st.cut.out || st.score.out !== r.final.length || st.rrf.in !== c.bm25.length + c.knn.length || r.candidates.length !== Math.min(50, st.cut.out) || r.dropped.length !== Math.min(20, st.rrf.out - st.cut.out)) sums++;
    if (r.total_ms !== c.total_ms || r.stages.some((s, i) => s.ms !== c.stages[i].ms || s.name !== c.stages[i].name)) ms++;
    if (r.final.some((d) => !r.candidates.some((x) => x.id === d.id) && r.candidates.length < 50)) tops++;
  })));
  eq('모든 질의 x 컷 5가지 x 활성 2가지의 응답 칸과 순서(exact 아닌 질의 포함)', shape, 0);
  eq('최종은 10건 이하이고 점수 내림차순, 같으면 id 오름차순', sorted, 0);
  eq('단계 표의 들어온 수와 나간 수가 서로 이어진다(통과 수와 빠진 수의 합은 RRF 수)', sums, 0);
  eq('단계 표의 ms 와 total_ms 는 기록한 값', ms, 0);
  eq('최종 문서는 통과한 후보 안에 있다', tops, 0);

  let zero = 0, mono = 0;
  const kept = (q, cut, a) => S.candidates(rec, { q: q, group_cnt_cut: cut, require_active: a }).body.stages.find((s) => s.name === 'cut').out;
  queries.forEach((q) => {
    const r = S.candidates(rec, { q: q, group_cnt_cut: 1e9, require_active: false }).body;
    if (r.candidates.length || r.final.length || kept(q, 1e9, false)) zero++;
    [true, false].forEach((a) => { for (let i = 1; i < CUTS.length; i++) if (kept(q, CUTS[i], a) > kept(q, CUTS[i - 1], a)) mono++; });
    CUTS.forEach((cut) => { if (kept(q, cut, false) < kept(q, cut, true)) mono++; });
  });
  eq('컷을 아주 크게 하고 활성 체크를 빼면 모든 질의에서 후보 0건', zero, 0);
  eq('컷을 올리면 통과 수가 늘지 않고, 활성 체크를 끄면 줄지 않는다', mono, 0);
  eq('기록하지 않은 질의는 409', S.candidates(rec, { q: queries[0] + ' 없음' }).status, 409);

  // 대역 위에서 기록 전역으로 답한다
  clearGlobals();
  globalThis.LAB_REC_SEARCH = A; globalThis.LAB_REC_SEARCH_B = Bf;
  const k = BE.create({ lab: 'search', engine: S, seed: null, storage: store(), wall: clock(100), rec: [A, Bf] });
  globalThis.LabRec = k.rec;
  const topicList = Object.keys(A.topics);
  const first = {};
  topicList.forEach((t) => Object.assign(first, A.frag[t][A.topics[t][0]]));
  eq('/state 는 처음 장면의 조각을 주제 순서대로 합친 것', J(k, 'GET', '/state'), first);
  topicList.forEach((t) => A.topics[t].forEach((s) => {
    k.rec.setScene(t, s);
    const want = {};
    topicList.forEach((u) => Object.assign(want, A.frag[u][u === t ? s : k.rec.scene(u)]));
    eq(`/state — 주제 ${t} 의 장면 ${s}`, J(k, 'GET', '/state'), want);
    k.rec.setScene(t, A.topics[t][0]);
  }));
  const q0 = exact[0], r0 = R(k, 'POST', '/candidates', { q: q0, group_cnt_cut: 11, require_active: true });
  eq('대역으로 부른 후보군이 기록한 check 와 같다', [r0.status, r0.body.final.map((d) => [d.id, d.score])], [200, Bf.cands[q0].check['11:1'].final]);
  // 후보군 추출 페이지가 보낼 수 있는 요청이 모두 답해지는지 본다. 기록을 다시 만들었을 때 빠진 질의가 있으면 여기서 잡힌다.
  // 질의 칸은 읽기 전용이라 예시 단추 12개(종류마다 앞 3개)와 처음 값 「청바지」만 쓴다. 검색은 세 경로 x k 5, 후보군은 컷 5가지 x 활성 2가지
  {
    const ex = R(k, 'GET', '/examples');
    const pageQs = ['청바지'];
    Object.keys(ex.body).forEach((kind) => ex.body[kind].slice(0, 3).forEach((x) => pageQs.push(x.q)));
    let searchBad = [], candBad = [];
    pageQs.forEach((q) => {
      ['bm25', 'knn', 'hybrid'].forEach((mode) => { const r = R(k, 'POST', '/search', { q: q, mode: mode, k: 5 }); if (r.status !== 200) searchBad.push(`${mode}:${r.status}`); });
      [0, 3, 11, 30, 50].forEach((cut) => [true, false].forEach((a) => { const r = R(k, 'POST', '/candidates', { q: q, group_cnt_cut: cut, require_active: a, top: 10 }); if (r.status !== 200) candBad.push(`${cut}:${a}:${r.status}`); }));
    });
    eq('후보군 추출 페이지의 질의는 예시 12개와 청바지 한 개', [ex.status, pageQs.length], [200, 13]);
    eq('그 질의의 /search 39건(세 경로)이 대역에서 모두 200', searchBad, []);
    eq('그 질의의 /candidates 130건(컷 5가지 x 활성 2가지)이 모두 200', candBad, []);
  }
  // 색인 구조 페이지: 이 쪽이 보내는 읽기 요청 다섯 가지(노드, 샤드, 인덱스마다 세그먼트, 별칭, 매핑)가 기록의 모든 장면 조합에서 200 으로 답하는지 본다.
  // 경로는 화면 코드(js/lab-search-ui.js 의 색인 구조 부분)에서 읽어 오므로 시험에 따로 적지 않는다. 장면 목록도 기록 파일의 topics 에서 읽는다.
  // 전체 기록으로 바꿨을 때 어느 장면에서든 빠진 항목이 있으면 여기서 잡힌다. 샤드 목록에 나오는 인덱스는 모두 고를 수 있으므로 그 인덱스마다 세그먼트를 부른다
  {
    const ui = fs.readFileSync(path.join(__dirname, '..', 'js', 'lab-search-ui.js'), 'utf8');
    const part = (ui.match(/\(function anatomy\(\) \{[\s\S]*?\n\}\)\(\);/) || [''])[0];
    const lit = Array.from(part.matchAll(/read\("#an-[a-z]+", api\([`"]([^`"]+)[`"]/g)).map((m) => m[1]);
    const byName = (name) => lit.find((x) => x.includes(name));
    const segTemplate = lit.find((x) => x.includes('_segments'));
    eq('화면 코드가 읽는 경로 다섯 가지(노드, 샤드, 세그먼트, 별칭, 매핑)를 찾았다', [lit.length, !!byName('_cat/nodes'), !!byName('_cat/shards'), !!byName('_cat/aliases'), !!byName('_mapping'), !!segTemplate], [5, true, true, true, true, true]);
    const combos = topicList.reduce((acc, t) => acc.flatMap((c) => A.topics[t].map((s) => c.concat([[t, s]]))), [[]]);
    let bad = [], picked = 0, sawIndex = new Set();
    combos.forEach((c) => {
      c.forEach(([t, s]) => k.rec.setScene(t, s));
      const label = c.map((x) => x.join('=')).join(',');
      [byName('_cat/nodes'), byName('_cat/aliases'), byName('_mapping')].forEach((u) => { const r = R(k, 'GET', u); if (r.status !== 200) bad.push(`${label} ${u.slice(0, 40)}:${r.status}`); });
      const sh = R(k, 'GET', byName('_cat/shards'));
      if (sh.status !== 200 || !Array.isArray(sh.body) || !sh.body.length) bad.push(`${label} _cat/shards:${sh.status}`);
      else Array.from(new Set(sh.body.map((x) => x.index))).forEach((idx) => {
        picked++; sawIndex.add(idx);
        const r = R(k, 'GET', segTemplate.replace('${encodeURIComponent(idx)}', encodeURIComponent(idx)));
        if (r.status !== 200) bad.push(`${label} ${idx}:${r.status}`);
      });
    });
    topicList.forEach((t) => k.rec.setScene(t, A.topics[t][0]));
    eq(`색인 구조 페이지의 요청이 장면 조합 ${combos.length}개 모두에서 200 으로 답한다(샤드 목록의 인덱스마다 세그먼트 포함, ${picked}건)`, bad, []);
    eq('샤드 목록에 나온 인덱스가 하나 이상이다', sawIndex.size > 0, true);
  }
  // 색인 구조 페이지의 처음 선택값: 화면 코드(색인 구조 부분)를 꾸며 둔 요소 위에서 돌린다. /state 가 아직 오지 않았어도(state() 가 비어 있어도)
  // 처음 선택값은 기록의 읽기 별칭이 가리키는 인덱스여야 하고, 사용자가 다른 인덱스를 고른 뒤 다시 읽어도 그 선택이 남아야 한다. 이름은 기록에서 읽는다
  tail = tail.then(async () => {
    const uiSrc = fs.readFileSync(path.join(__dirname, '..', 'js', 'lab-search-ui.js'), 'utf8');
    const part = (uiSrc.match(/\(function anatomy\(\) \{[\s\S]*?\n\}\)\(\);/) || [''])[0];
    const api = async (p) => {
      const r = k.request('GET', p, null);
      const data = JSON.parse(r.text);
      if (r.status >= 400) { const e = new Error(String(r.status)); e.status = r.status; e.resp = data; throw e; }
      return data;
    };
    const aliasRows = await api('/cluster/_cat/aliases?format=json&h=alias,index,is_write_index&s=alias');
    const readRow = aliasRows.find((a) => a.is_write_index !== 'true' && J(k, 'GET', '/state').read_alias.includes(a.index));
    const want = (J(k, 'GET', '/state').read_alias || [])[0];
    eq('기록의 읽기 별칭 인덱스를 찾았다', [!!part, !!readRow, !!want, readRow && readRow.index === want], [true, true, true, true]);
    if (!part || !want) return;
    const mkEl = () => ({ innerHTML: '', textContent: '', handlers: {}, setAttribute() {}, removeAttribute() {}, addEventListener(t, f) { this.handlers[t] = f; } });
    const els = {};
    ['#an-nodes', '#an-shardmap', '#an-segments', '#an-aliases', '#an-mapping', '#an-at', '#an-refresh'].forEach((id) => { els[id] = mkEl(); });
    // 선택 칸: innerHTML 에 option 이 들어오면 목록을 만들고, 값은 selected 가 붙은 것이나 첫 항목이다
    let val = '';
    const sel = { handlers: {}, opts: [], addEventListener(t, f) { this.handlers[t] = f; },
      get options() { return this.opts; },
      set innerHTML(h) { this.opts = Array.from(h.matchAll(/<option\s*(selected)?\s*>([^<]*)<\/option>/g)).map((m) => ({ name: m[2], sel: !!m[1] })); const s = this.opts.find((o) => o.sel); val = s ? s.name : (this.opts[0] || {}).name || ''; },
      get value() { return val; }, set value(x) { val = x; } };
    els['#an-seg-index'] = sel;
    const timers = [];
    const win = { SL: { $: (q) => els[q], $$: () => [], esc: (x) => String(x), fmt: (x) => String(x), api, renderTable: () => '', state: () => null }, LabGuide: { notices: { notRecorded: '안내' } }, LabRec: { at: '2026-01-01' } };
    new Function('window', 'document', 'setInterval', part)(win, {}, (f) => { timers.push(f); });
    await els['#an-refresh'].handlers.click();
    await new Promise((r) => setTimeout(r, 20));
    eq('/state 가 비어 있어도 처음 선택값은 기록의 읽기 별칭이 가리키는 인덱스다', [sel.opts.length > 1, val], [true, want]);
    const other = sel.opts.map((o) => o.name).find((n) => n !== want);
    sel.value = other;
    timers.forEach((f) => f());
    await new Promise((r) => setTimeout(r, 20));
    await els['#an-refresh'].handlers.click();
    await new Promise((r) => setTimeout(r, 20));
    eq('다른 인덱스를 고른 뒤 다시 읽어도 선택이 남는다', val, other);
  });
  // 질의 콘솔 페이지: 화면 코드(js/lab-search-ui.js 의 질의 콘솔 부분)를 꾸며 둔 요소 위에서 그대로 돌린다. 프리셋 정의를 시험에 따로 적지 않으므로
  // 화면 코드가 바뀌거나 기록을 다시 만들어 프리셋 하나가 빠지면 여기서 잡힌다. 프리셋 단추를 누르고 「보내기」를 누른 결과를 본다
  tail = tail.then(async () => {
    const root = path.join(__dirname, '..');
    const uiSrc = fs.readFileSync(path.join(root, 'js', 'lab-search-ui.js'), 'utf8');
    const part = uiSrc.match(/\(function consolePage\(\) \{[\s\S]*?\n\}\)\(\);/);
    const html = fs.readFileSync(path.join(root, 'lab-search-console.html'), 'utf8');
    const first = html.match(/<textarea id="cs-body"[^>]*>([\s\S]*?)<\/textarea>/);
    const firstPath = html.match(/<input id="cs-path" value="([^"]*)"/);
    eq('질의 콘솔 부분과 처음 채워진 요청을 읽었다', [!!part, !!first, !!firstPath], [true, true, true]);
    if (!part || !first || !firstPath) return;
    const unesc = (t) => t.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    const NOTE = '기록에 없는 요청 안내(시험용 글)';
    const attrs = {};
    // textContent 에 쓰면 실제 DOM 처럼 안의 태그가 모두 지워지고 그 글자만 남는다
    const mkEl = (v) => ({ value: v || '', _tc: '', innerHTML: '', handlers: {}, children: [],
      get textContent() { return this._tc; }, set textContent(x) { this._tc = String(x); this.innerHTML = String(x); },
      addEventListener(t, f) { this.handlers[t] = f; }, appendChild(c) { this.children.push(c); },
      setAttribute(n, x) { attrs[this.id] = attrs[this.id] || {}; attrs[this.id][n] = x; }, removeAttribute(n) { if (attrs[this.id]) delete attrs[this.id][n]; } });
    const els = {};
    ['#cs-method', '#cs-path', '#cs-body', '#cs-out', '#cs-meta', '#cs-presets', '#cs-send'].forEach((id) => { els[id] = mkEl(); els[id].id = id; });
    els['#cs-method'].value = 'GET'; els['#cs-path'].value = unesc(firstPath[1]); els['#cs-body'].value = unesc(first[1]);
    const api = async (p, o) => {
      const r = k.request((o && o.method) || 'GET', p, o && o.body ? o.body : null);
      const data = JSON.parse(r.text);
      if (r.status >= 400) { const e = new Error(data.error || String(r.status)); e.status = r.status; e.resp = data; throw e; }
      return data;
    };
    const post = (p, b) => api(p, { method: 'POST', body: JSON.stringify(b) });
    const win = { SL: { $: (sel) => els[sel], esc: (x) => String(x), api, post }, LabGuide: { notices: { notRecorded: NOTE } } };
    new Function('window', 'document', part[0])(win, { createElement: () => mkEl() });
    const buttons = els['#cs-presets'].children;
    const send = () => els['#cs-send'].handlers.click();
    const state = () => ({ meta: els['#cs-meta'].innerHTML, out: els['#cs-out'].textContent, rec: (attrs['#cs-out'] || {})['data-lab-rec'] === '1' });
    eq('프리셋 단추는 12개', buttons.length, 12);
    const ok = (name, st) => st.rec && /^<span class="st-ok">200<\/span> [\d.]+ ms$/.test(st.meta) && st.out.length > 0 && !st.out.includes(NOTE);
    // 처음 채워진 요청
    await send();
    eq('처음 채워진 요청은 200 이고 기록 표시가 붙는다', ok('처음', state()), true);
    const bad = [], seenBody = new Set();
    for (const b of buttons) {
      await b.handlers.click();
      eq(`프리셋 「${b.textContent}」 가 본문 칸을 채웠다`, els['#cs-body'].value !== '' || b.textContent === 'cat indices' || b.textContent === 'search shards' || b.textContent === 'termvectors', true);
      await send();
      const st = state();
      const want = b.textContent === 'rrf retriever (403)' ? /^<span class="st-bad">403<\/span> [\d.]+ ms$/ : /^<span class="st-ok">200<\/span> [\d.]+ ms$/;
      if (!st.rec || !want.test(st.meta) || !st.out || st.out.includes(NOTE)) bad.push(`${b.textContent}: ${st.meta}`);
      seenBody.add(st.out);
    }
    eq('프리셋 12개를 누르고 보내면 모두 기록한 응답(rrf 는 응답 안의 403)이 나온다', bad, []);
    eq('프리셋마다 응답이 다르다', seenBody.size, 12);
    // 고친 요청은 기록에 없다는 안내가 나오고, 상태 코드와 기록 표시가 없다
    const note = async (name, edit) => {
      await buttons[0].handlers.click();
      edit();
      await send();
      const st = state();
      eq(`고친 요청(${name})은 안내만 나온다`, [st.out, st.meta, st.rec], [NOTE, '', false]);
    };
    await note('메서드 POST', () => { els['#cs-method'].value = 'POST'; });
    await note('메서드 PUT', () => { els['#cs-method'].value = 'PUT'; });
    await note('메서드 DELETE', () => { els['#cs-method'].value = 'DELETE'; });
    await note('경로', () => { els['#cs-path'].value = 'kw_read/_count'; });
    await note('본문 값 하나', () => { els['#cs-body'].value = els['#cs-body'].value.replace('와이드 청바지', '와이드 청바지 슬림'); });
    await note('빈 본문', () => { els['#cs-body'].value = ''; });
    // 키 순서와 앞뒤 공백은 같은 요청으로 본다
    await buttons[0].handlers.click();
    const o = JSON.parse(els['#cs-body'].value);
    els['#cs-body'].value = '\n  ' + JSON.stringify({ _source: o._source, query: o.query, size: o.size }) + '  \n';
    await send();
    eq('본문의 키 순서만 바꾸고 앞뒤에 공백과 줄바꿈을 붙인 요청은 같은 요청이라 200', ok('순서', state()), true);
    // 안내가 나온 뒤 프리셋을 다시 눌러 보내면 정상이다
    await note('메서드 POST', () => { els['#cs-method'].value = 'POST'; });
    await buttons[1].handlers.click();
    await send();
    eq('안내가 나온 뒤 프리셋을 다시 눌러 보내면 정상으로 돌아온다', ok('회복', state()), true);
    // 본문이 JSON 이 아니면 요청을 보내지 않고 오류를 보인다
    els['#cs-body'].value = '{ not json';
    await send();
    eq('본문이 JSON 이 아니면 안내만 나온다', /^<span class="st-bad">본문이 JSON이 아닙니다 — /.test(els['#cs-meta'].innerHTML), true);
  });
  // 색인 교체 페이지: 화면 코드(js/lab-search-ui.js 의 색인 교체 부분)를 꾸며 둔 요소 위에서 그대로 돌린다. 단추 9개가 기록한 응답을 그리고 장면을 옮기는지,
  // 기록한 순서와 다르게 눌러도 오류 없이 안내가 나오는지, 처음으로 되돌린 뒤 처음 화면이 나오는지, 숫자 칸이 기록한 값으로 꺼져 있는지 본다
  tail = tail.then(async () => {
    const root = path.join(__dirname, '..');
    const uiSrc = fs.readFileSync(path.join(root, 'js', 'lab-search-ui.js'), 'utf8');
    const part = uiSrc.match(/\(function swapPage\(\) \{[\s\S]*?\n\}\)\(\);/);
    const html = fs.readFileSync(path.join(root, 'lab-search-swap.html'), 'utf8');
    eq('색인 교체 부분을 읽었고 브라우저 시계를 읽는 글자가 없다', [!!part, part ? /Date\.now|new Date|performance\.now/.test(part[0]) : null], [true, false]);
    if (!part) return;
    const NOTE = '기록에 없는 요청 안내(시험용 글)';
    const attrs = {};
    const mkEl = (id, v) => ({ id, value: v === undefined ? '' : String(v), defaultValue: v === undefined ? '' : String(v), checked: false, disabled: false, _tc: '', innerHTML: '', handlers: {},
      get textContent() { return this._tc; }, set textContent(x) { this._tc = String(x); },
      addEventListener(t, f) { this.handlers[t] = f; }, closest: () => mkEl('grid'), querySelector: () => null,
      setAttribute(n, x) { attrs[id] = attrs[id] || {}; attrs[id][n] = x; }, removeAttribute(n) { if (attrs[id]) delete attrs[id][n]; } });
    const els = {};
    const val = (id) => { const m = html.match(new RegExp(`<input[^>]*id="${id}"[^>]*value="([^"]*)"`)); return m ? m[1] : undefined; };
    ['sw-build', 'sw-rollback', 'sw-live', 'sw-load-start', 'sw-load-stop', 'sw-mark', 'sw-split-start', 'sw-split-stop', 'sw-cycle-once', 'sw-progress', 'sw-history', 'sw-stream', 'sw-stream-sub', 'sw-cycle', 'sw-cycle-sub',
      'sw-cycle-last', 'sw-chart', 'sw-build-msg', 'sw-rollback-msg', 'sw-live-msg', 'sw-load-msg', 'sw-split-msg', 'idx-table'].forEach((id) => { els['#' + id] = mkEl(id); });
    ['sw-qps', 'sw-live-n', 'sw-per-sec', 'sw-every'].forEach((id) => { els['#' + id] = mkEl(id, val(id)); });
    els['#sw-merge'] = mkEl('sw-merge'); els['#sw-merge'].checked = true;
    els['#sw-cycle-merge'] = mkEl('sw-cycle-merge');
    const api = async (p, o) => {
      const r = k.request((o && o.method) || 'GET', p, o && o.body ? o.body : null);
      const data = JSON.parse(r.text);
      if (r.status >= 400) { const e = new Error(data.error || String(r.status)); e.status = r.status; e.resp = data; throw e; }
      return data;
    };
    const post = (p, b) => api(p, { method: 'POST', body: JSON.stringify(b || {}) });
    let drawn = 0, chartPts = -1, chartMarks = -1;
    const timers = [];
    const win = { SL: { $: (s) => els[s], esc: (x) => String(x), fmt: (x) => String(x), api, post, sleep: () => Promise.resolve(), drawIndices: async () => { drawn++; },
      renderTable: (t) => JSON.stringify(t.rows), chart: (svg, series, marks) => { chartPts = (series || []).length; chartMarks = (marks || []).length; } }, LabGuide: { notices: { notRecorded: NOTE } } };
    new Function('window', 'document', 'setInterval', part[0])(win, {}, (f) => { timers.push(f); });
    const tick = async () => { for (const f of timers) await f(); await new Promise((r) => setTimeout(r, 5)); };
    const press = async (id) => { await els['#' + id].handlers.click(); await new Promise((r) => setTimeout(r, 5)); };
    const msg = (id) => els['#' + id]._tc;
    const rec = (id) => (attrs[id] || {})['data-lab-rec'] === '1';
    // 숫자 칸 4개는 페이지에 처음부터 적힌 기록한 값이고 꺼져 있다
    eq('숫자 칸 4개는 기록한 요청의 값이고 꺼져 있다', ['sw-qps', 'sw-live-n', 'sw-per-sec', 'sw-every'].map((id) => [els['#' + id].value, els['#' + id].disabled]), [['50', true], ['15000', true], ['20', true], ['60', true]]);
    const sceneIdx = () => k.rec.scene('idx');
    k.resetScenes();
    await tick();
    eq('처음 화면: 처음 장면, 진행표와 쓰기 흐름 상태가 기록한 처음 값', [sceneIdx(), els['#sw-stream']._tc, els['#sw-cycle']._tc], ['base', '꺼짐', '꺼짐']);
    // 기록한 순서대로: 새벽 배치 → 되돌리기 → 바로 bulk → 부하 켜기, 표시선, 끄기 → 쓰기 + 주기 켜기 → 끄기 → 주기 한 번 지금
    await press('sw-build');
    for (let i = 0; i < 8; i++) await tick();
    eq('새벽 배치: 장면 batch, 진행표가 끝(8단계)까지 가고 기록 표시', [sceneIdx(), /끝/.test(els['#sw-progress'].innerHTML), /ensure_live/.test(els['#sw-progress'].innerHTML), rec('sw-progress')], ['batch', true, true, true]);
    await press('sw-rollback');
    eq('직전으로 되돌리기: 장면 rolled, 옆 글에 옮긴 인덱스와 ms', [sceneIdx(), /^kw_read: kw_\S+ → kw_\S+ \([\d.]+ ms\)$/.test(msg('sw-rollback-msg'))], ['rolled', true]);
    await press('sw-live');
    for (let i = 0; i < 5; i++) await tick();
    eq('바로 bulk: 장면 bulked, 진행표는 live-bulk 가 끝난 모습', [sceneIdx(), /live-bulk — 끝/.test(els['#sw-progress'].innerHTML)], ['bulked', true]);
    await press('sw-load-start'); await tick();
    eq('부하 켜기: 장면 load on, 옆 글, 그래프에 점', [k.rec.scene('load'), /^켜짐 50\/s — p99 [\d.]+ ms/.test(msg('sw-load-msg')), chartPts > 0, rec('sw-chart')], ['on', true, true, true]);
    // 색인 교체 그래프: 켠 뒤에는 표시선이 없고, 표시선을 찍으면 1개, 끈 뒤에도 그 1개가 남는다
    const ptsOn = chartPts, marksOn = chartMarks, serOn = J(k, 'GET', '/load/series?since=600');
    eq('부하 켜기 뒤 그래프(since=600): 표시선 0개, 점이 있고 running', [marksOn, ptsOn > 0, serOn.marks.length, serOn.series.length > 0, serOn.running], [0, true, 0, true, true]);
    await press('sw-mark'); await tick();
    const serMarked = J(k, 'GET', '/load/series?since=600');
    eq('표시선 찍기는 오류 없이 지나가고 장면 load marked', [msg('sw-load-msg').includes(NOTE), k.rec.scene('load')], [false, 'marked']);
    eq('표시선 찍기 뒤 그래프에 넘어간 표시가 1개이고 점이 켠 뒤보다 늘었다', [chartMarks, chartPts > ptsOn, serMarked.marks.length, serMarked.series.length > serOn.series.length], [1, true, 1, true]);
    await press('sw-load-stop'); await tick();
    const serStopped = J(k, 'GET', '/load/series?since=600');
    eq('끄기: 장면 load stopped, 옆 글 「껐습니다」', [k.rec.scene('load'), msg('sw-load-msg')], ['stopped', '껐습니다']);
    eq('끈 뒤에도 그래프의 표시는 1개가 남고 running 이 false', [chartMarks, serStopped.marks.length, serStopped.running], [1, 1, false]);
    await press('sw-split-start'); await tick();
    eq('쓰기 + 주기 켜기: 장면 split, 상태 칸 켜짐', [sceneIdx(), /^켜짐 20\/s$/.test(els['#sw-stream']._tc), /^켜짐 60초마다$/.test(els['#sw-cycle']._tc), msg('sw-split-msg')], ['split', true, true, '']);
    await press('sw-split-stop'); await tick();
    eq('끄기(쓰기와 주기): 장면 stopped, 상태 칸 꺼짐', [sceneIdx(), els['#sw-stream']._tc, els['#sw-cycle']._tc], ['stopped', '꺼짐', '꺼짐']);
    await press('sw-cycle-once'); await tick();
    eq('주기 한 번 지금: 장면 cycled, 마지막 주기 표와 기록 표시', [sceneIdx(), /rotate_write/.test(els['#sw-cycle-last'].innerHTML), rec('sw-cycle-last'), drawn > 0], ['cycled', true, true, true]);
    eq('상태 칸에 지금 시각과 뺀 「다음 N초 뒤」가 없다', /다음/.test(els['#sw-cycle-sub']._tc), false);
    // 기록한 순서와 다르게: 처음 장면에서 뒤 단추부터 누른다. 안내 없이 그 단추를 기록한 화면이 나오고 장면은 그 단추가 옮기는 곳으로 간다
    k.resetScenes(); await tick();
    const skipped = [];
    for (const [id, m] of [['sw-rollback', 'sw-rollback-msg'], ['sw-live', 'sw-live-msg'], ['sw-load-stop', 'sw-load-msg'], ['sw-split-start', 'sw-split-msg'], ['sw-split-stop', 'sw-split-msg'], ['sw-cycle-once', 'sw-split-msg']]) {
      els['#' + m]._tc = '';
      await press(id);
      if (msg(m) === NOTE) skipped.push(id);
    }
    await tick();
    eq('처음 장면에서 뒤 단추를 먼저 눌러도 6개 모두 안내 없이 기록한 응답이 나오고 장면이 그 단추의 장면으로 간다', [skipped, sceneIdx(), k.rec.scene('load')], [[], 'cycled', 'stopped']);
    eq('건너뛴 뒤 그려진 값이 그 장면의 기록과 같다: 마지막 주기 표, 되돌리기 옆 글, 쓰기 흐름 꺼짐', [/rotate_write/.test(els['#sw-cycle-last'].innerHTML), rec('sw-cycle-last'), /^kw_read: kw_\S+ → kw_\S+ \([\d.]+ ms\)$/.test(msg('sw-rollback-msg')), els['#sw-stream']._tc], [true, true, true, '꺼짐']);
    // 표시선도 다른 단추와 같다: 부하가 꺼진 처음 장면에서 눌러도 안내 없이 답하고 load 장면이 marked 가 된다
    k.resetScenes(); await tick();
    els['#sw-load-msg']._tc = ''; await press('sw-mark'); await tick();
    eq('부하가 꺼진 처음 장면에서 표시선을 누르면 안내 없이 그래프가 나오고 load 장면은 marked', [msg('sw-load-msg').includes(NOTE), k.rec.scene('load'), rec('sw-chart'), chartPts > 0], [false, 'marked', true, true]);
    // 새벽 배치 뒤 바로 쓰기 + 주기 켜기도 기록한 화면이고, 새벽 배치를 다시 누르는 것도 기록한 응답
    await press('sw-build');
    els['#sw-split-msg']._tc = ''; await press('sw-split-start'); await tick();
    eq('새벽 배치 다음에 쓰기 + 주기 켜기를 바로 눌러도 안내 없이 장면 split, 상태 칸 켜짐', [msg('sw-split-msg'), sceneIdx(), els['#sw-stream']._tc, els['#sw-cycle']._tc], ['', 'split', '켜짐 20/s', '켜짐 60초마다']);
    els['#sw-build-msg']._tc = ''; await press('sw-build');
    eq('새벽 배치를 한 번 더 눌러도 기록한 응답이고 안내가 없다', [msg('sw-build-msg').includes(NOTE)], [false]);
    els['#sw-merge'].checked = false; await press('sw-build');
    eq('force merge 체크를 끄고 누르면 기록에 없는 요청이라 안내', msg('sw-build-msg'), NOTE);
    // 되돌린 뒤 처음 화면
    k.resetScenes(); await tick();
    eq('되돌리기 뒤 처음 화면: 장면 처음, 쓰기 흐름 꺼짐', [sceneIdx(), k.rec.scene('load'), els['#sw-stream']._tc], ['base', 'off', '꺼짐']);
  });
  // 실험 페이지: 화면 코드(js/lab-search-ui.js 의 실험 카드 연결과 긴 실험 3개 그리기)를 꾸며 둔 요소 위에서 그대로 돌린다. 단추 34개가 각각 기록한 응답을 그리는지,
  // 긴 실험 셋이 기록한 frame 을 차례로 보여 주고 마지막 frame 에서 멈추는지(폴링 횟수와 기다린 시간의 상한), 기록과 다른 순서로 눌렀을 때 안내가 나오는지,
  // 처음으로 되돌린 뒤 처음 화면이 나오는지, 예측 칸의 저장 키, 브라우저 시계를 읽는 글자가 없는지 본다
  tail = tail.then(async () => {
    const root = path.join(__dirname, '..');
    const uiSrc = fs.readFileSync(path.join(root, 'js', 'lab-search-ui.js'), 'utf8');
    const html = fs.readFileSync(path.join(root, 'lab-search-experiments.html'), 'utf8');
    const cardM = uiSrc.match(/  \/\/ ── 실험 카드 —[\s\S]*?(?=\n\}\)\(\);\n\n\/\/ ── 색인 구조)/);
    const tblM = uiSrc.match(/  function renderTable\(t\)[\s\S]*?window\.SL\.renderTable = renderTable; window\.SL\.renderResult = renderResult;/);
    const jobM = uiSrc.match(/\(function jobViews\(\) \{[\s\S]*?\n\}\)\(\);/);
    eq('실험 카드 연결, 표 그리기, 긴 실험 그리기 부분을 읽었다', [!!cardM, !!tblM, !!jobM], [true, true, true]);
    if (!cardM || !tblM || !jobM) return;
    {
      // 엔진은 since 값으로 시계열을 고른다(240 실험 15, 300 실험 17, 그 밖은 부하 그래프). 화면 코드가 보내는 값이 그 약속과 맞는지 본다
      // 색인 교체 쪽은 숫자를 바로 적고 긴 실험 쪽은 drawSeries(svg, 값) 으로 보낸다
      const idxVals = (uiSrc.match(/\/load\/series\?since=\d+/g) || []).map((x) => Number(x.split('=')[1]));
      const jobVals = Array.from(new Set((jobM[0].match(/drawSeries\(svg, (\d+)/g) || []).map((x) => Number(x.replace(/\D+/g, '')))));
      eq('화면 코드가 /load/series 에 보내는 since: 색인 교체 쪽은 600 하나, 실험 15 는 240, 실험 17 은 300', [Array.from(new Set(idxVals)), jobVals.sort()], [[600], [240, 300]]);
      eq('색인 교체 쪽 since 는 240 도 300 도 아니다', [idxVals.indexOf(240) >= 0, idxVals.indexOf(300) >= 0], [false, false]);
    }
    eq('브라우저 시계를 읽는 글자가 없다', [cardM[0], jobM[0]].map((t) => /Date\.now|new Date|performance\.now/.test(t)), [false, false]);
    // 카드 24개와 단추 34개를 페이지에서 읽는다
    const cards = [];
    html.split('<div class="exp" id="exp-').slice(1).forEach((blk) => {
      const name = blk.match(/^([a-z0-9_]+)"/)[1];
      const buttons = [];
      const re = /<button class="btn go" data-params='([^']*)'>([^<]*)<\/button>/g;
      let m;
      while ((m = re.exec(blk))) buttons.push({ params: m[1], label: m[2] });
      cards.push({ name, buttons, block: blk });
    });
    const NAMES = ['analyze_inverted', 'text_keyword', 'refresh_translog', 'query_filter', 'update_identity', 'shards_fixed', 'scatter_gather', 'deep_paging', 'rejections', 'shard_counts',
      'replicas', 'routing', 'node_down', 'segments_forcemerge', 'live_vs_swap', 'alias_rollback', 'write_read_split', 'bulk_refresh', 'bm25_knn_rrf', 'prefeatures', 'filter_cache', 'nori',
      'end_to_end', 'model_rollout'];
    eq('카드 24개가 번호순이고 단추는 모두 34개', [cards.map((c) => c.name), cards.reduce((a, c) => a + c.buttons.length, 0)], [NAMES, 34]);
    const G = require(path.join(root, 'js', 'lab-guide-data.js'));
    eq('길잡이 데이터의 검색 랩 실험 카드 24개가 모두 기록 재생이고 준비됐다', [Object.keys(G.exps.search), Object.keys(G.exps.search).every((n) => G.exps.search[n].src === 'rec' && G.exps.search[n].ready === true)], [NAMES, true]);
    // 새 문구: 긴 실험 셋의 카드에는 결과 칸 아래 한 줄, 실험 13 카드에는 단추 아래 한 줄, 그 밖의 카드에는 없다
    const longLine = (c) => /<div class="res"><\/div>\n\s*<p class="hint">원본 랩에서 기록한 진행을 줄여서 다시 보여 줍니다\./.test(c.block);
    const nodeLine = (c) => /<\/button>\n\s*<p class="hint">이 페이지에는 노드 2대가 모두 켜져 있을 때 누른 결과만 기록했습니다\./.test(c.block);
    eq('줄여 보여 준다는 안내는 실험 15, 17, 24 에만, 노드 안내는 실험 13 에만 있다', [cards.filter(longLine).map((c) => c.name), cards.filter(nodeLine).map((c) => c.name)], [['live_vs_swap', 'write_read_split', 'model_rollout'], ['node_down']]);

    // ---- 꾸민 요소 ----
    const NOTE = '기록에 없는 요청 안내(시험용 글)';
    const text = (h) => String(h).replace(/<[^>]*>/g, '');
    const mkChild = () => ({ _h: '', attrs: {}, get innerHTML() { return this._h; }, set innerHTML(v) { this._h = String(v); }, get textContent() { return text(this._h); }, set textContent(v) { this._h = String(v); } });
    const scan = (o, h) => { const re = /id="([^"]+)"/g; let m; while ((m = re.exec(h))) o.ids[m[1]] = mkChild(); };
    const mkOut = () => ({
      _h: '', children: [], ids: {}, attrs: {}, parentNode: { insertBefore() {} },
      get innerHTML() { return this._h; }, set innerHTML(v) { this._h = String(v); this.children = []; this.ids = {}; scan(this, this._h); },
      appendChild(c) { c.parentNode = this; this.children.push(c); }, insertAdjacentHTML(_w, h) { this._h += h; scan(this, h); },
      contains(x) { return this.children.indexOf(x) >= 0 || Object.keys(this.ids).some((id) => this.ids[id] === x); },
      setAttribute(n, v) { this.attrs[n] = String(v); }, removeAttribute(n) { delete this.attrs[n]; }, getAttribute(n) { return n in this.attrs ? this.attrs[n] : null; },
    });
    const ls = {};
    const localStorage = { getItem: (key) => (key in ls ? ls[key] : null), setItem: (key, v) => { ls[key] = String(v); } };
    const cardEls = cards.map((c) => {
      const res = mkOut();
      const card = { dataset: { exp: c.name }, res, input: null, buttons: [] };
      card.buttons = c.buttons.map((b) => { const el = { dataset: { params: b.params }, label: b.label, disabled: false, handlers: {}, addEventListener(t, f) { this.handlers[t] = f; }, closest: () => card }; return el; });
      return card;
    });
    const guesses = [];
    const doc = { createElement: () => { const g = { className: '', input: { value: '', handlers: {}, addEventListener(t, f) { this.handlers[t] = f; } } }; Object.defineProperty(g, 'innerHTML', { set() {}, get() { return ''; } }); guesses.push(g); return g; },
      createElementNS: () => ({ setAttribute() {}, innerHTML: '' }) };
    const $ = (sel, el) => (sel === '.res' ? el.res : sel === 'input' ? el.input : sel[0] === '#' && el && el.ids ? el.ids[sel.slice(1)] || null : null);
    const $$ = (sel, el) => (sel === '.exp' ? cardEls : sel === '.btn.go' ? el.buttons : []);
    const hits = {}, total = { n: 0 };
    const api = async (p, o) => {
      hits[p] = (hits[p] || 0) + 1;
      if (++total.n > 800) throw new Error('호출 한도');
      const r = k.request((o && o.method) || 'GET', p, o && o.body ? o.body : null);
      const data = JSON.parse(r.text);
      if (r.status >= 400) { const e = new Error(data.error || String(r.status)); e.status = r.status; e.resp = data; throw e; }
      return data;
    };
    const post = (p, b) => api(p, { method: 'POST', body: JSON.stringify(b === undefined ? {} : b) });
    let slept = 0, sleeps = 0, onSleep = null;
    const sleep = (ms) => { slept += ms; if (++sleeps > 60) throw new Error('폴링 한도'); if (onSleep) onSleep(sleeps); return Promise.resolve(); };
    const charts = [];
    const win = { SL: { $, $$, esc: (x) => String(x), fmt: (x) => String(x), api, post, sleep, chart: (svg, series, marks) => { charts.push({ series, marks }); } }, LabGuide: { notices: { notRecorded: NOTE } } };
    const T = new Function('window', 'esc', 'fmt', tblM[0] + '\nreturn { renderTable, renderResult };')(win, win.SL.esc, win.SL.fmt);
    win.SL.renderTable = T.renderTable; win.SL.renderResult = T.renderResult;
    new Function('window', 'document', 'localStorage', '$', '$$', 'esc', 'post', 'renderResult', cardM[0])(win, doc, localStorage, $, $$, win.SL.esc, post, T.renderResult);
    new Function('window', 'document', jobM[0])(win, doc);
    eq('긴 실험 그리기 셋이 등록됐다', Object.keys(win.SL.jobViews).sort(), ['live_vs_swap', 'model_rollout', 'write_read_split']);

    const cardOf = (name) => cardEls[NAMES.indexOf(name)];
    const reset = () => { k.resetScenes(); k.rec.setScene('idx', 'cycled'); };
    const run = async (name, i) => {
      const card = cardOf(name), b = card.buttons[i];
      slept = 0; sleeps = 0; charts.length = 0; Object.keys(hits).forEach((h) => { delete hits[h]; });
      await b.handlers.click();
      return { card, out: card.res, slept, hits: Object.assign({}, hits), charts: charts.slice() };
    };
    const noteShown = (out) => out.innerHTML === `<span class="no">${NOTE}</span>` && out.getAttribute('data-lab-rec') === null;
    const recItem = (name, params) => {
      const key = JSON.stringify(Object.keys(params).sort().map((x) => [x, params[x]]));
      return A.items.concat(Bf.items).filter((it) => it.p === '/exp/' + name && JSON.stringify(Object.keys(it.q ? JSON.parse(it.q) : {}).sort().map((x) => [x, JSON.parse(it.q || '{}')[x]])) === key)[0];
    };

    // ---- 단추 34개: 기록한 순서대로 누른다 ----
    reset();
    const pressed = [];
    const bad = [];
    for (const c of cards) {
      for (let i = 0; i < c.buttons.length; i++) {
        const params = JSON.parse(c.buttons[i].params || '{}');
        const r = await run(c.name, i);
        const it = recItem(c.name, params);
        pressed.push(c.name + '/' + i);
        if (!it) { bad.push(c.name + ' 기록 항목 없음'); continue; }
        if (r.out.getAttribute('data-lab-rec') !== '1' || r.out.innerHTML.includes(NOTE) || r.out.innerHTML.includes('class="no"')) { bad.push(c.name + '/' + i + ' 기록 표시나 안내'); continue; }
        if (it.body && it.body.job) continue;   // 긴 실험은 아래에서 따로 본다
        const body = it.body, h = r.out.innerHTML;
        const strs = [];
        (body.tables || []).forEach((t) => { if (t.title) strs.push(t.title); t.cols.forEach((x) => strs.push(String(x))); t.rows.forEach((row) => row.forEach((x) => strs.push(String(x)))); });
        if (body.note) strs.push(body.note);
        if (body.ms) strs.push(String(Math.round(body.ms)) + ' ms');
        const missing = strs.filter((x) => !h.includes(x));
        const rows = (body.tables || []).reduce((a, t) => a + t.rows.length + 1, 0);
        if (missing.length || (h.match(/<tr>/g) || []).length !== rows) bad.push(`${c.name}/${i} 글자 ${missing.length}개 빠짐, 줄 ${(h.match(/<tr>/g) || []).length}/${rows}`);
      }
    }
    eq('단추 34개를 모두 눌렀다', pressed.length, 34);
    eq('긴 실험 셋을 뺀 31개는 기록한 표와 글을 모두 그리고 기록 표시가 붙고 안내와 실패가 없다', bad, []);

    // ---- 긴 실험 15 ----
    reset();
    const run1 = A.series['load.exp15'].run1, run2 = A.series['load.exp15'].run2;
    let r = await run('live_vs_swap', 0);
    const msg15 = r.out.ids['lvs-msg'], steps15 = r.out.ids['lvs-steps'];
    const fr15 = recItem('live_vs_swap', { forcemerge: true, rest: 20 });
    const st15 = A.items.filter((it) => it.p === '/exp/status/live_vs_swap' && it.at === 'run1')[0];
    const done15 = st15.frames.findIndex((f) => f.body.state === 'done');
    eq('실험 15 첫째 단추: 끝난 frame 까지 읽고 멈춘다(상태 읽기 횟수, 그래프 횟수)', [r.hits['/exp/status/live_vs_swap'], r.hits['/load/series?since=240'], msg15.textContent], [done15 + 1, done15 + 2, '끝났습니다. 부하는 껐습니다']);
    eq('실험 15 첫째 단추: 다시 보여 주는 데 기다린 시간이 30초 안이다', r.slept <= 30000, true);
    const n15 = r.charts.map((c) => c.series.length);
    eq('실험 15 첫째 단추: 그래프의 점이 처음부터 있고 frame 마다 늘다가 끝에서 기록한 점 수가 된다', [n15[0] > 0, n15.every((x, i) => i === 0 || x >= n15[i - 1]), n15[n15.length - 1], n15[n15.length - 1] > n15[0]], [true, true, run1.t.length, true]);
    eq('실험 15 첫째 단추: 끝난 그래프에 표시선도 모두 있다', r.charts[r.charts.length - 1].marks.length, (run1.marks || []).length);
    const fin15 = st15.frames[done15].body.result;
    eq('실험 15 첫째 단추: 구간별 p99 표가 기록한 값을 그린다', [steps15.innerHTML.includes('구간별 p99 (ms)'), steps15.innerHTML.includes(String(fin15.a_p99_avg)), steps15.innerHTML.includes(String(fin15.b_p99_max)), /Date|초 지났/.test(msg15.textContent)], [true, true, true, false]);
    eq('실험 15 첫째 단추: 결과 칸에 기록 표시, 장면 run1', [r.out.getAttribute('data-lab-rec'), k.rec.scene('exp15')], ['1', 'run1']);
    r = await run('live_vs_swap', 1);
    eq('실험 15 둘째 단추: 장면 run2, 끝까지 가고 기록한 점 수, 기다린 시간 30초 안', [k.rec.scene('exp15'), r.out.ids['lvs-msg'].textContent, r.charts[r.charts.length - 1].series.length, r.slept <= 30000], ['run2', '끝났습니다. 부하는 껐습니다', run2.t.length, true]);
    r = await run('live_vs_swap', 0);
    eq('실험 15 첫째 단추를 다시 눌러도 기록한 응답이고 끝까지 간다', [r.out.getAttribute('data-lab-rec'), r.out.ids['lvs-msg'].textContent], ['1', '끝났습니다. 부하는 껐습니다']);

    // ---- 긴 실험 17 ----
    reset();
    const ser17 = A.series['load.exp17'].on;
    r = await run('write_read_split', 0);
    const frames17 = ser17.upto.length;
    const lastStream = A.items.filter((it) => it.p === '/indexer/stream' && it.at === 'on')[0].frames.slice(-1)[0].body;
    const lastCycle = A.items.filter((it) => it.p === '/indexer/cycle' && it.at === 'on')[0].frames.slice(-1)[0].body;
    eq('실험 17 켜기: frame 수만큼 읽고 멈춘다(쓰기 흐름, 주기, 그래프 읽은 횟수)', [r.hits['/indexer/stream'], r.hits['/indexer/cycle'], r.hits['/load/series?since=300']], [frames17, frames17, frames17]);
    eq('실험 17 켜기: 기다린 시간 30초 안, 폴링 400번 한도에 걸리지 않는다', [r.slept <= 30000, r.hits['/indexer/stream'] < 400], [true, true]);
    eq('실험 17 켜기: 마지막 frame 의 쓰기 흐름과 주기, 「다음 N초 뒤」 없음', [r.out.ids['wrs-stream'].textContent, r.out.ids['wrs-cycle'].textContent, r.out.ids['wrs-cycle-sub'].textContent], [`켜짐 ${lastStream.per_sec}/s`, `켜짐 ${lastCycle.every_s}초마다`, `실행 횟수 ${lastCycle.runs}`]);
    eq('실험 17 켜기: 마지막 주기 표와 기록 표시, 점이 frame 마다 늘어 기록한 점 수가 된다', [r.out.ids['wrs-last'].innerHTML.includes('rotate_write'), r.out.getAttribute('data-lab-rec'), r.charts[0].series.length > 0, r.charts[r.charts.length - 1].series.length, k.rec.scene('exp17')], [true, '1', true, ser17.t.length, 'on']);
    r = await run('write_read_split', 1);
    const stopBody = recItem('write_read_split', { action: 'stop' }).body;
    eq('실험 17 끄기: 장면 off, 쓴 문서와 주기 횟수가 기록한 값이고 기록 표시', [k.rec.scene('exp17'), r.out.innerHTML.includes(`쓴 문서 ${stopBody.stream.written}건, 주기 ${stopBody.cycle.runs}번 실행`), r.out.getAttribute('data-lab-rec')], ['off', true, '1']);

    // ---- 긴 실험 24 ----
    reset();
    r = await run('model_rollout', 0);
    const stat24 = A.items.filter((it) => it.p === '/indexer/status' && it.at === 'rollout-wrong')[0];
    const done24 = stat24.frames.findIndex((f) => f.body.job.state === 'done');
    const res24 = stat24.frames[done24].body.job.result;
    eq('실험 24 틀린 순서: 끝난 frame 까지 읽고 멈춘다, 장면 rollout-wrong, 기다린 시간 30초 안', [r.hits['/indexer/status'], k.rec.scene('idx'), r.slept <= 30000], [done24 + 1, 'rollout-wrong', true]);
    eq('실험 24 틀린 순서: 끝났다는 글, recall@10 표(처음, 인코더만 바꾼 뒤, 교체 뒤), 설명 줄, 기록 표시', [r.out.ids['mr-msg'].textContent, r.out.ids['mr-steps'].innerHTML.includes('인코더만 바꾼 뒤'), r.out.ids['mr-steps'].innerHTML.includes(`${res24.recall_before}에서 ${res24.recall_after_wrong_switch}로 떨어졌다가`), r.out.getAttribute('data-lab-rec')], [`끝났습니다. ${res24.from} → ${res24.to}`, true, true, '1']);
    r = await run('model_rollout', 1);
    const stat24b = A.items.filter((it) => it.p === '/indexer/status' && it.at === 'rollout-right')[0];
    const res24b = stat24b.frames.slice(-1)[0].body.job.result;
    eq('실험 24 맞는 순서: 장면 rollout-right, 끝났다는 글, 기다린 시간 30초 안', [k.rec.scene('idx'), r.out.ids['mr-msg'].textContent, r.slept <= 30000], ['rollout-right', `끝났습니다. ${res24b.from} → ${res24b.to}`, true]);

    // ---- 재생 도중 그 주제의 장면을 처음으로 되돌리면(다른 탭에서 되돌린 경우) 결과 칸이 비고 기록 표시가 없고 상태 읽기가 멈춘다 ----
    const midReset = async (name, i, statusPath, readsAtReset) => {
      reset();
      onSleep = (n) => { if (n === 1) { readsAtReset.n = hits[statusPath]; k.resetScenes(); } };
      try { return await run(name, i); } finally { onSleep = null; }
    };
    let at = { n: -1 };
    r = await midReset('live_vs_swap', 0, '/exp/status/live_vs_swap', at);
    eq('실험 15 재생 도중 장면을 처음으로 되돌리면 결과 칸이 비고 기록 표시가 없고 상태 읽기가 한 번 더 읽고 멈춘다', [r.out.innerHTML, r.out.getAttribute('data-lab-rec'), r.hits['/exp/status/live_vs_swap'] - at.n], ['', null, 1]);
    at = { n: -1 };
    r = await midReset('model_rollout', 0, '/indexer/status', at);
    eq('실험 24 재생 도중 장면을 처음으로 되돌리면 결과 칸이 비고 기록 표시가 없고 상태 읽기가 6번 안에 멈춘다', [r.out.innerHTML, r.out.getAttribute('data-lab-rec'), r.hits['/indexer/status'] - at.n <= 6], ['', null, true]);

    // ---- 기록과 다른 순서: 안내 없이 그 단추를 기록한 화면이 나오고 장면이 그 단추의 장면으로 간다 ----
    k.resetScenes();
    r = await run('live_vs_swap', 1);
    eq('실험 15 둘째 단추를 첫째보다 먼저 누르면 기록한 화면이 끝까지 나오고 장면은 run2', [r.out.getAttribute('data-lab-rec'), r.out.innerHTML.includes(NOTE), r.out.ids['lvs-msg'].textContent, r.charts[r.charts.length - 1].series.length, k.rec.scene('exp15'), r.slept <= 30000], ['1', false, '끝났습니다. 부하는 껐습니다', run2.t.length, 'run2', true]);
    r = await run('write_read_split', 1);
    eq('실험 17 끄기를 켜기보다 먼저 누르면 기록한 화면이 나오고 장면은 off', [r.out.getAttribute('data-lab-rec'), r.out.innerHTML.includes(`쓴 문서 ${stopBody.stream.written}건, 주기 ${stopBody.cycle.runs}번 실행`), k.rec.scene('exp17')], ['1', true, 'off']);
    k.resetScenes();
    r = await run('model_rollout', 0);
    eq('실험 24 틀린 순서를 처음 장면에서 바로 누르면 진행이 처음부터 끝까지 재생되고 장면은 rollout-wrong', [r.hits['/indexer/status'], r.out.ids['mr-msg'].textContent, r.out.ids['mr-steps'].innerHTML.includes(String(res24.recall_after_wrong_switch)), k.rec.scene('idx'), r.slept <= 30000], [done24 + 1, `끝났습니다. ${res24.from} → ${res24.to}`, true, 'rollout-wrong', true]);
    k.resetScenes();
    r = await run('model_rollout', 1);
    eq('실험 24 맞는 순서를 틀린 순서보다 먼저 눌러도 기록한 화면이 나오고 장면은 rollout-right', [r.out.getAttribute('data-lab-rec'), r.out.ids['mr-msg'].textContent, k.rec.scene('idx')], ['1', `끝났습니다. ${res24b.from} → ${res24b.to}`, 'rollout-right']);
    r = await run('live_vs_swap', 0);
    k.resetScenes();
    eq('누르기 전으로 되돌린 뒤에는 처음 장면(exp15 idle, exp17 idle, idx base)이다', [k.rec.scene('exp15'), k.rec.scene('exp17'), k.rec.scene('idx')], ['idle', 'idle', 'base']);
    r = await run('live_vs_swap', 0);
    eq('되돌린 뒤 첫째 단추를 누르면 기록한 화면이 나온다', [r.out.getAttribute('data-lab-rec'), r.out.ids['lvs-msg'].textContent, k.rec.scene('exp15')], ['1', '끝났습니다. 부하는 껐습니다', 'run1']);

    // ---- 예측 칸의 저장 키 ----
    eq('예측 칸이 카드마다 하나씩 만들어졌다', guesses.length, 24);
    guesses[0].input.value = '무엇이 변할지'; guesses[0].input.handlers.change();
    guesses[14].input.value = '그래프'; guesses[14].input.handlers.change();
    eq('예측 칸은 브라우저에만 저장하고 저장 키에 랩 이름을 붙인다', [Object.keys(ls).sort(), ls['lab:search:guess:analyze_inverted']], [['lab:search:guess:analyze_inverted', 'lab:search:guess:live_vs_swap'], '무엇이 변할지']);
  });
  if (A.ctl) eq('GET /ctl 은 A 파일의 ctl', J(k, 'GET', '/ctl'), A.ctl);
  else console.log('   - A 파일에 ctl 칸이 아직 없어 /ctl 은 건너뜀');
  const lo = A.series['load.off'];
  if (lo) {
    const lr = J(k, 'GET', '/load/series?since=600');
    eq('/load/series 는 load 장면(off)의 기록: 점 수, running, qps, stats', [lr.series.length, lr.running, lr.qps, lr.stats], [lo.t.length, lo.running, lo.qps, lo.stats]);
  }
  tail = tail.then(() => clearGlobals());
}

tail.then(() => {
console.log(`\n${fail === 0 ? `✓ 전부 통과 (${pass}건)` : `✗ ${fail}건 실패 / ${pass + fail}건`}`);
process.exit(fail === 0 ? 0 : 1);
});
