(function () {
  "use strict";
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = (n) => (n === null || n === undefined ? "-" : Number(n).toLocaleString("ko-KR"));
  // 이 화면이 주고받은 것을 남긴다 — 「API 테스트」 아래 목록에서 눌러 볼 수 있다. 1초마다 받는 /state는 뺀다
  const LOG = [];
  // 블로그 판: Flink 화면이 2초마다 읽는 Flink 가상 모델의 상태(/flink/sim-status)도 /flink/status 처럼 남기지 않는다
  const NOISE = (p) => p.startsWith("/state") || p.startsWith("/health") || p.startsWith("/scenarios") || p.startsWith("/model/info") || p.startsWith("/model/runs") || p.startsWith("/model/log") || p.startsWith("/inspect/redis/overview") || p.startsWith("/inspect/kafka/tail") || p.startsWith("/inspect/redis/picture") || p.startsWith("/trace/status") || p.startsWith("/flink/status") || p.startsWith("/flink/sim-status");
  async function exchange(path, opts) {
    const o = Object.assign({ headers: { "Content-Type": "application/json" } }, opts || {});
    const r = await fetch(path, o);
    const text = await r.text();
    // 블로그 판: 랩 페이지의 요청은 모두 대역이 답한다. 걸린 시간은 설정에서 정해지는 값(X-Lab-Cost-Ms)만 쓰고 없으면 null로 둔다
    const cost = r.headers.get("X-Lab-Cost-Ms");
    const ms = cost === null ? null : Number(cost);
    let data = text;
    try { data = JSON.parse(text); } catch (e) { /* JSON이 아닌 응답은 글자 그대로 */ }
    const rec = { at: new Date(), method: (o.method || "GET").toUpperCase(), path, reqBody: o.body || null, status: r.status, ms,
                  serverMs: r.headers.get("X-Response-Time-ms"), type: r.headers.get("Content-Type"), bytes: text.length, resp: data,
                  // 블로그 판: 답한 쪽(대역의 X-Lab-Source 머리. sim 가상 랩, rec 기록 재생, none 대역이 직접 답함)을 남긴다. API 테스트가 출처 표시에 쓴다
                  src: r.headers.get("X-Lab-Source") };
    if (!NOISE(path)) { LOG.unshift(rec); if (LOG.length > 12) LOG.length = 12; renderLog(); }
    return rec;
  }
  const api = async (path, opts) => {
    const rec = await exchange(path, opts);
    if (rec.status < 200 || rec.status >= 300) throw new Error(`${rec.status} ${path}`);
    return rec.resp;
  };
  const post = (path, body) => api(path, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body) });
  // 블로그 판: 주기적으로 읽는 일은 탭이 가려져 있으면 쉬고, 탭이 다시 보이면 한 번씩 바로 읽는다
  const labEvery = (fn, ms) => { labEvery.fns.push(fn); return setInterval(() => { if (!document.hidden) fn(); }, ms); };
  labEvery.fns = [];
  document.addEventListener("visibilitychange", () => { if (!document.hidden) labEvery.fns.forEach((fn) => fn()); });
  window.labEvery = labEvery;
  // 블로그 판: 장비가 내던 시간은 가상 랩에서 측정하지 않는다. 값이 없으면 -를 찍는다
  const labMs = (v, digits) => (v === null || v === undefined || isNaN(v) ? "-" : v.toFixed(digits === undefined ? 1 : digits) + "ms");
  const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

  // ── 설명 모두 펼치기와 접기 — 처음 온 사람은 펼친 채로 본다. 접은 것은 기억한다 ──
  (function () {
    const btn = $("#why-toggle");
    if (!btn) return;
    const all = () => $$("details.why");
    const apply = (open) => { all().forEach((d) => { d.open = open; }); btn.textContent = open ? "설명 모두 접기" : "설명 모두 펼치기"; };
    let open = true;
    try { if (localStorage.getItem("why") === "closed") open = false; } catch (e) { /* 저장소가 막혀 있으면 펼친 채로 */ }
    apply(open);
    btn.addEventListener("click", () => {
      open = !all().every((d) => d.open);
      apply(open);
      try { localStorage.setItem("why", open ? "open" : "closed"); } catch (e) { /* 무시 */ }
    });
  })();

  // ── 아키텍처 그림 — 상자를 누르면 그 자리로 내려가 테두리를 잠깐 켠다. 점은 살아 있는지 ──
  function setStatus(name, ok) {
    $$(`.an[data-status="${name}"] .st`).forEach((c) => { c.classList.toggle("up", ok === true); c.classList.toggle("down", ok === false); });
  }
  function highlight(el) {
    if (!el) return;   // 그림 상자는 개요 페이지에만 있다. 다른 페이지(한 건 따라가기 등)에서 부르면 그냥 넘어간다
    el.classList.remove("jump");
    void el.offsetWidth;   // 다시 누를 때 애니메이션이 또 돌게
    el.classList.add("jump");
    setTimeout(() => el.classList.remove("jump"), 2600);
  }
  $$(".an").forEach((a) => a.addEventListener("click", (ev) => {
    const href = a.getAttribute("href");
    if (!href || !href.startsWith("#")) return;   // 다른 페이지로 가는 상자는 그냥 이동한다
    ev.preventDefault();
    const target = document.querySelector(href);
    if (!target) return;
    const anyOpen = $$("details.why").some((d) => d.open);
    target.scrollIntoView({ behavior: "smooth", block: anyOpen ? "start" : "center" });
    try { history.replaceState(null, "", href); } catch (e) { /* 무시 */ }
    highlight(target);
  }));

  try { if (location.hash && location.hash.length > 1) { const t = document.querySelector(location.hash); if (t) setTimeout(() => highlight(t), 300); } } catch (e) { /* 이상한 해시는 무시 */ }

  // ── 점 흘리기 ──
  function flowDot(arrowId, cls) {
    const path = document.getElementById(arrowId);
    if (!path || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const svg = path.ownerSVGElement;
    const NS = "http://www.w3.org/2000/svg";
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("r", "5");
    c.setAttribute("class", "mv" + (cls ? " " + cls : ""));
    const am = document.createElementNS(NS, "animateMotion");
    am.setAttribute("dur", "0.8s");
    am.setAttribute("fill", "freeze");
    const mp = document.createElementNS(NS, "mpath");
    mp.setAttribute("href", "#" + arrowId);
    am.appendChild(mp);
    c.appendChild(am);
    svg.appendChild(c);
    setTimeout(() => c.remove(), 900);
  }

  // ── 그리기 ──
  let prev = null;
  let state = null;

  function renderKafka(st) {
    if (!$("#kf-parts")) return;
    const k = st.kafka;
    const max = Math.max(1, ...k.partitions.map((p) => p.end));
    $("#kf-parts").innerHTML = k.partitions.map((p) => {
      const committed = p.committed === null ? p.begin : p.committed;
      const done = ((committed - p.begin) / max) * 100;
      const lag = (p.lag / max) * 100;
      return `<div class="part"><span class="pn">p${p.partition}</span>
        <div class="bar"><span class="done" style="width:${done}%"></span><span class="lag" style="left:${done}%;width:${lag}%"></span></div>
        <span class="pv">끝 <b>${fmt(p.end)}</b> 커밋 <b>${p.committed === null ? "-" : fmt(p.committed)}</b> lag <span class="lagn">${fmt(p.lag)}</span></span></div>`;
    }).join("");
    $("#kf-end").textContent = fmt(k.end_total);
    $("#kf-lag").textContent = fmt(k.lag_total);
    $("#pr-total").textContent = fmt(k.end_total);
    const rp = k.recent_produced || [];
    $("#pr-recent").innerHTML = rp.length
      ? rp.slice(0, 3).map((m) => `<div><span class="hl">${esc(m.key)}</span> <span class="k">${esc(m.event.video_id)} ${esc(m.event.action)}</span> → p${m.partition} <span class="k">#${m.offset}</span></div>`).join("")
      : "아직 보낸 것 없음";
    $("#pr-detail").innerHTML = rp.length
      ? `<div class="tw"><table><thead><tr><th>파티션</th><th>오프셋</th><th>키</th><th>메시지 본문</th></tr></thead><tbody>` +
        rp.map((m) => `<tr><td class="num">p${m.partition}</td><td class="num">${m.offset}</td><td><code>${esc(m.key)}</code></td><td><code>${esc(JSON.stringify(m.event))}</code></td></tr>`).join("") +
        `</tbody></table></div><p class="hint">키(user_id)가 같으면 파티션 번호도 늘 같고 오프셋은 파티션 안에서만 순서가 있습니다.</p>`
      : `<p class="empty">아직 없음</p>`;
  }

  function renderProcessor(st) {
    if (!$("#pc-state")) return;
    const p = st.processor;
    const info = p.info || {};
    const badge = $("#pc-state");
    if (!p.alive) { badge.textContent = "응답 없음"; badge.className = "badge b"; }
    else if (info.paused === "1") { badge.textContent = "일시정지"; badge.className = "badge b"; }
    else { badge.textContent = "읽는 중"; badge.className = "badge a"; }
    $("#pc-buf").textContent = fmt(info.buffered || 0);
    try { $("#pc-assign").textContent = JSON.parse(info.assignment || "[]").map((x) => "p" + x).join(" ") || "-"; } catch (e) { $("#pc-assign").textContent = "-"; }
    const insts = info.instances || [];
    const pi = $("#pc-inst"); if (pi) pi.textContent = insts.length || (p.alive ? 1 : 0);
    const pl = $("#pc-insts");
    if (pl) {
      pl.hidden = insts.length < 2;
      pl.innerHTML = insts.map((i) => `<div><span class="hl">${esc(i.instance)}</span> → ${i.assignment.length ? i.assignment.map((x) => "p" + x).join(" ") : "배정 대기"}${i.paused ? ' <span class="hb">일시정지</span>' : ""}</div>`).join("");
    }
    const s = p.stat || {};
    const cells = [
      ["processed", "적용", ""], ["dup_dropped", "중복 버림", "b"], ["late_dropped", "늦어서 버림", "b"], ["reordered", "순서 바로잡음", "a"], ["replays", "재처리", ""], ["dlq", "DLQ로 보냄", "b"],
    ];
    $("#pc-stat").innerHTML = cells.map(([k, l, c]) => `<div class="cnt ${c}"><div class="cn">${fmt(s[k] || 0)}</div><div class="cl">${l}</div></div>`).join("");
    const ctl = p.ctl || {};
    const paused = ctl.paused === "1";
    const pb = $("#pc-pause"); pb.textContent = paused ? "재개" : "일시정지"; pb.classList.toggle("on", paused);
    const hold = parseFloat(ctl.hold_sec || "2");
    $("#pc-hold").textContent = `hold ${hold}초`;
    $("#pc-hold").classList.toggle("on", hold > 0);
    const delay = parseInt(ctl.delay_ms || "0", 10);
    $("#pc-delay").textContent = `delay ${delay}ms`;
    $("#pc-delay").classList.toggle("on", delay > 0);
    const rows = p.recent || [];
    $("#pc-detail").innerHTML = rows.length
      ? `<div class="tw"><table><thead><tr><th>p/오프셋</th><th>사용자 영상</th><th>동작</th><th>ts</th><th>결과</th><th>더한 초</th><th>누적</th></tr></thead><tbody>` +
        rows.map((r) => `<tr><td class="num">p${r.partition} #${r.offset}</td><td><code>${esc(r.user_id)} ${esc(r.video_id)}</code></td><td>${esc(r.action)}</td><td class="num">${r.ts}</td><td>${noteKo(r.note)}</td><td class="num">${r.added || 0}</td><td class="num">${r.playtime_sec === undefined ? "-" : r.playtime_sec}</td></tr>`).join("") +
        `</tbody></table></div>`
      : `<p class="empty">아직 없음</p>`;
  }

  function noteKo(n) {
    return { start: "세션 시작", open: "PLAY 열림", already_open: "이미 재생 중", close: "구간 닫음", no_open_play: "PLAY 없음, 무시", dup_dropped: '<span class="hb">중복 버림</span>', late_dropped: '<span class="hb">늦어서 버림</span>', unknown_action: "모르는 동작" }[n] || esc(n || "");
  }

  function bars(el, items, labelOf, valueOf, cls, textOf) {
    if (!items.length) { el.innerHTML = `<p class="empty">아직 없음</p>`; return; }
    const max = Math.max(1e-9, ...items.map(valueOf));
    el.innerHTML = items.map((it) => `<div class="brow"><span class="bl" title="${esc(labelOf(it))}">${esc(labelOf(it))}</span><div class="bb"><span class="${cls}" style="width:${(valueOf(it) / max) * 100}%"></span></div><span class="bv">${textOf(it)}</span></div>`).join("");
  }

  function renderRedis(st) {
    if (!$("#rd-pairs")) return;
    const r = st.redis;
    const f = r.features;
    $("#rd-pairs").textContent = fmt(f.pair_count);
    $("#rd-videos").textContent = fmt(f.videos.length);
    const latest = (st.processor.recent || []).slice(0, 4);
    const latestKeys = new Set(latest.map((x) => `${x.user_id}|${x.video_id}`));
    const shown = f.pairs.filter((p) => latestKeys.has(`${p.user_id}|${p.video_id}`)).slice(0, 4);
    const rest = f.pairs.filter((p) => !latestKeys.has(`${p.user_id}|${p.video_id}`)).slice(0, 4 - shown.length);
    const rows = shown.concat(rest);
    $("#rd-feat").innerHTML = rows.length
      ? rows.map((p) => `<div class="fk"><span class="k">feat:user:</span><span class="hb">${esc(p.user_id)}</span><span class="k">:video:</span><span class="hb">${esc(p.video_id)}</span></div>` +
          `<div class="fv">playtime_sec <b>${p.playtime_sec}</b>  completed <b>${p.completed}</b>${p.open_play_ts !== null && p.open_play_ts !== undefined ? `  <span class="k">open_play_ts</span> ${p.open_play_ts}` : ""}</div>`).join("")
      : "아직 없음";
    const ttl = parseInt((st.api.ctl || {}).cache_ttl_sec || "30", 10);
    bars($("#rd-rank"), r.rank.slice(0, 5), (x) => x.video_id, (x) => x.score, "", (x) => `${fmt(x.score)}초`);
    bars($("#rd-cache"), r.cache.slice(0, 5), (x) => x.key.replace("cache:recommend:", ""), (x) => Math.max(0, x.ttl_sec), "a", (x) => `TTL ${x.ttl_sec}초 / ${ttl}`);
    bars($("#rd-hot"), r.hot.slice(0, 5), (x) => x.key.replace("feat:user:", "").replace(":video:", " "), (x) => x.count, "", (x) => `${fmt(x.count)}회`);
    $("#rd-dbsize").textContent = fmt(r.dbsize);
    $("#rd-dedupe").textContent = fmt(r.dedupe_keys);
    $("#rd-mem").textContent = r.memory_used || "-";
    const cs = r.cache_store || {};
    if ($("#rd-cache-state")) {
      const st = $("#rd-cache-state"); st.textContent = cs.alive ? "살아 있음" : "응답 없음"; st.className = "badge " + (cs.alive ? "a" : "b");
      $("#rd-cache-keys").textContent = cs.alive ? fmt(cs.dbsize) : "-";
      $("#rd-cache-mem").textContent = cs.alive ? `${cs.memory_used || "-"} / ${cs.maxmemory || "-"}` : "-";
      $("#rd-cache-evict").textContent = cs.alive ? fmt(cs.evicted_keys) : "-";
      $("#rd-cache-hit").textContent = cs.alive && cs.hit_rate !== null && cs.hit_rate !== undefined ? `${Math.round(cs.hit_rate * 100)}%` : "-";
      const e = cs.errors || {}; $("#rd-cache-err").textContent = fmt((e.get || 0) + (e.set || 0) + (e.quota || 0));
    }
    // 블로그 판: 모델 서버가 낸 점수는 가상 랩에 없어 캐시에 null로 들어 있다. 원문을 보일 때 그 점수 칸만 -로 찍고 다른 칸과 캐시 값은 그대로 둔다
    const rawValue = (v) => JSON.stringify(v).replace(/"score":null/g, '"score":-');
    $("#rd-detail").innerHTML =
      `<h3>피처 Hash — 시청 기록마다 하나</h3><div class="tw"><table><thead><tr><th>user</th><th>video</th><th>playtime_sec</th><th>completed</th><th>open_play_ts</th><th>last_ts</th><th>events</th></tr></thead><tbody>` +
      (f.pairs.length ? f.pairs.map((p) => `<tr><td><code>${esc(p.user_id)}</code></td><td><code>${esc(p.video_id)}</code></td><td class="num">${p.playtime_sec}</td><td class="num">${p.completed}</td><td class="num">${p.open_play_ts === null || p.open_play_ts === undefined ? "" : p.open_play_ts}</td><td class="num">${p.last_ts === null || p.last_ts === undefined ? "" : p.last_ts}</td><td class="num">${p.events}</td></tr>`).join("") : `<tr><td colspan="7" class="empty">아직 없음</td></tr>`) +
      `</tbody></table></div>` +
      `<h3>영상별 — API가 읽을 때 계산</h3><div class="tw"><table><thead><tr><th>video</th><th>unique_viewers</th><th>total_playtime_sec</th><th>avg_playtime_sec</th><th>completion_rate</th></tr></thead><tbody>` +
      (f.videos.length ? f.videos.map((v) => `<tr><td><code>${esc(v.video_id)}</code></td><td class="num">${v.unique_viewers}</td><td class="num">${v.total_playtime_sec}</td><td class="num">${v.avg_playtime_sec}</td><td class="num">${v.completion_rate}</td></tr>`).join("") : `<tr><td colspan="5" class="empty">아직 없음</td></tr>`) +
      `</tbody></table></div><p class="hint">viewers는 Set의 SCARD, total은 Hash에 HINCRBY로 누적한 값이고 평균과 완주율은 API가 읽을 때 나눠서 구합니다.</p>` +
      `<h3>결과 캐시 원문</h3>` + (r.cache.length ? r.cache.map((c) => `<pre class="raw">${esc(c.key)}  TTL ${c.ttl_sec}초\n${esc(rawValue(c.value))}</pre>`).join("") : `<p class="empty">비어 있음</p>`);
  }

  function renderApi(st) {
    const a = st.api;
    const ctl = a.ctl || {};
    const apiNode = !!$("#api-lat");
    const l = a.latency_ms || {};
    if (apiNode) {
    $("#api-lat").innerHTML = [["p50", l.p50], ["p95", l.p95], ["p99", l.p99]].map(([k, v]) => `<div class="cnt"><div class="cn">${v === null || v === undefined ? "-" : v}</div><div class="cl">${k} ms</div></div>`).join("");
    $("#api-count").textContent = fmt(a.count);
    // 블로그 판: 가상 랩은 초당 건수를 측정하지 않아 qps_10s가 null이다. 그때는 -를 찍는다
    $("#api-qps").textContent = a.qps_10s === null || a.qps_10s === undefined ? "-" : a.qps_10s;
    const slow = parseInt(ctl.slow_ms || "0", 10);
    const sb = $("#api-slow"); sb.textContent = `Redis 느리게: ${slow ? slow + "ms" : "꺼짐"}`; sb.classList.toggle("on", slow > 0);
    $("#api-timeout").textContent = ctl.feature_timeout_ms || "200";
    $("#api-ttl").textContent = ctl.cache_ttl_sec || "30";
    }
    const be = ctl.model_backend || "numpy";
    const bb = $("#m-backend");
    if (bb) {
      bb.textContent = be === "bentoml" ? "추천을 API 안 numpy로 되돌리기" : "추천을 모델 서버로 보내기";
      bb.classList.toggle("on", be === "bentoml");
      $("#m-backend-note").textContent = be === "bentoml"
        ? "지금 추천(9번 실험)은 BentoML 모델 서버의 학습한 PyTorch 모델을 네트워크로 불러 점수를 내며, 응답에서 backend는 bentoml로 나오고 timings.model_server_ms는 모델 서버 왕복에 쓴 시간입니다."
        : "지금 추천(9번 실험)은 API 안의 numpy 모델(학습하지 않음)로 점수를 내는데, 모델 서버로 바꾸면 응답에 backend와 timings.model_server_ms가 붙고 모델 서버까지 가는 네트워크 왕복이 한 번 늘어납니다.";
    }
    const gw = (a.gw && a.gw.stat) || {};
    const setT = (id, v) => { const el = $(id); if (el) el.textContent = fmt(v || 0); };
    setT("#gw-429r", gw["429_rate"]); setT("#gw-429q", gw["429_quota"]); setT("#gw-429b", gw["429_bulkhead"]); setT("#gw-413", gw["413"]); setT("#gw-422", gw["422"]); setT("#gw-401", gw["401"]); setT("#gw-403", gw["403"]);
    const br = a.breaker || {};
    const brEl = $("#gw-br");
    if (brEl) {
      brEl.textContent = { closed: "닫힘", open: "열림", half_open: "반쯤 열림" }[br.state] || "-";
      brEl.classList.toggle("b", br.state !== "closed");
      $("#gw-br-note").textContent = br.state === "open" ? `${br.half_open_in_sec}초 뒤에 한 번 시험하며 그때까지는 모델 서버를 부르지 않습니다.`
        : br.state === "half_open" ? "다음 호출 한 번으로 닫을지 다시 열지 정합니다."
        : `연속 실패 ${br.failures || 0}/${br.threshold || 3}. ${br.threshold || 3}번이면 ${br.open_sec || 10}초 동안 열립니다.`;
    }
    // 블로그 판: 이 값은 가상 랩의 피처 수라 이 상자의 다른 줄(기록 재생)과 구분되게 줄 끝에 출처 표시를 붙인다
    if (state && $("#m-rows")) $("#m-rows").innerHTML = esc(fmt(state.redis.features.pair_count)) + (window.LabShell ? " " + window.LabShell.badge("sim") : "");
    if (!apiNode) return;
    // 블로그 판: 가상 랩은 요청마다 걸린 시간과 경로별 p50, p99를 측정하지 않아 null이다. 그 칸에는 -를 찍는다
    const dash = (v) => (v === null || v === undefined ? "-" : v);
    const rec = a.recent || [];
    $("#api-recent").innerHTML = rec.length ? rec.slice(0, 3).map((q) => `<div><span class="k">${esc(q.method)}</span> ${esc(q.path)} <span class="k">${q.status}</span> <b>${q.ms === null || q.ms === undefined ? "-" : q.ms + "ms"}</b></div>`).join("") : "아직 요청 없음";
    const bp = a.by_path || {};
    $("#api-detail").innerHTML =
      `<div class="tw"><table><thead><tr><th>엔드포인트</th><th>건수</th><th>p50 ms</th><th>p99 ms</th></tr></thead><tbody>` +
      (Object.keys(bp).length ? Object.entries(bp).map(([p, v]) => `<tr><td><code>${esc(p)}</code></td><td class="num">${v.n}</td><td class="num">${dash(v.p50)}</td><td class="num">${dash(v.p99)}</td></tr>`).join("") : `<tr><td colspan="4" class="empty">아직 없음</td></tr>`) +
      `</tbody></table></div><h3>최근 요청</h3><div class="tw"><table><thead><tr><th>메서드</th><th>경로</th><th>상태</th><th>ms</th></tr></thead><tbody>` +
      rec.map((q) => `<tr><td>${esc(q.method)}</td><td><code>${esc(q.path)}</code></td><td class="num">${q.status}</td><td class="num">${dash(q.ms)}</td></tr>`).join("") +
      `</tbody></table></div>`;
  }

  function spawnDots(st, pv) {
    if (!$("#flow")) return;
    if (!pv) return;
    const sent = st.kafka.end_total - pv.kafka.end_total;
    const done = (st.processor.stat.processed || 0) - (pv.processor.stat.processed || 0);
    const calls = st.api.count - pv.api.count;
    for (let i = 0; i < Math.min(sent, 3); i++) setTimeout(() => flowDot("ar1"), i * 150);
    for (let i = 0; i < Math.min(done, 3); i++) { setTimeout(() => flowDot("ar2"), i * 150); setTimeout(() => flowDot("ar3", "b"), 300 + i * 150); }
    for (let i = 0; i < Math.min(calls, 3); i++) setTimeout(() => flowDot("ar4", "b"), i * 150);
  }

  async function poll() {
    try {
      const st = await api("/state");
      state = st;
      renderKafka(st); renderProcessor(st); renderRedis(st); renderApi(st);
      spawnDots(st, prev);
      prev = st;
      // 블로그 판: 연결 표시(#live)는 페이지 머리의 차례 줄과 함께 빠져서 그리지 않는다
      setStatus("api", true); setStatus("kafka", true); setStatus("redis", true); setStatus("processor", !!st.processor.alive);
      setStatus("cache", !!(st.redis.cache_store && st.redis.cache_store.alive));
    } catch (e) {
      // 블로그 판: 연결 표시(#live)는 그리지 않는다
      setStatus("api", false); setStatus("kafka", false); setStatus("redis", false); setStatus("cache", false); setStatus("processor", false);
    }
  }
  poll();
  labEvery(poll, 1000);

  // ── API 테스트 ──
  const PRESETS = [
    // 블로그 판: 이벤트 시각은 가상 랩의 시계(window.LabBackend.now(), 초)로 채운다. 브라우저 시계는 가상 랩보다 앞서 있어서, 그 시각이 들어가면
    // 같은 사용자와 영상의 다음 이벤트가 마지막 시각보다 과거라 버려진다
    { g: "프로듀서", method: "POST", path: "/events", body: () => ({ user_id: "u1", video_id: "v1", action: "PLAY", ts: Math.floor(window.LabBackend.now()) }),
      what: "이벤트 한 건을 Kafka로 보내면 어느 파티션의 몇 번 오프셋에 저장됐는지와 메시지 원문이 응답으로 오며, ts를 비워 두면 API가 받은 순간의 시각이 대신 들어갑니다." },
    { g: "프로듀서", method: "POST", path: "/events/batch", body: () => ({ lines: "u9 v1 START 1750000000\nu9 v1 PLAY 1750000010\nu9 v1 END 1750000070" }),
      what: "예제 입력 형식 그대로 여러 줄을 보내면 한 줄이 메시지 하나가 되며 events 배열로 보내도 됩니다." },
    { g: "조회", method: "GET", path: "/features/u1/v1",
      what: "피처 Hash 하나를 HGETALL로 읽는 단건 조회라서 round_trips가 2로 나옵니다(읽기 한 번, 핫키 기록 한 번)." },
    { g: "조회", method: "POST", path: "/features/batch", body: () => ({ pairs: [["a1", "c1"], ["a2", "c1"], ["a3", "c2"]] }),
      what: "시청 기록 여러 건을 파이프라인에 담아 한 왕복에 읽기 때문에 round_trips가 1로 나오며 8번 실험이 이 방식과 단건 조회를 100번씩 측정해 비교합니다." },
    { g: "조회", method: "GET", path: "/features",
      what: "피처 표 전부와 영상별 집계를 돌려주며 영상별 평균과 완주율은 저장해 두지 않고 읽는 시점에 나눠서 구합니다." },
    { g: "추천", method: "GET", path: "/recommend/u1?k=5",
      what: "캐시를 먼저 보고 없으면 모델을 돌리는데, 응답에서는 cache가 HIT인지 MISS인지, source가 model인지 fallback인지와 timings를 확인합니다." },
    { g: "실험", method: "POST", path: "/experiment/single-vs-batch?n=100",
      what: "서버 안에서 Redis 왕복 100번 대 1번, 모델 계산 100번 대 1번을 측정해서 ms와 배수를 돌려줍니다." },
    { g: "실험", method: "GET", path: "/check/sample?run=1",
      what: "예제의 기대 답과 Redis 값을 한 줄씩 대조하며 ok가 true로 나오면 전부 같다는 뜻입니다." },
    { g: "실험", method: "POST", path: "/scenario/duplicate",
      what: "이름이 sample, duplicate, out_of_order, late, flood 가운데 하나인 실험 시나리오를 보내면 보낸 메시지 전부와 기대 결과가 응답으로 옵니다." },
    { g: "제어", method: "POST", path: "/ctl/processor", body: () => ({ hold_sec: 2, delay_ms: 0 }),
      what: "처리기 플래그를 바꾸는데 paused, replay, hold_sec, delay_ms 가운데 보낸 값만 바뀌고 응답에는 바뀐 뒤의 값이 모두 옵니다." },
    { g: "제어", method: "POST", path: "/ctl/api", body: () => ({ slow_ms: 0, feature_timeout_ms: 200, cache_ttl_sec: 30 }),
      what: "API 플래그인 Redis 느리게(slow_ms), 피처 타임아웃, 캐시 TTL을 바꿉니다." },
    { g: "모델", method: "POST", path: "/model/predict-pair", body: () => ({ pairs: [["f39", "m09"], ["f00", "m01"]] }),
      what: "[사용자, 영상] 목록을 주면 API가 보기 전 피처 200차원을 만들어 BentoML 모델 서버의 /predict로 보내고 쓴 피처와 완주 확률을 돌려줍니다." },
    { g: "모델", method: "POST", path: "/model/predict", body: () => ({ x: [Array.from({ length: 200 }, (_, i) => (i === 180 ? 0.7 : i === 185 ? 0.6 : 0))] }),
      what: "본문은 모델 서버가 받는 모양과 같은 숫자 200개짜리 행이며 BentoML의 /predict 엔드포인트로 그대로 넘어갑니다." },
    { g: "모델", method: "GET", path: "/model/info", what: "모델 서버에 올라 있는 모델 태그, 학습 메타(행 수, 검증 정확도), 추론한 행 수와 배치 수를 돌려줍니다." },
    { g: "모델", method: "POST", path: "/model/train", what: "학습(배치 작업)을 뒤에서 돌리며 진행 상황은 GET /model/log로 봅니다." },
    { g: "모델", method: "GET", path: "/model/runs", what: "모델 저장소 목록(bentoml models list), Bento 목록(bentoml list), 학습 기록을 돌려줍니다." },
    { g: "모델", method: "POST", path: "/model/reload", what: "모델 서버가 저장소의 최신 버전으로 가중치를 교체하며 응답에는 before와 after 태그가 옵니다." },
    { g: "모델 API 디버그", method: "POST", path: "/model-api/v0/score-all?debug=1",
      body: () => ({ requests: [{ user_id: "f12", user_id_type: "COOKIE", // 블로그 판: 기록 재생은 기록할 때 보낸 본문과 같을 때만 답하므로 요청 시각을 기록한 값으로 둔다
      context: { request_ts: 1797149402 }, video_pool: ["v0000", "v0001", "ghost"] }] }),
      what: "모델 API에 ?debug=1을 붙여 보내면 점수는 그대로이고 결과마다 debug 칸이 추가로 붙습니다. 그 안의 user는 모델에 실제로 들어간 값이고 notes는 히스토리를 어디서 몇 개 썼는지 같은 처리 메모입니다. ?debug=1을 뺀 응답과의 비교는 모델 API 스펙 페이지의 「엔드포인트 5개 호출」 절에서 합니다." },
    { g: "게이트웨이", method: "POST", path: "/auth/token", body: () => ({ client: "web-app", scopes: ["features:read"], ttl_sec: 600 }),
      what: "설명용 JWT를 발급하는데 실제로는 인증 서버가 하는 일입니다. 응답의 token은 Authorization: Bearer 헤더에 넣어 /secure/*를 부를 때 씁니다." },
    { g: "게이트웨이", method: "GET", path: "/auth/service-token",
      what: "API가 모델 서버를 부를 때 붙이는 서비스 토큰과 그 본문을 돌려주는데, 여기서 서비스끼리의 인증이 사람 인증과 같은 모양이라는 것을 볼 수 있습니다." },
    { g: "게이트웨이", method: "POST", path: "/chaos/burst?n=200&concurrency=50&client=noisy&quiet_n=20", what: "17번, 18번 실험에서 쓰는 드릴로, 호출자 noisy가 추천을 동시에 보내는 동안 quiet가 한 건씩 부르고 두 호출자의 상태 코드와 p99, 모델 서버 호출 수의 변화가 응답으로 옵니다. same_user=1이면 같은 사용자만 보냅니다." },
    { g: "게이트웨이", method: "POST", path: "/ctl/api", body: () => ({ bulkhead_client: 10, model_pool: 4, coalesce_ms: 20 }), what: "17번, 18번 실험이 켰다 끄는 벌크헤드(호출자별 동시 요청 한도, 모델 서버 동시 호출 슬롯)와 요청 합치기 윈도우(ms)를 바꾸며 값이 0이면 꺼집니다." },
    { g: "게이트웨이", method: "POST", path: "/ctl/api", body: () => ({ rate_limit_rps: 2, rate_limit_burst: 3, quota_per_min: 0, max_body_kb: 64, model_fail: 0 }),
      what: "게이트웨이 한도를 바꾸며 rate_limit_rps가 0이면 꺼집니다. 13~15번 실험이 이 엔드포인트를 쓰고 끝나면 0으로 되돌립니다." },
    { g: "게이트웨이", method: "GET", path: "/inspect/kafka/topic",
      what: "kafka-topics --describe와 kafka-consumer-groups --describe를 합친 결과로 토픽의 파티션, 복제, 설정과 컨슈머 그룹 멤버를 돌려줍니다." },
    { g: "이벤트 추적", method: "POST", path: "/trace/send", body: () => ({ user_id: "demo", video_id: "d1", action: "PLAY" }),
      what: "한 건을 Kafka로 보내고 보내기 전의 Redis 값을 함께 돌려주며, 보내는 경로는 POST /events와 같고 「이벤트 추적」 페이지가 이 엔드포인트를 씁니다." },
    { g: "이벤트 추적", method: "GET", path: "/trace/status?partition=0&offset=0&event_id=x&user_id=demo&video_id=d1",
      what: "보낸 한 건이 어디까지 갔는지 확인하는 엔드포인트로, 위 응답의 파티션, 오프셋, event_id를 넣어 부르면 Kafka의 그 오프셋, 처리기의 적용 기록, Redis의 값이 옵니다." },
    { g: "저장소 조회", method: "GET", path: "/inspect/kafka/tail?n=4",
      what: "파티션마다 최근 4건을 돌려주며 「Kafka 파티션과 Redis 키」의 Kafka 그림이 2초마다 이 엔드포인트를 부릅니다." },
    { g: "저장소 조회", method: "GET", path: "/inspect/redis/picture",
      what: "처리기가 방금 바꾼 Redis 키들과 값, 키 패턴별 개수를 돌려주며 Redis 키 패턴 그림이 2초마다 이 엔드포인트를 부릅니다." },
    { g: "저장소 조회", method: "GET", path: "/inspect/kafka/messages?partition=0&offset=0&n=5",
      what: "Kafka 파티션 0의 오프셋 0부터 5건을 원문 그대로 읽고 offset을 -1로 주면 끝에서 5건을 읽습니다. 이렇게 읽어도 메시지는 지워지지 않고 그대로 남습니다." },
    { g: "저장소 조회", method: "GET", path: "/inspect/kafka/by-key?user_id=u1&n=5",
      what: "user_id의 해시를 파티션 수로 나눠 어느 파티션으로 가는지 계산하고 그 파티션을 처음부터 스캔해 이 사용자의 메시지만 모읍니다." },
    { g: "저장소 조회", method: "GET", path: "/inspect/redis/overview",
      what: "Redis 키 전부를 SCAN으로 나눠서 조회해 키 패턴별 개수와 자료형, 무엇이 들었는지를 돌려줍니다." },
    { g: "저장소 조회", method: "GET", path: "/inspect/redis/keys?pattern=feat:user:*&limit=20",
      what: "패턴에 맞는 키 목록을 키마다 자료형, TTL, 크기(Hash는 필드 수, Set은 원소 수)와 함께 돌려줍니다." },
    { g: "저장소 조회", method: "GET", path: "/inspect/redis/key?name=rank:videos",
      what: "키 하나의 값을 자료형에 맞는 명령으로 읽으며 응답의 command에는 원본 랩의 터미널에서 같은 값을 볼 때 쓰는 명령이 들어 있습니다." },
    { g: "상태", method: "GET", path: "/state", what: "이 화면이 1초마다 받는 값 전부를 담은 긴 응답입니다." },
    { g: "상태", method: "GET", path: "/health", what: "살아 있는지만 확인합니다." },
  ];
  // 블로그 판: 콘솔은 예시 목록(PRESETS)에 있는 메서드와 경로만 보낸다. 쿼리(? 뒤)와 본문은 바꿔도 된다.
  // 길잡이 데이터의 pending(가상 랩이 아직 답하지 않는 경로)에 맞는 예시는 목록에 있어도 고를 수도 보낼 수도 없다. pending 의 {x} 는 경로 한 마디다
  const labPathOf = (p) => String(p).split("?")[0];
  const labPending = (m, path) => ((((window.LabGuide || {}).pending || {}).pipeline) || []).some(([pm, pp]) => {
    const want = pp.split("/"), got = path.split("/");
    return pm === m && want.length === got.length && want.every((s, i) => (s === "{x}" ? got[i] !== "" : s === got[i]));
  });
  const labReady = (p) => !labPending(p.method, labPathOf(p.path));
  const labSendable = (m, p) => PRESETS.some((x) => labReady(x) && x.method === m && labPathOf(x.path) === labPathOf(p));
  const LAB_WAIT = "준비 중";
  const cPreset = $("#c-preset"), cMethod = $("#c-method"), cPath = $("#c-path"), cBody = $("#c-body"), cCurl = $("#c-curl"), cWhat = $("#c-what"), cResp = $("#c-resp"), cStatus = $("#c-status");
  if (cPreset) (function buildPresets() {
    const groups = {};
    PRESETS.forEach((p, i) => (groups[p.g] = groups[p.g] || []).push([i, p]));
    // 블로그 판: 준비 중인 예시는 끈 항목(disabled)으로 두어 마우스로도 키보드로도 고를 수 없게 하고, 이름 뒤에 「준비 중」을 붙인다
    cPreset.innerHTML = Object.entries(groups).map(([g, items]) => `<optgroup label="${g}">` + items.map(([i, p]) => (labReady(p)
      ? `<option value="${i}">${p.method} ${esc(p.path)}</option>`
      : `<option value="${i}" disabled title="${LAB_WAIT}">${p.method} ${esc(p.path)} ${LAB_WAIT}</option>`)).join("") + `</optgroup>`).join("");
    cPreset.value = "2";
  })();
  function curlLine() {
    const m = cMethod.value, p = cPath.value.trim();
    let s = `curl -s${m === "GET" ? "" : " -X " + m} 'http://localhost:8000${p}'`;
    if (m !== "GET" && cBody.value.trim()) {
      let body = cBody.value.trim();
      try { body = JSON.stringify(JSON.parse(body)); } catch (e) { body = body.replace(/\n/g, " "); }
      s += ` \\\n  -H 'Content-Type: application/json' \\\n  -d '${body.replace(/'/g, "'\\''")}'`;
    }
    cCurl.textContent = s;
  }
  function loadPreset(i) {
    const p = PRESETS[i];
    cMethod.value = p.method; cPath.value = p.path; cWhat.textContent = p.what;
    cBody.value = p.body ? JSON.stringify(p.body(), null, 2) : "";
    cBody.disabled = p.method === "GET";
    curlLine();
  }
  if (cPreset) cPreset.addEventListener("change", () => loadPreset(parseInt(cPreset.value, 10)));
  if (cPreset) [cMethod, cPath, cBody].forEach((el) => el.addEventListener("input", () => { cBody.disabled = cMethod.value === "GET"; curlLine(); }));
  if (cPreset) loadPreset(2);
  function showExchange(rec) {
    const ok = rec.status >= 200 && rec.status < 300;
    // 블로그 판: 걸린 시간이 없으면(null) -를 찍는다. 문장에 ms가 붙어 있어 도우미의 숫자 부분만 쓴다
    cStatus.textContent = `${rec.status} ${ok ? "OK" : "실패"}  ${labMs(rec.ms).replace(/ms$/, "")}ms (서버 안 ${rec.serverMs || "-"}ms)  ${(rec.type || "").split(";")[0]}  ${fmt(rec.bytes)} bytes`;
    cStatus.className = "c-status " + (ok ? "ok" : "bad");
    // 블로그 판: 기록 재생이 답하지 않은 요청이면(409 lab_not_recorded) 상태 줄에 길잡이 데이터의 안내를 찍는다. 안내는 실험 카드와 같이
    // labRecNote 가 고른다(설정이 달라서면 recSettings, 기록에 없는 요청이면 notRecorded). 받은 JSON 은 아래 칸에 그대로 보인다
    const notRec = rec.status === 409 && rec.resp && rec.resp.error === "lab_not_recorded" ? labRecNote(rec.resp, (window.LabGuide || {}).notices || {}) : "";
    if (notRec) cStatus.textContent = notRec;
    // 블로그 판: 답한 쪽을 상태 줄 끝에 틀의 출처 표시(가상 랩, 기록 재생)로 붙인다. 대역이 직접 답한 409, 501 같은 답(none)에는 붙이지 않는다
    if (window.LabShell && (rec.src === "sim" || rec.src === "rec")) cStatus.insertAdjacentHTML("beforeend", " " + window.LabShell.badge(rec.src));
    if (window.labJson) window.labJson.render(cResp, rec.resp); else cResp.textContent = typeof rec.resp === "string" ? rec.resp : JSON.stringify(rec.resp, null, 2);
    // 블로그 판: 받은 JSON 칸에는 실험 페이지의 결과 칸처럼 기록 재생의 답이 그려진 동안만 data-lab-rec="1"을 단다.
    // 틀(lab-shell.js)은 이 표시가 있는 동안 칸 바로 아래에 notices.rec 줄을 둔다
    labRecMark(cResp, rec.src === "rec");
    $$(".c-log button").forEach((b) => b.classList.toggle("on", b.dataset.at === String(rec.at.getTime())));
  }
  function loadExchange(rec) {
    cMethod.value = rec.method; cPath.value = rec.path; cBody.value = rec.reqBody ? (() => { try { return JSON.stringify(JSON.parse(rec.reqBody), null, 2); } catch (e) { return rec.reqBody; } })() : "";
    cBody.disabled = rec.method === "GET"; cWhat.textContent = "방금 주고받은 요청과 응답이며 그대로 다시 보내도 됩니다."; curlLine(); showExchange(rec);
  }
  function renderLog() {
    const el = $("#c-log");
    if (!el) return;
    // 블로그 판: 걸린 시간은 설정에서 정해지는 값만 있다. 없으면(null) ms 표시 규칙의 도우미가 -를 찍는다
    el.innerHTML = LOG.map((r) => `<button type="button" data-at="${r.at.getTime()}"><span class="st ${r.status >= 300 ? "bad" : ""}">${r.status}</span><span class="pth">${esc(r.method)} ${esc(r.path)}</span><span>${labMs(r.ms)}</span><span>${fmt(r.bytes)}B</span></button>`).join("") || `<p class="empty">아직 없음</p>`;
    $$("button", el).forEach((b) => b.addEventListener("click", () => { const rec = LOG.find((x) => String(x.at.getTime()) === b.dataset.at); if (rec) { loadExchange(rec); $(".console").scrollIntoView({ behavior: "smooth", block: "start" }); } }));
  }
  if ($("#c-send")) $("#c-send").addEventListener("click", async () => {
    const m = cMethod.value, p = cPath.value.trim();
    // 블로그 판: 예시 목록에 없는 메서드와 경로, 준비 중인 예시는 보내지 않는다. 가상 랩에도 기록에도 닿지 않고
    // 상태 줄에 길잡이 데이터의 안내(notices.notListed)만 찍는다
    if (!labSendable(m, p)) { cStatus.textContent = ((window.LabGuide || {}).notices || {}).notListed || ""; cStatus.className = "c-status bad"; return; }
    const opts = { method: m };
    if (m !== "GET") {
      const raw = cBody.value.trim();
      if (raw) { try { JSON.parse(raw); } catch (e) { cStatus.textContent = "보내는 JSON이 문법에 맞지 않습니다: " + e.message; cStatus.className = "c-status bad"; return; } opts.body = raw; }
    }
    $("#c-send").disabled = true;
    cStatus.textContent = "보내는 중..."; cStatus.className = "c-status";
    try {
      const rec = await exchange(p, opts);
      showExchange(rec);
      if (p.startsWith("/events") || p.startsWith("/scenario")) flowDot("ar1");
      else if (p.startsWith("/features") || p.startsWith("/recommend")) flowDot("ar4", "b");
    } catch (e) { cStatus.textContent = "실패: " + e.message; cStatus.className = "c-status bad"; }
    finally { $("#c-send").disabled = false; }
  });

  // ── 모델 학습과 배포(lab-pipeline-training.html)와 추천 서빙(lab-pipeline-serving.html) ──
  const mEl = (id) => $("#m-" + id);
  // 블로그 판: 이 구간의 요청이 기록 재생에서 답을 얻지 못하면(409 lab_not_recorded) 오류 글 자리에 길잡이 데이터의 안내를 쓴다(고르는 방식은 다른 기록 재생 페이지와 같다)
  const mNote = (rec) => (rec.status === 409 && rec.resp && rec.resp.error === "lab_not_recorded" ? labRecNote(rec.resp, (window.LabGuide || {}).notices || {}) : "");
  const mApi = async (path, opts) => {
    const rec = await exchange(path, opts);
    const note = mNote(rec);
    if (note) { const e = new Error(note); e.labNote = true; throw e; }
    if (rec.status < 200 || rec.status >= 300) throw new Error(`${rec.status} ${path}`);
    return rec.resp;
  };
  const mPost = (path, body) => mApi(path, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body) });
  // 블로그 판: 기록한 답을 그린 칸에만 data-lab-rec="1"을 달고(틀이 칸 바로 아래에 안내 줄을 둔다) 불러오는 중이거나 실패하면 그 칸에서만 뗀다
  const mMark = (el, on) => { if (!el) return; if (on) el.setAttribute("data-lab-rec", "1"); else el.removeAttribute("data-lab-rec"); };
  // 블로그 판: 한 상자에 가상 랩의 값과 기록한 값이 함께 있으면 줄 끝에 출처 표시(가상 랩, 기록 재생)를 붙인다
  const mTag = (k) => (window.LabShell ? " " + window.LabShell.badge(k) : "");
  async function pollModel() {
    try {
      const info = await mApi("/model/info");
      const st = mEl("state"); st.textContent = info.trained ? "학습한 모델" : "무작위 가중치"; st.className = "badge " + (info.trained ? "a" : "c");
      mEl("tag").innerHTML = esc(info.tag || "없음 (학습 전)") + mTag("rec");
      const m = info.meta || {};
      mEl("meta").innerHTML = info.trained
        ? `<span>학습 행 <b>${fmt(m.rows)}</b></span><span>검증 정확도 <b>${m.val_acc}</b> (majority 클래스 기준선 ${m.majority_acc})</span><span>AUC <b>${m.val_auc === null || m.val_auc === undefined ? "-" : m.val_auc}</b></span>`
        : `<span class="node-s">학습을 돌리고 「새 모델로 교체」를 누르면 학습한 모델이 올라오고 그 전까지는 무작위 가중치로 답합니다.</span>`;
      const s = info.stats || {};
      mEl("stats").innerHTML = [["rows", "추론한 행", ""], ["batches", "배치 수", "a"], ["max_batch", "가장 큰 배치", "a"]].map(([k, l, c]) => `<div class="cnt ${c}"><div class="cn">${fmt(s[k] || 0)}</div><div class="cl">${l}</div></div>`).join("") +
        `<div class="cnt"><div class="cn">${info.avg_batch === null || info.avg_batch === undefined ? "-" : info.avg_batch}</div><div class="cl">평균 배치</div></div>`;
      mEl("meta").insertAdjacentHTML("beforeend", mTag("rec"));
      mMark(mEl("stats"), true);
      setStatus("model", true);
    } catch (e) {
      mMark(mEl("stats"), false); mEl("stats").innerHTML = ""; mEl("meta").innerHTML = "";
      const st = mEl("state"); st.textContent = "응답 없음"; st.className = "badge b"; mEl("tag").textContent = e.labNote ? e.message : "";
      setStatus("model", false);
    }
  }
  const when = (t) => (t ? String(t).replace("T", " ").slice(0, 19) : "");
  async function refreshRuns() {
    try {
      const r = await mApi("/model/runs");
      mEl("models").innerHTML = (r.models || []).length
        ? r.models.map((m) => `<div><span class="hb">${esc(m.tag)}</span> <span class="k">${esc(m.size || "")} ${esc(when(m.creation_time))}</span></div>`).join("")
        : "아직 없으며 학습을 돌리면 생깁니다.";
      mEl("bentos").innerHTML = (r.bentos || []).length
        ? r.bentos.map((b) => `<div><span class="hl">${esc(b.tag)}</span> <span class="k">${esc(b.size || "")} ${esc(when(b.creation_time))}</span></div>`).join("")
        : "아직 없음";
      if (mEl("runs")) {
        // 출처별 마지막 성공 학습 하나씩. 둘 다 있으면 나란히 — Redis 쪽 AUC가 높은 만큼이 leakage로 생긴 몫이다
        const last = {};
        (r.runs || []).forEach((x) => { if (x.ok && !last[x.source || "redis"]) last[x.source || "redis"] = x; });
        const rows = ["lake", "redis"].filter((k) => last[k]).map((k) => { const x = last[k]; return `<div><span class="${k === "lake" ? "hl" : "hb"}">${k === "lake" ? "레이크 asof" : "Redis 지금 값"}</span> <span class="k">행 ${fmt(x.rows)}${x.leak_rows !== undefined && x.leak_rows !== null ? `, asof≠now ${fmt(x.leak_rows)}` : ""}, 검증 정확도 ${x.val_acc} (majority 클래스 기준선 ${x.majority_acc}), AUC ${x.val_auc === null ? "-" : x.val_auc}</span> <span class="k">${esc((x.tag || "").replace("completion_mlp:", ""))}</span></div>`; });
        mEl("runs").innerHTML = rows.length ? rows.join("") : "아직 없으며 위 버튼으로 학습을 돌리면 생깁니다.";
        mMark(mEl("runs"), rows.length > 0);
      }
      mMark(mEl("models"), (r.models || []).length > 0); mMark(mEl("bentos"), (r.bentos || []).length > 0);
      setStatus("trainer", true);
    } catch (e) {
      mMark(mEl("models"), false); mMark(mEl("bentos"), false); mMark(mEl("runs"), false);
      if (mEl("bentos")) mEl("bentos").innerHTML = "";
      if (mEl("runs")) mEl("runs").innerHTML = "";
      mEl("models").textContent = e.labNote ? e.message : "학습 제어기가 응답하지 않습니다."; setStatus("trainer", false);
    }
  }
  async function followLog(flagName, el) {
    for (let i = 0; i < 180; i++) {
      await sleep(1000);
      const lg = await mApi("/model/log");
      el.textContent = lg.lines.map((x) => x.line).join("\n") || "...";
      mMark(el, lg.lines.length > 0);
      el.scrollTop = el.scrollHeight;
      if (!lg[flagName] && lg.lines.length) return lg;
    }
    return null;
  }
  // 학습 데이터 출처 둘 — 레이크 trainset(point-in-time, 기본)과 Redis 지금 값(비교용). 버튼의 data-source가 정한다
  const trainBtns = [mEl("train"), mEl("train-redis")].filter(Boolean);
  trainBtns.forEach((btn) => btn.addEventListener("click", async () => {
    const source = btn.dataset.source || "lake";
    trainBtns.forEach((x) => { x.disabled = true; });
    mMark(mEl("log"), false); mEl("log").textContent = "...";
    mEl("train-state").textContent = source === "lake" ? "레이크의 trainset으로 학습하는 중입니다..." : "Redis 지금 값으로 학습하는 중입니다 (비교용)...";
    try {
      const r = await mPost(`/model/train?source=${source}`);
      if (!r.started) { mEl("train-state").textContent = r.reason || "시작하지 못했습니다"; return; }
      flowDot("ar5");
      const lg = await followLog("training", mEl("log"));
      const failed = lg && lg.lines.some((x) => /모자랍니다|없습니다|데이터가 모자람|파티션이 없음|실패/.test(x.line));
      mEl("train-state").textContent = failed ? "끝나지 못했으니 로그의 마지막 줄을 확인합니다." : "학습이 끝나 저장소에 새 버전이 생겼으며 「새 모델로 교체」를 누르면 서버가 이 버전을 올립니다.";
      if (!failed) flowDot("ar6", "b");
      refreshRuns(); refreshLake();
    } catch (e) { mMark(mEl("log"), false); mEl("log").textContent = "..."; mEl("train-state").textContent = (e.labNote ? "" : "실패: ") + e.message; }
    finally { trainBtns.forEach((x) => { x.disabled = false; }); }
  }));
  // 레이크의 trainset이 몇 행인지, 그중 asof와 now가 다른 행이 몇인지 — 배치 실행기의 SQL 칸에 묻는다
  async function refreshLake() {
    if (!mEl("rows-lake")) return;
    try {
      const d = await mPost("/batch/sql", { q: "SELECT count(*) AS rows, coalesce(sum(CASE WHEN leak THEN 1 ELSE 0 END), 0) AS leak, count(DISTINCT dt) AS parts FROM trainset" });
      const [rows, leak, parts] = d.rows[0] || [0, 0, 0];
      mEl("rows-lake").innerHTML = esc(`${fmt(rows)} (파티션 ${parts})`) + mTag("rec");
      mEl("leak-lake").innerHTML = esc(fmt(leak)) + mTag("rec");
    } catch (e) { mEl("rows-lake").textContent = e.labNote ? e.message : "레이크가 비어 있으니 배치 파이프라인 페이지에서 먼저 실행합니다."; mEl("leak-lake").textContent = "-"; }
  }
  if (mEl("build")) mEl("build").addEventListener("click", async () => {
    mEl("build").disabled = true; mEl("build-state").textContent = "빌드하는 중이며 몇십 초 걸립니다.";
    mMark(mEl("log"), false); mEl("log").textContent = "...";
    try {
      const r = await mPost("/model/build");
      if (!r.started) { mEl("build-state").textContent = r.reason || "시작하지 못했습니다"; return; }
      await followLog("building", mEl("log"));
      mEl("build-state").textContent = "끝났습니다";
      refreshRuns();
    } catch (e) { mMark(mEl("log"), false); mEl("log").textContent = "..."; mEl("build-state").textContent = (e.labNote ? "" : "실패: ") + e.message; }
    finally { mEl("build").disabled = false; }
  });
  if (mEl("reload")) mEl("reload").addEventListener("click", async () => {
    mEl("reload").disabled = true;
    try {
      const r = await mPost("/model/reload");
      mEl("reload-res").innerHTML = esc(r.after ? `${r.before || "없음"} → ${r.after}` : (r.note || "바뀐 것이 없습니다")) + mTag("rec");
      flowDot("ar7", "b");
      pollModel();
    } catch (e) { mEl("reload-res").textContent = (e.labNote ? "" : "실패: ") + e.message; }
    finally { mEl("reload").disabled = false; }
  });
  if (mEl("reset-stats")) mEl("reset-stats").addEventListener("click", async () => {
    mMark(mEl("burst-res"), false); mEl("burst-res").textContent = "";
    try { await mPost("/model/reset-stats"); } catch (e) { mEl("burst-res").textContent = e.message; return; }
    pollModel();
  });
  if (mEl("burst")) mEl("burst").addEventListener("click", async () => {
    const out = mEl("burst-res");
    // 블로그 판: 보내는 쌍은 가상 랩의 피처가 아니라 기록한 요청 본문의 쌍이고, 걸린 시간과 실패 수도 기록한 값이다(LabRec.series)
    const recd = window.LabRec ? window.LabRec.series("train.burst") : null;
    mMark(out, false);
    if (!recd || !recd.pair) { out.textContent = mNote({ status: 409, resp: { error: "lab_not_recorded" } }); return; }
    mEl("burst").disabled = true;
    try {
      await mPost("/model/reset-stats");
      const pairs = Array.from({ length: 100 }, () => recd.pair);
      out.textContent = "단건 100개를 동시에 보내는 중입니다...";
      // 블로그 판: 요청 100개를 보내는 데 걸린 시간과 실패 수는 장비가 내던 값이라 브라우저에서 재지 않고 원본 랩에서 기록한 값(LabRec.series("train.burst"))을 쓴다
      const rs = await Promise.all(pairs.map(([u, v]) => fetch("/model/predict-pair", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pairs: [[u, v]] }) })));
      const ms = recd.ms;
      const bad = rs.filter((r) => !r.ok);
      if (bad.length) {
        const note = mNote({ status: bad[0].status, resp: await bad[0].json().catch(() => null) });
        const e = new Error(note || `${bad[0].status} /model/predict-pair`);
        e.labNote = !!note;
        throw e;
      }
      const failed = recd.fail;
      await sleep(300);
      const info = await mApi("/model/info");
      const s = info.stats || {};
      const hist = Object.entries(s.batch_sizes || {}).sort((a, b) => +a[0] - +b[0]).map(([k, n]) => `${k}개짜리 ${n}번`).join(", ");
      // 블로그 판: 걸린 시간이 없으면 -를 찍는다. 문장에 ms가 붙어 있어 도우미의 숫자 부분만 쓴다
      out.innerHTML = `요청 <b>100</b>개를 동시에 보내는 데 ${labMs(ms, 0).replace(/ms$/, "")}ms 걸렸습니다${failed ? ` (실패 ${failed})` : ""}. 서버는 이것을 배치 <b>${fmt(s.batches)}</b>번으로 계산했습니다(평균 ${info.avg_batch}건, 가장 큰 배치 ${s.max_batch}건).<br>배치 크기 분포: ${esc(hist)}<br><span class="k">브라우저는 한 건씩 보냈지만 모델 서버는 동시에 온 요청을 묶어 한 번에 계산했습니다. GPU 모델 서버는 이렇게 묶어서 처리량을 올리는 대신 먼저 온 요청이 최대 30ms 기다릴 수 있습니다.</span>`;
      mMark(out, true);
      pollModel();
    } catch (e) { mMark(out, false); out.innerHTML = e.labNote ? esc(e.message) : `<span class="no">실패</span> ${esc(e.message)}`; }
    finally { mEl("burst").disabled = false; }
  });
  if (mEl("backend")) mEl("backend").addEventListener("click", async () => {
    const cur = state ? (state.api.ctl.model_backend || "numpy") : "numpy";
    await post("/ctl/api", { model_backend: cur === "bentoml" ? "numpy" : "bentoml" });
    await post("/ctl/flush-cache");
    poll();
  });
  // 이미지로 배포 — 모델 서버 둘(코드, 이미지)의 지금 모습과 스위치
  async function refreshServers() {
    const box = $("#mi-servers");
    if (!box) return;
    try {
      const d = await mApi("/model/servers");
      const row = (k, s) => `<tr class="${d.active === k ? "" : "dim"}"><td><b>${k === "code" ? "개발 서버" : "이미지 서버"}</b><br><span class="k">${esc(s.container)}, ${esc(s.url.replace("http://", ""))}</span></td><td>${esc(s.how)}</td><td>${s.up ? '<span class="ok">켜짐</span>' : `<span class="no">꺼짐</span>${k === "image" ? ' <span class="k">원본 랩 명령: scripts/model-image.sh build 뒤 deploy</span>' : ""}`}</td><td>${s.up ? `${esc(s.tag || "학습 전")}${s.source ? ` <span class="k">(출처 ${esc(s.source)}, AUC ${s.val_auc === null || s.val_auc === undefined ? "-" : s.val_auc})</span>` : ""}` : "-"}</td><td>${d.active === k ? "<b>지금 답함</b>" : "대기"}</td></tr>`;
      box.innerHTML = `<table><thead><tr><th>서버</th><th>실행 방식</th><th>상태</th><th>올라 있는 모델</th><th>추천</th></tr></thead><tbody>${row("code", d.servers.code)}${row("image", d.servers.image)}</tbody></table>`;
      $("#mi-to-image").disabled = !d.servers.image.up || d.active === "image";
      $("#mi-to-code").disabled = d.active === "code";
      mMark(box, true);
    } catch (e) { mMark(box, false); box.innerHTML = `<p class="empty">${esc(e.message)}</p>`; }
  }
  [["#mi-to-image", "image"], ["#mi-to-code", "code"]].forEach(([sel, target]) => { const b = $(sel); if (!b) return; b.addEventListener("click", async () => {
    b.disabled = true; $("#mi-say").textContent = target === "image" ? "추천을 이미지 서버로 넘기는 중입니다..." : "개발 서버로 되돌리는 중입니다...";
    try {
      await post("/ctl/api", { model_target: target, model_backend: "bentoml" });
      const r = await mApi("/recommend/switch-test?nocache=1");
      $("#mi-say").innerHTML = `끝났습니다. 추천 백엔드를 모델 서버로 두고 시험 요청을 한 번 보냈으며 답한 서버는 <b>${esc((r.timings || {}).model_server || "-")}</b>입니다.${(r.timings || {}).model_server_ms !== undefined ? ` 모델 서버 왕복은 ${r.timings.model_server_ms}ms였습니다.` : ""} ${target === "image" ? "블루(개발 서버)는 그대로 떠 있어 문제가 보이면 바로 되돌릴 수 있습니다." : "블루로 되돌렸으며 이렇게 스위치 한 번이 곧 롤백입니다."}` + mTag("rec");
    } catch (e) { $("#mi-say").textContent = (e.labNote ? "" : "실패: ") + e.message; }
    finally { refreshServers(); }
  }); });
  // ANN 후보 검색 — 색인 상태(3초마다), 하린의 후보 비교, 카탈로그에 넣고 지우기, 다시 색인
  const annNum = (x, d = 3) => (x === null || x === undefined ? "-" : Number(x).toFixed(d));
  const annWait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  // 블로그 판: 다시 색인을 기다리는 동안은 3초마다 읽는 색인 상태가 기록의 읽을 차례를 가져가지 않게 쉰다
  let annBusy = false;
  async function annStatus() {
    const box = $("#ann-status");
    if (!box || annBusy) return;
    try {
      const d = await mApi("/retrieval/status");
      const ix = d.index || {}, c = d.collection || {}, ir = d.indexer || {}, m = d.model || {}, cat = d.catalog || {}, cg = d.consumer || {};
      box.innerHTML = `<b>색인 상태</b> 별칭 <code>videos</code> → <b>${esc(c.name || "-")}</b> (모델 v${esc(ix.version_no || "-")}, 점 ${esc(c.points ?? "-")}개)<br>` +
        `<span class="k">카탈로그의 지우지 않은 영상 ${esc(cat.active ?? "-")}편, 아웃박스의 안 보낸 줄 ${esc(d.outbox_pending ?? "-")}, 인덱서 ${esc(ir.state || "-")}(받은 변경 ${esc(ir.consumed_total || 0)}건, 아직 안 읽은 변경 ${cg.error ? "수를 Kafka에서 읽지 못했습니다" : esc(cg.lag_total ?? "-") + "건"}), ` +
        `모델 서버의 리트리벌 모델 버전 ${esc((m.versions || []).map((v) => v.version_no).join(", ") || "-")}${ir.last_reindex ? `, 마지막 재색인 ${esc(ir.last_reindex)}` : ""}. ` +
        `</span>`;
      mMark(box, true);
    } catch (e) { mMark(box, false); box.innerHTML = e.labNote ? esc(e.message) : `<span class="no">색인 상태를 읽지 못했습니다</span> ${esc(e.message)}`; }
  }
  if ($("#ann-status")) { annStatus(); labEvery(annStatus, 3000); }
  if ($("#ann-compare")) $("#ann-compare").addEventListener("click", async () => {
    const b = $("#ann-compare");
    b.disabled = true; $("#ann-say").textContent = "보내는 중입니다...";
    // 블로그 판: 보내는 동안 앞의 기록한 결과가 표시 없이 남지 않게 결과 칸을 비우고 표시를 뗀다
    mMark($("#ann-res"), false); $("#ann-res").innerHTML = "";
    try {
      const [pop, ann, srch] = await Promise.all([mApi("/recommend/c07?retrieval=popular&nocache=1"), mApi("/recommend/c07?retrieval=ann&nocache=1"),
        mApi("/retrieval/search?user_id=c07&exact=1")]);
      const picked = new Set((ann.items || []).map((i) => i.video_id));
      const rowsPop = (pop.items || []).map((i, n) => `<tr><td>${n + 1}</td><td><code>${esc(i.video_id)}</code></td><td>${Math.round(i.popularity)}</td><td>${annNum(i.score, 4)}</td></tr>`).join("");
      const rowsAnn = (srch.results || []).slice(0, 10).map((r, n) => `<tr class="${picked.has(r.video_id) ? "" : "dim"}"><td>${n + 1}${picked.has(r.video_id) ? " <b>추천</b>" : ""}</td><td><code>${esc(r.video_id)}</code></td><td>${esc(r.genre)}</td><td>${annNum(r.ann_score)}</td></tr>`).join("");
      const t = srch.timings || {};
      $("#ann-say").textContent = "";
      $("#ann-res").innerHTML = `하린의 시청 기록 ${esc((srch.history || []).map((h) => `${h.video_id} ${h.action}`).join(", "))}. 사용자 벡터 앞 6칸 [${esc((srch.user_vector || []).slice(0, 6).join(", "))}, …]. ` +
        `사용자 벡터 ${annNum(t.user_embed_ms, 1)}ms, 벡터 DB 검색 ${annNum(t.ann_ms, 1)}ms, 정확 검색과 위 30편 겹침 ${esc(srch.exact_overlap ?? "-")}편.` +
        `<div class="ann-cols"><div><b>인기순 후보</b> <span class="k">모두에게 같은 rank:videos 위 15편에서 고른 5편 (${esc(pop.retrieval)})</span>` +
        `<div class="tw"><table><thead><tr><th>순위</th><th>영상</th><th>인기</th><th>완주 확률</th></tr></thead><tbody>${rowsPop}</tbody></table></div></div>` +
        `<div><b>ANN 후보</b> <span class="k">하린의 벡터로 찾은 30편 중 위 10편 (${esc(ann.retrieval)}, 모델 v${esc(ann.index_version ?? "-")})</span>` +
        `<div class="tw"><table><thead><tr><th>순위</th><th>영상</th><th>장르</th><th>내적</th></tr></thead><tbody>${rowsAnn}</tbody></table></div>` +
        `<span class="k">추천 5편 — ${(ann.items || []).map((i) => `${esc(i.video_id)}(내적 ${annNum(i.ann_score)})`).join(", ")}</span></div></div>`;
      mMark($("#ann-res"), true);
    } catch (e) { $("#ann-say").textContent = (e.labNote ? "" : "실패: ") + e.message; }
    finally { b.disabled = false; }
  });
  async function annUntil(video, exists, name) {
    // 블로그 판: 벡터 DB에 반영되기까지 걸린 시간은 브라우저에서 재지 않고 원본 랩에서 기록한 값(LabRec.series(name), 초)을 쓴다. 기록에 없으면 null로 둔다
    for (let n = 0; n < 75; n++) {
      const d = await mApi(`/retrieval/point?video_id=${encodeURIComponent(video)}`);
      if (d.exists === exists) { const rec = window.LabRec ? window.LabRec.series(name) : null; return { ms: rec && typeof rec.sec === "number" ? rec.sec * 1000 : null, d }; }
      await annWait(200);
    }
    throw new Error("15초 안에 반영되지 않았습니다");
  }
  if ($("#ann-add")) $("#ann-add").addEventListener("click", async () => {
    const b = $("#ann-add");
    b.disabled = true; $("#ann-say").textContent = "카탈로그에 넣는 중입니다...";
    mMark($("#ann-res"), false); $("#ann-res").innerHTML = "";
    try {
      const r = await mPost("/catalog/videos", { video_id: "ent999", title: "새 예능", genre: "variety", channel_id: "ent-ch1", duration_bucket: "SHORT", release_bucket: "NEW" });
      const w = await annUntil("ent999", true, "ann.add");
      $("#ann-say").textContent = "";
      // 블로그 판: 걸린 시간이 없으면 -를 찍는다. 문장에 초가 붙어 있어 도우미의 숫자 부분만 쓴다
      $("#ann-res").innerHTML = `ent999를 카탈로그 DB에 넣었습니다(바뀜 ${esc(r.changed)}). 트리거, 아웃박스, Kafka, 인덱서, 아이템 타워를 지나 벡터 DB에 들어가기까지 <b>${labMs(w.ms === null ? null : w.ms / 1000, 1).replace(/ms$/, "")}초</b> 걸렸습니다.` +
        `<br><span class="k">벡터 DB의 payload ${esc(JSON.stringify(w.d.payload))}</span>`;
      mMark($("#ann-res"), true);
      annStatus();
    } catch (e) { $("#ann-say").textContent = (e.labNote ? "" : "실패: ") + e.message; }
    finally { b.disabled = false; }
  });
  if ($("#ann-del")) $("#ann-del").addEventListener("click", async () => {
    const b = $("#ann-del");
    b.disabled = true; $("#ann-say").textContent = "지움 표시를 하는 중입니다...";
    mMark($("#ann-res"), false); $("#ann-res").innerHTML = "";
    try {
      const r = await mApi("/catalog/videos/ent999", { method: "DELETE" });
      const w = await annUntil("ent999", false, "ann.del");
      $("#ann-say").textContent = "";
      // 블로그 판: 걸린 시간이 없으면 -를 찍는다. 문장에 초가 붙어 있어 도우미의 숫자 부분만 쓴다
      $("#ann-res").innerHTML = `ent999에 지움 표시를 했습니다(${r.deleted ? "지움" : "이미 지운 상태"}). 벡터 DB에서 빠지기까지 <b>${labMs(w.ms === null ? null : w.ms / 1000, 1).replace(/ms$/, "")}초</b> 걸렸고 카탈로그 DB에는 줄이 그대로 남은 채 is_deleted만 참입니다.`;
      mMark($("#ann-res"), true);
      annStatus();
    } catch (e) { $("#ann-say").textContent = (e.labNote ? "" : "실패: ") + e.message; }
    finally { b.disabled = false; }
  });
  if ($("#ann-reindex")) $("#ann-reindex").addEventListener("click", async () => {
    const b = $("#ann-reindex");
    b.disabled = true; $("#ann-say").textContent = "재색인을 요청했습니다...";
    mMark($("#ann-res"), false); $("#ann-res").innerHTML = "";
    annBusy = true;
    try {
      let before = (await mApi("/retrieval/status")).index || {};
      await mPost("/retrieval/reindex");
      // 블로그 판: 기록은 다시 색인이 한 번 끝난 모습뿐이라, 이미 다시 색인한 장면에서 또 누르면 누르기 전의 읽기가 끝난 뒤의 컬렉션을 돌려준다.
      // 요청 뒤 첫 읽기가 아직 처리 중(reindex_requested)이면 그 컬렉션을 옮기기 전 모습으로 삼는다
      const asked = await mApi("/retrieval/status");
      if (asked.reindex_requested) before = asked.index || {};
      let now = asked.index || {};
      for (let n = 0; n < 100 && now.collection === before.collection; n++) { await annWait(300); now = (await mApi("/retrieval/status")).index || {}; }
      const st = await mApi("/retrieval/status");
      $("#ann-say").textContent = "";
      $("#ann-res").innerHTML = now.collection === before.collection ? `<span class="no">30초 안에 바뀌지 않았습니다</span> 인덱서 상태 ${esc((st.indexer || {}).state || "-")} ${esc((st.indexer || {}).last_error || "")}`
        : `별칭 <code>videos</code>를 <b>${esc(before.collection)}</b>에서 <b>${esc(now.collection)}</b>로 옮겼습니다(점 ${esc(now.points)}개, ${annNum((st.indexer || {}).last_reindex_seconds, 2)}초). 옛 컬렉션은 지웠습니다.`;
      mMark($("#ann-res"), true);
      annBusy = false;
      annStatus();
    } catch (e) { $("#ann-say").textContent = (e.labNote ? "" : "실패: ") + e.message; }
    finally { annBusy = false; b.disabled = false; }
  });
  if ($("#ann-bench")) $("#ann-bench").addEventListener("click", async () => {
    const b = $("#ann-bench");
    b.disabled = true; $("#ann-bench-say").textContent = "기록한 결과를 읽는 중입니다...";
    mMark($("#ann-bench-res"), false); $("#ann-bench-res").innerHTML = "";
    try {
      const d = await mPost("/retrieval/bench", {});
      const row = (name, r, p50, p95, inside) => `<tr><td>${name}</td><td>${annNum(r, 3)}</td><td>${annNum(p50, 2)}</td><td>${annNum(p95, 2)}</td><td>${annNum(inside, 2)}</td></tr>`;
      const rows = (d.rows || []).map((r) => row(`ef ${esc(r.ef)}`, r.recall, r.p50_ms, r.p95_ms, r.server_p50_ms)).join("") +
        row("정확 검색", d.exact_recall, d.exact_p50_ms, d.exact_p95_ms, d.exact_server_p50_ms);
      $("#ann-bench-say").textContent = "";
      $("#ann-bench-res").innerHTML = `컬렉션 <code>${esc(d.collection)}</code> — 벡터 ${Number(d.n).toLocaleString()}개, ${esc(d.dim)}차원, 세그먼트 ${esc(d.segments)}개, 쿼리 ${esc(d.queries)}개, 위 ${esc(d.k)}개. ` +
        (d.build_seconds > 0 ? `이번에 벡터를 넣고 HNSW 그래프를 만드는 데 <b>${annNum(d.build_seconds, 1)}초</b> 걸렸습니다.` : "만들어 둔 컬렉션을 다시 썼습니다.") +
        `<div class="tw"><table><thead><tr><th>검색</th><th>재현율</th><th>p50 ms</th><th>p95 ms</th><th>Qdrant 안 p50 ms</th></tr></thead><tbody>${rows}</tbody></table></div>`;
      mMark($("#ann-bench-res"), true);
    } catch (e) { $("#ann-bench-say").textContent = (e.labNote ? "" : "실패: ") + e.message; }
    finally { b.disabled = false; }
  });
  if (mEl("state")) { pollModel(); refreshRuns(); refreshLake(); refreshServers(); labEvery(pollModel, 2000); labEvery(refreshRuns, 15000); labEvery(refreshLake, 15000); labEvery(refreshServers, 3000); }

  // ── 상자 안 제어 ──
  if ($("#pc-pause")) $("#pc-pause").addEventListener("click", async () => { const paused = state && state.processor.ctl.paused === "1"; await post("/ctl/processor", { paused: !paused }); poll(); });
  if ($("#pc-hold")) $("#pc-hold").addEventListener("click", async () => { const hold = state ? parseFloat(state.processor.ctl.hold_sec) : 2; await post("/ctl/processor", { hold_sec: hold > 0 ? 0 : 2 }); poll(); });
  if ($("#pc-delay")) $("#pc-delay").addEventListener("click", async () => { const d = state ? parseInt(state.processor.ctl.delay_ms, 10) : 0; await post("/ctl/processor", { delay_ms: d > 0 ? 0 : 20 }); poll(); });
  if ($("#pc-replay")) $("#pc-replay").addEventListener("click", async () => { await post("/ctl/processor", { replay: true }); poll(); });
  if ($("#api-slow")) $("#api-slow").addEventListener("click", async () => { const s = state ? parseInt(state.api.ctl.slow_ms, 10) : 0; await post("/ctl/api", { slow_ms: s > 0 ? 0 : 300 }); poll(); });
  if ($("#send-form")) $("#send-form").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const fd = new FormData(ev.target);
    const body = { user_id: fd.get("user_id"), video_id: fd.get("video_id"), action: fd.get("action") };
    if (fd.get("ts")) body.ts = parseInt(fd.get("ts"), 10);
    const r = await post("/events", body);
    flowDot("ar1");
    $("#pr-recent").insertAdjacentHTML("afterbegin", `<div><span class="hl">${esc(r.key)}</span> <span class="k">${esc(body.video_id)} ${esc(body.action)}</span> → p${r.partition} <span class="k">#${r.offset}</span> (방금)</div>`);
  });

  // ── 실험 ──
  const res = (name) => $(`.exp[data-exp="${name}"] .res`);
  // 블로그 판: 엔진 답의 ms 칸을 찍는다. 장비가 내던 시간이라 null 이면 -만 찍고, 설정에서 정해지는 값은 받은 숫자에 ms를 붙인다
  const msOrDash = (v) => (v === null || v === undefined ? "-" : v + "ms");
  // 블로그 판: 기록 재생의 409 lab_not_recorded 답에 찍을 안내를 길잡이 데이터의 안내(n)에서 고른다. 그 단추가 바꾸지 않는 설정이
  // 처음 값과 달라서 온 답(reason 이 settings)이면 recSettings, 기록에 없는 요청이면 notRecorded 다
  const labRecNote = (resp, n) => (resp && resp.reason === "settings" && n.recSettings) || n.notRecorded || "";
  // 블로그 판: 기록 재생 경로의 답(exchange 의 결과)을 본다. 기록이 답하지 않은 요청(409 lab_not_recorded)이면 결과 칸에
  // labRecNote 가 고른 안내를 찍고 false 를 돌려준다. 그 밖의 실패는 api 처럼 던진다
  const labRecorded = (out, rec) => {
    const note = rec.status === 409 && rec.resp && rec.resp.error === "lab_not_recorded" ? labRecNote(rec.resp, (window.LabGuide || {}).notices || {}) : "";
    if (note) { out.innerHTML = `<span class="no">${esc(note)}</span>`; return false; }
    if (rec.status < 200 || rec.status >= 300) throw new Error(`${rec.status} ${rec.path}`);
    return true;
  };
  // 블로그 판: 결과 칸에 원본 랩에서 기록한 값이 그려져 있으면 data-lab-rec="1"을 단다. 틀(lab-shell.js)은 이 표시가 있는 동안만
  // 기록 재생 카드의 결과 아래에 안내 줄을 보인다. 진행 문구, 되돌리기 출력, 빈 상태 안내, 409 안내, 실패 문구에는 달지 않는다
  const labRecMark = (out, on) => {
    if (!out) return;
    if (on) out.setAttribute("data-lab-rec", "1");
    else out.removeAttribute("data-lab-rec");
  };
  const statNow = async (key) => { const st = await api("/state"); return (st.processor.stat || {})[key] || 0; };
  const featureOf = async (u, v) => (await api(`/features/${encodeURIComponent(u)}/${encodeURIComponent(v)}`)).features || {};
  // 처리기가 그 키에 이벤트 n건을 적용할 때까지 기다린다 (최대 maxMs). 고정 시간으로 기다리면 처리기가 막 뜬 직후에 빈 값을 읽는다
  const waitFeature = async (u, v, minEvents, maxMs) => {
    const t0 = performance.now();
    let f = {};
    while (performance.now() - t0 < maxMs) { f = await featureOf(u, v); if ((f.events || 0) >= minEvents) return f; await sleep(400); }
    return f;
  };
  const sec = (f) => (f.playtime_sec === undefined ? "아직 없음" : f.playtime_sec + "초");
  const holdSec = () => (state ? parseFloat(state.processor.ctl.hold_sec || "2") : 2);
  async function busy(btn, fn) {
    const all = $$(".btn.go", btn.closest(".exp"));
    all.forEach((b) => (b.disabled = true));
    // 블로그 판: 누를 때마다 결과 칸의 기록 표시를 먼저 지운다. 기록한 값을 다 그린 카드만 그 뒤에 다시 달고, 실패로 끝나면 다시 지운다
    const card = btn.closest(".exp");
    if (card) labRecMark(res(card.dataset.exp), false);
    try { await fn(); } catch (e) { const out = res(btn.closest(".exp").dataset.exp); labRecMark(out, false); out.innerHTML = `<span class="no">실패</span> ${esc(e.message)}`; }
    finally { all.forEach((b) => (b.disabled = false)); }
  }
  const sentLine = (r) => {
    const byP = {};
    (r.sent || []).forEach((m) => { byP[m.partition] = (byP[m.partition] || 0) + 1; });
    return `보냄 ${r.count}건 → ` + Object.entries(byP).sort().map(([p, n]) => `p${p} ${n}건`).join(", ");
  };

  let bulkheadPlain = null;   // 17번 — 한도 없이 돌린 결과를 기억해 두고 한도를 건 결과와 나란히 보여 준다
  const handlers = {
    sample: async (btn) => {
      const out = res("sample");
      out.innerHTML = "보내는 중...";
      const r = await post("/scenario/sample");
      out.innerHTML = `${sentLine(r)}. 처리기가 집계할 때까지 기다리는 중입니다...`;
      let chk = null;
      for (let i = 0; i < 24; i++) { await sleep(500); chk = await api(`/check/sample?run=${r.run}`); if (chk.ok) break; }
      out.innerHTML = `${sentLine(r)}<br>검증 ${chk.ok ? '<span class="ok">OK — 기대 답과 같음</span>' : '<span class="no">다름</span>'}` +
        `<table><thead><tr><th>키</th><th>기대</th><th>실제</th><th></th></tr></thead><tbody>` +
        chk.rows.map((x) => `<tr><td><code>${esc(x.key)}</code></td><td>${esc(x.expected)}</td><td>${esc(x.actual)}</td><td>${x.ok ? '<span class="ok">OK</span>' : '<span class="no">다름</span>'}</td></tr>`).join("") +
        `</tbody></table>` + (r.run > 1 ? `<span class="k">두 번째부터는 앞 결과와 섞이지 않게 이름 뒤에 _${r.run}을 붙입니다.</span>` : "");
    },
    duplicate: async () => {
      const out = res("duplicate");
      const before = await statNow("dup_dropped");
      out.innerHTML = "보내는 중...";
      const r = await post("/scenario/duplicate");
      out.innerHTML = `${sentLine(r)} (<code>${esc(r.user_id)}</code>). 이벤트 3개 중 마지막 PAUSE가 세 번 들어갔고 이제 기다리는 중입니다...`;
      await sleep(holdSec() * 1000 + 800);
      const f = await waitFeature(r.user_id, r.video_id, 3, 8000);
      const after = await statNow("dup_dropped");
      const ok = after - before === 2 && f.playtime_sec === 60;
      out.innerHTML = `${sentLine(r)}<br>재생 시간 <b>${sec(f)}</b> (기대 60초), 중복 버림 <b>+${after - before}</b> (기대 +2) ${ok ? '<span class="ok">OK</span>' : '<span class="no">다름</span>'}<br><span class="k">같은 event_id는 SET NX가 실패해 버려지는데, 이런 중복 제거가 없으면 PAUSE가 세 번 적용됩니다.</span>`;
    },
    out_of_order: async (btn) => {
      const out = res("out_of_order");
      const hold = parseFloat(btn.dataset.hold);
      await post("/ctl/processor", { hold_sec: hold });
      out.innerHTML = `hold를 ${hold}초로 두고 보내는 중입니다...`;
      const r = await post("/scenario/out_of_order");
      out.innerHTML = `${sentLine(r)} (<code>${esc(r.user_id)}</code>). START, PAUSE, PLAY 순서로 보냈고 이제 기다리는 중입니다...`;
      await sleep(hold * 1000 + 800);
      const f = await waitFeature(r.user_id, r.video_id, 3, 8000);
      const expect = hold > 0 ? 60 : 0;
      out.innerHTML = `${sentLine(r)}<br>hold ${hold}초 → 재생 시간 <b>${sec(f)}</b> (기대 ${expect}초) ${f.playtime_sec === expect ? '<span class="ok">OK</span>' : '<span class="no">다름</span>'}` +
        (hold > 0 ? `<br><span class="k">버퍼에서 시각순으로 다시 정렬해 PLAY가 PAUSE 앞으로 갔고 처리기의 「순서 바로잡음」도 늘었습니다.</span>`
                  : `<br><span class="k">PAUSE가 먼저 와서 「PLAY 없음, 무시」로 처리됐고 뒤에 온 PLAY는 이미 지난 시각이라 「늦어서 버림」으로 버려져 60초가 사라졌습니다.</span>`);
      if (hold === 0) await post("/ctl/processor", { hold_sec: 2 });
    },
    late: async () => {
      const out = res("late");
      const before = await statNow("late_dropped");
      out.innerHTML = `START, PLAY, END를 보내고 ${(holdSec() + 1.5).toFixed(1)}초 뒤에 PAUSE를 보내는 중입니다...`;
      const r = await post("/scenario/late");
      await sleep(holdSec() * 1000 + 800);
      const f = await waitFeature(r.user_id, r.video_id, 3, 8000);
      await sleep(500);
      const after = await statNow("late_dropped");
      const ok = after - before === 1 && f.playtime_sec === 90;
      out.innerHTML = `보냄 3건 + ${r.then.waited_sec}초 뒤 1건 (<code>${esc(r.user_id)}</code>)<br>재생 시간 <b>${sec(f)}</b> (기대 90초), 늦어서 버림 <b>+${after - before}</b> (기대 +1) ${ok ? '<span class="ok">OK</span>' : '<span class="no">다름</span>'}<br><span class="k">그 키는 이미 END(ts+100)까지 처리했는데 PAUSE(ts+50)가 들어왔고 이를 거꾸로 적용하면 상태가 깨지므로 버립니다. 다시 읽기에서는 네 건이 한 번에 들어와 시각순으로 정렬되므로 결과가 40초로 바뀝니다.</span>`;
    },
    flood: async (btn) => {
      const out = res("flood");
      if (btn.dataset.mode === "fast") { await post("/ctl/processor", { delay_ms: 0 }); out.innerHTML = "delay를 0으로 돌렸으니 개요 페이지 Kafka 상자에서 lag가 빠지는지 봅니다."; return; }
      await post("/ctl/processor", { delay_ms: 20 });
      out.innerHTML = "처리기를 건당 20ms로 늦추고 1000건을 보내는 중입니다...";
      const r = await post("/scenario/flood?n=1000");
      out.innerHTML = `${sentLine(r)}<br><span class="k">1000건을 20ms씩 처리하면 20초쯤 걸리며 Kafka 막대의 빨간 부분으로 보이는 lag는 「되돌리기」를 누르면 바로 빠집니다. 영상 10편이 생겨서 랭킹과 추천에도 쓸 데이터가 마련됐습니다.</span>`;
    },
    pause: async (btn) => {
      const out = res("pause");
      if (btn.dataset.mode === "resume") { await post("/ctl/processor", { paused: false }); out.innerHTML = "재개했으며 지금 커밋 오프셋이 끝 오프셋을 따라잡는 중입니다."; return; }
      await post("/ctl/processor", { paused: true });
      await sleep(600);
      const r = await post("/scenario/flood?n=100");
      out.innerHTML = `처리기를 멈추고 ${sentLine(r)}<br><span class="k">끝 오프셋은 늘었는데 커밋 오프셋은 그대로이며 이 둘의 차이가 lag입니다. 「재개」를 누르면 lag가 한꺼번에 빠집니다.</span>`;
    },
    replay: async () => {
      const out = res("replay");
      const before = await api("/state");
      const replays = before.processor.stat.replays || 0;
      await post("/ctl/processor", { replay: true });
      out.innerHTML = "집계를 지우고 오프셋을 0으로 돌리는 중입니다...";
      // 블로그 판: 재처리에 걸린 초는 엔진의 시계가 정한다. 가상 랩의 시계로 센다
      const t0 = window.LabBackend.now() * 1000;
      let cleared = null, after = null;
      for (let i = 0; i < 90; i++) {
        await sleep(700);
        const s = await api("/state");
        if ((s.processor.stat.replays || 0) > replays && cleared === null) cleared = s.redis.dbsize;
        if (cleared !== null) out.innerHTML = `지운 직후 Redis 키 ${fmt(cleared)}개. Kafka ${fmt(s.kafka.end_total)}건까지 처음부터 다시 읽는 중입니다. 적용 ${fmt(s.processor.stat.processed || 0)}건, lag ${fmt(s.kafka.lag_total)}`;
        // 블로그 판: 버퍼 수는 숫자로 오므로 숫자로 비교한다. Kafka에 남은 메시지(파티션마다 끝 - 시작의 합)가 0건이면 다시 적용할 것이 없으므로 끝난 것으로 본다
        const left = (s.kafka.partitions || []).reduce((n, p) => n + (p.end - p.begin), 0);
        if (cleared !== null && s.kafka.lag_total === 0 && Number(s.processor.info.buffered) === 0 && ((s.processor.stat.processed || 0) > 0 || left === 0)) { after = s; break; }
      }
      if (!after) { out.innerHTML += '<br><span class="no">90초 안에 끝나지 않았으니 처리기가 느리게(delay) 설정돼 있는지 확인합니다.</span>'; return; }
      // 블로그 판: 시작 때와 같은 가상 랩의 시계로 센다
      const secs = ((window.LabBackend.now() * 1000 - t0) / 1000).toFixed(1);
      out.innerHTML = `Redis 키 지우기 전 ${fmt(before.redis.dbsize)}개 → 지운 직후 ${fmt(cleared)}개 → 다시 읽은 뒤 ${fmt(after.redis.dbsize)}개. Kafka ${fmt(after.kafka.end_total)}건까지 ${secs}초 동안 다시 읽었습니다 (적용 ${fmt(after.processor.stat.processed)}, 중복 버림 ${fmt(after.processor.stat.dup_dropped || 0)}, 늦어서 버림 ${fmt(after.processor.stat.late_dropped || 0)})<br><span class="k">Kafka는 컨슈머가 읽어도 메시지를 지우지 않고 보관 기간 7일 동안 남겨 두므로 남은 메시지로 집계를 다시 만들며, 이때 중복은 다시 버려지고 처음에 늦게 와서 버렸던 이벤트는 이번에는 적용될 수 있습니다. 「Kafka N건」은 끝 오프셋을 더한 수라 지워진 메시지까지 세는데 보관 기간이 지나 지워진 메시지로 만들었던 집계는 돌아오지 않습니다.</span>`;
    },
    batch: async () => {
      const out = res("batch");
      const st = await api("/state");
      let pairs = st.redis.features.pairs.map((p) => [p.user_id, p.video_id]);
      if (!pairs.length) { out.innerHTML = '<span class="no">피처가 아직 없습니다. 1번이나 5번 실험을 먼저 누릅니다.</span>'; return; }
      pairs = Array.from({ length: 100 }, (_, i) => pairs[i % pairs.length]);
      out.innerHTML = "브라우저에서 단건 100번 부르는 중입니다...";
      // 블로그 판: 단건 100번과 배치 1번 요청은 그대로 가상 랩에 보내 핫키 집계가 오르게 한다. HTTP 요청에 걸린 시간은 장비가 내던 값이라
      // 브라우저에서 재지 않고, 서버 안의 측정(/experiment/single-vs-batch)과 같이 원본 랩에서 기록한 값(LabRec.series("exp8"))을 찍는다
      for (const [u, v] of pairs) await api(`/features/${encodeURIComponent(u)}/${encodeURIComponent(v)}`);
      out.innerHTML = "배치 1번 부르는 중입니다...";
      await post("/features/batch", { pairs });
      out.innerHTML = "서버 안에서 Redis와 모델을 측정 중입니다...";
      const sv = await post("/experiment/single-vs-batch?n=100");
      const http = window.LabRec.series("exp8");
      const httpSingle = http.single_ms, httpBatch = http.batch_ms;
      const row = (label, a, b) => {
        const max = Math.max(a, b, 1e-9);
        return `<div class="lb">${label}</div><div class="bb"><span class="a" style="width:${(a / max) * 100}%"></span></div><div class="vv">단건 100번 ${a.toFixed(1)}ms</div>` +
               `<div class="lb"></div><div class="bb"><span style="width:${(b / max) * 100}%"></span></div><div class="vv">배치 1번 ${b.toFixed(1)}ms (${(a / Math.max(b, 1e-9)).toFixed(1)}배)</div>`;
      };
      out.innerHTML = `<div class="cmp">${row("HTTP 요청", httpSingle, httpBatch)}${row("Redis 왕복", sv.redis.single_ms, sv.redis.batch_ms)}${row("모델 계산", sv.model.single_ms, sv.model.batch_ms)}</div>` +
        `<span class="k">HTTP는 요청마다 왕복과 헤더가 붙고 Redis는 왕복 ${sv.redis.single_round_trips}번 대 ${sv.redis.batch_round_trips}번이고 모델은 신경망 계산(forward) 100번 대 1번입니다. 결과는 ${sv.same_result ? "같습니다" : "다릅니다"}.</span>`;
      labRecMark(out, true);   // 블로그 판: 위 막대 셋은 기록한 값이다
    },
    recommend: async () => {
      const out = res("recommend");
      const u = $("#rec-user").value.trim() || "u1";
      out.innerHTML = "부르는 중...";
      const r = await api(`/recommend/${encodeURIComponent(u)}?k=5`);
      flowDot("ar4", "b");
      // 블로그 판: 모델 서버가 낸 점수는 가상 랩에 없어 null 로 온다. null 점수와 null 시간은 -로 찍는다
      const items = (r.items || []).map((it) => `<code>${esc(it.video_id)}</code>${it.score === null ? " -" : it.score !== undefined ? ` ${it.score}` : ""}${it.why ? ` (${esc(it.why)})` : ""}`).join(", ") || "없음";
      const modelPart = r.timings.model_server_ms !== undefined ? `, 모델 서버 왕복 ${msOrDash(r.timings.model_server_ms)}` : (r.timings.model_ms !== undefined ? `, 모델 ${msOrDash(r.timings.model_ms)}` : "");
      out.innerHTML = `<b>${esc(u)}</b> → 캐시 <span class="${r.cache === "HIT" ? "ok" : "no"}">${r.cache}</span>, 출처 <b>${esc(r.source)}</b>${r.backend ? `, 점수는 <b>${esc(r.backend)}</b>` : ""}${r.ttl_sec !== undefined ? `, TTL ${r.ttl_sec}초` : ""}, 걸린 시간 ${msOrDash(r.timings.total_ms)}` +
        (r.timings.redis_ms !== undefined ? ` (Redis ${msOrDash(r.timings.redis_ms)}${modelPart})` : "") + (r.backend_error ? `<br><span class="no">${esc(r.backend_error)}</span>` : "") + `<br>추천: ${items}` +
        (r.source === "fallback" ? `<br><span class="k">${r.timed_out_after_ms}ms 안에 답이 오지 않아 메모리에 둔 인기순으로 대신 답했습니다.</span>` : r.cache === "HIT" ? `<br><span class="k">캐시 Redis에서 그대로 꺼냈고 모델은 돌지 않았습니다.</span>` : `<br><span class="k">랭킹 상위를 후보로 뽑아 다 본 영상은 빼고 모델 점수로 정렬한 뒤 결과를 캐시에 넣었습니다.</span>`);
    },
    slow: async (btn) => {
      const out = res("slow");
      if (btn.dataset.mode === "off") { await post("/ctl/api", { slow_ms: 0 }); out.innerHTML = "Redis 느리게를 껐으며 이제 추천이 다시 모델로 답합니다."; return; }
      await post("/ctl/api", { slow_ms: 300 });
      await post("/ctl/flush-cache");
      const u = $("#rec-user").value.trim() || "u1";
      out.innerHTML = "Redis를 300ms 늦추고 캐시를 비운 뒤 추천을 부르는 중입니다...";
      const r = await api(`/recommend/${encodeURIComponent(u)}?k=5`);
      // 블로그 판: 걸린 시간이 없으면(null) -를 찍는다
      out.innerHTML = `<b>${esc(u)}</b> → 출처 <span class="${r.source === "fallback" ? "no" : "ok"}">${esc(r.source)}</span>, 걸린 시간 ${msOrDash(r.timings.total_ms)}` +
        (r.source === "fallback" ? `<br><span class="k">타임아웃 ${r.timed_out_after_ms}ms를 넘겨 인기순 폴백이 나갔는데, 폴백이 없었다면 이 요청은 300ms 넘게 걸리고 그런 요청이 쌓이면 서버가 막힙니다. 「되돌리기」를 눌러 끕니다.</span>` : `<br><span class="k">폴백이 아니라 모델 답이 왔으니 타임아웃이 느림보다 길게 잡혀 있는지 확인합니다.</span>`);
    },
    history_budget: async (btn) => {
      const out = res("history_budget");
      const mode = btn.dataset.mode;
      const off = { history_slow_ms: 0, history_timeout_ms: 0, history_retries: 0, history_slow_once: 0 };
      if (mode === "off") { await post("/ctl/api", off); out.innerHTML = "지연, 예산, 다시 시도를 모두 껐으며 이제 추천이 평소대로 답합니다."; return; }
      const set = { slow: { ...off, history_slow_ms: 300 }, budget: { ...off, history_slow_ms: 300, history_timeout_ms: 50 },
        retry: { history_slow_ms: 300, history_timeout_ms: 50, history_retries: 1, history_slow_once: 1 } }[mode];
      await post("/ctl/api", set);
      const u = "f39";   // 그림과 같은 값이 나오게 유진으로 고정한다
      out.innerHTML = "추천을 부르는 중입니다...";
      const r = await api(`/recommend/${encodeURIComponent(u)}?k=5&nocache=1`);
      const h = r.history, d = r.degraded || [];
      // 블로그 판: 걸린 시간이 없으면(null) -를 찍는다
      out.innerHTML = `<b>${esc(u)}</b> → 출처 <span class="${r.source === "fallback" ? "no" : "ok"}">${esc(r.source)}</span>, 걸린 시간 ${msOrDash(r.timings.total_ms)}, 낮춘 것 <b>${d.length ? esc(d.join(", ")) : "없음"}</b>` +
        (h ? `<br>시청 기록 읽기: 시도 ${h.attempts}번, ${h.ms}ms, 예산 ${h.timeout_ms ? h.timeout_ms + "ms" : "없음"}` : "") +
        `<br>추천: ${(r.items || []).map((x) => esc(x.video_id)).join(", ")}` +
        `<br><span class="k">${r.source === "fallback" ? "시청 기록 읽기 하나가 늦어 계산 전체가 200ms를 넘겼으며 계산을 버리고 인기순을 돌려줬습니다." :
          d.length ? "예산에서 기다리기를 멈추고 시청 기록을 빈 것으로 둔 채 모델 점수를 냈으며 이렇게 낸 결과는 캐시에 넣지 않습니다." :
          "둘째 시도가 예산 안에 답해 평소와 같은 추천이 나왔습니다."}</span>`;
    },
    scale: async (btn) => {
      const out = res("scale");
      // 블로그 판: 둘째 처리기를 켜고 끄는 단추는 POST /ctl/scale 을 보내고 배정을 바로 한 번 그린 뒤, 파티션을 다시 나누는 시간이 지난 4초 뒤에 다시 그린다
      if (btn.dataset.mode === "on" || btn.dataset.mode === "off") {
        await post("/ctl/scale", { on: btn.dataset.mode === "on" });
        await handlers.scale({ dataset: { mode: "watch" } });
        await sleep(4000);
      }
      out.innerHTML = "배정을 읽는 중입니다...";
      const [st, tp] = await Promise.all([api("/state"), api("/inspect/kafka/topic")]);
      const insts = st.processor.info.instances || [];
      const members = tp.group.members || [];
      out.innerHTML = `처리기 <b>${insts.length}</b>대, 컨슈머 그룹 <code>${esc(tp.group.id)}</code> 상태 <b>${esc(tp.group.state)}</b>, 배정 방식 ${esc(tp.group.protocol || "-")}` +
        `<table><thead><tr><th>처리기</th><th>맡은 파티션</th><th>버퍼</th></tr></thead><tbody>` +
        insts.map((i) => `<tr><td><code>${esc(i.instance)}</code></td><td>${i.assignment.length ? i.assignment.map((x) => "p" + x).join(" ") : "배정 대기"}</td><td class="num">${i.buffered}</td></tr>`).join("") +
        `</tbody></table>` +
        `<span class="k">Kafka가 보는 멤버 ${members.length}명: ${members.map((m) => `${esc(m.client_id)} → ${m.partitions.map((x) => "p" + x).join(" ") || "없음"}`).join(", ") || "없음"}. ` +
        (insts.length >= 2 ? "지금은 2대가 파티션을 나눠 맡고 있으며 「둘째 처리기 내리기」로 1대로 되돌리면 남은 처리기가 파티션 4개를 다시 다 맡습니다." : "지금은 1대가 파티션 4개를 다 맡고 있으니 「둘째 처리기 추가」를 누르고 몇 초 뒤 다시 누릅니다.") + `</span>`;
    },
    ratelimit: async (btn) => {
      const out = res("ratelimit");
      const mode = btn.dataset.mode;
      if (mode === "off") { await post("/ctl/api", { rate_limit_rps: 0, quota_per_min: 0 }); out.innerHTML = "한도를 껐습니다"; return; }
      const client = `exp13-${Math.random().toString(16).slice(2, 6)}`;
      if (mode === "rate") await post("/ctl/api", { rate_limit_rps: 2, rate_limit_burst: 3, quota_per_min: 0 });
      else await post("/ctl/api", { rate_limit_rps: 0, quota_per_min: 5 });
      out.innerHTML = `클라이언트 <code>${esc(client)}</code>로 8번 보내는 중입니다...`;
      const rows = [];
      try {
        for (let i = 1; i <= 8; i++) {
          const rec = await exchange("/features/u1/v1", { headers: { "X-Client-Id": client } });
          const b = rec.resp || {};
          rows.push({ i, status: rec.status, note: rec.status === 429 ? `${esc(b.error)} — ${b.retry_after_ms !== undefined ? `Retry-After ${b.retry_after_ms}ms` : `이번 분 ${b.used}건째, ${b.resets_in_sec}초 뒤 초기화`}` : "통과" });
        }
      } finally {
        await post("/ctl/api", { rate_limit_rps: 0, quota_per_min: 0 });
      }
      const blocked = rows.filter((r) => r.status === 429).length;
      out.innerHTML = `${mode === "rate" ? "초당 2건, 버스트 3건으로" : "분당 5건 쿼터로"} 8번 보냈습니다. 통과 <b>${8 - blocked}</b>, 429 <b class="no">${blocked}</b>` +
        `<table><thead><tr><th>번째</th><th>상태</th><th>응답</th></tr></thead><tbody>` +
        rows.map((r) => `<tr><td class="num">${r.i}</td><td class="${r.status === 429 ? "no" : "ok"}">${r.status}</td><td>${r.note}</td></tr>`).join("") + `</tbody></table>` +
        `<span class="k">${mode === "rate" ? "버스트 3건은 바로 통과하고 그다음부터는 초당 2건 속도로만 들어가므로 한 사용자가 폭주해도 뒤의 Redis와 모델은 그 속도 이상을 받지 않습니다." : "쿼터는 Redis의 INCR로 세므로 API 서버가 여러 대여도 같은 수를 보며 분이 바뀌면 다시 0이 됩니다."} 개요 페이지 API 상자의 429 숫자가 늘었고 한도는 다시 껐습니다.</span>`;
    },
    auth: async (btn) => {
      const out = res("auth");
      const mode = btn.dataset.mode;
      if (mode === "svc") {
        const t = await api("/auth/service-token");
        out.innerHTML = `API가 모델 서버를 부를 때 붙이는 토큰의 본문(payload)<pre class="raw">${esc(JSON.stringify(t.payload, null, 2))}</pre><span class="k">${esc(t.used_for)} 사람 대신 서비스가 주체(sub)이고 받는 서비스(aud)와 할 수 있는 일(scope)이 적혀 있는데, 실제로는 mTLS(양쪽 인증서)나 서비스 메시가 이 일을 대신하기도 합니다.</span>`;
        return;
      }
      if (mode === "body") {
        out.innerHTML = "본문 한도를 1KB로 낮추고 3KB를 보내는 중입니다...";
        await post("/ctl/api", { max_body_kb: 1 });
        let big;
        try { big = await exchange("/events/batch", { method: "POST", body: JSON.stringify({ events: [], pad: "x".repeat(3000) }) }); }
        finally { await post("/ctl/api", { max_body_kb: 64 }); }
        const bad = await exchange("/events", { method: "POST", body: JSON.stringify({ user_id: "u1" }) });
        const bb = bad.resp || {};
        out.innerHTML = `<table><thead><tr><th>보낸 요청</th><th>상태</th><th>응답</th></tr></thead><tbody>` +
          `<tr><td>3KB 본문 (한도 1KB)</td><td class="no">${big.status}</td><td>${esc((big.resp || {}).error || "")} — ${esc((big.resp || {}).why || "")}</td></tr>` +
          `<tr><td>{"user_id":"u1"}만 보냄</td><td class="no">${bad.status}</td><td>${esc(bb.error || "")} — ${(bb.detail || []).map((d) => `${esc(d.where)}: ${esc(d.msg)}`).join(", ")}</td></tr>` +
          `</tbody></table><span class="k">둘 다 뒤 서비스(Kafka, Redis)에 닿기 전에 게이트웨이가 돌려보냈는데, 큰 본문은 읽기도 전에 Content-Length로 걸러내고 틀린 본문은 스키마(pydantic)로 걸러냅니다. 한도는 64KB로 되돌렸습니다.</span>`;
        return;
      }
      out.innerHTML = "세 번 부르는 중입니다...";
      const noTok = await exchange("/secure/features/u1/v1");
      const t1 = await post("/auth/token", { client: "web-app", scopes: ["recommend:read"] });
      const wrong = await exchange("/secure/features/u1/v1", { headers: { Authorization: `Bearer ${t1.token}` } });
      const t2 = await post("/auth/token", { client: "web-app", scopes: ["features:read"] });
      const good = await exchange("/secure/features/u1/v1", { headers: { Authorization: `Bearer ${t2.token}` } });
      const d = (rec) => (rec.resp && rec.resp.detail) || rec.resp || {};
      // 블로그 판: 가상 랩에 이 사용자와 영상의 피처가 아직 없으면 playtime_sec 칸이 비어 오므로 -를 찍는다
      const goodSec = (good.resp.features || {}).playtime_sec;
      out.innerHTML = `<table><thead><tr><th>보낸 요청</th><th>상태</th><th>응답</th></tr></thead><tbody>` +
        `<tr><td>토큰 없이</td><td class="no">${noTok.status}</td><td>${esc(d(noTok).error || "")} — ${esc(d(noTok).why || "")}</td></tr>` +
        `<tr><td>스코프 recommend:read 토큰</td><td class="no">${wrong.status}</td><td>${esc(d(wrong).error || "")} — 필요 ${esc(d(wrong).need || "")}, 가진 것 ${esc((d(wrong).have || []).join(" ") || "없음")}</td></tr>` +
        `<tr><td>스코프 features:read 토큰</td><td class="ok">${good.status}</td><td>playtime_sec ${goodSec === undefined || goodSec === null ? "-" : esc(String(goodSec))}, 호출자 ${esc((good.resp.auth || {}).sub || "")}</td></tr>` +
        `</tbody></table>맞는 토큰의 세 조각 중 가운데를 풀면 나오는 본문(payload)입니다.<pre class="raw">${esc(JSON.stringify(t2.payload, null, 2))}</pre>` +
        `<span class="k">401은 「누구인지 모른다」, 403은 「누구인지는 알지만 이 일은 못 한다」는 뜻입니다. API는 토큰의 서명과 만료만 확인하고 안에 적힌 스코프를 보므로 인증 서버를 매번 부르지 않아도 됩니다. 실제로는 SSO가 발급한 토큰을 공개키로 검증합니다.</span>`;
    },
    breaker: async (btn) => {
      const out = res("breaker");
      if (btn.dataset.mode === "reset") { await post("/ctl/breaker/reset"); await post("/ctl/api", { model_fail: 0 }); out.innerHTML = "브레이커를 닫고 장애 주입을 껐으며 추천 백엔드는 그대로입니다."; return; }
      // 블로그 판: 이전 추천 백엔드는 1초마다 읽어 둔 값(state)이 아니라 17번, 18번처럼 누를 때 /state 를 새로 읽어 가져온다.
      // 읽어 둔 값은 다른 실험이 방금 바꾼 백엔드를 아직 모를 수 있다
      const prev = (await api("/state")).api.ctl.model_backend || "numpy";
      await post("/ctl/breaker/reset");
      await post("/ctl/api", { model_backend: "bentoml", model_fail: 1 });
      const rows = [];
      const brKo = (s) => ({ closed: "닫힘", open: "열림", half_open: "반쯤 열림" }[s] || s);
      const draw = (note) => {
        out.innerHTML = `<table><thead><tr><th>단계</th><th>호출</th><th>점수 낸 곳</th><th>브레이커</th><th>설명</th></tr></thead><tbody>` +
          rows.map((r, i) => `<tr><td class="num">${i + 1}</td><td><code>${esc(r.call)}</code></td><td>${esc(r.backend)}</td><td class="${r.state === "closed" ? "ok" : "no"}">${brKo(r.state)}</td><td>${r.note}</td></tr>`).join("") +
          `</tbody></table>${note || ""}`;
      };
      try {
        for (let i = 1; i <= 4; i++) {
          const r = await api(`/recommend/cb-${i}?k=3&nocache=1`);
          rows.push({ call: `/recommend/cb-${i}`, backend: r.backend, state: r.timings.breaker || "-", note: r.backend_error ? esc(r.backend_error) : "모델 서버 응답" });
          draw("장애를 주입하는 중입니다...");
          await sleep(300);
        }
        await post("/ctl/api", { model_fail: 0 });
        for (let s = 0; s < 14; s++) {
          const st = await api("/state");
          const b = st.api.breaker;
          if (b.state !== "open") break;
          draw(`<span class="k">장애 주입을 껐는데 브레이커가 열려 있어 ${b.half_open_in_sec}초 뒤에 한 번 시험하려고 기다리는 중입니다...</span>`);
          await sleep(1000);
        }
        const r = await api(`/recommend/cb-test?k=3&nocache=1`);
        // 블로그 판: 모델 서버 왕복 시간은 장비가 내던 값이라 null 로 온다. 그때는 -를 찍는다
        rows.push({ call: "/recommend/cb-test", backend: r.backend, state: r.timings.breaker || "-", note: r.backend_error ? esc(r.backend_error) : `모델 서버 응답 ${r.timings.model_server_ms !== undefined ? msOrDash(r.timings.model_server_ms) : ""}` });
        const fin = await api("/state");
        const b = fin.api.breaker;
        draw(`<span class="k">끝 상태 <b>${brKo(b.state)}</b>. 호출 ${b.stats.calls}번 중 실패 ${b.stats.failures}, 부르지 않고 바로 폴백 ${b.stats.short_circuits}번, 열림 ${b.stats.opened}번, 닫힘 ${b.stats.closed}번. ` +
          (b.state === "closed" ? "3번 실패에 열리고 열린 동안은 모델 서버를 아예 부르지 않다가 10초 뒤 한 번 시험해 성공하자 닫혔습니다." : "시험 호출이 실패해 다시 열렸습니다.") +
          ` 추천 백엔드는 ${esc(prev)}로 되돌렸습니다.</span>`);
      } finally {
        await post("/ctl/api", { model_backend: prev, model_fail: 0 });
      }
    },
    hot: async (btn) => {
      const out = res("hot");
      if (btn.dataset.mode === "reset") { await post("/ctl/reset-hot"); out.innerHTML = "핫키 집계를 지웠습니다"; return; }
      const st = await api("/state");
      const pairs = st.redis.features.pairs.map((p) => [p.user_id, p.video_id]);
      if (!pairs.length) { out.innerHTML = '<span class="no">피처가 아직 없습니다. 1번이나 5번 실험부터 누릅니다.</span>'; return; }
      if (btn.dataset.mode === "spread") await post("/ctl/reset-hot");   // 고르게 퍼지는 모양이 보이게 먼저 비운다
      const targets = btn.dataset.mode === "one" ? Array.from({ length: 300 }, () => pairs[0]) : Array.from({ length: 300 }, (_, i) => pairs[Math.floor(i / 10) % pairs.length]);
      out.innerHTML = `${btn.dataset.mode === "one" ? "한 키에" : "30개 키에"} 300번 조회하는 중입니다...`;
      // 블로그 판: 300번 조회에 걸린 시간은 결과 문장에 찍지 않으므로 재지 않는다
      for (let i = 0; i < targets.length; i += 20) await Promise.all(targets.slice(i, i + 20).map(([u, v]) => api(`/features/${encodeURIComponent(u)}/${encodeURIComponent(v)}`)));
      out.innerHTML = `300번 조회했습니다. 핫키 막대는 개요 페이지 Redis 상자에서 봅니다.<br><span class="k">${btn.dataset.mode === "one" ? "한 키에 몰리면 Redis가 여러 대여도 그 키를 가진 한 대가 다 받는데, 실제로는 그 값을 서버 메모리에 잠깐 복사해 두거나(로컬 캐시) 키 뒤에 번호를 붙여 여러 개로 나누는 방법으로 대응합니다." : "고르게 퍼지면 어느 한 노드에도 조회가 몰리지 않습니다."}</span>`;
    },
    bulkhead: async (btn) => {
      const out = res("bulkhead");
      if (btn.dataset.mode === "reset") { await post("/ctl/api", { bulkhead_client: 0, model_pool: 0 }); await post("/ctl/reset-bulkhead"); out.innerHTML = "호출자 한도와 모델 슬롯을 0으로 두어 껐고 추천 백엔드는 그대로입니다."; return; }
      const guard = btn.dataset.mode === "guard";
      const prev = (await api("/state")).api.ctl.model_backend;
      await post("/ctl/api", { model_backend: "bentoml", bulkhead_client: guard ? 10 : 0, model_pool: guard ? 4 : 0 });
      out.innerHTML = guard ? "호출자 한도 10, 모델 슬롯 4를 걸고 noisy 200건과 quiet 20건을 보내는 중입니다 (몇 초)..." : "한도 없이 noisy 200건과 quiet 20건을 보내는 중입니다 (몇 초)...";
      try {
        // 블로그 판: 기록 재생이 기록에 없는 요청이라고 답하면 결과 칸에 그 안내를 찍고 끝낸다. 켠 설정은 finally 가 되돌린다
        const sent = await exchange("/chaos/burst?n=200&concurrency=50&client=noisy&quiet_n=20", { method: "POST" });
        if (!labRecorded(out, sent)) return;
        const d = sent.resp;
        const codes = (o) => Object.entries(o).map(([k, v]) => `${k} ${v}건`).join(", ") || "-";
        if (!guard) bulkheadPlain = d;
        const q = d.quiet, n = d.noisy;
        out.innerHTML = `<table><thead><tr><th>호출자</th><th>보냄</th><th>상태 코드</th><th>p50</th><th>p99</th></tr></thead><tbody>` +
          `<tr><td>noisy (200건 동시)</td><td>${d.sent}</td><td>${codes(n.status_counts)}</td><td>${n.p50_ms}ms</td><td>${n.p99_ms}ms</td></tr>` +
          `<tr><td>quiet (한 건씩)</td><td>${q.sent}</td><td>${codes(q.status_counts)}</td><td>${q.p50_ms}ms</td><td>${q.p99_ms}ms</td></tr></tbody></table>` +
          `<span class="k">${guard
            ? `호출자 한도로 돌려보낸 429 <b>${d.rejected_delta}</b>건, 모델 슬롯이 차서 기다리지 않고 numpy로 답한 것 <b>${d.model_full_delta}</b>건입니다. ` +
              (bulkheadPlain ? `quiet의 p99는 한도 없이 <b>${bulkheadPlain.quiet.p99_ms}ms</b>였고 지금은 <b>${q.p99_ms}ms</b>입니다. ` : "") +
              "noisy가 덜 받은 만큼이 quiet가 지킨 몫이며, 벌크헤드는 이처럼 느린 요청을 많이 걸어 두는 호출자를 속도나 총량이 아니라 동시 점유로 막습니다."
            : `한도가 없어 noisy 200건이 전부 안으로 들어가 작업 스레드와 모델 서버를 같이 쓰는데, quiet의 p99 <b>${q.p99_ms}ms</b>를 기억해 두고 두 번째 버튼을 누릅니다.`}
          ${d.ms}ms 걸렸고 모델 서버가 받은 /predict 요청은 ${d.model_requests_delta === null ? "-" : d.model_requests_delta}건.${guard ? " 한도는 실험이 끝나며 다시 껐습니다." : ""}</span>`;
        labRecMark(out, true);   // 블로그 판: 위 표와 문장의 수는 기록한 값이다
      } finally { await post("/ctl/api", { model_backend: prev, bulkhead_client: 0, model_pool: 0 }); }
    },
    coalesce: async (btn) => {
      const out = res("coalesce");
      if (btn.dataset.mode === "reset") { await post("/ctl/api", { coalesce_ms: 0 }); await post("/ctl/reset-bulkhead"); out.innerHTML = "합치기 윈도우를 0으로 두어 껐고 추천 백엔드는 그대로입니다."; return; }
      const mode = btn.dataset.mode;
      const prev = (await api("/state")).api.ctl.model_backend;
      await post("/ctl/api", { model_backend: "bentoml", coalesce_ms: mode === "plain" ? 0 : 20 });
      out.innerHTML = mode === "plain" ? "합치기 없이 사용자 50명을 동시에 부르는 중입니다..." : mode === "window" ? "윈도우 20ms로 사용자 50명을 동시에 부르는 중입니다..." : "같은 사용자 30건을 동시에 부르는 중입니다...";
      try {
        // 블로그 판: 기록 재생이 기록에 없는 요청이라고 답하면 결과 칸에 그 안내를 찍고 끝낸다. 켠 설정은 finally 가 되돌린다
        const sent = await exchange(`/chaos/burst?client=burst&quiet_n=0&${mode === "same" ? "n=30&concurrency=30&same_user=1" : "n=50&concurrency=50"}`, { method: "POST" });
        if (!labRecorded(out, sent)) return;
        const d = sent.resp;
        const n = d.noisy;
        const ans = Object.entries(n.answers || {}).map(([k, v]) => `${k === "leader" ? "직접 계산(leader)" : k === "follower" ? "같이 받음(follower)" : k === "model" ? "모델로 답함" : k} ${v}건`).join(", ");
        const codes = Object.entries(n.status_counts || {}).map(([k, v]) => `${k} ${v}건`).join(", ") || "-";
        out.innerHTML = `<table><thead><tr><th>보낸 추천 요청</th><th>상태 코드</th><th>점수 계산 요청</th><th>API가 모델 서버를 부른 횟수</th><th>모델 서버가 받은 /predict</th><th>p99</th></tr></thead><tbody>` +
          `<tr><td>${d.sent}</td><td>${codes}</td><td>${d.score_requests_delta}</td><td>${d.api_model_calls_delta}</td><td>${d.model_requests_delta === null ? "-" : d.model_requests_delta}</td><td>${n.p99_ms}ms</td></tr></tbody></table>` +
          `<span class="k">${mode === "plain"
            ? "요청마다 모델 서버를 한 번씩 불러 요청 수와 호출 수가 같습니다. 모델 서버 안에서는 적응형 배칭이 묶었을 수 있지만(모델 학습과 배포 페이지의 「배치 수」) HTTP 왕복은 그대로입니다."
            : mode === "window"
              ? `20ms 윈도우 안에 들어온 점수 계산을 모아 한 번에 보냈고 호출 ${d.api_model_calls_delta}번에 ${d.score_requests_delta}건이 담겼습니다 (${ans || "-"}). 왕복이 그만큼 줄었고 대신 먼저 온 요청이 최대 20ms 기다렸습니다.`
              : `같은 사용자라 ${ans || "-"}. 첫 요청(leader)이 계산하는 동안 들어온 요청은 그 결과를 같이 받았으며, 이 싱글플라이트 방식으로 캐시가 막 만료됐을 때 같은 키 요청이 몰리는 캐시 스탬피드를 막습니다. leader가 2건 이상이면 첫 계산이 끝난 뒤에 도착한 요청이 새로 계산한 것입니다.`}
          ${d.ms}ms 걸렸습니다.${mode === "plain" ? "" : " 윈도우는 실험이 끝나며 다시 껐습니다."}</span>`;
        labRecMark(out, true);   // 블로그 판: 위 표의 호출 수와 문장의 수는 기록한 값이다
      } finally { await post("/ctl/api", { model_backend: prev, coalesce_ms: 0 }); }
    },
    redis_split: async (btn) => {
      const out = res("redis_split");
      const store = btn.dataset.mode;   // cache 또는 feat
      out.innerHTML = `${store === "cache" ? "캐시 Redis(cp-redis-cache)" : "피처 Redis(cp-redis)"}를 5초 멈추고 그동안 추천과 피처 조회를 한 번씩 6번 부르는 중입니다...`;
      await post(`/chaos/redis-pause?store=${store}&sec=5`);
      // 블로그 판: 멈춘 동안의 추천과 피처 조회 6번은 원본 랩에서 기록한 여섯 줄(LabRec.series("exp19." + store))로 표를 그린다.
      // 가상 랩에 다시 보내지 않고 실제로 기다리지도 않는다. 지난 초는 원본 화면처럼 소수 첫째 자리까지 쓴다
      const rows = window.LabRec.series("exp19." + store).map((x) => ({ at: Number(x.at).toFixed(1), rec: x.rec, recMs: x.rec_ms, feat: x.feat, featMs: x.feat_ms }));
      out.innerHTML = `<table><thead><tr><th>지난 시간</th><th>추천 — 캐시</th><th>추천 — 답의 출처</th><th>추천 걸린 시간</th><th>피처 조회</th><th>피처 조회 걸린 시간</th></tr></thead><tbody>` +
        rows.map((x) => `<tr><td>${x.at}초</td><td>${esc(x.rec.cache || "-")}</td><td>${esc(x.rec.source || "-")}${x.rec.cache_error ? ` <span class="k">(${esc(x.rec.cache_error.split("(")[0])})</span>` : ""}</td><td class="${x.recMs > 1000 ? "no" : ""}">${x.recMs.toFixed(0)}ms</td><td>${x.feat.error ? esc(x.feat.error) : x.feat.exists ? "값 옴" : "없음"}</td><td class="${x.featMs > 1000 ? "no" : ""}">${x.featMs.toFixed(0)}ms</td></tr>`).join("") +
        `</tbody></table><span class="k">${store === "cache"
          ? "캐시 Redis가 멈춘 동안 추천은 캐시를 200ms만 기다리고 건너뛰어(SKIP) 피처 Redis와 모델로 계산해 답했고, 피처 조회는 다른 Redis라 평소 속도 그대로입니다. 캐시가 죽어도 서비스는 조금 느려질 뿐 멈추지 않지만 Redis가 하나였다면 추천과 피처 조회가 둘 다 멈춥니다."
          : "피처 Redis가 멈춘 동안 첫 추천이 5초 가까이 걸렸는데, 추천의 첫 단계인 제어 플래그 읽기가 피처 Redis를 동기로 불러서 200ms 타임아웃이 걸리기 전에 API의 이벤트 루프 전체가 멈췄습니다. 그 5초 동안 처리기도 같은 Redis라 멈췄고 피처 조회와 다른 요청도 전부 기다렸다가 멈춤이 풀리자 한꺼번에 답했습니다. 캐시 Redis와 달리 피처 Redis는 멈추면 서비스가 같이 멈추므로 복제본과 장애 조치가 필요하며, 동기 호출 하나가 비동기 서버 전체를 멈추는 모습도 여기서 볼 수 있습니다."}</span>`;
      labRecMark(out, true);   // 블로그 판: 위 표의 여섯 줄은 기록한 값이다
    },
    dlq: async (btn) => {
      const out = res("dlq");
      const before = await statNow("dlq");
      out.innerHTML = "두 건을 검사 없이 Kafka에 넣는 중입니다...";
      const a = await post("/events/raw", { key: "broken-text", value: "이건 JSON이 아니다 — 처리기가 json.loads에서 실패한다" });
      const b = await post("/events/raw", { key: "broken-ts", value: JSON.stringify({ user_id: "x", video_id: "v1", action: "PLAY", ts: "abc" }) });
      let after = before;
      const t0 = performance.now();
      while (performance.now() - t0 < 12000 && after < before + 2) { await sleep(500); after = await statNow("dlq"); }
      const d = await api("/inspect/kafka/dlq?n=2");
      const rows = (d.messages || []).map((m) => { const v = m.value || {}; return `<tr><td class="num">p${v.partition} #${v.offset}</td><td class="why">${esc(v.why || "")}</td><td class="json">${esc(String(v.raw || "")).slice(0, 90)}</td></tr>`; }).join("");
      out.innerHTML = `넣은 파티션과 오프셋 — p${a.partition} #${a.offset}(글자), p${b.partition} #${b.offset}(ts가 abc). 처리기의 DLQ 카운터 ${fmt(before)} → <b>${fmt(after)}</b>${after >= before + 2 ? '<span class="ok"> 둘 다 DLQ로 감</span>' : '<span class="no"> 아직 오지 않았으니 처리기 로그를 확인합니다.</span>'}` +
        `<div class="tw"><table><thead><tr><th>원래 파티션과 오프셋</th><th>이유</th><th>원문</th></tr></thead><tbody>${rows}</tbody></table></div>` +
        `<span class="k">처리기는 죽지 않았고 뒤에 온 메시지는 그대로 처리됩니다. 원문 전체는 <a href="lab-pipeline-inspect.html#dlq-out">저장소 조회 페이지의 DLQ 절</a>에서 봅니다.</span>`;
    },
    // ── 지연은 어디서 오나 (lab-pipeline-latency.html) — 측정 넷 ──
    lat_ladder: async () => {
      const out = res("lat_ladder");
      out.innerHTML = "이 API 안에서 20가지를 측정하는 중이며 5초쯤 걸립니다.";
      const d = await post("/latency/ladder?n=200");
      // 블로그 판: 브라우저와 API 사이 ping 왕복 30번은 다시 보내지 않고 원본 랩에서 기록한 값(LabRec.series("lat.ladder.ping"))을 쓴다.
      // 기록은 ms 이고 이 표는 µs 로 그리므로 1000을 곱한다
      const br = window.LabRec.series("lat.ladder.ping").map((ms) => ms * 1000);
      br.sort((a, b) => a - b);
      const rows = d.rows.slice();
      rows.push({ key: "browser", what: "브라우저 ↔ API 왕복 (맥에서 가상 머신, HTTP 한 번)", kind: "네트워크", p50_us: br[Math.floor(br.length / 2)], p99_us: br[br.length - 1],
                  note: "기록할 때 브라우저 대신 맥에서 요청을 보내 측정한 값이며 맥에서 가상 머신으로 넘어가는 포트 전달이 들어 있고 브라우저 처리는 들어 있지 않습니다." });
      LAT_LAST.ladder = rows;
      const base = rows[0].p50_us;
      const lo = Math.log10(0.01), hi = Math.log10(20000);
      const w = (us) => Math.max(1, Math.min(100, ((Math.log10(Math.max(us, 0.01)) - lo) / (hi - lo)) * 100));
      const cls = (k) => (k === "디스크" ? "b" : k === "네트워크" ? "" : "c");
      out.innerHTML = `<div class="lad"><span class="h">항목</span><span class="h">종류</span><span class="h n">p50</span><span class="h n">p99</span><span class="h n">배수</span><span class="h x">p50 (로그 눈금, 한 칸 10배)</span>` +
        rows.map((r) => `<span>${esc(r.what)}</span><span class="k2">${esc(r.kind)}</span><span class="n">${latDur(r.p50_us)}</span><span class="n">${latDur(r.p99_us)}</span><span class="n">${latTimes(r.p50_us / base)}</span><span class="x bar"><i class="${cls(r.kind)}" style="width:${w(r.p50_us)}%"></i></span>${r.note ? `<span class="note">${esc(r.note)}</span>` : ""}`).join("") + `</div>` +
        `<span class="k">「배수」는 맨 윗줄(딕셔너리에서 값 하나)의 p50을 1로 둔 값이며 막대 색은 회색이 메모리와 CPU, 빨간색이 디스크, 파란색이 네트워크입니다. 측정하는 데 ${fmt(d.ms)} ms 걸렸고 디스크 줄은 아래 「디스크」 절의 표에도 옮겨 두었습니다.</span>`;
      labRecMark(out, true);   // 블로그 판: 위 표는 기록한 값이다
      latDiskTable();
    },
    lat_serial: async () => {
      const out = res("lat_serial");
      out.innerHTML = "측정하는 중이며 15초쯤 걸립니다.";
      const d = await post("/latency/serial-parallel");
      out.innerHTML = `<div class="tw"><table><thead><tr><th>대상</th><th>1번</th><th>순차 5번</th><th>1번 × 5</th><th>병렬 5번</th><th>줄어든 배수</th></tr></thead><tbody>` +
        d.pairs.map((p) => `<tr><td>${esc(p.what)}</td><td>${latMs(p.one_ms)}</td><td>${latMs(p.serial_ms)}</td><td>${latMs(p.sum_ms)}</td><td>${latMs(p.parallel_ms)}</td><td>${p.speedup}배</td></tr>`).join("") + `</tbody></table></div>` +
        `<div class="tw"><table><thead><tr><th>동시에 묻는 곳</th><th>가장 느린 곳을 기다린 시간 p50</th><th>p99</th><th>느린 곳이 하나라도 낀 비율 (측정값)</th><th>1 − 0.99<sup>N</sup></th></tr></thead><tbody>` +
        d.tail.map((t) => `<tr><td>${t.n}곳</td><td>${t.p50_ms} ms</td><td>${t.p99_ms} ms</td><td>${Math.round(t.slow_share * 1000) / 10}%</td><td>${Math.round(t.theory * 1000) / 10}%</td></tr>`).join("") + `</tbody></table></div>` +
        `<span class="k">위 표에서 순차 5번은 1번 × 5에 가깝고 병렬 5번은 그보다 짧지만 모델 서버는 받은 요청을 하나씩 계산하므로 덜 줄어듭니다. 아래 표에서 한 곳에 묻는 요청은 p99가 2 ms 대인데 20곳에 묻는 요청은 p99가 50 ms이고 100곳이면 p50부터 50 ms가 됩니다.</span>`;
      labRecMark(out, true);   // 블로그 판: 위 두 표는 기록한 값이다
    },
    lat_workers: async (btn) => {
      const out = res("lat_workers");
      const mode = btn.dataset.mode;
      if (mode === "block") return latBlockDemo(out);
      out.innerHTML = mode === "io" ? "같은 호출 40번을 네 가지로 부르는 중이며 3초쯤 걸립니다." : "계산 8개를 네 가지로 돌리는 중이며 3초쯤 걸립니다.";
      const d = await post(`/latency/workers?kind=${mode}`);
      const bars = (rows) => { const max = Math.max(...rows.map((r) => r.ms)); return `<div class="cmp wide">` + rows.map((r) => `<div class="lb">${esc(r.how)}</div><div class="bb"><span class="a" style="width:${(r.ms / max) * 100}%"></span></div><div class="vv">${r.ms} ms</div>`).join("") + `</div>`; };
      if (mode === "io") {
        const st = d.rows.find((r) => r.group === "start");
        out.innerHTML = `<div class="sub-t">상대가 20 ms 기다렸다 답하는 호출 40번</div>${bars(d.rows.filter((r) => r.group === "wait"))}` +
          `<div class="sub-t">모델 서버 점수 40번 (상대가 계산하느라 바쁨)</div>${bars(d.rows.filter((r) => r.group === "busy"))}` +
          `<span class="k">${esc(d.note)} 프로세스 4개를 띄우는 데는 따로 ${st ? st.ms : "?"} ms가 들었습니다(한 번만 드는 비용).</span>`;
      } else {
        out.innerHTML = `<div class="sub-t">순수 파이썬 계산 8개 (반복문 200만 번씩)</div>${bars(d.rows.filter((r) => !r.group))}` +
          `<div class="sub-t">sha256 32 MB 8개 (C 코드가 GIL을 놓는 계산)</div>${bars(d.rows.filter((r) => r.group === "gil_free"))}` +
          `<span class="k">${esc(d.note)} 코어 ${d.cpu_count}개, GIL을 넘겨주는 간격은 ${d.switch_interval_ms} ms입니다. 「asyncio로 8개 동시에」가 도는 동안 이 API는 다른 요청을 받지 못했습니다.</span>`;
      }
      labRecMark(out, true);   // 블로그 판: 위 막대는 기록한 값이다
    },
    lat_budget: async (btn) => {
      const out = res("lat_budget");
      const mode = btn.dataset.mode;
      if (mode === "anatomy") {
        out.innerHTML = "추천 한 번을 20번 나눠 측정 중입니다...";
        const d = await post("/latency/anatomy?n=20");
        // 블로그 판: 브라우저와 API 사이 ping 왕복 20번은 다시 보내지 않고 원본 랩에서 기록한 값(LabRec.series("lat.anatomy.ping"), ms)을 쓴다
        const br = window.LabRec.series("lat.anatomy.ping");
        br.sort((a, b) => a - b);
        const brMs = br[Math.floor(br.length / 2)];
        const total = Math.max(d.sum_ms, 1e-9);
        const segs = d.steps.map((s) => `<i class="c" style="width:${(s.cpu_ms / total) * 100}%" title="${esc(s.what)} CPU ${s.cpu_ms} ms"></i><i class="w" style="width:${(s.wait_ms / total) * 100}%" title="${esc(s.what)} 기다림 ${s.wait_ms} ms"></i>`).join("");
        const layer = Math.max(0, d.http_layer.client_ms - d.http_layer.server_ms);
        out.innerHTML = `<div class="tw"><table><thead><tr><th>단계</th><th>종류</th><th>걸린 시간 p50</th><th>그중 CPU</th><th>기다림</th><th>p99</th></tr></thead><tbody>` +
          d.steps.map((s) => `<tr><td>${esc(s.what)}</td><td>${esc(s.kind)}</td><td>${latMs(s.wall_ms)}</td><td>${latMs(s.cpu_ms)}</td><td>${latMs(s.wait_ms)}</td><td>${latMs(s.p99_ms)}</td></tr>`).join("") +
          `<tr><td><b>서버 안 단계 합</b></td><td></td><td><b>${latMs(d.sum_ms)}</b></td><td>${latMs(d.cpu_sum_ms)}</td><td>${latMs(d.wait_sum_ms)}</td><td></td></tr>` +
          `<tr><td>HTTP 한 겹 (요청 읽기, 응답 쓰기, 루프백 왕복)</td><td>왕복</td><td>${latMs(layer)}</td><td colspan="3">API가 자기에게 보낸 요청에서 클라이언트가 측정한 ${latMs(d.http_layer.client_ms)} − 서버 안 ${latMs(d.http_layer.server_ms)}</td></tr>` +
          `<tr><td>브라우저 ↔ API (맥에서 가상 머신)</td><td>왕복</td><td>${latMs(brMs)}</td><td colspan="3">기록할 때 맥에서 보낸 ping 왕복 p50</td></tr>` +
          `<tr><td><b>더한 값</b></td><td></td><td><b>${latMs(d.sum_ms + layer + brMs)}</b></td><td colspan="3">큐 대기가 없을 때 브라우저에서 본 추천 한 번의 근삿값</td></tr>` +
          `</tbody></table></div><div class="stack">${segs}</div>` +
          `<span class="k">막대는 서버 안 단계 합을 CPU(진한 칸)와 기다림(옅은 파란 칸)으로 나눠 단계 순서대로 왼쪽에서 오른쪽으로 보여 줍니다. 사용자 ${esc(d.user)}, ${d.n}번 측정한 p50이며 아래 계산기의 요청당 CPU와 기다림을 이 값으로 채웠습니다.</span>`;
        const cpu = document.getElementById("lc-cpu"), wait = document.getElementById("lc-wait");
        if (cpu && wait) { cpu.value = d.cpu_sum_ms.toFixed(2); wait.value = (d.wait_sum_ms + layer).toFixed(2); cpu.dispatchEvent(new Event("input")); }
        labRecMark(out, true);   // 블로그 판: 위 표와 막대는 기록한 값이다
        return;
      }
      const arrival = mode === "queue_even" ? "even" : "random";
      out.innerHTML = `큐잉 — ${arrival === "random" ? "무작위로" : "고르게"} 올 때, 사용률 5단계를 보내는 중이며 25초쯤 걸립니다.`;
      const d = await post(`/latency/queue?ms=20&seconds=4&arrival=${arrival}`);
      LAT_LAST[arrival] = d;
      out.innerHTML = `<span class="k">끝났고 표와 그래프는 아래 「큐와 리틀의 법칙」 절에 있습니다.</span>`;
      latDrawQueue(arrival);
      const sec = document.getElementById("lat-queue");
      if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    },
  };

  $$(".exp").forEach((exp) => {
    $$(".btn.go", exp).forEach((btn) => btn.addEventListener("click", () => busy(btn, () => handlers[exp.dataset.exp](btn))));
  });

  // ── 지연 페이지의 그리기 도우미 ──
  const LAT_LAST = {};
  function latDur(us) {
    if (us === null || us === undefined) return "-";
    if (us < 1) return `${Math.round(us * 1000)} ns`;
    if (us < 1000) return `${us < 10 ? us.toFixed(1) : Math.round(us)} µs`;
    return `${(us / 1000).toFixed(us < 10000 ? 2 : 1)} ms`;
  }
  // 블로그 판: 값이 없거나(null) 계산이 안 되면(빈 값을 더한 NaN) 0 µs 를 지어내지 않고 -를 찍는다
  function latMs(ms) { if (!Number.isFinite(ms)) return "-"; return ms < 1 ? `${Math.round(ms * 1000)} µs` : `${ms.toFixed(2)} ms`; }
  function latTimes(x) { return x < 10 ? `${x.toFixed(1)}배` : `${Math.round(x).toLocaleString("ko-KR")}배`; }
  async function latDiskTable() {
    const box = document.getElementById("lat-disk-table");
    if (!box) return;
    const L = LAT_LAST.ladder || [];
    const g = (k) => L.find((r) => r.key === k);
    // 블로그 판: 맥 SSD 줄은 파일을 읽지 않고 원본 랩에서 기록한 측정값(LabRec.series("lat.host_ssd"))을 쓴다. 기록에 없으면 null 이다
    const host = window.LabRec.series("lat.host_ssd");
    const rows = [];
    const add = (what, r, note) => rows.push([what, r ? latDur(r.p50_us) : "-", r ? latDur(r.p99_us) : "-", r ? (note || r.note || "") : "L1을 누르면 채워집니다"]);
    add("4 KB 무작위 읽기 — 페이지 캐시 (가상 머신 메모리)", g("disk_cache"), "디스크까지 가지 않습니다");
    add("4 KB 무작위 읽기 — 가상 머신의 캐시를 비운 뒤", g("disk_cold"), "맥 쪽 캐시가 한 겹 더 있을 수 있습니다");
    rows.push(["4 KB 무작위 읽기 — 맥 SSD, 캐시 없이", host ? latDur(host.read4k_p50_us) : "-", host ? latDur(host.read4k_p99_us) : "-",
               host ? `scripts/ssd-bench.sh로 ${host.at}에 측정한 값입니다` : "원본 랩의 터미널에서 scripts/ssd-bench.sh를 실행하면 채워집니다"]);
    add("64 MB 순차 읽기 — 페이지 캐시", g("disk_seq_cache"));
    add("64 MB 순차 읽기 — 가상 머신의 캐시를 비운 뒤", g("disk_seq_cold"));
    rows.push([`${host ? host.seq_mb : 256} MB 순차 읽기 — 맥 SSD, 캐시 없이`, host ? latDur(host.seq_ms * 1000) : "-", "", host ? `초당 약 ${Number(host.seq_mb_s).toLocaleString("ko-KR")}MB` : ""]);
    add("4 KB 쓰고 fsync", g("disk_fsync"), "디스크에 닿았다는 확인까지 기다린 시간입니다");
    box.innerHTML = `<div class="tw"><table><thead><tr><th>항목</th><th>p50</th><th>p99</th><th>메모</th></tr></thead><tbody>` +
      rows.map((r) => `<tr><td>${esc(r[0])}</td><td>${r[1]}</td><td>${r[2]}</td><td>${esc(r[3])}</td></tr>`).join("") + `</tbody></table></div>`;
    // 블로그 판: 표에 기록한 값(맥 SSD 줄이나 L1의 디스크 줄)이 하나라도 있으면 기록 표시를 단다
    labRecMark(box, !!host || L.length > 0);
  }
  if (document.getElementById("lat-disk-table")) latDiskTable();
  async function latBlockDemo(out) {
    const V = [["sync-in-async", "async 함수 안에서 time.sleep(1)"], ["await", "async 함수 안에서 await asyncio.sleep(1)"],
               ["def", "def 함수 안에서 time.sleep(1) — 스레드 풀이 돌림"], ["cpu-in-async", "async 함수 안에서 1초 계산"],
               ["cpu-to-thread", "계산을 asyncio.to_thread로 스레드에 넘김"]];
    const results = [];
    for (const [key, label] of V) {
      out.innerHTML = `「${esc(label)}」 동안 ping을 보내는 중입니다 (${results.length + 1}/5)`;
      // 블로그 판: 1초짜리 일은 기록 재생에 그대로 보내고, 그동안의 ping 왕복은 다시 보내지 않고 원본 랩에서 기록한 값
      // (LabRec.series("lat.block." + key), ms)을 쓴다. 기다리지 않으므로 다섯 줄이 바로 그려진다
      await fetch(`/latency/block/${key}?ms=1000`, { cache: "no-store" });
      const pings = window.LabRec.series("lat.block." + key);
      const sorted = pings.slice().sort((a, b) => a - b);
      // 블로그 판: 기록한 ping 이 없으면 최대와 p50 을 0 으로 지어내지 않고 null 로 둔다. 표는 값과 판정 칸에 -를 찍는다
      results.push({ label, pings, n: pings.length, max: sorted.length ? sorted[sorted.length - 1] : null, p50: sorted.length ? sorted[Math.floor(sorted.length / 2)] : null });
    }
    const h = (p) => Math.max(2, Math.min(36, (Math.log10(Math.max(p, 1)) / 3) * 36));
    out.innerHTML = `<div class="tw"><table><thead><tr><th>1초짜리 일</th><th>그동안 ping 수</th><th>ping p50</th><th>ping 최대</th><th>다른 요청</th><th>ping 하나하나 (높이 = 걸린 시간, 로그)</th></tr></thead><tbody>` +
      results.map((r) => `<tr><td>${esc(r.label)}</td><td>${r.n}</td><td>${r.p50 === null ? "-" : `${r.p50.toFixed(1)} ms`}</td><td>${r.max === null ? "-" : `${Math.round(r.max)} ms`}</td><td>${r.max === null ? "-" : r.max > 300 ? '<span class="no">블로킹</span>' : '<span class="ok">블로킹 없음</span>'}</td>` +
        `<td><div class="pings">${r.pings.slice(0, 60).map((p) => `<i class="${p > 300 ? "slow" : ""}" style="height:${h(p)}px" title="${p.toFixed(1)} ms"></i>`).join("")}</div></td></tr>`).join("") +
      `</tbody></table></div><span class="k">멈춘 줄은 ping이 한두 번밖에 못 가고 그 한 번이 1초 가까이 걸렸는데, 이벤트 루프가 그 일을 하는 동안 다른 요청을 하나도 받지 못했습니다. 스레드로 넘긴 계산은 루프가 돌지만 GIL을 나눠 써서 ping이 조금 느려집니다.</span>`;
    labRecMark(out, true);   // 블로그 판: 위 표는 기록한 값이다
  }
  function latDrawQueue(arrival) {
    const box = document.getElementById("lat-queue-out");
    const d = LAT_LAST[arrival];
    if (!box || !d) return;
    const other = LAT_LAST[arrival === "random" ? "even" : "random"];
    const W = 1000, H = 220, L = 54, R = 16, T = 14, B = 30;
    const ys = d.rows.flatMap((r) => [r.p50, r.p99]).filter((v) => v > 0);
    const ymin = 10, ymax = Math.max(100, ...ys) * 1.2;
    const y = (v) => T + (1 - (Math.log10(Math.max(v, ymin)) - Math.log10(ymin)) / (Math.log10(ymax) - Math.log10(ymin))) * (H - T - B);
    const x = (i) => L + (i + 0.5) * ((W - L - R) / d.rows.length);
    const ticks = [10, 30, 100, 300, 1000, 3000].filter((t) => t <= ymax).map((t) => `<line class="ax" x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}"/><text class="axl" x="${L - 6}" y="${y(t) + 4}" text-anchor="end">${t}</text>`).join("");
    const line = (k) => d.rows.map((r, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(r[k]).toFixed(1)}`).join(" ");
    const capI = d.rows.findIndex((r) => r.rho > 1);
    const capX = capI > 0 ? (x(capI - 1) + x(capI)) / 2 : null;
    const svg = `<svg class="qchart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${ticks}` +
      d.rows.map((r, i) => `<text class="axl" x="${x(i)}" y="${H - 10}" text-anchor="middle">ρ ${r.rho}</text>`).join("") +
      (capX ? `<line class="cap" x1="${capX}" x2="${capX}" y1="${T}" y2="${H - B}"/><text class="axl" x="${capX + 4}" y="${T - 2}">한계</text>` : "") +
      `<path class="p50" d="${line("p50")}"/><path class="p99" d="${line("p99")}"/>` +
      d.rows.map((r, i) => `<circle class="dot50" cx="${x(i)}" cy="${y(r.p50)}" r="3.5"/><circle class="dot99" cx="${x(i)}" cy="${y(r.p99)}" r="3.5"/>`).join("") +
      `<text class="axl" x="${L + 6}" y="${T - 2}">ms (로그 눈금). 파랑 p50, 검정 p99</text></svg>`;   // 블로그 판: 범례는 왼쪽 위 여백에 두고 「한계」 글자도 같은 높이로 올린다. 원본 자리에서는 서로, 마지막 p99 점, 1000 눈금선과 겹친다
    const cmp = other ? (() => { const a = d.rows.find((r) => r.rho === 0.95), b = other.rows.find((r) => r.rho === 0.95); return a && b ? `<p class="k">같은 사용률 0.95에서 p50 — ${arrival === "random" ? "무작위" : "고르게"} ${a.p50} ms, ${arrival === "random" ? "고르게" : "무작위"} ${b.p50} ms입니다. 평균 속도가 같아도 몰려오는 순간이 있어야 큐가 생깁니다.</p>` : ""; })() : "";
    box.innerHTML = `<p class="k">${arrival === "random" ? "무작위로(포아송)" : "고르게(일정한 간격)"} 올 때입니다. 처리 시간 S = ${d.service_ms} ms (CPU 20 ms + HTTP 한 겹)이고 한계는 약 ${d.capacity} 건/초입니다. 사용률마다 ${d.seconds}초씩 보냈습니다.</p>` +
      `<div class="tw"><table><thead><tr><th>사용률 ρ</th><th>보낸 속도</th><th>처리한 속도</th><th>p50</th><th>p99</th><th>평균 W</th><th>안에 있던 요청 (측정값)</th><th>처리량 × 평균 (리틀)</th></tr></thead><tbody>` +
      d.rows.map((r) => `<tr><td>${r.rho}</td><td>${r.rate}/초</td><td>${r.throughput}/초</td><td>${r.p50} ms</td><td>${r.p99} ms</td><td>${r.mean} ms</td><td>${r.inflight_mean}</td><td>${r.little}</td></tr>`).join("") +
      `</tbody></table></div>${svg}${cmp}` +
      `<p class="k">사용률이 1을 넘는 마지막 줄에서는 처리한 속도가 한계에 붙고 남는 요청이 큐에 쌓여 응답 시간이 계속 늘어납니다. 4초씩만 보내므로 큐가 끝까지 늘어나기 전에 끝나는데, 오래 보내면 더 길어집니다.</p>`;
    labRecMark(box, true);   // 블로그 판: 위 표와 그래프는 기록한 값이다
  }


  // ── 저장소 안 들여다보기 — Kafka 메시지 원문과 Redis 키의 값 ──
  (function inspector() {
    const ikPart = $("#ik-part"), ikOffset = $("#ik-offset"), ikN = $("#ik-n"), ikOut = $("#ik-out"), ikWhat = $("#ik-what"), ikCmd = $("#ik-cmd"), ikOne = $("#ik-one");
    if (!ikPart) return;
    const tsKo = (ms) => { const d = new Date(ms); return [d.getHours(), d.getMinutes(), d.getSeconds()].map((x) => String(x).padStart(2, "0")).join(":"); };
    const partInfo = (p) => state && state.kafka.partitions.find((x) => x.partition === p);
    function renderMessages(msgs, emptyNote) {
      if (!msgs.length) { ikOut.innerHTML = `<p class="empty">${emptyNote || "이 오프셋에는 메시지 없음"}</p>`; return; }
      ikOut.innerHTML = `<div class="tw"><table><thead><tr><th>파티션과 오프셋</th><th>들어온 시각</th><th>키</th><th>영상</th><th>동작</th><th>본문 JSON</th></tr></thead><tbody>` +
        msgs.map((m, i) => { const v = m.value || {}; return `<tr class="pick" data-i="${i}"><td class="num">p${m.partition} #${m.offset}</td><td class="num">${tsKo(m.timestamp_ms)}</td><td><code class="hl">${esc(m.key)}</code></td><td><code>${esc(v.video_id || "")}</code></td><td>${esc(v.action || "")}</td><td class="json">${esc(JSON.stringify(v))}</td></tr>`; }).join("") +
        `</tbody></table></div>`;
      $$("tr.pick", ikOut).forEach((tr) => tr.addEventListener("click", () => {
        const m = msgs[parseInt(tr.dataset.i, 10)];
        $$("tr.pick", ikOut).forEach((x) => x.classList.toggle("on", x === tr));
        ikOne.textContent = `파티션 p${m.partition}, 오프셋 ${m.offset}, 들어온 시각 ${tsKo(m.timestamp_ms)}, 키 ${m.key}\n` + JSON.stringify(m.value, null, 2);
        ikOne.hidden = false;
      }));
    }
    async function readAt(offset) {
      const p = parseInt(ikPart.value, 10), n = parseInt(ikN.value, 10);
      ikOut.innerHTML = `<p class="empty">읽는 중...</p>`; ikOne.hidden = true;
      const r = await api(`/inspect/kafka/messages?partition=${p}&offset=${offset}&n=${n}`);
      ikOffset.value = r.from_offset;
      const last = r.messages.length ? r.messages[r.messages.length - 1].offset : null;
      ikWhat.innerHTML = `<b>p${p}</b>에는 오프셋 <b>${fmt(r.begin)}</b>부터 <b>${fmt(Math.max(r.begin, r.end - 1))}</b>까지 ${fmt(r.end - r.begin)}건이 있고 처리기의 커밋 오프셋은 <b>${r.committed === null ? "없음" : fmt(r.committed)}</b>입니다. ` +
        (r.messages.length ? `지금은 오프셋 ${fmt(r.from_offset)}부터 ${fmt(last)}까지 ${r.messages.length}건을 보여 주며 줄을 누르면 본문이 펼쳐집니다.` : `오프셋 ${fmt(r.from_offset)}에는 아직 메시지가 없습니다.`);
      ikCmd.textContent = r.command;
      renderMessages(r.messages);
    }
    $("#ik-read").addEventListener("click", () => busy($("#ik-read"), () => readAt(Math.max(0, parseInt(ikOffset.value, 10) || 0))));
    $("#ik-first").addEventListener("click", () => busy($("#ik-first"), () => readAt(0)));
    $("#ik-last").addEventListener("click", () => busy($("#ik-last"), () => readAt(-1)));
    $("#ik-commit").addEventListener("click", () => busy($("#ik-commit"), () => {
      const info = partInfo(parseInt(ikPart.value, 10));
      return readAt(info && info.committed !== null && info.committed !== undefined ? info.committed : 0);
    }));
    $("#ik-bykey").addEventListener("click", () => busy($("#ik-bykey"), async () => {
      const u = $("#ik-user").value.trim() || "u1";
      ikOut.innerHTML = `<p class="empty">어느 파티션인지 계산하고 그 파티션을 처음부터 스캔하는 중입니다...</p>`; ikOne.hidden = true;
      const r = await api(`/inspect/kafka/by-key?user_id=${encodeURIComponent(u)}&n=${parseInt(ikN.value, 10)}`);
      ikPart.value = String(r.partition);
      ikWhat.innerHTML = `<b>${esc(u)}</b>의 메시지는 늘 <b>p${r.partition}</b>으로 갑니다. 키의 해시 ${r.hash}를 파티션 수 ${r.partitions}로 나눈 나머지가 ${r.partition}이므로 같은 키는 늘 같은 파티션에 들어갑니다. ` +
        `p${r.partition}에 남아 있는 ${fmt(r.scanned)}건을 스캔해 이 키의 메시지 <b>${fmt(r.matched)}</b>건을 찾았습니다` + (r.matched > r.messages.length ? ` (마지막 ${r.messages.length}건만 보입니다).` : ".");
      ikCmd.textContent = `scripts/kafka-tail.sh 5000 | grep -w '${u}'`;
      renderMessages(r.messages, `${esc(u)}의 메시지가 지금 Kafka에 없습니다. 보관 기간 7일이 지나 지워졌거나 아직 보내지 않은 사용자인데, 1번 실험이나 프로듀서 상자의 「직접 보내기」로 보내면 p${r.partition}에 저장됩니다.`);
    }));

    const irPattern = $("#ir-pattern"), irKeys = $("#ir-keys"), irWhat = $("#ir-what"), irVal = $("#ir-val"), irCmd = $("#ir-cmd"), irKeyName = $("#ir-key-name"), irOverview = $("#ir-overview");
    const typeKo = { hash: "Hash", set: "Set", zset: "ZSet", list: "List", string: "String" };
    const ttlKo = (t) => (t === -1 ? "없음" : t === -2 ? "지워짐" : `${t}초`);
    const sizeUnit = (t) => ({ hash: "필드", set: "개", zset: "개", list: "줄", string: "자" }[t] || "");
    async function scan(pattern) {
      irPattern.value = pattern;
      irKeys.innerHTML = `<p class="empty">스캔하는 중...</p>`;
      const r = await api(`/inspect/redis/keys?pattern=${encodeURIComponent(pattern)}&limit=100`);
      irWhat.innerHTML = `<code>${esc(pattern)}</code>에 맞는 키 <b>${fmt(r.matched)}</b>개` + (r.shown < r.matched ? ` (앞 ${r.shown}개만 보입니다)` : "") + (r.matched ? ". 키를 누르면 값이 나옵니다." : ".");
      irCmd.textContent = r.command;
      irKeys.innerHTML = r.keys.length
        ? `<div class="klist">` + r.keys.map((k) => `<button type="button" data-key="${esc(k.key)}"><span class="kn">${esc(k.key)}</span><span class="kt">${typeKo[k.type] || esc(k.type)}</span><span class="ks">${fmt(k.size)}${sizeUnit(k.type)}</span><span class="ktl">TTL ${ttlKo(k.ttl)}</span></button>`).join("") + `</div>`
        : `<p class="empty">맞는 키가 없습니다. 캐시와 중복 표시는 TTL이 지나면 사라지는데, 9번 실험을 누르고 30초 안에 cache:*를 찾습니다.</p>`;
      $$(".klist button", irKeys).forEach((b) => b.addEventListener("click", () => { $$(".klist button", irKeys).forEach((x) => x.classList.toggle("on", x === b)); showKey(b.dataset.key); }));
    }
    async function showKey(name) {
      irKeyName.textContent = name;
      irVal.innerHTML = `<p class="empty">읽는 중...</p>`;
      let r;
      try { r = await api(`/inspect/redis/key?name=${encodeURIComponent(name)}`); }
      catch (e) { irVal.innerHTML = `<p class="empty">없는 키입니다. TTL이 다 됐거나 지워졌으니 「찾기」로 목록을 다시 조회합니다.</p>`; return; }
      irCmd.textContent = r.command;
      const head = `<p class="c-what">자료형 <b>${typeKo[r.type] || esc(r.type)}</b>, 크기 <b>${fmt(r.size)}${sizeUnit(r.type)}</b>, TTL <b>${ttlKo(r.ttl)}</b>${r.truncated ? ", 앞 200개만 보입니다" : ""}. 읽은 명령은 아래 「원본 랩의 터미널 명령」 줄에 있습니다.</p>`;
      let body = "";
      if (r.type === "hash") body = `<div class="tw"><table><thead><tr><th>필드</th><th>값</th></tr></thead><tbody>` + Object.entries(r.value).map(([k, v]) => `<tr><td><code>${esc(k)}</code></td><td class="json">${esc(v)}</td></tr>`).join("") + `</tbody></table></div>`;
      else if (r.type === "zset") body = `<div class="tw"><table><thead><tr><th>순위</th><th>멤버</th><th>점수</th></tr></thead><tbody>` + r.value.map((x) => `<tr><td class="num">${x.rank}</td><td><code>${esc(x.member)}</code></td><td class="num">${fmt(x.score)}</td></tr>`).join("") + `</tbody></table></div>`;
      else if (r.type === "set") body = `<div class="chips">` + r.value.map((m) => `<code>${esc(m)}</code>`).join("") + `</div>`;
      else if (r.type === "list") body = r.value.map((x, i) => `<pre class="raw"><span class="k">[${i}]</span> ${esc(typeof x === "string" ? x : JSON.stringify(x))}</pre>`).join("");
      else body = `<pre class="raw">${esc(typeof r.value === "string" ? r.value : JSON.stringify(r.value, null, 2))}</pre>`;
      irVal.innerHTML = head + body;
    }
    $("#ir-scan").addEventListener("click", () => busy($("#ir-scan"), () => scan(irPattern.value.trim() || "*")));
    irPattern.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); scan(irPattern.value.trim() || "*"); } });
    async function overview() {
      try {
        const r = await api("/inspect/redis/overview");
        const sc = (r.stores || {}).cache || {};
        irOverview.innerHTML = `<p class="c-what">피처 Redis(cp-redis) 키 <b>${fmt(r.dbsize)}</b>개, 메모리 <b>${esc(r.memory_used || "-")}</b>. 캐시 Redis(cp-redis-cache) ${sc.alive ? `키 <b>${fmt(sc.dbsize)}</b>개, 메모리 <b>${esc(sc.memory_used || "-")}</b>` : "<b>응답 없음</b>"}. 「저장소」 열은 그 키가 든 Redis를 나타냅니다. 0개인 줄은 지금 비어 있는 키 패턴인데, 캐시와 중복 표시는 TTL이 지나면 사라지고 핫키는 11번 실험 뒤에 생깁니다.</p>` +
          `<div class="tw"><table class="fam"><thead><tr><th>키 패턴</th><th>저장소</th><th>자료형</th><th>개수</th><th>내용</th><th>쓰는 곳과 읽는 곳</th></tr></thead><tbody>` +
          r.families.map((f) => `<tr class="${f.count ? "" : "dim"}"><td>${f.pattern === "그 외" ? esc(f.pattern) : `<button type="button" class="lnk" data-pat="${esc(f.pattern)}">${esc(f.pattern)}</button>`}</td><td>${f.store === "cache" ? "캐시" : "피처"}</td><td>${typeKo[f.type] || esc(f.type)}</td><td class="num">${fmt(f.count)}</td><td>${esc(f.what)}</td><td>${esc(f.who)}</td></tr>`).join("") +
          `</tbody></table></div>`;
        $$("button.lnk", irOverview).forEach((b) => b.addEventListener("click", () => { scan(b.dataset.pat); irKeys.scrollIntoView({ behavior: "smooth", block: "center" }); }));
      } catch (e) { /* 다음 5초에 다시 */ }
    }
    overview();
    labEvery(overview, 5000);
    scan("feat:user:*");
  })();

  // ── 한 건 따라가기와 안 그림 — 이벤트 하나의 길을 실제 값으로, 저장소 안의 모양을 2초마다 ──
  (function tracer() {
    const trUser = $("#tr-user"), trVideo = $("#tr-video"), trAction = $("#tr-action"), trSend = $("#tr-send"), trExpect = $("#tr-expect"), trSum = $("#tr-sum");
    if (!trSend) return;
    // 쉬운 문장을 먼저, 원문과 표는 「자세히 보기」 안에. 용어는 표준 용어 그대로(START, 파티션, 오프셋) 쓰고 풀이만 쉽게 붙인다
    const EXPECT = {
      START: "START는 처음부터 재생을 시작했다는 이벤트로, 누적되는 초는 없습니다.",
      PLAY: "PLAY는 재생을 시작했다는 이벤트로, 이때는 초가 누적되지 않고 다음 PAUSE나 END가 오면 그 사이의 초가 누적됩니다.",
      PAUSE: "PAUSE는 재생을 멈췄다는 이벤트로, PLAY부터 지금까지의 초가 playtime_sec에 누적되는데 재생 중이 아니었으면 누적할 초가 없습니다.",
      END: "END는 끝까지 봤다는 이벤트로, 재생 중이었다면 그 초를 누적하고 completed를 1로 둡니다. 처음 완주했다면 이 사용자의 추천 캐시도 바로 지웁니다.",
    };
    const ACT_KO = { START: "START (재생 시작)", PLAY: "PLAY (재생)", PAUSE: "PAUSE (일시정지)", END: "END (재생 완료)" };
    const NEXT = { START: "PLAY", PLAY: "PAUSE", PAUSE: "PLAY", END: "START" };
    const showExpect = () => { trExpect.textContent = EXPECT[trAction.value] + " 이벤트의 시각(ts)은 API가 받은 순간의 초입니다."; };
    trAction.addEventListener("change", showExpect);
    showExpect();

    const FIELDS = ["playtime_sec", "completed", "open_play_ts", "last_ts", "events"];
    const FIELD_KO = { playtime_sec: "누적 재생 초", completed: "완주(1이면 END까지)", open_play_ts: "열린 PLAY의 시각", last_ts: "마지막으로 적용한 시각", events: "적용한 이벤트 수" };
    const NOTE_KO = { start: "세션 시작. 열린 PLAY가 있었다면 버림", open: "PLAY 열림. 구간 시작", already_open: "이미 재생 중이라 그대로", close: "구간 닫음. 초를 더함", no_open_play: "열린 PLAY가 없어 무시", dup_dropped: "중복이라 버림", late_dropped: "이미 지난 시각이라 버림", unknown_action: "모르는 동작" };
    const say3 = (a) => ({
      start: "START로 새 시청을 시작한 것으로 적었고 닫히지 않은 PLAY가 있었다면 버립니다.",
      open: "PLAY 시각을 open_play_ts에 적어 두었고 PAUSE나 END가 오면 그 사이의 초를 누적합니다.",
      already_open: "이미 재생 중이라 처음 PLAY 시각을 그대로 둡니다.",
      close: `PLAY부터 ${fmt(a.added)}초를 playtime_sec에 누적했습니다.`,
      no_open_play: a.action === "END" ? "재생 중이 아니어서 누적할 초는 없고 completed만 1로 두었습니다." : "재생 중이 아니어서 누적할 초가 없습니다.",
      dup_dropped: "같은 event_id의 이벤트가 이미 들어와 있어서 버렸습니다(중복 제거).",
      late_dropped: "이미 처리한 시각보다 이른 이벤트라 버렸습니다(늦은 이벤트).",
    }[a.note] || "이벤트를 처리했습니다.");
    const say = (html) => `<p class="say">${html}</p>`;
    const more = (inner) => `<details class="more tr-more"><summary>자세히 보기 — 원문과 표</summary><div>${inner}</div></details>`;
    const yn = (v) => (String(v) === "1" ? "예" : "아니요");
    const easyTable = (before, after) => {
      const b = before || {}, a = after || {};
      const rows = [
        ["playtime_sec<small>누적 재생 초</small>", `${fmt(b.playtime_sec || 0)}초`, `${fmt(a.playtime_sec || 0)}초`],
        ["open_play_ts<small>재생 중 여부</small>", b.open_play_ts ? "예" : "아니요", a.open_play_ts ? "예" : "아니요"],
        ["completed<small>완주 여부</small>", yn(b.completed), yn(a.completed)],
        ["events<small>처리한 이벤트 수</small>", fmt(b.events || 0), fmt(a.events || 0)],
      ];
      return `<table class="easy-ba"><thead><tr><th>항목</th><th>보내기 전</th><th>보낸 뒤</th></tr></thead><tbody>` +
        rows.map(([k, x, y]) => `<tr><td>${k}</td><td class="num">${x}</td><td class="num${x !== y ? " chg" : ""}">${y}</td></tr>`).join("") + `</tbody></table>`;
    };
    const stop = (i) => $(`#stop-${i}`), when = (i) => $(`#when-${i}`), body = (i) => $(`#body-${i}`);
    const fmtMs = (ms) => (ms === null || ms === undefined || isNaN(ms)) ? "-" : (ms >= 1000 ? (ms / 1000).toFixed(2) + "초" : Math.round(ms) + "ms");
    const clock = (epoch) => { const d = new Date(epoch * 1000); const p = (n, w) => String(n).padStart(w || 2, "0"); return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}.${p(d.getMilliseconds(), 3)}`; };
    const pretty = (o) => `<pre class="raw">${esc(JSON.stringify(o, null, 2))}</pre>`;
    const showVal = (v) => (v === undefined ? "(없음)" : v === "" ? "(빈 값)" : String(v));
    function setStop(i, cls, whenText, html) {
      const li = stop(i);
      li.classList.remove("wait", "done", "skip", "flash");
      if (cls) li.classList.add(cls);
      if (whenText !== undefined) when(i).textContent = whenText;
      if (html !== undefined) body(i).innerHTML = html;
      if (cls === "done") { void li.offsetWidth; li.classList.add("flash"); }
    }
    function reset() {
      for (let i = 1; i <= 5; i++) setStop(i, null, "아직", `<p class="empty">기다리는 중</p>`);
      trSum.textContent = "";
    }
    const hashTable = (before, after) => {
      const b = before || {}, a = after || {};
      return `<table><thead><tr><th>필드</th><th>뜻</th><th>보내기 전</th><th>보낸 뒤</th></tr></thead><tbody>` +
        FIELDS.map((f) => {
          const bv = f in b ? b[f] : undefined, av = f in a ? a[f] : undefined;
          const chg = showVal(bv) !== showVal(av);
          return `<tr><td class="mono">${f}</td><td>${FIELD_KO[f]}</td><td class="num">${esc(showVal(bv))}</td><td class="num${chg ? " chg" : ""}">${esc(showVal(av))}${chg ? " ← 바뀜" : ""}</td></tr>`;
        }).join("") + `</tbody></table>`;
    };
    let current = null;   // 지금 따라가는 한 건 — 아래 안 그림이 그 칸과 키에 테두리를 그린다
    let running = false;

    async function trace() {
      if (running) return;
      running = true;
      trSend.disabled = true;
      const user_id = trUser.value.trim() || "demo", video_id = trVideo.value.trim() || "d1", action = trAction.value;
      reset();
      setStop(1, "wait", "보내는 중");
      // 블로그 판: 보내기 왕복에 걸린 시간은 화면에 찍지 않으므로 재지 않는다
      let sent;
      try {
        sent = await post("/trace/send", { user_id, video_id, action });
      } catch (e) {
        setStop(1, "skip", "실패", say("보내지 못했습니다.") + `<p class="hb">${esc(e.message)}</p>`);
        running = false; trSend.disabled = false;
        return;
      }
      const ev = sent.event;
      current = { partition: sent.partition, offset: sent.offset, user_id, key: sent.key };
      setStop(1, "done", `0ms (${clock(sent.sent_at)})`,
        say(`${ACT_KO[action] || esc(action)} 이벤트를 보냈고 API가 받아 Kafka에 넣었습니다.`) + more(
        `<div class="kline">요청 <b>POST /trace/send</b> 본문</div>${pretty({ user_id, video_id, action, ts: ev.ts })}` +
        `<div class="kline" style="margin-top:8px">API가 Kafka에 넣고 돌려준 응답 → 파티션 <b>p${sent.partition}</b>, 오프셋 <b>#${sent.offset}</b>, 키 <b>${esc(user_id)}</b></div>` +
        `<p class="note">API가 붙인 고유 번호 event_id는 <code>${esc(ev.event_id)}</code>이며 같은 번호가 300초 안에 또 오면 처리기가 중복으로 버립니다. 키가 ${esc(user_id)}라서 이 사용자의 이벤트는 늘 p${sent.partition}으로 갑니다.</p>`));
      flowDot("ar1");
      highlight($("#n-producer"));
      setStop(2, "wait", "읽는 중");
      setStop(3, "wait", "처리기를 기다리는 중");
      const q = `partition=${sent.partition}&offset=${sent.offset}&event_id=${encodeURIComponent(ev.event_id)}&user_id=${encodeURIComponent(user_id)}&video_id=${encodeURIComponent(video_id)}`;
      let gotKafka = false, gotApplied = false, st = null, kafkaMs = NaN;
      const started = Date.now();
      while (Date.now() - started < 90000) {
        try { st = await api(`/trace/status?${q}&kafka=${gotKafka ? 0 : 1}`); } catch (e) { await sleep(800); continue; }
        if (!gotKafka && st.kafka && !st.kafka.error) {
          gotKafka = true;
          const k = st.kafka;
          kafkaMs = k.timestamp_ms - sent.sent_at * 1000;
          setStop(2, "done", `+${fmtMs(kafkaMs)} (${clock(k.timestamp_ms / 1000)})`,
            say(`Kafka의 파티션 p${k.partition}, 오프셋 ${fmt(k.offset)}에 저장됐으며 키가 ${esc(k.key)}인 메시지는 늘 이 파티션으로 갑니다.`) + more(
            `<table><thead><tr><th>파티션</th><th>오프셋</th><th>키</th><th>들어온 시각</th></tr></thead><tbody><tr><td class="num">p${k.partition}</td><td class="num">#${k.offset}</td><td class="mono">${esc(k.key)}</td><td class="num">${clock(k.timestamp_ms / 1000)}</td></tr></tbody></table>` +
            `<div class="kline" style="margin-top:8px">값(메시지 본문)</div>${pretty(k.value)}` +
            `<p class="note">이 오프셋을 방금 다시 읽어 왔는데, 처리기가 읽어 가도 이 메시지는 보관 기간 동안 그대로 남습니다. 아래 「Kafka 파티션과 Redis 키」의 p${k.partition} 끝에 이 메시지가 굵은 검은 테두리로 있습니다.</p>`));
          highlight($("#n-kafka"));
          flowDot("ar2");
        }
        if (!gotApplied && st.applied) {
          gotApplied = true;
          const a = st.applied;
          const waited = (a.at - sent.sent_at) * 1000;
          setStop(3, "done", `+${fmtMs(waited)} (${clock(a.at)})`,
            say(`${say3(a)} 보낸 뒤 ${fmtMs(waited)} 만에 계산했는데 그중 ${st.processor.hold_sec}초는 순서가 뒤바뀐 이벤트를 바로잡으려고 일부러 기다린 시간입니다.`) + more(
            `<table><thead><tr><th>오프셋</th><th>action</th><th>결과</th><th>누적한 초</th><th>playtime_sec</th><th>completed</th></tr></thead><tbody><tr><td class="num">p${a.partition} #${a.offset}</td><td>${esc(a.action)}</td><td>${esc(NOTE_KO[a.note] || a.note || "")}</td><td class="num${a.added ? " chg" : ""}">${a.added}</td><td class="num">${a.playtime_sec}</td><td class="num">${a.completed}</td></tr></tbody></table>` +
            `<p class="note">보낸 지 ${fmtMs(waited)} 만에 적용됐는데 그중 ${st.processor.hold_sec}초는 순서가 뒤바뀌어 온 이벤트를 시각순으로 정렬하려고 일부러 들고 있는 시간(hold)입니다.` +
            (st.partition.passed ? ` 커밋 오프셋은 ${st.partition.committed}로 이 오프셋을 지났습니다.` : ` 커밋 오프셋 ${st.partition.committed}는 아직 이 오프셋 앞이며 처리기의 다음 반복에서 지나갑니다.`) + `</p>`));
          highlight($("#n-proc"));
          flowDot("ar3", "b");
          const r = st.redis;
          const tRedis = (st.now - sent.sent_at) * 1000;
          const side = [
            r.video.hash
              ? `<div class="kline"><b>${esc(r.video.key)}</b> Hash → 영상 누적 total_playtime ${esc(r.video.hash.total_playtime || 0)}, completed_count ${esc(r.video.hash.completed_count || 0)}</div>`
              : `<div class="kline"><b>${esc(r.video.key)}</b> Hash → 아직 없음 (PAUSE나 END가 초를 더할 때 생김)</div>`,
            `<div class="kline"><b>${esc(r.viewers.key)}</b> Set → 시청자 ${r.viewers.count}명${r.viewers.has_user ? `, ${esc(user_id)} 포함` : ""}</div>`,
            `<div class="kline"><b>${esc(r.rank.key)}</b> ZSet → ${esc(video_id)} 점수 ${r.rank.score === null ? "없음" : fmt(r.rank.score)}${r.rank.rank ? `, ${r.rank.rank}위` : ""}</div>`,
            `<div class="kline"><b>${esc(r.dedupe.key)}</b> String → ${r.dedupe.ttl > 0 ? "TTL " + r.dedupe.ttl + "초. 같은 event_id가 또 오면 버리는 표시" : "없음"}</div>`,
            `<div class="kline"><b>${esc(r.cache.key)}</b> String → ${r.cache.ttl > 0 ? "TTL " + r.cache.ttl + "초" : (action === "END" ? "END라 지워짐" : "없음. 9번 실험 「추천 요청」 뒤에 생김")}</div>`,
          ].join("");
          setStop(4, "done", `+${fmtMs(tRedis)} (${clock(st.now)})`,
            say("Redis에 저장된 값이 바뀌었고 파란 글자가 그 바뀐 값입니다.") + easyTable(sent.before, r.hash) + more(
            `<div class="kline">키 <b>${esc(r.key)}</b> (Hash)</div>` + hashTable(sent.before, r.hash) +
            `<div class="kline" style="margin-top:10px">같이 바뀌는 키</div>` + side +
            `<p class="note">처리기는 Hash의 필드 몇 개만 고쳤고 파란 글자가 그 바뀐 필드입니다. 「보내기 전」은 보내는 순간에 읽어 둔 값입니다.</p>`));
          highlight($("#n-redis"));
          setStop(5, "wait", "조회 중");
          let f = null, ms5 = 0;
          // 블로그 판: 가상 랩의 응답에 걸린 시간은 재지 않는다. ms5를 0으로 두어 5번 칸도 4번 칸과 같은 가상 랩의 시계를 따른다
          try { f = await api(`/features/${encodeURIComponent(user_id)}/${encodeURIComponent(video_id)}`); } catch (e) { f = { error: e.message }; }
          setStop(5, "done", `+${fmtMs(tRedis + ms5)}`,
            say(f && f.features ? `API로 조회하니 playtime_sec ${fmt(f.features.playtime_sec)}초가 돌아왔는데 4번의 「보낸 뒤」와 같은 값입니다.` : "API로 다시 조회하지 못했습니다.") + more(
            `<div class="kline">요청 <b>GET /features/${esc(user_id)}/${esc(video_id)}</b></div>` + pretty(f) +
            `<p class="note">API는 위 Hash를 HGETALL로 읽어 숫자로 바꿔 돌려주며 그 숫자는 4번의 「보낸 뒤」와 같습니다.</p>`));
          highlight($("#n-api"));
          flowDot("ar4", "b");
          trSum.innerHTML = `모두 ${fmtMs(tRedis + ms5)} 걸렸는데 그중 ${st.processor.hold_sec}초는 처리기가 순서를 바로잡으려고 기다린 시간입니다. 다음 동작을 ${ACT_KO[NEXT[action]]}로 바꿔 두었습니다.` +
            `<span class="sum-steps">보냄 0ms → Kafka에 저장 +${fmtMs(kafkaMs)} → 처리기 계산 +${fmtMs(waited)} → Redis 값 확인 +${fmtMs(tRedis)} → API 응답 +${fmtMs(tRedis + ms5)}</span>`;
          break;
        }
        if (!gotApplied) {
          const p = st.processor;
          const elapsed = st.now - sent.sent_at;
          const why = p.paused ? `<span class="hb">처리기가 멈춰 있는데 6번 실험에서 「재개」를 누르면 이어서 계산합니다.</span>`
            : !p.alive ? `<span class="hb">처리기가 응답하지 않습니다.</span>`
            : elapsed < p.hold_sec + 1 ? `처리기가 이벤트를 받아 ${p.hold_sec}초 동안 모으는 중이며 그사이 더 이른 시각의 이벤트가 오면 그 이벤트부터 처리합니다.`
            : `기다리는 시간이 지났는데 아직 처리되지 않았고 처리기 앞에 처리할 메시지(lag)가 ${st.partition.lag}건 있을 수 있습니다.`;
          body(3).innerHTML = say(why) + `<p class="note">${elapsed.toFixed(1)}초 지남. 커밋 오프셋 ${st.partition.committed}, 이 메시지의 오프셋 ${sent.offset}, lag ${st.partition.lag}건</p>`;
        }
        await sleep(600);
      }
      if (!gotApplied) setStop(3, "skip", "90초 넘김", body(3).innerHTML + `<p class="note">기다리기를 멈췄지만 이 이벤트는 처리기가 다시 돌면 그때 적용됩니다.</p>`);
      trAction.value = NEXT[action];
      showExpect();
      running = false;
      trSend.disabled = false;
    }
    trSend.addEventListener("click", trace);

    // ── Kafka 파티션 그림 ──
    const lanes = $("#lanes"), laneOne = $("#lane-one");
    const prevEnd = {};
    async function drawLanes() {
      let d;
      try { d = await api("/inspect/kafka/tail?n=10"); } catch (e) { lanes.innerHTML = `<p class="empty">Kafka를 읽지 못했습니다: ${esc(e.message)}</p>`; return; }
      const me = trUser.value.trim();
      lanes.innerHTML = d.partitions.map((p) => {
        const committed = p.committed === null ? p.begin : p.committed;
        const pe = prevEnd[p.partition];
        let html = "", marked = false;
        if (p.from_offset > p.begin) html += `<span class="more" title="앞에 ${fmt(p.from_offset - p.begin)}칸 더 있음">…</span>`;
        p.messages.forEach((m) => {
          if (!marked && m.offset >= committed) { html += `<span class="cmark"><span>커밋</span><i></i></span>`; marked = true; }
          const cls = ["slot", m.offset >= committed ? "unread" : "read", pe !== undefined && m.offset >= pe ? "new" : "",
            me && m.key === me ? "me" : "", current && current.partition === p.partition && current.offset === m.offset ? "tr" : ""].filter(Boolean).join(" ");
          html += `<button type="button" class="${cls}" data-p="${p.partition}" data-o="${m.offset}" title="p${p.partition} #${m.offset} ${esc(m.key || "")}"><span class="so">#${m.offset}</span><span class="sk">${esc(m.key || "(키 없음)")}</span></button>`;
        });
        if (!marked) html += `<span class="cmark" title="커밋 오프셋이 끝과 같음. 다 읽음"><span>커밋</span><i></i></span>`;
        if (!p.messages.length) html += `<span class="empty">아직 비어 있음</span>`;
        return `<div class="lane"><span class="pn">p${p.partition}<small>끝 ${fmt(p.end)}</small><small class="${p.lag ? "lagn" : ""}">안 읽음 ${fmt(p.lag)}</small></span><div class="slots">${html}</div></div>`;
      }).join("");
      d.partitions.forEach((p) => { prevEnd[p.partition] = p.end; });
      $$(".slots", lanes).forEach((el) => { el.scrollLeft = el.scrollWidth; });   // 가장 새 칸이 오른쪽 끝이라 거기를 보인다
      $$("button.slot", lanes).forEach((b) => b.addEventListener("click", () => {
        const p = d.partitions.find((x) => x.partition === Number(b.dataset.p));
        const m = p && p.messages.find((x) => x.offset === Number(b.dataset.o));
        if (!m) return;
        laneOne.hidden = false;
        laneOne.textContent = `p${m.partition} #${m.offset}  키 ${m.key}  들어온 시각 ${clock(m.timestamp_ms / 1000)}\n` + JSON.stringify(m.value, null, 2);
        $$("button.slot.on", lanes).forEach((x) => x.classList.remove("on"));
        b.classList.add("on");
      }));
    }

    // ── Redis 키 패턴 그림 ──
    const shelves = $("#shelves");
    let prevPic = null;
    const findPrev = (list, key) => (list || []).find((x) => x.key === key);
    // 필드 이름은 그대로 먼저, 풀이는 그 아래 작게
    const FIELD_SHORT = { playtime_sec: "누적 재생 초", completed: "완주 여부", open_play_ts: "열린 PLAY 시각", last_ts: "마지막 적용 시각", events: "처리한 이벤트 수",
      total_playtime: "영상 누적 초", completed_count: "끝까지 본 수", processed: "처리한 이벤트", dup_dropped: "중복이라 버림", late_dropped: "late라 버림", reordered: "순서 바로잡음" };
    function fieldsHtml(fields, prevFields, order) {
      const keys = order || Object.keys(fields);
      return `<div class="fields">` + keys.map((f) => {
        const v = fields[f], pv = prevFields ? prevFields[f] : v;
        const chg = prevFields !== undefined && prevFields !== null && showVal(pv) !== showVal(v);
        const label = FIELD_SHORT[f] ? `${esc(f)}<small>${FIELD_SHORT[f]}</small>` : esc(f);
        // 시각 필드는 초 단위 숫자 그대로면 못 읽는다. 시계로 보여 주고 원래 숫자는 작게
        const isTs = /_ts$/.test(f) && v !== "" && v !== undefined && v !== null && Number(v) > 1e9;
        const val = isTs ? `${clock(Number(v)).slice(0, 8)}<small>${esc(showVal(v))}</small>` : esc(showVal(v));
        return `<div class="fld${chg ? " chg" : ""}"><div class="fn">${label}</div><div class="fv">${val}</div></div>`;
      }).join("") + `</div>`;
    }
    const shelf = (name, pat, type, what, count, inner, wide) =>
      `<div class="shelf${wide ? " wide" : ""}"><div class="shelf-h"><span class="nm">${esc(pat)}</span><span class="pat ko">${name}</span><span class="ty">${type}</span><span class="cnt">${count}</span><span class="what">${what}</span></div>${inner}</div>`;
    async function drawShelves() {
      let d;
      try { d = await api("/inspect/redis/picture"); } catch (e) { shelves.innerHTML = `<p class="empty">Redis를 읽지 못했습니다: ${esc(e.message)}</p>`; return; }
      const prev = prevPic;
      const trKey = current ? current.key : null;
      const h1 = d.feat_user.length
        ? d.feat_user.map((x) => `<div class="rk${x.key === trKey ? " tr" : ""}"><div class="kn">${esc(x.key)}</div>${fieldsHtml(x.fields, prev ? (findPrev(prev.feat_user, x.key) || {}).fields : null, FIELDS)}</div>`).join("")
        : `<p class="empty">아직 없음</p>`;
      const h2 = d.feat_video.length
        ? d.feat_video.map((x) => `<div class="rk"><div class="kn">${esc(x.key)}</div>${fieldsHtml(x.fields, prev ? (findPrev(prev.feat_video, x.key) || {}).fields : null, ["total_playtime", "completed_count"])}</div>`).join("")
        : `<p class="empty">아직 없음</p>`;
      const h3 = d.viewers
        ? `<div class="rk"><div class="kn">${esc(d.viewers.key)}<span class="k">${d.viewers.count}명</span></div><div class="chips">${d.viewers.members.map((m) => `<code>${esc(m)}</code>`).join("")}${d.viewers.count > d.viewers.members.length ? `<code>외 ${d.viewers.count - d.viewers.members.length}</code>` : ""}</div></div>`
        : `<p class="empty">아직 없음</p>`;
      const mx = Math.max(1, ...d.rank.map((x) => x.score));
      const h4 = d.rank.length
        ? `<div class="rk"><div class="kn">rank:videos<span class="k">${d.rank_n}편</span></div><div class="bars">` + d.rank.map((x, i) => `<div class="brow"><span class="bl">${i + 1}위 ${esc(x.member)}</span><div class="bb"><span style="width:${(x.score / mx) * 100}%"></span></div><span class="bv">${fmt(x.score)}초</span></div>`).join("") + `</div></div>`
        : `<p class="empty">아직 없음</p>`;
      const h5 = d.cache.length
        ? d.cache.map((x) => `<div class="rk"><div class="kn">${esc(x.key)}<span class="k">TTL ${x.ttl}초</span></div><div class="chips">${(Array.isArray(x.items) ? x.items : [String(x.items)]).map((m) => `<code>${esc(m)}</code>`).join("")}</div><div class="ttlbar"><span style="width:${Math.max(0, Math.min(100, (x.ttl / 30) * 100))}%"></span></div></div>`).join("")
        : `<p class="empty">지금은 없고 9번 실험 「추천 요청」 뒤 30초 동안 보입니다.</p>`;
      const h6 = d.dedupe.length
        ? d.dedupe.map((x) => `<div class="rk"><div class="kn">${esc(x.key)}<span class="k">${x.ttl > 0 ? "TTL " + x.ttl + "초" : "수명이 다해 지워짐"}</span></div><div class="ttlbar"><span style="width:${Math.max(0, Math.min(100, (x.ttl / 300) * 100))}%"></span></div></div>`).join("")
        : `<p class="empty">아직 없음</p>`;
      const statKeys = ["processed", "dup_dropped", "late_dropped", "reordered"].filter((k) => k in d.stat);
      const h7 = statKeys.length ? fieldsHtml(d.stat, prev ? prev.stat : null, statKeys) : `<p class="empty">아직 없음</p>`;
      // 개념이 먼저다 — 사용자와 영상마다의 시청 상태(feat:user)만 바로 보이고, 나머지 키 패턴 여섯은 접힌 칸(#shelves-rest)에 그린다.
      // 접힌 칸은 lab-pipeline-trace.html에 고정으로 있어 2초마다 안만 다시 그려도 펼친 상태가 남는다
      const rest = $("#shelves-rest");
      const mainHtml = `<div class="shelves">` +
        shelf("사용자와 영상마다 시청 상태", "feat:user:{user}:video:{video}", "Hash", "처리기가 방금 바꾼 키 3개를 표시", `${fmt(d.counts["feat:user:*"])}개`, h1, true) + `</div>`;
      const restHtml = `<div class="shelves">` +
        shelf("영상마다 누적 재생 초", "feat:video:{video}", "Hash", "모든 사용자의 재생 초를 HINCRBY로 누적", `${fmt(d.counts["feat:video:*"])}개`, h2) +
        shelf("영상을 본 사용자", "viewers:{video}", "Set", "같은 사용자는 한 번만 들어감", `${fmt(d.counts["viewers:*"])}개`, h3) +
        shelf("많이 본 영상 순위", "rank:videos", "Sorted Set", "총 재생 초가 큰 순서로 늘 정렬돼 있음", "1개", h4) +
        shelf("처리기 카운터", "stat", "Hash", "이벤트를 처리할 때마다 증가", "1개", h7) +
        shelf("추천 결과 캐시", "cache:recommend:{user}", "String + TTL", "30초 뒤 스스로 사라짐", `${fmt(d.counts["cache:recommend:*"])}개`, h5) +
        shelf("중복 제거(dedupe) 표시", "dedupe:{event_id}", "String + TTL", "300초 동안만 유지", `${fmt(d.counts["dedupe:*"])}개`, h6) +
        `</div>`;
      if (rest) { shelves.innerHTML = mainHtml; rest.innerHTML = restHtml; }
      else shelves.innerHTML = mainHtml + restHtml;
      prevPic = d;
    }
    async function inside() { await Promise.all([drawLanes(), drawShelves()]); }
    inside();
    labEvery(inside, 2000);
  })();

  // ── 토픽 설정과 컨슈머 그룹 — 「Kafka 파티션과 Redis 키」의 접기. 10초마다 ──
  (function topicFold() {
    const out = $("#topic-out");
    if (!out) return;
    async function draw() {
      let d;
      try { d = await api("/inspect/kafka/topic"); } catch (e) { out.innerHTML = `<p class="empty">토픽 정보를 읽지 못했습니다: ${esc(e.message)}</p>`; return; }
      const g = d.group || {};
      out.innerHTML =
        `<div class="kv row small"><span>토픽 <b>${esc(d.topic)}</b></span><span>파티션 <b>${d.partitions.length}</b></span><span>복제 수 <b>${d.replication_factor}</b></span><span>컨슈머 그룹 <b>${esc(g.id || "-")}</b> ${esc(g.state || "")}, 멤버 <b>${(g.members || []).length}</b>, 배정 ${esc(g.protocol || "-")}</span>${d.flink_group ? `<span>Flink 그룹 <b>${esc(d.flink_group.id)}</b> ${esc(d.flink_group.state || "")}, 멤버 ${(d.flink_group.members || []).length} (그룹 조정 없이 오프셋만 커밋)</span>` : ""}</div>` +
        `<div class="tw"><table><thead><tr><th>파티션</th><th>리더 브로커</th><th>복제본</th><th>동기 복제본(ISR)</th><th>맡은 처리기</th></tr></thead><tbody>` +
        d.partitions.map((p) => { const m = (g.members || []).find((x) => x.partitions.includes(p.partition)); return `<tr><td class="num">p${p.partition}</td><td class="num">${p.leader}</td><td class="num">${p.replicas.join(", ")}</td><td class="num">${p.isr.join(", ")}</td><td><code>${esc(m ? m.client_id : "없음")}</code></td></tr>`; }).join("") +
        `</tbody></table></div>` +
        `<div class="tw"><table><thead><tr><th>설정</th><th>값</th><th>뜻</th><th>설명</th></tr></thead><tbody>` +
        d.configs.map((c) => `<tr><td><code>${esc(c.name)}</code></td><td class="num">${esc(c.value)}</td><td>${esc(c.ko)}</td><td>${esc(c.what)}</td></tr>`).join("") +
        `</tbody></table></div>` +
        `<div class="c-lab">원본 랩의 터미널 명령</div><pre class="raw">${esc(d.command)}\n${esc(d.command_group)}</pre>`;
    }
    draw();
    labEvery(draw, 10000);
  })();

  // ── Flink 시뮬레이션 — 예제 데이터를 워터마크, 키별 상태, 타이머, 체크포인트 규칙으로 한 줄씩 ──
  (function flinkSim() {
    const sel = $("#fs-data"), bStep = $("#fs-step"), bAll = $("#fs-all"), bEnd = $("#fs-end"), bReset = $("#fs-reset");
    if (!sel) return;
    const BASE = 1750000000, LAG = 2, CK_EVERY = 4;
    const PART = { a1: 3, a2: 1, a3: 1, u8: 1, u9: 1 };   // 이 랩의 실제 키 → 파티션 (user_id 해시)
    const E = (u, v, a, t) => ({ user_id: u, video_id: v, action: a, ts: BASE + t, partition: PART[u] });
    const FILE = [E("a1","c1","START",0), E("a1","c1","PLAY",5), E("a1","c1","PAUSE",95), E("a1","c1","PLAY",120), E("a1","c1","PAUSE",180), E("a1","c1","PLAY",200), E("a1","c1","END",440),
                  E("a2","c1","START",30), E("a2","c1","PLAY",40), E("a2","c1","PAUSE",220),
                  E("a3","c2","START",10), E("a3","c2","PLAY",15), E("a3","c2","END",265),
                  E("a2","c2","START",300), E("a2","c2","PLAY",310), E("a2","c2","END",400)];
    const DATA = {
      sorted: { events: FILE.slice().sort((a, b) => a.ts - b.ts), what: "예제 16건이 시각순으로 섞여 도착하며 실제 스트림과 가장 비슷한 모양입니다." },
      file: { events: FILE, what: "같은 16건이 예제 파일 순서로 도착하며 a3의 START와 PLAY가 a2의 PAUSE보다 늦게 오는데, 이벤트 시각으로는 200초 넘게 과거라 늦은 데이터가 됩니다." },
      ooo: { events: [E("u9","v1","START",0), E("u9","v1","PAUSE",11), E("u9","v1","PLAY",10)], what: "PAUSE(+11)가 PLAY(+10)보다 먼저 도착하는데, 1초 차이로 뒤바뀐 것이라 워터마크 2초 안에서 바로잡힙니다." },
      late: { events: [E("u8","v1","START",0), E("u8","v1","PLAY",10), E("u8","v1","END",100), E("u8","v1","PAUSE",50)], what: "END(+100) 뒤에 도착한 PAUSE(+50)는 워터마크(+98)보다 과거라 늦은 데이터로 빠집니다." },
    };
    const EMPTY = () => ({ playtime_sec: 0, completed: 0, open_play_ts: null, last_ts: null, events: 0 });
    function apply(s, action, ts) {   // app/aggregate.py의 규칙 그대로
      s = Object.assign({}, s); let added = 0, note;
      if (action === "START") { s.open_play_ts = null; note = "세션 시작"; }
      else if (action === "PLAY") { if (s.open_play_ts === null) { s.open_play_ts = ts; note = "PLAY 열림"; } else note = "이미 재생 중"; }
      else { const st = s.open_play_ts; if (st !== null && ts >= st) { added = ts - st; s.playtime_sec += added; note = `구간 닫음, +${added}초`; } else note = "열린 PLAY 없음"; s.open_play_ts = null; if (action === "END") s.completed = 1; }
      s.last_ts = ts; s.events += 1;
      return [s, added, note];
    }
    const rel = (ts) => { if (ts === null || ts === undefined) return "-"; if (ts === Infinity) return "∞"; const n = ts - BASE; return n < 0 ? "−" + (-n) : "+" + n; };
    let S;
    function reset() {
      const d = DATA[sel.value];
      S = { events: d.events, i: 0, offsets: {}, pwm: {}, opWm: null, keys: {}, sink: [], late: [], ckpts: [], say: d.what + " 「다음 이벤트」를 누르면 되고 ts는 1750000000을 0으로 둔 초입니다.", newSink: 0, newLate: 0, ended: false };
      d.events.forEach((e) => { e.offset = (S.offsets[e.partition] = (S.offsets[e.partition] || 0)); S.offsets[e.partition] += 1; e.state = "wait"; });
      S.next = {};   // 파티션마다 다음에 읽을 자리(체크포인트에 들어가는 것)
      draw();
    }
    // 연산자 워터마크 = 파티션 워터마크의 min. 아직 아무것도 안 보낸 파티션이 있으면 전체가 기다린다(−∞)
    const allParts = () => Array.from(new Set(S.events.map((e) => e.partition)));
    const opWatermark = () => { const ps = allParts(); if (ps.some((p) => S.pwm[p] === undefined)) return null; return Math.min(...ps.map((p) => S.pwm[p])) - LAG; };
    function fire(limit, lines) {
      // 워터마크가 ts를 지난 대기 이벤트를 키마다 시각순으로 적용한다 (타이머 울림)
      Object.entries(S.keys).forEach(([k, ks]) => {
        const ready = ks.pending.filter((e) => e.ts <= limit).sort((a, b) => a.ts - b.ts);
        if (!ready.length) return;
        ks.pending = ks.pending.filter((e) => e.ts > limit);
        ready.forEach((e) => {
          const [ns, added, note] = apply(ks.st, e.action, e.ts);
          ks.st = ns; e.state = "done";
          S.sink.unshift({ k, e, st: ns, note }); S.newSink += 1;
          lines.push(`타이머 울림 → ${k} ${e.action}(${rel(e.ts)}) 적용, ${note}.`);
        });
      });
    }
    function step() {
      if (S.i >= S.events.length) { S.say = "입력은 끝났고 대기 중인 이벤트가 있으면 「스트림 끝」으로 워터마크를 ∞로 올립니다."; draw(); return; }
      const e = S.events[S.i]; S.i += 1; S.newSink = 0; S.newLate = 0;
      const k = `${e.user_id}|${e.video_id}`;
      const before = opWatermark();
      const lines = [`p${e.partition} #${e.offset} ${e.user_id} ${e.video_id} ${e.action}(${rel(e.ts)}) 도착했습니다.`];
      S.next[e.partition] = e.offset + 1;
      if (before !== null && e.ts < before) {
        e.state = "late"; S.late.unshift({ e, wm: before }); S.newLate += 1;
        lines.push(`연산자 워터마크 ${rel(before)}보다 과거라 늦은 데이터로 보고 상태는 건드리지 않은 채 side output으로 뺍니다.`);
      } else {
        S.keys[k] = S.keys[k] || { st: EMPTY(), pending: [] };
        S.keys[k].pending.push(e); e.state = "pending";
        lines.push(`${k}의 대기 목록에 넣고 ${rel(e.ts)}에 타이머를 겁니다.`);
      }
      S.pwm[e.partition] = Math.max(S.pwm[e.partition] || -Infinity, e.ts);
      const after = opWatermark(); S.opWm = after;
      const parts = Object.keys(S.pwm).sort().map((p) => `p${p} ${rel(S.pwm[p] - LAG)}`).join(", ");
      lines.push(after === null ? `워터마크: ${parts}. 아직 이벤트가 없는 파티션이 있어 연산자 워터마크는 −∞로 기다립니다.` : `워터마크: ${parts} → 연산자 min ${rel(after)}.`);
      if (after !== null) fire(after, lines);
      if (S.newSink === 0 && e.state === "pending") lines.push("아직 울린 타이머는 없습니다.");
      if (S.i % CK_EVERY === 0) {
        const ck = { n: S.ckpts.length + 1, offsets: Object.assign({}, S.next), keys: Object.keys(S.keys).length, pending: Object.values(S.keys).reduce((a, ks) => a + ks.pending.length, 0), at: S.i };
        S.ckpts.unshift(ck);
        lines.push(`체크포인트 ${ck.n}: 다음 오프셋 ${Object.entries(ck.offsets).map(([p, o]) => `p${p}:${o}`).join(" ")}, 상태 ${ck.keys}키, 대기 ${ck.pending}건을 저장했습니다.`);
      }
      S.say = lines.join(" ");
      draw();
    }
    function end() {
      if (S.ended) return;
      S.newSink = 0; S.newLate = 0;
      const lines = ["소스가 끝나면 Flink는 워터마크 ∞를 보내고 남은 타이머가 모두 울립니다."];
      S.opWm = Infinity; fire(Infinity, lines); S.ended = true;
      if (S.newSink === 0) lines.push("대기 중인 이벤트가 없었습니다.");
      S.say = lines.join(" ");
      draw();
    }
    function draw() {
      $("#fs-pos").textContent = `${S.i} / ${S.events.length}건 들어옴, 싱크 ${S.sink.length}건, 늦음 ${S.late.length}건, 체크포인트 ${S.ckpts.length}번`;
      $("#fs-say").textContent = S.say;
      $("#fs-in").innerHTML = S.events.map((e, idx) => `<div class="fs-ev ${e.state}${idx === S.i - 1 ? " cur" : ""}"><span>p${e.partition} #${e.offset}</span><span>${esc(e.user_id)} ${esc(e.video_id)}</span><span>${e.action}</span><span>${rel(e.ts)}</span></div>`).join("");
      const all = S.events.map((e) => e.ts); const lo = Math.min(...all) - LAG, hi = Math.max(...all);
      const pos = (t) => `${Math.max(0, Math.min(100, ((t - lo) / Math.max(1, hi - lo)) * 100))}%`;
      const parts = Object.keys(S.pwm).sort();
      $("#fs-wm").innerHTML = (parts.length ? parts.map((p) => { const w = S.pwm[p] - LAG; return `<div class="fs-wmrow"><div class="lbl2"><span>p${p}</span><span>최대 ts ${rel(S.pwm[p])} → 워터마크 ${rel(w)}</span></div><div class="fs-bar"><b style="width:${pos(w)}"></b><i style="left:${pos(w)}"></i></div></div>`; }).join("") : `<p class="empty">아직 들어온 것 없음</p>`) +
        (S.opWm !== null ? `<div class="fs-wmrow"><div class="lbl2"><span>연산자 (min)</span><span>워터마크 ${rel(S.opWm)}</span></div><div class="fs-bar"><i class="op" style="left:${S.opWm === Infinity ? "100%" : pos(S.opWm)}"></i></div></div>` : (parts.length ? `<div class="fs-wmrow"><div class="lbl2"><span>연산자 (min)</span><span>−∞. 이벤트가 아직 없는 파티션을 기다림</span></div><div class="fs-bar"></div></div>` : "")) +
        (parts.length ? `<p class="hint">타이머는 연산자 워터마크가 ts 이상이 되면 울리는데, 가장 느린 파티션이 전체를 늦추고 이벤트가 아직 없는 파티션이 있으면 연산자 워터마크가 멈춥니다. 진짜 Flink에서는 withIdleness를 써서 이벤트가 없는 파티션을 계산에서 빼기도 합니다.</p>` : "");
      const ks = Object.entries(S.keys);
      $("#fs-state").innerHTML = ks.length
        ? `<div class="tw"><table class="fs-state"><thead><tr><th>키</th><th>playtime</th><th>completed</th><th>open_play_ts</th><th>last_ts</th><th>대기</th></tr></thead><tbody>` +
          ks.map(([k, v]) => `<tr><td><code>${esc(k)}</code></td><td class="num">${v.st.playtime_sec}</td><td class="num">${v.st.completed}</td><td class="num">${rel(v.st.open_play_ts)}</td><td class="num">${rel(v.st.last_ts)}</td><td>${v.pending.length ? v.pending.map((e) => `${e.action}(${rel(e.ts)})`).join(", ") : "-"}</td></tr>`).join("") + `</tbody></table></div>`
        : `<p class="empty">아직 상태 없음</p>`;
      $("#fs-sink").innerHTML = S.sink.length
        ? `<ul class="fs-log">` + S.sink.map((x, i) => `<li class="${i < S.newSink ? "new" : ""}">HSET feat:user:${esc(x.e.user_id)}:video:${esc(x.e.video_id)} playtime_sec ${x.st.playtime_sec} completed ${x.st.completed} open_play_ts ${x.st.open_play_ts === null ? '""' : x.st.open_play_ts} last_ts ${x.st.last_ts}  <span class="k">(${esc(x.e.action)} ${esc(x.note)})</span></li>`).join("") + `</ul>`
        : `<p class="empty">아직 나간 것 없음</p>`;
      $("#fs-late").innerHTML = S.late.length
        ? `<ul class="fs-log">` + S.late.map((x, i) => `<li class="${i < S.newLate ? "new" : ""}">${esc(x.e.user_id)} ${esc(x.e.video_id)} ${esc(x.e.action)}(${rel(x.e.ts)}) — 도착 때 워터마크 ${rel(x.wm)}. 늦음 ${x.wm - x.e.ts}초</li>`).join("") + `</ul>`
        : `<p class="empty">없음</p>`;
      $("#fs-ckpt").innerHTML = S.ckpts.length
        ? S.ckpts.map((c) => `<div class="fs-ck">체크포인트 ${c.n} (${c.at}건째) — 오프셋 ${Object.entries(c.offsets).map(([p, o]) => `p${p}:${o}`).join(" ")} / 상태 ${c.keys}키, 대기 ${c.pending}건 / s3://cplab/checkpoints/chk-${c.n}</div>`).join("") + `<p class="hint">장애가 나면 여기 있는 체크포인트로 돌아가는데, 오프셋과 상태가 한 세트로 저장돼 있어서 같은 이벤트가 두 번 더해지지 않습니다.</p>`
        : `<p class="empty">4건마다 하나씩 생김</p>`;
    }
    bStep.addEventListener("click", step);
    bAll.addEventListener("click", () => { while (S.i < S.events.length) step(); });
    bEnd.addEventListener("click", end);
    bReset.addEventListener("click", reset);
    sel.addEventListener("change", reset);
    reset();
  })();

  // ── 진짜 Flink — JobManager REST와 Redis fl:* 를 2초마다 받아 그린다. 데이터 보내기와 시계 돌리기 ──
  (function flinkReal() {
    const box = $("#fr-status");
    if (!box) return;
    const say = $("#fr-say");
    let bases = {};   // 영상 이름 뒤 _f번호 → 그 데이터의 시작 시각. +N 표시에 쓴다
    const sufOf = (video) => { const m = /(_f\d+)$/.exec(video || ""); return m ? m[1] : null; };
    const rel = (ts, video) => {
      if (ts === null || ts === undefined || ts === "") return "-";
      const b = video ? bases[sufOf(video)] : latestBase();
      return b ? ((ts - b) < 0 ? "−" + (b - ts) : "+" + (ts - b)) : String(ts);
    };
    const latestBase = () => { const vs = Object.values(bases).map(Number); return vs.length ? Math.max(...vs) : null; };
    // 블로그 판: 이 화면이 「N초 전」으로 찍던 시각(작업의 마지막 오류, 최근 체크포인트, 세이브포인트)은 모두 원본 랩에서 기록한 시각이라
    // 브라우저 시계와 견주면 기록한 날부터 지난 시간이 된다. 그 구절은 그리지 않으므로 지난 초를 세는 도우미를 두지 않는다
    const same = (a, b) => a && b && a.playtime_sec === b.playtime_sec && (a.completed | 0) === (b.completed | 0);
    // 블로그 판: 틀의 출처 표시(가상 랩, 기록 재생). tag 는 줄 끝에 붙이고 src 는 상자 맨 위에 한 줄로 둔다
    const tag = (k) => (window.LabShell ? " " + window.LabShell.badge(k) : "");
    const src = (k) => (window.LabShell ? `<div>${window.LabShell.badge(k)}</div>` : "");
    function draw(s) {
      bases = Object.assign(bases, s.bases || {});
      if (!s.up) {
        box.innerHTML = `${src("rec")}<div><span class="off">꺼져 있음</span> — JobManager에 못 닿음</div>${s.error ? `<div class="dim">${esc(s.error)}</div>` : ""}`;
        $("#fr-wm").innerHTML = `<div class="dim">Flink가 꺼져 있음. 마지막으로 남은 값 — 워터마크 ${s.watermark ? rel(s.watermark) : "-"}, 가장 큰 ts ${s.max_ts ? rel(s.max_ts) : "-"}, 처리 ${fmt(s.stat.processed || 0)}건, 늦음 ${fmt(s.stat.late_dropped || 0)}건</div>`;
      } else {
        const f = s.flink || {}, j = s.job;
        box.innerHTML = src("rec") +
          `<div><span class="on">켜짐</span> Flink ${esc(f.version || "")}, TaskManager <b>${f.taskmanagers}</b>, 슬롯 <b>${f.slots_total - f.slots_available}</b>/${f.slots_total} 사용</div>` +
          (j ? `<div>작업 <b>${esc(j.name)}</b> <span class="${j.state === "RUNNING" ? "on" : "off"}">${esc(j.state)}</span>, 돌아간 지 ${fmt(j.duration_sec)}초, 태스크 ${j.tasks ? `${j.tasks.running}/${j.tasks.total}` : "-"} 실행 중</div>` +
               `<div>다시 시작 <b>${j.restarts === null || j.restarts === undefined ? "-" : j.restarts}</b>번${j.last_error ? ` — 마지막 오류: <span class="dim">${esc(j.last_error.text.slice(0, 120))}</span>` : ""}</div>`
             : `<div class="off">제출된 작업 없음</div>`) +
          // 블로그 판: 하트비트는 Flink 가상 모델이 이벤트를 받은 가상 시각에서 센 값이라 줄 끝에 가상 랩 표시를 붙인다
          `<div>Python 함수 하트비트 ${s.alive ? `<span class="on">살아 있음</span>` : `<span class="dim">응답 없음</span>`} ${s.alive_sec_ago !== null && s.alive_sec_ago !== undefined ? `(마지막 이벤트 ${s.alive_sec_ago}초 전)` : "(아직 이벤트 없음)"}${tag("sim")}</div>` +
          "";
        // 블로그 판: 워터마크 두 줄과 적용 수 줄은 Flink 가상 모델의 값이고 체크포인트 줄은 원본 랩에서 기록한 값이라 줄마다 출처 표시를 붙인다. 기록의 operator 칸
        // (실제 Flink 작업의 지표)은 가상 모델의 데이터와 맞지 않아 기록에서 뺐고, 연산자 워터마크는 가상 모델의 워터마크로 그린다. 가상 모델은
        // 연산자로 들어온 건수를 내지 않아 그 구절은 그리지 않는다. 최근 체크포인트의 시각은 기록한 시각이라 「N초 전」을 그리지 않는다
        const ck = s.checkpoints;
        $("#fr-wm").innerHTML =
          `<div>연산자 워터마크 <b>${s.watermark ? rel(s.watermark) : "아직 없음"}</b> <span class="dim">(Flink 가상 모델의 워터마크. 최근 데이터 시작을 0으로 둔 초)</span>${tag("sim")}</div>` +
          `<div>Python 함수가 본 워터마크 <b>${s.watermark ? rel(s.watermark) : "-"}</b>, 가장 큰 ts <b>${s.max_ts ? rel(s.max_ts) : "-"}</b>${tag("sim")}</div>` +
          `<div>적용 <b>${fmt(s.stat.processed || 0)}</b>건, 타이머 ${fmt(s.stat.timers || 0)}번, 늦은 데이터 <b>${fmt(s.stat.late_dropped || 0)}</b>건${tag("sim")}</div>` +
          (ck ? `<div>체크포인트 완료 <b>${fmt(ck.completed)}</b>, 실패 ${fmt(ck.failed)}${ck.latest_id ? ` — 최근 #${ck.latest_id}, ${ck.latest_ms}ms, ${fmt(ck.latest_size)}바이트` : ""}${tag("rec")}</div>` +
                `<div class="dim">${esc(ck.path || "")}</div>` : `<div class="dim">체크포인트 정보 없음</div>`);
      }
      // 블로그 판: 상태 상자는 하트비트 줄 말고는 기록한 값을, 워터마크 상자는 체크포인트 줄에 기록한 값을 그린다. 칸에 data-lab-rec="1"을 달면
      // 틀(lab-shell.js)이 칸 바로 아래에 notices.rec 줄을 둔다
      labRecMark(box, true);
      labRecMark($("#fr-wm"), !!(s.up && s.checkpoints));
      const g = s.group || {};
      $("#fr-group").innerHTML = g.partitions
        ? src("rec") + `<div class="tw"><table class="fr-rows"><thead><tr><th>파티션</th><th>커밋</th><th>끝</th><th>lag</th></tr></thead><tbody>` +
          g.partitions.map((p) => `<tr><td class="num">p${p.partition}</td><td class="num">${p.committed === null ? "없음" : fmt(p.committed)}</td><td class="num">${fmt(p.end)}</td><td class="num">${p.lag === null ? "-" : fmt(p.lag)}</td></tr>`).join("") +
          `</tbody></table></div><p class="hint">Flink는 체크포인트가 끝날 때(10초마다) 커밋하므로 lag가 최대 10초치까지 보입니다. 처리기 그룹 ${esc(s.python_group)}은 반복마다 커밋합니다.</p>`
        : `<p class="empty">${esc((g.error || "그룹 정보 없음"))}</p>`;
      labRecMark($("#fr-group"), !!g.partitions);
      const rows = s.rows || [];
      // 블로그 판: 결과 비교 표, 최근 적용, 늦은 데이터는 Flink 가상 모델의 값이라 상자 맨 위에 가상 랩 표시를 둔다
      $("#fr-rows").innerHTML = src("sim") + (rows.length
        ? `<table class="fr-rows"><thead><tr><th>사용자</th><th>영상</th><th colspan="3">Python 처리기</th><th colspan="6">Flink</th><th>비교</th></tr>` +
          `<tr><th></th><th></th><th>재생 초</th><th>완주</th><th>이벤트</th><th>재생 초</th><th>완주</th><th>이벤트</th><th>대기</th><th>늦음</th><th>서브태스크</th><th></th></tr></thead><tbody>` +
          rows.map((r) => { const py = r.python, fl = r.flink; const eq = same(py, fl); const waiting = fl.pending > 0;
            return `<tr><td><code>${esc(r.user_id)}</code></td><td><code>${esc(r.video_id)}</code></td>` +
              (py ? `<td class="num">${py.playtime_sec}</td><td class="num">${py.completed ? "완주" : "-"}</td><td class="num">${py.events}</td>` : `<td colspan="3" class="fr-wait">아직 없음</td>`) +
              `<td class="num">${fl.playtime_sec === undefined ? "-" : fl.playtime_sec}</td><td class="num">${fl.completed ? "완주" : "-"}</td><td class="num">${fl.events || 0}</td><td class="num ${waiting ? "fr-wait" : ""}">${fl.pending || 0}</td><td class="num ${fl.late ? "fr-diff" : ""}">${fl.late || 0}</td><td class="num">${fl.subtask === undefined || fl.subtask === null || fl.subtask === "" ? "-" : fl.subtask}</td>` +
              `<td>${waiting ? `<span class="fr-wait">대기 ${fl.pending}건</span>` : eq ? `<span class="fr-same">같음</span>` : `<span class="fr-diff">다름</span>`}</td></tr>`; }).join("") +
          `</tbody></table>`
        : `<p class="empty">아직 Flink가 본 시청 기록이 없는데, 위 버튼으로 데이터를 보냅니다.</p>`);
      $("#fr-recent").innerHTML = src("sim") + ((s.recent || []).length
        ? `<ul class="fs-log">` + s.recent.map((x) => `<li>${esc(x.user_id)} ${esc(x.video_id)} ${esc(x.action)}(${rel(x.ts, x.video_id)}) → ${x.playtime_sec}초${x.completed ? " 완주" : ""} <span class="k">(${esc(x.note)}, 받은 뒤 ${x.wait_sec}초 기다림${x.subtask !== undefined ? `, 서브태스크 ${x.subtask}` : ""}, 워터마크 ${rel(x.wm, x.video_id)})</span></li>`).join("") + `</ul>`
        : `<p class="empty">아직 없음</p>`);
      if ($("#fo-backend")) {
        const j = s.job || {}, cfg = j.config || {}, f = s.flink || {};
        // 블로그 판: 상태 저장소, TaskManager, 세이브포인트 목록은 원본 랩에서 기록한 값이라 상자 맨 위에 기록 재생 표시를 두고 칸에 기록 표시를 단다
        $("#fo-backend").innerHTML = s.up && j.state
          ? src("rec") + `<div>상태 저장소 <b>${esc((cfg.state_backend || "-").replace("EmbeddedRocksDBStateBackend", "RocksDB (디스크)").replace("HashMapStateBackend", "hashmap (메모리)"))}</b>, 증분 체크포인트 <b>${cfg.incremental ? "켜짐" : "꺼짐"}</b></div>` +
            `<div>체크포인트 저장 <b>${esc((cfg.checkpoint_storage || "-").replace("FileSystemCheckpointStorage", "파일 시스템 /ckpt"))}</b>, 주기 <b>${cfg.interval_ms ? cfg.interval_ms / 1000 + "초" : "-"}</b>, 취소해도 남김 ${cfg.externalization ? "예" : "아니요"}</div>` +
            `<div>병렬도 <b>${j.parallelism || "-"}</b>, 태스크 ${j.tasks ? `${j.tasks.running}/${j.tasks.total}` : "-"} 실행 중, 다시 시작 <b>${j.restarts === null || j.restarts === undefined ? "-" : j.restarts}</b>번</div>` +
            `<div class="dim">${(j.vertices || []).map((v) => `${esc(v.name)} ×${v.parallelism}`).join(" → ")}</div>`
          : `<div class="dim">Flink가 꺼져 있거나 작업이 없음</div>`;
        const tms = f.taskmanager_list || [];
        $("#fo-tm").innerHTML = s.up
          ? src("rec") + `<div>TaskManager <b>${f.taskmanagers}</b>대, 슬롯 ${f.slots_total - f.slots_available}/${f.slots_total} 사용</div>` +
            // 블로그 판: 기록에서 TaskManager 의 주소와 id 를 뺐다. 이름이 없으면 슬롯 수만 찍는다
            tms.map((t) => `<div class="dim">${t.host || t.id ? esc(t.host || t.id) + " " : ""}슬롯 ${t.slots}, 빈 슬롯 ${t.free}</div>`).join("") +
            // 블로그 판: 서브태스크 하트비트는 Flink 가상 모델의 값이라 줄 끝에 가상 랩 표시를 붙인다
            `<div>서브태스크 하트비트 ${Object.keys(s.subtasks || {}).length ? Object.entries(s.subtasks).map(([k, v]) => `<b>#${esc(k)}</b> ${v}초 전`).join(", ") : "<span class=\"dim\">아직 이벤트 없음</span>"}${tag("sim")}</div>`
          : `<div class="dim">꺼져 있음</div>`;
        // 블로그 판: 읽지 못한 메시지 수는 Flink 가상 모델의 통계(fl:stat)에서 오므로 줄 끝에 가상 랩 표시를 붙인다
        $("#fo-dlq").innerHTML = `<div>읽지 못한 메시지 <b>${fmt(s.stat.bad_records || 0)}</b>건 (fl:dlq)${tag("sim")}</div>` +
          (s.dlq || []).slice(0, 3).map((x) => `<div class="dim">${esc((x.raw || "").slice(0, 60))} — ${esc(x.why || "")}</div>`).join("");
        const sps = s.savepoints || [];
        $("#fo-sp-list").innerHTML = sps.length
          ? src("rec") + sps.slice(0, 5).map((x) => `<div>${esc((x.path || "").replace("file:", ""))} ${x.stopped ? "<b>(찍고 멈춤)</b>" : ""}</div>`).join("")
          : `<div class="dim">아직 없음</div>`;
        labRecMark($("#fo-backend"), !!(s.up && j.state));
        labRecMark($("#fo-tm"), !!s.up);
        labRecMark($("#fo-sp-list"), sps.length > 0);
      }
      $("#fr-late").innerHTML = src("sim") + ((s.late || []).length
        ? `<ul class="fs-log">` + s.late.map((x) => `<li>${esc(x.user_id)} ${esc(x.video_id)} ${esc(x.action)}(${rel(x.ts, x.video_id)}) — 도착 때 워터마크 ${rel(x.wm, x.video_id)}${x.late_sec !== null && x.late_sec !== undefined ? `, 늦음 ${x.late_sec}초` : ""} <span class="k">(${x.why === "key_frontier" ? "이 키가 이미 더 뒤 시각까지 적용함" : "워터마크보다 과거"})</span></li>`).join("") + `</ul>`
        : `<p class="empty">없음</p>`);
    }
    // 블로그 판: 기록 재생의 답(/flink/status) 위에 Flink 가상 모델의 칸(/flink/sim-status)을 덮어 그린다. 켜짐 여부(up)와 나머지 칸은
    // 기록의 것이다. 2초마다 읽을 때와 단추를 누른 뒤 읽을 때 모두 이 둘을 함께 받는다
    const SIM_KEYS = ["stat", "watermark", "max_ts", "bases", "rows", "recent", "late", "alive", "alive_sec_ago", "subtasks"];
    async function poll() {
      try {
        const [rec, sim] = await Promise.all([api("/flink/status"), api("/flink/sim-status")]);
        const s = Object.assign({}, rec);
        SIM_KEYS.forEach((k) => { s[k] = sim[k]; });
        draw(s);
      }
      catch (e) { labRecMark(box, false); box.innerHTML = `<div class="off">API에 못 붙음</div><div class="dim">${esc(e.message)}</div>`; }
    }
    const buttons = () => $$(".fr-send, #fr-tick");
    async function run(btn, fn) {
      buttons().forEach((b) => (b.disabled = true));
      try { await fn(); } catch (e) { say.innerHTML = `<span class="no">실패</span> ${esc(e.message)}`; }
      finally { buttons().forEach((b) => (b.disabled = false)); poll(); }
    }
    $$(".fr-send").forEach((b) => b.addEventListener("click", () => run(b, async () => {
      say.textContent = `${b.textContent} 보내는 중이며 한 건씩 0.4초 간격으로 나가므로 아래 표의 숫자가 바뀌는지 봅니다. 「늦은 이벤트」는 마지막 한 건만 1.5초 뒤에 나갑니다.`;
      const r = await post(`/flink/send/${b.dataset.ds}`);
      bases[r.suffix] = r.base;
      // 블로그 판: 보낸 결과와 기대 결과는 Flink 가상 모델이 답한 것이라 끝에 가상 랩 표시를 붙인다
      say.innerHTML = `<b>${esc(r.title)}</b> ${r.count}건을 보냈습니다 (영상 이름 뒤 ${esc(r.suffix)}, 시작 시각 ${r.base}). ${esc(r.expect)}${tag("sim")}`;
    })));
    if ($("#fr-tick")) $("#fr-tick").addEventListener("click", () => run($("#fr-tick"), async () => {
      const rec = await exchange("/flink/tick", { method: "POST" });
      // 블로그 판: 시계 돌리기의 답도 Flink 가상 모델의 것이라 끝에 가상 랩 표시를 붙인다
      if (rec.status === 409) { say.innerHTML = `<span class="no">아직</span> ${esc(rec.resp.detail || "")}${tag("sim")}`; return; }
      if (rec.status >= 300) throw new Error(`${rec.status} /flink/tick`);
      const r = rec.resp;
      say.innerHTML = esc(`TICK ${r.count}건을 보냈습니다 (ts ${rel(r.ts)}). 워터마크가 ${rel(r.watermark_after)}로 올라 대기 중이던 이벤트가 적용되지만 TICK 자체는 상태를 바꾸지 않습니다.`) + tag("sim");
    }));
    const spSay = $("#fo-sp-say");
    [["#fo-sp", 0], ["#fo-sp-stop", 1]].forEach(([sel, stop]) => { const b = $(sel); if (!b) return; b.addEventListener("click", async () => {
      b.disabled = true; spSay.textContent = stop ? "세이브포인트를 찍고 작업을 멈추는 중입니다..." : "세이브포인트를 찍는 중입니다 (작업은 계속)...";
      try {
        const rec = await exchange(`/flink/savepoint?stop=${stop}`, { method: "POST" });
        if (rec.status >= 300) { spSay.innerHTML = `<span class="no">실패</span> ${esc(rec.resp.detail || rec.status)}`; return; }
        const r = rec.resp;
        spSay.innerHTML = `<b>${esc((r.path || "").replace("file:", ""))}</b> — ${stop ? "찍고 멈췄는데, 멈춘 동안 보낸 이벤트는 Kafka에 쌓여 있다가 원본 랩의 터미널에서 <b>scripts/flink.sh restore</b>로 다시 올리면 마저 적용됩니다." : "찍었습니다. 작업은 계속 돕니다."}${tag("rec")}`;
      } catch (e) { spSay.innerHTML = `<span class="no">실패</span> ${esc(e.message)}`; }
      finally { b.disabled = false; poll(); }
    }); });
    poll();
    labEvery(poll, 2000);
  })();
})();

