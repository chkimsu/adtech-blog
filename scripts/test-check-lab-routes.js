#!/usr/bin/env node
// 경로 검사(scripts/check-lab-routes.js) 시험. 작은 코드 조각을 scanCode 와 applyAllow 에 넣어 본다.
//
//   node scripts/test-check-lab-routes.js
const C = require('./check-lab-routes.js');

let pass = 0, fail = 0;
function eq(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  ok ? pass++ : fail++;
  console.log(`   ${ok ? '✓' : '✗'} ${name}${ok ? '' : `\n       기대 ${JSON.stringify(want)}\n       실제 ${JSON.stringify(got)}`}`);
}
// 조각 하나를 읽어 모은 경로, 실패, 읽지 못한 자리를 돌려준다
const scan = (src) => C.scanCode('t.js', src);
const keys = (src) => scan(src).calls.map(([k]) => k);

console.log('경로 모으기');
eq('삼항식은 양쪽 경로를 다 모은다', keys('post(body.start ? "/batch/backfill" : "/batch/run", body);'),
  ['POST /batch/backfill', 'POST /batch/run']);
eq('괄호 안의 삼항식도 모은다', keys('api((on ? "/ctl/a" : "/ctl/b"), { method: "POST" });'), ['POST /ctl/a', 'POST /ctl/b']);
eq('이어 붙인 값은 {x} 마디', keys('api("/features/" + uid + "/" + vid);'), ['GET /features/{x}/{x}']);
eq('이어 붙인 뒤의 쿼리는 뗀다', keys('get("/latency/block/" + n + "?ms=" + ms);'), ['GET /latency/block/{x}']);
eq('이어 붙인 값 안의 삼항식은 {x} 한 자리', keys('post("/batch/" + (s ? "backfill" : "run"));'), ['POST /batch/{x}']);
eq('템플릿의 ${…} 는 {x} 마디', keys('api(`/recommend/${id}?k=${k}`, { method: "DELETE" });'), ['DELETE /recommend/{x}']);
eq('템플릿 안의 / 글자는 따로 모으지 않는다', keys('api(`/a/${c ? "/b" : "/c"}`);'), ['GET /a/{x}']);
eq('다른 함수에 넣은 경로도 모은다', keys('fetch(withQuery("/inspect/kafka/tail", q));'), ['GET /inspect/kafka/tail']);
eq('getJSON 도 모으고 method: 를 읽는다', keys('getJSON("/state"); getJSON("/trace/send", { method: "POST", body: b });'),
  ['GET /state', 'POST /trace/send']);
eq('줄 번호는 조각 안의 자리', scan('const a = 1;\n\nget("/state");').calls, [['GET /state', 't.js:3']]);
{
  const page = '<p>\n</p>\n<script>get("/state");</script>', from = page.indexOf('>', page.indexOf('<script')) + 1;
  eq('인라인 스크립트의 줄 번호는 페이지의 줄', C.scanCode('p.html', page, from, page.indexOf('</script>')).calls, [['GET /state', 'p.html:3']]);
}

console.log('읽지 못하는 자리');
eq('변수 하나는 읽지 못한 자리', scan('fetch(p);').unread, [{ at: 't.js:1', name: 'fetch', arg: 'p' }]);
eq('변수 뒤에 붙인 / 글자는 경로의 시작이 아니다', scan('api(base + "/x");').unread, [{ at: 't.js:1', name: 'api', arg: 'base + "/x"' }]);
eq('허용 목록에 없으면 「경로를 읽지 못했습니다」', C.applyAllow(scan('fetch(p);').unread, []),
  ['fetch(p) — 경로를 읽지 못했습니다 (t.js:1)']);
eq('허용 목록의 자리 수가 맞으면 통과', C.applyAllow(scan('fetch(p);\nfetch(p);').unread, [['t.js', 'fetch', 'p', 2, '시험']]), []);
eq('허용 목록의 자리 수가 다르면 실패', C.applyAllow(scan('fetch(p);').unread, [['t.js', 'fetch', 'p', 2, '시험']]),
  ['t.js fetch(p) — 허용 목록에는 2곳인데 1곳에 있습니다']);
eq('경로 뒤에 다른 것이 붙으면 실패', scan('api("/x".concat(y));').fails, ['t.js:1 — api( 의 첫 인자에서 경로를 다 읽을 수 없습니다']);
eq('method: 가 글자가 아니면 실패', scan('api("/x", { method: m });').fails, ['t.js:1 — api( 의 method: 값을 읽을 수 없습니다']);

