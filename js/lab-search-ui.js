(function () {
  "use strict";
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = (n) => (n === null || n === undefined ? "-" : Number(n).toLocaleString("ko-KR"));
  async function exchange(path, opts) {
    const o = Object.assign({ headers: { "Content-Type": "application/json" } }, opts || {});
    const r = await fetch(path, o);
    const text = await r.text();
    // 블로그 판: 랩 페이지의 요청은 모두 대역이 답한다. 걸린 시간은 설정에서 정해지는 값(X-Lab-Cost-Ms)만 쓰고 없으면 null로 둔다
    const cost = r.headers.get("X-Lab-Cost-Ms");
    const ms = cost === null ? null : Number(cost);
    let data = text;
    try { data = JSON.parse(text); } catch (e) { /* JSON이 아닌 응답은 글자 그대로 */ }
    return { status: r.status, ms, resp: data, serverMs: r.headers.get("X-Response-Time-ms") };
  }
  const api = async (path, opts) => {
    const rec = await exchange(path, opts);
    if (rec.status < 200 || rec.status >= 300) { const e = new Error(`${rec.status} ${path}`); e.resp = rec.resp; e.status = rec.status; throw e; }
    return rec.resp;
  };
  const post = (path, body) => api(path, { method: "POST", body: body === undefined ? "{}" : JSON.stringify(body) });
  const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
  window.SL = { $, $$, esc, fmt, api, post, exchange, sleep };

  // ── 설명 모두 펼치기와 접기 ──
  (function () {
    const btn = $("#why-toggle");
    if (!btn) return;
    const all = () => $$("details.why");
    const apply = (open) => { all().forEach((d) => { d.open = open; }); btn.textContent = open ? "설명 모두 접기" : "설명 모두 펼치기"; };
    let open = true;
    // 블로그 판: 저장 키에 랩 이름을 붙여 다른 랩의 같은 이름과 겹치지 않게 한다
    try { if (localStorage.getItem("lab:search:why") === "closed") open = false; } catch (e) { /* 무시 */ }
    apply(open);
    btn.addEventListener("click", () => { open = !all().every((d) => d.open); apply(open); try { localStorage.setItem("lab:search:why", open ? "open" : "closed"); } catch (e) { /* 무시 */ } });
  })();

  // ── 아키텍처 그림 — 상자를 누르면 그 자리로, 점은 살아 있는지 ──
  function setStatus(name, ok) {
    $$(`.an[data-status="${name}"] .st`).forEach((c) => { c.classList.toggle("up", ok === true); c.classList.toggle("down", ok === false); });
  }
  function highlight(el) { el.classList.remove("jump"); void el.offsetWidth; el.classList.add("jump"); setTimeout(() => el.classList.remove("jump"), 2600); }
  $$(".an").forEach((a) => a.addEventListener("click", (ev) => {
    const href = a.getAttribute("href");
    if (!href || !href.startsWith("#")) return;
    ev.preventDefault();
    const target = document.querySelector(href);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    try { history.replaceState(null, "", href); } catch (e) { /* 무시 */ }
    highlight(target);
  }));
  try { if (location.hash && location.hash.length > 1) { const t = document.querySelector(location.hash); if (t) setTimeout(() => highlight(t), 300); } } catch (e) { /* 이상한 해시는 무시 */ }
  const blank = $("#arch-blank"), answer = $("#arch-answer");
  if (blank && answer) {
    blank.addEventListener("click", () => $$(".arch .at").forEach((t) => (t.style.visibility = "hidden")));
    answer.addEventListener("click", () => $$(".arch .at").forEach((t) => (t.style.visibility = "")));
  }

  // ── 표와 결과 그리기 (실험과 페이지 공용) ──
  function renderTable(t) {
    return `<div class="rt">${t.title ? `<div class="rt-t">${esc(t.title)}</div>` : ""}<div class="tw"><table><thead><tr>${t.cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>` +
      t.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("") + `</tbody></table></div></div>`;
  }
  function renderResult(el, d, guessText) {
    const head = guessText ? `<div class="guess-said">내 예측: ${esc(guessText)}</div>` : "";
    if (!d || d.error) { el.innerHTML = head + `<span class="no">실패</span> ${esc((d && d.error) || "응답 없음")}`; return; }
    el.innerHTML = head + (d.tables || []).map(renderTable).join("") + (d.note ? `<p class="rnote${d.ok === false ? " bad" : ""}">${esc(d.note)}</p>` : "") +
      (d.ms ? `<span class="rms">${fmt(Math.round(d.ms))} ms</span>` : "");
  }
  window.SL.renderTable = renderTable; window.SL.renderResult = renderResult;

  // ── 선 그래프 — p99 먹선, p50 파랑, 오류 빨간 막대, 표시선 점선 ──
  function chart(svg, series, marks, opts) {
    const o = Object.assign({ since: 600 }, opts || {});
    const W = 1000, H = 220, L = 46, R = 12, T = 14, B = 26;
    // 블로그 판: 시계는 가상 랩의 시계(초)다. 기록한 시계열의 시각을 그 시계에 맞춰 옮겨 두므로 브라우저 시계를 읽지 않는다
    const now = window.LabBackend.now();
    const pts = (series || []).filter((p) => p.t >= now - o.since);
    const mks = (marks || []).filter((m) => m.t >= now - o.since);
    if (!pts.length) { svg.innerHTML = `<text class="leg" x="${L + 8}" y="${H / 2}">부하를 켜면 초마다 점이 찍힙니다</text>`; return; }
    const t0 = Math.min(pts[0].t, mks.length ? Math.min(...mks.map((m) => m.t)) : Infinity), t1 = Math.max(pts[pts.length - 1].t, now - 1);
    const ymax = Math.max(20, ...pts.map((p) => p.p99)) * 1.08;
    const x = (t) => L + ((t - t0) / Math.max(1, t1 - t0)) * (W - L - R);
    const y = (v) => T + (1 - v / ymax) * (H - T - B);
    const path = (key) => pts.map((p, i) => `${i ? "L" : "M"}${x(p.t).toFixed(1)} ${y(p[key]).toFixed(1)}`).join(" ");
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => { const v = Math.round(ymax * f); return `<line class="ax" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="axl" x="${L - 6}" y="${y(v) + 3.5}" text-anchor="end">${v}</text>`; }).join("");
    const errs = pts.filter((p) => p.err).map((p) => `<rect class="err" x="${x(p.t) - 1.5}" width="3" y="${y(Math.min(ymax, p.err * ymax / 20))}" height="${H - B - y(Math.min(ymax, p.err * ymax / 20))}"/>`).join("");
    const mk = mks.map((m, i) => `<line class="mk" x1="${x(m.t)}" x2="${x(m.t)}" y1="${T}" y2="${H - B}"/><text class="mkl" x="${x(m.t) + 3}" y="${T + 10 + (i % 3) * 11}">${esc(m.label)}</text>`).join("");
    const span = Math.round(t1 - t0);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = ticks + `<text class="axl" x="${L}" y="${H - 8}">${span}초 전</text><text class="axl" x="${W - R}" y="${H - 8}" text-anchor="end">기록 끝</text>` +
      `<path class="p50" d="${path("p50")}"/><path class="p99" d="${path("p99")}"/>` + errs + mk +
      `<text class="leg" x="${W - R}" y="${T + 10}" text-anchor="end">ms, 초마다 한 점</text>`;
  }
  window.SL.chart = chart;

  // ── 1초마다 상태 ──
  let state = null;
  const live = $("#live");
  function setLive(ok, text) { if (!live) return; live.textContent = text; live.classList.toggle("ok", ok === true); live.classList.toggle("bad", ok === false); }
  function el(id) { return document.getElementById(id); }
  function text(id, v) { const e = el(id); if (e) e.textContent = v; }
  function drawState(st) {
    const okEs = !!st.es;
    setStatus("api", true); setStatus("es1", okEs && (st.nodes || []).some((n) => n.name === "es1")); setStatus("es2", okEs && (st.nodes || []).some((n) => n.name === "es2"));
    setStatus("indexer", !!st.indexer_encoder);
    if (!okEs) { setLive(false, "Elasticsearch에 못 붙음"); text("s-health", "연결 안 됨"); return; }
    const c = st.cluster || {};
    setLive(true, `연결됨 ${c.status || "?"}`);
    text("s-health", c.status || "-");
    const hb = el("s-health"); if (hb) { hb.classList.toggle("ok", c.status === "green"); hb.classList.toggle("no", c.status === "red"); }
    text("s-health-sub", `노드 ${c.number_of_nodes || 0}, 활성 샤드 ${c.active_shards || 0}, 미배정 ${c.unassigned_shards || 0}`);
    text("s-nodes", (st.nodes || []).map((n) => `${n.name} ${n.roles}${n.master === "*" ? "*" : ""} 힙 ${n.heap_pct}%`).join(" / ") || "-");
    text("s-read", (st.read_alias || []).join(", ") || "(없음 — 첫 색인 전)");
    text("s-docs", fmt(st.docs));
    text("s-docs-sub", `세그먼트 ${fmt(st.segments)} (샤드 복사본마다 센 수), 랩 인덱스 ${fmt(st.indices)}`);
    const enc = st.encoder || {};
    text("s-enc", `${enc.kind || "-"} ${enc.version || ""}`);
    text("s-enc-sub", `질의 인코더 설정 ${enc.setting || "-"}, 읽기 인덱스 버전 ${enc.index_version || "-"}`);
    const ld = st.load || {};
    text("s-p99", ld.running ? `${ld.p99} ms` : "꺼짐");
    text("s-p99-sub", ld.running ? `p50 ${ld.p50} ms, 초당 ${ld.observed_qps} (목표 ${ld.qps}), 오류 ${ld.errors}` : "부하 생성기는 색인 교체 페이지나 실험 15, 17이 켭니다");
    const job = st.job, jb = el("s-job");
    if (jb) {
      if (job && job.state === "running") { jb.innerHTML = `<span class="lbl">색인기 작업</span><div class="val small">${esc(job.name)} — ${esc(job.step)}</div><div class="pbar"><i style="width:${Math.round((job.progress || 0) * 100)}%"></i></div><p class="sub">${Math.round((job.progress || 0) * 100)}%. 단계 ${job.steps.length}개 끝남</p>`; }
      else if (job) { jb.innerHTML = `<span class="lbl">색인기 작업</span><div class="val small">${esc(job.name)} ${job.state === "done" ? "끝" : "실패"}</div><p class="sub">${job.steps.map((s) => `${esc(s.name)} ${fmt(Math.round(s.ms))}ms`).join(", ")}${job.error ? " — " + esc(job.error) : ""}</p>`; }
      else jb.innerHTML = `<span class="lbl">색인기 작업</span><div class="val small">없음</div><p class="sub">색인 교체 페이지에서 「새벽 배치 한 바퀴」를 누르면 여기에 진행률이 나옵니다</p>`;
    }
  }
  async function tick() {
    try { state = await api("/state"); drawState(state); }
    catch (e) { setLive(false, "API에 못 붙음"); setStatus("api", false); setStatus("es1", false); setStatus("es2", false); setStatus("indexer", false); }
  }
  // 블로그 판: 연결 칩이 없으므로 옮기는 도구가 상태를 읽는 쪽의 <html> 에 붙인 표시로 가린다
  if (document.documentElement.hasAttribute("data-lab-state")) { tick(); setInterval(tick, 1000); }
  window.SL.state = () => state;

  // ── 지금 인덱스 표 (개요, 색인 교체) ──
  async function drawIndices(id) {
    const box = el(id);
    if (!box) return;
    try {
      const a = await api("/indexer/aliases");
      box.innerHTML = renderTable({ title: `kw_read → ${(a.kw_read || []).join(", ") || "(없음)"} / kw_write → ${(a.kw_write || []).join(", ") || "(없음)"}`,
        cols: ["인덱스", "역할", "문서", "크기", "샤드", "레플리카", "세그먼트", "health", "만든 때"],
        rows: a.indices.map((i) => [i.index, i.role, fmt(i.docs), i.size, i.shards, i.replicas, i.segments === null ? "-" : i.segments, i.health, i.created]) });
    } catch (e) { box.innerHTML = `<span class="k">색인기 응답 없음</span>`; }
  }
  window.SL.drawIndices = drawIndices;
  if (el("idx-table")) { drawIndices("idx-table"); setInterval(() => drawIndices("idx-table"), 5000); }

  // ── 실험 카드 — 버튼은 /exp/<이름> 을 부른다. 긴 실험은 job을 돌려주고 폴링한다 ──
  const JOB_VIEWS = {};
  // 블로그 판: 기록한 값을 그린 결과 칸에만 data-lab-rec="1"을 달고(틀이 칸 바로 아래에 안내 줄을 둔다) 불러오는 중이거나 실패하면 뗀다
  const mark = (el, on) => { if (!on) el.removeAttribute("data-lab-rec"); else el.setAttribute("data-lab-rec", "1"); };
  // 블로그 판: 기록에 없는 요청(409 lab_not_recorded)은 결과 칸에 틀의 안내 글을 찍는다
  const notRecorded = (e) => !!e && e.status === 409 && !!e.resp && e.resp.error === "lab_not_recorded";
  window.SL.jobViews = JOB_VIEWS;
  async function busy(btn, fn) {
    const all = $$(".btn.go", btn.closest(".exp"));
    all.forEach((b) => (b.disabled = true));
    try { await fn(); } catch (e) {
      const out = $(".res", btn.closest(".exp"));
      mark(out, false);
      out.innerHTML = notRecorded(e) ? `<span class="no">${esc(((window.LabGuide || {}).notices || {}).notRecorded || "")}</span>` :
        `<span class="no">실패</span> ${esc(e.message)} ${e.resp && e.resp.error ? esc(JSON.stringify(e.resp.error).slice(0, 300)) : ""}`;
    }
    finally { all.forEach((b) => (b.disabled = false)); }
  }
  $$(".exp").forEach((exp) => {
    const name = exp.dataset.exp;
    const out = $(".res", exp);
    // 누르기 전에 — 예측 한 줄. 누르면 결과 위에 남는다
    const guess = document.createElement("div");
    guess.className = "guess";
    guess.innerHTML = '<label><span class="guess-l">누르기 전에</span><input class="inp guess-in" placeholder="무엇이 어떻게 변할지 한 줄로 적습니다"></label>';
    out.parentNode.insertBefore(guess, out);
    const gin = $("input", guess);
    // 블로그 판: 저장 키에 랩 이름을 붙여 다른 랩의 같은 이름과 겹치지 않게 한다
    try { const saved = localStorage.getItem("lab:search:guess:" + name); if (saved) gin.value = saved; } catch (e) { /* 무시 */ }
    gin.addEventListener("change", () => { try { localStorage.setItem("lab:search:guess:" + name, gin.value); } catch (e) { /* 무시 */ } });
    $$(".btn.go", exp).forEach((btn) => btn.addEventListener("click", () => busy(btn, async () => {
      let params = {};
      try { params = JSON.parse(btn.dataset.params || "{}"); } catch (e) { params = {}; }
      mark(out, false);
      out.innerHTML = `<span class="k">실행하는 중...</span>`;
      const d = await post(`/exp/${name}`, params);
      if (d && d.job) {
        // 긴 실험 — 버튼을 다시 살리고(끄기 버튼을 눌러야 하니) 진행을 그린다. 그리는 중 오류는 삼킨다(화면이 바뀐 경우)
        $$(".btn.go", exp).forEach((b) => (b.disabled = false));
        const view = JOB_VIEWS[name];
        if (view) { try { await view(out, d, params, gin.value); } catch (e) { /* 다른 버튼이 화면을 바꿨다 */ } }
        else out.innerHTML = `<span class="k">작업 ${esc(d.job)}을 시작했으며 진행 상태는 개요 페이지의 상태 상자에서 확인합니다</span>`;
      } else { renderResult(out, d, gin.value); mark(out, !!d && !d.error); }
    })));
  });

})();

