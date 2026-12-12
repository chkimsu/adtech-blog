#!/usr/bin/env node
// 랩 길잡이 데이터(js/lab-guide-data.js)와 틀의 계산(js/lab-shell.js 의 logic) 시험. DOM 이 없어도 돈다.
//
//   node scripts/test-lab-shell.js
const G = require('../js/lab-guide-data.js'), L = require('../js/lab-shell.js').logic;

let pass = 0, fail = 0;
function eq(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  ok ? pass++ : fail++;
  console.log(`   ${ok ? '✓' : '✗'} ${name}${ok ? '' : `\n       기대 ${JSON.stringify(want)}\n       실제 ${JSON.stringify(got)}`}`);
}
const S = require('../js/lab-sim-pipeline.js');
const B = require('../js/lab-backend.js'), SEED = require('../js/lab-seed-pipeline.js');
const store = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; }, m }; };

const P = G.labs[0];
eq('페이지 25개가 차례에 한 번씩', P.groups.flatMap((g) => g[1]).sort(), Object.keys(P.pages).sort());
eq('준비된 페이지 17개', Object.keys(P.pages).filter((k) => P.pages[k].ready).sort(), ['bypass', 'concepts', 'console', 'depth', 'easy', 'experiments', 'glossary', 'index', 'inspect', 'interview', 'latency', 'logs', 'monitor', 'platform', 'redis', 'system-design', 'trace']);
eq('API 테스트는 가상 랩 페이지이고 꺼 두는 조작부가 없다', [P.pages.console.ready, P.pages.console.src, P.pages.console.hold], [true, 'sim', []]);
eq('지연 분석은 기록 재생 페이지이고 꺼 두는 조작부가 없다', [P.pages.latency.ready, P.pages.latency.src, P.pages.latency.hold], [true, 'rec', []]);
eq('모니터링은 기록 재생 페이지이고 꺼 두는 조작부가 없다', [P.pages.monitor.ready, P.pages.monitor.src, P.pages.monitor.hold], [true, 'rec', []]);
eq('지연 분석의 카드 넷은 기록 재생이고 준비됨', ['lat_budget', 'lat_ladder', 'lat_serial', 'lat_workers'].map((k) => L.cardState(G, 'pipeline', k)),
  [0, 1, 2, 3].map(() => ({ src: 'rec', ready: true })));
eq('지연 분석의 카드는 실험 목록에 들지 않는다', ['lat_budget', 'lat_ladder', 'lat_serial', 'lat_workers'].filter((k) => k in G.exps.pipeline), []);
eq('1회차 단계', P.rounds[0].steps.map((s) => [s.id, s.page]), [['1a', 'index'], ['1b', 'trace'], ['1c', 'experiments'], ['1d', 'index'], ['1e', 'index'], ['1f', 'glossary']]);
eq('회차별 단계 수', P.rounds.map((r) => r.ready ? r.steps.length : r.count), [6, 7, 11, 7, 13]);
eq('실험 20개', [Object.keys(G.exps.pipeline).length, Object.keys(G.exps.pipeline).filter((k) => G.exps.pipeline[k].src === 'rec').sort()], [20, ['batch', 'bulkhead', 'coalesce', 'redis_split']]);
const expKeys = Object.keys(G.exps.pipeline);
eq('실험 20개가 모두 준비됨, 가상 랩 16과 기록 재생 4', [expKeys.filter((k) => L.cardState(G, 'pipeline', k).ready).length,
  expKeys.filter((k) => L.cardState(G, 'pipeline', k).src === 'sim').length, expKeys.filter((k) => L.cardState(G, 'pipeline', k).src === 'rec').length], [20, 16, 4]);
eq('길잡이에 있는 카드의 출처와 준비', L.cardState(G, 'pipeline', 'sample'), { src: 'sim', ready: true });
eq('기록 재생 카드의 출처와 준비', L.cardState(G, 'pipeline', 'coalesce'), { src: 'rec', ready: true });
eq('길잡이에 없는 카드는 준비 중', L.cardState(G, 'pipeline', 'no_such'), { src: null, ready: false });
eq('개요에서 꺼 두는 조작부가 없다', P.pages.index.hold, []);
eq('기록 안내 줄을 붙이는 페이지는 실험, API 테스트, 지연 분석, 모니터링', (G.recPages || {}).pipeline, ['experiments', 'console', 'latency', 'monitor']);
const nt = G.notices || {};
eq('안내 칸 일곱에 글이 있다', ['storage', 'resetFailed', 'rec', 'recPage', 'notRecorded', 'recSettings', 'notListed'].map((k) => typeof nt[k] === 'string' && nt[k].length > 0), [true, true, true, true, true, true, true]);
eq('안내 칸은 이 일곱뿐이다', Object.keys(nt).sort(), ['notListed', 'notRecorded', 'rec', 'recPage', 'recSettings', 'resetFailed', 'storage']);
eq('recPage 의 자리 셋이 하나씩 있다', ['{date}', '{kafka}', '{pairs}'].map((t) => (nt.recPage || '').split(t).length - 1), [1, 1, 1]);
eq('준비된 회차는 1, 2, 3회차이고 4, 5회차는 단계 수만 둔다', P.rounds.map((r) => [r.n, r.ready, r.steps ? r.steps.length : r.count]), [[1, true, 6], [2, true, 7], [3, true, 11], [4, false, 7], [5, false, 13]]);
eq('준비된 단계마다 do, see, short, href 가 비어 있지 않다', P.rounds.filter((r) => r.ready).every((r) => r.steps.every((s) => ['do', 'see', 'short', 'href'].every((k) => typeof s[k] === 'string' && s[k].length > 0))), true);
eq('준비된 단계의 page 는 준비된 페이지이고 href 는 그 페이지 파일로 시작한다', P.rounds.filter((r) => r.ready).every((r) => r.steps.every((s) => P.pages[s.page] && P.pages[s.page].ready && s.href.indexOf(P.pages[s.page].file) === 0)), true);
eq('2, 3회차 단계 id 는 2a부터 2g, 3a부터 3k', [P.rounds[1], P.rounds[2]].map((r) => (r.steps || []).map((s) => s.id).join('')), ['2a2b2c2d2e2f2g', '3a3b3c3d3e3f3g3h3i3j3k']);
// API 테스트의 예시 35개를 나눈다. 화면 코드의 PRESETS 는 경로 검사의 readPresets 로 읽고, pending, 엔진의 경로 표(ROUTES),
// 기록 파일에는 경로 검사와 같은 규칙(recFits, 틀의 {x} 는 비지 않은 마디 하나)으로 쿼리를 뗀 경로를 맞춘다.
// pending 에 맞는 예시는 고를 수도 보낼 수도 없다. 그래서 pending 에 줄이 더해져 준비된 예시가 꺼지면 첫 시험이 실패한다
const C = require('./check-lab-routes.js');
const R = require('../js/lab-rec-pipeline.js');
const PR = C.readPresets('js/lab-pipeline-ui.js', require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'lab-pipeline-ui.js'), 'utf8'));
const bare = (p) => p.split('?')[0];
const fitsAny = (rows, x) => rows.some(([m, p]) => C.recFits(m + ' ' + p, [[x.method, bare(x.path)]]));
const waitP = PR.items.filter((x) => fitsAny((G.pending || {}).pipeline || [], x));
const readyP = PR.items.filter((x) => waitP.indexOf(x) < 0);
const simP = readyP.filter((x) => fitsAny(S.ROUTES || [], x));
const recP = readyP.filter((x) => simP.indexOf(x) < 0 && C.recFits(x.method + ' ' + bare(x.path), C.recPaths(R.items)));
eq('콘솔의 예시 35개를 읽는다', [PR.items.length, PR.fails], [35, []]);
eq('준비 중 예시는 정확히 3단계 경로 7개', waitP.map((x) => x.method + ' ' + x.path), ['POST /model/predict-pair', 'POST /model/predict', 'GET /model/info',
  'POST /model/train', 'GET /model/runs', 'POST /model/reload', 'POST /model-api/v0/score-all?debug=1']);
