#!/usr/bin/env node
// 에이전트 랩 엔진(js/lab-sim-agent.js)과 기록 파일(js/lab-rec-agent.js) 시험. DOM 이 없어도 돈다.
// 앞쪽은 파일 없이 도는 시험이다. 작게 지어낸 기록으로 엔진이 맡는 경로(A2A, 평가, 증류, 미세조정)를 본다.
// 뒤쪽은 기록 파일이 있을 때만 돈다. 화면 코드가 보내는 본문 그대로 대역(js/lab-backend.js)에 보내 단추 19개의 요청이 모두 답을 받는지 본다.
// 기록 파일이 없으면 뒤쪽을 건너뛰고 통과한다.
//
//   node scripts/test-lab-sim-agent.js [기록 파일]      다른 파일을 보려면 경로를 인자로 준다
const fs = require('fs'), path = require('path');
const S = require('../js/lab-sim-agent.js'), BE = require('../js/lab-backend.js');
const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'js', 'lab-rec-agent.js'));

let pass = 0, fail = 0;
function eq(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  ok ? pass++ : fail++;
  console.log(`   ${ok ? '✓' : '✗'} ${name}${ok ? '' : `\n       기대 ${JSON.stringify(want)}\n       실제 ${JSON.stringify(got)}`}`);
}
const copy = (x) => JSON.parse(JSON.stringify(x));
const store = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; }, m }; };
const clock = (t) => { const c = () => c.t; c.t = t; return c; };
const R = (b, m, u, body) => { const r = b.request(m, u, body === undefined ? null : JSON.stringify(body)); return { status: r.status, body: JSON.parse(r.text), headers: r.headers }; };
const clearGlobals = () => { delete globalThis.LAB_REC_AGENT; delete globalThis.LabRec; };
const NOT = { status: 409, body: { error: 'lab_not_recorded' } };

// ---- 지어낸 작은 기록 -------------------------------------------------------------
const send = (id) => ({ http_status: 200, response: { result: { task: { id: id, status: { state: 'TASK_STATE_SUBMITTED' } } } } });
const got = (id, state) => ({ http_status: 200, response: { result: { id: id, status: { state: state } } } });
const evalOf = (kind, model, prompt, n) => ({ kind: kind, model: model, prompt: prompt, at: '2026-01-01 10:00', seconds: 12.5, result: { kind: kind, model: model, n: n, runs: kind === 'judge' ? 3 : 1, correct: n - 1, rows: [{ query: 'q' }] } });
function fakeRec() {
  return {
    recorded_at: '2026-01-02', lab: { queries: 2, segments: 4, golden: 3 }, items: [],
    agent: {
      model: 'small', queries: ['가', '나'], questions: [],
      a2a: [
        { query: '가', send: send('t-ga'), working: got('t-ga', 'TASK_STATE_WORKING'), done: got('t-ga', 'TASK_STATE_COMPLETED'), done_after_ms: 3000 },
        { query: '나', send: send('t-na'), working: got('t-na', 'TASK_STATE_WORKING'), done: got('t-na', 'TASK_STATE_COMPLETED'), done_after_ms: 20000 },
      ],
      evals: [evalOf('judge', 'small', 'v1', 20), evalOf('judge', 'small', 'v2', 20), evalOf('search', 'small', '-', 15)],
      distill: { train: { auc: 0.9 }, compare: { 가: { llm: { picks: ['x'] }, small: { picks: ['x'] } } } },
      tune: {
        student: 'student',
        state: {
          sft: { steps: 3, loss: [1.2, 0.8, 0.4], seconds: 10 },
          dpo: { steps: 2, loss: [0.69, 0.5], pairs: 4 },
          eval: { golden_n: 3, variants: { base: { golden: 1 }, sft: { golden: 2 }, dpo: { golden: 3 } }, rows: [] },
        },
        data: { all: 9, used: 7, pairs: 4, pair_example: { query: 'p' }, sft_example: { input_text: 'i' } },
        compare: { 가: { model: 'student', answers: [{ variant: 'base', output: 'b' }, { variant: 'sft', output: 's' }, { variant: 'dpo', output: 'd' }] } },
      },
    },
  };
}
const sendBody = (q) => ({ method: 'SendMessage', params: { message: { messageId: 'm-' + q, role: 'ROLE_USER', parts: [{ data: { query: q, size: 300 } }] }, configuration: { returnImmediately: true } } });
const getBody = (id) => ({ method: 'GetTask', params: { id: id } });

