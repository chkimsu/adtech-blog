#!/usr/bin/env node
// 백엔드 대역(js/lab-backend.js)의 시험. DOM 이 없어도 돈다.
//
//   node scripts/test-lab-backend.js
const B = require('../js/lab-backend.js'), S = require('../js/lab-sim-pipeline.js'), SEED = require('../js/lab-seed-pipeline.js');

let pass = 0, fail = 0;
function eq(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  ok ? pass++ : fail++;
  if (!ok) console.log(`✗ ${name}\n    기대 ${JSON.stringify(want)}\n    실제 ${JSON.stringify(got)}`);
}

const store = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; }, m }; };
const clock = (t) => { const c = () => c.t; c.t = t; return c; };
const mk = (st, w) => B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: st, wall: w });
const J = (b, m, u, body) => JSON.parse(b.request(m, u, body ? JSON.stringify(body) : null).text);
const EX = { count: 16 };   // 「예제 한 벌」의 건수

let st = store(), w = clock(1000), a = mk(st, w);
eq('랩 경로만 맡는다(owns는 this를 쓰지 않는다)', ['/state', '/features/f39/m09?x=1', 'lab-pipeline-glossary.html', 'css/lab-shell.css', '//cdn.example/x.js', 'https://example.com/state'].map(a.owns), [true, true, false, false, false, false]);
eq('출처 머리', a.request('GET', '/health', null).headers['X-Lab-Source'], 'sim');

J(a, 'POST', '/scenario/sample'); w.t += 3;
const b = mk(st, w);                                          // 페이지를 옮긴 것과 같다
eq('보류 중이던 이벤트가 옮긴 페이지에서 적용되어 있다', J(b, 'GET', '/check/sample').ok, true);

st = store(); w = clock(1000); const t1 = mk(st, w), t2 = mk(st, w);
eq('탭 1의 처음 값', J(t1, 'GET', '/state').kafka.end_total, 5110);
J(t2, 'POST', '/scenario/sample'); w.t += 2.5;
const seen = J(t1, 'GET', '/state').kafka;
eq('탭 2에서 누른 것이 탭 1에 보인다', [seen.end_total, seen.lag_total], [5110 + EX.count, 0]);

const before = t1.info().now; w.t += 3600; J(t1, 'GET', '/health');
eq('오래 자리를 비워도 시계는 10초만 간다', Math.round(t1.info().now - before), 10);

st = store(); st.setItem('lab:pipeline:state', 'not json'); st.setItem('lab:pipeline:meta', JSON.stringify({ v: S.VERSION, rev: 7, wall: 1, clock: 1 }));
eq('저장이 깨졌으면 처음 상태', J(mk(st, clock(5)), 'GET', '/features?limit=1').pair_count, 358);
const bad = store(); bad.setItem = () => { throw new Error('quota'); };
const nb = mk(bad, clock(5));
eq('저장이 막혀도 답한다', [J(nb, 'GET', '/health').ok, nb.info().storageOk], [true, false]);

const u = a.request('GET', '/model/info', null);
eq('모르는 경로는 501이고 적어 둔다', [u.status, JSON.parse(u.text).error, a.info().unhandled], [501, 'lab_route_not_ready', ['/model/info']]);
a.reset();
eq('되돌리면 처음 상태이고 회차도 1부터', [J(a, 'GET', '/features?limit=1').pair_count, J(a, 'POST', '/scenario/sample').run], [358, 1]);

st = store(); w = clock(1000);
const first = mk(st, w); J(first, 'POST', '/scenario/sample'); w.t += 3; J(first, 'GET', '/state');
const meta = JSON.parse(st.getItem('lab:pipeline:meta'));
st.setItem('lab:pipeline:meta', JSON.stringify(Object.assign({}, meta, { rev: meta.rev - 1 })));   // 메타가 한 발 늦은 순간
eq('저장된 상태의 번호가 메타보다 앞서도 버리지 않는다', J(mk(st, w), 'GET', '/check/sample').ok, true);
let probes = 0; const counted = store(), set0 = counted.setItem; counted.setItem = (k, v) => { if (k === 'lab:probe') probes++; return set0(k, v); };
const cb = mk(counted, clock(5)); J(cb, 'GET', '/state'); J(cb, 'GET', '/state'); cb.reset(); J(cb, 'GET', '/state');
eq('저장 시험은 대역을 만들 때 한 번', probes, 1);

// ---- 여기부터는 추가 시험이다. 위 흐름과 저장소를 나누지 않고 새로 만든다 ----

{
  // 한글 id 는 퍼센트 인코딩된 경로로도 같은 사용자를 찾는다
  const s = store(), c = clock(2000), k = mk(s, c);
  const ev = (action) => JSON.stringify({ user_id: '가나다', video_id: 'm01', action: action });
  eq('한글 id 이벤트를 받는다', [k.request('POST', '/events', ev('START')).status, k.request('POST', '/events', ev('PLAY')).status], [200, 200]);
  c.t += 3;
  const f = J(k, 'GET', `/features/${encodeURIComponent('가나다')}/m01`);
  eq('인코딩된 한글 경로로 읽는다', [f.exists, f.key.includes('가나다')], [true, true]);
  eq('query 값도 푼다', J(k, 'GET', '/features?limit=%31').pairs.length, 1);
  eq('깨진 퍼센트 열 경로는 던지지 않는다', typeof k.request('GET', '/features/%E0%A4%A/m01', null).status, 'number');
  eq('깨진 퍼센트 열 query 는 던지지 않는다', typeof k.request('GET', '/features?limit=%E0%A4%A', null).status, 'number');
}

{
  // JSON 이 아닌 본문
  const k = mk(store(), clock(10)), r = k.request('POST', '/events', '{not json');
  eq('JSON 이 아닌 본문은 400', [r.status, JSON.parse(r.text), r.headers['X-Lab-Source']], [400, { error: 'lab_bad_json' }, 'none']);
}

{
  // 대역이 본문의 UTF-8 바이트 수를 content-length 로 채워 엔진에 넘긴다. 한글 400자는 글자 수로는 1KB 아래, 바이트로는 위다
  const k = mk(store(), clock(10)); J(k, 'POST', '/ctl/api', { max_body_kb: 1 });
  eq('대역이 채운 content-length 로 413', ['x'.repeat(3000), '가'.repeat(400)].map((s) => k.request('POST', '/events/batch', JSON.stringify({ lines: s })).status), [413, 413]);
}

{
  // 저장된 버전이 다르면 처음 상태
  const s = store(), c = clock(10), k = mk(s, c);
  J(k, 'POST', '/scenario/sample');
  const meta = JSON.parse(s.getItem('lab:pipeline:meta')); meta.v = S.VERSION + 1;
  s.setItem('lab:pipeline:meta', JSON.stringify(meta));
  eq('버전이 다르면 저장을 버린다', J(mk(s, c), 'GET', '/state').kafka.end_total, 5110);
}

{
  // 답은 사본이다
  const k = mk(store(), clock(10));
  k.request('GET', '/nope', null);
  k.info().unhandled.push('/x');
  eq('info 는 사본을 돌려준다', k.info().unhandled, ['/nope']);
}

{
  // 저장 순서: state 를 meta 보다 먼저 쓴다
  const s = store(), order = [], set = s.setItem;
  s.setItem = (key, v) => { order.push(key); set(key, v); };
  const k = mk(s, clock(10));
  J(k, 'POST', '/scenario/sample');
  eq('state 를 meta 보다 먼저 쓴다', order.slice(-2), ['lab:pipeline:state', 'lab:pipeline:meta']);
}

{
  // 한 탭에서 되돌린 것을 다른 탭이 되살리지 않는다(회차가 뒤로 가지 않는다)
  const s = store(), c = clock(3000), ta = mk(s, c), tb = mk(s, c);
  J(ta, 'POST', '/scenario/sample'); c.t += 3; J(ta, 'GET', '/health');
  const dirty = J(ta, 'GET', '/state').kafka.end_total;
  tb.reset();
  for (let i = 0, n = ta.info().rev; i < n; i++) J(tb, 'GET', '/features/a1/c1');   // 옛 방식이면 회차가 같아지는 만큼
  eq('탭 B에서 되돌리기 전의 값', dirty, 5110 + EX.count);
  eq('되돌린 상태가 탭 A에 보인다', [J(ta, 'GET', '/state').kafka.end_total, J(ta, 'GET', '/check/sample').ok], [5110, false]);
  J(ta, 'GET', '/features/a1/c1');
  eq('탭 A의 다음 요청이 옛 상태를 되살리지 않는다', J(tb, 'GET', '/state').kafka.end_total, 5110);
}

{
  // API 상자가 센 요청은 저장되는 상태에 들어가 페이지를 옮기거나 다른 탭에서도 이어지고, 되돌리면 0건이다
  const s = store(), c = clock(4000), ta = mk(s, c), tb = mk(s, c);
  J(ta, 'POST', '/events', { user_id: 'a1', video_id: 'c1', action: 'PLAY' });
  J(ta, 'GET', '/features/a1/c1');
  const seen = J(tb, 'GET', '/state').api;
  eq('탭 A가 센 요청이 탭 B에 보인다', [seen.count, Object.keys(seen.by_path), seen.recent.map((x) => x.path)], [2, ['/events', '/features/{user_id}/{video_id}'], ['/features/a1/c1', '/events']]);
  eq('옮긴 페이지에서도 이어진다', J(mk(s, c), 'GET', '/state').api.count, 2);
  ta.request('POST', '/events', '{not json'); ta.request('GET', '/model/info', null);
  eq('JSON 이 아닌 본문과 맡지 않는 경로는 세지 않는다', J(tb, 'GET', '/state').api.count, 2);
  tb.reset();
  eq('되돌리면 두 탭 모두 0건', [J(tb, 'GET', '/state').api.count, J(ta, 'GET', '/state').api.count], [0, 0]);
}