eq('준비된 예시 28개는 엔진 26개와 기록 2개로 남김없이 나뉜다', [readyP.length, simP.length, recP.length], [28, 26, 2]);
eq('기록이 답하는 예시 2개는 기록 항목과 메서드, 경로, 쿼리까지 같다',
  recP.map((x) => [x.method + ' ' + x.path, R.items.some((it) => it.m === x.method && it.p === x.path)]),
  [['POST /experiment/single-vs-batch?n=100', true], ['POST /chaos/burst?n=200&concurrency=50&client=noisy&quiet_n=20', true]]);
eq('페이지 맨 위 안내의 자리 셋', ['{date}', '{kafka}', '{pairs}'].map((p) => (nt.recPage || '').split(p).length - 1), [1, 1, 1]);

// 페이지 맨 위 줄은 자리만 있는 틀 글로 본다
const REC = { at: '2026-01-01', lab: { feature_pairs: 5, kafka_end_total: 9 } };
eq('기록 안내 줄의 날짜와 두 수', L.recPageLine('{date}|{kafka}|{pairs}', REC), '2026년 1월 1일|9|5');
eq('기록 안내 줄이 비었으면 빈 문자열', L.recPageLine('', REC), '');
eq('기록이 없으면 빈 문자열', L.recPageLine('{date}', undefined), '');
eq('기록 안내 줄의 수는 천 단위로 끊는다', L.recPageLine('{kafka} {pairs}', { at: '2026-12-09', lab: { feature_pairs: 708, kafka_end_total: 5340 } }), '5,340 708');
eq('기록 안내 줄의 날짜는 앞의 0을 뺀다', L.recPageLine('{date}', { at: '2026-12-09', lab: { feature_pairs: 1, kafka_end_total: 1 } }), '2026년 12월 9일');
eq('날짜나 양이 깨졌으면 빈 문자열', [L.recPageLine('{date}', { at: '12/09', lab: REC.lab }), L.recPageLine('{kafka}', { at: REC.at, lab: { feature_pairs: 5 } }), L.recPageLine('{pairs}', { at: REC.at })], ['', '', '']);
const recCard = L.cardState(G, 'pipeline', 'batch'), simCard = L.cardState(G, 'pipeline', 'recommend');
eq('기록 재생 카드에 기록 표시가 있으면 안내 줄을 보인다', L.recNoteShown(recCard, '1'), true);
eq('기록 표시가 없거나 다른 값이면 안내 줄을 숨긴다', [null, '', '0', 'true', undefined].map((m) => L.recNoteShown(recCard, m)), [false, false, false, false, false]);
eq('가상 랩 카드는 표시가 있어도 안내 줄이 없다', L.recNoteShown(simCard, '1'), false);
eq('준비 중인 기록 재생 카드와 상태가 없는 카드도 안내 줄이 없다', [L.recNoteShown({ src: 'rec', ready: false }, '1'), L.recNoteShown(null, '1'), L.recNoteShown(undefined, '1')], [false, false, false]);
// 카드 밖 결과 칸(API 테스트의 받은 JSON 칸처럼 [data-exp] 카드에 들지 않은 칸)의 안내 줄. 인자는 칸의 data-lab-rec 값, 칸이 카드 안에 있는지,
// 칸 바로 뒤에 줄이 이미 있는지이고 답은 'add', 'remove', '' 셋 가운데 하나다
eq('카드 밖 칸에 기록 표시가 생기면 줄을 더한다', L.looseRecNote('1', false, false), 'add');
eq('카드 밖 칸에 줄이 이미 있으면 더하지 않아 줄은 하나다', L.looseRecNote('1', false, true), '');
eq('카드 밖 칸의 표시가 떼이거나 다른 값이면 줄을 뺀다', [null, '', '0', 'true', undefined].map((m) => L.looseRecNote(m, false, true)), ['remove', 'remove', 'remove', 'remove', 'remove']);
eq('카드 밖 칸에 표시도 줄도 없으면 할 일이 없다', [null, '', '0', undefined].map((m) => L.looseRecNote(m, false, false)), ['', '', '', '']);
eq('카드 안 칸은 카드 쪽(recNoteShown)이 맡으므로 표시와 줄에 상관없이 할 일이 없다',
  [['1', false], ['1', true], [null, true], [null, false]].map(([m, line]) => L.looseRecNote(m, true, line)), ['', '', '', '']);

const prog = (done, round) => ({ done: done.map((d) => 'pipeline:' + d), round: round ? { pipeline: round } : {} });
const SH = require('../js/lab-shell.js');
eq('출처 표시 문자열', [SH.badge('sim').indexOf('가상 랩') >= 0, SH.badge('rec').indexOf('기록 재생') >= 0, /\sid=|aria-hidden/.test(SH.badge('sim'))], [true, true, false]);
const G3 = JSON.parse(JSON.stringify(G));
G3.labs[0].rounds[1] = { n: 2, title: 'x', ready: true, steps: [{ id: '2a', page: 'experiments', href: 'lab-pipeline-experiments.html#exp-duplicate', short: 's', do: 'd', see: 'e' }] };
eq('표지 탭: 고른 회차를 보인다', L.coverRound(G3, 'pipeline', prog([], 1), 2), 2);
eq('표지 탭: 고른 것이 없으면 하던 회차', L.coverRound(G3, 'pipeline', prog([], 1), null), 1);
eq('표지 탭: 준비 안 된 회차는 고르지 않는다', L.coverRound(G3, 'pipeline', prog([], 1), 4), 1);
let m = L.strip(G, 'pipeline', 'index', prog([]));
eq('처음 개요', [m.mode, m.round.n, m.cells.map((c) => c.label + ':' + c.state).join(' '), m.prev, m.next.href], ['round', 1, '1-1:now 1-2:todo 1-3:todo 1-4:todo 1-5:todo 1-6:todo', null, 'lab-pipeline-trace.html#sec-trace']);
m = L.strip(G, 'pipeline', 'index', prog(['1a', '1b', '1c']));
eq('세 단계 뒤 개요는 1-4가 지금', [m.cells.find((c) => c.state === 'now').label, m.prev.href, m.next.href, m.todo.map((x) => x.key + ':' + x.done)],
   ['1-4', 'lab-pipeline-experiments.html#exp-sample', 'lab-pipeline-index.html#sec-arch', ['pipeline:1a:true', 'pipeline:1d:false', 'pipeline:1e:false']]);
m = L.strip(G, 'pipeline', 'glossary', prog(['1a', '1b', '1c', '1d', '1e']));
eq('마지막 단계의 다음은 표지', m.next.href, 'labs.html#guide');
eq('1회차를 끝내면 다음 할 일은 2회차 2a다', (L.nextStep(G, 'pipeline', prog(['1a', '1b', '1c', '1d', '1e', '1f'])) || {}).id, '2a');
eq('세 회차를 다 끝내면 다음 할 일이 없다', L.nextStep(G, 'pipeline', prog(P.rounds.filter((r) => r.ready).flatMap((r) => r.steps.map((s) => s.id)))), null);
const st = store(); L.setDone(st, 'pipeline:1a', true); L.setDone(st, 'pipeline:1b', true); L.setDone(st, 'pipeline:1a', false);
eq('체크와 해제', L.read(st).done, ['pipeline:1b']);
eq('저장이 깨졌으면 빈 기록', L.read({ getItem: () => '{oops' }), { done: [], round: {} });

