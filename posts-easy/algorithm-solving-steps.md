코딩테스트 문제를 받으면 지문을 끝까지 읽기도 전에 반복문(`for`, `while`)부터 쓰기 시작하는 경우가 많습니다. 예제에서 맞는 답이 나와 제출했는데 채점 데이터(채점 서버가 코드에 넣어 보는 입력) 가운데 값이 10만 개인 입력에서 시간 초과(제한 시간을 넘겼다는 판정)가 나고서야 입력 크기 n 의 범위를 다시 읽습니다.

문제를 푸는 사람은 대부분 머릿속에서 두 단계를 밟습니다. 데이터를 어떤 자료구조(`list`, `dict` 처럼 데이터를 담는 방식)에 담을지 정하고 그 위에서 투 포인터, 슬라이딩 윈도우(연속한 구간의 양 끝을 오른쪽으로만 옮기며 구간 합 같은 값을 고쳐 가는 방법), 그리디 같은 접근 방법을 고릅니다. 이 두 단계 앞에는 「무엇을 묻는가」와 「얼마나 빨라야 하는가」를 확인하는 단계가, 뒤에는 「정말 맞는가」를 확인하는 단계가 있습니다.

**자료구조와 접근 방법을 고르기 전과 후에 무엇을 해야 할까요?**

이 글은 문제를 받아 제출하기까지를 이해, 제약 보기, 자료구조, 접근 방법, 구현과 확인 다섯 단계로 나눈 풀이 템플릿입니다. 면접 준비 자료는 비슷한 순서를 UMPIRE 라고 부릅니다. 순서를 정해 두면 시간 초과나 빈 입력에서 틀리는 실수를 제출 전에 잡을 수 있어서 실력이 같아도 통과하는 문제가 늘어납니다.

> **한 줄 요약:** 지문에서 입력 범위와 빈 입력 같은 예외 입력을 먼저 확인하고 n 의 최댓값으로 허용되는 시간 복잡도(n 이 커질 때 연산 횟수가 늘어나는 꼴)를 거꾸로 계산한 뒤 자료구조와 접근 방법을 고릅니다. 예제와 경계 입력(빈 배열처럼 가장자리에 있는 입력)으로 확인하고 복잡도를 말합니다. 이 글의 예제는 n 이 10만이라 모든 구간을 보는 풀이는 50억 번이 넘고 슬라이딩 윈도우는 20만 번 안쪽입니다.

> **골라 읽는 법** — 8개 절로 된 글입니다.
>
> - 다섯 단계 전체와 UMPIRE → 1절
> - 이해와 제약 보기 → 2~3절
> - 자료구조와 접근 방법 고르기 → 4~5절
> - 예제 하나를 처음부터 끝까지 → 2~6절
> - 입력 방식 두 가지와 30분 라이브 코딩 → 7~8절

---

## 1. 풀이 다섯 단계

**문제 하나를 이해, 제약 보기, 자료구조, 접근 방법, 구현과 확인 순서로 풉니다. 흔히 말하는 「데이터를 자료구조로 만들고 접근 방법을 고른다」는 이 가운데 3단계와 4단계입니다.**

가운데 두 단계만 밟으면 앞뒤의 확인이 빠집니다. 앞에서 「이 문제가 얼마나 빠른 풀이를 요구하는가」를 보지 않으면 맞지만 느린 풀이를 다 쓴 뒤에야 시간 초과를 받습니다. 뒤에서 「빈 배열이나 답이 없는 입력에서도 맞는가」를 보지 않으면 예제는 통과한 코드가 채점 데이터에서 틀립니다.

| 단계 | 하는 일 | 끝나면 손에 있는 것 | UMPIRE 의 이름 |
|---|---|---|---|
| 1. 이해 | 입력 범위, 빈 입력, 중복을 묻고 작은 예제를 손으로 푼다 | 손으로 구한 답과 경계 입력 목록 | Understand |
| 2. 제약 보기 | n 의 최댓값으로 허용 시간 복잡도를 계산한다 | 「O(n log n) 이하」 같은 목표 | (이 글이 따로 뗀 단계) |
| 3. 자료구조 | 배열, 해시, 힙, 덱, 그래프 가운데 고른다 | 데이터를 담을 자료구조 | Match |
| 4. 접근 방법 | 투 포인터, 슬라이딩 윈도우, 이진 탐색, 그리디, BFS/DFS, DP 가운데 고른다 | 의사코드 몇 줄 | Match, Plan |
| 5. 구현과 확인 | 코드를 쓰고 예제와 경계 입력을 돌리고 복잡도를 말한다 | 통과한 코드와 「시간 O(n), 공간 O(1)」 한 줄 | Implement, Review, Evaluate |

표의 O(n log n), O(n), O(1) 은 복잡도를 적는 빅오 표기로, O(n) 은 연산 횟수(시간 복잡도)나 입력 말고 더 쓰는 메모리(공간 복잡도)가 n 에 비례해 늘고 O(1) 은 n 과 상관없이 일정하다는 뜻입니다. O(n log n) 의 log n 은 n 을 1 이 될 때까지 반씩 나눈 횟수를 가리킵니다.

표 오른쪽 열의 UMPIRE 는 Understand, Match, Plan, Implement, Review, Evaluate 의 머리글자입니다. CodePath 의 면접 안내서는 면접관에게 묻고 테스트 케이스(시험용 입력)를 만드는 Understand, 문제 유형을 맞추는 Match, 의사코드(풀이 순서만 코드처럼 적은 글)를 쓰는 Plan, 코드를 쓰는 Implement, 코드를 한 줄씩 따라가는 Review, 시간과 공간 복잡도를 말하는 Evaluate 순서로 풀라고 합니다.

이 안내서는 입력 크기 제한을 따로 다루지 않지만 코딩테스트 사이트는 지문에 n 의 범위를 적어 주고 그 범위가 쓸 수 있는 풀이를 줄여 주므로, 이 글은 n 을 보는 일을 2단계로 따로 뗐습니다.

이 글은 지어낸 문제 하나를 이 순서로 풉니다. 절 번호는 단계 번호보다 하나 큽니다. 2절에서 지문을 읽고 손으로 풀고 3절에서 n 으로 목표 복잡도(1초 안에 끝나려면 넘지 말아야 할 복잡도)를 정한 뒤, 4~5절에서 배열과 슬라이딩 윈도우를 고르고 6절에서 코드를 돌려 확인합니다.

아래 그림은 예제가 단계마다 얻는 것을 한 장에 보여 줍니다. 가운데 칸은 그 단계에서 예제 데이터를 보는 방법, 오른쪽 칸은 그 단계를 마치면 손에 남는 것이며 3단계 줄의 칸 아래 숫자는 인덱스(배열 칸마다 0 부터 붙인 번호)입니다. 앞 단계에서 얻은 것은 뒤 단계에서 다시 쓰이는데, 1단계에서 확인한 「값이 모두 1 이상」이 4단계에서 슬라이딩 윈도우를 고르는 근거가 되고 1단계의 손 풀이 답 2 가 5단계에서 코드의 답을 맞춰 보는 기준이 됩니다.

