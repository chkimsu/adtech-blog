#!/usr/bin/env node
// 검색 랩의 기록 파일 두 개(js/lab-rec-search.js, js/lab-rec-search-b.js) 시험. 조립 도구가 만든 파일이 약속한 모양과 규칙을 지키는지 본다.
// 두 파일은 조립 도구가 쓰고 손으로 고치지 않는다. 다시 조립하면 이 시험이 새 파일을 같은 규칙으로 본다.
// 파일이 아직 없으면 파일 시험은 건너뛰고 통과한다. 규칙 시험은 이 파일 안의 지어낸 작은 기록으로 규칙마다 일부러 어긋나게 해서 걸리는지 본다.
//
//   node scripts/test-lab-rec-search.js [A 파일] [B 파일]      다른 파일을 보려면 경로를 인자로 준다
const fs = require('fs'), path = require('path'), vm = require('vm');
const S = require('../js/lab-sim-search.js');
const fileA = path.resolve(process.argv[2] || path.join(__dirname, '..', 'js', 'lab-rec-search.js'));
const fileB = path.resolve(process.argv[3] || path.join(__dirname, '..', 'js', 'lab-rec-search-b.js'));

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  cond ? pass++ : fail++;
  console.log(`   ${cond ? '✓' : '✗'} ${name}${cond ? '' : `\n       ${detail === undefined ? '' : JSON.stringify(detail)}`}`);
}

const own = (o, k) => !!o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const isNum = (x) => typeof x === 'number' && Number.isFinite(x);
const MAX_FRAMES = 12;
const CUTS = [0, 3, 11, 30], ACTIVES = [1, 0];

// 브라우저의 canon 과 같은 글자: 키를 안쪽까지 정렬하고 공백 없이 적는다
function canon(x) {
  if (Array.isArray(x)) return '[' + x.map(canon).join(',') + ']';
  if (x && typeof x === 'object') return '{' + Object.keys(x).sort().map((k) => JSON.stringify(k) + ':' + canon(x[k])).join(',') + '}';
  return JSON.stringify(x);
}

// 공개한 후보군 값으로 /candidates 의 결과를 다시 계산한다. 엔진(js/lab-sim-search.js)의 함수를 불러 쓰므로 반올림도 서버와 같다.
// [최종 [id, 점수] 목록, 통과 수, 빠진 수, RRF 수]
function recompute(bm25, knn, cut, active) {
  const r = S.retrieve(bm25, knn, cut, active, 10);
  return [r.final.map((d) => [d.id, d.score]), r.kept.length, r.dropped.length, r.fused.length];
}