// 회차 밖의 준비된 페이지는 이 단계에 없으므로 데이터를 복사해 glossary 를 1회차 단계에서 뺀다
const G2 = JSON.parse(JSON.stringify(G));
G2.labs[0].rounds[0].steps = G2.labs[0].rounds[0].steps.filter((s) => s.page !== 'glossary');
m = L.strip(G2, 'pipeline', 'glossary', prog([]));
eq('회차 밖 페이지는 차례 모드', [m.mode, m.index, m.total, m.back.href], ['toc', 16, 17, 'lab-pipeline-index.html#sec-arch']);
m = L.strip(G, 'pipeline', 'latency', prog([]));
eq('1회차를 보는 중 지연 분석은 1회차 단계가 없어 차례 모드의 열째', [m.mode, m.index, m.total], ['toc', 10, 17]);
m = L.strip(G, 'pipeline', 'monitor', prog([]));
eq('1회차를 보는 중 모니터링은 1회차 단계가 없어 차례 모드의 열한째', [m.mode, m.index, m.total], ['toc', 11, 17]);

// 표지의 「가기」로 2회차에 들어간 뒤(setRound 로 흉내 낸다) 실험 페이지의 띠
const stR = store(); L.setRound(stR, 'pipeline', 2);
m = L.strip(G, 'pipeline', 'experiments', L.read(stR));
eq('2회차 실험 페이지의 띠는 2회차를 보이고 2a의 이전은 없고 다음은 2b다', [m.mode, m.round.n, m.round.title, m.prev, m.next.step, m.cells.length, m.todo[0].key], ['round', 2, '처리기가 하는 일', null, '2-2', 7, 'pipeline:2a']);
m = L.strip(G, 'pipeline', 'index', prog([], 2));
eq('2회차 마지막 단계 2g는 개요 페이지에 있고 다음은 표지다', [m.mode, m.cells.find((c) => c.state === 'now').label, m.prev.step, m.next.cover], ['round', '2-7', '2-6', true]);
m = L.strip(G, 'pipeline', 'latency', prog(['3j', '3k'], 3));
eq('3회차 마지막 단계 3k는 지연 분석 페이지에 있고 다음은 표지다', [m.mode, m.cells.find((c) => c.state === 'now').label, m.next.cover], ['round', '3-11', true]);
eq('3회차 마지막 단계 3k의 이전은 3j다', L.strip(G, 'pipeline', 'latency', prog(['3j'], 3)).prev.step, '3-10');
m = L.strip(G, 'pipeline', 'monitor', prog([], 3));
eq('3회차의 모니터링 페이지는 3h가 지금 칸이고 이전은 3g, 다음은 3i다', [m.mode, m.cells.find((c) => c.state === 'now').label, m.prev.step, m.next.step], ['round', '3-8', '3-7', '3-9']);

// 저장소가 실패해도 죽지 않는다
eq('저장이 비었으면 빈 기록', L.read(store()), { done: [], round: {} });
eq('모양이 틀리면 빈 기록', L.read({ getItem: () => '[1,2]' }), { done: [], round: {} });
eq('getItem 이 던지면 빈 기록', L.read({ getItem: () => { throw new Error('denied'); } }), { done: [], round: {} });
const bad = { getItem: () => null, setItem: () => { throw new Error('quota'); } };
let threw = false;
try { L.setDone(bad, 'pipeline:1a', true); L.setRound(bad, 'pipeline', 2); } catch (e) { threw = true; }
eq('setItem 이 던져도 setDone, setRound 는 던지지 않는다', threw, false);

// 띠가 돌려주는 링크의 꼴
m = L.strip(G, 'pipeline', 'trace', prog(['1a']));
eq('가운데 단계의 앞뒤 링크', [m.prev.label, m.prev.step, m.next.label, m.next.step], ['아키텍처 그림 읽기', '1-1', '예제 보내고 검증', '1-3']);
m = L.strip(G, 'pipeline', 'glossary', prog(['1a', '1b', '1c', '1d', '1e']));
eq('표지 링크는 단계가 없고 cover 표시가 있다', [m.next.label, m.next.cover, 'step' in m.next], ['표지의 회차 길잡이', true, false]);
m = L.strip(G2, 'pipeline', 'glossary', prog(['1a', '1b']));
eq('차례 모드의 돌아가기', [m.back.lab, m.back.step, m.back.label, m.back.href], ['파이프라인', '1-3', '예제 보내고 검증', 'lab-pipeline-experiments.html#exp-sample']);
m = L.strip(G, 'pipeline', 'flink', prog([]));
eq('준비 안 된 페이지의 차례 순서는 null', [m.mode, m.index, m.total], ['toc', null, 17]);

// 한 페이지의 단계를 다 끝내면 그 페이지의 마지막 단계가 지금 칸이다
m = L.strip(G, 'pipeline', 'index', prog(['1a', '1d', '1e']));
eq('개요 단계를 다 끝낸 뒤의 지금 칸과 다음 링크', [m.cells.find((c) => c.state === 'now').label, m.next.href], ['1-5', 'lab-pipeline-glossary.html']);
m = L.strip(G, 'pipeline', 'trace', prog(['1b']));
eq('이벤트 추적 단계를 끝낸 뒤의 지금 칸과 다음 링크', [m.cells.find((c) => c.state === 'now').label, m.next.href], ['1-2', 'lab-pipeline-experiments.html#exp-sample']);
m = L.strip(G, 'pipeline', 'glossary', prog(['1a', '1b', '1c', '1d', '1e', '1f'], 1));
eq('1회차를 보는 중에 단계 6개를 다 끝낸 용어 페이지의 지금 칸과 다음 링크', [m.cells.find((c) => c.state === 'now').label, m.next.cover], ['1-6', true]);

// 주소의 닻(다섯째 인자)이 이 페이지 단계의 닻과 같으면 그 단계가 지금 칸이고 이전과 다음도 그 단계를 기준으로 한다.
// 실험 페이지에는 2회차 단계 다섯(2a~2e)이 있고 체크 칸은 본문 맨 위에만 있어서, 닻을 보지 않으면 띠가 늘 첫 단계에 머문다
const nowOf = (x) => x.cells.find((c) => c.state === 'now').label;
const stepOf = (l) => (l ? l.step : null), hrefOf = (l) => (l ? l.href : null);
m = L.strip(G, 'pipeline', 'experiments', prog([], 2), '#exp-out_of_order');
eq('닻이 2b의 것이면 지금 2-2이고 이전 2-1, 다음 2-3', [nowOf(m), stepOf(m.prev), stepOf(m.next), hrefOf(m.next)], ['2-2', '2-1', '2-3', 'lab-pipeline-experiments.html#exp-late']);
m = L.strip(G, 'pipeline', 'experiments', prog([], 2), '#exp-pause');
eq('닻이 이 페이지의 마지막 단계 2e의 것이면 다음은 다른 페이지의 2-6', [nowOf(m), stepOf(m.prev), stepOf(m.next), hrefOf(m.next)], ['2-5', '2-4', '2-6', 'lab-pipeline-inspect.html#sec-inspect']);
eq('체크한 단계의 닻이어도 그 단계가 지금이고, 닻은 # 없이 주거나 퍼센트 인코딩해도 된다',
  ['#exp-out_of_order', 'exp-out_of_order', '#exp-out%5Fof%5Forder'].map((a) => nowOf(L.strip(G, 'pipeline', 'experiments', prog(['2b'], 2), a))), ['2-2', '2-2', '2-2']);
m = L.strip(G, 'pipeline', 'experiments', prog(['2a'], 2), '#sec-calc');
eq('닻이 이번 회차 단계의 것이 아니면 체크하지 않은 첫 단계가 지금이다', [nowOf(m), stepOf(m.next)], ['2-2', '2-3']);
eq('같은 닻이 둘이면(1회차의 1a와 1e) 그 가운데 체크하지 않은 첫 단계이고 모두 체크했으면 마지막이다',
  [[], ['1a'], ['1a', '1e']].map((d) => nowOf(L.strip(G, 'pipeline', 'index', prog(d), '#sec-arch'))), ['1-1', '1-5', '1-5']);
