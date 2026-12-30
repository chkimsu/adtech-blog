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
eq('이어 붙인 쿼리 삼항식은 쿼리 있는 경로와 없는 경로 둘로 모은다', keys('fetch("/a/b" + (on ? "?pool=1" : ""), { method: "POST" });'), ['POST /a/b', 'POST /a/b']);
eq('이어 붙인 값 안의 삼항식은 {x} 한 자리', keys('post("/batch/" + (s ? "backfill" : "run"));'), ['POST /batch/{x}']);
eq('템플릿의 ${…} 는 {x} 마디', keys('api(`/recommend/${id}?k=${k}`, { method: "DELETE" });'), ['DELETE /recommend/{x}']);
eq('템플릿 안의 / 글자는 따로 모으지 않는다', keys('api(`/a/${c ? "/b" : "/c"}`);'), ['GET /a/{x}']);
eq('다른 함수에 넣은 경로도 모은다', keys('fetch(withQuery("/inspect/kafka/tail", q));'), ['GET /inspect/kafka/tail']);
eq('getJSON 도 모으고 method: 를 읽는다', keys('getJSON("/state"); getJSON("/trace/send", { method: "POST", body: b });'),
  ['GET /state', 'POST /trace/send']);
eq('mApi 는 method: 를 읽고 mPost 는 언제나 POST 다(모델 상자가 exchange 를 감싼 함수)', keys('mApi("/model/info"); mApi("/ctl/x", { method: "POST" }); mPost("/model/build"); mPost(`/model/train?source=${s}`);'),
  ['GET /model/info', 'POST /ctl/x', 'POST /model/build', 'POST /model/train']);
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
eq('이어 붙인 쿼리 삼항식은 두 쿼리를 모두 읽는다', reads('fetch("/a/b" + (on ? "?pool=1" : ""), { method: "POST" });'), ['pool=1', '']);
eq('삼항식 두 갈래는 갈래마다 쿼리를 읽는다', reads('post(a ? "/x?n=1" : "/y?n=2");'), ['n=1', 'n=2']);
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
eq('채워지는 값이 든 쿼리도 쌍으로 나눠 보므로 순서가 달라도 된다', [qfit('POST /chaos/redis-pause', `sec=5&store=${HOLE}`), qfit('POST /chaos/redis-pause', `sec=5&store=${HOLE}&x=1`)], [true, false]);
eq('키 자리에 채워지는 값이 있으면 쓴 순서대로 글자 전체를 맞춘다', [qfit('POST /chaos/burst', HOLE), qfit('POST /chaos/burst', `n=200&${HOLE}`), qfit('POST /chaos/burst', `x=1&${HOLE}`)], [true, true, false]);
// 기록 재생은 항목의 loose 키를 견주지 않으므로 쿼리 대조도 화면 쪽과 기록 쪽 양쪽에서 그 키를 빼고 본다
const REC_L = [{ m: 'POST', p: '/m/retrain?epochs=4', loose: ['seed'] }, { m: 'POST', p: '/m/pin?seed=5&epochs=4', loose: ['seed'] }, { m: 'POST', p: '/m/train?epochs=4' }];
const lfit = (k, q) => C.queryInRec(k, q, REC_L);
eq('loose 키는 화면 쪽에서 빼고 견준다', [lfit('POST /m/retrain', 'epochs=4&seed=77'), lfit('POST /m/retrain', `seed=${HOLE}&epochs=4`), lfit('POST /m/retrain', 'epochs=4')], [true, true, true]);
eq('loose 키는 기록 쪽에서도 뺀다', [lfit('POST /m/pin', 'epochs=4'), lfit('POST /m/pin', 'seed=9&epochs=4'), lfit('POST /m/pin', `epochs=4&seed=${HOLE}`)], [true, true, true]);
eq('loose 가 아닌 키는 그대로 견준다', [lfit('POST /m/retrain', 'epochs=5&seed=77'), lfit('POST /m/retrain', 'epochs=4&seed=77&x=1'), lfit('POST /m/retrain', `epochs=${HOLE}&seed=1`)], [false, false, true]);
eq('loose 는 그 항목에만 걸린다', [lfit('POST /m/train', 'epochs=4&seed=77'), lfit('POST /m/train', 'epochs=4')], [false, true]);

