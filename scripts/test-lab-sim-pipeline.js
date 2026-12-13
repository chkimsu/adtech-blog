#!/usr/bin/env node
// 가상 랩 엔진(js/lab-sim-pipeline.js)의 순수 로직 시험. DOM 이 없어도 돈다.
//
//   node scripts/test-lab-sim-pipeline.js
const S = require('../js/lab-sim-pipeline.js');
const SEED = require('../js/lab-seed-pipeline.js');

let pass = 0, fail = 0;
function eq(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  ok ? pass++ : fail++;
  console.log(`   ${ok ? '✓' : '✗'} ${name}${ok ? '' : `\n       기대 ${JSON.stringify(want)}\n       실제 ${JSON.stringify(got)}`}`);
}

// 예제 한 벌(16건)과 그 기대 답
const EX = {
  count: 16, partitions: { 1: 9, 3: 7 },
  rows: [
    [1, 'a1 c1', '390 True', '390 True', true], [1, 'a2 c1', '180 False', '180 False', true],
    [1, 'a2 c2', '90 True', '90 True', true], [1, 'a3 c2', '250 True', '250 True', true],
    [2, 'c1', '2 570 285.0 0.5', '2 570 285.0 0.5', true], [2, 'c2', '2 340 170.0 1.0', '2 340 170.0 1.0', true],
  ],
  run2keys: ['a1_2 c1_2', 'a2_2 c1_2', 'a2_2 c2_2', 'a3_2 c2_2', 'c1_2', 'c2_2'],
};
const mk = () => S.create(SEED);
const get = (e, p, q) => e.handle('GET', p, q || {}, null).body;
const post = (e, p, b) => e.handle('POST', p, {}, b || null);
const count = (xs, k) => xs.reduce((a, x) => (a[x[k]] = (a[x[k]] || 0) + 1, a), {});
const fs = require('fs'), REFDIR = process.env.LAB_REF_DIR;   // 로컬에서만 준다. 없으면 대조를 건너뛴다
const ref = (n) => (REFDIR && fs.existsSync(REFDIR + '/' + n) ? JSON.parse(fs.readFileSync(REFDIR + '/' + n, 'utf8')) : null);

console.log('순수 함수 — 파티션, 집계 규칙, 반올림');
{
  eq('murmur2', ['f39', 'u42', '유진'].map(S.murmur2), [2976278894, 4001587303, 3917015484]);
  eq('파티션', ['u42', 'f39', 'demo', 'a1', 'a2', 'a3', 'a1_2', 'a2_2', 'a3_2', '유진', 'me'].map((k) => S.partitionOf(k)),
     [3, 2, 3, 3, 1, 1, 3, 0, 3, 0, 3]);

  const run = (seq) => seq.reduce((acc, [a, t]) => { const [s, info] = S.applyRule(acc.s, a, t); acc.s = s; acc.notes.push([info.note, info.added]); return acc; }, { s: null, notes: [] });
  const r = run([['PLAY', 10], ['PLAY', 20], ['PAUSE', 70], ['PAUSE', 80], ['START', 90], ['PLAY', 100], ['START', 110], ['END', 120], ['SEEK', 130]]);
  eq('규칙의 note와 added', r.notes, [['open', 0], ['already_open', 0], ['close', 60], ['no_open_play', 0], ['start', 0], ['open', 0], ['start', 0], ['no_open_play', 0], ['unknown_action', 0]]);
  eq('규칙의 끝 상태', r.s, { playtime_sec: 60, completed: 1, open_play_ts: null, last_ts: 130, events: 9 });
  eq('PAUSE가 PLAY보다 과거면 닫지 않는다', run([['PLAY', 100], ['PAUSE', 90]]).notes[1], ['no_open_play', 0]);

  eq('반올림은 파이썬과 같다(정확한 절반은 짝수 쪽)',
     [[0.125, 2], [0.375, 2], [2.675, 2], [0.65625, 3], [783.8125, 2], [0.345, 2], [1.005, 2], [28 / 33, 3], [2.5, 0]].map(([x, nd]) => S.pyRound(x, nd)),
     [0.12, 0.38, 2.67, 0.656, 783.81, 0.34, 1.0, 0.848, 2]);
  eq('float 표기', [385, 30, 0.5, 1, 0, 1.5].map(S.pyNum), ['385.0', '30.0', '0.5', '1.0', '0.0', '1.5']);
}

console.log('초기 상태 — 시드');
{
  eq('시청 기록 수', SEED.pairs.length, 358);
  eq('영상 수', Object.keys(SEED.videos).length, 10);
  eq('id는 가짜 사용자와 영상뿐', SEED.pairs.every((p) => /^f\d\d$/.test(p[0]) && /^m\d\d$/.test(p[1])), true);
  eq('f39와 m09', SEED.pairs.find((p) => p[0] === 'f39' && p[1] === 'm09').slice(2), [346, 0, null, 1793262104, 5]);
  eq('f39가 본 영상', SEED.pairs.filter((p) => p[0] === 'f39').length, 9);
  eq('m09를 본 사람', SEED.pairs.filter((p) => p[1] === 'm09').length, 32);
  eq('m09 합계', SEED.videos.m09, [25082, 21]);
  eq('이벤트 합계', SEED.pairs.reduce((a, p) => a + p[6], 0), 2833);
}

console.log('엔진 — Kafka, 처리기, 피처 Redis, 시계');
{
  let e = mk();
  eq('처음 상태', [get(e, '/state').kafka.end_total, get(e, '/state').kafka.lag_total, get(e, '/features', { limit: 1000 }).pair_count, get(e, '/state').processor.stat.processed], [5110, 0, 358, 2833]);
  eq('m09 영상 줄', get(e, '/features', { limit: 1000 }).videos.find((v) => v.video_id === 'm09'),
     { video_id: 'm09', unique_viewers: 32, total_playtime_sec: 25082, avg_playtime_sec: 783.81, completion_rate: 0.656, completed_count: 21 });
  eq('f39와 m09 단건', get(e, '/features/f39/m09').features, { playtime_sec: 346, completed: 0, open_play_ts: null, last_ts: 1793262104, events: 5 });
  eq('/state의 칸', Object.keys(get(e, '/state')), ['now', 'kafka', 'processor', 'redis', 'api']);
  const REF = ref('state.json');
  if (REF) ['kafka', 'processor', 'redis', 'api'].forEach((k) => eq(`/state.${k}의 키가 원본과 같다`, Object.keys(get(e, '/state')[k]).sort(), Object.keys(REF[k]).sort()));

  const r = post(e, '/scenario/sample').body;
  eq('보낸 건수와 회차', [r.count, r.run, r.suffix, r.then], [EX.count, 1, '', null]);
  eq('파티션별 건수', count(r.sent, 'partition'), EX.partitions);
  eq('보낸 직후 lag', get(e, '/state').kafka.lag_total, EX.count);
  e.advance(1.9); eq('1.9초에는 아직 다름', get(e, '/check/sample').ok, false);
  e.advance(0.35);
  eq('2초가 지나면 대조 표 6줄이 OK', get(e, '/check/sample').rows.map((x) => [x.part, x.key, x.expected, x.actual, x.ok]), EX.rows);
  eq('끝난 뒤 숫자', [get(e, '/state').kafka.end_total, get(e, '/state').kafka.lag_total, get(e, '/features', { limit: 1000 }).pair_count, get(e, '/features', { limit: 1000 }).videos.length, get(e, '/state').processor.stat.processed],
     [5110 + EX.count, 0, 362, 12, 2833 + EX.count]);
  post(e, '/scenario/sample'); e.advance(2.5);
  eq('둘째 회차는 이름 뒤에 _2', get(e, '/check/sample').rows.map((x) => x.key), EX.run2keys);
  eq('둘째 회차도 OK, 첫 회차도 그대로 OK', [get(e, '/check/sample').ok, get(e, '/check/sample', { run: 1 }).ok], [true, true]);

  e = mk();
  const ev = (a, ts, id) => ({ event_id: id, user_id: 'x1', video_id: 'y1', action: a, ts, sent_at: e.now() });
  e.produce([ev('START', 1796800000, 'd1'), ev('PLAY', 1796800010, 'd2'), ev('PAUSE', 1796800070, 'd3'), ev('PAUSE', 1796800070, 'd3')]); e.advance(2.5);
  eq('중복은 한 번만 센다', [get(e, '/features/x1/y1').features.playtime_sec, get(e, '/state').processor.stat.dup_dropped], [60, 1]);
  e.produce([ev('PLAY', 1796800030, 'd4')]); e.advance(2.5);
  eq('마지막 시각보다 과거면 버린다', [get(e, '/features/x1/y1').features.playtime_sec, get(e, '/state').processor.stat.late_dropped], [60, 1]);

  e = mk();
  e.produce([ev('START', 1796800000, 'o1'), ev('PAUSE', 1796800070, 'o2'), ev('PLAY', 1796800010, 'o3')]); e.advance(2.5);
  eq('보류 창 안에서는 시각순으로 바로잡는다', [get(e, '/features/x1/y1').features.playtime_sec, get(e, '/state').processor.stat.reordered], [60, 1]);
  e = mk();
  eq('hold_sec 0', post(e, '/ctl/processor', { hold_sec: 0 }).body, { paused: '0', replay: '0', hold_sec: '0.0', delay_ms: '0' });
  e.produce([ev('START', 1796800000, 'o1'), ev('PAUSE', 1796800070, 'o2'), ev('PLAY', 1796800010, 'o3')]); e.advance(0.5);
  eq('보류가 없으면 받은 순서대로라 0초', [get(e, '/features/x1/y1').features.playtime_sec, get(e, '/state').processor.stat.late_dropped], [0, 1]);

  e = mk();
  post(e, '/ctl/processor', { paused: true }); post(e, '/scenario/sample'); e.advance(5);
  eq('멈춘 동안은 다름이고 lag가 남는다', [get(e, '/check/sample').ok, get(e, '/state').kafka.lag_total], [false, EX.count]);
  post(e, '/ctl/processor', { paused: false }); e.advance(2.5);
  eq('다시 켜면 OK', get(e, '/check/sample').ok, true);

  e = mk();
  eq('소문자 action도 받는다', post(e, '/events', { user_id: '유진', video_id: 'm09', action: 'play' }).body.partition, 0);
  eq('틀린 action은 400', post(e, '/events', { user_id: 'a1', video_id: 'c1', action: 'SEEK' }).status, 400);
  eq('칸이 빠지면 422', post(e, '/events', { user_id: 'a1', action: 'PLAY' }).status, 422);
  eq('모르는 경로는 null', e.handle('GET', '/model/info', {}, null), null);
  for (let i = 0; i < 50; i++) { post(e, '/scenario/sample'); e.advance(2.5); }
  eq('50번 뒤에도 저장 크기가 한도 안', JSON.stringify(e.snapshot()).length < 1000000, true);
  const e2 = S.create(SEED, JSON.parse(JSON.stringify(e.snapshot())));
  eq('저장했다 되살려도 같다', [get(e2, '/check/sample').ok, get(e2, '/state').kafka.end_total], [true, get(e, '/state').kafka.end_total]);
  eq('버전이 다르면 처음 상태', get(S.create(SEED, { v: 999 }), '/features', { limit: 1 }).pair_count, 358);
}

console.log('엔진 — 이벤트 추적과 저장소 조회');
{
  let e = mk();
  const t = post(e, '/trace/send', { user_id: 'demo', video_id: 'demo-v1', action: 'PLAY' }).body;
  eq('보낸 자리', [t.partition, t.offset, t.key, t.before, t.produce_ms], [3, 1094, 'feat:user:demo:video:demo-v1', null, null]);
  eq('보낸 응답의 칸', Object.keys(t), ['event', 'key', 'partition', 'offset', 'sent_at', 'acked_at', 'produce_ms', 'before']);
  const q = { partition: t.partition, offset: t.offset, event_id: t.event.event_id, user_id: 'demo', video_id: 'demo-v1' };
  let s1 = get(e, '/trace/status', q);
  eq('보류 중', [s1.applied, s1.partition.passed, s1.partition.lag, s1.kafka.offset, s1.redis.hash], [null, false, 1, 1094, null]);
  eq('Kafka 메시지의 시각은 보낸 시각과 같다', s1.kafka.timestamp_ms, t.sent_at * 1000);
  eq('Kafka 메시지의 칸', [Object.keys(s1.kafka), s1.kafka.key, s1.kafka.value.event_id === t.event.event_id], [['partition', 'offset', 'timestamp_ms', 'key', 'value'], 'demo', true]);
  eq('kafka=0이면 다시 읽지 않는다', get(e, '/trace/status', Object.assign({ kafka: 0 }, q)).kafka, null);
  eq('없는 오프셋은 메시지 없음', get(e, '/trace/status', Object.assign({}, q, { offset: 99999 })).kafka, null);
  e.advance(2.25); s1 = get(e, '/trace/status', q);
  eq('적용 뒤', [s1.applied.note, s1.partition.passed, s1.partition.lag, s1.redis.hash.playtime_sec, s1.redis.hash.open_play_ts === String(t.event.ts), s1.redis.viewers.count, s1.redis.viewers.has_user, s1.redis.rank.rank],
     ['open', true, 0, '0', true, 1, true, 11]);
  eq('중복 방지 키의 남은 시간', s1.redis.dedupe.ttl > 290 && s1.redis.dedupe.ttl <= 300, true);
  eq('처리기와 캐시 칸', [s1.processor, s1.redis.cache.key, s1.redis.cache.ttl, s1.redis.video.hash], [{ paused: false, hold_sec: 2, delay_ms: 0, alive: true }, 'cache:recommend:demo', -2, null]);
  eq('상태 응답의 칸', [Object.keys(s1), Object.keys(s1.redis), Object.keys(s1.partition)],
     [['now', 'kafka', 'partition', 'applied', 'processor', 'redis'], ['key', 'hash', 'video', 'viewers', 'rank', 'dedupe', 'cache'], ['partition', 'end', 'committed', 'lag', 'passed']]);
  const tail = get(e, '/inspect/kafka/tail', { n: 12 });
  eq('파티션 3의 끝에 한 건', [tail.partitions.length, tail.partitions[3].messages.length, tail.partitions[3].end], [4, 1, 1095]);
  eq('끝 조회의 칸', [Object.keys(tail), Object.keys(tail.partitions[3]), tail.n, tail.partitions[3].from_offset], [['topic', 'group', 'n', 'partitions', 'at'], ['partition', 'begin', 'end', 'committed', 'lag', 'from_offset', 'messages'], 12, 1094]);
  eq('n은 1에서 40 사이로 맞춘다', [get(e, '/inspect/kafka/tail', { n: 0 }).n, get(e, '/inspect/kafka/tail', { n: 99 }).n], [1, 40]);
  const pic = get(e, '/inspect/redis/picture');
  eq('안 그림의 수', [pic.counts['feat:user:*'], pic.counts['feat:video:*'], pic.last_applied.event_id], [359, 10, t.event.event_id]);   // 영상 해시는 재생 시간이 더해지거나 END가 와야 생긴다
  eq('안 그림의 칸', [Object.keys(pic), Object.keys(pic.counts), pic.feat_user.map((x) => x.key), pic.feat_video, pic.viewers.key, pic.viewers.count, pic.rank_n, pic.cache, pic.dedupe.length],
     [['at', 'last_applied', 'counts', 'feat_user', 'feat_video', 'viewers', 'rank', 'rank_n', 'cache', 'dedupe', 'stat'],
      ['feat:user:*', 'feat:video:*', 'viewers:*', 'cache:recommend:*', 'dedupe:*'], ['feat:user:demo:video:demo-v1'], [{ key: 'feat:video:demo-v1', fields: {} }], 'viewers:demo-v1', 1, 11, [], 1]);
  eq('빈 안 그림', (() => { const x = get(mk(), '/inspect/redis/picture'); return [x.last_applied, x.feat_user, x.feat_video, x.viewers, x.dedupe, x.counts['dedupe:*']]; })(), [null, [], [], null, [], 0]);
  const topic = get(e, '/inspect/kafka/topic');
  eq('토픽 설정', [topic.partitions.length, topic.group.state], [4, 'Stable']);
  eq('토픽의 컨슈머 그룹', [topic.group.id, topic.group.protocol, topic.group.members, topic.flink_group],
     ['playtime-agg', 'range', [{ member_id: 'cp-processor-processor-0001', client_id: 'cp-processor-processor', host: '/10.0.0.1', partitions: [0, 1, 2, 3] }], { id: 'flink-agg', state: 'Empty', protocol: '', members: [] }]);
  eq('토픽 설정 이름 순서', topic.configs.map((c) => c.name), ['retention.ms', 'retention.bytes', 'cleanup.policy', 'segment.bytes', 'segment.ms', 'min.insync.replicas', 'max.message.bytes', 'message.timestamp.type', 'compression.type']);
  ['inspect_kafka_tail', 'inspect_redis_picture', 'inspect_kafka_topic'].forEach((n) => { const R = ref(n + '.json'); if (R) eq(`${n}의 키가 원본과 같다`, Object.keys(get(e, '/' + n.replace(/_/g, '/'), { n: 12 })).sort(), Object.keys(R).sort()); });

  e = mk();
  const t2 = post(e, '/trace/send', { user_id: 'demo', video_id: 'demo-v1', action: 'PLAY' }).body; e.advance(2.25);
  e.advance(400);
  eq('수명이 다하면 중복 방지 키는 -2', get(e, '/trace/status', { partition: t2.partition, offset: t2.offset, event_id: t2.event.event_id, user_id: 'demo', video_id: 'demo-v1' }).redis.dedupe.ttl, -2);
  eq('틀린 action은 400', post(e, '/trace/send', { user_id: 'a1', video_id: 'c1', action: 'SEEK' }).status, 400);
  eq('칸이 빠지면 422', post(e, '/trace/send', { user_id: 'a1', video_id: 'c1' }).status, 422);
  eq('질의가 빠지면 422', e.handle('GET', '/trace/status', { partition: 3 }, null).status, 422);

  e = mk();
  const f = (a, ts, id) => Object.assign({ user_id: 'x1', video_id: 'y1', action: a, ts: ts, sent_at: e.now() }, id ? { event_id: id } : {});
  e.produce([f('START', 1796800000, 'q1'), f('PLAY', 1796800010.9), f('PAUSE', 1796800010.2, 'q3')]); e.advance(2.5);
  eq('소수 ts는 정수로 자른 뒤 줄 세운다', [get(e, '/features/x1/y1').features, get(e, '/state').processor.stat.reordered, get(e, '/state').processor.recent.map((x) => x.event_id).includes('x1-y1-1796800010-PLAY-noid')],
     [{ playtime_sec: 0, completed: 0, open_play_ts: null, last_ts: 1796800010, events: 3 }, 0, true]);

  e = mk();
  const r0 = e.rev();
  e.advance(5);
  eq('시계만 가면 rev는 그대로', e.rev(), r0);
  e.produce([f('START', 1796800000, 'r1')]);
  const r1 = e.rev();
  eq('보내면 rev가 바뀐다', r1 !== r0, true);
  e.advance(2.5);
  const r2 = e.rev();
  eq('적용되면 rev가 바뀐다', r2 !== r1, true);
  e.advance(5);
  eq('다시 시계만 가면 그대로', e.rev(), r2);
}

console.log('엔진 — API 상자가 센 요청');
{
  let e = mk();
  const top = (x) => x.recent[0] || {};
  const a0 = get(e, '/state').api;
  eq('처음에는 0건', [a0.count, a0.by_path, a0.recent], [0, {}, []]);
  eq('측정하던 값은 null', [a0.qps_10s, a0.latency_ms], [null, { p50: null, p95: null, p99: null, max: null }]);
  const r0 = e.rev();
  post(e, '/events', { user_id: 'a1', video_id: 'c1', action: 'PLAY' });
  let a = get(e, '/state').api;
  eq('이벤트 한 건 뒤 1건', a.count, 1);
  eq('경로 틀마다의 수', a.by_path, { '/events': { n: 1, p50: null, p99: null } });
  eq('최근 요청의 맨 앞', [a.recent.length, top(a).method, top(a).path, top(a).status, top(a).ms], [1, 'POST', '/events', 200, null]);
  eq('최근 요청의 칸과 시각', [Object.keys(top(a)), top(a).at], [['at', 'method', 'path', 'status', 'ms'], e.now()]);
  eq('최근 10초 건수는 null', a.qps_10s, null);
  eq('센 요청은 rev를 바꾼다', e.rev() !== r0, true);

  eq('상태 조회의 422도 세지 않는다', [e.handle('GET', '/trace/status', { partition: 3 }, null).status, get(e, '/state').api.count], [422, 1]);
  const r1 = e.rev();
  ['/state', '/health', '/batch/health', '/scenarios', '/inspect/kafka/tail', '/inspect/redis/picture', '/inspect/kafka/topic'].forEach((p) => get(e, p));
  a = get(e, '/state').api;
  eq('원본이 세지 않는 상태 조회 경로는 불러도 그대로', [a.count, Object.keys(a.by_path), e.rev()], [1, ['/events'], r1]);
  eq('맡지 않는 경로는 null', e.handle('GET', '/model/info', {}, null), null);
  eq('맡지 않는 경로를 불러도 그대로', get(e, '/state').api.count, 1);

  // 실험 페이지가 1초마다 읽는 폴백 경로는 가상 랩이 세지 않는다. 답은 그대로 하고 rev 도 바꾸지 않는다
  const f0 = get(e, '/state').api, rf = e.rev();
  const fb = e.handle('GET', '/fallback', {}, null);
  const f1 = get(e, '/state').api;
  eq('폴백 경로는 답한다', [fb && fb.status, !!(fb && fb.body)], [200, true]);
  eq('폴백 경로는 세지 않고 rev도 그대로', [f1.count, f1.by_path, f1.recent, e.rev()], [f0.count, f0.by_path, f0.recent, rf]);

  get(e, '/features/f39/m09'); post(e, '/scenario/sample'); post(e, '/events', { user_id: 'a1', action: 'PLAY' }); get(e, '/fallback');
  a = get(e, '/state').api;
  eq('경로 변수는 {이름}으로 바꾸고 경로 순서로 둔다', Object.keys(a.by_path), ['/events', '/features/{user_id}/{video_id}', '/scenario/{name}']);
  eq('422도 센다', [a.count, (a.by_path['/events'] || {}).n, (a.recent[0] || {}).status], [4, 2, 422]);
  eq('최근 요청은 최근 것부터 원래 경로로', a.recent.map((x) => x.method + ' ' + x.path), ['POST /events', 'POST /scenario/sample', 'GET /features/f39/m09', 'POST /events']);

  for (let i = 0; i < 40; i++) get(e, '/features', { limit: 1 });
  a = get(e, '/state').api;
  eq('합계는 상한이 없고 최근 요청은 12건을 보인다', [a.count, (a.by_path['/features'] || {}).n, a.recent.length], [44, 40, 12]);
  eq('최근 요청은 30건까지 저장한다', (e.snapshot().reqs || { recent: [] }).recent.length, 30);
  const e2 = S.create(SEED, JSON.parse(JSON.stringify(e.snapshot())));
  eq('저장했다 되살려도 수가 이어진다', [get(e2, '/state').api.count, get(e2, '/state').api.by_path, get(e2, '/state').api.recent], [a.count, a.by_path, a.recent]);
  eq('되돌리면(시드에서 다시 만들면) 0건', get(mk(), '/state').api.count, 0);
  eq('옛 버전의 저장은 버린다', get(S.create(SEED, Object.assign({}, e.snapshot(), { v: 1 })), '/state').api.count, 0);
  const REF = ref('state.json');
  if (REF && REF.api.recent.length) eq('최근 요청의 칸이 원본과 같다', Object.keys(top(a)).sort(), Object.keys(REF.api.recent[0]).sort());
  if (REF && Object.keys(REF.api.by_path).length) eq('경로 틀 칸이 원본과 같다', Object.keys(a.by_path['/features'] || {}).sort(), Object.keys(Object.values(REF.api.by_path)[0]).sort());
}