<div class="table-wrapper">
<figure style="text-align:center; margin:2rem 0;">
<svg viewBox="0 0 640 466" role="img" aria-label="예제 문제가 풀이 5단계를 위에서 아래로 지나는 그림입니다. 1 이해에서는 8일치 칸 위에 5~6일의 4 더하기 3 이 7 로 표시되고, 2 제약 보기에서는 모든 구간 50억 번의 긴 막대와 슬라이딩 윈도우 20만 번의 선 하나가 같은 눈금으로 놓입니다. 3 자료구조는 인덱스가 붙은 배열, 4 접근 방법은 1~4일을 감싼 기간과 오른쪽으로 가는 두 끝, 5 구현과 확인은 예제와 경계 입력 4개와 무작위 500개의 결과입니다. 오른쪽 칸에는 단계마다 손에 남는 것이 적혀 있습니다." style="width:100%; max-width:820px; height:auto; font-family:var(--font-sans)">
<defs><marker id="ss1-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L7,4 L0,8 Z" style="fill:var(--text-muted)"/></marker></defs>
<rect x="8" y="6" width="624" height="78" style="fill:var(--bg-primary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="26" y="52" style="font-size:22px; fill:var(--accent-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">1</text>
<text x="44" y="51" style="font-size:14px; fill:var(--text-primary); text-anchor:start; font-weight:700">이해</text>
<line x1="402" y1="16" x2="402" y2="74" style="stroke:var(--rule2); stroke-width:1"/>
<text x="414" y="32" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start">손 풀이 답 2 (5~6일)</text>
<text x="414" y="51" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start">값은 1 이상, 답이 없으면 0</text>
<text x="414" y="70" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start">경계 입력 목록</text>
<text x="153.0" y="24" style="font-size:9.5px; fill:var(--text-muted); text-anchor:middle">1일</text>
<rect x="140" y="30" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="153.0" y="45.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">2</text>
<text x="183.0" y="24" style="font-size:9.5px; fill:var(--text-muted); text-anchor:middle">2일</text>
<rect x="170" y="30" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="183.0" y="45.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">3</text>
<text x="213.0" y="24" style="font-size:9.5px; fill:var(--text-muted); text-anchor:middle">3일</text>
<rect x="200" y="30" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="213.0" y="45.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">1</text>
<text x="243.0" y="24" style="font-size:9.5px; fill:var(--text-muted); text-anchor:middle">4일</text>
<rect x="230" y="30" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="243.0" y="45.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">2</text>
<text x="273.0" y="24" style="font-size:9.5px; fill:var(--text-muted); text-anchor:middle">5일</text>
<rect x="260" y="30" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--accent-primary); stroke-width:2"/>
<text x="273.0" y="45.5" style="font-size:12px; fill:var(--accent-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">4</text>
<text x="303.0" y="24" style="font-size:9.5px; fill:var(--text-muted); text-anchor:middle">6일</text>
<rect x="290" y="30" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--accent-primary); stroke-width:2"/>
<text x="303.0" y="45.5" style="font-size:12px; fill:var(--accent-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">3</text>
<text x="333.0" y="24" style="font-size:9.5px; fill:var(--text-muted); text-anchor:middle">7일</text>
<rect x="320" y="30" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="333.0" y="45.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">1</text>
<text x="363.0" y="24" style="font-size:9.5px; fill:var(--text-muted); text-anchor:middle">8일</text>
<rect x="350" y="30" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="363.0" y="45.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">5</text>
<text x="140" y="70" style="font-size:11.5px; fill:var(--accent-primary); text-anchor:start">5~6일: 4 + 3 = 7, 가장 짧은 이틀</text>
<line x1="26" y1="86" x2="26" y2="92" style="stroke:var(--text-muted); stroke-width:1.4" marker-end="url(#ss1-arr)"/>
<rect x="8" y="100" width="624" height="78" style="fill:var(--bg-primary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="26" y="146" style="font-size:22px; fill:var(--accent-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">2</text>
<text x="44" y="145" style="font-size:14px; fill:var(--text-primary); text-anchor:start; font-weight:700">제약 보기</text>
<line x1="402" y1="110" x2="402" y2="168" style="stroke:var(--rule2); stroke-width:1"/>
<text x="414" y="126" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start">n 은 최대 10만</text>
<text x="414" y="145" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start">1억 회를 1초로 어림</text>
<text x="414" y="164" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start">목표 O(n log n) 이하</text>
<text x="140" y="120" style="font-size:11px; fill:var(--text-secondary); text-anchor:start">모든 구간</text>
<text x="388" y="120" style="font-size:11px; fill:var(--text-secondary); text-anchor:end; font-family:var(--font-mono)">5,000,050,000번, 50초</text>
<rect x="140" y="125" width="248" height="11" style="fill:var(--accent-secondary); stroke:none; stroke-width:0"/>
<text x="140" y="154" style="font-size:11px; fill:var(--text-secondary); text-anchor:start">슬라이딩 윈도우</text>
<text x="388" y="154" style="font-size:11px; fill:var(--text-secondary); text-anchor:end; font-family:var(--font-mono)">200,000번, 0.01초 미만</text>
<rect x="140" y="159" width="1.5" height="11" style="fill:var(--accent-primary); stroke:none; stroke-width:0"/>
<line x1="26" y1="180" x2="26" y2="186" style="stroke:var(--text-muted); stroke-width:1.4" marker-end="url(#ss1-arr)"/>
<rect x="8" y="194" width="624" height="78" style="fill:var(--bg-primary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="26" y="240" style="font-size:22px; fill:var(--accent-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">3</text>
<text x="44" y="239" style="font-size:14px; fill:var(--text-primary); text-anchor:start; font-weight:700">자료구조</text>
<line x1="402" y1="204" x2="402" y2="262" style="stroke:var(--rule2); stroke-width:1"/>
<text x="414" y="220" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start">자주 하는 연산은</text>
<text x="414" y="239" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start">인덱스로 읽기</text>
<text x="414" y="258" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start">따로 만들 것 없이 배열</text>
<rect x="140" y="218" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="153.0" y="233.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">2</text>
<text x="153.0" y="254" style="font-size:10px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">0</text>
<rect x="170" y="218" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="183.0" y="233.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">3</text>
<text x="183.0" y="254" style="font-size:10px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">1</text>
<rect x="200" y="218" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="213.0" y="233.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">1</text>
<text x="213.0" y="254" style="font-size:10px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">2</text>
<rect x="230" y="218" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="243.0" y="233.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">2</text>
<text x="243.0" y="254" style="font-size:10px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">3</text>
<rect x="260" y="218" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="273.0" y="233.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">4</text>
<text x="273.0" y="254" style="font-size:10px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">4</text>
<rect x="290" y="218" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="303.0" y="233.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">3</text>
<text x="303.0" y="254" style="font-size:10px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">5</text>
<rect x="320" y="218" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="333.0" y="233.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">1</text>
<text x="333.0" y="254" style="font-size:10px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">6</text>
<rect x="350" y="218" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="363.0" y="233.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">5</text>
<text x="363.0" y="254" style="font-size:10px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">7</text>
<text x="140" y="209" style="font-size:11px; fill:var(--text-secondary); text-anchor:start">칸 아래 숫자가 인덱스 i, clicks[i] 읽기는 O(1)</text>
<line x1="26" y1="274" x2="26" y2="280" style="stroke:var(--text-muted); stroke-width:1.4" marker-end="url(#ss1-arr)"/>
<rect x="8" y="288" width="624" height="78" style="fill:var(--bg-primary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="26" y="334" style="font-size:22px; fill:var(--accent-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">4</text>
<text x="44" y="333" style="font-size:14px; fill:var(--text-primary); text-anchor:start; font-weight:700">접근 방법</text>
<line x1="402" y1="298" x2="402" y2="356" style="stroke:var(--rule2); stroke-width:1"/>
<text x="414" y="314" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start">신호: 연속한 구간, 양수</text>
<text x="414" y="333" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start">슬라이딩 윈도우</text>
<text x="414" y="352" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start">O(n), 2단계 목표 안</text>
<rect x="140" y="312" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="153.0" y="327.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">2</text>
<rect x="170" y="312" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="183.0" y="327.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">3</text>
<rect x="200" y="312" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="213.0" y="327.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">1</text>
<rect x="230" y="312" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="243.0" y="327.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">2</text>
<rect x="260" y="312" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="273.0" y="327.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">4</text>
<rect x="290" y="312" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="303.0" y="327.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">3</text>
<rect x="320" y="312" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="333.0" y="327.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">1</text>
<rect x="350" y="312" width="26" height="22" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="363.0" y="327.5" style="font-size:12px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">5</text>
<text x="140" y="303" style="font-size:11px; fill:var(--text-secondary); text-anchor:start">연속 + 양수 → 두 끝이 오른쪽으로만 이동</text>
<rect x="137" y="309" width="122" height="28" style="fill:none; stroke:var(--accent-primary); stroke-width:2"/>
<text x="153.0" y="350" style="font-size:10.5px; fill:var(--accent-primary); text-anchor:middle; font-family:var(--font-mono)">left →</text>
<text x="243.0" y="350" style="font-size:10.5px; fill:var(--accent-primary); text-anchor:middle; font-family:var(--font-mono)">right →</text>
<line x1="26" y1="368" x2="26" y2="374" style="stroke:var(--text-muted); stroke-width:1.4" marker-end="url(#ss1-arr)"/>
<rect x="8" y="382" width="624" height="78" style="fill:var(--bg-primary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="26" y="428" style="font-size:22px; fill:var(--accent-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">5</text>
<text x="44" y="427" style="font-size:14px; fill:var(--text-primary); text-anchor:start; font-weight:700">구현과 확인</text>
<line x1="402" y1="392" x2="402" y2="450" style="stroke:var(--rule2); stroke-width:1"/>
<text x="414" y="408" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start">통과한 코드</text>
<text x="414" y="427" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start">시간 O(n), 공간 O(1)</text>
<text x="140" y="405" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">예제</text>
<text x="236" y="405" style="font-size:11.5px; fill:var(--accent-primary); text-anchor:start; font-weight:600">답 2, 손 풀이와 같음</text>
<text x="140" y="425" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">경계 입력 4개</text>
<text x="236" y="425" style="font-size:11.5px; fill:var(--accent-primary); text-anchor:start; font-weight:600">두 풀이의 답이 같음</text>
<text x="140" y="445" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">무작위 500개</text>
<text x="236" y="445" style="font-size:11.5px; fill:var(--accent-primary); text-anchor:start; font-weight:600">다른 답 0개</text>
</svg>
<figcaption style="margin-top:0.75rem; font-size:0.9rem; color:var(--text-muted)">그림의 숫자는 모두 2~6절의 계산에서 왔습니다. 2단계의 두 막대는 같은 눈금으로 그렸기 때문에 슬라이딩 윈도우의 막대는 선 하나로만 보입니다.</figcaption>
</figure>
</div>

## 2. 이해: 입력 범위, 빈 입력, 중복

**코드를 쓰기 전에 입력이 얼마나 큰지, 비어 있을 수 있는지, 같은 값이 여러 번 나오는지(중복)를 확인하고 작은 예제를 손으로 풀어 답 하나를 구해 둡니다.**

이해 단계를 건너뛰면 지문의 낱말 하나를 잘못 읽은 채 20분을 씁니다. 아래 지문에서 「연속한」을 놓치면 아무 날이나 골라 더해도 되는 문제로 풀고 「없으면 0」을 놓치면 답이 없는 입력에서 0 대신 무한대 값이나 오류를 돌려줍니다. 입력 크기, 빈 입력, 중복은 면접이라면 면접관에게 소리 내어 묻고 시험이라면 지문의 제한 칸에서 찾아 적어 둡니다.

비슷한 문제가 여러 연습 사이트에 있지만 아래 지문과 숫자는 이 글이 지어낸 가상 데이터입니다.

> **지문(가상):** 광고 하나의 하루 클릭 수가 날짜 순서대로 배열 `clicks` 에 담겨 있습니다. 클릭 합이 `S` 이상인 연속한 기간 가운데 가장 짧은 기간의 날 수를 구합니다. 그런 기간이 없으면 0 을 답합니다. 제한: 1 ≤ n ≤ 100,000, 1 ≤ `clicks[i]` ≤ 10,000, 1 ≤ `S` ≤ 10^9.

지문에서 3가지를 확인합니다. 첫째, n 이 1 이상이라 빈 배열은 들어오지 않지만 입력을 함수로 받는 문제라면 빈 배열에도 0 을 돌려주게 짜 두는 편이 안전합니다. 둘째, 클릭 수가 모두 1 이상이라 음수와 0 이 없어서 기간에서 날을 빼면 합이 반드시 줄어드는데, 6절의 슬라이딩 윈도우는 이 성질이 있어야 쓸 수 있습니다(5절). 셋째, 같은 값이 여러 번 나와도 답은 기간의 길이(날 수)라서 중복은 결과를 바꾸지 않습니다.

아래 표의 8일치 가상 클릭 수로 작은 예제를 손으로 풉니다. 목표 합 `S` 는 7 입니다.

| 날 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| 클릭 | 2 | 3 | 1 | 2 | 4 | 3 | 1 | 5 |

가장 짧은 기간을 찾으니 짧은 것부터 봅니다. 하루짜리는 가장 큰 값이 8일째의 5 라서 7 에 닿지 않습니다. 이틀짜리 합을 1~2일부터 하루씩 옮기며 구하면 5, 4, 3, 6, 7 이 나오고 다섯 번째인 5~6일의 4 + 3 = 7 에서 처음 7 에 닿으므로 답은 2 입니다. 이 답 2 는 6절에서 코드가 내야 할 정답입니다. 답이 0 이어야 하는 「합이 S 에 못 미치는 입력」과 답이 1 이어야 하는 「하루로 끝나는 입력」은 경계 입력 목록에 적어 둡니다.

## 3. 제약 보기: n 에서 구하는 허용 복잡도

**n 의 최댓값을 후보 풀이의 복잡도에 넣어 연산 횟수를 구하고 1초 안에 들어가는지 봅니다. 어림 기준은 C++ 같은 컴파일 언어(미리 기계어로 바꿔 실행하는 언어)에서 단순 연산 약 1억 회가 1초입니다.**

제약 보기를 건너뛰면 풀이를 다 쓴 뒤에야 느리다는 것을 압니다. 반대로 n 부터 보면 「이 문제는 O(n^2) 으로는 안 된다」를 코드 한 줄 쓰기 전에 알 수 있어서 4~5절에서 고를 후보가 줄어듭니다. O(n^2) 은 n 이 두 배가 되면 연산이 네 배가 된다는 뜻입니다.

실제 속도는 채점 서버와 연산 종류에 따라 몇 배씩 달라지므로 1억 회는 덧셈과 비교 같은 단순 연산을 셀 때 쓰는 어림값일 뿐 보장값이 아닙니다. Python 은 같은 반복문도 여러 배 느리므로 계산한 시간이 1초 근처면 통과를 기대하지 말고 한 단계 빠른 방법을 찾습니다.

아래 코드는 n 값 4개마다 네 가지 복잡도의 예상 시간을 계산하고(2단계) 이 글의 예제에서 두 풀이의 연산 횟수를 비교합니다(3단계).

```python
# 하는 일: n 이 20, 1,000, 10만, 100만일 때 2^n, n^2, n log n, n 번의 연산이 초당 1억 회 기준으로 몇 초인지 계산한다.
import math

# 1단계: 어림 기준을 둔다
# 컴파일 언어에서 단순 연산 1억 회를 대략 1초로 잡는 어림값이다. 보장값이 아니다.
OPS_PER_SEC = 10**8

def sec(ops):
    s = ops / OPS_PER_SEC
    if s < 0.01:
        return '0.01초 미만'
    if s > 10**6:
        return '너무 큼'
    return f'{s:,.2f}초'

# 2단계: n 마다 네 가지 복잡도의 예상 시간을 찍는다
# 2^n 은 n 이 30 을 넘으면 너무 커서 계산하지 않는다.
for n in [20, 1_000, 100_000, 1_000_000]:
    two_n = sec(2**n) if n <= 30 else '너무 큼'
    print(f'n={n:>9,}  2^n {two_n:>8}  n^2 {sec(n*n):>11}  '
          f'n log n {sec(n*math.log2(n)):>8}  n {sec(n):>8}')

# 3단계: 이 글의 예제에서 두 풀이의 연산 횟수를 비교한다
# 모든 연속 구간을 보면 구간이 n(n+1)/2 개다. 슬라이딩 윈도우는 양 끝이 각각 최대 n 번 움직인다.
n = 100_000
print(f'모든 구간       {n*(n+1)//2:>13,}번  {sec(n*(n+1)//2)}')
print(f'슬라이딩 윈도우 {2*n:>13,}번  {sec(2*n)}')

# 출력:
# 2단계 뜻: n 이 10만이면 n^2 은 100초, n log n 은 0.02초라 O(n log n) 이하가 목표가 된다.
# n=       20  2^n    0.01초  n^2    0.01초 미만  n log n 0.01초 미만  n 0.01초 미만
# n=    1,000  2^n     너무 큼  n^2       0.01초  n log n 0.01초 미만  n 0.01초 미만
# n=  100,000  2^n     너무 큼  n^2     100.00초  n log n    0.02초  n 0.01초 미만
# n=1,000,000  2^n     너무 큼  n^2  10,000.00초  n log n    0.20초  n    0.01초
# 3단계 뜻: 모든 구간을 보면 50억 번이 넘어 50초이고, 슬라이딩 윈도우는 20만 번이라 0.01초도 안 걸린다.
# 모든 구간       5,000,050,000번  50.00초
# 슬라이딩 윈도우       200,000번  0.01초 미만
```

2단계 출력의 n 이 100,000 인 줄에서 n^2 은 100.00초로 1초를 한참 넘고 n log n 은 0.02초로 넉넉히 들어가므로, n 이 10만이면 O(n log n) 이하가 목표입니다. 3단계에서 모든 구간을 보는 풀이는 시작 날이 1일이면 끝 날을 n 가지, 2일이면 n - 1 가지, 마지막 날이면 1 가지로 골라 모두 n(n+1)/2 개의 구간을 봅니다. n 이 10만이면 5,000,050,000번이라 1억 회 기준으로 50초가 걸립니다. 슬라이딩 윈도우는 양 끝이 각각 최대 n 번 움직여 200,000번이라 0.01초도 걸리지 않습니다.

위 출력을 정리한 아래 표는 첫 열의 n 을 보고 둘째 열 이하의 복잡도를 목표로 잡는 어림 기준입니다. 경계 근처에서는 상수(빅오에서 빼는 몇 배의 차이)와 언어에 따라 결과가 달라집니다.

| n 의 최댓값 | 목표 복잡도 | 자주 쓰는 풀이 |
|---|---|---|
| 20 안팎 | O(2^n), O(n 2^n) | 완전 탐색, 비트마스크, 백트래킹 |
| 1,000 안팎 | O(n^2) | 이중 반복문, 2차원 DP |
| 10만 안팎 | O(n log n) | 정렬, 이진 탐색, 힙 |
| 100만 이상 | O(n) | 한 번 순회, 투 포인터, 슬라이딩 윈도우, 해시 |

넷째 줄의 100만에서는 n log n 도 출력대로 0.20초라 1억 회 기준으로는 1초 안에 듭니다. 다만 Python 은 같은 반복문도 여러 배 느려 0.20초가 1초 근처까지 갈 수 있어서 한 단계 빠른 O(n) 을 목표로 잡았습니다.

이 글의 예제는 n 이 10만이라 셋째 줄입니다. 실제로 고를 슬라이딩 윈도우는 O(n) 이라 20만 번 안쪽에서 끝나므로 Python 으로도 여유가 있습니다.

## 4. 자료구조: 데이터를 담는 다섯 가지

**목표 복잡도가 정해지면 가장 자주 하는 연산을 보고 자료구조를 고릅니다. 같은 데이터라도 값 찾기가 많으면 해시(`dict`, `set`), 가장 작은 값 꺼내기가 많으면 힙(`heapq`)입니다.**

풀이 방법이 맞아도 자료구조를 잘못 고르면 느립니다. 리스트에 x 가 있는지 묻는 `x in list` 는 원소를 앞에서부터 하나씩 비교해 한 번에 O(n) 인데, 반복문 안에서 n 번 부르면 n × n 으로 3절 표의 O(n^2) 이 됩니다. 같은 확인을 `set` 으로 하면 한 번에 평균 O(1) 이라 전체가 O(n) 으로 내려갑니다.

| 자료구조 | Python | 빠른 연산 | 느린 연산 |
|---|---|---|---|
| 배열 | `list` | 인덱스로 읽기 O(1), 끝에 넣기 O(1) | 값으로 찾기 O(n), 앞에 넣고 빼기 O(n) |
| 해시 | `dict`, `set`, `Counter` | 키로 찾기, 넣기, 지우기 평균 O(1) | 순서가 필요한 일(정렬된 순회) |
| 힙 | `heapq` | 최솟값 보기 O(1), 넣기와 꺼내기 O(log n) | 임의의 값 찾기 O(n) |
| 덱 | `collections.deque` | 양 끝에 넣고 빼기 O(1) | 가운데 인덱스로 읽기 O(n) |
| 그래프 | `defaultdict(list)` 인접 리스트 | 한 노드의 이웃 나열 | 두 노드가 이어졌는지 확인(이웃 수만큼) |

배열은 값을 순서대로 늘어놓고 인덱스로 읽는 구조, 해시는 값(dict 라면 키)으로 저장 위치를 계산해 바로 찾는 구조, 힙은 가장 작은 값을 늘 맨 앞에 두는 구조, 덱은 양쪽 끝에서 넣고 빼는 구조입니다. 그래프는 노드(점)와 두 노드를 연결하는 간선(선)으로 관계를 나타냅니다. 인접 리스트는 노드마다 이웃 목록을 담는 그래프 표현으로, 지문이 `(A, B)` 쌍으로 관계를 주면 인접 리스트부터 만듭니다.

이 글의 예제는 날짜 순서대로 들어온 클릭 수를 인덱스로 읽기만 하는데 배열의 인덱스 읽기는 O(1) 이므로, 입력 배열(`list`) 하나면 되고 따로 만들 자료구조가 없습니다.

자료구조별로 직접 측정한 시간 비교는 [복잡도와 배열 순회](post.html?id=algorithm-complexity-array) 편과 [해시와 정렬](post.html?id=algorithm-hash-sort) 편에, 힙은 [트리와 힙](post.html?id=algorithm-tree-heap) 편에 있습니다.

## 5. 접근 방법: 지문 신호와 풀이

**지문에 나오는 낱말이 접근 방법을 알려 주는 신호입니다. 「연속한 구간」과 「양수만」이 같이 보이면 슬라이딩 윈도우, 「정렬된 배열에서 두 수」가 보이면 투 포인터입니다.**

접근 방법을 늦게 고르면 반복문 두 개를 겹쳐 쓴 다음에야 줄일 방법을 찾습니다. 신호를 먼저 보면 2절에서 적은 조건(연속, 양수)만으로 후보가 바로 정해집니다. 신호와 방법을 짝지은 아래 표를 신호표라고 부릅니다.

| 지문 신호 | 자료구조 | 접근 방법 | 자세한 글 |
|---|---|---|---|
| 연속한 구간, 길이 k 인 구간, 값이 모두 양수 | 배열 | 슬라이딩 윈도우 | [복잡도와 배열 순회](post.html?id=algorithm-complexity-array) |
| 정렬된 배열에서 합이 x 인 두 수 | 배열 | 투 포인터 | [복잡도와 배열 순회](post.html?id=algorithm-complexity-array) |
| 정렬된 배열에서 개수, 조건을 만족하는 최솟값 | 배열 | 이진 탐색 | [이분 탐색과 스택](post.html?id=algorithm-binary-search-stack) |
| 등장 횟수, 이미 본 값인가, 짝 찾기 | 해시 | 한 번 순회 + 해시 | [해시와 정렬](post.html?id=algorithm-hash-sort) |
| 매 순간 가장 작은 것, 상위 K개 | 힙 | 그리디 + 힙 | [트리와 힙](post.html?id=algorithm-tree-heap) |
| 최소 이동 횟수, 가중치 없는 최단 거리 | 덱, 그래프 | BFS | [그래프 탐색](post.html?id=algorithm-graph-search) |
| 연결된 덩어리 수, 모든 경로 | 그래프 | DFS | [그래프 탐색](post.html?id=algorithm-graph-search) |
| 최대 이익, 경우의 수, 앞의 답으로 다음 답 | 배열(DP 표) | DP | [DP와 그리디](post.html?id=algorithm-dp-greedy) |
| 끝나는 시각이 이른 것부터, 가장 큰 것부터 고르면 최적 | 배열(정렬) | 그리디 | [DP와 그리디](post.html?id=algorithm-dp-greedy) |

표의 투 포인터는 배열의 두 위치를 조건에 따라 좁혀 가는 방법, 이진 탐색은 정렬된 배열에서 찾을 범위를 절반씩 줄이는 방법, DP 는 앞에서 구한 답을 표에 적어 다음 답을 만드는 방법, 그리디는 매 순간 가장 좋아 보이는 것을 고르는 방법입니다. BFS 는 가까운 노드부터 넓게, DFS 는 한 갈래를 끝까지 따라가는 그래프 탐색입니다.

이 글의 예제에는 첫째 줄의 신호 「연속한 구간」과 「값이 모두 양수」가 함께 보입니다. 클릭 수가 모두 1 이상이면 오른쪽 끝을 늘릴 때마다 합이 커지고 왼쪽 끝을 줄일 때마다 합이 작아지는데, 합이 이렇게 한 방향으로만 움직여야 「합이 S 이상이면 왼쪽을 줄여 본다」는 규칙이 답을 놓치지 않습니다. 예제에서는 1~4일의 합이 8 로 처음 7 이상이 되어 길이 4 를 적고 1일의 2 를 뺍니다. 남은 2~4일의 합 6 은 7 보다 작으니 오른쪽 끝을 5일로 늘립니다. 값에 음수가 섞이면 왼쪽을 줄였을 때 합이 커질 수도 있어서 이 규칙이 깨지고 그때는 누적합(앞에서부터 더해 둔 합)과 덱을 쓰는 다른 방법이 필요합니다.

아래 그림에는 이 규칙으로 예제 8일을 따라가며 만난 합 7 이상의 기간 6개가 그 순서대로 위에서 아래로 쌓여 있습니다. 파란 테두리가 그때의 기간이고 점선 칸은 왼쪽 끝을 줄이며 이미 뺀 날입니다. 테두리의 두 끝은 줄이 내려가도 오른쪽으로만 움직이고 되돌아가지 않아 각각 n 인 8번을 넘게 움직이지 못하므로, 6절의 풀이는 반복문 안에 반복문이 하나 더 있어도 O(n) 입니다.

<div class="table-wrapper">
<figure style="text-align:center; margin:2rem 0;">
<svg viewBox="0 0 600 274" role="img" aria-label="8일치 클릭 수 위에 합이 7 이상이 된 기간 6개를 만난 순서대로 위에서 아래로 쌓은 그림입니다. 1~4일, 2~5일, 3~5일, 4~6일, 5~6일, 6~8일 순서이고 5번째 줄의 5~6일이 길이 2 로 가장 짧습니다. 기간을 감싼 테두리의 왼쪽 끝과 오른쪽 끝이 줄마다 오른쪽으로만 움직이고, 왼쪽에 점선으로 남은 칸은 이미 뺀 날입니다." style="width:100%; max-width:760px; height:auto; font-family:var(--font-sans)">
<text x="111.0" y="16" style="font-size:10.5px; fill:var(--text-muted); text-anchor:middle">1일</text>
<text x="155.0" y="16" style="font-size:10.5px; fill:var(--text-muted); text-anchor:middle">2일</text>
<text x="199.0" y="16" style="font-size:10.5px; fill:var(--text-muted); text-anchor:middle">3일</text>
<text x="243.0" y="16" style="font-size:10.5px; fill:var(--text-muted); text-anchor:middle">4일</text>
<text x="287.0" y="16" style="font-size:10.5px; fill:var(--text-muted); text-anchor:middle">5일</text>
<text x="331.0" y="16" style="font-size:10.5px; fill:var(--text-muted); text-anchor:middle">6일</text>
<text x="375.0" y="16" style="font-size:10.5px; fill:var(--text-muted); text-anchor:middle">7일</text>
<text x="419.0" y="16" style="font-size:10.5px; fill:var(--text-muted); text-anchor:middle">8일</text>
<text x="8" y="48" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start; font-family:var(--font-mono)">1~4일</text>
<rect x="92" y="30" width="38" height="26" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="111.0" y="47.5" style="font-size:13px; fill:var(--text-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">2</text>
<rect x="136" y="30" width="38" height="26" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="155.0" y="47.5" style="font-size:13px; fill:var(--text-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">3</text>
<rect x="180" y="30" width="38" height="26" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="199.0" y="47.5" style="font-size:13px; fill:var(--text-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">1</text>
<rect x="224" y="30" width="38" height="26" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="243.0" y="47.5" style="font-size:13px; fill:var(--text-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">2</text>
<rect x="268" y="30" width="38" height="26" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="287.0" y="47.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">4</text>
<rect x="312" y="30" width="38" height="26" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="331.0" y="47.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">3</text>
<rect x="356" y="30" width="38" height="26" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="375.0" y="47.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">1</text>
<rect x="400" y="30" width="38" height="26" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="419.0" y="47.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">5</text>
<rect x="89" y="27" width="176" height="32" style="fill:none; stroke:var(--accent-primary); stroke-width:2"/>
<text x="450" y="48" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start">합 8, 길이 4</text>
<text x="8" y="88" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start; font-family:var(--font-mono)">2~5일</text>
<rect x="92" y="70" width="38" height="26" style="fill:none; stroke:var(--border-color); stroke-width:1; stroke-dasharray:3 2"/>
<text x="111.0" y="87.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">2</text>
<rect x="136" y="70" width="38" height="26" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="155.0" y="87.5" style="font-size:13px; fill:var(--text-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">3</text>
<rect x="180" y="70" width="38" height="26" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="199.0" y="87.5" style="font-size:13px; fill:var(--text-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">1</text>
<rect x="224" y="70" width="38" height="26" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="243.0" y="87.5" style="font-size:13px; fill:var(--text-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">2</text>
<rect x="268" y="70" width="38" height="26" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="287.0" y="87.5" style="font-size:13px; fill:var(--text-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">4</text>
<rect x="312" y="70" width="38" height="26" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="331.0" y="87.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">3</text>
<rect x="356" y="70" width="38" height="26" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="375.0" y="87.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">1</text>
<rect x="400" y="70" width="38" height="26" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="419.0" y="87.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">5</text>
<rect x="133" y="67" width="176" height="32" style="fill:none; stroke:var(--accent-primary); stroke-width:2"/>
<text x="450" y="88" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start">합 10, 길이 4</text>
<text x="8" y="128" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start; font-family:var(--font-mono)">3~5일</text>
<rect x="92" y="110" width="38" height="26" style="fill:none; stroke:var(--border-color); stroke-width:1; stroke-dasharray:3 2"/>
<text x="111.0" y="127.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">2</text>
<rect x="136" y="110" width="38" height="26" style="fill:none; stroke:var(--border-color); stroke-width:1; stroke-dasharray:3 2"/>
<text x="155.0" y="127.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">3</text>
<rect x="180" y="110" width="38" height="26" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="199.0" y="127.5" style="font-size:13px; fill:var(--text-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">1</text>
<rect x="224" y="110" width="38" height="26" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="243.0" y="127.5" style="font-size:13px; fill:var(--text-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">2</text>
<rect x="268" y="110" width="38" height="26" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="287.0" y="127.5" style="font-size:13px; fill:var(--text-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">4</text>
<rect x="312" y="110" width="38" height="26" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="331.0" y="127.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">3</text>
<rect x="356" y="110" width="38" height="26" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="375.0" y="127.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">1</text>
<rect x="400" y="110" width="38" height="26" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="419.0" y="127.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">5</text>
<rect x="177" y="107" width="132" height="32" style="fill:none; stroke:var(--accent-primary); stroke-width:2"/>
<text x="450" y="128" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start">합 7, 길이 3</text>
<text x="8" y="168" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start; font-family:var(--font-mono)">4~6일</text>
<rect x="92" y="150" width="38" height="26" style="fill:none; stroke:var(--border-color); stroke-width:1; stroke-dasharray:3 2"/>
<text x="111.0" y="167.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">2</text>
<rect x="136" y="150" width="38" height="26" style="fill:none; stroke:var(--border-color); stroke-width:1; stroke-dasharray:3 2"/>
<text x="155.0" y="167.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">3</text>
<rect x="180" y="150" width="38" height="26" style="fill:none; stroke:var(--border-color); stroke-width:1; stroke-dasharray:3 2"/>
<text x="199.0" y="167.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">1</text>
<rect x="224" y="150" width="38" height="26" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="243.0" y="167.5" style="font-size:13px; fill:var(--text-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">2</text>
<rect x="268" y="150" width="38" height="26" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="287.0" y="167.5" style="font-size:13px; fill:var(--text-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">4</text>
<rect x="312" y="150" width="38" height="26" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="331.0" y="167.5" style="font-size:13px; fill:var(--text-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">3</text>
<rect x="356" y="150" width="38" height="26" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="375.0" y="167.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">1</text>
<rect x="400" y="150" width="38" height="26" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="419.0" y="167.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">5</text>
<rect x="221" y="147" width="132" height="32" style="fill:none; stroke:var(--accent-primary); stroke-width:2"/>
<text x="450" y="168" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start">합 9, 길이 3</text>
<text x="8" y="208" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start; font-family:var(--font-mono)">5~6일</text>
<rect x="92" y="190" width="38" height="26" style="fill:none; stroke:var(--border-color); stroke-width:1; stroke-dasharray:3 2"/>
<text x="111.0" y="207.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">2</text>
<rect x="136" y="190" width="38" height="26" style="fill:none; stroke:var(--border-color); stroke-width:1; stroke-dasharray:3 2"/>
<text x="155.0" y="207.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">3</text>
<rect x="180" y="190" width="38" height="26" style="fill:none; stroke:var(--border-color); stroke-width:1; stroke-dasharray:3 2"/>
<text x="199.0" y="207.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">1</text>
<rect x="224" y="190" width="38" height="26" style="fill:none; stroke:var(--border-color); stroke-width:1; stroke-dasharray:3 2"/>
<text x="243.0" y="207.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">2</text>
<rect x="268" y="190" width="38" height="26" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="287.0" y="207.5" style="font-size:13px; fill:var(--text-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">4</text>
<rect x="312" y="190" width="38" height="26" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="331.0" y="207.5" style="font-size:13px; fill:var(--text-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">3</text>
<rect x="356" y="190" width="38" height="26" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="375.0" y="207.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">1</text>
<rect x="400" y="190" width="38" height="26" style="fill:var(--bg-secondary); stroke:var(--border-color); stroke-width:1.2"/>
<text x="419.0" y="207.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">5</text>
<rect x="265" y="187" width="88" height="32" style="fill:none; stroke:var(--accent-primary); stroke-width:3"/>
<text x="450" y="208" style="font-size:12.5px; fill:var(--accent-primary); text-anchor:start; font-weight:700">합 7, 길이 2, 가장 짧은 기간</text>
<text x="8" y="248" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start; font-family:var(--font-mono)">6~8일</text>
<rect x="92" y="230" width="38" height="26" style="fill:none; stroke:var(--border-color); stroke-width:1; stroke-dasharray:3 2"/>
<text x="111.0" y="247.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">2</text>
<rect x="136" y="230" width="38" height="26" style="fill:none; stroke:var(--border-color); stroke-width:1; stroke-dasharray:3 2"/>
<text x="155.0" y="247.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">3</text>
<rect x="180" y="230" width="38" height="26" style="fill:none; stroke:var(--border-color); stroke-width:1; stroke-dasharray:3 2"/>
<text x="199.0" y="247.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">1</text>
<rect x="224" y="230" width="38" height="26" style="fill:none; stroke:var(--border-color); stroke-width:1; stroke-dasharray:3 2"/>
<text x="243.0" y="247.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">2</text>
<rect x="268" y="230" width="38" height="26" style="fill:none; stroke:var(--border-color); stroke-width:1; stroke-dasharray:3 2"/>
<text x="287.0" y="247.5" style="font-size:13px; fill:var(--text-muted); text-anchor:middle; font-family:var(--font-mono)">4</text>
<rect x="312" y="230" width="38" height="26" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="331.0" y="247.5" style="font-size:13px; fill:var(--text-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">3</text>
<rect x="356" y="230" width="38" height="26" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="375.0" y="247.5" style="font-size:13px; fill:var(--text-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">1</text>
<rect x="400" y="230" width="38" height="26" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="419.0" y="247.5" style="font-size:13px; fill:var(--text-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">5</text>
<rect x="309" y="227" width="132" height="32" style="fill:none; stroke:var(--accent-primary); stroke-width:2"/>
<text x="450" y="248" style="font-size:12.5px; fill:var(--text-secondary); text-anchor:start">합 9, 길이 3</text>
</svg>
<figcaption style="margin-top:0.75rem; font-size:0.9rem; color:var(--text-muted)">6절 코드가 <code>trace=True</code> 로 찍는 6줄과 같은 기간입니다. 5번째 줄의 5~6일이 길이 2 로 가장 짧아서 답이 2 이고, 마지막 줄의 6~8일은 길이 3 이라 답을 바꾸지 않습니다.</figcaption>
</figure>
</div>

신호표는 후보를 좁혀 줄 뿐 답을 정해 주지는 않습니다. 한 지문에 신호가 2개 이상 보이면 3절의 목표 복잡도에 맞는 쪽을 고릅니다. 도구별 표준 라이브러리(Python 에 기본으로 들어 있는 모듈) 사용법은 [코딩테스트 핵심 도구](post.html?id=algorithm-coding-test-toolkit) 편에 있습니다.

## 6. 구현과 확인: 예제, 경계 입력, 복잡도

**코드를 쓴 뒤 손으로 푼 예제, 2절에서 적어 둔 경계 입력, 느리지만 확실한 풀이와의 비교 3가지를 돌립니다.**

예제 하나만 돌리고 제출하면 답이 없는 입력이나 하루로 끝나는 입력에서 틀려도 모릅니다. 모든 경우를 다 보는 느리지만 확실한 풀이인 브루트 포스를 함께 짜 두면 작은 무작위 입력 수백 개에서 두 풀이의 답이 같은지 컴퓨터로 비교할 수 있어서 사람이 경계 입력을 다 떠올리지 못해도 틀린 자리를 찾습니다.

아래 코드의 1~2단계는 브루트 포스 `brute` 와 슬라이딩 윈도우 `shortest` 를 만들고 3단계는 손으로 푼 예제를 `shortest` 에, 4~5단계는 경계 입력과 무작위 입력을 두 풀이에 넣습니다. `shortest` 의 `left`, `right` 는 지금 기간의 왼쪽 끝과 오른쪽 끝 인덱스, `total` 은 그 기간의 합, `best` 는 지금까지 찾은 가장 짧은 길이(없으면 0)입니다.

```python
# 하는 일: 8일치 가상 클릭 수에서 합이 7 이상인 가장 짧은 연속 기간을 슬라이딩 윈도우로 구하고, 경계 입력과 무작위 입력 500개로 브루트 포스와 비교한다.
import random

# 1단계: 느리지만 확실한 풀이를 만든다
# 모든 시작 날에서 오른쪽으로 더해 가며 처음 S 이상이 되는 길이를 본다. O(n^2) 이다.
def brute(clicks, s):
    best = 0
    for i in range(len(clicks)):
        total = 0
        for j in range(i, len(clicks)):
            total += clicks[j]
            if total >= s:
                if best == 0 or j - i + 1 < best:
                    best = j - i + 1
                break
    return best

# 2단계: 슬라이딩 윈도우 풀이를 만든다
# 오른쪽 끝을 하나씩 늘리고, 합이 S 이상인 동안 길이를 기록하며 왼쪽 끝을 줄인다. trace 가 참이면 찾은 기간을 찍는다.
def shortest(clicks, s, trace=False):
    best = 0
    total = 0
    left = 0
    for right in range(len(clicks)):
        total += clicks[right]
        while total >= s:
            length = right - left + 1
            if trace:
                print(f'{left+1}~{right+1}일  합 {total:2d}  길이 {length}')
            if best == 0 or length < best:
                best = length
            total -= clicks[left]
            left += 1
    return best

# 3단계: 손으로 푼 예제를 돌린다
clicks = [2, 3, 1, 2, 4, 3, 1, 5]   # 가상 데이터
print(f'답 {shortest(clicks, 7, trace=True)}')

# 4단계: 경계 입력을 돌린다
# 빈 배열, 합이 S 에 못 미치는 입력, 하루로 끝나는 입력 둘이다.
cases = [([], 7), ([1, 1, 1], 10), ([7], 7), ([2, 10, 1], 7)]
for arr, s in cases:
    print(f'{str(arr):12} S={s:2d}  윈도우 {shortest(arr, s)}  브루트 {brute(arr, s)}')

# 5단계: 무작위 입력 500개로 두 풀이를 비교한다
# 길이 0~12, 값 1~9 인 배열을 만든다. 시드를 고정해 돌릴 때마다 같은 입력이 나온다.
random.seed(0)
diff = 0
for _ in range(500):
    arr = [random.randint(1, 9) for _ in range(random.randint(0, 12))]
    s = random.randint(1, 40)
    if shortest(arr, s) != brute(arr, s):
        diff += 1
print(f'무작위 500개 중 다른 답 {diff}개')

# 출력:
# 3단계 뜻: 합이 7 이상인 기간을 6번 찾았고, 가장 짧은 것은 5~6일의 2일로 손 풀이와 같다.
# 1~4일  합  8  길이 4
# 2~5일  합 10  길이 4
# 3~5일  합  7  길이 3
# 4~6일  합  9  길이 3
# 5~6일  합  7  길이 2
# 6~8일  합  9  길이 3
# 답 2
# 4단계 뜻: 경계 입력 4개에서 두 풀이의 답이 모두 같다.
# []           S= 7  윈도우 0  브루트 0
# [1, 1, 1]    S=10  윈도우 0  브루트 0
# [7]          S= 7  윈도우 1  브루트 1
# [2, 10, 1]   S= 7  윈도우 1  브루트 1
# 5단계 뜻: 무작위 입력 500개에서도 두 풀이의 답이 하나도 다르지 않다.
# 무작위 500개 중 다른 답 0개
```

3단계 출력은 합이 7 이상인 기간 6개를 찾은 순서대로 찍었고 가장 짧은 5~6일의 길이 2 가 손 풀이의 답과 같습니다. 4단계의 경계 입력 4개도 빈 배열과 다 더해도 3 이라 10 에 못 미치는 `[1, 1, 1]` 은 0, 하루로 끝나는 `[7]` 과 `[2, 10, 1]` 은 1 로 두 풀이의 답이 같습니다. 5단계의 무작위 입력 500개에서도 답이 다른 입력은 0개입니다.

기간 6줄은 합이 7 이상이 된 순간에만 찍혀서 그 사이에 두 끝이 움직이는 동작은 보이지 않습니다. 아래 데모가 그 동작을 하나씩 보여 줍니다. `Step` 을 누를 때마다 데모는 오른쪽 끝을 한 칸 늘리기, 합이 7 이상인 기간의 길이 적기, 왼쪽 끝을 한 칸 줄이기 가운데 하나를 실행하고 위쪽 코드에서 방금 실행한 줄을 굵게 표시합니다. 이 코드는 `shortest` 에서 `trace` 를 뺀 같은 풀이이고 이름은 7절에서 쓰는 `solution` 입니다.

예제 입력에서 데모의 단계는 시작 상태를 빼고 21개로, 오른쪽 끝 늘리기 8번, 길이 적기 6번, 왼쪽 끝 줄이기 6번에 반복문이 끝나는 마지막 단계 하나를 더한 수입니다. 입력 칸에서는 코드 4단계의 경계 입력 4개도 골라 돌릴 수 있습니다. 빈 배열에서는 반복문이 한 번도 돌지 않아 `best` 의 처음 값 0 이 그대로 답입니다. `[2, 10, 1]` 에서는 1~2일의 합 12 로 길이 2 를 먼저 적고 1일의 2 를 뺀 뒤에도 2일의 10 하나가 7 이상이라 답을 1 로 바꿉니다.

<div class="demo-embed-wrap">
<iframe class="demo-embed" src="demo-sliding-window.html?embed=1" height="1400" loading="lazy" title="슬라이딩 윈도우 단계별 시각화"></iframe>
<a class="demo-embed-open" href="demo-sliding-window.html" target="_blank" rel="noopener">↗ 전체 데모로 열기 (가이드 투어 포함)</a>
</div>

끝까지 돌리면 데모의 기록 칸에 위 출력과 같은 기간 6개가 같은 순서로 쌓입니다. `best` 칸이 굵게 표시된 줄은 답이 짧아진 순간입니다. 움직인 횟수 칸에서는 오른쪽 끝 8번과 왼쪽 끝 6번을 합한 14번이 상한 2n(n 이 8 이라 16번) 안에 드는지 보고 같은 입력에서 브루트 포스가 더한 22번과 비교합니다.

확인 뒤에는 복잡도를 한 줄로 말합니다. 오른쪽 끝 `right` 는 n 번 움직이고 왼쪽 끝 `left` 는 되돌아오지 않아 전체를 통틀어 n 번을 넘지 못하므로 `for` 안에 `while` 이 있어도 시간은 O(n) 입니다. 입력 말고는 변수 몇 개만 쓰므로 추가 공간은 O(1) 입니다. 면접에서는 「시간 O(n), 공간 O(1), 값이 양수라는 조건 덕분에 왼쪽 끝을 되돌릴 일이 없습니다」까지 말하면 UMPIRE 의 Evaluate 단계가 끝납니다.

아래 그림은 같은 입력에서 두 풀이가 합을 고친 횟수를 칸으로 비교합니다. 위쪽은 브루트 포스가 시작 날마다 처음부터 다시 더한 칸입니다. 칸 안의 숫자는 그때까지의 누적 합입니다. 1일부터는 2, 5, 6, 8 로 4번 더하고 8 에서 처음 7 이상이 되어 멈춥니다. 아래쪽은 슬라이딩 윈도우가 날마다 그날 값을 한 번 더하고 많아야 한 번 뺀 칸입니다.

<div class="table-wrapper">
<figure style="text-align:center; margin:2rem 0;">
<svg viewBox="0 0 640 364" role="img" aria-label="같은 8일치 클릭 수에서 두 풀이가 합을 고친 횟수를 비교한 그림입니다. 위쪽 브루트 포스는 시작 날 1일부터 8일까지 줄마다 처음부터 다시 더하고 칸 안에 그때까지의 누적 합을 적었습니다. 합이 7 이상이 된 칸에서 멈추고, 7일부터와 8일부터는 끝까지 더해도 못 찾습니다. 모두 22번 더합니다. 아래쪽 슬라이딩 윈도우는 날마다 한 번 더하고 1일부터 6일까지 한 번씩 빼서 모두 14번입니다." style="width:100%; max-width:820px; height:auto; font-family:var(--font-sans)">
<text x="8" y="18" style="font-size:13px; fill:var(--text-primary); text-anchor:start; font-weight:700">브루트 포스 (시작 날마다 처음부터 다시 더함)</text>
<text x="124.0" y="38" style="font-size:10px; fill:var(--text-muted); text-anchor:middle">1일</text>
<text x="170.0" y="38" style="font-size:10px; fill:var(--text-muted); text-anchor:middle">2일</text>
<text x="216.0" y="38" style="font-size:10px; fill:var(--text-muted); text-anchor:middle">3일</text>
<text x="262.0" y="38" style="font-size:10px; fill:var(--text-muted); text-anchor:middle">4일</text>
<text x="308.0" y="38" style="font-size:10px; fill:var(--text-muted); text-anchor:middle">5일</text>
<text x="354.0" y="38" style="font-size:10px; fill:var(--text-muted); text-anchor:middle">6일</text>
<text x="400.0" y="38" style="font-size:10px; fill:var(--text-muted); text-anchor:middle">7일</text>
<text x="446.0" y="38" style="font-size:10px; fill:var(--text-muted); text-anchor:middle">8일</text>
<text x="480" y="38" style="font-size:10px; fill:var(--text-muted); text-anchor:start">더한 횟수</text>
<text x="8" y="58.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">1일부터</text>
<rect x="104" y="46" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="124.0" y="58.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">2</text>
<rect x="150" y="46" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="170.0" y="58.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">5</text>
<rect x="196" y="46" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="216.0" y="58.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">6</text>
<rect x="242" y="46" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--accent-primary); stroke-width:1.8"/>
<text x="262.0" y="58.5" style="font-size:10.5px; fill:var(--accent-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">8</text>
<text x="480" y="58.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">4번</text>
<text x="8" y="80.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">2일부터</text>
<rect x="150" y="68" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="170.0" y="80.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">3</text>
<rect x="196" y="68" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="216.0" y="80.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">4</text>
<rect x="242" y="68" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="262.0" y="80.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">6</text>
<rect x="288" y="68" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--accent-primary); stroke-width:1.8"/>
<text x="308.0" y="80.5" style="font-size:10.5px; fill:var(--accent-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">10</text>
<text x="480" y="80.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">4번</text>
<text x="8" y="102.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">3일부터</text>
<rect x="196" y="90" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="216.0" y="102.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">1</text>
<rect x="242" y="90" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="262.0" y="102.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">3</text>
<rect x="288" y="90" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--accent-primary); stroke-width:1.8"/>
<text x="308.0" y="102.5" style="font-size:10.5px; fill:var(--accent-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">7</text>
<text x="480" y="102.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">3번</text>
<text x="8" y="124.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">4일부터</text>
<rect x="242" y="112" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="262.0" y="124.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">2</text>
<rect x="288" y="112" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="308.0" y="124.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">6</text>
<rect x="334" y="112" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--accent-primary); stroke-width:1.8"/>
<text x="354.0" y="124.5" style="font-size:10.5px; fill:var(--accent-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">9</text>
<text x="480" y="124.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">3번</text>
<text x="8" y="146.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">5일부터</text>
<rect x="288" y="134" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="308.0" y="146.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">4</text>
<rect x="334" y="134" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--accent-primary); stroke-width:1.8"/>
<text x="354.0" y="146.5" style="font-size:10.5px; fill:var(--accent-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">7</text>
<text x="480" y="146.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">2번</text>
<text x="8" y="168.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">6일부터</text>
<rect x="334" y="156" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="354.0" y="168.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">3</text>
<rect x="380" y="156" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="400.0" y="168.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">4</text>
<rect x="426" y="156" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--accent-primary); stroke-width:1.8"/>
<text x="446.0" y="168.5" style="font-size:10.5px; fill:var(--accent-primary); text-anchor:middle; font-weight:700; font-family:var(--font-mono)">9</text>
<text x="480" y="168.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">3번</text>
<text x="8" y="190.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">7일부터</text>
<rect x="380" y="178" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="400.0" y="190.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">1</text>
<rect x="426" y="178" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="446.0" y="190.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">6</text>
<text x="480" y="190.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">2번, 못 찾음</text>
<text x="8" y="212.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">8일부터</text>
<rect x="426" y="200" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="446.0" y="212.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">5</text>
<text x="480" y="212.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">1번, 못 찾음</text>
<text x="480" y="236" style="font-size:12.5px; fill:var(--accent-secondary); text-anchor:start; font-weight:700">합계 22번</text>
<line x1="8" y1="250" x2="632" y2="250" style="stroke:var(--rule2); stroke-width:1"/>
<text x="8" y="266" style="font-size:13px; fill:var(--text-primary); text-anchor:start; font-weight:700">슬라이딩 윈도우 (날마다 한 번 더하고, 많아야 한 번 뺌)</text>
<text x="124.0" y="286" style="font-size:10px; fill:var(--text-muted); text-anchor:middle">1일</text>
<text x="170.0" y="286" style="font-size:10px; fill:var(--text-muted); text-anchor:middle">2일</text>
<text x="216.0" y="286" style="font-size:10px; fill:var(--text-muted); text-anchor:middle">3일</text>
<text x="262.0" y="286" style="font-size:10px; fill:var(--text-muted); text-anchor:middle">4일</text>
<text x="308.0" y="286" style="font-size:10px; fill:var(--text-muted); text-anchor:middle">5일</text>
<text x="354.0" y="286" style="font-size:10px; fill:var(--text-muted); text-anchor:middle">6일</text>
<text x="400.0" y="286" style="font-size:10px; fill:var(--text-muted); text-anchor:middle">7일</text>
<text x="446.0" y="286" style="font-size:10px; fill:var(--text-muted); text-anchor:middle">8일</text>
<text x="8" y="306.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">더한 날</text>
<rect x="104" y="294" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="124.0" y="306.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">+2</text>
<rect x="150" y="294" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="170.0" y="306.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">+3</text>
<rect x="196" y="294" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="216.0" y="306.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">+1</text>
<rect x="242" y="294" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="262.0" y="306.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">+2</text>
<rect x="288" y="294" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="308.0" y="306.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">+4</text>
<rect x="334" y="294" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="354.0" y="306.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">+3</text>
<rect x="380" y="294" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="400.0" y="306.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">+1</text>
<rect x="426" y="294" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="446.0" y="306.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">+5</text>
<text x="480" y="306.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">8번</text>
<text x="8" y="330.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">뺀 날</text>
<rect x="104" y="318" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="124.0" y="330.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">-2</text>
<rect x="150" y="318" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="170.0" y="330.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">-3</text>
<rect x="196" y="318" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="216.0" y="330.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">-1</text>
<rect x="242" y="318" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="262.0" y="330.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">-2</text>
<rect x="288" y="318" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="308.0" y="330.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">-4</text>
<rect x="334" y="318" width="40" height="17" style="fill:var(--bg-tertiary); stroke:var(--border-color); stroke-width:1"/>
<text x="354.0" y="330.5" style="font-size:10.5px; fill:var(--text-primary); text-anchor:middle; font-family:var(--font-mono)">-3</text>
<rect x="380" y="318" width="40" height="17" style="fill:none; stroke:var(--border-color); stroke-width:1; stroke-dasharray:3 2"/>
<rect x="426" y="318" width="40" height="17" style="fill:none; stroke:var(--border-color); stroke-width:1; stroke-dasharray:3 2"/>
<text x="480" y="330.5" style="font-size:11.5px; fill:var(--text-secondary); text-anchor:start">6번</text>
<text x="480" y="354" style="font-size:12.5px; fill:var(--accent-primary); text-anchor:start; font-weight:700">합계 14번</text>
</svg>
<figcaption style="margin-top:0.75rem; font-size:0.9rem; color:var(--text-muted)">브루트 포스는 4일과 5일의 값을 4번씩 다시 더합니다. 날이 8개뿐이라 차이가 22번과 14번에 그치지만, 답이 없는 입력에서는 브루트 포스가 모든 구간 n(n+1)/2 개의 합을 다 구하고 슬라이딩 윈도우는 2n 번을 넘지 않습니다. n 이 10만이면 3절의 계산대로 브루트 포스는 50억 번이 넘고 슬라이딩 윈도우는 20만 번 안쪽입니다.</figcaption>
</figure>
</div>