m = L.strip(G, 'pipeline', 'index', prog([]), '#n-kafka');
eq('닻이 1d의 것이면 앞 단계를 체크하지 않았어도 지금 1-4', [nowOf(m), stepOf(m.prev), stepOf(m.next)], ['1-4', '1-3', '1-5']);
const noAnchor = JSON.stringify(L.strip(G, 'pipeline', 'experiments', prog(['2a'], 2)));
eq('닻이 없으면(없음, null, 빈 문자열, #만) 닻을 받기 전과 같다', [undefined, null, '', '#'].map((a) => JSON.stringify(L.strip(G, 'pipeline', 'experiments', prog(['2a'], 2), a)) === noAnchor), [true, true, true, true]);
eq('「지금 할 일」의 목록은 닻과 상관없이 같다', JSON.stringify(L.strip(G, 'pipeline', 'experiments', prog(['2a'], 2), '#exp-late').todo), JSON.stringify(JSON.parse(noAnchor).todo));
eq('깨진 퍼센트 열의 닻은 던지지 않고 지금 규칙으로 간다', nowOf(L.strip(G, 'pipeline', 'experiments', prog([], 2), '#%E0%A4%A')), '2-1');

// 표지는 하던 회차의 단계를 모두 끝냈으면 다음 할 일이 있는 회차를 연다. 읽는 사람이 탭으로 고른 회차는 그대로 먼저다
const round1 = ['1a', '1b', '1c', '1d', '1e', '1f'];
eq('표지 탭: 하던 1회차를 다 끝냈으면 다음 할 일이 있는 2회차를 연다', L.coverRound(G, 'pipeline', prog(round1, 1), null), 2);
eq('표지 탭: 하던 회차를 다 끝냈어도 고른 회차가 먼저다', L.coverRound(G, 'pipeline', prog(round1, 1), 1), 1);
eq('표지 탭: 하던 회차에 남은 단계가 있으면 하던 회차다', L.coverRound(G, 'pipeline', prog(round1.slice(0, 5), 1), null), 1);
const allSteps = P.rounds.filter((r) => r.ready).flatMap((r) => r.steps.map((s) => s.id));
eq('표지 탭: 세 회차를 다 끝내 다음 할 일이 없으면 하던 회차다', L.coverRound(G, 'pipeline', prog(allSteps, 2), null), 2);