console.log('세지 않는 자리');
const none = (src) => { const r = scan(src); return [r.calls.length, r.fails.length, r.unread.length]; };
eq('함수 정의', none('async function exchange(path, opts) { return 1; }'), [0, 0, 0]);
eq('객체 안의 메서드 정의', none('const store = { get(k) { return k; } };'), [0, 0, 0]);
eq('화살표 함수로 만든 getJSON', none('const getJSON = async (path, opts = {}) => { return fetch; };'), [0, 0, 0]);
eq('다른 객체의 get', none('fd.get("ts"); m.get(k); r.headers.get("Content-Type");'), [0, 0, 0]);
eq('/ 로 시작하지 않는 글자 하나', none('fetch("lab-pipeline-glossary.html");'), [0, 0, 0]);
eq('${…} 로 시작하는 템플릿은 읽지 못한 자리', scan('fetch(`${HOST}/x`);').unread.length, 1);

console.log('콘솔의 예시 요청 목록');
// 콘솔(API 테스트)은 PRESETS 배열에 있는 메서드와 경로만 보내므로 항목마다 부르는 경로로 모은다
const presets = (src) => C.scanPresets('t.js', src);
eq('항목마다 method 와 path 를 모으고 쿼리를 뗀다',
  presets('const PRESETS = [\n  { g: "조회", method: "GET", path: "/features/u1/v1", what: "a" },\n  { g: "실험", method: "POST", path: "/chaos/burst?n=200&client=noisy",\n    what: "b" },\n];').calls,
  [['GET /features/u1/v1', 't.js:2'], ['POST /chaos/burst', 't.js:3']]);
eq('본문 함수와 설명 글 안의 괄호, 따옴표, 이름은 항목을 나누지 않는다',
  presets('const PRESETS = [{ g: "모델", method: "POST", path: "/model/predict", body: () => ({ x: [Array.from({ length: 2 }, (_, i) => (i === 1 ? 0.7 : 0))] }),\n  what: "본문은 [숫자, 숫자] 꼴이며 path: \\"/no\\" 같은 글자도 설명일 뿐입니다, 끝" },\n  { method: "GET", path: "/health" }];').calls,
  [['POST /model/predict', 't.js:1'], ['GET /health', 't.js:3']]);
eq('객체로 만든 PRESETS 는 콘솔 목록이 아니다', presets('const PRESETS = { daily: () => "SELECT 1", path: "/x" };'), { calls: [], reads: [], fails: [] });
eq('path 가 따옴표 글자 하나가 아니면 실패', presets('const PRESETS = [{ method: "GET", path: `/features/${u}` }];').fails,
  ['t.js:1 — PRESETS 항목의 method 와 path 를 읽을 수 없습니다']);
eq('method 가 없으면 실패', presets('const PRESETS = [\n  { path: "/state" },\n];').fails, ['t.js:2 — PRESETS 항목의 method 와 path 를 읽을 수 없습니다']);
eq('PRESETS 가 없으면 모으는 것이 없다', presets('const PRESET = [{ method: "GET", path: "/state" }];'), { calls: [], reads: [], fails: [] });
// readPresets 는 쿼리를 떼지 않은 경로를 돌려준다. 예시 나눔 시험이 기록 항목과 쿼리까지 맞춰 볼 때 쓴다
const items = (src) => C.readPresets('t.js', src);
eq('항목마다 메서드, 쿼리를 떼지 않은 경로, 자리를 읽는다',
  items('const PRESETS = [\n  { g: "실험", method: "POST", path: "/chaos/burst?n=200&client=noisy" },\n  { method: "GET", path: "/state" },\n];').items,
  [{ method: 'POST', path: '/chaos/burst?n=200&client=noisy', at: 't.js:2' }, { method: 'GET', path: '/state', at: 't.js:3' }]);
eq('읽지 못하는 항목은 items 에 넣지 않고 fails 에 적는다', items('const PRESETS = [\n  { path: "/state" },\n  { method: "GET", path: "/health" },\n];'),
  { items: [{ method: 'GET', path: '/health', at: 't.js:3' }], fails: ['t.js:2 — PRESETS 항목의 method 와 path 를 읽을 수 없습니다'] });