## 7. 입력 방식 두 가지

**프로그래머스와 LeetCode 는 함수 하나를 채워 답을 돌려주는 반면 백준은 표준 입력(실행할 때 들어오는 입력 통로)을 직접 읽어 답을 출력합니다. 풀이 함수는 그대로 두고 바깥만 바꿉니다.**

입력 방식을 헷갈리면 맞는 풀이도 0점입니다. 함수형 사이트에서 `print` 만 하고 `return` 을 빼면 돌려주는 값이 없어 채점기는 `None`(값 없음)을 받습니다. 백준에서 `input()` 을 10만 번 부르면 읽기만으로 느려질 수 있어서 한 줄을 끝의 줄바꿈까지 읽어 돌려주는 표준 라이브러리 함수 `sys.stdin.readline` 을 `input` 대신 씁니다.

아래 코드는 1단계에서 6절의 풀이를 프로그래머스 형식의 `solution` 함수로 옮기고 그 함수를 LeetCode 형식의 `Solution` 클래스 메서드(클래스 안의 함수)로 감싼 뒤, 2단계에서 표준 입력으로 읽은 값을 같은 함수에 넣어 세 답이 같은지 봅니다. `io.StringIO` 줄은 백준이 넣어 줄 입력 두 줄을 대신 만드는 줄이라 백준에 낼 때는 지웁니다.

