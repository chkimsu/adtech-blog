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
eq('준비된 페이지 25개', Object.keys(P.pages).filter((k) => P.pages[k].ready).sort(), ['batch', 'bypass', 'concepts', 'console', 'contract', 'deploy', 'depth', 'easy', 'experiments', 'features', 'flink', 'glossary', 'index', 'inspect', 'interview', 'latency', 'logs', 'monitor', 'platform', 'redis', 'serving', 'system-design', 'trace', 'training', 'two-tower']);
eq('API 테스트는 가상 랩 페이지이고 꺼 두는 조작부가 없다', [P.pages.console.ready, P.pages.console.src, P.pages.console.hold], [true, 'sim', []]);
eq('지연 분석은 기록 재생 페이지이고 꺼 두는 조작부가 없다', [P.pages.latency.ready, P.pages.latency.src, P.pages.latency.hold], [true, 'rec', []]);
eq('모니터링은 기록 재생 페이지이고 꺼 두는 조작부가 없다', [P.pages.monitor.ready, P.pages.monitor.src, P.pages.monitor.hold], [true, 'rec', []]);
eq('Flink 는 가상 랩 페이지이고 꺼 두는 조작부가 없다', [P.pages.flink.ready, P.pages.flink.src, P.pages.flink.hold], [true, 'sim', []]);
eq('배치는 기록 재생 페이지이고 준비 중으로 꺼 두는 조작부가 없다', [P.pages.batch.ready, P.pages.batch.src, P.pages.batch.hold], [true, 'rec', []]);
eq('피처와 학습 데이터는 기록 재생 페이지이고 준비 중으로 꺼 두는 조작부가 없다', [P.pages.features.ready, P.pages.features.src, P.pages.features.hold], [true, 'rec', []]);
eq('모델 학습과 배포는 기록 재생 페이지이고 준비 중으로 꺼 두는 조작부가 없다', [P.pages.training.ready, P.pages.training.src, P.pages.training.hold], [true, 'rec', []]);
eq('모델 API 스펙은 기록 재생 페이지이고 준비 중으로 꺼 두는 조작부가 없다', [P.pages.contract.ready, P.pages.contract.src, P.pages.contract.hold], [true, 'rec', []]);
eq('추천 서빙은 기록 재생 페이지이고 준비 중으로 꺼 두는 조작부가 없다', [P.pages.serving.ready, P.pages.serving.src, P.pages.serving.hold], [true, 'rec', []]);
eq('투 타워는 기록 재생 페이지이고 준비 중으로 꺼 두는 조작부가 없다', [P.pages['two-tower'].ready, P.pages['two-tower'].src, P.pages['two-tower'].hold], [true, 'rec', []]);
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
eq('기록 안내 줄을 붙이는 페이지는 실험, API 테스트, 지연 분석, 모니터링, Flink, 배치, 피처와 학습 데이터, 모델 학습과 배포, 투 타워, 추천 서빙, 모델 API 스펙', (G.recPages || {}).pipeline, ['experiments', 'console', 'latency', 'monitor', 'flink', 'batch', 'features', 'training', 'two-tower', 'serving', 'contract', 'deploy']);
const nt = G.notices || {};
eq('안내 칸 일곱에 글이 있다', ['storage', 'resetFailed', 'rec', 'recPage', 'notRecorded', 'recSettings', 'notListed'].map((k) => typeof nt[k] === 'string' && nt[k].length > 0), [true, true, true, true, true, true, true]);
eq('안내 칸은 이 일곱과 새 여섯 칸(originOnly, recOrder, recPageLab, recReset, recResetTip, recResetTipLab)이다', Object.keys(nt).sort(), ['notListed', 'notRecorded', 'originOnly', 'rec', 'recOrder', 'recPage', 'recPageLab', 'recReset', 'recResetTip', 'recResetTipLab', 'recSettings', 'resetFailed', 'storage']);
eq('되돌리기 단추의 랩별 title 은 검색 랩만 있다', nt.recResetTipLab, { search: '이 랩의 기록 재생 단추를 누르기 전 처음 화면으로 돌아갑니다. 체크한 기록은 남습니다.' });
{
  const s3e = G.labs.filter((l) => l.id === 'search')[0].rounds.filter((r) => r.n === 3)[0].steps.filter((x) => x.id === '3e')[0];
  eq('검색 랩 3회차 3e 의 할 일 글', s3e.do, '17번 실험(쓰기와 읽기 분리)에서 「켜기」를 누르고 20초쯤 뒤 「끄기」를 누릅니다. 원본 랩에서는 2분 뒤에 끄며 이 페이지에서는 그 진행을 줄여서 보여 줍니다');
}
eq('되돌리기 단추의 글과 title 은 새 문구 그대로다', [nt.recReset, nt.recResetTip], ['누르기 전으로 되돌리기', '이 랩의 기록 재생 단추를 누르기 전 처음 화면으로 돌아갑니다. 가상 랩에 보낸 이벤트와 체크한 기록은 남습니다.']);
eq('없앤 조작부 옆 글(originOnly)과 기록한 순서 줄의 글(recOrder)은 새 문구 그대로다', [nt.originOnly, nt.recOrder], ['원본 랩에서만', '이 페이지의 단추는 원본 랩에서 순서대로 한 번씩 눌러 기록한 것이라 순서를 건너뛰어 누르면 앞 단추의 결과가 이미 든 화면이 나옵니다.']);
const isPlain = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const OO = (G.offOrigin || {}).pipeline, RP = (G.recPart || {}).pipeline;
eq('offOrigin.pipeline 은 페이지마다 선택자 글자의 배열이다', isPlain(OO) && Object.keys(OO).every((k) => Array.isArray(OO[k]) && OO[k].every((s) => typeof s === 'string' && s !== '')), true);
eq('recPart.pipeline 은 recPages 의 페이지마다 0 이상의 정수다', isPlain(RP) && Object.keys(RP).every((k) => G.recPages.pipeline.indexOf(k) >= 0 && Number.isInteger(RP[k]) && RP[k] >= 0), true);
// Flink 는 「찍고 멈추기」를 없앤 조작부로 두고, 맨 위 줄은 둘째 기록 파일의 날짜와 양을 쓴다. 데이터 단추가 가상 랩이라 기록한 순서 줄은 없다
eq('Flink 의 없앤 조작부, 맨 위 줄의 기록 파일 번호, 기록한 순서 줄', [OO.flink, RP.flink, ((G.scenePages || {}).pipeline || []).indexOf('flink')], [['#fo-sp-stop'], 1, -1]);
// 배치는 백필 단추만 없앤 조작부로 올린다(안내 글이 선택자마다 하나씩 생기므로 날짜 입력 둘은 화면 코드가 끈다). 단추를 기록한 순서가 화면에 드러나는 장면 페이지다
eq('배치의 없앤 조작부, 맨 위 줄의 기록 파일 번호, 기록한 순서 줄', [OO.batch, RP.batch, ((G.scenePages || {}).pipeline || []).indexOf('batch') >= 0], [['#b-backfill'], 1, true]);
// 피처와 학습 데이터는 없앤 조작부가 없고 맨 위 줄은 둘째 기록 파일의 값을 쓴다. 단추 넷이 장면(ctr)을 옮기므로 기록한 순서 줄이 있다
eq('피처와 학습 데이터의 없앤 조작부, 맨 위 줄의 기록 파일 번호, 기록한 순서 줄', [OO.features, RP.features, ((G.scenePages || {}).pipeline || []).indexOf('features') >= 0], [undefined, 1, true]);
// 모델 학습과 배포는 없앤 조작부가 없고 맨 위 줄은 둘째 기록 파일의 값을 쓴다. 단추가 장면(model, blocks)을 옮기므로 기록한 순서 줄이 있다
eq('모델 학습과 배포의 없앤 조작부, 맨 위 줄의 기록 파일 번호, 기록한 순서 줄', [OO.training, RP.training, ((G.scenePages || {}).pipeline || []).indexOf('training') >= 0], [['#m-reset-stats'], 1, true]);
// 투 타워는 없앤 조작부가 없고 맨 위 줄은 둘째 기록 파일의 날짜와 양을 쓴다. 단추가 장면을 옮기지 않으므로 기록한 순서 줄은 없다
eq('투 타워의 없앤 조작부, 맨 위 줄의 기록 파일 번호, 기록한 순서 줄', [OO['two-tower'], RP['two-tower'], ((G.scenePages || {}).pipeline || []).indexOf('two-tower')], [undefined, 1, -1]);
// 추천 서빙은 없앤 조작부가 없고 맨 위 줄은 둘째 기록 파일의 값을 쓴다. 영상 넣기, 지우기, 다시 색인이 장면(ann)을 옮기므로 기록한 순서 줄이 있다
eq('추천 서빙의 없앤 조작부, 맨 위 줄의 기록 파일 번호, 기록한 순서 줄', [OO.serving, RP.serving, ((G.scenePages || {}).pipeline || []).indexOf('serving') >= 0], [undefined, 1, true]);
// 모델 API 스펙은 집계 지우기와 노출 로그 비우기를 없앤 조작부로 두고(그 뒤의 화면이 기록에 없다) 맨 위 줄은 둘째 기록 파일의 값을 쓴다.
// 영상 저장소, 횟수, 노출 로그가 장면(store, count, serve)을 옮기므로 기록한 순서 줄이 있고, 없앤 두 경로는 gone 에 있다
eq('모델 API 스펙의 없앤 조작부, 맨 위 줄의 기록 파일 번호, 기록한 순서 줄', [OO.contract, RP.contract, ((G.scenePages || {}).pipeline || []).indexOf('contract') >= 0], [['#f-reset', '#sv-clear'], 1, true]);
eq('없앤 두 조작부가 부르는 경로는 gone 에 있다', ['/model-api/v0/features/reset', '/model-api/v0/serve/clear'].map((p) => G.gone.pipeline.some((g) => g[0] === 'POST' && g[1] === p)), [true, true]);
// recOrder 줄은 recPage 줄 다음에만 그리므로 scenePages 의 페이지는 recPages 에도 있어야 한다. 장면이 없는 deploy, two-tower 는 넣지 않는다
const SP = (G.scenePages || {}).pipeline;
eq('scenePages.pipeline 은 recPages 에 있는 페이지 id 의 배열이고 deploy, two-tower 는 없다',
  [Array.isArray(SP) && SP.every((k) => typeof k === 'string' && G.recPages.pipeline.indexOf(k) >= 0), Array.isArray(SP) && ['deploy', 'two-tower'].filter((k) => SP.indexOf(k) >= 0).length], [true, 0]);