console.log('처리기 실험 — 2~7, 12, 16번');
{
  let e = mk();
  const stat = () => get(e, '/state').processor.stat, n = (v) => Number(v || 0);
  const play = (r) => get(e, `/features/${r.user_id}/${r.video_id}`).features.playtime_sec;
  let r = post(e, '/scenario/duplicate').body; e.advance(3);
  eq('2번: 재생 시간 60, 중복 버림 2', [play(r), n(stat().dup_dropped)], [60, 2]);
  post(e, '/ctl/processor', { hold_sec: 0 }); r = post(e, '/scenario/out_of_order').body; e.advance(1);
  eq('3번: hold 0이면 0초', play(r), 0);
  post(e, '/ctl/processor', { hold_sec: 2 }); r = post(e, '/scenario/out_of_order').body; e.advance(3);
  eq('3번: hold 2면 60초', play(r), 60);
  const late0 = n(stat().late_dropped);   // 3번의 hold 0 순서 바꿈이 이미 1을 더했다
  const nLate = () => (get(e, '/state').api.by_path['/scenario/{name}'] || { n: 0 }).n, req0 = nLate();
  const late = post(e, '/scenario/late');
  eq('4번: 기다렸다가 끝난다', [late.cost_ms, typeof late.resume, 'status' in late, nLate()], [3500, 'function', false, req0]);
  e.advance(3.5); const done = late.resume(); r = done.body; e.advance(3);
  eq('4번: 재생 시간 90, 늦어서 버림 +1, 기다린 초', [play(r), n(stat().late_dropped) - late0, r.then.waited_sec], [90, 1, 3.5]);
  eq('4번: 끝날 때 한 번, 끝난 상태 코드로 센다', [done.status, nLate() - req0], [200, 1]);
  eq('모르는 시나리오는 404', post(e, '/scenario/nope').status, 404);

  e = mk(); const end0 = get(e, '/state').kafka.end_total, done0 = n(stat().processed);
  const parts = (x) => x.sent.map((m) => m.partition).join('');
  const f1 = e.handle('POST', '/scenario/flood', { n: '1000' }, null).body; e.advance(10);
  eq('5번: 1000건이 들어가고 모두 처리된다', [get(e, '/state').kafka.end_total - end0, n(stat().processed) - done0, get(e, '/state').kafka.lag_total], [1000, 1000, 0]);
  eq('5번: 한 건도 잘리지 않고 남아 있다', get(e, '/state').kafka.partitions.reduce((a, p) => a + p.end - p.begin, 0), 1000);
  const f2 = e.handle('POST', '/scenario/flood', { n: '1000' }, null).body; e.advance(10);
  eq('5번: 누를 때마다 같은 1000건', [f1.count, parts(f1) === parts(f2)], [1000, true]);
  for (let i = 0; i < 3; i++) { e.handle('POST', '/scenario/flood', { n: '1000' }, null); e.advance(10); }
  eq('5번: 다섯 번 눌러도 저장 크기 한도 안', JSON.stringify(e.snapshot()).length < 2000000, true);

  e = mk(); post(e, '/ctl/processor', { delay_ms: 20, hold_sec: 0 }); e.handle('POST', '/scenario/flood', { n: '1000' }, null); e.advance(10);   // 기본 보류 2초를 빼야 10초 때 절반이다
  const half = get(e, '/state').kafka.lag_total; e.advance(15);
  eq('5번: 20ms 지연이면 20초쯤 걸린다', [half > 400 && half < 600, get(e, '/state').kafka.lag_total], [true, 0]);
  post(e, '/ctl/processor', { delay_ms: 0, paused: true }); e.handle('POST', '/scenario/flood', { n: '100' }, null); e.advance(5);
  eq('6번: 멈추면 lag만 쌓인다', get(e, '/state').kafka.lag_total, 100);
  post(e, '/ctl/processor', { paused: false }); e.advance(5);
  eq('6번: 재개하면 빠진다', get(e, '/state').kafka.lag_total, 0);

  e = mk();
  for (let i = 1; i <= 3; i++) { post(e, '/ctl/processor', { replay: true }); e.advance(5); eq(`7번: ${i}번째도 끝난다`, [n(stat().replays), get(e, '/state').kafka.lag_total], [i, 0]); }
  eq('7번: 남은 메시지가 없으면 시드의 시청 기록은 돌아오지 않는다', get(e, '/features', { limit: 1000 }).pair_count, 0);
  post(e, '/scenario/sample'); e.advance(3); post(e, '/ctl/processor', { replay: true }); post(e, '/ctl/processor', { replay: true }); e.advance(6);
  eq('7번: 겹쳐 눌러도 끝나고 남은 메시지로 다시 만든다', [get(e, '/state').kafka.lag_total, get(e, '/state').processor.info.buffered, get(e, '/features', { limit: 1000 }).pair_count > 0], [0, 0, true]);

  e = mk(); eq('12번: 처음은 한 대', get(e, '/state').processor.info.instances.length, 1);
  post(e, '/ctl/scale', { on: true }); e.advance(4);
  eq('12번: 두 대가 둘씩 맡는다', get(e, '/state').processor.info.instances.map((x) => x.assignment), [[0, 1], [2, 3]]);
  eq('12번: 인스턴스는 processor, processor-2 순서', get(e, '/state').processor.info.instances.map((x) => x.instance), ['processor', 'processor-2']);
  eq('12번: 그룹 구성원 둘', get(e, '/inspect/kafka/topic').group.members.length, 2);
  post(e, '/ctl/scale', { on: false }); e.advance(4);
  eq('12번: 되돌리면 한 대가 넷', get(e, '/state').processor.info.instances.map((x) => x.assignment), [[0, 1, 2, 3]]);

  e = mk(); post(e, '/events/raw', { key: 'broken', value: '{"user_id": "x", "video_id": "v1", "action": "PLAY", "ts": "abc"}' });
  post(e, '/events/raw', { key: 'broken', value: 'not json' }); e.advance(3);
  const dlq = get(e, '/inspect/kafka/dlq', { n: '2' });
  eq('16번: 처리기는 살아 있고 DLQ에 2건', [n(stat().dlq), dlq.messages.length, get(e, '/state').processor.alive], [2, 2, true]);
  eq('16번: DLQ로 보낸 메시지도 커밋이 지나가 lag이 남지 않는다', get(e, '/state').kafka.lag_total, 0);
  post(e, '/ctl/processor', { replay: true }); e.advance(5);
  eq('16번 뒤 재처리도 lag 0으로 끝나고 남은 메시지를 다시 읽어 DLQ가 는다',
     [get(e, '/state').kafka.lag_total, n(stat().replays), get(e, '/inspect/kafka/dlq').end, n(stat().dlq)], [0, 1, 4, 2]);
}

console.log('처리기 실험 — 더 본다(시나리오 답의 모양, 보관 개수, 재처리, 처리기 둘, 저장)');
{
  let e = mk();
  const st = () => get(e, '/state');
  const tag = /^[abcdefghjkmnpqrstuvwxyz23456789]{4}$/;
  const d1 = post(e, '/scenario/duplicate').body, d2 = post(e, '/scenario/duplicate').body;
  eq('시나리오 답의 칸은 원본 순서', Object.keys(d1), ['user_id', 'video_id', 'expected', 'name', 'title', 'what', 'watch', 'sent', 'then', 'count']);
  eq('누를 때마다 새 사용자(글자 표의 네 글자)', [tag.test(d1.user_id.slice(4)), d1.user_id.slice(0, 4), d1.user_id !== d2.user_id, d1.video_id, d1.count, d1.expected], [true, 'dup-', true, 'v1', 5, { playtime_sec: 60, dup_dropped_delta: 2 }]);
  const o = post(e, '/scenario/out_of_order').body;
  eq('순서 바꿈은 START, PAUSE, PLAY', [o.user_id.slice(0, 4), o.video_id, o.sent.map((x) => x.event.action), o.expected], ['ooo-', 'v2', ['START', 'PAUSE', 'PLAY'], { hold_sec_0: 0, hold_sec_2: 60 }]);
  post(e, '/ctl/processor', { hold_sec: 0.5 });
  const lt = post(e, '/scenario/late'); e.advance(2); const lb = lt.resume().body;
  eq('늦은 이벤트는 기다린 뒤에 한 건, 기다림은 hold + 1.5초', [lt.cost_ms, lb.count, Object.keys(lb.then), lb.then.waited_sec, lb.then.sent.map((x) => x.event.action), lb.then.sent[0].event.ts - lb.sent[0].event.ts], [2000, 3, ['waited_sec', 'sent'], 2, ['PAUSE'], 50]);
  eq('끝난 답을 다시 불러도 한 번만 보낸다', [lt.resume() === lt.resume(), st().kafka.end_total], [true, 5110 + 5 + 5 + 3 + 3 + 1]);

  e = mk();
  const f1 = e.handle('POST', '/scenario/flood', { n: '1000' }, null).body; e.advance(10);
  const f2 = e.handle('POST', '/scenario/flood', { n: '1000' }, null).body;
  const shape = (x) => JSON.stringify(x.sent.map((m) => [m.key, m.event.video_id, m.event.action, m.event.ts - x.sent[0].event.ts]));
  eq('1000건의 칸과 기대값', [Object.keys(f1), f1.expected, f1.then], [['expected', 'name', 'title', 'what', 'watch', 'sent', 'then', 'count'], { processed_delta: 1000 }, null]);
  eq('같은 사용자, 영상, action, 시각 간격이고 id만 새로', [shape(f1) === shape(f2), f1.sent[0].event.event_id !== f2.sent[0].event.event_id], [true, true]);
  const t0 = f1.sent[0].event.ts - (Math.floor(f1.sent[0].event.sent_at) - 3600);
  eq('시각은 누른 때의 가상 시계에서 한 시간 앞부터', [t0 >= 1 && t0 <= 30, f2.sent[0].event.ts - f1.sent[0].event.ts], [true, 10]);
  const share = Math.max(...Object.values(count(f1.sent, 'partition')));
  eq('보관 개수는 1000건이 한 파티션도 잘리지 않는 가장 작은 100의 배수 + 100', S.LOG_KEEP, Math.ceil(share / 100) * 100 + 100);
  eq('n이 작으면 그만큼', e.handle('POST', '/scenario/flood', { n: '7' }, null).body.count, 7);

  e = mk();
  const db0 = st().redis.dbsize;
  eq('재처리를 누르면 플래그만 켜진다', post(e, '/ctl/processor', { replay: true }).body, { paused: '0', replay: '1', hold_sec: '2', delay_ms: '0' });
  e.advance(1);
  eq('재처리 뒤 Redis 키 수가 줄고 플래그는 꺼진다', [st().redis.dbsize < db0, st().processor.ctl.replay, st().processor.stat], [true, '0', { replays: 1 }]);
  eq('시드의 시청 기록은 Kafka 메시지가 없어 돌아오지 않는다', [st().kafka.partitions.map((p) => p.end - p.begin), get(e, '/features/f39/m09').exists], [[0, 0, 0, 0], false]);

  e = mk();
  eq('처리기 추가의 답', post(e, '/ctl/scale', { on: true }).body, { instances: 2 });
  const tp = () => get(e, '/inspect/kafka/topic').group;
  eq('합류 뒤 3초는 배정이 없고 다시 맞추는 중', [tp().state, tp().members.map((m) => m.partitions), st().processor.info.assignment, st().processor.info.instances.map((x) => x.assignment)], ['PreparingRebalance', [[], []], '[]', [[], []]]);
  e.advance(3);
  eq('3초가 지나면 Stable', [tp().state, tp().members.map((m) => [m.client_id, m.partitions]), st().processor.info.instances.map((x) => x.instance), st().processor.info.assignment],
     ['Stable', [['cp-processor-processor', [0, 1]], ['cp-processor-processor-2', [2, 3]]], ['processor', 'processor-2'], '[0, 1, 2, 3]']);
  eq('둘째 처리기의 이름은 processor-2이고 컨테이너 이름(cp-processor-2)은 답에 나오지 않는다',
     [tp().members.map((m) => m.member_id), JSON.stringify([st().processor, tp(), get(e, '/inspect/redis/keys', { pattern: '*', limit: '500' })]).includes('"cp-processor-2')],
     [['cp-processor-processor-0001', 'cp-processor-processor-2-0002'], false]);
  eq('이미 두 대면 다시 맞추지 않는다', [post(e, '/ctl/scale', { on: true }).body, tp().state], [{ instances: 2 }, 'Stable']);
  eq('심장박동 키도 둘', get(e, '/inspect/redis/keys', { pattern: 'proc:info:*' }).keys.map((k) => k.key), ['proc:info:processor', 'proc:info:processor-2']);
  eq('본문이 없으면 422', post(e, '/ctl/scale', {}).status, 422);
  // 두 대면 대마다 자기 파티션을 초당 50건씩 처리한다. 더 많이 맡은 대가 끝나는 때가 다 끝나는 때다
  post(e, '/ctl/processor', { delay_ms: 20, hold_sec: 0 });
  const fl = e.handle('POST', '/scenario/flood', { n: '1000' }, null).body, by = count(fl.sent, 'partition');
  const most = Math.max(by[0] + by[1], by[2] + by[3]);
  e.advance(Math.floor(most / 50) - 1); const busy = st().kafka.lag_total;
  e.advance(2);
  eq('두 대면 20ms 지연에서 더 많이 맡은 대의 몫만큼 걸린다', [busy > 0, st().kafka.lag_total, most < 1000], [true, 0, true]);

  e = mk();
  post(e, '/events/raw', { value: 'not json' }); post(e, '/ctl/scale', { on: true }); post(e, '/scenario/duplicate'); e.advance(1);
  const snap = e.snapshot();
  eq('저장했다 되살리면 새 칸도 같다', (() => { const e2 = S.create(SEED, JSON.parse(JSON.stringify(snap))); return [e2.rev(), JSON.stringify(e2.snapshot()) === JSON.stringify(snap)]; })(), [snap.rev, true]);
  const broken = [['v', 2], ['procs', 3], ['rebalanceUntil', -1], ['tag', 0.5], ['dlq', null], ['dlq', { end: 0, log: [[snap.ms, 'k', {}]] }],
    ['parts', snap.parts.map((p) => Object.assign({}, p, { log: p.log.map((m) => [m[0], 5, m[2]]) }))]];   // 메시지 값은 객체나 글자만
  eq('새 칸이나 옛 버전이 어긋난 저장은 버리고 처음 상태', broken.map(([k, v]) => S.create(SEED, Object.assign({}, snap, { [k]: v })).rev()), broken.map(() => 0));
}

console.log('엔진 — 예약한 일(4번의 늦은 이벤트)');
{
  // 4번은 첫 세 건을 바로 보내고 늦은 PAUSE 한 건을 상태에 예약한다. 가상 시계가 예약 시각에 닿으면 advance 가 보낸다.
  // 상태에 들어 있으므로 저장되고, 그 상태를 되살린 다른 엔진(다른 탭)의 시계가 그 시각을 지나도 한 번만 들어간다
  let e = mk();
  const end = (x) => get(x, '/state').kafka.end_total, end0 = end(e);
  const nLate = (x) => (get(x, '/state').api.by_path['/scenario/{name}'] || { n: 0 }).n;
  const copy = (x) => S.create(SEED, JSON.parse(JSON.stringify(x.snapshot())));
  let lt = post(e, '/scenario/late');
  let snap = e.snapshot();
  eq('저장 형식은 5이고 예약한 일이 들어 있다', [S.VERSION, snap.v, snap.due.length, snap.due[0].at - snap.ms, snap.due[0].events.map((x) => [x.action, x.user_id.slice(0, 5)]), snap.done], [5, 5, 1, 3500, [['PAUSE', 'late-']], []]);
  eq('예약 번호는 예약할 때의 rev', [snap.due[0].id, snap.due[0].id <= snap.rev && snap.due[0].id > 0], [snap.rev, true]);
  e.advance(3.25);
  eq('예약 시각 전에는 보내지 않는다', [end(e) - end0, e.snapshot().due.length], [3, 1]);
  e.advance(0.25);
  snap = e.snapshot();
  eq('resume 을 부르지 않아도 시계가 예약 시각에 닿으면 보낸다', [end(e) - end0, snap.due, snap.done.length, nLate(e)], [4, [], 1, 0]);
  const where = snap.done[0][1][0], part = snap.parts[where[0]];
  eq('보낸 기록은 [번호, [[파티션, 오프셋]]]이고 그 자리에 늦은 한 건이 있다', [snap.done[0][0] > 0, where[1], part.log[part.log.length - 1][1].action], [true, part.base + part.log.length - 1, 'PAUSE']);
  eq('같은 시각의 처리기 바퀴가 먼저 돌고 그 뒤에 보낸다(그 시각에는 아직 읽지 않았다)', part.pos, part.base + part.log.length - 1);
  let lb = lt.resume().body;
  eq('그 뒤의 resume 은 다시 보내지 않고 보낸 자리를 답에 싣고 API 상자에 한 번 센다', [end(e) - end0, lb.then, nLate(e), lt.resume().body === lb],
     [4, { waited_sec: 3.5, sent: [{ partition: where[0], offset: where[1], key: lb.user_id, event: part.log[part.log.length - 1][1] }] }, 1, true]);

  // 예약 시각 전에 resume 을 부르면 시계를 그 시각까지 보낸다
  e = mk(); lt = post(e, '/scenario/late'); const t0 = e.now();
  lb = lt.resume().body;
  eq('예약 시각 전의 resume 은 시계를 예약 시각까지 보내고 보낸다', [e.now() - t0, lb.then.sent.length, end(e) - end0, e.snapshot().due.length], [3.5, 1, 4, 0]);

  // 저장한 상태를 되살린 엔진에서 끝낸다. 요청을 받은 엔진은 그대로 둔다
  e = mk(); lt = post(e, '/scenario/late');
  let e2 = copy(e);
  eq('예약이 있는 상태를 저장했다 되살리면 같다', JSON.stringify(e2.snapshot()) === JSON.stringify(e.snapshot()), true);
  e2.advance(1);
  lb = lt.resume(e2).body;
  eq('되살린 엔진을 넘기면 그 엔진에서 끝낸다(시계, 늦은 한 건, API 상자)', [e2.now() - e.now(), lb.then.sent.length, end(e2) - end0, nLate(e2), end(e) - end0, nLate(e), e.snapshot().due.length], [3.5, 1, 4, 1, 3, 0, 1]);
  const e3 = copy(e2); e3.advance(5); e2.advance(5);
  eq('한 번 보낸 예약은 되살린 엔진에서도 다시 보내지 않는다', [end(e3) - end0, end(e2) - end0, e3.snapshot().due.length], [4, 4, 0]);

  // 다른 엔진이 이미 보낸 상태를 넘겨받으면 보낸 자리만 싣는다
  e = mk(); lt = post(e, '/scenario/late'); e2 = copy(e); e2.advance(4);
  const sentAt = e2.snapshot().done[0][1][0];
  lb = lt.resume(e2).body;
  eq('이미 보낸 상태를 넘기면 다시 보내지 않고 보낸 자리를 싣는다', [end(e2) - end0, lb.then.sent.map((x) => [x.partition, x.offset, x.event.action]), nLate(e2)], [4, [[sentAt[0], sentAt[1], 'PAUSE']], 1]);

  // 처음 상태의 엔진(처음으로 되돌린 것과 같다)을 넘기면 아무것도 바꾸지 않는다
  e = mk(); lt = post(e, '/scenario/late'); e2 = mk(); const rev2 = e2.rev(), now2 = e2.now();
  const r3 = lt.resume(e2);
  eq('예약도 보낸 기록도 없는 엔진을 넘기면 보내지 않고 상태도 시계도 그대로다', [r3.status, r3.body.then, r3.body.count, e2.rev() - rev2, e2.now() - now2, end(e2) - end0, nLate(e2)], [200, { waited_sec: 3.5, sent: [] }, 3, 0, 0, 0, 0]);

  // 예약 둘은 시각 순서로 보낸다. hold 를 줄여 둘째 예약이 먼저 오게 한다
  e = mk(); const a = post(e, '/scenario/late'); post(e, '/ctl/processor', { hold_sec: 0.5 }); const b = post(e, '/scenario/late');
  eq('예약은 시각 순서로 놓인다', [e.snapshot().due.map((j) => j.at - e.snapshot().ms), a.cost_ms, b.cost_ms], [[2000, 3500], 3500, 2000]);
  e.advance(2);
  eq('먼저 온 시각의 예약만 보낸다', [e.snapshot().due.length, e.snapshot().done.length, end(e) - end0], [1, 1, 7]);
  e.advance(1.5);
  eq('나머지도 제 시각에 보낸다', [e.snapshot().due.length, e.snapshot().done.length, end(e) - end0, a.resume().body.then.sent.length, b.resume().body.then.sent.length], [0, 2, 8, 1, 1]);

  // 보낸 기록은 최근 20건만 남긴다
  e = mk(); post(e, '/ctl/processor', { hold_sec: 0 });
  for (let i = 0; i < 22; i++) { post(e, '/scenario/late'); e.advance(1.5); }
  eq('보낸 기록은 최근 20건', [e.snapshot().done.length, e.snapshot().due.length, JSON.stringify(copy(e).snapshot()) === JSON.stringify(e.snapshot())], [20, 0, true]);

  // 되살릴 때의 검사
  e = mk(); post(e, '/scenario/late');
  const sd = e.snapshot(); e.advance(4); const sx = e.snapshot();
  const job = sd.due[0], rec = sx.done[0];
  const bad = [[sd, 'due', null], [sd, 'due', [null]], [sd, 'due', [Object.assign({}, job, { id: 0 })]], [sd, 'due', [Object.assign({}, job, { id: sd.rev + 1 })]], [sd, 'due', [Object.assign({}, job, { at: sd.ms })]],
    [sd, 'due', [Object.assign({}, job, { at: 1.5 })]], [sd, 'due', [Object.assign({}, job, { events: [] })]], [sd, 'due', [Object.assign({}, job, { events: ['x'] })]], [sd, 'due', [Object.assign({}, job, { events: [{ action: 'PAUSE' }] })]],
    [sd, 'due', [Object.assign({}, job, { at: job.at + 1 }), job]], [sd, 'done', null], [sx, 'done', [[0, rec[1]]]], [sx, 'done', [[rec[0]]]], [sx, 'done', [[rec[0], [[9, 0]]]]], [sx, 'done', [[rec[0], [[0, -1]]]]],
    [sx, 'done', Array.from({ length: 21 }, () => rec)]];
  eq('예약이나 보낸 기록이 어긋난 저장은 버리고 처음 상태', bad.map(([base, k, v]) => S.create(SEED, Object.assign({}, base, { [k]: v })).rev()), bad.map(() => 0));
  eq('옛 저장 형식(3)은 버린다', S.create(SEED, Object.assign({}, sd, { v: 3 })).rev(), 0);
}

console.log('엔진 — 저장소 조회, 배치 경로, 깨진 메시지의 이유');
{
  let e = mk();
  const bk = (u, n) => get(e, '/inspect/kafka/by-key', { user_id: u, n: n || '30' });
  eq('키마다 가는 파티션', ['f01', 'f03', 'f39'].map((u) => bk(u).partition), [2, 1, 2]);
  eq('처음 상태에는 보관 기간이 지나 남은 메시지가 없다', [bk('유진').partition, bk('유진').matched, bk('유진').scanned, bk('유진').messages], [0, 0, 0, []]);
  ['zz1', 'zz2'].forEach((v) => post(e, '/events', { user_id: 'f39', video_id: v, action: 'PLAY' }));
  post(e, '/events', { user_id: 'f01', video_id: 'zz1', action: 'PLAY' });
  const k39 = bk('f39', '1');
  eq('키로 찾기의 칸과 규칙', [Object.keys(k39), k39.hash, k39.partitions, k39.rule], [['user_id', 'hash', 'partitions', 'partition', 'rule', 'matched', 'messages', 'begin', 'end', 'from_offset', 'read_until', 'scanned'], 828795246, 4, "murmur2('f39') = 828795246, 828795246 % 4 = 2"]);
  eq('그 파티션을 처음부터 다 읽고 맞는 것의 끝 n건', [k39.matched, k39.scanned, k39.messages.map((m) => m.value.video_id), k39.begin, k39.end, k39.from_offset, k39.read_until], [2, 3, ['zz2'], 1492, 1495, 1492, 1495]);
  eq('사용자가 빠지면 422', e.handle('GET', '/inspect/kafka/by-key', {}, null).status, 422);

  const msg = (q) => e.handle('GET', '/inspect/kafka/messages', q, null);
  const m = msg({ partition: '2', offset: '0', n: '2' }).body;
  eq('메시지 읽기의 칸', Object.keys(m), ['topic', 'partition', 'committed', 'lag', 'n', 'command', 'begin', 'end', 'from_offset', 'read_until', 'scanned', 'messages']);
  eq('시작보다 앞이면 시작부터 n건', [m.committed, m.lag, m.from_offset, m.read_until, m.scanned, m.messages.map((x) => x.offset), m.messages[0].key], [1492, 3, 1492, 1494, 2, [1492, 1493], 'f39']);
  eq('콘솔 명령', m.command, 'podman exec cp-kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:29092 --topic play_events --partition 2 --offset 1492 --max-messages 2 --property print.offset=true --property print.key=true --property print.timestamp=true');
  eq('음수면 끝에서 n건, n은 1에서 200 사이', [msg({ partition: '2', offset: '-1', n: '2' }).body.messages.map((x) => x.offset), msg({ partition: '2', n: '0' }).body.n, msg({ partition: '2', n: '999' }).body.n], [[1493, 1494], 1, 200]);
  eq('없는 파티션은 404', [msg({ partition: '9' }).status, msg({ partition: '9' }).body.detail], [404, '파티션은 [0, 1, 2, 3] 중 하나여야 합니다']);
  e.advance(3);

  const keys = (q) => get(e, '/inspect/redis/keys', q);
  const rk = keys({ pattern: 'dedupe:*', limit: '100' });
  eq('키 목록의 칸', Object.keys(rk), ['pattern', 'matched', 'shown', 'keys', 'command']);
  eq('중복 방지 키는 TTL 300초 안', [rk.matched, rk.keys.every((k) => k.type === 'string' && k.size === 1 && k.ttl > 290 && k.ttl <= 300), rk.command], [3, true, "scripts/redis-cli.sh --scan --pattern 'dedupe:*'"]);
  eq('심장박동 키는 TTL 10초', keys({ pattern: 'proc:info:*' }).keys, [{ key: 'proc:info:processor', type: 'hash', ttl: 10, size: 7 }]);
  eq('limit은 보이는 수만 줄이고 기본 패턴은 feat:user:*', [keys({ pattern: 'dedupe:*', limit: '1' }).shown, keys({ pattern: 'dedupe:*', limit: '1' }).matched, keys({}).pattern, keys({}).matched], [1, 3, 'feat:user:*', 361]);
  // 피처 Redis 의 키 수는 따로 센 수다. 처음 상태의 435개에 위에서 보낸 이벤트 셋이 만든 11개를 더한다:
  // 시청 기록 feat:user 3, 중복 방지 dedupe 3, 영상별 시청자 viewers:zz1 과 viewers:zz2, 최근 목록 recent:produced 와 recent:processed, 게이트웨이 통계 gw:stat
  eq('*는 피처 Redis의 키 전부이고 캐시 Redis 키는 따로', [keys({ pattern: '*', limit: '500' }).matched, get(e, '/state').redis.dbsize, keys({ pattern: 'cache:*' }).matched, get(mk(), '/state').redis.dbsize], [get(e, '/state').redis.dbsize, 435 + 11, 0, 435]);
  const glob = keys({ pattern: 'feat:user:f3[89]:video:m0?' });
  eq('?와 [ ]도 패턴이다', [glob.matched, glob.keys.every((k) => /^feat:user:f3[89]:video:m0.$/.test(k.key))], [SEED.pairs.filter(([u, v]) => /^f3[89]$/.test(u) && /^m0\d$/.test(v)).length, true]);

  const key = (name) => e.handle('GET', '/inspect/redis/key', name === undefined ? {} : { name: name }, null);
  const h = key('feat:user:f39:video:m09').body;
  eq('키 하나의 칸', Object.keys(h), ['key', 'type', 'ttl', 'size', 'truncated', 'command', 'value']);
  eq('해시', [h.type, h.ttl, h.size, h.truncated, h.command, h.value], ['hash', -1, 5, false, 'scripts/redis-cli.sh HGETALL feat:user:f39:video:m09', { playtime_sec: '346', completed: '0', open_play_ts: '', last_ts: '1793262104', events: '5' }]);
  const z = key('rank:videos').body;
  eq('정렬 집합은 점수 큰 순서로 순위를 붙인다', [z.type, z.command, z.value[0].rank, z.value.every((x, i, a) => i === 0 || a[i - 1].score >= x.score), Object.keys(z.value[0])], ['zset', 'scripts/redis-cli.sh ZREVRANGE rank:videos 0 199 WITHSCORES', 1, true, ['rank', 'member', 'score']]);
  const sv = key('viewers:m09').body;
  eq('집합은 정렬해 200개까지', [sv.type, sv.size, sv.value.length, sv.value.slice().sort().join() === sv.value.join(), sv.command], ['set', 32, 32, true, 'scripts/redis-cli.sh SMEMBERS viewers:m09']);
  const lv = key('recent:processed').body;
  eq('리스트는 앞에서 200줄', [lv.type, lv.size, lv.value.length, lv.value[0].user_id, lv.command], ['list', 3, 3, 'f01', 'scripts/redis-cli.sh LRANGE recent:processed 0 199']);
  const dk = key(rk.keys[0].key).body;
  eq('문자열은 JSON으로 읽힌다', [dk.type, dk.value, dk.command.startsWith('scripts/redis-cli.sh GET dedupe:')], ['string', 1, true]);
  eq('없는 키는 404, 이름이 빠지면 422', [key('nope:1').status, key('nope:1').body.detail, key().status], [404, 'nope:1은 TTL이 다 됐거나 지워져서 없는 키입니다', 422]);

  const eb = post(e, '/events/batch', { events: [{ user_id: 'b1', video_id: 'c9', action: 'start' }], lines: 'b1 c9 PLAY 1796800010\nbad line\n  b1  c9 end 1796800070  ' });
  eq('배치 전송은 events 다음에 lines', [eb.status, Object.keys(eb.body), eb.body.count, eb.body.sent.map((x) => [x.event.action, x.partition])], [200, ['count', 'sent'], 3, ['START', 'PLAY', 'END'].map((a) => [a, S.partitionOf('b1')])]);
  eq('보낼 이벤트가 없으면 400', [post(e, '/events/batch', { events: [], pad: 'x' }).status, post(e, '/events/batch', { lines: 'one two' }).body.detail], [400, '보낼 이벤트가 없습니다']);
  eq('항목의 action이 틀리면 400, 칸이 빠지면 422', [post(e, '/events/batch', { events: [{ user_id: 'a', video_id: 'b', action: 'SEEK' }] }).status, post(e, '/events/batch', { events: [{ user_id: 'a' }] }).body.detail.map((d) => d.where), post(e, '/events/batch', { events: 'x' }).status],
     [400, ['body.events.0.video_id', 'body.events.0.action'], 422]);
  const fb = post(e, '/features/batch', { pairs: [['f39', 'm09'], ['nobody', 'm01']] }).body;
  eq('배치 조회', [Object.keys(fb), fb.count, fb.items.map((x) => [x.key, x.exists]), fb.items[0].features.playtime_sec, fb.redis_ms, fb.round_trips],
     [['count', 'items', 'redis_ms', 'round_trips'], 2, [['feat:user:f39:video:m09', true], ['feat:user:nobody:video:m01', false]], 346, null, 1]);
  eq('배치 조회도 핫키를 센다', get(e, '/state').redis.hot.find((x) => x.key === 'feat:user:nobody:video:m01').count, 1);
  eq('pairs가 빠지거나 모양이 틀리면 422, 둘이 아니면 500', [post(e, '/features/batch', {}).status, post(e, '/features/batch', { pairs: [['a', 1]] }).status, post(e, '/features/batch', { pairs: [['a']] }).status], [422, 422, 500]);

  e = mk();
  const raw = (value) => post(e, '/events/raw', { value: value }).body;
  const r1 = raw('not json');
  eq('검사 없이 넣는다(키가 없으면 broken)', [Object.keys(r1), r1.partition, r1.key, r1.raw, r1.note], [['partition', 'offset', 'key', 'raw', 'note'], 3, 'broken', 'not json', '검사 없이 그대로 넣었고 처리기가 읽지 못하면 원문과 이유를 붙여 DLQ 토픽으로 보냅니다']);
  eq('본문이 비면 원본의 기본값', post(e, '/events/raw', {}).body.raw, '{"user_id": "x", "video_id": "v1", "action": "PLAY", "ts": "abc"}');
  ['{"a": 1', '[1, 2] x', '5', '  ', '{"a": 1,}', '"a\\qb"', '{"user_id": "x"}', '{"user_id": "x", "video_id": "v1", "action": "PLAY", "ts": null}'].forEach(raw);
  raw('{"user_id": "r1", "video_id": "v1", "action": "START", "ts": " 1796800000 "}');
  e.advance(3);
  const dq = get(e, '/inspect/kafka/dlq', { n: '100' });
  eq('DLQ 이유는 원본과 같은 문장', dq.messages.map((x) => x.value.why).reverse(), [
    'JSON이 아닙니다: Expecting value: line 1 column 1 (char 0)', "ts가 정수가 아닙니다: 'abc'",
    "JSON이 아닙니다: Expecting ',' delimiter: line 1 column 8 (char 7)", 'JSON이 아닙니다: Extra data: line 1 column 8 (char 7)',
    'JSON이지만 객체가 아닙니다: int', 'JSON이 아닙니다: Expecting value: line 1 column 3 (char 2)',
    'JSON이 아닙니다: Expecting property name enclosed in double quotes: line 1 column 9 (char 8)', 'JSON이 아닙니다: Invalid \\escape: line 1 column 3 (char 2)',
    '필드가 빠졌습니다: video_id, action, ts', 'ts가 정수가 아닙니다: None']);
  eq('DLQ 답의 칸', [Object.keys(dq), dq.topic, dq.end, dq.stat_dlq, Object.keys(dq.messages[0]), Object.keys(dq.messages[0].value)],
     [['topic', 'end', 'stat_dlq', 'messages'], 'play_events_dlq', 10, 10, ['partition', 'offset', 'timestamp_ms', 'key', 'value'], ['why', 'from_topic', 'partition', 'offset', 'key', 'raw', 'failed_at', 'instance']]);
  eq('최근 것이 먼저이고 원래 자리와 원문이 붙는다', [dq.messages[9].offset, dq.messages[9].value.partition, dq.messages[9].value.offset, dq.messages[9].value.raw, dq.messages[9].value.instance, dq.messages[9].key], [0, 3, 1094, 'not json', 'processor', 'broken']);
  eq('읽을 수 있는 것은 처리된다(ts 글자도 정수면)', get(e, '/features/r1/v1').features.last_ts, 1796800000);
  eq('Kafka에서 보면 JSON이 아닌 것은 글자 그대로', get(e, '/inspect/kafka/messages', { partition: '3', offset: '1094', n: '2' }).messages.map((x) => x.value), ['not json', { user_id: 'x', video_id: 'v1', action: 'PLAY', ts: 'abc' }]);
  for (let i = 0; i < 100; i++) raw('x');
  e.advance(1);
  const dq2 = get(e, '/inspect/kafka/dlq', { n: '999' });
  eq('DLQ는 최근 100건만 남기고 끝 오프셋은 모두 센다', [dq2.end, dq2.messages.length, dq2.messages[99].offset, dq2.stat_dlq, get(e, '/inspect/redis/key', { name: 'recent:dlq' }).size], [110, 100, 10, 110, 20]);
}