```python
# 하는 일: 6절의 풀이를 함수형(프로그래머스, LeetCode)과 표준 입력형(백준) 두 템플릿으로 감싸 같은 답이 나오는지 본다.
import io
import sys

# 1단계: 함수형 템플릿을 만든다
# 프로그래머스는 solution 함수를, LeetCode 는 Solution 클래스의 메서드를 채운다. 답은 return 으로 돌려준다.
def solution(clicks, s):
    best, total, left = 0, 0, 0
    for right in range(len(clicks)):
        total += clicks[right]
        while total >= s:
            if best == 0 or right - left + 1 < best:
                best = right - left + 1
            total -= clicks[left]
            left += 1
    return best

class Solution:
    def minDays(self, clicks, s):
        return solution(clicks, s)

print(f'함수형      {solution([2, 3, 1, 2, 4, 3, 1, 5], 7)}')
print(f'클래스형    {Solution().minDays([2, 3, 1, 2, 4, 3, 1, 5], 7)}')

# 2단계: 표준 입력형 템플릿을 만든다
# 첫 줄에 n 과 S, 둘째 줄에 클릭 수가 온다고 가정한다. 백준에 낼 때는 io.StringIO 줄을 지운다.
sys.stdin = io.StringIO('8 7\n2 3 1 2 4 3 1 5\n')
input = sys.stdin.readline

n, s = map(int, input().split())
clicks = list(map(int, input().split()))
print(f'표준 입력형 {solution(clicks, s)}')

# 출력:
# 1단계 뜻: 함수형과 클래스형 모두 2 를 돌려준다.
# 함수형      2
# 클래스형    2
# 2단계 뜻: 표준 입력으로 읽어도 같은 2 가 나온다.
# 표준 입력형 2
```