// ── 색인 구조 — 노드, 샤드 지도, 세그먼트, 별칭, 매핑 ──
(function anatomy() {
  "use strict";
  const { $, $$, esc, fmt, api, renderTable } = window.SL;
  if (!$("#an-nodes")) return;
  const segSel = $("#an-seg-index");
  let segIndex = null;
  // 블로그 판: 기록한 값을 그린 칸에만 data-lab-rec="1"을 달고(틀이 칸 바로 아래에 안내 줄을 둔다) 읽기에 실패하면 뗀다
  const mark = (el, on) => { if (!on) el.removeAttribute("data-lab-rec"); else el.setAttribute("data-lab-rec", "1"); };
  // 블로그 판: 기록에 없는 요청(409 lab_not_recorded)은 틀의 안내 글로, 그 밖의 실패는 받은 오류 글자 그대로 알린다
  const notRecorded = (e) => !!e && e.status === 409 && !!e.resp && e.resp.error === "lab_not_recorded";
  const notice = () => ((window.LabGuide || {}).notices || {}).notRecorded || "";
  // 블로그 판: 칸 하나의 읽기 요청(api 호출의 약속)을 기다린다. 답이 오면 그 칸에 기록 표시를 달고, 기록에 없는 요청이면 칸에 안내 글을 두고 표시를 뗀다
  const read = async (sel, request) => {
    const box = $(sel);
    try { const d = await request; mark(box, true); return d; }
    catch (e) { mark(box, false); if (notRecorded(e)) box.innerHTML = `<span class="no">${esc(notice())}</span>`; throw e; }
  };
  // 블로그 판: 기록 파일의 기록한 날을 틀이 맨 위 줄에 쓰는 꼴(「2026년 12월 9일」)로 만든다. 틀 함수가 없으면 기록한 날 글자 그대로다
  const recDay = () => { const rec = window.LabRec || {}; const sh = window.LabShell && window.LabShell.logic; return (sh && sh.recPageLineLab("{date}", rec)) || String(rec.at || ""); };
  async function nodes() {
    const rows = await read("#an-nodes", api("/cluster/_cat/nodes?format=json&h=name,node.role,master,heap.percent,heap.max,ram.percent,disk.used_percent,cpu,load_1m,uptime"));
    $("#an-nodes").innerHTML = renderTable({ cols: ["노드", "역할", "master", "힙 %", "힙 최대", "RAM %", "디스크 %", "CPU %", "load 1m", "가동 시간"],
      rows: rows.map((n) => [n.name, n["node.role"], n.master === "*" ? "지금 master" : "", n["heap.percent"], n["heap.max"], n["ram.percent"], n["disk.used_percent"], n.cpu, n.load_1m, n.uptime]) });
    return rows.map((n) => n.name);
  }
  async function shardmap(nodeNames) {
    const sh = await read("#an-shardmap", api("/cluster/_cat/shards/kw_*,shards_*,lab_*?format=json&h=index,shard,prirep,state,node,docs,store&s=index,shard,prirep"));
    const byNode = {};
    nodeNames.forEach((n) => (byNode[n] = []));
    const unassigned = [];
    sh.forEach((s) => { if (s.node && byNode[s.node]) byNode[s.node].push(s); else unassigned.push(s); });
    const card = (s) => `<span class="shd ${s.prirep === "r" ? "r" : ""} ${s.state !== "STARTED" ? "bad" : ""}" title="${esc(s.state)}"><b>${esc(s.index.replace(/^kw_(\d{8})_(\d{6})$/, "kw_…$2"))}</b>${s.shard}${s.prirep} ${fmt(s.docs)}건 ${esc(s.store || "")}</span>`;
    $("#an-shardmap").innerHTML = Object.entries(byNode).map(([n, list]) => `<div class="nodebox"><h4>${esc(n)}<span>샤드 ${list.length}</span></h4>${list.map(card).join("") || '<span class="k">없음</span>'}</div>`).join("") +
      (unassigned.length ? `<div class="nodebox"><h4>미배정<span>${unassigned.length}</span></h4>${unassigned.map(card).join("")}</div>` : "");
    const names = Array.from(new Set(sh.map((s) => s.index))).sort();
    if (segSel && names.length && segSel.options.length !== names.length) {
      const cur = segSel.value;
      segSel.innerHTML = names.map((n) => `<option ${n === cur ? "selected" : ""}>${esc(n)}</option>`).join("");
      if (!names.includes(cur)) {
        // 블로그 판: /state 가 아직 오지 않았을 수 있으므로 별칭 목록의 읽기 별칭 줄로 고른다
        const al = await api("/cluster/_cat/aliases?format=json&h=alias,index,is_write_index&s=alias").catch(() => []);
        const readIdx = (Array.isArray(al) ? al : []).filter((a) => a.alias === "kw_read").map((a) => a.index);
        segSel.value = names.includes(readIdx[0]) ? readIdx[0] : names[0];
      }
    }
  }
  async function segments() {
    const idx = segSel && segSel.value;
    if (!idx) return;
    segIndex = idx;
    const d = await read("#an-segments", api(`/cluster/${encodeURIComponent(idx)}/_segments`));
    const shards = ((d.indices || {})[idx] || {}).shards || {};
    const rows = [];
    let html = "";
    Object.entries(shards).sort().forEach(([sid, copies]) => copies.forEach((c) => {
      const segs = Object.entries(c.segments || {});
      const max = Math.max(1, ...segs.map(([, s]) => s.num_docs));
      html += `<div class="k">샤드 ${sid} ${c.routing.primary ? "primary" : "replica"} @ ${esc((c.routing.node || "").slice(0, 6))} — 세그먼트 ${segs.length}</div><div class="segs">${segs.map(([n, s]) => `<i class="${s.deleted_docs ? "del" : ""}" style="width:${Math.max(3, Math.round(300 * s.num_docs / max))}px" title="${esc(n)} ${fmt(s.num_docs)}건"></i>`).join("")}</div>`;
      segs.forEach(([n, s]) => rows.push([`${sid}${c.routing.primary ? "p" : "r"}`, n, fmt(s.num_docs), fmt(s.deleted_docs), fmt(Math.round(s.size_in_bytes / 1024)) + " KB", s.committed ? "예" : "아니오", s.search ? "예" : "아니오", s.version || ""]));
    }));
    $("#an-segments").innerHTML = html + renderTable({ cols: ["샤드", "세그먼트", "문서", "지움 표시", "크기", "commit", "검색 가능", "Lucene"], rows });
  }
  async function aliases() {
    const rows = await read("#an-aliases", api("/cluster/_cat/aliases?format=json&h=alias,index,is_write_index&s=alias"));
    $("#an-aliases").innerHTML = renderTable({ cols: ["별칭", "인덱스", "is_write_index"], rows: rows.map((r) => [r.alias, r.index, r.is_write_index]) }) || "";
  }
  async function mapping() {
    const m = await read("#an-mapping", api("/cluster/kw_read/_mapping"));
    $("#an-mapping").textContent = JSON.stringify(m, null, 2);
  }
  // 블로그 판: 읽기에 실패하면 단추 옆에 실패 이유를 찍고, 기록에 없는 요청이면 틀의 안내 글을 찍는다
  const fail = (e) => { $("#an-at").textContent = notRecorded(e) ? notice() : `읽기 실패 — ${e.message}`; };
  async function refresh() {
    try {
      const names = await nodes();
      await shardmap(names);
      await segments();
      await aliases();
      await mapping();
      $("#an-at").textContent = `기록한 날 ${recDay()}`;
    } catch (e) { fail(e); }
  }
  $("#an-refresh").addEventListener("click", refresh);
  if (segSel) segSel.addEventListener("change", () => { segments().catch(fail); });
  refresh();
  setInterval(() => { nodes().then(shardmap).catch(() => {}); if (segIndex) segments().catch(() => {}); aliases().catch(() => {}); }, 5000);
})();