// 규칙마다 걸린 것을 {rule, msg} 로 모은다. 걸린 글자는 담지 않고 위치만 적는다
function validate(A, B) {
  const bad = [];
  const add = (rule, msg) => bad.push({ rule, msg });
  const isDay = (x) => /^\d{4}-\d{2}-\d{2}$/.test(String(x)) && (() => { const d = new Date(x + 'T00:00:00Z'); return !isNaN(d) && d.toISOString().slice(0, 10) === x; })();
  // 모양
  if (!isObj(A) || !isDay(A.recorded_at) || !isObj(A.lab) || !isObj(A.topics) || !isObj(A.frag) || !isObj(A.ctl) || !Array.isArray(A.items) || !isObj(A.series)) add('shape', 'A 의 최상위 칸이 모자라다');
  if (!isObj(B) || !isDay(B.recorded_at) || !isObj(B.lab) || !Array.isArray(B.items) || !isObj(B.series) || !isObj(B.cands)) add('shape', 'B 의 최상위 칸이 모자라다');
  if (bad.length) return bad;
  // 주제와 frag
  const topics = A.topics;
  Object.keys(topics).forEach((t) => {
    if (!Array.isArray(topics[t]) || !topics[t].length || !topics[t].every((s) => typeof s === 'string')) add('topics', `${t}: 장면 이름 배열이 아니다`);
    if (!isObj(A.frag[t])) return add('frag', `${t}: frag 가 없다`);
    topics[t].forEach((s) => { if (!isObj(A.frag[t][s])) add('frag', `${t}/${s}: frag 가 없다`); });
    Object.keys(A.frag[t]).forEach((s) => { if (topics[t].indexOf(s) < 0) add('frag', `${t}/${s}: topics 에 없는 장면의 frag`); });
  });
  Object.keys(A.frag).forEach((t) => { if (!own(topics, t)) add('frag', `${t}: topics 에 없는 주제의 frag`); });
  // 항목
  const answer = (x) => !!x && Number.isSafeInteger(x.status) && own(x, 'body');
  const checkItem = (it, i, file, withScene) => {
    const where = `${file}.items[${i}]`;
    if (!it || typeof it.m !== 'string' || typeof it.p !== 'string' || it.p[0] !== '/') return add('items', `${where}: m 이나 p 가 틀렸다`);
    if (Array.isArray(it.frames)) {
      if (!it.frames.length || !it.frames.every(answer)) add('items', `${where}: frames 의 원소가 status, body 를 갖추지 않았다`);
      if (it.frames.length > MAX_FRAMES) add('frames', `${where}: frames 가 ${it.frames.length}개(최대 ${MAX_FRAMES})`);
      if (own(it, 'status') || own(it, 'body')) add('items', `${where}: frames 와 status, body 가 함께 있다`);
    } else if (!answer(it)) add('items', `${where}: status 나 body 가 없다`);
    if (own(it, 'q')) {
      let c = null;
      try { c = canon(JSON.parse(it.q)); } catch (e) { c = null; }
      if (typeof it.q !== 'string' || c !== it.q) add('q', `${where}: q 가 키를 정렬한 JSON 글자가 아니다`);
    }
    const has = own(it, 'sc') || own(it, 'at') || own(it, 'to');
    if (withScene && !own(it, 'sc') && (own(it, 'at') || own(it, 'to'))) add('scene', `${where}: A 의 항목에 at, to 만 있고 sc 가 없다`);
    if (!withScene && has) add('scene', `${where}: B 의 항목에 장면 칸이 있다`);
    if (has && withScene && own(it, 'sc')) {
      const list = typeof it.sc === 'string' && own(topics, it.sc) ? topics[it.sc] : null;
      if (!list || !['at', 'to'].every((k) => !own(it, k) || list.indexOf(it[k]) >= 0)) add('scene', `${where}: sc, at, to 가 topics 와 맞지 않다`);
    }
  };
  A.items.forEach((it, i) => checkItem(it, i, 'A', true));
  B.items.forEach((it, i) => checkItem(it, i, 'B', false));
  // 시계열
  Object.keys(B.series).forEach((n) => { if (own(A.series, n)) add('series', `${n}: 두 파일의 series 이름이 겹친다`); });
  const colOk = (s) => isObj(s) && ['t', 'n', 'p50', 'p99', 'err'].every((k) => Array.isArray(s[k]) && s[k].length === s.t.length) && Array.isArray(s.marks);
  Object.keys(A.series).forEach((n) => {
    const v = A.series[n];
    if (n === 'load.exp15' || n === 'load.exp17') {
      if (!isObj(v) || !Object.keys(v).length) return add('series', `${n}: 장면별 시계열이 아니다`);
      Object.keys(v).forEach((sc) => {
        if (!colOk(v[sc])) add('series', `${n}.${sc}: 열의 길이가 다르다`);
        else if (!Array.isArray(v[sc].upto) || !v[sc].upto.every(isNum)) add('upto', `${n}.${sc}: upto 가 숫자 배열이 아니다`);
      });
    } else if (!colOk(v)) add('series', `${n}: 열의 길이가 다르다`);
  });
  // 부하 주제의 장면은 off, on, marked, stopped 순이다. 켠 뒤(on)의 그래프에는 표시선이 없고 표시선을 찍은 뒤(marked)부터 보인다
  const ld = topics.load;
  if (Array.isArray(ld) && ld.indexOf('on') >= 0) {
    if (ld[ld.indexOf('on') + 1] !== 'marked') add('loadscene', 'load 장면 목록에서 on 다음이 marked 가 아니다');
    const son = A.series['load.on'], smk = A.series['load.marked'];
    if (!colOk(son) || son.marks.length) add('loadscene', 'load.on 시계열이 없거나 표시가 있다');
    if (!colOk(smk) || smk.marks.length < 1) add('loadscene', 'load.marked 시계열이 없거나 표시가 없다');
  }
  // 실험 15, 17 의 시계열은 그 실험 구간만 담는다: 이웃한 두 점 사이가 5초 넘게 비지 않고, 표시선은 첫 점보다 5초 넘게 앞서지 않는다
  ['load.exp15', 'load.exp17'].forEach((n) => {
    const v = A.series[n];
    if (!isObj(v)) return;
    Object.keys(v).forEach((sc) => {
      const c = v[sc];
      if (!colOk(c) || !c.t.length) return;
      for (let i = 1; i < c.t.length; i++) if (c.t[i] - c.t[i - 1] > 5) { add('loadspan', `${n}.${sc}: 점 사이가 5초 넘게 비었다`); break; }
      if (c.marks.some((m) => !m || !isNum(m.t) || m.t < c.t[0] - 5)) add('loadspan', `${n}.${sc}: 표시선이 첫 점보다 5초 넘게 앞선다`);
    });
  });
  const lat = B.series['rt.lat'];
  if (lat !== undefined) {
    const rowsOk = isObj(lat) && Array.isArray(lat.rows) && lat.rows.length === lat.n && Array.isArray(lat.q) && lat.q.length === lat.n
      && lat.rows.every((r) => Array.isArray(r) && r.length === 6 && r.every(isNum)) && Array.isArray(lat.cand) && lat.cand.every(isNum);
    if (!rowsOk) add('series', 'rt.lat: n, q, rows, cand 의 길이나 값이 맞지 않다');
  }
  // 후보군
  Object.keys(B.cands).forEach((q, qi) => {
    const c = B.cands[q], where = `B.cands[${qi}]`;
    const listOk = (l, score) => Array.isArray(l) && l.length > 0 && l.every((d) => d && typeof d.id === 'string' && (!score || isNum(d.score)));
    if (!listOk(c.bm25, true) || !listOk(c.knn, false) || !Array.isArray(c.stages) || !isObj(c.check)) return add('cands', `${where}: bm25, knn, stages, check 가 모자라다`);
    for (let i = 1; i < c.bm25.length; i++) if (c.bm25[i].score > c.bm25[i - 1].score) { add('cands', `${where}: bm25 점수가 내림차순이 아니다`); break; }
    const keys = [];
    CUTS.forEach((cut) => ACTIVES.forEach((a) => keys.push(`${cut}:${a}`)));
    if (keys.some((k) => !own(c.check, k)) || Object.keys(c.check).length !== keys.length) return add('cands', `${where}: check 가 컷 4 x 활성 2 = 8칸이 아니다`);
    const st = {};
    c.stages.forEach((s) => { st[s.name] = s; });
    keys.forEach((k) => {
      const ch = c.check[k];
      if (!Array.isArray(ch.final) || ch.final.length > 10 || !ch.final.every((p) => Array.isArray(p) && p.length === 2 && typeof p[0] === 'string' && isNum(p[1]))) return add('cands', `${where}.check[${k}]: final 이 [id, 점수] 10건 이하가 아니다`);
      for (let i = 1; i < ch.final.length; i++) {
        const a = ch.final[i - 1], b = ch.final[i];
        if (b[1] > a[1] || (b[1] === a[1] && a[0] > b[0])) { add('cands', `${where}.check[${k}]: final 이 점수 내림차순, 같으면 id 오름차순이 아니다`); break; }
      }
      if (c.exact === false) return;
      const [cut, act] = k.split(':').map(Number);
      const [final, kept, dropped, nr] = recompute(c.bm25, c.knn, cut, act === 1);
      const same = final.length === ch.final.length && final.every((p, i) => p[0] === ch.final[i][0] && p[1] === ch.final[i][1]);
      if (!same || kept !== ch.kept || dropped !== ch.dropped) add('answer', `${where}.check[${k}]: 공개한 값으로 다시 계산한 결과와 다르다`);
      if (own(st, 'rrf') && st.rrf.out !== nr) add('answer', `${where}: rrf 단계의 수가 다시 계산한 값과 다르다`);
    });
  });
  // 시계 값과 기록한 기계의 흔적
  // 질의 콘솔(/console) 응답의 집계 값(sum, avg, min, max, value)은 시계 값이 아니라 집계 결과라 이 꼴이어도 싣는다
  const epoch = [];
  const aggregate = /\.aggregations(\.[^.]+)*\.(sum|avg|min|max|value)$/;
  const walk = (v, p, console_) => {
    if (Array.isArray(v)) v.forEach((x, i) => walk(x, p + `[${i}]`, console_));
    else if (v && typeof v === 'object') {
      const here = /^[AB]\.items\[\d+\]$/.test(p) ? typeof v.p === 'string' && v.p.split('?')[0] === '/console' : console_;
      Object.keys(v).forEach((k) => walk(v[k], p + '.' + k, here));
    } else if (typeof v === 'number' && v >= 1e9 && v < 2.5e9 && !(console_ && aggregate.test(p))) epoch.push(p);
  };
  walk(A, 'A', false); walk(B, 'B', false);
  if (epoch.length) add('epoch', `시계 값 꼴 숫자 ${epoch.length}곳(처음 ${epoch[0]})`);
  const traces = [
    ['/Us' + 'ers/', '/Us' + 'ers/'], ['/ho' + 'me/', '/ho' + 'me/'], ['local' + 'host', 'local' + 'host'],
  ];
  const ip = /(?<![\d.])\d{1,3}(?:\.\d{1,3}){3}(?![\d.])/, nodeId = /(?<![A-Za-z0-9_-])(?=[A-Za-z0-9_-]*[a-z])(?=[A-Za-z0-9_-]*[A-Z])[A-Za-z0-9_-]{22}(?![A-Za-z0-9_-])/;
  const hit = [];
  const walkStr = (v, p) => {
    if (Array.isArray(v)) v.forEach((x, i) => walkStr(x, p + `[${i}]`));
    else if (v && typeof v === 'object') Object.keys(v).forEach((k) => walkStr(v[k], p + '.' + k));
    else if (typeof v === 'string') {
      if (traces.some(([s]) => v.indexOf(s) >= 0) || ip.test(v) || nodeId.test(v)) hit.push(p);
    }
  };
  walkStr(A, 'A'); walkStr(B, 'B');
  if (hit.length) add('trace', `기록한 기계의 흔적 꼴 글자 ${hit.length}곳(처음 ${hit[0]})`);
  return bad;
}