/* ── 연습 층 — 누르기 전 예측, 빈 그림, 계산기. 보여 주기만 하던 화면이 배우는 사람에게 먼저 말하게 한다 ── */
(function practice() {
  "use strict";
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const store = {
    get(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 저장소가 막혀 있어도 그린다 */ } },
  };

  // 1. 실험 카드마다 「누르기 전에」 칸. 버튼을 누르는 순간 내 예측을 결과 바로 위에 박아 두어 결과와 나란히 보게 한다
  $$(".exp").forEach((exp) => {
    const first = $(".btn.go", exp), res = $(".res", exp);
    if (!first || !res) return;
    const key = "guess:" + exp.dataset.exp;
    const box = document.createElement("div");
    box.className = "guess";
    box.innerHTML = '<label><span class="guess-l">누르기 전에</span><input class="inp guess-in" placeholder="무엇이 어떻게 변할지 한 줄로 적습니다. 예: lag 막대가 늘었다가 되돌리면 빠집니다"></label>';
    const input = $("input", box);
    input.value = store.get(key);
    input.addEventListener("input", () => store.set(key, input.value));
    first.parentNode.insertBefore(box, first);
    const said = document.createElement("div");
    said.className = "guess-said";
    said.hidden = true;
    res.parentNode.insertBefore(said, res);
    $$(".btn.go", exp).forEach((b) => b.addEventListener("click", () => {
      const g = input.value.trim();
      said.hidden = !g;
      said.textContent = g ? "내 예측 — " + g : "";
    }, true));
  });

  // 2. 개요 페이지 아키텍처 — 빈 그림. 화살표 글자와 상자 부제를 가리고 종이에 그린 뒤 답을 본다
  const arch = $("svg.arch"), aBlank = $("#arch-blank"), aAns = $("#arch-answer");
  if (arch && aBlank && aAns) {
    aBlank.addEventListener("click", () => { arch.classList.add("blank"); aBlank.classList.add("on"); aAns.classList.remove("on"); });
    aAns.addEventListener("click", () => { arch.classList.remove("blank"); aAns.classList.add("on"); aBlank.classList.remove("on"); });
  }

  // 3. 계산기 — 초당 이벤트 수와 건당 처리 시간에서 처리기 수와 파티션 수를 센다
  const cRate = $("#calc-rate"), cMs = $("#calc-ms"), cParts = $("#calc-parts"), cBacklog = $("#calc-backlog"), cOut = $("#calc-out");
  if (cRate && cMs && cParts && cBacklog && cOut) {
    const n = (x) => Number(x).toLocaleString("ko-KR", { maximumFractionDigits: 0 });
    const calc = () => {
      const rate = Math.max(0, parseFloat(cRate.value) || 0);
      const ms = Math.max(0, parseFloat(cMs.value) || 0);
      const parts = Math.max(1, parseInt(cParts.value, 10) || 1);
      const backlog = Math.max(0, parseInt(cBacklog.value, 10) || 0);
      const perProc = ms > 0 ? 1000 / ms : Infinity;          // 처리기 하나가 초당 처리하는 건수
      const need = ms > 0 ? Math.ceil(rate * ms / 1000) : 0;  // 따라가려면 처리기 몇 대
      const usable = Math.min(Math.max(need, 1), parts);     // 파티션 수가 한도
      const lines = [];
      lines.push(`처리기 1대는 초당 ${isFinite(perProc) ? n(perProc) : "무한"}건을 처리합니다 (1000 ÷ ${n(ms)}ms).`);
      lines.push(`초당 ${n(rate)}건을 따라가려면 처리기 ${n(need)}대가 필요합니다 (${n(rate)} × ${n(ms)}ms ÷ 1000, 올림).`);
      if (need > parts) lines.push(`파티션이 ${n(parts)}개라 처리기는 ${n(parts)}대까지만 일합니다. 파티션을 ${n(need)}개 이상으로 늘려야 합니다.`);
      else lines.push(`파티션 ${n(parts)}개면 처리기 ${n(need)}대를 둘 수 있습니다. 남는 파티션 ${n(parts - need)}개가 여유입니다.`);
      if (backlog > 0 && ms > 0) {
        const one = backlog * ms / 1000;
        lines.push(`밀린 ${n(backlog)}건은 처리기 1대로 ${n(one)}초, ${n(usable)}대로 ${n(one / usable)}초에 빠지는데, 새로 들어오는 이벤트는 빼고 센 값입니다.`);
      }
      cOut.innerHTML = lines.map((l) => `<li>${l}</li>`).join("");
    };
    [cRate, cMs, cParts, cBacklog].forEach((el) => el.addEventListener("input", calc));
    calc();
  }
})();

