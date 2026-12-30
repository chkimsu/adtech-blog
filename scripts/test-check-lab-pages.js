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

console.log('랩마다 한 줄(LAB_CHECK)');
{
  const all = () => true;
  eq('랩 4개가 표에 있다', Object.keys(C.LAB_CHECK), ['pipeline', 'search', 'targeting', 'agent']);
  eq('파이프라인 줄의 브라우저 시간 허용 수는 화면 코드 한 파일에 적힌다', C.LAB_CHECK.pipeline.browserTime, { 'js/lab-pipeline-ui.js': { 'performance.now': 4, 'Date.now': 2 } });
  eq('검색 랩의 브라우저 시간 허용 수는 지금 0이다', C.LAB_CHECK.search.browserTime, { 'js/lab-search-ui.js': { 'performance.now': 0, 'Date.now': 0 } });
  const pw = (id, has) => C.wantScripts('pipeline', id, has);
  eq('파이프라인: 둘째 기록 파일은 그 페이지 목록에 있을 때만 첫 기록 파일 바로 다음에 둔다', [pw('serving', all).indexOf('js/lab-rec-pipeline-b.js'), pw('serving', all).indexOf('js/lab-rec-pipeline.js'), pw('index', all).indexOf('js/lab-rec-pipeline-b.js')], [4, 3, -1]);
  eq('파이프라인: 둘째 기록 파일이 저장소에 없으면 목록의 페이지라도 싣지 않는다', pw('serving', (f) => f !== 'js/lab-rec-pipeline-b.js').indexOf('js/lab-rec-pipeline-b.js'), -1);
  eq('파이프라인의 스크립트 순서는 지금과 같다', pw('index', all), ['js/main.js', 'js/lab-seed-pipeline.js', 'js/lab-model-pipeline.js', 'js/lab-rec-pipeline.js', 'js/lab-sim-pipeline.js', 'js/lab-backend.js',
    'js/lab-guide-data.js', 'js/lab-shell.js', 'js/lab-pipeline-ui.js', 'js/lab-pipeline-depth.js']);
  const sw = C.wantScripts('search', 'index', all);
  eq('검색 랩의 스크립트 순서는 시드, 모델, 깊이 파일 없이 자기 화면 코드로 끝난다', [sw[0], sw[sw.length - 1], sw.some((f) => /seed|model|depth/.test(f))], ['js/main.js', 'js/lab-search-ui.js', false]);
  eq('검색 랩은 배경 대역과 틀과 길잡이 데이터를 싣는다', ['js/lab-backend.js', 'js/lab-guide-data.js', 'js/lab-shell.js'].map((f) => sw.indexOf(f) > 0), [true, true, true]);
  // 검색 랩의 기록 파일은 쪽마다 싣는 것이 다르다. 첫째(A)는 기록 재생 6쪽, 둘째(B)는 그 가운데 3쪽, 읽는 3쪽은 둘 다 싣지 않는다
  const pages = ['index', 'concepts', 'anatomy', 'console', 'swap', 'retrieval', 'experiments', 'interview', 'glossary'];
  const have = (id, file) => C.wantScripts('search', id, all).indexOf(file) >= 0;
  const listOf = (file) => pages.filter((id) => have(id, file));
  eq('검색 랩의 첫째 기록 파일(A)은 기록 재생 6쪽에만 싣는다', listOf('js/lab-rec-search.js'), ['index', 'anatomy', 'console', 'swap', 'retrieval', 'experiments']);
  eq('검색 랩의 둘째 기록 파일(B)은 후보군 추출, 질의 콘솔, 실험 3쪽에만 싣는다', listOf('js/lab-rec-search-b.js'), ['console', 'retrieval', 'experiments']);
  eq('검색 랩의 읽는 3쪽은 기록 파일을 싣지 않는다', ['concepts', 'interview', 'glossary'].map((id) => have(id, 'js/lab-rec-search.js') || have(id, 'js/lab-rec-search-b.js')), [false, false, false]);
  eq('검색 랩의 엔진은 모든 쪽에 싣는다', pages.map((id) => have(id, 'js/lab-sim-search.js')), pages.map(() => true));
  eq('기록 파일이 있는 쪽은 둘째 기록 파일(B)이 첫째(A)와 엔진 사이에 놓인다', (() => { const l = C.wantScripts('search', 'retrieval', all); return [l.indexOf('js/lab-rec-search.js') < l.indexOf('js/lab-rec-search-b.js'), l.indexOf('js/lab-rec-search-b.js') < l.indexOf('js/lab-sim-search.js')]; })(), [true, true]);
  eq('모르는 랩은 빈 목록이다', C.wantScripts('nope', 'index', all), []);
  eq('두 랩 줄은 각자의 해시 표 파일을 적는다', [C.LAB_CHECK.pipeline.hashTable, C.LAB_CHECK.search.hashTable], ['scripts/lab-generated.json', 'scripts/lab-generated-search.json']);
}