console.log('엔진 — Redis 키 종류와 개수(저장소 조회 페이지의 첫 표)');
{
  // 원본 랩의 키 종류 표와 같은 순서다
  const PATTERNS = ['feat:user:*', 'feat:video:*', 'viewers:*', 'idx:pairs', 'idx:videos', 'idx:user:*', 'rank:videos', 'hot:keys', 'cache:recommend:*', 'dedupe:*',
    'stat', 'proc:info:*', 'ctl:processor', 'ctl:api', 'gw:stat', 'gw:quota:*', 'recent:processed', 'recent:produced', 'recent:dlq', 'contract:item:*',
    'contract:items:by_processed', 'contract:impressions', 'retrieval:index', 'retrieval:indexer', 'meta:sample_runs', 'fl:feat:user:*', 'fl:stat', 'fl:dlq', 'fl:savepoints', 'fl:recent',
    'fl:late', 'fl:idx:pairs', 'fl:wm', 'fl:maxts', 'fl:info', 'meta:flink_runs', 'meta:flink_bases', 'hist_h:current', 'hist_h:meta', 'hist_h:g*',
    'blocks:log', 'blocks:runs', 'ctr:log', 'ctr:runs', 'ctr:sent', 'model:log', 'model:runs', 'batch:log', 'batch:runs', 'batch:kafka_dates'];
  const ov = (e) => e.handle('GET', '/inspect/redis/overview', {}, null);
  const counts = (b) => b.families.map((f) => [f.pattern, f.store, f.count, f.example]);
  // 패턴마다 키 목록 경로로 센 수와 이름 순서로 첫 키를 모은다. 표의 패턴은 서로 겹치지 않아 이 수가 모양별 개수와 같아야 한다
  const byKeys = (e, b) => b.families.map((f) => { const k = get(e, '/inspect/redis/keys', { pattern: f.pattern, limit: '1' }); return [f.pattern, f.store, k.matched, k.keys.length ? k.keys[0].key : null]; });
  let e = mk();
  const r0 = ov(e), b0 = r0.body;
  eq('처음 상태에서 200', r0.status, 200);
  eq('답의 칸', [Object.keys(b0), Object.keys(b0.stores), Object.keys(b0.stores.feat), Object.keys(b0.stores.cache), Object.keys(b0.families[0])],
     [['dbsize', 'scanned', 'memory_used', 'stores', 'families', 'command'], ['feat', 'cache'], ['alive', 'dbsize', 'memory_used'], ['alive', 'dbsize', 'memory_used'], ['pattern', 'type', 'store', 'count', 'example', 'what', 'who']]);
  eq('줄 수와 순서는 키 종류 표와 같고 처음 상태에는 그 외 줄이 없다', b0.families.map((f) => f.pattern), PATTERNS);
  eq('예제 보낸 횟수 줄의 설명', b0.families.find((f) => f.pattern === 'meta:sample_runs').what, '예제(1번 실험)를 보낸 횟수입니다');
  eq('메모리는 장비가 측정하는 값이라 null 이고 두 저장소 모두 살아 있다', [b0.memory_used, b0.stores.feat.memory_used, b0.stores.cache.memory_used, b0.stores.feat.alive, b0.stores.cache.alive], [null, null, null, true, true]);
  eq('읽은 키 수는 줄마다 센 수의 합이고 dbsize 는 피처 Redis 의 키 수', [b0.scanned, b0.dbsize, b0.stores.cache.dbsize],
     [b0.families.reduce((a, f) => a + f.count, 0), get(e, '/state').redis.dbsize, get(e, '/state').redis.cache_store.dbsize]);
  eq('읽은 키 수는 두 저장소의 키 수 합', b0.scanned, b0.stores.feat.dbsize + b0.stores.cache.dbsize);
  eq('줄마다 개수와 예시 키는 키 목록 경로로 센 것과 같다', counts(b0), byKeys(e, b0));
  eq('캐시 Redis 에 있는 줄은 추천 캐시와 쿼터 둘', b0.families.filter((f) => f.store === 'cache').map((f) => f.pattern), ['cache:recommend:*', 'gw:quota:*']);
  eq('명령 줄', b0.command, 'scripts/redis-cli.sh --scan | sort    (캐시 Redis는 scripts/redis-cli.sh --cache --scan)');
  eq('엔진이 쓰는 모양의 키는 처음 상태에도 있다', ['feat:user:*', 'feat:video:*', 'viewers:*', 'idx:pairs', 'idx:videos', 'idx:user:*', 'rank:videos', 'proc:info:*'].map((p) => b0.families.find((f) => f.pattern === p).count > 0), Array(8).fill(true));

  const user0 = b0.families.find((f) => f.pattern === 'feat:user:*').count;
  post(e, '/scenario/sample'); e.advance(3);
  const b1 = ov(e).body, fam1 = (p) => b1.families.find((f) => f.pattern === p);
  eq('예제를 보내면 시청 기록 키와 보낸 횟수 키가 는다', [fam1('feat:user:*').count - user0, fam1('meta:sample_runs').count, fam1('dedupe:*').count > 0], [4, 1, true]);
  eq('예시 키는 실제로 있는 키', ['feat:user:*', 'dedupe:*', 'meta:sample_runs'].map((p) => e.handle('GET', '/inspect/redis/key', { name: fam1(p).example }, null).status), [200, 200, 200]);
  eq('예제를 보낸 뒤에도 개수와 예시 키는 키 목록 경로로 센 것과 같다', counts(b1), byKeys(e, b1));
  // 되돌리기(대역의 reset) 뒤의 표는 test-lab-backend.js 가 본다

  // 처음 상태의 Kafka 에는 메시지가 없어 재처리가 집계를 모두 지우고 다시 쌓을 것이 없다
  e = mk(); post(e, '/ctl/processor', { replay: true }); e.advance(5);
  const r2 = ov(e), b2 = r2.body, fam2 = (p) => b2.families.find((f) => f.pattern === p);
  eq('재처리로 집계를 비운 뒤에도 200 이고 비운 모양은 0 개, 예시는 null', [r2.status, ...['feat:user:*', 'feat:video:*', 'viewers:*', 'idx:pairs', 'idx:videos', 'idx:user:*', 'dedupe:*'].map((p) => [fam2(p).count, fam2(p).example])],
     [200, ...Array(7).fill([0, null])]);
  eq('비운 뒤에도 읽은 키 수는 줄마다 센 수의 합', b2.scanned, b2.families.reduce((a, f) => a + f.count, 0));

  // 표에 없는 모양의 키를 저장 상태에 넣어 본다. 원본처럼 저장소마다 그 외 줄이 표 뒤에 붙는다.
  // 캐시 Redis 의 키는 추천 캐시 모양이어야 저장 상태가 받아들여지므로 엔진이 만든 추천 캐시 값을 다른 이름으로 옮긴다
  e = mk(); get(e, '/recommend/f39', { k: '5' });
  const snap = e.snapshot(), rec = Object.keys(snap.db).find((k) => k.startsWith('cache:recommend:'));
  snap.db['zz:other:2'] = { v: 'x' }; snap.db['zz:other:1'] = { h: { a: '1' } }; snap.db['cache:misc'] = snap.db[rec]; delete snap.db[rec];
  const b3 = ov(S.create(SEED, snap)).body, other = b3.families.slice(PATTERNS.length);
  eq('그 외 줄은 저장소마다 하나씩 표 뒤에', [b3.families.length - PATTERNS.length, other.map((f) => [f.pattern, f.type, f.store, f.count, f.example, f.what, f.who])],
     [2, [['그 외', 'hash,string', 'feat', 2, 'zz:other:1', '위 모양에 안 맞는 키', ''], ['그 외', 'string', 'cache', 1, 'cache:misc', '위 모양에 안 맞는 키', '']]]);
  eq('그 외 줄이 있어도 읽은 키 수는 줄마다 센 수의 합', b3.scanned, b3.families.reduce((a, f) => a + f.count, 0));
}

console.log('게이트웨이 — 13, 14번과 호출자 폭주');
{
  let e = mk();
  const hit = (h) => e.handle('GET', '/features/u1/v1', {}, null, h);
  const codes = (h, k) => Array.from({ length: k }, () => hit(h).status);
  post(e, '/ctl/api', { rate_limit_rps: 2, rate_limit_burst: 3, quota_per_min: 0 });
  eq('13번: 버스트 3건 뒤는 429', codes({ 'x-client-id': 'a' }, 8), [200, 200, 200, 429, 429, 429, 429, 429]);
  const r429 = hit({ 'x-client-id': 'a' });
  eq('13번: 기다릴 시간', [r429.body.error, r429.body.retry_after_ms, r429.headers['Retry-After']], ['rate_limited', 500, '1']);
  eq('13번: 다른 호출자는 따로 센다', hit({ 'x-client-id': 'b' }).status, 200);
  e.advance(1); eq('13번: 1초 뒤 2건이 찬다', codes({ 'x-client-id': 'a' }, 3), [200, 200, 429]);
  post(e, '/ctl/api', { rate_limit_rps: 0, quota_per_min: 5 });
  const q = codes({ 'x-client-id': 'q' }, 8), last = hit({ 'x-client-id': 'q' }).body;
  eq('13번: 분당 5건', [q, last.error, last.used], [[200, 200, 200, 200, 200, 429, 429, 429], 'quota_exceeded', 9]);
  e.advance(61); eq('13번: 분이 바뀌면 다시 받는다', hit({ 'x-client-id': 'q' }).status, 200);
  eq('ctl 값은 문자열', post(e, '/ctl/api', { quota_per_min: 0 }).body.quota_per_min, '0');
  eq('허용 밖 값은 400', post(e, '/ctl/api', { model_backend: 'x' }).status, 400);

  e = mk(); post(e, '/ctl/api', { max_body_kb: 1 });
  eq('되돌리기 모드의 벌크헤드 초기화', post(e, '/ctl/reset-bulkhead').status, 200);
  eq('14번: 큰 본문 413', e.handle('POST', '/events/batch', {}, { lines: 'x' }, { 'content-length': '3072' }).body.error, 'payload_too_large');
  eq('14번: 빠진 칸 422', post(e, '/events', { user_id: 'u1' }).body.error, 'schema_invalid');
  const tok = (scopes) => post(e, '/auth/token', { client: 'app', scopes: scopes }).body.token;
  const sec = (t) => e.handle('GET', '/secure/features/u1/v1', {}, null, t ? { authorization: 'Bearer ' + t } : {});
  eq('14번: 401, 403, 200', [sec().status, sec(tok(['recommend:read'])).status, sec(tok(['features:read'])).status], [401, 403, 200]);
  eq('14번: 서명이 틀리면 401', sec(tok(['features:read']).slice(0, -2) + 'xx').status, 401);
  eq('14번: 토큰은 세 마디', tok(['features:read']).split('.').length, 3);

  e = mk(); post(e, '/ctl/api', { quota_per_min: 60 });
  eq('폭주: 60건만 통과', e.handle('POST', '/chaos/noisy', { n: '300', client: 'noisy' }, null).body.status_counts, { 200: 60, 429: 240 });
  eq('폭주: 같은 분에 또 누르면 모두 429', e.handle('POST', '/chaos/noisy', { n: '300', client: 'noisy' }, null).body.status_counts, { 429: 300 });
  eq('폭주: 다른 호출자는 통과', e.handle('GET', '/features/f39/m09', {}, null, { 'x-client-id': 'yujin-app' }).status, 200);
  eq('폭주: 걸린 시간은 측정하지 않는다', e.handle('POST', '/chaos/noisy', { n: '10', client: 'z' }, null).body.ms, null);
}