eq('recPage 의 자리 셋이 하나씩 있다', ['{date}', '{kafka}', '{pairs}'].map((t) => (nt.recPage || '').split(t).length - 1), [1, 1, 1]);
eq('회차 다섯이 모두 준비되었고 단계 수는 6, 7, 11, 7, 13이다', P.rounds.map((r) => [r.n, r.ready, r.steps.length, 'count' in r]), [[1, true, 6, false], [2, true, 7, false], [3, true, 11, false], [4, true, 7, false], [5, true, 13, false]]);
eq('4, 5회차는 다른 회차와 같은 모양(ready, say, steps)이다', [P.rounds[3], P.rounds[4]].map((r) => [r.ready, typeof r.say === 'string' && r.say.length > 0, Array.isArray(r.steps)]), [[true, true, true], [true, true, true]]);
eq('4회차 단계 id 와 페이지', P.rounds[3].steps.map((s) => s.id + ':' + s.page), ['4a:flink', '4b:flink', '4c:flink', '4d:flink', '4e:batch', '4f:batch', '4g:batch']);
eq('5회차 단계 id 와 페이지(5f, 5g가 5h 뒤에 온다)', P.rounds[4].steps.map((s) => s.id + ':' + s.page),
  ['5a:training', '5b:training', '5c:training', '5d:training', '5e:training', '5h:contract', '5i:contract', '5j:contract', '5k:contract', '5f:platform', '5g:interview', '5m:system-design', '5l:system-design']);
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
eq('콘솔의 예시 35개를 읽는다', [PR.items.length, PR.fails], [35, []]);
eq('준비 중 예시는 없다', waitP.map((x) => x.method + ' ' + x.path), []);
// 장면이 든 둘째 기록 파일도 함께 읽어 기록이 답하는 예시를 센다
const RB = require('../js/lab-rec-pipeline-b.js');
const recAll = C.recPaths(R.items.concat(RB.items));
const recP = readyP.filter((x) => simP.indexOf(x) < 0 && C.recFits(x.method + ' ' + bare(x.path), recAll));
eq('예시 35개는 엔진 26개와 기록 9개로 남김없이 나뉜다', [readyP.length, simP.length, recP.length], [35, 26, 9]);
eq('gone.pipeline 은 [메서드, 경로] 줄이고 pending 과 겹치지 않는다',
  [Array.isArray((G.gone || {}).pipeline) && G.gone.pipeline.every((r) => Array.isArray(r) && r.length === 2 && r.every((x) => typeof x === 'string')), G.gone.pipeline.filter(([m, p]) => fitsAny((G.pending || {}).pipeline || [], { method: m, path: p })).length], [true, 0]);
eq('gone 의 경로는 예시 목록에 없다(「준비 중」을 붙이는 데 쓰지 않는다)', PR.items.filter((x) => fitsAny((G.gone || {}).pipeline || [], x)).length, 0);
eq('기록 파일 A 가 답하는 예시 2개는 기록 항목과 메서드, 경로, 쿼리까지 같다',
  recP.filter((x) => R.items.some((it) => it.m === x.method && bare(it.p) === bare(x.path))).map((x) => [x.method + ' ' + x.path, R.items.some((it) => it.m === x.method && it.p === x.path)]),
  [['POST /experiment/single-vs-batch?n=100', true], ['POST /chaos/burst?n=200&concurrency=50&client=noisy&quiet_n=20', true]]);
eq('기록 파일 B 가 답하는 예시 7개는 모델 예시 7개이고 경로가 기록 항목에 있다',
  [recP.filter((x) => RB.items.some((it) => it.m === x.method && bare(it.p) === bare(x.path)) && !R.items.some((it) => it.m === x.method && bare(it.p) === bare(x.path))).map((x) => x.method + ' ' + x.path)],
  [['POST /model/predict-pair', 'POST /model/predict', 'GET /model/info', 'POST /model/train', 'GET /model/runs', 'POST /model/reload', 'POST /model-api/v0/score-all?debug=1']]);
eq('페이지 맨 위 안내의 자리 셋', ['{date}', '{kafka}', '{pairs}'].map((p) => (nt.recPage || '').split(p).length - 1), [1, 1, 1]);

// 페이지 맨 위 줄은 자리만 있는 틀 글로 본다
const REC = { at: '2026-01-01', lab: { feature_pairs: 5, kafka_end_total: 9 } };
eq('기록 안내 줄의 날짜와 두 수', L.recPageLine('{date}|{kafka}|{pairs}', REC), '2026년 1월 1일|9|5');
eq('기록 안내 줄이 비었으면 빈 문자열', L.recPageLine('', REC), '');
eq('기록이 없으면 빈 문자열', L.recPageLine('{date}', undefined), '');
eq('기록 안내 줄의 수는 천 단위로 끊는다', L.recPageLine('{kafka} {pairs}', { at: '2026-12-09', lab: { feature_pairs: 708, kafka_end_total: 5340 } }), '5,340 708');
eq('기록 안내 줄의 날짜는 앞의 0을 뺀다', L.recPageLine('{date}', { at: '2026-12-09', lab: { feature_pairs: 1, kafka_end_total: 1 } }), '2026년 12월 9일');
eq('날짜나 양이 깨졌으면 빈 문자열', [L.recPageLine('{date}', { at: '12/09', lab: REC.lab }), L.recPageLine('{kafka}', { at: REC.at, lab: { feature_pairs: 5 } }), L.recPageLine('{pairs}', { at: REC.at })], ['', '', '']);

// 랩마다 다른 맨 위 줄: 검색 랩 문구는 날짜와 기록 파일 lab 칸의 같은 이름 숫자로 채운다
const SREC = { at: '2026-12-14', lab: { docs: 30000, queries: 13 } };
const SW = nt.recPageLab && nt.recPageLab.search;
eq('검색 랩 문구는 날짜와 문서 수 자리를 하나씩 가진다', ['{date}', '{docs}'].map((t) => (SW || '').split(t).length - 1), [1, 1]);
eq('recPageLab: 검색 랩 문구가 날짜와 문서 수로 채워진다', L.recPageText({ notices: nt }, 'search', SREC), '이 페이지의 상태 값과 측정값은 2026년 12월 14일에 원본 랩에서 기록했습니다. 기록을 시작할 때 읽기 인덱스에는 문서 30,000건이 들어 있었습니다.');
eq('recPageLab: lab.docs 가 없으면 빈 글', [L.recPageText({ notices: nt }, 'search', { at: SREC.at, lab: { queries: 13 } }), L.recPageText({ notices: nt }, 'search', { at: SREC.at }), L.recPageText({ notices: nt }, 'search', { at: SREC.at, lab: { docs: '3' } })], ['', '', '']);
eq('recPageLab: 날짜가 깨졌으면 빈 글', L.recPageText({ notices: nt }, 'search', { at: '12/14', lab: SREC.lab }), '');
eq('recPageLab: 모르는 {이름} 이 남으면 빈 글', [L.recPageLineLab('{date} {nope}', SREC), L.recPageLineLab('{docs} {constructor}', SREC)], ['', '']);
eq('recPageLab: 자리가 없는 글은 그대로, 비었거나 기록이 없으면 빈 글', [L.recPageLineLab('가나다', SREC), L.recPageLineLab('', SREC), L.recPageLineLab('{docs}', undefined)], ['가나다', '', '']);
eq('recPageLab: 천 단위 쉼표는 지금 방식 그대로', L.recPageLineLab('{docs}', { at: SREC.at, lab: { docs: 1234567 } }), '1,234,567');
eq('recPageLab: 파이프라인은 지금 문구 그대로(kafka 와 pairs 가 없으면 빈 글까지)', [L.recPageText({ notices: nt }, 'pipeline', REC), L.recPageText({ notices: nt }, 'pipeline', { at: REC.at, lab: { docs: 1 } }), L.recPageText({ notices: nt }, 'pipeline', REC) === L.recPageLine(nt.recPage, REC)], [L.recPageLine(nt.recPage, REC), '', true]);
eq('recPageLab: 그 랩 문구가 없으면 recPage 로 돌아간다', L.recPageText({ notices: { recPage: '{kafka}' } }, 'x', REC), '9');