console.log('상태를 읽는 쪽의 표시(18번 검사)');
{
  const mark = (v) => `<!DOCTYPE html>\n<html lang="ko" data-lab="search" data-lab-page="x"${v === null ? '' : ` data-lab-state="${v}"`}>\n<body></body></html>`;
  const sp = C.LAB_CHECK.search.statePages;
  eq('검색 랩 표는 상태를 읽는 다섯 쪽을 적는다', sp, ['index', 'anatomy', 'retrieval', 'swap', 'experiments']);
  eq('표에 있는 쪽에 표시가 있으면 통과', C.statePageProblem('search', 'index', mark('1')), null);
  eq('표에 있는 쪽에 표시가 없으면 실패', C.statePageProblem('search', 'swap', mark(null)) !== null, true);
  eq('표에 없는 쪽에 표시가 있으면 실패', C.statePageProblem('search', 'concepts', mark('1')) !== null, true);
  eq('표에 없는 쪽에 표시가 없으면 통과', ['concepts', 'glossary', 'interview', 'console'].map((id) => C.statePageProblem('search', id, mark(null))), [null, null, null, null]);
  eq('질의 콘솔은 표에 없다', sp.indexOf('console'), -1);
  eq('표시 값이 1이 아니면 표시가 없는 것이다', C.statePageProblem('search', 'index', mark('0')) !== null, true);
  eq('표가 없는 랩은 보지 않는다', [C.statePageProblem('pipeline', 'index', mark(null)), C.statePageProblem('pipeline', 'index', mark('1')), C.statePageProblem('nope', 'a', mark('1'))], [null, null, null]);
}

console.log('표에 적힌 화면 코드 파일(14번 검사)');
{
  const table = { 'js/lab-a-ui.js': { 'performance.now': 0, 'Date.now': 0 }, 'js/lab-b-ui.js': { 'performance.now': 1, 'Date.now': 0 } };
  eq('표에 적힌 파일이 모두 있으면 실패가 없다', C.missingTimeFiles(table, () => true), []);
  eq('표에 적힌 파일이 없으면 그 파일마다 실패다', C.missingTimeFiles(table, (f) => f !== 'js/lab-b-ui.js').length, 1);
  eq('실패 글에 파일 이름이 들어간다', /js\/lab-b-ui\.js/.test(C.missingTimeFiles(table, (f) => f !== 'js/lab-b-ui.js')[0]), true);
  eq('표가 비면 실패가 없다', C.missingTimeFiles({}, () => false), []);
}

console.log('해시 표 파일(13번 검사)');
{
  const lab = { a: { hashTable: 'scripts/h-a.json' }, b: { hashTable: 'scripts/h-b.json' } };
  const tables = { 'scripts/h-a.json': '{"files":{"x.html":"1"}}', 'scripts/h-b.json': '{"files":{"y.html":"2"}}' };
  const rd = (f) => { if (!(f in tables)) throw new Error('없음'); return tables[f]; };
  eq('랩 줄이 적은 해시 표 파일을 모두 읽어 합친다', C.readGenerated(lab, rd), { files: { 'x.html': '1', 'y.html': '2' }, fails: [] });
  eq('해시 표 파일이 없으면 실패다', C.readGenerated(lab, (f) => rd(f === 'scripts/h-b.json' ? 'nope' : f)).fails.length, 1);
  eq('files 가 객체가 아니면 실패다', C.readGenerated({ a: { hashTable: 'h.json' } }, () => '{"files":[]}').fails.length, 1);
  eq('두 표에 같은 파일이 있으면 실패다', C.readGenerated(lab, (f) => '{"files":{"same.html":"1"}}').fails.length, 1);
  eq('원본 흔적의 허용 수는 랩 줄에서 합쳐 읽는다', [C.traceAllowance().pageLeft['lab-pipeline-console.html'], C.traceAllowance().codeLeft['js/lab-sim-pipeline.js']], [{ 'localhost:': 1 }, { 'localhost:': 1 }]);
}