{
  // 실험 페이지가 1초마다 부르는 폴백 경로는 저장된 상태를 다시 쓰지 않는다. 메타는 다시 써도 된다
  const s = store(), c = clock(6000), k = mk(s, c);
  J(k, 'POST', '/events', { user_id: 'f1', video_id: 'c1', action: 'PLAY' });
  c.t += 3; J(k, 'GET', '/state');   // 처리기가 이벤트를 다 읽게 둔다. 그 뒤로는 시계만 가서는 상태가 바뀌지 않는다
  const st0 = s.getItem('lab:pipeline:state'), rev0 = JSON.parse(s.getItem('lab:pipeline:meta')).rev;
  for (let i = 0; i < 5; i++) { c.t += 1; J(k, 'GET', '/fallback'); }
  eq('폴백 경로 다섯 번 뒤에도 저장된 상태 글자가 같다', s.getItem('lab:pipeline:state') === st0, true);
  eq('폴백 경로 다섯 번 뒤에도 저장된 rev 가 같다', JSON.parse(s.getItem('lab:pipeline:meta')).rev, rev0);
}

{
  // 페이지의 「되돌리기」가 부르는 reset 뒤에는 저장소 조회 페이지의 Redis 키 종류와 개수 표가 처음 상태로 돌아간다.
  // 저장소를 같이 쓰는 다른 탭도 처음 상태의 표를 본다
  const s = store(), c = clock(1000), k = mk(s, c), tab = mk(s, c);
  const fams = (x) => J(x, 'GET', '/inspect/redis/overview').families.map((f) => [f.pattern, f.store, f.count, f.example]);
  const count = (rows, p) => rows.find((r) => r[0] === p)[2];
  const f0 = fams(k);
  J(k, 'POST', '/scenario/sample'); c.t += 3;
  const f1 = fams(k);
  eq('예제를 보내면 시청 기록 키가 넷 늘고 보낸 횟수 키가 생긴다', [count(f1, 'feat:user:*') - count(f0, 'feat:user:*'), count(f1, 'meta:sample_runs')], [4, 1]);
  k.reset();
  eq('되돌리면 표의 개수와 예시 키가 처음 상태와 같다', fams(k), f0);
  eq('되돌린 뒤 다른 탭도 처음 상태의 표를 본다', fams(tab), f0);
}

// ---- 설정에서 정해지는 걸린 시간(cost_ms), 기다렸다 끝나는 요청(resume), 요청 머리 ----
// 엔진에는 아직 cost_ms 를 내는 경로가 없어서 가짜 엔진으로 본다
let vt = 0;   // 가짜 엔진의 가상 시계(초)
const fake = { VERSION: 1, create: () => ({ now: () => vt, rev: () => 0, advance: (s) => { vt += s; }, snapshot: () => ({}), produce: () => [],
  handle: (m, p, q, b, h) => p === '/slow' ? { status: 200, body: { client: (h || {})['x-client-id'] || null }, cost_ms: 200, headers: { 'Retry-After': '1' } }
    : p === '/later' ? { cost_ms: 3500, resume: () => ({ status: 200, body: { done: true } }) } : p === '/fast' ? { status: 200, body: {} } : null }) };
const fb = B.create({ lab: 'pipeline', engine: fake, seed: {}, storage: store(), wall: clock(1) });
const slow = fb.request('GET', '/slow', null, { 'X-Client-Id': 'c1' });
eq('설정에서 정해지는 시간은 머리로 나간다', [slow.headers['X-Lab-Cost-Ms'], JSON.parse(slow.text).client], ['200', 'c1']);
eq('엔진 답의 머리를 옮긴다', slow.headers['Retry-After'], '1');
eq('없으면 머리도 없다', 'X-Lab-Cost-Ms' in fb.request('GET', '/fast', null).headers, false);
const later = fb.request('POST', '/later', null), vt0 = vt, fin = later.pending.finish();
eq('기다렸다가 끝나는 요청', [later.pending.ms, fin.status, JSON.parse(fin.text).done], [3500, 200, true]);
eq('끝나면 가상 시계가 요청 때보다 cost_ms만큼 앞서 있다', vt - vt0, 3.5);
eq('두 번 불러도 한 번만 끝낸다', [later.pending.finish() === fin, vt - vt0], [true, 3.5]);

{
  // finish 가 시계를 보내는 셈: 요청 때보다 cost_ms 만큼만 앞서 있게 하고, 이미 간 만큼은 다시 보내지 않는다
  const c = clock(100), k = B.create({ lab: 'pipeline', engine: fake, seed: {}, storage: store(), wall: c });
  let v0 = vt, p = k.request('POST', '/later');
  c.t += 3.5; p.pending.finish();
  eq('기다리는 동안 실제 시간이 다 지났으면 더 보내지 않는다', vt - v0, 3.5);
  v0 = vt; p = k.request('POST', '/later');
  c.t += 2; k.request('GET', '/fast'); p.pending.finish();
  eq('다른 요청이 시계를 먼저 보냈으면 모자란 만큼만 보낸다', vt - v0, 3.5);
}

{
  // now 는 지금 요청이 온다면 가상 시계가 가 있을 자리다. 읽기만 하고 저장소에 쓰지 않는다
  const s = store(), c = clock(50), k = B.create({ lab: 'pipeline', engine: fake, seed: {}, storage: s, wall: c });
  let writes = 0; const set = s.setItem; s.setItem = (key, v) => { writes++; set(key, v); };
  const v0 = vt, n0 = k.now(); c.t += 2.5; const n1 = k.now();
  eq('now 는 마지막 요청 뒤 실제로 지난 시간만큼 앞서 있다', n1 - n0, 2.5);
  c.t += 3600;
  eq('now 도 한 번에 10초까지만 간다', k.now() - n0, 10);
  eq('now 는 저장소에 쓰지 않는다', writes, 0);
  eq('now 는 엔진 시계를 움직이지 않는다', vt, v0);
}