// 지연 분석 페이지(lab-pipeline-latency.html)가 보내는 /latency/ 요청과 읽는 기록 측정값. 화면 코드(js/lab-pipeline-ui.js)와
// 페이지의 인라인 스크립트를 그대로 읽는다. 첫 인자가 /latency/ 로 시작하는 문자열이나 템플릿인 post(, api(, fetch(, exchange( 를 모으고,
// 메서드는 post( 면 POST, 아니면 둘째 인자의 method: 값(없으면 GET)이다. 템플릿의 자리는 그 값을 정하는 곳에서 읽은 값으로 채운다.
//   ${mode}    L3 카드 단추의 data-mode 가운데 block 을 뺀 것(block 은 요청 앞에서 latBlockDemo 로 간다)
//   ${key}     latBlockDemo 의 V 에 적힌 1초짜리 일의 키
//   ${arrival} L4 카드 단추의 data-mode 가운데 anatomy 를 뺀 것을 화면 코드처럼 queue_even 은 even, 나머지는 random 으로 바꾼 것
const fsT = require('fs'), pathT = require('path');
const readT = (f) => fsT.readFileSync(pathT.join(__dirname, '..', f), 'utf8');
// 주석 안의 호출 글자(설명에 적은 LabRec.series("…") 같은 것)는 세지 않도록 줄 끝 주석을 먼저 지운다. 줄 머리나 ; { } , ) 뒤의 // 만
// 주석으로 보므로 "http://…" 같은 문자열 안의 // 는 남는다
const noLineComments = (src) => src.replace(/(^|[;{},)])([ \t]*)\/\/.*$/gm, '$1$2');
const uiSrc = noLineComments(readT('js/lab-pipeline-ui.js')), latPage = readT('lab-pipeline-latency.html');
const latInline = noLineComments([...latPage.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((x) => x[1]).join('\n'));
const modesOf = (card) => {
  const at = latPage.indexOf(`data-exp="${card}"`), end = latPage.indexOf('data-exp=', at + 1);
  return [...latPage.slice(at, end < 0 ? latPage.length : end).matchAll(/<button class="btn go" data-mode="([a-z_]+)"/g)].map((x) => x[1]);
};
const vBlock = /const V = \[([\s\S]*?)\];/.exec(uiSrc);
const blockKeys = vBlock ? [...vBlock[1].matchAll(/\["([a-z-]+)", "/g)].map((x) => x[1]) : [];
const HOLES = {
  mode: modesOf('lat_workers').filter((x) => x !== 'block'),
  key: blockKeys,
  arrival: modesOf('lat_budget').filter((x) => x !== 'anatomy').map((x) => (x === 'queue_even' ? 'even' : 'random')),
};
function latCalls(src) {
  const out = [];
  for (const c of src.matchAll(/(?<![\w$.])(post|api|fetch|exchange)\(\s*(["`])(\/latency\/[^"`]*)\2\s*(?:,\s*(\{[^}]*\}))?\s*\)/g)) {
    const mm = /\bmethod\s*:\s*"([A-Z]+)"/.exec(c[4] || '');
    const method = c[1] === 'post' ? 'POST' : mm ? mm[1] : 'GET';
    let paths = [c[3]];
    for (const hole of c[3].match(/\$\{\w+\}/g) || []) {
      const vals = HOLES[hole.slice(2, -1)] || [];
      paths = paths.flatMap((p) => vals.map((v) => p.replace(hole, v)));
    }
    paths.forEach((p) => out.push(method + ' ' + p));
  }
  return out;
}
const latSent = latCalls(uiSrc).concat(latCalls(latInline));
// 기록 파일의 항목과 같은 요청인지는 기록 재생이 찾는 방식대로 메서드, 경로, 키 순으로 정렬한 쿼리로 본다. 지연 항목의 when 은 모두 비었다
const sigOf = (m, p) => { const [route, q] = p.split('?'); return JSON.stringify([m, route, (q || '').split('&').filter(Boolean).sort()]); };
const latItems = R.items.filter((it) => it.p.indexOf('/latency/') === 0);
eq('템플릿의 자리 값을 페이지와 화면 코드에서 읽는다', HOLES,
  { mode: ['io', 'cpu'], key: ['sync-in-async', 'await', 'def', 'cpu-in-async', 'cpu-to-thread'], arrival: ['random', 'even'] });
eq('지연 분석이 보내는 /latency/ 요청은 14개이고 서로 다르다', [latSent.length, new Set(latSent.map((s) => sigOf(...s.split(' ')))).size], [14, 14]);
eq('보내는 요청마다 기록 항목이 메서드, 경로, 쿼리까지 정확히 하나 있다',
  latSent.filter((s) => latItems.filter((it) => sigOf(it.m, it.p) === sigOf(...s.split(' ')) && Object.keys(it.when).length === 0).length !== 1), []);
eq('기록한 /latency/ 항목 14개를 모두 보낸다', latItems.filter((it) => !latSent.some((s) => sigOf(...s.split(' ')) === sigOf(it.m, it.p))).map((it) => it.m + ' ' + it.p), []);
eq('화면 코드와 지연 분석의 인라인 스크립트는 ping 과 맥 SSD 파일을 직접 부르지 않는다',
  ['"/latency/ping"', '"/host-ssd.json"'].flatMap((s) => [uiSrc.includes(s), latInline.includes(s)]), [false, false, false, false]);
eq('pending 에 ping 과 맥 SSD 파일이 없다', ((G.pending || {}).pipeline || []).filter(([, p]) => p === '/latency/ping' || p === '/host-ssd.json'), []);

// 화면 코드가 읽는 기록 측정값의 이름과 길이. "lat.block." + key 는 latBlockDemo 의 키 다섯으로 채운다
const seriesRead = [];
for (const x of uiSrc.matchAll(/LabRec\.series\(\s*"(lat\.[^"]*)"(\s*\+\s*key)?\s*\)/g)) {
  if (x[2]) blockKeys.forEach((k) => seriesRead.push(x[1] + k)); else seriesRead.push(x[1]);
}
const SERIES_LEN = { 'lat.ladder.ping': 30, 'lat.anatomy.ping': 20, 'lat.figure.ping': 10, 'lat.block.sync-in-async': 1, 'lat.block.await': 24,
  'lat.block.def': 24, 'lat.block.cpu-in-async': 1, 'lat.block.cpu-to-thread': 21 };
eq('화면 코드가 읽는 지연 측정값은 ping 여덟과 맥 SSD 하나', seriesRead.slice().sort(), Object.keys(SERIES_LEN).concat(['lat.host_ssd']).sort());
const numList = (v) => Array.isArray(v) && v.every((n) => typeof n === 'number' && isFinite(n) && n > 0);
eq('ping 측정값은 기대한 길이의 양수 목록(ms)', Object.keys(SERIES_LEN).map((k) => [k, numList(R.series[k]) ? R.series[k].length : null]),
  Object.keys(SERIES_LEN).map((k) => [k, SERIES_LEN[k]]));
const ssd = R.series['lat.host_ssd'] || {};
eq('맥 SSD 측정값은 날짜와 다섯 수가 있다', [typeof ssd.at === 'string' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(ssd.at),
  ['read4k_p50_us', 'read4k_p99_us', 'seq_mb', 'seq_ms', 'seq_mb_s'].every((k) => typeof ssd[k] === 'number' && isFinite(ssd[k]))], [true, true]);

// 지연 분석의 숫자 도우미는 화면 코드의 닫힌 함수 안에 있어 부를 수 없으므로 정의한 줄을 그대로 떼어 와 돌린다.
// 값이 없으면 지어낸 0 대신 -를 찍고, 값이 있으면 찍는 글자가 고치기 전과 같아야 한다
// 던지면 「던짐」으로 적어 다음 시험이 계속 돈다
const each = (f, xs) => xs.map((x) => { try { return f(...x); } catch (e) { return '던짐'; } });
const latMsLine = /^ *function latMs\(ms\) \{.*\}$/m.exec(uiSrc);
const latMsF = latMsLine ? new Function(`${latMsLine[0]}\nreturn latMs;`)() : null;
eq('latMs 는 빈 값과 계산이 안 되는 값에 -를 찍는다', latMsF && each(latMsF, [[null], [undefined], [NaN]]), ['-', '-', '-']);
eq('latMs 는 있는 값을 고치기 전과 같은 글자로 찍는다', latMsF && each(latMsF, [[0.028584], [0.5], [1], [9.917], [13.6]]),
  ['29 µs', '500 µs', '1.00 ms', '9.92 ms', '13.60 ms']);
// 맨 위 그림의 도우미는 none 부터 pct 까지 이어진 줄이다
const mapHelp = /^ *const none = .*\n(?:.*\n)*? *const pct = .*;$/m.exec(uiSrc.slice(uiSrc.indexOf('(function latMap()')));
const mapF = mapHelp ? new Function(`${mapHelp[0]}\nreturn { fmt, pct };`)() : null;
eq('맨 위 그림의 fmt 는 빈 값에 -를 찍고 있는 값은 고치기 전과 같다', mapF && each(mapF.fmt, [[null], [undefined], [0.05], [2.5]]), ['-', '-', '50µs', '2.50ms']);
eq('맨 위 그림의 pct 는 한쪽이 비면 -를 찍고 둘 다 있으면 고치기 전과 같다', mapF && each(mapF.pct, [[null, 10], [5, null], [undefined, 10], [5, 10]]),
  ['-', '-', '-', '50%']);

// 모니터링 페이지(lab-pipeline-monitor.html)의 화면 코드는 monitorPage 닫힌 함수다. 그 함수의 글자만 떼어 본다.
// 알림 상태는 기록 재생(/monitor/alerts 와 단계별 타임라인 monitor.stepN)이 답하고, 상태 코드와 건수는 가상 랩이 답한다
const moAt = uiSrc.indexOf('(function monitorPage()');
const moSrc = moAt < 0 ? '' : uiSrc.slice(moAt, uiSrc.indexOf('\n})();', moAt) + 6);
const moPage = readT('lab-pipeline-monitor.html');
eq('모니터링 화면 코드를 찾는다', moSrc.length > 0, true);
eq('모니터링 화면 코드는 브라우저 시계, Prometheus 주소와 질의, Grafana 패널 주소를 쓰지 않는다',
  ['Date.now', 'performance.now', 'localhost:', 'PROM', 'P99_Q', '/api/v1/query', 'iframe'].filter((s) => moSrc.includes(s)), []);
eq('모니터링 페이지에 localhost: 와 iframe 이 없다', ['localhost:', '<iframe'].filter((s) => moPage.includes(s)), []);
// get(, post(, fetch( 의 첫 인자가 문자열인 자리를 모은다. post 는 POST, 나머지는 GET 이다(이 화면의 fetch 는 method 를 주지 않는다)
const moSent = [...new Set([...moSrc.matchAll(/(?<![\w$.])(get|post|fetch)\(\s*"(\/[^"]*)"/g)].map((x) => (x[1] === 'post' ? 'POST ' : 'GET ') + x[2]))].sort();
const moSide = (s) => {
  const [method, p] = s.split(' ');
  if (fitsAny(S.ROUTES || [], { method, path: p })) return 'sim';
  return R.items.some((it) => it.m === method && it.p === p) ? 'rec' : null;
};
eq('모니터링이 보내는 요청 8개는 엔진 6개와 기록 2개가 답한다', moSent.map((s) => [s, moSide(s)]), [
  ['GET /features/f39/m09', 'sim'], ['GET /monitor/alerts', 'rec'], ['GET /monitor/health', 'rec'], ['GET /recommend/f39?nocache=1', 'sim'],
  ['GET /state', 'sim'], ['POST /chaos/noisy?n=300&client=noisy', 'sim'], ['POST /ctl/api', 'sim'], ['POST /ctl/breaker/reset', 'sim']]);
const moSteps = ['monitor.step1', 'monitor.step2', 'monitor.step3', 'monitor.step4'];
const moRead = (fn) => [...moSrc.matchAll(new RegExp(`LabRec\\.${fn}\\(\\s*"(monitor\\.[^"]*)"\\s*\\)`, 'g'))].map((x) => x[1]);
eq('단추 넷은 누를 때 단계마다 타임라인을 재생하고 같은 이름의 측정값을 읽는다', [moRead('play'), moRead('series')], [moSteps, moSteps]);
// 단계마다 지켜볼 알림과 지켜보는 상한(초). 실제 시간이 지나야 끝난다
const moWatch = [...moSrc.matchAll(/watch\((\d), [^\[]*?(\[[^\]]*\]), \{ sec: (\d+)/g)].map((x) => [Number(x[1]), JSON.parse(x[2]), Number(x[3])]);
eq('지켜볼 알림과 상한은 1단계부터 45초, 40초, 40초, 90초', moWatch,
  [[1, ['ApiP99High'], 45], [2, ['Gateway429Burst'], 40], [3, ['BreakerOpen'], 40], [4, ['Gateway429Burst', 'BreakerOpen', 'ApiP99High'], 90]]);

// 기록한 단계별 측정값의 모양. watch 는 초(s)가 줄지 않는 줄이고 줄마다 알림 7개의 상태와 p99_ms(수 또는 null)가 있다.
// 1, 2단계는 유진의 조회에 걸린 시간(평소 3번, noisy가 보내는 동안)과 noisy 300번에 걸린 ms 가 있고, 3, 4단계는 둘 다 null 이다
const RULES7 = ['KafkaLagHigh', 'ApiP99High', 'FallbackRatioHigh', 'BreakerOpen', 'Gateway429Burst', 'ProcessorDown', 'DlqGrowing'];
const moSeries = moSteps.map((k) => R.series[k] || {});
const shapeOf = (x) => {
  const w = Array.isArray(x.watch) ? x.watch : [];
  const rowsOk = w.length > 0 && w.every((r, i) => typeof r.s === 'number' && (i === 0 || r.s >= w[i - 1].s) && RULES7.every((n) => typeof (r.states || {})[n] === 'string')
    && (r.p99_ms === null || typeof r.p99_ms === 'number'));
  const y = x.yujin;
  const yujin = y === null ? null : !!y && numList(y.before_ms) && numList(y.during_ms) ? [y.before_ms.length, y.during_ms.length] : 'bad';
  return [w.length, rowsOk, yujin, x.noisy_ms === null ? null : typeof x.noisy_ms];
};
eq('단계별 측정값의 모양', moSeries.map(shapeOf), [[19, true, [3, 9], 'number'], [4, true, [3, 7], 'number'], [5, true, null, null], [18, true, null, null]]);

// 모니터링의 도우미는 닫힌 함수 안에 있어 부를 수 없으므로 정의한 줄을 그대로 떼어 와 돌린다(지연 분석의 latMs 와 같은 방식)
const liftLine = (name) => { const x = new RegExp(`^ *const ${name} = .*;$`, 'm').exec(moSrc); return x ? x[0] : null; };
const lift = (names, extra, ret) => {
  const ls = names.map(liftLine);
  if (ls.some((l) => l === null) || (extra !== undefined && extra === null)) return null;
  return new Function('badge', `${ls.join('\n')}\n${extra || ''}\nreturn ${ret};`)((k) => `[${k}]`);
};
const rowAtF = lift(['rowAt'], '', 'rowAt'), firstAtF = lift(['firstAt'], '', 'firstAt');
const [W1, W2, W3, W4] = moSeries.map((x) => x.watch);
const sOf = (r) => (r ? r.s : null);
eq('rowAt 은 지난 초 이하의 가장 늦은 줄이고 첫 줄 전과 타임라인이 없으면 null', rowAtF && each((w, t) => sOf(rowAtF(w, t)), [[W1, 0.5], [W2, 7.9], [W2, 8], [W2, 100], [null, 5], [[{ s: 'x' }, { s: 2 }], 3]]),
  [null, 6, 8, 8, null, 2]);
eq('firstAt 은 그 알림이 그 상태인 첫 줄의 기록한 초이고 없으면 null', firstAtF && each(firstAtF, [[W2, 'Gateway429Burst', 'firing'], [W3, 'BreakerOpen', 'firing'],
  [W4, 'BreakerOpen', 'inactive'], [W4, 'Gateway429Burst', 'inactive'], [W4, 'ApiP99High', 'inactive'], [W1, 'ApiP99High', 'firing'], [null, 'BreakerOpen', 'firing']]),
  [8, 10, 10, 43, 0, null, null]);
// 지켜보기는 알림이 모두 목표 상태가 되거나 상한에 닿으면 끝난다. 기록한 타임라인으로 정해지는 끝(초)이다
const goalAt = (w, names, goal) => { const r = (w || []).find((x) => names.every((n) => x.states[n] === goal)); return r ? r.s : null; };
eq('기록한 타임라인으로 정해지는 지켜보기 끝은 2단계 8초, 3단계 10초, 4단계 43초이고 1단계는 상한 45초', moWatch.map(([n, names]) => goalAt(moSeries[n - 1].watch, names, n === 4 ? 'inactive' : 'firing')),
  [null, 8, 10, 43]);
const numF = lift(['median', 'ms1', 'secs', 'recMedian'], '', '{ ms1, secs, recMedian }');
eq('secs 는 기록한 ms 를 초 둘째 자리로 찍고 빈 값과 수가 아닌 값에 -를 찍는다', numF && each(numF.secs, [[624], [481], [null], [undefined], [NaN], ['624']]),
  ['0.62', '0.48', '-', '-', '-', '-']);
// 지켜보기의 지난 초 셈. 가상 시계가 앞으로 가면 그만큼 더하고, 멈추면 그대로이고, 뒤로 가면(처음으로 되돌리기) 그 차이는 더하지 않는다
const addGoneF = lift(['addGone'], '', 'addGone');
const runClock = (f, clocks) => { let gone = 0, last = clocks[0]; return clocks.slice(1).map((now) => { gone = f(gone, last, now); last = now; return gone; }); };
eq('지난 초 셈: 시계가 앞으로 가면 차이를 더한다', addGoneF && runClock(addGoneF, [100, 102.5, 105, 110]), [2.5, 5, 10]);
eq('지난 초 셈: 시계가 멈추면 그대로다', addGoneF && runClock(addGoneF, [100, 103, 103, 103]), [3, 3, 3]);
eq('지난 초 셈: 시계가 뒤로 갔다가 다시 앞으로 가면 뒤로 간 만큼은 더하지 않고 그 뒤부터 다시 센다', addGoneF && runClock(addGoneF, [100, 103, 60, 65, 66]), [3, 3, 8, 9]);
eq('recMedian 은 기록한 목록의 가운데 값이고 목록이 없거나 비면 null', numF && each(numF.recMedian, [[moSeries[0].yujin.before_ms], [moSeries[0].yujin.during_ms],
  [moSeries[1].yujin.before_ms], [moSeries[1].yujin.during_ms], [null], [undefined], [[]], [[null, 'x']]]), [6.49, 17, 4.85, 16.06, null, null, null, null]);
eq('ms1 은 빈 값에 -를 찍고 p99 기록 값은 반올림한다', numF && each(numF.ms1, [[null], [undefined], [NaN], [19.829], [6.49]]), ['-', '-', '-', '20ms', '6.5ms']);
// 유진의 줄은 걸린 시간(기록 재생)과 상태 코드(가상 랩)를 함께 찍고 부분마다 출처 표시를 붙인다. 출처 표시는 [rec], [sim] 으로 바꿔 본다
const yujinDef = /^ {2}function yujinLine\(during, rec\) \{\n(?:.*\n)*? {2}\}$/m.exec(moSrc);
const yujinF = lift(['fmt', 'codes', 'median', 'ms1', 'recMedian'], yujinDef ? yujinDef[0] : null, 'yujinLine');
const ok200 = (n) => Array.from({ length: n }, () => ({ code: 200, ms: null }));
eq('유진의 줄은 기록한 가운데 값과 배수, 가상 랩의 상태 코드를 찍는다', yujinF && each(yujinF, [[ok200(12), moSeries[0].yujin], [ok200(12), moSeries[1].yujin]]), [
  '유진의 피처 조회 — 평소 6.5ms, noisy가 보내는 동안 17ms (2.6배)[rec]. 상태 코드 200 12건[sim]',
  '유진의 피처 조회 — 평소 4.8ms, noisy가 보내는 동안 16ms (3.3배)[rec]. 상태 코드 200 12건[sim]']);
eq('기록이 없거나 한쪽만 있으면 -를 찍고 배수를 적지 않는다', yujinF && each(yujinF, [[[], null], [ok200(2), { before_ms: [5], during_ms: null }]]), [
  '유진의 피처 조회 — 평소 -, noisy가 보내는 동안 -[rec]. 상태 코드 -[sim]',
  '유진의 피처 조회 — 평소 5.0ms, noisy가 보내는 동안 -[rec]. 상태 코드 200 2건[sim]']);

// 기록 재생의 409 답에 찍을 안내를 고르는 화면 코드의 도우미(labRecNote). 실험 카드의 결과 칸과 API 테스트 상태 줄이 같이 쓴다.
// 닫힌 함수 안에 있어 부를 수 없으므로 정의한 줄을 그대로 떼어 와 돌린다
const recNoteLine = /^ *const labRecNote = .*;$/m.exec(uiSrc);
const recNoteF = recNoteLine ? new Function(`${recNoteLine[0]}\nreturn labRecNote;`)() : null;
eq('409 의 안내: 설정이 달라서 온 답(reason settings)이면 recSettings, 그 밖에는 notRecorded',
  recNoteF && [recNoteF({ error: 'lab_not_recorded', reason: 'settings' }, nt), recNoteF({ error: 'lab_not_recorded' }, nt), recNoteF({ error: 'lab_not_recorded', reason: 'other' }, nt)],
  [nt.recSettings, nt.notRecorded, nt.notRecorded]);
eq('409 의 안내: recSettings 글이 없으면 notRecorded 를 찍고 둘 다 없으면 빈 글', recNoteF && [recNoteF({ reason: 'settings' }, { notRecorded: 'x' }), recNoteF({ reason: 'settings' }, {}), recNoteF(null, {})], ['x', '', '']);
eq('결과 칸과 API 테스트 상태 줄이 모두 labRecNote 로 안내를 고른다', (uiSrc.match(/labRecNote\(rec\.resp, \(window\.LabGuide \|\| \{\}\)\.notices \|\| \{\}\)/g) || []).length, 2);
eq('화면 코드가 notices.notRecorded 를 직접 읽는 자리는 없다', /notices \|\| \{\}\)\.notRecorded/.test(uiSrc), false);

// ---- 그리기 부분: 작은 가짜 DOM 에서 틀을 그대로 돌린다 ----
// 틀의 그리기 부분은 닫힌 함수라 부를 수 없으므로 파일 전체를 가짜 window 로 돌리고 그려진 요소를 본다.
// 가짜 DOM 은 틀이 쓰는 만큼만 흉내 낸다. 선택자는 태그, .클래스, #id, [속성], [속성="값"], [속성^="값"], 쉼표, 공백(자손)만 안다.
function fakeDom() {
  const part = (c) => (c.match(/^[a-z0-9]+|[.#][\w-]+|\[[^\]]+\]/gi) || []).map((t) => {
    if (t[0] === '.') return (e) => e.classList.contains(t.slice(1));
    if (t[0] === '#') return (e) => e.id === t.slice(1);
    if (t[0] !== '[') return (e) => e.tagName === t.toUpperCase();
    const a = /^\[([\w-]+)(?:(\^?=)"?([^"\]]*)"?)?\]$/.exec(t);
    return (e) => e.hasAttribute(a[1]) && (!a[2] || (a[2] === '=' ? e.getAttribute(a[1]) === a[3] : e.getAttribute(a[1]).indexOf(a[3]) === 0));
  });
  const fits = (e, sel) => sel.split(',').some((one) => {
    const chain = one.trim().split(/\s+/).map(part);
    if (!chain[chain.length - 1].every((f) => f(e))) return false;
    let up = e.parentNode;
    for (let i = chain.length - 2; i >= 0; i--) {
      while (up && !(up.tagName && chain[i].every((f) => f(up)))) up = up.parentNode;
      if (!up) return false;
      up = up.parentNode;
    }
    return true;
  });
  class Node {
    constructor() { this.parentNode = null; }
    get nextSibling() { const k = this.parentNode ? this.parentNode.kids : []; return k[k.indexOf(this) + 1] || null; }
    remove() { if (this.parentNode) this.parentNode.removeChild(this); }
  }
  class Text extends Node {
    constructor(t) { super(); this.textContent = String(t); }
    cloneNode() { return new Text(this.textContent); }
  }
  class El extends Node {
    constructor(tag, ns) { super(); this.tagName = String(tag).toUpperCase(); this.namespaceURI = ns; this.attrs = {}; this.kids = []; this.on = {}; this.style = { setProperty() {} }; this.offsetHeight = 0; }
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
    setAttribute(k, v) { this.attrs[k] = String(v); }
    removeAttribute(k) { delete this.attrs[k]; }
    hasAttribute(k) { return k in this.attrs; }
    get id() { return this.attrs.id || ''; }
    set id(v) { this.attrs.id = String(v); }
    get hidden() { return 'hidden' in this.attrs; }
    set hidden(v) { if (v) this.attrs.hidden = ''; else delete this.attrs.hidden; }
    get classList() {
      const list = () => (this.attrs.class || '').split(/\s+/).filter(Boolean), put = (l) => { this.attrs.class = l.join(' '); };
      const api = { contains: (c) => list().indexOf(c) >= 0, add: (c) => { if (!api.contains(c)) put(list().concat(c)); }, remove: (c) => put(list().filter((x) => x !== c)),
        toggle: (c, on) => ((on === undefined ? !api.contains(c) : on) ? api.add(c) : api.remove(c)) };
      return api;
    }
    get textContent() { return this.kids.map((k) => k.textContent).join(''); }
    set textContent(v) { this.kids.forEach((k) => { k.parentNode = null; }); this.kids = []; if (v !== '') this.appendChild(new Text(v)); }
    get firstChild() { return this.kids[0] || null; }
    get nextElementSibling() { const k = this.parentNode ? this.parentNode.kids : []; return k.slice(k.indexOf(this) + 1).filter((x) => x.tagName)[0] || null; }
    insertBefore(n, ref) { n.remove(); n.parentNode = this; const at = ref ? this.kids.indexOf(ref) : -1; this.kids.splice(at < 0 ? this.kids.length : at, 0, n); return n; }
    appendChild(n) { return this.insertBefore(n, null); }
    removeChild(n) { this.kids = this.kids.filter((k) => k !== n); n.parentNode = null; return n; }
    cloneNode() { const c = new El(this.tagName, this.namespaceURI); Object.assign(c.attrs, this.attrs); this.kids.forEach((k) => c.appendChild(k.cloneNode())); return c; }
    contains(n) { for (let x = n; x; x = x.parentNode) if (x === this) return true; return false; }
    matches(sel) { return fits(this, sel); }
    closest(sel) { for (let x = this; x && x.tagName; x = x.parentNode) if (fits(x, sel)) return x; return null; }
    querySelectorAll(sel) { const out = []; const walk = (e) => e.kids.forEach((k) => { if (k.tagName) { if (fits(k, sel)) out.push(k); walk(k); } }); walk(this); return out; }
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
    addEventListener(type, fn) { (this.on[type] = this.on[type] || []).push(fn); }
    fire(type) { (this.on[type] || []).forEach((fn) => fn({ type: type, target: this, preventDefault() {}, stopPropagation() {} })); }
    focus() {}
  }
  return { El: El, Text: Text };
}

// 저장이 도중에 막히는 경우: 페이지를 열 때는 저장이 됐는데 나중에 쓰기가 실패해 storageOk 가 false 로 바뀐다.
// 틀의 계산(storageLost)이 그때 저장 안내를 그리라고 답해야 한다. 처음부터 막힌 페이지는 열 때 이미 안내를 그렸으므로 다시 그리지 않는다.
{
  const quota = store();
  const live = B.create({ lab: 'pipeline', engine: S, seed: SEED, storage: quota, wall: () => 1000 });
  eq('쓰기가 되는 동안은 안내를 그리지 않는다', [live.info().storageOk, L.storageLost(true, live.info())], [true, false]);
  quota.setItem = () => { throw new Error('quota'); };
  live.request('POST', '/scenario/sample', null);
  eq('쓰기가 실패해 storageOk 가 false 가 되면 안내를 그리라고 답한다', [live.info().storageOk, L.storageLost(true, live.info())], [false, true]);
  eq('열 때부터 막혀 있던 페이지는 이미 안내를 그렸으므로 다시 그리지 않는다', L.storageLost(false, live.info()), false);
  eq('대역이 없거나 값을 읽을 수 없으면 그리지 않는다', [L.storageLost(true, null), L.storageLost(true, {}), L.storageLost(true, { storageOk: null })], [false, false, false]);
}

// 페이지 하나를 가짜 DOM 에 차리고 틀을 돌린다. html 의 속성, 본문에 미리 둘 요소([태그, 속성, 자식...]), 저장소, 주소의 닻, 가상 랩 대역을 받는다.
const shellSrc = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'lab-shell.js'), 'utf8');
function runShell(o) {
  const { El, Text } = fakeDom();
  const HTML = 'http://www.w3.org/1999/xhtml';
  const build = (t) => { const [tag, attrs, ...kids] = t; const e = new El(tag, HTML); Object.keys(attrs).forEach((k) => e.setAttribute(k, attrs[k])); kids.forEach((k) => e.appendChild(typeof k === 'string' ? new Text(k) : build(k))); return e; };
  const html = build(['html', o.html, ['body', {}, ...o.body]]);
  const body = html.kids[0], on = {}, reloads = { n: 0 }, ticks = [];
  const hear = (box) => (type, fn) => { (box[type] = box[type] || []).push(fn); };
  const docOn = {};
  const doc = { documentElement: html, body: body, activeElement: body, readyState: 'complete', hidden: false, visibilityState: 'visible',
    createElement: (tag) => new El(tag, HTML), createElementNS: (ns, tag) => new El(tag, ns), createTextNode: (t) => new Text(t),
    getElementById: (id) => html.querySelector('#' + id), querySelector: (sel) => html.querySelector(sel), querySelectorAll: (sel) => html.querySelectorAll(sel), addEventListener: hear(docOn) };
  const win = { document: doc, LabGuide: o.guide || G, LAB_BACKEND: o.backend, localStorage: o.storage,
    location: { search: '', hash: o.hash || '', href: 'http://lab.test/page.html', origin: 'http://lab.test', reload: () => { reloads.n += 1; } },
    addEventListener: hear(on), setTimeout: () => 0, clearTimeout: () => {}, clearInterval: () => {}, setInterval: (fn) => { ticks.push(fn); return 0; }, fetch: () => Promise.resolve({ ok: false }) };
  new Function('window', 'self', 'module', shellSrc)(win, win, undefined);
  return { html: html, win: win, reloads: reloads, tick: () => ticks.forEach((fn) => fn()), fire: (type) => (on[type] || []).forEach((fn) => fn({ type: type })),
    one: (sel) => html.querySelector(sel), all: (sel) => html.querySelectorAll(sel), text: (sel) => { const e = html.querySelector(sel); return e ? e.textContent : null; } };
}
const blocked = { getItem: () => null, setItem: () => { throw new Error('막힘'); }, removeItem: () => {} };
const coverBody = [['section', { id: 'guide' }, ['div', { class: 'lab-maph' }, ['h2', {}, '회차 길잡이']], ['div', { class: 'lab-gd', id: 'lab-gd' }]]];
const labBody = [['div', { id: 'lab-strip' }], ['main', { class: 'lab-doc' }, ['h1', {}, '실험']]];
const expPage = { 'data-lab': 'pipeline', 'data-lab-page': 'experiments' };

console.log('그리기 부분 — 표지와 랩 페이지의 안내 줄, 되돌리기, 주소의 닻');
{
  // 표지: 저장이 막혔으면 길잡이 상자 바로 위에 storage 안내를 한 줄 둔다
  let v = runShell({ html: { 'data-lab': 'cover' }, body: coverBody, storage: blocked });
  const sec = v.one('#guide');
  eq('표지에서 저장이 막혔으면 길잡이 상자 바로 위에 저장 안내 줄을 그린다', [v.all('.lab-note[data-notice="storage"]').length, v.text('.lab-note[data-notice="storage"]'),
    sec.kids.map((k) => k.getAttribute('data-notice') || k.getAttribute('class'))], [1, G.notices.storage, ['lab-maph', 'storage', 'lab-gd']]);
  eq('표지의 길잡이는 저장이 막혀도 그려진다(회차 탭 다섯, 1회차 단계 여섯)', [v.all('#lab-gd .lab-rt button').length, v.all('#lab-gd .lab-gr').length], [5, 6]);
  v = runShell({ html: { 'data-lab': 'cover' }, body: coverBody, storage: store() });
  eq('표지에서 저장이 되면 저장 안내 줄이 없다', [v.all('.lab-note').length, v.all('#lab-gd .lab-gr').length], [0, 6]);

  // 되돌리기: 저장이 처음부터 막혀 있었으면 실패 안내 없이 새로 고친다. 저장이 되다가 되돌린 상태만 저장하지 못했으면 전처럼 실패 안내를 보이고 새로 고치지 않는다
  const backend = (first, afterReset) => { const b = { ok: first, resets: 0, info: () => ({ storageOk: b.ok, unhandled: [] }), reset: () => { b.resets += 1; b.ok = afterReset; } }; return b; };
  const press = (first, afterReset) => {
    const b = backend(first, afterReset), w = runShell({ html: expPage, body: labBody, storage: first ? store() : blocked, backend: b });
    const btn = w.all('.lab-vs button')[0];
    if (btn) btn.fire('click');
    return [b.resets, w.reloads.n, w.all('.lab-note[data-notice="resetFailed"]').length, w.all('.lab-note[data-notice="storage"]').length];
  };
  eq('저장이 처음부터 막힌 브라우저에서 되돌리기를 누르면 실패 안내 없이 새로 고친다', press(false, false), [1, 1, 0, 1]);
  eq('저장이 되다가 되돌린 상태를 저장하지 못하면 실패 안내를 보이고 새로 고치지 않는다', press(true, false), [1, 0, 1, 0]);
  eq('저장이 되면 되돌린 뒤 새로 고친다', press(true, true), [1, 1, 0, 0]);

  // 저장이 도중에 막히면(용량 오류 등) 그 자리에서 저장 안내를 띄운다. 문구와 자리는 열 때부터 막혀 있던 경우와 같다(띠 바로 아래)
  {
    const b = backend(true, true), w = runShell({ html: expPage, body: labBody, storage: store(), backend: b });
    w.tick();
    eq('저장이 되는 동안은 저장 안내가 없다', w.all('.lab-note[data-notice="storage"]').length, 0);
    b.ok = false;
    w.tick(); w.tick();
    const host = w.one('#lab-strip'), box = host.parentNode.kids.filter((k) => k.tagName);
    eq('저장이 도중에 막히면 안내를 한 줄만 띄운다(문구는 그대로)', [w.all('.lab-note[data-notice="storage"]').length, w.text('.lab-note[data-notice="storage"]')], [1, G.notices.storage]);
    eq('안내는 띠 바로 아래에 놓인다', box[box.indexOf(host) + 1].getAttribute('class'), 'lab-notes');
    const c = runShell({ html: expPage, body: labBody, storage: blocked, backend: backend(false, false) });
    c.tick();
    eq('열 때부터 막힌 페이지는 안내가 한 줄이다', c.all('.lab-note[data-notice="storage"]').length, 1);
  }

  // 회차 띠: 주소의 닻이 가리키는 단계가 지금 칸이고, 닻이 바뀌면(hashchange) 띠를 다시 그린다
  const st = store();
  st.setItem('lab:progress', JSON.stringify(prog([], 2)));
  v = runShell({ html: expPage, body: labBody, storage: st, backend: backend(true, true), hash: '#exp-out_of_order' });
  const bar = () => [v.text('.lab-c-now'), (v.text('#lab-prev') || '').slice(0, 5), (v.text('#lab-next') || '').slice(0, 6)];
  eq('닻이 2b의 것인 주소로 열면 띠가 2-2 지금, 이전 2-1, 다음 2-3', bar(), ['2-2 지금', '← 2-1', '다음 2-3']);
  const todo = v.text('.lab-todo');
  v.win.location.hash = '#exp-late';
  v.fire('hashchange');
  eq('닻이 2c의 것으로 바뀌면 띠가 따라와 2-3 지금, 이전 2-2, 다음 2-4', bar(), ['2-3 지금', '← 2-2', '다음 2-4']);
  eq('닻이 바뀌어도 「지금 할 일」 상자의 글은 같다', [v.text('.lab-todo') === todo, v.all('.lab-todo .lab-todo-r').length], [true, 5]);
}

console.log(fail ? `\n✗ ${fail}건 실패 (통과 ${pass}건)` : `\n✓ 전부 통과 (${pass}건)`);
process.exit(fail ? 1 : 0);