출력 세 줄이 모두 손 풀이와 같은 2 라 바깥만 바꿔도 풀이 함수의 답은 같습니다. 두 템플릿을 미리 손에 익혀 두면 입력 처리에 들 시간을 2~3절의 이해와 제약 보기에 쓸 수 있습니다.

## 8. 30분 라이브 코딩

**라이브 코딩에서는 표준 라이브러리를 씁니다. 시작할 때 편집기에 무엇이 미리 들어 있는지와 무엇을 써도 되는지를 면접관에게 묻습니다.**

라이브 코딩은 면접관이 보는 앞에서 정해진 시간 안에 문제를 푸는 형식입니다. 회사마다 편집기와 규칙이 다른데, LeetCode 형식의 편집기는 트리(노드가 위에서 아래로 가지를 치는 구조)나 연결 리스트(노드가 다음 노드를 가리키며 이어진 구조) 문제에서 `TreeNode`, `ListNode` 정의를 주석으로 보여 주고 채점 환경이 그 클래스를 제공하므로 대개 직접 만들 일이 없습니다. 아무것도 없는 빈 편집기라면 아래처럼 노드 클래스 세 줄을 직접 써야 할 수 있습니다.

아래 코드는 이진 트리(자식이 많아야 2개인 트리)의 노드를 LeetCode 와 같은 필드 이름으로 정의하고 노드 3개로 만든 트리의 값을 더합니다. `total` 은 자기 자신을 다시 부르는 재귀 함수로, 노드가 없으면 0 을, 있으면 그 값에 왼쪽과 오른쪽 부분 트리의 합을 더해 돌려줍니다.