// 페이지 맨 위 줄이 쓰는 기록 파일: recPart 에 적힌 번호의 LabRec.parts 값이고 적지 않았으면 0(첫 파일)이다
const REC2 = { at: '2026-01-01', lab: REC.lab, parts: [{ at: '2026-01-01', lab: REC.lab }, { at: '2026-02-03', lab: { feature_pairs: 3, kafka_end_total: 7 } }] };
const GP = { recPages: { pipeline: ['experiments', 'flink'] }, recPart: { pipeline: { flink: 1, bad: 2, neg: -1 } } };
eq('recPart: 적힌 번호의 파일 값, 없으면 첫 파일', [L.recPart(GP, 'pipeline', 'flink', REC2), L.recPart(GP, 'pipeline', 'experiments', REC2)],
  [{ at: '2026-02-03', lab: { feature_pairs: 3, kafka_end_total: 7 } }, { at: '2026-01-01', lab: REC.lab }]);
eq('recPart: 없는 파일 번호, 음수, 기록이 없으면 null', [L.recPart(GP, 'pipeline', 'bad', REC2), L.recPart(GP, 'pipeline', 'neg', REC2), L.recPart(GP, 'pipeline', 'flink', undefined)], [null, null, null]);
eq('recPart: parts 가 없는 기록은 첫 파일만 LabRec 의 at, lab', [L.recPart(GP, 'pipeline', 'experiments', REC), L.recPart(GP, 'pipeline', 'flink', REC)], [{ at: REC.at, lab: REC.lab }, null]);
eq('recPart: 길잡이에 recPart 칸이 없으면 첫 파일', L.recPart({}, 'pipeline', 'flink', REC2), { at: '2026-01-01', lab: REC.lab });
eq('recPart 로 고른 파일의 날짜와 양으로 맨 위 줄을 채운다', L.recPageLine('{date} {kafka} {pairs}', L.recPart(GP, 'pipeline', 'flink', REC2)), '2026년 2월 3일 7 3');
// 기록한 순서 줄(recOrder)은 scenePages 에 있는 페이지만 그린다. 어느 기록 파일을 쓰는지(recPart)와는 상관없다
const GS = Object.assign({}, GP, { scenePages: { pipeline: ['experiments', 'flink'] } });
eq('recOrder 줄은 scenePages 에 있는 페이지만', ['flink', 'experiments', 'bad', 'nope', 'constructor'].map((p) => L.recOrderPage(GS, 'pipeline', p)), [true, true, false, false, false]);
eq('recPart 가 1 이어도 scenePages 에 없거나 칸이 배열이 아니면 그리지 않는다', [L.recOrderPage(GP, 'pipeline', 'flink'), L.recOrderPage({ scenePages: { pipeline: 'flink' } }, 'pipeline', 'flink'), L.recOrderPage(GS, 'search', 'flink')],
  [false, false, false]);
// 장면만 되돌리는 단추(notices.recReset)는 장면이 있는 페이지이고 단추 글이 있을 때만 그린다
const GR = Object.assign({}, GS, { notices: { recReset: '되돌리기' } });
eq('recResetShown: 장면이 있는 페이지이고 글이 있을 때만', [L.recResetShown(GR, 'pipeline', 'flink'), L.recResetShown(GR, 'pipeline', 'experiments')], [true, true]);
eq('recResetShown: 글이 비었거나 칸이 없으면 그리지 않는다', [L.recResetShown(Object.assign({}, GS, { notices: { recReset: '' } }), 'pipeline', 'flink'), L.recResetShown(GS, 'pipeline', 'flink'), L.recResetShown(Object.assign({}, GS, { notices: { recReset: 3 } }), 'pipeline', 'flink')], [false, false, false]);
eq('recResetShown: scenePages 에 없는 페이지(가상 랩, 장면 없는 기록 재생)는 그리지 않는다', [L.recResetShown(GR, 'pipeline', 'bad'), L.recResetShown(GR, 'pipeline', 'two-tower'), L.recResetShown(GR, 'search', 'flink'), L.recResetShown(GP, 'pipeline', 'flink')], [false, false, false, false]);
// 블로그 판에서 없앤 조작부(offOrigin)의 선택자 목록. 문자열만 남기고 없으면 빈 배열이다
const GO = { offOrigin: { pipeline: { batch: ['#a-btn', '', 3, '#b-btn'], flink: 'x' } } };
eq('offOrigin: 페이지의 선택자 목록', [L.originControls(GO, 'pipeline', 'batch'), L.originControls(GO, 'pipeline', 'flink'), L.originControls(GO, 'pipeline', 'nope'), L.originControls({}, 'pipeline', 'batch'), L.originControls(GO, 'pipeline', 'constructor')],
  [['#a-btn', '#b-btn'], [], [], [], []]);
eq('offOrigin: 돌려준 목록을 고쳐도 길잡이 데이터는 그대로', (L.originControls(GO, 'pipeline', 'batch').push('#c'), GO.offOrigin.pipeline.batch.length), 4);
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
// 4회차가 열려 있으므로 준비 안 된 회차는 길잡이 데이터를 복사해 4회차를 닫은 것으로 본다
const G4 = JSON.parse(JSON.stringify(G3));
G4.labs[0].rounds[3] = { n: 4, title: 'x', ready: false, count: 7 };
eq('표지 탭: 준비 안 된 회차는 고르지 않는다(4회차를 닫은 복사본)', L.coverRound(G4, 'pipeline', prog([], 1), 4), 1);
eq('표지 탭: 4회차가 열려 있으면 고를 수 있다', L.coverRound(G3, 'pipeline', prog([], 1), 4), 4);
let m = L.strip(G, 'pipeline', 'index', prog([]));
eq('처음 개요', [m.mode, m.round.n, m.cells.map((c) => c.label + ':' + c.state).join(' '), m.prev, m.next.href], ['round', 1, '1-1:now 1-2:todo 1-3:todo 1-4:todo 1-5:todo 1-6:todo', null, 'lab-pipeline-trace.html#sec-trace']);
m = L.strip(G, 'pipeline', 'index', prog(['1a', '1b', '1c']));
eq('세 단계 뒤 개요는 1-4가 지금', [m.cells.find((c) => c.state === 'now').label, m.prev.href, m.next.href, m.todo.map((x) => x.key + ':' + x.done)],
   ['1-4', 'lab-pipeline-experiments.html#exp-sample', 'lab-pipeline-index.html#sec-arch', ['pipeline:1a:true', 'pipeline:1d:false', 'pipeline:1e:false']]);
m = L.strip(G, 'pipeline', 'glossary', prog(['1a', '1b', '1c', '1d', '1e']));
eq('마지막 단계의 다음은 표지', m.next.href, 'labs.html#guide');
eq('1회차를 끝내면 다음 할 일은 2회차 2a다', (L.nextStep(G, 'pipeline', prog(['1a', '1b', '1c', '1d', '1e', '1f'])) || {}).id, '2a');
eq('2회차를 끝내면 다음 할 일은 3회차 3a다', (L.nextStep(G, 'pipeline', prog(P.rounds[0].steps.concat(P.rounds[1].steps).map((s) => s.id))) || {}).id, '3a');
const idsTo = (n) => P.rounds.filter((r) => r.n <= n).flatMap((r) => r.steps.map((s) => s.id));
eq('3회차를 끝내면 다음 할 일은 4a, 4회차를 끝내면 5a다', [3, 4].map((n) => (L.nextStep(G, 'pipeline', prog(idsTo(n))) || {}).id), ['4a', '5a']);
eq('다섯 회차를 다 끝내면 다음 할 일이 없다', L.nextStep(G, 'pipeline', prog(P.rounds.filter((r) => r.ready).flatMap((r) => r.steps.map((s) => s.id)))), null);
const st = store(); L.setDone(st, 'pipeline:1a', true); L.setDone(st, 'pipeline:1b', true); L.setDone(st, 'pipeline:1a', false);
eq('체크와 해제', L.read(st).done, ['pipeline:1b']);
eq('저장이 깨졌으면 빈 기록', L.read({ getItem: () => '{oops' }), { done: [], round: {} });

// 회차 밖의 준비된 페이지는 이 단계에 없으므로 데이터를 복사해 glossary 를 1회차 단계에서 뺀다
const G2 = JSON.parse(JSON.stringify(G));
G2.labs[0].rounds[0].steps = G2.labs[0].rounds[0].steps.filter((s) => s.page !== 'glossary');
m = L.strip(G2, 'pipeline', 'glossary', prog([]));
eq('회차 밖 페이지는 차례 모드', [m.mode, m.index, m.total, m.back.href], ['toc', 24, 25, 'lab-pipeline-index.html#sec-arch']);
m = L.strip(G, 'pipeline', 'latency', prog([]));
eq('1회차를 보는 중 지연 분석은 1회차 단계가 없어 차례 모드의 열일곱째', [m.mode, m.index, m.total], ['toc', 17, 25]);
m = L.strip(G, 'pipeline', 'monitor', prog([]));
eq('1회차를 보는 중 모니터링은 1회차 단계가 없어 차례 모드의 열아홉째', [m.mode, m.index, m.total], ['toc', 19, 25]);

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
// 모든 페이지가 열려 있으므로 준비 안 된 페이지는 코어와 배포를 준비 안 됨으로 바꾼 사본으로 본다
const GNR = JSON.parse(JSON.stringify(G));
GNR.labs[0].pages.deploy.ready = false;
m = L.strip(GNR, 'pipeline', 'deploy', prog([]));
eq('준비 안 된 페이지의 차례 순서는 null', [m.mode, m.index, m.total], ['toc', null, 24]);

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
eq('표지 탭: 다섯 회차를 다 끝내 다음 할 일이 없으면 하던 회차다', L.coverRound(G, 'pipeline', prog(allSteps, 2), null), 2);