/* ── 배치 파이프라인 — 날짜를 골라 파이프라인을 돌리고, 레이크 파티션, 배치 대 스트림, point-in-time 조인, SQL을 본다 ── */
(function batchPage() {
  "use strict";
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const run = $("#b-run");
  if (!run) return;
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // 블로그 판: 기록 재생이 답하지 않은 요청(409 lab_not_recorded)이면 오류 글 자리에 길잡이 데이터의 안내를 쓴다(고르는 방식은 실험 카드와 같다)
  const labRecNote = (resp, n) => (resp && resp.reason === "settings" && n.recSettings) || n.notRecorded || "";
  const notRec = (r, d) => (r.status === 409 && d && d.error === "lab_not_recorded" ? labRecNote(d, (window.LabGuide || {}).notices || {}) : "");
  // 블로그 판: 칸에 원본 랩에서 기록한 값이 그려져 있으면 data-lab-rec="1"을 단다. 틀(lab-shell.js)이 칸 바로 아래에 notices.rec 줄을 둔다
  const mark = (el, on) => { if (!el) return; if (on) el.setAttribute("data-lab-rec", "1"); else el.removeAttribute("data-lab-rec"); };
  const get = async (p) => { const r = await fetch(p); const d = await r.json(); if (!r.ok) throw new Error(notRec(r, d) || d.detail || r.status); return d; };
  const post = async (p, body) => { const r = await fetch(p, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) }); const d = await r.json(); if (!r.ok) throw new Error(notRec(r, d) || d.detail || r.status); return d; };
  const hhmmss = (sec) => { const d = new Date(sec * 1000); return [d.getHours(), d.getMinutes(), d.getSeconds()].map((x) => String(x).padStart(2, "0")).join(":"); };
  const kst = (ts) => { if (ts === null || ts === undefined) return "-"; const d = new Date(ts * 1000); return d.toLocaleString("ko-KR", { timeZone: "Asia/Seoul", hour12: false }); };
  const fmtB = (b) => (b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : b >= 1024 ? (b / 1024).toFixed(1) + " KB" : b + " B");
  const sel = $("#b-dt"), state = $("#b-state"), log = $("#b-log");
  const dt = () => sel.value;
  let pollTimer = null;

  async function loadDates(keep) {
    const d = await get("/batch/dates");
    const cur = keep || sel.value || d.today;
    sel.innerHTML = d.dates.map((x) => `<option value="${esc(x)}"${x === d.today ? "" : " disabled"}>${esc(x)}${d.kafka[x] ? ` (Kafka ${d.kafka[x]}건)` : x === d.today ? " (기록한 날)" : ""}</option>`).join("");
    sel.value = d.dates.includes(cur) ? cur : d.today;
    if (!$("#b-start").value) { $("#b-start").value = d.today; $("#b-end").value = d.today; }
    // 블로그 판: 날짜 범위 다시 돌리기(백필)는 원본 랩에서만 쓴다. 단추는 길잡이 데이터의 offOrigin 이 끄고 날짜 입력 둘은 여기서 끈다
    ["#b-start", "#b-end"].forEach((q) => { $(q).disabled = true; $(q).setAttribute("aria-disabled", "true"); });
  }

  function renderRun(rec) {
    const names = ["extract", "features", "trainset"];
    names.forEach((n) => {
      const el = $("#b-st-" + n);
      const t = rec && rec.tasks && rec.tasks[n];
      if (!t) { el.innerHTML = "<span>안 돌림</span>"; return; }
      if (!t.ok) { el.innerHTML = `<span class="bad">실패</span><span>${esc(t.error)}</span>`; return; }
      const parts = [`<span class="ok">성공 ${t.seconds}초</span>`];
      if (n === "extract") parts.push(`<span>Kafka 전체 ${t.kafka_total}건</span>`, `<span>이 날짜 ${t.rows}건</span>`, `<span>중복 event_id ${t.dup_event_ids}</span>`, `<span>${fmtB(t.bytes)}</span>`,
        ...(t.kept ? [`<span>Kafka에 남은 이 날짜 ${t.kafka_rows}건이 더 적어 레이크 파티션을 그대로 둠</span>`] : []));
      if (n === "features") parts.push(`<span>중복 거름 ${t.dedup_dropped}</span>`, `<span>시청 기록 ${t.pairs}건</span>`, `<span>영상 ${t.videos}</span>`);
      if (n === "trainset") parts.push(`<span>행 ${t.rows}</span>`, `<span class="${t.leak_rows ? "bad" : ""}">leakage 행 ${t.leak_rows}</span>`);
      el.innerHTML = parts.join("");
    });
    const c = $("#b-st-compare"), s = rec && rec.compare;
    c.innerHTML = s ? `<span class="${s.same === s.pairs ? "ok" : ""}">시청 기록 ${s.pairs}건</span><span>같음 ${s.same}</span><span class="${s.batch_bigger ? "bad" : ""}">배치가 더 큼 ${s.batch_bigger}</span><span class="${s.stream_bigger ? "bad" : ""}">스트림이 더 큼 ${s.stream_bigger}</span><span>스트림에 없음 ${s.stream_missing}</span>` : "<span>안 돌림</span>";
  }

  async function loadRuns() {
    const d = await get("/batch/runs");
    const mine = d.runs.find((x) => x.dt === dt()) || null;
    renderRun(mine);
    mark($(".mflow.bdag"), !!mine);
    if (d.running) { state.textContent = `실행 중입니다 (${d.running})`; state.classList.add("hl"); }
    else if (mine) { state.textContent = `${dt()}은 ${hhmmss(mine.started_at)}에 마지막으로 실행했고 ${mine.seconds}초 걸려 ${mine.ok ? ((mine.optional_failed || []).length ? `성공했습니다(덧붙는 작업 ${esc(mine.optional_failed.join(", "))}만 실패)` : "성공했습니다") : "실패했습니다"}. 실행 기록은 ${d.runs.length}개입니다.`; }
    else { state.textContent = `${dt()}은 아직 실행한 적이 없습니다.`; }
    return !!d.running;
  }
  async function loadLog() {
    const d = await get("/batch/log");
    log.textContent = d.lines.length ? d.lines.slice(-40).map((l) => `${hhmmss(l.at)}  ${l.line}`).join("\n") : "아직 실행한 적이 없습니다.";
    log.scrollTop = log.scrollHeight;
    mark(log, d.lines.length > 0);
  }
  async function loadParts() {
    const d = await get("/batch/partitions");
    const out = $("#b-parts");
    mark(out, d.partitions.length > 0);
    if (!d.partitions.length) { out.innerHTML = '<p class="empty">레이크가 비어 있으며 위에서 날짜를 실행하면 파티션이 생깁니다.</p>'; return; }
    out.innerHTML = `<table><thead><tr><th>데이터셋</th><th>dt</th><th>파일</th><th>행</th><th>크기</th><th>_SUCCESS</th><th>마지막 쓴 때</th><th>경로</th></tr></thead><tbody>` +
      d.partitions.map((p) => `<tr><td><code>${esc(p.dataset)}</code></td><td>${esc(p.dt)}</td><td class="num">${p.files}</td><td class="num">${p.rows.toLocaleString("ko-KR")}</td><td class="num">${fmtB(p.bytes)}</td><td>${p.success ? '<span class="ok">있음</span>' : '<span class="no">없음</span>'}</td><td>${esc(kst(p.updated_at))}</td><td class="json">${esc(p.path)}</td></tr>`).join("") + "</tbody></table>";
  }
  async function loadCompare() {
    const d = await get(`/batch/compare?dt=${encodeURIComponent(dt())}`);
    const out = $("#b-cmp"), sum = $("#b-cmp-sum");
    mark(out, !d.note);
    if (d.note) { sum.textContent = d.note; out.innerHTML = ""; return; }
    const s = d.summary;
    sum.textContent = `시청 기록 ${s.pairs}건 중 같음 ${s.same}건, 배치가 더 큼 ${s.batch_bigger}건, 스트림이 더 큼 ${s.stream_bigger}건, 스트림에 없음 ${s.stream_missing}건입니다.`;
    out.innerHTML = `<table><thead><tr><th>사용자</th><th>영상</th><th>배치 재생 초</th><th>스트림 재생 초</th><th>배치 완주</th><th>스트림 완주</th><th>이벤트 수 (배치 / 스트림)</th><th>이유</th></tr></thead><tbody>` +
      d.rows.map((r) => `<tr><td><code>${esc(r.user_id)}</code></td><td><code>${esc(r.video_id)}</code></td><td class="num ${r.same ? "same" : "diff"}">${r.batch_playtime}</td><td class="num ${r.same ? "same" : "diff"}">${r.stream_playtime === null ? "-" : r.stream_playtime}</td><td class="num">${r.batch_completed}</td><td class="num">${r.stream_completed === null ? "-" : r.stream_completed}</td><td class="num">${r.batch_events} / ${r.stream_events === null ? "-" : r.stream_events}</td><td class="why">${esc(r.why)}</td></tr>`).join("") + "</tbody></table>";
  }
  async function loadTrainset() {
    const d = await get(`/batch/trainset?dt=${encodeURIComponent(dt())}`);
    const out = $("#b-pit"), sum = $("#b-pit-sum");
    mark(out, !d.note);
    if (d.note) { sum.textContent = d.note; out.innerHTML = ""; return; }
    sum.textContent = `학습 데이터 ${d.summary.rows}행 중 asof와 now가 다른 행은 ${d.summary.leak_rows}행입니다. 지금 값을 피처로 쓰면 이 행들에 데이터 leakage가 생깁니다.`;
    const cols = ["user_id", "video_id", "label", "label_ts", "user_n_asof", "user_cr_asof", "user_n_now", "user_cr_now", "video_viewers_asof", "video_viewers_now", "leak"];
    const head = { user_id: "사용자", video_id: "영상", label: "레이블", label_ts: "레이블 시각", user_n_asof: "본 다른 영상 수 (asof)", user_cr_asof: "다른 영상 완주율 (asof)", user_n_now: "본 다른 영상 수 (now)", user_cr_now: "다른 영상 완주율 (now)", video_viewers_asof: "다른 시청자 수 (asof)", video_viewers_now: "다른 시청자 수 (now)", leak: "다름" };
    out.innerHTML = `<table><thead><tr>${cols.map((c) => `<th>${head[c]}</th>`).join("")}</tr></thead><tbody>` +
      d.rows.map((r) => `<tr>${cols.map((c) => {
        const v = r[c];
        if (c === "label_ts") return `<td>${esc(kst(v))}</td>`;
        if (c === "leak") return `<td class="${v ? "leak" : ""}">${v ? "다름" : "같음"}</td>`;
        if (c.endsWith("_now") && r.leak) return `<td class="num leak">${v === null ? "-" : v}</td>`;
        return `<td class="${typeof v === "number" ? "num" : ""}">${v === null ? "-" : esc(v)}</td>`;
      }).join("")}</tr>`).join("") + "</tbody></table>";
  }
  const PRESETS = {
    dates: () => "SELECT dt, count(*) AS events, count(DISTINCT user_id) AS users, count(DISTINCT event_id) AS distinct_events\nFROM play_events GROUP BY dt ORDER BY dt",
    dups: () => "SELECT event_id, user_id, action, count(*) AS n\nFROM play_events GROUP BY event_id, user_id, action HAVING count(*) > 1 ORDER BY n DESC, event_id",
    part2: () => `SELECT video_id, unique_viewers, total_playtime_sec, round(avg_playtime_sec, 1) AS avg_playtime_sec, round(completion_rate, 3) AS completion_rate\nFROM feat_video WHERE dt = '${dt()}' ORDER BY total_playtime_sec DESC`,
    late: () => `SELECT user_id, video_id, action, ts, "offset", prev_ts, prev_ts - ts AS late_by_sec FROM (\n  SELECT *, lag(ts) OVER (PARTITION BY user_id, video_id ORDER BY partition, "offset") AS prev_ts\n  FROM play_events WHERE dt = '${dt()}'\n) WHERE ts < prev_ts ORDER BY user_id, "offset"`,
    leak: () => `SELECT user_id, video_id, label, user_n_asof, user_n_now, user_cr_asof, user_cr_now, video_viewers_asof, video_viewers_now, video_pt_asof, video_pt_now\nFROM trainset WHERE dt = '${dt()}' AND leak ORDER BY user_id, video_id`,
  };
  const sqlBox = $("#b-sql"), preset = $("#b-sql-preset");
  const fillPreset = () => { sqlBox.value = PRESETS[preset.value](); };
  preset.addEventListener("change", fillPreset);
  async function runSql() {
    const out = $("#b-sql-out"), note = $("#b-sql-note");
    note.textContent = "보내는 중...";
    mark(out, false);
    try {
      const d = await post("/batch/sql", { q: sqlBox.value });
      note.textContent = `${d.rows.length}행${d.truncated ? " (200행에서 잘림)" : ""}, ${d.ms}ms`;
      out.innerHTML = d.rows.length ? `<table><thead><tr>${d.columns.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>` +
        d.rows.map((r) => `<tr>${r.map((v) => `<td class="${typeof v === "number" ? "num" : ""}">${v === null ? "-" : esc(v)}</td>`).join("")}</tr>`).join("") + "</tbody></table>" : '<p class="empty">0행</p>';
      mark(out, d.rows.length > 0);
    } catch (e) { note.textContent = ""; out.innerHTML = `<p class="empty">${esc(e.message)}</p>`; }
  }
  $("#b-sql-run").addEventListener("click", runSql);

  async function refresh() { await Promise.all([loadParts(), loadCompare(), loadTrainset()]); }
  async function follow() {
    clearInterval(pollTimer);
    pollTimer = setInterval(async () => {
      const running = await loadRuns(); await loadLog();
      if (!running) { clearInterval(pollTimer); pollTimer = null; await loadDates(dt()); await refresh(); }
    }, 1500);
  }
  async function start(body, label) {
    state.textContent = label;
    const d = await post(body.start ? "/batch/backfill" : "/batch/run", body);
    if (!d.started) { state.textContent = d.reason; return; }
    follow();
  }
  run.addEventListener("click", () => start({ dt: dt() }, `${dt()}을 실행하는 중입니다...`));
  $("#b-again").addEventListener("click", () => start({ dt: dt() }, `${dt()}을 한 번 더 실행하는 중이며 파티션을 비우고 다시 쓰므로 행 수와 값이 처음과 같아야 합니다.`));
  $("#b-backfill").addEventListener("click", () => start({ start: $("#b-start").value, end: $("#b-end").value }, `${$("#b-start").value}부터 ${$("#b-end").value}까지 하루씩 실행하는 중입니다...`));
  sel.addEventListener("change", async () => { fillPreset(); await loadRuns(); await refresh(); });

  (async () => {
    try { await loadDates(); fillPreset(); const running = await loadRuns(); await loadLog(); await refresh(); if (running) follow(); }
    catch (e) { state.textContent = "배치 실행기에 연결하지 못했습니다."; }
  })();
})();