// ---- 규칙 시험: 지어낸 작은 기록 ----
function fakeRecord() {
  const doc = (id, g, st, req, bid, clk, score) => ({ id, title: 't-' + id, category: 'c', status: st, group_cnt: g, req_cnt: req, median_bid: bid, click_factor: clk, score });
  const bm25 = [doc('d1', 40, 'active', 500, 20, 1.5, 12.5), doc('d2', 5, 'paused', 80, 12, 1.0, 10.1), doc('d3', 12, 'active', 300, 33, 2.0, 8.7), doc('d4', 1, 'active', 10, 5, 0.5, 4.2)];
  const knn = [doc('d3', 12, 'active', 300, 33, 2.0), doc('d5', 31, 'active', 90, 18, 1.2), doc('d1', 40, 'active', 500, 20, 1.5)].map((d) => { const x = Object.assign({}, d); delete x.score; return x; });
  const check = {};
  CUTS.forEach((cut) => ACTIVES.forEach((a) => {
    const [final, kept, dropped] = recompute(bm25, knn, cut, a === 1);
    check[`${cut}:${a}`] = { final, kept, dropped };
  }));
  const [, , , nr] = recompute(bm25, knn, 0, false);
  const col = (n) => ({ t: Array.from({ length: n }, (_, i) => i), n: Array(n).fill(3), p50: Array(n).fill(4), p99: Array(n).fill(9), err: Array(n).fill(0), marks: [], running: false, qps: 0, stats: {} });
  const A = {
    recorded_at: '2026-12-14', lab: { docs: 100, queries: 1 },
    topics: { idx: ['base', 'batch'], load: ['off', 'on', 'marked'], exp15: ['idle', 'run1'] }, ctl: { group_cnt_cut: 11, rrf_k: 60, n_each: 100 },
    frag: { idx: { base: { docs: 100 }, batch: { docs: 100 } }, load: { off: { load: { running: false } }, on: { load: { running: true } }, marked: { load: { running: true } } }, exp15: { idle: {}, run1: {} } },
    items: [
      { m: 'GET', p: '/indexer/aliases', sc: 'idx', at: 'base', status: 200, body: { kw_read: ['kw_a'] } },
      { m: 'POST', p: '/indexer/build', q: '{"forcemerge":true}', sc: 'idx', at: 'base', to: 'batch', status: 202, body: { job: 'build' } },
      { m: 'GET', p: '/indexer/status', sc: 'idx', at: 'batch', frames: [{ status: 200, body: { job: { state: 'running' } } }, { status: 200, body: { job: { state: 'done' } } }] },
    ],
    series: { 'load.off': Object.assign(col(2), {}), 'load.on': col(3), 'load.marked': Object.assign(col(4), { marks: [{ t: 3, label: '표시' }] }), 'load.exp15': { run1: Object.assign(col(3), { upto: [0, 1, 2] }) } },
  };
  const B = {
    recorded_at: '2026-12-14', lab: { docs: 100, queries: 1 },
    items: [{ m: 'POST', p: '/exp/nori', status: 200, body: { ok: true } }],
    series: { 'rt.lat': { n: 2, q: ['a', 'b'], rows: [[10, 2, 3, 4, 1, 1], [11, 2, 3, 4, 1, 1]], cand: [1.5, 1.6] } },
    cands: { 'fake query': { bm25, knn, stages: [{ name: 'rrf', in: 7, out: nr, ms: 0.1 }, { name: 'cut', in: nr, out: check['11:1'].kept, ms: 0.1 }], total_ms: 5, dsl: {}, docs_total: 100, check } },
  };
  return { A, B };
}
const clone = (x) => JSON.parse(JSON.stringify(x));