console.log('게이트웨이 — 더 본다(서명 계산, 제어 플래그, 시계의 경계, 인증, 폭주, 저장)');
{
  const crypto = require('crypto');
  const bytes = (n, k) => Array.from({ length: n }, (_, i) => (i * 31 + k * 7 + 11) & 0xff);
  const hex = (b) => Buffer.from(b).toString('hex');
  const lens = [0, 1, 3, 55, 56, 57, 63, 64, 65, 119, 120, 127, 128, 129, 300];
  eq('SHA-256은 node 의 crypto 와 같다', lens.map((n) => hex(S.sha256(bytes(n, 1)))), lens.map((n) => crypto.createHash('sha256').update(Buffer.from(bytes(n, 1))).digest('hex')));
  const keyLens = [0, 20, 64, 65, 100];
  eq('HMAC-SHA256도 node 의 crypto 와 같다', keyLens.map((k) => hex(S.hmacSha256(bytes(k, 2), bytes(70, 3)))),
     keyLens.map((k) => crypto.createHmac('sha256', Buffer.from(bytes(k, 2))).update(Buffer.from(bytes(70, 3))).digest('hex')));

  // 제어 플래그
  let e = mk();
  const API_KEYS = ['slow_ms', 'feature_timeout_ms', 'cache_ttl_sec', 'model_backend', 'rate_limit_rps', 'rate_limit_burst', 'quota_per_min', 'max_body_kb', 'model_fail',
    'bulkhead_client', 'model_pool', 'coalesce_ms', 'history_timeout_ms', 'history_retries', 'history_slow_ms', 'history_slow_once', 'model_target', 'candidate_source'];
  const c0 = e.ctl();
  eq('ctl()은 api와 processor의 지금 값이고 모두 문자열', [Object.keys(c0), Object.keys(c0.api), Object.keys(c0.processor), Object.values(c0.api).concat(Object.values(c0.processor)).every((x) => typeof x === 'string')],
     [['api', 'processor'], API_KEYS, ['paused', 'replay', 'hold_sec', 'delay_ms'], true]);
  const c1 = post(e, '/ctl/api', { rate_limit_rps: 2, slow_ms: '300', model_backend: 'bentoml' }).body;
  eq('/ctl/api의 답은 모든 칸의 지금 값이고 실수 칸은 2.0으로 적는다', [Object.keys(c1), c1.rate_limit_rps, c1.slow_ms, c1.model_backend, e.ctl().api], [API_KEYS, '2.0', '300', 'bentoml', c1]);
  eq('빈 본문은 값을 바꾸지 않고 지금 값을 돌려준다', post(e, '/ctl/api', {}).body, c1);
  eq('허용 밖 값은 원본의 문구로 400', [{ model_backend: 'x' }, { model_target: 'x' }, { candidate_source: '' }].map((b) => [post(e, '/ctl/api', b).status, post(e, '/ctl/api', b).body.detail]),
     [[400, 'model_backend는 numpy, bentoml 중 하나여야 합니다'], [400, 'model_target은 code, image 중 하나여야 합니다'], [400, 'candidate_source는 popular, ann 중 하나여야 합니다']]);
  eq('400이면 같이 보낸 칸도 바꾸지 않는다', [post(e, '/ctl/api', { slow_ms: 5, model_target: 'x' }).status, e.ctl().api.slow_ms], [400, '300']);
  eq('꼴이 틀리면 422, 본문이 없어도 422', [post(e, '/ctl/api', { quota_per_min: 'x', rate_limit_rps: 1.5 }).body.detail.map((d) => [d.where, d.type]), post(e, '/ctl/api').status],
     [[['body.quota_per_min', 'int_parsing']], 422]);
  const REF_CTL = ref('phase2/exp13_rate_ctl.json');
  if (REF_CTL) eq('/ctl/api 답의 칸이 원본과 같다', Object.keys(c1), Object.keys(REF_CTL.body));

  // 레이트 리밋: 머리가 없는 호출자, 0.5건의 기다림, API 상자와 막은 수
  e = mk(); post(e, '/ctl/api', { rate_limit_rps: 0.5, rate_limit_burst: 1 });
  const f = (h) => e.handle('GET', '/features/f39/m09', {}, null, h);
  const n0 = get(e, '/state').api.count, ok1 = f(), no1 = f();
  eq('머리가 없으면 anon이고 0.5건이면 2초를 기다린다', [ok1.status, no1.status, no1.body, no1.headers],
     [200, 429, { error: 'rate_limited', client: 'anon', limit: '초당 0.5건, 버스트 1건', retry_after_ms: 2000, why: '이 클라이언트의 토큰 버킷이 비었으니 Retry-After만큼 기다렸다가 다시 보냅니다' }, { 'Retry-After': '2' }]);
  eq('게이트웨이가 막은 요청은 API 상자에 들지 않는다', get(e, '/state').api.count - n0, 1);
  eq('/state의 게이트웨이 칸', [get(e, '/state').api.gw.stat, get(e, '/state').api.gw.clients, get(e, '/state').api.gw.guarded], [{ '429_rate': 1 }, 1, ['/features', '/recommend', '/secure', '/events']]);
  e.advance(1); const half = f();
  e.advance(1);
  eq('1초 뒤에는 반 개라 1초를 더 기다리고, 2초 뒤에는 통과한다', [half.status, half.body.retry_after_ms, half.headers['Retry-After'], f().status], [429, 1000, '1', 200]);
  eq('지키지 않는 경로는 레이트 리밋도 보지 않는다', [0, 1, 2].map(() => post(e, '/ctl/processor', {}).status), [200, 200, 200]);
  const REF_RATE = ref('phase2/exp13_rate.json'), r429 = REF_RATE && REF_RATE.find((x) => x.body && x.body.error);
  if (r429) eq('429 레이트 리밋 답의 칸과 문구가 원본과 같다', [Object.keys(no1.body), no1.body.error === r429.body.error, no1.body.why === r429.body.why], [Object.keys(r429.body), true, true]);

  // 분당 쿼터: 분이 끝나기 0.5초 전, 카운터 키와 TTL
  e = mk(); post(e, '/ctl/api', { quota_per_min: 2 });
  e.advance(60 - (e.now() % 60) - 0.5);
  const edge = () => e.handle('GET', '/features/f39/m09', {}, null, { 'x-client-id': 'edge' });
  const qa = [edge(), edge(), edge()];
  eq('분이 끝나기 0.5초 전: 셋째는 429이고 1초 뒤에 다시 센다', [e.now() % 60, qa.map((r) => r.status), qa[2].body], [59.5, [200, 200, 429],
     { error: 'quota_exceeded', client: 'edge', quota_per_min: 2, used: 3, resets_in_sec: 1, why: '이 클라이언트가 이번 분 쿼터를 다 썼는데 쿼터는 순간 속도를 보는 레이트 리밋과 달리 기간 총량을 봅니다' }]);
  e.advance(1);
  eq('분이 바뀌면 새 카운터로 센다', edge().status, 200);
  const qk = get(e, '/inspect/redis/keys', { pattern: 'gw:quota:*' });
  eq('쿼터 카운터는 캐시 쪽 저장에 TTL 120초로 있다', [qk.matched, qk.keys.map((k) => [k.key.startsWith('gw:quota:edge:'), k.type, k.ttl]), get(e, '/inspect/redis/key', { name: qk.keys[0].key }).value],
     [2, [[true, 'string', 119], [true, 'string', 120]], 3]);
  eq('피처 쪽 키 목록에는 없고(막은 수 gw:stat 은 피처 쪽) 캐시 쪽 키 수에 든다',
     [get(e, '/inspect/redis/keys', { pattern: '*', limit: '500' }).keys.filter((k) => k.key.startsWith('gw:')).map((k) => k.key), get(e, '/state').redis.cache_store.dbsize], [['gw:stat'], 2]);
  e.advance(120);
  eq('120초가 지나면 카운터 키가 사라진다', [get(e, '/inspect/redis/keys', { pattern: 'gw:quota:*' }).matched, get(e, '/state').redis.cache_store.dbsize], [0, 0]);
  const REF_QUOTA = ref('phase2/exp13_quota.json'), q429 = REF_QUOTA && REF_QUOTA.find((x) => x.body && x.body.error);
  if (q429) eq('429 쿼터 답의 칸과 문구가 원본과 같다', [Object.keys(qa[2].body), qa[2].body.why === q429.body.why], [Object.keys(q429.body), true]);

  // 본문 크기
  e = mk(); post(e, '/ctl/api', { max_body_kb: 1 });
  const big = (p, len, m) => e.handle(m || 'POST', p, {}, m === 'GET' ? null : { events: [] }, { 'content-length': len });
  const b413 = big('/events/batch', '1025');
  eq('본문 크기 답의 칸과 문구', [b413.status, b413.body],
     [413, { error: 'payload_too_large', size_bytes: 1025, limit_kb: 1, why: '본문이 한도보다 크며 게이트웨이는 큰 요청을 뒤 서비스로 넘기지 않고 여기서 막습니다' }]);
  eq('1024바이트까지 받고, 읽을 수 없는 길이는 0, GET과 지키지 않는 경로는 보지 않는다',
     [big('/events/batch', '1024').status, big('/events/batch', 'abc').status, big('/features', '9999', 'GET').status, big('/ctl/processor', '9999').status], [400, 400, 200, 200]);
  eq('막은 수에 413을 센다', get(e, '/state').api.gw.stat, { 413: 1 });
  const REF_BIG = ref('phase2/exp14_big.json'), REF_BAD = ref('phase2/exp14_bad.json');
  if (REF_BIG) eq('413 답의 칸과 문구가 원본과 같다', [Object.keys(b413.body), b413.body.why === REF_BIG.body.why], [Object.keys(REF_BIG.body), true]);
  const s422 = post(e, '/events', { user_id: 'u1' }).body;
  if (REF_BAD) eq('422 답의 칸과 문구가 원본과 같다', [Object.keys(s422), Object.keys(s422.detail[0]), s422.detail.map((d) => d.where), s422.why === REF_BAD.body.why],
     [Object.keys(REF_BAD.body), Object.keys(REF_BAD.body.detail[0]), REF_BAD.body.detail.map((d) => d.where), true]);

  // 인증
  e = mk();
  const T = (b) => post(e, '/auth/token', b).body;
  const t1 = T({});
  eq('토큰 발급의 기본값과 칸', [Object.keys(t1), t1.header, Object.keys(t1.payload), t1.payload.sub, t1.payload.scope, t1.payload.exp - t1.payload.iat, t1.how, t1.note],
     [['token', 'header', 'payload', 'how', 'note'], { alg: 'HS256', typ: 'JWT' }, ['iss', 'sub', 'aud', 'scope', 'iat', 'exp', 'jti'], 'web-app', 'features:read', 600,
      'Authorization: Bearer <token> 헤더에 넣어 /secure/* 를 호출합니다', '실제 서비스에서는 SSO나 인증 서버가 발급하고 API는 공개키로 검증만 하지만 여기서는 설명용으로 API가 직접 만듭니다']);
  eq('발급 시각은 가상 시계이고 jti는 16진수 8자리로 매번 다르다', [t1.payload.iat, /^[0-9a-f]{8}$/.test(t1.payload.jti), T({}).payload.jti !== t1.payload.jti], [Math.floor(e.now()), true, true]);
  eq('수명은 5초에서 86400초 사이로 맞춘다', [T({ ttl_sec: 1 }), T({ ttl_sec: 1000000 })].map((t) => t.payload.exp - t.payload.iat), [5, 86400]);
  const u8 = T({ client: '유진', scopes: ['a', 'b'] }), seg = u8.token.split('.');
  eq('머리와 본문은 원본과 같은 JSON(공백 없이, 한글은 \\u 로)', [Buffer.from(seg[0], 'base64url').toString(), Buffer.from(seg[1], 'base64url').toString().includes('"sub":"\\uc720\\uc9c4","aud":"cp-api","scope":"a b"'),
     JSON.parse(Buffer.from(seg[1], 'base64url').toString())], ['{"alg":"HS256","typ":"JWT"}', true, u8.payload]);
  const odd = T({ client: String.fromCodePoint(0x20000) + String.fromCharCode(0x7f) + String.fromCharCode(0x2028) }).token.split('.')[1];
  eq('BMP 밖 글자는 서로게이트 둘로, DEL과 줄 구분 문자도 \\u 로', Buffer.from(odd, 'base64url').toString().includes('"sub":"\\ud840\\udc00\\u007f\\u2028"'), true);
  eq('토큰 본문의 꼴이 틀리면 422', [post(e, '/auth/token', { scopes: 'x' }).body.detail.map((d) => [d.where, d.type]), post(e, '/auth/token', { client: null, scopes: ['a', 1], ttl_sec: 'x' }).body.detail.map((d) => [d.where, d.type]), post(e, '/auth/token').status],
     [[['body.scopes', 'list_type']], [['body.client', 'string_type'], ['body.scopes.1', 'string_type'], ['body.ttl_sec', 'int_parsing']], 422]);

  e = mk();
  const sec = (h, path) => e.handle('GET', path || '/secure/features/f39/m09', {}, null, h);
  const bear = (t) => ({ authorization: 'Bearer ' + t });
  const none = sec({});
  eq('토큰이 없으면 401과 받는 법, WWW-Authenticate', [none.status, none.body, none.headers],
     [401, { detail: { error: 'unauthorized', why: 'Authorization: Bearer 헤더가 없습니다', how: 'POST /auth/token으로 토큰을 받아 헤더에 추가합니다' } }, { 'WWW-Authenticate': 'Bearer' }]);
  eq('Bearer가 아니거나 비어 있으면 없는 것과 같다', [sec({ authorization: 'Basic abc' }).body, sec({ authorization: 'bearer   ' }).body], [none.body, none.body]);
  eq('세 마디가 아니면 401', [sec(bear('a.b')).body.detail, sec(bear('a.b.c.d')).status], [{ error: 'unauthorized', why: '토큰 모양이 아니며 점으로 나뉜 세 조각(헤더.본문.서명)이어야 합니다' }, 401]);
  const wrong = sec(bear(T({ scopes: ['recommend:read', 'x'] }).token));
  eq('범위가 모자라면 403과 need, have', [wrong.status, wrong.body, wrong.headers],
     [403, { detail: { error: 'forbidden', need: 'features:read', have: ['recommend:read', 'x'], sub: 'web-app', why: '토큰은 유효하지만 features:read 권한(스코프)이 없어서 누구인지는 맞아도(인증) 할 수 있는 일이 아닙니다(인가)' } }, undefined]);
  const good = T({ client: 'app', ttl_sec: 5 }), forged = good.token.split('.');
  forged[1] = Buffer.from(JSON.stringify(Object.assign({}, good.payload, { scope: 'features:read admin' }))).toString('base64url');
  eq('본문을 바꾸면 서명이 맞지 않는다', sec(bear(forged.join('.'))).body.detail, { error: 'unauthorized', why: '토큰을 다른 비밀키로 만들었거나 본문이 바뀌어 서명이 맞지 않습니다' });
  const in200 = sec(bear(good.token));
  eq('맞으면 피처와 auth', [in200.status, Object.keys(in200.body), in200.body.auth, in200.body.features.playtime_sec], [200, ['key', 'exists', 'features', 'redis_ms', 'round_trips', 'auth'], { sub: 'app', scope: 'features:read', exp: good.payload.exp }, 346]);
  const who = sec(bear(good.token), '/secure/whoami');
  eq('whoami는 claims와 note', [who.status, Object.keys(who.body), who.body.claims, who.body.note], [200, ['claims', 'note'], good.payload, '토큰이 유효하고 features:read 스코프가 있어 통과했습니다']);
  e.advance(6);
  eq('만료는 가상 시계로 본다', sec(bear(good.token)).body.detail, { error: 'unauthorized', why: `만료됨 (exp ${good.payload.exp}, 지금 ${Math.floor(e.now())})` });
  eq('막은 수에 401과 403도 센다', get(e, '/state').api.gw.stat, { 401: 7, 403: 1 });
  eq('401과 403은 게이트웨이 뒤에서 나므로 API 상자에 든다', Object.keys(get(e, '/state').api.by_path), ['/auth/token', '/secure/features/{user_id}/{video_id}', '/secure/whoami']);
  const s1 = get(e, '/auth/service-token');
  eq('서비스 토큰의 칸', [Object.keys(s1), Object.keys(s1.payload), s1.payload.sub, s1.payload.aud, s1.payload.scope, s1.payload.exp - s1.payload.iat, s1.payload.iat <= Math.floor(e.now())],
     [['token', 'payload', 'used_for'], ['iss', 'sub', 'aud', 'scope', 'iat', 'exp'], 'cp-api', 'cp-model', 'model:predict', 3600, true]);
  eq('서비스 토큰도 같은 열쇠로 서명해 /secure에서는 범위가 모자란 403', [sec(bear(s1.token)).status, sec(bear(s1.token)).body.detail.sub], [403, 'cp-api']);
  e.advance(3000); const s2 = get(e, '/auth/service-token');
  e.advance(600); const s3 = get(e, '/auth/service-token');
  eq('남은 시간이 60초보다 많으면 같은 토큰이고 아니면 새로 만든다', [s2.token === s1.token, s3.token !== s2.token, s3.payload.iat > s2.payload.iat, s3.payload.exp - e.now() > 60], [true, true, true, true]);
  [['phase2/exp14_good_token.json', t1, (b) => [Object.keys(b), Object.keys(b.payload), b.how, b.note]], ['phase2/exp14_service_token.json', s1, (b) => [Object.keys(b), Object.keys(b.payload), b.used_for]],
   ['phase2/exp14_no_token.json', none.body, (b) => [Object.keys(b.detail), b.detail.why, b.detail.how]], ['phase2/exp14_wrong.json', wrong.body, (b) => [Object.keys(b.detail), b.detail.error]],
   ['phase2/exp14_good.json', in200.body, (b) => [Object.keys(b), Object.keys(b.auth)]]].forEach(([n, mine, pick]) => {
    const R = ref(n);
    if (R) eq(`${n.slice(7, -5)}의 칸과 문구가 원본과 같다`, JSON.stringify(pick(mine)) === JSON.stringify(pick(R.body)), true);
  });
  const REF_NT = ref('phase2/exp14_no_token.json');
  if (REF_NT) eq('401의 WWW-Authenticate가 원본과 같다', none.headers['WWW-Authenticate'] === REF_NT.headers['www-authenticate'], true);

  // 폭주
  e = mk();
  const nz = (q) => e.handle('POST', '/chaos/noisy', q, null);
  const d0 = nz({}).body;
  eq('폭주의 기본값과 칸', [Object.keys(d0), d0.client, d0.sent, d0.status_counts, d0.ms, d0.ctl],
     [['client', 'sent', 'status_counts', 'ms', 'ctl'], 'noisy', 200, { 200: 200 }, null, { rate_limit_rps: '0', rate_limit_burst: '5', quota_per_min: '0' }]);
  eq('n은 1에서 2000 사이, 숫자가 아니면 422', [nz({ n: '0' }).body.sent, nz({ n: '5000' }).body.sent, nz({ n: 'x' }).status, nz({ concurrency: 'x' }).status], [1, 2000, 422, 422]);
  const firstPair = SEED.pairs.map((p) => p[0] + '|' + p[1]).sort()[0].split('|');
  nz({ n: '51' });
  eq('시청 기록 쌍 앞 50개를 차례로 부른다', get(e, '/state').api.recent.slice(0, 2).map((x) => x.path), ['/chaos/noisy', `/features/${firstPair[0]}/${firstPair[1]}`]);
  post(e, '/ctl/api', { rate_limit_rps: 1, rate_limit_burst: 5 });
  const c5 = get(e, '/state').api.count, d1 = nz({ n: '20', client: 'burst' }).body;
  eq('레이트 리밋이면 버스트만큼 통과하고 같은 순간이라 다시 차지 않는다', [d1.status_counts, d1.ctl], [{ 200: 5, 429: 15 }, { rate_limit_rps: '1.0', rate_limit_burst: '5', quota_per_min: '0' }]);
  eq('통과한 피처 조회와 폭주 요청만 API 상자에 든다', get(e, '/state').api.count - c5, 6);
  e = mk(); post(e, '/ctl/processor', { replay: true }); e.advance(1);
  eq('시청 기록이 없으면 u1, v1을 부른다', [nz({ n: '3' }).body.status_counts, get(e, '/state').api.recent[1].path], [{ 200: 3 }, '/features/u1/v1']);

  // 벌크헤드
  e = mk(); post(e, '/ctl/api', { bulkhead_client: 1 });
  const run = (x, k) => Array.from({ length: k }, () => x.handle('GET', '/features/f39/m09', {}, null, { 'x-client-id': 'r' }).status);
  const rb = post(e, '/ctl/reset-bulkhead').body, a1 = get(e, '/state').api;
  eq('벌크헤드 초기화의 답은 /state의 두 칸과 같다', [Object.keys(rb), rb.bulkhead, rb.coalesce], [['bulkhead', 'coalesce'], a1.bulkhead, a1.coalesce]);
  eq('호출자별 동시 한도가 1이어도 요청이 하나씩 끝나 막히지 않는다', [run(e, 5), a1.bulkhead.client_limit, a1.bulkhead.inflight, a1.bulkhead.rejected], [[200, 200, 200, 200, 200], 1, {}, 0]);

  // 저장과 되살리기
  e = mk(); post(e, '/ctl/api', { rate_limit_rps: 1, rate_limit_burst: 3 }); run(e, 2);
  let e2 = S.create(SEED, JSON.parse(JSON.stringify(e.snapshot())));
  eq('저장했다 되살려도 토큰 버킷이 이어진다', [run(e2, 2), run(e, 2), get(e2, '/state').api.gw.clients], [[200, 429], [200, 429], 1]);
  e = mk(); post(e, '/ctl/api', { quota_per_min: 3 }); e.advance(30); run(e, 2);
  e2 = S.create(SEED, JSON.parse(JSON.stringify(e.snapshot())));
  eq('분 중간에 저장했다 되살려도 쿼터 카운터와 설정이 남고, 처음으로 되돌리면 꺼진다', [run(e2, 2), run(e, 2), e2.ctl().api.quota_per_min, run(mk(), 4)], [[200, 429], [200, 429], '3', [200, 200, 200, 200]]);
  e = mk(); post(e, '/ctl/api', { rate_limit_rps: 1, rate_limit_burst: 3 }); run(e, 1); e.advance(1);
  const snap = e.snapshot();
  eq('저장 형식에 토큰 버킷이 있고 되살리면 같다', [Object.keys(snap.buckets), S.create(SEED, JSON.parse(JSON.stringify(snap))).rev()], [['r'], snap.rev]);
  const brokenB = [undefined, null, [], { r: [1] }, { r: ['1', snap.ms] }, { r: [-1, snap.ms] }, { r: [1, snap.ms + 1] }, { r: [1, 0.5] }, { r: [1, snap.ms, 0] }];
  eq('토큰 버킷이 어긋난 저장은 버리고 처음 상태', brokenB.map((v) => S.create(SEED, Object.assign({}, snap, { buckets: v })).rev()), brokenB.map(() => 0));
  e = mk(); post(e, '/ctl/api', { quota_per_min: 1 }); run(e, 2);
  const qs = e.snapshot(), qkey = Object.keys(qs.db).find((k) => k.startsWith('gw:quota:'));
  eq('쿼터 카운터와 막은 수가 든 저장은 받아들인다', [qs.db[qkey].v, typeof qs.db[qkey].x, qs.db['gw:stat'].h, S.create(SEED, JSON.parse(JSON.stringify(qs))).rev()], ['2', 'number', { '429_quota': '1' }, qs.rev]);
  const withDb = (k, v) => Object.assign({}, qs, { db: Object.assign({}, qs.db, { [k]: v }) });
  const brokenQ = [[qkey, { v: 'abc', x: qs.db[qkey].x }], [qkey, { v: '2' }], [qkey, { v: '-1', x: qs.db[qkey].x }], [qkey, { h: { n: '2' } }],
    ['gw:stat', { h: { '429_quota': 'zz' } }], ['gw:stat', { h: { '429_quota': '1.5' } }], ['gw:stat', { v: '1' }]];
  eq('쿼터 카운터가 숫자 글자가 아니거나 만료 시각이 없거나, 막은 수가 정수 글자가 아닌 저장은 버리고 처음 상태',
     brokenQ.map(([k, v]) => S.create(SEED, withDb(k, v)).rev()), brokenQ.map(() => 0));
}

console.log('추천 — 9, 10, 11, 15, 20번');
{
  const M = require('../js/lab-model-pipeline.js');
  eq('가중치 개수', [M.w1, M.w2, M.w3].map((b) => Buffer.from(b, 'base64').length / 4), [6 * 256, 256 * 128, 128]);
  eq('옮긴 가중치의 점수가 원본과 같다', M.vectors.map((v) => S.score(M, v.x)), M.vectors.map((v) => v.score));
  let e = mk();
  const rec = (u, q) => e.handle('GET', '/recommend/' + u, q || { k: '5' }, null);
  const a = rec('u1').body, b = rec('u1').body;
  eq('9번: 첫 요청은 MISS, 둘째는 HIT', [a.cache, b.cache, b.source], ['MISS', 'HIT', 'cache']);
  eq('9번: 점수 내림차순 5편', [a.items.length, a.items.every((x, i) => i === 0 || a.items[i - 1].score >= x.score)], [5, true]);
  eq('9번: 같은 상태면 같은 답', JSON.stringify(a.items) === JSON.stringify(b.items), true);
  eq('9번: 장비가 내던 시간은 null', [a.timings.redis_ms, a.timings.model_ms], [null, null]);
  e.advance(31); eq('9번: TTL 30초가 지나면 다시 MISS', rec('u1').body.cache, 'MISS');
  post(e, '/ctl/api', { slow_ms: 300 }); post(e, '/ctl/flush-cache');
  const slow = rec('u1');
  eq('10번: 200ms 타임아웃 뒤 인기순 폴백', [slow.body.source, slow.body.timed_out_after_ms, slow.cost_ms], ['fallback', 200, 200]);
  post(e, '/ctl/api', { slow_ms: 100 }); eq('10번: 타임아웃 안이면 제 답', [rec('u2').body.source === 'fallback', rec('u3').cost_ms], [false, 100]);

  e = mk(); post(e, '/ctl/breaker/reset'); post(e, '/ctl/api', { model_backend: 'bentoml', model_fail: 1 });
  const br = () => get(e, '/state').api.breaker;
  const four = [0, 1, 2, 3].map((i) => rec('cb-' + i, { k: '3', nocache: '1' }).body);
  eq('15번: 세 번 실패하면 열리고 넷째는 부르지 않는다', [br().state, br().stats.failures, br().stats.short_circuits, four.every((x) => !!x.backend_error)], ['open', 3, 1, true]);
  post(e, '/ctl/api', { model_fail: 0 }); e.advance(5); eq('15번: 5초 뒤 남은 시간', br().half_open_in_sec, 5);
  e.advance(5.1); const trial = rec('cb-test', { k: '3', nocache: '1' }).body;
  eq('15번: 10초 뒤 한 번 시험하고 닫힌다', [br().state, br().stats.closed, trial.backend], ['closed', 1, 'bentoml']);
  eq('모델 서버가 성공한 답의 점수는 지어내지 않는다', trial.items.every((x) => x.score === null), true);

  e = mk(); post(e, '/ctl/api', { history_slow_ms: 300, history_timeout_ms: 50, history_retries: 1, history_slow_once: 1 });
  const h = rec('f39', { k: '5', nocache: '1' });
  eq('20번: 첫 시도만 늦으면 다시 시도가 통한다', [h.body.history.attempts, h.body.history.timeout_ms, !!h.body.degraded], [2, 50, false]);
  post(e, '/ctl/api', { history_slow_once: 0 });
  eq('20번: 계속 늦으면 저하된 답', !!rec('f39', { k: '5', nocache: '1' }).body.degraded, true);

  e = mk(); for (let i = 0; i < 30; i++) e.handle('GET', '/features/f39/m09', {}, null);
  const hot = JSON.stringify(get(e, '/state').redis);
  eq('11번: 몰린 키가 핫키에 보인다', hot.indexOf('f39') >= 0, true);
  post(e, '/ctl/reset-hot'); eq('11번: 지우면 사라진다', JSON.stringify(get(e, '/state').redis.hot || []).indexOf('f39'), -1);

  e = mk(); post(e, '/ctl/processor', { replay: true }); e.advance(5);
  eq('재처리로 비어도 추천은 오류 없이 답한다', [rec('f39').status, Array.isArray(rec('f39').body.items)], [200, true]);
}