console.log('');
console.log('삼항식의 쿼리');
const qs = (arg) => C.pathsIn(arg).queries;
eq('삼항식의 양쪽이 경로 글자 하나씩이면 쿼리를 읽는다', qs('body.start ? "/a/x?n=1" : "/a/y"'), ['n=1', '']);
eq('괄호로 감싼 삼항식도 읽는다', qs('(on ? "/a" : "/b?z=2")'), ['', 'z=2']);
eq('다른 함수에 넣은 경로는 여전히 읽지 못한다', qs('wrap("/a?n=1", 2)'), [null]);
eq('이어 붙인 경로가 든 삼항식의 그 갈래는 채워지는 값을 남긴다', qs('s ? "/a/" + id + "?k=1" : "/b"').map((q) => q && q.replace(/\u0000/g, '{x}')), ['k=1', '']);
console.log('');
console.log('쿼리를 읽지 못해 건너뛴 자리');
eq('허용 수는 0', C.QUERY_UNREAD_ALLOWED, 0);
eq('0곳이면 통과', C.queryUnreadFails(0), []);
eq('1곳이라도 생기면 실패', C.queryUnreadFails(1).length, 1);

console.log('');
console.log('기록 파일 둘');
{
  // 임시 폴더에 작은 기록 파일을 두고 읽는다. 둘째 파일은 있을 때만 그 items 를 뒤에 이어 붙인다
  const fs = require('fs'), os = require('os'), path = require('path');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lab-routes-'));
  const put = (name, items) => fs.writeFileSync(path.join(dir, 'js', name), `module.exports = ${JSON.stringify({ items })};\n`);
  try {
    fs.mkdirSync(path.join(dir, 'js'));
    put('lab-rec-pipeline.js', [{ m: 'POST', p: '/a/run?n=1' }]);
    eq('둘째 기록 파일이 없으면 첫 파일의 items 만', C.recItemsIn(dir).map((it) => it.p), ['/a/run?n=1']);
    put('lab-rec-pipeline-b.js', [{ m: 'GET', p: '/b/status' }, { m: 'POST', p: '/b/send/x' }]);
    const both = C.recItemsIn(dir);
    eq('둘째 기록 파일이 있으면 그 items 를 뒤에 이어 붙인다', both.map((it) => it.p), ['/a/run?n=1', '/b/status', '/b/send/x']);
    eq('둘째 파일의 경로도 답하는 경로로 친다', ['GET /b/status', 'POST /b/send/{x}', 'GET /b/other'].map((k) => C.recFits(k, C.recPaths(both))), [true, true, false]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

console.log('');
console.log('엔드포인트 목록(const PRESETS = { 이름: { path, body } })');
{
  const ep = (src) => C.scanEndpointPresets('t.html', src);
  const code = 'const PRESETS = {\n  "ranking": { path: "/m/v0/ranking", body: { a: 1 } },\n  "predict": { path: "/m/v1/predict", body: {} },\n};\n' +
    'const p = PRESETS[ep].path + (dbg.checked ? "?debug=1" : "");\nconst r = await post(p, body);';
  const r = ep(code);
  eq('목록의 path 마다 POST 로 모은다(쿼리 없는 것과 있는 것)', r.calls.map(([k]) => k), ['POST /m/v0/ranking', 'POST /m/v0/ranking', 'POST /m/v1/predict', 'POST /m/v1/predict']);
  eq('붙이는 쿼리를 읽는다(괄호 안에 호출이 있어도)', r.reads.map((x) => x.query), ['', 'debug=1', '', 'debug=1']);
  eq('줄 번호는 항목이 있는 줄', r.calls.map(([, at]) => at), ['t.html:2', 't.html:2', 't.html:3', 't.html:3']);
  eq('쿼리를 붙이지 않으면 쿼리 없는 경로만 모은다', ep('const PRESETS = { a: { path: "/m/x", body: {} } };\npost(PRESETS.a.path, b);').reads.map((x) => x.query), ['']);
  eq('path 가 따옴표 글자 하나가 아니면 읽지 못한 자리', ep('const PRESETS = { a: { path: base + "/x", body: {} } };').fails.length, 1);
  eq('path 칸이 없는 항목(SQL 예시 같은 것)은 보지 않는다', ep('const PRESETS = { a: { sql: "SELECT 1" } };'), { calls: [], reads: [], fails: [] });
  eq('const PRESETS = [ 꼴(콘솔)은 이 읽기의 몫이 아니다', ep('const PRESETS = [ { method: "GET", path: "/a" } ];'), { calls: [], reads: [], fails: [] });
  eq('읽은 경로는 경로 표나 기록에 없으면 어디에도 없는 경로로 걸린다', /어디에도 없습니다/.test(C.routeFail(r.calls[0][0], [], [], [], []) || ''), true);
}

console.log('pending, gone 의 줄 확인은 한 번만 읽히는 값(Map 의 keys())으로도 줄마다 견준다');
{
  const seen = new Map([['POST /c/a', ['x']], ['POST /c/b', ['x']], ['POST /c/c', ['x']]]);
  eq('줄이 셋이어도 부르는 줄은 모두 통과', C.goneUnusedFails(['POST /c/a', 'POST /c/b', 'POST /c/c'], seen.keys()), []);
  eq('부르지 않는 줄만 걸린다', C.goneUnusedFails(['POST /c/a', 'POST /c/z', 'POST /c/c'], seen.keys()).map((f) => f.split(' — ')[0]), ['POST /c/z']);
}

console.log('gone: 화면이 부르지만 답하지 않는 것이 맞는 경로');
{
  const routes = ['GET /a/{x}'], recs = [['GET', '/b/status']], gone = ['POST /c/run'], none = [];
  const kind = (k, g) => C.routeFail(k, routes, recs, none, g);
  eq('gone 에만 있는 경로는 통과', kind('POST /c/run', gone), null);
  eq('gone 이 없으면 어디에도 없는 경로로 실패', /어디에도 없습니다/.test(kind('POST /c/run', none) || ''), true);
  eq('경로 표나 기록 파일과 gone 이 겹치면 실패', [kind('GET /a/1', ['GET /a/{x}']), kind('GET /b/status', ['GET /b/status'])].map((f) => /gone/.test(f || '')), [true, true]);
  eq('gone 의 줄을 화면이 부르지 않으면 실패', C.goneUnusedFails(['POST /c/run', 'POST /d/x'], new Set(['POST /c/run'])).map((f) => f.split(' — ')[0]), ['POST /d/x']);
}

console.log('');
console.log('랩마다 한 줄(LABS)');
{
  const fs = require('fs'), os = require('os'), path = require('path');
  eq('세 랩이 표에 있고 파이프라인 줄은 지금 파일을 가리킨다', [Object.keys(C.LABS), C.LABS.pipeline.ui, C.LABS.pipeline.engine, C.LABS.pipeline.rec],
    [['pipeline', 'search', 'agent'], 'js/lab-pipeline-ui.js', 'js/lab-sim-pipeline.js', ['lab-rec-pipeline.js', 'lab-rec-pipeline-b.js']]);
  eq('검색 랩 줄은 화면 코드, 엔진, 기록 파일 둘을 적는다', [C.LABS.search.ui, C.LABS.search.engine, C.LABS.search.rec, C.LABS.search.allow], ['js/lab-search-ui.js', 'js/lab-sim-search.js', ['lab-rec-search.js', 'lab-rec-search-b.js'], C.LABS.search.allow]);
  eq('파이프라인 줄의 허용 목록은 내보내는 ALLOW 와 같다', C.LABS.pipeline.allow === C.ALLOW, true);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lab-routes2-'));
  // 아래 시험은 엔진과 기록 파일을 표에 적지 않은 랩에서 시작해 한 줄씩 더한다. 진짜 표의 엔진과 기록 파일은 끝에서 되돌린다
  const realEngine = C.LABS.search.engine, realRec = C.LABS.search.rec;
  C.LABS.search.engine = undefined;
  C.LABS.search.rec = undefined;
  const put = (name, items) => fs.writeFileSync(path.join(dir, 'js', name), `module.exports = ${JSON.stringify({ items })};\n`);
  try {
    fs.mkdirSync(path.join(dir, 'js'));
    put('lab-rec-search.js', [{ m: 'GET', p: '/s/one' }]);
    put('lab-rec-search-b.js', [{ m: 'POST', p: '/s/two' }]);
    const G = { labs: [{ id: 'search', pages: {} }], pending: {}, gone: {} };
    eq('기록 파일 이름을 넘기면 그 파일들의 items 를 이어 붙인다', C.recItemsIn(dir, ['lab-rec-search.js', 'lab-rec-search-b.js']).map((it) => it.p), ['/s/one', '/s/two']);
    eq('표에 적힌 화면 코드가 없으면 그 랩은 실패다(건너뛰지 않는다)', C.labFails(dir, G, 'search').fails.length, 1);
    eq('실패 글에 화면 코드 파일 이름이 들어간다', /js\/lab-search-ui\.js/.test(C.labFails(dir, G, 'search').fails[0]), true);
    fs.writeFileSync(path.join(dir, 'js', 'lab-search-ui.js'), 'fetch("/s/one");\n');
    // 시험용 화면 코드에는 공통 도우미가 없으므로 허용 목록을 비워 두고 시험한 뒤 되돌린다
    const realAllow = C.LABS.search.allow;
    C.LABS.search.allow = [];
    const plan = C.labPlan(dir, G, 'search');
    eq('화면 코드가 있으면 엔진과 기록 파일을 표에 적지 않은 랩은 경로 표 없이 계획을 세운다', [plan.routes, plan.recs.length, plan.pending, plan.gone], [[], 0, [], []]);
    eq('기록 파일을 표에 적지 않았으므로 화면이 부르는 경로는 어디에도 없어 걸린다', C.labFails(dir, G, 'search').fails.length, 1);
    // 표에 적은 파일은 모두 있어야 한다. 엔진과 기록 파일을 표에 적으면 없을 때 실패다
    const saved = Object.assign({}, C.LABS.search);
    try {
      C.LABS.search.engine = 'js/lab-sim-search.js';
      eq('표에 적은 엔진 파일이 없으면 실패다', C.labFails(dir, G, 'search').fails.some((f) => /lab-sim-search\.js/.test(f)), true);
      C.LABS.search.engine = undefined;
      C.LABS.search.rec = ['lab-rec-search.js', 'lab-rec-search-c.js'];
      eq('표에 적은 기록 파일이 하나라도 없으면 실패다', C.labFails(dir, G, 'search').fails.some((f) => /lab-rec-search-c\.js/.test(f)), true);
      C.LABS.search.rec = ['lab-rec-search.js', 'lab-rec-search-b.js'];
      eq('표에 적은 파일이 모두 있으면 기록 경로를 대조해 통과한다', C.labFails(dir, G, 'search').fails, []);
    } finally {
      Object.assign(C.LABS.search, saved);
      C.LABS.search.allow = realAllow;
    }
  } finally {
    C.LABS.search.engine = realEngine;
    C.LABS.search.rec = realRec;
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

console.log(`${pass} 통과, ${fail} 실패`);
process.exit(fail ? 1 : 0);