{
  // 4번 실험(POST /scenario/late)은 첫 세 건을 보내고 hold + 1.5초 뒤에 늦은 PAUSE 한 건을 보낸다. 늦은 한 건은 엔진 상태에 예약으로
  // 들어가 저장되므로, 기다리는 동안 다른 탭이 상태를 써서 이 탭의 엔진이 바뀌어도 지금 상태에 한 번만 들어간다
  const late = (x) => (J(x, 'GET', '/state').processor.stat || {}).late_dropped || 0;
  const end = (x) => J(x, 'GET', '/state').kafka.end_total;
  const nLate = (x) => (J(x, 'GET', '/state').api.by_path['/scenario/{name}'] || { n: 0 }).n;
  const two = () => { const s = store(), c = clock(7000), ta = mk(s, c), tb = mk(s, c); return { s: s, c: c, ta: ta, tb: tb, end0: end(ta), late0: late(ta) }; };
  const rev = (s) => JSON.parse(s.getItem('lab:pipeline:meta')).rev;

  // 다른 탭이 그 사이에 상태를 쓴 경우: B 가 /state 를 읽으면 시계가 가서 처리기가 첫 세 건을 읽고 저장 번호가 오른다
  let t = two();
  let p = t.ta.request('POST', '/scenario/late', null);
  eq('4번은 기다렸다 끝나는 요청이고 첫 세 건은 바로 들어간다', [typeof p.pending.finish, p.pending.ms, end(t.ta) - t.end0], ['function', 3500, 3]);
  const rev0 = rev(t.s);
  t.c.t += 1; J(t.tb, 'GET', '/state');
  eq('B 가 /state 를 읽어 저장 번호가 올랐다', rev(t.s) > rev0, true);
  t.c.t += 2.5;
  let fin = p.pending.finish(), body = JSON.parse(fin.text);
  eq('다른 탭이 상태를 쓴 뒤에 끝내도 답은 같다(기다린 초, 늦은 한 건의 자리)', [fin.status, fin.headers['X-Lab-Cost-Ms'], body.then.waited_sec, body.then.sent.map((x) => [x.event.action, x.key === body.user_id, Number.isInteger(x.offset)])],
     [200, '3500', 3.5, [['PAUSE', true, true]]]);
  eq('늦은 한 건이 지금 상태에 들어가 저장됐다(끝 오프셋 합 +4)', [end(t.ta) - t.end0, end(t.tb) - t.end0, JSON.parse(t.s.getItem('lab:pipeline:state')).parts.reduce((n, x) => n + x.base + x.log.length, 0) - t.end0], [4, 4, 4]);
  t.c.t += 3;
  eq('두 탭 모두 늦어서 버림이 1 늘고 끝 오프셋 합이 4 늘었다', [late(t.ta) - t.late0, late(t.tb) - t.late0, end(t.ta) - t.end0, end(t.tb) - t.end0], [1, 1, 4, 4]);
  eq('4번 요청은 끝날 때 지금 상태의 API 상자에 한 번 든다', [nLate(t.ta), nLate(t.tb)], [1, 1]);
  eq('끝낸 답을 다시 달라고 해도 같은 답이고 한 번 더 들어가지 않는다', [p.pending.finish() === fin, end(t.ta) - t.end0], [true, 4]);

  // B 가 예약 시각을 지나서 읽은 경우: B 의 시계가 늦은 한 건을 보내고, A 는 끝낼 때 다시 보내지 않는다
  t = two();
  p = t.ta.request('POST', '/scenario/late', null);
  t.c.t += 4;
  eq('다른 탭의 시계가 예약 시각을 지나면 그 탭이 늦은 한 건을 보낸다', end(t.tb) - t.end0, 4);
  fin = p.pending.finish(); body = JSON.parse(fin.text);
  t.c.t += 3;
  eq('그 뒤에 끝내면 다시 보내지 않고 보낸 자리를 답에 싣는다', [fin.status, body.then.sent.length, end(t.ta) - t.end0, end(t.tb) - t.end0, late(t.ta) - t.late0, late(t.tb) - t.late0, nLate(t.tb)], [200, 1, 4, 4, 1, 1, 1]);

  // 요청을 보낸 탭이 끝내지 못해도(탭을 닫았다) 늦은 한 건은 저장된 상태에 있어 다른 탭에서 들어간다
  t = two();
  t.ta.request('POST', '/scenario/late', null);
  t.c.t += 4; J(t.tb, 'GET', '/state'); t.c.t += 3;
  eq('요청한 탭이 끝내지 않아도 다른 탭에서 늦어서 버림이 1 는다', [late(t.tb) - t.late0, end(t.tb) - t.end0], [1, 4]);

  // 다른 탭이 그 사이에 「처음으로 되돌리기」를 누른 경우: 늦은 한 건은 들어가지 않고 답은 오류가 아니다
  t = two();
  for (let i = 0; i < 6; i++) { t.c.t += 10; J(t.ta, 'GET', '/state'); }   // 요청 때의 가상 시계를 처음보다 60초 뒤로 둔다
  const clock0 = SEED.clock0;
  p = t.ta.request('POST', '/scenario/late', null);
  eq('요청 때의 가상 시계는 처음보다 60초 뒤', Math.round(t.ta.info().now - clock0), 60);
  t.c.t += 1; t.tb.reset(); t.c.t += 2.5;
  let threw = null;
  try { fin = p.pending.finish(); } catch (err) { threw = String(err); }
  body = JSON.parse(fin.text);
  eq('다른 탭이 되돌린 뒤에 끝내면 오류 없이 답하고 보낸 것이 없다', [threw, fin.status, body.then.waited_sec, body.then.sent, body.count], [null, 200, 3.5, [], 3]);
  t.c.t += 5;
  eq('되돌린 상태에 늦은 한 건이 들어가지 않는다(두 탭 모두 처음 값, API 상자 0건)', [end(t.ta) - t.end0, end(t.tb) - t.end0, late(t.ta), late(t.tb), nLate(t.ta), J(t.tb, 'GET', '/state').api.count], [0, 0, 0, 0, 0, 0]);
  eq('되돌린 상태의 시계는 요청 때의 시각까지 끌려가지 않고 되돌린 뒤 지난 7.5초만 갔다', [t.ta.info().now - clock0, t.tb.info().now - clock0], [7.5, 7.5]);

  // 같은 탭에서 되돌린 경우도 같다
  t = two();
  p = t.ta.request('POST', '/scenario/late', null);
  t.c.t += 1; t.ta.reset(); t.c.t += 2.5;
  fin = p.pending.finish(); t.c.t += 5;
  eq('같은 탭에서 되돌린 뒤에 끝내도 들어가지 않는다', [fin.status, JSON.parse(fin.text).then.sent, end(t.ta) - t.end0, late(t.ta)], [200, [], 0, 0]);

  // 다른 탭이 아무것도 쓰지 않은 경우: 지금과 같다
  t = two();
  p = t.ta.request('POST', '/scenario/late', null);
  t.c.t += 3.5;
  fin = p.pending.finish(); body = JSON.parse(fin.text);
  eq('탭 하나: 끝내면 늦은 한 건이 한 번 들어간다', [fin.status, body.then.waited_sec, body.then.sent.length, end(t.ta) - t.end0], [200, 3.5, 1, 4]);
  p.pending.finish(); t.c.t += 3;
  eq('탭 하나: 다시 끝내도 두 번 들어가지 않고 늦어서 버림은 1', [end(t.ta) - t.end0, late(t.ta) - t.late0, nLate(t.ta), end(t.tb) - t.end0], [4, 1, 1, 4]);

  // 실제 시간이 덜 지난 채로 끝내면(타이머가 일찍 돈 경우) 모자란 만큼 시계를 보내 예약 시각에 보낸다
  t = two();
  const at0 = t.ta.info().now;
  p = t.ta.request('POST', '/scenario/late', null);
  t.c.t += 2; fin = p.pending.finish();
  eq('탭 하나: 실제 시간이 모자라면 시계를 예약 시각까지 보낸다', [JSON.parse(fin.text).then.sent.length, end(t.ta) - t.end0, Math.round((t.ta.info().now - at0) * 1000)], [1, 4, 3500]);
}

// ---- 기록 재생 -------------------------------------------------------------
// 엔진이 답하지 않는 경로는 기록에서 찾는다. 기록에 없는 조합은 409, 기록에도 없는 경로는 501 이다
const REC = { recorded_at: '2026-01-01', lab: {}, series: { 'monitor.step2': { watch: [{ s: 0, states: { A: 'inactive' } }, { s: 5, states: { A: 'firing' } }] } },
  items: [{ m: 'POST', p: '/chaos/burst?n=200&concurrency=50&client=noisy&quiet_n=20', when: { bulkhead_client: '10', model_pool: '4' }, status: 200, body: { tag: 'on' } },
          { m: 'POST', p: '/chaos/burst?n=200&concurrency=50&client=noisy&quiet_n=20', when: { bulkhead_client: '0', model_pool: '0' }, status: 200, body: { tag: 'off' } },
          { m: 'GET', p: '/monitor/alerts', when: {}, status: 200, body: { rules: [{ name: 'A', state: 'inactive' }], firing: 0, pending: 0 } }] };
st = store(); w = clock(1000); const rb = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: st, wall: w, rec: REC });
const burst = () => rb.request('POST', '/chaos/burst?client=noisy&quiet_n=20&n=200&concurrency=50', null);
eq('기록 재생: 쿼리 순서가 달라도 찾고 출처는 rec', [JSON.parse(burst().text).tag, burst().headers['X-Lab-Source']], ['off', 'rec']);
J(rb, 'POST', '/ctl/api', { bulkhead_client: 10, model_pool: 4 });
eq('기록 재생: 스위치 값에 맞는 기록', JSON.parse(burst().text).tag, 'on');
J(rb, 'POST', '/ctl/api', { bulkhead_client: 3 });
eq('기록에 없는 조합은 409', [burst().status, JSON.parse(burst().text).error], [409, 'lab_not_recorded']);
eq('기록에 없는 쿼리도 409', rb.request('POST', '/chaos/burst?n=999', null).status, 409);
eq('모르는 경로는 501 그대로', rb.request('GET', '/no/such', null).status, 501);
const alertA = () => J(rb, 'GET', '/monitor/alerts').rules[0].state;
eq('알림: 재생 전에는 기준 표', alertA(), 'inactive');
rb.rec.play('monitor.step2'); w.t += 6;
eq('알림: 재생 6초 뒤에는 울림', alertA(), 'firing');
eq('알림: 개수 칸도 바뀐 상태로 센다', J(rb, 'GET', '/monitor/alerts').firing, 1);

{
  // 409 의 답: 그 메서드와 경로로 기록한 항목마다 키 순으로 정렬한 쿼리와 when 을 하나씩 적는다
  const r = burst(), b = JSON.parse(r.text);
  eq('409 의 칸과 기록 목록, 출처는 none', [Object.keys(b), b.recorded, r.headers['X-Lab-Source']], [['error', 'recorded'],
     [{ query: 'client=noisy&concurrency=50&n=200&quiet_n=20', when: { bulkhead_client: '10', model_pool: '4' } },
      { query: 'client=noisy&concurrency=50&n=200&quiet_n=20', when: { bulkhead_client: '0', model_pool: '0' } }], 'none']);
  eq('기록 재생과 409 에는 걸린 시간 머리가 없다', [burst().headers['X-Lab-Cost-Ms'], rb.request('GET', '/monitor/alerts', null).headers['X-Lab-Cost-Ms']], [undefined, undefined]);
  J(rb, 'POST', '/ctl/api', { bulkhead_client: 0, model_pool: 0 });
  const q = (u) => rb.request('POST', u, null).status;
  eq('같은 키가 두 번이거나 값이 빈 쿼리, 키가 하나 빠진 쿼리는 409', [q('/chaos/burst?n=200&n=200&concurrency=50&client=noisy&quiet_n=20'),
     q('/chaos/burst?n=200&concurrency=50&client=noisy&quiet_n='), q('/chaos/burst?n=200&concurrency=50&client=noisy')], [409, 409, 409]);
  eq('퍼센트 인코딩과 끝의 ? 와 # 는 풀어서 맞춘다', [q('/chaos/burst?client=%6Eoisy&quiet_n=20&n=200&concurrency=50#x'), rb.request('GET', '/monitor/alerts?', null).status], [200, 200]);
  eq('기록한 경로라도 메서드가 다르면 501', [rb.request('GET', '/chaos/burst?n=200&concurrency=50&client=noisy&quiet_n=20', null).status, rb.request('POST', '/monitor/alerts', null).status], [501, 501]);
  eq('기록 재생과 409 는 맡지 않는 경로 목록에 적지 않는다', rb.info().unhandled, ['/no/such', '/chaos/burst', '/monitor/alerts']);
}

