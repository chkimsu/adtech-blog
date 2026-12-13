#!/usr/bin/env node
// 랩 페이지 검사(scripts/check-lab-pages.js)의 단위 시험. 가짜 페이지 글자를 검사 함수에 넣어 본다.
//
//   node scripts/test-check-lab-pages.js
const C = require('./check-lab-pages.js');

let pass = 0, fail = 0;
function eq(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  ok ? pass++ : fail++;
  console.log(`   ${ok ? '✓' : '✗'} ${name}${ok ? '' : `\n       기대 ${JSON.stringify(want)}\n       실제 ${JSON.stringify(got)}`}`);
}

// 가짜 길잡이 데이터와 가짜 파일 읽기
const guide = { labs: [{ id: 'demo', pages: {
  a: { file: 'lab-demo-a.html', ready: true },
  b: { file: 'lab-demo-b.html', ready: false },
} }] };
const files = { 'lab-demo-a.html': '<h2 id="top">제목</h2><div id="box"></div>' };
const read = (f) => files[f];
const link = (href) => C.pageLinkProblem(href, guide, read);

console.log('다른 페이지로 가는 링크');
eq('준비된 페이지, 닻 없음은 통과', link('lab-demo-a.html'), { checked: true, problem: null });
eq('준비된 페이지의 있는 닻은 통과', link('lab-demo-a.html#box'), { checked: true, problem: null });
eq('쿼리가 붙어도 닻을 본다', link('lab-demo-a.html?x=1#top'), { checked: true, problem: null });
eq('준비된 페이지의 없는 닻은 걸린다', link('lab-demo-a.html#nope').problem !== null, true);
eq('준비 중인 페이지는 닻이 있어도 통과', link('lab-demo-b.html#zzz'), { checked: true, problem: null });
eq('데이터에 없는 페이지는 걸린다', link('lab-demo-c.html').problem !== null, true);
eq('화면 코드가 채우는 닻(${…})은 건너뛴다', link('lab-demo-a.html#${id}'), { checked: true, problem: null });
eq('랩 페이지가 아닌 링크는 보지 않는다', link('https://example.com/x.html'), { checked: false, problem: null });

console.log('같은 페이지 안의 링크');
const same = (src) => C.sameDocLinkFails(src);
eq('있는 id 로 가는 링크는 통과', same('<a href="#sec1">가</a><h2 id="sec1">절</h2>'), []);
eq('없는 id 로 가는 링크는 걸린다', same('<a href="#sec9">가</a><h2 id="sec1">절</h2>').length, 1);
eq('걸린 글자에 id 가 들어간다', /sec9/.test(same('<a href="#sec9">가</a>')[0]), true);
eq('작은따옴표 href 도 본다', same("<a href='#gone'>가</a>").length, 1);
eq('href="#" 만 있는 링크는 보지 않는다', same('<a href="#">가</a>'), []);
eq('다른 페이지의 닻은 같은 페이지 링크가 아니다', same('<a href="other.html#zz">가</a>'), []);
eq('${…} 가 들어간 닻은 건너뛴다', same('<script>el.innerHTML = `<a href="#${k}">x</a>`;</script>'), []);
eq('같은 링크가 두 번 나오면 두 번 걸린다', same('<a href="#q">1</a><a href="#q">2</a>').length, 2);
eq('허용 목록의 id 는 통과', C.sameDocLinkFails('<use href="#p1"/><a href="#p2">가</a>', ['p1']).length, 1);

console.log('브라우저 시간 세기');
const n = (code) => C.countCalls(code, 'Date.now');
eq('코드 안의 호출을 센다', n('const t = Date.now(); const u = Date.now();'), 2);
eq('한 줄 주석 안은 세지 않는다', n('// Date.now() 는 쓰지 않는다\nrun();'), 0);
eq('블록 주석 안은 세지 않는다', n('/* Date.now()\n Date.now() */ run();'), 0);
eq('작은따옴표 문자열 안은 세지 않는다', n("log('Date.now() 안내');"), 0);
eq('큰따옴표 문자열 안은 세지 않는다', n('log("Date.now() 안내");'), 0);
eq('템플릿의 글자 부분은 세지 않는다', n('log(`Date.now() 안내`);'), 0);
eq('템플릿의 ${…} 안은 센다', n('log(`지금 ${Date.now()}`);'), 1);
eq('문자열 안의 // 뒤의 코드도 센다', n('go("http://x"); Date.now();'), 1);
eq('주석과 코드가 섞이면 코드만 센다', n('Date.now(); // Date.now()\n/* Date.now() */ Date.now();'), 2);
eq('정규식 글자 안의 따옴표에 흔들리지 않는다', n("s.replace(/'/g, 'x'); Date.now(); log(`a ${Date.now()}`);"), 2);
eq('다른 이름은 세지 않는다', n('MyDate.nowish(); Date.nowhere();'), 0);
eq('performance.now 도 같은 방식', C.countCalls('performance.now(); // performance.now()', 'performance.now'), 1);

console.log('모델 API 의 옛 경로 이름(17번 검사)');
// 옛 이름은 글자를 쪼개 만들어 이 시험 파일에 글자 그대로 남지 않게 한다
const oldV0 = '/' + 'api' + '/v0/ranking', oldPredict = '/' + 'api' + '/v1/predict', oldAll = 'retrieval' + '-all';
const page = (code) => `<script>post("${code}");</script>`;
eq('옛 v0 경로가 든 페이지는 걸린다', C.oldApiNames(page(oldV0)).length, 1);
eq('옛 predict 경로가 든 페이지는 걸린다', C.oldApiNames(page(oldPredict)).length, 1);
eq('영상 전체 점수의 옛 이름이 든 페이지는 걸린다', C.oldApiNames(`<option value="${oldAll}">`).length, 1);
eq('셋이 다 있으면 셋 다 걸린다', C.oldApiNames(page(oldV0) + page(oldPredict) + oldAll).length, 3);
eq('화면 글(표나 목록)에 든 옛 경로도 걸린다', C.oldApiNames(`<td>POST ${oldV0}</td>`).length, 1);
eq('새 이름은 걸리지 않는다', C.oldApiNames('<script>post("/model-api/v0/ranking"); post("/model-api/v1/predict"); get("score-all");</script>'), []);
eq('Prometheus 의 질의 경로는 걸리지 않는다', C.oldApiNames('<code>/' + 'api' + '/v1/query?query=up</code>'), []);

console.log(`\n${pass}개 통과${fail ? `, ${fail}개 실패` : ''}`);
process.exit(fail ? 1 : 0);