```python
# 하는 일: 빈 편집기에서 이진 트리 노드를 세 줄로 정의하고, 노드 셋으로 트리를 만들어 값의 합을 찍는다.
# 1단계: 노드 클래스를 정의한다
# LeetCode 의 TreeNode 와 같은 필드 이름(val, left, right)을 쓴다.
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

# 2단계: 노드 셋으로 트리를 만들고 합을 찍는다
def total(node):
    return 0 if node is None else node.val + total(node.left) + total(node.right)

root = TreeNode(1, TreeNode(2), TreeNode(3))
print(f'트리 값의 합 {total(root)}')

# 출력:
# 2단계 뜻: 노드 셋의 값 1, 2, 3 을 더해 6 이다.
# 트리 값의 합 6
```

출력의 6 은 노드 3개의 값 1, 2, 3 을 더한 값입니다. 힙이나 균형 이진 탐색 트리(값을 정렬해 담고 높이를 낮게 유지하는 트리)를 직접 구현하는 경우는 드문 편입니다. 대개 `heapq`, `collections.deque`, `Counter`(개수 세기), `bisect`(정렬된 리스트에서 이진 탐색)로 대신합니다. 쓸 수 있는 라이브러리와 언어도 회사마다 다르니 시작할 때 「표준 라이브러리를 써도 됩니까?」, 「입력을 함수 인자로 받습니까?」를 먼저 묻는 것이 가장 확실합니다.