console.log('경로 표와 기록 전역');
{
  clearGlobals();
  const e = S.create(null);
  eq('경로 표는 10줄이고 줄마다 [메서드, 경로 틀]이다', [S.ROUTES.length, S.ROUTES.every((r) => r.length === 2 && (r[0] === 'GET' || r[0] === 'POST') && r[1].indexOf('/api/') === 0)], [10, true]);
  eq('기록 전역이 없으면 경로 표의 경로도 null 이다(대역이 기록 파일에서 찾는다)', [e.handle('GET', '/api/eval/saved', '', null), e.handle('POST', '/api/tune/start', '', { kind: 'sft' })], [null, null]);
  globalThis.LAB_REC_AGENT = fakeRec();
  eq('경로 표에 없는 경로는 null 이다', [e.handle('POST', '/api/judge', '', { query: '가' }), e.handle('GET', '/api/status', '', null), e.handle('GET', '/api/jobs/', '', null), e.handle('GET', '/api/tune/jobs/a/b', '', null)], [null, null, null, null]);
  eq('메서드가 다르면 null 이다', [e.handle('GET', '/api/a2a/rpc', '', null), e.handle('POST', '/api/eval/saved', '', {})], [null, null]);
}

console.log('');
console.log('6. A2A — 맡긴 뒤 지난 시간으로 WORKING 과 COMPLETED 를 고른다');
{
  clearGlobals(); globalThis.LAB_REC_AGENT = fakeRec();
  const e = S.create(null);
  eq('SendMessage 를 누르기 전의 GetTask 는 기록에 없는 요청이다', e.handle('POST', '/api/a2a/rpc', '', getBody('t-ga')), NOT);
  eq('기록에 없는 요청 글의 SendMessage 는 409 다', e.handle('POST', '/api/a2a/rpc', '', sendBody('다')), NOT);
  eq('SendMessage 는 그 요청 글로 기록한 답이고 messageId 는 보지 않는다', e.handle('POST', '/api/a2a/rpc', '', sendBody('가')).body.response.result.task, { id: 't-ga', status: { state: 'TASK_STATE_SUBMITTED' } });
  const st = () => e.handle('POST', '/api/a2a/rpc', '', getBody('t-ga')).body.response.result.status.state;
  eq('바로 물으면 WORKING', st(), 'TASK_STATE_WORKING');
  e.advance(2.9);
  eq('기록한 완료 시간(3초) 전에는 WORKING', st(), 'TASK_STATE_WORKING');
  e.advance(0.1);
  eq('3초가 지나면 COMPLETED', st(), 'TASK_STATE_COMPLETED');
  e.handle('POST', '/api/a2a/rpc', '', sendBody('나'));
  const st2 = () => e.handle('POST', '/api/a2a/rpc', '', getBody('t-na')).body.response.result.status.state;
  e.advance(9.4);
  eq('완료 시간이 20초로 기록돼 있어도 9.5초 전에는 WORKING', st2(), 'TASK_STATE_WORKING');
  e.advance(0.1);
  eq('9.5초(MAX_WAIT_MS)가 지나면 COMPLETED', [st2(), S.MAX_WAIT_MS], ['TASK_STATE_COMPLETED', 9500]);
  e.handle('POST', '/api/a2a/rpc', '', sendBody('가'));
  eq('같은 요청을 다시 맡기면 시간을 처음부터 다시 센다', st(), 'TASK_STATE_WORKING');
  eq('모르는 작업 id 와 모르는 메서드는 409 다', [e.handle('POST', '/api/a2a/rpc', '', getBody('t-xx')), e.handle('POST', '/api/a2a/rpc', '', { method: 'CancelTask' }), e.handle('POST', '/api/a2a/rpc', '', null)], [NOT, NOT, NOT]);
}