/* ── 개요 페이지 아키텍처의 배치 실행기 점 — /state에는 없어서 5초마다 따로 묻는다 ── */
(function batchDot() {
  "use strict";
  const dot = document.querySelector('.an[data-status="batch"] .st');
  if (!dot) return;
  const tick = async () => {
    try { const r = await fetch("/batch/health"); dot.classList.toggle("up", r.ok); dot.classList.toggle("down", !r.ok); }
    catch (e) { dot.classList.remove("up"); dot.classList.add("down"); }
  };
  tick();
  labEvery(tick, 5000);
})();

/* ── 저장소 안 — 실패한 메시지(DLQ) 읽기 ── */
(function dlqInspect() {
  "use strict";
  const btn = document.getElementById("dlq-refresh"), out = document.getElementById("dlq-out"), note = document.getElementById("dlq-note");
  if (!btn) return;
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const when = (sec) => new Date(sec * 1000).toLocaleTimeString("ko-KR", { hour12: false });
  async function load() {
    note.textContent = "읽는 중...";
    try {
      const r = await fetch("/inspect/kafka/dlq?n=20"); const d = await r.json();
      if (d.error) { note.textContent = d.error; out.innerHTML = ""; return; }
      note.textContent = `토픽 ${d.topic}에 지금까지 ${d.end}건이 들어왔고 처리기가 보낸 수는 ${d.stat_dlq}건입니다. 보관 기간이 지난 메시지는 표에 나오지 않습니다.`;
      if (!d.messages.length) { out.innerHTML = '<p class="empty">지금 남아 있는 메시지는 없으며 16번 실험(깨진 메시지 전송)을 누르면 두 건이 들어옵니다.</p>'; return; }
      out.innerHTML = `<table><thead><tr><th>DLQ 오프셋</th><th>실패 시각</th><th>원래 파티션과 오프셋</th><th>키</th><th>이유</th><th>원문</th></tr></thead><tbody>` +
        d.messages.map((m) => { const v = m.value || {}; return `<tr><td class="num">#${m.offset}</td><td>${esc(when(v.failed_at || 0))}</td><td class="num">p${v.partition} #${v.offset}</td><td><code>${esc(v.key)}</code></td><td class="why">${esc(v.why)}</td><td class="raw">${esc(v.raw)}</td></tr>`; }).join("") + "</tbody></table>";
    } catch (e) { note.textContent = "읽지 못했습니다: " + e.message; }
  }
  btn.addEventListener("click", load);
  if (location.hash === "#dlq-out") load();
})();

