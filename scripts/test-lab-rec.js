#!/usr/bin/env node
// 기록 파일(js/lab-rec-pipeline.js) 시험. 원본 랩에서 기록한 응답과 측정값이 약속한 모양으로 빠짐없이 들어 있는지 본다.
// 기록 파일은 기록 스크립트가 쓰고 손으로 고치지 않는다. 다시 기록하면 이 시험이 새 파일을 같은 약속으로 본다.
// 둘째 기록 파일(js/lab-rec-pipeline-b.js, 장면이 든 기록)은 있을 때만 모양을 본다.
//
//   node scripts/test-lab-rec.js [첫 파일] [둘째 파일]      다른 파일을 보려면 경로를 인자로 준다
const fs = require('fs'), path = require('path'), vm = require('vm');
const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'js', 'lab-rec-pipeline.js'));
const fileB = path.resolve(process.argv[3] || path.join(__dirname, '..', 'js', 'lab-rec-pipeline-b.js'));
const text = fs.readFileSync(file, 'utf8');

let pass = 0, fail = 0;
function eq(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  ok ? pass++ : fail++;
  console.log(`   ${ok ? '✓' : '✗'} ${name}${ok ? '' : `\n       기대 ${JSON.stringify(want)}\n       실제 ${JSON.stringify(got)}`}`);
}

// 기록 순서표에서 kind 가 rec 인 요청. [메서드, 쿼리를 포함한 경로, when]
const ITEMS = [
  ['POST', '/experiment/single-vs-batch?n=100', {}],
  ['POST', '/chaos/burst?n=200&concurrency=50&client=noisy&quiet_n=20', { bulkhead_client: '0', model_pool: '0' }],
  ['POST', '/chaos/burst?n=200&concurrency=50&client=noisy&quiet_n=20', { bulkhead_client: '10', model_pool: '4' }],
  ['POST', '/chaos/burst?client=burst&quiet_n=0&n=50&concurrency=50', { coalesce_ms: '0' }],
  ['POST', '/chaos/burst?client=burst&quiet_n=0&n=50&concurrency=50', { coalesce_ms: '20' }],
  ['POST', '/chaos/burst?client=burst&quiet_n=0&n=30&concurrency=30&same_user=1', { coalesce_ms: '20' }],
  ['POST', '/chaos/redis-pause?store=cache&sec=5', {}],
  ['POST', '/chaos/redis-pause?store=feat&sec=5', {}],
  ['GET', '/monitor/alerts', {}],
  ['GET', '/monitor/health', {}],
  ['POST', '/latency/ladder?n=200', {}],
  ['POST', '/latency/serial-parallel', {}],
  ['POST', '/latency/workers?kind=io', {}],
  ['POST', '/latency/workers?kind=cpu', {}],
  ...['sync-in-async', 'await', 'def', 'cpu-in-async', 'cpu-to-thread'].map((k) => ['GET', `/latency/block/${k}?ms=1000`, {}]),
  ['POST', '/latency/anatomy?n=20', {}],
  ['POST', '/latency/anatomy?n=10', {}],
  ['POST', '/latency/queue?ms=20&seconds=4&arrival=random', {}],
  ['POST', '/latency/queue?ms=20&seconds=4&arrival=even', {}],
  ['POST', '/latency/loadtest?steps=1,2,4,8,16,32&seconds=3', {}],
];
// 화면이 직접 측정하던 값과 알림 타임라인의 이름
const SERIES = ['exp8', 'exp19.cache', 'exp19.feat', 'monitor.step1', 'monitor.step2', 'monitor.step3', 'monitor.step4',
  'lat.ladder.ping', 'lat.block.sync-in-async', 'lat.block.await', 'lat.block.def', 'lat.block.cpu-in-async', 'lat.block.cpu-to-thread',
  'lat.anatomy.ping', 'lat.figure.ping', 'lat.host_ssd'];

// 메서드, 경로, 키 순으로 정렬한 쿼리, 키 순으로 정렬한 when 을 이은 글자. 쿼리 순서가 달라도 같은 요청이면 같다
const sortKeys = (o) => Object.keys(o).sort().map((k) => [k, o[k]]);
const sig = (m, p, when) => {
  const [route, query] = p.split('?');
  return JSON.stringify([m, route, (query || '').split('&').filter(Boolean).sort(), sortKeys(when || {})]);
};

console.log('기록 파일 — 읽기와 모양');
const R = require(file);
const box = {}; box.self = box;
vm.runInNewContext(text, box);
eq('UMD: node 의 require 와 브라우저 전역 LAB_REC_PIPELINE 이 같은 값', [typeof R, JSON.stringify(box.LAB_REC_PIPELINE) === JSON.stringify(R)], ['object', true]);
const isDay = (x) => { const day = String(x); return [/^\d{4}-\d{2}-\d{2}$/.test(day), !isNaN(Date.parse(day + 'T00:00:00Z')) && new Date(day + 'T00:00:00Z').toISOString().slice(0, 10) === day]; };
eq('recorded_at 은 있는 날짜의 YYYY-MM-DD 꼴', isDay(R.recorded_at), [true, true]);
eq('lab 의 두 칸은 0 이상의 정수', ['kafka_end_total', 'feature_pairs'].map((k) => Number.isSafeInteger((R.lab || {})[k]) && R.lab[k] >= 0), [true, true]);
const items = Array.isArray(R.items) ? R.items : [];
const shapeOk = (it) => !!it && typeof it.m === 'string' && typeof it.p === 'string' && it.p[0] === '/' && !!it.when && typeof it.when === 'object'
  && !Array.isArray(it.when) && Object.values(it.when).every((v) => typeof v === 'string') && Number.isSafeInteger(it.status) && 'body' in it;