console.log('');
console.log('7. 평가 — 고른 조합으로 저장된 결과를 돌려준다');
{
  clearGlobals(); globalThis.LAB_REC_AGENT = fakeRec();
  const e = S.create(null);
  eq('저장된 평가 목록은 기록 그대로다', e.handle('GET', '/api/eval/saved', '', null).body.map((x) => [x.kind, x.model, x.prompt]), [['judge', 'small', 'v1'], ['judge', 'small', 'v2'], ['search', 'small', '-']]);
  const id = (b) => e.handle('POST', '/api/eval/start', '', b);
  eq('작업 id 는 저장된 결과의 순서다', [id({ kind: 'judge', model: 'small', prompt: 'v1' }).body, id({ kind: 'judge', model: 'small', prompt: 'v2' }).body], [{ id: 'e1' }, { id: 'e2' }]);
  eq('검색 평가는 프롬프트 선택을 보지 않는다', [id({ kind: 'search', model: 'small', prompt: 'v1' }).body, id({ kind: 'search', model: 'small', prompt: 'v2' }).body], [{ id: 'e3' }, { id: 'e3' }]);
  eq('저장되지 않은 조합은 409 다', [id({ kind: 'judge', model: 'big', prompt: 'v1' }), id({ kind: 'judge', model: 'small', prompt: 'custom' }), id(null)], [NOT, NOT, NOT]);
  const job = e.handle('GET', '/api/jobs/e1', '', null).body;
  eq('작업을 읽으면 끝난 상태와 저장된 결과, 실행한 때, 걸린 시간이 온다', [job.state, job.done, job.total, job.at, job.seconds, job.result.correct, job.result.rows.length], ['done', 60, 60, '2026-01-01 10:00', 12.5, 19, 1]);
  eq('검색 평가의 호출 수는 요청 수다', e.handle('GET', '/api/jobs/e3', '', null).body.total, 15);
  eq('없는 작업은 missing 이다', [e.handle('GET', '/api/jobs/e9', '', null).body, e.handle('GET', '/api/jobs/abc', '', null).body], [{ state: 'missing' }, { state: 'missing' }]);
}

console.log('');
console.log('8. 증류 — 학습을 누른 뒤에만 비교가 된다');
{
  clearGlobals(); globalThis.LAB_REC_AGENT = fakeRec();
  const e = S.create(null);
  eq('학습 전의 비교는 원본 랩의 안내 글이다', e.handle('POST', '/api/distill/compare', '', { query: '가', model: 'small' }), { status: 200, body: { error: S.NEED_TRAIN } });
  eq('학습은 기록한 결과다', e.handle('POST', '/api/distill/train', '', {}).body, { auc: 0.9 });
  eq('학습 뒤의 비교는 그 요청 글로 기록한 답이다', e.handle('POST', '/api/distill/compare', '', { query: '가', model: 'small' }).body.small.picks, ['x']);
  eq('기록에 없는 요청 글의 비교는 409 다', e.handle('POST', '/api/distill/compare', '', { query: '다', model: 'small' }), NOT);
  eq('새 엔진은 다시 학습 전이다', S.create(null).handle('POST', '/api/distill/compare', '', { query: '가' }).body, { error: S.NEED_TRAIN });
}