// ── 질의 콘솔 — 프리셋 12개, 보내기, 응답 원문 ──
(function consolePage() {
  "use strict";
  const { $, esc, api, post } = window.SL;
  if (!$("#cs-send")) return;
  const method = $("#cs-method"), path = $("#cs-path"), body = $("#cs-body"), out = $("#cs-out"), meta = $("#cs-meta");
  // 블로그 판: 기록에 없는 요청(409 lab_not_recorded)은 상태 코드를 찍지 않고 응답 칸에 틀의 안내 글을 둔다
  const notRecorded = (e) => !!e && e.status === 409 && !!e.resp && e.resp.error === "lab_not_recorded";
  const J = (o) => JSON.stringify(o, null, 2);
  const PRESETS = [
    { key: "match", label: "match", method: "GET", path: "kw_read/_search", body: () => J({ size: 5, query: { match: { title: "와이드 청바지" } }, _source: ["title", "req_cnt", "group_cnt"] }) },
    { key: "term_raw", label: "term raw", method: "GET", path: "kw_read/_search", body: async () => { const r = await post("/search", { q: "청바지", mode: "bm25", k: 1 }); const t = r.hits[0] ? r.hits[0].title : "온 슬림 청바지"; return J({ size: 3, query: { term: { "title.raw": t } }, _source: ["title"] }); } },
    { key: "bool_filter", label: "bool filter", method: "GET", path: "kw_read/_search", body: () => J({ size: 5, query: { bool: { must: [{ match: { title: "청바지" } }], filter: [{ term: { status: "active" } }, { range: { price: { gte: 10000, lte: 90000 } } }] } }, _source: ["title", "price", "status"] }) },
    { key: "knn", label: "knn", method: "GET", path: "kw_read/_search", body: async () => { const e = await post("/encode", { q: "캠핑용 데스크" }); return J({ knn: { field: "emb", query_vector: e.vector, k: 5, num_candidates: 50 }, _source: ["title"] }); } },
    { key: "rrf", label: "rrf retriever (403)", method: "GET", path: "kw_read/_search", body: async () => { const e = await post("/encode", { q: "청바지" }); return J({ retriever: { rrf: { retrievers: [{ standard: { query: { match: { title: "청바지" } } } }, { knn: { field: "emb", query_vector: e.vector, k: 10, num_candidates: 50 } }], rank_window_size: 50, rank_constant: 60 } }, size: 5, _source: ["title"] }); } },
    { key: "explain", label: "explain", method: "GET", path: null, body: async () => { const r = await post("/search", { q: "와이드 청바지", mode: "bm25", k: 1 }); const id = r.hits[0] ? r.hits[0].id : "kw-000001"; path.value = `kw_read/_explain/${id}`; return J({ query: { match: { title: "와이드 청바지" } } }); } },
    { key: "analyze", label: "analyze", method: "GET", path: "kw_read/_analyze", body: () => J({ analyzer: "ko_search", text: "와이드 청바지 아이폰케이스 데님팬츠 노트북" }) },
    { key: "termvectors", label: "termvectors", method: "GET", path: null, body: async () => { const r = await post("/search", { q: "청바지", mode: "bm25", k: 1 }); const id = r.hits[0] ? r.hits[0].id : "kw-000001"; path.value = `kw_read/_termvectors/${id}?fields=title&term_statistics=true`; return ""; } },
    { key: "aggs", label: "aggs", method: "GET", path: "kw_read/_search", body: () => J({ size: 0, query: { term: { status: "active" } }, aggs: { brands: { terms: { field: "brand", size: 5 } }, price: { stats: { field: "price" } } } }) },
    { key: "cat", label: "cat indices", method: "GET", path: "_cat/indices/kw_*,shards_*?v&h=index,health,pri,rep,docs.count,store.size,segments.count&s=index", body: () => "" },
    { key: "shards", label: "search shards", method: "GET", path: "kw_read/_search_shards?routing=패션의류", body: () => "" },
    { key: "profile", label: "profile", method: "GET", path: "kw_read/_search", body: () => J({ size: 3, profile: true, query: { match: { title: "청바지" } }, _source: ["title"] }) },
  ];
  const box = $("#cs-presets");
  PRESETS.forEach((p) => {
    const b = document.createElement("button");
    b.className = "btn small"; b.type = "button"; b.textContent = p.label;
    b.addEventListener("click", async () => { method.value = p.method; if (p.path !== null) path.value = p.path; body.value = "채우는 중..."; try { body.value = await p.body(); } catch (e) { body.value = `/* 프리셋을 채우지 못했습니다: ${e.message} */`; } });
    box.appendChild(b);
  });
  async function send() {
    let b = body.value.trim();
    let parsed = null;
    if (b) { try { parsed = JSON.parse(b); } catch (e) { meta.innerHTML = `<span class="st-bad">본문이 JSON이 아닙니다 — ${esc(e.message)}</span>`; return; } }
    meta.textContent = "보내는 중...";
    out.removeAttribute("data-lab-rec");
    try {
      const r = await api("/console", { method: "POST", body: JSON.stringify({ method: method.value, path: path.value.trim(), body: parsed }) });
      meta.innerHTML = `<span class="${r.status < 400 ? "st-ok" : "st-bad"}">${r.status}</span> ${r.ms} ms`;
      out.textContent = typeof r.body === "string" ? r.body : JSON.stringify(r.body, null, 2);
      out.setAttribute("data-lab-rec", "1");   // 블로그 판: 상태 코드, 걸린 시간, 응답 본문은 원본 랩에서 기록한 값이다
    } catch (e) {
      if (notRecorded(e)) { meta.textContent = ""; out.textContent = ((window.LabGuide || {}).notices || {}).notRecorded || ""; return; }
      const r = e.resp || {};
      meta.innerHTML = `<span class="st-bad">${e.status || "?"}</span>`;
      out.textContent = typeof r === "string" ? r : JSON.stringify(r, null, 2);
    }
  }
  $("#cs-send").addEventListener("click", send);
  body.addEventListener("keydown", (ev) => { if ((ev.metaKey || ev.ctrlKey) && ev.key === "Enter") send(); });
})();