console.log('설명 모두 접기 단추(19번 검사)');
{
  const page = (why, btn) => `<main>${why ? '<details class="more why" open><summary>설명</summary></details>' : '<details class="more"><summary>더</summary></details>'}${btn}</main>`;
  const B = '<button class="btn small" id="why-toggle" type="button">설명 모두 접기</button>';
  eq('설명 펼침이 있고 단추가 하나면 통과', C.whyTogglePageProblem('search', 'x', page(true, B)), null);
  eq('설명 펼침이 있는데 단추가 없으면 실패', C.whyTogglePageProblem('search', 'x', page(true, '')) !== null, true);
  eq('설명 펼침이 있는데 단추가 둘이면 실패', C.whyTogglePageProblem('search', 'x', page(true, B + B)) !== null, true);
  eq('설명 펼침이 없는데 단추가 있으면 실패', C.whyTogglePageProblem('search', 'x', page(false, B)) !== null, true);
  eq('설명 펼침도 단추도 없으면 통과(그냥 더보기 칸은 설명 펼침이 아니다)', C.whyTogglePageProblem('search', 'x', page(false, '')), null);
  eq('표가 없는 랩은 보지 않는다', [C.whyTogglePageProblem('pipeline', 'x', page(true, '')), C.whyTogglePageProblem('nope', 'x', page(false, B))], [null, null]);
}

console.log('글과 데모로 가는 링크(20번 검사)');
{
  const ids = ['ad-serving-flow', 'adtech-30min-primer'], demos = ['demo-targeting-cards.html'];
  const lp = (src) => C.linkProblems(src, ids, (f) => demos.indexOf(f) >= 0);
  eq('있는 글과 있는 데모는 빈 배열', lp('<a href="post.html?id=ad-serving-flow">글</a><a href="demo-targeting-cards.html">데모</a>'), []);
  eq('없는 글 slug 는 1건', lp('<a href="post.html?id=no-such-post">글</a>').length, 1);
  eq('문제 글에 slug 가 들어간다', /no-such-post/.test(lp('<a href="post.html?id=no-such-post">글</a>')[0]), true);
  eq('없는 데모 파일(href)은 1건', lp('<a href="demo-missing.html">데모</a>').length, 1);
  eq('없는 데모 파일(iframe src)은 1건', lp('<iframe src="demo-missing.html?embed=1&card=x"></iframe>').length, 1);
  eq('?embed=1&card=x 가 붙어도 파일 이름만 본다', lp('<iframe src="demo-targeting-cards.html?embed=1&card=funnel"></iframe>'), []);
  eq('#닻이 붙은 글 주소도 slug 만 본다', lp('<a href="post.html?id=adtech-30min-primer#sec">글</a>'), []);
  eq('글과 데모가 아닌 링크는 보지 않는다', lp('<a href="https://example.com/demo-x.html">밖</a><a href="lab-demo-a.html">랩</a>'), []);
  eq('문제는 링크마다 하나씩 모인다', lp('<a href="post.html?id=a1">1</a><a href="demo-a2.html">2</a>').length, 2);
}