{
  // 기록 재생은 엔진 상태를 건드리지 않는다: 저장도, API 상자의 수도, 가상 시계도 그대로다
  const s = store(), c = clock(500), k = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: s, wall: c, rec: REC });
  J(k, 'GET', '/state');
  let writes = 0; const set = s.setItem; s.setItem = (key, v) => { writes++; set(key, v); };
  const count0 = J(k, 'GET', '/state').api.count;
  // 실제 시간이 5초 지난 뒤에 요청한다. 기록 재생이 시계를 보내면(sync) 엔진 시계가 5초 가서 아래의 now 가 달라진다
  c.t += 5; writes = 0;
  const n0 = k.info().now;
  const r1 = k.request('POST', '/chaos/burst?n=200&concurrency=50&client=noisy&quiet_n=20', null), r2 = k.request('POST', '/chaos/burst?n=1', null);
  eq('기록 재생과 409 는 저장하지 않고 시계도 움직이지 않는다', [r1.status, r2.status, writes, k.info().now === n0], [200, 409, 0, true]);
  eq('기록 재생은 API 상자에 들지 않는다', J(k, 'GET', '/state').api.count, count0);
  const tb = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: s, wall: c, rec: REC });
  J(tb, 'POST', '/ctl/api', { bulkhead_client: 10, model_pool: 4 });
  eq('다른 탭이 바꾼 스위치 값으로 기록을 고른다', JSON.parse(k.request('POST', '/chaos/burst?n=200&concurrency=50&client=noisy&quiet_n=20', null).text).tag, 'on');
}

{
  // 엔진이 답하는 경로는 기록에 같은 경로가 있어도 기록을 보지 않는다
  const both = Object.assign({}, REC, { items: REC.items.concat([{ m: 'GET', p: '/health', when: {}, status: 200, body: { tag: 'rec' } }]) });
  const k = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: store(), wall: clock(10), rec: both }), r = k.request('GET', '/health', null);
  eq('엔진의 답이 이긴다', [r.headers['X-Lab-Source'], JSON.parse(r.text).ok], ['sim', true]);
}

{
  // 기록 값 읽기와 알림 타임라인
  const T = { recorded_at: '2026-02-03', lab: { kafka_end_total: 7, feature_pairs: 3 }, items: REC.items, series: {
    'exp8': { n: 1 }, 'lat.host_ssd': null,
    'monitor.a': { watch: [{ s: 1, states: { A: 'pending' } }, { s: 3.5, states: { A: 'firing' } }, { s: 10, states: { A: 'inactive' } }] },
    'monitor.b': { watch: [{ s: 0, states: { A: 'pending', Z: 'firing' } }] } } };
  const c = clock(100), k = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: store(), wall: c, rec: T });
  const al = () => J(k, 'GET', '/monitor/alerts');
  const st0 = () => { const a = al(); return [a.rules[0].state, a.firing, a.pending]; };
  eq('at 은 기록한 날, lab 은 그때 쌓여 있던 양', [k.rec.at, k.rec.lab], ['2026-02-03', { kafka_end_total: 7, feature_pairs: 3 }]);
  eq('series 는 기록 값 그대로이고 없는 이름은 null', [k.rec.series('exp8'), k.rec.series('lat.host_ssd'), k.rec.series('nope'), k.rec.series('__proto__'), k.rec.series('constructor')], [{ n: 1 }, null, null, null, null]);
  k.rec.series('exp8').n = 99;
  eq('series 가 돌려준 값을 고쳐도 기록은 그대로', k.rec.series('exp8'), { n: 1 });
  eq('watch 가 없는 이름이나 모르는 이름의 play 는 false 이고 아무것도 바꾸지 않는다', [k.rec.play('exp8'), k.rec.play('nope'), k.rec.play(), k.rec.play('lat.host_ssd'), k.rec.playing(), st0()],
     [false, false, false, false, null, ['inactive', 0, 0]]);
  eq('play 는 true 이고 playing 이 그 이름', [k.rec.play('monitor.a'), k.rec.playing()], [true, 'monitor.a']);
  eq('첫 줄의 s 전에는 기준 표', st0(), ['inactive', 0, 0]);
  c.t += 1; eq('s 가 지난 시간과 같으면 그 줄', st0(), ['pending', 0, 1]);
  c.t += 2.25; eq('다음 줄 전에는 앞 줄', st0(), ['pending', 0, 1]);
  c.t += 0.25; eq('3.5초에 울림', st0(), ['firing', 1, 0]);
  eq('false 인 play 는 재생 중인 것을 바꾸지 않는다', [k.rec.play('nope'), k.rec.playing(), st0()], [false, 'monitor.a', ['firing', 1, 0]]);
  c.t += 9; J(k, 'GET', '/state'); c.t += 9;
  eq('마지막 줄 뒤에도 그 줄의 상태가 이어진다', st0(), ['inactive', 0, 0]);
  eq('타임라인을 바꾼 답도 출처는 rec', k.request('GET', '/monitor/alerts', null).headers['X-Lab-Source'], 'rec');
  k.rec.play('monitor.b');
  eq('다른 play 는 지금부터 새로 재생하고, 줄에 없는 규칙 이름은 무시한다', [k.rec.playing(), st0()], ['monitor.b', ['pending', 0, 1]]);
  eq('기록의 알림 기준 표는 그대로', T.items[2].body, { rules: [{ name: 'A', state: 'inactive' }], firing: 0, pending: 0 });
}

{
  // 기록을 주지 않으면 지금과 같다
  const k = mk(store(), clock(10));
  eq('기록이 없으면 rec 도 없고 기록할 경로는 501', ['rec' in k, k.request('POST', '/chaos/burst?n=200&concurrency=50&client=noisy&quiet_n=20', null).status], [false, 501]);
}

{
  // 실제 기록 파일로 한 번씩
  const R = require('../js/lab-rec-pipeline.js'), c = clock(10), k = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: store(), wall: c, rec: R });
  const blk = k.request('GET', '/latency/block/await?ms=1000', null);
  eq('기록 파일: 경로 마디가 다른 기록도 찾는다', [blk.status, blk.headers['X-Lab-Source'], JSON.parse(blk.text).how], [200, 'rec', R.items.find((x) => x.p === '/latency/block/await?ms=1000').body.how]);
  eq('기록 파일: 스위치를 켜지 않은 기본 설정에서 모든 기록 항목의 when 이 하나는 맞는다',
     ['/chaos/burst?n=200&concurrency=50&client=noisy&quiet_n=20', '/chaos/burst?client=burst&quiet_n=0&n=50&concurrency=50', '/chaos/redis-pause?store=cache&sec=5'].map((u) => k.request('POST', u, null).status), [200, 200, 200]);
  const base = J(k, 'GET', '/monitor/alerts');
  k.rec.play('monitor.step3');
  const now3 = J(k, 'GET', '/monitor/alerts');
  eq('기록 파일: 3단계 재생을 시작하면 첫 줄의 상태로 바뀌고 다른 칸은 그대로', [now3.firing, now3.rules.map((x) => [x.name, x.expr, x.for_sec, x.summary, x.severity, x.group, x.active]),
     now3.rules.filter((x) => x.state === 'firing').map((x) => x.name)], [1, base.rules.map((x) => [x.name, x.expr, x.for_sec, x.summary, x.severity, x.group, x.active]), ['Gateway429Burst']]);
}