/* ── 모니터링과 장애 — 지금 값, 알림 표, Grafana 패널, 장애 실험 ── */
(function monitorPage() {
  "use strict";
  const $ = (s, el) => (el || document).querySelector(s);
  const four = $("#mo-four");
  if (!four) return;
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const get = async (p) => { const r = await fetch(p); const d = await r.json(); if (!r.ok) throw new Error(d.detail || r.status); return d; };
  const post = async (p, body) => { const r = await fetch(p, { method: "POST", headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) }); const d = await r.json(); if (!r.ok) throw new Error(d.detail || r.status); return d; };
  const fmt = (n) => (n === null || n === undefined ? "-" : Number(n).toLocaleString("ko-KR"));

  // 블로그 판: 칸에 원본 랩에서 기록한 값이 그려져 있으면 data-lab-rec="1"을 단다. 이 칸들은 [data-exp] 카드 밖이라
  // 틀(lab-shell.js)이 표시가 있는 동안 칸 바로 아래에 notices.rec 줄을 둔다. 진행 문구와 실패 문구에는 달지 않는다
  const labRecMark = (box, on) => {
    if (!box) return;
    if (on) box.setAttribute("data-lab-rec", "1");
    else box.removeAttribute("data-lab-rec");
  };

  // 지금 값 — 네 그룹
  async function four4() {
    try {
      const st = await get("/state");
      const a = st.api, gw = (a.gw && a.gw.stat) || {}, lat = a.latency_ms || {}, br = (a.breaker || {}).state || "-";
      const b429 = (gw["429_rate"] || 0) + (gw["429_quota"] || 0) + (gw["429_bulkhead"] || 0);
      const dlq = (st.processor.stat || {}).dlq || 0;
      const cards = [
        // 블로그 판: 가상 랩은 최근 10초의 QPS 를 세지 않아 null 로 답한다. null 이라는 글자 대신 -를 찍는다
        ["트래픽", a.qps_10s === null || a.qps_10s === undefined ? "-" : `${a.qps_10s}`, "QPS (10초)", false],
        ["지연", lat.p99 === null || lat.p99 === undefined ? "-" : `${lat.p99}`, "p99 ms (전체)", (lat.p99 || 0) > 150],
        ["지연", lat.p50 === null || lat.p50 === undefined ? "-" : `${lat.p50}`, "p50 ms", false],
        ["오류", fmt(b429), "429 누적 (막은 요청)", false],
        ["오류", br === "closed" ? "닫힘" : br === "open" ? "열림" : br === "half_open" ? "반쯤" : br, "서킷 브레이커", br === "open"],
        ["포화", fmt(st.kafka.lag_total), "Kafka lag 합계", st.kafka.lag_total > 300],
        ["포화", st.processor.alive ? "살아 있음" : "응답 없음", "처리기", !st.processor.alive],
        ["오류", fmt(dlq), "DLQ로 보낸 메시지", false],
      ];
      four.innerHTML = cards.map(([g, v, l, over]) => `<div class="cnt ${over ? "over" : ""}"><div class="cn">${esc(v)}</div><div class="cl">${g} — ${l}</div></div>`).join("");
    } catch (e) { four.innerHTML = `<p class="empty">API에 못 붙음</p>`; }
  }
  // 알림 표
  async function alerts() {
    const out = $("#mo-alerts");
    try {
      const d = await get("/monitor/alerts");
      const ko = { inactive: "비활성", pending: "기준 넘음, 지속 시간 채우는 중", firing: "울림" };
      out.innerHTML = `<table><thead><tr><th>알림</th><th>상태</th><th>그룹</th><th>기준 (PromQL)</th><th>지속</th><th>뜻</th></tr></thead><tbody>` +
        d.rules.map((r) => `<tr><td><code>${esc(r.name)}</code></td><td class="st-${esc(r.state)}">${ko[r.state] || esc(r.state)}</td><td>${esc(r.group || "")}</td><td class="expr">${esc(r.expr)}</td><td class="num">${r.for_sec ? r.for_sec + "초" : "바로"}</td><td>${esc(r.summary || "")}</td></tr>`).join("") + "</tbody></table>";
      // 블로그 판: 표의 상태는 원본 랩에서 기록한 값(재생 중인 단계의 타임라인, 없으면 기록한 첫 답)이라 칸에 기록 표시를 단다
      labRecMark(out, true);
    } catch (e) { labRecMark(out, false); out.innerHTML = `<p class="empty">${esc(e.message)}</p>`; }
  }
  // Prometheus, Grafana 살아 있나
  // 블로그 판: 답은 원본 랩에서 기록한 값이다. 칩 둘(#mo-prom, #mo-graf)은 승인된 줄이 머리글 아래 칩 하나로 바꿔 페이지에 없으므로
  // 칸이 없으면 건너뛴다
  async function health() {
    try {
      const h = await get("/monitor/health");
      const set = (el, ok, name) => { if (!el) return; el.textContent = `${name} ${ok ? "살아 있음" : "꺼짐"}`; el.className = "chip live " + (ok ? "ok" : "bad"); el.style.marginLeft = 0; };
      set($("#mo-prom"), h.prometheus, "Prometheus"); set($("#mo-graf"), h.grafana, "Grafana");
      return h.grafana;
    } catch (e) { return false; }
  }
  // 블로그 판: Grafana 패널은 원본 랩에서 캡처한 그림(밝은 테마와 어두운 테마 한 장씩)이라 패널 주소를 채우는 함수가 없다.
  // 테마에 맞는 그림은 CSS 가 고른다
  // 장애 실험 — 단계 카드마다 결과 칸이 따로 있다. 유진의 앱(호출자 이름 yujin-app)이 옆에서 같이 요청해 피해 범위를 측정하고,
  // 누른 뒤에는 지켜볼 알림을 2.5초마다 읽어 상태와 누른 지 몇 초인지 적는다
  // 블로그 판: 알림 상태, 알림이 보는 p99, noisy 300번에 걸린 초, 유진의 조회에 걸린 시간은 원본 랩에서 기록한 단계별 측정값
  // (기록 파일의 monitor.step1 ~ monitor.step4)에서 읽고 상태 코드와 건수, 브레이커 표는 가상 랩이 답한다. 결과 줄의 부분마다 출처 표시를 붙인다
  const codes = (c) => Object.entries(c).map(([k, v]) => `${k} ${fmt(v)}건`).join(", ");
  const median = (xs) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
  const ms1 = (v) => (v === null || v === undefined || isNaN(v) ? "-" : `${v < 10 ? v.toFixed(1) : Math.round(v)}ms`);
  // 기록한 타임라인(watch 줄)에서 지난 초 t 이하의 가장 늦은 줄. 첫 줄 전이거나 타임라인이 없으면 null 이다(기록 재생이 알림 답을 고르는 방식과 같다)
  const rowAt = (watch, t) => (Array.isArray(watch) ? watch : []).reduce((best, r) => (r && typeof r.s === "number" && r.s <= t && (!best || r.s >= best.s) ? r : best), null);
  // 기록한 타임라인에서 그 알림이 그 상태인 첫 줄의 초. 없으면 null 이다
  const firstAt = (watch, name, st) => (Array.isArray(watch) ? watch : []).reduce((m, r) => (r && typeof r.s === "number" && r.states && r.states[name] === st && (m === null || r.s < m) ? r.s : m), null);
  // 기록한 ms 를 초 둘째 자리까지 찍는다. 값이 없으면 -를 찍는다
  const secs = (ms) => (typeof ms === "number" && isFinite(ms) ? (ms / 1000).toFixed(2) : "-");
  // 기록한 목록의 가운데 값. 목록이 없거나 수가 하나도 없으면 null 이다
  const recMedian = (xs) => (Array.isArray(xs) ? median(xs.filter((x) => typeof x === "number" && isFinite(x))) : null);
  // 지켜보기의 지난 초를 센다. 가상 시계가 뒤로 가면(처음으로 되돌리기) 그 차이는 더하지 않는다
  const addGone = (gone, last, now) => gone + Math.max(0, now - last);
  // 결과 줄의 부분 뒤에 붙이는 틀의 출처 표시(가상 랩, 기록 재생)를 돌려준다
  const badge = (k) => (window.LabShell ? " " + window.LabShell.badge(k) : "");
  const wait = (t) => new Promise((r) => setTimeout(r, t));
  const line = (html, cls) => `<div class="cx-l${cls ? " " + cls : ""}">${html}</div>`;
  const BR_KO = { closed: "닫힘", open: "열림", half_open: "반쯤 열림" };
  // 결과 칸 하나 = 결과 줄 + 지켜볼 알림. 지켜볼 알림을 그릴 칸을 돌려준다
  // 블로그 판: 결과 칸을 새로 그릴 때 앞선 지켜보기를 멈추고 기록 표시를 뗀다. 기록한 값을 그린 뒤에 다시 단다
  const show = (n, html) => { const el = $(`#mo-chaos-${n}`); delete watching[n]; labRecMark(el, false); el.innerHTML = `<div class="cx-out">${html}</div><div class="cx-watch"></div>`; return el.querySelector(".cx-watch"); };
  const fail = (n, e) => show(n, line(`실패 — ${esc(e.message || e)}`, "no"));

  async function yujinFeature() {   // 블로그 판: 다른 호출자의 조회에 걸린 시간은 장비가 내던 값이라 브라우저에서 재지 않고 null로 둔다
    try {
      const r = await fetch("/features/f39/m09", { headers: { "X-Client-Id": "yujin-app" }, cache: "no-store" });
      await r.text();
      return { code: r.status, ms: null };
    } catch (e) { return { code: "error", ms: null }; }
  }
  // noisy의 300번을 보내는 동안 유진의 피처 조회를 0.05초마다 보낸다. 쿼터 60에 유진이 걸리지 않게 평소 3번, 그동안 12번까지만
  async function floodWithYujin() {
    const before = [];
    for (let i = 0; i < 3; i++) before.push(await yujinFeature());
    const during = [];
    let done = false;
    const probe = (async () => { while (!done && during.length < 12) { during.push(await yujinFeature()); await wait(50); } })();
    let d;
    try { d = await post("/chaos/noisy?n=300&client=noisy"); } finally { done = true; await probe; }
    return { d, before, during };
  }
  // 블로그 판: 평소와 noisy가 보내는 동안의 걸린 시간은 기록한 값(rec.before_ms, rec.during_ms)의 가운데 값이고 상태 코드는 이번에
  // 가상 랩이 답한 것이다. 기록이 없으면 -를 찍고 배수는 두 값이 모두 있을 때만 적는다
  function yujinLine(during, rec) {
    const c = {};
    during.forEach((x) => { c[x.code] = (c[x.code] || 0) + 1; });
    const b = recMedian((rec || {}).before_ms), m = recMedian((rec || {}).during_ms);
    const times = b && m && m / b >= 1.5 ? ` (${(m / b).toFixed(1)}배)` : "";
    return `유진의 피처 조회 — 평소 ${ms1(b)}, noisy가 보내는 동안 ${ms1(m)}${times}${badge("rec")}. 상태 코드 ${codes(c) || "-"}${badge("sim")}`;
  }

  // 지켜볼 알림 — 이름마다 처음 본 상태와 각 상태를 처음 본 때(누른 지 몇 초)를 기억한다. 같은 카드를 다시 누르면 앞의 것은 멈춘다
  const watching = {};
  // 블로그 판: 상태는 /monitor/alerts 가 답한다(재생 중인 단계 타임라인의 지금 줄). 상태 옆의 초는 그 상태가 처음 나오는 타임라인 줄의
  // 기록한 초(firstAt)이고 알림이 보는 p99 는 지금 줄의 p99_ms 다. 「누른 지 N초」와 상한은 가상 랩의 시계(window.LabBackend.now())로
  // 누른 때부터 센다. 시계가 뒤로 가면(처음으로 되돌리기) 그만큼은 세지 않아 음수가 되지 않는다
  function watch(n, el, names, { sec = 45, goal = "firing", p99 = false, t0 = window.LabBackend.now(), tl = null, end = null } = {}) {
    const token = {};
    watching[n] = token;
    const first = {}, at = {};
    const rows0 = tl && Array.isArray(tl.watch) ? tl.watch : [];
    const box = $(`#mo-chaos-${n}`);
    let gone = 0, last = t0;
    const atS = (k) => (typeof at[k] === "number" ? at[k] : "-");
    const desc = (name, st) => {
      if (st === "firing") return first[name] === "firing" ? `<b class="st-firing">울림</b> 누르기 전부터` : `<b class="st-firing">울림</b> 누른 지 ${atS(name + st)}초에`;
      if (st === "pending") return `<b class="st-pending">기준 넘음, 지속 시간 채우는 중</b> 누른 지 ${atS(name + st)}초부터`;
      if (st === "inactive") return first[name] === "inactive" ? `<b class="st-inactive">비활성</b>` : `<b class="st-inactive">비활성으로 돌아옴</b> 누른 지 ${atS(name + st)}초에`;
      return esc(st);
    };
    async function tick() {
      if (watching[n] !== token) return;
      const now = window.LabBackend.now();
      gone = addGone(gone, last, now);
      last = now;
      const s = Math.round(gone);
      let rules;
      try { rules = (await get("/monitor/alerts")).rules; }
      catch (e) { el.innerHTML = line("알림 상태를 읽지 못했습니다.", "no"); return; }
      const rows = names.map((name) => {
        const st = (rules.find((r) => r.name === name) || {}).state || "-";
        if (!(name in first)) first[name] = st;
        if (!((name + st) in at)) at[name + st] = firstAt(rows0, name, st);
        return { name, st };
      });
      const cur = p99 ? rowAt(rows0, gone) : null;
      const p99v = cur && typeof cur.p99_ms === "number" ? cur.p99_ms : null;
      if (watching[n] !== token) return;
      const stop = rows.every((x) => x.st === goal) || s >= sec;
      const tail = stop && end ? end(rows) : "";
      el.innerHTML = rows.map((x) => line(`<code>${x.name}</code> ${desc(x.name, x.st)}${badge("rec")}`, "cx-al")).join("")
        + (p99 ? line(`알림이 보는 p99 ${p99v === null || isNaN(p99v) ? "값 없음" : ms1(p99v)}. 기준 150ms${badge("rec")}`, "cx-al") : "")
        + line(stop ? `지켜보기 끝. 누른 지 ${s}초${tail ? ". " + tail : ""}${badge("rec")}` : `지켜보는 중. 누른 지 ${s}초${badge("rec")}`, "cx-dim");
      labRecMark(box, true);
      if (!stop) setTimeout(tick, 2500);
    }
    tick();
  }

  let backendBefore = null;   // 3단계 전의 추천 설정. 되돌리기가 이 값으로 돌린다
  // 블로그 판: 단추 넷은 누른 때부터 그 단계의 기록한 타임라인을 재생하고(알림 표와 지켜볼 알림의 상태가 따라 바뀐다) 같은 이름의
  // 측정값을 읽는다. 요청은 그대로 가상 랩에 보내 상태 코드와 건수를 받는다
  $("#mo-noisy-plain").addEventListener("click", async () => {
    show(1, line("쿼터와 레이트 리밋을 끄고 noisy의 300번을 보내면서 유진의 피처 조회도 같이 보내는 중입니다."));
    try {
      const t0 = window.LabBackend.now();
      window.LabRec.play("monitor.step1");
      const tl = window.LabRec.series("monitor.step1") || {};
      await post("/ctl/api", { quota_per_min: 0, rate_limit_rps: 0 });
      const { d, during } = await floodWithYujin();
      const el = show(1, line(`noisy 300번 — ${codes(d.status_counts)}${badge("sim")}. ${secs(tl.noisy_ms)}초${badge("rec")}`) + line(yujinLine(during, tl.yujin)));
      labRecMark($("#mo-chaos-1"), true);
      watch(1, el, ["ApiP99High"], { sec: 45, p99: true, t0, tl, end: (rows) => (rows[0].st === "inactive" ? "p99가 기준 150ms 아래라서 울리지 않았습니다." : "") });
    } catch (e) { fail(1, e); }
  });
  $("#mo-noisy-quota").addEventListener("click", async () => {
    show(2, line("호출자별 분당 쿼터 60을 켜고 noisy의 300번을 보내면서 유진의 피처 조회도 같이 보내는 중입니다."));
    try {
      const t0 = window.LabBackend.now();
      window.LabRec.play("monitor.step2");
      const tl = window.LabRec.series("monitor.step2") || {};
      await post("/ctl/api", { quota_per_min: 60 });
      const { d, before, during } = await floodWithYujin();
      const ok = (d.status_counts || {})["200"] || 0;
      const yujin429 = before.concat(during).filter((x) => x.code === 429).length;
      let html = line(`noisy 300번 — ${codes(d.status_counts)}${badge("sim")}. ${secs(tl.noisy_ms)}초${badge("rec")}`) + line(yujinLine(during, tl.yujin));
      if (!ok) html += line("이번 1분에 noisy가 이미 60번을 써서 300번 모두 429인데, 분이 바뀌면 다시 60번까지 받습니다." + badge("sim"), "cx-dim");
      if (yujin429) html += line(`유진의 앱도 이번 1분에 60번을 넘겨 429를 ${yujin429}번 받았는데, 1분 뒤 다시 누릅니다.${badge("sim")}`, "cx-dim");
      const el = show(2, html);
      labRecMark($("#mo-chaos-2"), true);
      watch(2, el, ["Gateway429Burst"], { sec: 40, t0, tl });
    } catch (e) { fail(2, e); }
  });
  $("#mo-breaker").addEventListener("click", async () => {
    show(3, line("모델 서버에 장애를 주입하고 유진의 추천을 4번 요청하는 중입니다."));
    try {
      const t0 = window.LabBackend.now();
      window.LabRec.play("monitor.step3");
      const tl = window.LabRec.series("monitor.step3") || {};
      const cur = await post("/ctl/api", {});
      if (cur.model_fail !== "1") backendBefore = cur.model_backend || "numpy";
      await post("/ctl/breaker/reset");
      await post("/ctl/api", { model_backend: "bentoml", model_fail: 1 });
      const rows = [];
      for (let i = 0; i < 4; i++) {
        const r = await fetch("/recommend/f39?nocache=1", { headers: { "X-Client-Id": "yujin-app" }, cache: "no-store" });
        const j = await r.json().catch(() => ({}));
        const err = j.backend_error || "";
        const called = err.includes("부르지 않고") ? "부르지 않음" : err ? "불렀다가 실패" : j.backend === "bentoml" ? "불러서 성공" : "-";
        const answer = j.source === "fallback" ? "폴백 A (인기순)" : err ? "폴백 B (numpy 점수)" : "모델 서버 점수";
        const br = (j.timings || {}).breaker;
        rows.push(`<tr><td>${i + 1}번째</td><td>${r.status}</td><td>${called}</td><td>${answer}</td><td>${BR_KO[br] || esc(br || "-")}</td></tr>`);
      }
      const b = (await get("/state")).api.breaker || {};
      // 블로그 판: 표와 아래 줄은 가상 랩이 답한 값이라 표 제목 자리와 줄 끝에 가상 랩 표시를 붙인다
      const html = `<div class="tw"><table class="cx-t"><caption>${badge("sim")}</caption><thead><tr><th>유진의 추천</th><th>상태 코드</th><th>모델 서버</th><th>답</th><th>브레이커</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>`
        + line(`브레이커는 지금 ${BR_KO[b.state] || esc(b.state || "-")} 상태입니다${b.state === "open" ? ". 10초가 지나면 다음 요청 하나로 모델 서버를 다시 시험합니다." : "."}${badge("sim")}`);
      watch(3, show(3, html), ["BreakerOpen"], { sec: 40, t0, tl });
    } catch (e) { fail(3, e); }
  });
  $("#mo-restore").addEventListener("click", async () => {
    try {
      const t0 = window.LabBackend.now();
      window.LabRec.play("monitor.step4");
      const tl = window.LabRec.series("monitor.step4") || {};
      const back = backendBefore || "numpy";
      await post("/ctl/api", { quota_per_min: 0, rate_limit_rps: 0, model_fail: 0, model_backend: back });
      await post("/ctl/breaker/reset");
      backendBefore = null;
      const el = show(4, line(`설정을 처음 값으로 되돌렸습니다 — 쿼터 끔, 레이트 리밋 끔, 모델 서버 장애 해제, 추천은 ${back === "bentoml" ? "모델 서버" : "numpy"}, 브레이커 닫힘${badge("sim")}`));
      watch(4, el, ["Gateway429Burst", "BreakerOpen", "ApiP99High"], { sec: 90, goal: "inactive", t0, tl,
        end: (rows) => (rows.every((x) => x.st === "inactive") ? "알림 3개가 모두 비활성으로, 복구 확인이 끝났습니다." : "아직 울리는 알림이 남아 있는데, 위 알림 표에서 다시 확인합니다.") });
    } catch (e) { fail(4, e); }
  });

  (async () => {
    await four4(); await alerts();
    // 블로그 판: 그래프 절의 아래 글은 페이지에 적힌 대로 둔다(캡처한 그림이라 선이 움직이지 않는다). 패널 주소를 채우는 일과
    // 테마를 바꿀 때 다시 채우는 일은 없다
    await health();
    labEvery(four4, 2000); labEvery(alerts, 5000); labEvery(health, 10000);
  })();
})();