eq('items 마다 m, p, when(값은 문자열), status, body 가 있다', items.filter((it) => !shapeOk(it)).map((it) => (it && it.p) || null), []);

console.log('기록 파일 — 빠짐없이');
const have = items.map((it) => sig(it.m, it.p, it.when));
eq('기록 순서표의 rec 요청이 모두 하나씩 있다', ITEMS.filter(([m, p, w]) => have.filter((s) => s === sig(m, p, w)).length !== 1).map(([m, p]) => `${m} ${p}`), []);
eq('기록 순서표에 없는 항목이 없다', items.length, ITEMS.length);
const series = R.series && typeof R.series === 'object' ? R.series : {};
eq('series 이름 16개가 모두 있다', SERIES.filter((n) => !Object.prototype.hasOwnProperty.call(series, n)), []);
eq('알림 타임라인 넷에 watch 줄이 있다', ['monitor.step1', 'monitor.step2', 'monitor.step3', 'monitor.step4'].map((n) => !!series[n] && Array.isArray(series[n].watch) && series[n].watch.length > 0), [true, true, true, true]);

console.log('기록 파일 — 기록한 기계의 흔적');
eq('파일 글자에 /Users/, /home/, localhost 가 없다', ['/Users/', '/home/', 'localhost'].filter((s) => text.indexOf(s) >= 0), []);

console.log('기록 파일 B — 있을 때만');
if (!fs.existsSync(fileB)) console.log('   - 기록 파일 B가 없어 건너뜀');
else {
  const textB = fs.readFileSync(fileB, 'utf8');
  const RB = require(fileB);
  const boxB = {}; boxB.self = boxB;
  vm.runInNewContext(textB, boxB);
  const own = (o, k) => !!o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);
  eq('B: UMD: node 의 require 와 브라우저 전역 LAB_REC_PIPELINE_B 가 같은 값', [typeof RB, JSON.stringify(boxB.LAB_REC_PIPELINE_B) === JSON.stringify(RB)], ['object', true]);
  eq('B: recorded_at 은 있는 날짜의 YYYY-MM-DD 꼴', isDay(RB.recorded_at), [true, true]);
  const topics = RB.topics && typeof RB.topics === 'object' && !Array.isArray(RB.topics) ? RB.topics : null;
  eq('B: topics 는 주제마다 비지 않은 문자열 배열', topics ? Object.keys(topics).filter((k) => !Array.isArray(topics[k]) || !topics[k].length || !topics[k].every((x) => typeof x === 'string')) : ['(topics 없음)'], []);
  const itemsB = Array.isArray(RB.items) ? RB.items : [];
  const answer = (x) => !!x && Number.isSafeInteger(x.status) && 'body' in x;
  const shapeB = (it) => !!it && typeof it.m === 'string' && typeof it.p === 'string' && it.p[0] === '/'
    && (Array.isArray(it.frames) ? it.frames.length > 0 && it.frames.every(answer) : answer(it));
  eq('B: items 가 있고 항목마다 m, p 와 frames 또는 status, body 가 있다', [itemsB.length > 0, itemsB.map((it, i) => (shapeB(it) ? null : i)).filter((i) => i !== null)], [true, []]);
  // sc 가 있으면 topics 의 주제이고 at, to 는 그 주제의 장면 이름이다. sc 없이 at, to 만 있는 항목도 틀린 것으로 본다
  const sceneOk = (it) => {
    if (!it || (!own(it, 'sc') && !own(it, 'at') && !own(it, 'to'))) return true;
    const list = topics && typeof it.sc === 'string' && own(topics, it.sc) ? topics[it.sc] : null;
    return !!list && ['at', 'to'].every((k) => !own(it, k) || list.indexOf(it[k]) >= 0);
  };
  eq('B: sc 는 topics 의 주제이고 at, to 는 그 주제의 장면 이름', itemsB.map((it, i) => (sceneOk(it) ? null : `${i} ${(it && it.p) || ''}`)).filter((x) => x !== null), []);
  const seriesB = RB.series && typeof RB.series === 'object' ? RB.series : {};
  eq('B: 두 파일의 series 이름이 겹치지 않는다', Object.keys(seriesB).filter((n) => Object.prototype.hasOwnProperty.call(series, n)), []);
  // 옛 모델 API 경로 이름은 공개 파일에 싣지 않는다. 이름 자체를 이 파일에 적지 않도록 조각을 이어 만들고 걸리면 번호만 찍는다
  const OLD = ['/a' + 'pi/v0/', 'retrieval' + '-all', '/a' + 'pi/v1/' + 'predict'];
  eq('B: 파일 글자에 /Users/, /home/, localhost 가 없다', ['/Users/', '/home/', 'localhost'].filter((s) => textB.indexOf(s) >= 0), []);
  eq('B: 파일 글자에 옛 모델 API 경로 이름이 없다', OLD.map((s, i) => (textB.indexOf(s) >= 0 ? `옛 이름 ${i + 1}` : null)).filter((x) => x !== null), []);
}

const allPass = fail === 0;
console.log(`\n${allPass ? `✓ 전부 통과 (${pass}건)` : `✗ ${fail}건 실패 / ${pass + fail}건`}`);
process.exit(allPass ? 0 : 1);