// ── 색인 교체 — 새벽 배치, 별칭, 부하 그래프, 바로 bulk, 쓰기와 읽기 분리 ──
(function swapPage() {
  "use strict";
  const { $, esc, fmt, api, post, renderTable, chart, sleep, drawIndices } = window.SL;
  if (!$("#sw-build")) return;
  // 블로그 판: 기록한 값을 그린 칸에만 data-lab-rec="1"을 달고(틀이 칸 바로 아래에 안내 줄을 둔다) 없거나 실패하면 뗀다
  const mark = (el, on) => { if (!el) return; if (!on) el.removeAttribute("data-lab-rec"); else el.setAttribute("data-lab-rec", "1"); };
  // 블로그 판: 기록에 없는 요청(409 lab_not_recorded)은 틀의 안내 글로, 그 밖의 실패는 받은 오류 글자 그대로 알린다
  const failNote = (e) => (e && e.status === 409 && e.resp && e.resp.error === "lab_not_recorded" ? ((window.LabGuide || {}).notices || {}).notRecorded || "" : e && e.resp && e.resp.error ? e.resp.error : (e && e.message) || "");
  // 블로그 판: 숫자 칸은 기록한 요청의 값(페이지에 처음부터 적힌 값)으로 채워 두고 끈다. 안내 글은 틀이 붙인다(offOrigin)
  ["#sw-qps", "#sw-live-n", "#sw-per-sec", "#sw-every"].forEach((sel) => { const n = $(sel); n.value = n.defaultValue; n.disabled = true; n.setAttribute("aria-disabled", "true"); n.setAttribute("data-lab-origin", ""); });
  // 블로그 판: 인덱스 표를 다시 그린 뒤 표가 그려졌을 때만 기록 표시를 단다
  const drawIdx = async () => { await drawIndices("idx-table"); const box = $("#idx-table"); mark(box, !!box.querySelector("table")); };
  const STEP_KO = { create: "새 인덱스 생성", embed: "임베딩", bulk: "bulk", refresh: "refresh, 레플리카", forcemerge: "force merge", swap: "별칭 교체", prune: "옛 인덱스 정리", ensure_live: "쓰기 인덱스 확인" };
  async function status() {
    try {
      const s = await api("/indexer/status");
      const j = s.job;
      const box = $("#sw-progress");
      if (j) {
        const pct = Math.round((j.progress || 0) * 100);
        box.innerHTML = `<div class="pbar"><i style="width:${pct}%"></i></div><p class="k">${esc(j.name)} — ${j.state === "running" ? `${pct}% ${esc(j.step)}` : j.state === "done" ? "끝" : "실패 " + esc(j.error || "")} (시작 ${esc(j.started)})</p>` +
          renderTable({ cols: ["단계", "뜻", "ms"], rows: j.steps.map((x) => [x.name, STEP_KO[x.name] || "", fmt(Math.round(x.ms))]) }) +
          (j.result && j.result.index ? `<p class="k">만든 인덱스 <code>${esc(j.result.index)}</code>${j.result.bulk ? `, bulk ${fmt(j.result.bulk.n)}건 오류 ${j.result.bulk.errors}` : ""}${j.result.pruned && j.result.pruned.length ? `, 지운 인덱스 ${j.result.pruned.join(", ")}` : ""}</p>` : "");
      }
      mark(box, !!j);   // 블로그 판: 진행 막대와 단계표는 원본 랩에서 기록한 값이다
      $("#sw-history").innerHTML = s.history && s.history.length ? renderTable({ cols: ["작업", "상태", "시작", "총 ms", "결과"], rows: s.history.map((h) => [h.name, h.state, h.started, fmt(Math.round(h.steps.reduce((a, x) => a + x.ms, 0))), h.result && h.result.index ? h.result.index : h.error || ""]) }) : `<span class="k">없음</span>`;
      const st = s.stream || {}, cy = s.cycle || {};
      mark($("#sw-history"), !!(s.history && s.history.length));
      mark($("#sw-stream").closest(".sgrid"), true);
      $("#sw-stream").textContent = st.running ? `켜짐 ${st.per_sec}/s` : "꺼짐";
      $("#sw-stream-sub").textContent = `쓴 문서 ${fmt(st.written || 0)}, 새 문서 ${fmt(st.new_docs || 0)}${st.error ? " — " + st.error : ""}`;
      $("#sw-cycle").textContent = cy.running ? `켜짐 ${cy.every_s}초마다` : "꺼짐";
      // 블로그 판: 「다음 N초 뒤」는 지금 시각과 빼서 구하는 값이라 기록한 화면에서는 두지 않는다
      $("#sw-cycle-sub").textContent = `실행 횟수 ${cy.runs || 0}${cy.forcemerge ? ", force merge 포함" : ""}`;
      const last = cy.last;
      $("#sw-cycle-last").innerHTML = last ? (last.error ? `<p class="rnote bad">마지막 주기 실패 — ${esc(last.error)}</p>` :
        renderTable({ title: `마지막 주기 ${last.at} — 새 인덱스 ${last.index}, 델타 ${fmt((last.reindex || {}).total)}건 (새 ${fmt((last.reindex || {}).created)}, 갱신 ${fmt((last.reindex || {}).updated)}), 총 ${last.total_ms} ms`, cols: ["단계", "ms"], rows: last.steps.map((x) => [x.name, x.ms]) })) : "";
      mark($("#sw-cycle-last"), !!last && !last.error);
      return j;
    } catch (e) { return null; }
  }
  $("#sw-build").addEventListener("click", async () => {
    $("#sw-build-msg").textContent = "시작하는 중...";
    try { await post("/indexer/build", { forcemerge: $("#sw-merge").checked }); $("#sw-build-msg").textContent = "실행 중이며 진행 상황은 아래 표에 나옵니다"; }
    catch (e) { $("#sw-build-msg").textContent = failNote(e); }
  });
  $("#sw-rollback").addEventListener("click", async () => {
    try { const r = await post("/indexer/alias/rollback"); $("#sw-rollback-msg").textContent = `kw_read: ${r.from.join(", ")} → ${r.to} (${r.ms} ms)`; drawIdx(); }
    catch (e) { $("#sw-rollback-msg").textContent = failNote(e); }
  });
  $("#sw-live").addEventListener("click", async () => {
    try { await post("/indexer/live-bulk", { n: Number($("#sw-live-n").value) }); $("#sw-live-msg").textContent = "넣는 동안 위 그래프와 진행표를 봅니다"; }
    catch (e) { $("#sw-live-msg").textContent = failNote(e); }
  });
  $("#sw-load-start").addEventListener("click", async () => {
    try { const r = await post("/load/start", { qps: Number($("#sw-qps").value) }); $("#sw-load-msg").textContent = `켜짐 ${r.qps}/s`; }
    catch (e) { $("#sw-load-msg").textContent = failNote(e); }
  });
  $("#sw-load-stop").addEventListener("click", async () => {
    try { await post("/load/stop"); $("#sw-load-msg").textContent = "껐습니다"; }
    catch (e) { $("#sw-load-msg").textContent = failNote(e); }
  });
  // 블로그 판: 표시선의 이름은 「표시」이고 시각을 붙이지 않는다(기록한 표시선이 시각 없이 「표시」다)
  $("#sw-mark").addEventListener("click", async () => {
    try { await post("/load/mark", { label: "표시" }); }
    catch (e) { $("#sw-load-msg").textContent = failNote(e); }
  });
  // 블로그 판: 기록에 없는 순서로 누르면 단추 줄 끝의 칸에 안내를 알린다
  $("#sw-split-start").addEventListener("click", async () => {
    $("#sw-split-msg").textContent = "";
    try {
      await post("/indexer/stream/start", { per_sec: Number($("#sw-per-sec").value) });
      await post("/indexer/cycle/start", { every_s: Number($("#sw-every").value), forcemerge: $("#sw-cycle-merge").checked });
    } catch (e) { $("#sw-split-msg").textContent = failNote(e); }
    status();
  });
  $("#sw-split-stop").addEventListener("click", async () => {
    $("#sw-split-msg").textContent = "";
    try { await post("/indexer/stream/stop"); await post("/indexer/cycle/stop"); } catch (e) { $("#sw-split-msg").textContent = failNote(e); }
    status();
  });
  $("#sw-cycle-once").addEventListener("click", async () => {
    $("#sw-split-msg").textContent = "";
    mark($("#sw-cycle-last"), false);
    $("#sw-cycle-last").innerHTML = `<span class="k">주기를 한 번 실행하는 중...</span>`;
    try { await post("/indexer/cycle/once", { forcemerge: $("#sw-cycle-merge").checked }); } catch (e) { $("#sw-split-msg").textContent = failNote(e); }
    status(); drawIdx();
  });
  async function drawChart() {
    try { const d = await api("/load/series?since=600"); chart($("#sw-chart"), d.series, d.marks); mark($("#sw-chart"), !!(d.series && d.series.length)); if (d.running) $("#sw-load-msg").textContent = `켜짐 ${d.qps}/s — p99 ${d.stats.p99} ms, p50 ${d.stats.p50} ms, 초당 ${d.stats.observed_qps}`; }
    catch (e) { /* 다음 틱에 */ }
  }
  status(); drawChart(); drawIdx();
  setInterval(status, 2000); setInterval(drawChart, 2000);
})();