console.log('손으로 쓰는 랩 줄(handWritten)');
{
  const lab = { a: { hashTable: 'scripts/h-a.json' }, hand: { handWritten: true } };
  const rd = (f) => { if (f !== 'scripts/h-a.json') throw new Error('읽으면 안 되는 파일: ' + f); return '{"files":{"x.html":"1"}}'; };
  eq('hashTable 이 없는 손으로 쓰는 랩 줄이 있어도 readGenerated 는 실패를 내지 않는다', C.readGenerated(lab, rd), { files: { 'x.html': '1' }, fails: [] });
  eq('타겟팅 랩 줄은 손으로 쓰는 랩이고 해시 표가 없다', [C.LAB_CHECK.targeting.handWritten, 'hashTable' in C.LAB_CHECK.targeting, C.LAB_CHECK.targeting.generated], [true, false, []]);
  eq('타겟팅 랩 페이지의 스크립트는 세 개뿐이다', C.wantScripts('targeting', 'index', () => true), ['js/main.js', 'js/lab-guide-data.js', 'js/lab-shell.js']);
}

console.log('끼운 데모(embedProblems)');
{
  const okFrame = '<iframe class="demo-embed emb-frame" src="demo-a.html?embed=1&amp;card=x" height="690" loading="lazy" title="설명"></iframe>\n    <p class="emb-open"><a href="demo-a.html" target="_blank" rel="noopener">전체로 열기</a></p>';
  const ep = (s) => C.embedProblems(s).length;
  eq('빠진 것이 없는 끼운 데모는 통과', C.embedProblems(okFrame), []);
  eq('iframe 이 없는 페이지는 통과', C.embedProblems('<p>글</p>'), []);
  eq('클래스에서 demo-embed 를 빼면 실패', ep(okFrame.replace('demo-embed ', '')), 1);
  eq('클래스에서 emb-frame 을 빼면 실패', ep(okFrame.replace(' emb-frame', '')), 1);
  eq('height 가 숫자가 아니면 실패', ep(okFrame.replace('height="690"', 'height="auto"')), 1);
  eq('height 가 없으면 실패', ep(okFrame.replace(' height="690"', '')), 1);
  eq('loading="lazy" 가 없으면 실패', ep(okFrame.replace(' loading="lazy"', '')), 1);
  eq('title 이 비어 있으면 실패', ep(okFrame.replace('title="설명"', 'title=""')), 1);
  eq('title 이 없으면 실패', ep(okFrame.replace(' title="설명"', '')), 1);
  eq('바로 다음에 p.emb-open 이 없으면 실패', ep(okFrame.replace(/<p class="emb-open">[\s\S]*$/, '<p>다른 글</p>')), 1);
  eq('p.emb-open 의 링크가 다른 데모를 가리키면 실패', ep(okFrame.replace('href="demo-a.html"', 'href="demo-b.html"')), 1);
  eq('링크의 물음표 뒤는 빼고 비교한다', ep(okFrame.replace('href="demo-a.html"', 'href="demo-a.html?x=1"')), 0);
  eq('iframe 이 둘이면 둘 다 본다', ep(okFrame + okFrame.replace('demo-embed ', '')), 1);
}

console.log('번호 안내 표(keysProblem)');
{
  const hero = '<section class="panel hero" id="sec-top"><h1>제목</h1></section>';
  const keys = '<section class="panel" id="sec-keys"><h2>번호</h2></section>';
  const other = '<section class="panel" id="sec-flow"><h2>흐름</h2></section>';
  const kp = (s) => C.keysProblem(s);
  eq('회원 A 가 있고 머리 절 다음이 sec-keys 이면 통과', kp(hero + keys + other + '<p>회원 A</p>'), null);
  eq('회원 A 가 없으면 번호 안내 표가 없어도 통과', kp(hero + other), null);
  eq('회원 A 가 있는데 sec-keys 가 없으면 실패', kp(hero + other + '<p>회원 A</p>') !== null, true);
  eq('sec-keys 가 첫 절이 아니면 실패', kp(hero + other + keys + '<p>회원 A</p>') !== null, true);
  eq('태그 속 글자는 본문이 아니다', kp(hero + other + '<a title="회원 A" href="#x">가</a>'), null);
  eq('태그를 벗기면 나오는 본문의 회원 A 는 본다', kp(hero + other + '<p><b>회원</b> A</p>') !== null, true);
}

console.log(`\n${pass}개 통과${fail ? `, ${fail}개 실패` : ''}`);
process.exit(fail ? 1 : 0);