/* ── 지연 페이지의 계산기 — 초당 요청과 요청당 CPU, 기다림에서 코어, 서버, 동시 요청 수 ── */
(function latencyCalc() {
  "use strict";
  const q = (id) => document.getElementById(id);
  const qps = q("lc-qps"), cpu = q("lc-cpu"), wait = q("lc-wait"), cores = q("lc-cores"), util = q("lc-util"), out = q("lc-out");
  const workers = q("lc-workers"), pool = q("lc-pool"), maxconn = q("lc-maxconn");   // pod 수와 저장소 연결 수. 없는 페이지면 그 두 줄만 뺀다
  if (!qps || !cpu || !wait || !cores || !util || !out) return;
  const n = (x, d) => Number(x).toLocaleString("ko-KR", { maximumFractionDigits: d || 0 });
  function calc() {
    const Q = Math.max(0, +qps.value || 0), C = Math.max(0, +cpu.value || 0), Wt = Math.max(0, +wait.value || 0);
    const K = Math.max(1, +cores.value || 1), U = Math.min(1, Math.max(0.1, (+util.value || 60) / 100));
    const R = C + Wt;
    const inflight = Q * R / 1000;
    const coreSec = Q * C / 1000;
    const needCores = coreSec / U;
    const servers = Math.max(1, Math.ceil(needCores / K));
    const lines = [
      `요청 하나는 큐 대기가 없을 때 약 ${n(R, 2)} ms 걸립니다 (CPU ${n(C, 2)} + 기다림 ${n(Wt, 2)}).`,
      `초당 ${n(Q)}건이면 안에 평균 약 ${n(inflight, 1)}건이 있습니다 (${n(Q)} × ${n(R, 2)} ms ÷ 1000, 리틀의 법칙).`,
      `CPU는 초당 ${n(coreSec, 1)}코어어치가 필요하고 사용률 ${n(U * 100)}%로 잡으면 ${n(needCores, 1)}코어가 됩니다. ${n(K)}코어 서버로 ${n(servers)}대, 여유 1대를 더하면 ${n(servers + 1)}대입니다.`,
      `서버 한 대가 동시에 처리하는 요청은 약 ${n(inflight / servers, 1)}건인데, 동기 방식(한 스레드가 한 요청)이면 서버마다 스레드가 그 이상 있어야 기다리는 동안 CPU가 쉬지 않고, 비동기면 코어 수만큼의 프로세스로 충분합니다.`,
      Wt > C ? `기다림이 CPU보다 ${n(Wt / Math.max(C, 1e-9), 1)}배 깁니다. 기다리는 동안 다른 요청을 받지 못하면 코어가 그만큼 쉽니다.`
             : `CPU가 기다림과 같거나 더 긴데, 이때는 스레드나 asyncio보다 코어(프로세스와 서버)를 먼저 늘립니다.`,
    ];
    if (workers && pool && maxconn) {
      const W = Math.max(1, Math.round(+workers.value || 1)), P = Math.max(1, Math.round(+pool.value || 1)), M = Math.max(1, Math.round(+maxconn.value || 1));
      const podsSync = Math.max(1, Math.ceil(inflight / (W * U) - 1e-9));   // 워커가 한 번에 한 요청 — 기다림 동안에도 그 워커를 차지한다
      const podsCpu = Math.max(1, Math.ceil(needCores / W - 1e-9));          // 비동기 워커 — CPU만 따진다. 워커마다 계산 스레드 1개
      const pods = podsSync + 1;                                              // 여유 1개. 서버 줄과 같게
      const conns = pods * W * P, pct = conns / M * 100;
      lines.push(`Pod 하나가 워커 ${n(W)}개를 돌리고 워커가 한 번에 한 요청만 처리하면 Pod ${n(podsSync)}개, 여유 1개를 더하면 ${n(pods)}개입니다 (안에 있는 요청 ${n(inflight, 1)} ÷ (워커 ${n(W)} × 사용률 ${n(U, 2)}), 올림). 기다리는 동안 다른 요청을 받는 비동기 워커면 CPU 기준 ${n(podsCpu)}개입니다 (${n(needCores, 1)}코어 ÷ 워커 ${n(W)}).`);
      lines.push(`저장소 연결은 Pod ${n(pods)} × 워커 ${n(W)} × 워커당 ${n(P)} = ${n(conns)}개로 최대 ${n(M)}개의 ${n(pct, 1)}%입니다. ` +
        (conns > M ? `최대 연결 수를 넘는데, 이렇게 넘친 연결은 거절되어 그 요청이 실패하므로 워커당 연결 수를 줄이거나, 비동기 워커로 바꿔 전체 워커 수를 줄이거나, 연결을 모아 주는 프록시를 둡니다.`
          : pct >= 70 ? `여유가 적은데, 롤링 업데이트 중에는 새 Pod가 먼저 떠서 연결이 잠시 더 늘어납니다.`
          : `여유가 있습니다.`));
    }
    out.innerHTML = lines.map((l) => `<li>${l}</li>`).join("");
  }
  [qps, cpu, wait, cores, util, workers, pool, maxconn].filter(Boolean).forEach((el) => el.addEventListener("input", calc));
  calc();
})();

