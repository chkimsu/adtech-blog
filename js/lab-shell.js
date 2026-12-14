// ===================================================================
// 랩 페이지 틀 — 계산 부분과 그리기 부분
//   js/lab-shell.js
//
// 앞의 계산 부분(logic)은 진행 기록의 저장과 회차 띠가 보여 줄 내용을
// 계산한다. 계산 부분은 전역과 DOM 과 저장소를 불러오는 시점에 만지지
// 않는다. 길잡이 데이터, 저장소, 진행 기록은 모두 인자로 받는다.
// 뒤의 그리기 부분은 브라우저에서 <html data-lab> 이 있는 페이지에서만 돈다.
// ===================================================================
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LabShell = api;
})(typeof self !== 'undefined' ? self : globalThis, function () {
  'use strict';

  const KEY = 'lab:progress';

  // 저장된 진행 기록을 읽는다. 없거나 깨졌으면 빈 기록이다.
  function read(storage) {
    const empty = { done: [], round: {} };
    try {
      const v = JSON.parse(storage.getItem(KEY));
      if (!v || typeof v !== 'object' || !Array.isArray(v.done)) return empty;
      const round = v.round && typeof v.round === 'object' && !Array.isArray(v.round) ? v.round : {};
      return { done: v.done.filter((k) => typeof k === 'string'), round: round };
    } catch (e) {
      return empty;
    }
  }

  // 저장이 막혀도 던지지 않는다.
  function write(storage, prog) {
    try { storage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* 저장이 막히면 기록이 남지 않는다 */ }
  }

  function setDone(storage, key, on) {
    const prog = read(storage);
    const rest = prog.done.filter((k) => k !== key);
    prog.done = on ? rest.concat(key) : rest;
    write(storage, prog);
  }

  function setRound(storage, labId, n) {
    const prog = read(storage);
    prog.round[labId] = n;
    write(storage, prog);
  }

  function findLab(guide, labId) {
    return guide.labs.filter((l) => l.id === labId)[0] || null;
  }

  function stepKey(labId, step) { return labId + ':' + step.id; }

  // 준비된 회차에서 아직 안 한 첫 단계. 없으면 null 이다.
  function nextStep(guide, labId, progress) {
    const lab = findLab(guide, labId);
    if (!lab || !lab.rounds) return null;
    for (const r of lab.rounds) {
      if (!r.ready) continue;
      for (const s of r.steps) {
        if (progress.done.indexOf(stepKey(labId, s)) < 0) return Object.assign({ round: r.n }, s);
      }
    }
    return null;
  }

  // 랩의 첫 준비된 페이지. groups 순서대로 펼쳐 pages[id].ready 인 첫 페이지의 제목과 파일을 돌려주고, 없으면 null 이다.
  function firstPage(guide, labId) {
    const lab = findLab(guide, labId);
    if (!lab || !lab.groups || !lab.pages) return null;
    const ids = lab.groups.reduce((a, g) => a.concat(g[1]), []).filter((id) => lab.pages[id] && lab.pages[id].ready);
    return ids.length ? { title: lab.pages[ids[0]].title, href: lab.pages[ids[0]].file } : null;
  }

  // 지금 랩에 돌아갈 단계가 없을 때 쓴다. 다른 준비된 랩 가운데 독자가 「가기」로 회차를 저장해 둔 첫 랩의 안 한 첫 단계를 돌려준다. 없으면 null 이다.
  function otherLabBack(guide, labId, progress) {
    for (const l of guide.labs) {
      if (l.id === labId || !l.ready || !l.rounds || typeof progress.round[l.id] !== 'number') continue;
      const up = nextStep(guide, l.id, progress);
      if (!up) continue;
      const r = l.rounds.filter((x) => x.n === up.round)[0];
      const k = link(r, r.steps.findIndex((s) => s.id === up.id));
      return { label: k.label, href: k.href, step: k.step, lab: l.short };
    }
    return null;
  }

  // 단계로 가는 링크. step 은 cells 의 label 과 같은 꼴(1-3)이다.
  function link(round, i) {
    const s = round.steps[i];
    return s ? { label: s.short, href: s.href, step: round.n + '-' + (i + 1) } : null;
  }

  // 주소의 닻을 단계 href 의 닻과 견줄 수 있는 꼴로 바꾼다. 맨 앞의 # 를 떼고 퍼센트 인코딩을 푼다. 풀 수 없으면 받은 그대로 둔다.
  function anchorOf(hash) {
    const raw = typeof hash === 'string' ? hash.replace(/^#/, '') : '';
    try { return decodeURIComponent(raw); } catch (e) { return raw; }
  }

  // 표지 링크. 회차가 열린 첫 랩이 아니면 주소에 랩을 실어 표지가 그 랩의 길잡이로 열리게 한다
  function coverHref(guide, labId) {
    const open = (guide.labs || []).filter((l) => l.ready && l.rounds && l.rounds.length);
    const base = guide.cover.href;
    if (!open.length || open[0].id === labId || !open.some((l) => l.id === labId)) return base;
    const h = base.indexOf('#');
    return (h < 0 ? base : base.slice(0, h)) + '?lab=' + labId + (h < 0 ? '' : base.slice(h));
  }

  // 지금 페이지의 띠. 지금 페이지가 지금 회차의 단계에 있으면 round, 아니면 toc 모드다.
  // hash 는 주소의 닻(location.hash)이고 없어도 된다. 한 페이지에 단계가 여럿이면(실험 페이지) 닻이 가리키는 단계를 지금 칸으로 삼는다.
  function strip(guide, labId, pageId, progress, hash) {
    const lab = findLab(guide, labId);
    if (!lab || !lab.rounds) return null;
    const upNext = nextStep(guide, labId, progress);
    const stored = progress.round[labId];
    let cur = lab.rounds.filter((r) => r.ready && r.n === stored)[0]
      || lab.rounds.filter((r) => upNext && r.n === upNext.round)[0]
      || lab.rounds[0];
    const steps = cur && cur.ready ? cur.steps : [];
    const here = steps.filter((s) => s.page === pageId);

    if (here.length) {
      const isDone = (s) => progress.done.indexOf(stepKey(labId, s)) >= 0;
      // 닻이 이 페이지 단계의 닻과 같으면 그 단계들 안에서, 아니면 이 페이지의 단계 전부에서 고른다.
      // 고르는 규칙은 같다. 안 한 단계가 남았으면 그 첫 단계, 다 끝냈으면 마지막 단계가 지금 칸이다
      const anchor = anchorOf(hash);
      const named = anchor ? here.filter((s) => anchorOf(s.href.split('#')[1]) === anchor) : [];
      const pool = named.length ? named : here;
      const now = pool.filter((s) => !isDone(s))[0] || pool[pool.length - 1];
      const at = steps.indexOf(now);
      const after = steps[at + 1];
      return {
        mode: 'round',
        round: { n: cur.n, title: cur.title },
        cells: steps.map((s, i) => ({ id: s.id, label: cur.n + '-' + (i + 1), state: s === now ? 'now' : isDone(s) ? 'done' : 'todo', href: s.href })),
        prev: link(cur, at - 1),
        next: after ? link(cur, at + 1) : { label: guide.cover.label, href: coverHref(guide, labId), cover: true },
        todo: here.map((s) => ({ key: stepKey(labId, s), do: s.do, see: s.see, done: isDone(s) })),
      };
    }

    const order = lab.groups.reduce((a, g) => a.concat(g[1]), []).filter((id) => lab.pages[id] && lab.pages[id].ready);
    const at = order.indexOf(pageId);
    let backLink = null;
    if (upNext) {
      const r = lab.rounds.filter((x) => x.n === upNext.round)[0];
      const l = link(r, r.steps.findIndex((s) => s.id === upNext.id));
      backLink = { label: l.label, href: l.href, step: l.step, lab: lab.short };
    } else {
      backLink = otherLabBack(guide, labId, progress);
    }
    const nav = (id) => (id ? { label: lab.pages[id].title, href: lab.pages[id].file } : null);
    return {
      mode: 'toc',
      index: at >= 0 ? at + 1 : null,
      total: order.length,
      prev: at > 0 ? nav(order[at - 1]) : null,
      next: at >= 0 ? nav(order[at + 1]) : null,
      back: backLink,
    };
  }

  // [data-exp] 카드 하나의 출처와 준비. exps 에 없으면 cards 에서 찾고, 둘 다 없으면 출처 없이 준비 안 됨이다.
  // 키는 페이지의 data-exp 값이라 프로토타입의 이름(constructor 등)에 걸리지 않게 제 칸만 본다.
  function cardState(guide, labId, key) {
    const own = (box) => {
      const t = box && Object.prototype.hasOwnProperty.call(box, labId) ? box[labId] : null;
      return t && Object.prototype.hasOwnProperty.call(t, key) ? t[key] : null;
    };
    const e = own(guide.exps) || own(guide.cards);
    return e ? { src: e.src, ready: e.ready === true } : { src: null, ready: false };
  }

  // 표지 길잡이가 보일 회차 번호. 준비된 회차 가운데 고른 회차(shown), 하던 회차, 다음 할 일의 회차, 첫 회차 순서로 찾는다.
  // 하던 회차의 단계를 모두 끝냈고 다음 할 일이 남았으면 하던 회차보다 다음 할 일의 회차가 먼저다.
  // 준비된 회차가 없으면 null 이다. 회차 탭은 이 값만 바꾸고 하던 회차는 단계의 「가기」가 저장한다.
  function coverRound(guide, labId, progress, shown) {
    const lab = findLab(guide, labId);
    if (!lab || !lab.rounds) return null;
    const ready = lab.rounds.filter((r) => r.ready).map((r) => r.n);
    const next = nextStep(guide, labId, progress);
    const stored = progress.round[labId];
    const mine = lab.rounds.filter((r) => r.ready && r.n === stored)[0];
    const finished = !!mine && mine.steps.every((s) => progress.done.indexOf(stepKey(labId, s)) >= 0);
    const order = finished && next ? [shown, next.round, stored] : [shown, stored, next ? next.round : null];
    const pick = order.filter((n) => ready.indexOf(n) >= 0)[0];
    return pick !== undefined ? pick : ready.length ? ready[0] : null;
  }

  // 기록이 섞인 페이지의 맨 위 줄. text 의 {date} 는 rec.at(YYYY-MM-DD)을 「2026년 12월 9일」 꼴로, {kafka} 와 {pairs} 는
  // rec.lab 의 kafka_end_total, feature_pairs 를 천 단위 쉼표로 채운다. text 가 비었거나 rec 이 없거나 값이 깨졌으면 빈 문자열이다.
  function recPageLine(text, rec) {
    if (typeof text !== 'string' || !text || !rec || typeof rec !== 'object') return '';
    const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof rec.at === 'string' ? rec.at : '');
    const lab = rec.lab && typeof rec.lab === 'object' ? rec.lab : {};
    const num = (x) => (typeof x === 'number' && isFinite(x) ? x.toLocaleString('ko-KR') : null);
    const kafka = num(lab.kafka_end_total), pairs = num(lab.feature_pairs);
    if (!d || kafka === null || pairs === null) return '';
    const date = d[1] + '년 ' + Number(d[2]) + '월 ' + Number(d[3]) + '일';
    return text.split('{date}').join(date).split('{kafka}').join(kafka).split('{pairs}').join(pairs);
  }

  // 랩마다 문구가 다른 맨 위 줄. text 의 {date} 는 recPageLine 과 같게 채우고, 그 밖의 {이름} 은 rec.lab 의 같은 이름 숫자로 채운다(천 단위 쉼표).
  // 채우지 못하는 자리가 하나라도 있으면(날짜가 깨졌거나, 그 이름의 숫자가 없거나) 빈 문자열이다
  function recPageLineLab(text, rec) {
    if (typeof text !== 'string' || !text || !rec || typeof rec !== 'object') return '';
    const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof rec.at === 'string' ? rec.at : '');
    const lab = rec.lab && typeof rec.lab === 'object' ? rec.lab : {};
    let ok = true;
    const out = text.replace(/\{([A-Za-z_][A-Za-z0-9_]*)\}/g, (m, name) => {
      if (name === 'date') {
        if (!d) { ok = false; return m; }
        return d[1] + '년 ' + Number(d[2]) + '월 ' + Number(d[3]) + '일';
      }
      const v = Object.prototype.hasOwnProperty.call(lab, name) ? lab[name] : undefined;
      if (typeof v !== 'number' || !isFinite(v)) { ok = false; return m; }
      return v.toLocaleString('ko-KR');
    });
    return ok ? out : '';
  }

  // 그 랩의 맨 위 줄 문구. notices.recPageLab 에 그 랩의 글이 있으면 그것이고, 없으면 notices.recPage(파이프라인 꼴)다
  function recPageText(guide, labId, rec) {
    const n = guide.notices, box = n && n.recPageLab;
    const own = box && typeof box === 'object' && Object.prototype.hasOwnProperty.call(box, labId) ? box[labId] : null;
    if (typeof own === 'string' && own) return recPageLineLab(own, rec);
    const base = n && Object.prototype.hasOwnProperty.call(n, 'recPage') ? n.recPage : '';
    return recPageLine(typeof base === 'string' ? base : '', rec);
  }

  // 길잡이 데이터의 { 랩: { 페이지: 값 } } 꼴 칸에서 그 페이지의 값을 읽는다. 페이지 id 가 프로토타입의 이름이어도 제 칸만 본다. 없으면 undefined 다
  function pageValue(box, labId, pageId) {
    const own = (o, k) => !!o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);
    const lab = own(box, labId) ? box[labId] : null;
    return own(lab, pageId) ? lab[pageId] : undefined;
  }

  // 페이지 맨 위 줄(recPageLine)이 쓸 기록 파일의 값 { at, lab }. recPart 에 적힌 번호(없으면 0)의 rec.parts 값이다.
  // rec 은 window.LabRec 이다. parts 가 없는 기록이면 0번만 rec 의 at, lab 이다. 그 번호의 파일이 없거나 번호가 틀렸으면 null 이다
  function recPart(guide, labId, pageId, rec) {
    if (!rec || typeof rec !== 'object') return null;
    const v = pageValue(guide.recPart, labId, pageId);
    const n = v === undefined ? 0 : v;
    if (!Number.isInteger(n) || n < 0) return null;
    if (!Array.isArray(rec.parts)) return n === 0 ? { at: rec.at, lab: rec.lab } : null;
    const p = rec.parts[n];
    return p && typeof p === 'object' ? { at: p.at, lab: p.lab } : null;
  }

  // 기록한 순서를 알리는 줄(notices.recOrder)을 그릴 페이지인지. 장면이 있는 페이지를 적은 scenePages 에 있으면 참이다.
  // 어느 기록 파일을 쓰는지(recPart)와는 상관없다. 그 줄은 맨 위 줄 다음에만 그리므로 맨 위 줄을 그렸는지는 그리는 쪽이 본다
  function recOrderPage(guide, labId, pageId) {
    const pages = guide.scenePages && Object.prototype.hasOwnProperty.call(guide.scenePages, labId) ? guide.scenePages[labId] : null;
    return Array.isArray(pages) && pages.indexOf(pageId) >= 0;
  }

  // 순서 안내 줄 끝에 「누르기 전으로 되돌리기」 단추를 그릴지. 순서 안내 줄을 그리는 페이지이고 단추 글(notices.recReset)이 있을 때만 참이다
  function recResetShown(guide, labId, pageId) {
    const n = guide.notices;
    const t = n && Object.prototype.hasOwnProperty.call(n, 'recReset') ? n.recReset : '';
    return recOrderPage(guide, labId, pageId) && typeof t === 'string' && t !== '';
  }

  // 블로그 판에서 없앤 조작부(offOrigin)의 선택자 목록. 비지 않은 글자만 남긴 사본이고 없으면 빈 배열이다
  function originControls(guide, labId, pageId) {
    const list = pageValue(guide.offOrigin, labId, pageId);
    return Array.isArray(list) ? list.filter((s) => typeof s === 'string' && s !== '') : [];
  }

  // 기록 재생 카드의 결과 아래 안내 줄을 지금 보일지 정한다. state 는 cardState 의 답이고 mark 는 결과 칸의 data-lab-rec 값이다.
  // 화면 스크립트는 기록한 값을 다 그렸을 때만 "1"을 달므로, 준비된 기록 재생 카드에 "1"이 달려 있을 때만 참이다.
  function recNoteShown(state, mark) {
    return !!state && state.src === 'rec' && state.ready === true && mark === '1';
  }

  // 카드 밖 결과 칸(API 테스트의 받은 JSON 칸처럼 [data-exp] 카드에 들지 않은 칸)의 안내 줄을 어떻게 할지 정한다.
  // mark 는 칸의 data-lab-rec 값, inCard 는 칸이 카드 안에 있는지, hasLine 은 칸 바로 뒤에 줄이 이미 있는지다.
  // 'add' 는 줄을 더하고 'remove' 는 빼며 '' 는 그대로 둔다. 카드 안의 칸은 recNoteShown 이 카드 상태를 보고 맡으므로 늘 '' 다
  function looseRecNote(mark, inCard, hasLine) {
    if (inCard) return '';
    const show = mark === '1';
    if (show && !hasLine) return 'add';
    if (!show && hasLine) return 'remove';
    return '';
  }

  // 결과 줄에 붙이는 출처 표시. 카드 제목의 표시와 같은 모양이고, 한 페이지에 여러 번 쓰이므로 id 를 붙이지 않는다.
  const BADGES = { sim: ['lab-src-v', '가상 랩'], rec: ['lab-src-r', '기록 재생'] };
  function badge(kind) {
    const b = Object.prototype.hasOwnProperty.call(BADGES, kind) ? BADGES[kind] : null;
    return b ? '<span class="lab-src ' + b[0] + '">' + b[1] + '</span>' : '';
  }

  // 페이지를 열 때는 저장이 됐는데(loadedOk) 지금은 대역이 저장을 그만뒀으면(쓰기 실패, 용량 오류 등) true 다.
  // 열 때부터 막혀 있던 페이지는 그때 이미 저장 안내를 그렸으므로 false 다. info 는 LAB_BACKEND.info() 의 값이다.
  function storageLost(loadedOk, info) {
    return loadedOk === true && !!info && info.storageOk === false;
  }

  return {
    logic: { storageLost: storageLost, read: read, setDone: setDone, setRound: setRound, nextStep: nextStep, firstPage: firstPage, strip: strip, cardState: cardState, coverRound: coverRound, recPageLine: recPageLine, recPageLineLab: recPageLineLab, recPageText: recPageText, recNoteShown: recNoteShown, looseRecNote: looseRecNote,
      recPart: recPart, recOrderPage: recOrderPage, recResetShown: recResetShown, originControls: originControls },
    badge: badge,
  };
});