{
  // 그 단추가 바꾸지 않는 설정: when 이 있는 기록 항목은 when 에 없는 API 스위치가 모두 처음 값일 때만 답한다.
  // 하나라도 다르면 409 이고 본문에 reason: 'settings' 가 더해진다. when 이 빈 항목은 스위치와 상관없이 답한다
  const R = require('../js/lab-rec-pipeline.js');
  const mkR = (rec) => B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: store(), wall: clock(10), rec: rec || R });
  const seen = (r) => { const b = JSON.parse(r.text); return [r.status, r.headers['X-Lab-Source'], r.status === 409 ? b.reason || null : null]; };
  const NOISY = '/chaos/burst?n=200&concurrency=50&client=noisy&quiet_n=20', MANY = '/chaos/burst?client=burst&quiet_n=0&n=50&concurrency=50', SAME = '/chaos/burst?client=burst&quiet_n=0&n=30&concurrency=30&same_user=1';
  // 화면의 17번, 18번, 19번 처리 함수가 보내는 순서 그대로다. /state 에서 추천 백엔드를 읽고, 스위치를 켜고, 폭주를 보내고, 스위치를 되돌린다
  const press17 = (k, guard) => {
    const prev = J(k, 'GET', '/state').api.ctl.model_backend;
    J(k, 'POST', '/ctl/api', { model_backend: 'bentoml', bulkhead_client: guard ? 10 : 0, model_pool: guard ? 4 : 0 });
    const r = k.request('POST', NOISY, null);
    J(k, 'POST', '/ctl/api', { model_backend: prev, bulkhead_client: 0, model_pool: 0 });
    return seen(r);
  };
  const press18 = (k, mode) => {
    const prev = J(k, 'GET', '/state').api.ctl.model_backend;
    J(k, 'POST', '/ctl/api', { model_backend: 'bentoml', coalesce_ms: mode === 'plain' ? 0 : 20 });
    const r = k.request('POST', mode === 'same' ? SAME : MANY, null);
    J(k, 'POST', '/ctl/api', { model_backend: prev, coalesce_ms: 0 });
    return seen(r);
  };
  const press19 = (k, which) => seen(k.request('POST', `/chaos/redis-pause?store=${which}&sec=5`, null));
  const guide36 = (k) => [press17(k, false), press17(k, true), press18(k, 'plain'), press18(k, 'window'), press18(k, 'same'), press19(k, 'cache'), press19(k, 'feat')];
  const REC7 = [0, 1, 2, 3, 4, 5, 6].map(() => [200, 'rec', null]);

  // (a) 처음 상태에서 기록 항목 24개가 모두 답한다. when 이 있는 항목은 화면처럼 그 스위치만 켜고 보낸다
  eq('처음 상태에서 기록이 답하는 요청 전부가 기록한 상태 코드와 출처 rec', R.items.map((it) => {
    const k = mkR();
    if (Object.keys(it.when).length) J(k, 'POST', '/ctl/api', Object.assign({ model_backend: 'bentoml' }, Object.fromEntries(Object.keys(it.when).map((n) => [n, Number(it.when[n])]))));
    const r = k.request(it.m, it.p, null);
    return r.status === it.status && r.headers['X-Lab-Source'] === 'rec';
  }), R.items.map(() => true));
  eq('기록 항목은 24개이고 when 이 있는 것은 다섯', [R.items.length, R.items.filter((it) => Object.keys(it.when).length).length], [24, 5]);

  // (b) 17번의 스위치는 기록과 같아도 18번의 스위치(coalesce_ms)가 켜져 있으면 답하지 않는다
  let k = mkR();
  J(k, 'POST', '/ctl/api', { bulkhead_client: 10, model_pool: 4, coalesce_ms: 20 });
  let r = k.request('POST', NOISY, null), body = JSON.parse(r.text);
  eq('when 에 없는 스위치가 처음 값과 다르면 409 이고 reason 은 settings', [r.status, r.headers['X-Lab-Source'], Object.keys(body), body.error, body.reason, (body.recorded || []).length], [409, 'none', ['error', 'reason', 'recorded'], 'lab_not_recorded', 'settings', R.items.filter((it) => it.p.indexOf('/chaos/burst?') === 0).length]);
  J(k, 'POST', '/ctl/api', { coalesce_ms: 0 });
  eq('그 스위치를 처음 값으로 돌리면 다시 기록이 답한다', seen(k.request('POST', NOISY, null)), [200, 'rec', null]);
  J(k, 'POST', '/ctl/api', { bulkhead_client: 3 });
  eq('when 에 맞는 기록이 없는 409 에는 reason 이 없다', [k.request('POST', NOISY, null).status, Object.keys(JSON.parse(k.request('POST', NOISY, null).text))], [409, ['error', 'recorded']]);

  // (c) 10번의 느림(slow_ms 300)을 켠 채로는 17번의 두 단추 모두 기록을 보여 주지 않는다. 끄면 다시 보여 준다
  k = mkR();
  J(k, 'POST', '/ctl/api', { slow_ms: 300 });
  eq('slow_ms 300 에서 17번의 두 요청은 409(settings)', [press17(k, false), press17(k, true)], [[409, 'none', 'settings'], [409, 'none', 'settings']]);
  eq('slow_ms 300 에서 18번의 세 요청도 409(settings)', ['plain', 'window', 'same'].map((m) => press18(k, m)), [0, 1, 2].map(() => [409, 'none', 'settings']));
  J(k, 'POST', '/ctl/api', { slow_ms: 0 });
  eq('slow_ms 를 0 으로 돌리면 17번의 두 요청이 기록으로 답한다', [press17(k, false), press17(k, true)], [[200, 'rec', null], [200, 'rec', null]]);

  // (d) when 이 빈 항목은 스위치가 달라도 답한다
  k = mkR();
  J(k, 'POST', '/ctl/api', { quota_per_min: 60, slow_ms: 300 });
  eq('쿼터 60 에서도 when 이 빈 항목(알림, 상태, 8번, 19번)은 답한다', ['/monitor/alerts', '/monitor/health'].map((u) => seen(k.request('GET', u, null)))
    .concat([seen(k.request('POST', '/experiment/single-vs-batch?n=100', null)), press19(k, 'cache')]), [0, 1, 2, 3].map(() => [200, 'rec', null]));

  // (e) 엔진에 없는 스위치를 when 에 적은 항목은 답하지 않는다
  k = mkR({ recorded_at: '2026-01-01', lab: {}, series: {}, items: [{ m: 'POST', p: '/chaos/x', when: { no_such_switch: '0' }, status: 200, body: {} }] });
  eq('엔진에 없는 when 키를 가진 항목은 409 이고 reason 이 없다', seen(k.request('POST', '/chaos/x', null)), [409, 'none', null]);

  // (f) 길잡이 순서: 처음 상태에서 3-6 단계(17번의 단추 둘, 18번의 단추 셋, 19번의 단추 둘)를 화면이 보내는 순서로 이어 보내면 모두 기록이 답한다
  k = mkR();
  eq('처음 상태에서 3-6 단계를 순서대로 누르면 모두 기록이 답한다', guide36(k), REC7);
  eq('한 번 더 눌러도 같다(처리 함수가 켠 스위치를 되돌린다)', guide36(k), REC7);

  // 3회차를 길잡이대로 지나온 뒤에도 3-6 이 답한다. 10번의 느림은 켰다 끄고, 13번은 초당 2건과 분당 5건 쿼터를 누르고, 14번, 15번을 누른 상태다.
  // 엔진은 rate_limit_rps 를 소수로 적어 0 이 '0.0' 이 되고(처음 값은 '0'), 13번의 초당 2건은 rate_limit_burst 를 3 으로 남긴다(처음 값 5).
  // 버스트는 초당 한도가 0 이면 쓰이지 않는 값이므로 견주지 않고, 숫자는 값으로 견준다
  k = mkR();
  J(k, 'POST', '/ctl/api', { slow_ms: 300 }); J(k, 'POST', '/ctl/api', { slow_ms: 0 });
  J(k, 'POST', '/ctl/api', { rate_limit_rps: 2, rate_limit_burst: 3, quota_per_min: 0 }); J(k, 'POST', '/ctl/api', { rate_limit_rps: 0, quota_per_min: 0 });
  J(k, 'POST', '/ctl/api', { rate_limit_rps: 0, quota_per_min: 5 }); J(k, 'POST', '/ctl/api', { rate_limit_rps: 0, quota_per_min: 0 });
  J(k, 'POST', '/ctl/api', { max_body_kb: 1 }); J(k, 'POST', '/ctl/api', { max_body_kb: 64 });
  J(k, 'POST', '/ctl/api', { model_backend: 'bentoml', model_fail: 1 }); J(k, 'POST', '/ctl/api', { model_backend: 'numpy', model_fail: 0 });
  const left = J(k, 'GET', '/state').api.ctl;
  eq('13번을 지나면 초당 한도는 0.0, 버스트는 3 으로 남는다', [left.rate_limit_rps, left.rate_limit_burst], ['0.0', '3']);
  eq('3회차를 길잡이대로 지나온 뒤에도 3-6 단계는 모두 기록이 답한다', guide36(k), REC7);
  J(k, 'POST', '/ctl/api', { rate_limit_rps: 2 });
  eq('초당 한도가 켜져 있으면 17번은 409(settings)', press17(k, false), [409, 'none', 'settings']);
  J(k, 'POST', '/ctl/api', { rate_limit_rps: 0, model_backend: 'bentoml' });
  eq('추천 백엔드(model_backend)는 견주지 않는다', seen(k.request('POST', NOISY, null)), [200, 'rec', null]);

  // 처음 값은 엔진이 내보내는 값에서 읽는다. ctl 이 없는 엔진이면 견줄 값이 없으므로 when 이 빈 항목만 답한다
  const bare = { VERSION: 1, ROUTES: [], create: () => ({ now: () => 0, rev: () => 0, advance: () => {}, snapshot: () => ({}), produce: () => [], handle: () => null }) };
  const kb = B.create({ lab: 'pipeline', engine: bare, seed: {}, storage: store(), wall: clock(10), rec: R });
  eq('ctl 이 없는 엔진: when 이 빈 항목은 답하고 when 이 있는 항목은 409', [seen(kb.request('GET', '/monitor/health', null)), seen(kb.request('POST', NOISY, null))], [[200, 'rec', null], [409, 'none', null]]);
}