console.log('');
console.log('9. 미세조정 — 누른 순서에 따라 보이는 모델이 달라진다');
{
  clearGlobals(); globalThis.LAB_REC_AGENT = fakeRec();
  const e = S.create(null);
  const start = (k) => e.handle('POST', '/api/tune/start', '', { kind: k }).body;
  const job = (k) => e.handle('GET', '/api/tune/jobs/' + k, '', null).body;
  const variants = () => Object.keys(job('eval').result.variants);
  const answers = () => e.handle('POST', '/api/tune/compare', '', { query: '가' }).body.answers.map((a) => a.variant);
  const data = () => { const d = e.handle('GET', '/api/tune/data', '', null).body; return [d.pairs, d.pair_example, d.used]; };
  eq('처음에는 학습 전 모델만 보인다', [variants(), answers(), data()], [['base'], ['base'], [0, null, 7]]);
  eq('SFT 를 누르기 전에는 SFT 와 DPO 결과가 없다', [job('sft'), job('dpo')], [{ state: 'missing' }, { state: 'missing' }]);
  eq('SFT 전의 DPO 는 원본 랩의 안내 글이다', start('dpo'), { error: S.NEED_SFT });
  eq('SFT 를 누르면 저장된 손실과 결과가 온다', [start('sft'), job('sft').state, job('sft').loss, job('sft').total, job('sft').result.seconds], [{ id: 'sft' }, 'done', [1.2, 0.8, 0.4], 3, 10]);
  eq('SFT 뒤에는 두 모델이 보이고 선호 쌍은 아직 없다', [variants(), answers(), data(), job('dpo')], [['base', 'sft'], ['base', 'sft'], [0, null, 7], { state: 'missing' }]);
  eq('DPO 를 누르면 세 모델과 선호 쌍이 보인다', [start('dpo'), job('dpo').loss, variants(), answers(), data()], [{ id: 'dpo' }, [0.69, 0.5], ['base', 'sft', 'dpo'], ['base', 'sft', 'dpo'], [4, { query: 'p' }, 7]]);
  eq('평가 작업은 언제나 시작된다', start('eval'), { id: 'eval' });
  eq('SFT 를 다시 누르면 DPO 는 다시 눌러야 보인다', [start('sft'), variants(), job('dpo')], [{ id: 'sft' }, ['base', 'sft'], { state: 'missing' }]);
  eq('모르는 작업과 모르는 작업 id', [start('zzz').error, job('zzz')], ['모르는 작업: zzz', { state: 'missing' }]);
  eq('기록에 없는 요청 글의 비교는 409 다', e.handle('POST', '/api/tune/compare', '', { query: '다' }), NOT);
  eq('걸러 낸 답이 기록을 바꾸지 않는다', globalThis.LAB_REC_AGENT.agent.tune.compare['가'].answers.length, 3);
}

console.log('');
console.log('저장 — 시계만 저장하고 요청은 회차를 올리지 않는다');
{
  clearGlobals(); globalThis.LAB_REC_AGENT = fakeRec();
  const e = S.create(null);
  e.handle('POST', '/api/tune/start', '', { kind: 'sft' }); e.handle('POST', '/api/a2a/rpc', '', sendBody('가')); e.advance(1.5);
  eq('요청은 rev 를 올리지 않고 시계만 간다', [e.rev(), e.now(), e.snapshot()], [0, 1.5, { v: S.VERSION, ms: 1500, rev: 0 }]);
  const e2 = S.create(null, { v: S.VERSION, ms: 4000, rev: 7 });
  eq('저장된 값으로 되살리면 시계와 회차가 이어지고 학습 여부는 처음이다', [e2.now(), e2.rev(), Object.keys(e2.handle('GET', '/api/tune/jobs/eval', '', null).body.result.variants)], [4, 7, ['base']]);
  eq('모양이 어긋난 저장 값은 버린다', [S.create(null, { v: 99, ms: 5, rev: 1 }).now(), S.create(null, { v: S.VERSION, ms: -1, rev: 0 }).now(), S.create(null, 'x').rev()], [0, 0, 0]);
  eq('음수와 숫자가 아닌 값으로는 시계가 가지 않는다', (() => { const x = S.create(null); x.advance(-3); x.advance('a'); return x.now(); })(), 0);
}