// ── 후보군 추출 — 깔때기, 세 경로, 피처, 컷, 점수 ──
(function retrievalPage() {
  "use strict";
  const { $, esc, fmt, api, post, renderTable } = window.SL;
  if (!$("#rt-go")) return;
  let truth = new Set();
  // 블로그 판: 기록한 값을 그린 칸에만 data-lab-rec="1"을 달고(틀이 칸 바로 아래에 안내 줄을 둔다) 불러오는 중이거나 실패하면 뗀다
  const mark = (el, on) => { if (!on) el.removeAttribute("data-lab-rec"); else el.setAttribute("data-lab-rec", "1"); };
  // 블로그 판: 기록에 없는 질의(409 lab_not_recorded)는 틀의 안내 글로, 그 밖의 실패는 받은 오류 글자 그대로 알린다
  const failNote = (e) => (e && e.status === 409 && e.resp && e.resp.error === "lab_not_recorded" ? ((window.LabGuide || {}).notices || {}).notRecorded || "" : (e && e.message) || "");
  // 블로그 판: 컷 계산이 답하지 못하면 단계표 자리에 안내를 찍고 상자와 표를 비운다
  const recutFail = (e) => { ["f-bm25", "f-knn", "f-rrf", "f-cut", "f-final"].forEach((id) => { $("#" + id).textContent = "-"; }); $("#rt-stages").innerHTML = `<span class="no">${esc(failNote(e))}</span>`; mark($("#rt-stages"), false); $("#rt-final").innerHTML = ""; $("#rt-cands").innerHTML = ""; $("#rt-dsl").textContent = ""; };
  let lastQ = null;
  const KIND_KO = { exact: "정확 제목", typo: "오타", meaning: "뜻", broad: "넓은 범주" };
  api("/examples").then((ex) => {
    const box = $("#rt-examples");
    Object.entries(ex).forEach(([kind, list]) => list.slice(0, 3).forEach((x, i) => {
      const b = document.createElement("button");
      b.className = "btn small"; b.type = "button"; b.textContent = `${KIND_KO[kind]} ${i + 1}`; b.title = x.q;
      b.addEventListener("click", () => { $("#rt-q").value = x.q; truth = new Set(x.truth); $("#rt-msg").textContent = x.original ? `원래 제목 「${x.original}」` : `정답 ${x.truth.length}건`; go(); });
      box.appendChild(b);
    }));
  }).catch(() => {});
  function col(title, hits, sub) {
    return `<div class="col"><h4>${esc(title)} <span class="k">${esc(sub || "")}</span></h4><ol>${hits.map((h) => `<li class="${truth.has(h.id) ? "hit" : ""}">${esc(h.title)}${h.score !== undefined ? ` <span class="k">${typeof h.score === "number" ? h.score.toFixed(3) : esc(h.score)}</span>` : ""}</li>`).join("") || "<li>(0건)</li>"}</ol></div>`;
  }
  async function go() {
    const q = $("#rt-q").value.trim();
    if (!q) return;
    if (q !== lastQ) { if (!Array.from(truth).length || lastQ !== null) { /* 예시가 아니면 정답 모름 */ } }
    lastQ = q;
    $("#rt-three").innerHTML = `<span class="k">찾는 중...</span>`;
    mark($("#rt-three"), false);
    let b, k, h;
    try { [b, k, h] = await Promise.all([post("/search", { q, mode: "bm25", k: 5 }), post("/search", { q, mode: "knn", k: 5 }), post("/search", { q, mode: "hybrid", k: 5 })]); }
    catch (e) { $("#rt-three").innerHTML = `<span class="no">${esc(failNote(e))}</span>`; recutFail(e); return; }
    $("#rt-three").innerHTML = col("BM25 (title, ko_search)", b.hits, `${fmt(b.total_bm25)}건, ${b.took_ms.bm25} ms`) + col("kNN (emb, HNSW)", k.hits, `인코딩 ${k.took_ms.encode} ms + ${k.took_ms.knn} ms`) + col("RRF (두 순위를 합침)", h.hits, `후보 ${h.fused_total}, k=${h.rrf_k}`);
    mark($("#rt-three"), true);   // 블로그 판: 세 경로의 5건과 그 ms 는 원본 랩에서 기록한 값이다
    await recut();
  }
  async function recut() {
    const q = $("#rt-q").value.trim();
    const cut = Number($("#rt-cut").value);
    let r;
    try { r = await post("/candidates", { q, group_cnt_cut: cut, require_active: $("#rt-active").checked, top: 10 }); }
    catch (e) { recutFail(e); return; }
    const st = Object.fromEntries(r.stages.map((s) => [s.name, s]));
    const state = window.SL.state() || {};
    $("#f-docs").textContent = fmt(state.docs); $("#f-bm25").textContent = fmt(st.bm25.out); $("#f-knn").textContent = fmt(st.knn.out); $("#f-rrf").textContent = fmt(st.rrf.out);
    $("#f-cut").textContent = fmt(st.cut.out); $("#f-cut-m").textContent = `group_cnt ≥ ${cut}${st.cut.require_active ? ", active" : ""}`; $("#f-final").textContent = fmt(st.score.out);
    $("#rt-stages").innerHTML = renderTable({ title: `단계별 — 전체 ${r.total_ms} ms`, cols: ["단계", "들어온 수", "나간 수", "ms"], rows: r.stages.map((s) => [s.name, s.in, s.out, s.ms]) });
    mark($("#rt-stages"), true);   // 블로그 판: 단계표의 ms 와 전체 ms 는 원본 랩에서 컷 11로 한 번 기록한 값이다. 들어온 수와 나간 수만 컷에 따라 다시 계산한다
    $("#rt-final").innerHTML = renderTable({ title: "최종 10개 — 점수와 항 6개", cols: ["#", "제목", "점수", "BM25 순위", "kNN 순위", "rrf", "req", "group", "bid", "cf", "bm25"],
      rows: r.final.map((d, i) => [i + 1, d.title, d.score, d.rank_bm25 || "-", d.rank_knn || "-", d.terms.rrf, d.terms.log_req_cnt, d.terms.log_group_cnt, d.terms.log_median_bid, d.terms.click_factor, d.terms.bm25_norm]) });
    $("#rt-cands").innerHTML = renderTable({ title: `컷을 통과한 후보 ${st.cut.out}개 중 앞 20개 — 문서에 미리 넣어 둔 피처`, cols: ["제목", "group_cnt", "req_cnt", "median_bid", "click_factor", "status", "rrf", "BM25 순위", "kNN 순위"],
      rows: r.candidates.slice(0, 20).map((d) => [d.title, d.group_cnt, fmt(d.req_cnt), d.median_bid, d.click_factor, d.status, d.rrf, d.rank_bm25 || "-", d.rank_knn || "-"]) }) +
      (r.dropped.length ? renderTable({ title: `컷에서 빠진 후보 ${r.dropped.length}개 중 앞 10개`, cols: ["제목", "group_cnt", "status"], rows: r.dropped.slice(0, 10).map((d) => [d.title, d.group_cnt, d.status]) }) : "");
    $("#rt-dsl").textContent = JSON.stringify(r.dsl, null, 2);
  }
  // 블로그 판: 질의 칸은 읽기 전용이라 늘 기록한 질의가 들어 있다. 찾기는 그 질의로 다시 검색하고 정답 칠하기와 정답 건수 줄은 그대로 둔다. Enter 처리는 두지 않는다
  $("#rt-go").addEventListener("click", () => { go(); });
  $("#rt-cut").addEventListener("input", () => { $("#rt-cut-v").textContent = $("#rt-cut").value; });
  $("#rt-recut").addEventListener("click", recut);
  api("/ctl").then((c) => { $("#rt-cut").value = c.group_cnt_cut; $("#rt-cut-v").textContent = c.group_cnt_cut; go(); }).catch(() => go());
})();