console.log('추천 — 더 본다(모델 입력, 답의 칸, 캐시, 폴백, 브레이커, 저장소별 예산, 저장)');
{
  const M = require('../js/lab-model-pipeline.js');
  const FAIL_WHY = 'model_fail=1 — 모델 서버 장애 주입';
  eq('여섯 칸 입력이 원본 featurize_pre 와 같다(float32)', M.vectors.map((v) => S.featurize(v.user, v.video)), M.vectors.map((v) => v.x));
  eq('입력이 모두 0 이면 점수 0.5', S.score(M, [0, 0, 0, 0, 0, 0]), 0.5);
  eq('가중치 파일의 모양', [M.seed, M.shape, M.rows, M.vectors.length], [42, [200, 256, 128, 1], [180, 186], 20]);

  // 답의 칸과 캐시
  let e = mk();
  const rec = (u, q) => e.handle('GET', '/recommend/' + u, q || {}, null);
  const miss = rec('u1').body;
  eq('계산한 답의 칸은 원본 순서', [Object.keys(miss), Object.keys(miss.timings)],
     [['user_id', 'items', 'cache', 'source', 'backend', 'backend_error', 'cache_error', 'ttl_sec', 'retrieval', 'timings'], ['redis_ms', 'candidates', 'model_ms', 'slow_ms', 'total_ms']]);
  eq('계산한 답의 값', [miss.user_id, miss.source, miss.backend, miss.backend_error, miss.cache_error, miss.ttl_sec, miss.retrieval, miss.timings],
     ['u1', 'model', 'numpy', null, null, 30, 'popular', { redis_ms: null, candidates: 10, model_ms: null, slow_ms: 0, total_ms: null }]);
  eq('후보의 칸은 영상, 인기, 내 재생 시간, 점수', [Object.keys(miss.items[0]), miss.items.every((x) => x.user_playtime_sec === 0 && typeof x.score === 'number')],
     [['video_id', 'popularity', 'user_playtime_sec', 'score'], true]);
  const pop = get(e, '/fallback').popular.items;
  eq('점수가 같으면 인기 순서를 지킨다', miss.items.every((x, i) => i === 0 || miss.items[i - 1].score > x.score ||
     pop.findIndex((p) => p.video_id === miss.items[i - 1].video_id) < pop.findIndex((p) => p.video_id === x.video_id)), true);
  eq('지연이 없으면 걸린 시간이 없다', 'cost_ms' in e.handle('GET', '/recommend/u9', {}, null), false);
  e.advance(10);
  const hit = rec('u1');
  eq('HIT 의 칸과 남은 TTL', [Object.keys(hit.body), hit.body.ttl_sec, hit.body.timings, hit.body.retrieval, 'cost_ms' in hit],
     [['user_id', 'items', 'cache', 'source', 'ttl_sec', 'retrieval', 'timings'], 20, { total_ms: null }, 'popular', false]);
  const cs = get(e, '/state').redis;
  eq('/state 의 결과 캐시와 캐시 쪽 키 수', [cs.cache.map((c) => [c.key, c.ttl_sec, c.value.length]), cs.cache_store.dbsize], [[['cache:recommend:u1', 20, 5], ['cache:recommend:u9', 20, 5]], 2]);
  eq('캐시 값은 HIT 의 items 그대로', JSON.stringify(cs.cache[0].value) === JSON.stringify(hit.body.items), true);
  const ck = get(e, '/inspect/redis/key', { name: 'cache:recommend:u1' });
  eq('캐시 키는 캐시 쪽 저장의 TTL 붙은 글자', [ck.type, ck.ttl, ck.size, JSON.stringify(ck.value) === JSON.stringify(hit.body.items)], ['string', 20, ck.size, true]);
  eq('캐시 글자는 파이썬 json.dumps 와 같은 모양', /^\[\{"video_id": "m\d\d", "popularity": \d+\.\d, "user_playtime_sec": 0, "score": 0\.\d+\}, /.test(e.snapshot().db['cache:recommend:u1'].v), true);
  const tr = get(e, '/trace/status', { partition: '0', offset: '0', event_id: 'x', user_id: 'u1', video_id: 'm01' });
  const pic = get(e, '/inspect/redis/picture');
  eq('이벤트 추적과 Redis 그림이 캐시를 본다', [tr.redis.cache, pic.counts['cache:recommend:*'], pic.cache.map((c) => [c.key, c.ttl, c.items.length])],
     [{ key: 'cache:recommend:u1', ttl: 20 }, 2, [['cache:recommend:u1', 20, 5], ['cache:recommend:u9', 20, 5]]]);
  e.advance(19.4); eq('TTL 이 0.6초 남으면 1초로 보이고 HIT', [rec('u1').body.cache, rec('u1').body.ttl_sec], ['HIT', 1]);
  e.advance(0.6); eq('30초에 정확히 사라진다', rec('u1').body.cache, 'MISS');

  e = mk(); rec('u1');
  eq('nocache 면 캐시를 읽지도 쓰지도 않는다', [rec('u1', { nocache: '1' }).body.cache, rec('u2', { nocache: '1' }).body.cache, get(e, '/state').redis.cache.map((c) => c.key)], ['MISS', 'MISS', ['cache:recommend:u1']]);
  post(e, '/ctl/api', { quota_per_min: 100 }); rec('u3');
  eq('캐시 비우기는 cache: 키만 지운다(쿼터 카운터는 남는다)', [post(e, '/ctl/flush-cache').body, get(e, '/inspect/redis/keys', { pattern: 'gw:quota:*' }).matched, post(e, '/ctl/flush-cache').body], [{ deleted: 2 }, 1, { deleted: 0 }]);
  post(e, '/ctl/api', { cache_ttl_sec: 5 });
  eq('cache_ttl_sec 를 따른다', [rec('u4').body.ttl_sec, (e.advance(4), rec('u4').body.cache), (e.advance(1), rec('u4').body.cache)], [5, 'HIT', 'MISS']);
  post(e, '/ctl/api', { cache_ttl_sec: 0 });
  const skip = rec('u5').body;
  eq('TTL 이 0 이하면 캐시에 넣지 못한 SKIP', [skip.cache, skip.cache_error, skip.ttl_sec, rec('u5').body.cache], ['SKIP', '캐시 Redis가 답하지 않아(ResponseError) 결과를 캐시에 넣지 못했습니다', 0, 'SKIP']);

  // 후보와 k
  e = mk();
  const done39 = SEED.pairs.filter((p) => p[0] === 'f39' && p[3] === 1).map((p) => p[1]);
  const r39 = rec('f39', { k: '10', nocache: '1' }).body;
  const mine = (v) => (SEED.pairs.find((p) => p[0] === 'f39' && p[1] === v) || [0, 0, 0])[2];
  eq('completed 인 영상은 후보에서 빠지고 user_playtime_sec 는 f39 의 기록 값', [r39.items.length, r39.items.some((x) => done39.indexOf(x.video_id) >= 0), r39.items.every((x) => x.user_playtime_sec === mine(x.video_id)), r39.timings.candidates],
     [10 - done39.length, false, true, 10]);
  eq('k 가 0 이면 빈 목록, 음수면 파이썬처럼 끝에서 뺀다', [rec('u1', { k: '0', nocache: '1' }).body.items.length, rec('u1', { k: '-1', nocache: '1' }).body.items.length, rec('u1', { k: '2', nocache: '1' }).body.items.length], [0, 9, 2]);
  eq('k 가 정수가 아니면 422', [rec('u1', { k: 'x' }).status, rec('u1', { nocache: '1.5' }).status], [422, 422]);
  eq('콜론이 든 id 와 공백뿐인 id 는 원본 문구로 400', [rec('a:b').status, rec('a:b').body.detail, rec(' ').status, rec(' u1 ', { nocache: '1' }).body.user_id], [400, 'user_id에는 콜론(:)을 쓸 수 없고 비워 둘 수도 없습니다', 400, ' u1 ']);
  eq('retrieval 은 popular 아니면 400, ann 은 아직 답하지 않는다', [rec('u1', { retrieval: 'x' }).status, rec('u1', { retrieval: 'x' }).body.detail, rec('u1', { retrieval: 'popular', nocache: '1' }).status, rec('u1', { retrieval: 'ann' })],
     [400, 'retrieval은 popular, ann 중 하나여야 합니다', 200, null]);
  const big = rec('u1', { k: '1000', nocache: '1' }).body;
  eq('k 가 커도 있는 영상까지', [big.items.length, big.timings.candidates], [10, 10]);

  // 처리기가 END 를 적용한 뒤의 K.cache(u7)
  e = mk(); rec('u7');
  const t = Math.floor(e.now());
  [['START', 0], ['PLAY', 5], ['END', 600]].forEach(([a, dt]) => post(e, '/events', { user_id: 'u7', video_id: 'm01', action: a, ts: t + dt }));
  e.advance(1); eq('보류 중에는 캐시가 남는다', rec('u7').body.cache, 'HIT');
  e.advance(2); const after = rec('u7').body;
  eq('END 적용 뒤에는 MISS 이고 m01 이 items 에 없다', [after.cache, after.items.some((x) => x.video_id === 'm01')], ['MISS', false]);

  // 10번: 지연과 타임아웃의 경계
  e = mk(); post(e, '/ctl/api', { slow_ms: 300 });
  const fb = rec('u1');
  eq('폴백 답의 칸과 값', [Object.keys(fb.body), fb.body.backend, fb.body.retrieval, fb.body.timings, fb.body.items.map((x) => Object.keys(x))[0], fb.body.items.length],
     [['user_id', 'items', 'cache', 'source', 'backend', 'timed_out_after_ms', 'retrieval', 'timings'], 'numpy', 'popular', { slow_ms: 300, total_ms: 200 }, ['video_id', 'score', 'why'], 5]);
  eq('폴백 목록은 /fallback 의 인기순과 같다', JSON.stringify(fb.body.items) === JSON.stringify(get(e, '/fallback').popular.items.slice(0, 5)), true);
  eq('폴백 답 뒤에도 /state.redis.cache 가 비어 있다', get(e, '/state').redis.cache.length, 0);
  post(e, '/ctl/api', { slow_ms: 200 }); const eqT = rec('u1');
  eq('지연이 타임아웃과 같으면 제 답', [eqT.body.source, eqT.cost_ms, eqT.body.timings.total_ms, eqT.body.timings.slow_ms], ['model', 200, 200, 200]);
  post(e, '/ctl/api', { slow_ms: 300, feature_timeout_ms: 500 }); post(e, '/ctl/flush-cache');
  eq('타임아웃을 늘리면 기다려서 제 답', [rec('u1').body.source, rec('u2').cost_ms], ['model', 300]);
  post(e, '/ctl/api', { slow_ms: 0, feature_timeout_ms: 0 });
  const z = rec('u8');
  eq('타임아웃이 0 이면 늘 폴백이고 걸린 시간이 없다', [z.body.source, z.body.timed_out_after_ms, 'cost_ms' in z, z.body.timings.total_ms], ['fallback', 0, false, null]);
  post(e, '/ctl/api', { slow_ms: 0, feature_timeout_ms: 200 }); rec('u1'); post(e, '/ctl/api', { slow_ms: 300 });
  const late = rec('u1');
  eq('캐시에 있으면 지연과 상관없이 바로 HIT', [late.body.cache, 'cost_ms' in late], ['HIT', false]);

  // 20번: 저장소별 예산
  e = mk();
  const set = (b) => post(e, '/ctl/api', Object.assign({ history_slow_ms: 0, history_timeout_ms: 0, history_retries: 0, history_slow_once: 0 }, b));
  const h0 = rec('f39', { k: '5', nocache: '1' }).body;
  eq('예산이 꺼져 있으면 history 칸이 없다', ['history' in h0, 'degraded' in h0], [false, false]);
  set({ history_slow_ms: 300 }); const hs = rec('f39', { k: '5', nocache: '1' });
  eq('예산 없이 300ms 늦으면 전체 타임아웃을 넘겨 폴백', [hs.body.source, hs.cost_ms], ['fallback', 200]);
  set({ history_slow_ms: 300, history_timeout_ms: 50 }); const hb = rec('f39', { k: '5' });
  eq('예산 50ms 면 시도 1번 뒤 degraded 이고 history.ms 는 50', [hb.body.source, hb.body.degraded, hb.body.history, hb.cost_ms, hb.body.timings.total_ms],
     ['model', ['history_timeout'], { ms: 50, attempts: 1, timeout_ms: 50 }, 50, 50]);
  eq('저하된 답의 칸 순서', Object.keys(hb.body), ['user_id', 'items', 'cache', 'source', 'backend', 'backend_error', 'cache_error', 'ttl_sec', 'retrieval', 'degraded', 'history', 'timings']);
  eq('degraded 답은 5편이고 user_playtime_sec 가 모두 0', [hb.body.items.length, hb.body.items.every((x) => x.user_playtime_sec === 0)], [5, true]);
  eq('degraded 답 뒤에도 /state.redis.cache 가 비어 있다', get(e, '/state').redis.cache.length, 0);
  set({ history_slow_ms: 300, history_timeout_ms: 50, history_retries: 2 });
  eq('다시 시도마다 예산만큼 기다린다', [rec('f39', { k: '5', nocache: '1' }).body.history, rec('f39', { k: '5', nocache: '1' }).cost_ms], [{ ms: 150, attempts: 3, timeout_ms: 50 }, 150]);
  set({ history_slow_ms: 300, history_timeout_ms: 120, history_retries: 1 });
  eq('예산을 다 써도 전체 타임아웃을 넘기면 폴백', rec('f39', { k: '5', nocache: '1' }).body.source, 'fallback');
  set({ history_slow_ms: 30, history_timeout_ms: 50 }); const hq = rec('f39', { k: '5', nocache: '1' });
  eq('예산 안에 답하면 저하가 없다', [hq.body.history, 'degraded' in hq.body, hq.cost_ms, hq.body.items.length], [{ ms: 30, attempts: 1, timeout_ms: 50 }, false, 30, 5]);
  set({ history_slow_ms: 300, history_timeout_ms: 50, history_retries: 1, history_slow_once: 1 }); post(e, '/ctl/api', { slow_ms: 100 });
  const hr = rec('f39', { k: '5', nocache: '1' });
  eq('Redis 지연과 예산의 기다림을 더한다', [hr.cost_ms, hr.body.timings.total_ms, hr.body.timings.slow_ms, hr.body.history.ms], [150, 150, 100, 50]);

  // 15번: 서킷 브레이커
  e = mk();
  const snap = () => get(e, '/state').api.breaker;
  const reset = post(e, '/ctl/breaker/reset').body;
  eq('초기화 답은 원본 snapshot 모양', [Object.keys(reset), reset], [['state', 'failures', 'threshold', 'open_sec', 'half_open_in_sec', 'stats', 'log'],
     { state: 'closed', failures: 0, threshold: 3, open_sec: 10, half_open_in_sec: null, stats: { calls: 0, failures: 0, short_circuits: 0, opened: 0, closed: 0 }, log: [] }]);
  post(e, '/ctl/api', { model_backend: 'bentoml', model_fail: 1 });
  const c1 = rec('cb-1', { k: '3', nocache: '1' }).body;
  eq('실패한 답: numpy 점수와 원본 문구', [c1.backend, c1.backend_error, Object.keys(c1.timings), c1.timings.breaker, c1.items.every((x) => typeof x.score === 'number')],
     ['numpy', `모델 서버에 연결하지 못해 numpy로 대신 계산했습니다: ${FAIL_WHY}`, ['redis_ms', 'candidates', 'breaker', 'model_ms', 'slow_ms', 'total_ms'], 'closed', true]);
  eq('실패해도 점수는 numpy 와 같다', JSON.stringify(c1.items) === JSON.stringify((() => { const x = mk(); return x.handle('GET', '/recommend/cb-1', { k: '3', nocache: '1' }, null).body.items; })()), true);
  rec('cb-2', { k: '3', nocache: '1' }); const t0 = e.now(); const c3 = rec('cb-3', { k: '3', nocache: '1' }).body, c4 = rec('cb-4', { k: '3', nocache: '1' }).body;
  eq('셋째에 열리고 넷째는 부르지 않는다', [c3.timings.breaker, c4.timings.breaker, c4.backend, c4.backend_error], ['open', 'open', 'numpy', '서킷 브레이커가 열려 있어 모델 서버를 부르지 않고 numpy로 대신 계산했습니다']);
  eq('로그는 최근 것부터 원본 문구', snap().log.map((x) => [x.state, x.what, x.at]), [
    ['open', `열림 — 10초 동안 모델 서버를 부르지 않고 바로 폴백합니다. 이유: ${FAIL_WHY}`, t0], ['closed', `실패 2/3. 이유: ${FAIL_WHY}`, t0], ['closed', `실패 1/3. 이유: ${FAIL_WHY}`, t0]]);
  eq('열린 동안의 수', [snap().failures, snap().stats, snap().half_open_in_sec], [0, { calls: 3, failures: 3, short_circuits: 1, opened: 1, closed: 0 }, 10]);
  eq('/fallback 의 브레이커도 같다', JSON.stringify(get(e, '/fallback').breaker) === JSON.stringify(snap()), true);
  e.advance(9.99); rec('cb-5', { k: '3', nocache: '1' });
  eq('9.99초에는 open 그대로이고 short_circuits 가 2', [snap().state, snap().stats.short_circuits, snap().half_open_in_sec], ['open', 2, 0]);
  e.advance(0.01); const again = rec('cb-6', { k: '3', nocache: '1' }).body;
  eq('10초에 half_open 로그를 남기고, 그 시도가 실패하면 opened 가 2', [again.timings.breaker, snap().stats.opened, snap().log.slice(0, 2).map((x) => [x.state, x.what])],
     ['open', 2, [['open', `열림 — 10초 동안 모델 서버를 부르지 않고 바로 폴백합니다. 이유: ${FAIL_WHY}`], ['half_open', '열린 지 10초가 지나 반쯤 열림 — 한 번 시험해 봅니다']]]);
  post(e, '/ctl/api', { model_fail: 0 }); e.advance(10);
  const ok = rec('cb-7', { k: '3', nocache: '1' }).body;
  eq('모델 서버가 성공한 답의 칸', [Object.keys(ok), Object.keys(ok.timings), ok.backend_error, ok.timings.model_server_ms, ok.timings.model_server, ok.timings.breaker],
     [['user_id', 'items', 'cache', 'source', 'backend', 'backend_error', 'cache_error', 'ttl_sec', 'retrieval', 'timings'], ['redis_ms', 'candidates', 'model_server_ms', 'model_server', 'breaker', 'slow_ms', 'total_ms'], null, null, 'code', 'closed']);
  eq('모델 서버가 성공하면 후보는 인기 순서 그대로이고 점수는 null', [ok.items.map((x) => x.video_id), Object.keys(ok.items[0])],
     [get(e, '/fallback').popular.items.slice(0, 3).map((x) => x.video_id), ['video_id', 'popularity', 'user_playtime_sec', 'score']]);
  eq('닫힌 뒤의 로그와 수', [snap().log[0].what, snap().stats, snap().failures], ['시험 호출 성공 — 닫힘. 다시 모델 서버를 호출합니다', { calls: 5, failures: 4, short_circuits: 2, opened: 2, closed: 1 }, 0]);
  post(e, '/ctl/api', { model_target: 'image' });
  eq('model_target 이 image 면 이미지 서버', rec('cb-8', { k: '3', nocache: '1' }).body.timings.model_server, 'image');
  eq('numpy 로 돌아가면 브레이커를 거치지 않는다', [(post(e, '/ctl/api', { model_backend: 'numpy', model_fail: 1 }), rec('cb-9', { k: '3', nocache: '1' }).body.backend_error), snap().stats.calls], [null, 6]);
  post(e, '/ctl/api', { model_backend: 'bentoml', model_fail: 1 });
  for (let i = 0; i < 30; i++) { rec('cb-x', { k: '3', nocache: '1' }); e.advance(10); }
  eq('로그는 20줄까지 두고 /state 에는 8줄', [snap().log.length, e.snapshot().breaker.log.length], [8, 20]);
  eq('초기화하면 처음으로', post(e, '/ctl/breaker/reset').body, reset);
  e = mk(); post(e, '/ctl/processor', { replay: true }); e.advance(1); post(e, '/ctl/api', { model_backend: 'bentoml', model_fail: 1 });
  const empty = rec('cb-1', { k: '3', nocache: '1' }).body;
  eq('xs 가 null 이면 breaker 칸이 없고 stats.calls 가 0', [empty.items, empty.backend, Object.keys(empty.timings), snap().stats.calls], [[], 'bentoml', ['redis_ms', 'candidates', 'slow_ms', 'total_ms'], 0]);

  // 게이트웨이와 API 상자
  e = mk(); post(e, '/ctl/api', { rate_limit_rps: 1, rate_limit_burst: 1 });
  const g1 = rec('u1'), g2 = rec('u1');
  eq('게이트웨이가 막은 추천은 캐시도 API 상자도 건드리지 않는다', [g1.body.cache, g2.status, g2.body.error, (get(e, '/state').api.by_path['/recommend/{user_id}'] || {}).n, get(e, '/state').redis.cache.length], ['MISS', 429, 'rate_limited', 1, 1]);
  eq('제어 경로 셋은 게이트웨이 밖이고 API 상자에 든다', [post(e, '/ctl/flush-cache').status, post(e, '/ctl/reset-hot').status, post(e, '/ctl/breaker/reset').status, Object.keys(get(e, '/state').api.by_path)],
     [200, 200, 200, ['/ctl/api', '/ctl/breaker/reset', '/ctl/flush-cache', '/ctl/reset-hot', '/recommend/{user_id}']]);

  // 11번: 핫키
  e = mk();
  e.handle('POST', '/features/batch', {}, { pairs: [['f39', 'm09'], ['f01', 'm01']] });
  for (let i = 0; i < 3; i++) get(e, '/features/f39/m09');
  eq('단건과 배치 조회가 핫키를 올린다', get(e, '/state').redis.hot, [{ key: 'feat:user:f39:video:m09', count: 4 }, { key: 'feat:user:f01:video:m01', count: 1 }]);
  eq('핫키 초기화의 답', [post(e, '/ctl/reset-hot').body, get(e, '/state').redis.hot], [{ ok: true }, []]);

  // 저장과 되살리기
  e = mk(); rec('u1'); post(e, '/ctl/api', { model_backend: 'bentoml', model_fail: 1 });
  for (let i = 0; i < 3; i++) rec('cb', { nocache: '1' });
  get(e, '/features/f39/m09'); e.advance(4);
  const sv = e.snapshot();
  const e2 = S.create(SEED, JSON.parse(JSON.stringify(sv)));
  eq('저장했다 되살리면 캐시, 브레이커, 핫키가 같다', [e2.rev(), JSON.stringify(e2.snapshot()) === JSON.stringify(sv), get(e2, '/state').api.breaker.state, get(e2, '/state').redis.hot.length],
     [sv.rev, true, 'open', 1]);
  eq('열린 채 되살린 브레이커는 남은 6초 뒤에 시험한다', [get(e2, '/state').api.breaker.half_open_in_sec, (e2.advance(5.9), e2.handle('GET', '/recommend/cb', { nocache: '1' }, null).body.timings.breaker),
     (e2.advance(0.1), e2.handle('GET', '/recommend/cb', { nocache: '1' }, null).body.timings.breaker), get(e2, '/state').api.breaker.stats.opened], [6, 'open', 'open', 2]);
  const e3 = S.create(SEED, JSON.parse(JSON.stringify(sv)));
  e3.advance(26); eq('TTL 이 지난 뒤에 되살린 캐시는 MISS', [e3.handle('GET', '/recommend/u1', {}, null).body.cache], ['MISS']);
  const past = JSON.parse(JSON.stringify(sv)); past.db['cache:recommend:u1'].x = past.ms;
  eq('저장 안에서 이미 만료된 캐시는 MISS', S.create(SEED, past).handle('GET', '/recommend/u1', {}, null).body.cache, 'MISS');
  eq('되돌리면 캐시와 브레이커가 처음', [get(mk(), '/state').redis.cache, get(mk(), '/state').api.breaker.stats.calls], [[], 0]);
  const B = sv.breaker, withB = (v) => Object.assign({}, sv, { breaker: v });
  const brokenBr = [undefined, null, [], Object.assign({}, B, { state: 'x' }), Object.assign({}, B, { failures: -1 }), Object.assign({}, B, { failures: 1.5 }), Object.assign({}, B, { failures: 3 }),
    Object.assign({}, B, { openedAt: null }), Object.assign({}, B, { openedAt: sv.ms + 1 }), Object.assign({}, B, { stats: Object.assign({}, B.stats, { calls: 'x' }) }),
    Object.assign({}, B, { stats: { calls: 0 } }), Object.assign({}, B, { stats: Object.assign({}, B.stats, { extra: 0 }) }), Object.assign({}, B, { log: 'x' }),
    Object.assign({}, B, { log: [{ at: 1, state: 'open' }] }), Object.assign({}, B, { log: [{ at: 'x', state: 'open', what: 'w' }] }), Object.assign({}, B, { log: [{ at: 1, state: 'zz', what: 'w' }] }),
    Object.assign({}, B, { log: Array.from({ length: 21 }, () => B.log[0]) })];
  eq('브레이커가 어긋난 저장은 버리고 처음 상태', brokenBr.map((v) => S.create(SEED, withB(v)).rev()), brokenBr.map(() => 0));
  const ce = sv.db['cache:recommend:u1'], withDb = (k, v) => Object.assign({}, sv, { db: Object.assign({}, sv.db, { [k]: v }) });
  const brokenC = [['cache:recommend:u1', { v: 'not json', x: ce.x }], ['cache:recommend:u1', { v: '{"a": 1}', x: ce.x }], ['cache:recommend:u1', { v: '[{"score": 0.5}]', x: ce.x }],
    ['cache:recommend:u1', { v: '[1]', x: ce.x }], ['cache:recommend:u1', { v: ce.v }], ['cache:recommend:u1', { h: { a: '1' } }], ['cache:recommend:u1', { v: '[{"video_id": "m01", "popularity": "x", "user_playtime_sec": 0, "score": 0.5}]', x: ce.x }],
    ['hot:keys', { z: { k: 'abc' } }], ['hot:keys', { z: { k: -1 } }], ['hot:keys', { z: { k: 1.5 } }], ['hot:keys', { h: { k: '1' } }]];
  eq('캐시 키와 핫키의 값이 어긋난 저장은 버리고 처음 상태', brokenC.map(([k, v]) => S.create(SEED, withDb(k, v)).rev()), brokenC.map(() => 0));
  eq('빈 목록 캐시와 점수 없는 캐시는 받아들인다', [['[]'], ['[{"video_id": "m01", "popularity": 1.0, "user_playtime_sec": 0, "score": null}]']].map(([v]) => S.create(SEED, withDb('cache:recommend:u1', { v: v, x: ce.x })).rev()), [sv.rev, sv.rev]);

  // 원본 랩에서 기록한 응답과 맞대 본다(칸 이름과 순서, 문구가 같은지만 참거짓으로 본다)
  const R9a = ref('phase2/exp9_first.json'), R9b = ref('phase2/exp9_second.json'), R10 = ref('phase2/exp10_recommend.json'), R10f = ref('phase2/exp10_flush.json');
  if (R9a) eq('계산한 답의 칸이 원본과 같다', [Object.keys(miss), Object.keys(miss.timings), Object.keys(miss.items[0])], [Object.keys(R9a.body), Object.keys(R9a.body.timings), Object.keys(R9a.body.items[0])]);
  if (R9b) eq('HIT 의 칸이 원본과 같다', [Object.keys(hit.body), Object.keys(hit.body.timings)], [Object.keys(R9b.body), Object.keys(R9b.body.timings)]);
  if (R10) eq('폴백 답의 칸과 why 가 원본과 같다', [Object.keys(fb.body), Object.keys(fb.body.timings), Object.keys(fb.body.items[0]), fb.body.items[0].why === R10.body.items[0].why],
     [Object.keys(R10.body), Object.keys(R10.body.timings), Object.keys(R10.body.items[0]), true]);
  if (R10f) eq('캐시 비우기 답의 칸이 원본과 같다', Object.keys(post(mk(), '/ctl/flush-cache').body), Object.keys(R10f.body));
  const R15r = ref('phase2/exp15_reset.json'), R15c = ref('phase2/exp15_calls.json'), R15t = ref('phase2/exp15_test.json'), R15s = ref('phase2/exp15_state.json');
  if (R15r) eq('브레이커 초기화 답이 원본과 같다', JSON.stringify(reset) === JSON.stringify(R15r.body), true);
  if (R15c) eq('브레이커 실험의 답 넷이 칸과 문구가 원본과 같다', R15c.map((x) => [Object.keys(x.body), Object.keys(x.body.timings), x.body.backend, x.body.timings.breaker, x.body.backend_error]),
     [c1, c1, c3, c4].map((x) => [Object.keys(x), Object.keys(x.timings), x.backend, x.timings.breaker, x.backend_error]));
  if (R15t) eq('시험 호출이 성공한 답의 칸이 원본과 같다', [Object.keys(ok), Object.keys(ok.timings), ok.timings.model_server], [Object.keys(R15t.body), Object.keys(R15t.body.timings), R15t.body.timings.model_server]);
  if (R15s) {
    const L = R15s.body.api.breaker.log;
    eq('브레이커 로그의 문구와 상태가 원본과 같다', JSON.stringify(L.map((x) => [x.state, x.what])) === JSON.stringify([
      ['closed', '시험 호출 성공 — 닫힘. 다시 모델 서버를 호출합니다'], ['half_open', '열린 지 10초가 지나 반쯤 열림 — 한 번 시험해 봅니다'],
      ['open', `열림 — 10초 동안 모델 서버를 부르지 않고 바로 폴백합니다. 이유: ${FAIL_WHY}`], ['closed', `실패 2/3. 이유: ${FAIL_WHY}`], ['closed', `실패 1/3. 이유: ${FAIL_WHY}`]]), true);
  }
  if (R15c && R15s) {
    // R15c 의 items 는 model_fail 로 numpy 점수를 받은 답이다. user 는 {} 로, video 는 R15s 의 features.videos 줄에서 total_playtime_sec,
    // unique_viewers, completed_count / unique_viewers 로 만들어 S.featurize 에 넣는다
    const vids = {};
    R15s.body.redis.features.videos.forEach((v) => { vids[v.video_id] = { total_playtime: v.total_playtime_sec, viewers: v.unique_viewers, completion_rate: v.unique_viewers ? v.completed_count / v.unique_viewers : 0 }; });
    const items = [].concat(...R15c.map((x) => x.body.items));
    eq('원본 랩이 기록한 numpy 점수와 가상 랩의 점수가 같다', items.filter((x) => S.score(M, S.featurize({}, vids[x.video_id])) === x.score).length, items.length);
  }
  const R20 = ref('phase2/exp20_recommend.json');
  // 기록한 응답은 저하가 있었는지에 따라 degraded 칸이 있거나 없다. 있으면 가상 랩의 저하된 답과, 없으면 예산 안에 답한 답과 맞댄다
  if (R20) eq('저장소별 예산 답의 칸이 원본과 같다', [Object.keys(R20.body), Object.keys(R20.body.history), Object.keys(R20.body.timings)],
     [Object.keys('degraded' in R20.body ? hb.body : hq.body), Object.keys(hq.body.history), Object.keys(hq.body.timings)]);
  const R16 = ref('phase2/exp16_state_after.json');
  if (R20 && R16 && !('degraded' in R20.body)) {
    // user 는 SEED.pairs 의 f39 줄로 셈을 한다(x.video_id 줄은 빼고). video 는 R16 의 features.videos 줄에서 시작하고, rows 에
    // x.video_id 가 있으면 unique_viewers 에서 1, total_playtime_sec 에서 playtime, completed_count 에서 label 을 덜어 만든다
    const rows = {}, vids = {};
    SEED.pairs.filter((p) => p[0] === 'f39').forEach((p) => { rows[p[1]] = { label: p[3], playtime: p[2] }; });
    R16.body.redis.features.videos.forEach((v) => { vids[v.video_id] = v; });
    const mineOk = R20.body.items.filter((x) => {
      const others = Object.keys(rows).filter((v) => v !== x.video_id).map((v) => rows[v]), n = others.length;
      const user = { n_videos: n, completion_rate: others.reduce((a, r) => a + r.label, 0) / n, avg_playtime: others.reduce((a, r) => a + r.playtime, 0) / n };
      const v = vids[x.video_id], my = rows[x.video_id] || { label: 0, playtime: 0 }, viewers = v.unique_viewers - (rows[x.video_id] ? 1 : 0);
      const video = { total_playtime: v.total_playtime_sec - my.playtime, viewers: viewers, completion_rate: viewers ? (v.completed_count - my.label) / viewers : 0 };
      return S.score(M, S.featurize(user, video)) === x.score;
    });
    eq('원본 랩이 기록한 numpy 점수와 같다(시청 기록이 있는 사용자)', mineOk.length, R20.body.items.length);
  }
}

console.log('기록 대조 — 원본 랩에서 기록한 응답의 상태 코드, 칸 이름, 계산으로 정해지는 값');
{
  // PINS 는 원본 랩에서 기록한 참고 응답에서 로컬 도구가 뽑은 상수다. 참고 응답은 저장소에 없어 CI 는 이 상수로 본다.
  // 이름마다 status(상태 코드), keys(본문 맨 위의 칸 이름과 순서), sub(한 단계 아래 객체의 칸 이름), v(계산으로 정해지는 값)를 담는다.
  // '*' 는 칸 이름을 담지 않은 자리다. 칸 이름이 사용자 id 같은 데이터이거나 숫자가 든 id 꼴이면 도구가 내보내지 않는다. 목록인 이름은 같은 요청을 여러 번 보낸 답이다.
  // calc 는 두 답의 같은 칸의 차이다. id, 토큰, 시각, 측정된 ms, 점수는 담지 않았다. 다시 기록하면 도구를 다시 돌려 이 상수를 통째로 바꾼다
  const PINS = {
    "before_ctl_api": {"status": 200, "keys": ["slow_ms", "feature_timeout_ms", "cache_ttl_sec", "model_backend", "rate_limit_rps", "rate_limit_burst", "quota_per_min", "max_body_kb", "model_fail", "bulkhead_client", "model_pool", "coalesce_ms", "history_timeout_ms", "history_retries", "history_slow_ms", "history_slow_once", "model_target", "candidate_source"], "sub": {}},
    "before_ctl_processor": {"status": 200, "keys": ["paused", "replay", "hold_sec", "delay_ms"], "sub": {}},
    "before_health": {"status": 200, "keys": ["ok", "kafka", "redis", "cache_redis"], "sub": {}},
    "before_state": {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}},
    "model_check": [{"status": 200, "keys": ["user_id", "items", "cache", "source", "backend", "backend_error", "cache_error", "ttl_sec", "retrieval", "timings"], "sub": {"timings": ["redis_ms", "candidates", "model_server_ms", "model_server", "breaker", "slow_ms", "total_ms"]}}],
    "model_check_off": {"status": 200, "keys": ["slow_ms", "feature_timeout_ms", "cache_ttl_sec", "model_backend", "rate_limit_rps", "rate_limit_burst", "quota_per_min", "max_body_kb", "model_fail", "bulkhead_client", "model_pool", "coalesce_ms", "history_timeout_ms", "history_retries", "history_slow_ms", "history_slow_once", "model_target", "candidate_source"], "sub": {}},
    "model_check_on": {"status": 200, "keys": ["slow_ms", "feature_timeout_ms", "cache_ttl_sec", "model_backend", "rate_limit_rps", "rate_limit_burst", "quota_per_min", "max_body_kb", "model_fail", "bulkhead_client", "model_pool", "coalesce_ms", "history_timeout_ms", "history_retries", "history_slow_ms", "history_slow_once", "model_target", "candidate_source"], "sub": {}},
    "exp2_features": {"status": 200, "keys": ["key", "exists", "features", "redis_ms", "round_trips"], "sub": {"features": ["playtime_sec", "completed", "open_play_ts", "last_ts", "events"]}, "v": {"features.playtime_sec": 60}},
    "exp2_scenario": {"status": 200, "keys": ["user_id", "video_id", "expected", "name", "title", "what", "watch", "sent", "then", "count"], "sub": {"expected": ["playtime_sec", "dup_dropped_delta"]}},
    "exp2_state": {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}},
    "exp3_hold0_ctl": {"status": 200, "keys": ["paused", "replay", "hold_sec", "delay_ms"], "sub": {}},
    "exp3_hold0_features": {"status": 200, "keys": ["key", "exists", "features", "redis_ms", "round_trips"], "sub": {"features": ["playtime_sec", "completed", "open_play_ts", "last_ts", "events"]}, "v": {"features.playtime_sec": 0}},
    "exp3_hold0_scenario": {"status": 200, "keys": ["user_id", "video_id", "expected", "name", "title", "what", "watch", "sent", "then", "count"], "sub": {"expected": "*"}},
    "exp3_hold2_ctl": {"status": 200, "keys": ["paused", "replay", "hold_sec", "delay_ms"], "sub": {}},
    "exp3_hold2_features": {"status": 200, "keys": ["key", "exists", "features", "redis_ms", "round_trips"], "sub": {"features": ["playtime_sec", "completed", "open_play_ts", "last_ts", "events"]}, "v": {"features.playtime_sec": 0}},
    "exp3_hold2_scenario": {"status": 200, "keys": ["user_id", "video_id", "expected", "name", "title", "what", "watch", "sent", "then", "count"], "sub": {"expected": "*"}},
    "exp3_state": {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}},
    "exp4_features": {"status": 200, "keys": ["key", "exists", "features", "redis_ms", "round_trips"], "sub": {"features": ["playtime_sec", "completed", "open_play_ts", "last_ts", "events"]}, "v": {"features.playtime_sec": 90}},
    "exp4_scenario": {"status": 200, "keys": ["user_id", "video_id", "expected", "name", "title", "what", "watch", "sent", "then", "count"], "sub": {"expected": ["playtime_sec", "late_dropped_delta"], "then": ["waited_sec", "sent"]}, "v": {"then.waited_sec": 3.5}},
    "exp4_state": {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}},
    "exp6_flood": {"status": 200, "keys": ["expected", "name", "title", "what", "watch", "sent", "then", "count"], "sub": {"expected": ["processed_delta"]}},
    "exp6_pause": {"status": 200, "keys": ["paused", "replay", "hold_sec", "delay_ms"], "sub": {}},
    "exp6_resume": {"status": 200, "keys": ["paused", "replay", "hold_sec", "delay_ms"], "sub": {}},
    "exp6_state_drained": {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}},
    "exp6_state_paused": {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}, "v": {"kafka.lag_total": 100}},
    "inspect_kafka_by_key": {"status": 200, "keys": ["user_id", "hash", "partitions", "partition", "rule", "matched", "messages", "begin", "end", "from_offset", "read_until", "scanned"], "sub": {}},
    "inspect_kafka_messages": {"status": 200, "keys": ["topic", "partition", "committed", "lag", "n", "command", "begin", "end", "from_offset", "read_until", "scanned", "messages"], "sub": {}},
    "inspect_redis_key": {"status": 200, "keys": ["key", "type", "ttl", "size", "truncated", "command", "value"], "sub": {}},
    "inspect_redis_keys": {"status": 200, "keys": ["pattern", "matched", "shown", "keys", "command"], "sub": {}},
    "inspect_redis_overview": {"status": 200, "keys": ["dbsize", "scanned", "memory_used", "stores", "families", "command"], "sub": {"stores": ["feat", "cache"]}},
    "exp9_first": {"status": 200, "keys": ["user_id", "items", "cache", "source", "backend", "backend_error", "cache_error", "ttl_sec", "retrieval", "timings"], "sub": {"timings": ["redis_ms", "candidates", "model_ms", "slow_ms", "total_ms"]}, "v": {"cache": "MISS", "source": "model"}},
    "exp9_second": {"status": 200, "keys": ["user_id", "items", "cache", "source", "ttl_sec", "retrieval", "timings"], "sub": {"timings": ["total_ms"]}, "v": {"cache": "HIT", "source": "cache"}},
    "exp10_flush": {"status": 200, "keys": ["deleted"], "sub": {}},
    "exp10_recommend": {"status": 200, "keys": ["user_id", "items", "cache", "source", "backend", "timed_out_after_ms", "retrieval", "timings"], "sub": {"timings": ["slow_ms", "total_ms"]}, "v": {"cache": "MISS", "source": "fallback", "timed_out_after_ms": 200}},
    "exp10_slow_off": {"status": 200, "keys": ["slow_ms", "feature_timeout_ms", "cache_ttl_sec", "model_backend", "rate_limit_rps", "rate_limit_burst", "quota_per_min", "max_body_kb", "model_fail", "bulkhead_client", "model_pool", "coalesce_ms", "history_timeout_ms", "history_retries", "history_slow_ms", "history_slow_once", "model_target", "candidate_source"], "sub": {}},
    "exp10_slow_on": {"status": 200, "keys": ["slow_ms", "feature_timeout_ms", "cache_ttl_sec", "model_backend", "rate_limit_rps", "rate_limit_burst", "quota_per_min", "max_body_kb", "model_fail", "bulkhead_client", "model_pool", "coalesce_ms", "history_timeout_ms", "history_retries", "history_slow_ms", "history_slow_once", "model_target", "candidate_source"], "sub": {}},
    "exp13_quota": [{"status": 200, "keys": ["key", "exists", "features", "redis_ms", "round_trips"], "sub": {"features": ["playtime_sec", "completed", "open_play_ts", "last_ts", "events"]}, "v": {"error": null}}, {"status": 200, "keys": ["key", "exists", "features", "redis_ms", "round_trips"], "sub": {"features": ["playtime_sec", "completed", "open_play_ts", "last_ts", "events"]}, "v": {"error": null}}, {"status": 200, "keys": ["key", "exists", "features", "redis_ms", "round_trips"], "sub": {"features": ["playtime_sec", "completed", "open_play_ts", "last_ts", "events"]}, "v": {"error": null}}, {"status": 200, "keys": ["key", "exists", "features", "redis_ms", "round_trips"], "sub": {"features": ["playtime_sec", "completed", "open_play_ts", "last_ts", "events"]}, "v": {"error": null}}, {"status": 200, "keys": ["key", "exists", "features", "redis_ms", "round_trips"], "sub": {"features": ["playtime_sec", "completed", "open_play_ts", "last_ts", "events"]}, "v": {"error": null}}, {"status": 429, "keys": ["error", "client", "quota_per_min", "used", "resets_in_sec", "why"], "sub": {}, "v": {"error": "quota_exceeded"}}, {"status": 429, "keys": ["error", "client", "quota_per_min", "used", "resets_in_sec", "why"], "sub": {}, "v": {"error": "quota_exceeded"}}, {"status": 429, "keys": ["error", "client", "quota_per_min", "used", "resets_in_sec", "why"], "sub": {}, "v": {"error": "quota_exceeded"}}],
    "exp13_quota_ctl": {"status": 200, "keys": ["slow_ms", "feature_timeout_ms", "cache_ttl_sec", "model_backend", "rate_limit_rps", "rate_limit_burst", "quota_per_min", "max_body_kb", "model_fail", "bulkhead_client", "model_pool", "coalesce_ms", "history_timeout_ms", "history_retries", "history_slow_ms", "history_slow_once", "model_target", "candidate_source"], "sub": {}},
    "exp13_quota_off": {"status": 200, "keys": ["slow_ms", "feature_timeout_ms", "cache_ttl_sec", "model_backend", "rate_limit_rps", "rate_limit_burst", "quota_per_min", "max_body_kb", "model_fail", "bulkhead_client", "model_pool", "coalesce_ms", "history_timeout_ms", "history_retries", "history_slow_ms", "history_slow_once", "model_target", "candidate_source"], "sub": {}},
    "exp13_rate": [{"status": 200, "keys": ["key", "exists", "features", "redis_ms", "round_trips"], "sub": {"features": ["playtime_sec", "completed", "open_play_ts", "last_ts", "events"]}, "v": {"error": null}}, {"status": 200, "keys": ["key", "exists", "features", "redis_ms", "round_trips"], "sub": {"features": ["playtime_sec", "completed", "open_play_ts", "last_ts", "events"]}, "v": {"error": null}}, {"status": 200, "keys": ["key", "exists", "features", "redis_ms", "round_trips"], "sub": {"features": ["playtime_sec", "completed", "open_play_ts", "last_ts", "events"]}, "v": {"error": null}}, {"status": 429, "keys": ["error", "client", "limit", "retry_after_ms", "why"], "sub": {}, "v": {"error": "rate_limited"}}, {"status": 429, "keys": ["error", "client", "limit", "retry_after_ms", "why"], "sub": {}, "v": {"error": "rate_limited"}}, {"status": 429, "keys": ["error", "client", "limit", "retry_after_ms", "why"], "sub": {}, "v": {"error": "rate_limited"}}, {"status": 429, "keys": ["error", "client", "limit", "retry_after_ms", "why"], "sub": {}, "v": {"error": "rate_limited"}}, {"status": 429, "keys": ["error", "client", "limit", "retry_after_ms", "why"], "sub": {}, "v": {"error": "rate_limited"}}],
    "exp13_rate_ctl": {"status": 200, "keys": ["slow_ms", "feature_timeout_ms", "cache_ttl_sec", "model_backend", "rate_limit_rps", "rate_limit_burst", "quota_per_min", "max_body_kb", "model_fail", "bulkhead_client", "model_pool", "coalesce_ms", "history_timeout_ms", "history_retries", "history_slow_ms", "history_slow_once", "model_target", "candidate_source"], "sub": {}},
    "exp13_rate_off": {"status": 200, "keys": ["slow_ms", "feature_timeout_ms", "cache_ttl_sec", "model_backend", "rate_limit_rps", "rate_limit_burst", "quota_per_min", "max_body_kb", "model_fail", "bulkhead_client", "model_pool", "coalesce_ms", "history_timeout_ms", "history_retries", "history_slow_ms", "history_slow_once", "model_target", "candidate_source"], "sub": {}},
    "exp14_bad": {"status": 422, "keys": ["error", "detail", "why"], "sub": {}, "v": {"error": "schema_invalid"}},
    "exp14_big": {"status": 413, "keys": ["error", "size_bytes", "limit_kb", "why"], "sub": {}, "v": {"error": "payload_too_large"}},
    "exp14_body_back": {"status": 200, "keys": ["slow_ms", "feature_timeout_ms", "cache_ttl_sec", "model_backend", "rate_limit_rps", "rate_limit_burst", "quota_per_min", "max_body_kb", "model_fail", "bulkhead_client", "model_pool", "coalesce_ms", "history_timeout_ms", "history_retries", "history_slow_ms", "history_slow_once", "model_target", "candidate_source"], "sub": {}},
    "exp14_body_ctl": {"status": 200, "keys": ["slow_ms", "feature_timeout_ms", "cache_ttl_sec", "model_backend", "rate_limit_rps", "rate_limit_burst", "quota_per_min", "max_body_kb", "model_fail", "bulkhead_client", "model_pool", "coalesce_ms", "history_timeout_ms", "history_retries", "history_slow_ms", "history_slow_once", "model_target", "candidate_source"], "sub": {}},
    "exp14_good": {"status": 200, "keys": ["key", "exists", "features", "redis_ms", "round_trips", "auth"], "sub": {"features": ["playtime_sec", "completed", "open_play_ts", "last_ts", "events"], "auth": ["sub", "scope", "exp"]}, "v": {"error": null}},
    "exp14_good_token": {"status": 200, "keys": ["token", "header", "payload", "how", "note"], "sub": {"header": ["alg", "typ"], "payload": ["iss", "sub", "aud", "scope", "iat", "exp", "jti"]}},
    "exp14_no_token": {"status": 401, "keys": ["detail"], "sub": {"detail": ["error", "why", "how"]}, "v": {"detail.error": "unauthorized"}},
    "exp14_service_token": {"status": 200, "keys": ["token", "payload", "used_for"], "sub": {"payload": ["iss", "sub", "aud", "scope", "iat", "exp"]}},
    "exp14_wrong": {"status": 403, "keys": ["detail"], "sub": {"detail": ["error", "need", "have", "sub", "why"]}, "v": {"detail.error": "forbidden"}},
    "exp14_wrong_token": {"status": 200, "keys": ["token", "header", "payload", "how", "note"], "sub": {"header": ["alg", "typ"], "payload": ["iss", "sub", "aud", "scope", "iat", "exp", "jti"]}},
    "exp15_back": {"status": 200, "keys": ["slow_ms", "feature_timeout_ms", "cache_ttl_sec", "model_backend", "rate_limit_rps", "rate_limit_burst", "quota_per_min", "max_body_kb", "model_fail", "bulkhead_client", "model_pool", "coalesce_ms", "history_timeout_ms", "history_retries", "history_slow_ms", "history_slow_once", "model_target", "candidate_source"], "sub": {}},
    "exp15_calls": [{"status": 200, "keys": ["user_id", "items", "cache", "source", "backend", "backend_error", "cache_error", "ttl_sec", "retrieval", "timings"], "sub": {"timings": ["redis_ms", "candidates", "breaker", "model_ms", "slow_ms", "total_ms"]}, "v": {"timings.breaker": "closed"}}, {"status": 200, "keys": ["user_id", "items", "cache", "source", "backend", "backend_error", "cache_error", "ttl_sec", "retrieval", "timings"], "sub": {"timings": ["redis_ms", "candidates", "breaker", "model_ms", "slow_ms", "total_ms"]}, "v": {"timings.breaker": "closed"}}, {"status": 200, "keys": ["user_id", "items", "cache", "source", "backend", "backend_error", "cache_error", "ttl_sec", "retrieval", "timings"], "sub": {"timings": ["redis_ms", "candidates", "breaker", "model_ms", "slow_ms", "total_ms"]}, "v": {"timings.breaker": "open"}}, {"status": 200, "keys": ["user_id", "items", "cache", "source", "backend", "backend_error", "cache_error", "ttl_sec", "retrieval", "timings"], "sub": {"timings": ["redis_ms", "candidates", "breaker", "model_ms", "slow_ms", "total_ms"]}, "v": {"timings.breaker": "open"}}],
    "exp15_fail_off": {"status": 200, "keys": ["slow_ms", "feature_timeout_ms", "cache_ttl_sec", "model_backend", "rate_limit_rps", "rate_limit_burst", "quota_per_min", "max_body_kb", "model_fail", "bulkhead_client", "model_pool", "coalesce_ms", "history_timeout_ms", "history_retries", "history_slow_ms", "history_slow_once", "model_target", "candidate_source"], "sub": {}},
    "exp15_fail_on": {"status": 200, "keys": ["slow_ms", "feature_timeout_ms", "cache_ttl_sec", "model_backend", "rate_limit_rps", "rate_limit_burst", "quota_per_min", "max_body_kb", "model_fail", "bulkhead_client", "model_pool", "coalesce_ms", "history_timeout_ms", "history_retries", "history_slow_ms", "history_slow_once", "model_target", "candidate_source"], "sub": {}},
    "exp15_reset": {"status": 200, "keys": ["state", "failures", "threshold", "open_sec", "half_open_in_sec", "stats", "log"], "sub": {"stats": ["calls", "failures", "short_circuits", "opened", "closed"]}},
    "exp15_state": {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}, "v": {"api.breaker.state": "closed", "api.breaker.stats": {"calls": 4, "failures": 3, "short_circuits": 1, "opened": 1, "closed": 1}}},
    "exp15_test": {"status": 200, "keys": ["user_id", "items", "cache", "source", "backend", "backend_error", "cache_error", "ttl_sec", "retrieval", "timings"], "sub": {"timings": ["redis_ms", "candidates", "model_server_ms", "model_server", "breaker", "slow_ms", "total_ms"]}, "v": {"timings.breaker": "closed"}},
    "exp15_wait": [{"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}, "v": {"api.breaker.state": "open", "api.breaker.stats": {"calls": 3, "failures": 3, "short_circuits": 1, "opened": 1, "closed": 0}}}, {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}, "v": {"api.breaker.state": "open", "api.breaker.stats": {"calls": 3, "failures": 3, "short_circuits": 1, "opened": 1, "closed": 0}}}, {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}, "v": {"api.breaker.state": "open", "api.breaker.stats": {"calls": 3, "failures": 3, "short_circuits": 1, "opened": 1, "closed": 0}}}, {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}, "v": {"api.breaker.state": "open", "api.breaker.stats": {"calls": 3, "failures": 3, "short_circuits": 1, "opened": 1, "closed": 0}}}, {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}, "v": {"api.breaker.state": "open", "api.breaker.stats": {"calls": 3, "failures": 3, "short_circuits": 1, "opened": 1, "closed": 0}}}, {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}, "v": {"api.breaker.state": "open", "api.breaker.stats": {"calls": 3, "failures": 3, "short_circuits": 1, "opened": 1, "closed": 0}}}, {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}, "v": {"api.breaker.state": "open", "api.breaker.stats": {"calls": 3, "failures": 3, "short_circuits": 1, "opened": 1, "closed": 0}}}, {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}, "v": {"api.breaker.state": "open", "api.breaker.stats": {"calls": 3, "failures": 3, "short_circuits": 1, "opened": 1, "closed": 0}}}, {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}, "v": {"api.breaker.state": "open", "api.breaker.stats": {"calls": 3, "failures": 3, "short_circuits": 1, "opened": 1, "closed": 0}}}, {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}, "v": {"api.breaker.state": "open", "api.breaker.stats": {"calls": 3, "failures": 3, "short_circuits": 1, "opened": 1, "closed": 0}}}, {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}, "v": {"api.breaker.state": "open", "api.breaker.stats": {"calls": 3, "failures": 3, "short_circuits": 1, "opened": 1, "closed": 0}}}, {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}, "v": {"api.breaker.state": "open", "api.breaker.stats": {"calls": 3, "failures": 3, "short_circuits": 1, "opened": 1, "closed": 0}}}, {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}, "v": {"api.breaker.state": "open", "api.breaker.stats": {"calls": 3, "failures": 3, "short_circuits": 1, "opened": 1, "closed": 0}}}, {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}, "v": {"api.breaker.state": "open", "api.breaker.stats": {"calls": 3, "failures": 3, "short_circuits": 1, "opened": 1, "closed": 0}}}],
    "exp16_dlq": {"status": 200, "keys": ["topic", "end", "stat_dlq", "messages"], "sub": {}, "v": {"messages.0.value.why": "ts가 정수가 아닙니다: 'abc'", "messages.1.value.why": "JSON이 아닙니다: Expecting value: line 1 column 1 (char 0)"}},
    "exp16_raw": [{"status": 200, "keys": ["partition", "offset", "key", "raw", "note"], "sub": {}}, {"status": 200, "keys": ["partition", "offset", "key", "raw", "note"], "sub": {}}],
    "exp16_state_after": {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}},
    "exp16_state_before": {"status": 200, "keys": ["now", "kafka", "processor", "redis", "api"], "sub": {"kafka": ["topic", "group", "partitions", "lag_total", "end_total", "recent_produced"], "processor": ["alive", "alive_sec_ago", "info", "ctl", "stat", "recent"], "redis": ["features", "rank", "hot", "cache", "cache_store", "dedupe_keys", "dbsize", "memory_used"], "api": ["ctl", "count", "qps_10s", "latency_ms", "by_path", "recent", "uptime_sec", "breaker", "gw", "bulkhead", "coalesce"]}},
    "exp20_off": {"status": 200, "keys": ["slow_ms", "feature_timeout_ms", "cache_ttl_sec", "model_backend", "rate_limit_rps", "rate_limit_burst", "quota_per_min", "max_body_kb", "model_fail", "bulkhead_client", "model_pool", "coalesce_ms", "history_timeout_ms", "history_retries", "history_slow_ms", "history_slow_once", "model_target", "candidate_source"], "sub": {}},
    "exp20_on": {"status": 200, "keys": ["slow_ms", "feature_timeout_ms", "cache_ttl_sec", "model_backend", "rate_limit_rps", "rate_limit_burst", "quota_per_min", "max_body_kb", "model_fail", "bulkhead_client", "model_pool", "coalesce_ms", "history_timeout_ms", "history_retries", "history_slow_ms", "history_slow_once", "model_target", "candidate_source"], "sub": {}},
    "exp20_recommend": {"status": 200, "keys": ["user_id", "items", "cache", "source", "backend", "backend_error", "cache_error", "ttl_sec", "retrieval", "history", "timings"], "sub": {"history": ["ms", "attempts", "timeout_ms"], "timings": ["redis_ms", "candidates", "model_ms", "slow_ms", "total_ms"]}, "v": {"history.attempts": 2, "history.timeout_ms": 50.0}},
    "after_ctl_api": {"status": 200, "keys": ["slow_ms", "feature_timeout_ms", "cache_ttl_sec", "model_backend", "rate_limit_rps", "rate_limit_burst", "quota_per_min", "max_body_kb", "model_fail", "bulkhead_client", "model_pool", "coalesce_ms", "history_timeout_ms", "history_retries", "history_slow_ms", "history_slow_once", "model_target", "candidate_source"], "sub": {}},
    "after_ctl_processor": {"status": 200, "keys": ["paused", "replay", "hold_sec", "delay_ms"], "sub": {}},
    "calc": {"exp2_dup_dropped": 2, "exp4_late_dropped": 1, "exp16_dlq": 2},
  };
  // 기록한 순서대로 엔진에 같은 요청을 넣는다. 기록 스크립트가 쉰 시간은 가상 시계를 그만큼 민다.
  // 엔진이 답하지 않고 기록 파일이 답하는 요청(폭주, Redis 멈춤, 지연 실험, 모니터링)과 그 사이의 제어 요청은 넣지 않는다
  const e = mk(), got = {};
  const H = (m, p, q, b, h) => e.handle(m, p, q || {}, b === undefined ? null : b, h);
  const keep = (n, r) => (got[n] = r);
  const many = (n, r) => ((got[n] = got[n] || []).push(r), r);
  const hold = () => Number(e.ctl().processor.hold_sec);
  // 화면의 waitFeature 처럼 이벤트 수가 3이 될 때까지 0.4초마다 조회하고 8초에서 그친다
  const waitFeature = (n, u, v) => {
    for (let t = 0; ; t += 0.4) {
      const r = H('GET', `/features/${u}/${v}`);
      if (Number((r.body.features || {}).events || 0) >= 3 || t >= 8) return keep(n, r);
      e.advance(0.4);
    }
  };

  keep('before_health', H('GET', '/health')); keep('before_state', H('GET', '/state'));
  keep('before_ctl_api', H('POST', '/ctl/api', {}, {})); keep('before_ctl_processor', H('POST', '/ctl/processor', {}, {}));
  keep('model_check_on', H('POST', '/ctl/api', {}, { model_backend: 'bentoml' }));
  many('model_check', H('GET', '/recommend/f39', { k: '5', nocache: '1' }));
  keep('model_check_off', H('POST', '/ctl/api', {}, { model_backend: 'numpy' }));

  let r = keep('exp2_scenario', H('POST', '/scenario/duplicate')).body;
  e.advance(hold() + 1); waitFeature('exp2_features', r.user_id, r.video_id); keep('exp2_state', H('GET', '/state'));
  for (const [sec, tag] of [[0, 'hold0'], [2, 'hold2']]) {
    keep(`exp3_${tag}_ctl`, H('POST', '/ctl/processor', {}, { hold_sec: sec }));
    r = keep(`exp3_${tag}_scenario`, H('POST', '/scenario/out_of_order')).body;
    e.advance(sec + 0.8); waitFeature(`exp3_${tag}_features`, r.user_id, r.video_id);
  }
  keep('exp3_state', H('GET', '/state'));
  const late = H('POST', '/scenario/late'); e.advance(late.cost_ms / 1000);
  r = keep('exp4_scenario', late.resume()).body;
  e.advance(hold() + 0.8); waitFeature('exp4_features', r.user_id, r.video_id); e.advance(0.5); keep('exp4_state', H('GET', '/state'));

  keep('exp6_pause', H('POST', '/ctl/processor', {}, { paused: true })); e.advance(0.6);
  keep('exp6_flood', H('POST', '/scenario/flood', { n: '100' }));
  keep('exp6_state_paused', H('GET', '/state'));
  keep('exp6_resume', H('POST', '/ctl/processor', {}, { paused: false }));
  for (let t = 0; ; t += 0.5) {
    if (keep('exp6_state_drained', H('GET', '/state')).body.kafka.lag_total === 0 || t >= 60) break;
    e.advance(0.5);
  }
  keep('inspect_kafka_messages', H('GET', '/inspect/kafka/messages', { partition: '0', offset: '0', n: '5' }));
  keep('inspect_kafka_by_key', H('GET', '/inspect/kafka/by-key', { user_id: 'f39', n: '5' }));
  keep('inspect_redis_keys', H('GET', '/inspect/redis/keys', { pattern: 'feat:user:*', limit: '20' }));
  keep('inspect_redis_key', H('GET', '/inspect/redis/key', { name: 'rank:videos' }));
  keep('inspect_redis_overview', H('GET', '/inspect/redis/overview'));

  keep('exp9_first', H('GET', '/recommend/u1', { k: '5' })); keep('exp9_second', H('GET', '/recommend/u1', { k: '5' }));
  keep('exp10_slow_on', H('POST', '/ctl/api', {}, { slow_ms: 300 })); keep('exp10_flush', H('POST', '/ctl/flush-cache'));
  keep('exp10_recommend', H('GET', '/recommend/u1', { k: '5' })); keep('exp10_slow_off', H('POST', '/ctl/api', {}, { slow_ms: 0 }));

  // 기록할 때 랩에는 u1, v1 의 시청 기록이 있었다. 엔진의 시드에는 없어 이벤트 한 건으로 만든다(없으면 features 가 빈 객체다)
  H('POST', '/events', {}, { user_id: 'u1', video_id: 'v1', action: 'PLAY', ts: Math.floor(e.now()) }); e.advance(hold() + 1);
  for (const [mode, on] of [['rate', { rate_limit_rps: 2, rate_limit_burst: 3, quota_per_min: 0 }], ['quota', { rate_limit_rps: 0, quota_per_min: 5 }]]) {
    keep(`exp13_${mode}_ctl`, H('POST', '/ctl/api', {}, on));
    for (let i = 0; i < 8; i++) many(`exp13_${mode}`, H('GET', '/features/u1/v1', {}, null, { 'x-client-id': 'pin-' + mode }));
    keep(`exp13_${mode}_off`, H('POST', '/ctl/api', {}, { rate_limit_rps: 0, quota_per_min: 0 }));
  }

  keep('exp14_service_token', H('GET', '/auth/service-token'));
  keep('exp14_body_ctl', H('POST', '/ctl/api', {}, { max_body_kb: 1 }));
  const pad = { events: [], pad: 'x'.repeat(3000) };
  keep('exp14_big', H('POST', '/events/batch', {}, pad, { 'content-length': String(Buffer.byteLength(JSON.stringify(pad))) }));
  keep('exp14_body_back', H('POST', '/ctl/api', {}, { max_body_kb: 64 }));
  keep('exp14_bad', H('POST', '/events', {}, { user_id: 'u1' }));
  keep('exp14_no_token', H('GET', '/secure/features/u1/v1'));
  for (const [scope, name] of [['recommend:read', 'exp14_wrong'], ['features:read', 'exp14_good']]) {
    const t = keep(name + '_token', H('POST', '/auth/token', {}, { client: 'web-app', scopes: [scope] })).body.token;
    keep(name, H('GET', '/secure/features/u1/v1', {}, null, { authorization: 'Bearer ' + t }));
  }

  keep('exp15_reset', H('POST', '/ctl/breaker/reset'));
  keep('exp15_fail_on', H('POST', '/ctl/api', {}, { model_backend: 'bentoml', model_fail: 1 }));
  for (let i = 1; i <= 4; i++) { many('exp15_calls', H('GET', `/recommend/cb-${i}`, { k: '3', nocache: '1' })); e.advance(0.3); }
  keep('exp15_fail_off', H('POST', '/ctl/api', {}, { model_fail: 0 }));
  for (let i = 0; i < 14; i++) {
    if ((many('exp15_wait', H('GET', '/state')).body.api.breaker || {}).state !== 'open') break;
    e.advance(1);
  }
  keep('exp15_test', H('GET', '/recommend/cb-test', { k: '3', nocache: '1' })); keep('exp15_state', H('GET', '/state'));
  keep('exp15_back', H('POST', '/ctl/api', {}, { model_backend: 'numpy', model_fail: 0 }));

  const dlq = () => Number(H('GET', '/state').body.processor.stat.dlq || 0);
  const dlq0 = Number(keep('exp16_state_before', H('GET', '/state')).body.processor.stat.dlq || 0);
  many('exp16_raw', H('POST', '/events/raw', {}, { key: 'bad-text', value: '깨진 글자 — JSON 이 아니다' }));
  many('exp16_raw', H('POST', '/events/raw', {}, { key: 'bad-ts', value: JSON.stringify({ user_id: 'x', video_id: 'v1', action: 'PLAY', ts: 'abc' }) }));
  for (let t = 0; dlq() < dlq0 + 2 && t < 12; t += 0.5) e.advance(0.5);
  keep('exp16_state_after', H('GET', '/state')); keep('exp16_dlq', H('GET', '/inspect/kafka/dlq', { n: '2' }));

  keep('exp20_on', H('POST', '/ctl/api', {}, { history_slow_ms: 300, history_timeout_ms: 50, history_retries: 1, history_slow_once: 1 }));
  keep('exp20_recommend', H('GET', '/recommend/f39', { k: '5', nocache: '1' }));
  keep('exp20_off', H('POST', '/ctl/api', {}, { history_slow_ms: 0, history_timeout_ms: 0, history_retries: 0, history_slow_once: 0 }));
  keep('after_ctl_api', H('POST', '/ctl/api', {}, {})); keep('after_ctl_processor', H('POST', '/ctl/processor', {}, {}));

  // 도구가 만든 모양과 같은 규칙으로 엔진의 답에서 모양을 만든다. 칸 이름이 데이터인 단계는 상수의 '*' 를 따른다
  const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const at = (b, dotted) => dotted.split('.').reduce((c, k) => (c !== null && c !== undefined && typeof c === 'object' && k in c ? c[k] : null), b);
  const shape = (res, pin) => {
    const out = { status: res.status };
    if (isObj(res.body)) {
      out.keys = pin.keys === '*' ? '*' : Object.keys(res.body);
      out.sub = {};
      if (out.keys !== '*') Object.keys(res.body).filter((k) => isObj(res.body[k])).forEach((k) => { out.sub[k] = (pin.sub || {})[k] === '*' ? '*' : Object.keys(res.body[k]); });
    }
    if (pin.v) { out.v = {}; Object.keys(pin.v).forEach((f) => { out.v[f] = at(res.body, f); }); }
    return out;
  };
  // 비교하지 않는 값과 그 이유. 상태 코드와 칸 이름은 그대로 본다
  const LEAVE = {
    // 원본 시나리오는 hold 2초면 시각순으로 바로잡혀 60초라고 적는다. 기록에서는 두 번 모두 PLAY 가 늦어서 버림이 되어 0초였다.
    // 원본 처리기는 같은 바퀴에 꺼낸 것만 정렬하므로 세 이벤트가 다른 poll 로 들어오면 hold 가 있어도 순서가 바로잡히지 않는다
    'exp3_hold2_features': ['features.playtime_sec'],
  };
  const names = Object.keys(PINS).filter((n) => n !== 'calc');
  eq('기록한 응답마다 엔진에도 같은 요청을 넣었다', names.filter((n) => !(n in got)), []);
  names.filter((n) => n in got).forEach((n) => {
    const pins = JSON.parse(JSON.stringify([].concat(PINS[n]))), mine = [].concat(got[n]).map((x, i) => shape(x, pins[Math.min(i, pins.length - 1)]));
    (LEAVE[n] || []).forEach((f) => pins.concat(mine).forEach((p) => delete p.v[f]));
    eq(`${n}: 상태 코드, 칸 이름, 계산 값`, Array.isArray(PINS[n]) ? mine : mine[0], Array.isArray(PINS[n]) ? pins : pins[0]);
  });
  const stat = (n, k) => Number(got[n].body.processor.stat[k] || 0);
  eq('2번 중복 버림, 4번 늦어서 버림, 16번 DLQ 의 증가', {
    exp2_dup_dropped: stat('exp2_state', 'dup_dropped') - stat('before_state', 'dup_dropped'),
    exp4_late_dropped: stat('exp4_state', 'late_dropped') - stat('exp3_state', 'late_dropped'),
    exp16_dlq: stat('exp16_state_after', 'dlq') - stat('exp16_state_before', 'dlq'),
  }, PINS.calc);

  // 로컬에서만: 참고 응답 파일이 있으면 상수가 지금 파일과 같은지, 그리고 모든 깊이의 칸 이름이 엔진과 같은지 본다.
  // 참고 응답의 값과 칸 이름은 찍지 않는다. 어긋난 자리는 엔진에도 있는 칸 이름으로 된 경로와 개수로만 알린다
  if (REFDIR && fs.existsSync(REFDIR + '/phase2/before_state.json')) {
    eq('PINS 가 지금 참고 응답에서 뽑은 것과 같다(다르면 도구를 다시 돌린다)',
       names.filter((n) => { const R = ref(`phase2/${n}.json`), pins = [].concat(PINS[n]); return !R || JSON.stringify([].concat(R).map((x, i) => shape(x, pins[Math.min(i, pins.length - 1)]))) !== JSON.stringify(pins); }), []);
    // 칸 이름이 데이터이거나 그때까지 일어난 일에 따라 달라지는 단계. 경로별 수, 막은 수, 요청 합치기의 사용자별 그룹은 칸 이름이 데이터이고,
    // 처리기 통계는 처음 센 때 칸이 생기며, 최근 처리 줄은 결과(늦어서 버림 등)에 따라 칸이 다르다
    const DATA_LEVELS = ['api.by_path', 'api.gw.stat', 'api.coalesce.groups', 'processor.stat', 'processor.recent'];
    const diff = (a, b, path, out) => {
      if (DATA_LEVELS.includes(path.replace(/\[\]/g, ''))) return out;
      if (isObj(a) && isObj(b)) {
        const ka = Object.keys(a), kb = Object.keys(b);
        if (JSON.stringify(ka) !== JSON.stringify(kb)) out.push(`${path || '본문'}: 엔진에만 ${ka.filter((k) => !(k in b)).join(',') || '없음'}, 원본에만 ${kb.filter((k) => !(k in a)).length}개${ka.filter((k) => k in b).join() !== kb.filter((k) => k in a).join() ? ', 순서 다름' : ''}`);
        ka.filter((k) => k in b).forEach((k) => diff(a[k], b[k], path ? `${path}.${k}` : k, out));
      } else if (Array.isArray(a) && Array.isArray(b) && a.length && b.length) diff(a[0], b[0], path + '[]', out);
      return out;
    };
    names.forEach((n) => {
      const R = ref(`phase2/${n}.json`);
      if (R) eq(`${n}: 모든 깊이의 칸 이름이 원본과 같다`, [].concat(got[n]).reduce((o, x, i) => diff(x.body, [].concat(R)[Math.min(i, [].concat(R).length - 1)].body, '', o), []), []);
    });
  }
}