console.log('');
console.log('대역과 함께 — 지어낸 기록');
{
  clearGlobals();
  const rec = fakeRec();
  rec.items = [
    { m: 'GET', p: '/api/status', status: 200, body: { ok: 1 } },
    { m: 'POST', p: '/api/judge', q: '{"mode":"prompt","query":"가"}', status: 200, body: { value: { verdict: 'SUPPORTED' } } },
  ];
  globalThis.LAB_REC_AGENT = rec;
  const w = clock(1000);
  const b = BE.create({ lab: 'agent', engine: S, seed: null, storage: store(), wall: w, rec: [rec] });
  const a = R(b, 'GET', '/api/status');
  eq('경로 표에 없는 경로는 기록 파일이 답하고 출처는 rec 이다', [a.status, a.body, a.headers['X-Lab-Source']], [200, { ok: 1 }, 'rec']);
  eq('본문의 키 순서가 달라도 같은 요청이다', R(b, 'POST', '/api/judge', { query: '가', mode: 'prompt' }).body.value.verdict, 'SUPPORTED');
  eq('본문이 다르면 409 lab_not_recorded 다', [R(b, 'POST', '/api/judge', { query: '가', mode: 'free' }).status, R(b, 'POST', '/api/judge', { query: '가', mode: 'free' }).body.error], [409, 'lab_not_recorded']);
  const s = R(b, 'POST', '/api/a2a/rpc', sendBody('가'));
  eq('엔진이 답한 경로의 출처는 sim 이다', [s.status, s.headers['X-Lab-Source']], [200, 'sim']);
  const state = () => R(b, 'POST', '/api/a2a/rpc', getBody('t-ga')).body.response.result.status.state;
  w.t += 1;
  eq('실제 시간이 1초 지나면 아직 WORKING', state(), 'TASK_STATE_WORKING');
  w.t += 2.5;
  eq('실제 시간이 3.5초 지나면 COMPLETED', state(), 'TASK_STATE_COMPLETED');
  R(b, 'POST', '/api/a2a/rpc', sendBody('나'));
  w.t += 600;
  eq('오래 비운 뒤 한 번 물어도 COMPLETED 다(시계는 한 번에 10초까지 간다)', R(b, 'POST', '/api/a2a/rpc', getBody('t-na')).body.response.result.status.state, 'TASK_STATE_COMPLETED');
  clearGlobals();
}

