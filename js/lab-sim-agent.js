// ===================================================================
// 가상 랩 엔진 — 에이전트 랩
//   js/lab-sim-agent.js
//
// DOM 을 모른다. node 에서 require 되어 scripts/test-lab-sim-agent.js 가
// 시험한다. 이 랩은 원본 랩을 돌려서 기록한 응답을 다시 보여 주고, 엔진이
// 새로 계산하는 값은 없다. 본문만으로 답을 찾을 수 있는 요청(판정, 키워드,
// 검색, 재랭킹, MCP)은 대역이 기록 파일의 items 에서 바로 찾는다. 엔진은
// 본문만으로는 답을 고를 수 없는 요청만 맡고, 답은 기록 전역
// (LAB_REC_AGENT)의 agent 칸에서 꺼낸다.
//   A2A       SendMessage 의 messageId 는 요청마다 다르고, GetTask 의 답은
//             작업을 맡긴 뒤 지난 시간에 따라 WORKING 이거나 COMPLETED 다
//   평가      실행하면 원본 랩에 저장돼 있던 그 조합의 결과를 돌려준다
//   증류      학습을 누른 뒤에만 비교가 된다
//   미세조정  SFT 와 DPO 를 누른 순서에 따라 보이는 모델이 달라진다
// 맡긴 작업과 학습 여부는 저장하지 않는다. 페이지를 다시 열면 학습 전으로
// 돌아간다. 저장하는 것은 시계뿐이고 요청은 rev 를 올리지 않는다.
// ===================================================================
(function (root, factory) {
  const node = typeof module === 'object' && module.exports;
  const api = factory(root);
  if (node) module.exports = api;
  else root.LabSimAgent = api;
})(typeof self !== 'undefined' ? self : globalThis, function (G) {
  'use strict';

  const own = (o, k) => !!o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);
  const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const copy = (x) => (x === undefined ? null : JSON.parse(JSON.stringify(x)));
  const ok = (body) => ({ status: 200, body: copy(body) });
  // 기록에 없는 요청의 답. 대역이 items 에서 본문이 다른 요청에 내는 답과 같은 모양이다
  const notRecorded = () => ({ status: 409, body: { error: 'lab_not_recorded' } });

  const VERSION = 1;

  // 경로 표다. 줄마다 [메서드, 경로 틀]이고 {x} 는 비지 않은 경로 한 마디다. 엔진이 답하는 경로는 이 표 하나에만 적는다.
  const ROUTES = Object.freeze([
    ['POST', '/api/a2a/rpc'],
    ['GET', '/api/eval/saved'], ['POST', '/api/eval/start'], ['GET', '/api/jobs/{x}'],
    ['POST', '/api/distill/train'], ['POST', '/api/distill/compare'],
    ['GET', '/api/tune/data'], ['POST', '/api/tune/start'], ['GET', '/api/tune/jobs/{x}'], ['POST', '/api/tune/compare'],
  ].map((r) => Object.freeze(r)));

  function listed(method, path) {
    const segs = String(path).split('/');
    return ROUTES.some((r) => {
      const want = r[1].split('/');
      return r[0] === method && want.length === segs.length && want.every((s, i) => (s === '{x}' ? segs[i] !== '' : s === segs[i]));
    });
  }

  // 원본 랩의 서버가 그 상태에서 돌려주는 글이다. 기록한 응답이 아니라 원본 코드의 문장을 옮겼다
  const NEED_TRAIN = '먼저 학습 버튼을 눌러 주십시오';
  const NEED_SFT = 'SFT를 먼저 실행해 주십시오. DPO는 SFT가 끝난 모델에서 시작합니다';

  // 대역은 요청 사이에 실제로 지난 시간을 한 번에 10초까지만 시계에 더한다. 기록한 완료 시간이 그보다 길어도
  // 한 번 기다렸다가 누르면 끝난 답이 나오도록 이 값을 넘기지 않는다
  const MAX_WAIT_MS = 9500;

  const taskIdOf = (row) => {
    const task = isObj(row.send) && isObj(row.send.response) && isObj(row.send.response.result) ? row.send.response.result.task : null;
    return isObj(task) ? task.id : null;
  };

  // ---- 6. A2A ---------------------------------------------------------
  // SendMessage 는 그 요청 글로 기록한 답을 돌려주고 맡긴 시각을 기억한다. GetTask 는 맡긴 뒤 지난 시간이
  // 기록한 완료 시간보다 짧으면 WORKING 으로 기록한 답을, 아니면 COMPLETED 로 기록한 답을 돌려준다.
  function a2a(st, mem, d, body) {
    if (!isObj(body) || !Array.isArray(d.a2a)) return notRecorded();
    const params = isObj(body.params) ? body.params : {};
    if (body.method === 'SendMessage') {
      const parts = isObj(params.message) && Array.isArray(params.message.parts) ? params.message.parts : [];
      const data = isObj(parts[0]) && isObj(parts[0].data) ? parts[0].data : {};
      const row = d.a2a.find((r) => r.query === data.query);
      if (!row) return notRecorded();
      mem.tasks[taskIdOf(row)] = st.ms;
      return ok(row.send);
    }
    if (body.method === 'GetTask') {
      const row = d.a2a.find((r) => taskIdOf(r) === params.id);
      if (!row || !own(mem.tasks, params.id)) return notRecorded();
      const wait = Math.min(Number(row.done_after_ms) || 0, MAX_WAIT_MS);
      return ok(st.ms - mem.tasks[params.id] >= wait ? row.done : row.working);
    }
    return notRecorded();
  }

  // ---- 7. 평가 --------------------------------------------------------
  // 작업 id 는 저장된 결과의 순서다(e1 부터). 저장된 결과가 곧 끝난 작업의 결과다.
  function evalStart(d, body) {
    if (!isObj(body) || !Array.isArray(d.evals)) return notRecorded();
    const prompt = body.kind === 'judge' ? body.prompt : '-';
    const i = d.evals.findIndex((e) => e.kind === body.kind && e.model === body.model && e.prompt === prompt);
    return i < 0 ? notRecorded() : ok({ id: 'e' + (i + 1) });
  }

  function evalJob(d, id) {
    const m = /^e(\d+)$/.exec(id);
    const e = m && Array.isArray(d.evals) ? d.evals[Number(m[1]) - 1] : null;
    if (!isObj(e) || !isObj(e.result)) return ok({ state: 'missing' });
    const total = (Number(e.result.n) || 0) * (Number(e.result.runs) || 1);
    return ok({ id: id, kind: e.kind, model: e.model, prompt: e.prompt, state: 'done', done: total, total: total, at: e.at, seconds: e.seconds, result: e.result });
  }

  // ---- 8. 증류 --------------------------------------------------------
  function distillCompare(mem, d, body) {
    if (!mem.distill) return ok({ error: NEED_TRAIN });
    const box = isObj(d.distill) && isObj(d.distill.compare) ? d.distill.compare : {};
    return isObj(body) && own(box, body.query) ? ok(box[body.query]) : notRecorded();
  }

  // ---- 9. 미세조정 ----------------------------------------------------
  const shown = (mem, name) => name === 'base' || mem[name] === true;

  function tuneStart(mem, body) {
    const kind = isObj(body) ? body.kind : undefined;
    if (kind === 'sft') { mem.sft = true; mem.dpo = false; return ok({ id: 'sft' }); }   // SFT 를 다시 돌리면 그 위에서 만든 DPO 는 옛것이 된다
    if (kind === 'dpo') {
      if (!mem.sft) return ok({ error: NEED_SFT });
      mem.dpo = true;
      return ok({ id: 'dpo' });
    }
    if (kind === 'eval') return ok({ id: 'eval' });
    return ok({ error: '모르는 작업: ' + String(kind) });
  }

  // 세 모델 평가는 저장된 결과에서 지금까지 학습한 모델의 줄만 남긴다
  function tuneJob(mem, t, id) {
    const state = isObj(t.state) ? t.state : {};
    if ((id !== 'sft' && id !== 'dpo' && id !== 'eval') || !isObj(state[id])) return ok({ state: 'missing' });
    if ((id === 'sft' || id === 'dpo') && !mem[id]) return ok({ state: 'missing' });
    const result = copy(state[id]);
    if (id === 'eval' && isObj(result.variants)) {
      Object.keys(result.variants).forEach((name) => { if (!shown(mem, name)) delete result.variants[name]; });
    }
    const steps = Number(result.steps) || 0;
    return ok({ id: id, kind: id, state: 'done', done: steps, total: steps, loss: Array.isArray(result.loss) ? result.loss : [], note: '', result: result });
  }

  // DPO 를 누르기 전에는 선호 쌍이 아직 없다
  function tuneData(mem, t) {
    if (!isObj(t.data)) return notRecorded();
    const out = copy(t.data);
    if (!mem.dpo) { out.pairs = 0; out.pair_example = null; }
    return ok(out);
  }

  function tuneCompare(mem, t, body) {
    const box = isObj(t.compare) ? t.compare : {};
    if (!isObj(body) || !own(box, body.query)) return notRecorded();
    const out = copy(box[body.query]);
    if (Array.isArray(out.answers)) out.answers = out.answers.filter((a) => shown(mem, a.variant));
    return ok(out);
  }

  // 경로 표에 없는 요청과 기록 전역이 페이지에 없는 요청은 null 이다(대역이 기록 파일에서 찾는다).
  function handle(st, mem, method, path, query, body) {
    if (!listed(method, path)) return null;
    const rec = G ? G.LAB_REC_AGENT : undefined;
    const d = isObj(rec) && isObj(rec.agent) ? rec.agent : null;
    if (!d) return null;
    const t = isObj(d.tune) ? d.tune : {};
    const last = String(path).split('/').pop();
    if (path === '/api/a2a/rpc') return a2a(st, mem, d, body);
    if (path === '/api/eval/saved') return Array.isArray(d.evals) ? ok(d.evals) : null;
    if (path === '/api/eval/start') return evalStart(d, body);
    if (path.indexOf('/api/jobs/') === 0) return evalJob(d, last);
    if (path === '/api/distill/train') {
      if (!isObj(d.distill) || !isObj(d.distill.train)) return null;
      mem.distill = true;
      return ok(d.distill.train);
    }
    if (path === '/api/distill/compare') return distillCompare(mem, d, body);
    if (path === '/api/tune/data') return tuneData(mem, t);
    if (path === '/api/tune/start') return tuneStart(mem, body);
    if (path.indexOf('/api/tune/jobs/') === 0) return tuneJob(mem, t, last);
    return tuneCompare(mem, t, body);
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
    const mem = { tasks: {}, distill: false, sft: false, dpo: false };
    return {
      handle: (method, path, query, body) => handle(st, mem, method, path, query, body),
      advance: (sec) => {
        const add = Math.round(Number(sec) * 1000);
        if (add > 0) st.ms += add;
      },
      now: () => st.ms / 1000,
      rev: () => st.rev,
      snapshot: () => ({ v: VERSION, ms: st.ms, rev: st.rev }),
    };
  }

  return { VERSION: VERSION, ROUTES: ROUTES, MAX_WAIT_MS: MAX_WAIT_MS, NEED_TRAIN: NEED_TRAIN, NEED_SFT: NEED_SFT, create: create };
});