console.log('기록한 경로');
const RECS = C.recPaths([{ m: 'GET', p: '/latency/block/sync-in-async?ms=1000' }, { m: 'POST', p: '/chaos/burst?n=200&client=noisy' }, { m: 'GET', p: '/monitor/alerts' }]);
eq('기록 항목의 경로는 쿼리를 뗀다', RECS, [['GET', '/latency/block/sync-in-async'], ['POST', '/chaos/burst'], ['GET', '/monitor/alerts']]);
eq('틀의 {x} 는 기록한 경로의 아무 한 마디에 맞고 메서드와 마디 수가 같아야 한다',
  ['GET /latency/block/{x}', 'POST /chaos/burst', 'POST /chaos/{x}', 'GET /monitor/alerts', 'GET /latency/{x}', 'POST /latency/block/{x}', 'GET /latency/block/{x}/{x}', 'GET /chaos/burst']
    .map((k) => C.recFits(k, RECS)), [true, true, true, true, false, false, false, false]);
eq('틀의 글자 마디는 정규식 기호도 글자 그대로 본다', [C.recFits('GET /a.b', [['GET', '/aXb']]), C.recFits('GET /a.b', [['GET', '/a.b']])], [false, true]);

console.log('기록 경로의 쿼리');
// 경로 표에 없고 기록에만 있는 경로는 기록 항목의 쿼리까지 같아야 답한다. 화면 코드에서 쿼리 글자를 읽을 수 있으면 대조한다.
// reads 는 호출마다 { key, at, query } 이고 query 는 쿼리 글자(없으면 빈 글자), 읽을 수 없으면 null 이다. 채워지는 값은 \u0000 이다.
const HOLE = '\u0000';
const reads = (src) => scan(src).reads.map((r) => r.query);
eq('쿼리가 든 문자열 하나는 그 글자', reads('post("/experiment/single-vs-batch?n=100");'), ['n=100']);
eq('쿼리가 없으면 빈 글자', reads('post("/model/reset-stats");'), ['']);
eq('템플릿의 ${…} 는 채워지는 값', reads('post(`/chaos/redis-pause?store=${store}&sec=5`);'), [`store=${HOLE}&sec=5`]);
eq('이어 붙인 쿼리도 읽는다', reads('get("/latency/block/" + n + "?ms=" + ms);'), [`ms=${HOLE}`]);
eq('삼항식 두 갈래는 읽지 못한 쿼리', reads('post(a ? "/x?n=1" : "/y?n=2");'), [null, null]);
eq('다른 함수에 넣은 경로는 읽지 못한 쿼리', reads('fetch(withQuery("/inspect/kafka/tail", q));'), [null]);
eq('둘째 인자가 있어도 첫 인자 전체가 경로면 읽는다', reads('exchange("/chaos/burst?n=5", { method: "POST" });'), ['n=5']);
eq('콘솔 예시의 쿼리도 읽는다', C.scanPresets('t.js', 'const PRESETS = [{ method: "POST", path: "/chaos/burst?n=200&client=noisy" }];').reads,
  [{ key: 'POST /chaos/burst', at: 't.js:1', query: 'n=200&client=noisy' }]);
const REC_Q = [{ m: 'POST', p: '/chaos/burst?n=200&client=noisy' }, { m: 'POST', p: '/chaos/redis-pause?store=cache&sec=5' }, { m: 'GET', p: '/latency/block/await?ms=1000' }];
const qfit = (k, q) => C.queryInRec(k, q, REC_Q);
eq('쿼리가 같으면 맞고 순서는 달라도 된다', [qfit('POST /chaos/burst', 'n=200&client=noisy'), qfit('POST /chaos/burst', 'client=noisy&n=200')], [true, true]);
eq('쿼리 값이 다르거나 빠지면 맞지 않는다', [qfit('POST /chaos/burst', 'n=100&client=noisy'), qfit('POST /chaos/burst', ''), qfit('POST /chaos/burst', 'n=200')], [false, false, false]);
eq('채워지는 값은 아무 글자에 맞는다', [qfit('POST /chaos/redis-pause', `store=${HOLE}&sec=5`), qfit('POST /chaos/redis-pause', `store=${HOLE}&sec=6`)], [true, false]);
eq('경로 틀의 {x} 마디와 메서드도 같이 맞춘다', [qfit('GET /latency/block/{x}', `ms=1000`), qfit('POST /latency/block/{x}', 'ms=1000')], [true, false]);

console.log('');
console.log(`${pass} 통과, ${fail} 실패`);
process.exit(fail ? 1 : 0);