// ---- 기록 파일 둘과 장면 ------------------------------------------------------
// 둘째 기록 파일(B)은 주제마다 장면을 두고, 상태 경로는 지금 장면의 기록을, 동작은 답한 뒤 장면을 옮긴다
const RB = { recorded_at: '2026-01-02', lab: { kafka_end_total: 7, feature_pairs: 3 }, topics: { t: ['start', 'a', 'a-tick', 'b'] }, series: { 'x.ms': { ms: 12 } },
  items: [
    { m: 'GET', p: '/t/status', sc: 't', at: 'start', frames: [{ status: 200, body: { n: 0 } }] },
    { m: 'GET', p: '/t/status', sc: 't', at: 'a', frames: [{ status: 200, body: { n: 1 } }, { status: 200, body: { n: 2 } }] },
    { m: 'GET', p: '/t/status', sc: 't', at: 'b', frames: [{ status: 200, body: { n: 9 } }] },
    { m: 'POST', p: '/t/send/a', sc: 't', to: 'a', status: 200, body: { ok: 'a' } },
    { m: 'POST', p: '/t/send/b', sc: 't', to: 'b', status: 200, body: { ok: 'b' } },
    { m: 'POST', p: '/t/tick', sc: 't', at: 'a', to: 'a-tick', status: 200, body: { tick: 'a' } },
    { m: 'POST', p: '/t/sql', q: '{"q":"A"}', status: 200, body: { r: 'A' } },
    { m: 'POST', p: '/t/sql', q: '{"q":"B"}', status: 200, body: { r: 'B' } },
    { m: 'POST', p: '/t/train?epochs=4', loose: ['seed'], status: 200, body: { v: 4 } },
    { m: 'GET', p: '/recommend/switch-test?nocache=1', over: true, when: { model_target: 'image' }, status: 200, body: { by: 'image' } },
  ] };
{
  st = store(); w = clock(1000);
  const sb = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: st, wall: w, rec: [REC, RB] });
  const n = () => J(sb, 'GET', '/t/status').n;
  eq('장면: 처음 장면의 답', n(), 0);
  eq('장면: 동작이 답하고 장면을 옮긴다', [J(sb, 'POST', '/t/send/a').ok, sb.rec.scene('t')], ['a', 'a']);
  eq('장면: frames 는 읽을 때마다 다음 것, 끝에서는 마지막 것', [n(), n(), n()], [1, 2, 2]);
  eq('장면: at 이 맞는 동작만 고른다', [J(sb, 'POST', '/t/tick').tick, sb.rec.scene('t')], ['a', 'a-tick']);
  eq('장면: 지금 장면의 기록이 없으면 앞선 장면 가운데 가장 늦은 것', n(), 2);
  eq('장면: 같은 장면에서 동작을 다시 눌러도 앞선 장면의 항목이 답한다', J(sb, 'POST', '/t/tick').tick, 'a');
  J(sb, 'POST', '/t/send/b');
  eq('장면: 순서를 건너뛰어도 그 장면의 기록', n(), 9);
  eq('본문으로 구분', [J(sb, 'POST', '/t/sql', { q: 'B' }).r, sb.request('POST', '/t/sql', JSON.stringify({ q: 'C' })).status], ['B', 409]);
  eq('loose 키는 견주지 않는다', J(sb, 'POST', '/t/train?seed=77&epochs=4').v, 4);
  eq('over: 스위치가 맞으면 엔진보다 먼저', (J(sb, 'POST', '/ctl/api', { model_target: 'image' }), J(sb, 'GET', '/recommend/switch-test?nocache=1').by), 'image');
  eq('over: 스위치가 다르면 엔진이 답한다', (J(sb, 'POST', '/ctl/api', { model_target: 'code' }), sb.request('GET', '/recommend/switch-test?nocache=1', null).headers['X-Lab-Source']), 'sim');
  eq('기록 둘: 2단계 기록도 그대로 답한다', sb.request('POST', '/chaos/burst?client=noisy&quiet_n=20&n=200&concurrency=50', null).headers['X-Lab-Source'], 'rec');
  eq('기록 둘: parts 와 series', [sb.rec.parts.length, sb.rec.parts[1].at, sb.rec.series('x.ms').ms], [2, '2026-01-02', 12]);
  const sb2 = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: st, wall: w, rec: [REC, RB] });
  eq('장면: 저장에서 읽어 온 장면은 마지막 frame', [sb2.rec.scene('t'), J(sb2, 'GET', '/t/status').n], ['b', 9]);
  eq('setScene: 없는 이름은 거절', [sb2.rec.setScene('t', 'zz'), sb2.rec.setScene('t', 'a'), J(sb2, 'GET', '/t/status').n], [false, true, 2]);
  sb2.reset();
  eq('되돌리기: 장면도 처음으로', [sb2.rec.scene('t'), J(sb2, 'GET', '/t/status').n], ['start', 0]);
}

{
  // 기록 둘의 칸: at 과 lab 은 첫 파일의 값이고 parts 는 파일 순서대로다. 장면 이름을 모르는 주제는 null 이다
  const k = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: store(), wall: clock(10), rec: [REC, RB] });
  eq('기록 둘: at, lab 은 첫 파일, parts 는 파일 순서', [k.rec.at, k.rec.lab, k.rec.parts], ['2026-01-01', {}, [{ at: '2026-01-01', lab: {} }, { at: '2026-01-02', lab: { kafka_end_total: 7, feature_pairs: 3 } }]]);
  eq('기록 둘: 두 파일의 series 를 함께 읽는다', [k.rec.series('x.ms'), Array.isArray(k.rec.series('monitor.step2').watch)], [{ ms: 12 }, true]);
  eq('기록 하나: parts 는 한 줄이다', B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: store(), wall: clock(10), rec: REC }).rec.parts, [{ at: '2026-01-01', lab: {} }]);
  eq('모르는 주제: scene 은 null, setScene 은 false', [k.rec.scene('nope'), k.rec.scene('__proto__'), k.rec.setScene('nope', 'a'), k.rec.setScene('t', 'constructor')], [null, null, false, false]);
  let threw = null;
  try { B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: store(), wall: clock(10), rec: [REC, Object.assign({}, RB, { series: { 'monitor.step2': {} } })] }); } catch (err) { threw = String(err.message || err); }
  eq('기록 둘의 series 이름이 겹치면 create 가 던진다', threw !== null && threw.indexOf('monitor.step2') >= 0, true);
  eq('빈 배열이면 기록 재생이 없다', 'rec' in B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: store(), wall: clock(10), rec: [] }), false);
}

{
  // 장면 저장: 키는 lab:<랩>:scenes, 값은 { v: B 파일의 recorded_at, at: { 주제: 장면 } }. v 가 다르거나 모르는 장면이면 버린다
  const s = store(), k = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: s, wall: clock(10), rec: [REC, RB] });
  J(k, 'POST', '/t/send/b');
  eq('장면 저장의 키와 값', JSON.parse(s.getItem('lab:pipeline:scenes')), { v: '2026-01-02', at: { t: 'b' } });
  const old = store(); old.setItem('lab:pipeline:scenes', JSON.stringify({ v: '2025-12-31', at: { t: 'b' } }));
  const bad = store(); bad.setItem('lab:pipeline:scenes', JSON.stringify({ v: '2026-01-02', at: { t: 'zz' } }));
  const mkS = (x) => B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: x, wall: clock(10), rec: [REC, RB] });
  eq('v 가 다르거나 모르는 장면 이름이면 처음 장면', [mkS(old).rec.scene('t'), mkS(bad).rec.scene('t')], ['start', 'start']);
  eq('되돌리면 장면 저장을 지운다', (k.reset(), s.getItem('lab:pipeline:scenes')), null);

  // 장면만 되돌리는 길: 모든 주제가 처음 장면이 되고 저장 키가 지워지며 가상 랩의 상태는 그대로다
  {
    const s4 = store(), k4 = mkS(s4);
    J(k4, 'POST', '/events', { user_id: 'u1', event: 'START', ts: 1 }); J(k4, 'POST', '/t/send/b');
    const lab0 = [J(k4, 'GET', '/state').kafka.end_total, k4.info().rev];
    const out = [k4.rec.scene('t'), s4.getItem('lab:pipeline:scenes') !== null];
    k4.resetScenes();
    eq('장면만 되돌리면 처음 장면이고 저장 키가 지워지고 가상 랩은 그대로', [out, k4.rec.scene('t'), s4.getItem('lab:pipeline:scenes'), [J(k4, 'GET', '/state').kafka.end_total, k4.info().rev]], [['b', true], 'start', null, lab0]);
    eq('장면만 되돌려도 가상 랩 저장은 남는다', [s4.getItem('lab:pipeline:state') !== null, mkS(s4).rec.scene('t')], [true, 'start']);
    eq('기록 재생이 없으면 resetScenes 도 던지지 않는다', typeof mk(store(), clock(10)).resetScenes, 'function');
    // 저장 쓰기가 한 번 실패한 뒤 저장이 다시 되면, 장면만 되돌리는 단추도 처음 되돌리기처럼 저장을 다시 시도해 저장된 장면을 지운다
    {
      const s5 = store(); s5.setItem('lab:pipeline:scenes', JSON.stringify({ v: '2026-01-02', at: { t: 'b' } }));
      const k5 = mkS(s5), set5 = s5.setItem; let failOnce = true;
      s5.setItem = (key, v) => { if (failOnce) { failOnce = false; throw new Error('quota'); } set5(key, v); };
      J(k5, 'POST', '/events', { user_id: 'u1', event: 'START', ts: 1 });
      const afterFail = [k5.info().storageOk, JSON.parse(s5.getItem('lab:pipeline:scenes')).at.t];
      k5.resetScenes();
      eq('쓰기가 한 번 실패한 뒤에도 장면만 되돌리면 저장된 장면이 처음으로 돌아간다', [afterFail, s5.getItem('lab:pipeline:scenes'), mkS(s5).rec.scene('t'), k5.rec.scene('t')], [[false, 'b'], null, 'start', 'start']);
    }
  }

  // 다른 탭이 옮긴 장면을 따른다. 그 장면은 이 탭이 옮긴 것이 아니므로 마지막 frame 이다
  const s2 = store(), ta = mkS(s2), tb = mkS(s2);
  J(ta, 'POST', '/t/send/a');
  eq('다른 탭이 옮긴 장면을 따르고 마지막 frame 을 답한다', [tb.rec.scene('t'), J(tb, 'GET', '/t/status').n, J(ta, 'GET', '/t/status').n], ['a', 2, 1]);
  tb.reset();
  eq('다른 탭이 되돌리면 처음 장면으로 돌아간다', [ta.rec.scene('t'), J(ta, 'GET', '/t/status').n], ['start', 0]);

  // 동작을 다시 누르면 그 장면의 frames 를 처음부터 다시 답한다. 상태 경로마다 읽은 자리를 따로 센다
  const RB2 = Object.assign({}, RB, { items: RB.items.concat([{ m: 'GET', p: '/t/log', sc: 't', at: 'a', frames: [{ status: 200, body: { n: 'x' } }, { status: 200, body: { n: 'y' } }] }]) });
  const k2 = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: store(), wall: clock(10), rec: [REC, RB2] });
  J(k2, 'POST', '/t/send/a');
  const reads = [J(k2, 'GET', '/t/status').n, J(k2, 'GET', '/t/log').n, J(k2, 'GET', '/t/status').n, J(k2, 'GET', '/t/log').n];
  J(k2, 'POST', '/t/send/a');
  eq('상태 경로마다 읽은 자리를 따로 세고, 동작을 다시 누르면 처음 frame 부터', [reads, J(k2, 'GET', '/t/status').n], [[1, 'x', 2, 'y'], 1]);

  // 장면에 맞는 후보가 없으면 409 이고 기록에 없는 경로는 501 그대로다
  const RB3 = Object.assign({}, RB, { items: [{ m: 'GET', p: '/t/later', sc: 't', at: 'b', status: 200, body: {} }] });
  const k3 = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: store(), wall: clock(10), rec: [REC, RB3] });
  eq('지금 장면보다 뒤 장면의 기록만 있으면 409', [k3.request('GET', '/t/later', null).status, JSON.parse(k3.request('GET', '/t/later', null).text).error], [409, 'lab_not_recorded']);
}