console.log('규칙 시험 — 지어낸 작은 기록');
{
  const base = fakeRecord();
  const ruleSet = (A, B) => Array.from(new Set(validate(A, B).map((b) => b.rule))).sort();
  ok('어긋남이 없는 지어낸 기록은 규칙 위반이 0건', validate(base.A, base.B).length === 0, validate(base.A, base.B));
  const cases = [
    ['frag 가 빠지면 frag 규칙', 'frag', (A) => { delete A.frag.idx.batch; }],
    ['topics 에 없는 장면을 쓰면 scene 규칙', 'scene', (A) => { A.items[0].at = 'nowhere'; }],
    ['sc 없이 at 만 있는 A 항목은 scene 규칙', 'scene', (A) => { delete A.items[0].sc; }],
    ['frames 가 13개면 frames 규칙', 'frames', (A) => { const f = A.items[2].frames; while (f.length < 13) f.push(clone(f[0])); }],
    ['frames 와 status 가 함께 있으면 items 규칙', 'items', (A) => { A.items[2].status = 200; }],
    ['q 가 키를 정렬하지 않으면 q 규칙', 'q', (A) => { A.items[1].q = '{"b":1,"a":2}'; }],
    ['열의 길이가 다르면 series 규칙', 'series', (A) => { A.series['load.off'].p99.pop(); }],
    ['upto 가 없으면 upto 규칙', 'upto', (A) => { delete A.series['load.exp15'].run1.upto; }],
    ['시계 값 꼴 숫자가 남으면 epoch 규칙', 'epoch', (A) => { A.items[0].body.clock = 1794041460; }],
    ['기록한 기계의 흔적이 있으면 trace 규칙', 'trace', (A) => { A.items[0].body.where = '/Us' + 'ers/x/y'; }],
    ['IPv4 꼴이 있으면 trace 규칙', 'trace', (A) => { A.items[0].body.where = '10.' + '1.2.3'; }],
    ['22자 노드 id 꼴이 있으면 trace 규칙', 'trace', (A) => { A.items[0].body.where = 'AbCdEfGhIj' + 'KlMnOpQrSt' + 'Uv'; }],
    ['load 장면 목록에서 on 다음이 marked 가 아니면 loadscene 규칙', 'loadscene', (A) => { A.topics.load = ['off', 'marked', 'on']; }],
    ['load.on 에 표시가 있으면 loadscene 규칙', 'loadscene', (A) => { A.series['load.on'].marks.push({ t: 1, label: '표시' }); }],
    ['load.marked 에 표시가 없으면 loadscene 규칙', 'loadscene', (A) => { A.series['load.marked'].marks = []; }],
    ['실험 15 시계열에 5초 넘게 빈 곳이 있으면 loadspan 규칙', 'loadspan', (A) => { A.series['load.exp15'].run1.t[2] = 20; }],
    ['실험 15 시계열의 표시선이 첫 점보다 5초 넘게 앞서면 loadspan 규칙', 'loadspan', (A) => { A.series['load.exp15'].run1.t = [10, 11, 12]; A.series['load.exp15'].run1.marks = [{ t: 2, label: '표시' }]; }],
    ['ctl 이 객체가 아니면 shape 규칙', 'shape', (A) => { A.ctl = null; }],
    ['recorded_at 이 날짜가 아니면 shape 규칙', 'shape', (A) => { A.recorded_at = '2026-13-40'; }],
  ];
  cases.forEach(([name, rule, mut]) => {
    const r = clone(base);
    mut(r.A, r.B);
    ok(name, ruleSet(r.A, r.B).indexOf(rule) >= 0, ruleSet(r.A, r.B));
  });
  const casesB = [
    ['두 파일의 series 이름이 겹치면 series 규칙', 'series', (A, B) => { B.series['load.off'] = clone(A.series['load.off']); }],
    ['rt.lat 의 줄 수가 n 과 다르면 series 규칙', 'series', (A, B) => { B.series['rt.lat'].rows.pop(); }],
    ['B 의 항목에 장면 칸이 있으면 scene 규칙', 'scene', (A, B) => { B.items[0].sc = 'idx'; }],
    ['check 가 8칸이 아니면 cands 규칙', 'cands', (A, B) => { delete B.cands['fake query'].check['0:0']; }],
    ['final 의 점수가 틀리면 answer 규칙', 'answer', (A, B) => { B.cands['fake query'].check['11:1'].final[0][1] += 0.05; }],
    ['통과 수가 틀리면 answer 규칙', 'answer', (A, B) => { B.cands['fake query'].check['3:0'].kept += 1; }],
    ['exact=false 로 표시한 질의는 다시 계산하지 않는다(answer 규칙에 걸리지 않음)', null, (A, B) => { B.cands['fake query'].exact = false; B.cands['fake query'].check['3:0'].kept += 1; }],
  ];
  casesB.forEach(([name, rule, mut]) => {
    const r = clone(base);
    mut(r.A, r.B);
    const got = ruleSet(r.A, r.B);
    ok(name, rule === null ? got.indexOf('answer') < 0 : got.indexOf(rule) >= 0, got);
  });
  const agg = (p, key) => { const r = clone(base); r.B.items.push({ m: 'POST', p: p, status: 200, body: { aggregations: { price: { [key]: 1234567890 } } } }); return ruleSet(r.A, r.B); };
  ok('질의 콘솔 응답의 집계 값은 시계 값 꼴이어도 epoch 규칙에 걸리지 않는다', agg('/console', 'sum').indexOf('epoch') < 0, agg('/console', 'sum'));
  ok('콘솔이 아닌 응답의 같은 숫자는 epoch 규칙에 걸린다', agg('/exp/nori', 'sum').indexOf('epoch') >= 0);
  ok('콘솔 응답이라도 집계 칸이 아닌 시계 값 꼴은 epoch 규칙에 걸린다', agg('/console', 'stamp').indexOf('epoch') >= 0);
}