// ── JSON 뷰어 — 응답 JSON을 키와 값의 색을 나눠 그린다. 중첩 객체와 배열은 접었다 펼칠 수 있다. 어느 페이지든 window.labJson.render(요소, 값)로 쓴다 ──
(function () {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const isPrim = (v) => v === null || typeof v !== "object";
  function prim(v) {
    if (v === null) return '<span class="jb">null</span>';
    if (typeof v === "boolean") return `<span class="jb">${v}</span>`;
    if (typeof v === "number") return `<span class="jn">${Number.isInteger(v) ? v : String(v)}</span>`;
    return `<span class="js">"${esc(v)}"</span>`;
  }
  function node(v, depth, key) {
    const label = key === undefined ? "" : `<span class="jk">${esc(key)}</span><span class="jc">: </span>`;
    if (isPrim(v)) return `<div class="jr">${label}${prim(v)}</div>`;
    const isArr = Array.isArray(v);
    const entries = isArr ? v.map((x, i) => [i, x]) : Object.entries(v);
    if (isArr && entries.every(([, x]) => isPrim(x))) {
      const shown = entries.slice(0, 16).map(([, x]) => prim(x)).join(", ");
      const more = entries.length > 16 ? `<span class="jm">, … ${entries.length - 16}개 더</span>` : "";
      return `<div class="jr">${label}<span class="jc">[</span>${shown}${more}<span class="jc">]</span> <span class="jm">${entries.length}개</span></div>`;
    }
    const open = depth < 3 ? " open" : "";
    const head = isArr ? `[ ${entries.length}개 ]` : `{ ${entries.length}개 }`;
    const rows = entries.map(([k, x]) => node(x, depth + 1, isArr ? `[${k}]` : k)).join("");
    return `<details class="jd"${open}><summary>${label}<span class="jm">${head}</span></summary><div class="jo">${rows}</div></details>`;
  }
  function render(el, value) {
    if (typeof value === "string") { el.textContent = value; return; }
    el.innerHTML = `<div class="json">${node(value, 0)}</div>`;
  }
  window.labJson = { render };
})();

