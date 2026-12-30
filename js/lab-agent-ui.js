// 에이전트 랩 화면. 원본 랩의 화면 코드를 옮겼다. 버튼마다 랩 API 경로를 부르고 보낸 것과 받은 것을 그대로 그린다.
// 이 블로그에서는 js/lab-backend.js 가 그 경로를 받아 원본 랩에서 기록한 응답(js/lab-rec-agent.js)으로 답한다.
// 요청 글은 기록해 둔 예시 가운데 고르고, 모델을 실제로 돌리는 평가와 학습 버튼은 원본 랩에 저장돼 있던 결과를 보여 준다.
(function () {
  "use strict";

  const $ = (sel, el) => (el || document).querySelector(sel);
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = (n) => Number(n).toLocaleString("ko-KR");
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const notices = (window.LabGuide && window.LabGuide.notices) || {};
  const NOT_RECORDED = notices.notRecorded || "이 요청은 기록에 없습니다.";

  // ── API 호출: 받은 상태 코드와 본문을 그대로 돌려주고, 2xx 가 아니면 던진다 ──
  async function exchange(path, opts) {
    const o = Object.assign({ headers: { "Content-Type": "application/json" } }, opts || {});
    const r = await fetch(path, o);
    let data = null;
    try { data = await r.json(); } catch (e) { data = null; }
    return { status: r.status, resp: data };
  }
  const api = async (path, opts) => {
    const rec = await exchange(path, opts);
    if (rec.status < 200 || rec.status >= 300) {
      const miss = rec.status === 409 && !!rec.resp && rec.resp.error === "lab_not_recorded";
      const e = new Error(miss ? NOT_RECORDED : `${path} 응답 ${rec.status}`);
      e.status = rec.status;
      throw e;
    }
    return rec.resp;
  };
  const get = (path) => api(path);
  const post = (path, body) => api(path, { method: "POST", body: JSON.stringify(body === undefined ? {} : body) });

  // 기록한 값을 그린 칸에 표시를 단다. 틀(js/lab-shell.js)이 그 칸 바로 아래에 「원본 랩에서 한 번 기록한 값」 줄을 둔다
  const mark = (sel, on) => {
    const el = $(sel);
    if (!el) return;
    if (on) el.setAttribute("data-lab-rec", "1"); else el.removeAttribute("data-lab-rec");
  };
  const draw = (sel, html) => { $(sel).innerHTML = html; mark(sel, html !== ""); };

  const state = { prompts: null, verdict: null, keywords: [], candidates: [], taskId: null, taskStates: [] };
  const query = () => $("#query").value.trim();
  const model = () => $("#model").value;

  // 버튼을 누른 동안 잠그고 실패하면 그 자리에서 알린다
  function bind(id, fn, sumId) {
    const btn = $(id);
    btn.addEventListener("click", async () => {
      const label = btn.textContent;
      btn.disabled = true; btn.textContent = "실행 중";
      try { await fn(); }
      catch (e) { if (sumId) $(sumId).innerHTML = `<span class="ag-err">실패: ${esc(e.message)}</span>`; }
      finally { btn.disabled = false; btn.textContent = label; }
    });
  }

  // ── JSON 뷰어: 키와 값의 색을 나누고 중첩은 접었다 펼친다 ──
  const isPrim = (v) => v === null || typeof v !== "object";
  function prim(v) {
    if (v === null) return '<span class="ag-jb">null</span>';
    if (typeof v === "boolean") return `<span class="ag-jb">${v}</span>`;
    if (typeof v === "number") return `<span class="ag-jn">${v}</span>`;
    return `<span class="ag-js">"${esc(v)}"</span>`;
  }
  function node(v, depth, key) {
    const label = key === undefined ? "" : `<span class="ag-jk">${esc(key)}</span><span class="ag-jc">: </span>`;
    if (isPrim(v)) return `<div class="ag-jr">${label}${prim(v)}</div>`;
    const isArr = Array.isArray(v);
    const entries = isArr ? v.map((x, i) => [i, x]) : Object.entries(v);
    if (isArr && entries.every((e) => isPrim(e[1]))) {
      return `<div class="ag-jr">${label}<span class="ag-jc">[</span>${entries.map((e) => prim(e[1])).join(", ")}<span class="ag-jc">]</span></div>`;
    }
    const head = isArr ? `[ ${entries.length}개 ]` : `{ ${entries.length}개 }`;
    const rows = entries.map((e) => node(e[1], depth + 1, isArr ? `[${e[0]}]` : e[0])).join("");
    return `<details class="ag-jd"${depth < 8 ? " open" : ""}><summary>${label}<span class="ag-jm">${head}</span></summary><div class="ag-jo">${rows}</div></details>`;
  }
  const json = (v) => `<div class="ag-jbox"><div class="ag-json">${node(v, 0)}</div></div>`;

  // ── LLM 호출 기록: 머리 줄 + 입력 칸 + 출력 칸 ──
  const ROLE = { system: "system — 역할, 기준, 출력 형식", user: "user — 이번 요청", assistant: "assistant — 방금 답" };
  function callHtml(c) {
    const ok = c.check === "통과";
    const msgs = c.request.messages.map((m) =>
      `<div class="ag-msg"><span class="ag-role">${ROLE[m.role] || m.role}</span><pre class="ag-txt">${esc(m.content)}</pre></div>`).join("");
    const tools = c.request.tools ? `<div class="ag-msg"><span class="ag-role">tools — 부를 수 있는 함수 정의</span>${json(c.request.tools)}</div>` : "";
    let out = "";
    if (c.error) out = `<pre class="ag-txt">엔진 오류: ${esc(c.error)}</pre>`;
    else if (c.tool_calls) out = `<span class="ag-role">tool_calls — 글 대신 온 함수 호출</span>${json(c.tool_calls)}`;
    else out = `<pre class="ag-txt">${esc(c.text)}</pre>`;
    const parsed = c.parsed === null || c.parsed === undefined ? '<pre class="ag-txt">읽지 못함</pre>' : json(c.parsed);
    return `<div class="ag-call">
      <div class="ag-call-h">
        <span class="badge ${ok ? "a" : "b"}">시도 ${c.try} — 검사 ${ok ? "통과" : "실패"}</span>
        <span><span class="ag-k">모델</span>${esc(c.model)}</span>
        <span><span class="ag-k">걸린 시간</span>${num(c.ms)}ms</span>
        <span><span class="ag-k">입력</span>${c.prompt_tokens === null || c.prompt_tokens === undefined ? "-" : c.prompt_tokens}토큰</span>
        <span><span class="ag-k">출력</span>${c.output_tokens === null || c.output_tokens === undefined ? "-" : c.output_tokens}토큰</span>
        ${ok ? "" : `<span class="ag-err">${esc(c.check)}</span>`}
      </div>
      <div class="ag-io">
        <div class="ag-io-c"><p class="ag-io-t">LLM 입력 — 랩이 보낸 글</p>${msgs}${tools}</div>
        <div class="ag-io-c ag-out"><p class="ag-io-t">LLM 출력 — 모델이 쓴 그대로</p>${out}
          <p class="ag-io-t ag-second">코드가 읽어 낸 값</p>${parsed}</div>
      </div>
    </div>`;
  }
  const calls = (list) => list.map(callHtml).join("");
  const callMs = (list) => list.reduce((s, c) => s + c.ms, 0);

  // ── 기록한 데이터 양과 모델 표 ──
  async function loadStatus() {
    const s = await get("/api/status");
    $("#status").innerHTML = `<span class="chip"><span class="dot c"></span>세그먼트 ${s.data.segments}개, 가짜 유저 ${num(s.data.users)}명, 정답 ${s.data.golden}건, 학습 라벨 요청 ${s.data.labels}개</span>`;
    const m = s.models;
    const size = (x) => x.installed ? `파라미터 ${x.parameters}, 양자화 ${x.quantization}` : "받지 않음";
    const ctx = (x) => x.context_length ? `, 문맥 ${num(x.context_length)}토큰` : "";
    $("#models tbody").innerHTML = `
      <tr><td class="ag-name">생성 (작은 모델)</td><td><code>${m.small.name}</code></td><td>${size(m.small)}${ctx(m.small)}</td><td>1, 2, 4번의 기본 모델</td><td>학습하지 않음</td></tr>
      <tr><td class="ag-name">생성 (큰 모델)</td><td><code>${m.big.name}</code></td><td>${size(m.big)}${ctx(m.big)}</td><td>7번 평가에서 작은 모델과 비교</td><td>학습하지 않음</td></tr>
      <tr><td class="ag-name">임베딩</td><td><code>${m.embed.name}</code></td><td>${size(m.embed)}, 벡터 ${num(m.embed.embedding_length || 0)}차원</td><td>3번 검색에서 글을 벡터로 변환</td><td>학습하지 않음</td></tr>
      <tr><td class="ag-name">재랭킹 대체</td><td><code>LightGBM</code></td><td>트리 120개</td><td>8번에서 LLM 재랭킹을 대신</td><td>8번에서 직접 학습</td></tr>
      <tr><td class="ag-name">미세조정 학생</td><td><code>Qwen/Qwen3-0.6B</code></td><td>파라미터 596.05M, 32비트 실수</td><td>9번에서 1번 판정을 학습</td><td>9번에서 LoRA로 직접 학습</td></tr>`;
    // 1~6번, 8번은 작은 모델로만 기록했다. 7번 평가는 두 모델의 결과가 저장돼 있다
    const small = `<option value="${m.small.name}">작은 모델 ${m.small.name}</option>`;
    $("#model").innerHTML = small;
    $("#eval-model").innerHTML = small + (m.big.installed ? `<option value="${m.big.name}">큰 모델 ${m.big.name}</option>` : "");
    $("#label-n").textContent = s.data.labels;
  }

  async function loadPrompts() {
    state.prompts = await get("/api/prompts");
    const fill = () => { $("#judge-system").value = state.prompts.judge[$("#judge-prompt").value]; };
    $("#judge-prompt").addEventListener("change", fill); fill();
  }

  // ── 1. 질의 판정 ──
  async function stepJudge() {
    const out = await post("/api/judge", { query: query(), model: model(), mode: $("#judge-mode").value, system: $("#judge-system").value });
    state.verdict = out.value;
    draw("#judge-out", calls(out.calls));
    $("#judge-sum").innerHTML = out.value
      ? `<span class="badge ${out.value.verdict === "UNSUPPORTED" ? "b" : "a"}">${out.value.verdict}</span>${esc(out.value.reason)}`
      : `<span class="badge b">읽지 못함</span>모델의 답에서 코드가 쓸 수 있는 값을 얻지 못했습니다`;
    return out.value;
  }

  // ── 2. 키워드 생성 ──
  async function stepKeywords() {
    const out = await post("/api/keywords", { query: query(), model: model() });
    state.keywords = out.keywords;
    draw("#keywords-out", calls(out.calls));
    $("#keywords-sum").innerHTML = out.keywords.length
      ? `키워드 ${out.keywords.length}개, LLM 호출 ${out.calls.length}번 ${num(callMs(out.calls))}ms<div class="ag-kws">${out.keywords.map((k) => `<span class="ag-kw">${esc(k)}</span>`).join("")}</div>`
      : `<span class="badge b">실패</span>3번 물어도 검사를 통과한 답이 없습니다`;
  }

  // ── 3. 검색 ──
  async function stepSearch() {
    if (!state.keywords.length) { $("#search-sum").innerHTML = "2번에서 키워드를 먼저 만들어 주십시오"; return; }
    const out = await post("/api/search", { query: query(), keywords: state.keywords });
    state.candidates = out.candidates;
    $("#search-sum").innerHTML = `후보 ${out.candidates.length}개, ${num(out.ms)}ms (그중 임베딩 ${num(out.embed_ms)}ms). 글 ${out.embedded_texts}개(키워드 ${state.keywords.length}개 + 요청 문장)를 ${out.embed_model}로 ${num(out.embed_dim)}차원 벡터로 바꿨습니다`;
    $("#search-table").innerHTML = `<thead><tr><th>순위</th><th>세그먼트</th><th class="num">RRF 점수</th><th class="num">임베딩 최고 순위</th><th class="num">BM25 최고 순위</th><th class="num">찾아낸 키워드 수</th><th class="num">요청 문장 유사도</th></tr></thead><tbody>`
      + out.candidates.map((c) => `<tr><td class="num">${c.rank}</td><td class="ag-name">${esc(c.name)}</td><td class="num">${c.rrf.toFixed(4)}</td><td class="num">${c.emb_best_rank === null || c.emb_best_rank === undefined ? "-" : c.emb_best_rank}</td><td class="num">${c.bm25_best_rank === null || c.bm25_best_rank === undefined ? "-" : c.bm25_best_rank}</td><td class="num">${c.keyword_hits}</td><td class="num">${c.cos_query.toFixed(3)}</td></tr>`).join("") + "</tbody>";
    mark("#search-box", true);
    $("#search-detail").innerHTML = `<div class="tw"><table><thead><tr><th>키워드</th><th>임베딩 검색 상위 3개 (코사인 유사도)</th><th>BM25 상위 3개</th></tr></thead><tbody>`
      + out.per_keyword.map((k) => `<tr><td class="ag-name">${esc(k.keyword)}</td><td>${k.embedding_top3.map((e) => `${esc(e.name)} (${e.cosine})`).join("<br>")}</td><td>${k.bm25_top3.map((e) => esc(e.name)).join("<br>") || "겹치는 단어 없음"}</td></tr>`).join("") + "</tbody></table></div>";
    $("#search-more").hidden = false;
  }

  // ── 4. 재랭킹 ──
  async function stepRerank() {
    if (!state.candidates.length) { $("#rerank-sum").innerHTML = "3번 검색을 먼저 실행해 주십시오"; return; }
    const out = await post("/api/rerank", { query: query(), candidates: state.candidates, model: model() });
    draw("#rerank-out", calls(out.calls));
    $("#rerank-sum").innerHTML = `후보 ${state.candidates.length}개에서 ${out.picks.length}개를 골랐습니다. LLM 호출 ${out.calls.length}번 ${num(callMs(out.calls))}ms`
      + `<ul class="ag-picks">${out.picks.map((p, i) => `<li><b>${i + 1}. ${esc(p.name)}</b><span>${esc(p.reason)}</span></li>`).join("")}</ul>`;
  }

  // 요청 글이 바뀌면 앞 요청으로 만든 키워드와 후보를 버리고 2~4번의 결과를 지운다
  function clearSteps() {
    ["#keywords-sum", "#search-sum", "#rerank-sum"].forEach((id) => { $(id).innerHTML = ""; });
    ["#keywords-out", "#rerank-out"].forEach((id) => draw(id, ""));
    $("#search-table").innerHTML = ""; mark("#search-box", false);
    $("#search-more").hidden = true; state.keywords = []; state.candidates = [];
  }

  async function runAll() {
    clearSteps();
    $("#all-sum").textContent = "1번 질의 판정 중";
    const v = await stepJudge();
    if (!v || v.verdict === "UNSUPPORTED") {
      $("#all-sum").innerHTML = `<b>결과</b> 1번에서 ${v ? "UNSUPPORTED로 판정해" : "값을 읽지 못해"} 여기서 끝냈습니다. 2~4번은 돌리지 않아 LLM 호출 2번을 쓰지 않았습니다.`;
      return;
    }
    $("#all-sum").textContent = "2번 키워드 생성 중"; await stepKeywords();
    $("#all-sum").textContent = "3번 검색 중"; await stepSearch();
    $("#all-sum").textContent = "4번 재랭킹 중"; await stepRerank();
    $("#all-sum").innerHTML = "<b>결과</b> 1~4번을 차례로 실행했습니다. 아래 단계마다 LLM에 보낸 글과 받은 글이 있습니다.";
  }

  // ── 5. MCP ──
  function rpcHtml(x, title) {
    let extra = "";
    const r = x.response && x.response.result;
    const text = r && r.content && r.content[0] && r.content[0].text;      // tools/call의 결과는 content 안에 글로 온다
    if (text) { try { extra = `<p class="ag-io-t ag-second">content 안의 글을 JSON으로 읽은 결과</p>${json(JSON.parse(text))}`; } catch (e) { extra = ""; } }
    const artifact = r && r.artifacts && r.artifacts[0] && r.artifacts[0].parts && r.artifacts[0].parts[0] && r.artifacts[0].parts[0].data;   // A2A 작업이 끝나면 결과물이 artifacts 안에 온다
    if (artifact) extra = `<p class="ag-io-t ag-second">artifacts 안의 결과물</p>${json(artifact)}`;
    return `<div class="ag-xch">${title ? `<h4>${esc(title)}</h4>` : ""}<div class="ag-call">
      <div class="ag-call-h"><span class="badge ${x.http_status === 200 ? "a" : "b"}">HTTP ${x.http_status === null || x.http_status === undefined ? "연결 실패" : x.http_status}</span><span><span class="ag-k">POST</span>${esc(x.url)}</span><span><span class="ag-k">걸린 시간</span>${num(x.ms)}ms</span></div>
      <div class="ag-io"><div class="ag-io-c"><p class="ag-io-t">보낸 JSON-RPC 요청</p>${json(x.request)}</div>
      <div class="ag-io-c ag-out"><p class="ag-io-t">받은 응답</p>${json(x.response)}${extra}</div></div></div></div>`;
  }
  async function mcpList() { draw("#mcp-out", rpcHtml(await post("/api/mcp/rpc", { method: "tools/list" }))); }
  async function mcpCall() {
    draw("#mcp-out", rpcHtml(await post("/api/mcp/rpc", { method: "tools/call", params: { name: "find_segments", arguments: { query: query() } } })));
  }
  async function mcpAgent() {
    const out = await post("/api/mcp/agent", { question: $("#mcp-question").value, model: model() });
    draw("#mcp-out", out.steps.map((s) => s.exchange ? rpcHtml(s.exchange, s.title)
      : `<div class="ag-xch"><h4>${esc(s.title)}</h4><div class="ag-call">
          <div class="ag-call-h"><span><span class="ag-k">모델</span>${esc(s.llm.request.model)}</span><span><span class="ag-k">걸린 시간</span>${num(s.llm.ms)}ms</span></div>
          <div class="ag-io"><div class="ag-io-c"><p class="ag-io-t">LLM 입력 — 질문과 도구 목록</p>${json({ messages: s.llm.request.messages, tools: s.llm.request.tools })}</div>
          <div class="ag-io-c ag-out"><p class="ag-io-t">LLM 출력 — 모델이 쓴 그대로</p>${json(s.llm.message)}</div></div></div></div>`).join("")
      + (out.note ? `<p class="ag-result">${esc(out.note)}</p>` : "") + (out.error ? `<p class="ag-result ag-err">${esc(out.error)}</p>` : ""));
  }

  // ── 6. A2A ──
  function showState() { $("#a2a-state").textContent = state.taskStates.length ? "작업 상태: " + state.taskStates.join(" → ") : ""; }
  function pushState(s) {
    const short = String(s || "").replace("TASK_STATE_", "");
    if (short && state.taskStates[state.taskStates.length - 1] !== short) state.taskStates.push(short);
    showState();
  }
  async function a2aCard() {
    const x = await get("/api/a2a/card");
    draw("#a2a-out", `<div class="ag-call"><div class="ag-call-h"><span class="badge ${x.http_status === 200 ? "a" : "b"}">HTTP ${x.http_status === null || x.http_status === undefined ? "연결 실패" : x.http_status}</span><span><span class="ag-k">GET</span>${esc(x.url)}</span><span><span class="ag-k">걸린 시간</span>${num(x.ms)}ms</span></div>
      <div class="ag-io-c ag-out"><p class="ag-io-t">받은 agent card</p>${json(x.response)}</div></div>`);
  }
  async function a2aSend() {
    const params = {
      message: { messageId: crypto.randomUUID(), role: "ROLE_USER", parts: [{ data: { query: query(), size: 300 } }] },
      configuration: { returnImmediately: true },          // 끝날 때까지 기다리지 않고 작업 id만 먼저 받는다
    };
    const x = await post("/api/a2a/rpc", { method: "SendMessage", params: params });
    const task = x.response && x.response.result && x.response.result.task;
    state.taskId = (task && task.id) || null; state.taskStates = [];
    pushState(task && task.status && task.status.state);
    draw("#a2a-out", rpcHtml(x));
  }
  async function a2aGet() {
    if (!state.taskId) { draw("#a2a-out", ""); $("#a2a-out").innerHTML = '<p class="ag-result">SendMessage를 먼저 눌러 작업 id를 받아 주십시오</p>'; return; }
    const x = await post("/api/a2a/rpc", { method: "GetTask", params: { id: state.taskId } });
    const st = x.response && x.response.result && x.response.result.status;
    pushState(st && st.state);
    draw("#a2a-out", rpcHtml(x));
  }

  // ── 7. 평가 ──
  const promptName = { v1: "v1 기준만", v2: "v2 기준 + 예시", "-": "-" };
  async function loadSaved() {
    const saved = await get("/api/eval/saved");
    const judge = saved.filter((s) => s.kind === "judge"), search = saved.filter((s) => s.kind === "search");
    let html = "";
    if (judge.length) html += `<thead><tr><th>판정 평가</th><th>프롬프트</th><th class="num">다수결 정답</th><th class="num">첫 번째 답 기준</th><th class="num">3번 모두 같은 답</th><th class="num">호출당 평균</th><th class="num">형식 재시도</th><th>실행</th></tr></thead><tbody>`
      + judge.map((s) => { const r = s.result; return `<tr><td class="ag-name">${esc(s.model)}</td><td>${promptName[s.prompt] || s.prompt}</td><td class="num"><b>${r.correct} / ${r.n}</b></td><td class="num">${r.first_run_correct} / ${r.n}</td><td class="num">${r.stable} / ${r.n}</td><td class="num">${num(r.avg_ms)}ms</td><td class="num">${r.retries}번</td><td>${s.at}, ${s.seconds}초</td></tr>`; }).join("") + "</tbody>";
    if (search.length) html += `<thead><tr><th>검색 평가</th><th></th><th class="num">후보 안</th><th class="num">최종 안</th><th class="num">1위</th><th class="num">키워드 평균</th><th class="num">재랭킹 평균</th><th>실행</th></tr></thead><tbody>`
      + search.map((s) => { const r = s.result; return `<tr><td class="ag-name">${esc(s.model)}</td><td></td><td class="num">${r.in_candidates} / ${r.n}</td><td class="num">${r.in_picks} / ${r.n}</td><td class="num"><b>${r.top1} / ${r.n}</b></td><td class="num">${num(r.avg_keywords_ms)}ms</td><td class="num">${num(r.avg_rerank_ms)}ms</td><td>${s.at}, ${s.seconds}초</td></tr>`; }).join("") + "</tbody>";
    $("#eval-saved").innerHTML = html;
    mark("#eval-saved-box", true);
  }
  function evalRows(r) {
    const tick = (ok) => `<td class="${ok ? "ag-ok" : "ag-no"}">${ok ? "O" : "X"}</td>`;
    if (r.kind === "judge") {
      return `<thead><tr><th>요청</th><th>정답</th><th>1번째</th><th>2번째</th><th>3번째</th><th>다수결</th><th>맞음</th></tr></thead><tbody>`
        + r.rows.map((x) => `<tr><td>${esc(x.query)}</td><td>${x.expected}</td>${x.answers.map((a) => `<td>${esc(a)}</td>`).join("")}<td>${esc(x.vote)}</td>${tick(x.correct)}</tr>`).join("") + "</tbody>";
    }
    return `<thead><tr><th>요청</th><th>만든 키워드</th><th>최종 선택</th><th>후보 안</th><th>최종 안</th><th>1위</th></tr></thead><tbody>`
      + r.rows.map((x) => `<tr><td>${esc(x.query)}</td><td>${x.keywords.map(esc).join(", ")}</td><td>${x.picks.map(esc).join("<br>")}</td>${tick(x.in_candidates)}${tick(x.in_picks)}${tick(x.top1)}</tr>`).join("") + "</tbody>";
  }
  // 평가는 다시 돌리지 않는다. 고른 조합으로 원본 랩에 저장돼 있던 결과를 받아 요청별 결과까지 보여 준다
  async function runEval() {
    const kind = $("#eval-kind").value, prompt = $("#eval-prompt").value;
    $("#eval-sum").textContent = ""; $("#eval-state").textContent = "";
    const started = await post("/api/eval/start", { kind: kind, model: $("#eval-model").value, prompt: prompt });
    const job = await get(`/api/jobs/${started.id}`);
    if (job.state !== "done") throw new Error(NOT_RECORDED);
    const r = job.result;
    $("#eval-state").textContent = `원본 랩에서 ${job.at}에 실행해 저장한 결과, 그때 걸린 시간 ${job.seconds}초`;
    $("#eval-sum").innerHTML = kind === "judge"
      ? `<span class="badge a">${esc(r.model)}</span>다수결 정답 ${r.correct} / ${r.n}, 3번 모두 같은 답 ${r.stable} / ${r.n}, 호출당 평균 ${num(r.avg_ms)}ms`
      : `<span class="badge a">${esc(r.model)}</span>정답 세그먼트가 후보 안 ${r.in_candidates} / ${r.n}, 최종 안 ${r.in_picks} / ${r.n}, 1위 ${r.top1} / ${r.n}`;
    $("#eval-rows").innerHTML = evalRows(r); $("#eval-more").hidden = false;
    mark("#eval-more", true);
  }

  // ── 8. 증류 ──
  async function runTrain() {
    const r = await post("/api/distill/train", {});
    if (r.error) { $("#train-sum").innerHTML = `<span class="ag-err">${esc(r.error)}</span>`; return; }
    $("#train-sum").innerHTML = `<span class="badge a">학습 끝</span>${r.model}, 학습 ${num(r.train_ms)}ms`;
    const cols = Object.keys(r.sample[0]);
    draw("#train-out", `
      <div class="ag-facts">
        <div class="ag-fact"><span class="ag-k">학습 데이터</span><b>${num(r.rows.train)}줄</b><span>요청 ${r.queries.train}개 × 후보 12개. 라벨 1(LLM이 고름)의 비율 ${(r.rows.positive_share * 100).toFixed(1)}%</span></div>
        <div class="ag-fact"><span class="ag-k">평가 데이터</span><b>${num(r.rows.test)}줄</b><span>학습에 쓰지 않은 요청 ${r.queries.test}개</span></div>
        <div class="ag-fact"><span class="ag-k">AUC</span><b>${r.auc}</b><span>LLM이 고른 후보에 더 높은 확률을 주는 정도. 1이 만점, 0.5는 찍기</span></div>
        <div class="ag-fact"><span class="ag-k">1위를 LLM도 골랐음</span><b>${r.top1_in_llm.hit} / ${r.top1_in_llm.of}</b><span>학습 없이 검색 1위를 그대로 쓰면 ${r.top1_in_llm.baseline} / ${r.top1_in_llm.of}</span></div>
        <div class="ag-fact"><span class="ag-k">선택이 전부 같음</span><b>${r.same_set.hit} / ${r.same_set.of}</b><span>고른 세그먼트의 집합이 LLM과 완전히 같은 요청</span></div>
        <div class="ag-fact"><span class="ag-k">정답 세트에서 1위가 정답</span><b>${r.golden.small} / ${r.golden.of}</b><span>사람이 정답을 붙인 ${r.golden.of}건 기준. 같은 후보에서 LLM은 ${r.golden.llm} / ${r.golden.of}</span></div>
        <div class="ag-fact"><span class="ag-k">요청 하나에 걸린 시간</span><b>${r.speed.small_ms}ms</b><span>LLM 재랭킹은 평균 ${num(r.speed.llm_ms)}ms</span></div>
      </div>
      <h3>학습 데이터의 모양</h3>
      <div class="tw"><table><thead><tr>${cols.map((c, i) => `<th${i ? ' class="num"' : ""}>${esc(c)}</th>`).join("")}</tr></thead><tbody>
        ${r.sample.map((row) => `<tr${row["라벨"] ? ' class="ag-hit"' : ""}>${cols.map((c, i) => `<td class="${i ? "num" : "ag-name"}">${esc(row[c])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <p class="ag-read"><b>표 읽는 법</b> 요청 「${esc(r.sample_query)}」의 후보 12개 가운데 6줄입니다. 한 줄이 후보 하나이고 앞의 숫자 8개가 입력, 마지막 라벨(LLM이 골랐으면 1)이 모델이 맞혀야 할 값입니다. BM25 최고 순위 99는 BM25가 그 후보를 한 번도 찾지 못했다는 표시입니다.</p>
      <h3>모델이 많이 쓴 숫자</h3>
      <div class="ag-bars">${r.importance.map((f) => `<span>${esc(f.name)}</span><span><span class="ag-bar" style="display:block;width:${Math.max(f.share * 100, 0.5)}%"></span></span><span class="ag-v">${(f.share * 100).toFixed(1)}%</span>`).join("")}</div>
      <h3>평가 요청 ${r.examples.length}건의 선택 비교</h3>
      <div class="tw"><table><thead><tr><th>요청</th><th>LLM의 선택</th><th>학습한 모델의 선택</th><th>같음</th></tr></thead><tbody>
        ${r.examples.map((e) => `<tr><td>${esc(e.query)}</td><td>${e.llm.map(esc).join("<br>") || "없음"}</td><td>${e.small.map(esc).join("<br>") || "없음"}</td><td class="${e.same ? "ag-ok" : "ag-no"}">${e.same ? "O" : "X"}</td></tr>`).join("")}</tbody></table></div>`);
  }
  async function runCompare() {
    const r = await post("/api/distill/compare", { query: query(), model: model() });
    if (r.error) { draw("#compare-out", ""); $("#compare-out").innerHTML = `<p class="ag-result ag-err">${esc(r.error)}</p>`; return; }
    const list = (a) => a.length ? a.map((x) => `${esc(x)}`).join("<br>") : "선택 없음";
    draw("#compare-out", `<h3>같은 후보 12개에 대한 두 모델의 선택</h3>
      <p class="ag-note">요청 「${esc(query())}」, 키워드 ${r.keywords.map(esc).join(", ")}</p>
      <div class="ag-two"><div><h4>LLM 재랭킹 — ${num(r.llm.ms)}ms</h4><p>${list(r.llm.picks)}</p></div>
      <div class="ag-next"><h4>학습한 LightGBM — ${r.small.ms}ms</h4><p>${list(r.small.picks)}</p></div></div>
      <p class="ag-note">LightGBM 쪽 괄호 안의 숫자는 「LLM이 이 후보를 골랐을 확률」로 모델이 낸 값입니다. 1위는 항상 고르고 2번째부터는 0.5 이상만 고릅니다.</p>`);
  }

  // ── 9. 미세조정 (SFT, DPO) ──
  const VARIANT = { base: "학습 전", sft: "SFT 뒤", dpo: "DPO 뒤" };
  const signed = (v) => Number(v).toFixed(2);

  // 손실 그래프. 옅은 선은 스텝마다의 값, 진한 선은 앞뒤 5스텝 평균. line을 주면 그 높이에 점선을 긋는다
  function lossChart(values, line) {
    if (!values || values.length < 2) return "";
    const W = 720, H = 190, L = 46, R = 12, T = 12, B = 26;
    const top = Math.max.apply(null, values.concat(line ? [line.value] : [0])) * 1.08;
    const x = (i) => L + (i / (values.length - 1)) * (W - L - R);
    const y = (v) => T + (1 - v / top) * (H - T - B);
    const smooth = values.map((_, i) => { const part = values.slice(Math.max(0, i - 2), i + 3); return part.reduce((a, b) => a + b, 0) / part.length; });
    const path = (arr) => arr.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
    const ticks = [0, top / 2, top].map((v) => `<line class="ag-grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="ag-tick" x="${L - 7}" y="${y(v) + 4}" text-anchor="end">${v.toFixed(2)}</text>`).join("");
    const base = line ? `<line class="ag-base" x1="${L}" x2="${W - R}" y1="${y(line.value)}" y2="${y(line.value)}"/><text class="ag-tick" x="${W - R}" y="${y(line.value) - 6}" text-anchor="end">${esc(line.label)}</text>` : "";
    return `<svg class="ag-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="스텝마다의 손실">
      ${ticks}${base}
      <polyline class="ag-raw" points="${path(values)}"/><polyline class="ag-avg" points="${path(smooth)}"/>
      <text class="ag-tick" x="${L}" y="${H - 6}">1번째 스텝</text><text class="ag-tick" x="${W - R}" y="${H - 6}" text-anchor="end">${values.length}번째 스텝</text>
    </svg>`;
  }
  const tail = (a, n) => { const k = n || 10; return a.slice(-k).reduce((x, y) => x + y, 0) / Math.min(k, a.length); };

  function tuneSftHtml(r) {
    const share = (r.trainable / r.base * 100).toFixed(2);
    return `<h3>SFT 학습 결과</h3>
      <div class="ag-facts">
        <div class="ag-fact"><span class="ag-k">학습 예시</span><b>${num(r.examples)}건</b><span>한 건의 입력은 평균 ${r.input_tokens}토큰, 모범 답은 평균 ${r.answer_tokens}토큰</span></div>
        <div class="ag-fact"><span class="ag-k">학습한 값 (LoRA)</span><b>${num(r.trainable)}개</b><span>학생 모델의 가중치 ${num(r.base)}개는 고정. 새로 학습한 값은 그 ${share}%</span></div>
        <div class="ag-fact"><span class="ag-k">스텝</span><b>${r.steps}번</b><span>${r.settings.batch}건씩 묶어 가중치를 한 번 고치는 것이 1스텝. 전체 예시를 ${r.settings.epochs}번 반복</span></div>
        <div class="ag-fact"><span class="ag-k">손실</span><b>${r.loss[0].toFixed(2)} → ${tail(r.loss).toFixed(2)}</b><span>첫 스텝과 마지막 10스텝 평균. 모범 답의 다음 토큰을 맞히지 못한 정도라 낮을수록 좋음</span></div>
        <div class="ag-fact"><span class="ag-k">걸린 시간</span><b>${Math.round(r.seconds)}초</b><span>원본 랩에서 ${esc(r.at)} 실행</span></div>
      </div>
      ${lossChart(r.loss)}
      <p class="ag-note">손실 그래프입니다. 옅은 선은 스텝마다의 값이고 진한 선은 앞뒤 5스텝 평균입니다.</p>`;
  }

  // 선호 쌍 하나: 요청 한 줄 아래에 chosen과 rejected를 나란히 둔다
  function pairHtml(e) {
    return `<div class="ag-pair"><p class="ag-pair-q">요청 「${esc(e.query)}」 <span class="ag-k">정답 ${e.truth}, 틀린 곳: ${esc(e.why.replace(/^verdict가 .* 아님: /, "verdict 값이 "))}</span></p>
      <div class="ag-two"><div class="ag-next"><h4>chosen — 선생의 답</h4><p><code>${esc(e.chosen)}</code></p><p class="ag-lp">로그 확률 ${signed(e.before[0])} → ${signed(e.after[0])}</p></div>
      <div><h4>rejected — SFT 모델이 쓴 틀린 답</h4><p><code>${esc(e.rejected)}</code></p><p class="ag-lp">로그 확률 ${signed(e.before[1])} → ${signed(e.after[1])}</p></div></div></div>`;
  }

  function tuneDpoHtml(r) {
    const move = (o) => `${signed(o.before)} → ${signed(o.after)}`;
    return `<h3>DPO 학습 결과</h3>
      <div class="ag-facts">
        <div class="ag-fact"><span class="ag-k">선호 쌍</span><b>${r.pairs}개</b><span>SFT 모델이 쓴 답 ${num(r.asked)}개 가운데 틀린 답. 요청 ${r.queries}개에서 나옴</span></div>
        <div class="ag-fact"><span class="ag-k">스텝</span><b>${r.steps}번</b><span>${r.settings.batch}쌍씩 묶어 ${r.settings.epochs}번 반복. β는 ${r.settings.beta}</span></div>
        <div class="ag-fact"><span class="ag-k">손실</span><b>${r.loss[0].toFixed(3)} → ${tail(r.loss, 5).toFixed(3)}</b><span>첫 스텝과 마지막 5스텝 평균. 시작값 0.693은 ln 2</span></div>
        <div class="ag-fact"><span class="ag-k">chosen 로그 확률</span><b>${move(r.chosen)}</b><span>선생의 답. 쌍 ${r.pairs}개의 평균, 학습 전 → 후</span></div>
        <div class="ag-fact"><span class="ag-k">rejected 로그 확률</span><b>${move(r.rejected)}</b><span>학생이 쓴 틀린 답. 내려갈수록 그 답이 덜 나옴</span></div>
        <div class="ag-fact"><span class="ag-k">chosen이 더 높은 쌍</span><b>${r.prefer.before} → ${r.prefer.after}</b><span>${r.pairs}쌍 가운데 선생의 답에 더 높은 확률을 주는 쌍의 수</span></div>
        <div class="ag-fact"><span class="ag-k">걸린 시간</span><b>${Math.round(r.seconds)}초</b><span>원본 랩에서 ${esc(r.at)} 실행. 대부분은 틀린 답을 모으는 시간</span></div>
      </div>
      ${lossChart(r.loss, { value: 0.693, label: "0.693 — 기준 모델과 같을 때" })}
      <p class="ag-note">손실 그래프입니다. 점선은 학습 중인 모델이 기준 모델(SFT 모델)과 같을 때의 값입니다.</p>
      <h4>선호 쌍 ${r.pairs}개 가운데 ${r.examples.length}개</h4>
      ${r.examples.slice(0, 2).map(pairHtml).join("")}
      ${r.examples.length > 2 ? `<details class="more"><summary>선호 쌍 ${r.examples.length - 2}개 더</summary><div>${r.examples.slice(2).map(pairHtml).join("")}</div></details>` : ""}
      <p class="ag-read"><b>쌍 읽는 법</b> 왼쪽이 chosen, 오른쪽이 rejected이고 상자 아래 줄은 그 답의 로그 확률을 DPO 학습 전 → 후 순서로 적은 값입니다. 로그 확률은 모델이 그 답을 첫 토큰부터 끝까지 그대로 쓸 확률의 로그라서 0에 가까울수록 잘 나오는 답입니다. chosen의 값이 0에 가까워지고 rejected의 값이 0에서 멀어졌으면 그 요청에서는 선생의 답이 전보다 잘 나옵니다.</p>`;
  }

  function tuneEvalHtml(r) {
    const names = Object.keys(r.variants), all = r.golden_n + r.dev_n, drawn = r.dev_n * r.runs;
    const row = (n) => { const v = r.variants[n]; return `<tr><td class="ag-name">${VARIANT[n]}</td><td class="num"><b>${v.golden} / ${r.golden_n}</b></td><td class="num"><b>${v.dev} / ${r.dev_n}</b></td><td class="num">${v.dev_sampled} / ${drawn}</td><td class="num">${v.parsed} / ${all}</td><td class="num">${num(v.ms)}ms</td></tr>`; };
    const cell = (x, n) => `<td class="${x[n] === x.truth ? "ag-ok" : "ag-no"}" title="${esc(x[n + "_raw"])}">${esc(x[n])}</td>`;
    return `<h3>세 모델 평가</h3>
      <div class="tw"><table><thead><tr><th>모델</th><th class="num">정답 세트</th><th class="num">연습 요청</th><th class="num">연습 요청, 확률대로 뽑은 답</th><th class="num">형식 통과</th><th class="num">요청당 시간</th></tr></thead><tbody>${names.map(row).join("")}</tbody></table></div>
      <p class="ag-read"><b>표 읽는 법</b> 「정답 세트」는 7번과 같은 ${r.golden_n}건이고 「연습 요청」은 학습에 쓰지 않고 남겨 둔 ${r.dev_n}건입니다. 이 두 칸은 매번 확률이 가장 높은 토큰만 골라 답을 한 번 쓰게 했을 때 판정이 맞은 수입니다. 「확률대로 뽑은 답」은 같은 연습 요청을 temperature ${r.temperature}로 ${r.runs}번씩 물어 얻은 답 ${drawn}개 가운데 맞은 수입니다. 이 설정에서는 모델이 매긴 확률대로 토큰을 뽑으므로 모델이 가끔 쓰는 틀린 답까지 나옵니다. 「형식 통과」는 답 ${all}개 가운데 1번 단계의 검사(JSON이고 verdict가 3가지 가운데 하나)를 통과한 수이고 「요청당 시간」은 16건씩 한꺼번에 답을 쓰게 했을 때 걸린 시간을 건수로 나눈 값입니다.</p>
      <details class="more"><summary>정답 세트 ${r.golden_n}건의 요청별 판정</summary><div class="tw"><table><thead><tr><th>요청</th><th>정답</th>${names.map((n) => `<th>${VARIANT[n]}</th>`).join("")}</tr></thead><tbody>
        ${r.rows.map((x) => `<tr><td>${esc(x.query)}</td><td>${x.truth}</td>${names.map((n) => cell(x, n)).join("")}</tr>`).join("")}</tbody></table></div></details>`;
  }

  async function tuneData() {
    const d = await get("/api/tune/data");
    if (d.error) throw new Error(d.error);
    const e = d.sft_example, p = d.pair_example, w = d.dropped_example;
    draw("#tune-data-out", `<h3>학습 데이터</h3>
      <div class="ag-facts">
        <div class="ag-fact"><span class="ag-k">연습 요청</span><b>${d.all}건</b><span>템플릿으로 만든 요청. 정답 세트 20건과 겹치지 않음</span></div>
        <div class="ag-fact"><span class="ag-k">SFT 학습에 쓰는 것</span><b>${d.used}건</b><span>SUPPORTED ${d.counts.SUPPORTED}, PARTIAL ${d.counts.PARTIAL}, UNSUPPORTED ${d.counts.UNSUPPORTED}</span></div>
        <div class="ag-fact"><span class="ag-k">뺀 것</span><b>${d.dropped}건</b><span>선생의 판정이 템플릿의 정답과 달라 학습에서 뺀 요청</span></div>
        <div class="ag-fact"><span class="ag-k">평가용으로 남긴 것</span><b>${d.dev}건</b><span>판정마다 20건. 학습에 쓰지 않음</span></div>
        <div class="ag-fact"><span class="ag-k">DPO 선호 쌍</span><b>${d.pairs ? d.pairs + "개" : "아직 없음"}</b><span>${d.pairs ? "SFT 모델이 쓴 틀린 답과 선생의 답으로 만든 쌍" : "DPO 실행을 누르면 SFT 모델이 쓴 틀린 답으로 만듦"}</span></div>
      </div>
      <h4>SFT 예시 1건 — 모델에 들어가는 글자열 그대로</h4>
      <div class="ag-call"><div class="ag-io">
        <div class="ag-io-c"><p class="ag-io-t">입력 ${e.input_tokens}토큰 — 손실에 넣지 않음</p><pre class="ag-txt">${esc(e.input_text)}</pre></div>
        <div class="ag-io-c ag-out"><p class="ag-io-t">모범 답 ${e.answer_tokens}토큰 — 이 토큰들만 손실에 넣음</p><pre class="ag-txt">${esc(e.answer_text)}</pre></div>
      </div></div>
      ${w ? `<p class="ag-note">학습에서 뺀 요청의 예: 「${esc(w.query)}」의 정답은 ${w.truth}인데 선생은 ${w.teacher ? esc(w.teacher.verdict) + "라고 답했습니다" : "형식을 지키지 못했습니다"}.</p>` : ""}
      ${p ? `<h4>DPO 선호 쌍 1개</h4>
      <p class="ag-note">요청 「${esc(p.query)}」, 정답 ${p.truth}</p>
      <div class="ag-two"><div class="ag-next"><h4>chosen — 선생의 답</h4><p><code>${esc(p.chosen)}</code></p></div>
      <div><h4>rejected — SFT 모델이 쓴 틀린 답 (${esc(p.why)})</h4><p><code>${esc(p.rejected)}</code></p></div></div>` : ""}`);
  }

  // 학습과 평가는 다시 돌리지 않는다. 원본 랩에 저장돼 있던 결과를 받고, 손실 그래프는 기록한 값을 앞에서부터 나눠 그린다
  const FRAMES = 12;
  async function tuneJob(kind, label, live) {
    const started = await post("/api/tune/start", { kind: kind });
    if (started.error) throw new Error(started.error);
    const job = await get(`/api/tune/jobs/${started.id}`);
    if (job.state !== "done") throw new Error(NOT_RECORDED);
    if (live && job.loss && job.loss.length > 1) {
      for (let i = 1; i <= FRAMES; i++) {
        const n = Math.max(2, Math.round(job.loss.length * i / FRAMES));
        $("#tune-state").textContent = `${label} ${n} / ${job.loss.length}`;
        $(live).innerHTML = `<h3>${label}</h3>${lossChart(job.loss.slice(0, n), kind === "dpo" ? { value: 0.693, label: "0.693 — 기준 모델과 같을 때" } : null)}`;
        await sleep(110);
      }
    }
    $("#tune-state").textContent = "";
    return job.result;
  }
  async function runSft() {
    const r = await tuneJob("sft", "SFT 손실 기록", "#tune-sft-out");
    draw("#tune-sft-out", tuneSftHtml(r));
    draw("#tune-dpo-out", ""); draw("#tune-eval-out", "");
    $("#tune-sum").innerHTML = `<span class="badge a">SFT 끝</span>손실 ${r.loss[0].toFixed(2)} → ${tail(r.loss).toFixed(2)}, 원본 랩에서 걸린 시간 ${Math.round(r.seconds)}초. 「세 모델 평가」를 누르면 학습 전과 비교합니다`;
  }
  async function runDpo() {
    const r = await tuneJob("dpo", "DPO 손실 기록", "#tune-dpo-out");
    draw("#tune-dpo-out", tuneDpoHtml(r));
    draw("#tune-eval-out", "");
    $("#tune-sum").innerHTML = `<span class="badge a">DPO 끝</span>선호 쌍 ${r.pairs}개, 손실 ${r.loss[0].toFixed(3)} → ${tail(r.loss, 5).toFixed(3)}, 원본 랩에서 걸린 시간 ${Math.round(r.seconds)}초`;
  }
  async function runTuneEval() {
    const r = await tuneJob("eval", "평가 기록");
    draw("#tune-eval-out", tuneEvalHtml(r));
    const v = r.variants;
    $("#tune-sum").innerHTML = `<span class="badge a">평가 끝</span>정답 세트 ` + Object.keys(v).map((n) => `${VARIANT[n]} ${v[n].golden} / ${r.golden_n}`).join(", ");
  }
  async function runTuneCompare() {
    const r = await post("/api/tune/compare", { query: query() });
    if (r.error) throw new Error(r.error);
    const box = (a) => `<div class="${a.check === "통과" ? "ag-next" : ""}"><h4>${VARIANT[a.variant]} — ${num(a.ms)}ms</h4><pre class="ag-txt">${esc(a.output)}</pre>
      <p><span class="badge ${a.check === "통과" ? "a" : "b"}">검사 ${a.check === "통과" ? "통과" : "실패"}</span> ${a.parsed ? `판정 <b>${esc(a.parsed.verdict)}</b>` : esc(a.check)}</p></div>`;
    draw("#tune-compare-out", `<h3>같은 요청에 대한 세 모델의 답</h3>
      <div class="ag-call"><div class="ag-io ag-one"><div class="ag-io-c"><p class="ag-io-t">LLM 입력 ${r.input_tokens}토큰 — 세 모델에 똑같이 넣은 글자열</p><pre class="ag-txt">${esc(r.input_text)}</pre></div></div></div>
      <div class="ag-cols">${r.answers.map(box).join("")}</div>
      <p class="ag-note">세 모델은 같은 <code>${esc(r.model)}</code>이고 LoRA 값만 다릅니다. 「학습 전」은 LoRA를 끈 원래 모델입니다. 아직 학습하지 않은 모델은 나오지 않습니다.</p>`);
  }

  // ── 시작 ──
  document.querySelectorAll(".ag-ex").forEach((b) => b.addEventListener("click", () => {
    if ($("#query").value === b.textContent) return;
    $("#query").value = b.textContent;
    document.querySelectorAll(".ag-ex").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    clearSteps(); $("#all-sum").textContent = "";
  }));
  bind("#run-all", runAll, "#all-sum");
  bind("#run-judge", stepJudge, "#judge-sum");
  bind("#run-keywords", stepKeywords, "#keywords-sum");
  bind("#run-search", stepSearch, "#search-sum");
  bind("#run-rerank", stepRerank, "#rerank-sum");
  bind("#mcp-list", mcpList); bind("#mcp-call", mcpCall); bind("#mcp-agent", mcpAgent);
  bind("#a2a-card", a2aCard); bind("#a2a-send", a2aSend); bind("#a2a-get", a2aGet);
  bind("#run-eval", runEval, "#eval-sum");
  bind("#run-train", runTrain, "#train-sum"); bind("#run-compare", runCompare, "#train-sum");
  bind("#tune-data", tuneData, "#tune-sum"); bind("#run-sft", runSft, "#tune-sum"); bind("#run-dpo", runDpo, "#tune-sum");
  bind("#run-tune-eval", runTuneEval, "#tune-sum"); bind("#run-tune-compare", runTuneCompare, "#tune-sum");

  (async () => {
    try {
      await loadStatus(); await loadPrompts(); await loadSaved();
      $("#mcp-code").textContent = (await get("/api/source/mcp")).code;
      $("#a2a-code").textContent = (await get("/api/source/a2a")).code;
    } catch (e) {
      $("#status").innerHTML = `<span class="chip"><span class="dot b"></span>기록한 응답을 읽지 못했습니다: ${esc(e.message)}</span>`;
    }
  })();
})();
