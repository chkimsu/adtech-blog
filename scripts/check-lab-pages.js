#!/usr/bin/env node
// 랩 페이지의 구조 검사.
//
// js/lab-guide-data.js 의 길잡이 데이터를 읽어 준비된 페이지가 약속대로 생겼는지 본다.
//   1. 준비된 페이지의 파일이 있고 <html> 의 data-lab, data-lab-page 가 데이터와 같다
//   2. 준비된 회차의 단계마다 href 의 파일이 있고 #닻의 id 가 그 파일에 있다
//   3. 표지 지도의 data-go 가운데 준비된 페이지로 가는 것도 2와 같다
//   4. 랩 페이지에 js/main.js 뒤로 js/lab-*.js 9개(둘째 기록 파일이 있으면 10개)가 정해진 순서로 있고 #lab-strip 과 main.lab-doc 이 있다
//   5. 랩 페이지와 js/lab-*.js, css/lab-*.css 에 원본 랩의 흔적이 없다
//   6. css/lab-*.css 와 랩 페이지의 <style> 이 쓰는 var(--이름) 이 모두 정의되어 있다
//   7. css/lab-shell.css 가 정의한 클래스를 다른 랩 CSS 와 랩 페이지의 <style> 이 다시 정의하지 않는다
//   8. 랩 페이지 본문 안의 인라인 스크립트가 fetch( 를 부르면 그 스크립트 안에 DOMContentLoaded 가 있다(주석은 지우고 본다)
//   9. 준비된 페이지의 hold 와 offOrigin 은 선택자 배열이고, 선택자는 모두 #id 꼴이며 그 id 가 페이지 HTML 에 정확히 하나 있다
//  10. 준비된 페이지가 1개 이상이고, 폴더의 lab-<랩>-*.html 파일은 모두 길잡이의 준비된 페이지다
//  11. 준비된 페이지의 [data-exp] 카드는 길잡이의 exps 나 cards 에 있고, 실험 페이지의 카드와 exps 의 키는 양쪽으로 같다
//  12. css/style.css 와 랩 CSS 가 같은 클래스를 정의하면, 블로그 규칙이 정한 속성을 랩의 .lab-doc .<클래스> 규칙이 모두 다시 정한다
//  13. scripts/lab-generated.json 에 적힌 파일의 sha256 이 표와 같고, 표에 없는 lab-<랩>-*.html 이 없다
//  14. js/lab-pipeline-ui.js 와 준비된 페이지의 인라인 스크립트가 브라우저 시간(performance.now, Date.now)을 읽는 횟수가 허용 수와 같다
//  15. 준비된 페이지, 표지, 화면 코드가 만드는 랩 페이지 링크는 길잡이 데이터의 페이지로 가고, 준비된 페이지로 가는 #닻은 그 파일에 있다
//  16. 준비된 페이지 안의 href="#닻" 은 그 페이지에 그 id 가 있다(화면 코드가 ${…} 로 채우는 닻은 건너뛴다)
//  17. 랩 페이지와 js/lab-pipeline-ui.js 에 모델 API 의 옛 경로 이름(v0 접두어, v1 predict 경로, 영상 전체 점수 이름)이 없다
//
// 다른 파일이 부르면(require) 아래 순수 함수만 내보내고 검사는 돌리지 않는다. 시험은 scripts/test-check-lab-pages.js.
//
//   node scripts/check-lab-pages.js
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