{
  // 저장이 막힌 브라우저: 장면은 메모리에만 두고 오류를 내지 않는다
  const bad = store(); bad.setItem = () => { throw new Error('quota'); };
  let threw = null, got = null;
  try {
    const k = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: bad, wall: clock(10), rec: [REC, RB] });
    got = [J(k, 'POST', '/t/send/a').ok, k.rec.scene('t'), J(k, 'GET', '/t/status').n, k.rec.setScene('t', 'b'), k.rec.scene('t'), (k.reset(), k.rec.scene('t'))];
  } catch (err) { threw = String(err); }
  eq('저장이 막혀도 장면을 메모리에 두고 던지지 않는다', [threw, got], [null, ['a', 'a', 1, true, 'b', 'start']]);
  const half = store(), k = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: half, wall: clock(10), rec: [REC, RB] });
  half.setItem = () => { throw new Error('quota'); };
  eq('쓰다가 막혀도 장면은 옮겨 가고 저장은 그만둔다', [J(k, 'POST', '/t/send/b').ok, k.rec.scene('t'), J(k, 'GET', '/t/status').n, k.info().storageOk], ['b', 'b', 9, false]);
}

{
  // 본문으로 구분하는 항목: 키 순서와 이스케이프가 달라도 같은 JSON 이면 맞는다. q 가 없는 항목은 q 가 맞는 항목이 없을 때만 답한다
  const RQ = Object.assign({}, RB, { items: [
    { m: 'POST', p: '/t/q', q: '{"a":{"x":1,"y":[2,3]},"b":"\\uac00"}', status: 200, body: { r: 'q' } },
    { m: 'POST', p: '/t/q', status: 200, body: { r: 'any' } }] });
  const k = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: store(), wall: clock(10), rec: [REC, RQ] });
  eq('본문: 키 순서와 \\u 이스케이프가 달라도 같은 JSON 이면 q 항목', J(k, 'POST', '/t/q', { b: '가', a: { y: [2, 3], x: 1 } }).r, 'q');
  eq('본문: q 가 맞지 않거나 본문이 없으면 q 없는 항목', [J(k, 'POST', '/t/q', { b: '나' }).r, J(k, 'POST', '/t/q').r], ['any', 'any']);
}

{
  // 둘째 파일의 항목은 when 에 없는 스위치가 처음 값인지 보지 않는다. 같은 항목이 첫 파일에 있으면 지금처럼 409(settings)다
  const item = { m: 'POST', p: '/t/w', when: { model_target: 'image' }, status: 200, body: { ok: 1 } };
  const mkW = (rec) => { const k = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: store(), wall: clock(10), rec: rec }); J(k, 'POST', '/ctl/api', { model_target: 'image', coalesce_ms: 20 }); return k.request('POST', '/t/w', null); };
  const asB = mkW([REC, Object.assign({}, RB, { items: [item] })]), asFirst = mkW([{ recorded_at: '2026-01-01', lab: {}, series: {}, items: [item] }]);
  eq('둘째 파일의 when 항목은 다른 스위치가 켜져 있어도 답한다', [asB.status, asB.headers['X-Lab-Source']], [200, 'rec']);
  eq('첫 파일의 when 항목은 다른 스위치가 켜져 있으면 409(settings)', [asFirst.status, JSON.parse(asFirst.text).reason], [409, 'settings']);
}

{
  // over 로 답한 요청은 엔진을 부르지 않는다: API 상자의 수, 저장, 가상 시계가 그대로다
  const s = store(), c = clock(500), k = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: s, wall: c, rec: [REC, RB] });
  J(k, 'POST', '/ctl/api', { model_target: 'image' });
  const count0 = J(k, 'GET', '/state').api.count;
  let writes = 0; const set = s.setItem; s.setItem = (key, v) => { writes++; set(key, v); };
  c.t += 5;
  const n0 = k.info().now, r = k.request('GET', '/recommend/switch-test?nocache=1', null);
  eq('over 의 답은 출처 rec 이고 저장, 시계를 건드리지 않는다', [r.headers['X-Lab-Source'], writes, k.info().now === n0], ['rec', 0, true]);
  eq('over 의 답은 API 상자에 들지 않는다', J(k, 'GET', '/state').api.count, count0);
}

// ---- 두 번째 랩: 시드가 없는 엔진, 기록 조각(frag), 랩마다 다른 저장 키 -------------------
// 엔진은 시드를 받지 않을 수 있다(create(null)). 이 가짜 엔진은 처음 받은 시드를 적어 두고 /state 에 지금 장면의 조각을 합쳐 돌려준다
const seen2 = [];
const E2 = { VERSION: 1, ROUTES: [['GET', '/state']], create: (seed) => { seen2.push(seed); let ms = 0; return {
  now: () => ms / 1000, rev: () => 0, advance: (s) => { ms += s * 1000; }, snapshot: () => ({ rev: 0, ms: ms }),
  handle: (m, p) => (m === 'GET' && p === '/state' ? { status: 200, body: { ok: true } } : null) }; } };
const SR = { recorded_at: '2026-03-01', lab: { docs: 3 }, topics: { idx: ['base', 'built'], node: ['up'] },
  frag: { idx: { base: { docs: 0, segments: 0 }, built: { docs: 3, segments: 1 } } }, items: [] };