console.log('Flink 가상 모델 — 네 데이터, 시계 돌리기, 상태 조회');
{
  // 처음 상태의 가상 시계(초)다. 처음 보내는 데이터의 시작 시각(base)이 된다. 아래 기대 값은 모두 규칙에서 손으로 따진 것이다:
  //   이벤트는 0.4초 간격(늦게 도착의 마지막 한 건만 1.5초), 워터마크 = 조용하지 않은 파티션의 가장 큰 이벤트 시각 - 2초 - 1ms 의 최솟값,
  //   5초 넘게 이벤트가 없는 파티션은 뺀다, 도착 때 워터마크보다 과거면 늦은 데이터, 워터마크가 ts 를 지나면 시각순으로 적용.
  //   처리기는 평소 규칙대로 도착 2초 뒤에 꺼내므로 0.4초 간격으로 따로 온 이벤트는 도착 순서대로 적용한다.
  const B = 1796800000;
  const send = (e, x) => e.handle('POST', '/flink/send/' + x, {}, null);
  const sendDone = (e, x) => send(e, x).resume().body;
  const tick = (e) => e.handle('POST', '/flink/tick', {}, null);
  const fst = (e) => get(e, '/flink/sim-status');
  const copy = (x) => S.create(SEED, JSON.parse(JSON.stringify(x.snapshot())));
  const row = (s, u, v) => s.rows.find((r) => r.user_id === u && r.video_id === v);
  const pt = (x) => (x ? [x.playtime_sec, x.completed] : null);
  // 시청 기록 하나의 [처리기 [재생 초, 완주], Flink [재생 초, 완주], Flink 대기, Flink 늦음]
  const both = (s, u, v) => { const r = row(s, u, v); return [pt(r.python), pt(r.flink), r.flink.pending, r.flink.late]; };
  const PAIRS1 = [['a1', 'c1_f1'], ['a2', 'c1_f1'], ['a3', 'c2_f1'], ['a2', 'c2_f1']];
  const at = (x) => Math.round((x - B) * 10) / 10;

  // 시각순
  let e = mk();
  const r = send(e, 'sorted');
  eq('시각순: 0.4초 간격 16건이라 6초 뒤에 끝난다', [r.cost_ms, typeof r.resume, 'status' in r], [6000, 'function', false]);
  let b = r.resume().body;
  eq('보낸 답의 칸', Object.keys(b), ['name', 'title', 'expect', 'run', 'suffix', 'base', 'count', 'sent', 'pairs', 'gap_sec']);
  eq('실행 번호, 접미사, 시작 시각, 건수, 간격, 끝난 시각', [b.name, b.run, b.suffix, b.base, b.count, b.gap_sec, e.now() - B], ['sorted', 1, '_f1', B, 16, 0.4, 6]);
  eq('파티션별 건수는 1번 실험 예제와 같다', count(b.sent, 'partition'), EX.partitions);
  eq('보낸 시각은 0.4초씩', b.sent.map((x) => at(x.event.sent_at)), [0, 0.4, 0.8, 1.2, 1.6, 2, 2.4, 2.8, 3.2, 3.6, 4, 4.4, 4.8, 5.2, 5.6, 6]);
  eq('이벤트 시각은 시각순', b.sent.map((x) => x.event.ts - B), [0, 5, 10, 15, 30, 40, 95, 120, 180, 200, 220, 265, 300, 310, 400, 440]);
  eq('시청 기록 4개, 영상 이름 뒤에 _f1', b.pairs, [{ user_id: 'a1', video_id: 'c1_f1' }, { user_id: 'a2', video_id: 'c1_f1' }, { user_id: 'a2', video_id: 'c2_f1' }, { user_id: 'a3', video_id: 'c2_f1' }]);
  const m0 = get(e, '/inspect/kafka/messages', { partition: b.sent[15].partition, offset: b.sent[15].offset, n: 1 }).messages[0];
  eq('Kafka 메시지 시각은 이벤트 시각', [m0.timestamp_ms, m0.value.event_id], [b.sent[15].event.ts * 1000, b.sent[15].event.event_id]);
  eq('문구', ['sorted', 'file', 'ooo', 'late'].map((x) => send(mk(), x).resume().body.title), ['예제 16건, 시각순 도착', '예제 16건, 파일 순서 도착', '순서 뒤바뀜 1초', '늦은 이벤트']);
  let s = fst(e);
  eq('상태 조회의 칸', Object.keys(s), ['now', 'alive', 'alive_sec_ago', 'stat', 'watermark', 'max_ts', 'runs', 'bases', 'recent', 'late', 'subtasks', 'by_subtask', 'rows', 'lag_sec', 'idle_sec']);
  eq('보낸 직후 통계, 워터마크, 가장 큰 시각, 실행 수, 시작 시각', [s.now - B, s.stat, s.watermark - B, s.max_ts - B, s.runs, s.bases, s.lag_sec, s.idle_sec],
     [6, { processed: 14, timers: 10 }, 397, 440, 1, { _f1: B }, 2, 5]);
  eq('보낸 직후 Flink 값과 대기: END(+400)와 END(+440)가 기다린다', PAIRS1.map(([u, v]) => { const f = row(s, u, v).flink; return [f.playtime_sec, f.completed, f.pending]; }),
     [[150, 0, 1], [180, 0, 0], [250, 1, 0], [0, 0, 1]]);
  eq('최근 적용의 칸과 맨 앞 줄', [Object.keys(s.recent[0]), [s.recent[0].action, s.recent[0].ts - B, s.recent[0].note, s.recent[0].wm - B, s.recent[0].wait_sec, s.recent[0].subtask, s.recent[0].at - B]],
     [['user_id', 'video_id', 'action', 'ts', 'event_id', 'arrived', 'note', 'added', 'playtime_sec', 'completed', 'wm', 'at', 'wait_sec', 'subtask'], ['PLAY', 310, 'open', 397, 0.8, 1, 6]]);
  e.advance(4.5);
  eq('p1의 마지막 이벤트 뒤 5초가 지나기 전에는 그대로', row(fst(e), 'a2', 'c2_f1').flink.pending, 1);
  e.advance(0.25);
  s = fst(e);
  eq('p1이 5초 넘게 조용하면 p3만으로 워터마크가 올라 END(+400)가 적용된다', [both(s, 'a2', 'c2_f1').slice(1), s.watermark - B, s.stat], [[[90, 1], 0, 0], 437, { processed: 15, timers: 11 }]);
  eq('그 END는 받은 뒤 5.15초를 기다렸다', [s.recent[0].action, s.recent[0].wait_sec], ['END', 5.2]);
  e.advance(1.25);
  s = fst(e);
  eq('시계 돌리기 전에는 마지막 2초 안의 END(+440)만 기다린다', s.rows.filter((x) => x.flink.pending).map((x) => [x.user_id, x.video_id, x.flink.playtime_sec, x.flink.pending]), [['a1', 'c1_f1', 150, 1]]);
  const t1 = tick(e);
  eq('TICK은 파티션마다 1건이고 시각은 가장 큰 시각 + 3초', [t1.status, Object.keys(t1.body), t1.body.ts - B, t1.body.watermark_after - B, t1.body.count, t1.body.sent.map((x) => [x.partition, x.key, x.event.action, x.event.user_id, x.event.ts - B])],
     [200, ['ts', 'watermark_after', 'count', 'sent'], 443, 441, 4, [0, 1, 2, 3].map((p) => [p, 'tick', 'TICK', 'tick', 443])]);
  const m1 = get(e, '/inspect/kafka/messages', { partition: 2, offset: t1.body.sent[2].offset, n: 1 }).messages[0];
  eq('TICK의 Kafka 메시지 시각도 이벤트 시각', m1.timestamp_ms, (B + 443) * 1000);
  e.advance(3);
  s = fst(e);
  eq('시계 돌리기 뒤에는 대기가 없고 4개 시청 기록 모두 처리기와 Flink가 같다', PAIRS1.map(([u, v]) => both(s, u, v)),
     [[[390, 1], [390, 1], 0, 0], [[180, 0], [180, 0], 0, 0], [[250, 1], [250, 1], 0, 0], [[90, 1], [90, 1], 0, 0]]);
  const want = EX.rows.filter((x) => x[0] === 1).map((x) => [x[1], x[2]]);
  const tf = (x) => `${x.playtime_sec} ${x.completed ? 'True' : 'False'}`;
  eq('처리기와 Flink 모두 1번 실험의 기대 값과 같다', want.map(([k]) => { const [u, v] = k.split(' '), x = row(s, u, v + '_f1'); return [k, tf(x.flink), tf(x.python)]; }), want.map(([k, x]) => [k, x, x]));
  eq('시계 돌리기 뒤 통계와 워터마크, 처리기는 TICK 4건을 세기만 한다', [s.stat, s.watermark - B, s.late, get(e, '/state').processor.stat.ticks], [{ processed: 16, timers: 12 }, 440, [], 4]);
  eq('줄은 마지막 적용이 늦은 것부터(같으면 영상 이름 역순)', s.rows.map((x) => x.user_id + ' ' + x.video_id), ['a1 c1_f1', 'a2 c2_f1', 'a3 c2_f1', 'a2 c1_f1']);
  eq('줄의 칸', [Object.keys(s.rows[0]), Object.keys(s.rows[0].flink), typeof s.rows[0].flink.wm, s.rows[0].flink.wm - B, s.rows[0].flink.updated_at - B],
     [['user_id', 'video_id', 'flink', 'python'], ['playtime_sec', 'completed', 'open_play_ts', 'last_ts', 'events', 'pending', 'late', 'wm', 'updated_at', 'subtask'], 'string', 440, 12]);
  eq('서브태스크는 키(사용자|영상)의 파티션 계산을 2로 한 값', [s.rows.map((x) => x.flink.subtask), s.rows.map((x) => S.partitionOf(x.user_id + '|' + x.video_id, 2)), s.by_subtask],
     [['0', '1', '0', '0'], [0, 1, 0, 0], { 0: { processed: 13, late_dropped: 0 }, 1: { processed: 3, late_dropped: 0 } }]);
  eq('처리기 쪽 수에도 그대로 잡힌다(Kafka 끝 오프셋 합, 시청 기록 수)', [get(e, '/state').kafka.end_total - 5110, get(e, '/features', { limit: 1000 }).pair_count - 358], [20, 4]);
  const fam = (p) => get(e, '/inspect/redis/overview').families.find((x) => x.pattern === p).count;
  eq('저장소 개요의 Flink 키', ['fl:feat:user:*', 'fl:stat', 'fl:recent', 'fl:idx:pairs', 'fl:wm', 'fl:maxts', 'fl:info', 'meta:flink_runs', 'meta:flink_bases', 'fl:late'].map(fam), [4, 1, 1, 1, 1, 1, 1, 1, 1, 0]);

  // 파일 순서
  e = mk();
  b = sendDone(e, 'file');
  s = fst(e);
  eq('파일 순서: p3의 a1 7건이 먼저 와 워터마크가 +437이 되고, 조용하던 p1은 계산에서 빠져 있어 p1의 9건이 모두 늦다',
     [b.sent.map((x) => x.partition).join(''), s.stat, s.watermark - B, s.late.map((x) => [x.user_id, x.video_id, x.action, x.ts - B, x.wm - B, x.late_sec, x.why])],
     ['3333333111111111', { processed: 6, timers: 6, late_dropped: 9 }, 437, [
       ['a2', 'c2_f1', 'END', 400, 437, 37, 'watermark'], ['a2', 'c2_f1', 'PLAY', 310, 437, 127, 'watermark'], ['a2', 'c2_f1', 'START', 300, 437, 137, 'watermark'],
       ['a3', 'c2_f1', 'END', 265, 437, 172, 'watermark'], ['a3', 'c2_f1', 'PLAY', 15, 437, 422, 'watermark'], ['a3', 'c2_f1', 'START', 10, 437, 427, 'watermark'],
       ['a2', 'c1_f1', 'PAUSE', 220, 437, 217, 'watermark'], ['a2', 'c1_f1', 'PLAY', 40, 437, 397, 'watermark'], ['a2', 'c1_f1', 'START', 30, 437, 407, 'watermark']]]);
  eq('늦은 데이터의 칸', Object.keys(s.late[0]), ['user_id', 'video_id', 'action', 'ts', 'event_id', 'wm', 'late_sec', 'why', 'at']);
  tick(e); e.advance(3);
  s = fst(e);
  eq('시계 돌리기 뒤 a1 c1만 같고 나머지 3개는 Flink에 적용한 것이 없어 다르다', PAIRS1.map(([u, v]) => both(s, u, v)),
     [[[390, 1], [390, 1], 0, 0], [[180, 0], [0, 0], 0, 3], [[250, 1], [0, 0], 0, 3], [[90, 1], [0, 0], 0, 3]]);
  eq('늦은 것만 있는 키도 서브태스크별 건수에 든다', s.by_subtask, { 0: { processed: 7, late_dropped: 6 }, 1: { processed: 0, late_dropped: 3 } });

  // 시각순 바로 뒤에 파일 순서를 보내면 p1이 아직 계산에 들어 있다
  e = mk();
  sendDone(e, 'sorted');
  b = sendDone(e, 'file');
  eq('앞 실행 바로 뒤라 시작 시각은 가장 큰 시각 + 10초', [b.run, b.suffix, b.base - B], [2, '_f2', 450]);
  tick(e); e.advance(3);
  s = fst(e);
  eq('p1이 계산에 남아 있으면 a2의 PAUSE(+220) 뒤에 온 a3의 START와 PLAY 2건만 늦다',
     [s.stat.late_dropped, s.late.map((x) => [x.user_id, x.action, x.ts - b.base, x.wm - b.base, x.late_sec])], [2, [['a3', 'PLAY', 15, 217, 202], ['a3', 'START', 10, 217, 207]]]);
  eq('그때는 a3 c2만 다르다(END 하나만 적용해 0초 완주)', PAIRS1.map(([u, v]) => both(s, u, v.replace('_f1', '_f2'))),
     [[[390, 1], [390, 1], 0, 0], [[180, 0], [180, 0], 0, 0], [[250, 1], [0, 1], 0, 2], [[90, 1], [90, 1], 0, 0]]);
  eq('앞 실행의 시청 기록도 그대로 같다', PAIRS1.map(([u, v]) => both(s, u, v).slice(0, 2)), [[[390, 1], [390, 1]], [[180, 0], [180, 0]], [[250, 1], [250, 1]], [[90, 1], [90, 1]]]);

  // 시계 돌리기 바로 뒤에 보내면 TICK을 받은 p0과 p2가 5초 동안 워터마크를 붙잡아 a3의 이벤트도 늦지 않는다
  e = mk();
  sendDone(e, 'sorted');
  tick(e);
  b = sendDone(e, 'file');
  s = fst(e);
  eq('TICK 뒤 5초 안에는 p0과 p2가 계산에 있어 늦은 데이터가 없고, 11.2초에 둘이 빠지며 한꺼번에 적용된다', [b.base - B, s.stat.late_dropped, s.watermark - b.base, PAIRS1.map(([u, v]) => row(s, u, v.replace('_f1', '_f2')).flink.pending)],
     [450, undefined, 397, [1, 0, 0, 1]]);
  tick(e); e.advance(3);
  s = fst(e);
  eq('그때는 시계 돌리기 뒤 4개 모두 같다', PAIRS1.map(([u, v]) => both(s, u, v.replace('_f1', '_f2'))), [[[390, 1], [390, 1], 0, 0], [[180, 0], [180, 0], 0, 0], [[250, 1], [250, 1], 0, 0], [[90, 1], [90, 1], 0, 0]]);

  // 소스는 2개이고 파티션 {0, 2}와 {1, 3}을 맡는다. 순서 뒤바뀜(p0)을 보내고 바로 파일 순서(p1, p3)를 보내면, {1, 3} 소스는 p1이 조용한 동안
  // p3만으로 +437.999까지 올라가 있고 그 값은 내려가지 않는다. p0이 0.8초에 마지막 이벤트를 받았으므로 {0, 2} 소스는 6.0초 경계에서 조용해지고,
  // 그때 연산자가 +437.999로 올라 6.0, 6.4, 6.8초에 오는 a2 c2의 3건이 늦는다
  e = mk();
  sendDone(e, 'ooo');
  const rf = send(e, 'file');
  e.advance(4.95);
  eq('순서 뒤바뀜 바로 뒤의 파일 순서: 5.75초까지는 p0의 소스가 워터마크를 +8에 붙잡는다', [fst(e).watermark - B, fst(e).late.length], [8, 0]);
  e.advance(0.25);
  eq('6.0초에 p0의 소스가 조용해지면 연산자는 p1, p3 소스가 이미 낸 +437로 오르고 그때 온 a2 c2의 START는 늦다', [fst(e).watermark - B - 21, fst(e).late.map((x) => [x.action, x.ts - B - 21])], [437, [['START', 300]]]);
  b = rf.resume().body;
  s = fst(e);
  eq('a2 c2의 3건이 늦다', [b.base - B, s.late.map((x) => [x.user_id, x.video_id, x.action, x.ts - b.base, x.wm - b.base, x.late_sec, x.why])],
     [21, [['a2', 'c2_f2', 'END', 400, 437, 37, 'watermark'], ['a2', 'c2_f2', 'PLAY', 310, 437, 127, 'watermark'], ['a2', 'c2_f2', 'START', 300, 437, 137, 'watermark']]]);
  tick(e); e.advance(3);
  s = fst(e);
  eq('그때 시계 돌리기 뒤 a2 c2만 다르고, 앞 실행의 순서 뒤바뀜은 1초', [PAIRS1.map(([u, v]) => both(s, u, v.replace('_f1', '_f2'))), pt(row(s, 'u9', 'v1_f1').flink)],
     [[[[390, 1], [390, 1], 0, 0], [[180, 0], [180, 0], 0, 0], [[250, 1], [250, 1], 0, 0], [[90, 1], [0, 0], 0, 3]], [1, 0]]);

  // 다른 파티션이 계산에 남아 있을 때(문구의 둘째 문장). 앞서 무엇을 보냈느냐에 따라 Flink 쪽만 달라지고 처리기는 같다
  // 늦게 도착: PAUSE는 보낸 지 2.3초 뒤에 온다. 그때 다른 파티션이 마지막 이벤트를 받은 지 5초가 안 됐으면 워터마크가 거기 붙잡혀 PAUSE가 늦지 않는다
  const lateAfter = (prep) => {
    const x = mk();
    prep(x);
    const lb = sendDone(x, 'late');
    tick(x); x.advance(3);
    const q = row(fst(x), 'u8', 'v1' + lb.suffix);
    return [q.flink.late, pt(q.flink), pt(q.python)];
  };
  eq('늦게 도착: 처음 상태 90초 완주, 시각순 바로 뒤와 시계 돌리기 뒤 0초와 2.5초에는 PAUSE가 늦지 않아 40초 완주, 3초 뒤에는 다시 90초 완주. 처리기는 늘 90초 완주',
     [lateAfter(() => {}), lateAfter((x) => sendDone(x, 'sorted')), lateAfter((x) => { sendDone(x, 'ooo'); tick(x); }),
      lateAfter((x) => { sendDone(x, 'ooo'); tick(x); x.advance(2.5); }), lateAfter((x) => { sendDone(x, 'ooo'); tick(x); x.advance(3); })],
     [[1, [90, 1], [90, 1]], [0, [40, 1], [90, 1]], [0, [40, 1], [90, 1]], [0, [40, 1], [90, 1]], [1, [90, 1], [90, 1]]]);
  // 시각순: 보내기 시작한 지 3초에 처음 상태는 3건이 기다리고, 시계 돌리기 바로 뒤에 보내면 p0, p2가 붙잡아 받은 8건이 모두 기다린다. 결과는 같다
  const sortedAfter = (prep) => {
    const x = mk();
    prep(x);
    const r0 = send(x, 'sorted');
    x.advance(3);
    const mid = fst(x), suf = '_f' + mid.runs;
    const waiting = mid.rows.filter((q) => q.video_id.endsWith(suf)).reduce((a, q) => a + q.flink.pending, 0);
    r0.resume(); tick(x); x.advance(3);
    const end = fst(x);
    return [waiting, PAIRS1.map(([u, v]) => both(end, u, v.replace('_f1', suf)).slice(0, 2))];
  };
  const SAME4 = [[[390, 1], [390, 1]], [[180, 0], [180, 0]], [[250, 1], [250, 1]], [[90, 1], [90, 1]]];
  eq('시각순: 다른 파티션이 남아 있으면 더 많이 기다리지만 시계 돌리기 뒤 결과는 같다', [sortedAfter(() => {}), sortedAfter((x) => { sendDone(x, 'ooo'); tick(x); })], [[3, SAME4], [8, SAME4]]);
  // 순서 뒤바뀜: 보낸 직후 처음 상태는 START만 적용, 다른 파티션이 남아 있으면 START도 기다린다. 시계 돌리기 뒤에는 늘 Flink 1초, 처리기 0초
  const oooAfter = (prep) => {
    const x = mk();
    prep(x);
    const ob = sendDone(x, 'ooo'), f1 = row(fst(x), 'u9', 'v1' + ob.suffix).flink;
    tick(x); x.advance(3);
    const q = row(fst(x), 'u9', 'v1' + ob.suffix);
    return [f1.events, f1.pending, pt(q.flink), pt(q.python)];
  };
  eq('순서 뒤바뀜: 어느 상태에서 보내도 Flink 1초, 처리기 0초', [oooAfter(() => {}), oooAfter((x) => sendDone(x, 'sorted')), oooAfter((x) => { sendDone(x, 'late'); tick(x); })],
     [[1, 2, [1, 0], [0, 0]], [0, 3, [1, 0], [0, 0]], [0, 3, [1, 0], [0, 0]]]);
  // 문구: 기준 상태를 문장 앞에 밝히고, 시험이 확인한 값을 쓴다
  const X = {};
  ['sorted', 'file', 'ooo', 'late'].forEach((x) => { X[x] = send(mk(), x).resume().body.expect; });
  const lacks = (t, words) => words.filter((w) => !t.includes(w));
  eq('문구는 기준 상태로 시작한다', [X.sorted, X.file, X.late].map((t) => t.startsWith('앞서 보낸 데이터나 시계 돌리기가 5초 넘게 없을 때 보내면')).concat([X.ooo.startsWith('어느 상태에서 보내도')]), [true, true, true, true]);
  eq('문구에 시험이 확인한 값이 들어 있다', [lacks(X.sorted, ['+397', '+400', '+440', '390초', '180초', '250초', '90초']), lacks(X.file, ['+437', '9건', '2건', '+220', '+10', '+15']),
    lacks(X.ooo, ['+11', '+10', '1초', '0초']), lacks(X.late, ['+97', '+50', '2.3초', '40초', '90초'])], [[], [], [], []]);

  // 순서 뒤바뀜
  e = mk();
  const o = send(e, 'ooo');
  b = o.resume().body;
  s = fst(e);
  eq('순서 뒤바뀜: 0.8초 걸리고 PAUSE(+11)가 워터마크를 +8로 올려 START만 적용, PAUSE와 PLAY는 기다린다',
     [o.cost_ms, b.sent.map((x) => [x.partition, x.event.action, x.event.ts - B]), b.pairs, s.stat, s.watermark - B, row(s, 'u9', 'v1_f1').flink.events, row(s, 'u9', 'v1_f1').flink.pending],
     [800, [[0, 'START', 0], [0, 'PAUSE', 11], [0, 'PLAY', 10]], [{ user_id: 'u9', video_id: 'v1_f1' }], { processed: 1, timers: 1 }, 8, 1, 2]);
  const t2 = tick(e).body; e.advance(3);
  s = fst(e);
  eq('시계 돌리기 뒤 Flink는 시각순으로 1초, 처리기는 PLAY(+10)를 마지막 시각보다 과거라 버려 0초',
     [t2.ts - B, both(s, 'u9', 'v1_f1'), get(e, '/state').processor.stat.late_dropped, s.stat, s.late], [14, [[0, 0], [1, 0], 0, 0], 1, { processed: 3, timers: 2 }, []]);
  eq('Flink의 적용 순서는 START, PLAY, PAUSE', s.recent.slice(0, 3).reverse().map((x) => [x.action, x.note, x.added]), [['START', 'start', 0], ['PLAY', 'open', 0], ['PAUSE', 'close', 1]]);

  // 늦게 도착
  e = mk();
  const l = send(e, 'late');
  b = l.resume().body;
  s = fst(e);
  eq('늦게 도착: 마지막 PAUSE만 1.5초 뒤에 간다', [l.cost_ms, b.sent.map((x) => [x.partition, x.event.action, x.event.ts - B, at(x.event.sent_at)])], [2300, [[2, 'START', 0, 0], [2, 'PLAY', 10, 0.4], [2, 'END', 100, 0.8], [2, 'PAUSE', 50, 2.3]]]);
  eq('PAUSE(+50)는 워터마크(+97)보다 과거라 늦은 데이터이고 END(+100)는 기다린다',
     [s.late.map((x) => [x.action, x.ts - B, x.wm - B, x.late_sec, x.why, at(x.at)]), s.stat, row(s, 'u8', 'v1_f1').flink.pending, row(s, 'u8', 'v1_f1').flink.subtask],
     [[['PAUSE', 50, 97, 47, 'watermark', 2.3]], { processed: 2, timers: 2, late_dropped: 1 }, 1, '1']);
  tick(e); e.advance(3);
  s = fst(e);
  eq('시계 돌리기 뒤 둘 다 90초 완주이고, 처리기도 그 PAUSE를 마지막 시각보다 과거라 버린다',
     [both(s, 'u8', 'v1_f1'), get(e, '/state').processor.stat.late_dropped, s.stat], [[[90, 1], [90, 1], 0, 1], 1, { processed: 3, timers: 3, late_dropped: 1 }]);

  // 시계 돌리기와 모르는 데이터
  e = mk();
  const t0 = tick(e);
  eq('본 이벤트가 없으면 시계 돌리기는 409', [t0.status, t0.body.detail], [409, 'Flink가 아직 본 이벤트가 없으니 먼저 데이터를 보냅니다']);
  const nf = send(e, 'nope');
  eq('모르는 데이터는 404', [nf.status, nf.body.detail], [404, "모르는 데이터 nope이며 데이터 이름은 ['sorted', 'file', 'ooo', 'late'] 중 하나여야 합니다"]);
  eq('처음 상태', (({ stat, watermark, max_ts, runs, bases, recent, late, rows, by_subtask }) => [stat, watermark, max_ts, runs, bases, recent, late, rows, by_subtask])(fst(e)),
     [{}, null, null, 0, {}, [], [], [], { 0: { processed: 0, late_dropped: 0 }, 1: { processed: 0, late_dropped: 0 } }]);

  // 하트비트. Flink 작업은 이벤트를 받을 때마다(늦은 데이터로 빠지는 것도) 그 서브태스크의 시각과 전체 시각을 fl:info 에 적고, TICK 은 작업에 닿기
  // 전에 걸러져 적지 않는다. 상태 조회는 가상 시계로 지난 초를 소수 한 자리로 내고, 15초가 되기 전까지 살아 있다고 본다
  const hb = (x) => (({ alive, alive_sec_ago, subtasks }) => [alive, alive_sec_ago, subtasks])(fst(x));
  e = mk();
  eq('하트비트: 처음 상태는 응답 없음, 지난 초 없음, 서브태스크 없음', hb(e), [false, null, {}]);
  sendDone(e, 'sorted');
  eq('시각순을 보낸 직후: 두 서브태스크 모두 값이 있고, 마지막 이벤트(서브태스크 0)는 방금, 서브태스크 1의 마지막(+400)은 0.4초 전', hb(e), [true, 0, { 0: 0, 1: 0.4 }]);
  e.advance(3); tick(e); e.advance(6);
  eq('3초 뒤의 시계 돌리기는 하트비트를 적지 않아 9초가 지나도 마지막 이벤트에서 센다', hb(e), [true, 9, { 0: 9, 1: 9.4 }]);
  const hbSaved = copy(e);
  e.advance(5.9);
  eq('14.9초까지는 살아 있다', hb(e)[0], true);
  e.advance(0.1);
  eq('마지막 이벤트 뒤 15초가 되면 응답 없음이고 초는 계속 늘어난다', hb(e), [false, 15, { 0: 15, 1: 15.4 }]);
  eq('저장했다 되살린 상태에서 이어진다', [hb(hbSaved), (hbSaved.advance(6), hb(hbSaved))], [[true, 9, { 0: 9, 1: 9.4 }], [false, 15, { 0: 15, 1: 15.4 }]]);
  sendDone(e, 'ooo');
  eq('다시 보내면 살아 있고, 순서 뒤바뀜의 키(u9|v1_f2)를 맡은 서브태스크 1만 새로 적힌다', [hb(e), S.partitionOf('u9|v1_f2', 2)], [[true, 0, { 0: 15.8, 1: 0 }], 1]);
  e = mk();
  sendDone(e, 'late');
  eq('늦은 데이터로 빠진 PAUSE(+50)도 하트비트를 적고, 이벤트를 받은 서브태스크 1만 나온다', [hb(e), fst(e).stat.late_dropped], [[true, 0, { 1: 0 }], 1]);
  const hbFresh = (() => { const x = S.create(SEED).snapshot(); x.rev = e.rev() + 1; return S.create(SEED, x); })();
  eq('처음으로 되돌린 뒤에는 처음 상태', hb(hbFresh), [false, null, {}]);

  // 실행 번호, 접미사, 시작 시각
  e = mk();
  sendDone(e, 'ooo');
  const o2 = sendDone(e, 'ooo');
  tick(e); e.advance(3);
  s = fst(e);
  eq('같은 데이터를 바로 두 번 보내면 접미사가 달라 시청 기록이 따로 생기고 둘 다 1초', [o2.run, o2.suffix, o2.base - B, ['v1_f1', 'v1_f2'].map((v) => both(s, 'u9', v)), s.bases],
     [2, '_f2', 21, [[[0, 0], [1, 0], 0, 0], [[0, 0], [1, 0], 0, 0]], { _f1: B, _f2: B + 21 }]);
  e.advance(100);
  const o3 = sendDone(e, 'ooo');
  eq('앞 실행이 오래전이면 시작 시각은 지금(초)', [o3.run, o3.base - B], [3, Math.floor(e.now() - 0.8) - B]);
  eq('시작 시각은 앞 실행의 가장 큰 시각보다 뒤', o3.base > o2.base + 11, true);

  // 목록의 길이
  e = mk();
  for (let i = 0; i < 4; i++) { sendDone(e, 'sorted'); tick(e); e.advance(6); }
  for (let i = 0; i < 3; i++) { sendDone(e, 'file'); e.advance(6); }
  s = fst(e);
  const sv = e.snapshot();
  eq('최근 적용은 50건, 늦은 데이터는 20건까지 두고 20건, 10건을 보인다', [sv.db['fl:recent'].l.length, s.recent.length, sv.db['fl:late'].l.length, s.late.length, s.stat.late_dropped], [50, 20, 20, 10, 27]);
  eq('줄은 16개까지', [s.rows.length, s.runs, Object.keys(s.bases).length], [16, 7, 7]);

  // API 상자
  e = mk();
  const api = () => get(e, '/state').api;
  get(e, '/flink/sim-status');
  eq('상태 조회는 세지 않는다', api().count, 0);
  const rq = send(e, 'ooo');
  eq('보내기는 끝날 때 센다', api().count, 0);
  rq.resume(); rq.resume();
  tick(e);
  eq('보내기와 시계 돌리기를 한 번씩 센다', [api().count, api().by_path], [2, { '/flink/send/{name}': { n: 1, p50: null, p99: null }, '/flink/tick': { n: 1, p50: null, p99: null } }]);

  // 같은 순서, 저장과 되살리기, 처음으로 되돌리기
  const play = () => { const x = mk(); sendDone(x, 'sorted'); x.advance(3); sendDone(x, 'file'); x.advance(7); tick(x); sendDone(x, 'ooo'); sendDone(x, 'late'); tick(x); x.advance(5); return x; };
  const p1 = play(), p2 = play();
  eq('같은 순서로 누르면 같은 결과', [JSON.stringify(p1.snapshot()) === JSON.stringify(p2.snapshot()), JSON.stringify(fst(p1)) === JSON.stringify(fst(p2)), fst(p1).runs], [true, true, 4]);
  const ea = mk(), ra = send(ea, 'sorted'); ea.advance(2.1);
  const snapA = ea.snapshot(), eb = copy(ea);
  eq('보내는 도중의 저장에는 Flink 표시가 붙은 예약이 남아 있다', [snapA.v, snapA.due.length, snapA.due.every((j) => j.fl === 1), snapA.done], [5, 10, true, []]);
  eq('보내는 도중의 상태를 저장했다 되살리면 같다', JSON.stringify(eb.snapshot()) === JSON.stringify(snapA), true);
  const bb = ra.resume(eb).body;
  const ec = mk(), rc = send(ec, 'sorted'); ec.advance(2.1); const bc = rc.resume().body;
  eq('되살린 엔진에서 끝낸 결과가 끊김 없이 끝낸 것과 같다', [JSON.stringify(eb.snapshot()) === JSON.stringify(ec.snapshot()), JSON.stringify(bb) === JSON.stringify(bc), bb.count], [true, true, 16]);
  const p3 = copy(p1);
  eq('다 끝난 상태도 되살리면 같다', [JSON.stringify(p3.snapshot()) === JSON.stringify(p1.snapshot()), JSON.stringify(fst(p3)) === JSON.stringify(fst(p1))], [true, true]);
  const ed = mk(), rd = send(ed, 'sorted'), ee = mk(), rv = ee.rev();
  const rr = rd.resume(ee);
  eq('처음 상태의 엔진(처음으로 되돌린 것)에서 끝내면 보낸 것이 없고 아무것도 바뀌지 않는다', [rr.status, rr.body.count, rr.body.sent, ee.rev() - rv, fst(ee).runs, ee.now() - B], [200, 0, [], 0, 0, 0]);
  const fresh = (() => { const x = S.create(SEED).snapshot(); x.rev = 9; return S.create(SEED, x); })();
  eq('처음으로 되돌린 엔진의 Flink 쪽은 처음 상태이고 시계 돌리기는 409', [fst(fresh).runs, fst(fresh).rows, tick(fresh).status], [0, [], 409]);
  // 다른 탭이 처음으로 되돌린 뒤 같은 가상 초에 같은 데이터를 다시 보내면 이벤트 이름까지 같다. 대역처럼 rev 를 이어 가는 처음 상태로 만든다
  const eo = mk(), ro = send(eo, 'sorted');
  const en = (() => { const x = S.create(SEED).snapshot(); x.rev = eo.rev() + 1; return S.create(SEED, x); })();
  const rn = send(en, 'sorted');
  const firstId = (x) => x.snapshot().parts[3].log[0][1].event_id;
  eq('되돌린 뒤 같은 초에 다시 보내면 첫 이벤트의 이름이 같다', firstId(en), firstId(eo));
  const bn = rn.resume().body, bo = ro.resume(en).body;
  eq('되돌리기 전 요청은 새 실행의 이벤트를 제 것으로 찾지 않고 세지 않는다', [bn.count, bo.count, bo.sent, get(en, '/state').api.by_path['/flink/send/{name}'].n], [16, 0, [], 1]);

  // 되살릴 때의 검사
  const fl = sv.fl;
  const bad = [null, Object.assign({}, fl, { op: 1.5 }), Object.assign({}, fl, { parts: fl.parts.slice(1) }), Object.assign({}, fl, { parts: [[1, null]].concat(fl.parts.slice(1)) }),
    Object.assign({}, fl, { keys: { 'a|b': { s: null, q: [{}], t: [] } } }), Object.assign({}, fl, { keys: { 'a|b': { s: null, q: [], t: [2, 1] } } }),
    Object.assign({}, fl, { keys: { 'a|b': { s: { playtime_sec: 'x' }, q: [], t: [] } } }), Object.assign({}, fl, { extra: 1 }),
    Object.assign({}, fl, { src: [null] }), Object.assign({}, fl, { src: [1.5, null] }), Object.assign({}, fl, { ids: [0] }), Object.assign({}, fl, { ids: [sv.rev + 1] }),
    Object.assign({}, fl, { ids: [5, 3] }), Object.assign({}, fl, { ids: Array.from({ length: 21 }, (_, i) => i + 1) })];
  eq('Flink 상태가 어긋난 저장은 버리고 처음 상태', bad.map((x) => S.create(SEED, Object.assign({}, sv, { fl: x })).rev()), bad.map(() => 0));
  eq('Flink 표시가 1이 아닌 예약은 버린다', S.create(SEED, Object.assign({}, snapA, { due: snapA.due.map((j) => Object.assign({}, j, { fl: 2 })) })).rev(), 0);
  eq('옛 저장 형식(4)은 버린다', S.create(SEED, Object.assign({}, snapA, { v: 4 })).rev(), 0);

  // 화면 코드의 Flink 시뮬레이션을 DOM 대신 요소 흉내로 돌린다. 데이터를 고르고 「모두」와 「스트림 끝」을 누른 뒤 그린 글자를 읽는다
  const vm = require('vm');
  const UI = fs.readFileSync(require('path').join(__dirname, '..', 'js', 'lab-pipeline-ui.js'), 'utf8');
  const from = UI.indexOf('(function flinkSim() {'), to = UI.indexOf('// ── 진짜 Flink', from);
  eq('화면 코드에서 Flink 시뮬레이션 조각의 앞뒤 표지를 찾는다', [from >= 0, to > from], [true, true]);
  if (from >= 0 && to > from) {
    const els = {};
    const el = (id) => (els[id] = els[id] || { value: 'sorted', textContent: '', innerHTML: '', on: {}, addEventListener(t, f) { this.on[t] = f; } });
    vm.runInNewContext(UI.slice(from, to), { $: el, esc: (x) => String(x) });
    const uiRun = (name) => {
      el('#fs-data').value = name;
      el('#fs-data').on.change();
      const events = [...el('#fs-in').innerHTML.matchAll(/<span>p(\d+) #\d+<\/span><span>(\S+) (\S+)<\/span><span>(\w+)<\/span><span>\+(\d+)<\/span>/g)].map((m) => [+m[1], m[2], m[3], m[4], +m[5]]);
      el('#fs-all').on.click();
      el('#fs-end').on.click();
      const state = {};
      for (const m of el('#fs-state').innerHTML.matchAll(/<tr><td><code>([^<]+)<\/code><\/td><td class="num">(\d+)<\/td><td class="num">(\d+)<\/td>/g)) state[m[1]] = [+m[2], +m[3]];
      return { events: events, state: state, late: +/늦음 (\d+)건/.exec(el('#fs-pos').textContent)[1] };
    };
    // 엔진 쪽은 보낸 이벤트와, 시계 돌리기 뒤에 Flink가 적용한 것이 있는 시청 기록의 값과 늦은 데이터 수다. 영상 이름의 접미사는 뗀다
    const engRun = (x, body) => {
      tick(x); x.advance(3);
      const st = fst(x), state = {}, mine = st.rows.filter((q) => q.video_id.endsWith(body.suffix));
      mine.filter((q) => q.flink.events).sort((p, q) => (p.user_id + p.video_id < q.user_id + q.video_id ? -1 : 1)).forEach((q) => { state[q.user_id + '|' + q.video_id.slice(0, -body.suffix.length)] = pt(q.flink); });
      return {
        events: body.sent.map((m) => [m.partition, m.event.user_id, m.event.video_id.slice(0, -body.suffix.length), m.event.action, m.event.ts - body.base]),
        state: state, late: mine.reduce((a, q) => a + q.flink.late, 0),
      };
    };
    const firstSeen = (ps) => { const m = new Map(); return ps.map((p) => (m.has(p) || m.set(p, m.size), m.get(p))); };
    const sortKeys = (o) => Object.keys(o).sort().reduce((a, k) => (a[k] = o[k], a), {});
    const UIR = {};
    ['sorted', 'file', 'ooo', 'late'].forEach((name) => {
      const x = mk(), ui = uiRun(name), en = engRun(x, sendDone(x, name));
      UIR[name] = { ui: ui, en: en };
      eq(`${name}: 엔진의 데이터가 화면 시뮬레이션의 데이터와 같다(사용자, 영상, action, 시작에서 지난 초, 도착 순서)`, en.events.map((x) => x.slice(1)), ui.events.map((x) => x.slice(1)));
      eq(`${name}: 파티션이 나뉘는 모양도 같다`, firstSeen(en.events.map((x) => x[0])), firstSeen(ui.events.map((x) => x[0])));
    });
    eq('시각순과 파일 순서는 파티션 번호까지 같다', ['sorted', 'file'].map((n) => UIR[n].en.events.map((x) => x[0]).join('') === UIR[n].ui.events.map((x) => x[0]).join('')), [true, true]);
    ['sorted', 'ooo', 'late'].forEach((name) => {
      eq(`${name}: 시청 기록별 재생 시간과 완주, 늦은 데이터 수가 화면 시뮬레이션과 같다`, [sortKeys(UIR[name].en.state), UIR[name].en.late], [sortKeys(UIR[name].ui.state), UIR[name].ui.late]);
    });
    eq('file: 화면 시뮬레이션은 2건만 늦고 a3 c2가 0초 완주다', [UIR.file.ui.state, UIR.file.ui.late], [{ 'a1|c1': [390, 1], 'a2|c1': [180, 0], 'a3|c2': [0, 1], 'a2|c2': [90, 1] }, 2]);
    eq('file: 엔진은 처음 상태(p1이 조용함)에서 p1의 9건이 늦고 a1 c1만 남는다', [UIR.file.en.state, UIR.file.en.late], [{ 'a1|c1': [390, 1] }, 9]);
    const ef = mk(); sendDone(ef, 'sorted'); const fb = sendDone(ef, 'file'); const ens = engRun(ef, fb);
    eq('file: 시각순 바로 뒤라 p1이 계산에 남아 있으면 엔진도 화면 시뮬레이션과 같다', [sortKeys(ens.state), ens.late], [sortKeys(UIR.file.ui.state), UIR.file.ui.late]);
  }
}

console.log('경로 표');
{
  const e = mk(), fill = (p) => p.replace(/\{[a-z]+\}/g, 'x');
  eq('경로 표가 있다', Array.isArray(S.ROUTES) && S.ROUTES.length >= 16, true);
  eq('표의 경로는 모두 답한다', S.ROUTES.filter(([m, p]) => e.handle(m, fill(p), {}, m === 'POST' ? {} : null) === null), []);
  eq('표에 없는 경로는 null', e.handle('GET', '/no/such/route', {}, null), null);
  eq('kind는 sim 아니면 blog', S.ROUTES.every((r) => r[2] === 'sim' || r[2] === 'blog'), true);
  eq('Flink 경로 3개', S.ROUTES.filter(([, p]) => p.startsWith('/flink/')).map((x) => x.join(' ')), ['POST /flink/send/{x} sim', 'POST /flink/tick sim', 'GET /flink/sim-status blog']);
}

const allPass = fail === 0;
console.log(`\n${allPass ? `✓ 전부 통과 (${pass}건)` : `✗ ${fail}건 실패 / ${pass + fail}건`}`);
process.exit(allPass ? 0 : 1);