// ===================================================================
// 그리기 부분 — 회차 띠, 차례, 지금 할 일, 출처 표시, 가상 랩 지금 값, 안내 줄, 없앤 조작부, 표지
//
// 브라우저에서 <html data-lab> 이 있는 페이지에서만 돌고, DOM 이 준비되면
// 스스로 시작한다. 보여 줄 내용의 계산은 위의 logic 에 맡긴다. node 에서
// 불러오면 첫 줄에서 돌아가므로 아무것도 하지 않는다.
// ===================================================================
(function () {
  'use strict';
  if (typeof window === 'undefined' || !window.document || !window.document.documentElement) return;
  const doc = window.document;
  const root = doc.documentElement;
  const labId = root.getAttribute('data-lab');
  if (!labId) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const HTML_NS = 'http://www.w3.org/1999/xhtml';
  const WAIT = '준비 중';
  const RESET_TIP = '보낸 이벤트를 모두 지우고 처음 상태(시청 기록 358건)로 돌아갑니다. 체크한 기록은 남습니다.';

  // 점검용 오류 수는 이 파일을 불러온 때부터 센다
  const checking = /[?&]labcheck=1(?:&|$)/.test(window.location.search);
  let errors = 0;
  if (checking) {
    window.addEventListener('error', () => { errors += 1; });
    window.addEventListener('unhandledrejection', () => { errors += 1; });
  }

  // ---- 도우미 ----------------------------------------------------------
  // 요소를 만든다. text 는 글자이고 나머지는 속성이다. null 과 false 는 건너뛴다.
  function h(tag, attrs, kids) {
    const el = doc.createElement(tag);
    Object.keys(attrs || {}).forEach((k) => {
      const v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') el.textContent = v;
      else el.setAttribute(k, v === true ? '' : String(v));
    });
    (kids || []).forEach((c) => {
      if (c !== null && c !== undefined && c !== false) el.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c);
    });
    return el;
  }

  function svgEl(tag, attrs, text) {
    const el = doc.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach((k) => el.setAttribute(k, String(attrs[k])));
    if (text) el.textContent = text;
    return el;
  }

  const each = (list, fn) => Array.prototype.forEach.call(list, fn);

  // 진행 기록의 단계 키. logic 이 돌려주는 todo 의 key 와 같은 꼴이다.
  function keyOf(lab, stepId) { return lab + ':' + stepId; }

  function findLab(guide, id) { return (guide.labs || []).filter((l) => l.id === id)[0] || null; }

  // 저장소를 고른다. 막혀 있으면 이 페이지 안에서만 쓰는 메모리 저장소를 쓰므로 새로 고치면 체크가 사라진다.
  // 가상 랩 대역이 있는 페이지는 대역이 만들 때 한 번 본 결과(storageOk)를 따르고, 대역이 없는 표지에서만 lab:probe 로 직접 본다.
  // ok 는 저장이 막혔다는 안내(notices.storage)도 쓴다.
  function pickStorage() {
    let s = null;
    try {
      if (window.LAB_BACKEND) {
        if (window.LAB_BACKEND.info().storageOk === true) s = window.localStorage;
      } else {
        const t = window.localStorage;
        t.setItem('lab:probe', '1');
        t.removeItem('lab:probe');
        s = t;
      }
    } catch (e) {
      s = null;
    }
    if (s) return { store: s, ok: true };
    const mem = {};
    return { store: { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } }, ok: false };
  }

  function refocus(scope, key) {
    const el = Array.prototype.filter.call(scope.querySelectorAll('input[data-key]'), (x) => x.getAttribute('data-key') === key)[0];
    if (el) el.focus({ preventScroll: true });
  }

  // 다시 그리면 초점이 있던 요소가 지워져 초점이 문서 맨 위로 간다. 그 요소의 id 를 기억했다가 새로 그린 같은 id 의 요소에 돌려준다.
  // 초점이 다시 그리지 않은 곳에 있었으면 그대로 두므로 아무것도 하지 않는다.
  function keepFocus(draw) {
    const was = doc.activeElement;
    const id = was && was !== doc.body ? was.id : '';
    draw();
    const now = doc.activeElement;
    if (!id || (now && now !== doc.body)) return;
    const el = doc.getElementById(id);
    if (el) el.focus({ preventScroll: true });
  }

  // ---- 안내 줄 -----------------------------------------------------------
  // 길잡이 데이터의 notices 에 글이 있는 칸만 그린다. 칸이 없거나 빈 문자열이면 그리지 않는다.
  function noticeText(guide, name) {
    const n = guide.notices;
    const t = n && Object.prototype.hasOwnProperty.call(n, name) ? n[name] : '';
    return typeof t === 'string' ? t : '';
  }

  // 되돌리기 단추의 title. notices.recResetTipLab 에 그 랩의 글이 있으면 그것이고, 없으면 notices.recResetTip 이다
  function resetTipText(guide, labId) {
    const box = guide.notices && guide.notices.recResetTipLab;
    const own = box && typeof box === 'object' && Object.prototype.hasOwnProperty.call(box, labId) ? box[labId] : null;
    return typeof own === 'string' && own ? own : noticeText(guide, 'recResetTip');
  }

  function noteEl(name, text) {
    return h('div', { class: 'lab-note', role: 'status', 'data-notice': name, text: text });
  }

  // 안내 한 줄을 만든다. 놓을 자리는 부르는 쪽이 정한다. 같은 칸의 줄은 한 페이지에 한 번만 그리므로 이미 있으면 null 이다.
  function noticeLine(guide, name) {
    const text = noticeText(guide, name);
    if (!text || doc.querySelector('.lab-note[data-notice="' + name + '"]')) return null;
    return noteEl(name, text);
  }

  // 기록 재생 카드의 결과 칸 바로 아래에 notices.rec 의 글을 한 줄 둔다. 화면 스크립트가 기록한 값을 그린 결과 칸에 data-lab-rec="1"을
  // 달고 다른 글을 그릴 때 떼므로, 틀은 그 표시를 지켜보며 logic.recNoteShown 이 참인 동안만 줄을 두고 거짓이 되면 뺀다.
  // 줄은 카드마다 많아야 하나이고, 가상 랩 카드는 recNoteShown 이 늘 거짓이라 줄이 생기지 않는다. 결과 칸을 innerHTML 로
  // 다시 써도 남도록 줄은 칸 안이 아니라 칸 뒤에 둔다.
  function markRecResults(guide, logic, main) {
    const text = noticeText(guide, 'rec');
    if (!text) return;
    each(main.querySelectorAll('[data-exp]'), (card) => {
      const e = logic.cardState(guide, labId, card.getAttribute('data-exp'));
      const res = card.querySelector('.res');
      if (!res) return;
      const sync = () => {
        const line = card.querySelector('.lab-note[data-notice="rec"]');
        const show = logic.recNoteShown(e, res.getAttribute('data-lab-rec'));
        if (show && !line) res.parentNode.insertBefore(noteEl('rec', text), res.nextSibling);
        else if (!show && line) line.parentNode.removeChild(line);
      };
      sync();
      if (window.MutationObserver) new window.MutationObserver(sync).observe(res, { attributes: true, attributeFilter: ['data-lab-rec'] });
    });
  }

  // 카드 밖의 결과 칸(API 테스트의 받은 JSON 칸 같은 것)에도 기록한 값이 그려진 동안 바로 아래에 같은 notices.rec 줄을 둔다.
  // 본문 전체에서 data-lab-rec 이 달리고 떼이는 것과 새로 들어오는 칸을 지켜보므로, 틀과 화면 스크립트 가운데 어느 쪽이 먼저 돌아도 되고
  // 나중에 그려지는 칸에도 된다. 판정은 logic.looseRecNote 가 하고, 카드 안의 칸은 markRecResults 가 맡으므로 건드리지 않는다
  function markLooseRecResults(guide, logic, main) {
    const text = noticeText(guide, 'rec');
    if (!text) return;
    const lineAfter = (box) => {
      const n = box.nextElementSibling;
      return n && n.classList.contains('lab-note') && n.getAttribute('data-notice') === 'rec' ? n : null;
    };
    const sync = (box) => {
      if (!box.parentNode || !box.closest) return;
      const line = lineAfter(box);
      const act = logic.looseRecNote(box.getAttribute('data-lab-rec'), !!box.closest('[data-exp]'), !!line);
      if (act === 'add') box.parentNode.insertBefore(noteEl('rec', text), box.nextSibling);
      else if (act === 'remove') line.parentNode.removeChild(line);
    };
    const sweep = (node) => {
      if (!node.querySelectorAll) return;
      if (node.hasAttribute('data-lab-rec')) sync(node);
      each(node.querySelectorAll('[data-lab-rec]'), sync);
    };
    sweep(main);
    if (window.MutationObserver) {
      new window.MutationObserver((recs) => recs.forEach((r) => {
        if (r.type === 'attributes') sync(r.target);
        else each(r.addedNodes, sweep);
      })).observe(main, { attributes: true, attributeFilter: ['data-lab-rec'], childList: true, subtree: true });
    }
  }

  // 지금 페이지가 recPages 에 있으면 본문 맨 위에 기록한 날과 그때 랩에 쌓여 있던 양을 채운 notices.recPage 줄을 한 번 그린다.
  // 날과 양은 recPart 가 고른 기록 파일(LabRec.parts 의 그 번호)의 값이다. 「지금 할 일」은 이 줄보다 나중에 본문 맨 앞에 들어가므로
  // 이 줄은 그 아래에 놓인다. 채운 글이 비면 그리지 않는다. 장면이 있는 페이지(scenePages, logic.recOrderPage)는
  // 이 줄 바로 다음에 notices.recOrder 줄을 같은 모양으로 둔다. recOrder 글이 비었거나 맨 위 줄을 그리지 않았으면 그리지 않는다
  function drawRecPage(guide, logic, main, pageId) {
    const box = guide.recPages && Object.prototype.hasOwnProperty.call(guide.recPages, labId) ? guide.recPages[labId] : null;
    if (!Array.isArray(box) || box.indexOf(pageId) < 0 || main.querySelector('.lab-note[data-notice="recPage"]')) return;
    const text = logic.recPageText(guide, labId, logic.recPart(guide, labId, pageId, window.LabRec));
    if (!text) return;
    const line = noteEl('recPage', text);
    main.insertBefore(line, main.firstChild);
    const order = logic.recOrderPage(guide, labId, pageId) ? noticeText(guide, 'recOrder') : '';
    if (!order) return;
    const orderLine = noteEl('recOrder', order);
    main.insertBefore(orderLine, line.nextSibling);
    // 글 끝에 장면만 되돌리는 단추를 둔다. 가상 랩과 체크한 기록은 건드리지 않고 장면을 지운 뒤 새로 고친다
    const label = noticeText(guide, 'recReset');
    if (!logic.recResetShown(guide, labId, pageId) || !window.LAB_BACKEND || typeof window.LAB_BACKEND.resetScenes !== 'function') return;
    const btn = h('button', { type: 'button', class: 'lab-btn lab-btn-s', text: label });
    const tip = resetTipText(guide, labId);
    if (tip) btn.setAttribute('title', tip);
    btn.addEventListener('click', () => {
      try { window.LAB_BACKEND.resetScenes(); } catch (e) { /* 저장이 막혀 있으면 메모리의 장면은 새로 고치면 처음이 된다 */ }
      window.location.reload();
    });
    orderLine.appendChild(btn);
  }

  // ---- 준비 안 된 페이지로 가는 링크 -----------------------------------
  // href 를 data-href 로 옮겨서 마우스로도 키보드로도 이동하지 않게 한다.
  function offLink(a) {
    if (a.hasAttribute('href')) {
      a.setAttribute('data-href', a.getAttribute('href'));
      a.removeAttribute('href');
    }
    a.setAttribute('role', 'link');
    a.setAttribute('aria-disabled', 'true');
    a.setAttribute('title', WAIT);
    a.classList.add('lab-off');
    return a;
  }

  // 같은 사이트 링크의 파일 이름. 다른 사이트이거나 읽을 수 없는 주소는 null 이다.
  function fileOf(href) {
    try {
      const u = new URL(href, window.location.href);
      return u.origin === window.location.origin ? u.pathname.split('/').pop() : null;
    } catch (e) {
      return null;
    }
  }

  // 본문에서 준비 안 된 페이지로 가는 링크를 끈다. 나중에 그려지는 링크도 끈다.
  // title 은 터치 화면에서 보이지 않으므로 링크 뒤에 「준비 중」을 글자로도 붙인다. 그림(SVG) 안의 링크는 HTML 글자를 넣을 수 없어 흐림과 title 만 둔다.
  function watchLinks(guide, main) {
    const off = {};
    (guide.labs || []).forEach((l) => Object.keys(l.pages || {}).forEach((id) => {
      if (!l.pages[id].ready) off[l.pages[id].file] = true;
    }));
    const sweep = (node) => {
      if (!node.querySelectorAll) return;
      const list = node.matches('a[href]') ? [node] : [];
      list.concat(Array.prototype.slice.call(node.querySelectorAll('a[href]'))).forEach((a) => {
        const file = fileOf(a.getAttribute('href'));
        if (!file || !off[file]) return;
        offLink(a);
        if (a.namespaceURI === HTML_NS && a.parentNode) a.parentNode.insertBefore(h('span', { class: 'lab-src lab-src-w lab-off-t', text: WAIT }), a.nextSibling);
      });
    };
    sweep(main);
    if (window.MutationObserver) {
      new window.MutationObserver((recs) => recs.forEach((r) => each(r.addedNodes, sweep))).observe(main, { childList: true, subtree: true });
    }
  }

  // ---- 실험 카드의 출처 표시 -------------------------------------------
  // 카드마다 「가상 랩」 또는 「기록 재생」을 붙이고, 준비 안 된 카드는 「준비 중」을 붙여 단추와 입력을 끈다.
  // 판정은 logic.cardState 가 한다. 길잡이 데이터에 없는 카드는 출처 표시 없이 「준비 중」만 붙여 끈다.
  // 표시는 제목 안 맨 앞에 넣고 화면 낭독기에서 숨기지 않으므로 낭독기는 제목과 함께 읽는다.
  function markExps(guide, logic, main) {
    each(main.querySelectorAll('[data-exp]'), (card) => {
      const e = logic.cardState(guide, labId, card.getAttribute('data-exp'));
      const rec = e.src === 'rec';
      const tags = h('span', { class: 'lab-srcs' }, [
        e.src ? h('span', { class: 'lab-src lab-src-' + (rec ? 'r' : 'v'), text: rec ? '기록 재생' : '가상 랩' }) : null,
        e.ready ? null : h('span', { class: 'lab-src lab-src-w', text: WAIT }),
      ]);
      const at = card.querySelector('.exp-t, h3, h4') || card;
      at.insertBefore(tags, at.firstChild);
      if (!e.ready) holdCard(card);
    });
  }

  // 조작부 하나를 끈다. 누를 수 없게 하고 「준비 중」을 단다. 흐림은 :disabled 에 걸리는 CSS 규칙이 맡는다.
  function holdControl(el) {
    if ('disabled' in el) el.disabled = true;
    el.setAttribute('aria-disabled', 'true');
    el.setAttribute('title', WAIT);
  }

  function holdCard(card) {
    card.classList.add('lab-wait');
    each(card.querySelectorAll('button, input, select, textarea'), (el) => holdControl(el));
    card.addEventListener('click', (ev) => {
      if (ev.target.closest && ev.target.closest('button, input, select, textarea')) {
        ev.preventDefault();
        ev.stopPropagation();
      }
    }, true);
  }

  // ---- 준비 안 된 조작부 ------------------------------------------------
  // 길잡이 데이터의 hold 에 적힌 조작부를 끈다. 실험 카드 밖에 있어 카드의 「준비 중」 처리가 닿지 않는 것이다.
  // 페이지 스크립트가 1초마다 그 조작부의 글자와 클래스를 다시 써도 남도록 표시는 disabled 와 속성으로만 한다.
  function holdPage(page, main) {
    const list = (page && page.hold) || [];
    list.forEach((sel) => {
      let el = null;
      try { el = main.querySelector(sel); } catch (e) { el = null; }
      if (!el) return;
      holdControl(el);
      el.setAttribute('data-lab-hold', '');
    });
    if (!list.length) return;
    main.addEventListener('click', (ev) => {
      if (ev.target.closest && ev.target.closest('[data-lab-hold]')) {
        ev.preventDefault();
        ev.stopPropagation();
      }
    }, true);
  }

  // ---- 블로그 판에서 없앤 조작부 ----------------------------------------
  // 길잡이 데이터의 offOrigin 에 적힌 조작부를 hold 와 같은 방식(disabled 와 속성)으로 끄고, 바로 뒤에 notices.originOnly 글을
  // 「준비 중」 표시와 같은 계열의 작은 줄로 붙인다. 준비 중인 것이 아니므로 title 에 「준비 중」을 달지 않는다.
  // 글이 비어 있으면 끄기만 하고 줄은 그리지 않는다. 빈 표시 상자가 남지 않게 하려는 것이다
  function offOriginPage(guide, logic, main, pageId) {
    const list = logic.originControls(guide, labId, pageId);
    if (!list.length) return;
    const text = noticeText(guide, 'originOnly');
    list.forEach((sel) => {
      let el = null;
      try { el = main.querySelector(sel); } catch (e) { el = null; }
      if (!el) return;
      if ('disabled' in el) el.disabled = true;
      el.setAttribute('aria-disabled', 'true');
      el.setAttribute('data-lab-origin', '');
      if (text && el.parentNode) el.parentNode.insertBefore(h('span', { class: 'lab-src lab-src-o', 'data-notice': 'originOnly', text: text }), el.nextSibling);
    });
    main.addEventListener('click', (ev) => {
      if (ev.target.closest && ev.target.closest('[data-lab-origin]')) {
        ev.preventDefault();
        ev.stopPropagation();
      }
    }, true);
  }

  // ---- 「가상 랩 지금 값」 띠 ------------------------------------------
  // 본문 첫 제목과 그 바로 뒤 문단들 다음에 넣는다. 제목이 없으면 본문 맨 위에 넣는다.
  function placeAfterIntro(main, el) {
    const head = main.querySelector('h1, h2');
    if (!head) {
      main.insertBefore(el, main.firstChild);
      return;
    }
    let at = head;
    while (at.nextElementSibling && at.nextElementSibling.tagName === 'P') at = at.nextElementSibling;
    at.parentNode.insertBefore(el, at.nextSibling);
  }

  // 1초마다 /state 를 읽어 Kafka 끝 오프셋 합계, lag, 처리기 상태, 시청 기록 수를 보인다.
  // 가상 랩 백엔드(window.LAB_BACKEND)가 없으면 띠를 그리지 않고 /state 도 읽지 않는다. 그때 부르는 /state 는 실제 서버로 나가기 때문이다.
  // 탭이 가려진 동안은 읽지 않고, 다시 보이면 바로 한 번 읽는다.
  // storageOk 는 페이지를 열 때 저장이 됐는지다. 되돌리기의 실패 안내를 낼지 정하는 데 쓴다.
  function drawLive(guide, main, storageOk) {
    if (!window.LAB_BACKEND) return;
    const val = {};
    const cell = (name, label) => {
      val[name] = h('b', { class: 'lab-vs-v' });
      return h('div', null, [h('span', { class: 'lab-vs-k', text: label }), val[name]]);
    };
    const reset = h('button', { type: 'button', class: 'lab-btn', title: RESET_TIP, text: '처음으로 되돌리기' });
    const band = h('div', { class: 'lab-vs' }, [
      h('div', { class: 'lab-vs-t', text: '가상 랩 지금 값' }),
      cell('end', 'Kafka 끝 오프셋'), cell('lag', 'lag'), cell('proc', '처리기'), cell('pairs', '피처 Redis 시청 기록'),
      h('div', { class: 'lab-vs-r' }, [reset]),
    ]);
    // 되돌린 처음 상태를 저장하지 못하면 새로 고쳐도 옛 상태가 돌아온다. 그 안내 글(notices.resetFailed)이 있으면 새로 고치지 않고 띠 아래에 보인다.
    // 글이 없으면 전처럼 새로 고친다. 저장이 처음부터 막혀 있던 브라우저는 돌아올 옛 상태가 저장돼 있지 않고 새로 고치면 처음 상태가 되므로
    // 실패 안내를 내지 않고 새로 고친다.
    reset.addEventListener('click', () => {
      let saved = false;
      try {
        window.LAB_BACKEND.reset();
        saved = window.LAB_BACKEND.info().storageOk === true;
      } catch (e) {
        saved = false;
      }
      if (!saved && storageOk && noticeText(guide, 'resetFailed')) {
        const line = noticeLine(guide, 'resetFailed');
        if (line) band.parentNode.insertBefore(line, band.nextSibling);
        return;
      }
      window.location.reload();
    });
    placeAfterIntro(main, band);

    const num = (x) => (typeof x === 'number' && isFinite(x) ? x.toLocaleString('ko-KR') : '');
    function show(s) {
      const ok = !!(s && s.kafka && s.processor && s.redis && s.redis.features);
      val.end.textContent = ok ? num(s.kafka.end_total) : '';
      val.lag.textContent = ok ? num(s.kafka.lag_total) : '';
      val.pairs.textContent = ok ? num(s.redis.features.pair_count) : '';
      val.proc.textContent = !ok || !s.processor.alive ? '응답 없음'
        : s.processor.info && s.processor.info.paused === '1' ? '일시정지' : '동작 중';
    }
    let busy = false;
    function tick() {
      if (busy || doc.hidden) return;
      busy = true;
      Promise.resolve().then(() => window.fetch('/state')).then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
        .then((s) => { busy = false; show(s); });
    }
    tick();
    window.setInterval(tick, 1000);
    doc.addEventListener('visibilitychange', () => { if (!doc.hidden) tick(); });
  }

  // ---- 「지금 할 일」 ---------------------------------------------------
  // 본문 맨 위에 둔다. 줄마다 체크 칸, 할 일, 기대 결과다.
  function drawTodo(main, m, onCheck) {
    let box = main.querySelector('.lab-todo');
    if (m.mode !== 'round' || !m.todo.length) {
      if (box) box.remove();
      return;
    }
    if (!box) {
      box = h('div', { class: 'lab-todo' });
      main.insertBefore(box, main.firstChild);
    }
    box.textContent = '';
    m.todo.forEach((t) => {
      const cell = m.cells.filter((c) => keyOf(labId, c.id) === t.key)[0];
      const input = h('input', { type: 'checkbox', class: 'lab-cbx', id: 'lab-todo-' + t.key, 'data-key': t.key });
      input.checked = t.done;
      input.addEventListener('change', () => onCheck(t.key, input.checked));
      box.appendChild(h('div', { class: 'lab-todo-r' }, [
        h('span', { class: 'lab-todo-k', text: (cell ? cell.label + ' ' : '') + '지금 할 일' }),
        h('label', { class: 'lab-todo-cb' }, [input, h('span', { text: t.do })]),
        h('span', { class: 'lab-todo-see', text: '기대 결과: ' + t.see }),
      ]));
    });
  }

  // ---- 회차 띠 ----------------------------------------------------------
  // 띠는 다시 그릴 때마다 새로 만들므로 누를 수 있는 것마다 id 를 붙여 keepFocus 가 초점을 돌려주게 한다.
  function stripBar(lab, page, m, prog, open, onToggle) {
    const btn = h('button', {
      type: 'button', class: 'lab-btn lab-toc-btn' + (open ? ' lab-btn-open' : ''), id: 'lab-toc-btn',
      'aria-expanded': String(open), 'aria-controls': 'lab-toc', text: '차례',
    });
    btn.addEventListener('click', onToggle);
    const kids = [btn, h('span', { class: 'lab-cr' }, page ? [lab.title + ' / ', h('b', { text: page.title })] : [lab.title])];
    if (m.mode === 'round') {
      kids.push(h('span', { class: 'lab-rd', text: m.round.n + '회차 ' + m.round.title }));
      kids.push(h('span', { class: 'lab-sc' }, m.cells.map((c) => {
        // 지금 칸은 위치 표시이고, 끝냈는지는 진행 기록에서 따로 본다
        const now = c.state === 'now';
        const done = c.state === 'done' || prog.done.indexOf(keyOf(labId, c.id)) >= 0;
        const cls = (done ? 'lab-c-done' : '') + (done && now ? ' ' : '') + (now ? 'lab-c-now' : '');
        return h('a', { href: c.href, class: cls || null, id: 'lab-cell-' + c.id, 'aria-current': now ? 'step' : null, text: now ? c.label + ' 지금' : c.label });
      })));
      kids.push(h('span', { class: 'lab-sp' }));
      // 이전과 다음을 요소 하나로 감싼다. 띠가 줄바꿈될 때 둘이 다른 줄로 떨어지지 않고 함께 다음 줄로 간다
      kids.push(h('span', { class: 'lab-nav' }, [
        m.prev ? h('a', { class: 'lab-pv', id: 'lab-prev', href: m.prev.href, text: '← ' + m.prev.step + ' ' + m.prev.label }) : null,
        m.next ? h('a', {
          class: 'lab-btn lab-btn-p', id: 'lab-next', href: m.next.href,
          text: m.next.cover ? '다음 ' + m.next.label + ' →' : '다음 ' + m.next.step + ' ' + m.next.label + ' →',
        }) : null,
      ]));
    } else {
      if (m.index !== null) kids.push(h('span', { class: 'lab-md', text: '차례 순서 ' + m.index + '/' + m.total }));
      kids.push(h('span', { class: 'lab-sp' }));
      kids.push(h('span', { class: 'lab-nav' }, [
        m.prev ? h('a', { class: 'lab-pv', id: 'lab-prev', href: m.prev.href, text: '← ' + m.prev.label }) : null,
        m.next ? h('a', { class: 'lab-btn', id: 'lab-next', href: m.next.href, text: '다음 ' + m.next.label + ' →' }) : null,
        m.back ? h('a', { class: 'lab-bk', id: 'lab-back', href: m.back.href, text: '하던 회차로: ' + m.back.lab + ' ' + m.back.step + ' →' }) : null,
      ]));
    }
    return h('div', { class: 'lab-st' }, kids);
  }

  // ---- 차례 패널 ---------------------------------------------------------
  // 지금 페이지의 절은 본문의 h2 에서 만든다. h2 에 id 가 없으면 그 h2 로 시작하는 section 의 id 를 쓰고, 그것도 없으면 붙인다.
  function sections(main) {
    if (!main) return [];
    return Array.prototype.map.call(main.querySelectorAll('h2'), (h2, i) => {
      let id = h2.id;
      const sec = h2.closest('section[id]');
      if (!id && sec && main.contains(sec) && sec.querySelector('h2') === h2) id = sec.id;
      if (!id) {
        id = 'lab-sec-' + (i + 1);
        h2.id = id;
      }
      const copy = h2.cloneNode(true);
      each(copy.querySelectorAll('.no'), (x) => x.remove());
      return { id: id, text: copy.textContent.replace(/\s+/g, ' ').trim() };
    });
  }

  function pageLink(lab, id, pageId) {
    const p = lab.pages[id];
    if (!p) return null;
    if (!p.ready) return offLink(h('a', { text: p.title }));
    const here = id === pageId;
    return h('a', { href: p.file, class: here ? 'lab-on' : null, 'aria-current': here ? 'page' : null, text: p.title });
  }

  function drawPanel(guide, logic, lab, pageId, main) {
    const labs = h('div', null, [h('h4', { text: '랩' }), h('div', { class: 'lab-sw3' }, guide.labs.map((l) => {
      const here = l.id === lab.id;
      const to = here || !l.ready ? null : logic.firstPage(guide, l.id);
      if (to) return h('a', { class: 'lab-sw-go', href: to.href, text: l.title + ' →' });
      return h('div', { class: here ? 'lab-on' : null }, [l.title, here ? h('small', { text: '지금 랩' }) : !l.ready ? h('small', { text: WAIT }) : null]);
    }))]);
    const groups = (lab.groups || []).map((g) => h('div', null, [h('h4', { text: g[0] })].concat(g[1].map((id) => pageLink(lab, id, pageId)))));
    const secs = h('div', { class: 'lab-tp-sec' }, [h('h4', { text: '이 페이지의 절' })]
      .concat(sections(main).map((s) => h('a', { href: '#' + s.id, text: s.text }))));
    return h('div', { class: 'lab-tp', id: 'lab-toc', hidden: true }, [h('div', { class: 'lab-tp-in' }, [labs].concat(groups, [secs]))]);
  }

  // ---- 랩 페이지 --------------------------------------------------------
  // 열 때는 저장이 됐다가 나중에 쓰기가 실패하면(용량 오류) 대역이 저장을 그만두고 화면에는 표시가 없다.
  // 1초마다 대역의 storageOk 를 보고, false 로 바뀌면 열 때부터 막혀 있던 경우와 같은 자리(띠 바로 아래)에 같은 안내를 한 번 띄운다.
  function watchStorage(guide, logic, host) {
    if (!window.LAB_BACKEND) return;
    let timer = 0;
    timer = window.setInterval(() => {
      let info = null;
      try { info = window.LAB_BACKEND.info(); } catch (e) { info = null; }
      if (!logic.storageLost(true, info)) return;
      window.clearInterval(timer);
      const line = noticeLine(guide, 'storage');
      if (line) host.parentNode.insertBefore(h('div', { class: 'lab-notes' }, [line]), host.nextSibling);
    }, 1000);
  }

  // 다시 그리는 함수를 돌려준다. 띠를 그리지 않는 페이지면 null 이다. storageOk 가 false 이면 띠 아래에 저장 안내를 둔다.
  function drawLab(guide, logic, store, storageOk) {
    const lab = findLab(guide, labId);
    const pageId = root.getAttribute('data-lab-page');
    const page = lab && lab.pages ? lab.pages[pageId] || null : null;
    const main = doc.querySelector('main.lab-doc');
    if (main) {
      watchLinks(guide, main);
      markExps(guide, logic, main);
      markRecResults(guide, logic, main);
      markLooseRecResults(guide, logic, main);
      drawRecPage(guide, logic, main, pageId);
      holdPage(page, main);
      offOriginPage(guide, logic, main, pageId);
      if (page && page.src === 'sim') drawLive(guide, main, storageOk);
    }
    const host = doc.getElementById('lab-strip');
    if (!lab || !host || !logic.strip(guide, labId, pageId, logic.read(store))) return null;

    let open = false;
    const bar = h('div', { class: 'lab-bar' });
    const panel = drawPanel(guide, logic, lab, pageId, main);
    host.classList.add('lab-strip');
    host.appendChild(bar);
    host.appendChild(panel);
    root.classList.add('lab-has-strip');
    // 저장이 막힌 브라우저에서는 체크와 가상 랩 상태가 새로 고치면 사라진다. 띠 밖, 띠 바로 아래에 한 줄 두어 화면에 붙어 따라오지 않게 한다
    const storageLine = storageOk ? null : noticeLine(guide, 'storage');
    if (storageLine) host.parentNode.insertBefore(h('div', { class: 'lab-notes' }, [storageLine]), host.nextSibling);
    else if (storageOk) watchStorage(guide, logic, host);

    function setOpen(on) {
      open = on;
      panel.hidden = !on;
      root.classList.toggle('lab-toc-open', on);
      const b = bar.querySelector('.lab-toc-btn');
      if (b) {
        b.setAttribute('aria-expanded', String(on));
        b.classList.toggle('lab-btn-open', on);
      }
    }
    // 띠 높이를 읽어 본문 닻의 여백과 차례 패널의 최대 높이에 쓴다. 열린 패널은 빼고 띠만 읽는다.
    function measure() { root.style.setProperty('--lab-strip-h', (bar.offsetHeight + 8) + 'px'); }

    // 「차례」로 열면 초점을 패널의 첫 페이지 링크로 옮긴다. 다른 랩으로 가는 링크(lab-sw-go)는 건너뛰고, 그것뿐이면 그 링크로 간다. 닫을 때 단추로 돌려주는 것은 Esc 처리가 한다
    function toggle() {
      setOpen(!open);
      if (!open) return;
      const links = Array.prototype.slice.call(panel.querySelectorAll('a[href]'));
      const first = links.filter((a) => !a.classList.contains('lab-sw-go'))[0] || links[0];
      if (first) first.focus({ preventScroll: true });
    }

    function render(focusKey) {
      const prog = logic.read(store);
      const m = logic.strip(guide, labId, pageId, prog, window.location.hash);
      if (!m) return;
      keepFocus(() => {
        bar.textContent = '';
        bar.appendChild(stripBar(lab, page, m, prog, open, toggle));
        if (main) {
          drawTodo(main, m, (key, on) => {
            logic.setDone(store, key, on);
            render(key);
          });
        }
      });
      if (main && focusKey) refocus(main, focusKey);
      measure();
    }

    doc.addEventListener('click', (e) => { if (open && !host.contains(e.target)) setOpen(false); });
    doc.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !open) return;
      setOpen(false);
      const b = bar.querySelector('.lab-toc-btn');
      if (b) b.focus();
    });
    panel.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"]')) setOpen(false); });
    // 글꼴이 늦게 바뀌거나 폭이 바뀌어 띠가 다시 줄바꿈되면 높이를 다시 읽는다
    if (window.ResizeObserver) new window.ResizeObserver(measure).observe(bar);
    else {
      window.addEventListener('resize', measure);
      if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(measure);
    }
    render();
    return () => render();
  }

  // 그린 부품이 본문을 아래로 밀었으므로 주소의 닻으로 다시 맞춘다. 새로 고침과 뒤로 가기는 브라우저가 되살린 위치를 그대로 둔다.
  // 이동은 애니메이션 없이 한다. 애니메이션은 출발할 때의 목표로 가므로 글꼴이 늦게 들어와 위쪽이 커지면 목표보다 위에서 멈춘다.
  // 처음 3초 동안은 글꼴, load, 문서 높이가 바뀔 때마다 다시 맞추고, 읽는 사람이 움직이거나 주소의 닻이 바뀌면 바로 그만둔다.
  function jumpToHash() {
    let id = window.location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch (e) { /* 풀 수 없으면 그대로 쓴다 */ }
    if (!id) return;
    const nav = window.performance && window.performance.getEntriesByType ? window.performance.getEntriesByType('navigation')[0] : null;
    if (nav && (nav.type === 'reload' || nav.type === 'back_forward')) return;
    const t = doc.getElementById(id);
    if (!t) return;
    const go = () => t.scrollIntoView({ behavior: 'instant', block: 'start' });
    go();

    const moves = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    let on = true;
    let ro = null;
    let timer = 0;
    const again = () => { if (on) go(); };
    function stop() {
      if (!on) return;
      on = false;
      window.clearTimeout(timer);
      if (ro) ro.disconnect();
      moves.forEach((n) => window.removeEventListener(n, stop, true));
      window.removeEventListener('hashchange', stop);
      window.removeEventListener('load', again);
    }
    moves.forEach((n) => window.addEventListener(n, stop, { capture: true, passive: true }));
    window.addEventListener('hashchange', stop);
    window.addEventListener('load', again);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(again);
    if (window.ResizeObserver) {
      ro = new window.ResizeObserver(again);
      ro.observe(doc.documentElement);
    }
    timer = window.setTimeout(stop, 3000);
  }

  // ---- 표지 --------------------------------------------------------------
  // 지도: 준비된 페이지로 가는 상자만 링크로 감싸고, 준비 안 된 랩 줄에는 「준비 중」을 단다.
  function linkMap(guide) {
    each(doc.querySelectorAll('.lab-map [data-go]'), (g) => {
      const m = /^([^/]+)\/([^#]+)(#.*)?$/.exec(g.getAttribute('data-go')) || [];
      const lab = m[1] ? findLab(guide, m[1]) : null;
      const p = lab && lab.pages ? lab.pages[m[2]] : null;
      if (!p || !p.ready) return;
      const a = doc.createElementNS(SVG_NS, 'a');
      a.setAttribute('href', p.file + (m[3] || ''));
      g.parentNode.insertBefore(a, g);
      a.appendChild(g);
    });
    each(doc.querySelectorAll('.lab-map .lab-lane[data-lab]'), (g) => {
      const lab = findLab(guide, g.getAttribute('data-lab'));
      if (!lab || lab.ready) return;
      const y = Number(g.getAttribute('data-y')) || 0;
      g.appendChild(svgEl('rect', { class: 's-w', x: 14, y: y + 9, width: 58, height: 20 }));
      g.appendChild(svgEl('text', { class: 's-wt', x: 43, y: y + 23, 'text-anchor': 'middle' }, WAIT));
    });
  }

  // 회차 길잡이: 회차 탭, 단계마다 할 일과 기대 결과와 「가기」, 체크. 다시 그리는 함수를 돌려준다.
  // 회차 탭은 보일 회차(shown)만 바꾸고 하던 회차는 저장하지 않는다. 하던 회차는 단계의 「가기」를 누를 때 저장한다.
  // storageOk 가 false 이면 길잡이 상자 바로 위에 랩 페이지와 같은 저장 안내(notices.storage)를 둔다.
  function drawGuide(guide, logic, store, storageOk) {
    const box = doc.getElementById('lab-gd');
    // 회차가 열린 랩이 둘 이상이면 회차 탭 위에 랩 탭을 둔다. 처음 보이는 랩은 목록의 첫 랩이다
    const open = (guide.labs || []).filter((l) => l.ready && l.rounds && l.rounds.length);
    const want = /[?&]lab=([a-z0-9-]+)(?:&|$)/.exec(window.location.search);
    let lab = (want && open.filter((l) => l.id === want[1])[0]) || open[0] || (guide.labs || []).filter((l) => l.rounds)[0];
    if (!box || !lab) return null;
    const head = doc.querySelector('.lab-maph small');
    // 머리 글의 랩 이름 바꾸기는 labs.html 의 그 문장에 첫 랩의 이름이 들어 있어야 맞게 동작한다
    const headText = head ? head.textContent : '';
    let shown = null;
    const storageLine = storageOk ? null : noticeLine(guide, 'storage');
    if (storageLine) box.parentNode.insertBefore(storageLine, box);

    // 고른 랩을 주소의 lab 값에 적어 새로 고쳐도 그 탭이 열리게 한다. 첫 랩이면 값을 뺀다. 다른 값과 # 뒤는 그대로 두고 기록은 늘리지 않는다
    function rememberLab(id) {
      const hist = window.history;
      if (!hist || typeof hist.replaceState !== 'function') return;
      try {
        const loc = window.location;
        const rest = String(loc.search || '').replace(/^\?/, '').split('&').filter((x) => x && !/^lab=/.test(x));
        if (id !== open[0].id) rest.push('lab=' + id);
        hist.replaceState(hist.state, '', loc.pathname + (rest.length ? '?' + rest.join('&') : '') + (loc.hash || ''));
      } catch (e) { /* 주소를 못 바꿔도 탭은 열린다 */ }
    }

    function render(focusKey) {
      const prog = logic.read(store);
      const next = logic.nextStep(guide, lab.id, prog);
      shown = logic.coverRound(guide, lab.id, prog, shown);
      const cur = lab.rounds.filter((r) => r.ready && r.n === shown)[0] || null;
      const isDone = (s) => prog.done.indexOf(keyOf(lab.id, s.id)) >= 0;

      if (head && open.length > 1) head.textContent = headText.split(open[0].title).join(lab.title);
      const labTabs = open.length > 1 ? h('div', { class: 'lab-lt' }, open.map((l) => {
        const b = h('button', { type: 'button', class: l === lab ? 'lab-on' : null, id: 'lab-lt-' + l.id, 'aria-pressed': String(l === lab), text: l.title });
        b.addEventListener('click', () => {
          lab = l;
          shown = null;
          rememberLab(l.id);
          render();
        });
        return b;
      })) : null;
      const tabs = h('div', { class: 'lab-rt' }, lab.rounds.map((r) => {
        const total = r.ready ? r.steps.length : r.count;
        const done = r.ready ? r.steps.filter(isDone).length : 0;
        const b = h('button', {
          type: 'button', class: r.n === shown ? 'lab-on' : null, id: 'lab-rt-' + r.n,
          'aria-pressed': r.ready ? String(r.n === shown) : null, disabled: !r.ready,
        }, [r.n + '회차 ' + r.title, ' ', h('span', { class: 'lab-rt-c', text: done + '/' + total }), r.ready ? null : ' ', r.ready ? null : h('span', { class: 'lab-src lab-src-w', text: WAIT })]);
        if (r.ready) {
          b.addEventListener('click', () => {
            shown = r.n;
            render();
          });
        }
        return b;
      }));

      const rows = (cur ? cur.steps : []).map((s, i) => {
        const label = cur.n + '-' + (i + 1);
        const key = keyOf(lab.id, s.id);
        const done = isDone(s);
        const cb = h('input', { type: 'checkbox', class: 'lab-cbx', id: 'lab-gd-' + key, 'data-key': key, 'aria-label': label + ' ' + s.do });
        cb.checked = done;
        cb.addEventListener('change', () => {
          logic.setDone(store, key, cb.checked);
          render(key);
        });
        const go = h('a', { class: 'lab-go', id: 'lab-go-' + key, href: s.href, text: '가기' });
        const page = lab.pages[s.page];
        if (page && !page.ready) offLink(go);
        else go.addEventListener('click', () => logic.setRound(store, lab.id, cur.n));
        const isNext = next && next.round === cur.n && next.id === s.id;
        return h('div', { class: 'lab-gr' + (done ? ' lab-gr-done' : '') }, [
          cb, h('span', { class: 'lab-gr-n', text: label }),
          h('div', null, [h('b', { text: s.do }), isNext ? h('span', { class: 'lab-nx', text: '다음 할 일' }) : null, h('small', { text: '기대 결과: ' + s.see })]),
          go,
        ]);
      });

      keepFocus(() => {
        box.textContent = '';
        if (labTabs) box.appendChild(labTabs);
        box.appendChild(tabs);
        rows.forEach((r) => box.appendChild(r));
      });
      if (focusKey) refocus(box, focusKey);
    }

    render();
    return () => render();
  }

  // ---- 점검용 ------------------------------------------------------------
  // 주소에 labcheck=1 이 있으면 4초 뒤 처리하지 못한 경로와 스크립트 오류 수를 <html> 에 적는다.
  function writeCheck() {
    let unhandled = '';
    try {
      if (window.LAB_BACKEND) unhandled = window.LAB_BACKEND.info().unhandled.join(',');
    } catch (e) {
      unhandled = '';
    }
    root.setAttribute('data-lab-unhandled', unhandled);
    root.setAttribute('data-lab-errors', String(errors));
  }

  function start() {
    if (checking) window.setTimeout(writeCheck, 4000);
    const guide = window.LabGuide;
    const logic = window.LabShell && window.LabShell.logic;
    if (!guide || !logic) return;
    const picked = pickStorage();
    const store = picked.store;
    const cover = labId === 'cover';
    let refresh = null;
    if (cover) {
      linkMap(guide);
      refresh = drawGuide(guide, logic, store, picked.ok);
    } else {
      refresh = drawLab(guide, logic, store, picked.ok);
      jumpToHash();
    }
    if (!refresh) return;
    // 뒤로 가기로 돌아오거나 다른 탭에서 체크하고 돌아오면 진행 기록을 다시 읽는다
    window.addEventListener('pageshow', (e) => { if (e.persisted) refresh(); });
    doc.addEventListener('visibilitychange', () => { if (doc.visibilityState === 'visible') refresh(); });
    // 랩 페이지는 주소의 닻만 바뀌어도(띠의 「다음」, 같은 페이지의 다른 단계로 가는 링크) 띠의 지금 칸을 다시 고른다
    if (!cover) window.addEventListener('hashchange', () => refresh());
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start);
  else start();
})();