// ---- 기록 파일이 있을 때 ---------------------------------------------------------
console.log('');
if (!fs.existsSync(file)) {
  console.log(`기록 파일(${path.basename(file)})이 없어 뒤쪽 시험을 건너뜁니다`);
} else {
  console.log(`기록 파일 ${path.basename(file)} — 화면 코드가 보내는 본문 그대로`);
  clearGlobals();
  const text = fs.readFileSync(file, 'utf8');
  const rec = require(file);
  const A = rec.agent;
  globalThis.LAB_REC_AGENT = rec;
  const w = clock(5000);
  const b = BE.create({ lab: 'agent', engine: S, seed: null, storage: store(), wall: w, rec: [rec] });
  const model = A.model;

  eq('기록한 날은 날짜이고 맨 위 안내 줄이 쓰는 숫자 3개가 있다', [/^\d{4}-\d{2}-\d{2}$/.test(rec.recorded_at), ['queries', 'segments', 'golden'].map((k) => Number.isInteger(rec.lab[k]) && rec.lab[k] > 0)], [true, [true, true, true]]);
  eq('예시 요청 6개와 MCP 질문 3개가 있다', [A.queries.length, A.questions.length, new Set(A.queries).size], [6, 3, 6]);
  const traces = ['/Users/', '/home/', 'localhost:', '.command', 'C:\\\\'].filter((t) => text.indexOf(t) >= 0);
  // 메일 주소는 파일 글자가 아니라 읽어 들인 문자열에서 찾는다. 파일 글자에서는 줄바꿈(\n) 바로 뒤의 파이썬 데코레이터(@mcp.tool)가 메일 꼴로 보인다
  const mails = [];
  (function walk(x) {
    if (typeof x === 'string') { const m = x.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi); if (m) mails.push.apply(mails, m); }
    else if (x && typeof x === 'object') Object.keys(x).forEach((k) => walk(x[k]));
  })(rec);
  eq('기록한 기계의 흔적(홈 폴더, localhost 주소, 실행 파일 이름, 메일 주소)이 없다', [traces, mails], [[], []]);

  // 기록 항목마다: 기록한 본문 그대로 보내면 기록한 상태와 답이 온다
  const bad = rec.items.filter((it) => {
    const r = R(b, it.m, it.p, it.q === undefined ? undefined : JSON.parse(it.q));
    return r.status !== it.status || JSON.stringify(r.body) !== JSON.stringify(it.body) || r.headers['X-Lab-Source'] !== 'rec';
  });
  eq(`기록 항목 ${rec.items.length}개가 모두 기록한 답으로 돌아온다`, bad.map((it) => it.m + ' ' + it.p), []);

  const st = R(b, 'GET', '/api/status').body, prompts = R(b, 'GET', '/api/prompts').body;
  eq('상태에는 화면이 쓰는 데이터 양과 모델 3개가 있다', [Object.keys(st.data).sort(), ['small', 'big', 'embed'].map((k) => typeof st.models[k].name), st.models.small.name], [['golden', 'labels', 'segments', 'users'], ['string', 'string', 'string'], model]);
  eq('판정 프롬프트는 v1 과 v2 다', Object.keys(prompts.judge).sort(), ['v1', 'v2']);
  eq('서버 코드 2개가 온다', [typeof R(b, 'GET', '/api/source/mcp').body.code, typeof R(b, 'GET', '/api/source/a2a').body.code], ['string', 'string']);

  // 1~4번: 예시 6개 × 출력 형식 3가지 × 프롬프트 2개, 그리고 앞 단계의 답을 다음 단계의 본문에 넣어 이어 부른다
  const miss = [];
  A.queries.forEach((q) => {
    ['v1', 'v2'].forEach((v) => ['prompt', 'free', 'tool'].forEach((mode) => {
      const r = R(b, 'POST', '/api/judge', { query: q, model: model, mode: mode, system: prompts.judge[v] });
      if (r.status !== 200 || !Array.isArray(r.body.calls) || !r.body.calls.length) miss.push(`판정 ${q} ${v} ${mode}`);
    }));
    const k = R(b, 'POST', '/api/keywords', { query: q, model: model });
    if (k.status !== 200 || !Array.isArray(k.body.keywords)) { miss.push(`키워드 ${q}`); return; }
    const s = R(b, 'POST', '/api/search', { query: q, keywords: k.body.keywords });
    if (s.status !== 200 || !Array.isArray(s.body.candidates) || !s.body.candidates.length) { miss.push(`검색 ${q}`); return; }
    const rr = R(b, 'POST', '/api/rerank', { query: q, candidates: s.body.candidates, model: model });
    if (rr.status !== 200 || !Array.isArray(rr.body.picks)) miss.push(`재랭킹 ${q}`);
    const call = R(b, 'POST', '/api/mcp/rpc', { method: 'tools/call', params: { name: 'find_segments', arguments: { query: q } } });
    if (call.status !== 200 || call.body.http_status !== 200) miss.push(`tools/call ${q}`);
  });
  eq('예시 6개의 판정 36번, 키워드, 검색, 재랭킹, tools/call 이 이어서 답을 받는다', miss, []);
  const off = R(b, 'POST', '/api/judge', { query: '기록하지 않은 요청', model: model, mode: 'prompt', system: prompts.judge.v1 });
  eq('기록에 없는 요청 글은 409 lab_not_recorded 다', [off.status, off.body.error, R(b, 'POST', '/api/keywords', { query: '기록하지 않은 요청', model: model }).status], [409, 'lab_not_recorded', 409]);

  // 본문이 설명하는 결과
  const judge = (q, v, mode) => R(b, 'POST', '/api/judge', { query: q, model: model, mode: mode, system: prompts.judge[v] }).body;
  eq('형식 지정 없음은 6개 요청 모두 값을 읽지 못한다', A.queries.map((q) => [judge(q, 'v1', 'free').value, judge(q, 'v2', 'free').value]).flat(), A.queries.map(() => [null, null]).flat());
  eq('tool calling 은 글 대신 tool_calls 가 오고 입력 토큰이 프롬프트 방식보다 많다', [Array.isArray(judge(A.queries[0], 'v1', 'tool').calls[0].tool_calls), judge(A.queries[0], 'v1', 'tool').calls[0].prompt_tokens > judge(A.queries[0], 'v1', 'prompt').calls[0].prompt_tokens], [true, true]);
  eq('「캠핑 요리를 즐기는 사람」의 키워드 생성은 시도가 2번이다', R(b, 'POST', '/api/keywords', { query: '캠핑 요리를 즐기는 사람', model: model }).body.calls.length, 2);

  // 5번 MCP
  const list = R(b, 'POST', '/api/mcp/rpc', { method: 'tools/list' }).body;
  eq('tools/list 는 도구 3개다', list.response.result.tools.map((t) => t.name).sort(), ['find_segments', 'get_segment', 'list_segments']);
  eq('질문 3개마다 LLM 이 도구를 하나씩 고른 기록이 있다', A.questions.map((q) => { const r = R(b, 'POST', '/api/mcp/agent', { question: q, model: model }); return [r.status, Array.isArray(r.body.steps) && r.body.steps.length]; }), A.questions.map(() => [200, 3]));

  // 6번 A2A: 화면 코드가 보내는 본문(messageId 는 누를 때마다 다르다)
  eq('agent card 를 받는다', R(b, 'GET', '/api/a2a/card').body.http_status, 200);
  const flow = A.queries.map((q, i) => {
    const sent = R(b, 'POST', '/api/a2a/rpc', { method: 'SendMessage', params: { message: { messageId: 'id-' + i, role: 'ROLE_USER', parts: [{ data: { query: q, size: 300 } }] }, configuration: { returnImmediately: true } } });
    const task = sent.body.response.result.task;
    const one = () => R(b, 'POST', '/api/a2a/rpc', { method: 'GetTask', params: { id: task.id } }).body.response.result;
    const first = one().status.state;
    w.t += 10;
    const last = one();
    const data = last.artifacts[0].parts[0].data;
    return [sent.headers['X-Lab-Source'], task.status.state, first, last.status.state, data.query === q, data.sample_users.length];
  });
  eq('예시 6개 모두 SUBMITTED, WORKING, 10초 뒤 COMPLETED 순서이고 결과물에 유저 ID 10개가 있다', flow, A.queries.map(() => ['sim', 'TASK_STATE_SUBMITTED', 'TASK_STATE_WORKING', 'TASK_STATE_COMPLETED', true, 10]));
  eq('작업 id 는 요청마다 다르다', new Set(A.a2a.map((r) => r.send.response.result.task.id)).size, 6);

  // 7번 평가: 화면의 선택 칸이 만들 수 있는 조합 모두
  const saved = R(b, 'GET', '/api/eval/saved').body;
  const combos = [];
  [st.models.small.name, st.models.big.name].forEach((m) => ['judge', 'search'].forEach((kind) => ['v1', 'v2'].forEach((p) => combos.push({ kind: kind, model: m, prompt: p }))));
  const evalBad = combos.filter((c) => {
    const s = R(b, 'POST', '/api/eval/start', c);
    if (s.status !== 200 || !s.body.id) return true;
    const j = R(b, 'GET', '/api/jobs/' + s.body.id).body;
    return j.state !== 'done' || j.result.kind !== c.kind || j.result.model !== c.model || !Array.isArray(j.result.rows) || !j.result.rows.length || typeof j.at !== 'string';
  });
  eq(`저장된 평가 ${saved.length}건으로 화면의 조합 ${combos.length}가지가 모두 요청별 결과까지 답을 받는다`, [saved.length, evalBad], [6, []]);
  const sv = (kind, m, p) => saved.filter((x) => x.kind === kind && x.model === m && x.prompt === p)[0].result;
  eq('본문이 말하는 판정 평가 점수: 작은 모델 17 → 20, 큰 모델 18 → 20', [sv('judge', st.models.small.name, 'v1').correct, sv('judge', st.models.small.name, 'v2').correct, sv('judge', st.models.big.name, 'v1').correct, sv('judge', st.models.big.name, 'v2').correct], [17, 20, 18, 20]);

  // 8번 증류
  eq('학습 전의 비교는 안내 글이다', R(b, 'POST', '/api/distill/compare', { query: A.queries[0], model: model }).body, { error: S.NEED_TRAIN });
  const tr = R(b, 'POST', '/api/distill/train', {}).body;
  eq('학습 결과에 화면이 그리는 칸이 있다', ['auc', 'rows', 'queries', 'top1_in_llm', 'same_set', 'golden', 'speed', 'sample', 'sample_query', 'importance', 'examples', 'model', 'train_ms'].filter((k) => !(k in tr)), []);
  eq('학습 뒤에는 예시 6개 모두 비교가 된다', A.queries.map((q) => { const r = R(b, 'POST', '/api/distill/compare', { query: q, model: model }).body; return Array.isArray(r.keywords) && Array.isArray(r.llm.picks) && Array.isArray(r.small.picks); }), A.queries.map(() => true));

  // 9번 미세조정
  const tj = (k) => { const s = R(b, 'POST', '/api/tune/start', { kind: k }).body; return s.error ? s : R(b, 'GET', '/api/tune/jobs/' + s.id).body; };
  const cmp = (q) => R(b, 'POST', '/api/tune/compare', { query: q }).body.answers.map((x) => x.variant);
  eq('학습 전에는 학습 전 모델만 답하고 DPO 는 안내 글이다', [cmp(A.queries[0]), Object.keys(tj('eval').result.variants), tj('dpo')], [['base'], ['base'], { error: S.NEED_SFT }]);
  const sft = tj('sft');
  eq('SFT 결과에 손실과 화면이 그리는 칸이 있다', [sft.state, sft.loss.length === sft.result.steps, ['examples', 'trainable', 'base', 'steps', 'settings', 'loss', 'seconds', 'at', 'input_tokens', 'answer_tokens'].filter((k) => !(k in sft.result))], ['done', true, []]);
  const dpo = tj('dpo');
  eq('DPO 결과에 선호 쌍과 화면이 그리는 칸이 있다', [dpo.state, dpo.result.examples.length > 0, ['pairs', 'asked', 'queries', 'steps', 'settings', 'loss', 'chosen', 'rejected', 'prefer', 'seconds', 'at', 'examples'].filter((k) => !(k in dpo.result))], ['done', true, []]);
  const ev = tj('eval').result;
  eq('세 모델 평가의 본문 숫자: 정답 세트 10, 18, 18 / 20, 확률대로 뽑은 답 110 → 115', [Object.keys(ev.variants), ev.golden_n, ['base', 'sft', 'dpo'].map((n) => ev.variants[n].golden), ev.variants.sft.dev_sampled, ev.variants.dpo.dev_sampled, ev.dev_n * ev.runs], [['base', 'sft', 'dpo'], 20, [10, 18, 18], 110, 115, 120]);
  eq('학습 뒤에는 예시 6개 모두 세 모델이 답한다', A.queries.map((q) => cmp(q)), A.queries.map(() => ['base', 'sft', 'dpo']));
  const data = R(b, 'GET', '/api/tune/data').body;
  eq('학습 데이터의 본문 숫자: 연습 요청 296건, 학습 222건, 선호 쌍 13개', [data.all, data.used, data.pairs, typeof data.sft_example.input_text, !!data.pair_example], [296, 222, 13, 'string', true]);
  clearGlobals();
}

console.log(`\n${fail === 0 ? `✓ 전부 통과 (${pass}건)` : `✗ ${fail}건 실패 / ${pass + fail}건`}`);
process.exit(fail === 0 ? 0 : 1);