// ── 긴 실험 3개의 전용 그리기 — 15 직접 갱신과 인덱스 교체, 17 쓰기와 읽기 분리, 24 모델 교체 순서 ──
(function jobViews() {
  "use strict";
  const { $, esc, fmt, api, post, renderTable, chart, sleep, jobViews } = window.SL;
  // 블로그 판: 기록한 값을 그린 결과 칸에만 data-lab-rec="1"을 달고(틀이 칸 바로 아래에 안내 줄을 둔다) 없으면 뗀다
  const mark = (el, on) => { if (!on) el.removeAttribute("data-lab-rec"); else el.setAttribute("data-lab-rec", "1"); };
  const svgEl = () => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("class", "chart"); s.setAttribute("viewBox", "0 0 1000 220"); s.setAttribute("preserveAspectRatio", "none"); return s; };
  const legend = `<div class="chart-leg"><span><i></i>p99</span><span><i class="p50"></i>p50</span><span><i class="err"></i>오류</span><span><i class="mk"></i>표시선</span></div>`;
  // 블로그 판: 기록한 시계열은 frame 마다 그 frame 까지 찍힌 점만 그린다. d.upto 는 frame 마다 끝나는 시각이고 k 는 frame 번호다(끝을 넘으면 마지막 frame). 점이 있으면 결과 칸에 기록 표시를 단다
  async function drawSeries(svg, since, k) {
    try {
      const d = await api(`/load/series?since=${since}`);
      let s = d.series, m = d.marks;
      if (Array.isArray(d.upto) && d.upto.length) { const cut = d.upto[Math.min(k || 0, d.upto.length - 1)]; s = s.filter((p) => p.t <= cut); m = m.filter((x) => x.t <= cut); }
      chart(svg, s, m, { since });
      if (svg.parentNode) mark(svg.parentNode, s.length > 0);
      return d;
    } catch (e) { return null; }
  }

  jobViews.live_vs_swap = async (out, first, params, guess) => {
    out.innerHTML = (guess ? `<div class="guess-said">내 예측: ${esc(guess)}</div>` : "") + `<p class="k" id="lvs-msg">${first.already ? "이미 실행 중입니다. 이어서 봅니다" : "시작했습니다"}. 부하 50/s를 켜고 10초 뒤에 (가)를 시작한 다음 쉬었다가 (나)를 시작하며 원본 랩에서는 실험이 끝나기까지 1분 10초쯤 걸립니다. 이 페이지에서는 그 진행을 줄여서 보여 줍니다</p>`;
    const svg = svgEl(); out.appendChild(svg); out.insertAdjacentHTML("beforeend", legend + `<div id="lvs-steps"></div>`);
    const msg = $("#lvs-msg", out), stepsEl = $("#lvs-steps", out);
    let k = 0;
    while (out.contains(svg)) {
      await drawSeries(svg, 240, k++);
      const j = await api("/exp/status/live_vs_swap");
      stepsEl.innerHTML = j.steps && j.steps.length ? renderTable({ cols: ["단계", "걸린 초", "세부"], rows: j.steps.map((s) => [s.name, (s.ms / 1000).toFixed(1), typeof s.detail === "object" && s.detail && !Array.isArray(s.detail) ? `bulk ${fmt(s.detail.n)}건, 오류 ${s.detail.errors}` : Array.isArray(s.detail) ? s.detail.map((x) => `${x[0]} ${Math.round(x[1])}ms`).join(", ") : ""]) }) : "";
      if (j.state === "running") { msg.textContent = `실행 중입니다. 표시선이 찍힐 때마다 그 이름을 보고 무엇이 시작됐는지 확인합니다`; await sleep(3000); continue; }
      if (j.state === "failed") { msg.innerHTML = `<span class="no">실패</span> ${esc(j.error)}`; break; }
      // 블로그 판: 끝(done)이 아닌 상태(처음 화면으로 되돌린 뒤의 none 등)를 받으면 결과 칸과 기록 표시를 비우고 멈춘다
      if (j.state !== "done") { out.innerHTML = ""; mark(out, false); break; }
      const r = j.result || {};
      msg.textContent = "끝났습니다. 부하는 껐습니다";
      await drawSeries(svg, 240, Infinity);
      const worse = (r.b_p99_avg || 0) > (r.a_p99_avg || 0);
      // 「두 방식 나란히 (force merge 없이)」는 forcemerge: false를 보내고 (나)에 forcemerge 단계가 없다. 설명 줄도 그 버튼에 맞춘다
      const fm = !params || params.forcemerge !== false;
      stepsEl.innerHTML += renderTable({ title: "구간별 p99 (ms)", cols: ["구간", "걸린 초", "p99 평균", "p99 최대"], rows: [
        ["(0) 부하만", "", r.base_p99_avg, ""], ["(가) 운영 인덱스에 바로 bulk", r.a_seconds, r.a_p99_avg, r.a_p99_max], ["(나) 새 인덱스 + 교체 전체", r.b_seconds, r.b_p99_avg, r.b_p99_max], ["끝난 뒤", "", r.after_p99_avg, ""]] }) +
        renderTable({ title: "(나) 단계별 p99", cols: ["단계", "걸린 초", "p99 평균", "p99 최대"], rows: (r.phases || []).map((p) => [p[0], p[1], p[2], p[3]]) }) +
        `<p class="rnote">${worse ? `이 랩은 노드가 2대뿐이라 ${fm ? "3만 건 전체를 다시 넣고 force merge 하는 데" : "3만 건 전체를 다시 넣는 데"} 드는 CPU를 검색과 같은 노드가 나눠 쓰므로, 이번에는 (나) 새 인덱스를 만드는 구간에서 p99 평균이 (가)보다 높게 나왔습니다. 그렇다고 결과가 교체 순간 한 번에 바뀌고 별칭으로 되돌릴 수 있다는 (나)의 장점이 사라지지는 않으며, 실무에서는 새 인덱스를 밤에 만들거나 다른 노드에서 만듭니다.` : "이번에는 (가) 운영 인덱스에 바로 넣는 구간에서 p99 평균이 (나)보다 높게 나왔습니다. 같은 id로 다시 넣으면 옛 문서를 지우고 새 문서를 넣게 되어 세그먼트가 새로 생기고 머지가 도는데, (가)에서는 이 일이 검색이 읽는 인덱스에서 일어나 읽기가 느려졌고, (나)에서는 같은 일이 아직 검색에 쓰이지 않는 새 인덱스에서 일어나므로 읽기 인덱스가 덜 흔들렸습니다."} 위의 (나) 단계별 표에서 ${fm ? "bulk와 forcemerge 구간" : "bulk 구간"}의 p99를 봅니다. 피처가 바뀌는 동안 (가)에서는 바뀐 문서와 안 바뀐 문서가 섞인 중간 상태로 점수 순서가 나오고 (나)에서는 교체 순간 한 번에 바뀌는데, 이 실험은 p99만 측정하므로 이 차이는 표에 나오지 않습니다.</p>`;
      break;
    }
  };

  jobViews.write_read_split = async (out, first, params, guess) => {
    if (first.state === "stopped") { out.innerHTML = `<p class="k">껐습니다. 쓴 문서 ${fmt((first.stream || {}).written || 0)}건, 주기 ${fmt((first.cycle || {}).runs || 0)}번 실행. 부하 생성기도 껐습니다</p>`; mark(out, true); return; }
    out.innerHTML = (guess ? `<div class="guess-said">내 예측: ${esc(guess)}</div>` : "") + `<p class="k" id="wrs-msg">켰습니다. 쓰기 ${params.per_sec || 20}/s, 주기 ${params.every_s || 60}초, 부하 ${params.qps || 30}/s. 원본 랩에서는 「끄기」를 누를 때까지 계속 실행합니다</p>`;
    const svg = svgEl(); out.appendChild(svg); out.insertAdjacentHTML("beforeend", legend + `<div class="sgrid"><div class="sbox b"><span class="lbl">쓰기 흐름</span><div class="val small" id="wrs-stream">-</div><p class="sub" id="wrs-stream-sub"></p></div><div class="sbox a"><span class="lbl">읽기 교체 주기</span><div class="val small" id="wrs-cycle">-</div><p class="sub" id="wrs-cycle-sub"></p></div></div><div id="wrs-last"></div>`);
    for (let i = 0; i < 400; i++) {
      if (!out.contains(svg)) break;   // 「끄기」가 화면을 바꿨다
      const ser = await drawSeries(svg, 300, i);
      try {
        const [st, cy] = await Promise.all([api("/indexer/stream"), api("/indexer/cycle")]);
        $("#wrs-stream", out).textContent = st.running ? `켜짐 ${st.per_sec}/s` : "꺼짐";
        $("#wrs-stream-sub", out).textContent = `쓴 문서 ${fmt(st.written)}, 새 문서 ${fmt(st.new_docs)}, 쓰기 인덱스 ${st.write_index}에 대기 ${fmt(st.pending)}건`;
        $("#wrs-cycle", out).textContent = cy.running ? `켜짐 ${cy.every_s}초마다` : "꺼짐";
        $("#wrs-cycle-sub", out).textContent = `실행 횟수 ${cy.runs}`;
        if (cy.last && !cy.last.error) $("#wrs-last", out).innerHTML = renderTable({ title: `마지막 주기 ${cy.last.at} — 델타 ${fmt(cy.last.reindex.total)}건, 총 ${cy.last.total_ms} ms`, cols: ["단계", "ms"], rows: cy.last.steps.map((x) => [x.name, x.ms]) });
        if (!st.running && !cy.running) { $("#wrs-msg", out).textContent = "꺼져 있습니다"; break; }
      } catch (e) { /* 다음 틱 */ }
      // 블로그 판: 기록한 frame 을 모두 보여 주면 멈춘다(원본 랩에서는 「끄기」를 누를 때까지 돈다). 기록한 시계열이 없으면 바로 멈춘다
      if (!ser || !Array.isArray(ser.upto) || i >= ser.upto.length - 1) break;
      await sleep(2000);
    }
  };

  jobViews.model_rollout = async (out, first, params, guess) => {
    out.innerHTML = (guess ? `<div class="guess-said">내 예측: ${esc(guess)}</div>` : "") + `<p class="k" id="mr-msg">${params.order === "wrong" ? "틀린 순서" : "맞는 순서"}로 시작했으며 끝나기까지 20초쯤 걸립니다</p><div id="mr-steps"></div>`;
    const msg = $("#mr-msg", out), stepsEl = $("#mr-steps", out);
    let waits = 0;
    while (out.contains(stepsEl)) {
      const s = await api("/indexer/status");
      const j = s.job || {};
      // 블로그 판: 기록한 진행이 아니면(처음 화면으로 되돌린 뒤 등) 몇 번 기다린 뒤 멈추고, 멈출 때 결과 칸과 기록 표시를 비운다
      if (j.name !== "rollout") { if (++waits > 5) { out.innerHTML = ""; mark(out, false); break; } await sleep(2000); continue; }
      stepsEl.innerHTML = renderTable({ cols: ["단계", "ms", "recall@10"], rows: j.steps.map((x) => [x.name, x.ms ? fmt(Math.round(x.ms)) : "", x.recall10 !== undefined ? x.recall10 : ""]) });
      mark(out, true);
      if (j.state === "running") { msg.textContent = `실행 중입니다. 지금 단계 ${esc(j.step)}, ${Math.round((j.progress || 0) * 100)}%`; await sleep(2000); continue; }
      if (j.state === "failed") { msg.innerHTML = `<span class="no">실패</span> ${esc(j.error)}`; break; }
      const r = j.result || {};
      msg.textContent = `끝났습니다. ${r.from} → ${r.to}`;
      const rows = [["처음", r.recall_before]];
      if (r.recall_after_wrong_switch !== undefined) rows.push(["인코더만 바꾼 뒤 (인덱스는 옛 버전)", r.recall_after_wrong_switch]);
      rows.push(["교체 뒤", r.recall_after]);
      stepsEl.innerHTML += renderTable({ title: "recall@10 — 뜻 질의와 오타 질의 20개", cols: ["시점", "recall@10"], rows }) +
        `<p class="rnote">${r.order === "wrong" ? `질의 인코더를 먼저 바꾸자 새 인코더의 질의 벡터와 옛 인덱스의 문서 벡터가 서로 다른 좌표계에 놓였습니다. kNN은 가장 가까운 k건을 늘 돌려주기 때문에 결과가 비지는 않았지만 엉뚱한 문서가 나와 정답 문서를 찾지 못했고, recall@10이 ${r.recall_before}에서 ${r.recall_after_wrong_switch}로 떨어졌다가 새 인덱스로 교체한 뒤에야 ${r.recall_after}로 돌아왔습니다. 검색이 정답을 찾지 못한 장애 시간은 인코더를 바꾼 때부터 교체할 때까지입니다.` : `새 인덱스를 먼저 다 만든 뒤 별칭과 인코더를 연달아 바꿨으므로 recall@10이 처음 ${r.recall_before}, 교체 뒤 ${r.recall_after}로 그대로입니다. 질의 인코더 설정이 auto이면 인코더가 읽기 인덱스의 _meta에 적힌 모델 버전을 따르므로 별칭이 새 인덱스로 넘어가는 순간 인코더도 함께 바뀝니다.`}</p>`;
      break;
    }
  };
})();