// 4, 5회차의 띠. 4a는 이전이 없고 5회차 마지막 단계의 다음은 표지다
m = L.strip(G, 'pipeline', 'flink', prog([], 4));
eq('4회차 첫 단계 4a의 띠는 이전이 없고 다음은 4b다', [m.mode, m.round.n, m.cells.length, nowOf(m), m.prev, stepOf(m.next)], ['round', 4, 7, '4-1', null, '4-2']);
m = L.strip(G, 'pipeline', 'batch', prog([], 4));
eq('4회차의 배치 페이지는 4e가 지금 칸이고 이전은 4d다', [nowOf(m), stepOf(m.prev), stepOf(m.next)], ['4-5', '4-4', '4-6']);
m = L.strip(G, 'pipeline', 'system-design', prog(['5m', '5l'], 5));
eq('5회차 마지막 단계는 설계 면접 페이지에 있고 다음은 표지다', [m.mode, m.round.n, m.cells.length, nowOf(m), m.next.cover, m.next.href], ['round', 5, 13, '5-13', true, 'labs.html#guide']);
m = L.strip(G, 'search', 'index', { done: [], round: { search: 5 } }, '#sec-arch');
eq('검색 랩 5회차 마지막 단계 다음의 표지 링크는 랩을 싣는다', [m.next.cover, m.next.href], [true, 'labs.html?lab=search#guide']);
// 학습 페이지의 5회차 단계 다섯은 닻 셋에 나뉜다(한 닻에 둘, 다른 닻에 둘, 또 다른 닻에 하나)
const trainSteps = P.rounds[4].steps.filter((s) => s.page === 'training');
const trainAnchors = trainSteps.map((s) => s.href.split('#')[1]);
const anchorGroups = trainAnchors.filter((a, i) => trainAnchors.indexOf(a) === i).map((a) => trainSteps.filter((s) => s.href.split('#')[1] === a));
eq('학습 페이지의 5회차 단계는 한 닻에 둘, 한 닻에 둘, 한 닻에 하나다', anchorGroups.map((g) => g.length).sort(), [1, 2, 2]);
const nowAt = (done, a) => nowOf(L.strip(G, 'pipeline', 'training', prog(done, 5), a));
anchorGroups.forEach((g) => {
  const a = '#' + g[0].href.split('#')[1], label = (s) => '5-' + (P.rounds[4].steps.indexOf(s) + 1);
  const ids = g.map((s) => s.id);
  eq('학습 페이지의 닻 ' + a + ': 체크하지 않은 첫 단계가 지금이고 모두 체크했으면 마지막이다',
    [nowAt([], a), nowAt(ids.slice(0, 1), a), nowAt(ids, a)], [label(g[0]), label(g[g.length > 1 ? 1 : 0]), label(g[g.length - 1])]);
});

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
eq('결과 칸, API 테스트 상태 줄, 모델 상자가 모두 labRecNote 로 안내를 고른다', (uiSrc.match(/labRecNote\(rec\.resp, \(window\.LabGuide \|\| \{\}\)\.notices \|\| \{\}\)/g) || []).length, 3);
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
    get disabled() { return 'disabled' in this.attrs; }
    set disabled(v) { if (v) this.attrs.disabled = ''; else delete this.attrs.disabled; }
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
    focus() { this.focused = true; }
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
  const win = { document: doc, LabGuide: o.guide || G, LAB_BACKEND: o.backend, LabRec: o.rec, localStorage: o.storage,
    history: o.history, location: { search: o.search || '', hash: o.hash || '', pathname: o.pathname || '/page.html', href: 'http://lab.test/page.html', origin: 'http://lab.test', reload: () => { reloads.n += 1; } },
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
  // 5개 회차가 모두 열려 있으므로 4회차를 닫은 길잡이 데이터 복사본으로 「준비 안 된 회차는 단계 수만 보인다」를 본다
  const Gn = JSON.parse(JSON.stringify(G));
  Gn.labs[0].rounds[3] = { n: 4, title: Gn.labs[0].rounds[3].title, ready: false, count: 7 };
  v = runShell({ html: { 'data-lab': 'cover' }, body: coverBody, storage: store(), guide: Gn });
  const tab4 = v.one('#lab-rt-4'), tab5 = v.one('#lab-rt-5');
  eq('4회차를 닫은 복사본: 4회차 탭은 꺼져 있고 0/7과 준비 중만 보이며 5회차 탭은 열려 있다',
    [tab4.disabled, tab4.textContent.indexOf('0/7') >= 0, tab4.textContent.indexOf('준비 중') >= 0, tab5.disabled, tab5.textContent.indexOf('0/13') >= 0], [true, true, true, false, true]);
  v = runShell({ html: { 'data-lab': 'cover' }, body: coverBody, storage: store() });
  eq('회차 다섯이 모두 열린 표지: 탭 다섯이 모두 켜져 있고 준비 중 표시가 없다', [v.all('#lab-gd .lab-rt button').filter((b) => b.disabled).length, v.all('#lab-gd .lab-rt .lab-src-w').length], [0, 0]);
  v = runShell({ html: { 'data-lab': 'cover' }, body: coverBody, storage: store() });
  eq('표지에서 저장이 되면 저장 안내 줄이 없다', [v.all('.lab-note').length, v.all('#lab-gd .lab-gr').length], [0, 6]);

  // 회차가 열린 랩이 둘이면 회차 탭 위에 랩 탭이 있고, 처음에는 첫 랩(파이프라인)이 보이며 진행 기록은 랩마다 따로다
  const sm = 'x 파이프라인 랩을 따라가는 길';
  const coverBody2 = [['section', { id: 'guide' }, ['div', { class: 'lab-maph' }, ['h2', {}, '회차 길잡이'], ['small', {}, sm]], ['div', { class: 'lab-gd', id: 'lab-gd' }]]];
  const st2 = store();
  v = runShell({ html: { 'data-lab': 'cover' }, body: coverBody2, storage: st2 });
  eq('표지: 랩 탭은 파이프라인, 검색 랩, 에이전트 랩 셋이고 처음에는 파이프라인의 회차 5개와 1회차 단계 6개', [v.all('#lab-gd .lab-lt button').map((b) => [b.textContent, b.getAttribute('aria-pressed')]), v.all('#lab-gd .lab-rt button').length, v.all('#lab-gd .lab-gr').length, v.text('.lab-maph small')], [[['파이프라인 랩', 'true'], ['검색 랩', 'false'], ['에이전트 랩', 'false']], 5, 6, sm]);
  v.one('#lab-lt-search').fire('click');
  eq('표지: 검색 랩 탭을 누르면 검색 랩의 회차 5개와 1회차 단계 7개가 보이고 설명 줄의 랩 이름이 바뀐다', [v.all('#lab-gd .lab-rt button').length, v.all('#lab-gd .lab-gr').length, v.one('#lab-lt-search').getAttribute('aria-pressed'), v.text('.lab-maph small'), v.all('#lab-gd .lab-go')[0].getAttribute('href')], [5, 7, 'true', 'x 검색 랩을 따라가는 길', 'lab-search-concepts.html#c-inverted']);
  const cb1 = v.all('#lab-gd .lab-cbx')[0]; cb1.checked = true; cb1.fire('change');
  eq('표지: 검색 랩 1a 를 체크해도 파이프라인 1a 는 그대로다', [L.read(st2).done, v.one('#lab-rt-1').textContent.indexOf('1/7') >= 0], [['search:1a'], true]);
  v.one('#lab-lt-pipeline').fire('click');
  eq('표지: 파이프라인 탭으로 돌아가면 파이프라인 1회차 0/6', [v.one('#lab-rt-1').textContent.indexOf('0/6') >= 0, v.all('#lab-gd .lab-gr').length], [true, 6]);

  // 표지는 ?lab= 값으로 처음 보일 랩을 고른다
  {
    const sm0 = 'x 파이프라인 랩을 따라가는 길';
    const cb = [['section', { id: 'guide' }, ['div', { class: 'lab-maph' }, ['h2', {}, '회차 길잡이'], ['small', {}, sm0]], ['div', { class: 'lab-gd', id: 'lab-gd' }]]];
    const first = (search) => { const vv = runShell({ html: { 'data-lab': 'cover' }, body: cb, storage: store(), search: search }); return [vv.one('#lab-lt-search').getAttribute('aria-pressed'), vv.all('#lab-gd .lab-gr').length]; };
    eq('표지: ?lab=search 이면 검색 랩 탭이 처음에 열린다', first('?lab=search'), ['true', 7]);
    eq('표지: 값이 없거나 모르는 랩이거나 다른 값과 함께 와도 규칙대로다', [first(''), first('?lab=nope'), first('?embed=1'), first('?embed=1&lab=search'), first('?lab=pipeline')], [['false', 6], ['false', 6], ['false', 6], ['true', 7], ['false', 6]]);
  }

  // 회차가 열린 랩이 하나뿐이면(검색 랩과 에이전트 랩을 닫은 복사본) 랩 탭이 없고 머리 글은 원래 문장 그대로다
  {
    const GOne = { labs: G.labs.map((l) => (l.id === 'search' || l.id === 'agent' ? Object.assign({}, l, { ready: false }) : l)), cover: G.cover, notices: G.notices };
    const w = runShell({ html: { 'data-lab': 'cover' }, body: coverBody2, storage: store(), guide: GOne });
    eq('표지: 회차가 열린 랩이 하나뿐이면 랩 탭이 없고 머리 글이 원래 문장 그대로다', [w.all('#lab-gd .lab-lt').length, w.all('#lab-gd .lab-rt button').length, w.text('.lab-maph small')], [0, 5, sm]);
  }
  // 실제 labs.html 의 머리 문장에는 첫 랩의 이름이 들어 있다(머리 글의 랩 이름 바꾸기가 이 문장을 바탕으로 한다)
  {
    const m = /<div class="lab-maph">[\s\S]*?<small>([^<]*)<\/small>/.exec(readT('labs.html'));
    eq('labs.html 의 머리 문장(.lab-maph small)에 첫 랩의 이름이 들어 있다', [!!m, !!m && m[1].indexOf(G.labs[0].title) >= 0], [true, true]);
    const w = runShell({ html: { 'data-lab': 'cover' }, body: [['section', { id: 'guide' }, ['div', { class: 'lab-maph' }, ['h2', {}, '회차 길잡이'], ['small', {}, m ? m[1] : '']], ['div', { class: 'lab-gd', id: 'lab-gd' }]]], storage: store(), search: '?lab=search' });
    eq('?lab=search 로 처음 열면 머리 글의 랩 이름이 검색 랩 이름이다', [w.text('.lab-maph small').indexOf(G.labs[1].title) >= 0, w.text('.lab-maph small').indexOf(G.labs[0].title) >= 0], [true, false]);
  }
  // 랩 탭을 누르면 주소의 lab 값이 바뀐다. 다른 값과 # 뒤는 그대로이고 기록은 늘지 않으며 history 가 없어도 오류가 없다
  {
    const calls = [];
    const hist = { state: { k: 1 }, replaceState: (st, t, url) => { calls.push(url); } };
    const w = runShell({ html: { 'data-lab': 'cover' }, body: coverBody2, storage: store(), history: hist, search: '?embed=1', hash: '#guide', pathname: '/labs.html' });
    w.one('#lab-lt-search').fire('click');
    w.one('#lab-lt-pipeline').fire('click');
    eq('표지: 랩 탭을 누르면 주소의 lab 값이 바뀌고(검색 랩은 lab=search, 첫 랩은 값 없음) embed=1 과 #guide 가 남는다', calls, ['/labs.html?embed=1&lab=search#guide', '/labs.html?embed=1#guide']);
    const calls2 = [];
    const w2 = runShell({ html: { 'data-lab': 'cover' }, body: coverBody2, storage: store(), history: { replaceState: (st, t, url) => { calls2.push(url); } }, search: '?lab=search&embed=1' });
    w2.one('#lab-lt-pipeline').fire('click');
    eq('표지: 처음부터 lab 값이 있어도 첫 랩을 누르면 lab 값만 빠지고 다른 값은 남는다(주소에 # 가 없으면 그대로 없다)', calls2, ['/page.html?embed=1']);
    let threw = null;
    try { const w3 = runShell({ html: { 'data-lab': 'cover' }, body: coverBody2, storage: store() }); w3.one('#lab-lt-search').fire('click'); w3.one('#lab-lt-pipeline').fire('click'); } catch (e) { threw = String(e); }
    eq('표지: history 가 없는 환경에서도 랩 탭을 눌러 오류가 나지 않는다', threw, null);
    const w4 = runShell({ html: { 'data-lab': 'cover' }, body: coverBody2, storage: store(), history: {} });
    let threw4 = null;
    try { w4.one('#lab-lt-search').fire('click'); } catch (e) { threw4 = String(e); }
    eq('표지: replaceState 가 없는 history 에서도 오류가 나지 않는다', threw4, null);
  }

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

console.log('그리기 부분 — 기록 파일 번호로 고른 맨 위 줄, 기록한 순서 줄, 없앤 조작부');
{
  // recOrder 글을 바꾸거나 비운 경우와 originOnly 를 비운 경우를 길잡이 사본으로 본다
  const fake = (o) => { const g = JSON.parse(JSON.stringify(G)); Object.assign(g.notices, o.notices || {}); g.recPart = o.recPart || {}; g.offOrigin = o.offOrigin || {}; g.scenePages = o.scenePages || {}; return g; };
  const scene = { pipeline: ['experiments'] };
  const recB = { at: '2026-01-01', lab: { kafka_end_total: 5110, feature_pairs: 358 },
    parts: [{ at: '2026-01-01', lab: { kafka_end_total: 5110, feature_pairs: 358 } }, { at: '2026-02-03', lab: { kafka_end_total: 6000, feature_pairs: 700 } }] };
  const bodyOf = (v) => v.one('main.lab-doc').kids.filter((k) => k.tagName).map((k) => k.getAttribute('data-notice') || k.getAttribute('class') || k.tagName.toLowerCase());
  const want = G.notices.recPage.split('{date}').join('2026년 2월 3일').split('{kafka}').join('6,000').split('{pairs}').join('700');

  let v = runShell({ html: expPage, body: labBody, storage: store(), rec: recB, guide: fake({ notices: { recOrder: '순서 안내' }, recPart: { pipeline: { experiments: 1 } }, scenePages: scene }) });
  eq('recPart 가 1 인 페이지는 둘째 파일의 날짜와 양으로 맨 위 줄을 그린다', v.text('.lab-note[data-notice="recPage"]'), want);
  eq('scenePages 의 페이지는 recOrder 줄을 recPage 줄 바로 다음에 한 번', [bodyOf(v), v.all('.lab-note[data-notice="recOrder"]').map((e) => [e.getAttribute('class'), e.textContent])],
    [['lab-todo', 'recPage', 'recOrder', 'h1'], [['lab-note', '순서 안내']]]);
  v = runShell({ html: expPage, body: labBody, storage: store(), rec: recB, guide: fake({ notices: { recOrder: '순서 안내' }, recPart: { pipeline: { experiments: 1 } } }) });
  eq('recPart 가 1 이어도 scenePages 에 없는 페이지(deploy 같은)는 recOrder 줄이 없다', [bodyOf(v), v.text('.lab-note[data-notice="recPage"]')], [['lab-todo', 'recPage', 'h1'], want]);
  v = runShell({ html: expPage, body: labBody, storage: store(), rec: recB, guide: fake({ notices: { recOrder: '' }, recPart: { pipeline: { experiments: 1 } }, scenePages: scene }) });
  eq('recOrder 글이 비면 그 줄을 그리지 않는다', bodyOf(v), ['lab-todo', 'recPage', 'h1']);
  v = runShell({ html: expPage, body: labBody, storage: store(), rec: recB, guide: fake({ notices: { recOrder: '순서 안내' }, scenePages: scene }) });
  eq('recPart 가 없는 scenePages 의 페이지는 첫 파일 값의 맨 위 줄 다음에 recOrder 줄', [bodyOf(v), v.text('.lab-note[data-notice="recPage"]').indexOf('2026년 1월 1일') >= 0], [['lab-todo', 'recPage', 'recOrder', 'h1'], true]);
  v = runShell({ html: expPage, body: labBody, storage: store(), rec: { at: '2026-01-01', lab: recB.lab, parts: recB.parts.slice(0, 1) }, guide: fake({ notices: { recOrder: '순서 안내' }, recPart: { pipeline: { experiments: 1 } }, scenePages: scene }) });
  eq('그 번호의 파일을 읽지 못해 맨 위 줄이 없으면 scenePages 의 페이지라도 recOrder 줄이 없다', bodyOf(v), ['lab-todo', 'h1']);

  // 장면만 되돌리는 단추: recOrder 줄 안에 한 개, 누르면 resetScenes 만 부르고(reset 은 아님) 새로 고친다
  const sb = () => { const b = { scenes: 0, resets: 0, info: () => ({ storageOk: true, unhandled: [] }), reset: () => { b.resets += 1; }, resetScenes: () => { b.scenes += 1; } }; return b; };
  const sg = (n) => fake({ notices: Object.assign({ recOrder: '순서 안내' }, n || {}), recPart: { pipeline: { experiments: 1 } }, scenePages: scene });
  const bk = sb();
  v = runShell({ html: expPage, body: labBody, storage: store(), rec: recB, backend: bk, guide: sg({ recReset: '되돌리기', recResetTip: '설명' }) });
  const rb = v.all('.lab-note[data-notice="recOrder"] button');
  eq('장면이 있는 페이지의 recOrder 줄 안에 단추가 하나, 글과 title 이 길잡이 데이터 그대로', [rb.length, rb[0] && rb[0].textContent, rb[0] && rb[0].getAttribute('title'), rb[0] && rb[0].getAttribute('type')], [1, '되돌리기', '설명', 'button']);
  rb[0].fire('click');
  eq('누르면 장면만 되돌리고(reset 아님) 새로 고친다', [bk.scenes, bk.resets, v.reloads.n], [1, 0, 1]);
  // 되돌리기 단추의 title 은 랩마다 다르게 둘 수 있다: 검색 랩 페이지는 검색 랩의 글, 파이프라인 랩 페이지는 종전 글 그대로
  {
    const gs = fake({ notices: { recOrder: '순서 안내', recReset: '되돌리기', recResetTip: '종전 글' }, recPart: {}, scenePages: { pipeline: ['experiments'], search: ['experiments'] } });
    const tipOf = (lab) => { const w = runShell({ html: { 'data-lab': lab, 'data-lab-page': 'experiments' }, body: labBody, storage: store(), rec: { at: '2026-12-14', lab: { docs: 30000, kafka_end_total: 5110, feature_pairs: 358 } }, backend: sb(), guide: gs }); const b = w.all('.lab-note[data-notice="recOrder"] button')[0]; return b ? b.getAttribute('title') : null; };
    eq('되돌리기 단추 title: 검색 랩 페이지는 검색 랩의 글, 파이프라인 랩 페이지는 종전 글 그대로', [tipOf('search'), tipOf('pipeline')], [G.notices.recResetTipLab.search, '종전 글']);
  }
  v = runShell({ html: expPage, body: labBody, storage: store(), rec: recB, backend: sb(), guide: sg({ recReset: '' }) });
  eq('단추 글이 비면 단추를 그리지 않는다', v.all('.lab-note[data-notice="recOrder"] button').length, 0);
  v = runShell({ html: expPage, body: labBody, storage: store(), rec: recB, backend: sb(), guide: fake({ notices: { recOrder: '순서 안내', recReset: '되돌리기' }, recPart: { pipeline: { experiments: 1 } } }) });
  eq('scenePages 에 없는 페이지에는 단추가 없다(가상 랩 띠의 단추는 따로다)', [v.all('.lab-note button').length, v.all('.lab-vs button').length], [0, 1]);
  v = runShell({ html: expPage, body: labBody, storage: store(), rec: recB, guide: sg({ recReset: '되돌리기' }) });
  eq('가상 랩 백엔드가 없으면 단추를 그리지 않는다', v.all('.lab-note[data-notice="recOrder"] button').length, 0);

  // 없앤 조작부: 끄고(disabled, aria-disabled) 바로 뒤에 originOnly 글을 작은 줄로 붙인다. 글이 비면 끄기만 한다
  const ctlBody = [['div', { id: 'lab-strip' }], ['main', { class: 'lab-doc' }, ['h1', {}, '실험'],
    ['div', { class: 'row' }, ['button', { id: 'x-go' }, '보내기'], ['button', { id: 'x-keep' }, '그대로'], ['a', { id: 'x-link', href: '#top' }, '링크']]]];
  const origin = { pipeline: { experiments: ['#x-go', '#x-missing', '#x-link'] } };
  v = runShell({ html: expPage, body: ctlBody, storage: store(), guide: fake({ notices: { originOnly: '원본 랩에서만' }, offOrigin: origin }) });
  const row = v.one('.row').kids.map((k) => [k.id || k.getAttribute('data-notice'), k.getAttribute('aria-disabled')]);
  eq('없앤 조작부를 끄고 바로 뒤에 originOnly 줄을 붙인다. 다른 조작부는 그대로다', [row, v.one('#x-go').disabled, v.one('#x-keep').disabled],
    [[['x-go', 'true'], ['originOnly', null], ['x-keep', null], ['x-link', 'true'], ['originOnly', null]], true, false]);
  eq('originOnly 줄은 「준비 중」 표시와 같은 계열(lab-src)이되 점선 표시(lab-src-w)가 아니고 글이 있다',
    v.all('[data-notice="originOnly"]').map((t) => [t.tagName, t.getAttribute('class'), t.textContent]),
    [0, 1].map(() => ['SPAN', 'lab-src lab-src-o', '원본 랩에서만']));
  eq('없앤 조작부에는 「준비 중」 title 을 달지 않는다', [v.one('#x-go').getAttribute('title'), v.one('#x-go').hasAttribute('data-lab-origin')], [null, true]);
  v = runShell({ html: expPage, body: ctlBody, storage: store(), guide: fake({ notices: { originOnly: '' }, offOrigin: origin }) });
  eq('originOnly 글이 비면 끄기만 하고 줄은 그리지 않는다', [v.one('#x-go').disabled, v.one('#x-go').getAttribute('aria-disabled'), v.all('[data-notice="originOnly"]').length, v.all('.lab-src').length], [true, 'true', 0, 0]);
  v = runShell({ html: expPage, body: ctlBody, storage: store(), guide: fake({ notices: { originOnly: '원본 랩에서만' }, offOrigin: { pipeline: { index: ['#x-go'] } } }) });
  eq('다른 페이지의 offOrigin 은 이 페이지의 조작부를 끄지 않는다', [v.one('#x-go').disabled, v.all('[data-notice="originOnly"]').length], [false, 0]);
}

console.log('두 번째 랩(검색 랩)의 길잡이 줄과 랩마다 따로 저장되는 진행 기록');
{
  const SE = G.labs.filter((l) => l.id === 'search')[0];
  eq('검색 랩은 표지에서 열려 있고 회차 5개를 갖는다', [G.labs.map((l) => l.id), SE.ready, SE.rounds.map((r) => [r.n, r.ready]), SE.short, SE.title], [['pipeline', 'search', 'targeting', 'agent'], true, [[1, true], [2, true], [3, true], [4, true], [5, true]], '검색', '검색 랩']);
  const sIds = SE.rounds.map((r) => r.steps.map((s) => s.id));
  eq('검색 랩 회차마다 단계 수는 7, 9, 6, 8, 5이고 모두 35단계다', [sIds.map((a) => a.length), sIds.flat().length], [[7, 9, 6, 8, 5], 35]);
  eq('검색 랩 단계 id 는 1a 부터 5e 까지 원본 그대로다', sIds, [['1a', '1b', '1c', '1d', '1e', '1f', '1g'], ['2a', '2b', '2c', '2d', '2e', '2f', '2g', '2h', '2i'], ['3a', '3b', '3c', '3d', '3e', '3f'], ['4a', '4b', '4c', '4d', '4e', '4f', '4g', '4h'], ['5a', '5b', '5c', '5d', '5e']]);
  const allSteps = SE.rounds.flatMap((r) => r.steps);
  eq('검색 랩 단계의 page 는 모두 그 랩의 준비된 페이지이고 href 의 파일 이름이 그 페이지의 파일과 같다',
    allSteps.filter((s) => !(SE.pages[s.page] && SE.pages[s.page].ready && s.href.split('#')[0] === SE.pages[s.page].file)).map((s) => s.id), []);
  eq('검색 랩 단계는 여섯 칸(id, page, href, short, do, see)만 갖고 모두 글이 있다',
    allSteps.filter((s) => Object.keys(s).sort().join() !== 'do,href,id,page,see,short' || Object.keys(s).some((k) => typeof s[k] !== 'string' || !s[k])).map((s) => s.id), []);
  eq('검색 랩의 차례: 구역 이름과 페이지 순서', SE.groups, [['시작', ['index']], ['색인과 질의', ['concepts', 'anatomy', 'console', 'swap']], ['후보군과 실험', ['retrieval', 'experiments']], ['정리와 면접', ['interview', 'glossary']]]);
  eq('검색 랩의 페이지 9쪽: 이름과 파일', Object.keys(SE.pages).map((k) => [k, SE.pages[k].title, SE.pages[k].file]), [
    ['index', '개요', 'lab-search-index.html'], ['concepts', '기본 개념', 'lab-search-concepts.html'], ['anatomy', '색인 구조', 'lab-search-anatomy.html'],
    ['console', '질의 콘솔', 'lab-search-console.html'], ['swap', '색인 교체', 'lab-search-swap.html'], ['retrieval', '후보군 추출', 'lab-search-retrieval.html'],
    ['experiments', '실험', 'lab-search-experiments.html'], ['interview', '면접 준비', 'lab-search-interview.html'], ['glossary', '용어', 'lab-search-glossary.html']]);
  eq('검색 랩의 페이지가 모두 차례에 한 번씩 들어 있고 준비된 페이지는 개요, 색인 구조, 질의 콘솔, 색인 교체, 후보군 추출, 실험, 읽는 3쪽이다', [SE.groups.flatMap((g) => g[1]).sort(), Object.keys(SE.pages).filter((k) => SE.pages[k].ready)], [Object.keys(SE.pages).sort(), ['index', 'concepts', 'anatomy', 'console', 'swap', 'retrieval', 'experiments', 'interview', 'glossary']]);
  eq('파이프라인의 페이지 데이터는 검색 랩이 들어와도 그대로다', [Object.keys(P.pages).length, P.pages.index.file, P.pages.index.title, P.pages.serving.src], [25, 'lab-pipeline-index.html', '개요', 'rec']);

  // 진행 기록은 한 저장 키에 두되 단계 키와 하던 회차에 랩 이름이 붙어, 같은 단계 id(1a)를 한쪽에서 체크해도 다른 쪽은 그대로다
  const two = (id) => ({ id: id, title: id, ready: true, rounds: [{ n: 1, title: 'r', ready: true, steps: [
    { id: '1a', page: 'index', href: `lab-${id}-index.html`, short: 'a', do: 'd', see: 'e' }, { id: '1b', page: 'index', href: `lab-${id}-index.html#x`, short: 'b', do: 'd', see: 'e' }] }],
    groups: [['시작', ['index']]], pages: { index: { title: '개요', file: `lab-${id}-index.html`, ready: true } } });
  const GT = { labs: [two('pipeline'), two('search')], cover: G.cover };
  const sp = store();
  L.setDone(sp, 'pipeline:1a', true);
  eq('파이프라인의 1a 를 체크해도 검색 랩의 1a 는 안 한 단계다', [L.nextStep(GT, 'pipeline', L.read(sp)).id, L.nextStep(GT, 'search', L.read(sp)).id], ['1b', '1a']);
  L.setDone(sp, 'search:1a', true); L.setDone(sp, 'pipeline:1a', false);
  eq('체크를 풀어도 다른 랩의 체크는 남는다', [L.read(sp).done, L.nextStep(GT, 'pipeline', L.read(sp)).id, L.nextStep(GT, 'search', L.read(sp)).id], [['search:1a'], '1a', '1b']);
  L.setRound(sp, 'pipeline', 2); L.setRound(sp, 'search', 1);
  eq('하던 회차도 랩마다 따로이고 저장 키는 하나(lab:progress)이며 랩 이름이 붙은 키가 옛 값과 섞이지 않는다', [L.read(sp).round, Object.keys(sp.m)], [{ pipeline: 2, search: 1 }, ['lab:progress']]);
  const sr = store();
  L.setDone(sr, 'pipeline:1a', true);
  eq('실제 길잡이 데이터에서도 파이프라인의 1a 를 체크해도 검색 랩의 1a 는 안 한 단계다', [L.nextStep(G, 'pipeline', L.read(sr)).id, L.nextStep(G, 'search', L.read(sr)).id], ['1b', '1a']);
  L.setDone(sr, 'search:1a', true); L.setRound(sr, 'search', 2);
  eq('실제 길잡이 데이터에서 검색 랩의 체크와 회차는 파이프라인 진행에 섞이지 않는다', [L.nextStep(G, 'pipeline', L.read(sr)).id, L.nextStep(G, 'search', L.read(sr)).id, L.read(sr).round], ['1b', '1b', { search: 2 }]);
  const old = store(); old.setItem('lab:progress', JSON.stringify({ done: ['pipeline:1a', 'pipeline:3c'], round: { pipeline: 3 } }));
  L.setDone(old, 'search:1a', true);
  eq('파이프라인에서 이미 저장된 진행 기록은 검색 랩 체크를 더해도 잃지 않는다', JSON.parse(old.m['lab:progress']), { done: ['pipeline:1a', 'pipeline:3c', 'search:1a'], round: { pipeline: 3 } });

  // 랩이 준비 중(ready false)이어도 준비된 페이지는 열린다. 틀은 랩이 아니라 페이지의 ready 만 본다
  const GR2 = { labs: [two('pipeline'), Object.assign(two('search'), { ready: false, rounds: [], pages: { index: { title: '개요', file: 'lab-search-index.html', ready: true }, concepts: { title: '기본 개념', file: 'lab-search-concepts.html', ready: false } },
    groups: [['시작', ['index']], ['색인과 질의', ['concepts']]] })], cover: G.cover };
  const ms = L.strip(GR2, 'search', 'index', L.read(store()));
  eq('준비 중인 랩의 준비된 페이지: 띠는 차례 모드이고 준비된 페이지만 센다', [ms.mode, ms.index, ms.total, ms.prev, ms.next, ms.back], ['toc', 1, 1, null, null, null]);
  eq('준비 중인 랩의 준비 안 된 페이지는 차례 순서가 없다', [L.strip(GR2, 'search', 'concepts', L.read(store())).index], [null]);
  const vs = runShell({ html: { 'data-lab': 'search', 'data-lab-page': 'index' }, body: labBody, storage: store(), guide: GR2 });
  const links = vs.all('.lab-tp a').filter((a) => a.getAttribute('href') === 'lab-search-index.html' || a.textContent === '기본 개념');
  eq('준비 중인 랩의 준비된 페이지는 차례 패널에서 링크이고 준비 안 된 페이지는 링크가 아니다', [vs.all('.lab-bar').length, links.map((a) => [a.textContent, a.getAttribute('href')])], [1, [['개요', 'lab-search-index.html'], ['기본 개념', null]]]);
}

{
  const T = G.labs.filter((l) => l.id === 'targeting')[0];
  const want = [['index', '개요'], ['conditions', '캠페인 조건'], ['segments', '세그먼트'], ['pool', '후보풀'], ['predict', 'pCTR과 pCVR'], ['auction', '경매'], ['unified', '통합 모델과 지면별 모델']];
  eq('타겟팅 랩 줄: 제목, 준비 여부, 회차', [T.title, T.short, T.ready, T.rounds], ['타겟팅과 예측', '타겟팅', true, []]);
  eq('타겟팅 랩의 페이지 7개가 순서와 제목대로 있다', T.groups.flatMap((g) => g[1]).map((id) => [id, T.pages[id].title]), want);
  eq('타겟팅 랩의 차례 그룹 이름', T.groups.map((g) => [g[0], g[1]]), [['시작', ['index']], ['타겟팅', ['conditions', 'segments', 'pool']], ['예측과 경매', ['predict', 'auction', 'unified']]]);
  eq('타겟팅 랩의 파일 이름', Object.keys(T.pages).map((id) => T.pages[id].file), want.map((w) => 'lab-targeting-' + w[0] + '.html'));
  eq('타겟팅 랩은 개요, 캠페인 조건, 세그먼트, 후보풀, pCTR과 pCVR, 경매, 통합 모델과 지면별 모델 7쪽이 준비된 페이지이고 출처가 없다', Object.keys(T.pages).filter((id) => T.pages[id].ready).map((id) => [id, T.pages[id].src]), [['index', undefined], ['conditions', undefined], ['segments', undefined], ['pool', undefined], ['predict', undefined], ['auction', undefined], ['unified', undefined]]);
  eq('타겟팅 랩의 개요는 꺼 두는 조작부가 없다', T.pages.index.hold, []);
  eq('타겟팅 랩은 기록 재생 페이지 표에 없다', [G.recPages.targeting, G.scenePages.targeting], [undefined, undefined]);
  const cover = readT('labs.html');
  const lane3 = cover.slice(cover.indexOf('data-lab="targeting"'), cover.indexOf('data-lab="agent"'));
  eq('표지 LAB-03 의 상자 5개가 읽는 페이지 5쪽으로 간다', (lane3.match(/data-go="[^"]+"/g) || []).map((s) => s.slice(9, -1)), ['targeting/conditions', 'targeting/segments', 'targeting/pool', 'targeting/predict', 'targeting/auction']);
  const lane2 = cover.slice(cover.indexOf('data-lab="search"'), cover.indexOf('data-lab="targeting"'));
  const SEv = G.labs.filter((l) => l.id === 'search')[0];
  const goS = (lane2.match(/data-go="[^"]+"/g) || []).map((s) => s.slice(9, -1));
  eq('표지 LAB-02 의 상자 6개가 검색 랩 페이지의 맞는 자리로 간다', goS, ['search/console#sec-console', 'search/index#sec-arch', 'search/anatomy#sec-nodes', 'search/retrieval#sec-query', 'search/retrieval#sec-funnel', 'search/retrieval#sec-cut']);
  eq('표지가 가리키는 검색 랩 페이지는 모두 준비된 페이지다', goS.map((s) => SEv.pages[s.split('/')[1].split('#')[0]].ready), [true, true, true, true, true, true]);
  eq('표지가 가리키는 타겟팅 페이지는 모두 준비된 페이지다', (lane3.match(/data-go="targeting\/([^"#]+)/g) || []).map((s) => T.pages[s.split('/')[1]].ready), [true, true, true, true, true]);
}

console.log('');
console.log('네 번째 랩(에이전트 랩)의 길잡이 줄, 표지 줄, 맨 위 안내 줄');
{
  const AG = G.labs.filter((l) => l.id === 'agent')[0];
  eq('에이전트 랩은 페이지 하나이고 표지에서 열려 있으며 회차 3개를 갖는다', [AG.title, AG.short, AG.ready, Object.keys(AG.pages), AG.pages.index.file, AG.pages.index.ready, AG.pages.index.src, AG.rounds.map((r) => [r.n, r.ready])], ['에이전트 랩', '에이전트', true, ['index'], 'lab-agent-index.html', true, 'rec', [[1, true], [2, true], [3, true]]]);
  const aSteps = AG.rounds.map((r) => r.steps);
  eq('에이전트 랩 회차마다 단계 수는 7, 5, 8이고 모두 20단계다', [aSteps.map((a) => a.length), aSteps.flat().length], [[7, 5, 8], 20]);
  eq('단계 id 는 회차 번호와 글자 하나이고 겹치지 않는다', [aSteps.flat().every((s) => /^[1-3][a-h]$/.test(s.id)), new Set(aSteps.flat().map((s) => s.id)).size], [true, 20]);
  const page = readT('lab-agent-index.html');
  const pageIds = (page.match(/ id="[^"]+"/g) || []).map((x) => x.slice(5, -1));
  eq('단계가 가리키는 닻은 모두 그 페이지에 있는 절이다', aSteps.flat().filter((s) => s.page !== 'index' || s.href.split('#')[0] !== 'lab-agent-index.html' || pageIds.indexOf(s.href.split('#')[1]) < 0).map((s) => s.id), []);
  eq('단계마다 할 일과 볼 것이 있다', aSteps.flat().filter((s) => !s.do || !s.see || !s.short).map((s) => s.id), []);
  eq('에이전트 랩의 페이지는 기록 재생 페이지이고 장면은 없다', [G.recPages.agent, G.scenePages.agent, (G.recPart || {}).agent], [['index'], undefined, undefined]);
  const rec = { at: '2026-12-30', lab: { queries: 6, segments: 40, golden: 20 } };
  eq('맨 위 안내 줄은 기록한 날과 예시 요청 수, 세그먼트 수, 정답 수를 채운다', L.recPageText(G, 'agent', rec), '이 페이지의 응답은 2026년 12월 30일에 원본 랩에서 기록했습니다. 예시 요청 6개를 작은 모델로 보낸 결과이고 그때 랩에는 세그먼트 40개와 정답 20건이 있었습니다. 7번 평가와 9번 미세조정은 그 전에 원본 랩에서 실행해 저장해 둔 결과입니다.');
  eq('숫자 하나가 없으면 맨 위 안내 줄을 그리지 않는다', L.recPageText(G, 'agent', { at: '2026-12-30', lab: { queries: 6, segments: 40 } }), '');
  const cover = readT('labs.html');
  const lane4 = cover.slice(cover.indexOf('data-lab="agent"'));
  const goA = (lane4.match(/data-go="[^"]+"/g) || []).map((s) => s.slice(9, -1));
  eq('표지 LAB-04 의 상자 7개가 에이전트 랩 페이지의 절로 간다', goA, ['agent/index#ask', 'agent/index#s1', 'agent/index#s2', 'agent/index#s3', 'agent/index#s4', 'agent/index#s5', 'agent/index#s7']);
  eq('표지가 가리키는 에이전트 랩의 닻은 모두 그 페이지에 있다', goA.filter((g) => pageIds.indexOf(g.split('#')[1]) < 0), []);
  eq('표지 지도의 높이는 줄 넷을 담는다', /<svg viewBox="0 0 1500 562"/.test(cover), true);
  const stA = store();
  const vA = runShell({ html: { 'data-lab': 'cover' }, body: [['section', { id: 'guide' }, ['div', { class: 'lab-maph' }, ['h2', {}, '회차 길잡이'], ['small', {}, 'x 파이프라인 랩을 따라가는 길']], ['div', { class: 'lab-gd', id: 'lab-gd' }]]], storage: stA, search: '?lab=agent' });
  eq('표지: ?lab=agent 이면 에이전트 랩 탭이 열리고 회차 3개와 1회차 단계 7개가 보인다', [vA.one('#lab-lt-agent').getAttribute('aria-pressed'), vA.all('#lab-gd .lab-rt button').length, vA.all('#lab-gd .lab-gr').length, vA.text('.lab-maph small'), vA.all('#lab-gd .lab-go')[0].getAttribute('href')], ['true', 3, 7, 'x 에이전트 랩을 따라가는 길', 'lab-agent-index.html#ask']);
  // 한 페이지에 단계가 모두 있으므로 띠는 언제나 회차 모드이고, 닻이 가리키는 절의 단계가 지금 칸이다
  const m1 = L.strip(G, 'agent', 'index', { done: [], round: {} }, '');
  eq('띠: 처음에는 1회차의 첫 단계가 지금 칸이고 할 일 7개가 보인다', [m1.mode, m1.round.n, m1.cells.length, m1.cells[0].state, m1.todo.length, m1.prev, m1.next.href], ['round', 1, 7, 'now', 7, null, 'lab-agent-index.html#s1']);
  const m2 = L.strip(G, 'agent', 'index', { done: [], round: {} }, '#s2');
  eq('띠: 닻이 #s2 이면 2번 절의 단계(1d)가 지금 칸이다', m2.cells.filter((c) => c.state === 'now').map((c) => c.id), ['1d']);
  const m3 = L.strip(G, 'agent', 'index', { done: [], round: { agent: 3 } }, '#s9');
  eq('띠: 3회차에서 닻이 #s9 이면 9번 절의 첫 단계(3e)가 지금 칸이고 마지막 단계의 다음은 표지다', [m3.round.n, m3.cells.filter((c) => c.state === 'now').map((c) => c.id), L.strip(G, 'agent', 'index', { done: ['agent:3e', 'agent:3f', 'agent:3g'], round: { agent: 3 } }, '#s9').next.cover], [3, ['3e'], true]);
}

{
  // 차례 패널의 랩 바꾸기와 다른 랩의 하던 회차
  const P = G.labs.filter((l) => l.id === 'pipeline')[0];
  const fp = L.firstPage(G, 'pipeline');
  eq('firstPage: 파이프라인 랩은 첫 준비된 페이지의 파일을 돌려준다', fp && fp.href, P.pages[P.groups[0][1].filter((id) => P.pages[id].ready)[0]].file);
  eq('firstPage: 타겟팅 랩은 개요 파일이다', L.firstPage(G, 'targeting'), { title: '개요', href: 'lab-targeting-index.html' });
  const noPage = { labs: [{ id: 'x', title: 'x', short: 'x', ready: true, groups: [['g', ['a']]], pages: { a: { title: 'a', file: 'a.html', ready: false } }, rounds: [] }] };
  eq('firstPage: 준비된 페이지가 없는 랩과 없는 랩 이름은 null', [L.firstPage(noPage, 'x'), L.firstPage(G, 'nope')], [null, null]);
  const pstep = P.rounds.filter((r) => r.ready)[0].steps[0];
  const empty = { done: [], round: {} };
  eq('타겟팅 쪽: 진행 기록이 비어 있으면 하던 회차로가 없다', L.strip(G, 'targeting', 'conditions', empty).back, null);
  const started = { done: [], round: { pipeline: P.rounds.filter((r) => r.ready)[0].n } };
  const bk = L.strip(G, 'targeting', 'conditions', started).back;
  eq('타겟팅 쪽: 파이프라인 회차가 저장되어 있으면 그 랩의 안 한 첫 단계로 돌아간다', bk && [bk.lab, bk.href], [P.short, pstep.href]);
  const allDone = { done: [], round: started.round };
  P.rounds.filter((r) => r.ready).forEach((r) => r.steps.forEach((st) => allDone.done.push('pipeline:' + st.id)));
  eq('타겟팅 쪽: 파이프라인 준비된 단계를 모두 끝냈으면 하던 회차로가 없다', L.strip(G, 'targeting', 'conditions', allDone).back, null);
  const GN = { labs: G.labs.map((l) => (l.id === 'search' ? Object.assign({}, l, { ready: false }) : l)), cover: G.cover };
  eq('타겟팅 쪽: 준비되지 않은 랩(검색을 닫은 복사본)의 회차는 고르지 않는다', L.strip(GN, 'targeting', 'conditions', { done: [], round: { search: 1 } }).back, null);
  const sb = L.strip(G, 'targeting', 'conditions', { done: [], round: { search: 1 } }).back;
  eq('타겟팅 쪽: 검색 랩이 열려 있고 회차가 저장되어 있으면 그 랩의 안 한 첫 단계로 돌아간다', sb && [sb.lab, sb.href, sb.step], ['검색', 'lab-search-concepts.html#c-inverted', '1-1']);

  // 준비되지 않은 가짜 랩에 회차와 단계가 있고 그 회차가 저장되어 있어도 고르지 않는다
  const fakeStep = { id: 'z1', short: 'z단계', href: 'z.html' };
  const GZ = { labs: [G.labs.filter((l) => l.id === 'targeting')[0], { id: 'zz', title: 'zz', short: 'zz', ready: false, groups: [], pages: {}, rounds: [{ n: 1, ready: true, steps: [fakeStep] }] }], cover: G.cover };
  eq('다른 랩이 준비 중이면 회차와 단계가 있고 저장되어 있어도 하던 회차로로 고르지 않는다', L.strip(GZ, 'targeting', 'conditions', { done: [], round: { zz: 1 } }).back, null);
  GZ.labs[1].ready = true;
  eq('같은 가짜 랩이 준비되면 그 단계가 하던 회차로가 된다', (L.strip(GZ, 'targeting', 'conditions', { done: [], round: { zz: 1 } }).back || {}).href, 'z.html');

  // 차례 패널: 파이프라인 랩 페이지에서 랩 칸의 링크는 타겟팅 랩으로 가는 것 하나이고, 열면 초점은 페이지 목록의 첫 링크로 간다
  const tocPage = runShell({ html: expPage, body: labBody, storage: store() });
  const goLinks = tocPage.all('.lab-tp a').filter((a) => a.classList.contains('lab-sw-go'));
  eq('차례 패널의 랩 칸: 다른 랩으로 가는 링크는 검색 랩, 타겟팅 랩, 에이전트 랩이고 글자와 주소가 맞다', goLinks.map((a) => [a.getAttribute('href'), a.textContent]), [['lab-search-index.html', '검색 랩 →'], ['lab-targeting-index.html', '타겟팅과 예측 →'], ['lab-agent-index.html', '에이전트 랩 →']]);
  const closedToc = runShell({ html: expPage, body: labBody, storage: store(), guide: GN });
  eq('차례 패널의 랩 칸: 준비 중인 랩(검색을 닫은 복사본)은 링크가 아니다', closedToc.all('.lab-tp a').filter((a) => a.classList.contains('lab-sw-go')).map((a) => a.getAttribute('href')), ['lab-targeting-index.html', 'lab-agent-index.html']);
  const labCell = tocPage.one('.lab-sw3');
  eq('차례 패널의 랩 칸: 지금 랩과 준비 중인 랩의 줄은 링크가 아니다', labCell.kids.filter((k) => k.tagName === 'DIV').map((k) => k.querySelectorAll('a').length), labCell.kids.filter((k) => k.tagName === 'DIV').map(() => 0));
  tocPage.one('#lab-toc-btn').fire('click');
  const focused = tocPage.all('a').filter((a) => a.focused);
  eq('차례를 열면 초점은 랩 바꾸기 링크가 아니라 페이지 목록의 첫 링크로 간다', [focused.length, focused[0] && focused[0].classList.contains('lab-sw-go')], [1, false]);
}

console.log(fail ? `\n✗ ${fail}건 실패 (통과 ${pass}건)` : `\n✓ 전부 통과 (${pass}건)`);
process.exit(fail ? 1 : 0);