const SRB = { recorded_at: '2026-03-02', lab: { docs: 3 }, frag: { node: { up: { es: true } } }, series: {}, items: [] };
{
  const mk2 = (lab, rec, sto) => B.create({ lab: lab, engine: E2, seed: null, storage: sto || store(), wall: clock(10), rec: rec });
  const k = mk2('search', [SR, SRB]);
  eq('frag: 지금 칸이 아니어도 주제와 장면 이름으로 그 조각을 준다', [k.rec.frag('idx', 'base'), k.rec.frag('idx', 'built')], [{ docs: 0, segments: 0 }, { docs: 3, segments: 1 }]);
  eq('frag: 둘째 기록 파일의 조각도 찾는다', k.rec.frag('node', 'up'), { es: true });
  eq('frag: 없는 주제나 장면은 null', [k.rec.frag('idx', 'nope'), k.rec.frag('nope', 'base'), k.rec.frag('__proto__', 'base'), k.rec.frag('idx', 'constructor'), k.rec.frag(1, 'base')], [null, null, null, null, null]);
  const got = k.rec.frag('idx', 'base'); got.docs = 99;
  eq('frag: 돌려준 조각을 고쳐도 기록은 그대로다', k.rec.frag('idx', 'base').docs, 0);
  eq('frag: frag 가 없는 기록 파일(지금의 파이프라인)에서는 언제나 null', [rb0().frag('t', 'start'), rb0().frag('idx', 'base')], [null, null]);
  eq('시드가 없는 엔진도 요청에 답한다. 엔진은 시드로 null 을 받는다', [J(k, 'GET', '/state').ok, k.info().storageOk, seen2.every((x) => x === null)], [true, true, true]);

  // 두 랩이 같은 저장소를 써도 장면, 단계 체크용 진행 기록 키, 엔진 상태가 랩 이름이 붙은 다른 키에 든다
  const shared = store();
  const ls = mk2('search', [SR], shared), lp = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: shared, wall: clock(10), rec: [REC, RB] });
  ls.rec.setScene('idx', 'built'); lp.rec.setScene('t', 'b');
  eq('장면은 랩마다 다른 키에 든다', Object.keys(shared.m).filter((x) => /:scenes$/.test(x)).sort(), ['lab:pipeline:scenes', 'lab:search:scenes']);
  eq('한 랩의 장면을 옮겨도 다른 랩의 장면은 그대로다', [ls.rec.scene('idx'), lp.rec.scene('t'), JSON.parse(shared.m['lab:search:scenes']).at, JSON.parse(shared.m['lab:pipeline:scenes']).at], ['built', 'b', { idx: 'built', node: 'up' }, { t: 'b' }]);
  const ls2 = mk2('search', [SR], shared), lp2 = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: shared, wall: clock(10), rec: [REC, RB] });
  eq('다시 열어도 각자 자기 장면을 읽는다', [ls2.rec.scene('idx'), lp2.rec.scene('t')], ['built', 'b']);
  ls2.resetScenes();
  eq('한 랩의 장면만 되돌려도 다른 랩의 장면과 저장은 남는다', [ls2.rec.scene('idx'), lp2.rec.scene('t'), 'lab:pipeline:scenes' in shared.m, 'lab:search:scenes' in shared.m], ['base', 'b', true, false]);
  ls2.reset();
  eq('한 랩을 처음으로 되돌려도 다른 랩의 엔진 저장은 지우지 않는다', ['lab:pipeline:meta' in shared.m, 'lab:pipeline:scenes' in shared.m, 'lab:search:meta' in shared.m], [true, true, true]);
}
function rb0() { return B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: store(), wall: clock(10), rec: [REC, RB] }).rec; }

// install — 가짜 window
const calls = [];
const win = (lab) => ({
  document: { documentElement: { getAttribute: (n) => (n === 'data-lab' ? lab : null) } },
  localStorage: store(), LabSimPipeline: S, LAB_SEED_PIPELINE: SEED, Response: Response,
  fetch: (...args) => { calls.push(args); return Promise.resolve('원본'); },
});

(async () => {
  const w1 = win('pipeline'), original = w1.fetch;
  const be = B.install(w1);
  eq('install 이 window 에 둔다', [w1.LAB_BACKEND === be, w1.fetch !== original], [true, true]);
  const r = await w1.fetch('/health');
  eq('맡은 경로는 Response 로 답한다', [r instanceof Response, r.status, r.headers.get('X-Lab-Source'), await r.json()], [true, 200, 'sim', { ok: true, kafka: true, redis: true, cache_redis: true }]);
  const p = await w1.fetch('/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user_id: 'a1', video_id: 'c1', action: 'PLAY' }) });
  eq('POST 본문이 엔진에 닿는다', [p.status, (await p.json()).partition], [200, 3]);
  eq('주소는 .url 에서도 꺼낸다', (await w1.fetch({ url: '/state' })).status, 200);
  eq('정적 파일은 원래 fetch 로 간다', [await w1.fetch('css/lab-shell.css', { cache: 'no-store' }), calls.length, calls[0]], ['원본', 1, ['css/lab-shell.css', { cache: 'no-store' }]]);
  const w2 = win('cover'), f2 = w2.fetch;
  eq('cover 페이지는 건드리지 않는다', [B.install(w2), w2.fetch === f2, 'LAB_BACKEND' in w2], [null, true, false]);
  const w3 = win(null), f3 = w3.fetch;
  eq('data-lab 이 없으면 건드리지 않는다', [B.install(w3), w3.fetch === f3], [null, true]);
  const w5 = win('pipeline'); w5.LAB_REC_PIPELINE = REC;
  const b5 = B.install(w5), r5 = await w5.fetch('/monitor/alerts');
  eq('install 이 기록을 읽어 window.LabRec 으로 내보낸다', [w5.LabRec === b5.rec, w5.LabRec.at, r5.headers.get('X-Lab-Source'), (await r5.json()).rules[0].name], [true, '2026-01-01', 'rec', 'A']);
  eq('기록 파일이 없는 페이지에는 LabRec 이 없다', ['LabRec' in w1, 'rec' in be], [false, false]);
  const w6 = win('pipeline'); w6.LAB_REC_PIPELINE = REC; w6.LAB_REC_PIPELINE_B = RB;
  B.install(w6);
  const r6 = await w6.fetch('/t/status');
  eq('install 이 기록 파일 둘을 읽는다', [w6.LabRec.parts.map((p) => p.at), w6.LabRec.scene('t'), r6.headers.get('X-Lab-Source'), (await r6.json()).n], [['2026-01-01', '2026-01-02'], 'start', 'rec', 0]);
  const w7 = win('pipeline'); w7.LAB_REC_PIPELINE_B = RB;
  B.install(w7);
  eq('없는 전역은 건너뛴다', [w7.LabRec.parts.length, w7.LabRec.at], [1, '2026-01-02']);
  // 두 번째 랩: 엔진이나 기록 전역이 없으면 건너뛰고, 시드 전역은 없어도 된다
  const w8 = win('search'), f8 = w8.fetch;
  eq('검색 랩: 엔진 전역이 없으면 건드리지 않는다', [B.install(w8), w8.fetch === f8, 'LAB_BACKEND' in w8], [null, true, false]);
  const w9 = win('search'); w9.LabSimSearch = E2;
  const b9 = B.install(w9), r9 = await w9.fetch('/state');
  eq('검색 랩: 시드 전역이 없어도 엔진이 있으면 켜진다. 기록 전역이 없으면 LabRec 은 없다', [!!b9, r9.status, (await r9.json()).ok, 'LabRec' in w9], [true, 200, true, false]);
  const w10 = win('search'); w10.LabSimSearch = E2; w10.LAB_REC_SEARCH = SR;
  B.install(w10);
  eq('검색 랩: 기록 전역 하나만 있어도 읽고 없는 전역은 건너뛴다', [w10.LabRec.parts.length, w10.LabRec.frag('idx', 'built')], [1, { docs: 3, segments: 1 }]);
  const w11 = win('search'); w11.LabSimSearch = E2; w11.LAB_REC_SEARCH = SR; w11.LAB_REC_SEARCH_B = SRB;
  B.install(w11);
  eq('검색 랩: 기록 전역 둘을 이 순서로 읽는다', [w11.LabRec.parts.map((p) => p.at), w11.LabRec.frag('node', 'up')], [['2026-03-01', '2026-03-02'], { es: true }]);
  const w12 = win('pipeline'); w12.LabSimSearch = E2; w12.LAB_REC_SEARCH = SR;
  B.install(w12);
  eq('파이프라인 페이지는 검색 랩의 전역을 읽지 않는다', 'LabRec' in w12, false);
  eq('파이프라인 랩은 시드가 없으면 여전히 건너뛴다', (() => { const w = win('pipeline'); delete w.LAB_SEED_PIPELINE; return B.install(w); })(), null);

  eq('install 이 가상 시계를 내보낸다', typeof B.now === 'function' && Math.abs(B.now() - be.now()) < 1, true);

  // fetch 감싸개는 설정에서 정해지는 시간만큼 실제로 기다린다. 요청 머리도 엔진에 닿는다
  const quick = { VERSION: 1, create: () => ({ now: () => vt, rev: () => 0, advance: (s) => { vt += s; }, snapshot: () => ({}), produce: () => [],
    handle: (m, p, q, b, h) => p === '/slow' ? { status: 200, body: { client: (h || {})['x-client-id'] || null }, cost_ms: 120, headers: { 'Retry-After': '1' } }
      : p === '/later' ? { cost_ms: 80, resume: () => ({ status: 201, body: { done: true } }) } : null }) };
  const w4 = win('pipeline'); w4.LabSimPipeline = quick;
  B.install(w4);
  let t = Date.now();
  const rs = await w4.fetch('/slow', { headers: new Headers({ 'X-Client-Id': 'c2' }) });
  eq('fetch 가 cost_ms 만큼 기다렸다가 답한다', [Date.now() - t >= 110, rs.headers.get('X-Lab-Cost-Ms'), rs.headers.get('Retry-After'), (await rs.json()).client], [true, '120', '1', 'c2']);
  t = Date.now();
  const rl = await w4.fetch('/later', { method: 'POST' });
  eq('resume 이 있는 답은 기다린 뒤 끝낸 답이 온다', [Date.now() - t >= 70, rl.status, rl.headers.get('X-Lab-Cost-Ms'), (await rl.json()).done], [true, 201, '80', true]);

  console.log(`${pass} 통과, ${fail} 실패`);
  process.exit(fail ? 1 : 0);
})();