시간 배분에는 정해진 규칙이 없습니다. 아래 표는 30분에 한 문제를 푸는 경우에 이 글이 제안하는 배분입니다. 구현에 가장 긴 12분을 주되 이해와 제약 보기 5분과 확인 5분을 합한 10분이 구현 시간의 절반인 6분보다 길도록 잡았습니다.

| 단계 | 제안 시간 | 이 시간에 말로 하는 것 |
|---|---|---|
| 이해, 제약 보기 | 5분 | 입력 범위, 빈 입력, 중복 질문과 손 풀이 |
| 자료구조, 접근 방법 | 5분 | 「n 이 10만이라 O(n log n) 이하가 필요합니다」와 의사코드 |
| 구현 | 12분 | 지금 쓰는 줄이 계획의 어느 부분인지 |
| 확인 | 5분 | 예제와 경계 입력을 한 줄씩 따라가기 |
| 복잡도와 개선 | 3분 | 시간과 공간 복잡도, 더 빠른 방법이 있는지 |

계획을 말로 공유해 두면 코드가 끝나지 않아도 1~4단계(이해부터 접근 방법까지)는 평가받을 여지가 남으므로, 구현이 12분을 넘기면 확인 시간을 줄이지 말고 면접관에게 지금 막힌 자리를 말합니다.