// ── 코드를 에디터처럼 — pre.raw를 찾아 언어를 알아내고, 색을 입히고, 줄 번호와 복사 단추를 단다 ──
// 색은 highlight.js를 cdnjs에서 한 번 받아 입힌다. 못 받으면 색만 빠지고 머리띠, 줄 번호, 복사는 그대로다.
// 화면이 나중에 만드는 pre.raw(응답 JSON, 메시지 원문)도 MutationObserver가 보고 같이 꾸민다.
// 글자만 든 pre만 꾸민다. 다른 코드가 span으로 스스로 꾸민 것(JSON 뷰어, 목록 번호)은 건드리지 않는다. 로그(.mlog)는 뺀다.
(function codeLook() {
  "use strict";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const LABEL = { json: "JSON", python: "Python", sql: "SQL", bash: "Shell", yaml: "YAML", groovy: "Groovy", text: "텍스트" };
  function detect(pre, text) {
    if (pre.dataset.lang) return pre.dataset.lang;
    const t = text.trim();
    if (!t) return "text";
    if (/^[\[{]/.test(t) && /[\]}]$/.test(t)) return "json";
    if (/^[^\n{[]*\n\s*[\[{][\s\S]*[\]}]$/.test(t)) return "json";   // 「p0 #12 키 u1 …」 같은 머리 한 줄 뒤에 JSON이 오는 것
    if (/^(scripts\/|curl\b|podman\b|brew\b|cd\b|uv\b|python3?\b|bash\b|sh\b|kafka-|redis-cli\b|docker\b|git\b|npx\b)/m.test(t)) return "bash";
    if (/\b(SELECT|INSERT|CREATE|WITH|UPDATE|DELETE)\b[\s\S]*\b(FROM|TABLE|INTO|SET)\b/i.test(t)) return "sql";
    if (/^(def |class |import |from \S+ import |with |for |if |env\s*=|\w+\s*=\s*\w[\w.]*\()/m.test(t)) return "python";
    return "text";
  }
  // hljs가 만든 HTML(span과 글자뿐)을 줄 단위로 나눈다. 여러 줄에 걸친 span은 줄 끝에서 닫고 다음 줄 앞에서 다시 연다
  function splitLines(h) {
    const out = [], stack = []; let cur = "";
    const re = /<span class="[^"]*">|<\/span>|\n|[^<\n]+|</g; let m;
    while ((m = re.exec(h))) {
      const t = m[0];
      if (t.startsWith("<span")) { stack.push(t); cur += t; }
      else if (t === "</span>") { stack.pop(); cur += t; }
      else if (t === "\n") { out.push(cur + "</span>".repeat(stack.length)); cur = stack.join(""); }
      else cur += t;
    }
    out.push(cur + "</span>".repeat(stack.length));
    return out;
  }
  const textOnly = (pre) => Array.from(pre.childNodes).every((n) => n.nodeType === 3);
  const ours = (pre) => !!(pre.firstElementChild && pre.firstElementChild.classList.contains("cl"));
  function wrap(pre) {
    if (pre.parentElement && pre.parentElement.classList.contains("codebox")) return pre.parentElement;
    const box = document.createElement("div"); box.className = "codebox";
    const head = document.createElement("div"); head.className = "codebox-h";
    head.innerHTML = `<span class="lang"></span><button type="button" class="copy" aria-label="코드 복사">복사</button>`;
    pre.parentNode.insertBefore(box, pre); box.appendChild(head); box.appendChild(pre);
    const btn = head.querySelector(".copy");
    btn.addEventListener("click", async () => {
      const src = pre.__src !== undefined ? pre.__src : pre.textContent;
      try { await navigator.clipboard.writeText(src); btn.textContent = "복사됨"; }
      catch (e) { const r = document.createRange(); r.selectNodeContents(pre); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); btn.textContent = "선택됨"; }
      setTimeout(() => { btn.textContent = "복사"; }, 1400);
    });
    return box;
  }
  function process(pre) {
    if (!pre.isConnected || pre.classList.contains("mlog") || ours(pre) || !textOnly(pre)) return;
    const text = pre.textContent.replace(/\n+$/, "");
    const lang = detect(pre, text);
    const isCode = lang !== "text" && !!text.trim();
    const box = wrap(pre);
    const lines = text.split("\n");
    box.classList.toggle("bare", !isCode && lines.length < 2);
    box.querySelector(".lang").textContent = LABEL[lang] || lang;
    pre.__src = text;
    pre.dataset.langShown = lang;
    let html = esc(text);
    // Groovy는 hljs 기본 언어 세트에 없을 수 있어 문법이 가까운 java로 색을 입힌다
    const hl = lang === "groovy" && window.hljs && !window.hljs.getLanguage("groovy") ? "java" : lang;
    if (isCode && window.hljs && window.hljs.getLanguage(hl)) {
      try { html = window.hljs.highlight(text, { language: hl, ignoreIllegals: true }).value; } catch (e) { html = esc(text); }
    }
    const parts = splitLines(html);
    pre.classList.toggle("ln", isCode && parts.length >= 3);
    pre.innerHTML = parts.map((l) => `<div class="cl"><span class="ct">${l || " "}</span></div>`).join("");
  }
  const pending = new Set(); let scheduled = false;
  function flush() { scheduled = false; const ps = Array.from(pending); pending.clear(); ps.forEach(process); }
  function queue(pre) { pending.add(pre); if (!scheduled) { scheduled = true; requestAnimationFrame(flush); } }
  function scan(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.matches("pre.raw")) queue(root);
    root.querySelectorAll("pre.raw").forEach(queue);
  }
  new MutationObserver((muts) => {
    for (const m of muts) {
      const t = m.target.nodeType === 1 ? m.target : m.target.parentElement;
      const pre = t && t.closest ? t.closest("pre.raw") : null;
      if (pre) { queue(pre); continue; }
      m.addedNodes.forEach(scan);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  scan(document.body);
  // 색 — highlight.js가 오면 이미 꾸민 상자를 한 번 더 그린다 (글자를 되돌려 놓으면 관찰자가 다시 꾸민다)
  const s = document.createElement("script");
  s.src = "https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js";
  s.async = true;
  s.onload = () => { document.querySelectorAll("pre.raw").forEach((pre) => { if (ours(pre) && pre.dataset.langShown !== "text") pre.textContent = pre.__src; }); };
  document.head.appendChild(s);
})();

// ── 용어 — 용어 페이지(lab-pipeline-glossary.html)가 정본이다. 다른 페이지는 그것을 읽어 와서
//    (1) 본문에 나오는 용어의 첫 등장에 점선 밑줄과 풀이(title)를 붙이고 (2) 맨 위에 「이 페이지의 용어」 상자를 그린다.
//    용어는 표준 용어 그대로 쓰고 풀이만 쉽게 — 「기록이 쌓이는 줄」 같은 지어낸 말을 쓰지 않는다
// 머리 칸 — 설명과 해 보기를 한 그룹(hi-main)으로, 학습 목표를 그 아래(hi-side)에 둔다. 배치는 lab.css의 .hero-intro가 정한다.
// 예전에는 문단 폭을 막아 넓은 화면에서 오른쪽이 비어 학습 목표를 오른쪽 칸에 두었다. 폭 제한을 푼 뒤로는 한 칸으로 쌓는다
(function heroIntro() {
  const hero = document.querySelector(".panel.hero");
  if (!hero) return;
  const lead = hero.querySelector(":scope > p.say.lead, :scope > p.sec-desc");
  const goal = hero.querySelector(":scope > p.goal");
  if (!lead || !goal) return;
  const kids = Array.from(hero.children);
  const from = kids.indexOf(lead), to = kids.indexOf(goal);
  if (from < 0 || to < from) return;
  const wrap = document.createElement("div"); wrap.className = "hero-intro";
  const main = document.createElement("div"); main.className = "hi-main";
  const side = document.createElement("div"); side.className = "hi-side";
  lead.before(wrap);
  kids.slice(from, to).forEach((k) => main.appendChild(k));
  side.appendChild(goal);
  wrap.append(main, side);
})();

(function termsLook() {
  const here = location.pathname.split("/").pop() || "lab-pipeline-index.html";
  const slug = (t) => "t-" + t.replace(/\s*\([^)]*\)\s*/g, " ").trim().replace(/[\s,\/]+/g, "-");
  if (here === "lab-pipeline-glossary.html") {
    // 용어 페이지 — 다른 페이지가 링크로 찾아오게 dt마다 id를 붙인다
    document.querySelectorAll(".gl dt").forEach((dt) => { if (!dt.id) dt.id = slug(dt.textContent); });
    return;
  }
  if (document.body.classList.contains("ez")) return; // 쉽게 보기는 자기 용어 풀이가 있다
  const STOP = new Set(["상태", "학습", "라벨", "네 그룹", "loss", "지연"]);
  const firstSentence = (s) => { const m = s.replace(/\s+/g, " ").trim().match(/^.*?(?:니다|습니다|입니다)\./); return (m ? m[0] : s.split(". ")[0]).trim(); };
  fetch("lab-pipeline-glossary.html").then((r) => r.text()).then((html) => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const entries = [];
    doc.querySelectorAll(".gl dt").forEach((dt) => {
      const dd = dt.nextElementSibling; if (!dd || dd.tagName !== "DD") return;
      const name = dt.textContent.trim();
      const gloss = firstSentence(dd.textContent);
      const full = dd.textContent.replace(/\s+/g, " ").trim();
      const keys = [];
      name.replace(/\(([^)]*)\)/g, (_, inner) => { inner.split(",").forEach((k) => { k = k.trim(); if (k.length >= 3) keys.push(k); }); return ""; });
      name.replace(/\([^)]*\)/g, "").split(",").forEach((k) => { k = k.trim(); if (k.length >= 2 && !STOP.has(k)) keys.push(k); });
      if (keys.length) entries.push({ name, gloss, full, keys, id: slug(name) });
    });
    const keyToEntry = new Map();
    entries.forEach((e) => e.keys.forEach((k) => { if (!keyToEntry.has(k)) keyToEntry.set(k, e); }));
    const keys = Array.from(keyToEntry.keys()).sort((a, b) => b.length - a.length);
    const isWordChar = (ch) => /[A-Za-z0-9_가-힣]/.test(ch || "");
    const latin = (k) => /^[A-Za-z0-9_./]+$/.test(k);
    // 텍스트 노드를 차례로 보며 용어의 첫 등장만 감싼다
    // 블로그 판: 틀이 본문 안에 그려 넣는 「지금 할 일」(.lab-todo), 「가상 랩 지금 값」(.lab-vs), 출처 표시(.lab-srcs)도 건너뛴다
    const SKIP = "a, code, pre, button, select, option, input, label, textarea, script, style, svg, dfn, dt, h1, h2, h3, h4, nav, aside.side, .mast, .gstrip, .depth, .terms, .codebox, .mlog, .fld, .shelf, .kn, .pat, .nm, .lab-todo, .lab-vs, .lab-srcs";
    // 블로그 판: 본문(main.lab-doc)만 읽는다. 블로그 머리와 꼬리, 회차 띠의 글자에는 밑줄을 긋지 않는다
    const walker = document.createTreeWalker(document.querySelector("main.lab-doc") || document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (!n.nodeValue.trim() || (n.parentElement && n.parentElement.closest(SKIP))) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
    });
    const nodes = []; let n; while ((n = walker.nextNode())) nodes.push(n);
    // 밑줄은 상자에 보이는 14개까지만 긋는다. 그 뒤에 나오는 용어는 세기만 하고 밑줄 없이 용어 페이지로 보낸다
    const MAX = 14;
    const found = []; const seen = new Set(); let extra = 0;
    for (const node of nodes) {
      let text = node.nodeValue, cur = node;
      for (let guard = 0; guard < 6; guard++) {
        let best = null;
        for (const k of keys) {
          const e = keyToEntry.get(k); if (seen.has(e.id)) continue;
          let from = 0, idx;
          while ((idx = text.indexOf(k, from)) !== -1) {
            const before = text[idx - 1], after = text[idx + k.length];
            const okBefore = !isWordChar(before);
            const okAfter = latin(k) ? !/[A-Za-z0-9_]/.test(after || "") : true;
            if (okBefore && okAfter) break;
            from = idx + 1;
          }
          if (idx !== -1 && (best === null || idx < best.idx)) best = { idx, k, e };
        }
        if (!best) break;
        const { idx, k, e } = best;
        seen.add(e.id);
        if (found.length >= MAX) { extra += 1; text = text.slice(idx + k.length); continue; }
        found.push(e);
        const a = document.createElement("a");
        a.className = "term"; a.href = `lab-pipeline-glossary.html#${e.id}`; a.dataset.tip = e.full; a.dataset.tipName = e.name; a.textContent = k;
        const afterNode = cur.splitText(idx); afterNode.nodeValue = afterNode.nodeValue.slice(k.length);
        afterNode.parentNode.insertBefore(a, afterNode);
        cur = afterNode; text = cur.nodeValue;
      }
    }
    if (!found.length) return;
    const host = document.querySelector(".panel.hero") || document.querySelector(".panel.head") || document.querySelector(".panel");
    if (!host) return;
    const box = document.createElement("aside");
    box.className = "terms";
    box.setAttribute("aria-label", "이 페이지의 용어");
    const shown = found;
    box.innerHTML = `<div class="terms-h"><span class="k">이 페이지의 용어</span><span class="t">나오는 순서대로 ${shown.length}개입니다. 본문의 점선 밑줄은 이 ${shown.length}개에만 있고 밑줄에 마우스를 올리면 그 자리에 뜻이 뜨며 누르면 고정됩니다.</span><a class="all" href="lab-pipeline-glossary.html">용어 전부 →</a></div>` +
      `<dl>${shown.map((e) => `<div><dt><a href="lab-pipeline-glossary.html#${e.id}">${e.name}</a></dt><dd>${e.gloss}</dd></div>`).join("")}</dl>` +
      (extra ? `<p class="terms-more">이 페이지에 더 나오는 용어 ${extra}개는 밑줄 없이 <a href="lab-pipeline-glossary.html">용어 페이지</a>에 있습니다.</p>` : "");
    const depth = host.querySelector(".depth");
    const intro = host.querySelector(":scope > .hero-intro");
    if (depth) depth.before(box);
    else if (intro) intro.after(box);   // 머리 칸 아래에 전체 폭으로
    else {
      const anchor = (here === "lab-pipeline-index.html" && Array.from(host.querySelectorAll("p.sub")).pop()) || host.querySelector("p.goal") || Array.from(host.querySelectorAll("p.sec-desc, p.sub, p.say")).pop() || host.querySelector("h2, h1");
      if (anchor) anchor.after(box); else host.appendChild(box);
    }
  }).catch(() => { /* 용어 페이지를 못 읽으면 밑줄만 없다 */ });
})();

// 용어 밑줄에 마우스를 올리거나 키보드로 가면 그 자리에 뜻이 뜬다. 누르면 상자가 고정되고 용어 페이지로는 상자 안 링크로 간다
(function termTip() {
  "use strict";
  let tip = null, cur = null, pinned = false, hideT = 0, showT = 0;
  function el() {
    if (tip) return tip;
    tip = document.createElement("div");
    tip.className = "term-tip"; tip.id = "term-tip"; tip.setAttribute("role", "tooltip"); tip.hidden = true;
    tip.innerHTML = '<b class="tt-n"></b><p class="tt-d"></p><a class="tt-a" href="lab-pipeline-glossary.html">용어 페이지에서 보기 →</a>';
    tip.addEventListener("mouseenter", () => clearTimeout(hideT));
    tip.addEventListener("mouseleave", () => { if (!pinned) hideSoon(); });
    // 블로그 판: 상자를 본문(main.lab-doc) 안에 붙여 .lab-doc 으로 시작하는 상자 모양 규칙과 색 이름이 닿게 한다
    (document.querySelector("main.lab-doc") || document.body).appendChild(tip);
    return tip;
  }
  function place(a) {
    const t = el(), r = a.getBoundingClientRect(), gap = 8, edge = 16;
    t.style.left = "0px"; t.style.top = "0px";
    const w = t.offsetWidth, h = t.offsetHeight;
    let left = Math.min(Math.max(edge, r.left), document.documentElement.clientWidth - w - edge);
    let top = r.bottom + gap;
    if (top + h > window.innerHeight - edge && r.top - gap - h > edge) top = r.top - gap - h;
    t.style.left = `${Math.round(left + window.scrollX)}px`;
    t.style.top = `${Math.round(top + window.scrollY)}px`;
  }
  function show(a, pin) {
    clearTimeout(hideT); clearTimeout(showT);
    const t = el();
    if (cur && cur !== a) cur.removeAttribute("aria-describedby");
    cur = a; pinned = !!pin;
    t.querySelector(".tt-n").textContent = a.dataset.tipName || a.textContent;
    t.querySelector(".tt-d").textContent = a.dataset.tip || "";
    t.querySelector(".tt-a").href = a.getAttribute("href");
    t.classList.toggle("pinned", pinned);
    t.hidden = false;
    a.setAttribute("aria-describedby", "term-tip");
    place(a);
  }
  function hide() {
    clearTimeout(hideT); clearTimeout(showT);
    if (tip) tip.hidden = true;
    if (cur) cur.removeAttribute("aria-describedby");
    cur = null; pinned = false;
  }
  function hideSoon() { clearTimeout(hideT); hideT = setTimeout(hide, 180); }
  const termOf = (ev) => ev.target.closest && ev.target.closest("a.term[data-tip]");
  document.addEventListener("mouseover", (ev) => {
    const a = termOf(ev); if (!a || pinned) return;
    clearTimeout(hideT); clearTimeout(showT);
    showT = setTimeout(() => show(a, false), 90);
  });
  document.addEventListener("mouseout", (ev) => {
    const a = termOf(ev); if (!a || pinned) return;
    clearTimeout(showT);
    if (!ev.relatedTarget || !tip || !tip.contains(ev.relatedTarget)) hideSoon();
  });
  document.addEventListener("focusin", (ev) => { const a = termOf(ev); if (a) show(a, false); });
  document.addEventListener("focusout", (ev) => {
    const a = termOf(ev); if (!a || pinned) return;
    if (!ev.relatedTarget || !tip || !tip.contains(ev.relatedTarget)) hideSoon();
  });
  document.addEventListener("click", (ev) => {
    const a = termOf(ev);
    if (a) {
      // 새 탭 열기(⌘, Ctrl, 가운데 버튼)는 그대로 둔다
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button === 1) return;
      ev.preventDefault();
      if (pinned && cur === a) hide(); else show(a, true);
      return;
    }
    if (pinned && tip && !tip.contains(ev.target)) hide();
  });
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && tip && !tip.hidden) { const a = cur; hide(); if (a) a.focus(); } });
  window.addEventListener("resize", () => { if (cur && tip && !tip.hidden) place(cur); });
})();


// 지연 분석 맨 위 그림 — 추천 한 번을 단계로 쪼갠 값(/latency/anatomy)을 상자 사이 선에 적는다. 선이 굵을수록 오래 걸린 구간
(function latMap() {
  "use strict";
  const sec = document.getElementById("lat-map");
  if (!sec) return;
  const $ = (id) => document.getElementById(id);
  // 블로그 판: 값이 없으면(null) 시간과 몫을 지어내지 않고 -를 찍는다. 기록한 ping 이 비거나 기록한 답에 단계가 빠진 경우다
  const none = (v) => v === null || v === undefined;
  const fmt = (ms) => (none(ms) ? "-" : ms < 0.1 ? `${Math.round(ms * 1000)}µs` : `${ms.toFixed(2)}ms`);
  const sum = (arr, k) => arr.reduce((a, s) => a + (s ? s[k] || 0 : 0), 0);
  const pct = (a, b) => (none(a) || none(b) ? "-" : `${Math.round((a / Math.max(b, 1e-9)) * 100)}%`);
  let busy = false;
  async function run() {
    if (busy) return;
    busy = true;
    $("lm-state").textContent = "측정 중";
    try {
      const r = await fetch("/latency/anatomy?n=10", { method: "POST", cache: "no-store" });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const d = await r.json();
      // 블로그 판: 브라우저와 API 사이 ping 왕복 10번은 다시 보내지 않고 원본 랩에서 기록한 값(LabRec.series("lat.figure.ping"), ms)을 쓴다
      const br = window.LabRec.series("lat.figure.ping");
      br.sort((a, b) => a - b);
      const brMs = br[Math.floor(br.length / 2)];
      const st = Object.fromEntries(d.steps.map((s) => [s.key, s]));
      const redisSteps = ["rank", "features", "user_stats", "video_stats"].map((k) => st[k]);
      const redis = { wall: sum(redisSteps, "wall_ms"), cpu: sum(redisSteps, "cpu_ms"), wait: sum(redisSteps, "wait_ms") };
      // 블로그 판: 기록한 답에 이 단계가 없으면 0 이 아니라 null 이다
      const cache = st.cache_get ? st.cache_get.wall_ms : null;
      const model = st.model_http ? st.model_http.wall_ms : null;
      const cpuKeys = ["featurize", "encode", "decode", "respond"];
      const cpu = sum(cpuKeys.map((k) => st[k]), "wall_ms");
      const http = Math.max(0, d.http_layer.client_ms - d.http_layer.server_ms);
      cpuKeys.forEach((k) => { if (st[k]) $(`lm-cpu-${k}`).textContent = fmt(st[k].wall_ms); });
      $("lm-cpu-sum").textContent = fmt(cpu);
      $("lm-http").textContent = fmt(http);
      $("lm-v-br").textContent = fmt(brMs);
      $("lm-s-br").textContent = "맥에서 가상 머신 안 API까지";
      $("lm-v-cache").textContent = fmt(cache);
      $("lm-v-redis").textContent = fmt(redis.wall);
      $("lm-s-redis").textContent = `기다림 ${fmt(redis.wait)}`;
      $("lm-s-redis2").textContent = `파이썬 계산 ${fmt(redis.cpu)}`;
      $("lm-v-model").textContent = fmt(model);
      // 선 굵기 — 가장 오래 걸린 구간을 9px로 두고 비례
      const parts = { "lm-p-br": brMs, "lm-p-cache": cache, "lm-p-redis": redis.wall, "lm-p-model": model };
      // 블로그 판: 값이 없는 구간은 선 굵기를 바꾸지 않는다
      const top = Math.max(...Object.values(parts).filter((ms) => !none(ms)), 1e-9);
      Object.entries(parts).forEach(([id, ms]) => { if (!none(ms)) $(id).setAttribute("stroke-width", (1.6 + 7.4 * (ms / top)).toFixed(1)); });
      // 막대 — 큰 몫부터
      // 블로그 판: 더할 값이 하나라도 없으면 합을 지어내지 않고 null 로 둔다. 합과 몫은 -가 되고 막대는 그리지 않는다
      const total = [brMs, cache, model].some(none) ? null : brMs + http + cpu + cache + redis.wall + model;
      const segs = [
        { cls: "model", name: "모델 서버 왕복", ms: model },
        { cls: "redis", name: "피처 Redis 조회 4번", ms: redis.wall },
        { cls: "http", name: "브라우저 왕복과 HTTP 한 겹", ms: none(brMs) ? null : brMs + http },
        { cls: "cpu", name: "API 안 계산", ms: cpu },
        { cls: "cache", name: "캐시 Redis 왕복", ms: cache },
      ].sort((a, b) => b.ms - a.ms);
      $("lm-total").textContent = fmt(total);
      $("lm-bar").innerHTML = none(total) ? "" : segs.map((s) => `<i class="${s.cls}" style="width:${(s.ms / total) * 100}%" title="${s.name} ${fmt(s.ms)}"></i>`).join("");
      $("lm-leg").innerHTML = segs.map((s) => `<span><i class="${s.cls}"></i>${s.name} <b>${fmt(s.ms)}</b> ${pct(s.ms, total)}</span>`).join("");
      $("lm-read-redis").textContent = `피처 Redis는 조회 4번을 다 더해도 ${fmt(redis.wall)}입니다. 그중 ${redis.cpu >= redis.wait ? `${pct(redis.cpu, redis.wall)}는 파이썬 클라이언트가 응답을 푸는 계산입니다.` : `${pct(redis.wait, redis.wall)}는 Redis의 답을 기다린 시간입니다.`}`;
      $("lm-state").textContent = `사용자 ${d.user}, ${d.n}번 측정한 중앙값`;
      $("lm-leg").setAttribute("data-lab-rec", "1");   // 블로그 판: 위 그림과 막대, 범례는 기록한 값이다
    } catch (e) {
      $("lm-state").textContent = `측정하지 못했습니다 (${e.message}).`;
    } finally {
      busy = false;
    }
  }
  $("lm-run").addEventListener("click", run);
  run();
})();