// ── 후보군 추출 페이지 — ES 질의의 ms를 CPU와 기다림으로 나눠 보기 ──
(function retrievalLatency() {
  "use strict";
  const { $, esc, api, post, renderTable } = window.SL;
  const go = $("#rt-lat-go");
  if (!go) return;
  const pct = (v, q) => { const s = v.slice().sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : 0; };
  const f = (x) => (x < 1 ? `${Math.round(x * 1000)} µs` : `${x.toFixed(2)} ms`);
  go.addEventListener("click", async () => {
    const msg = $("#rt-lat-msg"), out = $("#rt-lat-out");
    out.removeAttribute("data-lab-rec");
    // 블로그 판: 요청을 보내거나 브라우저 시계로 재지 않고 원본 랩에서 기록한 값(LabRec.series("rt.lat"))을 읽는다.
    // rows 한 줄은 [브라우저에서 잰 전체, 인코딩, BM25 왕복, kNN 왕복, BM25 took, kNN took]이고 cand 는 RRF, 컷, 점수의 합 10개, profile 은 샤드별 시간이다
    const rec = window.LabRec ? window.LabRec.series("rt.lat") : null;
    if (!rec || !Array.isArray(rec.rows) || !rec.rows.length || !Array.isArray(rec.q) || !Array.isArray(rec.cand) || !rec.profile) {
      out.innerHTML = `<span class="no">${esc(((window.LabGuide || {}).notices || {}).notRecorded || "")}</span>`;
      return;
    }
    try {
      const qs = rec.q;
      const A = { enc: [], b_rt: [], b_took: [], k_rt: [], k_took: [], tail: [], total: [] };
      rec.rows.forEach((r) => {
        A.total.push(r[0]);
        A.enc.push(r[1]); A.b_rt.push(r[2]); A.k_rt.push(r[3]);
        A.b_took.push(r[4] || 0); A.k_took.push(r[5] || 0);
      });
      const c = rec.cand.slice();
      const prof = rec.profile;
      const shards = ((prof.body || {}).profile || {}).shards || [];
      const srows = shards.map((sh) => {
        const parts = sh.id.split("]").map((x) => x.replace("[", ""));
        const qn = sh.searches.reduce((a, s) => a + s.query.reduce((b, x) => b + x.time_in_nanos, 0), 0);
        const fetchN = (sh.fetch || {}).time_in_nanos || 0;
        return [`샤드 ${parts[2] || "?"}`, f(qn / 1e6), f(fetchN / 1e6)];
      });
      const row = (what, where, v, note) => [what, where, f(pct(v, 0.5)), f(pct(v, 0.99)), note];
      const diffB = A.b_rt.map((x, i) => Math.max(0, x - A.b_took[i])), diffK = A.k_rt.map((x, i) => Math.max(0, x - A.k_took[i]));
      out.innerHTML = renderTable({ title: "후보군 한 번의 단계 — 20번 측정한 p50과 p99", cols: ["단계", "실행 위치", "p50", "p99", "메모"], rows: [
        row("질의 벡터 변환 (e5)", "API의 CPU", A.enc, "모델 계산. 질의마다 한 번"),
        row("BM25 — ES 안 (took)", "ES 노드", A.b_took, "샤드마다 질의, 가장 늦은 샤드를 기다림. took은 ms 단위 정수"),
        row("BM25 — 왕복 − took", "네트워크, JSON", diffB, "API와 ES 사이, 요청과 응답 JSON"),
        row("kNN — ES 안 (took)", "ES 노드", A.k_took, "HNSW 탐색. num_candidates 100"),
        row("kNN — 왕복 − took", "네트워크, JSON", diffK, "요청에 384차원 질의 벡터가 들어감"),
        row("RRF, 컷, 점수", "API의 CPU", c, "후보 최대 200개(두 목록이 겹치면 줄어듦)를 합치고 자르고 점수를 매김"),
        row("검색 한 번 전체 (원본 랩의 브라우저에서 측정)", "전 구간", A.total, "브라우저와 API 사이 왕복 포함. BM25와 kNN은 순차 호출"),
      ] }) + (srows.length ? renderTable({ title: `샤드마다 걸린 시간 — 질의 「${qs[0]}」 하나, profile (took ${(prof.body || {}).took} ms)`, cols: ["샤드", "query 단계", "fetch 단계"], rows: srows }) : "") +
        `<p class="rnote">첫 표에서는 단계마다 p50과 p99를 보며 가장 오래 걸리는 단계를 찾습니다. 이 API는 BM25를 부른 다음 kNN을 부르는 순차 호출인데, 두 질의는 서로의 결과를 기다릴 필요가 없으므로 병렬로 부르면 전체 시간이 두 시간을 더한 값이 아니라 그중 긴 쪽 하나로 정해집니다. 이 랩은 화면에서 두 질의의 시간을 따로 보여 주려고 순차로 부르지만, 실제 서빙에서는 두 질의를 병렬로 부르고 각각 타임아웃을 두어 한쪽이 늦으면 다른 쪽 결과만으로 후보를 냅니다.</p>`;
      msg.textContent = "";
      out.setAttribute("data-lab-rec", "1");   // 블로그 판: 위 두 표의 숫자는 원본 랩에서 기록한 값이다
    } catch (e) {
      msg.textContent = `실패 — ${e.message}`;
    } finally {
      go.disabled = false;
    }
  });
})();