## 한눈 정리

| 단계 | 확인할 것 | 이 글의 예제에서 |
|---|---|---|
| 1. 이해 | 입력 범위, 빈 입력, 중복, 손 풀이 | 값이 모두 1 이상, 답이 없으면 0, 손 풀이 답 2 |
| 2. 제약 보기 | n 으로 목표 복잡도 | n 10만 → O(n log n) 이하, 모든 구간은 50억 개 넘음 |
| 3. 자료구조 | 자주 하는 연산 | 인덱스로 읽기만 하므로 배열 |
| 4. 접근 방법 | 지문 신호 | 「연속한 구간」 + 「양수」 → 슬라이딩 윈도우 |
| 5. 구현과 확인 | 예제, 경계 입력, 브루트 포스 비교, 복잡도 | 답 2, 경계 입력 4개 일치, 무작위 500개 중 다른 답 0개, 시간 O(n) 공간 O(1) |

## 헷갈리기 쉬운 점

- **1억 회는 보장값이 아니라 어림 기준입니다.** 채점 서버, 언어, 연산 종류에 따라 몇 배씩 달라집니다. Python 은 더 느리므로 계산한 시간이 1초 근처면 한 단계 빠른 풀이를 찾습니다.
- **안쪽에 while 이 있다고 해서 O(n^2) 은 아닙니다.** 복잡도는 반복문이 몇 겹인지가 아니라 변수마다 몇 번 움직이는지로 셉니다. 슬라이딩 윈도우의 왼쪽 끝은 전체를 통틀어 n 번까지만 움직여 두 반복문을 합쳐도 O(n) 입니다.
- **합이 S 이상인 가장 짧은 기간을 찾는 슬라이딩 윈도우는 값이 모두 양수일 때 쓰는 방법입니다.** 음수가 섞이면 왼쪽 끝을 줄였을 때 합이 오히려 커질 수 있어서 「합이 S 이상이면 줄인다」는 규칙이 답을 놓칩니다.
- **자료구조와 접근 방법은 순서가 바뀌기도 합니다.** BFS 를 고르면 덱이 따라오고 그리디는 힙과 함께 쓰는 일이 많듯이 두 단계는 함께 정해지는 경우가 많습니다. 어느 쪽을 먼저 정하든 둘 다 3절의 목표 복잡도에 맞아야 합니다.
- **함수형 사이트는 return, 백준은 print 로 답을 냅니다.** 풀이 함수는 그대로 두고 바깥 템플릿만 바꿉니다.

## 더 깊이 보기

- UMPIRE 여섯 단계의 원문과 예제는 CodePath 의 [UMPIRE Interview Strategy](https://guides.codepath.org/compsci/UMPIRE-Interview-Strategy) 에 있습니다.
- Python 자료구조별 연산 복잡도는 Python Wiki 의 [TimeComplexity](https://wiki.python.org/moin/TimeComplexity) 표에 있습니다.
- 표준 라이브러리 문서는 [heapq](https://docs.python.org/3/library/heapq.html), [bisect](https://docs.python.org/3/library/bisect.html), [collections](https://docs.python.org/3/library/collections.html) 입니다.
- 투 포인터와 슬라이딩 윈도우를 직접 측정해 본 글은 [복잡도와 배열 순회](post.html?id=algorithm-complexity-array) 편이고, 도구별 템플릿은 [코딩테스트 핵심 도구](post.html?id=algorithm-coding-test-toolkit) 편에 있습니다.
- 그리디와 DP 를 언제 고르는지는 [DP와 그리디](post.html?id=algorithm-dp-greedy) 편, BFS 와 DFS 는 [그래프 탐색](post.html?id=algorithm-graph-search) 편에 있습니다.
- 요구가 하나씩 늘어나는 로그 집계 문제와 LRU 캐시 같은 작은 클래스를 직접 짜 보는 글은 [실무형 라이브 코딩](post.html?id=algorithm-practical-live-coding) 편입니다.
- 이 다섯 단계를 면접관에게 소리 내어 말하는 순서와 영어 표현은 [말하며 풀기](post.html?id=algorithm-think-aloud) 편에 있습니다.
- 이 글의 신호표에 없는 연결 리스트, 문자열, Union-Find, Trie, 구간 다섯 가지는 [시리즈에서 빠진 다섯 가지](post.html?id=algorithm-more-structures) 편에 있습니다.
- AUC, log loss, 샘플링, k-means 를 표준 라이브러리로 직접 짜는 ML 코딩 문제는 [ML 코딩](post.html?id=algorithm-ml-coding) 편에 있습니다.