console.log('기록 파일 — 있을 때만');
if (!fs.existsSync(fileA) || !fs.existsSync(fileB)) console.log('   - 기록 파일이 아직 없어 건너뜀');
else {
  const textA = fs.readFileSync(fileA, 'utf8'), textB = fs.readFileSync(fileB, 'utf8');
  const A = require(fileA), B = require(fileB);
  const boxA = {}; boxA.self = boxA; vm.runInNewContext(textA, boxA);
  const boxB = {}; boxB.self = boxB; vm.runInNewContext(textB, boxB);
  ok('UMD: node 의 require 와 브라우저 전역 LAB_REC_SEARCH 가 같은 값', JSON.stringify(boxA.LAB_REC_SEARCH) === JSON.stringify(A));
  ok('UMD: node 의 require 와 브라우저 전역 LAB_REC_SEARCH_B 가 같은 값', JSON.stringify(boxB.LAB_REC_SEARCH_B) === JSON.stringify(B));
  const bad = validate(A, B);
  ok('두 파일이 모든 규칙을 지킨다', bad.length === 0, bad.slice(0, 8));
  ok('파일 글자에 기록한 기계의 흔적이 없다', ['/Us' + 'ers/', '/ho' + 'me/', 'local' + 'host'].filter((s) => textA.indexOf(s) >= 0 || textB.indexOf(s) >= 0).length === 0);
  console.log(`   (A 항목 ${A.items.length}건, B 항목 ${B.items.length}건, 질의 ${Object.keys(B.cands).length}개)`);
}

console.log(`\n${fail === 0 ? `✓ 전부 통과 (${pass}건)` : `✗ ${fail}건 실패 / ${pass + fail}건`}`);
process.exit(fail === 0 ? 0 : 1);