// ---- 시험이 부르는 순수 함수 -----------------------------------------------------
// 주석을 공백으로, 문자열 안의 글자를 공백으로 바꾼다. 템플릿 문자열의 ${…} 안은 코드라서 남긴다.
function maskCode(code) {
  let out = '', i = 0;
  const stack = []; // 템플릿 ${ 안에 들어갔을 때의 중괄호 깊이
  let depth = 0;
  const blank = (c) => (c === '\n' ? '\n' : ' ');
  while (i < code.length) {
    const c = code[i];
    if (c === '/' && code[i + 1] === '/') {
      const j = code.indexOf('\n', i);
      const end = j < 0 ? code.length : j;
      out += ' '.repeat(end - i); i = end;
    } else if (c === '/' && code[i + 1] === '*') {
      const j = code.indexOf('*/', i + 2);
      const end = j < 0 ? code.length : j + 2;
      for (let k = i; k < end; k++) out += blank(code[k]);
      i = end;
    } else if (c === '/' && /(?:[(,=:[!&|?{};]|\breturn)\s*$/.test(out.slice(-12))) {
      // 정규식 글자: 같은 줄에서 닫는 / 까지 안의 글자를 공백으로 바꾼다([…] 안의 /, 이스케이프는 건너뛴다)
      out += c; i += 1;
      let cls = false;
      while (i < code.length && code[i] !== '\n' && (cls || code[i] !== '/')) {
        if (code[i] === '\\') { out += ' '; i += 1; }
        else if (code[i] === '[') cls = true;
        else if (code[i] === ']') cls = false;
        out += ' '; i += 1;
      }
      if (i < code.length && code[i] === '/') { out += '/'; i += 1; }
    } else if (c === '"' || c === "'") {
      out += c; i += 1;
      while (i < code.length && code[i] !== c && code[i] !== '\n') {
        if (code[i] === '\\') { out += ' '; i += 1; }
        out += blank(code[i]); i += 1;
      }
      if (i < code.length) { out += code[i]; i += 1; }
    } else if (c === '`' || (c === '}' && stack.length && stack[stack.length - 1] === depth)) {
      // 템플릿 글자 부분의 시작(` 또는 ${…} 가 닫힌 자리)
      if (c === '}') stack.pop(); else out += c;
      if (c === '}') out += c;
      i += 1;
      while (i < code.length && code[i] !== '`') {
        if (code[i] === '\\') { out += ' '; i += 1; out += blank(code[i] || ' '); i += 1; continue; }
        if (code[i] === '$' && code[i + 1] === '{') { out += '${'; i += 2; stack.push(depth); break; }
        out += blank(code[i]); i += 1;
      }
      if (i < code.length && code[i] === '`') { out += '`'; i += 1; }
    } else {
      if (c === '{') depth += 1;
      if (c === '}') depth -= 1;
      out += c; i += 1;
    }
  }
  return out;
}
// 주석과 문자열 밖에서 call(예: Date.now) 이 나온 횟수
function countCalls(code, call) {
  const esc = call.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return (maskCode(code).match(new RegExp(esc + '(?![\\w$])', 'g')) || []).length;
}
// 같은 페이지 안의 링크(href="#닻") 가운데 그 페이지에 id 가 없는 것의 문구 목록. ${…} 가 들어간 닻은 읽을 수 없어 건너뛰고, allow 에 적힌 id 는 통과시킨다.
function sameDocLinkFails(src, allow) {
  const ids = new Set([...src.matchAll(/\bid\s*=\s*[\\"']*([^"'`\\\s>]+)/g)].map((m) => m[1]));
  const out = [];
  for (const m of src.matchAll(/\bhref\s*=\s*[\\"'`]*#([^"'`\\\s>]*)/g)) {
    if (!m[1] || m[1].indexOf('$') >= 0 || (allow && allow.indexOf(m[1]) >= 0)) continue;
    if (!ids.has(m[1])) out.push(`href="#${m[1]}" 가 가리키는 id 가 이 페이지에 없습니다`);
  }
  return out;
}
// lab-<랩>-<id>.html 로 가는 href 하나를 본다. 랩 페이지로 가는 링크가 아니면 checked 가 false 다.
function pageLinkProblem(href, guideData, readFile) {
  for (const lab of guideData.labs) {
    const m = new RegExp(`^lab-${lab.id}-([a-z0-9-]+)\\.html(?:\\?[^#]*)?(?:#(.*))?$`).exec(href);
    if (!m) continue;
    const page = lab.pages ? lab.pages[m[1]] : null;
    if (!page) return { checked: true, problem: `길잡이 데이터에 없는 페이지로 가는 링크입니다: ${href}` };
    if (page.ready && m[2] && m[2].indexOf('$') < 0 && !new RegExp(`\\sid="${m[2].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`).test(readFile(page.file))) {
      return { checked: true, problem: `${page.file} 에 id="${m[2]}" 가 없습니다: ${href}` };
    }
    return { checked: true, problem: null };
  }
  return { checked: false, problem: null };
}
// 17번 검사: 모델 API 의 옛 경로 이름
// 공개 파일에는 새 이름(/model-api/…, score-all)만 싣는다. 옛 이름은 글자를 쪼개 만들어 이 검사 파일 자체가 걸리지 않게 한다.
// 모니터링 페이지의 Prometheus 질의 경로는 v1 뒤가 predict 가 아니므로 걸리지 않는다
const OLD_API = [
  new RegExp('(?<![\\w-])/' + 'api' + '/v0/'),
  new RegExp('(?<![\\w-])/' + 'api' + '/v1/predict'),
  new RegExp('retrieval' + '-all'),
];
function oldApiNames(src) {
  return OLD_API.filter((re) => re.test(src)).map((re) => re.source);
}
if (require.main !== module) { module.exports = { maskCode, countCalls, sameDocLinkFails, pageLinkProblem, oldApiNames }; return; }
const guide = require(path.join(root, 'js', 'lab-guide-data.js'));

const fails = [];
let checked = 0;
const fail = (msg) => fails.push(msg);
const has = (f) => fs.existsSync(path.join(root, f));
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);

// 페이지 HTML 에서 <html> 여는 태그의 속성 하나를 읽는다
function htmlAttr(src, name) {
  const tag = /<html\b[^>]*>/i.exec(src);
  if (!tag) return null;
  const m = new RegExp(`\\s${name}="([^"]*)"`).exec(tag[0]);
  return m ? m[1] : null;
}

// 주소 하나(파일과 #닻)가 있는지 본다. where 는 알릴 때 쓰는 자리 이름이다
function checkHref(href, where) {
  checked++;
  const m = /^([^#?]+)(?:\?[^#]*)?(?:#(.+))?$/.exec(href || '');
  if (!m) { fail(`${where} — 주소를 읽을 수 없습니다: ${href}`); return; }
  if (!has(m[1])) { fail(`${where} — 파일이 없습니다: ${m[1]}`); return; }
  if (m[2] && !new RegExp(`\\sid="${m[2].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`).test(read(m[1]))) {
    fail(`${where} — ${m[1]} 에 id="${m[2]}" 가 없습니다`);
  }
}

// ---- 1. 준비된 페이지 ----------------------------------------------------
const labPages = [];
for (const lab of guide.labs) {
  for (const id of Object.keys(lab.pages || {})) {
    const p = lab.pages[id];
    if (!p.ready) continue;
    checked++;
    if (!has(p.file)) { fail(`${lab.id}/${id} — 파일이 없습니다: ${p.file}`); continue; }
    const src = read(p.file);
    if (htmlAttr(src, 'data-lab') !== lab.id) fail(`${p.file} — data-lab 이 ${lab.id} 가 아닙니다`);
    if (htmlAttr(src, 'data-lab-page') !== id) fail(`${p.file} — data-lab-page 가 ${id} 가 아닙니다`);
    labPages.push({ lab: lab.id, id, file: p.file, src, hold: p.hold });
  }
}

// ---- 10. 준비된 페이지와 폴더의 파일 -------------------------------------------
// 1번은 준비된 페이지의 파일이 있는지 본다. 여기서는 반대쪽, 폴더에 있는 랩 페이지가 모두 준비된 페이지인지 본다.
checked++;
if (!labPages.length) fail('준비된 랩 페이지가 0개입니다');
for (const lab of guide.labs) {
  if (!lab.pages) continue;
  const ready = new Set(Object.keys(lab.pages).filter((id) => lab.pages[id].ready).map((id) => lab.pages[id].file));
  for (const f of fs.readdirSync(root).filter((x) => x.startsWith(`lab-${lab.id}-`) && x.endsWith('.html')).sort()) {
    checked++;
    if (!ready.has(f)) fail(`${f} — 파일은 있는데 길잡이의 준비된 페이지가 아닙니다`);
  }
}

// ---- 2. 준비된 회차의 단계 ------------------------------------------------
for (const lab of guide.labs) {
  for (const r of lab.rounds || []) {
    if (!r.ready) continue;
    r.steps.forEach((s, i) => checkHref(s.href, `${lab.id} ${r.n}-${i + 1}`));
  }
}

// ---- 3. 표지 지도 --------------------------------------------------------
if (has('labs.html')) {
  for (const m of read('labs.html').matchAll(/data-go="([^"/]+)\/([^"#]+)(#[^"]*)?"/g)) {
    const lab = guide.labs.filter((l) => l.id === m[1])[0];
    const p = lab && lab.pages ? lab.pages[m[2]] : null;
    if (!p || !p.ready) continue;
    checkHref(p.file + (m[3] || ''), `labs.html 지도 ${m[0]}`);
  }
} else fail('labs.html 이 없습니다');

// 둘째 기록 파일(장면이 든 기록)을 싣는 페이지. 파일이 커서 그것을 쓰는 페이지에만 싣는다. 옮기지 않은 페이지의 id 도 미리 적어 둔다
const REC_B_PAGES = { pipeline: ['flink', 'batch', 'features', 'training', 'two-tower', 'serving', 'contract', 'deploy', 'console'] };

// ---- 4. 랩 페이지의 뼈대 ---------------------------------------------------
for (const pg of labPages) {
  checked++;
  // 가중치 파일은 엔진이 읽으므로 엔진보다 앞에 있어야 한다. 기록 파일은 대역이 읽어 들일 때 이미 있어야 하므로 대역보다 앞이다.
  // 둘째 기록 파일은 저장소에 있고 그 페이지가 REC_B_PAGES 에 있을 때만 첫 기록 파일 바로 다음에 둔다
  const recBFile = `js/lab-rec-${pg.lab}-b.js`, wantB = has(recBFile) && ((REC_B_PAGES[pg.lab] || []).indexOf(pg.id) >= 0);
  const recB = wantB ? [recBFile] : [];
  if (!wantB && pg.src.indexOf(`src="${recBFile}"`) >= 0) fail(`${pg.file} — 둘째 기록 파일을 싣는 페이지 목록에 없는 페이지가 싣고 있습니다`);
  const want = ['js/main.js', `js/lab-seed-${pg.lab}.js`, `js/lab-model-${pg.lab}.js`, `js/lab-rec-${pg.lab}.js`, ...recB, `js/lab-sim-${pg.lab}.js`, 'js/lab-backend.js',
    'js/lab-guide-data.js', 'js/lab-shell.js', `js/lab-${pg.lab}-ui.js`, `js/lab-${pg.lab}-depth.js`];
  const got = [...pg.src.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]);
  const order = got.filter((s) => want.indexOf(s) >= 0);
  if (JSON.stringify(order) !== JSON.stringify(want)) {
    fail(`${pg.file} — 스크립트 순서가 다릅니다: ${order.join(', ') || '(없음)'}`);
  }
  const labs = got.filter((s) => /^js\/lab-/.test(s)), labsWant = want.length - 1;
  if (labs.length !== labsWant) fail(`${pg.file} — js/lab-*.js 가 ${labsWant}개가 아니라 ${labs.length}개입니다`);
  if (!/<div id="lab-strip"><\/div>/.test(pg.src)) fail(`${pg.file} — <div id="lab-strip"></div> 가 없습니다`);
  if (!/<main\b[^>]*\bclass="(?:[^"]*\s)?lab-doc(?:\s[^"]*)?"/.test(pg.src)) fail(`${pg.file} — main.lab-doc 이 없습니다`);
}

// ---- 5. 원본 랩의 흔적 -----------------------------------------------------
// 랩 페이지에는 다섯 가지가 모두 없어야 한다. 승인된 줄이 일부러 남긴 흔적만 PAGE_LEFT 에 적고, 그 수와 정확히 같아야 한다.
const PAGE_TRACES = ['localhost:', '.command', 'scripts/on.sh', 'tokens.css', '"lab.js"'];
// 페이지 파일마다 { 흔적: 남긴 수 } 이고 적지 않은 흔적은 0이다.
// API 테스트의 한 곳은 curl 그림 안의 명령 줄이다. 승인된 줄이 그 그림을 「원본 랩의 터미널」에 붙여 넣는 명령으로 설명하고
// 그림 옆 글을 「서버: 원본 랩의 8000번 포트」로 바꾸면서 명령 줄의 주소는 그대로 두었다.
// 지연 분석의 두 곳은 맨 위 그림의 브라우저 상자 아래 주소 글자와, nGrinder 스크립트 예시(pre) 안의 요청 주소다. 승인된 줄이 둘 다 건드리지 않았다
// 피처와 학습 데이터의 한 곳은 「원본 랩에서는 아래 명령으로 …」 목록의 curl 명령 줄이다. 승인된 줄이 목록 앞 문장을 원본 랩의 명령으로 설명하면서 명령 줄의 주소는 그대로 두었다
const PAGE_LEFT = { 'lab-pipeline-console.html': { 'localhost:': 1 }, 'lab-pipeline-latency.html': { 'localhost:': 2 }, 'lab-pipeline-features.html': { 'localhost:': 1 } };
// 스크립트와 CSS 에는 세 가지가 없어야 한다. .command 는 r.command 같은 속성 이름에도 걸려서 켜는 파일 이름으로 본다.
const CODE_TRACES = ['tokens.css', '"lab.js"', '켜기.command'];
// 아직 열지 않은 페이지의 문구에 남은 주소와 명령의 수다. 늘면 실패한다.
// 화면 스크립트의 한 곳(curlLine 의 8000번 포트)은 연 페이지인 API 테스트의 curl 칸이다. 승인된 줄이 그 칸의 명령을
// 원본 랩의 터미널에 붙여 넣는 것으로 설명해서 주소를 그대로 둔다. 나머지 둘은 아직 열지 않은 색인 상태 칸의 Qdrant 화면 주소
// (링크 주소와 보이는 글자)다. 모니터링 패널 주소와 Prometheus 주소는 모니터링 페이지를 열면서 지웠다.
// 엔진의 한 곳은 이벤트 추적 페이지의 「원본 랩의 터미널 명령」 상자에 나오는 Kafka 명령이다.
const LEFT = {
  'js/lab-pipeline-ui.js': { 'localhost:': 3, 'scripts/on.sh': 1 },
  'js/lab-sim-pipeline.js': { 'localhost:': 1 },
};
const count = (src, s) => src.split(s).length - 1;
for (const pg of labPages) {
  for (const t of PAGE_TRACES) {
    checked++;
    const n = count(pg.src, t), left = own(PAGE_LEFT, pg.file) && own(PAGE_LEFT[pg.file], t) ? PAGE_LEFT[pg.file][t] : 0;
    if (n !== left) fail(left ? `${pg.file} — 승인된 줄이 남긴 「${t}」 는 ${left}곳이어야 하는데 ${n}곳 있습니다` : `${pg.file} — 원본 랩의 흔적 「${t}」 가 ${n}곳 있습니다`);
  }
}
const codeFiles = [
  ...fs.readdirSync(path.join(root, 'js')).filter((f) => /^lab-.*\.js$/.test(f)).map((f) => 'js/' + f),
  ...fs.readdirSync(path.join(root, 'css')).filter((f) => /^lab-.*\.css$/.test(f)).map((f) => 'css/' + f),
].sort();
for (const f of codeFiles) {
  const src = read(f);
  for (const t of CODE_TRACES) {
    checked++;
    if (src.indexOf(t) >= 0) fail(`${f} — 원본 랩의 흔적 「${t}」 가 ${count(src, t)}곳 있습니다`);
  }
  for (const t of ['localhost:', 'scripts/on.sh']) {
    checked++;
    const n = count(src, t), allowed = (LEFT[f] || {})[t] || 0;
    if (n > allowed) fail(`${f} — 「${t}」 가 ${allowed}곳에서 ${n}곳으로 늘었습니다`);
  }
}

// ---- 6. CSS 변수 -------------------------------------------------------------
const styleBlocks = (src) => [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
const noComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
const cssFiles = codeFiles.filter((f) => f.endsWith('.css'));
const defined = new Set();
for (const f of ['css/style.css', ...cssFiles]) {
  for (const m of noComments(read(f)).matchAll(/(--[A-Za-z0-9_-]+)\s*:/g)) defined.add(m[1]);
}
const users = cssFiles.map((f) => ({ name: f, css: noComments(read(f)) }))
  .concat(labPages.map((pg) => ({ name: pg.file + ' <style>', css: noComments(styleBlocks(pg.src).join('\n')) })));
for (const u of users) {
  const missing = new Set();
  // 기본값이 붙은 var(--이름, 값) 은 스크립트가 채우는 값이라 정의를 찾지 않는다
  for (const m of u.css.matchAll(/var\(\s*(--[A-Za-z0-9_-]+)\s*(,)?/g)) {
    checked++;
    if (!m[2] && !defined.has(m[1])) missing.add(m[1]);
  }
  if (missing.size) fail(`${u.name} — 정의되지 않은 변수: ${[...missing].join(' ')}`);
}

// ---- 7. 틀의 클래스 ----------------------------------------------------------
// 선택자에 나오는 클래스 이름을 모은다. 규칙 안쪽의 값은 보지 않는다.
function selectorClasses(css) {
  const out = new Set();
  const src = noComments(css).replace(/"[^"]*"|'[^']*'/g, '""');
  for (const m of src.matchAll(/([^{}]+)\{/g)) {
    const sel = m[1].trim();
    if (sel[0] === '@') continue;
    for (const c of sel.matchAll(/\.(-?[A-Za-z_][A-Za-z0-9_-]*)/g)) out.add(c[1]);
  }
  return out;
}
// lab-doc 은 틀과 랩 화면이 함께 쓰는 본문 이름이라 뺀다
const SHARED = new Set(['lab-doc']);
const shell = [...selectorClasses(read('css/lab-shell.css'))].filter((c) => !SHARED.has(c));
const others = cssFiles.filter((f) => f !== 'css/lab-shell.css').map((f) => ({ name: f, css: read(f) }))
  .concat(labPages.map((pg) => ({ name: pg.file + ' <style>', css: styleBlocks(pg.src).join('\n') })));
for (const o of others) {
  const mine = selectorClasses(o.css);
  checked++;
  const clash = shell.filter((c) => mine.has(c));
  if (clash.length) fail(`${o.name} — 틀이 정의한 클래스를 다시 정의합니다: ${clash.map((c) => '.' + c).join(' ')}`);
}

// ---- 8. 본문 안 인라인 스크립트의 첫 호출 ----------------------------------------
// 가상 랩은 문서 끝의 스크립트가 깐다. 본문 중간의 스크립트가 바로 fetch 를 부르면 그 요청은 가상 랩이 아니라 실제 서버로 나간다.
// 주석 안의 글자로 통과하지 않게 주석을 지운 코드에서 찾는다. 문자열 안의 // 와 /* 는 주석으로 보지 않는다.
function stripJsComments(code) {
  let out = '', q = null, i = 0;
  while (i < code.length) {
    const c = code[i];
    if (q) {
      out += c;
      if (c === '\\') { out += code[i + 1] || ''; i += 2; continue; }
      if (c === q) q = null;
      i += 1;
    } else if (c === '"' || c === "'" || c === '`') {
      q = c;
      out += c;
      i += 1;
    } else if (c === '/' && code[i + 1] === '/') {
      const j = code.indexOf('\n', i);
      i = j < 0 ? code.length : j;
    } else if (c === '/' && code[i + 1] === '*') {
      const j = code.indexOf('*/', i + 2);
      i = j < 0 ? code.length : j + 2;
      out += ' ';
    } else {
      out += c;
      i += 1;
    }
  }
  return out;
}
for (const pg of labPages) {
  const main = /<main\b[\s\S]*?<\/main>/.exec(pg.src);
  if (!main) continue;
  const inline = [...main[0].matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => stripJsComments(m[1]));
  inline.forEach((code, i) => {
    checked++;
    if (code.indexOf('fetch(') >= 0 && code.indexOf('DOMContentLoaded') < 0) {
      fail(`${pg.file} — 본문 안 ${i + 1}번째 인라인 스크립트가 fetch( 를 부르는데 DOMContentLoaded 가 없습니다`);
    }
  });
}

// ---- 9. 준비 안 된 조작부와 없앤 조작부 ----------------------------------------
// 틀은 hold 와 offOrigin(블로그 판에서 없앤 조작부)의 선택자로 조작부를 찾아 끈다. 선택자가 틀리면 그 조작부는 켜진 채 남으므로 여기서 막는다.
// offOrigin 은 { 랩: { 페이지: [선택자, …] } } 이고 적지 않은 페이지는 빈 배열로 본다
function checkSelectors(pg, name, list) {
  checked++;
  if (!Array.isArray(list)) { fail(`${pg.file} — ${name} 가 선택자 배열이 아닙니다`); return; }
  for (const sel of list) {
    checked++;
    const m = /^#([A-Za-z][\w-]*)$/.exec(typeof sel === 'string' ? sel : '');
    if (!m) { fail(`${pg.file} — ${name} 의 ${JSON.stringify(sel)} 가 #id 꼴이 아닙니다`); continue; }
    const n = (pg.src.match(new RegExp(`\\sid="${m[1]}"`, 'g')) || []).length;
    if (n !== 1) fail(`${pg.file} — ${name} 의 ${sel} 에 맞는 id 가 1개가 아니라 ${n}개입니다`);
  }
}
for (const pg of labPages) {
  checkSelectors(pg, 'hold', pg.hold);
  const origin = own(guide.offOrigin, pg.lab) ? guide.offOrigin[pg.lab] : {};
  checkSelectors(pg, 'offOrigin', own(origin, pg.id) ? origin[pg.id] : []);
}

// ---- 11. 카드와 길잡이 데이터 -------------------------------------------------
// 틀은 길잡이에 없는 카드를 「준비 중」으로 끈다. 카드 키를 잘못 적으면 그 카드가 조용히 꺼지므로 여기서 막는다.
// 실험 밖의 카드는 cards 에 적는다(없으면 빈 칸으로 본다).
for (const pg of labPages) {
  const exps = own(guide.exps, pg.lab) ? guide.exps[pg.lab] : {};
  const cards = own(guide.cards, pg.lab) ? guide.cards[pg.lab] : {};
  const keys = [...pg.src.matchAll(/\sdata-exp="([^"]*)"/g)].map((m) => m[1]);
  for (const k of keys) {
    checked++;
    if (!own(exps, k) && !own(cards, k)) fail(`${pg.file} — data-exp="${k}" 카드가 길잡이의 exps.${pg.lab} 와 cards.${pg.lab} 어디에도 없습니다`);
  }
  if (pg.id !== 'experiments') continue;
  checked++;
  const got = keys.slice().sort(), want = Object.keys(exps).sort();
  if (JSON.stringify(got) !== JSON.stringify(want)) {
    const only = (a, b) => a.filter((x) => b.indexOf(x) < 0).join(' ') || '없음';
    fail(`${pg.file} — 카드 ${got.length}개와 exps.${pg.lab} 의 키 ${want.length}개가 다릅니다 (카드에만: ${only(got, want)}, exps 에만: ${only(want, got)})`);
  }
}

// ---- 12. 블로그 CSS 와 같은 클래스 ----------------------------------------------
// css/style.css 는 랩 페이지에도 깔리므로 랩 본문의 요소가 블로그 규칙을 받는다. 블로그 규칙이 꾸미는 요소(선택자의
// 마지막 마디)의 클래스를 랩 CSS 도 정의하고, 그 선택자의 클래스(괄호 안은 빼고)가 모두 랩 CSS 에 있으면 랩 본문에
// 닿을 수 있는 규칙으로 본다. 그 규칙이 정한 속성은 랩 CSS 의 .lab-doc .<클래스> 규칙(옮긴 원본 규칙이거나 옮기는
// 도구가 :where(.lab-doc) 로 감싸 넣는 중립화 줄)이 모두 다시 정해야 한다. @media 안의 규칙도 같이 본다.
function splitTop(s) {
  const out = [];
  let depth = 0, cur = '';
  for (const c of s) {
    if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    if (c === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += c;
  }
  out.push(cur);
  return out.map((x) => x.trim().replace(/\s+/g, ' ')).filter(Boolean);
}
// 안쪽 블록만 규칙으로 읽는다. @media 의 머리는 블록 안에 블록이 있어 걸리지 않는다
function cssRules(css) {
  const src = noComments(css).replace(/"[^"]*"|'[^']*'/g, '""');
  return [...src.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    sels: splitTop(m[1].split(';').pop()),
    props: [...m[2].matchAll(/(?:^|;)\s*(-?-?[A-Za-z][\w-]*)\s*:/g)].map((d) => d[1].toLowerCase()),
  }));
}
function unparen(sel) {
  let s = sel, prev = null;
  while (s !== prev) { prev = s; s = s.replace(/\([^()]*\)/g, '()').replace(/\[[^\]]*\]/g, '[]'); }
  return s;
}
const classesIn = (s) => [...s.matchAll(/\.(-?[A-Za-z_][A-Za-z0-9_-]*)/g)].map((m) => m[1]);
const subjectClasses = (sel) => classesIn(unparen(sel).split(/\s*[\s>+~]\s*/).pop());
const blogRules = cssRules(read('css/style.css'));
const blogClasses = selectorClasses(read('css/style.css'));
for (const f of cssFiles.filter((x) => x !== 'css/lab-shell.css')) {
  const labCss = read(f), labRules = cssRules(labCss), labClasses = selectorClasses(labCss);
  const reach = (sel) => classesIn(unparen(sel)).every((c) => labClasses.has(c));
  const shared = [...labClasses].filter((c) => !SHARED.has(c) && blogClasses.has(c)).sort();
  for (const c of shared) {
    checked++;
    const want = new Set(), got = new Set();
    for (const r of blogRules) if (r.sels.some((s) => reach(s) && subjectClasses(s).indexOf(c) >= 0)) r.props.forEach((p) => want.add(p));
    for (const r of labRules) if (r.sels.some((s) => s.replace(/^:where\(\.lab-doc\)/, '.lab-doc') === `.lab-doc .${c}`)) r.props.forEach((p) => got.add(p));
    const missing = [...want].filter((p) => !got.has(p));
    if (missing.length) fail(`${f} — .${c} 클래스가 css/style.css 와 겹치는데 .lab-doc .${c} 규칙이 다시 정하지 않은 속성: ${missing.join(' ')}`);
  }
}

// ---- 13. 도구가 만든 파일의 해시 표 ---------------------------------------------
// 옮기는 도구의 all 이 맨 끝에 scripts/lab-generated.json 을 쓴다. 만든 파일을 손으로 고치면 다음에 도구를 돌릴 때 사라지므로 여기서 막는다.
let generated = null;
try { generated = JSON.parse(read('scripts/lab-generated.json')).files; } catch (e) { generated = null; }
checked++;
if (!generated || typeof generated !== 'object' || Array.isArray(generated)) fail('scripts/lab-generated.json 의 files 를 읽을 수 없습니다');
else {
  for (const f of Object.keys(generated).sort()) {
    checked++;
    if (!has(f)) { fail(`${f} — 해시 표에 있는데 파일이 없습니다`); continue; }
    const hash = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex');
    if (hash !== generated[f]) fail(`${f} — 도구가 만든 파일을 손으로 고쳤습니다 (sha256 이 scripts/lab-generated.json 과 다릅니다)`);
  }
  for (const lab of guide.labs) {
    if (!lab.pages) continue;
    // 시드 파일, 가중치 파일, 기록 파일은 다른 도구가 만들고 images/lab 의 그림은 원본에서 캡처했다. 모두 해시 표에 같이 적는다.
    // 둘째 기록 파일은 있을 때만 적는다
    const pictures = has('images/lab') ? fs.readdirSync(path.join(root, 'images', 'lab')).filter((x) => x.endsWith('.png')).sort().map((x) => `images/lab/${x}`) : [];
    const recB = has(`js/lab-rec-${lab.id}-b.js`) ? [`js/lab-rec-${lab.id}-b.js`] : [];
    for (const f of fs.readdirSync(root).filter((x) => x.startsWith(`lab-${lab.id}-`) && x.endsWith('.html')).sort().concat([`js/lab-seed-${lab.id}.js`, `js/lab-model-${lab.id}.js`, `js/lab-rec-${lab.id}.js`], recB, pictures)) {
      checked++;
      if (!own(generated, f)) fail(`${f} — 해시 표(scripts/lab-generated.json)에 없습니다`);
    }
  }
}

// ---- 14. 브라우저 시간을 읽는 곳 ------------------------------------------------
// 브라우저 안에서 계산한 시간이 측정한 값처럼 찍히지 않게 한다(ms 표시 규칙). 화면 코드가 브라우저 시계를 읽는 곳은
// 기다림의 마감에만 쓰는 곳만 남긴다. 찍는 시간은 설정에서 정해지는 값(X-Lab-Cost-Ms)이나 가상 랩의 시계
// (window.LabBackend.now())를 쓰고, 장비가 내던 시간은 null 로 두어 화면이 - 를 찍는다.
// 줄 수가 아니라 나온 횟수를 센다. performance.now 와 Date.now 를 따로 세고, 허용 수가 없는 곳(준비된 페이지의 인라인 스크립트)은 0이다.
// 화면 코드의 허용 수는 performance.now 4곳(특징 값을 기다리는 마감, DLQ 가 늘기를 기다리는 마감)과
// Date.now 2곳이다. 둘 다 준비된 페이지의 것이다(90초 기다림의 시작과 마감 두 곳). API 테스트 예시의 request_ts 는 기록한 값으로 두어 지웠다.
// Flink 화면의 ago() 도 지웠다. 「N초 전」으로 찍던 시각이 모두 원본 랩에서 기록한 시각이라 브라우저 시계와 견주면 기록한 날부터 지난 시간이
// 되므로 그 구절을 그리지 않는다. 가상 모델의 칸에는 그렇게 찍는 시각이 없다.
const BROWSER_TIME = { 'js/lab-pipeline-ui.js': { 'performance.now': 4, 'Date.now': 2 } };
const TIME_CALLS = ['performance.now', 'Date.now'];
const timeReads = countCalls;
const timeSources = Object.keys(BROWSER_TIME).map((f) => ({ name: f, code: read(f) }))
  .concat(labPages.map((pg) => ({ name: pg.file, code: [...pg.src.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n') })));
for (const s of timeSources) {
  for (const call of TIME_CALLS) {
    checked++;
    const want = own(BROWSER_TIME, s.name) ? BROWSER_TIME[s.name][call] : 0, got = timeReads(s.code, call);
    if (got !== want) fail(`${s.name} — 브라우저 시간(${call})을 읽는 곳이 ${want}곳에서 ${got}곳으로 바뀌었습니다. 화면에 찍는 값이면 ms 표시 규칙을 따릅니다`);
  }
}

// ---- 15. 랩 페이지로 가는 링크 --------------------------------------------------
// 준비된 페이지, 표지(labs.html), 화면 코드(js/lab-<랩>-ui.js, -depth.js)의 href 가운데 lab-<랩>-<id>.html 로 가는 것을 본다.
//  - <id> 가 길잡이 데이터의 페이지가 아니면 실패다. 데이터에 있지만 아직 준비되지 않은 페이지는 틀이 「준비 중」으로 표시하므로 허용한다.
//  - 대상이 준비된 페이지이고 #닻이 있으면 대상 파일에 그 id 가 있어야 한다. 화면 코드가 ${…} 로 채우는 닻은 읽을 수 없어 건너뛴다.
// 화면 코드 문자열 안의 href 는 따옴표 안에서 읽을 수 있는 것만 본다.
function pageLinks(src) {
  const out = [];
  for (const m of src.matchAll(/\bhref\s*=\s*[\\"'`]*([^"'`\\\s>]+)/g)) out.push(m[1]);
  return out;
}
function checkPageLink(href, where) {
  const r = pageLinkProblem(href, guide, read);
  if (r.checked) checked++;
  if (r.problem) fail(`${where} — ${r.problem}`);
}
const linkSources = labPages.map((pg) => ({ name: pg.file, code: pg.src }));
if (has('labs.html')) linkSources.push({ name: 'labs.html', code: read('labs.html') });
for (const lab of guide.labs) {
  if (!lab.pages) continue;
  for (const f of [`js/lab-${lab.id}-ui.js`, `js/lab-${lab.id}-depth.js`]) if (has(f)) linkSources.push({ name: f, code: read(f) });
}
for (const src of linkSources) for (const href of pageLinks(src.code)) checkPageLink(href, src.name);

// ---- 16. 같은 페이지 안의 링크 --------------------------------------------------
// 허용: 개념 페이지의 SVG 점 애니메이션(<mpath href>)이 가리키는 두 경로는 화면 코드(arrow("id", …))가 실행할 때 id 를 달아서 HTML 글자에서는 보이지 않는다.
const SAME_DOC_ALLOW = { 'lab-pipeline-concepts.html': ['b-b', 'f-redis-path'] };
for (const pg of labPages) {
  checked++;
  for (const msg of sameDocLinkFails(pg.src, SAME_DOC_ALLOW[pg.file])) fail(`${pg.file} — ${msg}`);
}

// ---- 17. 모델 API 의 옛 경로 이름 -----------------------------------------------
// 정의(OLD_API, oldApiNames)는 시험이 불러 쓸 수 있게 파일 위쪽에 있다
const oldApiTargets = labPages.map((pg) => ({ name: pg.file, code: pg.src }));
for (const f of ['js/lab-pipeline-ui.js']) if (has(f)) oldApiTargets.push({ name: f, code: read(f) });
for (const t of oldApiTargets) {
  checked++;
  if (oldApiNames(t.code).length) fail(`${t.name} — 모델 API 의 옛 경로 이름이 남아 있습니다`);
}

for (const line of fails) console.log(`✗ ${line}`);
console.log(fails.length
  ? `\n${fails.length}건 실패 / ${checked}개 검사`
  : `✓ 랩 페이지 ${labPages.length}개, ${checked}개 검사 통과`);
process.exit(fails.length ? 1 : 0);
