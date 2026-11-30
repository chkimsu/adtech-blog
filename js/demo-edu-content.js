/**
 * demo-edu-content.js — 데모별 교육 콘텐츠 (중앙 선언)
 *
 * demo-edu.js 엔진이 location.pathname에서 키(demo-<key>.html)를 뽑아 이 객체를 조회한다.
 * demos.html 카드의 요약 한 줄(analogy)도 이 파일을 단일 소스로 재사용한다.
 *
 * 스키마:
 *   analogy   : 카드/허브용 한 줄 요약. 비유를 쓰지 않는다 (데모 페이지 자체의 「한 줄 요약」 상자는 정적 HTML)
 *   anchor    : 해설 패널을 삽입할 컨테이너 셀렉터 (폴백: .demo-container → main)
 *   embedKeep : ?embed=1 모드에서 남길 main 직계 자식 셀렉터들
 *   explain   : { 컨트롤 셀렉터: ({value, prev, el}) => html } — 실시간 해설 룰.
 *               슬라이더는 드래그 종료 시 1회, value/prev는 숫자로 파싱되어 전달.
 *               주의: 동적 해설 텍스트의 $...$ 수식은 패널 한정 KaTeX 재렌더됨.
 *   tour      : [{ el, title, body, waitFor?: 'click'|'input' }] — 가이드 투어 스텝.
 *               waitFor가 있으면 "다음" 대신 사용자의 실제 행동을 기다린다.
 */
window.DEMO_EDU = {

    // ==========================================
    // 베타 분포 샘플링 (입문)
    // ==========================================
    'beta-sampling': {
        analogy: 'Beta 분포에서 값을 뽑으면 곡선이 높은 구간이 더 자주 나온다 — 5,000개를 모으면 히스토그램이 곡선과 거의 같아진다',
        anchor: '.control-panel',
        embedKeep: ['.demo-container'],
        embedHide: ['.axis-note'],
        explain: {
            '#slider-alpha': ({ value, prev }) =>
                `α(클릭+1)를 <strong>${prev} → ${value}</strong>로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                `성공 데이터가 ${value > prev ? '늘어난' : '줄어든'} 것이라 봉우리가 ` +
                `<strong>${value > prev ? '오른쪽(높은 CTR 쪽)' : '왼쪽(낮은 CTR 쪽)'}</strong>으로 움직입니다. ` +
                `분포가 바뀌어 쌓인 샘플은 초기화됐습니다.`,
            '#slider-beta': ({ value, prev }) =>
                `β(무시+1)를 <strong>${prev} → ${value}</strong>로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                `실패 데이터가 ${value > prev ? '늘어난' : '줄어든'} 것이라 봉우리가 ` +
                `<strong>${value > prev ? '왼쪽(낮은 CTR 쪽)' : '오른쪽(높은 CTR 쪽)'}</strong>으로 움직입니다. ` +
                `α+β가 클수록 곡선이 좁아져 "확신"이 커집니다.`,
            '#btn-one': () =>
                '분포에서 <strong>딱 1개</strong>를 뽑았습니다. 세로 표시가 찍힌 위치를 봅니다 — ' +
                '봉우리 근처일 확률이 높습니다. 톰슨 샘플링이 매 라운드 하는 행위가 바로 이것입니다.',
            '#btn-hundred': () =>
                '<strong>100개</strong>를 한 번에 뽑았습니다. 막대(히스토그램)가 곡선 모양을 닮아가기 시작합니다. ' +
                '많이 뽑을수록 더 비슷해집니다.',
            '#btn-auto': ({ el }) => el.textContent.includes('⏸')
                ? '자동 샘플링을 시작했습니다. 5,000개까지 쌓이면 히스토그램이 곡선과 거의 일치합니다 — ' +
                  '이게 <strong>큰 수의 법칙</strong>입니다.'
                : '자동 샘플링을 멈췄습니다. 지금까지 쌓인 막대와 곡선 모양을 비교해 봅니다.',
            '#btn-reset': () =>
                '쌓인 샘플을 모두 비웠습니다. 곡선(믿음)은 그대로니까, 다시 뽑으면 같은 패턴이 또 나타납니다.'
        },
        tour: [
            {
                el: '.chart-panel',
                title: '믿음의 곡선',
                body: '이 곡선은 "CTR이 얼마쯤일까?"에 대한 <strong>믿음의 높낮이</strong>입니다. ' +
                    '곡선이 높은 곳일수록 그 값일 가능성이 크다고 믿는 겁니다.'
            },
            {
                el: '#btn-one',
                title: '직접 뽑아보기',
                body: '<strong>샘플 1번</strong> 버튼을 눌러봅니다. 분포에서 값 하나를 무작위로 뽑습니다.',
                waitFor: 'click'
            },
            {
                el: '.control-panel .control-card:last-child',
                title: '방금 뽑힌 값',
                body: '"마지막 샘플"이 방금 분포에서 뽑힌 값입니다. 여러 번 뽑으면 ' +
                    '봉우리 근처 값이 더 자주 나오는 걸 확인할 수 있습니다.'
            },
            {
                el: '#slider-alpha',
                title: '데이터가 쌓인다면?',
                body: 'α 슬라이더를 움직여 봅니다. 클릭(성공)이 쌓일수록 곡선이 어떻게 변하는지 볼 수 있습니다.',
                waitFor: 'input'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '조작할 때마다 여기에 "지금 일어난 일"이 쉬운 말로 표시됩니다. ' +
                    '이제 자유롭게 실험해 봅니다.'
            }
        ]
    },

    // ==========================================
    // UCB1 시뮬레이터 (입문)
    // ==========================================
    'ucb1': {
        analogy: 'c 는 노출이 적은 광고에 주는 가산점의 크기 — 크면 덜 보여 준 광고에도 기회가 가고, 작으면 지금 1등만 계속 보여 준다',
        anchor: '.control-panel',
        embedKeep: ['.demo-container'],
        embedHide: ['.chart-panel > div', '.control-panel > div:last-child'],
        explain: {
            '#slider-c': ({ value, prev }) =>
                `탐색 상수 c를 <strong>${prev.toFixed(1)} → ${value.toFixed(1)}</strong>로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                `c가 클수록 회색 막대(불확실성 보너스)가 커져 <strong>덜 검증된 광고</strong>에도 기회가 갑니다. ` +
                `${value > prev ? '호기심이 늘어납니다' : '검증된 광고에 더 집중하게 됩니다'}. 차트에 즉시 반영됩니다.`,
            'button[onclick="runOneRound()"]': () =>
                '한 라운드를 진행했습니다. <strong>색깔+회색 막대의 합이 가장 길었던 광고</strong>가 선택돼 노출됐습니다. ' +
                '클릭 여부에 따라 평균(색깔)이 갱신되고, 선택된 광고의 보너스(회색)는 줄어듭니다. ' +
                '표에서 [Selected] 행을 확인해 봅니다.',
            'button[onclick="autoRun(50)"]': () =>
                '50라운드 자동 진행 중입니다. 초반엔 모든 광고가 한 번씩 뽑히고(보너스 INF), ' +
                '점점 <strong>평균이 좋은 광고에 선택이 몰리는</strong> 과정을 지켜봅니다.',
            'button[onclick="autoRun(200)"]': () =>
                '200라운드 장기전입니다. 회색 보너스가 충분히 작아지면 사실상 <strong>평균 CTR 경쟁</strong>이 됩니다. ' +
                '표의 Mean이 실제 CTR에 수렴하는지, Hidden Gem(Ad D)이 발견됐는지 확인해 봅니다.',
            'button[onclick="resetDemo()"]': () =>
                '모든 기록을 지웠습니다. 보너스가 다시 INF(무한대)가 되어, 다음 라운드부터 모든 광고가 한 번씩 선택됩니다.',
            '.demo-mode-toggle button': ({ el }) => el.dataset.mode === 'pro'
                ? '고급 모드로 바꿨습니다. 탐색 상수 <strong>c 슬라이더</strong>가 열렸습니다. c를 0.5로 낮추고 Reset 후 ' +
                  '다시 돌려 봅니다 — 탐색 부족으로 Hidden Gem을 놓치는 패턴이 보입니다.'
                : '쉬운 모드로 돌아왔습니다. 파라미터는 표준값(c=2)으로 두고 핵심 흐름에 집중합니다.'
        },
        tour: [
            {
                el: '.chart-panel',
                title: '점수는 두 조각',
                body: '막대 하나가 광고 하나입니다. <strong>색깔 부분</strong>은 지금까지 관측된 평균 클릭률(실력), ' +
                    '<strong>회색 부분</strong>은 "아직 잘 모르니 주는 가산점"(호기심)입니다. 둘을 합쳐 가장 긴 광고가 선택됩니다.'
            },
            {
                el: 'button[onclick="runOneRound()"]',
                title: '한 라운드 돌려보기',
                body: '<strong>Select Best Arm</strong>을 눌러 봅니다. 합산 점수 1등 광고가 노출되고 클릭 결과가 반영됩니다.',
                waitFor: 'click'
            },
            {
                el: '#stats-container',
                title: '숫자로 확인',
                body: 'Pulls는 선택 횟수, Bonus는 가산점입니다. 한 번도 안 뽑힌 광고는 Bonus가 <strong>INF(무한대)</strong> — ' +
                    '그래서 초반엔 모든 광고가 반드시 한 번씩 선택됩니다.'
            },
            {
                el: 'button[onclick="autoRun(50)"]',
                title: '빨리 감기',
                body: '50라운드를 자동으로 돌려 봅니다. 회색 가산점이 줄어들며 <strong>진짜 실력자에게 선택이 몰리는</strong> 과정이 보입니다.',
                waitFor: 'click'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '조작할 때마다 여기에 "지금 일어난 일"이 쉬운 말로 표시됩니다. 고급 모드에서 c를 바꿔가며 자유롭게 실험해 봅니다.'
            }
        ]
    },

    // ==========================================
    // Thompson Sampling 시뮬레이터 (입문)
    // ==========================================
    'ts': {
        analogy: 'Beta(1,1)에서 출발해 클릭과 무시가 쌓일수록 봉우리가 좁아진다 — 7%일까 12%일까가 8.5% 근처로 좁혀진다',
        anchor: '.control-panel',
        embedKeep: ['.demo-container'],
        embedHide: ['.chart-panel > div', '.control-panel > div:last-child'],
        explain: {
            '.btn-success': ({ el }) => {
                const card = el.closest('.control-card');
                const name = card ? card.querySelector('h3').textContent : '이 광고';
                return `<strong>${name}</strong>의 클릭(성공)을 기록 → α가 1 올랐습니다. 곡선이 ` +
                    `<strong>오른쪽(높은 CTR 쪽)으로 살짝 움직이며 좁아집니다</strong>. 데이터가 늘었으니 확신도 커진 것입니다.`;
            },
            '.btn-fail': ({ el }) => {
                const card = el.closest('.control-card');
                const name = card ? card.querySelector('h3').textContent : '이 광고';
                return `<strong>${name}</strong>의 무시(실패)를 기록 → β가 1 올랐습니다. 곡선이 ` +
                    `<strong>왼쪽(낮은 CTR 쪽)으로 움직입니다</strong>. 실패도 정보라서 곡선은 역시 좁아집니다.`;
            },
            '#slider-prior-a': ({ value, prev }) =>
                `초기 믿음 α₀를 <strong>${prev} → ${value}</strong>로 바꿨습니다. 시작부터 "성공을 ${value}번 본 셈" 치는 것이라, ` +
                `값이 클수록 첫 곡선이 좁고 새 데이터에 둔감해집니다. <strong>모델은 자동 리셋</strong>됐습니다.`,
            '#slider-prior-b': ({ value, prev }) =>
                `초기 믿음 β₀를 <strong>${prev} → ${value}</strong>로 바꿨습니다. "실패를 ${value}번 본 셈"으로 시작하는 것 — ` +
                `Prior가 강할수록 같은 클릭 수로도 곡선이 덜 움직입니다. <strong>모델은 자동 리셋</strong>됐습니다.`,
            'button[onclick="resetTS()"]': () =>
                '모든 광고가 초기 Prior 상태로 돌아갔습니다. 곡선이 다시 넓어진 건 "다시 모른다"는 뜻입니다.',
            '.demo-mode-toggle button': ({ el }) => el.dataset.mode === 'pro'
                ? '고급 모드입니다. <strong>Prior(α₀, β₀) 슬라이더</strong>가 열렸습니다. 10, 10으로 올려 봅니다 — ' +
                  '같은 클릭 수로도 곡선이 훨씬 덜 움직이는 "선입견 강한 모델"이 됩니다.'
                : '쉬운 모드로 돌아왔습니다. Prior는 Beta(1, 1) 백지 상태가 기본입니다.'
        },
        tour: [
            {
                el: '.chart-panel',
                title: '곡선 = 믿음',
                body: '곡선 3개가 광고 3개의 "CTR이 얼마쯤일까"에 대한 <strong>믿음</strong>입니다. ' +
                    '넓게 퍼져 있으면 "잘 모른다", 좁고 높으면 "꽤 확신한다"는 뜻입니다.'
            },
            {
                el: '#controls-container .btn-success',
                title: '직접 가르쳐 보기',
                body: '광고의 <strong>Click</strong> 버튼을 눌러 봅니다. "유저가 클릭했다"는 피드백 1건이 모델에 들어갑니다.',
                waitFor: 'click'
            },
            {
                el: '#stats-container',
                title: '분포의 재료',
                body: '방금 누른 광고의 α(성공) 또는 β(실패)가 1 올랐습니다. Mean CTR은 α/(α+β) — 곡선의 중심이 이 값 근처에 옵니다.'
            },
            {
                el: '.demo-mode-toggle',
                title: '더 실험하기',
                body: '고급 모드에서는 <strong>초기 Prior</strong>를 바꿀 수 있습니다. 선입견이 강한 모델이 같은 클릭에 얼마나 둔하게 반응하는지 비교해 봅니다.'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: 'Click이나 Ignore를 누를 때마다 곡선이 왜 그렇게 움직였는지 여기에 표시됩니다. 한 광고만 집중 클릭하면 어떻게 되는지 실험해 봅니다.'
            }
        ]
    },

    // ==========================================
    // A/B vs Bandit 트래픽 시뮬레이터 (입문)
    // ==========================================
    'ab-vs-bandit': {
        analogy: 'A/B 는 10일 내내 노출을 3분의 1씩 나누고, 밴딧은 클릭률이 높아 보이는 광고에 노출을 몰아준다',
        anchor: '.ab-sim',
        embedKeep: ['.ab-sim', '.ab-summary', '.ab-charts'],
        explain: {
            '#ab-controls input[type="range"]': ({ value, prev, el }) => {
                const names = { 'ab-ctr-0': '광고 A', 'ab-ctr-1': '광고 B', 'ab-ctr-2': '광고 C' };
                const name = names[el.id] || '광고';
                return `<strong>${name}</strong>의 진짜 CTR을 <strong>${prev.toFixed(1)}% → ${value.toFixed(1)}%</strong>로 바꿨습니다. ` +
                    `알고리즘은 이 값을 모른 채 노출 결과로만 추측해야 합니다. 정답이 바뀌었으니 <strong>시뮬레이션은 처음부터 다시</strong> 시작됩니다.`;
            },
            '#ab-step': () =>
                '하루(150명 노출)가 지났습니다. A/B는 정확히 50명씩 균등하게, 밴딧은 <strong>그때까지의 성적을 보고</strong> ' +
                '더 좋아 보이는 광고에 더 많이 노출했습니다. 오른쪽 막대 차트에서 배분을 확인해 봅니다.',
            '#ab-auto': () =>
                '10일을 자동으로 진행했습니다. 왼쪽 그래프에서 <strong>밴딧 선이 A/B 선 위로 벌어지는 지점</strong>과, ' +
                '오른쪽에서 트래픽이 한 광고로 쏠리는 속도를 함께 봅니다.',
            '#ab-reset': () =>
                '처음으로 되돌렸습니다. 밴딧의 학습 기억도 백지(모든 광고 동등)가 됐습니다. CTR 설정을 바꿔 다른 시나리오를 실험해 봅니다.'
        },
        tour: [
            {
                el: '#ab-controls',
                title: '정답을 정하는 곳',
                body: '여기서 각 광고의 <strong>진짜 클릭률</strong>을 정합니다. 우리는 정답을 알지만, ' +
                    'A/B와 밴딧 둘 다 정답을 모른 채 노출 결과로만 배워야 합니다.'
            },
            {
                el: '#ab-auto',
                title: '10일 돌려보기',
                body: '<strong>10일 자동 ▸▸</strong>을 눌러 봅니다. 하루 150명씩, 열흘짜리 캠페인이 자동으로 진행됩니다.',
                waitFor: 'click'
            },
            {
                el: '.ab-summary',
                title: '점수판',
                body: '같은 기간, 같은 노출 수인데 누적 클릭이 다릅니다. 그 차이의 정체는 <strong>나쁜 광고에 묶여 있던 트래픽</strong> — ' +
                    'A/B 테스트가 치르는 "실험 비용"입니다.'
            },
            {
                el: '.ab-charts',
                title: '왜 차이가 났나',
                body: '오른쪽 막대를 봅니다. 밴딧은 며칠 만에 클릭률 높은 광고로 노출을 옮깁니다. A/B는 10일 내내 3분의 1씩 고정입니다.'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '버튼이나 슬라이더를 조작할 때마다 여기에 해설이 나타납니다. 광고들의 CTR 차이를 좁혀 봅니다 — ' +
                    '밴딧의 이득이 줄어드는 것도 중요한 관찰입니다.'
            }
        ]
    },

    // ==========================================
    // UCB1 vs TS Head-to-Head (중급)
    // ==========================================
    'compare-bandits': {
        analogy: 'UCB(결정적)와 TS(확률적)가 같은 광고들에서 1등 광고를 얼마나 빨리 찾는지 — Regret 곡선이 낮은 쪽이 손해를 덜 봤다',
        anchor: '.cmp-sim',
        embedKeep: ['.cmp-sim'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.cmp-intro', '.linucb-note', '.demo-practice', '.demo-tldr', '.demo-next'],
        explain: {
            '#btn-step': () =>
                '한 라운드 진행 — 두 알고리즘이 <strong>각자</strong> 광고 하나를 고르고 클릭 피드백을 받았습니다. ' +
                '같은 데이터를 보고도 다른 선택을 할 수 있습니다. UCB는 점수 계산 결과대로 고르고 TS는 분포에서 뽑힌 샘플대로 고르기 때문입니다.',
            '#btn-100': () =>
                '100라운드를 진행했습니다. Regret 곡선의 <strong>기울기</strong>를 봅니다. 기울기가 눕는다는 건 ' +
                '"최적 광고를 찾아서 더 이상 손해를 안 본다"는 뜻입니다.',
            '#btn-500': () =>
                '500라운드 장기전. 둘 다 결국 최적 광고에 정착하지만 <strong>가는 길이 다릅니다</strong> — ' +
                'TS는 초반에 더 다양하게 시도하고, UCB는 보너스 수식이 정한 순서대로 차근차근 탐색합니다.',
            '#btn-reveal': ({ el }) => el.textContent.includes('숨기기')
                ? '정답을 공개했습니다. 두 표의 "선택" 열에서 누가 최적 광고(OPTIMAL)에 더 빨리, 더 많이 몰렸는지 비교해 봅니다.'
                : '정답을 다시 숨겼습니다. 알고리즘의 입장으로 돌아가 "모르는 채로" 관찰해 봅시다.',
            '#btn-reset': () =>
                '리셋 완료. 두 알고리즘 모두 백지에서 다시 시작합니다 — 다시 돌리면 TS는 매번 다른 경로를, ' +
                'UCB는 (클릭 운만 빼면) 비슷한 경로를 갑니다. 이게 확률적 vs 결정적의 차이입니다.'
        },
        tour: [
            {
                el: '#ads-panel',
                title: '무대 설정',
                body: '광고 4개의 실제 CTR은 숨겨져 있습니다. OPTIMAL 표시는 관전자인 우리만 보는 정답 — 두 알고리즘은 모릅니다.'
            },
            {
                el: '.cmp-algos',
                title: '두 명의 도전자',
                body: '왼쪽 <strong>UCB1</strong>은 "평균 + 보너스"를 계산해 1등을 고르는 계산기형, ' +
                    '오른쪽 <strong>TS</strong>는 분포에서 샘플을 뽑아 고르는 주사위형입니다. 받는 피드백 조건은 같습니다.'
            },
            {
                el: '#btn-step',
                title: '한 라운드 진행',
                body: '<strong>▸ 1 Round</strong>를 눌러 봅니다. 두 알고리즘이 동시에 각자의 선택을 합니다.',
                waitFor: 'click'
            },
            {
                el: '.cmp-chart-card',
                title: '성적표 — Regret',
                body: '"정답만 골랐을 때 대비 얼마나 손해 봤나"의 누적입니다. <strong>낮을수록 잘한 것</strong>. ' +
                    '100라운드와 500라운드를 돌려 두 곡선이 어떻게 달라지는지 봅니다.'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '버튼을 누를 때마다 여기에 해설이 나타납니다. 리셋하고 여러 번 돌려 봅니다 — ' +
                    'TS는 돌릴 때마다 경로가 달라지는 게 포인트입니다.'
            }
        ]
    },

    // ==========================================
    // LinUCB (중급 — Contextual Bandit)
    // ==========================================
    'linucb': {
        analogy: 'UCB1 + 유저 정보 — "어떤 광고가 좋은가"가 아니라 "이 유저에게 어떤 광고가 좋은가"를 학습',
        anchor: '.interaction-area',
        embedKeep: ['.demo-container'],
        embedHide: ['.chart-container > div'],
        explain: {
            '[onclick^="handleAdClick"]': ({ el }) => {
                const card = el.closest('.ad-card');
                const name = card ? card.querySelector('h3').textContent : '이 광고';
                return `<strong>${name}</strong>의 클릭(보상 1)을 학습했습니다. 이 광고의 <strong>색깔 막대(예측)는 올라가고, ` +
                    `회색 막대(불확실성)는 줄어듭니다</strong>. 아래 θ(가중치) 표도 함께 바뀐 걸 확인해 봅니다.`;
            },
            '[onclick^="handleAdIgnore"]': ({ el }) => {
                const card = el.closest('.ad-card');
                const name = card ? card.querySelector('h3').textContent : '이 광고';
                return `<strong>${name}</strong>의 무시(보상 0)를 학습했습니다. 이 광고에 클릭 기록이 있으면 예측 점수가 내려가고(없으면 0 그대로) ` +
                    `<strong>회색 막대는 역시 줄어듭니다</strong> — 무시당한 것도 데이터가 쌓인 것이라, 모델의 궁금증은 해소됐기 때문입니다.`;
            },
            '#slider-alpha': ({ value, prev }) =>
                `호기심 계수 α를 <strong>${prev.toFixed(2)} → ${value.toFixed(2)}</strong>로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                `α가 클수록 회색 막대(불확실성 보너스)가 커져 <strong>덜 알려진 광고가 추천을 더 자주 가져갑니다</strong>. ` +
                `학습 상태(A, b)는 그대로 유지됩니다.`,
            '.btn-reset': () =>
                '모델을 초기화했습니다. 모든 광고의 학습이 지워져 다시 동일 선상 — 예측은 0, 불확실성은 최대로 돌아갑니다.'
        },
        tour: [
            {
                el: '.chart-container',
                title: '점수의 해부도',
                body: '막대 = <strong>색깔(예측: 이 유저가 클릭할 것 같은 정도) + 회색(불확실성: 아직 몰라서 주는 가산점)</strong>. ' +
                    '합이 가장 높은 광고가 추천됩니다.'
            },
            {
                el: '#ad-cards-container',
                title: 'Recommended 배지',
                body: '지금 합산 점수 1등인 광고에 배지가 붙습니다. 학습이 진행되면 배지의 주인이 바뀌는 걸 볼 수 있습니다.'
            },
            {
                el: '[onclick^="handleAdClick"]',
                title: '유저가 되어 보기',
                body: '광고의 <strong>Click</strong>을 눌러 봅니다. "이런 특징(피처)의 광고가 클릭됐다"는 학습이 일어납니다.',
                waitFor: 'click'
            },
            {
                el: '#slider-alpha',
                title: '호기심 조절 노브',
                body: 'α를 올리면 모델이 모험적으로(새 광고 자주 시도), 내리면 보수적으로(익숙한 광고 집중) 변합니다. ' +
                    '실무에서 트래픽 규모에 따라 돌리는 운영 노브가 바로 이것입니다.'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '클릭, 무시, 슬라이더 조작마다 여기에 해설이 나타납니다. 한 광고만 집중 클릭해 봅니다 — ' +
                    '회색이 빨리 줄어든 광고가 역전당하는 순간이 옵니다.'
            }
        ]
    },

    // ==========================================
    // RTB 경매 시뮬레이터 (입문)
    // ==========================================
    'rtb': {
        analogy: 'First Price 는 이긴 쪽이 부른 값을 그대로 내고, Second Price 는 2등 가격에 최소 단위를 더한 만큼만 낸다',
        anchor: '.control-panel',
        embedKeep: ['.demo-container'],
        embedHide: ['.chart-panel > div'],
        explain: {
            '#btn-first-price': () =>
                '<strong>First Price</strong>로 바꿨습니다. 낙찰자는 자기가 써낸 금액을 그대로 냅니다. ' +
                '높게 부를수록 그대로 비싸지니까, DSP C는 <strong>Bid Shading</strong>(가치의 50~65%만 입찰) 전략으로 전환했습니다. 배지를 확인합니다.',
            '#btn-second-price': () =>
                '<strong>Second Price</strong>로 바꿨습니다. 낙찰자는 2등 입찰가에 1센트만 더해 냅니다. ' +
                '솔직하게 불러도 손해가 없어서, DSP C도 가치에 가깝게(85~95%) 입찰하도록 전략을 바꿨습니다.',
            '#floor-slider': ({ value, prev }) =>
                `Floor Price(최저 판매가)를 <strong>${prev.toFixed(2)} → ${value.toFixed(2)}달러</strong>로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                (value > prev
                    ? '이 선 아래 입찰은 자동 탈락합니다. 낙찰 단가는 오르지만, 아무도 못 넘으면 광고가 안 팔릴 수도 있습니다(미판매 위험).'
                    : '문턱이 낮아져 더 많은 DSP가 경매에 참여합니다. 경쟁은 늘지만 낙찰 단가는 낮아질 수 있습니다.'),
            '#btn-run': () =>
                '경매를 1회 실행했습니다. 막대가 이번 라운드 각 DSP의 입찰가입니다. <strong>흰 테두리</strong>가 낙찰자, ' +
                '초록 점선이 실제 지불가(Paid)입니다. Activity Log에서 결과를 확인합니다.',
            '#btn-auto': () =>
                '10라운드를 자동으로 돌립니다. DSP Statistics에 누적 성적(Wins, Avg Spend, Surplus)이 쌓입니다. ' +
                '같은 시장인데도 전략(공격적/보수적/Shading)에 따라 성적표가 완전히 달라집니다.',
            '#btn-reset': () =>
                '통계를 초기화했습니다. 직전 기록은 아래 <strong>Auction Type Comparison</strong>에 스냅샷으로 저장됩니다. ' +
                '경매 방식을 바꿔 다시 돌리면 두 방식을 나란히 비교할 수 있습니다.'
        },
        tour: [
            {
                el: '.chart-panel',
                title: '경매장 한눈에 보기',
                body: '막대 하나가 DSP(광고주 쪽 입찰 시스템) 하나입니다. 막대 높이가 입찰가, ' +
                    '빨간 점선이 Floor Price(이 아래는 자동 탈락)입니다.'
            },
            {
                el: '.auction-type-group',
                title: '두 가지 경매 방식',
                body: '<strong>First Price</strong>는 써낸 값 그대로 지불, <strong>Second Price</strong>는 2등 가격만 지불합니다. ' +
                    '이 차이 하나가 입찰 전략 전체를 바꿉니다.'
            },
            {
                el: '#btn-run',
                title: '직접 경매 돌려보기',
                body: '<strong>Run Auction</strong>을 눌러봅니다. 4개 DSP가 동시에 입찰하고 승자가 결정됩니다.',
                waitFor: 'click'
            },
            {
                el: '#demo-log',
                title: '방금 무슨 일이?',
                body: '이번 라운드 전원의 입찰가와 낙찰자, 실제 지불가가 기록됐습니다. ' +
                    'Second Price에서는 낙찰자가 아낀 금액(Saved)도 표시됩니다.'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '조작할 때마다 여기에 "지금 일어난 일"이 쉬운 말로 표시됩니다. ' +
                    'Floor Price를 바꾸거나 Auto Run으로 자유롭게 실험해 봅니다.'
            }
        ]
    },

    // ==========================================
    // Header Bidding vs Waterfall (입문)
    // ==========================================
    'header-bidding': {
        analogy: 'Header Bidding 은 SSP 4곳에 동시에 묻고, Waterfall 은 한 곳씩 묻다가 첫 성공에서 멈춘다 — 동시에 물어야 최고가를 고른다',
        anchor: '.hb-controls',
        embedKeep: ['.hb-container'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.hb-intro', '.demo-tldr', '.demo-practice', '.demo-next'],
        explain: {
            '#btn-single': () =>
                '경매를 1회 돌렸습니다. 왼쪽 Waterfall은 막대가 <strong>계단처럼 이어지고</strong>(순차 호출, 지연 = 합), ' +
                '오른쪽 Header Bidding은 <strong>전부 0ms에서 동시 출발</strong>합니다(지연 = 최댓값). 초록 테두리가 낙찰 SSP입니다.',
            '#btn-100': () =>
                '<strong>100회</strong>를 한 번에 돌렸습니다. 아래 요약에서 평균 CPM과 수익 증가율을 봅니다. ' +
                '한두 번은 운에 좌우되지만, 반복할수록 Header Bidding의 우위가 안정적으로 드러납니다.',
            '#btn-1000': () =>
                '<strong>1,000회</strong>가 쌓였습니다. 이 정도면 분포가 안정됩니다. 지금 보이는 평균 수익 증가율(이 데모의 SSP 넷으로는 6% 안팎)이 ' +
                '동시에 묻는 구조만으로 더 받는 몫입니다. 업계가 말하는 "HB 도입 시 매체 수익 +10~30%"는 매체와 벤더가 자체 보고한 숫자라 이 값과 다릅니다. 분포 차트에서 HB가 오른쪽(높은 CPM)에 치우친 것도 확인합니다.',
            '#btn-reset': () =>
                '통계를 비웠습니다. SSP 구성(가격 분포, 지연, 응답률)은 그대로라서 다시 돌리면 같은 경향이 재현됩니다.'
        },
        tour: [
            {
                el: '#ssp-panel',
                title: '4개의 SSP',
                body: '광고 자리를 사 줄 후보 4곳입니다. 각자 가격 분포(CPM), 응답 속도(지연), 응답률이 다릅니다. ' +
                    'Premium은 비싸게 사 주지만 가끔 응답이 없습니다.'
            },
            {
                el: '#btn-single',
                title: '직접 1회 돌려보기',
                body: '<strong>1회 시뮬레이션</strong>을 눌러봅니다. 같은 요청 하나를 두 방식이 동시에 처리합니다.',
                waitFor: 'click'
            },
            {
                el: '.hb-compare-grid',
                title: '타임라인 비교',
                body: '왼쪽 Waterfall은 한 곳씩 차례로(첫 성공에서 멈춤), 오른쪽 HB는 전부 동시에 호출합니다. ' +
                    '낙찰 CPM과 총 지연이 어떻게 다른지 비교해 봅니다.'
            },
            {
                el: '.hb-stats-card',
                title: '반복해야 보이는 진실',
                body: '1회 결과는 운입니다. <strong>1000회 반복</strong>을 누르면 평균 CPM 차이(수익 증가율)가 ' +
                    '안정적인 숫자로 나타납니다.'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '버튼을 누를 때마다 여기에 "지금 일어난 일"이 표시됩니다. 자유롭게 실험해 봅니다.'
            }
        ]
    },

    // ==========================================
    // Bid Landscape Explorer (입문)
    // ==========================================
    'bid-landscape': {
        analogy: '고객을 데려오는 비용 vs 그 고객이 가져올 매출 — 입찰가의 정답은 그 사이 이익 곡선의 봉우리',
        anchor: '.control-panel',
        embedKeep: ['.chart-full', '.controls-stats-grid'],
        embedHide: ['.chart-legend'],
        explain: {
            '#slider-bid': ({ value, prev }) =>
                `입찰가를 <strong>${prev.toFixed(2)} → ${value.toFixed(2)}달러</strong>로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                '차트의 세로 점선이 따라 움직이고 Stats가 실시간으로 바뀝니다. ' +
                (value > prev
                    ? '초록 곡선의 봉우리(Optimal Bid)를 지나치면, 더 자주 이겨도 이익은 오히려 줍니다.'
                    : '너무 내리면 비용은 아끼지만 낙찰 기회 자체를 놓쳐서 전체 이익이 줍니다.'),
            '#slider-median': ({ value, prev }) =>
                `시장 중앙값(경쟁자들의 평균 입찰 수준)을 <strong>${prev.toFixed(2)} → ${value.toFixed(2)}달러</strong>로 바꿨습니다. ` +
                `${value > prev ? '시장이 비싸진' : '시장이 싸진'} 것이라 낙찰률 S자 곡선 전체가 <strong>${value > prev ? '오른쪽' : '왼쪽'}</strong>으로 밀립니다. ` +
                'Optimal Bid도 같이 움직였는지 확인합니다.',
            '#slider-competition': ({ value, prev }) =>
                `경쟁 강도 k를 <strong>${prev.toFixed(1)} → ${value.toFixed(1)}</strong>로 바꿨습니다. ` +
                (value > prev
                    ? 'k가 클수록 경쟁자들이 비슷한 가격에 몰려 있다는 뜻 — S자 곡선이 가팔라져서, 조금만 낮게 불러도 낙찰률이 급락합니다.'
                    : 'k가 작으면 경쟁자 가격이 넓게 퍼져 있다는 뜻 — 곡선이 완만해져서 가격에 덜 민감해집니다.'),
            '#slider-pctr': ({ value, prev }) =>
                `pCTR(클릭 확률 예측값)을 <strong>${prev.toFixed(2)} → ${value.toFixed(2)}</strong>로 바꿨습니다. ` +
                `이 노출의 기대 가치가 ${value > prev ? '커져서 이익 곡선이 위로 올라가고, 더 공격적으로 입찰해도 이익이 남습니다' : '작아져서 이익 곡선이 가라앉습니다. 너무 낮으면 아예 입찰을 안 하는 게 합리적입니다'}.`,
            '#slider-convvalue': ({ value, prev }) =>
                `전환 가치(클릭 1번의 기대 매출)를 <strong>${prev} → ${value}달러</strong>로 바꿨습니다. ` +
                'pCTR과 곱해져 기대 수익이 되니까, 효과는 pCTR을 움직일 때와 같습니다. ' +
                `${value > prev ? '보험, 금융처럼 전환 단가가 높은 업종이 공격적으로 입찰하는 이유입니다.' : '가치가 낮은 캠페인은 입찰가 상한도 낮아져야 합니다.'}`
        },
        tour: [
            {
                el: '.chart-full',
                title: '세 개의 곡선',
                body: '파란 S자 = 낙찰률, 빨간 = 예상 비용, <strong>초록 = 예상 이익</strong>입니다. ' +
                    '세로 점선이 지금 내 입찰가의 위치입니다.'
            },
            {
                el: '#slider-bid',
                title: '직접 움직여보기',
                body: '<strong>Bid Price</strong> 슬라이더를 움직여 봅니다. 점선이 따라 움직이고 Stats가 실시간으로 바뀝니다.',
                waitFor: 'input'
            },
            {
                el: '.stats-panel',
                title: '최적 입찰가',
                body: '<strong>Optimal Bid</strong>가 초록 곡선의 봉우리 위치입니다. ' +
                    '내 입찰가를 이 값 근처로 맞추면 Expected Profit이 최대가 됩니다.'
            },
            {
                el: '.demo-mode-toggle',
                title: '고급 모드',
                body: '<strong>고급 모드</strong>를 켜면 경쟁 강도(k)와 pCTR 슬라이더가 열립니다. ' +
                    '시장 조건이 바뀌면 봉우리가 어디로 이동하는지 실험해 봅니다.'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '슬라이더를 조작할 때마다 여기에 해설이 나타납니다. 자유롭게 실험해 봅니다.'
            }
        ]
    },

    // ==========================================
    // Bid Shading Visualizer (중급)
    // ==========================================
    'bid-shading': {
        analogy: '부른 값을 그대로 내는 경매에서는 조금 깎아 불러야 차익이 남는다 — 얼마나 깎을지가 Shading',
        anchor: '.demo-grid .panel',
        embedKeep: ['.demo-grid'],
        explain: {
            '#slider-truevalue': ({ value, prev }) =>
                `True Value(이 노출의 진짜 가치)를 <strong>${prev.toFixed(2)} → ${value.toFixed(2)}달러</strong>로 바꿨습니다. ` +
                'pCTR과 전환 가치의 곱으로 계산되는 값이라, pCTR 모델이 틀리면 여기서부터 틀어집니다. ' +
                'Shaded Bid도 같은 비율로 따라 움직였습니다.',
            '#slider-shading': ({ value, prev }) =>
                `Shading Factor를 <strong>${prev}% → ${value}%</strong>로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                (value > prev
                    ? '더 깎아 부르니 이길 확률(Win Rate)은 내려가지만, 이길 때마다 남는 이익은 커집니다. 아래 Sweep 곡선의 봉우리와 비교해 봅니다.'
                    : '덜 깎으니 더 자주 이기지만 회당 이익은 줍니다. 0%가 되면 이겨도 남는 게 없습니다(이익 0).'),
            '#slider-market-mu': ({ value, prev }) =>
                `시장 분포의 위치(뮤)를 <strong>${prev.toFixed(2)} → ${value.toFixed(2)}</strong>로 바꿨습니다. ` +
                `경쟁자들의 입찰가 중앙값이 ${value > prev ? '올라갑니다. 시장이 비싸지면 깎을 여지가 줄어 최적 Shading이 작아집니다' : '내려갑니다. 시장이 싸지면 깎을 여지가 늘어 최적 Shading이 커집니다'}. ` +
                '슬라이더 아래의 시장 중앙값 표시를 확인합니다.',
            '#slider-market-sigma': ({ value, prev }) =>
                `시장 분포의 폭(시그마)을 <strong>${prev.toFixed(2)} → ${value.toFixed(2)}</strong>로 바꿨습니다. ` +
                (value > prev
                    ? '경쟁자 가격이 넓게 퍼집니다. 가끔 아주 낮은 경쟁자가 나오니, 공격적으로 깎아도 "거저 줍는 낙찰"이 가능해집니다.'
                    : '경쟁자 가격이 촘촘해집니다. 조금만 깎아도 낙찰률이 뚝 떨어져서, 깎는 폭을 줄여야 합니다.'),
            '#btn-censored-toggle': ({ el }) => el.textContent.includes('God View')
                ? '<strong>Censored View</strong> — 실제 DSP의 시점입니다. 패찰한 경매의 경쟁자 가격(내 입찰가보다 높은 영역)은 ' +
                  '물음표로 숨겨집니다. 벽돌색 점선(관측 데이터만으로 한 추정)이 실제보다 왼쪽에 있습니다. 시장가를 과소추정하는 것입니다.'
                : '<strong>God View</strong> — 모든 경쟁자 가격이 보이는 이론적 시점으로 돌아왔습니다. ' +
                  '실제 현장에서는 절대 볼 수 없는 화면입니다.'
        },
        tour: [
            {
                el: '.bid-visual',
                title: '깎아서 부르기',
                body: 'True Value가 이 노출의 진짜 가치, <strong>Shaded Bid</strong>가 실제로 써내는 금액입니다. ' +
                    '이 둘의 차이만큼이 이겼을 때 남는 이익입니다.'
            },
            {
                el: '#slider-shading',
                title: '직접 깎아보기',
                body: '<strong>Shading Factor</strong> 슬라이더를 움직여 봅니다. 많이 깎을수록 덜 이기지만, 이길 때 더 남습니다.',
                waitFor: 'input'
            },
            {
                el: '#sweepChart',
                title: '최적점은 봉우리',
                body: '초록 곡선이 "깎는 비율별 기대 이익"입니다. 0%(안 깎음)는 이익 0, 너무 깎으면 못 이겨서 다시 0. ' +
                    '그 사이 봉우리가 최적 Shading입니다.'
            },
            {
                el: '#btn-censored-toggle',
                title: '실제 DSP의 시야',
                body: '이 버튼을 눌러봅니다. 실제 DSP는 <strong>패찰한 경매의 가격을 볼 수 없습니다</strong> — ' +
                    '데이터의 절반이 숨겨진 채 추정해야 합니다.',
                waitFor: 'click'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '조작할 때마다 여기에 해설이 나타납니다. 시장 조건(위치, 폭)을 바꿔 봉우리가 이동하는 것도 실험해 봅니다.'
            }
        ]
    },

    // ==========================================
    // Calibration Explorer (중급)
    // ==========================================
    'calibration': {
        analogy: '"90% 확신"이라면서 10번 중 8번만 맞는 모델 — 순위는 맞아도 그 확률로 만든 입찰가는 어긋난다',
        anchor: '.cal-controls',
        embedKeep: ['.cal-container'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.cal-intro', '.demo-tldr', '.demo-practice', '.demo-next'],
        explain: {
            '#cal-slope': ({ value, prev }) =>
                `기울기(slope)를 <strong>${(+prev).toFixed(2)} → ${(+value).toFixed(2)}</strong>로 바꿨습니다. ` +
                (value > 1.05
                    ? '1보다 크면 <strong>과신</strong> — 모델이 확률을 0과 1 쪽으로 밀어붙입니다. 신뢰도 곡선이 S자로 휘고, 높은 pCTR 구간에서 과대입찰이 생깁니다.'
                    : value < 0.95
                        ? '1보다 작으면 <strong>과소</strong> — 확률이 가운데로 움츠러듭니다. 좋은 트래픽에 소심하게 입찰해 기회를 놓칩니다.'
                        : '1 근처면 거의 <strong>완벽 보정</strong> — 두 곡선이 겹치고 입찰 왜곡이 사라집니다.'),
            '#cal-bias': ({ value, prev }) =>
                `편향(bias)을 <strong>${(+prev).toFixed(2)} → ${(+value).toFixed(2)}</strong>로 바꿨습니다. ` +
                (value > 0.1
                    ? '0보다 크면 <strong>전반적 과대예측</strong> — 모든 구간에서 실제보다 높게 봐서 입찰선 전체가 위로 뜹니다(과지출).'
                    : value < -0.1
                        ? '0보다 작으면 <strong>전반적 과소예측</strong> — 모든 구간에서 보수적으로 입찰해 노출 기회를 놓칩니다.'
                        : '0 근처면 위아래 치우침은 거의 없습니다. 이제 왜곡의 주범은 기울기(slope)입니다.'),
            '[data-preset="1,0"]': () =>
                '<strong>완벽 보정</strong> 프리셋. 신뢰도 곡선이 대각선에 붙고 ECE가 0에 가깝습니다 — 예측 확률을 그대로 입찰에 써도 안전한 상태입니다.',
            '[data-preset="1.6,0"]': () =>
                '<strong>과신</strong> 프리셋. "90%"라고 말하지만 실제는 그보다 낮은 상태입니다. 신뢰도 곡선이 S자로 휘고, 비싼(높은 pCTR) 트래픽에 과대입찰합니다 — 입찰 왜곡 지표가 +로 튀는 걸 봅니다.',
            '[data-preset="0.6,0"]': () =>
                '<strong>과소(underconfident)</strong> 프리셋. 모델이 자신이 없어 확률을 가운데로 모읍니다. 좋은 트래픽엔 과소입찰해 기회를 놓치고, 나쁜 트래픽엔 과대입찰합니다.',
            '[data-preset="1,0.6"]': () =>
                '<strong>양성 편향</strong> 프리셋. 모든 구간에서 확률이 커져, 입찰선 전체가 적정선 위로 뜹니다 — 전 구간 과지출. ECE와 두 왜곡 지표를 확인합니다.'
        },
        tour: [
            {
                el: '.cal-chart-card:first-child',
                title: '신뢰도 곡선 읽는 법',
                body: '가로축은 모델이 말한 확률, 세로축은 실제로 일어난 빈도입니다. ' +
                    '점선(대각선)에 붙을수록 "말한 만큼 맞는" 정직한 모델입니다.'
            },
            {
                el: '[data-preset="1.6,0"]',
                title: '과신 모델 만들기',
                body: '<strong>과신</strong> 버튼을 눌러봅니다. 순위(AUC)는 그대로인데 확률만 어긋난 모델이 됩니다.',
                waitFor: 'click'
            },
            {
                el: '.cal-metrics',
                title: '어긋남을 숫자로',
                body: 'ECE는 예측과 실제의 평균 격차, 옆의 두 칸은 예측 90%, 10% 지점에서 입찰가가 몇 % 어긋나는지를 보여 줍니다. ' +
                    '과신 모델은 높은 확률 구간에서 크게 과대입찰합니다.'
            },
            {
                el: '#cal-slope',
                title: '직접 움직여 보기',
                body: '기울기 슬라이더를 움직여 곡선이 휘는 방향을 관찰해 봅니다.',
                waitFor: 'input'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '조작할 때마다 "지금 일어난 일"이 여기 쉬운 말로 표시됩니다. 자유롭게 실험해 봅니다.'
            }
        ]
    },

    // ==========================================
    // pCTR Model Quality Impact (중급)
    // ==========================================
    'pctr-impact': {
        analogy: '예측이 1% 틀리면 입찰가가 1% 틀리고, 매출은 3~5% 흔들린다 — 과대입찰이 과소입찰보다 손해가 크다',
        anchor: '.pq-controls',
        embedKeep: ['.pq-container'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.pq-intro', '.demo-tldr', '.demo-practice', '.demo-next'],
        explain: {
            '#slider-bias': ({ value, prev }) =>
                `pCTR 편향을 <strong>${prev > 0 ? '+' : ''}${prev}% → ${value > 0 ? '+' : ''}${value}%</strong>로 바꿨습니다. ` +
                (value > 0
                    ? '모델이 클릭 확률을 실제보다 높게 봅니다 → 입찰가가 커져 낙찰은 늘지만, 적정가보다 비싸게 사서 Surplus가 깎입니다.'
                    : value < 0
                        ? '모델이 클릭 확률을 실제보다 낮게 봅니다 → 입찰가가 낮아져 좋은 노출을 놓치지만, 산 것은 싸게 사서 손실은 과대입찰보다 작습니다.'
                        : '편향 0 — 예측이 정확해 Surplus 곡선의 꼭대기(최적점)에 서 있습니다.'),
            '#slider-market': ({ value, prev }) =>
                `시장 경쟁도를 <strong>${(+prev).toFixed(3)} → ${(+value).toFixed(3)}달러</strong>로 바꿨습니다. ` +
                (value > prev
                    ? '경쟁자들의 입찰가 중앙값이 올라가 같은 입찰가로는 덜 이깁니다(Win Rate 하락). 성수기 광고 시장이 이런 상태입니다.'
                    : '경쟁이 느슨해져 같은 입찰가로 더 자주 이깁니다. 같은 편향이라도 손실 금액은 시장 상황에 따라 달라집니다.'),
            '#slider-shade': ({ value, prev }) =>
                `Shading을 <strong>${Math.round(prev * 100)}% → ${Math.round(value * 100)}%</strong>로 바꿨습니다. ` +
                '예측 가치에서 그만큼 깎아서 입찰합니다. 많이 깎으면 이겼을 때 남는 게 크지만 덜 이기고, ' +
                '안 깎으면 자주 이기지만 남는 게 없습니다 — 그 사이의 최적점을 찾는 게 Bid Shading입니다.'
        },
        tour: [
            {
                el: '.pq-summary',
                title: '핵심 숫자 3개',
                body: '왼쪽부터 모델이 매긴 노출 1회의 가치, 경매에서 이긴 비율, 그리고 1000번 노출당 남긴 이익(Surplus)입니다. ' +
                    '모든 조작의 결과가 이 세 숫자로 모입니다.'
            },
            {
                el: '#slider-bias',
                title: '모델을 일부러 틀리게',
                body: '편향 슬라이더를 <strong>+10%</strong>쯤으로 올려봅니다. 모델이 클릭 확률을 10% 크게 보는 상황입니다.',
                waitFor: 'input'
            },
            {
                el: '.pq-chart-wrap',
                title: 'Surplus 곡선',
                body: '점이 곡선 꼭대기(편향 0)에서 멀어졌습니다. 왼쪽(과소)보다 오른쪽(과대)이 더 가파르게 떨어집니다 — ' +
                    '과대입찰이 더 아픈 이유입니다.'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '슬라이더를 움직일 때마다 "지금 일어난 일"이 여기 표시됩니다. 시장 경쟁도와 Shading도 바꿔 봅니다.'
            }
        ]
    },

    // ==========================================
    // Censored Data in RTB (중급)
    // ==========================================
    'censored-data': {
        analogy: '이긴 경매는 낙찰가를 알지만 진 경매는 「경쟁가가 내 입찰가보다 컸다」만 안다 — 진 경매를 버리면 시장가를 낮게 본다',
        anchor: '.panel',
        embedKeep: ['.step-progress', '.demo-layout'],
        explain: {
            '#slider-my-bid': ({ value, prev }) =>
                `내 입찰가를 <strong>${(+prev).toFixed(2)} → ${(+value).toFixed(2)}달러</strong>로 바꿨습니다. ` +
                '입찰가는 곧 <strong>관측의 커튼</strong> — 높이면 더 자주 이겨서 시장가를 더 많이 보고, ' +
                '낮추면 숨겨지는 데이터가 늡니다. Run Auctions를 눌러야 반영됩니다.',
            '#slider-mu': ({ value, prev }) =>
                `시장 μ를 <strong>${(+prev).toFixed(2)} → ${(+value).toFixed(2)}</strong>로 바꿨습니다. ` +
                `시장 가격의 전반적 수준이 ${value > prev ? '올라갑니다' : '내려갑니다'}(중앙값이 슬라이더 아래 표시됩니다). ` +
                'Run Auctions를 눌러 새 시장에서 다시 경매해 봅니다.',
            '#slider-sigma': ({ value, prev }) =>
                `시장 σ를 <strong>${(+prev).toFixed(2)} → ${(+value).toFixed(2)}</strong>로 바꿨습니다. ` +
                (value > prev
                    ? '클수록 가격이 들쭉날쭉해집니다 — 불확실한 시장일수록 Naive 추정의 편향도 커집니다. Run Auctions로 확인해 봅니다.'
                    : '작을수록 가격이 한 곳에 몰려 추정이 쉬워집니다. Run Auctions로 확인해 봅니다.'),
            '#btn-run': () =>
                '경매를 새로 돌렸습니다. 차트의 <strong>초록 막대</strong>는 이겨서 가격을 본 경매, ' +
                '그 오른쪽은 져서 가격을 못 본 경매입니다. 세로선(My Bid)이 그 경계입니다.',
            '#btn-god-view': () =>
                '<strong>God View</strong> — 모든 경매의 시장가가 보이는 가상의 시점입니다. ' +
                '현실에는 존재하지 않지만, 추정이 얼마나 맞았는지 채점할 기준이 됩니다.',
            '#btn-engineer-view': () =>
                '<strong>Engineer View</strong> — 실제 DSP가 보는 화면입니다. 패찰 경매의 가격이 ???로 숨겨졌습니다. ' +
                '아는 건 "내 입찰가보다 높았다"는 사실뿐 — 이게 Right-Censoring입니다.',
            '#btn-reveal': () =>
                '숨겨진 경매 하나의 진짜 가격을 잠깐 보여드렸습니다. 실전에서는 <strong>영원히 알 수 없는</strong> 값입니다. ' +
                '3초 뒤 다시 ???로 돌아갑니다.'
        },
        tour: [
            {
                el: '.step-progress',
                title: '5단계로 배웁니다',
                body: '전지적 시점(God View)에서 출발해, 실제 엔지니어가 보는 censored data, 그로 인한 편향, ' +
                    '그리고 복구 방법까지 한 단계씩 갑니다. 점을 눌러 이동할 수도 있습니다.'
            },
            {
                el: '#btn-run',
                title: '경매 1,000번 돌리기',
                body: '<strong>Run Auctions</strong>를 눌러 봅니다. 시장 가격 분포에서 1,000번의 경매가 시뮬레이션됩니다.',
                waitFor: 'click'
            },
            {
                el: '#dist-chart-panel',
                title: '시장 가격 분포',
                body: '초록 막대는 내가 이겨서 가격을 본 경매, 붉은 영역은 져서 못 본 경매입니다. ' +
                    '세로선(My Bid)이 그 경계 — 이 선이 곧 "관측의 커튼"입니다.'
            },
            {
                el: '#btn-next-1',
                title: '다음 단계로',
                body: '이 버튼으로 Step 2(Engineer View)로 넘어가면, 방금 본 붉은 영역이 ???로 숨겨집니다. ' +
                    '실제 DSP가 보는 세상입니다.'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '버튼이나 슬라이더를 조작할 때마다 여기에 해설이 나타납니다. 5단계를 차례로 진행해 봅니다.'
            }
        ]
    },

    // ==========================================
    // Attribution Window Playground (입문)
    // ==========================================
    'attribution-window': {
        analogy: '전환 1건의 공로를 마지막 터치에 줄지, 첫 터치에도 나눌지 — 모델과 윈도우에 따라 채널 평가가 달라진다',
        anchor: '.aw-controls',
        embedKeep: ['.aw-container'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.aw-intro', '.demo-tldr', '.demo-practice', '.demo-next'],
        explain: {
            '[data-window]': ({ el }) => {
                const w = +el.dataset.window;
                if (w >= 9999) return '윈도우를 <strong>전체 기간</strong>으로 넓혔습니다. 4개 터치(Display, Search, Social, Email)가 전부 공로 후보가 됩니다. 빗금 영역이 사라진 걸 봅니다.';
                if (w === 7) return '윈도우 <strong>7일</strong> — 전환 7일 전까지만 인정합니다. Display(D-20)와 Search(D-9)가 회색으로 빠지며 공로 0%가 됐습니다. 윈도우 하나로 채널 두 개의 성과가 사라진 겁니다.';
                if (w === 14) return '윈도우 <strong>14일</strong> — Search(D-9)까지는 살아남고 Display(D-20)만 제외됩니다. 윈도우 경계가 어디냐에 따라 채널이 살아남는지가 달라집니다.';
                return '윈도우 <strong>30일</strong> — 이 여정의 터치 4개가 모두 안에 들어옵니다. 이제 공로 배분은 순전히 모델 규칙에 달렸습니다.';
            },
            '[data-model="last"]': () =>
                '<strong>마지막 터치</strong> — 전환 직전 채널이 공로 100%를 독식합니다. 구현이 쉬워 오랫동안 표준이었지만, 마무리 채널(리타게팅 등)만 과대평가됩니다.',
            '[data-model="first"]': () =>
                '<strong>첫 터치</strong> — 여정을 시작하게 한 발견 채널이 100%를 가져갑니다. 인지 채널이 떠오르지만, 이번에는 마무리 노력이 0이 됩니다.',
            '[data-model="linear"]': () =>
                '<strong>선형</strong> — 윈도우 안 모든 터치가 공로를 균등하게 나눠 갖습니다. 공평해 보이지만 "스쳐 지나간 터치"도 같은 몫이라는 게 약점입니다.',
            '[data-model="position"]': () =>
                '<strong>위치 기반</strong> — 첫 터치 40%, 마지막 터치 40%, 중간이 나머지 20%를 나눕니다. "발견"과 "마무리"를 모두 인정하는 절충안입니다.'
        },
        tour: [
            {
                el: '#aw-track',
                title: '한 유저의 여정',
                body: '이 유저는 전환(▲)까지 Display → Search → Social → Email 순서로 광고를 만났습니다. ' +
                    '질문은 하나 — 이 전환의 공로는 누구 몫일까요?'
            },
            {
                el: '[data-window="7"]',
                title: '윈도우 좁혀보기',
                body: '<strong>7일</strong> 버튼을 눌러 봅니다. 전환 7일 전보다 오래된 터치는 공로 후보에서 아예 제외됩니다.',
                waitFor: 'click'
            },
            {
                el: '#aw-credit-chart',
                title: '공로가 재배분됐습니다',
                body: 'Display와 Search 막대가 0이 됐습니다. 타임라인의 빗금 영역(윈도우 밖)에 있기 때문입니다. ' +
                    '윈도우 설정 하나가 채널 평가를 바꿉니다.'
            },
            {
                el: '[data-model="linear"]',
                title: '나누는 규칙 바꾸기',
                body: '이번엔 <strong>선형</strong>을 눌러 봅니다. 같은 여정인데 공로가 똑같이 나뉩니다.',
                waitFor: 'click'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '버튼을 누를 때마다 "지금 일어난 일"이 여기 표시됩니다. 윈도우×모델 조합을 자유롭게 실험해 봅니다.'
            }
        ]
    },

    // ==========================================
    // Golden Section Search (중급)
    // ==========================================
    'golden-section': {
        analogy: '봉우리가 하나인 수익 곡선에서 구간을 0.618배씩 줄이며 최댓값을 찾는다 — Grid Search 보다 평가가 약 25배 적다',
        anchor: '.demo-grid > div:first-child',
        embedKeep: ['.demo-grid'],
        embedHide: ['.insight-box'],
        explain: {
            '#slider-V': ({ value, prev }) =>
                `광고의 진짜 가치 V를 <strong>${prev} → ${value.toFixed(1)}달러</strong>로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                `V가 ${value > prev ? '커지면 입찰에 여유가 생겨 최적 입찰가도 올라가고 봉우리도 높아집니다' : '작아지면 깎을 여지가 줄어 봉우리가 낮고 좁아집니다'}. ` +
                `파라미터가 바뀌어 탐색은 처음부터 다시 시작했습니다.`,
            '#slider-mu': ({ value, prev }) =>
                `시장 중심 μ를 <strong>${prev} → ${value.toFixed(2)}</strong>로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                `경쟁자들이 평균적으로 ${value > prev ? '더 비싸게' : '더 싸게'} 입찰하는 시장이 된 것이라, ` +
                `봉우리(최적 입찰가)가 <strong>${value > prev ? '오른쪽으로 밀리고 기대 이익은 줄어듭니다' : '왼쪽으로 내려오고 기대 이익은 커집니다'}</strong>.`,
            '#slider-sigma': ({ value, prev }) =>
                `시장 변동성 σ를 <strong>${prev} → ${value.toFixed(2)}</strong>로 ${value > prev ? '키웠' : '줄였'}습니다. ` +
                `경쟁자 가격이 ${value > prev ? '들쭉날쭉해져 곡선이 <strong>넓고 완만</strong>해집니다 — 대충 입찰해도 손해가 적은 시장' : '비슷비슷해져 곡선이 <strong>뾰족</strong>해집니다 — 정밀한 입찰가가 중요한 시장'}입니다.`,
            '#slider-tol': ({ value, prev }) =>
                `수렴 정밀도 ε를 <strong>${prev.toFixed(3)} → ${value.toFixed(3)}달러</strong>로 ${value > prev ? '느슨하게' : '빡빡하게'} 했습니다. ` +
                `${value > prev ? '일찍 멈추는 대신 답이 거칠어집니다' : '반복이 늘지만 더 정확한 답을 얻습니다'}. ` +
                `구간이 0.618배씩 줄어드니, ε를 10배 좁혀도 반복은 5번쯤만 늡니다.`,
            '#btn-step': () =>
                '한 번 반복했습니다. x₁과 x₂ 두 점의 기대 이익(Surplus)을 비교해 ' +
                '<strong>봉우리가 있을 수 없는 쪽 구간을 잘라냈습니다</strong>. ' +
                'Bracket(b−a)이 직전의 0.618배가 된 것을 Iteration Log에서 확인해 봅니다.',
            '#btn-play': ({ el }) => el.classList.contains('playing')
                ? '자동 재생을 시작했습니다. 회색 Bracket 띠가 봉우리를 향해 <strong>양쪽에서 좁혀 오는</strong> 모습을 봅니다. ' +
                  '구간이 ε보다 좁아지면 자동으로 멈춥니다.'
                : '자동 재생을 멈췄습니다. 지금까지 구간이 얼마나 좁아졌는지 Convergence 차트로 확인해 봅니다. ' +
                  '이미 수렴했다면 Reset 후 다시 돌릴 수 있습니다.',
            '#btn-skip': () =>
                '수렴할 때까지 한 번에 실행했습니다. Results에서 <strong>최적 입찰가 b*</strong>와 ' +
                '<strong>Speedup</strong>을 봅니다 — 같은 정밀도를 Grid Search로 얻으려면 수백 번 평가해야 합니다.'
        },
        tour: [
            {
                el: '.chart-wrap',
                title: '봉우리가 하나뿐인 산',
                body: '이 곡선은 입찰가별 <strong>기대 이익(Surplus)</strong>입니다. 너무 싸게 부르면 못 이기고, ' +
                    '너무 비싸게 부르면 남는 게 없어서 <strong>봉우리가 정확히 하나</strong> 생깁니다. 우리의 목표는 이 정상 찾기.'
            },
            {
                el: '#btn-step',
                title: '직접 한 칸 좁혀보기',
                body: '<strong>Step</strong> 버튼을 눌러봅니다. 두 비교점의 이익을 측정해서 봉우리가 없는 쪽 구간을 버립니다.',
                waitFor: 'click'
            },
            {
                el: '.iter-info',
                title: '구간이 줄어드는 속도',
                body: 'Bracket(b−a)이 방금 <strong>0.618배</strong>로 줄었습니다. 몇 번만 반복해도 구간이 ' +
                    '기하급수적으로 좁아집니다 — 이게 황금비 탐색의 힘입니다.'
            },
            {
                el: '.chart-wrap-sm',
                title: '수렴을 한눈에',
                body: '이 차트는 반복마다의 구간 폭입니다. 세로축이 로그 스케일이라 ' +
                    '<strong>직선으로 떨어지면 기하급수 수렴</strong>이라는 뜻. Play로 끝까지 돌려 확인해 봅니다.'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '슬라이더와 버튼을 조작할 때마다 여기에 "지금 일어난 일"이 쉬운 말로 표시됩니다. ' +
                    '이제 자유롭게 실험해 봅니다.'
            }
        ]
    },

    // ==========================================
    // Frequency Capping Simulator (입문)
    // ==========================================
    'frequency-capping': {
        analogy: '같은 사람에게 거듭 보여 줄수록 노출 1회의 추가 반응이 줄어든다 — 그 반응이 노출 비용보다 작아지면 멈출 때다',
        anchor: '.fc-controls',
        embedKeep: ['.fc-controls'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.fc-intro', '.demo-tldr', '.demo-next', '.demo-practice'],
        explain: {
            '#fc-p0': ({ value, prev }) =>
                `첫 노출 반응률을 <strong>${(prev * 100).toFixed(1)}% → ${(value * 100).toFixed(1)}%</strong>로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                `모든 노출의 한계 반응이 함께 ${value > prev ? '커져서, 비용선을 넘는 노출이 늘어 <strong>최적 cap이 커집니다</strong>' : '작아져서, 일찍 비용이 반응을 앞질러 <strong>최적 cap이 작아집니다</strong>'}.`,
            '#fc-r': ({ value, prev }) =>
                `피로 감쇠 r를 <strong>${prev.toFixed(2)} → ${value.toFixed(2)}</strong>로 바꿨습니다. ` +
                `${value > prev ? '1.0에 가까워질수록 반응이 <strong>천천히 식는</strong>(피로가 약한) 광고 — 더 여러 번 보여줄 가치가 생깁니다' : '값이 작아질수록 반응이 <strong>빨리 식는</strong>(피로가 강한) 광고 — 최적 cap이 왼쪽으로 이동합니다'}.`,
            '#fc-value': ({ value, prev }) =>
                `전환 1건의 가치를 <strong>${prev} → ${value}달러</strong>로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                `${value > prev ? '비싼 상품일수록 식어가는 작은 반응도 돈이 되니, 같은 사람에게 <strong>몇 번 더</strong> 보여줄 가치가 있습니다' : '전환 가치가 낮으면 몇 번만 보여주고 멈추는 게 이득입니다'}.`,
            '#fc-cost': ({ value, prev }) =>
                `노출당 비용을 <strong>${prev.toFixed(2)} → ${value.toFixed(2)}달러</strong>로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                `${value > prev ? '비싼 지면일수록 <strong>짧고 굵게</strong> — 한계 반응이 비용 아래로 빨리 떨어져 최적 cap이 작아집니다' : '노출이 싸지면 식은 반응도 비용을 넘기 쉬워 최적 cap이 커집니다'}. 오른쪽 차트의 표시점이 어디로 갔는지 봅니다.`,
            '.fc-preset-btn': ({ el }) =>
                `<strong>${el.textContent.trim()}</strong> 프리셋을 적용했습니다. ` +
                '두 차트가 함께 바뀝니다 — 왼쪽 막대가 식는 속도, 오른쪽 봉우리(최적 cap)의 위치를 기본값과 비교해 봅니다.'
        },
        tour: [
            {
                el: '.fc-chart-card',
                title: '광고 피로를 눈으로',
                body: '막대 하나가 "k번째 노출이 만드는 <strong>추가</strong> 반응"입니다. ' +
                    '뒤로 갈수록 빠르게 줄어드는 것 — 이게 광고 피로입니다.'
            },
            {
                el: '.fc-chart-card:last-child',
                title: '역U자 곡선과 최적점',
                body: 'cap을 늘리면 순가치가 오르다가 <strong>정점을 지나 떨어집니다</strong>. ' +
                    '추가 반응의 가치가 노출 비용보다 작아지는 순간부터 손해이기 때문입니다. 표시점이 그 최적 cap입니다.'
            },
            {
                el: '#fc-cost',
                title: '직접 움직여보기',
                body: '<strong>노출당 비용</strong> 슬라이더를 올려봅니다. 표시점이 왼쪽으로 이동하는 걸 볼 수 있습니다.',
                waitFor: 'input'
            },
            {
                el: '.fc-metrics',
                title: '숫자로 읽기',
                body: '최적 cap, 그때의 유저당 순가치, 그리고 <strong>cap 없이 무제한 노출했을 때 대비 이득</strong>이 ' +
                    '여기 요약됩니다. 프리셋 버튼으로 여러 상황을 비교해 봅니다.'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '슬라이더와 프리셋을 조작할 때마다 여기에 "지금 일어난 일"이 표시됩니다. ' +
                    '이제 자유롭게 실험해 봅니다.'
            }
        ]
    },

    // ==========================================
    // Multi-Auction Portfolio Optimization (고급)
    // ==========================================
    'portfolio': {
        analogy: '예산을 지면 5곳에 나눌 때, 마지막 1달러의 추가 이익이 모든 지면에서 같아지면 전체 이익이 가장 크다',
        anchor: '.po-top-controls',
        embedKeep: ['.po-top-controls'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.po-intro', '.demo-tldr', '.demo-next', '.demo-practice'],
        explain: {
            '#btn-equal': () =>
                '총 예산 500달러를 5개 지면에 <strong>100달러씩 균등</strong>하게 나눴습니다. 나쁘지 않지만 최적은 아닙니다 — ' +
                '지면마다 가치(V)와 포화 속도(K)가 다르기 때문입니다. 지금의 Total Profit을 기억해 둡니다.',
            '#btn-greedy': () =>
                '가치가 가장 높은 <strong>Slot A에 전부</strong> 몰았습니다. 그런데 Total Profit은 오히려 줄었습니다. ' +
                '한 지면에 계속 부으면 포화 때문에 <strong>마지막 예산의 추가 이익이 0에 가까워집니다</strong>. ' +
                '다른 지면의 초반 큰 기울기를 전부 버린 것입니다.',
            '#btn-optimize': () =>
                '<strong>등한계효용</strong> 분배를 찾았습니다 — 모든 지면에서 "마지막 1달러의 추가 이익(Marginal)"이 ' +
                '같아지는 지점입니다. 각 카드의 <strong>Marginal 값이 거의 같아진 것</strong>을 확인해 봅니다. ' +
                '어디서 1달러를 빼 어디에 더해도 이익이 늘지 않는 상태 — 이보다 나은 분배는 없습니다.',
            '#btn-reset': () =>
                '모든 예산을 회수해 0으로 돌렸습니다. 이제 슬라이더로 직접 나눠 봅니다 — ' +
                'Total Profit을 자동 최적화 결과("최적 대비"가 최적이 되는 지점)에 얼마나 가깝게 만들 수 있는지 해 봅니다.',
            '.po-slot-slider': ({ value, prev, el }) => {
                const name = 'ABCDE'[+el.dataset.slotIdx] || '?';
                return `Slot ${name}의 예산을 <strong>${Math.round(prev)} → ${Math.round(value)}달러</strong>로 바꿨습니다. ` +
                    `카드의 <strong>Marginal</strong>이 이 지면에서 마지막 1달러가 벌어주는 추가 이익입니다 — ` +
                    `다른 지면보다 낮다면 그 돈은 다른 곳에 쓰는 게 이득입니다. 합계가 총 예산 500달러를 넘지 않게 조절합니다.`;
            }
        },
        tour: [
            {
                el: '.po-slots',
                title: '성격이 다른 5개의 지면',
                body: '각 지면은 <strong>가치(V)</strong>와 <strong>포화 속도(K)</strong>가 다릅니다. ' +
                    '비싸지만 금방 포화되는 곳, 싸지만 용량이 큰 곳 — 어디에 얼마를 줄지가 이 데모의 문제입니다.'
            },
            {
                el: '#btn-greedy',
                title: '직관을 시험해보기',
                body: '"제일 좋은 데 몰아주면 되지 않나?" — <strong>고가치 몰빵</strong> 버튼을 눌러 확인해 봅니다.',
                waitFor: 'click'
            },
            {
                el: '.po-summary',
                title: '몰빵의 성적표',
                body: 'Total Profit과 <strong>최적 대비</strong>를 봅니다. 몰빵은 최적 분배보다 한참 적게 법니다. ' +
                    '포화된 지면의 마지막 예산은 거의 일을 안 하기 때문입니다.'
            },
            {
                el: '#btn-optimize',
                title: '정답 보기',
                body: '<strong>자동 최적화</strong>를 눌러봅니다. 모든 슬롯 카드의 Marginal이 같아지는 균형 분배를 찾아줍니다.',
                waitFor: 'click'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '버튼과 슬라이더를 조작할 때마다 여기에 "지금 일어난 일"이 표시됩니다. ' +
                    '슬라이더만으로 자동 최적화에 도전해 봅니다.'
            }
        ]
    },

    // ==========================================
    // 요청 경로 시뮬레이터 (입문)
    // ==========================================
    'request-path': {
        analogy: '부품을 하나씩 꺼 보면, 그 부품이 무엇을 막고 있었는지가 보인다',
        anchor: '.rp-controls',
        embedKeep: ['.rp-controls', '.rp-path', '.rp-verdict', '.rp-cost'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.rp-intro', '.demo-tldr', '.demo-next', '.demo-practice'],
        explain: {
            // 토글은 <label>이 <input>을 감싸고 있다. 그래서 셀렉터를 체크박스(#rp-lb 등)에
            // 걸면 해설이 한 번도 안 나온다 — 엔진의 click 룰은 input 을 건너뛰고,
            // input 룰은 체크박스의 value 가 늘 "on" 이라 "값이 바뀌었나" 검사를 통과 못 한다.
            // 라벨에 걸면 나오지만, 라벨 글자를 누르면 click 이 두 번 온다(라벨에 한 번,
            // 라벨이 넘겨준 체크박스에 한 번). 앞의 것은 아직 체크가 안 바뀐 시점이라
            // 그대로 쓰면 반대로 말한다. 그래서 이미 말한 상태를 라벨에 적어 두고,
            // 상태가 실제로 바뀐 뒤에만 한 번 말한다.
            '.rp-toggles label': ({ el }) => {
                const input = el.querySelector('input');
                if (!input) return '';
                const said = el.dataset.eduSaid !== undefined ? el.dataset.eduSaid : String(input.defaultChecked);
                if (said === String(input.checked)) return '';
                el.dataset.eduSaid = String(input.checked);
                const on = input.checked;
                switch (input.id) {
                    case 'rp-lb':
                        return on
                            ? 'LB를 켰습니다. 매체는 대표 주소 하나만 알면 되고, 죽은 서버는 LB가 빼 줍니다.'
                            : 'LB를 껐습니다. 매체가 서버 주소를 직접 들고 있어야 하고, <strong>배포하는 동안 그 요청은 사라집니다</strong>.';
                    case 'rp-ingress':
                        return on
                            ? 'Ingress를 켰습니다. 매체가 아는 주소가 <strong>하나</strong>로 줄고, 대상 그룹 설정도 한 벌이면 됩니다.'
                            : 'Ingress를 껐습니다. 서비스마다 대표 주소와 대상 그룹 설정이 하나씩 필요해집니다. 서비스가 2개 이상이면 요청이 여기서 멈춥니다.';
                    case 'rp-gateway':
                        return on
                            ? 'API Gateway를 켰습니다. 인증, 쿼터를 <strong>한 곳에서</strong> 처리합니다.'
                            : 'API Gateway를 껐습니다. 같은 정책을 서비스마다 따로 구현해야 하고, 정책이 바뀌면 그만큼 배포합니다.';
                    case 'rp-mesh':
                        return on
                            ? '서비스 메시를 켰습니다. 재시도, 타임아웃, 추적을 코드 없이 얻는 대신, 요청마다 사이드카 지연이 붙습니다.'
                            : '서비스 메시를 껐습니다. 사이드카 지연이 0이 됩니다.';
                    default:
                        return '';
                }
            },
            '#rp-svc': ({ value, prev }) =>
                `서비스를 <strong>${prev}개 → ${value}개</strong>로 바꿨습니다. ` +
                (value > 1
                    ? '2개가 넘는 순간부터 경로로 나눠 보낼 수단이 필요합니다 — Ingress를 꺼 보면 요청이 거기서 멈춥니다.'
                    : '1개면 Ingress 없이도 요청이 지나갑니다. 나눠 보낼 곳이 없기 때문입니다.'),
            '#rp-media': ({ value, prev }) =>
                `매체를 <strong>${prev}곳 → ${value}곳</strong>으로 바꿨습니다. ` +
                (value > 1
                    ? '2곳이 넘는 순간부터 누가 보냈는지 확인하고 초당 허용량을 걸 자리가 필요합니다 — API Gateway를 꺼 보면 요청이 거기서 멈춥니다.'
                    : '1곳이면 API Gateway 없이도 요청이 지나갑니다. 나눠 걸 일이 없기 때문입니다.'),
            '#rp-fire': () =>
                document.querySelector('#rp-verdict.is-stop')
                    ? '요청 한 건을 보냈습니다. 칸이 순서대로 켜지다가 <strong>✕ 표시된 칸에서 멈춥니다</strong> — 그 뒤 칸에는 요청이 오지 않습니다.'
                    : '요청 한 건을 보냈습니다. 칸이 순서대로 켜지며 <strong>bidder까지 도착</strong>합니다.'
        },
        tour: [
            {
                el: '.rp-path',
                title: '요청이 지나는 길',
                body: '매체가 보낸 입찰 요청 한 건이 왼쪽에서 오른쪽으로 지나갑니다. ' +
                    '<strong>✓</strong>는 지나간 칸, <strong>–</strong>는 지금 구성에서는 없어도 되는 칸입니다.'
            },
            {
                el: '.rp-toggles',
                title: '부품을 하나 꺼 보기',
                body: '<strong>Ingress</strong>를 꺼 봅니다. 서비스가 4개인 채로 끄면 요청이 어디서 멈추는지 바로 보입니다.',
                waitFor: 'input'
            },
            {
                el: '.rp-cost',
                title: '일은 사라지지 않는다',
                body: '부품을 빼면 그 일이 없어지는 게 아니라 사람 쪽으로 옮겨옵니다. ' +
                    '관리할 주소, 설정, 정책 벌수에 <strong>▲</strong>가 붙어 늘어난 것을 봅니다.'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '토글과 슬라이더를 움직일 때마다 여기에 "지금 일어난 일"이 표시됩니다. ' +
                    '이제 자유롭게 꺼 봅니다.'
            }
        ]
    },

    // ==========================================
    // Kafka Partition 놀이터 (입문)
    // ==========================================
    'kafka-partition': {
        analogy: 'partition 수가 처리량 상한이고, key가 순서 보장 범위를 정한다',
        anchor: '.kp-controls',
        embedKeep: ['.kp-controls', '.kp-verdict', '.kp-shuffle', '.kp-legend', '.kp-grid'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.kp-intro', '.demo-tldr', '.demo-next', '.demo-practice'],
        explain: {
            '#kp-part': ({ value, prev }) => {
                const total = document.querySelectorAll('#kp-grid .kp-rec').length;
                const moved = document.querySelectorAll('#kp-grid .kp-rec.is-moved').length;
                const shuffle = document.querySelector('#kp-shuffle');
                const head = `partition 수를 <strong>${prev}개 → ${value}개</strong>로 바꿨습니다. `;
                // partition 수 알림이 숨어 있으면 지금 partition 수가 비교 기준과 같다는 뜻이다.
                // 이때 옮겨간 줄이 0인 것은 우연이 아니라 기준으로 되돌아왔기 때문이므로,
                // 아래의 "우연히 제자리를 지켰다" 를 그대로 쓰면 반대로 말하게 된다.
                if (shuffle && shuffle.hidden) {
                    return head + '비교 기준으로 잡아 둔 partition 수로 되돌아왔습니다. ' +
                        '배정도 기준과 같아져 <strong>↰</strong> 표시가 사라집니다.';
                }
                if (moved) {
                    return head + `같은 ${total}줄인데 <strong>${moved}줄</strong>이 다른 partition으로 옮겨갔습니다(<strong>↰</strong> 표시). ` +
                        'partition 수가 나눗셈에 들어가니, <strong>partition 수를 나중에 바꾸면 그 시점에서 순서 보장이 끊깁니다.</strong>';
                }
                return head + `이번에는 옮겨간 줄이 없습니다. 표본 ${total}줄이 우연히 제자리를 지킨 것이지, partition 수를 바꿔도 안전하다는 뜻은 아닙니다.`;
            },
            '#kp-cons': ({ value, prev }) => {
                const parts = document.querySelectorAll('#kp-grid .kp-card').length;
                const idle = document.querySelectorAll('#kp-legend .kp-legend-item.is-idle').length;
                return `consumer를 <strong>${prev}명 → ${value}명</strong>으로 바꿨습니다. ` +
                    (idle
                        ? `partition이 ${parts}개뿐이라 <strong>${idle}명은 아무 partition도 못 맡습니다</strong> — 범례에 "맡은 partition 없음"으로 나옵니다. 사람을 더 붙여도 처리량은 그대로입니다.`
                        : `${value}명이 partition ${parts}개를 나눠 맡았습니다. ` +
                          (value < parts
                              ? '아직 partition이 사람보다 많아서 사람을 더 붙이면 처리량이 늘어납니다.'
                              : 'partition 수와 인원이 딱 맞았습니다 — 여기서 더 늘리려면 partition부터 늘려야 합니다.'));
            },
            // 라디오도 <label>이 <input>을 감싸고 있다. 위 .rp-toggles label 과 같은 이유로
            // input 에 직접 걸면 해설이 안 나오고, 라벨에 걸면 라벨 글자를 누를 때 두 번 온다.
            // 앞의 것은 아직 선택이 안 바뀐 시점이라, 이미 말한 값을 fieldset 에 적어 두고
            // 값이 실제로 바뀐 뒤에만 한 번 말한다.
            '.kp-key-row label': ({ el }) => {
                const row = el.closest('.kp-key-row');
                if (!row) return '';
                const inputs = Array.prototype.slice.call(row.querySelectorAll('input[name="kp-key"]'));
                const checked = inputs.filter((i) => i.checked)[0];
                const first = inputs.filter((i) => i.defaultChecked)[0];
                const now = checked ? checked.value : '';
                const said = row.dataset.eduSaid !== undefined ? row.dataset.eduSaid : (first ? first.value : '');
                if (said === now) return '';
                row.dataset.eduSaid = now;
                if (now === 'none') {
                    return 'key를 <strong>없음</strong>으로 바꿨습니다. 줄이 partition에 차례대로 들어가 가장 고르게 퍼집니다. ' +
                        '대신 <strong>같은 요청의 노출과 클릭이 다른 partition으로 흩어져</strong> 순서를 맞출 수 없습니다.';
                }
                if (now === 'ad_id') {
                    return 'key를 <strong>ad_id</strong>로 바꿨습니다. partition 수가 그대로인 동안 같은 광고는 늘 같은 partition으로 가서 광고별 집계를 partition 하나 안에서 끝낼 수 있습니다. ' +
                        '대신 <strong>4건짜리 인기 광고 9931이 있는 partition만 커지고</strong>, 그 partition을 맡은 consumer만 밀립니다.';
                }
                return 'key를 <strong>req_id</strong>로 바꿨습니다. 같은 요청의 노출과 클릭이 같은 partition에 모여 순서대로 읽힙니다 — 둘을 이어 붙이기 좋은 상태입니다.';
            },
            '#kp-shuffle-reset': () =>
                '지금 배정을 새 기준으로 삼았습니다. <strong>↰</strong> 표시와 partition 수가 바뀌었다는 알림이 사라지고, ' +
                '이제부터 partition 수를 바꾸면 방금 이 배정과 비교합니다. 옮겨간 줄이 제자리로 돌아온 것은 아닙니다.'
        },
        tour: [
            {
                el: '.kp-grid',
                title: '12줄이 partition에 나뉜 모습',
                body: '상자 하나가 partition 하나입니다. 상자마다 그 partition을 맡은 consumer 이름과 줄 수가 적혀 있습니다. ' +
                    'partition 하나는 그룹 안에서 <strong>언제나 consumer 한 명만</strong> 맡습니다.'
            },
            {
                el: '#kp-cons',
                title: '사람을 늘려 보기',
                body: 'consumer를 partition 수보다 많게 밀어 봅니다. 범례에 <strong>"맡은 partition 없음"</strong>이 나타납니다 — ' +
                    '사람을 늘려도 처리량이 안 느는 지점입니다.',
                waitFor: 'input'
            },
            {
                el: '#kp-part',
                title: 'partition 수를 바꿔 보기',
                body: 'partition 수를 움직여 봅니다. 같은 key가 다른 partition으로 옮겨간 줄에 <strong>↰</strong>가 붙습니다 — ' +
                    '순서 보장이 끊기는 순간입니다.',
                waitFor: 'input'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '슬라이더와 key를 바꿀 때마다 여기에 "지금 일어난 일"이 표시됩니다. ' +
                    '이제 자유롭게 돌려 봅니다.'
            }
        ]
    },

    // ==========================================
    // 로그 여섯 층 흐름 (입문)
    // ==========================================
    'log-hops': {
        analogy: '홉마다 모양이 바뀌고, 머무는 시간이 무엇을 잃을 수 있는지를 정한다',
        anchor: '.lh-controls',
        embedKeep: ['.lh-flow', '.lh-controls', '.lh-detail', '.lh-scale'],
        explain: {
            // 체크박스 input에 직접 걸면 해설이 안 나온다(demo-edu.js가 click에서
            // input·select·textarea를 걸러내고, checkbox는 change 리스너 자체가 없다).
            // kafka-partition의 '.kp-key-row label'과 같은 이유로 감싸는 label에 걸고,
            // 라벨 텍스트를 눌렀을 때 두 번 오는 것은 dataset로 막는다.
            '#lh-stop-agent-label': ({ el }) => {
                const on = document.getElementById('lh-stop-agent').checked ? '1' : '0';
                if (el.dataset.eduSaid === on) return '';
                el.dataset.eduSaid = on;
                return on === '1'
                    ? '수집 에이전트를 멈췄습니다. 앞단(앱, 수집 서버)은 아무 영향을 안 받고 <strong>로컬 파일만 찹니다</strong>. 100GB면 113시간을 버팁니다.'
                    : '에이전트를 다시 켰습니다. 쌓인 것을 따라잡는 동안에도 새 줄은 초당 2,665건씩 들어옵니다.';
            },
            '#lh-stop-kafka-label': ({ el }) => {
                const on = document.getElementById('lh-stop-kafka').checked ? '1' : '0';
                if (el.dataset.eduSaid === on) return '';
                el.dataset.eduSaid = on;
                return on === '1'
                    ? 'Kafka를 멈췄습니다. 에이전트가 보낼 곳이 없어 <strong>파일에 그대로 쌓입니다</strong>. 프로세스 안 producer로 직행했다면 메모리 512MB로 10.9분을 버팁니다.'
                    : 'Kafka를 다시 켰습니다.';
            },
            '#lh-batch': ({ value, prev }) => `SDK가 한 번에 보내는 건수를 <strong>${prev} → ${value}건</strong>으로 바꿨습니다. 늘리면 요청 수가 줄지만 앱이 죽을 때 잃는 것이 그만큼 늘어납니다. 클릭만 이 값과 무관하게 즉시 갑니다.`,
        },
    },

    // ==========================================
    // 클릭 여섯 자리 (입문)
    // ==========================================
    'cart-pipeline': {
        analogy: '자리마다 데이터가 밀려 오는지 가지러 가는지가 다르고, 그것이 막혔을 때 어디에 쌓이는지를 정한다',
        anchor: '.cp-rail',
        embedKeep: ['.cp-rail', '.cp-panes', '.cp-what', '.cp-consumers', '.cp-retention'],
        explain: {
            // 자리 버튼과 소비자 칩은 <button> 이라 click 룰이 그대로 걸린다
            // (demo-edu.js 의 click 핸들러는 input·select·textarea 만 거른다).
            // 다만 같은 자리를 다시 눌렀을 때 또 말하지 않게 dataset 으로 막는다.
            '.cp-step': ({ el }) => {
                const i = el.dataset.stage;
                const host = document.getElementById('cp-rail-list');
                if (host.dataset.eduSaid === i) return '';
                host.dataset.eduSaid = i;
                return [
                    '<strong>1번 앱 SDK</strong>입니다. 만드는 것은 85 B 뿐이고 <strong>어떤 기기, 어디서, 어느 캠페인, 얼마</strong>가 다 빠져 있습니다. 그 넷이 뒤에서 하나씩 붙습니다.',
                    '<strong>2번 웹서버</strong>입니다. 98 B 가 앞에 붙어 183 B 가 됐습니다. 붙은 것은 전부 <strong>받는 쪽만 아는 값</strong>입니다 — 앱은 자기 요청이 204 를 받았는지 보내는 시점에 모릅니다.',
                    '<strong>3번 수집 에이전트</strong>입니다. 여기가 처음 <strong>가지러 가는</strong> 자리입니다. 원문은 message 필드에 한 글자도 안 바뀌고 들어가고, 붙는 것은 envelope 필드 셋뿐입니다.',
                    '<strong>4번 변환기</strong>입니다. 크기는 37 B <strong>줄었는데</strong> 필드가 5개에서 15개가 됐습니다. 바이트로는 줄어든 자리에서 가장 큰 일이 일어납니다.',
                    '<strong>5번 Kafka</strong>입니다. 값은 한 글자도 안 바뀌고 <strong>주소만 붙습니다</strong> — topic, partition, offset. 여기서부터 한 번 쓰이고 여럿이 읽습니다.',
                    '<strong>6번 읽는 쪽 넷</strong>입니다. 아래 칩을 갈아 눌러 봅니다. <strong>왼쪽은 그대로인데 오른쪽만 바뀝니다</strong> — 같은 한 줄이 네 결과가 됩니다.'
                ][+i] || '';
            },
            '.cp-chip': ({ el }) => {
                const i = el.dataset.consumer;
                const host = document.getElementById('cp-consumer-list');
                if (host.dataset.eduSaid === i) return '';
                host.dataset.eduSaid = i;
                return [
                    '대시보드는 <strong>건수와 과금액만</strong> 남기고 나머지 12개를 버립니다. 2초 안에 답해야 하니 완벽함보다 속도입니다.',
                    '예산 소진 확인은 <code>req_id</code> 를 들고 갑니다. 같은 클릭을 두 번 처리하면 예산이 <strong>364.8원 줄어들기</strong> 때문에, 이미 본 줄인지 확인할 키가 필요합니다.',
                    '광고주 리포트는 <strong>여기 숫자가 그대로 청구서</strong>가 됩니다. 몇 건 빠지면 금액이 안 맞으니, 속도보다 빠짐없이 세는 쪽이 먼저입니다.',
                    '모델 학습은 <code>req_id</code> 로 <strong>노출과 클릭을 이어 붙입니다</strong>. 접속 주소나 응답 코드는 학습에 안 쓰니 뺍니다.'
                ][+i] || '';
            },
            '#cp-keep': ({ value, prev }) =>
                `보존 기간을 <strong>${prev}일 → ${value}일</strong>로 바꿨습니다. ` +
                (+value > +prev
                    ? '늘리면 더 오래 되감을 수 있지만 디스크를 그만큼 더 씁니다. 늘릴 것이 아니라 <strong>가장 늦게 읽는 쪽과 고치는 데 걸리는 시간</strong>을 측정해서 정합니다.'
                    : '줄이면 되감을 수 있는 윈도우가 좁아집니다. 멈춘 시간을 이 값 너머로 밀어 보면 앞부분이 전부 사라지는 것이 보입니다.'),
            '#cp-stall': ({ value, prev }) =>
                `예산 소진 확인이 멈춘 시간을 <strong>${prev}시간 → ${value}시간</strong>으로 바꿨습니다. ` +
                (document.querySelector('#cp-verdict.is-lost')
                    ? '보존 윈도우를 넘었습니다. <strong>넘긴 만큼은 이미 지워져</strong> 되감을 수가 없습니다. 따라잡는 시간이 더 안 늘어나는 것도 그 때문입니다 — 따라잡을 것 자체가 없습니다.'
                    : '아직 보존 윈도우 안이라 <strong>전부 되감을 수 있습니다</strong>. 처리량이 유입의 76배라 밀린 것을 금방 빨아들입니다.')
        },
        tour: [
            {
                el: '.cp-rail',
                title: '여섯 자리',
                body: '클릭 한 건이 왼쪽에서 오른쪽으로 지납니다. 배지는 그 자리가 데이터를 ' +
                    '<strong>받는</strong> 방법입니다 — 밀려 오는 자리가 셋, 가지러 가는 자리가 둘입니다.'
            },
            {
                el: '.cp-rail-list',
                title: '자리를 눌러 보기',
                body: '<strong>4번 변환기</strong>를 눌러 봅니다. 크기는 줄었는데 필드가 5개에서 15개가 됩니다.',
                waitFor: 'click'
            },
            {
                el: '.cp-panes',
                title: '들어온 것과 나간 것',
                body: '왼쪽이 그 자리에 들어온 것, 오른쪽이 나간 것입니다. 줄 앞의 ' +
                    '<strong>+</strong>는 붙은 것, <strong>~</strong>는 바뀐 것, <strong>-</strong>는 사라진 것입니다.'
            },
            {
                el: '.cp-retention',
                title: '며칠 들고 있으면 되나',
                body: '멈춘 시간을 <strong>240시간</strong>까지 밀어 봅니다. 보존 7일을 넘는 순간 ' +
                    '앞부분이 지워졌다고 바뀝니다. 보존 기간이 무엇을 사고 무엇을 못 사는지가 거기서 정해집니다.',
                waitFor: 'input'
            }
        ]
    },

// js/demo-edu-content.js 의 window.DEMO_EDU 에 넣을 'metrics-lab' 엔트리.
// 'log-hops' 엔트리 뒤에 쉼표로 이어 붙이면 된다. (이 파일 자체는 조각이다)

    // ==========================================
    // 지표 실험실 (중급)
    // ==========================================
    'metrics-lab': {
        analogy: '전체 AUC 는 쉬운 요청과 어려운 요청을 구분하는 능력까지 점수로 쳐 준다 — 경매는 그 능력을 안 쓴다',
        anchor: '.mx-controls',
        embedKeep: ['.mx-controls', '.mx-metrics', '.mx-panels'],
        // ROC 설명문과 프리셋 이름표만 접는다. 요청 카드 설명문은 남긴다 —
        // 보정 배수를 밀었을 때 "숫자는 바뀌었는데 순서는 그대로"라고 말해 주는 줄이다.
        embedHide: ['.mx-note-roc', '.mx-presets-label'],
        explain: {
            '#mx-skill': ({ value, prev }) => {
                const now = (+value * 100).toFixed(1), was = (+prev * 100).toFixed(1);
                return `요청 안 분별력을 <strong>${was}% → ${now}%</strong>로 ` +
                    (+value > +prev ? '올렸' : '내렸') + '습니다. ' +
                    (+value >= 0.7
                        ? '이 슬라이더는 <strong>AUC 와 GAUC 를 같이</strong> 움직입니다. 한 요청 안의 순서가 실제로 좋아졌기 때문입니다 — 경매 결과가 바뀌는 개선은 이쪽입니다.'
                        : +value <= 0.2
                            ? 'GAUC 가 0.5 쪽으로 내려앉습니다. 요청 안에서는 거의 구분하지 못한다는 뜻입니다. 그런데 전체 AUC 는 아직 0.66 근처입니다 — 남은 점수는 전부 지면과 요청을 구분하는 능력에서 옵니다.'
                            : '두 지표가 같은 방향으로 움직이는지 봅니다. 같이 움직이면 요청 안 순서가 바뀐 것입니다.')
            },
            '#mx-spread': ({ value, prev }) => {
                const now = (+value).toFixed(2), was = (+prev).toFixed(2);
                return `요청 간 난이도 편차를 <strong>${was} → ${now}</strong>로 ` +
                    (+value > +prev ? '키웠' : '줄였') + '습니다. ' +
                    '이건 모델이 아니라 <strong>데이터</strong>를 바꾸는 슬라이더입니다. ' +
                    (+value > +prev
                        ? '요청끼리 쉽고 어려운 차이가 벌어지면 <strong>요청을 가로지른 짝</strong>이 맞히기 쉬워집니다. 전체 AUC 만 오르고 GAUC 는 제자리인 것을 봅니다 — 두 곡선 사이 면적이 그 몫입니다.'
                        : '요청끼리 비슷해지면 가로지른 짝도 요청 안 짝만큼 어려워집니다. 두 곡선이 붙는 것을 봅니다.')
            },
            '#mx-slope': ({ value, prev }) => {
                const now = (+value).toFixed(2), was = (+prev).toFixed(2);
                return `보정 배수를 <strong>${was}× → ${now}×</strong>로 바꿨습니다. ` +
                    (Math.abs(+value - 1) < 0.05
                        ? '1.00 근처면 예측 총합이 실제 클릭 수와 맞습니다. COPC 가 1 근처로 돌아온 것을 봅니다.'
                        : '<strong>순위는 한 칸도 안 바뀝니다</strong> — 모든 예측에 같은 수를 곱했기 때문입니다. AUC 와 GAUC 는 그대로인데 ' +
                          (+value > 1
                            ? 'COPC 는 1 아래로 내려갑니다. 예측이 실제보다 커졌다는 뜻입니다. NE 도 1 쪽으로 올라갑니다.'
                            : 'COPC 는 1 위로 올라갑니다. 예측이 실제보다 작아졌다는 뜻입니다 — 과소예측입니다.'))
            },
            '#mx-slots': ({ value, prev }) =>
                `요청당 광고 수를 <strong>${prev}개 → ${value}개</strong>로 바꿨습니다. ` +
                `자리가 늘면 한 요청이 만드는 짝이 늘고, 클릭이 0건이라 버려지는 요청이 줄어듭니다. ` +
                `자리당 CTR 2.5% 기준으로 버려지는 비율은 0.975 의 ${value}제곱, 즉 ` +
                `<strong>${(Math.pow(0.975, +value) * 100).toFixed(1)}%</strong>입니다. 지표 칸 아래 줄에서 실제 비율을 확인해 봅니다.`,
            '[data-mx-preset="0.494,1.4,1,5"]': () =>
                '<strong>요청 간 편차 ▲</strong> — 데이터만 바꿨습니다. 모델은 그대로입니다. ' +
                '전체 AUC 는 0.83 대로 뛰는데 GAUC 는 0.62 대에 머뭅니다. ' +
                '오른 0.09 는 전부 "이 요청이 저 요청보다 쉽다"를 맞힌 몫입니다 — 경매는 그 판단을 안 씁니다.',
            '[data-mx-preset="0.494,0,1,5"]': () =>
                '<strong>요청 간 편차 0</strong> — 모든 요청이 똑같이 어렵습니다. ' +
                '전체 AUC 0.6115 와 GAUC 0.6133 이 거의 같아집니다. ' +
                '가로지른 짝이 요청 안 짝만큼 어려워졌으니 둘을 나눌 이유가 사라진 것입니다. 두 곡선이 포개집니다.',
            '[data-mx-preset="0.75,0.915,1,5"]': () =>
                '<strong>분별력 ▲</strong> — 이번에는 모델이 좋아졌습니다. ' +
                'AUC 0.7776, GAUC 0.6818 로 <strong>둘 다</strong> 올랐습니다. ' +
                '배포 판단에서 보고 싶은 모습이 이것입니다. GAUC 가 안 따라오면 매출은 안 움직입니다.',
            '[data-mx-preset="0.494,0.915,3,5"]': () =>
                '<strong>예측 ×3</strong> — 순위 지표는 넷째 자리만 흔들립니다(0.99 에서 잘린 예측이 동점을 만들기 때문입니다). ' +
                '그 사이 NE 는 1.2535, COPC 는 0.342 가 됩니다. NE 가 1을 넘었다는 건 ' +
                '<strong>기저 CTR 만 답하는 상수 모델보다 못하다</strong>는 뜻이라 즉시 중단 대상입니다.',
            '[data-mx-preset="0.494,0.915,1,5"]': () =>
                '<strong>기본값</strong>으로 돌아왔습니다. AUC 0.7413, GAUC 0.6177, NE 0.9303, COPC 1.002. ' +
                '글 1절 배포 표의 기존 모델 자리(AUC 0.7412, GAUC 0.6180) 근처에 맞춰 둔 값입니다.',
            '#mx-req-next': () =>
                '다른 요청을 뽑았습니다. 클릭이 0건인 요청이 나오면 아래 칸이 "짝을 하나도 못 만든다"고 말합니다 — ' +
                '그런 요청이 이 표본의 89% 입니다. GAUC 는 남은 11% 로만 계산됩니다.'
        },
        tour: [
            {
                el: '.mx-metrics-grid',
                title: '다섯 숫자를 한 화면에서',
                body: '같은 표본 하나에서 나온 값입니다. 오른쪽 위 배지는 글 8절 배포 게이트를 그대로 옮긴 것이고, ' +
                    '전체 AUC 만 문턱 없이 "기록만"입니다.'
            },
            {
                el: '#mx-spread',
                title: '데이터를 바꿔 봅니다',
                body: '<strong>요청 간 난이도 편차</strong> 슬라이더를 오른쪽으로 밀어 봅니다. 모델은 하나도 안 건드립니다.',
                waitFor: 'input'
            },
            {
                el: '.mx-chart',
                title: '두 곡선이 갈라진다',
                body: '위 실선(전체 ROC)만 바깥으로 커지고 아래 점선(요청 안 ROC 평균)은 거의 그대로입니다. ' +
                    '그 사이 면적이 <strong>요청을 가로지른 짝</strong>이 만든 몫입니다. 경매는 그 짝을 쓰지 않습니다.'
            },
            {
                el: '#mx-slope',
                title: '이번에는 크기만 밀어 봅니다',
                body: '<strong>보정 배수</strong>를 움직여 봅니다. 모든 예측에 같은 수를 곱하는 것이라 순위는 안 바뀝니다.',
                waitFor: 'input'
            },
            {
                el: '.mx-req',
                title: '요청 하나 안에서는',
                body: '숫자는 바뀌었는데 순서는 그대로인 것을 여기서 확인할 수 있습니다. ' +
                    '<strong>다음 요청 ▸</strong>을 눌러 클릭이 0건인 요청도 봅니다 — GAUC 가 버리는 요청입니다.'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '슬라이더를 밀 때마다 "지금 무엇이 왜 움직였나"가 여기 나옵니다. 자유롭게 실험해 봅니다.'
            }
        ]
    },

// ===================================================================
// js/demo-edu-content.js 의 window.DEMO_EDU 에 넣을 조각.
// 'calibration' 엔트리 옆(또는 뒤)에 아래 한 덩어리를 그대로 붙인다.
// 이 파일 자체는 어디서도 로드하지 않는다 — 옮겨 붙이기용 조각이다.
// ===================================================================

    // ==========================================
    // 성향점수 가중 실험실 (중급)
    // ==========================================
    'ips-weights': {
        analogy: '겹친 건 2,595건 중 52건이 가중치의 3분의 1을 쥐고 있다 — 그래서 10,000건짜리 로그가 339건 몫이 된다',
        anchor: '.ipw-controls',
        embedKeep: ['.ipw-controls', '.ipw-metrics', '.ipw-verdict', '.ipw-charts'],
        embedHide: ['.ipw-presets', '.ipw-row-clip', '.ipw-row-qacc', '.ipw-card-est'],
        explain: {
            '#ipw-eps': ({ value, prev }) => {
                const S = [0.02, 0.05, 0.10, 0.20, 0.35, 0.50, 1.00];
                const now = S[value], was = S[prev];
                return `옛 정책의 탐색 비율을 <strong>${was.toFixed(2)} → ${now.toFixed(2)}</strong>로 바꿨습니다. ` +
                    `후보 8개니까 최소 선택 확률은 ${(now / 8).toFixed(4)}이고, ` +
                    `<strong>가중치 상한은 8 ÷ ${now.toFixed(2)} = ${Math.round(8 / now)}배</strong>가 됩니다. ` +
                    (now < was
                        ? '탐색을 줄이면 겹치기 어려운 건이 더 무거워집니다. 오른쪽 꼬리 막대가 자라고 유효표본 ESS가 내려앉습니다.'
                        : '탐색을 늘리면 어떤 후보든 뽑힐 확률이 올라 가중치가 평평해집니다. ESS가 커지는 대신 오늘의 성적을 그만큼 내줍니다.');
            },
            '#ipw-dist': ({ value, prev }) =>
                `정책 거리를 <strong>${(+prev).toFixed(2)} → ${(+value).toFixed(2)}</strong>로 바꿨습니다. ` +
                (value > prev
                    ? '새 정책이 옛 정책과 더 많이 달라집니다. 겹치는 건이 줄고, 남은 건 하나가 짊어지는 몫이 커집니다. ' +
                      '<strong>측정할 값어치는 커지는데 측정할 재료는 줄어드는 자리</strong>입니다.'
                    : '새 정책이 옛 정책 쪽으로 다가갑니다. 겹침률도 ESS도 같이 오릅니다. ' +
                      '대신 진짜 값이 옛 정책 값에 붙습니다 — 안 새로운 정책은 측정할 것도 없다는 뜻입니다.'),
            '#ipw-clip': ({ value, prev }) => {
                const S = [5, 10, 20, 40, 80, 160, 400, Infinity];
                const name = (v) => (v === Infinity ? '절단 없음' : 'M=' + v);
                const now = S[value], was = S[prev];
                return `가중치 상한을 <strong>${name(was)} → ${name(now)}</strong>로 바꿨습니다. ` +
                    (now < was
                        ? '상한을 넘는 건이 상한 값으로 눌립니다. 400주 표준편차가 눈에 띄게 줄어드는 대신, ' +
                          '<strong>IPS 평균이 아래로 내려앉습니다</strong> — 잘라 낸 몫이 아무 데도 안 더해지기 때문입니다. ' +
                          'SNIPS는 분모(가중치 합)도 같이 줄어 그 몫이 대부분 돌아옵니다. 두 줄의 차이를 봅니다.'
                        : '누르는 힘이 약해집니다. 큰 가중치가 다시 살아나 편향은 줄고 구간은 넓어집니다.');
            },
            '#ipw-qacc': ({ value, prev }) =>
                `보상 모델 정확도를 <strong>${(+prev).toFixed(2)} → ${(+value).toFixed(2)}</strong>로 바꿨습니다. ` +
                (value < 0.5
                    ? '모델이 후보를 구분하지 못하고 지면 평균만 내놓는 상태에 가깝습니다. ' +
                      '보상 모델만 쓰는 추정(DM)은 크게 빗나가는데, <strong>DR의 400주 평균은 버팁니다</strong> — 성향점수가 맞기 때문입니다.'
                    : '보상 모델이 진짜 CTR에 가까워집니다. DR의 앞항이 정확해지고 뒷항의 잔차가 작아져, ' +
                      '큰 가중치가 곱해질 값 자체가 줄어듭니다.'),
            '[data-ipw-preset="0.1,1,7,1"]': () =>
                '<strong>글의 설정</strong>으로 돌아왔습니다. 겹친 건 2,595건(25.9%), 가중치 합 9,681, 최대 가중치 80, ESS 339입니다. ' +
                '이번 주 Replay는 3.314%, IPS는 1.669%인데 진짜 값은 2.807%입니다. 한 주짜리 추정치는 이만큼 흔들립니다.',
            '[data-ipw-preset="0.02,1,7,1"]': () =>
                '<strong>탐색을 2%로</strong> 줄였습니다. 최소 선택 확률이 0.0025가 되어 가중치 상한이 400배로 뜁니다. ' +
                '꼬리 막대가 새로 자라고 ESS가 세 자리 아래로 내려갑니다. 오늘의 성적은 지켰는데 다음 판정이 어려워진 상태입니다.',
            '[data-ipw-preset="0.2,1,7,1"]': () =>
                '<strong>탐색을 20%로</strong> 늘렸습니다. 가중치 상한이 40으로 반토막 나고 ESS가 크게 오릅니다. ' +
                '대신 요청의 20%를 무작위로 돌린 값이라, 오늘의 CTR을 그만큼 내준 결과입니다.',
            '[data-ipw-preset="0.1,1,2,1"]': () =>
                '<strong>실무 기본값</strong>입니다. 상한 20에 자기정규화를 같이 걸었습니다. ' +
                '표의 <strong>400주 평균</strong> 열에서 IPS 줄과 SNIPS 줄을 비교해 봅니다. 같은 절단인데 IPS는 2.13%로 밀려 있고 ' +
                'SNIPS는 2.91%로 진짜 값 2.807% 근처를 지킵니다. 분모(가중치 합)가 같이 줄었기 때문입니다.',
            '[data-ipw-preset="0.1,0.3,7,1"]': () =>
                '<strong>두 정책이 비슷한</strong> 상태입니다. 겹침률이 크게 오르고 구간이 좁아집니다. ' +
                '그런데 진짜 값도 옛 정책 값 쪽으로 내려왔습니다. 잘 측정되는데 측정할 만한 차이가 없는 자리입니다.',
            '[data-ipw-preset="0.1,1,7,0"]': () =>
                '<strong>보상 모델이 지면 평균만</strong> 내놓는 상태로 바꿨습니다. DR의 앞항이 전부 틀립니다. ' +
                '그래도 400주 평균은 진짜 값 근처를 지킵니다. 성향점수와 보상 모델 중 <strong>하나만 맞으면 된다</strong>는 것이 DR의 성질입니다.'
        },
        tour: [
            {
                el: '.ipw-metrics',
                title: '먼저 볼 숫자 넷',
                body: '왼쪽부터 두 정책이 같은 광고를 고른 건수, 가중치 합, 최대 가중치, 그리고 유효표본 ESS입니다. ' +
                    '겹친 건은 <strong>2,595건</strong>인데 ESS는 <strong>339건</strong>입니다. 이 둘이 다른 수라는 것이 이 데모의 전부입니다.'
            },
            {
                el: '.ipw-card-weights',
                title: '가중치가 몰린 자리',
                body: '막대 길이는 건수가 아니라 그 구간이 쥔 <strong>가중치 합</strong>입니다. ' +
                    '가장 아래 점선 막대를 봅니다. 52건이 전체 가중치의 3분의 1을 쥐었는데 그 안에 클릭이 하나도 없습니다.'
            },
            {
                el: '#ipw-eps',
                title: '탐색을 줄여 보기',
                body: '탐색 비율 슬라이더를 <strong>왼쪽으로</strong> 밀어 봅니다. 가중치 상한이 8 ÷ ε로 커지고 꼬리가 자랍니다.',
                waitFor: 'input'
            },
            {
                el: '.ipw-card-est',
                title: '네 추정치 읽는 법',
                body: '주황 네모가 이번 주 값이고, 파란 띠는 같은 조건의 지난주를 400번 다시 뽑은 평균과 표준편차입니다. ' +
                    '<strong>띠가 진짜 값(세로 점선)을 포함하면 편향이 없다</strong>는 뜻이고, 띠가 넓으면 한 주로는 판단하지 못한다는 뜻입니다.'
            },
            {
                el: '[data-ipw-preset="0.1,1,2,1"]',
                title: '절단을 걸어 보기',
                body: '<strong>실무 기본값</strong> 버튼을 눌러 봅니다. 상한 20을 걸면 띠가 좁아지는 대신 IPS 줄의 400주 평균이 왼쪽으로 밀립니다. SNIPS 줄은 제자리를 지킵니다.',
                waitFor: 'click'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '조작할 때마다 "지금 일어난 일"이 여기 나옵니다. 정책 거리와 보상 모델 정확도도 움직여 봅니다.'
            }
        ]
    },

// ===================================================================
// window.DEMO_EDU 에 넣을 'feedback-loop' 엔트리 하나.
// js/demo-edu-content.js 의 객체 안에 이 블록을 그대로 붙여 넣으면 된다
// (다른 엔트리와 같은 들여쓰기 4칸, 뒤에 쉼표 유지).
//
// 짝: demo-feedback-loop.html · js/feedback-loop-demo.js · posts/feedback-loop-bias.md
// ===================================================================

    // ==========================================
    // 피드백 루프 시뮬레이터 (중급)
    // ==========================================
    'feedback-loop': {
        analogy: '어제 모델이 오늘의 학습 데이터를 골랐다 — 한 번 밀려난 광고는 노출이 끊겨 추정값이 더 바뀌지 않고, 그 값이 내일 순위를 다시 정한다',
        anchor: '.fb-controls',
        embedKeep: ['.fb-container'],
        // '.fb-hero' 를 반드시 여기 적어야 한다 — embedKeep 의 '.fb-container' 가 히어로 안에도
        // 있어서, 엔진의 '그 셀렉터를 포함하고 있으면 남긴다' 판정이 히어로까지 남긴다(실측 175px).
        embedHide: ['.fb-hero', '.demo-prereq', '.demo-intro', '.demo-steps', '.fb-model', '.fb-measure', '.fb-tail-note', '.demo-tldr', '.demo-practice', '.demo-next'],
        explain: {
            '#fb-eps': ({ value, prev }) => {
                const N = +document.getElementById('fb-n').value;
                const nAds = +document.getElementById('fb-ads').value;
                const slot = document.getElementById('fb-mode').value === 'slot';
                const pool = Math.floor(N * value / 100);
                if (+value === 0) {
                    return '탐색 예산을 <strong>' + prev + '% → 0%</strong>로 내렸습니다. 이제 배분을 정하는 값은 추정 CTR 순위 하나뿐입니다. ' +
                        '추정 5위부터는 그날 노출이 0건이고, 0건이면 로그가 0줄이라 그 광고의 추정값이 그날 값에서 멈춥니다.';
                }
                return '탐색 예산을 <strong>' + prev + '% → ' + value + '%</strong>로 올렸습니다. ' +
                    '세대당 ' + N.toLocaleString('ko-KR') + '건 중 <strong>' + pool.toLocaleString('ko-KR') + '건</strong>을 순위와 무관하게 떼어 둡니다' +
                    (slot
                        ? ' — 이번 세대 0건인 광고들에게만 나눠 주므로 밀려난 광고 하나가 받는 몫이 큽니다.'
                        : ' — 광고 ' + nAds + '개에 똑같이 나누니 광고당 ' + Math.floor(pool / nAds).toLocaleString('ko-KR') + '건입니다.') +
                    ' 표본이 다시 들어오면 언 추정값이 움직이기 시작합니다.';
            },
            '#fb-mode': ({ value }) => value === 'slot'
                ? '탐색 예산을 <strong>0건 광고에만</strong> 몰아 줍니다(강제 슬롯). 밀려난 광고 하나가 받는 표본이 커서 언 값을 빨리 뒤집습니다. ' +
                  '글의 설정에서는 8%(1,600건)를 밀려난 넷에 400건씩 줘서 <strong>3세대</strong>에 <code>9931</code>이 돌아옵니다.'
                : '탐색 예산을 <strong>모든 광고에 똑같이</strong> 흩뿌립니다(ε 탐색). 이미 잘 도는 광고에도 몫이 가서 밀려난 광고가 받는 표본은 작습니다. ' +
                  '글의 설정에서는 5%(1,000건)를 여덟에 125건씩 나눠 <code>9931</code> 복귀에 <strong>8세대</strong>가 걸립니다.',
            '#fb-n': ({ value, prev }) => {
                const k = Math.ceil(+value / 6000), kPrev = Math.ceil(+prev / 6000);
                return '세대당 노출을 <strong>' + (+prev).toLocaleString('ko-KR') + '건 → ' + (+value).toLocaleString('ko-KR') + '건</strong>으로 바꿨습니다. ' +
                    '광고당 상한이 6,000건이라 노출 자리가 <strong>' + kPrev + '개에서 ' + k + '개</strong>로 바뀝니다. ' +
                    '자리 밖으로 밀리는 순간 로그가 끊기니, 자리가 몇 개인지가 고정의 경계를 정합니다.';
            },
            '#fb-prior': ({ value, prev }) => +value === 0
                ? '낙관 초기값을 <strong>껐습니다</strong>. 추정 CTR 이 다시 <code>(누적 클릭+1) ÷ (누적 노출+2)</code>가 되어, 노출이 없는 광고는 낮은 값에 그대로 머뭅니다.'
                : '아직 안 본 광고를 <strong>CTR ' + (+value).toFixed(1) + '%</strong>라고 우기고 시작합니다(의사노출 2,000건). ' +
                  '진짜 CTR 사다리의 꼭대기(2.60%)보다 높은 값이라 안 본 광고가 위로 올라오고, 노출을 받으면 값이 진짜 쪽으로 내려옵니다. ' +
                  (prev === 0 ? '' : '사전평균을 ' + (+prev).toFixed(1) + '% 에서 옮겼습니다. ') +
                  '글의 설정에서는 3.5% 로 두면 3세대에 <code>9931</code>이 돌아오고 40세대 클릭이 18,546건입니다.',
            '.fb-check': ({ el }) => {
                const on = el.querySelector('input').checked;
                const win = document.getElementById('fb-win').value === '7' ? '최근 7세대' : '전체 이력';
                return on
                    ? 'IPS 재가중을 <strong>켰습니다</strong>(윈도우: ' + win + '). 광고마다 1÷성향점수를 가중해 "모두 똑같이 띄웠다면 나왔을 평균 CTR"을 되찾으려는 계산입니다. ' +
                      '<strong>배분은 하나도 바뀌지 않습니다</strong> — 측정만 바뀝니다. 아래 "성향점수 0인 광고" 칸을 같이 봅니다. ' +
                      '그 값이 0보다 크면 1÷0 이 생겨 그 광고들은 계산에서 전부 빠집니다.'
                    : 'IPS 재가중을 <strong>껐습니다</strong>. 이제 "로그 그대로" 값만 남습니다. 고리가 CTR 높은 광고만 남겼기 때문에 이 값은 진짜 값보다 위로 떠 있습니다.';
            },
            '#fb-win': ({ value }) => String(value) === '0'
                ? '측정 윈도우를 <strong>전체 이력</strong>으로 바꿨습니다. 1세대의 균등 배분 500건이 윈도우에 들어오므로 성향점수 0인 광고가 사라집니다. ' +
                  '대신 노출 500건짜리 광고의 가중치가 234,500건짜리의 469배가 되어, IPS 값이 오히려 진짜 값 아래로 끌려갑니다(글의 설정에서 1.880%). ' +
                  '성향점수를 <strong>사후 관측된 노출 비율</strong>로 채우면 생기는 일입니다.'
                : '측정 윈도우를 <strong>최근 7세대</strong>로 바꿨습니다. 실무 학습이 쓰는 윈도우입니다. 고정된 뒤라면 이 윈도우에는 밀려난 광고의 줄이 아예 없습니다 — ' +
                  '그래서 성향점수가 0이 되고, IPS 가 고칠 수 있는 폭이 거의 사라집니다.',
            '#fb-ads': ({ value }) => '광고 수를 <strong>' + value + '개</strong>로 바꿔 시뮬레이션을 처음부터 다시 시작했습니다. ' +
                (String(value) === '12'
                    ? '노출 자리는 그대로인데 후보만 늘었으니, 자리 밖으로 밀리는 광고가 더 많아집니다.'
                    : '<code>9931</code>~<code>9938</code> — 글의 시뮬레이션과 같은 구성입니다.'),
            '#fb-seed': ({ value }) => '시드를 <strong>' + value + '</strong>로 바꿔 시뮬레이션을 처음부터 다시 시작했습니다. ' +
                '시드 하나는 운 한 번입니다. 글에서 시드 100개를 돌려 보니 진짜 1위가 2세대에 밀려난 시드가 12개, ' +
                '그중 40세대까지 못 돌아온 시드가 6개였습니다. <strong>37</strong>이 글이 쓰는 시드입니다.',
            '#fb-step': () => '한 세대를 돌렸습니다. 이 세대의 배분은 <strong>어제까지</strong> 쌓인 로그로만 정했고, 방금 나온 클릭은 <strong>내일</strong> 배분에 쓰입니다. ' +
                '오른쪽 막대에서 "언 값"이라고 붙은 줄을 봅니다 — 이번 세대에 노출이 0건이라 추정값이 한 칸도 안 움직인 광고입니다.',
            '#fb-auto': ({ el }) => el.textContent.indexOf('멈춤') > -1
                ? '30세대를 이어서 돌립니다. 왼쪽 띠 그래프에서 <strong>모양이 더 이상 바뀌지 않는 지점</strong>을 찾아봅니다. 기본값에서는 3세대입니다.'
                : '자동 진행을 멈췄습니다. 지금 상태에서 컨트롤을 바꾸면 <strong>다음 세대부터</strong> 적용됩니다. 순위가 고정된 뒤에 탐색을 켜서 풀리는지 보는 실험도 할 수 있습니다.',
            '#fb-reset': () => '같은 시드로 시뮬레이션을 처음부터 다시 시작했습니다. 난수열이 같으니 설정만 바꿔 돌리면 <strong>처방의 차이만</strong> 남습니다.',
            '[data-preset="base"]': () => '<strong>기본</strong> — 탐색 0%. 순위가 배분의 전부입니다. 끝까지 돌리면 노출 집합이 3세대에 고정되고, ' +
                '진짜 1위 <code>9931</code>의 40세대 누적 노출이 500건에서 멈춥니다. 누적 클릭 17,350건으로 오라클(18,831건)보다 7.9% 적습니다.',
            '[data-preset="eps"]': () => '<strong>ε 탐색 5%</strong> — 20,000건 중 1,000건을 여덟에 125건씩 나눠 줍니다. 노출 집합이 아예 고정되지 않지만, ' +
                '한 세대에 주는 표본이 작아 <code>9931</code> 복귀에 8세대가 걸립니다. 40세대 클릭 18,541건.',
            '[data-preset="prior"]': () => '<strong>낙관 초기값 3.5%</strong> — 노출은 여전히 넷만 받지만 그 넷의 구성이 계속 바뀝니다. ' +
                '노출을 받은 광고의 추정값이 진짜 값으로 내려오면서 아직 덜 본 광고가 위로 올라오기 때문입니다. 40세대 클릭 18,546건.',
            '[data-preset="slot"]': () => '<strong>강제 슬롯 8%</strong> — 1,600건을 0건 광고에게만 줍니다(넷이면 400건씩). 복귀는 3세대로 가장 빠르지만 ' +
                '40세대 클릭은 18,515건으로 셋 중 가장 낮습니다. 이 처방이 사는 것은 매출이 아니라 측정의 정확도입니다 — IPS 를 켜서 확인해 봅니다.'
        },
        tour: [
            {
                el: '#fb-step',
                title: '한 세대 = 하루',
                body: '이 버튼을 한 번 누르면 하루가 갑니다. 배분을 정하고, 노출을 뿌리고, 클릭 로그를 쌓고, 그 로그로 내일 배분을 정합니다. ' +
                    '먼저 <strong>한 세대 진행</strong>을 눌러 첫날을 봅니다.',
                waitFor: 'click'
            },
            {
                el: '.fb-charts .fb-card:nth-child(2)',
                title: '첫날은 모두 500건씩',
                body: '왼쪽 파란 막대가 <strong>진짜 CTR</strong>, 가운데가 시스템이 믿는 <strong>추정 CTR</strong>입니다. ' +
                    '500건이라는 작은 표본에서 나온 값이라 두 순서가 어긋나 있습니다. 이 어긋난 순서가 내일 노출을 정합니다.'
            },
            {
                el: '#fb-auto',
                title: '고리를 끝까지 돌린다',
                body: '<strong>30세대 자동</strong>을 눌러 봅니다. 왼쪽 띠 그래프에서 모양이 더 이상 바뀌지 않는 지점이 고정된 순간입니다.',
                waitFor: 'click'
            },
            {
                el: '.fb-metrics',
                title: '고정을 숫자로',
                body: '"고정"은 노출을 받는 광고 집합이 마지막으로 바뀐 세대입니다. "누적 지니계수"는 쏠린 정도인데, ' +
                    '값이 높은 것보다 <strong>변화가 멈춘 것</strong>이 신호입니다. 맨 오른쪽은 진짜 CTR 을 알고 배분했을 때와의 클릭 차이입니다.'
            },
            {
                el: '#fb-eps',
                title: '고정된 순위를 풀어 보기',
                body: '탐색 예산 ε 를 <strong>5%</strong> 쯤으로 올려 봅니다. 다음 세대부터 적용됩니다. 계속 돌리면 갇혀 있던 광고가 돌아옵니다.',
                waitFor: 'input'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '조작할 때마다 "지금 일어난 일"이 여기 표시됩니다. IPS 재가중을 켜고 측정 윈도우를 바꿔 보는 실험도 해 봅니다.'
            }
        ]
    },

// js/demo-edu-content.js 의 window.DEMO_EDU 안에 그대로 끼워 넣는 조각.
// 'log-hops' 엔트리 앞이나 뒤 어디든 좋다(마지막에 넣으면 앞 엔트리 뒤에 쉼표를 붙일 것).
//
//   analogy   : 카드/허브용 한 줄 — 비유가 아니라 이 데모가 남기는 통찰 한 줄
//   anchor    : 해설 패널이 들어갈 자리(.uq-explain-host 는 비어 있으면 CSS 가 접는다)
//   embedKeep : ?embed=1 에서 남길 main 직계 자식
//   embedHide : 임베드에서 더 접을 것 — 프리셋 줄과 컨트롤 머리말은 본문 안에서 자리만 먹는다
//   explain   : 컨트롤 셀렉터별 해설. 표의 현재 값을 그대로 읽어 말한다
//   tour      : 5스텝

    // ==========================================
    // 증분 4분면 (중급)
    // ==========================================
    'uplift-quadrant': {
        analogy: '리포트 전환이 가장 큰 계획과 매출을 가장 많이 늘린 계획은 같지 않다',
        anchor: '.uq-explain-host',
        embedKeep: ['.uq-controls', '.uq-explain-host', '.uq-metrics', '.uq-charts'],
        embedHide: ['.uq-presets', '.uq-controls-head span'],
        explain: {
            '#uq-per': ({ value, prev }) => {
                const g = (id) => (document.getElementById(id) || {}).textContent || '—';
                return `설득 가능을 <strong>${prev}% → ${value}%</strong>로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                    `광고비가 값을 하는 부류는 이 하나뿐입니다. 전체 증분이 <strong>${g('uq-cvr-lift')}</strong>, ` +
                    `전원에게 광고했을 때 증분 전환이 <strong>${g('uq-inc-total')}</strong>이 됐습니다. ` +
                    `이들은 pCVR이 낮은 편이라 왼쪽 그림에서 <strong>가로선 위, 세로선 왼쪽</strong>에 많이 앉습니다 — ` +
                    `pCVR 순으로 고르면 그 자리가 전부 빠집니다.`;
            },
            '#uq-sure': ({ value, prev }) => {
                const g = (id) => (document.getElementById(id) || {}).textContent || '—';
                return `확실 구매를 <strong>${prev}% → ${value}%</strong>로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                    `광고를 안 봐도 사는 사람이라 pCVR은 가장 높고 증분은 0입니다. ` +
                    `지금 pCVR 순으로 고르면 증분 전환이 <strong>${g('uq-p-inc')}</strong>, 증분 CPA가 <strong>${g('uq-p-icpa')}</strong>입니다. ` +
                    `올릴수록 pCVR 순의 자리를 이들이 채웁니다 — 리포트 전환은 커지고 매출은 그대로입니다.`;
            },
            '#uq-dog': ({ value, prev }) => {
                const g = (id) => (document.getElementById(id) || {}).textContent || '—';
                return `청개구리를 <strong>${prev}% → ${value}%</strong>로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                    `보여 주면 오히려 안 사는 사람이라 증분이 음수입니다. ` +
                    `전원에게 광고했을 때 증분 전환이 <strong>${g('uq-inc-total')}</strong>으로 바뀌었습니다. ` +
                    `오른쪽 Qini 곡선의 최고점이 ${value > prev ? '왼쪽으로 옵니다' : '오른쪽으로 갑니다'} — ` +
                    `그 점 뒤는 광고를 더 할수록 매출이 주는 구간입니다.`;
            },
            '#uq-budget': ({ value, prev }) => {
                const g = (id) => (document.getElementById(id) || {}).textContent || '—';
                return `예산을 상위 <strong>${prev}% → ${value}%</strong>로 바꿨습니다. 지금 광고가 닿는 사람은 ${g('uq-spend')}입니다. ` +
                    `같은 돈으로 pCVR 순은 증분 <strong>${g('uq-p-inc')}</strong>, uplift 순은 <strong>${g('uq-u-inc')}</strong>을 만듭니다. ` +
                    (Number(value) >= 100
                        ? `100%까지 밀었더니 두 곡선이 한 점에서 만납니다. 전원에게 광고하면 순서를 아무리 잘 매겨도 결과가 같습니다.`
                        : `100%까지 밀면 두 곡선이 한 점에서 만납니다 — 증분 모델의 값은 "어디서 멈출까"와 짝일 때만 생깁니다.`);
            },
            '#uq-mode-pcvr': () => {
                const g = (id) => (document.getElementById(id) || {}).textContent || '—';
                return `고르는 기준을 <strong>pCVR 순</strong>으로 바꿨습니다. 왼쪽 그림에서 <strong>세로선 오른쪽</strong>이 전부 진해집니다. ` +
                    `오른쪽 아래 칸(확실 구매)까지 같이 딸려 옵니다. ` +
                    `리포트 전환 <strong>${g('uq-p-report')}</strong>에 겉보기 CPA <strong>${g('uq-p-cpa')}</strong> — 여기까지는 좋아 보입니다. ` +
                    `그런데 증분은 <strong>${g('uq-p-inc')}</strong>, 증분 CPA는 <strong>${g('uq-p-icpa')}</strong>입니다.`;
            },
            '#uq-mode-uplift': () => {
                const g = (id) => (document.getElementById(id) || {}).textContent || '—';
                return `고르는 기준을 <strong>uplift 순</strong>으로 바꿨습니다. 이번에는 <strong>가로선 위쪽</strong>이 진해지고 오른쪽 아래 칸이 전부 빠집니다. ` +
                    `리포트 전환은 <strong>${g('uq-u-report')}</strong>으로 줄었는데 증분은 <strong>${g('uq-u-inc')}</strong>, ` +
                    `증분 CPA는 <strong>${g('uq-u-icpa')}</strong>입니다. 리포트가 나빠진 계획이 매출은 더 늘렸습니다.`;
            },
            '.uq-preset-btn': ({ el }) => {
                const g = (id) => (document.getElementById(id) || {}).textContent || '—';
                return `<strong>${el.textContent.trim()}</strong>로 바꿨습니다. ` +
                    `노출군 CVR ${g('uq-cvr-t')}, 대조군 CVR ${g('uq-cvr-c')}, 증분 ${g('uq-cvr-lift')}입니다. ` +
                    `지금 예산에서 pCVR 순 증분 <strong>${g('uq-p-inc')}</strong> 대 uplift 순 증분 <strong>${g('uq-u-inc')}</strong>. ` +
                    `${g('uq-mix')}`;
            }
        },
        tour: [
            {
                el: '#uq-card-scatter',
                title: '네 부류가 어디에 앉아 있나',
                body: '가로가 pCVR(광고를 봤을 때 살 확률), 세로가 uplift(광고가 늘린 확률)입니다. ' +
                    '<strong>오른쪽 아래</strong>가 확실 구매입니다 — pCVR은 가장 높은데 광고가 늘린 것은 0입니다. ' +
                    '<strong>왼쪽 위</strong>에는 pCVR이 낮은데 증분은 있는 사람이 앉아 있습니다.'
            },
            {
                el: '#uq-mode-pcvr',
                title: '기준을 바꿔 봅니다',
                body: '<strong>pCVR 순</strong>을 눌러 봅니다. 진해지는 점 무리가 전부 옮겨 갑니다. ' +
                    '세로선 오른쪽을 전부 사게 되고, 오른쪽 아래 칸이 같이 딸려 옵니다.',
                waitFor: 'click'
            },
            {
                el: '.uq-compare',
                title: '두 줄을 나란히 읽기',
                body: '같은 사람 수, 같은 광고비입니다. <strong>리포트 전환</strong>은 pCVR 순이 큽니다. ' +
                    '<strong>증분 전환</strong>은 uplift 순이 큽니다. 어느 칸을 보느냐에 따라 예산이 달라집니다.'
            },
            {
                el: '#uq-budget',
                title: '예산을 끝까지 밀어 보기',
                body: '타겟팅 예산을 100%까지 밀어 봅니다. 오른쪽 두 곡선이 한 점에서 만납니다 — ' +
                    '전원에게 광고하면 순서를 아무리 잘 매겨도 결과가 같습니다.',
                waitFor: 'input'
            },
            {
                el: '#uq-card-qini',
                title: 'Qini 곡선과 멈출 자리',
                body: '위에서부터 잘라 가며 더한 증분입니다. 파란 곡선의 <strong>최고점</strong>이 광고를 멈출 자리입니다. ' +
                    '그 오른쪽은 광고를 더 할수록 증분이 줄어듭니다. 이제 자유롭게 돌려 봅니다.'
            }
        ]
    },

// ==========================================
    // 신호 소실 계단 (중급)
    // js/demo-edu-content.js 의 window.DEMO_EDU 에 이 엔트리 하나를 그대로 넣는다.
    // 마지막 엔트리 뒤에 붙일 때는 앞 엔트리의 닫는 중괄호 뒤 쉼표를 확인할 것.
    // ==========================================
    'signal-loss': {
        analogy: '식별자가 빠지면 피처보다 라벨이 먼저 빠진다 — 타겟팅 계기는 그대로인데 나머지 셋이 같이 내려간다',
        anchor: '.sl-stage',
        embedKeep: ['.sl-stage', '.sl-panels'],
        // 임베드에서는 스위치·계기·판정과 전환 분해 판 하나만 남긴다.
        // 스위치 설명줄과 각주는 글 본문이 이미 말하고 있으므로 접는다(높이 200px쯤 절약).
        embedHide: [
            '.sl-hero', '.demo-prereq', '.demo-intro', '.demo-steps', '.sl-brief',
            '.sl-switches-head p', '.sl-switch-note', '.sl-gauge-foot',
            '.sl-card-spread', '.sl-card-freq', '#sl-conv-note',
            '.demo-tldr', '.demo-practice', '.demo-next'
        ],
        explain: {
            // 스위치는 <button role="switch"> 다. 데모 JS 의 핸들러가 버튼에 붙어 있어서
            // document 로 올라오기 전에 aria-checked 가 이미 새 값으로 바뀌어 있다.
            '#sl-sw-cookie': ({ el }) => el.getAttribute('aria-checked') === 'false'
                ? '<strong>3rd-party 쿠키</strong>를 내렸습니다. 웹 780만 노출에 크로스 사이트 신호가 안 붙고, ' +
                  '광고주 픽셀로 잇던 전환 780건이 아예 안 들어옵니다. 열린 RTB AUC 가 0.040 내려갔는데 ' +
                  '담장 안은 0.007 뿐입니다 — 담장 안이 쓰던 신호는 남에게서 산 것이 아니라 우리 것이기 때문입니다. ' +
                  '계기 3, 4 는 그대로인 것도 봅니다. <strong>피처가 준 것이지 학습이 멈춘 것이 아닙니다.</strong>'
                : '쿠키를 다시 올렸습니다. 웹 780만 노출과 픽셀 경유 전환 780건이 돌아왔습니다.',

            '#sl-sw-idfa': ({ el }) => el.getAttribute('aria-checked') === 'false'
                ? '<strong>IDFA</strong>를 내렸습니다. iOS 앱 940건과 MMP 앱 270건이 포스트백으로 바뀌어 ' +
                  '사람이 붙지 않습니다. 그중 44.1% 는 값 없이 건수만 옵니다 — 글 3절의 940건 중 415건이 그것입니다. ' +
                  '계기 2 보다 계기 3 이 더 크게 떨어지는 것을 봅니다. 집계 한 줄은 개인 한 줄의 11분의 1 값이라서 그렇습니다.'
                : 'IDFA 를 다시 올렸습니다. iOS 940건이 다시 줄 단위로 사람에 붙습니다.',

            '#sl-sw-label': ({ el }) => el.getAttribute('aria-checked') === 'false'
                ? '<strong>이 데모의 핵심 장면입니다.</strong> 유저 단위 전환 라벨을 내리자 계기 2, 3, 4 가 한꺼번에 내려갔는데 ' +
                  '계기 1(타겟팅)은 100.0% 그대로입니다. 라벨이 없어진 것이 아니라 <strong>모양이 바뀐 것</strong>입니다. ' +
                  '학습 데이터의 한 줄이 사람에서 버킷으로 바뀝니다. 집계 라벨도 계수의 평균은 참값과 맞습니다. ' +
                  '틀어지는 것은 흔들림이고, 그 값이 3.3배입니다. 되돌리려면 데이터가 3.3의 제곱, 곧 11배 필요합니다.'
                : '전환 라벨을 다시 올렸습니다. 유효 표본이 원래대로 돌아옵니다. ' +
                  '스위치 하나로 계기 셋이 같이 움직인 자리가 여기입니다.',

            '#sl-sw-freq': ({ el }) => el.getAttribute('aria-checked') === 'false'
                ? '<strong>크로스 앱 빈도 제어</strong>를 내렸습니다. 계기 2, 3 은 꿈쩍도 안 하는데 아래 3층 판이 바뀌었습니다. ' +
                  '같은 사람인지 모르면 몇 번 봤는지도 셀 수 없어서 상한 5회를 못 겁니다. ' +
                  'iOS 노출 420만 중 47.6% 가 이미 다섯 번 이상 본 사람에게 갑니다. ' +
                  '이 층은 대체 신호로 못 메웁니다 — 판정이 되거나 안 되거나 둘 중 하나입니다.'
                : '빈도 제어를 다시 올렸습니다. 상한 5회를 걸어 초과분 1,998,000건을 새 사람에게 돌립니다.',

            '#sl-sw-noise': ({ el }) => el.getAttribute('aria-checked') === 'false'
                ? '<strong>노이즈</strong>가 붙었습니다. 라플라스 스케일 b=20 이라 버킷마다 평균 20건씩 어긋나고, ' +
                  '표준편차는 28.3건입니다. 노이즈는 <strong>버킷의 크기와 무관하게 같은 크기로</strong> 붙습니다. ' +
                  '전환 40건 버킷에도 28.3, 4,000건 버킷에도 28.3 입니다. 그래서 상대 오차가 100배 차이 납니다. ' +
                  '거기에 50건 미만인 버킷은 지워집니다. 지워진 버킷은 0 이 아니라 결측입니다.'
                : '노이즈를 껐습니다. 리포트가 원본 그대로 옵니다. 억제로 지워진 버킷도 돌아왔습니다.',

            '#sl-conv-level': ({ value, prev }) => {
                const L = [10, 40, 120, 400, 1200, 4000];
                const SD = [282.8, 70.7, 23.6, 7.1, 2.4, 0.7];
                const SUP = [93.6, 69.5, 1.6, 0.0, 0.0, 0.0];
                const WK = [106.9, 26.6, 8.9, 2.7, 0.9, 0.3];
                const i = +value, p = +prev;
                const fmt = n => n.toLocaleString('en-US');
                return '광고 규모를 <strong>' + fmt(L[p]) + '건 → ' + fmt(L[i]) + '건</strong>으로 바꿨습니다. ' +
                    '노이즈가 만드는 상대 오차는 ' + SD[i].toFixed(1) + '% 이고, 이 버킷이 지워지는 날은 ' +
                    SUP[i].toFixed(1) + '% 입니다. 7일을 합산하면 ' + WK[i].toFixed(1) + '% 로 내려갑니다. ' +
                    '신호는 7배가 되는데 노이즈는 제곱근 7배만 커지기 때문입니다. ' +
                    (L[i] <= 40
                        ? '이 규모에서는 5% 차이가 ' + (L[i] * 0.05).toFixed(0) + '건이라 노이즈에 완전히 묻힙니다. ' +
                          '<strong>최적화가 느려지는 것이 아니라 멈춥니다.</strong>'
                        : '이 규모에서는 5% 차이가 ' + fmt(Math.round(L[i] * 0.05)) + '건이라 노이즈 위로 올라옵니다.');
            },

            '[data-preset="11111"]': () =>
                '<strong>전부 켬</strong>. 전환 4,060건이 모두 줄 단위로 사람에 붙는 상태입니다. ' +
                '여기가 기준선입니다. 스위치를 위에서부터 하나씩 내리며 어느 계기가 먼저 움직이는지 봅니다.',

            '[data-preset="01111"]': () =>
                '<strong>웹 서드파티 차단</strong>. 계기 1 이 35.0% 로 떨어지고 계기 2 는 80.8% 입니다. ' +
                '그런데 계기 4(흔들림 폭)는 15.8% 그대로입니다. 라벨이 살아 있으면 지표는 안 흔들립니다.',

            '[data-preset="10101"]': () =>
                '<strong>iOS SKAN 경로</strong>. IDFA 와 빈도 제어만 내린 상태입니다. ' +
                'iOS 940건과 MMP 270건이 집계로 바뀌어 계기 3 이 72.9% 로 내려갔습니다. ' +
                '웹 2,850건은 아직 사람에 붙습니다. 실무에서 SKAN 라벨로 모델 전체를 학습하지 않는 이유가 이 그림입니다 — ' +
                '개인 라벨로 본체를 학습하고 집계는 캠페인 단위 보정에만 씁니다.',

            '[data-preset="00111"]': () =>
                '<strong>담장 안 로그인 지면</strong>. 크로스 신호는 0인데 계기 4 는 15.8% 그대로입니다. ' +
                '라벨이 살아 있기 때문입니다. 담장 안 AUC 는 0.761 로 0.010 만 내려갔고 열린 RTB 는 0.706 입니다. ' +
                '다만 "담장 안은 안전하다"는 층마다 다릅니다. 전환의 37.5% 는 담장 밖에서 끝나기 때문입니다.',

            '[data-preset="00000"]': () =>
                '<strong>집계 API 경로</strong>. 다섯을 다 내렸습니다. 값이 오는 전환은 14.0%, ' +
                '유효 표본은 93줄로 기준의 2.3% 입니다. 이 상태에서는 지표로 성과를 판정할 수 없습니다. ' +
                '남는 길은 무작위 실험입니다 — 지역이나 시간으로 나눠 광고를 껐다 켜면 식별자가 없어도 성립하기 때문입니다.'
        },
        tour: [
            {
                el: '.sl-switches',
                title: '스위치 다섯',
                body: '위에서부터 3rd-party 쿠키, IDFA, 유저 단위 전환 라벨, 크로스 앱 빈도 제어, 노이즈 없는 집계입니다. ' +
                    '내린 스위치는 점선 테두리가 되고 상태 글자가 같이 바뀝니다.'
            },
            {
                el: '#sl-sw-label',
                title: '세 번째를 내려 봅니다',
                body: '<strong>유저 단위 전환 라벨</strong>을 눌러 봅니다. 무엇이 먼저 빠지는지가 여기서 드러납니다.',
                waitFor: 'click'
            },
            {
                el: '.sl-gauges',
                title: '계기 셋이 같이 내려갔다',
                body: '계기 2, 3, 4 가 한꺼번에 내려갔는데 계기 1(타겟 가능 유저 비율)은 100.0% 그대로입니다. ' +
                    '<strong>타겟팅보다 라벨이 먼저 빠집니다.</strong> 피처가 빠지면 성능이 조금 내려가지만, ' +
                    '라벨이 바뀌면 학습 코드가 읽는 단위 자체가 달라집니다.'
            },
            {
                el: '#sl-conv-card',
                title: '전환 4,060건의 모양',
                body: '같은 4,060건이 다섯 가지로 나뉩니다. 개인 라벨, 집계로 값이 오는 것, 건수만 오는 것, 버킷째 지워진 것, 아예 못 보는 것입니다. ' +
                    '건수와 비율은 막대 아래 표에 그대로 있습니다.'
            },
            {
                el: '#sl-conv-level',
                title: '광고 규모를 밀어 봅니다',
                body: '슬라이더를 <strong>4,000건</strong> 쪽으로 밀어 봅니다. 같은 노이즈인데 흔들림 폭이 70.7%에서 0.7%로 내려갑니다.',
                waitFor: 'input'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '스위치를 누르거나 슬라이더를 움직일 때마다 "지금 일어난 일"이 여기에 표시됩니다. 자유롭게 돌려 봅니다.'
            }
        ]
    },

// js/demo-edu-content.js 의 window.DEMO_EDU 에 넣을 'api-contract' 엔트리.
// 'log-hops' 엔트리 뒤에 쉼표로 이어 붙이면 된다. (이 파일 자체는 조각이다)
//
// 숫자는 js/api-contract-demo.js 가 그린 결과를 그대로 읽어 쓴다. 판정 박스
// (#ac-verdict)의 data-* 에 담겨 있다 — acSent · acRows · acDup · acBlocked ·
// acInflate · acSuccess · acUnresolved · acCpa · acConc · acTimeout ·
// acRounds · acSecret · acSecretFlag. 해설에서 계산을 다시 하지 않는 이유는
// 그림·계기·해설이 서로 다른 숫자를 말하는 사고를 막으려는 것이다.
//
// acSent · acRows · acBlocked · acUnresolved · acCpa 는 자릿점이 붙어 온다
// (그대로 화면에 박는 값). 크기를 비교하는 acDup · acRounds · acConc 는
// 숫자만 오므로 + 를 붙여 읽는다.
//
// 조사(을/를 · 이/가 · 로/으로)를 변수 뒤에 붙이지 않는다. 인증 이름이
// "HMAC 서명"·"JWT (사용자 토큰)"처럼 끝 글자가 달라 한쪽이 반드시 틀린다.
// 그래서 변수는 문장 끝에 두고 "입니다"로 받는다.

    // ==========================================
    // API 계약 실험실 (입문)
    // ==========================================
    'api-contract': {
        analogy: '문서에 적힌 것은 주소와 필드뿐이다 — 리포트를 틀어지게 하는 넷은 전부 문서에 없는 칸에서 정해진다',
        anchor: '.ac-controls',
        // main 의 자식은 .ac-hero 와 .ac-page 둘뿐이고 나머지는 전부 .ac-page
        // 안에 있다. 그래서 embedKeep 만으로는 아무것도 안 접힌다 —
        // .ac-page 를 남긴 다음 embedHide 가 안쪽을 접는다.
        embedKeep: ['.ac-controls', '.ac-stage', '.ac-verdict'],
        embedHide: [
            '.demo-prereq', '.demo-intro', '.demo-steps', '.ac-setup',
            '.demo-tldr', '.demo-practice', '.demo-next'
        ],
        explain: {
            // 체크박스 input 에 직접 걸면 해설이 안 나온다(demo-edu.js 가 click 에서
            // input 을 걸러내고, input 이벤트 쪽은 checkbox 의 value 가 늘 "on" 이라
            // 값이 안 바뀐 것으로 본다). log-hops 와 같은 이유로 감싸는 label 에
            // 걸고, 라벨을 눌렀을 때 두 번 오는 것은 dataset 로 막는다.
            '#ac-idem-label': ({ el }) => {
                const on = document.getElementById('ac-idem').checked ? '1' : '0';
                if (el.dataset.eduSaid === on) return '';
                el.dataset.eduSaid = on;
                const d = document.getElementById('ac-verdict').dataset;
                return on === '0'
                    ? `멱등키를 껐습니다. <strong>요청 수는 ${d.acSent}건 그대로</strong>인데 ` +
                      `전환 테이블이 <strong>${d.acRows}줄(+${d.acInflate})</strong>이 됐습니다. ` +
                      `진짜 CPA 5,000원이 리포트에는 <strong>${d.acCpa}원</strong>으로 뜹니다. ` +
                      `달라진 것은 기록뿐입니다 — 중복 ${d.acDup}건은 전부 성공 응답을 받았으니 에러 로그에 한 줄도 안 남습니다.`
                    : `멱등키를 켰습니다. 같은 키로 온 ${d.acBlocked}건은 새로 처리하지 않고 ` +
                      `<strong>저장해 둔 201 을 그대로</strong> 받습니다. 전환 테이블이 ${d.acRows}줄로 돌아왔습니다. ` +
                      `요청 수 ${d.acSent}건은 그대로입니다 — 멱등키는 재시도를 줄이는 장치가 아니라 그 값을 지우는 장치입니다.`;
            },
            // 라디오도 같은 이유로 감싸는 fieldset 에 건다.
            '.ac-dir-row': ({ el }) => {
                const picked = document.querySelector('input[name="ac-dir"]:checked');
                if (!picked || el.dataset.eduSaid === picked.value) return '';
                el.dataset.eduSaid = picked.value;
                const d = document.getElementById('ac-verdict').dataset;
                const sel = document.getElementById('ac-auth');
                const name = sel.options[sel.selectedIndex].text;
                return picked.value === 'c2s'
                    ? `부르는 쪽을 <strong>사용자 기기</strong>로 바꿨습니다. 지금 고른 인증은 ${name} 입니다. ` +
                      (d.acSecret === '1'
                          ? `부르는 쪽에 비밀이 있어야 하니 시크릿 계기는 <strong>${d.acSecretFlag}</strong> 입니다. ` +
                            `앱에 넣은 문자열은 앱을 받은 사람 모두가 갖고, 이미 배포된 값은 회수할 방법이 없습니다.`
                          : `앱에 둘 비밀이 없으니 시크릿 계기는 <strong>${d.acSecretFlag}</strong> 입니다. 이 방향에서 남는 답이 이것입니다.`) +
                      ` 값도 같이 못 믿게 됩니다 — 전환 금액은 앱이 보낸 것을 쓰지 않고 우리 주문 테이블에서 다시 읽습니다.`
                    : `부르는 쪽을 <strong>우리, 상대 서버</strong>로 되돌렸습니다. 비밀을 둘 자리가 생겼습니다. ` +
                      `지금 고른 인증은 ${name} 이고, 시크릿 계기는 <strong>${d.acSecretFlag}</strong> 입니다. ` +
                      `자격증명이 새도 한쪽에서 갈아 끼우면 끝나는 것이 이 방향의 차이입니다.`;
            },
            '#ac-auth': ({ value, prev }) => {
                const NAME = {
                    hmac: 'HMAC 서명', key: 'API key', oauth: 'OAuth2 client credentials',
                    jwt: 'JWT (사용자 토큰)', mtls: 'mTLS'
                };
                const PROVES = {
                    hmac: '본문과 시각을 비밀키로 해시해 헤더에 붙입니다. 본문을 한 글자 고쳐도 걸리지만, 같은 요청을 그대로 다시 보내는 것은 못 막습니다.',
                    key: '이 키를 가진 쪽이라는 것만 증명합니다. 본문 위변조도 재전송도 못 막습니다 — 다섯 중 가장 단순하고 가장 약합니다.',
                    oauth: '서비스 신원을 증명하고 토큰을 받아 씁니다. 토큰이 새도 만료까지만 유효합니다. 대신 발급 호출 한 번이 예산에 더 붙습니다.',
                    jwt: '발급자가 서명했다는 것을 증명합니다. 만료 전 회수와 탈취는 못 막습니다.',
                    mtls: '양쪽이 서로의 인증서를 확인합니다. 인증서가 새면 교체로 끝나지만, 본문 내용이 옳은지는 못 봅니다.'
                };
                const d = document.getElementById('ac-verdict').dataset;
                const dir = document.querySelector('input[name="ac-dir"]:checked').value;
                let tail = `지금은 ${dir === 'c2s' ? 'client → server' : 'server → server'} 방향이라 ` +
                    `시크릿 계기가 <strong>${d.acSecretFlag}</strong>입니다.`;
                if (value === 'hmac') tail += ' 시계도 같이 봅니다 — 우리 서버 시각이 6분 어긋나면 코드가 멀쩡해도 전량 401 입니다.';
                if (value === 'key' && dir === 's2s') tail += ' 두 키를 동시에 인정하는 기간을 두고 갈아 끼웁니다.';
                return `인증 방식을 바꿨습니다 — <strong>${NAME[prev] || prev} → ${NAME[value] || value}</strong>. ` +
                    `${PROVES[value]} ${tail}`;
            },
            '#ac-loss': ({ value, prev }) => {
                const d = document.getElementById('ac-verdict').dataset;
                const step2 = (+value * 10 / 9).toFixed(1), step3 = (+value * 4 / 3).toFixed(1);
                return `응답 유실률을 <strong>${prev}% → ${value}%</strong>로 ` +
                    (+value > +prev ? '올렸' : '내렸') + '습니다. ' +
                    `회차 계단이 <strong>${(+value).toFixed(1)}% → ${step2}% → ${step3}%</strong>로 다시 잡히고 ` +
                    `요청 합계가 ${d.acSent}건이 됐습니다. ` +
                    (+d.acDup > 0
                        ? `전환 테이블은 ${d.acRows}줄(+${d.acInflate})입니다. 유실은 <strong>돌아오는 응답</strong>에서만 났는데 늘어나는 것은 기록입니다.`
                        : `전환 테이블은 ${d.acRows}줄 그대로입니다. 늘어난 것은 요청 수뿐이고, 멱등키가 그 차이를 먹었습니다.`);
            },
            '#ac-retry': ({ value, prev }) => {
                const d = document.getElementById('ac-verdict').dataset;
                let body;
                if (+value === 0) {
                    body = `중복은 0이 되지만 성공률이 <strong>${d.acSuccess}%</strong>로 떨어집니다. ` +
                        `미확인 ${d.acUnresolved}건은 서버가 기록했는지 아닌지 보낸 쪽이 모르는 건입니다. ` +
                        `안 보내면 유실, 보내면 중복 — 끄는 쪽도 답이 아닙니다.`;
                } else if (+d.acRounds < +value + 1) {
                    body = `표에는 ${d.acRounds}회차까지만 나옵니다. 4회차에 남은 건이 전부 도착한다고 뒀으니(설정 설명) ` +
                        `그 위로 올려도 달라지는 것이 없습니다. 재시도 횟수는 유실이 남아 있을 때만 값을 냅니다.`;
                } else {
                    body = `성공률 <strong>${d.acSuccess}%</strong>, 요청 ${d.acSent}건입니다. ` +
                        `재시도는 성공률을 사고 중복을 지불합니다.`;
                }
                if (+value >= 3) {
                    body += ` 실제로는 여기에 <strong>지터</strong>를 같이 넣습니다. 같은 순간에 끊긴 500건이 ` +
                        `지수 백오프만으로 다시 몰리면 성공 180건, 100ms 윈도우 최대 부하 500건입니다. ` +
                        `full jitter 를 넣으면 성공 <strong>472건</strong>, 최대 부하 <strong>92건</strong>이 됩니다.`;
                }
                return `재시도를 <strong>${prev}회 → ${value}회</strong>로 바꿨습니다. ${body}`;
            },
            '#ac-timeout': ({ value, prev }) => {
                const MS = [400, 800, 1500, 3000];
                const d = document.getElementById('ac-verdict').dataset;
                const now = MS[+value], was = MS[+prev], conc = +d.acConc;
                return `하위 호출 타임아웃 상한을 <strong>${was.toLocaleString('en-US')}ms → ` +
                    `${now.toLocaleString('en-US')}ms</strong>로 바꿨습니다. ` +
                    `초당 100번을 부르니 동시에 물리는 커넥션이 <strong>${conc}개</strong>입니다. ` +
                    (conc > 200
                        ? `풀 200개를 넘겼습니다. 상대는 죽지 않았고 느려졌을 뿐인데 우리 서비스가 멈춥니다 — ` +
                          `타임아웃은 상대를 위한 배려가 아니라 우리를 지키는 장치입니다.`
                        : now > 400
                            ? `풀은 아직 견디는데 상위에 약속한 400ms 를 넘었습니다. 상위가 먼저 끊고, ` +
                              `아래 호출만 아무도 안 기다리는 채로 커넥션을 뭅니다.`
                            : `400ms 예산 안입니다. 안쪽은 서명 20 + 멱등 조회 50 + 전환 테이블 200 + Kafka 100 + 여유 30 으로 쪼갭니다.`);
            },
            '#ac-reset': () =>
                '<strong>기본값</strong>으로 돌아왔습니다 — server → server, HMAC 서명, 멱등키 켬, ' +
                '유실 15%, 재시도 3회, 타임아웃 400ms. 요청은 1,180건인데 전환 테이블은 1,000줄입니다. ' +
                '글 7절 표의 그 값입니다.'
        },
        tour: [
            {
                el: '.ac-flow',
                title: '요청 한 건이 지나는 길',
                body: '왼쪽부터 <strong>보내는 쪽, 인증, 우리 수집 API, 멱등키 조회, 전환 테이블</strong> 다섯 칸입니다. ' +
                    '아래로 돌아오는 선이 응답이고, <span aria-hidden="true">×</span> 는 응답이 사라진 자리입니다. ' +
                    '점선 칸은 지금 문제가 되는 자리, 실선 굵은 칸은 지금 막아 주고 있는 자리입니다.'
            },
            {
                el: '#ac-idem-label',
                title: '멱등키를 꺼 봅니다',
                body: '<strong>멱등키 사용</strong> 칸을 눌러 꺼 봅니다. 요청 수는 하나도 안 늘어나는데 전환 테이블만 늘어납니다.',
                waitFor: 'click'
            },
            {
                el: '.ac-table',
                title: '두 열을 나란히 봅니다',
                body: '맨 오른쪽 두 열이 <strong>키 없음</strong>과 <strong>키 있음</strong>입니다. ' +
                    '보낸 건수와 유실 건수는 같은데 누적만 달라집니다. 지금 고른 설정의 열이 진하게 나옵니다.'
            },
            {
                el: '#ac-gauges',
                title: '계기 넷 중 무엇이 먼저 움직였나',
                body: '성공률은 <strong>100.0%</strong> 그대로입니다. 재시도로 응답을 다 받아 냈기 때문입니다. ' +
                    '움직인 것은 중복 계기 하나뿐이고, 리포트 CPA 가 5,000원에서 4,237원으로 내려갑니다. ' +
                    '실패로 세어지는 곳이 한 군데도 없는 사고가 이 모양입니다.'
            },
            {
                el: '.ac-dir-row',
                title: '이번에는 방향을 바꿉니다',
                body: '<strong>client → server</strong>를 눌러 봅니다. 부르는 쪽이 남의 기기가 됩니다.',
                waitFor: 'click'
            },
            {
                el: '#ac-auth',
                title: '인증 다섯을 돌려 봅니다',
                body: '<strong>API key</strong>를 골라 봅니다. 시크릿 계기가 위험으로 바뀝니다. ' +
                    '넷을 다 돌려 보면 이 방향에서 계기가 안전으로 남는 것은 <strong>사용자 토큰</strong> 하나뿐입니다. ' +
                    '무엇을 눌렀을 때 무엇이 왜 움직였는지는 위 해설 패널이 말해 줍니다.'
            }
        ]
    },

// js/demo-edu-content.js 의 window.DEMO_EDU 에 그대로 끼워 넣을 조각.
// 'log-hops' 엔트리 뒤, 객체 닫는 괄호 앞에 붙인다.
//
// 컨트롤이 라디오 두 벌 + 체크박스 다섯이라 "무엇이 켜졌나"를 라벨 하나만 보고
// 말할 수 없다. 라디오는 켜지는 쪽만 click 이 오고 꺼지는 쪽은 조용히 풀리기
// 때문이다. 그래서 클릭마다 컨트롤 전체 상태를 한 줄로 찍어 .pb-controls 의
// dataset 에 남기고, 지난 줄과 다른 자리만 말한다. 같으면 아무 말도 안 한다
// (라벨 글자를 누르면 click 이 라벨·입력 두 번 오는 것도 이 비교가 걸러 낸다).

    // ==========================================
    // 파이프라인 조립기 (심화)
    // ==========================================
    'pipeline-builder': {
        analogy: '층을 고르는 것은 취향이 아니다 — 소비자의 마감 하나가 어느 층을 반드시 세우게 만든다',
        anchor: '.pb-controls',
        embedKeep: ['.pb-controls', '.pb-strip-wrap', '.pb-gauges', '.pb-fan-wrap', '.pb-verdict-wrap'],
        embedHide: ['.pb-hero', '.demo-prereq', '.demo-intro', '.demo-steps', '.pb-setup',
            '.demo-tldr', '.demo-practice', '.demo-next'],
        explain: {
            '.pb-choices label': () => {
                const g = (id) => document.getElementById(id);
                const snap = (now) => {
                    const on = (id) => (now ? g(id).checked : g(id).defaultChecked);
                    const stores = ['pb-store-lake', 'pb-store-rt', 'pb-store-search'].filter(on);
                    return [
                        on('pb-col-sdk') ? 'sdk' : 'agent',
                        on('pb-buf') ? 'buf' : 'nobuf',
                        on('pb-proc-stream') ? 'stream' : (on('pb-proc-batch') ? 'batch' : 'both'),
                        (on('pb-buf') && on('pb-dist')) ? 'dist' : 'nodist',
                        stores.join('+') || 'none'
                    ].join('|');
                };
                const box = document.querySelector('.pb-controls');
                const cur = snap(true);
                const prev = box.dataset.eduState || snap(false);
                if (cur === prev) return '';
                box.dataset.eduState = cur;
                const p = prev.split('|'), c = cur.split('|');

                // 잡 수와 목적지 수 — 연결 수를 그 자리에서 세어 말한다
                const jobs = c[2] === 'stream' ? 4 : (c[2] === 'batch' ? 3 : 5);
                const storeCount = c[4] === 'none' ? 0 : c[4].split('+').length;
                const dests = Math.max(+document.getElementById('pb-dests').value, storeCount);

                if (c[0] !== p[0]) {
                    return c[0] === 'sdk'
                        ? '수집을 <strong>SDK 직행</strong>으로 바꿨습니다. 도달이 1,112 ms 에서 <strong>426 ms</strong> 로 줄어 ' +
                          '대시보드 마감 2,000 ms 에서 남는 예산이 888 ms 에서 1,574 ms 가 됩니다. ' +
                          '대신 버퍼를 끄면 버틸 것이 메모리 큐뿐이라 10.9분입니다.'
                        : '수집을 <strong>에이전트 tail</strong> 로 바꿨습니다. 도달이 426 ms 에서 <strong>1,112 ms</strong> 로 늘어 ' +
                          '남는 예산이 888 ms 로 줍니다. 대신 버퍼가 없어도 로컬 파일이 113시간 버팁니다.';
                }
                if (c[1] !== p[1]) {
                    return c[1] === 'buf'
                        ? 'Kafka 를 세웠습니다. 한 번 쓰고 여럿이 읽는 자리가 생겨 <strong>유통 층을 고를 수 있게</strong> 됩니다. ' +
                          '처리 잡이 멈춰도 <strong>168시간</strong>까지 offset 을 들고 있어 되감아 읽습니다.'
                        : '버퍼를 껐습니다. 읽어 갈 topic 이 없어 <strong>유통 층이 같이 잠깁니다</strong>. ' +
                          '버티는 시간이 168시간에서 <strong>' + (c[0] === 'sdk' ? '10.9분' : '113시간') + '</strong>으로 떨어집니다' +
                          (c[0] === 'sdk' ? ' — 사람이 붙는 30분보다 짧아 알아채기 전에 샙니다.' : '.');
                }
                if (c[2] !== p[2]) {
                    if (c[2] === 'stream') {
                        return '스트림만 두었습니다. 잡이 <strong>4개</strong>입니다. 대시보드는 800 ms 로 마감 안에 들지만, ' +
                            '다시 세어 덮어쓸 배치가 없어 <strong>5분 윈도우의 2,202,480건(96.6%)이 확정</strong>이 됩니다. ' +
                            '늦게 온 클릭 77,520건이 라벨에 안 붙습니다.';
                    }
                    if (c[2] === 'batch') {
                        return '배치만 두었습니다. 잡이 <strong>3개</strong>입니다. 가장 빠른 후보가 1시간 배치라 ' +
                            '대시보드가 <strong>남는 예산 888 ms 를 2,100배 넘깁니다</strong>. 어떤 설정으로도 못 맞춥니다.';
                    }
                    return '스트림과 배치를 같이 두었습니다. 정제, 조인을 한 번만 세어 잡이 <strong>5개</strong>입니다. ' +
                        '대시보드는 스트림이 받고, 라벨은 D+1 배치가 2,273,160건(99.7%)으로 다시 세어 덮어씁니다.';
                }
                if (c[3] !== p[3]) {
                    return c[3] === 'dist'
                        ? '유통 층을 세웠습니다. 연결이 <strong>' + jobs + ' × ' + dests + ' = ' + (jobs * dests) + '개</strong> 에서 ' +
                          '<strong>' + jobs + ' + ' + dests + ' = ' + (jobs + dests) + '개</strong> 로 줍니다. ' +
                          '값은 topic 왕복 200 ms 입니다 — 대시보드 예산 888 ms 의 23%입니다.'
                        : '유통 층을 껐습니다. 연결이 <strong>' + (jobs + dests) + '개에서 ' + (jobs * dests) + '개</strong>, ' +
                          '설정 자리가 ' + ((jobs + dests) * 4) + '개에서 ' + (jobs * dests * 4) + '개가 됩니다. ' +
                          '목적지를 하나 더 붙일 때 손대는 처리 잡이 0개에서 ' + jobs + '개입니다.';
                }
                if (c[4] !== p[4]) {
                    const gone = p[4].split('+').filter((s) => c[4].indexOf(s) < 0)[0];
                    const added = c[4].split('+').filter((s) => p[4].indexOf(s) < 0)[0];
                    const NAME = {
                        'pb-store-lake': ['오브젝트 + Iceberg', '학습, 정산 원천과 30일 백필이 걸린 자리입니다. 없으면 raw 하루 21.9 GB, 정제 하루 9.12 GB 를 담을 곳이 없습니다.'],
                        'pb-store-rt': ['실시간 DB', '5분 집계를 최근 5분, 지면별로 꺼내는 자리입니다. 없으면 지연을 아무리 줄여도 볼 화면이 없습니다.'],
                        'pb-store-search': ['검색엔진', 'DLQ 하루 1,800건 중 "알 수 없음" 130건의 원문을 사람이 보는 자리입니다.']
                    };
                    const hit = added || gone;
                    if (!hit || !NAME[hit]) return '';
                    // 목적지 수는 데모 쪽 change 처리가 아직 안 돌아서 슬라이더에 안 반영돼 있다.
                    // 저장소 하나가 목적지 하나이므로 여기서 같은 규칙으로 미리 센다.
                    const bumped = Math.min(8, Math.max(1, (+document.getElementById('pb-dests').value) + (added ? 1 : -1)));
                    const shown = Math.max(bumped, storeCount);
                    return (added ? '저장소를 세웠습니다: ' : '저장소를 껐습니다: ') + '<strong>' + NAME[hit][0] + '</strong>. ' +
                        NAME[hit][1] + ' 저장소는 목적지 하나이기도 해서 목적지 수가 같이 ' +
                        (added ? '늘어 ' : '줄어 ') + '<strong>' + shown + '개</strong>가 됩니다.';
                }
                return '';
            },
            '#pb-dests': ({ value, prev }) => {
                const g = (id) => document.getElementById(id);
                const jobs = g('pb-proc-stream').checked ? 4 : (g('pb-proc-batch').checked ? 3 : 5);
                const dist = g('pb-buf').checked && g('pb-dist').checked;
                const links = dist ? jobs + value : jobs * value;
                const was = dist ? jobs + prev : jobs * prev;
                return '목적지를 <strong>' + prev + '개 → ' + value + '개</strong>로 바꿨습니다. ' +
                    (dist
                        ? '유통 층이 있어 연결은 덧셈입니다 — ' + was + '개에서 <strong>' + links + '개</strong>. ' +
                          '목적지 하나가 커넥터 설정 블록 하나입니다.'
                        : '유통 층이 없어 연결은 곱셈입니다 — ' + was + '개에서 <strong>' + links + '개</strong>. ' +
                          '목적지 하나를 늘릴 때 처리 잡 ' + jobs + '개를 전부 고칩니다.');
            }
        },
        tour: [
            {
                el: '.pb-strip-wrap',
                title: '지금 세운 여섯 층',
                body: '수집에서 조회까지 왼쪽에서 오른쪽으로 놓여 있습니다. ' +
                    '<strong>점선 칸</strong>은 비어 둔 층, 굵게 두른 칸은 지금 켜 둔 유통 층입니다. ' +
                    '칸 아래 왼쪽이 대시보드 지연 계산식입니다.'
            },
            {
                el: '.pb-gauges',
                title: '계기 넷이 판정한다',
                body: '기본값에서 대시보드가 <strong>2,112 ms</strong> 입니다. 마감 2,000 ms 를 112 ms 넘겼습니다. ' +
                    '나머지 셋은 마감 안이고, 관리할 연결은 11개입니다.'
            },
            {
                el: '#pb-f-dist',
                title: '유통 층을 꺼 봅니다',
                body: '커넥터를 끄면 처리 잡이 목적지마다 직접 씁니다. ' +
                    '연결이 <strong>11개에서 30개</strong>, 설정 자리가 44개에서 120개가 됩니다.',
                waitFor: 'click'
            },
            {
                el: '.pb-fan-wrap',
                title: '덧셈이 곱셈이 됐다',
                body: '선이 잡마다 목적지 전부로 뻗습니다. 이 그림이 <strong>5 × 6</strong> 입니다. ' +
                    '목적지를 하나 더 붙일 때 손대는 처리 잡도 0개에서 5개가 됩니다.'
            },
            {
                el: '#pb-f-buf',
                title: '버퍼를 꺼 봅니다',
                body: 'Kafka 를 끄면 유통 층이 <strong>같이 잠깁니다</strong> — 읽어 갈 topic 이 없습니다. ' +
                    '버티는 시간도 168시간에서 113시간으로 떨어집니다.',
                waitFor: 'click'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '컨트롤을 움직일 때마다 "지금 일어난 일"이 여기에 뜹니다. ' +
                    '아래 판정 칸은 그 조합에서 <strong>먼저 생기는 문제</strong>부터 순서대로 적습니다. 이제 자유롭게 조립해 봅니다.'
            }
        ]
    },

    // ==========================================
    // 이분 탐색 (알고리즘)
    // ==========================================
    'binary-search': {
        analogy: '회차마다 후보가 절반으로 준다. 변형 셋의 차이는 경계를 어디까지 남기느냐뿐',
        anchor: '.bs-controls',
        embedKeep: ['.bs-controls', '.bs-mode-code', '.bs-array', '.bs-markers', '.bs-verdict', '.bs-actions', '.bs-panels'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.demo-tldr', '.demo-next', '.demo-practice'],
        explain: {
            '#bs-size': ({ value, prev }) => {
                const 최대 = Math.ceil(Math.log2(value + 1));
                const 이전최대 = Math.ceil(Math.log2(prev + 1));
                const head = `칸 수를 <strong>${prev}칸 → ${value}칸</strong>으로 바꿨습니다. `;
                if (최대 === 이전최대) {
                    return head + `그런데 최대 회차는 <strong>${최대}회 그대로</strong>입니다. ` +
                        '회차는 칸 수가 아니라 칸 수를 2로 몇 번 나눌 수 있느냐로 정해지기 때문입니다.';
                }
                return head + `최대 회차가 ${이전최대}회에서 <strong>${최대}회</strong>가 됐습니다. ` +
                    `칸은 ${Math.abs(value - prev)}칸 움직였는데 회차는 ${Math.abs(최대 - 이전최대)}회만 움직입니다.`;
            },
            '#bs-target': ({ value }) => {
                const cells = [...document.querySelectorAll('#bs-array .bs-cell-val')].map(e => +e.textContent);
                const 개수 = cells.filter(v => v === value).length;
                if (개수 === 0) {
                    return `<strong>${value}</strong> 는 배열에 없는 값입니다. ` +
                        '정확히 찾기는 -1 을 내지만, 왼쪽, 오른쪽 경계는 <strong>넣을 자리</strong>를 알려 줍니다. ' +
                        '정렬을 유지하며 값을 끼워 넣을 때 이 자리를 씁니다.';
                }
                if (개수 === 1) {
                    return `<strong>${value}</strong> 는 한 칸에만 있습니다. ` +
                        '이때는 왼쪽 경계와 오른쪽 경계의 차가 1 이라 세 변형이 사실상 같은 자리를 가리킵니다. ' +
                        '차이를 보려면 같은 값이 여러 칸인 곳을 골라 봅니다.';
                }
                return `<strong>${value}</strong> 가 <strong>${개수}칸</strong>에 있습니다. ` +
                    '왼쪽 경계는 그중 첫 칸, 오른쪽 경계는 마지막 칸의 <em>다음</em> 칸을 가리킵니다. ' +
                    `그래서 두 답을 빼면 개수 ${개수} 가 그대로 나옵니다 — 개수를 세려고 스캔할 필요가 없습니다.`;
            },
            '#bs-mode': ({ el }) => {
                const v = el.value;
                if (v === 'exact') {
                    return '<strong>정확히 찾기</strong>는 <code>hi</code> 를 마지막 칸 번호로 두고 ' +
                        '<code>while lo &lt;= hi</code> 로 돕니다. 같은 값을 만나면 그 자리에서 멈추니, ' +
                        '중복이 있으면 <strong>몇 번째 칸이 나올지는 정해져 있지 않습니다.</strong>';
                }
                if (v === 'left') {
                    return '<strong>왼쪽 경계</strong>는 <code>hi</code> 를 칸 수(마지막 칸 번호가 아니라)로 두고 ' +
                        '<code>while lo &lt; hi</code> 로 돕니다. 찾는 값과 같아도 왼쪽을 계속 좁히니 ' +
                        '<strong>같은 값 중 첫 칸</strong>에 멈춥니다.';
                }
                return '<strong>오른쪽 경계</strong>는 왼쪽 경계와 부등호 하나만 다릅니다. ' +
                    '<code>&lt;</code> 가 <code>&lt;=</code> 로 바뀌면 같은 값을 만나도 오른쪽으로 밀어서, ' +
                    '<strong>같은 값의 마지막 칸 다음</strong>에 멈춥니다.';
            },
        },
        tour: [
            {
                el: '.bs-array',
                title: '배열은 정렬돼 있다',
                body: '이분 탐색의 유일한 전제입니다. 정렬이 안 된 배열에 쓰면 답이 틀리는데, ' +
                    '<strong>우연히 맞는 경우가 있어서</strong> 더 위험합니다.'
            },
            {
                el: '#bs-step',
                title: 'Step 을 눌러 봅니다',
                body: '한 회차가 지나면 칸의 절반이 흐려집니다. 흐려진 칸은 <strong>다시는 안 봅니다</strong>. ' +
                    '가운데 값 하나만 보고 나머지 절반을 한꺼번에 지운 것입니다.',
                waitFor: 'click'
            },
            {
                el: '.bs-markers',
                title: 'lo 와 hi 가 후보 구간이다',
                body: '남은 후보 칸 수가 회차마다 절반으로 줍니다. ' +
                    '<code>mid</code> 는 매번 그 구간의 가운데라 <strong>계산으로만 정해집니다</strong> — 찾아다니지 않습니다.'
            },
            {
                el: '#bs-mode',
                title: '변형을 바꿔 봅니다',
                body: '같은 배열, 같은 찾는 값인데 답이 달라집니다. 세 변형의 코드 차이는 ' +
                    '<code>hi</code> 초기값과 부등호 하나뿐입니다. <strong>코딩 테스트에서 틀리는 자리가 여기입니다.</strong>',
                waitFor: 'input'
            },
            {
                el: '#bs-cmp-linear',
                title: '스캔과 비교해 봅니다',
                body: '찾는 값이 맨 앞이면 스캔이 더 빠릅니다. 이분 탐색의 값어치는 평균이 아니라 ' +
                    '<strong>가장 운 나쁜 경우에도 이 회차를 넘지 않는다</strong>는 보장입니다.'
            }
        ]
    },

    // ==========================================
    // DFS · BFS (알고리즘)
    // ==========================================
    'bfs-dfs': {
        analogy: '스택이냐 큐냐 하나만 바뀌는데, 그 하나에 따라 최단 거리가 나오는지가 정해진다',
        anchor: '.bd-controls',
        embedKeep: ['.bd-controls', '.bd-stage', '.bd-track', '.bd-verdict', '.bd-actions', '.bd-legend'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.demo-tldr', '.demo-next', '.demo-practice'],
        explain: {
            'input[name="bd-mode"]': ({ el }) => {
                if (el.value === 'dfs') {
                    return '<strong>깊이 우선</strong>으로 바꿨습니다. 스택은 마지막에 넣은 것부터 꺼내니 ' +
                        '한 갈래를 끝까지 파고들었다가 되돌아옵니다. ' +
                        '<strong>이 순서로 어떤 마디에 처음 닿아도 그것이 최단이라는 보장은 없습니다.</strong>';
                }
                return '<strong>너비 우선</strong>으로 바꿨습니다. 큐는 먼저 넣은 것부터 꺼내니 ' +
                    '한 칸 거리를 다 본 뒤에야 두 칸 거리로 넘어갑니다. ' +
                    '그래서 <strong>어떤 마디에 처음 닿은 순간이 곧 최단 거리</strong>이고, 마디 위에 그 거리가 뜹니다.';
            },
            '#bd-mark': ({ el }) => {
                const 넣은 = document.querySelector('#bd-push');
                if (el.value === 'push') {
                    return '표시를 <strong>큐에 넣을 때</strong> 하도록 되돌렸습니다. ' +
                        '한 마디가 큐에 최대 한 번만 들어가니 넣은 횟수가 마디 수를 안 넘습니다.';
                }
                return '표시를 <strong>꺼낼 때</strong>로 바꿨습니다. 여러 이웃이 같은 마디를 동시에 발견하면 ' +
                    '그 마디가 큐에 여러 번 들어갑니다. 끝까지 돌려 아래 <strong>넣은 횟수</strong>를 비교해 봅니다' +
                    (넣은 ? '' : '') + ' — 답은 같은데 큐만 커집니다. 마디 만 개짜리 문제에서는 이것만으로 시간 초과가 납니다.';
            },
        },
        tour: [
            {
                el: '.bd-stage',
                title: '같은 그래프를 두 방법으로',
                body: 'A 에서 출발합니다. D 에 닿는 길이 A→B→D 와 A→C→D 둘이라 ' +
                    '<strong>같은 마디를 두 번 방문하지 않게 막는 장치</strong>가 필요합니다.'
            },
            {
                el: '#bd-step',
                title: 'Step 을 눌러 봅니다',
                body: '스택, 큐에서 <strong>굵게 표시된 것</strong>이 다음에 꺼낼 것입니다. ' +
                    '스택은 오른쪽 끝, 큐는 왼쪽 끝 — 여기가 두 탐색의 유일한 차이입니다.',
                waitFor: 'click'
            },
            {
                el: '.bd-radios',
                title: '큐로 바꿔 봅니다',
                body: '같은 그래프인데 방문 순서가 달라집니다. 마디 위에 뜨는 숫자가 ' +
                    '<strong>A 에서의 최단 거리</strong>이고, 끝까지 돌리면 G 까지의 길이 굵은 선으로 표시됩니다.',
                waitFor: 'change'
            },
            {
                el: '.bd-counts',
                title: '넣은 횟수를 봅니다',
                body: 'BFS 에서 방문 표시를 "꺼낼 때"로 바꾸면 이 숫자가 늡니다. ' +
                    '<strong>답은 그대로인데 큐만 커지는</strong> 것이라 코딩 테스트에서 원인을 찾기 어렵습니다.'
            }
        ]
    },

    // ==========================================
    // 슬라이딩 윈도우 (알고리즘) — 코딩테스트 풀이 순서 글의 예제
    // ==========================================
    'sliding-window': {
        analogy: '오른쪽 끝은 날을 하나씩 더하고, 합이 S 이상이면 길이를 적은 뒤 왼쪽 끝의 날을 뺀다. 두 끝이 되돌아가지 않아 O(n) 이다',
        anchor: '.sw-controls',
        embedKeep: ['.sw-controls', '.sw-code', '.sw-array', '.sw-legend', '.sw-markers', '.sw-verdict', '.sw-actions', '.sw-panels'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.demo-tldr', '.demo-next', '.demo-practice'],
        explain: {
            // 입력을 바꾸면 그 입력에서 무엇을 보면 되는지. 문장은 데모 JS 가 같은 엔진으로 셈한 값으로 만든다.
            '#sw-case': ({ el }) => (window.swDescribeCase ? window.swDescribeCase(el.value) : ''),
        },
        tour: [
            {
                el: '.sw-array',
                title: '8일치 클릭 수',
                body: '글의 가상 데이터입니다. 합이 <strong>7 이상</strong>인 연속한 기간 가운데 가장 짧은 것을 찾습니다. ' +
                    '칸 아래의 <code>left</code>, <code>right</code> 는 코드의 변수 이름 그대로입니다.'
            },
            {
                el: '#sw-step',
                title: 'Step 을 눌러 봅니다',
                body: '한 번 누를 때마다 코드가 한 동작을 합니다. 오른쪽 끝을 늘리거나, 길이를 적거나, 왼쪽 끝을 줄입니다.',
                waitFor: 'click'
            },
            {
                el: '.sw-code',
                title: '방금 실행한 줄',
                body: '굵게 표시된 줄이 방금 실행한 코드입니다. 칸이 바뀐 모양과 코드 줄을 함께 보면 ' +
                    '<code>while</code> 안의 두 줄이 왼쪽 끝을 줄이는 자리라는 것이 보입니다.'
            },
            {
                el: '.sw-panels',
                title: '기록과 횟수',
                body: '합이 7 이상이 될 때마다 기록이 한 줄씩 쌓이고, 끝까지 가면 글의 코드가 찍은 기간 6개와 같아집니다. ' +
                    '오른쪽에서는 두 끝이 움직인 횟수를 더해 <strong>2n 을 넘지 않는 것</strong>을 확인합니다.'
            }
        ]
    },

    // ==========================================
    // 과외 BFS (알고리즘) — 섬 개수, 깊이별 확산, 최단 거리. 계산은 js/lesson-bfs-model.js
    // ==========================================
    'lesson-bfs': {
        analogy: '시작 칸에서 한 겹씩 퍼지며 칸마다 깊이를 적는다. 십자 섬은 깊이 0, 1, 2 에 1칸, 4칸, 4칸이다',
        anchor: '.lb-controls',
        embedKeep: ['.lb-controls', '.lb-stage', '.lb-board', '.lb-legend', '.lb-result', '.lb-now', '.lb-queue'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.demo-tldr', '.demo-next', '.demo-practice'],
        explain: {
            // 격자를 고르면 그 격자의 결과를 미리 적는다. 문장은 데모 JS 가 LessonBfs.describePreset 으로 만든다.
            '#lb-preset': ({ el }) => (window.lessonBfsDescribe ? window.lessonBfsDescribe(el.value) : ''),
        },
        tour: [
            {
                el: '.lb-board',
                title: '격자',
                body: '지도를 칸으로 나눈 격자입니다. 큐에서 꺼낸 칸에는 BFS 를 시작한 칸에서 가장 적게 몇 번 움직여 닿는지가 숫자(깊이)로 적힙니다. ' +
                    '깊이가 같은 칸은 같은 색입니다. 칸을 누르면 땅과 바다, 최단 거리 모드에서는 길과 벽이 바뀝니다.'
            },
            {
                el: '#lb-step',
                title: '「한 칸」 버튼',
                body: '「한 칸」을 눌러 봅니다. 큐 맨 앞 칸 하나를 꺼내 깊이를 적고, 아직 방문하지 않은 상하좌우 이웃을 큐 맨 뒤에 넣습니다. ' +
                    '섬 개수 모드에서는 다음 칸으로 넘어가 땅인지 살펴보는 동작도 한 번으로 셉니다.',
                waitFor: 'click'
            },
            {
                el: '#lb-layer',
                title: '「한 겹」 버튼',
                body: '「한 겹」은 깊이가 바뀔 때까지 칸을 꺼냅니다. 누를 때마다 같은 색의 칸이 한 겹씩 칠해지므로 ' +
                    '시작 칸에서 퍼지는 순서가 그대로 보입니다.'
            },
            {
                el: '.lb-queue',
                title: '큐',
                body: '왼쪽이 맨 앞입니다. 칸마다 (행, 열) 과 깊이를 적습니다. 큐에는 지금 깊이와 다음 깊이의 칸만 들어 있습니다. ' +
                    '지금 깊이의 칸이 모두 나가야 다음 깊이의 칸이 나오므로 칸이 한 겹씩 칠해집니다.'
            }
        ]
    },

    // ==========================================
    // 과외 해시 맵 (알고리즘) — seen 한 번 순회, 이중 for 문, 먼저 다 적는 풀이. 계산은 js/lesson-hash-map-model.js
    // ==========================================
    'lesson-hash-map': {
        analogy: 'seen 에 지나온 숫자와 인덱스를 적어 두면 짝 확인이 값마다 한 번이다. 8개 입력에서 이중 for 문 28번이 seen 8번이 된다',
        anchor: '.lk-controls',
        embedKeep: ['.lk-controls', '.lk-stage'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.demo-tldr', '.demo-next', '.demo-practice', '#demo-edu-explain'],
        explain: {
            // 입력을 고르면 그 입력의 결과를 지금 모드로 미리 적는다. 문장은 데모 JS 가 LessonHashMap.describe 로 만든다.
            '#lk-preset': ({ el }) => (window.lessonHashMapDescribe ? window.lessonHashMapDescribe(el.value) : ''),
        },
        tour: [
            {
                el: '.lk-board',
                title: '배열',
                body: 'nums 의 칸마다 인덱스와 값이 있습니다. 지금 보는 값은 파란 테두리, seen 에 적힌 값은 옅은 파란 바탕, 찾은 짝은 진한 파란 바탕입니다. ' +
                    '이중 for 문 탭에서는 i 와 j 두 칸이 함께 움직입니다.'
            },
            {
                el: '#lk-step',
                title: '「한 칸」 버튼',
                body: '「한 칸」을 눌러 봅니다. seen 탭에서는 짝 target - num 이 seen 에 있는지 확인하는 동작과 num → i 를 적는 동작이 따로 한 번씩입니다. ' +
                    '이중 for 문 탭에서는 조합 (i, j) 하나의 두 값을 더해 target 과 비교합니다.',
                waitFor: 'click'
            },
            {
                el: '#lk-group',
                title: '「다음 값」 버튼',
                body: '값 하나(이중 for 문에서는 i 하나)의 단계를 끝까지 보입니다. 먼저 다 적는 풀이 탭에서는 첫 번째 누름이 값을 모두 적는 단계입니다.'
            },
            {
                el: '.lk-state',
                title: '상태 칸',
                body: 'seen 에 적힌 「숫자 → 인덱스」입니다. 짝을 찾은 순간 그 짝의 칸이 진한 파란색으로 바뀝니다. 먼저 다 적는 풀이 탭에서 자기 자신을 찾으면 붉은색입니다. ' +
                    '이중 for 문 탭에서는 이 칸이 지금 i 로 만든 조합의 비교를 보입니다.'
            }
        ]
    },

    // ==========================================
    // 과외 투 포인터 (알고리즘) — 양 끝에서 좁히기와 버린 짝. 계산은 js/lesson-two-pointers-model.js
    // ==========================================
    'lesson-two-pointers': {
        analogy: '정렬된 배열이면 합 하나로 짝 여러 개를 한꺼번에 버린다. 6개 입력에서 짝 15개 가운데 비교 5번이고, 정렬하지 않으면 첫 비교에서 답을 버린다',
        anchor: '.lk-controls',
        embedKeep: ['.lk-controls', '.lk-stage'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.demo-tldr', '.demo-next', '.demo-practice', '#demo-edu-explain'],
        explain: {
            // 입력을 고르면 그 입력에서 투 포인터가 어떻게 끝나는지 미리 적는다. 문장은 데모 JS 가 LessonTwoPointers.describe 로 만든다.
            '#lk-preset': ({ el }) => (window.lessonTwoPointersDescribe ? window.lessonTwoPointersDescribe(el.value) : ''),
        },
        tour: [
            {
                el: '.lk-board',
                title: '배열',
                body: 'nums 의 칸마다 인덱스와 값이 있고 아래에 L 과 R 이 서 있는 칸이 표시됩니다. 지금 비교하는 두 칸은 파란 테두리, 답이 되면 진한 파란 바탕입니다.'
            },
            {
                el: '#lk-step',
                title: '「한 칸」 버튼',
                body: '「한 칸」을 눌러 봅니다. L 과 R 의 합을 target 과 비교해 크면 R 을 왼쪽으로, 작으면 L 을 오른쪽으로 옮기는 비교 하나가 한 단계입니다.',
                waitFor: 'click'
            },
            {
                el: '#lk-grid',
                title: '짝 표',
                body: '행과 열의 머리는 nums 의 값이고 칸에는 두 값의 합이 적혀 있습니다. 지금 비교하는 짝은 파란 테두리이고, 비교할 때마다 답이 될 수 없다고 버린 짝이 회색 점선 칸으로 바뀝니다.'
            },
            {
                el: '.lk-result',
                title: '결과 칸',
                body: '찾은 두 값과 인덱스, 그리고 모든 짝의 수와 비교 횟수가 나옵니다. 정렬하지 않은 입력에서는 짝을 찾지 못했다는 말과 함께 버린 답 짝이 적힙니다.'
            }
        ]
    },

    // ==========================================
    // 과외 슬라이딩 윈도우 (알고리즘) — 빼고 더하기, 다 더하기, 중복 없는 부분 문자열. 계산은 js/lesson-sliding-window-model.js
    // ==========================================
    'lesson-sliding-window': {
        analogy: '윈도우를 옮길 때 나간 값 하나를 빼고 들어온 값 하나를 더하면 연산이 2번이다. 6개 입력에서 다 더하기 12번이 빼고 더하기 9번이 되고, 데이터 10만 개에 윈도우 5만이면 2,500,050,000번이 150,000번이 된다',
        anchor: '.lk-controls',
        embedKeep: ['.lk-controls', '.lk-stage'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.demo-tldr', '.demo-next', '.demo-practice', '#demo-edu-explain'],
        explain: {
            // 입력을 고르면 지금 탭에서 그 입력이 어떻게 끝나는지 미리 적는다. 문장은 데모 JS 가 LessonSlidingWindow.describe 로 만든다.
            '#lk-preset': ({ el }) => (window.lessonSlidingWindowDescribe ? window.lessonSlidingWindowDescribe(el.value) : ''),
        },
        tour: [
            {
                el: '.lk-board',
                title: '배열과 윈도우',
                body: '배열의 칸마다 인덱스와 값이 있습니다. 두 줄 파란 테두리 안이 지금 윈도우이고 들어온 값은 옅은 파란 바탕, 나간 값은 붉은 바탕입니다.'
            },
            {
                el: '#lk-step',
                title: '「한 칸」 버튼',
                body: '「한 칸」을 눌러 봅니다. 빼고 더하는 풀이 탭에서는 첫 윈도우의 덧셈 하나나 윈도우 옮기기 하나, 매번 다 더하는 풀이 탭에서는 덧셈 하나, 중복 없는 부분 문자열 탭에서는 글자 하나를 빼거나 넣는 일이 한 단계입니다. 이번 단계 칸에 방금 한 계산이 적힙니다.',
                waitFor: 'click'
            },
            {
                el: '#lk-group',
                title: '「다음 윈도우」 버튼',
                body: '윈도우 하나를 만들거나 옮기는 데 필요한 동작을 한 번에 넘깁니다. 빼고 더하는 풀이 탭에서는 옮길 때마다 빼기 1번과 더하기 1번이고, 매번 다 더하는 풀이 탭에서는 윈도우 안의 값을 처음부터 다시 더합니다. 중복 없는 부분 문자열 탭에서는 글자 하나를 처리합니다.'
            },
            {
                el: '.lk-state',
                title: '상태 칸',
                body: '빼고 더하는 풀이와 매번 다 더하는 풀이 탭에서는 윈도우 합과 연산 수가 나옵니다. 윈도우 합은 지금까지 더한 값이고 연산 수는 처음부터의 누적이라, 같은 입력을 두 탭에서 끝까지 돌려 두 연산 수를 비교해 봅니다. 중복 없는 부분 문자열 탭에서는 윈도우 안의 글자 set 이 나옵니다.'
            }
        ]
    },

    // 과외 이진 탐색 (알고리즘) — 닫힌 구간 탐색, bisect 의 두 자리, 답의 범위. 계산은 js/lesson-binary-search-model.js
    'lesson-binary-search': {
        analogy: '정렬된 배열은 가운데 값 하나로 한쪽 칸을 한 번에 버릴 수 있다. 6개 배열에서 9를 찾는 데 반복 2번, 앞에서부터는 비교 5번이다. 정렬된 배열이면 값이 100만 개여도 반복은 많아야 20번이다',
        anchor: '.lk-controls',
        embedKeep: ['.lk-controls', '.lk-stage'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.demo-tldr', '.demo-next', '.demo-practice', '#demo-edu-explain'],
        explain: {
            // 입력을 고르면 지금 탭에서 그 입력이 어떻게 끝나는지 미리 적는다. 문장은 데모 JS 가 LessonBinarySearch.describe 로 만든다.
            '#lk-preset': ({ el }) => (window.lessonBinarySearchDescribe ? window.lessonBinarySearchDescribe(el.value) : ''),
        },
        tour: [
            {
                el: '.lk-board',
                title: '배열 또는 속도 표',
                body: '닫힌 구간 탐색과 bisect 탭에서는 칸마다 인덱스와 값이 있고 두 줄 파란 테두리 안이 남은 범위입니다. 첫 탭의 점선 회색 칸은 버린 칸이고 bisect 탭 맨 오른쪽의 바탕 없는 점선 칸은 배열 밖 자리입니다. 진한 파란 칸이 답(bisect 탭에서는 같은 값이 놓인 칸)입니다. 답의 범위를 좁히는 탐색 탭에서는 윗줄이 속도이고 아랫줄은 그 속도를 mid 로 본 뒤에 걸리는 시간이 채워집니다.'
            },
            {
                el: '#lk-step',
                title: '「한 칸」 버튼',
                body: '「한 칸」을 눌러 봅니다. 닫힌 구간 탐색 탭에서는 mid 를 보는 일과 칸을 버리는 일이 각각 한 단계이고, bisect 탭에서는 반복 하나와 반복이 끝나 넣을 자리가 정해지는 일이 각각 한 단계입니다. 답의 범위를 좁히는 탐색 탭에서는 속도의 걸리는 시간을 구하는 일과 속도를 버리는 일이 각각 한 단계입니다. 이번 단계 칸에 방금 한 계산이 적힙니다.',
                waitFor: 'click'
            },
            {
                el: '#lk-group',
                title: '「다음 반복」 버튼',
                body: '반복 하나를 한 번에 넘깁니다. 닫힌 구간 탐색 탭과 답의 범위를 좁히는 탐색 탭에서는 mid 를 보는 일과 범위를 줄이는 일을 같이 넘기고, bisect 탭에서는 lo 나 hi 를 한 번 옮기는 일을 넘깁니다.'
            },
            {
                el: '.lk-result',
                title: '결과 칸',
                body: '닫힌 구간 탐색 탭에서는 찾은 인덱스(없으면 -1)와 앞에서부터 찾을 때의 비교 수, bisect 탭에서는 넣을 자리 둘과 같은 값의 개수, 답의 범위를 좁히는 탐색 탭에서는 가장 느린 속도와 반복 수가 나옵니다. 끝까지 돌린 뒤에 읽습니다.'
            }
        ]
    },

    // 과외 힙과 Top K (알고리즘) — 크기 K 최소 힙, 부호를 뒤집는 풀이, N - K 개를 버리는 풀이. 계산은 js/lesson-heap-top-k-model.js
    'lesson-heap-top-k': {
        analogy: '크기 K 힙은 길이가 K 를 넘을 때마다 맨 앞 값을 꺼내서 리스트가 많아야 K + 1칸이다. 6개 값에서 K = 2 이면 heappush 6번, heappop 4번, 리스트는 많아야 3칸이고 남은 [5, 6] 의 맨 앞 값 5가 2번째로 큰 수다',
        anchor: '.lk-controls',
        embedKeep: ['.lk-controls', '.lk-stage'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.demo-tldr', '.demo-next', '.demo-practice', '#demo-edu-explain'],
        explain: {
            // 입력을 고르면 지금 탭에서 그 입력이 어떻게 끝나는지 미리 적는다. 문장은 데모 JS 가 LessonHeapTopK.describe 로 만든다.
            '#lk-preset': ({ el }) => (window.lessonHeapTopKDescribe ? window.lessonHeapTopKDescribe(el.value) : ''),
        },
        tour: [
            {
                el: '.lk-board',
                title: '리스트와 트리',
                body: '위쪽은 힙 리스트이고 아래쪽은 같은 리스트를 트리로 그린 것입니다. 리스트의 i번 칸이 트리의 어디인지만 보여 주며, 노드 아래 작은 숫자가 인덱스입니다. 연한 파란 칸이 방금 넣은 값, 파란 테두리 칸이 맨 앞 값(트리의 루트 칸), 진한 파란 칸이 답입니다. 부호를 뒤집는 풀이 탭에서는 부호를 뒤집은 값이 그대로 그려집니다.'
            },
            {
                el: '#lk-step',
                title: '「한 칸」 버튼',
                body: '「한 칸」을 눌러 봅니다. 크기 K 최소 힙 탭에서는 값 하나를 넣는 일과 맨 앞 값을 꺼내는 일이 각각 한 단계이고, 부호를 뒤집는 풀이 탭에서는 부호를 뒤집는 일, heapify, 꺼내기 하나가 각각 한 단계입니다. N - K 개를 버리는 풀이 탭에서는 heapify 와 꺼내기 하나가 각각 한 단계입니다. 이번 단계 칸에 방금 한 일과 리스트가 적힙니다.',
                waitFor: 'click'
            },
            {
                el: '#lk-group',
                title: '「다음 값」 버튼',
                body: '크기 K 최소 힙 탭에서는 값 하나를 넣고 필요하면 꺼내는 일까지 한 번에 넘깁니다. 부호를 뒤집는 풀이와 N - K 개를 버리는 풀이 탭에서는 처음에 리스트를 만드는 일 전체를 한 번에, 그다음에는 꺼내기 하나씩 넘깁니다.'
            },
            {
                el: '.lk-state',
                title: '상태 칸의 꺼낸 값',
                body: '꺼낸 값이 차례로 쌓입니다. 크기 K 최소 힙 탭에서는 K 번째로 큰 수보다 작은 값이 쌓이고, 부호를 뒤집는 풀이 탭에서는 큰 값부터 원래 부호로 쌓여 마지막 값이 답입니다. N - K 개를 버리는 풀이 탭에서는 작은 값부터 쌓이고 답은 리스트의 맨 앞 값입니다. 아래 설명 줄에는 지금 리스트 길이와 K 가 나옵니다.'
            }
        ]
    },

    // 과외 트리와 BST (알고리즘) — 배열 입력과 None, 높이를 구하는 재귀, BST 와 중위 순회. 계산은 js/lesson-tree-bst-model.js
    'lesson-tree-bst': {
        analogy: 'BST 를 중위 순회로 읽으면 작은 값부터 나오는 정렬된 배열이 되고, 비교 횟수는 트리의 높이가 정한다. 값 7개를 균형 순서로 넣으면 높이 3에 비교 10번이고, 정렬 순서로 넣으면 높이 7에 비교 21번이다',
        anchor: '.lk-controls',
        embedKeep: ['.lk-controls', '.lk-stage'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.demo-tldr', '.demo-next', '.demo-practice', '#demo-edu-explain'],
        explain: {
            // 입력을 고르면 지금 탭에서 그 입력이 어떻게 끝나는지 미리 적는다. 문장은 데모 JS 가 LessonTreeBst.describe 로 만든다.
            '#lk-preset': ({ el }) => (window.lessonTreeBstDescribe ? window.lessonTreeBstDescribe(el.value) : ''),
        },
        tour: [
            {
                el: '.lk-board',
                title: '트리 그림',
                body: '트리는 마지막 모양으로 한 번 배치해서, 노드가 생겨도 다른 노드가 움직이지 않습니다. 점선 노드는 None 자식입니다. 배열 입력 탭에서는 위의 배열 칸과 아래의 트리가 짝이고, BST 탭에서는 트리 밑의 펼친 배열 칸이 같은 열의 노드와 짝입니다. 높이를 구하는 재귀 탭에서는 노드 아래 작은 숫자가 그 노드가 돌려준 값입니다.'
            },
            {
                el: '#lk-step',
                title: '「한 칸」 버튼',
                body: '「한 칸」을 눌러 봅니다. 배열 입력 탭에서는 배열 한 칸을 읽어 노드 하나를 붙이고(null 칸은 None 자식이 되고 경로 단계에서는 노드 하나를 따라갑니다), 높이를 구하는 재귀 탭에서는 maxDepth 호출 하나나 반환 하나가 한 단계입니다. BST 탭에서는 노드 하나와의 비교, 자리에 두는 일, 중위 순회에서 값 하나를 방문하는 일이 각각 한 단계입니다. 이번 단계 칸에 방금 한 일이 적힙니다.',
                waitFor: 'click'
            },
            {
                el: '#lk-group',
                title: '「다음 층」, 「다음 반환」, 「다음 값」 버튼',
                body: '이 버튼의 글자는 탭마다 바뀝니다. 배열 입력 탭에서는 「다음 층」이라 한 층을 한 번에 붙이고(LeetCode 배열이 층별 순서라서 층이 보입니다) 층을 다 붙인 다음 한 번은 경로를 끝까지 따라가고, 높이를 구하는 재귀 탭에서는 「다음 반환」이라 다음 return 하나까지 넘기며, BST 탭에서는 「다음 값」이라 값 하나를 넣거나 값 하나를 방문하는 일까지 넘깁니다.'
            },
            {
                el: '.lk-result',
                title: '결과 칸',
                body: '배열 입력 탭에서는 경로를 따라간 값이나 None 에서 난 오류 문장, 높이를 구하는 재귀 탭에서는 높이, BST 탭에서는 펼친 배열(230 입력은 k번째로 작은 값)이 나옵니다. 아랫줄에는 층별 값, maxDepth 를 부른 횟수, BST 의 높이와 비교 횟수가 나옵니다.'
            }
        ]
    },

    // 과외 힙의 내부 (알고리즘) — 부모와 자식 규칙, heappush 의 자리 이동, 교과서 방식과 CPython 방식 heappop. 계산은 js/lesson-heap-internals-model.js
    'lesson-heap-internals': {
        analogy: '힙 리스트는 부모 칸의 값이 자식 칸의 값보다 크지 않다는 규칙(힙 규칙) 하나로 정해지고 heappush 와 heappop 은 이 규칙을 되살리는 자리 이동이다. 값이 모두 다른 12칸 리스트에서 맨 앞 값을 한 번 꺼낼 때 비교는 교과서 방식이 6번, CPython 방식이 4번이고 남는 리스트는 같다',
        anchor: '.lk-controls',
        embedKeep: ['.lk-controls', '.lk-stage'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.demo-tldr', '.demo-next', '.demo-practice', '#demo-edu-explain'],
        explain: {
            // 입력을 고르면 지금 탭에서 그 입력이 어떻게 끝나는지 미리 적는다. 문장은 데모 JS 가 LessonHeapInternals.describe 로 만든다.
            '#lk-preset': ({ el }) => (window.lessonHeapInternalsDescribe ? window.lessonHeapInternalsDescribe(el.value) : ''),
        },
        tour: [
            {
                el: '.lk-board',
                title: '리스트와 트리',
                body: '위쪽은 힙 리스트이고 아래쪽은 같은 리스트를 트리로 그린 것입니다. 리스트의 i번 칸이 트리의 어디인지 보여 주며 노드 아래 작은 숫자가 인덱스입니다. 부모 칸은 (i - 1) // 2, 왼쪽 자식 칸은 2i + 1, 오른쪽 자식 칸은 2i + 2 입니다. 파란 테두리 칸이 지금 보는 칸이고 점선 칸은 heappop 도중 값이 없는 빈칸입니다. 리스트가 줄어도 트리의 다른 노드는 움직이지 않습니다.'
            },
            {
                el: '#lk-step',
                title: '「한 칸」 버튼',
                body: '「한 칸」을 눌러 봅니다. 부모와 자식 규칙 탭에서는 쌍 하나를 확인하고 heappush 탭에서는 붙이기, 부모와 비교 하나, 자리 잡기가 각각 한 단계입니다. 두 heappop 탭에서는 꺼내기, 마지막 값 떼어 내기, 자식과 비교해 한 칸 움직이기가 각각 한 단계입니다. 이번 단계 칸에 방금 한 일과 값이 적힙니다.',
                waitFor: 'click'
            },
            {
                el: '#lk-group',
                title: '「다음 쌍」, 「다음 값」, 「다음 층」 버튼',
                body: '이 버튼의 글자는 탭마다 바뀝니다. 부모와 자식 규칙 탭에서는 「다음 쌍」이라 쌍 하나씩, heappush 탭에서는 「다음 값」이라 값 하나를 끝까지 올려 자리 잡을 때까지, 두 heappop 탭에서는 「다음 층」이라 빈칸이나 마지막 값이 한 층 내려가는 일까지, CPython 방식의 마지막에는 잎에서 채우고 올리는 일을 한 번에 넘깁니다. 처음 누르면 맨 앞 값을 꺼내고 마지막 값을 떼어 내는 준비를 한 번에 넘깁니다(교과서 방식은 마지막 값을 0번 칸에 두는 일까지).'
            },
            {
                el: '.lk-result',
                title: '결과 칸',
                body: '부모와 자식 규칙 탭에서는 규칙을 지키는 쌍의 수와 두 번째 값, heappush 탭에서는 넣은 뒤의 리스트와 값마다의 비교 횟수, 두 heappop 탭에서는 꺼낸 값과 남은 리스트, 비교 횟수가 나옵니다. 같은 입력의 두 heappop 탭은 남은 리스트가 같고 값 12개 입력에서는 비교가 6번과 4번으로 다릅니다.'
            }
        ]
    },

    // 과외 DFS와 백트래킹 (알고리즘) — 단어 탐색의 표시와 되돌리기, 부호 선택 트리의 호출과 반환, 가지치기. 계산은 js/lesson-dfs-backtracking-model.js
    'lesson-dfs-backtracking': {
        analogy: 'DFS 는 갈 수 있는 데까지 들어갔다가 막히면 돌아와 다음 길로 가고 백트래킹은 돌아올 때 바꿔 둔 것을 되돌려 다른 길에서 다시 쓰게 한다. 같은 판에서 SEE 를 찾으면 dfs 호출이 16번이고 [1, 1, 1] 에서 합이 3 이 되는 방법을 셀 때 호출이 가지치기 없이 15번, 가지치기하면 7번이다',
        anchor: '.lk-controls',
        embedKeep: ['.lk-controls', '.lk-stage'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.demo-tldr', '.demo-next', '.demo-practice', '#demo-edu-explain'],
        explain: {
            // 입력을 고르면 지금 탭에서 그 입력이 어떻게 끝나는지 미리 적는다. 문장은 데모 JS 가 LessonDfsBacktracking.describe 로 만든다.
            '#lk-preset': ({ el }) => (window.lessonDfsBacktrackingDescribe ? window.lessonDfsBacktrackingDescribe(el.value) : ''),
        },
        tour: [
            {
                el: '.lk-board',
                title: '단어나 숫자 목록과 판이나 트리',
                body: '보드 위쪽은 첫 탭에서 찾는 단어, 둘째와 셋째 탭에서 숫자 목록이고 아래쪽은 3×4 판이나 선택 트리입니다. 파란 테두리가 지금 보는 칸이나 호출이고 연한 파란 칸은 표시한 칸(#)이나 쌓인 호출입니다. 선택 트리의 노드 안 숫자는 지금까지의 합이고 노드 아래 작은 숫자는 그 호출이 돌려준 개수입니다. 아직 부르지 않은 노드는 나중에 생기며 다른 노드는 움직이지 않습니다.'
            },
            {
                el: '#lk-step',
                title: '「한 칸」 버튼',
                body: '「한 칸」을 눌러 봅니다. 단어 탭에서는 칸을 # 로 바꾸기, 네 방향 중 하나가 막히기, 원래 글자로 되돌리기, 단어를 다 맞췄는지 확인하기가 각각 한 단계이고 두 선택 트리 탭에서는 함수 부르기, 잎이나 가지치기에서 값 돌려주기, 두 자식의 값을 더해 올라가기가 각각 한 단계입니다. 이번 단계 칸에 방금 한 일과 값이 적힙니다.',
                waitFor: 'click'
            },
            {
                el: '#lk-group',
                title: '「다음 칸」, 「다음 반환」 버튼',
                body: '이 버튼의 글자는 탭마다 바뀝니다. 단어 탭에서는 「다음 칸」이라 칸 하나를 표시하거나 되돌리거나 단어 끝을 확인할 때까지 막힌 시도를 함께 넘기고 두 선택 트리 탭에서는 「다음 반환」이라 호출이 값을 돌려줄 때까지 내려가는 호출을 함께 넘깁니다.'
            },
            {
                el: '.lk-result',
                title: '결과 칸',
                body: '단어 탭에서는 단어가 판에 있는지(True, False)와 dfs 호출, 막힌 시도, 표시, 되돌리기의 횟수가 나옵니다. 선택 트리 탭에서는 합이 목표가 되는 방법의 수와 호출 수가 나오고 가지치기 탭에서는 가지치기 없이 센 호출 수와 잘린 노드 수가 함께 나옵니다.'
            }
        ]
    },

    // 과외 DP 입문 (알고리즘) — 계단 오르기의 그냥 재귀와 메모 재귀의 호출 수, dp 표 채우기와 집 털기. 계산은 js/lesson-dp-intro-model.js
    'lesson-dp-intro': {
        analogy: '같은 값을 여러 번 구하던 재귀는 구한 값을 메모에 적어 두면 호출이 줄고 작은 칸부터 표로 채우면 재귀 없이 한 번씩만 계산한다. 계단 5칸에서 dfs 호출은 그냥 재귀 9번, 메모 재귀 7번이고 표는 칸 5개를 한 번씩 채운다',
        anchor: '.lk-controls',
        embedKeep: ['.lk-controls', '.lk-stage'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.demo-tldr', '.demo-next', '.demo-practice', '#demo-edu-explain'],
        explain: {
            // 입력을 고르면 지금 탭에서 그 입력이 어떻게 끝나는지 미리 적는다. 문장은 데모 JS 가 LessonDpIntro.describe 로 만든다.
            '#lk-preset': ({ el }) => (window.lessonDpIntroDescribe ? window.lessonDpIntroDescribe(el.value) : ''),
        },
        tour: [
            {
                el: '.lk-board',
                title: '호출 트리나 dp 표',
                body: '첫 두 탭의 보드는 dfs 호출 트리이고 노드 안 숫자는 dfs 에 넘긴 계단 수, 노드 아래 작은 숫자는 그 호출이 돌려준 값입니다. 아직 부르지 않은 노드는 나중에 생기며 다른 노드는 움직이지 않습니다. 셋째 탭의 보드는 dp 표(집 털기에서는 nums 도 함께)이고 파란 테두리가 지금 채우는 칸, 연한 파란 칸이 채운 칸입니다. 두 줄 테두리로 함께 둘러싼 두 칸은 지금 칸을 채우려고 읽는 직전 두 칸입니다.'
            },
            {
                el: '#lk-step',
                title: '「한 칸」 버튼',
                body: '「한 칸」을 눌러 봅니다. 재귀 탭에서는 함수 부르기와 값 돌려주기(메모에서 꺼내기)가 각각 한 단계이고 표 탭에서는 칸 하나를 채우는 일이 한 단계입니다. 이번 단계 칸에 방금 한 일과 값이 적힙니다.',
                waitFor: 'click'
            },
            {
                el: '#lk-group',
                title: '「다음 반환」, 「다음 칸」 버튼',
                body: '이 버튼의 글자는 탭마다 바뀝니다. 재귀 탭에서는 「다음 반환」이라 호출이 값을 돌려줄 때까지 내려가는 호출을 함께 넘기고 표 탭에서는 「다음 칸」이라 칸 하나를 채울 때까지 넘깁니다. 표 탭에서 처음 한 번은 기저 칸 둘을 함께 채웁니다.'
            },
            {
                el: '.lk-result',
                title: '결과 칸',
                body: '재귀 탭에서는 dfs(n) 이 돌려준 값과 호출 수가 나오고 메모 재귀 탭에서는 그냥 재귀의 호출 수와 메모에 적힌 값도 함께 나옵니다. 표 탭에서는 dp 의 마지막 칸 값이 나오고 집 털기에서는 턴 집의 번호도 나옵니다.'
            }
        ]
    },

    // ==========================================
    // 메서드별 요청과 응답 보기 (입문)
    // ==========================================
    'http-methods': {
        analogy: '같은 주소에 메서드만 바꿔 보내면, 응답과 서버 데이터가 어디서 달라지는지가 보인다',
        anchor: '.hm-form',
        embedKeep: ['.hm-page'],
        embedHide: ['#hm-lab > h2', '#hm-lab > .hm-lead', '.hm-log', '#hm-compare', '#hm-real'],
        explain: {
            // 메서드 버튼 — 고른 순간 무엇이 달라지는지. 보낸 뒤의 결과는 페이지 자체의 판정 칸이 말한다.
            '.hm-m': ({ el }) => {
                switch (el.dataset.method) {
                    case 'GET':
                        return 'GET 을 골랐습니다. 읽기만 하는 요청이라 <strong>본문 칸이 잠겼습니다</strong>. 주소만으로 뜻이 다 전해집니다.';
                    case 'POST':
                        return 'POST 를 골랐습니다. 목록 주소 <strong>/v1/posts</strong> 로 보내면 새 글이 만들어집니다. 본문에 title 이 꼭 있어야 합니다.';
                    case 'PUT':
                        return 'PUT 을 골랐습니다. 글 하나를 <strong>전부 교체</strong>합니다. 본문에 없는 필드는 기본값으로 돌아가니 likes 필드를 지켜봅니다.';
                    case 'PATCH':
                        return 'PATCH 를 골랐습니다. 본문에 적은 <strong>필드만</strong> 바뀌고 나머지는 그대로입니다.';
                    case 'DELETE':
                        return 'DELETE 를 골랐습니다. 본문 없이 주소의 글을 지웁니다. 잘 되면 <strong>본문 없는 204</strong> 가 옵니다.';
                    default:
                        return '';
                }
            },
            '#hm-target': ({ value }) =>
                value === 'one'
                    ? '주소가 <strong>글 하나</strong>를 가리킵니다. 뒤의 번호가 어느 글인지 정합니다. 없는 번호를 넣으면 404 가 옵니다.'
                    : '주소가 <strong>글 전체(목록)</strong>를 가리킵니다. GET 은 목록을 주고, POST 는 여기에 새 글을 만듭니다.',
            '#hm-reset': () =>
                '서버 데이터를 처음 세 글로 되돌렸습니다. 아래 기록 표는 그대로라 지금까지 무엇을 보냈는지는 남아 있습니다.'
        },
        tour: [
            {
                el: '.hm-chips',
                title: '따라 해 보기',
                body: '1번부터 8번까지 순서대로 누르면 다섯 메서드를 한 바퀴 돕니다. ' +
                    '먼저 <strong>3 새 글 만들기</strong>를 눌러 봅니다.',
                waitFor: 'click'
            },
            {
                el: '#hm-res',
                title: '응답 원문',
                body: '상태 줄이 <strong>201 Created</strong> 이고, 헤더의 <strong>Location</strong> 이 새 글의 주소를 알려 줍니다. ' +
                    '본문에는 서버가 만든 글이 그대로 옵니다.'
            },
            {
                el: '.hm-server',
                title: '서버 데이터',
                body: '표에 14번 글이 <strong>새로 생김</strong> 표시와 함께 늘었습니다. ' +
                    '이제 <strong>4 제목만 고치기</strong>와 <strong>5 전부 바꾸기</strong>를 번갈아 눌러 likes 필드가 어떻게 다른지 봅니다.'
            }
        ]
    },

    // ==========================================
    // 하둡 상자 그림 여섯 장 (입문)
    // ==========================================
    'hadoop-boxes': {
        analogy: '상자 하나가 서버 한 대. 접속 주소에 적힌 다섯 상자는 Hive 서버가 아니라 ZooKeeper 다',
        anchor: '.hb-host',
        embedKeep: ['.hb-page'],
        embedHide: ['.hb-hero', '.hb-sec > h2', '.hb-real'],
        explain: {
            // 그림을 누르면 그 그림이 말로 안 한 것 하나
            '.hb-sec': ({ el }) => {
                switch (el.dataset.fig) {
                    case '1': return '워커는 <strong>수십에서 수백 대</strong>인데 역할이 하나씩인 서버는 몇 대뿐입니다. 클러스터가 커진다는 말은 워커 상자가 늘어난다는 뜻입니다.';
                    case '2': return '조각을 세 벌 두는 값은 디스크입니다. 384 MB 파일이 디스크 <strong>1,152 MB</strong> 를 씁니다. 대신 상자 두 대가 동시에 꺼져도 파일이 살아 있습니다.';
                    case '3': return '큐가 가득 차면 쿼리는 ACCEPTED 상태로 줄에 서 있습니다. 실행 중이 아니라 <strong>기다리는 중</strong>이라 아무 일도 안 일어나는 것처럼 보입니다.';
                    case '4': return 'Spark 나 Trino 는 HiveServer2 를 거치지 않고 <strong>Metastore 에 직접</strong> 붙어 목록을 읽습니다. 그래서 같은 테이블을 여러 엔진이 읽을 수 있습니다.';
                    case '5': return 'ZooKeeper 가 다섯 대인 이유는 <strong>과반</strong>입니다. 셋만 살아 있으면 답합니다. 짝수로 두면 반반으로 나뉠 수 있어 홀수로 둡니다.';
                    case '6': return '내가 직접 붙는 곳은 1 과 3 두 자리뿐입니다. 4 부터 7 은 HiveServer2 가 대신 다니는 길이라 <strong>내 컴퓨터에는 그 주소가 없습니다</strong>.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '#hb-fig1', title: '상자 하나가 서버 한 대', body: '상자에 적힌 글자는 그 서버에서 돌아가는 프로그램입니다. 맨 아래 워커 상자는 역할이 <strong>둘</strong>입니다.' },
            { el: '#hb-fig5', title: '주소가 가리키는 상자', body: '주소 조각에서 나가는 화살표를 따라가 봅니다. 다섯 서버는 <strong>ZooKeeper</strong> 로, 큐 이름 하나만 ResourceManager 로 갑니다.' },
            { el: '#hb-fig6', title: '쿼리 한 건의 길', body: '번호 1 부터 7 까지가 순서입니다. 내가 직접 가는 곳은 1 과 3 두 자리뿐입니다.' }
        ]
    },

    // ==========================================
    // 하둡 카드 여섯 장 (입문)
    // ==========================================
    'hadoop-cards': {
        analogy: '카드 하나가 개념 하나. 점이 흐르는 방향이 데이터와 요청이 가는 방향이다',
        anchor: '.hc-host',
        embedKeep: ['.hc-grid'],
        embedHide: ['.hc-hero', '.hc-real'],
        explain: {
            '.hc-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'cluster': return '워커 상자의 두 색 칸이 두 역할입니다. 파랑 칸이 저장(DataNode), 벽돌색 칸이 계산 조각을 띄우는 NodeManager 입니다. 같은 상자라서 <strong>데이터 있는 자리에서 계산</strong>합니다.';
                    case 'hdfs': return '점이 세 갈래로 흘러가는 것이 세 벌 복제입니다. DataNode 하나가 꺼져도 같은 번호 조각이 <strong>다른 두 대</strong>에 남아 있습니다.';
                    case 'yarn': return '벽돌색 네모(T)가 워커로 내려가는 것이 계산 조각 배치입니다. 어느 워커로 갈지 정할 때 <strong>데이터 조각이 있는 워커</strong>를 먼저 찾습니다.';
                    case 'hive': return '점이 1 부터 5 까지 순서대로 한 바퀴 돕니다. 2 에서 Metastore 가 돌려주는 답은 데이터가 아니라 <strong>HDFS 경로</strong>입니다.';
                    case 'zookeeper': return 'HiveServer2 가 켜질 때 올라가는 점이 <strong>등록</strong>입니다. 그래서 주소에 HiveServer2 이름을 적지 않아도 찾아갈 수 있습니다.';
                    case 'jdbc': return '주소 조각 다섯 개가 상자 셋으로 갑니다. 회색은 ZooKeeper, 먹색 둘은 HiveServer2, 벽돌색 하나만 <strong>YARN 큐</strong>입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.hc-legend', title: '색 네 가지', body: '파랑은 저장, 벽돌색은 계산, 먹색은 Hive 서버, 회색은 ZooKeeper 입니다. 점은 지금 가고 있는 데이터나 요청입니다.' },
            { el: '[data-card="jdbc"]', title: '주소 한 줄이 가리키는 곳', body: '주소 조각에서 나가는 점을 따라가 봅니다. 다섯 서버는 <strong>ZooKeeper</strong> 입니다.', waitFor: 'click' },
            { el: '[data-card="hive"]', title: '쿼리 한 건의 길', body: '점이 1 부터 5 까지 순서대로 돕니다. 내가 직접 말하는 상대는 <strong>HiveServer2</strong> 하나입니다.' }
        ]
    },

    // ==========================================
    // 데이터 건네기 카드 여덟 장 (입문)
    // ==========================================
    'data-handoff': {
        analogy: '방법은 여덟이지만 오가는 모양은 넷. 테이블, 파일, 토픽, API 중 무엇을 누가 얼마나 자주 옮기나',
        anchor: '.dh-host',
        embedKeep: ['.dh-grid'],
        embedHide: ['.dh-hero', '.dh-real'],
        explain: {
            '.dh-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'grant': return '함정은 <strong>권한이 곧 전달</strong>이라는 것입니다. 팀 B 가 테이블을 지우거나 바꿀 수 있는 권한까지 받으면 팀 A 의 데이터가 흔들립니다. SELECT 만 줍니다.';
                    case 'batch': return '함정은 <strong>운영 DB 가 느려지는 것</strong>입니다. 새벽에 전체를 읽으면 서비스가 같은 DB 를 쓰는 동안 느려집니다. 증분 복사에는 갱신 시각 컬럼이 있어야 합니다.';
                    case 'cdc': return '함정은 <strong>순서와 중복</strong>입니다. 같은 행이 두 번 바뀌면 메시지도 둘이고, 받는 쪽이 마지막 것만 남겨야 합니다. 배치보다 설정할 것이 많습니다.';
                    case 'file': return '함정은 <strong>「다 썼다」는 신호</strong>입니다. 파일을 쓰는 중에 읽으면 반쪽만 읽습니다. _SUCCESS 표시 파일로 끝났음을 알립니다.';
                    case 'topic': return '함정은 <strong>보존 기간</strong>입니다. 7일 보존이면 8일 멈춘 소비자는 앞 하루치를 영영 못 받습니다. 그래서 파일과 같이 두는 팀이 많습니다.';
                    case 'api': return '함정은 <strong>호출 수</strong>입니다. 리포트 화면이 한 줄에 한 번씩 부르면 화면 하나에 요청 수백 번이 됩니다. 목록은 한 번에 나눠 받는 방식이어야 합니다.';
                    case 'log': return '함정은 <strong>남기는 쪽이 서비스 팀</strong>이라는 것입니다. 로그 한 줄이 빠지면 뒤의 모든 자리가 빕니다. 요청서에 필드와 언제 남기는지를 적어 둡니다.';
                    case 'reverse': return '함정은 <strong>낡은 값</strong>입니다. 매일 새로 계산하면 서비스는 최대 하루 전 값을 봅니다. 그것이 괜찮은 용도(세그먼트)에만 씁니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.dh-legend', title: '색 네 가지', body: '파랑은 놓여 있는 것, 벽돌색은 흐르는 것, 먹색은 부르는 것, 회색은 옮기는 도구입니다. 점이 몰려 지나가면 배치입니다.' },
            { el: '[data-card="file"]', title: '팀 간에 가장 흔한 것', body: '파일을 놓고 경로만 알려 줍니다. 점이 한 번 몰려 들어가고, 받는 쪽이 나중에 읽어 갑니다.', waitFor: 'click' },
            { el: '[data-card="api"]', title: 'API 는 조회용', body: '건 하나가 요청 하나입니다. 228만 건을 이렇게 받지는 않습니다.' }
        ]
    },

    // ==========================================
    // Hadoop, Hive, Spark 자리 카드 여섯 장 (입문)
    // ==========================================
    'cluster-roles': {
        analogy: '세 이름은 프로그램이고 노드는 자리다. 워커 한 대의 1층 저장, 2층 자리 배분은 같이 쓰고 3층 프로그램만 다르다',
        anchor: '.cr-host',
        embedKeep: ['.cr-grid'],
        embedHide: ['.cr-hero', '.cr-real'],
        explain: {
            '.cr-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'nodes': return '헷갈리는 것은 <strong>엣지 노드</strong>입니다. 클러스터 안이지만 데이터도 계산도 없는 서버입니다. 내가 명령을 치는 자리이고, Spark 의 driver 가 여기서 뜨는 경우가 많습니다.';
                    case 'layers': return '헷갈리는 것은 <strong>NodeManager 와 executor 의 차이</strong>입니다. NodeManager 는 늘 켜져 있으면서 ResourceManager 가 배분한 자리(컨테이너)를 자기 서버에 띄우는 담당이고 executor 는 그 자리를 받아 작업 동안만 도는 프로세스입니다.';
                    case 'hive': return '헷갈리는 것은 <strong>Hive 가 계산을 안 한다</strong>는 점입니다. HiveServer2 는 계획을 세우고 결과를 모을 뿐, 세는 일은 Tez 컨테이너가 합니다. Hive 3 까지는 엔진을 Spark 로 바꾸는 설정도 있었습니다(Hive 4 에서 빠졌습니다).';
                    case 'spark': return '헷갈리는 것은 <strong>driver 가 뜨는 자리</strong>입니다. 클라이언트 모드면 내 엣지 노드에, 클러스터 모드면 워커의 컨테이너 하나에 뜹니다. 엣지 노드를 닫으면 클라이언트 모드 작업은 같이 죽습니다.';
                    case 'shared': return '헷갈리는 것은 <strong>Trino 는 YARN 을 안 쓴다</strong>는 점입니다. 자기 워커 서버가 따로 있고 Metastore 목록과 HDFS 파일만 빌려 씁니다. 그래서 YARN 큐 이름이 없습니다.';
                    case 'names': return '헷갈리는 것은 <strong>Spark 는 두 층에 걸쳐 있다</strong>는 점입니다. 엔진이면서 사람이 쓰는 Spark SQL 과 DataFrame 도 갖습니다. Hive 는 엔진이 없어서 Tez 를 빌립니다(Hive 3 까지는 Spark 도).';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '[data-card="layers"]', title: '워커 한 대의 단면', body: '1층 저장과 2층 자리 배분은 Hive 와 Spark 가 같이 씁니다. 다른 것은 <strong>3층의 프로그램</strong>뿐입니다.' },
            { el: '[data-card="spark"]', title: 'driver 와 executor', body: 'Spark 는 작업마다 driver 하나를 띄우고, driver 가 워커에 executor 를 띄웁니다. spark-submit 으로 낸 작업에는 HiveServer2 같은 상주 서버가 없습니다.', waitFor: 'click' },
            { el: '[data-card="names"]', title: '이름표 정리', body: 'Hadoop 은 아래 두 층의 이름입니다. Hive 와 Spark 는 그 위에서 도는 프로그램입니다.' }
        ]
    },

    // ==========================================
    // 데이터 엔지니어 첫 6개월 카드 여섯 장 (입문)
    // ==========================================
    'de-first-months': {
        analogy: '저장소는 수급, 모델, 부품, 실시간 네 층이고 새로 온 사람은 수급, 모델, 실시간, 부품 순서로 옮겨 갔다. 점이 가는 방향이 데이터와 코드가 가는 방향이다',
        anchor: '.dm-host',
        embedKeep: ['.dm-grid'],
        embedHide: ['.dm-hero', '.dm-real'],
        explain: {
            '.dm-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'map': return '헷갈리는 것은 <strong>DAG 가 데이터를 만들지 않는다</strong>는 점입니다. DAG 는 순서와 시각이고, 표를 어떻게 만드나는 SQL 모델에 있습니다. 파일 수가 가장 많은 층이 SQL 모델인 이유입니다.';
                    case 'extract': return '헷갈리는 것은 <strong>파이썬 파일이 하는 일</strong>입니다. 읽고 쓰는 것은 YAML 과 부품이 하고, 파이썬은 언제 돌리나만 적습니다. 원천을 바꾸려면 YAML 을 봅니다.';
                    case 'dbt': return '헷갈리는 것은 <strong>순서를 누가 정하나</strong>입니다. 사람이 적지 않습니다. SQL 안의 ref 를 보고 도구가 태스크를 잇습니다. 순서를 따로 적으면 두 곳이 어긋납니다.';
                    case 'operator': return '헷갈리는 것은 <strong>Spark 가 계산 엔진이 아니라는 점</strong>입니다. 이 저장소에서 Spark 는 읽고 쓰는 커넥터이고, repartition 이나 broadcast 같은 성능 조절 설정이 하나도 없습니다.';
                    case 'flink': return '헷갈리는 것은 <strong>워터마크</strong>입니다. 지연이 아니라 「이 시각까지는 다 왔다」고 보는 기준선입니다. 10초 늦게 긋고, 그 선이 지난 뒤 온 것이 늦은 로그입니다.';
                    case 'ship': return '헷갈리는 것은 <strong>PR 라벨</strong>입니다. 이 저장소는 flink 라벨을 붙이면 test 배포가 돕니다. 장식이 아니라 스위치입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '[data-card="map"]', title: '저장소는 네 층', body: '층은 넷입니다. 파일 수가 가장 많은 층은 <strong>SQL 모델</strong>이고, 실제 로직이 거기 있습니다.' },
            { el: '[data-card="extract"]', title: '첫 달의 일', body: '표 하나를 매일 복사하는 DAG 한 장입니다. 두 파일인데 첫 두 주의 커밋이 거의 다 붙습니다. 그 팀의 규칙을 처음 밟기 때문입니다.', waitFor: 'click' },
            { el: '[data-card="flink"]', title: '셋째 달의 일', body: '실시간 잡 하나를 전부 만듭니다. 원천에 맞는 커넥터가 없어서 <strong>Java 클래스를 처음부터</strong> 직접 만들었습니다.' }
        ]
    },

    // ==========================================
    // 타겟팅 카드 아홉 장 (입문)
    // ==========================================
    'targeting-cards': {
        analogy: '조건은 캠페인에 놓여 있고 유저 정보는 요청과 함께 온다. 둘을 대 보는 자리가 광고 서버이고, 목록은 배치가 만든다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'meet': return '헷갈리는 것은 <strong>조건을 누가 갖고 있나</strong>입니다. 유저가 아니라 캠페인이 갖고 있습니다. 유저 쪽에서 오는 것은 나이, 지역, 세그먼트 목록 같은 정보뿐이고, 판단은 광고 서버가 합니다.';
                    case 'funnel': return '헷갈리는 것은 <strong>막대의 뜻</strong>입니다. 남은 개수가 아니라 「앞 단계에서 얼마나 남았나」입니다. 타겟 조건만 3.5% 이고 나머지 셋은 각각 55%, 50%, 69% 쯤 남깁니다. 그래서 타겟 조건이 가장 큰 필터입니다.';
                    case 'types': return '헷갈리는 것은 <strong>여덟 가지가 서로 다른 기술이 아니라는 점</strong>입니다. 광고 서버가 보기에는 전부 「이 사람이 어느 목록에 들어 있나」입니다. 이름은 목록을 어떻게 만들었나에 따라 붙습니다.';
                    case 'segment': return '헷갈리는 것은 <strong>세그먼트와 오디언스</strong>입니다. 세그먼트는 조건 한 벌이고 오디언스는 그 조건으로 만든 사람 목록입니다. 실무에서는 둘을 섞어 부르지만, 배치가 만드는 것은 목록 쪽입니다.';
                    case 'custom': return '헷갈리는 것은 <strong>해시</strong>입니다. 이메일을 그대로 올리지 않고 한 방향으로 바꾼 값을 올립니다. 플랫폼도 같은 방식으로 바꾼 회원 이메일과 비교하므로, 양쪽 다 원문을 상대에게 보이지 않고 맞출 수 있습니다.';
                    case 'lookalike': return '헷갈리는 것은 <strong>확장 비율의 분모</strong>입니다. 시드의 10% 가 아니라 전체 회원의 10% 입니다. 그래서 시드 8만 명에서 10% 확장이 140만 명이 됩니다.';
                    case 'retarget': return '헷갈리는 것은 <strong>누가 기록을 남기나</strong>입니다. 광고 플랫폼이 아니라 광고주 사이트에 심어 둔 픽셀이 남깁니다. 그래서 광고주가 픽셀을 안 심으면 리타겟팅 목록은 비어 있습니다.';
                    case 'freqcap': return '헷갈리는 것은 <strong>어디에서 세나</strong>입니다. 이 데모에서는 캠페인이 아니라 사람과 광고의 짝마다 셉니다. 회원 A 에게 광고 9931 은 2회, 광고 7720 은 3회처럼 짝마다 다른 값을 갖습니다.';
                    case 'signal': return '헷갈리는 것은 <strong>왜 열린 RTB 는 못 찾는 사람이 생기나</strong>입니다. 쿠키는 브라우저마다 다르고 지워지기도 합니다. 같은 사람이 폰과 PC 에서 다른 쿠키를 갖고, 광고주 쪽 목록에는 그중 하나만 있을 수 있습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 네 가지와 점선', body: '파랑은 놓여 있는 목록, 벽돌색은 지금 오는 것, 먹색은 정하는 서버, 회색은 만드는 작업입니다. 점선 상자는 광고주가 적어 둔 조건입니다.' },
            { el: '[data-card="meet"]', title: '가장 먼저 볼 것', body: '조건은 왼쪽에 놓여 있고 유저 정보는 오른쪽에서 옵니다. 광고 서버가 둘을 대 봅니다.', waitFor: 'click' },
            { el: '[data-card="segment"]', title: '목록은 누가 만드나', body: '사람이 조건을 적고, 배치 작업이 매일 새벽 목록을 만듭니다. 광고 서버는 만들어진 목록을 읽기만 합니다.' }
        ]
    },

    // ==========================================
    // 후보풀 그림 다섯 장 (입문)
    // ==========================================
    'candidate-pool': {
        analogy: '풀은 켜져 있는 캠페인 전부 하나. 요청마다 키가 달라 꺼내는 조각이 다를 뿐이고, Lookalike 은 풀이 아니라 사람 목록을 만든다',
        anchor: '.cp-host',
        embedKeep: ['.cp-page'],
        embedHide: ['.cp-hero', '.cp-sec > h2', '.cp-one', '.cp-real'],
        explain: {
            // 그림을 누르면 그 그림이 말로 안 한 것 하나
            '.cp-sec': ({ el }) => {
                switch (el.dataset.fig) {
                    case '1': return '헷갈리는 것은 <strong>풀을 누가 만드나</strong>입니다. 플랫폼이 아니라 광고주들입니다. 저마다 적어 둔 캠페인 중 켜져 있는 것이 모인 것이 풀이고, 플랫폼이 만드는 것은 색인입니다.';
                    case '2': return '헷갈리는 것은 <strong>매일 새벽</strong>입니다. 그것은 사람 목록(세그먼트)의 주기이고, 풀은 광고주가 켜고 끄는 그 순간에 그 줄만 바뀝니다. 12만 건 × 1KB 는 120MB 라 서버 한 대 메모리에 다 들어갑니다.';
                    case '3': return '헷갈리는 것은 <strong>풀이 나뉘어 보이는 이유</strong>입니다. 사이트별로 다른 광고가 뜨는 것은 풀이 달라서가 아니라 지면 키로 걸러진 조각이 달라서입니다. 미리 나뉘는 것은 광고 상품과 나라 정도입니다.';
                    case '4': return '헷갈리는 것은 <strong>후보가 두 층</strong>이라는 점입니다. DSP 안에서 수천 건 중 1건을 고르고, 거래소 위에서 DSP 30곳의 1건끼리 다시 겨룹니다. 담장 안은 이 두 층이 하나로 접힙니다.';
                    case '5': return '헷갈리는 것은 <strong>같은 번호가 두 군데</strong>라는 점입니다. 프로필의 6001 은 「이 사람이 들어 있다」이고 캠페인 조건의 6001 은 「이런 사람에게」입니다. 색인의 키가 그 둘을 잇고, 풀 12만 건은 그대로입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 네 가지와 점선', body: '파랑은 놓여 있는 목록, 벽돌색은 지금 오는 것, 먹색은 정하는 서버, 회색은 만드는 작업입니다. 점선 상자는 광고주가 적어 둔 조건입니다.' },
            { el: '#cp-fig1', title: '풀은 어디서 오나', body: '광고주 셋이 저마다 한 줄씩 적고, 켜진 줄만 광고 서버 메모리의 색인으로 갑니다. 그 색인이 풀입니다.', waitFor: 'click' },
            { el: '#cp-fig5', title: 'Lookalike 이 만드는 것', body: '위 줄의 새벽 배치가 번호 6001 을 사람에게 붙이고, 아래 줄의 캠페인 조건에 같은 번호가 적혀 있습니다. 둘이 색인에서 만납니다.' }
        ]
    },

    // ==========================================
    // 광고 후보풀 지도 그림 다섯 장 (입문)
    // ==========================================
    'pool-map': {
        analogy: '광고주가 적는 칸은 다섯 그룹이고 요청의 다른 단계에서 쓰인다. 캠페인에는 회원 명단이 아니라 세그먼트 번호가 적히고, 후보는 요청마다 꺼낸다. 맞춤타겟과 Lookalike 은 같은 칸에 넣을 번호를 만드는 갈래다',
        anchor: '.pm-host',
        embedKeep: ['.pm-page'],
        embedHide: ['.pm-hero', '.pm-key', '.pm-sec > h2', '.pm-one', '.pm-read', '.pm-real'],
        explain: {
            // 그림을 누르면 그 그림이 말로 안 한 것 하나
            '.pm-sec': ({ el }) => {
                switch (el.dataset.fig) {
                    case '1': return '헷갈리는 것은 <strong>칸이 언제 읽히나</strong>입니다. 광고주가 저장할 때가 아니라 요청이 올 때마다 단계별로 읽힙니다. 같은 칸 안에서는 하나만 맞으면 되고, 칸과 칸 사이는 모두 맞아야 꺼냅니다.';
                    case '2': return '헷갈리는 것은 <strong>번호가 누구를 가리키나</strong>입니다. 317 은 회원 한 명이 아니라 160만 명이 든 목록입니다. 맞춤타겟 5051 과 Lookalike 6001 도 같은 종류이고, 묶은 쪽만 다릅니다.';
                    case '3': return '헷갈리는 것은 <strong>명단이 어디 있나</strong>입니다. 캠페인에는 번호만 있고, 누가 들었는지는 사람마다 적혀 있습니다. 같은 칸 안에서는 번호 하나만 맞으면 됩니다.';
                    case '4': return '헷갈리는 것은 <strong>매일 무엇이 바뀌나</strong>입니다. 캠페인 칸이 아니라 사람에게 붙은 번호가 밤마다 바뀝니다. 후보는 미리 뽑아 두지 않고 요청이 올 때 꺼냅니다.';
                    case '5': return '헷갈리는 것은 <strong>두 쪽이 만나는 자리</strong>입니다. ① 에서 사람 쪽 번호를 읽고, ② 에서 그 번호로 광고 쪽 후보풀을 찾습니다. 모델이 일하는 것은 그 뒤 ④ 입니다.';
                    case '6': return '헷갈리는 것은 <strong>Lookalike 이 흐름을 바꾸나</strong>입니다. 바꾸지 않습니다. 칸에 넣을 번호를 하나 새로 만들 뿐이고, 요청 때의 다섯 단계는 그대로입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 네 가지와 점선', body: '파랑은 놓여 있는 목록, 벽돌색은 지금 오는 것과 따라가 볼 번호, 먹색은 정하는 서버, 회색은 만드는 작업입니다. 점선 상자는 광고주가 적어 둔 조건입니다.' },
            { el: '#pm-fig1', title: '칸이 쓰이는 단계', body: '왼쪽 칸 다섯 그룹이 가운데 단계로 하나씩 이어집니다. 그림을 누르면 위 칸에 덧붙인 설명이 나옵니다.', waitFor: 'click' },
            { el: '#pm-fig5', title: '요청 한 건', body: '흐르는 점이 요청이 지나가는 순서입니다. 사람 쪽 번호를 읽고, 그 번호로 후보풀을 찾습니다.' }
        ]
    },

    // ==========================================
    // Two-Tower 학습 그림 여덟 장 (중급)
    // ==========================================
    'two-tower-training': {
        analogy: '클릭 한 건이 양성 쌍 한 줄이고 같은 배치의 다른 광고가 음성이다. 줄마다 자기 광고 칸을 고르게 하고, 인기 광고 쪽 쏠림은 보정 둘로 푼다. 평가는 다음 날 클릭이 상위 500 안에 드는 비율이다',
        anchor: '.tt-host',
        embedKeep: ['.tt-page'],
        embedHide: ['.tt-hero', '.tt-key', '.tt-sec > h2', '.tt-one', '.tt-cap', '.tt-real'],
        explain: {
            // 그림을 누르면 그 그림이 말로 안 한 것 하나
            '.tt-sec': ({ el }) => {
                switch (el.dataset.fig) {
                    case '1': return '헷갈리는 것은 <strong>두 타워가 언제 만나나</strong>입니다. 마지막 내적에서 한 번뿐입니다. 그래서 광고 쪽 벡터를 회원을 모른 채 미리 만들어 둘 수 있습니다.';
                    case '2': return '헷갈리는 것은 <strong>음성은 어디서 오나</strong>입니다. 로그에는 클릭한 짝만 남깁니다. 음성은 학습할 때 같은 배치의 다른 줄에서 만듭니다.';
                    case '3': return '헷갈리는 것은 <strong>손실 한 줄이 무엇을 계산하나</strong>입니다. 줄마다 네 칸 소프트맥스에서 대각선 칸 확률에 \u2212log 를 씌워 평균합니다. 정답 칸이 오르고 나머지가 내려가면 줄어듭니다.';
                    case '4': return '헷갈리는 것은 <strong>왜 드문 광고에 더 큰 값을 더하나</strong>입니다. 배치에 가끔 오는 광고는 한 번 왔을 때 오지 않은 많은 광고 몫까지 세야, 배치가 광고 전체를 고르게 본 계산에 가까워집니다.';
                    case '5': return '헷갈리는 것은 <strong>같은 광고가 왜 음성이 되나</strong>입니다. 다른 회원이 누른 광고를 음성으로 쓰는데 그 광고가 내 정답과 같으면, 같은 광고를 정답이자 음성으로 셉니다. 그 칸만 뺍니다.';
                    case '6': return '헷갈리는 것은 <strong>무작위 열은 누구의 음성인가</strong>입니다. 네 줄 모두의 음성입니다. 클릭이 없던 새 광고도 한 번씩 「이 회원에게는 아니다」를 배웁니다.';
                    case '7': return '헷갈리는 것은 <strong>왜 AUC 가 아닌가</strong>입니다. 후보 모델은 100만 개 중 위쪽 500개에 정답을 올리는 일을 합니다. 그 일을 그대로 측정하는 것이 Recall@500 입니다.';
                    case '8': return '헷갈리는 것은 <strong>버전 번호</strong>입니다. 다시 학습하면 두 타워가 함께 바뀝니다. 색인을 새로 만든 뒤 회원 타워를 같은 버전으로 바꿔야 점수에 뜻이 있습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 회원 쪽, 벽돌색은 광고 쪽, 먹색은 점수와 손실, 회색은 무작위로 더한 광고입니다. 점선 상자는 광고 벡터를 넣은 목록입니다.' },
            { el: '#tt-fig3', title: '배치 한 번', body: '처음과 학습 뒤, 온도 셋을 눌러 줄마다 정답 칸 확률과 손실이 어떻게 바뀌는지 봅니다.', waitFor: 'click' },
            { el: '#tt-fig8', title: '배포', body: '위 줄은 밤에 한 번, 아래 줄은 요청마다입니다. 두 타워의 버전 번호가 같아야 합니다.' }
        ]
    },

    // ==========================================
    // DCN 과 DIN 모듈 그림 네 장
    // ==========================================
    'dcn-vs-din-slot': {
        analogy: 'pCTR 모델 한 개 안에는 자리가 셋 있다. DIN 은 행동 기록을 줄이는 자리, DCN 은 피처를 섞는 자리라서 DIN 모듈을 더하는 일은 DCN 앞에 모듈 하나를 끼우는 일이다',
        anchor: '.dvd-host',
        embedKeep: ['.dvd-page'],
        embedHide: ['.dvd-hero', '.dvd-key', '.dvd-sec > h2', '.dvd-one', '.dvd-cap', '.dvd-real'],
        explain: {
            '.dvd-sec': ({ el }) => {
                switch (el.dataset.fig) {
                    case '1': return '헷갈리는 것은 <strong>무엇끼리 비교하나</strong>입니다. 같은 자리에 들어가는 모델끼리만 비교합니다. DIN 과 DCN 은 자리가 달라 한 모델에 둘 다 넣습니다.';
                    case '2': return '헷갈리는 것은 <strong>DCN 만 쓸 때 행동 정보가 없나</strong>입니다. 있습니다. 사람이 정한 단위로 미리 센 숫자가 들어갑니다. 사용자 한 사람 단위로 센 숫자는 광고에 따라 바뀌지 않습니다.';
                    case '3': return '헷갈리는 것은 <strong>DIN 모듈을 따로 학습해 넣나</strong>입니다. 아닙니다. 관심 벡터가 광고마다 달라 미리 뽑아 둘 수 없고, 같은 모델 안에서 함께 배웁니다.';
                    case '4': return '헷갈리는 것은 <strong>계보 화살표</strong>입니다. 같은 자리 안에서만 이어집니다. DeepFM 다음이 DCN 인 것도, ESMM 다음이 MMoE 인 것도 아닙니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷', body: '파랑은 ① 행동 기록 정리, 회색은 ② 피처 섞기, 벽돌색은 ③ 답 내기, 먹색은 관심 벡터와 pCTR 입니다.' },
            { el: '#dvd-fig1', title: '세 자리', body: '①과 ③을 바꿔 보면 ②는 그대로입니다.', waitFor: 'click' },
            { el: '#dvd-fig2', title: 'DCN 만과 DIN 모듈', body: '다른 모듈은 파란 칸 하나뿐입니다.' }
        ]
    },

    // ==========================================
    // DIN 모델 구조 그림 다섯 장
    // ==========================================
    'din-architecture': {
        analogy: 'DIN 은 층이 일곱이고 attention 은 그 가운데 두 층, 행동마다 가중치를 매기는 층과 가중치를 곱해 더하는 층에만 들어간다. 광고가 바뀌면 그 두 층만 다시 계산한다',
        anchor: '.din-host',
        embedKeep: ['.din-page'],
        embedHide: ['.din-hero', '.din-key', '.din-sec > h2', '.din-one', '.din-cap', '.din-real'],
        explain: {
            '.din-sec': ({ el }) => {
                switch (el.dataset.fig) {
                    case '1': return '헷갈리는 것은 <strong>attention 이 어디에 있나</strong>입니다. 점선 안의 두 층뿐입니다. 입력, 임베딩, MLP 는 합이나 평균으로 묶던 모델과 같습니다.';
                    case '2': return '헷갈리는 것은 <strong>가중치를 누가 가르치나</strong>입니다. 따로 정답이 없습니다. 클릭 여부 하나로 pCTR 신경망과 함께 학습됩니다.';
                    case '3': return '헷갈리는 것은 <strong>가중치의 합</strong>입니다. DIN 은 softmax 로 나누지 않아 러닝화 광고는 6.20, 커피머신 광고는 2.48 입니다. 관련 행동이 많을수록 사용자 벡터가 커집니다.';
                    case '4': return '헷갈리는 것은 <strong>곱 부분이 왜 들어가나</strong>입니다. 두 벡터가 같은 쪽을 가리킬수록 곱이 커져서, 신경망이 관련 있는 행동을 쉽게 알아봅니다.';
                    case '5': return '헷갈리는 것은 <strong>계산 비용</strong>입니다. 사용자 벡터가 광고마다 달라 미리 만들어 둘 수 없습니다. 후보마다 행동 수만큼 가중치 계산을 다시 합니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 셋과 점선', body: '파랑은 민지 씨의 행동, 벽돌색은 지금 채점하는 광고, 먹색은 가중치와 사용자 벡터입니다. 점선 칸이 attention 입니다.' },
            { el: '#din-fig1', title: '모델 구조', body: '광고를 바꿔 보면 점선 칸 안의 가중치와 관심 벡터만 바뀝니다.', waitFor: 'click' },
            { el: '#din-fig3', title: '평균과 DIN', body: '평균과 DIN 두 광고를 눌러 선의 굵기가 어떻게 바뀌는지 봅니다.' }
        ]
    },

    // ==========================================
    // 학습 데이터 카드 여섯 장 (입문)
    // ==========================================
    'training-cards': {
        analogy: '로그는 그대로 학습 데이터가 되지 않는다. 라벨이 늦게 오고, 배운 자리와 쓰는 자리가 다르고, 자리 효과가 품질로 섞여 든다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'delay': return '헷갈리는 것은 <strong>놓친 전환이 어디로 가나</strong>입니다. 사라지는 것이 아니라 「안 샀다」로 학습에 들어갑니다. 그래서 기다리지 않으면 라벨이 없는 게 아니라 <strong>틀린 라벨</strong>이 생깁니다.';
                    case 'ssb': return '헷갈리는 것은 <strong>왜 클릭한 것만으로 배우면 안 되나</strong>입니다. 클릭한 사람은 이미 관심이 있는 사람이라, 그들만 보고 배운 확률을 아직 안 누른 노출 전체에 쓰면 맞지 않습니다.';
                    case 'position': return '헷갈리는 것은 <strong>보정이 무엇을 되돌리나</strong>입니다. 클릭 수를 늘리는 것이 아니라, 그 자리에서 눈길이 닿았을 확률로 나누는 것입니다. 1위는 100%로 나누니 그대로이고 5위는 15%로 나누니 커집니다.';
                    case 'negsample': return '헷갈리는 것은 <strong>보정을 왜 상수 하나로 못 하나</strong>입니다. 커지는 배수가 확률대마다 다릅니다. 진짜 0.5%는 약 9.4배, 진짜 5%는 약 6.8배 커집니다. 그래서 예측값마다 공식을 통과시킵니다.';
                    case 'convdef': return '헷갈리는 것은 <strong>전체 COPC 가 1.00 인데 왜 문제인가</strong>입니다. 과소와 과대가 서로를 지워 평균만 맞기 때문입니다. 광고주 한 곳씩 보면 2.5배와 20배로 다릅니다.';
                    case 'tenlogs': return '헷갈리는 것은 <strong>왜 Bid 로그가 저장량 1위인가</strong>입니다. 보존은 30일로 가장 짧은데 하루 30억 건이라 그렇습니다. 전환 로그는 2년을 남겨도 28GB 입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 네 가지', body: '파랑은 놓여 있는 데이터, 벽돌색은 지금 오는 것, 먹색은 모델과 서버, 회색은 만드는 작업입니다.' },
            { el: '[data-card="delay"]', title: '가장 먼저 볼 것', body: '클릭은 지금 찍히고 전환은 나중에 옵니다. 언제 학습하느냐가 라벨의 정확도를 정합니다.', waitFor: 'click' },
            { el: '[data-card="tenlogs"]', title: '데이터가 왜 모자라나', body: '요청 3만 건이 있어야 전환 한 건입니다. pCVR 모델이 늘 데이터에 시달리는 이유가 이 줄에 있습니다.' }
        ]
    },

    // ==========================================
    // 서빙 카드 다섯 장 (중급)
    // ==========================================
    'serving-cards': {
        analogy: '예산은 0.1초이고 테이블은 수십 GB 다. 후보를 줄이고, 배치로 묶고, 표를 쪼개는 자리마다 숫자가 정해진다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'retrieval': return '헷갈리는 것은 <strong>내적이 왜 그렇게 빠른가</strong>입니다. 유저 쪽 계산을 요청당 한 번만 하고, 광고 벡터는 미리 만들어 두기 때문입니다. 남는 일은 곱하고 더하는 것뿐입니다.';
                    case 'skew': return '헷갈리는 것은 <strong>어긋남의 방향</strong>입니다. 배치값은 늘 과거라 한쪽으로만 틀립니다. 오늘 활발해진 유저를 항상 낮게 봅니다. 가장 반응이 좋은 유저에게 가장 낮게 입찰하는 것입니다.';
                    case 'batch': return '헷갈리는 것은 <strong>왜 배치를 무한정 못 키우나</strong>입니다. 서버를 줄이는 이득은 금방 포화되는데, 모이기를 기다리는 시간은 계속 선형으로 붙기 때문입니다.';
                    case 'hashing': return '헷갈리는 것은 <strong>97.8%가 부딪치는데 왜 괜찮은가</strong>입니다. 충돌 상대가 대개 노출이 거의 없는 꼬리 광고라 그렇습니다. 문제는 머리끼리 부딪친 200쌍입니다.';
                    case 'embtable': return '헷갈리는 것은 <strong>왜 학습에서 3배가 되나</strong>입니다. 옵티마이저가 값마다 상태를 따로 들기 때문입니다. Adam 은 값 하나가 숫자 세 개가 됩니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 네 가지', body: '파랑은 놓여 있는 데이터, 벽돌색은 지금 오는 것, 먹색은 모델과 서버, 회색은 만드는 작업입니다.' },
            { el: '[data-card="retrieval"]', title: '가장 먼저 볼 것', body: '예산 0.1초 안에 후보 10만 개를 다 볼 수 없습니다. 가벼운 방법으로 먼저 추립니다.', waitFor: 'click' },
            { el: '[data-card="batch"]', title: '서버 수가 정해지는 자리', body: '배치를 키우면 서버가 줄고 지연이 붙습니다. 예산을 안 넘기는 가장 큰 배치를 고릅니다.' }
        ]
    },

    // ==========================================
    // 실험 카드 두 장 (중급)
    // ==========================================
    'experiment-cards': {
        analogy: '숫자는 맞는데 결론이 뒤집힌다. 두 그룹이 같은 양을 샀는지, 비교한 두 집단이 원래 같은 사람들인지를 먼저 본다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'abarms': return '헷갈리는 것은 <strong>왜 더 잘 맞히는 모델이 지나</strong>입니다. 예측이 높아지면 입찰가도 높아져 노출 하나를 더 비싸게 삽니다. 같은 예산으로 살 수 있는 양이 줄어 A 가 18시까지 사는 오후 시간(가치 1.0~1.5)을 B 는 사지 못합니다.';
                    case 'confound': return '헷갈리는 것은 <strong>층을 나누는 일이 무엇을 하나</strong>입니다. 원래 비슷한 사람끼리만 비교하게 만듭니다. 층 안에서는 노출 여부가 거의 무작위에 가까워져, 남은 차이가 광고 효과에 가깝습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '[data-card="abarms"]', title: '먼저 정할 것', body: '지표의 분모입니다. 예산이 남으면 요청당, 예산을 다 쓰면 같은 돈당이 맞습니다.', waitFor: 'click' },
            { el: '[data-card="confound"]', title: '두 무리가 같은 사람들인가', body: '광고는 살 것 같은 사람에게 먼저 갑니다. 그 쏠림을 걷어내야 효과가 보입니다.' }
        ]
    },

    // ==========================================
    // 인과추론 카드 네 장 (중급)
    // ==========================================
    'causal-cards': {
        analogy: '광고가 진짜 만든 차이를 측정하는 네 방법. 무엇을 손에 쥐고 있느냐가 방법을 정한다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'rct': return '헷갈리는 것은 <strong>무작위 배정이 왜 모르는 특성까지 같게 만드나</strong>입니다. 배정을 사람의 특성과 무관하게 정하기 때문입니다. 특성이 무엇인지 알 필요가 없고, 이름을 몰라도 두 무리에 비슷한 비율로 섞입니다.';
                    case 'did': return '헷갈리는 것은 <strong>왜 두 번 빼나</strong>입니다. 한 번 빼면 계절이나 지역 차이가 남습니다. 대조지역의 변화를 「광고가 없었어도 일어났을 변화」로 보고 한 번 더 빼면 그것이 걷힙니다. 이 뺄셈은 두 지역이 나란히 움직였을 때만 성립합니다.';
                    case 'rdd': return '헷갈리는 것은 <strong>왜 컷 근처만 보나</strong>입니다. 멀리 떨어진 구간을 비교하면 품질 차이가 섞입니다. 같은 데이터에서 4점대와 9점대를 비교하면 2.80%p 가 나오는데, 진짜 점프는 0.65%p 입니다.';
                    case 'iv': return '헷갈리는 것은 <strong>왜 나누면 확대가 되나</strong>입니다. 배정 효과 안에는 노출되지 않은 6만 명 몫이 0 으로 섞여 있습니다. 노출된 4만 명 몫만 남기려면 그 비율로 나눠 줘야 합니다. 순응률이 낮을수록 나눗셈이 커져 추정치가 널뜁니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '[data-card="rct"]', title: '가장 먼저 볼 것', body: '동전 하나가 두 무리를 같게 만듭니다. 나머지 셋은 동전을 못 쓸 때의 차선입니다.', waitFor: 'click' },
            { el: '[data-card="did"]', title: '같은 데이터, 다른 답', body: '한 번만 빼면 계절과 지역이 섞입니다. 두 번 빼야 광고 몫이 남습니다.' }
        ]
    },

    // ==========================================
    // 탐색과 채점 카드 네 장 (중급)
    // ==========================================
    'explore-cards': {
        analogy: '노출을 어떻게 나누고 그 결과를 어떻게 채점하나. 넷 다 그날의 매출과 다음 날의 정보를 맞바꾼다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'abmab': return '헷갈리는 것은 <strong>이긴 소재의 구간은 오히려 좁다</strong>는 점입니다. 밴딧이 그쪽에 트래픽을 몰아줬기 때문입니다. 밴딧은 이긴 쪽을 아주 잘 알고 진 쪽을 잘 모르는 성적표를 남깁니다.';
                    case 'ucbctx': return '헷갈리는 것은 <strong>왜 4,000회를 겪고도 못 정하나</strong>입니다. 뭉친 평균이 4.75%와 5.0%로 너무 가깝기 때문입니다. 조합마다 보면 8%와 3%처럼 격차가 큰데, 평균이 그 격차를 서로 지워 버립니다.';
                    case 'remedies': return '헷갈리는 것은 <strong>왜 역확률 가중은 고정을 못 푸나</strong>입니다. 배분은 그대로 두고 학습 가중치만 고치기 때문입니다. 노출이 0 건인 광고는 고를 확률도 0 이라 나눗셈에서 아예 빠집니다.';
                    case 'dr': return '헷갈리는 것은 <strong>왜 하나만 맞아도 되나</strong>입니다. 예측이 맞으면 빗나간 몫이 0 에 가까워 가중이 거의 안 걸리고, 성향점수가 맞으면 그 가중이 예측의 오차를 정확히 메워 주기 때문입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '[data-card="abmab"]', title: '가장 먼저 볼 것', body: '밴딧은 클릭을 더 법니다. 대신 진 소재에 대한 성적표가 흐려집니다.', waitFor: 'click' },
            { el: '[data-card="remedies"]', title: '떼어 주는 몫과 되살리는 속도', body: '한 세대에 주는 몫이 클수록 빨리 되살아납니다. 그 몫이 그날 포기하는 매출입니다.' }
        ]
    },

    // ==========================================
    // 위치 1 추론과 LTR 카드 12장 (중급)
    // ==========================================
    'rank-score-cards': {
        analogy: '점수의 순서는 맞는데 크기가 틀리는 두 경우. 1위로 두고 낸 점수는 커지고, pairwise 점수는 크기를 모른다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'p-learn': return '헷갈리는 것은 <strong>위치를 넣으면 위치가 품질을 대신하지 않나</strong>입니다. 위치 피처가 있으면 위치가 만든 클릭 차이를 위치 피처가 가져가고, 광고 피처에는 위치와 상관없는 차이만 남습니다. 위치를 빼면 그 차이가 광고 ID 와 집계 피처로 새어 들어갑니다.';
                    case 'p-serve': return '헷갈리는 것은 <strong>왜 하필 1위인가</strong>입니다. 순서만 보면 모두 같은 위치이기만 하면 됩니다. 1위는 가장 잘 보이는 자리에서의 품질이라 해석이 쉽고, 위치 효과도 1위를 1.0 으로 두고 측정하기 때문에 곱하기가 간단해집니다.';
                    case 'p-inflate': return '헷갈리는 것은 <strong>AUC 는 그대로인데 왜 문제인가</strong>입니다. AUC 는 순서만 측정해서 커진 크기를 못 봅니다. 크기는 예측 합 대비 실제 클릭 합의 비율로 봐야 드러납니다.';
                    case 'p-fix': return '헷갈리는 것은 <strong>위치 효과 표가 하나면 되나</strong>입니다. 광고가 3개 나올 때와 5개 나올 때 2위의 위치 효과가 다를 수 있습니다. 그래서 광고 개수별로, 지면별로 따로 둡니다.';
                    case 'p-swap': return '헷갈리는 것은 <strong>어느 위치로 고정하든 순서는 같지 않나</strong>입니다. 위치 효과가 모든 광고에 같은 비율로 붙을 때만 그렇습니다. 모델이 위치와 광고의 조합을 배우면 고정값이 순서를 바꿉니다.';
                    case 'p-unseen': return '헷갈리는 것은 <strong>데이터를 더 모으면 해결되나</strong>입니다. 기존 랭킹이 1위에 올리지 않는 광고는 아무리 오래 모아도 1위 기록이 생기지 않습니다. 탐색 트래픽으로 위치를 섞어 보여 주거나, 위치를 따로 배우는 구조를 씁니다.';
                    case 'l-kinds': return '헷갈리는 것은 <strong>서빙에서도 쌍으로 비교하나</strong>입니다. 아닙니다. 학습만 쌍으로 하고, 서빙에서는 광고 하나에 점수 하나를 냅니다. 그래서 서빙 구조를 바꾸지 않고 학습 방식만 바꿀 수 있습니다.';
                    case 'l-scale': return '헷갈리는 것은 <strong>점수를 그냥 시그모이드에 넣으면 되지 않나</strong>입니다. 넣으면 숫자는 나오지만 그 크기는 학습이 정한 것이 아닙니다. 실제 클릭률에 맞춰 바꾸는 함수를 따로 맞춰야 합니다.';
                    case 'l-bid': return '헷갈리는 것은 <strong>요청 단위 AUC 가 올랐는데 왜 손해인가</strong>입니다. 요청 단위 AUC 는 같은 검색 안의 순서만 봅니다. 입찰가를 곱하는 순간 다른 검색에서 온 광고와 크기를 비교하게 되는데, 그 크기는 측정한 적이 없습니다.';
                    case 'l-clicked': return '헷갈리는 것은 <strong>버린 검색에는 정보가 없나</strong>입니다. 있습니다. 어느 광고도 눌리지 않았다는 사실과, 그 검색에만 나온 광고가 있습니다. 학습을 빠르게 하는 대신 그 정보를 버리는 것입니다.';
                    case 'l-skip': return '헷갈리는 것은 <strong>1위 A 는 왜 봤다고 보나</strong>입니다. 위에서 아래로 읽는다고 가정하면 2위를 누른 사람은 1위를 지나 내려왔을 가능성이 높습니다. 그래서 A 를 보고도 안 누른 것으로 볼 수 있고, 이 쌍이 광고의 차이를 담습니다.';
                    case 'l-depth': return '헷갈리는 것은 <strong>쌍 수를 맞추면 되지 않나</strong>입니다. 요청마다 쌍의 가중치를 쌍 수로 나누면 검색 하나가 같은 몫으로 들어갑니다. 대신 경쟁이 센 검색을 세게 배우던 장점도 같이 사라집니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '[data-card="p-inflate"]', title: '가장 먼저 볼 것', body: '순서는 맞는데 크기가 커집니다. 아래 위치의 광고일수록 더 커집니다.', waitFor: 'click' },
            { el: '[data-card="l-bid"]', title: '같은 문제가 학습 쪽에서', body: 'pairwise 점수도 크기를 모릅니다. 입찰가를 곱하는 순간 순서가 뒤집힐 수 있습니다.' }
        ]
    },

    // ==========================================
    // 학습 파이프라인 카드 다섯 장 (입문)
    // ==========================================
    'pipeline-cards': {
        analogy: '모델은 사람이 만드는 것이 아니라 매일 04:00 에 도는 태스크 일곱 개가 만든다. 알람은 어느 태스크가 멈췄나부터 본다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'dag': return '헷갈리는 것은 <strong>알람에 적힌 이름</strong>입니다. pctr_daily 는 태스크 일곱 개 전체의 이름이지 실패한 태스크의 이름이 아닙니다. 알람 뒤에 붙은 build_features 같은 태스크 이름이 진짜 자리입니다.';
                    case 'sensor': return '헷갈리는 것은 <strong>센서가 계산을 하지 않는다는 점</strong>입니다. 파티션이 있나 없나만 1분마다 봅니다. 그런데 이 태스크가 없으면 23개만 온 채로 다음 태스크가 시작되고, 모델은 오류 없이 반쪽 데이터로 학습됩니다.';
                    case 'rerun': return '헷갈리는 것은 <strong>왜 처음부터 다시 돌리지 않나</strong>입니다. 1, 2 의 결과가 이미 파티션에 놓여 있고 그 사이 입력이 안 바뀌었기 때문입니다. 멈춘 태스크부터 돌리면 129분이 100분으로 줍니다.';
                    case 'backfill': return '헷갈리는 것은 <strong>학습을 30번 하지 않는다는 점</strong>입니다. 백필은 라벨과 피처 파티션 30개를 다시 만드는 일이고, 모델은 그 30개가 다 준비된 뒤 한 번 학습합니다. 그래서 한 날이 63분입니다.';
                    case 'idempotent': return '헷갈리는 것은 <strong>덧붙이기가 왜 위험한가</strong>입니다. 결과가 틀리는 것이 아니라 두 번 들어간 줄이 두 배로 학습됩니다. 절반에서 죽었다 다시 돌리면 그 절반 시간대의 로그만 2배 가중이 됩니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 네 가지', body: '파랑은 놓여 있는 데이터와 끝난 태스크, 벽돌색은 알람과 실패와 지금 도는 태스크, 먹색은 모델과 서버, 회색은 만드는 작업입니다.' },
            { el: '[data-card="dag"]', title: '가장 먼저 볼 것', body: '태스크 일곱 개가 04:00 부터 06:09 까지 순서로 돕니다. 알람은 이 중 어느 태스크가 멈췄나를 말합니다.', waitFor: 'click' },
            { el: '[data-card="idempotent"]', title: '다시 돌려도 되는 조건', body: '덮어쓰기면 몇 번 돌려도 같은 행 수입니다. 이 조건이 있어야 재실행과 백필을 안심하고 합니다.' }
        ]
    },

    // ==========================================
    // 모델 버전 카드 네 장 (입문)
    // ==========================================
    'version-cards': {
        analogy: '모델 이름은 재료 넷을 가리키는 이름이다. 재료를 적어 두지 않으면 지난주 모델을 다시 만들 수 없다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'recipe': return '헷갈리는 것은 <strong>모델 파일이 곧 모델이 아니라는 점</strong>입니다. 파일은 결과이고 코드, 데이터, 설정, 환경 넷이 원인입니다. 파일만 남기면 「왜 이 값이 나왔나」와 「다시 만들기」 둘 다 못 합니다.';
                    case 'registry': return '헷갈리는 것은 <strong>레지스트리가 파일 저장소가 아니라는 점</strong>입니다. 파일은 저장소에 있고 표는 그 파일이 무엇으로 만들어졌고 지금 어떤 상태인지를 적습니다. 서버가 읽는 것은 표의 「운영」 줄입니다.';
                    case 'lineage': return '헷갈리는 것은 <strong>질문이 거꾸로 간다는 점</strong>입니다. 만들 때는 데이터에서 배포로 가지만 물을 때는 배포에서 데이터로 갑니다. 그래서 학습 실행 번호가 데이터 파티션 목록을 들고 있어야 합니다.';
                    case 'diff': return '헷갈리는 것은 <strong>코드가 같은데 왜 다른가</strong>입니다. 코드는 재료 넷 중 하나입니다. 8월 20일 파티션이 백필로 바뀌었고 라이브러리가 올라갔고 시드를 적어 두지 않았으니, 남은 셋이 다 달랐습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '[data-card="recipe"]', title: '가장 먼저 볼 것', body: '모델 하나는 재료 넷이 학습을 한 번 지나 나온 결과입니다. 넷이 다 같아야 같은 모델입니다.', waitFor: 'click' },
            { el: '[data-card="registry"]', title: '표 한 장', body: '버전마다 재료와 지표와 상태를 적습니다. 서버는 「운영」인 줄의 모델을 올립니다.' },
            { el: '[data-card="diff"]', title: '다시 만들면 왜 다른가', body: '데이터 버전, 라이브러리, 시드. 이 셋을 적어 두고 맞추면 같은 값이 나옵니다.' }
        ]
    },

    // ==========================================
    // Docker 와 CI 카드 네 장 (입문)
    // ==========================================
    'ci-cards': {
        analogy: '이미지는 코드 아래 층까지 함께 빌드한 파일 하나이고, CI 는 커밋마다 그 이미지를 만들어 검사 세 가지를 통과시킨다. 걸린 커밋은 저장소에 오르지 않는다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'envdrift': return '헷갈리는 것은 <strong>코드가 같은데 왜 값이 다른가</strong>입니다. 코드는 맨 위 한 층이고 그 아래 라이브러리 버전이 하나 달랐습니다. 이미지는 그 아래 층까지 함께 빌드해 노트북과 서버를 같게 만듭니다.';
                    case 'image': return '헷갈리는 것은 <strong>모델 파일이 왜 이미지에 없나</strong>입니다. 이미지는 코드가 바뀔 때 만들고 모델은 매일 새벽 바뀝니다. 바뀌는 주기가 다르니 따로 두고, 서버가 뜰 때 내려받습니다.';
                    case 'pipeline': return '헷갈리는 것은 <strong>CI 가 통과하면 서버에 올라간 것인가</strong>입니다. 아닙니다. 이미지가 저장소에 오른 것까지입니다. 서버 12대에 올리는 것은 배포이고 다른 절차입니다.';
                    case 'gates': return '헷갈리는 것은 <strong>유닛 테스트를 다 통과했는데 왜 또 검사하나</strong>입니다. 유닛은 함수 하나씩만 봅니다. 서버를 켜서 요청과 응답의 모양과 속도를 보는 것이 계약 테스트이고, 이미지 층의 위험과 크기를 보는 것이 이미지 검사입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 네 가지', body: '파랑은 놓여 있는 것(파일, 이미지, 저장소), 벽돌색은 지금 오는 것(커밋), 먹색은 서버, 회색은 만드는 작업(빌드, 테스트, 검사)입니다.' },
            { el: '[data-card="envdrift"]', title: '가장 먼저 볼 것', body: '같은 코드와 같은 모델 파일인데 노트북과 서버의 값이 다릅니다. 다른 것은 그 아래 층입니다.', waitFor: 'click' },
            { el: '[data-card="gates"]', title: 'CI 검사 세 가지', body: '가장 싼 유닛 테스트가 맨 앞에서 돕니다. 유닛 48초, 계약 2분 30초, 이미지 검사 52초. 하나라도 걸리면 거기서 멈춥니다.' }
        ]
    },

    // ==========================================
    // 추론 서버 카드 네 장 (입문)
    // ==========================================
    'inference-cards': {
        analogy: '학습 파일은 ONNX 로 바꿔 올리고, 서버는 웜업까지 끝낸 41초에 readiness probe 를 통과한다. 후보 800건은 한 텐서로 한 번에, 두 버전은 같이 올려 두고 설정 한 줄로 바꾼다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'format': return '헷갈리는 것은 <strong>바꾸면 파일이 작아지나</strong>입니다. 가중치 38MB 는 그대로입니다. 줄어드는 것은 서버가 함께 올려야 하는 프레임워크 1.2GB 와 파이썬 코드이고, 그 자리에 런타임 0.8GB 만 남습니다.';
                    case 'load': return '헷갈리는 것은 <strong>적재가 끝났는데 왜 20초를 더 기다리나</strong>입니다. 첫 계산 몇 번이 느리기 때문입니다. 더미 요청 200건으로 웜업을 먼저 하고 나서 readiness probe 를 통과시킵니다. 안 그러면 실제 요청이 느린 첫 계산을 겪습니다.';
                    case 'batch': return '헷갈리는 것은 <strong>800번 부르면 왜 800배가 아니라 32배인가</strong>입니다. 건당 계산 0.0036ms 는 양쪽이 같습니다. 다른 것은 호출마다 붙는 오버헤드 0.116ms 이고, 그것이 800번 쌓여 93ms 가 됩니다.';
                    case 'twoversions': return '헷갈리는 것은 <strong>두 버전을 같이 두는 비용이 어디서 드나</strong>입니다. 신경망 38MB 는 둘을 올려도 76MB 라 비용이 거의 없습니다. 비용은 임베딩 표에서 듭니다. 버전마다 27.7GB 라 55.4GB 가 됩니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 네 가지', body: '파랑은 놓여 있는 것(모델 파일, 임베딩 표, 설정), 벽돌색은 지금 오는 것(요청), 먹색은 서버, 회색은 만드는 작업(변환, 웜업, 추론)입니다.' },
            { el: '[data-card="load"]', title: '가장 먼저 볼 것', body: '서버는 켜지자마자 답하지 않습니다. 41초 중 20초가 웜업이고, 그 뒤에 readiness probe 를 통과합니다.', waitFor: 'click' },
            { el: '[data-card="batch"]', title: '예산 8ms 안에 드는 쪽', body: '후보 800건을 한 텐서로 넣으면 3.0ms, 하나씩 부르면 96ms 입니다. 호출마다 붙는 오버헤드가 차이를 만듭니다.' }
        ]
    },

    // ==========================================
    // 서빙과 감시 카드 여섯 장 (중급)
    // ==========================================
    'ops-cards': {
        analogy: '모델이 서버에 오른 뒤 매일 보는 자리 여섯. 어디서 재느냐, 무엇이 되돌아오느냐, 어느 층이 먼저 흔들리느냐가 여기서 정해진다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'fourplaces': return '헷갈리는 것은 <strong>분위수는 더할 수 없다</strong>는 점입니다. 기다린 시간의 p99 2.97ms 와 추론의 p99 10.77ms 를 더하면 13.74ms 인데 체류 시간의 p99 는 11.19ms 입니다. 가장 오래 기다린 요청과 가장 오래 걸린 추론이 같은 요청일 이유가 없기 때문입니다.';
                    case 'retry': return '헷갈리는 것은 <strong>왜 요청량 1.8% 차이로 결과가 뒤집히나</strong>입니다. 재시도가 만든 추가 부하가 초과율을 올리고, 올라간 초과율이 재시도를 더 만드는 피드백이 멈추지 않는 지점이 그 사이에 있기 때문입니다. 부르는 쪽과 받는 쪽의 타임아웃이 다르면 재시도는 조용히 두 배가 됩니다.';
                    case 'fourlayers': return '헷갈리는 것은 <strong>왜 매출부터 보면 안 되나</strong>입니다. 4층은 모든 사고가 섞여 도착하는 자리라, 매출이 5% 빠졌다는 사실만으로는 아무것도 알 수 없습니다. 라벨이 필요 없는 1층과 2층이 즉시 확정되니 거기부터 봅니다.';
                    case 'threefeeds': return '헷갈리는 것은 <strong>같은 이름의 피처가 학습과 서빙에서 다른 곳에서 온다</strong>는 점입니다. 서빙은 카운터에서 지금 값을 읽고, 학습은 아카이브 로그로 그 시점의 값을 다시 만듭니다. 이 둘이 어긋나는 것이 학습과 서빙의 피처 어긋남입니다.';
                    case 'onlineloop': return '헷갈리는 것은 <strong>보정과 재학습이 고치는 것이 다르다</strong>는 점입니다. 보정은 출력 확률의 눈금만 바꾸고 재학습은 가중치 전체를 바꿉니다. 그래서 갱신 주기가 수 분과 하루로 다르고, 둘을 고르는 것이 아니라 쌓습니다.';
                    case 'k8spath': return '헷갈리는 것은 <strong>Service 는 서버가 아니다</strong>는 점입니다. 고정 주소와 살아 있는 Pod 목록을 적어 둔 것이라 점선 상자로 그렸습니다. 요청을 실제로 처리하는 것은 Pod 이고, Service 는 어느 Pod 로 보낼지만 정합니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 네 가지와 점선', body: '파랑은 놓여 있는 데이터, 벽돌색은 지금 오는 것, 먹색은 모델과 서버, 회색은 만드는 작업입니다. 점선 상자는 적어 둔 규칙과 주소입니다.' },
            { el: '[data-card="fourplaces"]', title: '가장 먼저 볼 것', body: '지연은 「얼마」가 아니라 「어디서 측정한 얼마」입니다. 같은 요청에 시계 넷이 걸려 있습니다.', waitFor: 'click' },
            { el: '[data-card="fourlayers"]', title: '사고가 나면 어디부터', body: '라벨 없이 즉시 확정되는 위 두 층부터 봅니다. 매출은 모든 사고가 섞여 도착하는 자리입니다.' }
        ]
    },

    // ==========================================
    // 데이터와 모델 카드 여덟 장 (중급)
    // ==========================================
    'data-model-cards': {
        analogy: '로그가 학습 데이터가 되고 모델이 후보를 고르는 자리 여덟. 언제 붙이나, 어느 윈도우로 만드나, 무엇을 미리 계산해 두나가 여기서 정해진다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'logjoin': return '헷갈리는 것은 <strong>기다리기가 왜 공짜가 아닌가</strong>입니다. 7일 윈도우가 닫힌 뒤 조인하면 라벨은 정확하지만 모델은 일주일 늦은 세상을 배웁니다. 먼저 쓰고 고치기는 신선하지만 라벨을 두 번 만드는 파이프라인이 필요합니다.';
                    case 'rank1': return '헷갈리는 것은 <strong>순서가 맞는데 왜 고치나</strong>입니다. 순서만 쓰는 랭킹에는 문제가 없지만, 확률 크기를 쓰는 입찰가(eCPM)에는 3번 자리 광고가 1번 기준으로 커져 들어갑니다. 그래서 계수 0.40 을 곱해 내려 잡습니다.';
                    case 'fanout': return '헷갈리는 것은 <strong>30 과 11 의 차이 19 가 비용이 아니다</strong>는 점입니다. 비용은 목적지를 하나 더 붙일 때 나옵니다. 층이 없으면 잡 5개를 고치고 배포 승인 5번이고, 층이 있으면 0개입니다.';
                    case 'aggwindow': return '헷갈리는 것은 <strong>왜 에러가 안 나나</strong>입니다. 누출된 피처도 서빙에서 값을 내놓으니 파이프라인은 멀쩡히 돕니다. 오프라인 AUC 0.894 가 실서빙 0.779 로 떨어진 뒤에야 보입니다.';
                    case 'din': return '헷갈리는 것은 <strong>유저 표현이 왜 하나가 아닌가</strong>입니다. 어텐션은 후보 광고를 보고 이력에 가중치를 주니, 같은 유저라도 후보 광고마다 표현이 새로 계산됩니다. 후보가 50개면 50번 계산합니다.';
                    case 'ann': return '헷갈리는 것은 <strong>2% 만 보는데 왜 괜찮은가</strong>입니다. 인덱스가 벡터를 비슷한 것끼리 묶어 두어, 유저 벡터와 가까운 군집만 열어 봅니다. 진짜 1위를 가끔 놓치는 대신 128.8ms 가 3.4ms 가 됩니다.';
                    case 'centroid': return '헷갈리는 것은 <strong>임계값과 확장 비율이 같은 것</strong>이라는 점입니다. 유사도 순으로 정렬한 줄을 어디서 자르느냐가 1%, 5%, 10% 슬라이더입니다. 시드가 이질적이면 평균 하나가 어느 쪽도 아닌 빈 자리에 놓여 중심점을 여럿 둡니다.';
                    case 'rtsegment': return '헷갈리는 것은 <strong>TTL 이 왜 꼭 필요한가</strong>입니다. 활성 검색자에 1시간을 걸지 않으면 세그먼트가 한 방향으로만 커져 타겟팅이 무뎌집니다. 배치 세그먼트와 부딪히면 스트리밍이 이깁니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 네 가지와 점선', body: '파랑은 놓여 있는 데이터, 벽돌색은 지금 오는 것, 먹색은 모델과 서버, 회색은 만드는 작업입니다. 점선 상자는 적어 둔 규칙과 계수입니다.' },
            { el: '[data-card="logjoin"]', title: '가장 먼저 볼 것', body: '로그 셋을 요청 번호로 붙여야 정답이 생깁니다. 전환은 며칠 뒤에 오니 언제 붙이느냐가 정답의 정확도입니다.', waitFor: 'click' },
            { el: '[data-card="aggwindow"]', title: '오프라인 점수를 못 믿을 때', body: '피처 윈도우와 라벨 시각이 겹치면 정답이 피처에 새어 듭니다. 윈도우는 D-1 자정에서 자릅니다.' }
        ]
    },

    // ==========================================
    // 배포 카드 다섯 장 (입문)
    // ==========================================
    'deploy-cards': {
        analogy: '새 모델은 한 번에 다 바뀌지 않는다. 1퍼센트부터 넓히고, 게이트 하나가 닫히면 가중치 한 줄로 되돌린다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'shadow': return '헷갈리는 것은 <strong>섀도로는 무엇을 못 보나</strong>입니다. 지연과 예측 분포는 보이지만 클릭은 안 보입니다. 나간 광고가 옛 모델 것이라 새 모델의 점수에는 결과가 붙지 않습니다.';
                    case 'canary': return '헷갈리는 것은 <strong>1퍼센트 단계가 무엇을 보는 자리인가</strong>입니다. 5분에 모이는 클릭이 79건뿐이라 모델 품질은 못 봅니다. 서버가 죽지 않나만 보는 자리입니다.';
                    case 'gates': return '헷갈리는 것은 <strong>게이트가 왜 넷인가</strong>입니다. 앞의 둘은 서버가 멀쩡한가이고 뒤의 둘은 모델이 돈을 버는가입니다. 서버가 멀쩡해도 COPC 가 어긋나면 넓히지 않습니다.';
                    case 'rollback': return '헷갈리는 것은 <strong>14분 중 기계가 쓴 시간이 1분뿐</strong>이라는 점입니다. 나머지는 사람이 보고 정하고 확인한 시간입니다. 게이트를 미리 적어 두면 판단 5분이 없어집니다.';
                    case 'warmup': return '헷갈리는 것은 <strong>느린 30초가 모델 탓이 아니라는 점</strong>입니다. readiness probe 를 언제 통과시키느냐의 문제입니다. 웜업 20초를 넣고 통과를 미루면 그 구간이 사라집니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 네 가지', body: '파랑은 놓여 있는 것, 벽돌색은 지금 오는 것, 먹색은 모델과 서버, 회색은 만드는 작업입니다. 점선은 미리 적어 둔 게이트 조건입니다.' },
            { el: '[data-card="canary"]', title: '가장 먼저 볼 것', body: '가중치 한 줄이 1, 10, 50, 100 을 정합니다. 단계마다 머무는 시간과 보는 것이 다릅니다.', waitFor: 'click' },
            { el: '[data-card="rollback"]', title: '되돌리기가 빠른 이유', body: '파드를 끄는 것이 아니라 요청이 가는 길을 바꾸는 일입니다. 옛 파드가 떠 있어 초 단위입니다.' }
        ]
    },

    // ==========================================
    // 배치 추론 카드 세 장 (입문)
    // ==========================================
    'batch-infer-cards': {
        analogy: '요청마다 계산할 것과 새벽에 미리 만들어 둘 것을 나눈다. 그 선이 서버 대수와 한 달 비용을 정한다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'precompute': return '헷갈리는 것은 <strong>38배가 어디서 나오나</strong>입니다. 같은 사람이 하루 16.3번 요청하고, 새벽 배치는 한 명에 0.86ms 로 요청 때의 2.0ms 보다 쌉니다. 이 두 차이를 곱하면 38배입니다.';
                    case 'cache': return '헷갈리는 것은 <strong>적중률과 평균 시간의 관계</strong>입니다. 못 찾은 요청만 2ms 를 쓰므로 평균은 적중률로 섞입니다. 적중 80% 면 0.56ms 이고 100% 면 0.20ms 입니다.';
                    case 'cost': return '헷갈리는 것은 <strong>GPU 가 왜 세 대인가</strong>입니다. 2,639 QPS 면 두 대로 되는데, 한 대가 빠지면 부하율이 1.15 로 넘어갑니다. 예비 한 대가 비용의 3분의 1 입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '[data-card="precompute"]', title: '가장 먼저 볼 것', body: '새벽에 한 번 전원 몫을 만들어 두면 요청 때는 꺼내 쓰기만 합니다.', waitFor: 'click' },
            { el: '[data-card="cost"]', title: '대수가 비용을 정합니다', body: '초당 요청 수와 한 대가 감당하는 양으로 대수가 나오고, 대수에 시간당 값을 곱하면 한 달 비용입니다.' }
        ]
    },

    // ==========================================
    // 분산 학습 카드 네 장 (중급)
    // ==========================================
    'distributed-cards': {
        analogy: '데이터는 나누면 빨라지고 임베딩은 나누면 들어간다. 장을 늘릴수록 합치는 시간이 붙어 효율이 내려간다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'dataparallel': return '헷갈리는 것은 <strong>넷이면 왜 네 배가 아닌가</strong>입니다. 계산은 넷으로 나뉘는데 기울기를 합치는 시간은 안 나뉩니다. 그래서 3.5배이고 효율이 86% 입니다.';
                    case 'embshard': return '헷갈리는 것은 <strong>표가 큰데 왜 느리지 않나</strong>입니다. 배치 하나가 건드리는 줄이 유저 2억 줄 중 1,024줄뿐이기 때문입니다. 표 전체가 아니라 그 줄만 오갑니다.';
                    case 'sync': return '헷갈리는 것은 <strong>무엇을 맞바꾸나</strong>입니다. 동기는 시간을 잃고 비동기는 최신 값을 잃습니다. 실무는 신경망을 동기로, 임베딩을 비동기로 섞습니다.';
                    case 'speedup': return '헷갈리는 것은 <strong>효율이 왜 내려가나</strong>입니다. 장이 하나 늘 때마다 합치기와 기다림이 5.3% 씩 붙습니다. 16장이면 절반 가까이가 그 몫입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '[data-card="dataparallel"]', title: '가장 먼저 볼 것', body: '같은 모델을 GPU 마다 두고 데이터만 나눕니다. 기울기를 평균 내어 넷이 같은 모델을 유지합니다.', waitFor: 'click' },
            { el: '[data-card="embshard"]', title: '한 장에 안 들어가는 것', body: '신경망은 들어가고 임베딩 표는 안 들어갑니다. 표만 따로 서버에 나눠 둡니다.' }
        ]
    },

    // ==========================================
    // 카나리 배포 놀이터 (중급)
    // ==========================================
    'canary': {
        analogy: '같은 새 모델이라도 어느 단계에서 재느냐에 따라 판정이 달라진다. 1퍼센트에서는 클릭이 적어 모델 품질을 아예 못 읽는다',
        anchor: '.cn-controls',
        embedKeep: ['.cn-controls', '.cn-metrics', '.cn-verdict', '.cn-gates', '.cn-charts'],
        embedHide: ['.demo-prereq', '.demo-intro', '.demo-steps', '.cn-intro', '.demo-tldr', '.demo-next', '.demo-practice'],
        explain: {
            '.cn-stage-btn': ({ el }) =>
                `단계를 <strong>${el.textContent.trim()}</strong> 로 바꿨습니다. ` +
                '이 단계의 5분 윈도우에 모이는 요청과 클릭이 달라지고, 클릭이 1,600건을 넘어야 COPC 를 읽습니다. ' +
                '값은 그대로인데 <strong>판정이 바뀌는 것</strong>이 이 놀이터의 핵심입니다.',
            '#cn-over': ({ value, prev }) =>
                `8ms 초과율을 <strong>${prev.toFixed(2)}% → ${value.toFixed(2)}%</strong> 로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                `${value > 6 ? '게이트 6% 를 넘어 <strong>서버 쪽 게이트가 닫힙니다.</strong> 모델 품질과 무관하게 되돌립니다' : '게이트 6% 안이라 서버 쪽은 통과입니다'}.`,
            '#cn-err': ({ value, prev }) =>
                `오류율을 <strong>${prev.toFixed(2)}% → ${value.toFixed(2)}%</strong> 로 바꿨습니다. ` +
                `${value > 0.1 ? '0.1% 를 넘으면 응답을 못 준 요청이 생긴 것이라 바로 되돌립니다' : '0.1% 안이면 응답은 다 나가고 있습니다'}.`,
            '#cn-copc': ({ value, prev }) =>
                `COPC 를 <strong>${prev.toFixed(2)} → ${value.toFixed(2)}</strong> 로 바꿨습니다. ` +
                `1 에서 ${Math.abs(value - 1).toFixed(2)} 떨어져 있습니다. ` +
                `${Math.abs(value - 1) > 0.05 ? '게이트 폭 0.05 밖이라 <strong>읽을 수 있는 단계라면 탈락</strong>입니다' : '게이트 폭 0.05 안입니다'}. ` +
                '다만 1퍼센트 단계에서는 클릭이 모자라 이 값을 아예 안 봅니다.',
            '#cn-ctr': ({ value, prev }) =>
                `클릭률 차이를 <strong>${prev.toFixed(1)}% → ${value.toFixed(1)}%</strong> 로 바꿨습니다. ` +
                `${value < -2 ? '옛 모델보다 2% 넘게 떨어졌습니다. 서버는 멀쩡한데 <strong>돈이 새는 조용한 고장</strong>이 이 모양입니다' : '옛 모델 대비 허용 범위 안입니다'}.`,
            '.cn-preset-btn': ({ el }) =>
                `<strong>${el.textContent.trim()}</strong> 프리셋을 적용했습니다. ` +
                '게이트 표와 오른쪽 막대가 같이 바뀝니다. 단계를 1퍼센트와 10퍼센트로 번갈아 눌러 같은 값의 판정이 어떻게 달라지는지 봅니다.'
        },
        tour: [
            { el: '.cn-stage-row', title: '단계부터 고릅니다', body: '1퍼센트는 5분, 10퍼센트와 50퍼센트는 30분입니다. 단계마다 모이는 클릭 수가 달라 <strong>읽을 수 있는 게이트</strong>가 달라집니다.' },
            { el: '.cn-metrics', title: '클릭이 모여야 읽습니다', body: 'COPC 는 클릭이 적으면 우연으로 흔들립니다. 흔들림 폭이 게이트 폭 0.05 보다 넓으면 <strong>판정하지 않습니다.</strong>', waitFor: 'click' },
            { el: '#cn-copc', title: '그날 아침을 재현해 보기', body: 'COPC 를 <strong>1.09</strong> 로 올리고 단계를 10퍼센트로 바꾸면 되돌림 판정이 나옵니다.', waitFor: 'input' },
            { el: '.cn-gates', title: '넷 다 열려야 넓힙니다', body: '앞의 둘은 서버가 멀쩡한가, 뒤의 둘은 모델이 돈을 버는가입니다. 하나라도 닫히면 가중치를 0 으로 되돌립니다.' }
        ]
    },

// ==========================================
    // 스트림 집계 카드 네 장 (입문)
    // ==========================================
    'window-cards': {
        analogy: '「최근 1시간 클릭 수」 하나에 정할 것이 셋이다 — 윈도우를 어떻게 자르나, 언제 닫나, 닫힌 뒤 온 클릭은 어디로 보내나',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'windows': return '헷갈리는 것은 <strong>텀블링 윈도우가 왜 최근 1시간이 아닌가</strong>입니다. 윈도우가 정각에만 나오니 15:59 요청도 14:00~15:00 값을 받습니다. 요청 시각이 정각에서 멀수록 묵는데 그 폭이 0분에서 59분입니다.';
                    case 'watermark': return '헷갈리는 것은 <strong>워터마크가 벽시계 시간이 아니라는 것</strong>입니다. 잡은 시계를 보고 닫지 않고, 지금까지 읽은 클릭의 일어난 시각 중 가장 늦은 것에서 2분을 뺀 값으로 닫습니다. 그래서 잡이 5분 밀려도 윈도우에 들어가는 클릭은 그대로입니다.';
                    case 'late': return '헷갈리는 것은 <strong>버린 클릭이 학습에서도 빠지나</strong>입니다. 아닙니다. 아카이브에는 그대로 쌓여서 하루 뒤 배치가 다 셉니다. 빠지는 것은 그 시각에 서빙이 본 값뿐입니다.';
                    case 'batchvs': return '헷갈리는 것은 <strong>한 건 차이가 왜 문제인가</strong>입니다. 크기가 아니라 방향입니다. 배치 값은 스트림 값보다 늘 크거나 같고 절대 작지 않아서, 한쪽으로만 틀리는 어긋남을 모델이 그대로 배웁니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 네 가지', body: '파랑은 놓여 있는 데이터, 벽돌색은 지금 오는 클릭, 먹색은 서버, 회색은 만드는 작업입니다. 점선은 적어 둔 것입니다.' },
            { el: '[data-card="watermark"]', title: '가장 먼저 볼 것', body: '클릭에는 일어난 시각과 도착한 시각이 따로 있습니다. 윈도우를 언제 닫을지가 이 둘 사이에서 정해집니다.', waitFor: 'click' },
            { el: '[data-card="batchvs"]', title: '학습과 서빙이 다른 값을 보는 자리', body: '같은 한 시간을 스트림은 1,203, 배치는 1,204 로 셉니다. 서빙이 본 값을 로그로 남기면 어긋남이 0 이 됩니다.' }
        ]
    },

    // ==========================================
    // 윈도우 집계 놀이터 (중급)
    // ==========================================
    'window': {
        analogy: '워터마크 한 줄이 곧 하루에 몇 건을 잃고 값이 몇 분 묵는가다 — 그 둘을 맞바꾸는 자리를 직접 움직여 본다',
        anchor: '.wn-controls',
        embedKeep: ['.wn-controls'],
        embedHide: ['.demo-prereq', '.demo-intro', '.demo-steps', '.wn-intro', '.demo-tldr', '.demo-practice', '.demo-next'],
        explain: {
            '#wn-wm': ({ value, prev }) =>
                `워터마크를 <strong>${prev}분 → ${value}분</strong>으로 ${value > prev ? '늘렸' : '줄였'}습니다. ` +
                `${value > prev ? '윈도우가 그만큼 더 기다렸다 닫히니 빠지는 클릭이 줄고, 대신 값이 <strong>그만큼 묵습니다</strong>' : '값은 빨리 나오지만 윈도우가 일찍 닫혀 <strong>빠지는 클릭이 늘어납니다</strong>'}. 아래 막대에서 지금 고른 값이 진한 막대입니다.`,
            '#wn-late': ({ value, prev }) =>
                `2분 넘게 늦는 비율을 <strong>${prev.toFixed(2)}% → ${value.toFixed(2)}%</strong>로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                `${value > prev ? '수집 쪽이 느려지거나 신호가 나쁜 지면이 늘면 이렇게 됩니다. 같은 워터마크에서 <strong>빠지는 클릭이 그대로 따라 올라갑니다</strong>' : '도착이 빨라지면 같은 워터마크로도 <strong>덜 빠집니다</strong>'}.`,
            '#wn-req': ({ value, prev }) =>
                `광고 서버가 값을 읽는 시각을 <strong>15:${String(prev).padStart(2, '0')} → 15:${String(value).padStart(2, '0')}</strong>으로 옮겼습니다. ` +
                '슬라이딩 윈도우는 1분마다 나와 묵는 시간이 거의 그대로이고, 텀블링 윈도우는 정각에서 멀어질수록 <strong>값이 계속 묵습니다</strong>.',
            '.wn-win-btn': ({ el }) =>
                `윈도우 종류를 <strong>${el.textContent.trim()}</strong>로 바꿨습니다. ` +
                '위의 「읽는 윈도우」 칸이 어떻게 달라지는지 보십시오. 텀블링은 정각 구간 하나를 계속 주고, 슬라이딩은 1분마다 새 구간을 줍니다.',
            '.wn-preset-btn': ({ el }) =>
                `<strong>${el.textContent.trim()}</strong> 프리셋을 걸었습니다. ` +
                '지표 셋과 그림 둘이 함께 바뀝니다. 「하루에 빠지는 클릭」과 「값이 묵는 시간」이 서로 반대로 움직이는 것을 기본값과 비교해 보십시오.'
        },
        tour: [
            {
                el: '.wn-metrics',
                title: '숫자 셋을 먼저',
                body: '읽는 윈도우가 <strong>어느 구간</strong>인지, 그 윈도우에서 <strong>몇 건을 세었는지</strong>, 하루로 치면 <strong>몇 건이 빠지는지</strong>입니다. 셋이 함께 움직입니다.'
            },
            {
                el: '#wn-timeline',
                title: '점 하나가 클릭 하나',
                body: '가로는 클릭이 일어난 시각, 세로는 도착까지 걸린 시간입니다. 점선 위로 올라간 벽돌색 점이 <strong>윈도우가 닫힌 뒤에 도착한 클릭</strong>입니다. 점선이 기울어 있는 것은 윈도우 앞쪽 클릭은 더 늦어도 들어가기 때문입니다.'
            },
            {
                el: '#wn-wm',
                title: '직접 움직여 보기',
                body: '<strong>워터마크</strong> 슬라이더를 0분으로 내려 보십시오. 하루에 빠지는 클릭이 몇 건으로 뛰는지 보입니다.',
                waitFor: 'input'
            }
        ]
    },

// ==========================================
    'serving-cost': {
        analogy: '대수는 두 조건 중 큰 쪽이다 — 평시에 부하율 상한을 지키는 대수, 예비가 빠져도 받아 내는 대수',
        anchor: '.sc-controls',
        embedKeep: ['.sc-controls'],
        embedHide: ['.demo-prereq', '.demo-intro', '.demo-steps', '.sc-intro', '.demo-tldr', '.demo-practice', '.demo-next'],
        explain: {
            '#sc-qps': ({ value, prev }) =>
                `요청량을 <strong>${prev.toLocaleString('ko-KR')} → ${value.toLocaleString('ko-KR')} QPS</strong>로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                `대수는 요청량에 비례해 ${value > prev ? '늘지만 올림 때문에 계단으로 오릅니다' : '줄지만 예비 대수 아래로는 안 내려갑니다'}. ` +
                '두 차트의 표시점이 어디로 갔는지 봅니다.',
            '#sc-load': ({ value, prev }) =>
                `부하율 상한을 <strong>${prev.toFixed(2)} → ${value.toFixed(2)}</strong>로 바꿨습니다. ` +
                `${value > prev ? '한 대를 더 채워 쓰니 대수가 줄고 값이 내려갑니다. 대신 요청이 조금만 몰려도 줄이 길어집니다' : '한 대를 덜 채워 쓰니 대수가 늘고 값이 올라갑니다. 대신 요청이 몰려도 여유가 남습니다'}.`,
            '#sc-spare': ({ value, prev }) =>
                `예비 대수를 <strong>${prev}대 → ${value}대</strong>로 바꿨습니다. ` +
                '대수가 적은 GPU 쪽이 먼저 움직입니다. 12대 중 1대가 빠져도 남은 11대가 받아 내지만, 2대 중 1대가 빠지면 못 받아 냅니다.',
            '#sc-cpu-cap': ({ value, prev }) =>
                `CPU 한 대 처리량을 <strong>${prev.toLocaleString('ko-KR')} → ${value.toLocaleString('ko-KR')} QPS</strong>로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                `요청 안에서 만들던 값을 미리 만들어 두면 이쪽이 ${value > prev ? '올라갑니다' : '내려갑니다'}. 대수가 그만큼 ${value > prev ? '줄어듭니다' : '늘어납니다'}.`,
            '#sc-cpu-won': ({ value, prev }) =>
                `CPU 한 대의 시간당 값을 <strong>${prev.toLocaleString('ko-KR')} → ${value.toLocaleString('ko-KR')}원</strong>으로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                '대수는 그대로이고 값만 바뀝니다. 대수를 정하는 것은 처리량과 부하율 상한이지 값이 아닙니다.',
            '#sc-gpu-cap': ({ value, prev }) =>
                `GPU 한 대 처리량을 <strong>${prev.toLocaleString('ko-KR')} → ${value.toLocaleString('ko-KR')} QPS</strong>로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                `${value > prev ? '한 대가 더 받아 내도 예비 한 대는 그대로라, 요청량이 작을 때는 값이 안 내려갑니다' : '한 대가 덜 받아 내니 대수가 늘고 값이 올라갑니다'}.`,
            '#sc-gpu-won': ({ value, prev }) =>
                `GPU 한 대의 시간당 값을 <strong>${prev.toLocaleString('ko-KR')} → ${value.toLocaleString('ko-KR')}원</strong>으로 ${value > prev ? '올렸' : '내렸'}습니다. ` +
                '이 값이 1,920원 아래로 내려가면 기본 요청량에서도 GPU 3대가 CPU 12대보다 쌉니다.',
            '.sc-preset-btn': ({ el }) =>
                `<strong>${el.textContent.trim()}</strong> 프리셋을 적용했습니다. ` +
                '지표 셋과 두 차트가 함께 바뀝니다. 대수가 어느 조건에서 나왔는지는 지표 칸 아래 줄에 있습니다.'
        },
        tour: [
            {
                el: '.sc-metrics',
                title: '지표 셋',
                body: 'CPU 와 GPU 의 한 달 값, 그리고 두 값이 뒤집히는 요청량입니다. ' +
                    '각 칸 아래 줄에 <strong>평시 조건과 고장 조건</strong>의 대수가 같이 적힙니다.'
            },
            {
                el: '.sc-chart-card',
                title: '계단인 이유',
                body: '대수는 올림이라 요청량이 조금 늘어도 값은 한동안 그대로이다가 한 칸씩 뜁니다. ' +
                    '대수가 적은 GPU 쪽 계단이 더 큽니다.'
            },
            {
                el: '#sc-spare',
                title: '직접 움직여보기',
                body: '<strong>예비 대수</strong>를 0으로 내려 봅니다. GPU 가 세 대에서 두 대로 줄며 값이 3분의 1 내려갑니다.',
                waitFor: 'input'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '슬라이더와 프리셋을 움직일 때마다 여기에 지금 일어난 일이 적힙니다.'
            }
        ]
    },

'stats-cards': {
        analogy: '측정한 값은 참값이 아니다. 노출 40,000 에서 나온 1.21% 는 한 번 뽑아 본 값이고, 그 흔들림보다 차이가 커야 다르다고 말할 수 있다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'sample': return '헷갈리는 것은 <strong>무엇이 흔들리나</strong>입니다. 참 클릭률 1.21% 는 내내 한 값입니다. 흔들리는 것은 노출 40,000 을 뽑아 측정한 값이고, 화면의 숫자가 바로 그 측정한 값입니다.';
                    case 'se': return '헷갈리는 것은 <strong>왜 4배를 모아야 절반이 되나</strong>입니다. 노출 수가 루트 안의 분모에 있어서, 4배면 루트 4 인 2 로 나뉩니다. 폭을 10분의 1 로 줄이려면 100배가 필요합니다.';
                    case 'interval': return '헷갈리는 것은 <strong>95% 가 무엇의 95% 인가</strong>입니다. 참값은 움직이지 않고 구간이 매번 움직입니다. 그래서 「참값이 이 안에 있을 확률」이 아니라 「구간이 참값을 포함하는 횟수」입니다.';
                    case 'tstat': return '헷갈리는 것은 <strong>p 값이 무엇의 확률인가</strong>입니다. 차이가 없을 때 이만하거나 더 큰 차이가 우연히 나올 확률이지, 차이가 없을 확률이 아닙니다. 그래서 0.084 는 「차이가 없다」가 아닙니다.';
                    case 'ttest': return '헷갈리는 것은 <strong>왜 문턱이 1.96 이 아닌가</strong>입니다. 흔들림의 참값을 모르고 30건으로 어림했기 때문입니다. 자유도 58 이면 2.00, 자유도 10 이면 2.23, 자유도 100 이면 1.98 로 1.96 에 다가갑니다.';
                    case 'variance': return '헷갈리는 것은 <strong>F 라는 이름이 둘인 것</strong>입니다. 두 무리의 분산이 같은지 보는 F 검정은 분산 둘을 나눈 값이고, 소재 셋을 한 번에 보는 분산분석은 무리 사이를 무리 안으로 나눈 값입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 네 가지', body: '파랑은 측정한 값, 벽돌색은 참값과 문턱, 먹색은 결론, 회색은 흔들림을 측정하는 계산입니다.' },
            { el: '[data-card="interval"]', title: '가장 먼저 볼 것', body: '95% 는 참값이 구간에 있을 확률이 아닙니다. 100번 뽑으면 구간이 참값을 포함하는 횟수가 95번쯤이라는 뜻입니다.', waitFor: 'click' },
            { el: '[data-card="tstat"]', title: '언제 믿나', body: '차이를 흔들림으로 나눈 값이 문턱 1.96 을 넘는지만 봅니다. 노출을 4배로 모으면 같은 차이에서 값이 2배가 됩니다.' }
        ]
    },

// ==========================================
    // 피처 카드 여섯 장 (중급)
    // ==========================================
    'feature-cards': {
        analogy: '피처는 만드는 주기도 다르고 읽는 곳도 둘이다. 그 둘을 맞추는 일이 피처 엔지니어링의 절반이다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'threepipes': return '헷갈리는 것은 <strong>왜 하나로 통일하지 않나</strong>입니다. 7일 클릭률을 1분마다 다시 세는 것은 값만 비싸고 얻는 것이 없습니다. 반대로 최근 5분 클릭 수를 하루 한 번 만들면 그 피처의 뜻이 사라집니다.';
                    case 'twostores': return '헷갈리는 것은 <strong>왜 저장소가 둘이나 필요한가</strong>입니다. 학습은 과거 어느 시점의 값을 되돌려 읽어야 하고, 서빙은 지금 값 하나를 1ms 안에 읽어야 합니다. 한 저장소가 둘을 다 잘하기 어렵습니다.';
                    case 'freshness': return '헷갈리는 것은 <strong>무엇을 보고 주기를 정하나</strong>입니다. 값이 얼마나 빨리 변하는가와 그 변화가 예측을 얼마나 바꾸는가 둘입니다. 빨리 변해도 예측이 안 바뀌면 자주 만들 이유가 없습니다.';
                    case 'fallback': return '헷갈리는 것은 <strong>무엇으로 채웠는지를 왜 남기나</strong>입니다. 안 남기면 그 요청의 예측이 나빴을 때 모델 탓인지 피처가 없어서인지 못 나눕니다. 폴백 비율이 올라가는 것도 그때 알아챕니다.';
                    case 'rowtovector': return '헷갈리는 것은 <strong>번호를 그냥 넣으면 안 되는 이유</strong>입니다. 광고 번호 8837201 이 4418600 의 두 배라는 뜻이 아닌데, 그대로 넣으면 모델이 없는 크기 관계를 배웁니다.';
                    case 'sequence': return '헷갈리는 것은 <strong>마스크가 왜 따로 필요한가</strong>입니다. 빈 칸을 채운 0 도 번호라서 모델이 계산에 넣습니다. 어디가 진짜인지 알려 주지 않으면 이력 5개인 사람이 0 을 15번 본 사람이 됩니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 네 가지', body: '파랑은 놓여 있는 데이터, 벽돌색은 지금 오는 것과 문제가 되는 자리, 먹색은 모델과 서버, 회색은 만드는 작업입니다.' },
            { el: '[data-card="threepipes"]', title: '가장 먼저 볼 것', body: '피처마다 신선도가 다르고, 신선한 것일수록 자주 돌려야 해서 비쌉니다.', waitFor: 'click' },
            { el: '[data-card="twostores"]', title: '조용히 틀리는 자리', body: '정의는 하나인데 학습과 서빙이 다른 저장소에서 읽습니다. 둘이 어긋나면 오프라인 점수만 오릅니다.' }
        ]
    },

// ==========================================
    // BentoML 카드 다섯 장 (중급)
    // ==========================================
    'bento-cards': {
        analogy: 'BentoML 은 개발 시간을 줄여 주는 대신 요청마다 파이썬 오버헤드를 더한다. 그 오버헤드가 지연 예산에서 얼마인지가 쓸지 말지를 정한다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'byhand': return '헷갈리는 것은 <strong>무엇이 모델마다 다른가</strong>입니다. 일곱 가지 가운데 여섯은 모델이 바뀌어도 거의 그대로이고, 달라지는 것은 입력 변환 하나입니다. 그래서 나머지를 미리 만들어 둔 서빙 프레임워크가 생겼습니다.';
                    case 'service': return '헷갈리는 것은 <strong>BentoML 이 다 해 주지는 않는다</strong>는 점입니다. 입력 변환은 모델마다 달라 직접 씁니다. 웜업도 자동으로 하지 않아 몇 줄을 직접 넣습니다.';
                    case 'bento': return '헷갈리는 것은 <strong>모델이 이미지 안에 들어간다</strong>는 점입니다. 모델만 바꾸려 해도 이미지를 다시 빌드해야 합니다. 매일 새 모델이 나오는 서버라면 매일 새 이미지가 생깁니다.';
                    case 'batching': return '헷갈리는 것은 <strong>동적 배칭이 늘 이득은 아니라는 점</strong>입니다. 요청 하나에 이미 후보 800건이 담겨 있으면 고정 오버헤드 0.116ms 를 나누는 것이 전부라 건당 계산이 1% 만 줄어듭니다. 그 1% 를 위해 대기 1.70ms 가 붙습니다.';
                    case 'workers': return '헷갈리는 것은 <strong>워커를 늘려도 8ms 초과율이 10.69% 아래로 내려가지 않는다</strong>는 점입니다. 워커 수는 처리량과 대기 시간을 바꿉니다. 요청 한 건이 파이썬 서빙 코드를 지나며 붙는 1.68ms 는 워커를 몇 개 두든 그대로입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 네 가지', body: '파랑은 저장된 것, 벽돌색은 들어오는 요청과 비용이 드는 곳, 먹색은 서비스와 서버, 회색은 빌드와 배칭 같은 작업입니다.' },
            { el: '[data-card="byhand"]', title: '가장 먼저 볼 것', body: '추론 서버 1,800줄 가운데 모델마다 달라지는 것은 입력 변환 하나입니다. 나머지는 어느 모델이든 똑같이 필요합니다.', waitFor: 'click' },
            { el: '[data-card="batching"]', title: '켜기 전에 볼 것', body: '요청 하나의 크기를 먼저 봅니다. 이미 크면 배치로 묶어도 얻는 것이 거의 없습니다.' },
            { el: '[data-card="workers"]', title: '워커 수와 한 건의 지연은 다릅니다', body: '워커를 늘리면 처리량이 늘어납니다. 요청 한 건의 지연은 줄지 않습니다.' }
        ]
    },
    // ==========================================
    // 이벤트 한 건 따라가기 기록 (중급) — 실습 환경에서 기록한 응답을 다시 그린다
    // ==========================================
    'pipeline-replay': {
        analogy: '쓰는 길은 초 단위다. 이벤트 한 건은 2초 hold 를 지나 Redis 에 적히고, 처리기가 멈추면 Kafka 에 쌓였다가 늦게 적용될 뿐 사라지지 않는다. 읽는 길은 ms 단위이고 모델 서버 한 번이 거의 다다',
        anchor: '.pr-host',
        embedKeep: ['.pr-page'],
        embedHide: ['.pr-hero', '.pr-sec > h2', '.pr-one', '.pr-real'],
        explain: {
            '#pr-tabs [data-ev]': ({ el }) => {
                switch (el.dataset.action) {
                    case 'START': return 'START 는 <strong>초를 더하지 않습니다</strong>. 세션을 열 뿐입니다. 그래도 Hash 가 처음 생기고 events 가 1 이 됩니다. 보내기 전 값이 전부 (없음) 인 것이 그 때문입니다.';
                    case 'PLAY': return 'PLAY 도 <strong>초를 더하지 않습니다</strong>. 재생 구간을 열고 그 시각을 open_play_ts 에 적어 둡니다. 초는 다음 PAUSE 나 END 가 올 때 시각의 차이만큼 더합니다.';
                    case 'PAUSE': return '<strong>여기서 처음 초가 더해집니다.</strong> PAUSE 의 시각에서 열린 PLAY 의 시각을 빼 12초를 더하고 open_play_ts 를 비웁니다. 이 뺄셈 때문에 PLAY 와 PAUSE 의 순서가 중요합니다.';
                    case 'END': return 'END 는 구간을 닫아 18초를 더하고 completed 를 1 로 둡니다. 누적은 12초와 18초를 더한 <strong>30초</strong>입니다. 이 사용자의 추천 캐시도 이때 지웁니다.';
                    default: return '';
                }
            },
            '#pr-replay': () => '같은 기록을 처음부터 다시 그립니다. 1번과 2번 자리는 바로 차고, 3번 자리에서 <strong>2초</strong>를 기다립니다.',
            '#pr-slow': ({ el }) => el.getAttribute('aria-pressed') === 'true'
                ? '4배 느리게 그립니다. 2초 hold 가 8초로 늘어 3번 자리의 막대가 차는 것이 보입니다. <strong>숫자는 그대로</strong>입니다.'
                : '실제 속도로 돌아왔습니다. 기록한 그대로의 시간입니다.',
            '#pr-lag-range': ({ value }) => {
                const L = window.PIPELINE_REPLAY && window.PIPELINE_REPLAY.lag;
                const f = L && L.frames[Number(value)];
                if (!f) return '';
                if (!f.paused && f.t < L.pause_at) return `${f.t.toFixed(1)}초. 처리기가 도는 중입니다. lag 이 0 이 아니라 80 인 것은 <strong>초당 40건 × hold 2초</strong>만큼 늘 들고 있어서입니다.`;
                if (f.paused && f.t < L.pause_at + 2.5) return `${f.t.toFixed(1)}초. 막 멈췄습니다. 처리기가 <strong>이미 읽어 둔 80건</strong>을 마저 적용해서 lag 이 아직 그대로입니다.`;
                if (f.paused) return `${f.t.toFixed(1)}초. 멈춘 지 ${(f.t - L.pause_at).toFixed(1)}초입니다. 보낸 것은 Kafka 에 쌓이고 lag 이 1초에 40씩 늘어납니다. v11 의 누적 재생 초는 <strong>${f.watch_total}</strong> 에서 멈춰 있습니다.`;
                if (f.lag > 100) return `${f.t.toFixed(1)}초. 다시 켰습니다. 처리기가 쌓인 ${f.buffered}건을 한꺼번에 읽어 들고 있습니다. <strong>hold 2초</strong>가 지나면 적용합니다.`;
                return `${f.t.toFixed(1)}초. 따라잡았습니다. lag 이 평소 값으로 돌아왔고 누적 재생 초가 <strong>${f.watch_total}</strong> 까지 한꺼번에 올랐습니다. 사라진 이벤트는 없습니다.`;
            },
            '#pr-lag-fast': ({ el }) => el.getAttribute('aria-pressed') === 'true'
                ? '2배 빠르게 넘깁니다. 기록은 0.5초마다 하나라 장면 사이의 값은 없습니다.'
                : '기록한 속도로 넘깁니다. 0.5초마다 장면 하나입니다.',
            '.pr-stack button[data-key], .pr-tbl tr[data-key]': ({ el }) => {
                switch (el.dataset.key) {
                    case 'cache_get': return '추천 결과를 캐시해 둔 Redis 를 먼저 봅니다. 결과가 있으면 여기서 답하고 끝납니다. 이 기록은 <strong>캐시에 없을 때</strong> 끝까지 가는 길입니다.';
                    case 'rank': return '후보 영상을 누적 재생 초 순위(ZSet)에서 꺼냅니다. 그림 1의 처리기가 더한 초가 <strong>이 순위</strong>를 만듭니다.';
                    case 'features': return '후보마다 이 사용자의 피처 Hash 를 읽습니다. 명령을 묶어 한 번에 보내서(파이프라인) <strong>왕복이 한 번</strong>입니다. 후보 수만큼 따로 물으면 왕복이 그만큼 늘어납니다.';
                    case 'user_stats': return '이 사용자가 본 영상 목록(Set)과 그 통계를 읽습니다. 왕복은 두 번입니다. 같은 컴퓨터 안이라 기다림보다 <strong>파이썬 쪽 CPU</strong>가 더 깁니다.';
                    case 'video_stats': return '후보 영상들의 누적값을 묶어 읽습니다. 노트북 안의 Redis 왕복은 기다림이 0.1ms 아래입니다. 서버가 다른 기계에 있으면 이 칸이 <strong>네트워크 왕복만큼</strong> 커집니다.';
                    case 'featurize': return '읽은 값을 모델 입력 행렬로 바꿉니다. numpy 라 <strong>0.04ms</strong>입니다.';
                    case 'encode': return '모델 서버에 보낼 JSON 을 만듭니다. CPU 일이고 후보가 늘면 <strong>같이 늘어납니다</strong>.';
                    case 'model_http': return '전체의 <strong>4분의 3</strong>입니다. 네트워크 왕복, 모델 서버가 요청을 모으려고 기다리는 시간, 그쪽 계산이 다 들어 있습니다. 기다리는 시간은 그때그때 달라서, 같은 환경에서 이 구간이 2ms 아래로 내려가기도 하고 9ms 를 넘기도 했습니다.';
                    case 'decode': return '모델 서버의 답 JSON 을 풉니다. 0.02ms 라 거의 보이지 않습니다.';
                    case 'respond': return '점수로 정렬하고 응답 JSON 을 만듭니다. 이 요청에서 <strong>마지막 CPU 일</strong>입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '#pr-tabs', title: '따라갈 이벤트 고르기', body: '다섯 건 가운데 하나를 누르면 그 한 건의 기록이 처음부터 다시 그려집니다. <strong>PAUSE</strong> 에서 처음 초가 더해집니다.', waitFor: 'click' },
            { el: '#pr-trail [data-stop="3"]', title: '시간의 거의 전부', body: '처리기가 2초 들고 있는 자리입니다. 1번과 2번은 몇 ms 안에, 4번과 5번은 그 뒤 0.2초 안에 찹니다.' },
            { el: '#pr-lag-chart', title: '멈춘 12초', body: '회색 띠가 처리기를 멈춘 동안입니다. 위 선(lag)이 자라고 아래 선(누적 재생 초)이 멈췄다가, 다시 켜고 2초 뒤 둘 다 제자리로 돌아옵니다.' },
            { el: '#pr-stack', title: '읽는 길의 5.2ms', body: '옅은 칸이 다른 서버를 기다린 시간입니다. 모델 서버 한 번이 거의 다입니다.' }
        ]
    },
    // ==========================================
    // 질의 하나 따라가기 기록 (중급) — 실습 환경에서 기록한 응답을 다시 그린다
    // ==========================================
    'search-replay': {
        analogy: 'BM25 는 글자가 같은 상품을, kNN 은 뜻이 가까운 상품을 100개씩 찾고 RRF 가 순위만 보고 합친다. 날마다 바뀌는 피처는 새 인덱스를 만들어 별칭을 옮기고, 교체 자체는 22ms 다',
        anchor: '.sr-host',
        embedKeep: ['.sr-page'],
        embedHide: ['.sr-hero', '.sr-sec > h2', '.sr-one', '.sr-real'],
        explain: {
            '#sr-tabs [data-q]': ({ el }) => {
                const q = window.SEARCH_REPLAY && window.SEARCH_REPLAY.queries[Number(el.dataset.q)];
                if (!q) return '';
                const st = q.stages, both = q.hybrid.hits.filter((h) => h.rank_bm25 && h.rank_knn).length;
                if (st.bm25.in === 0) return `「${q.q}」은 BM25 가 <strong>0건</strong>입니다. 상품 이름에는 헤드폰만 있고 이 말은 동의어 사전에도 없습니다. kNN 은 뜻이 가까운 헤드폰을 찾아 100개를 다 채웁니다.`;
                if (st.rrf.in === st.rrf.out) return `「${q.q}」은 BM25 가 사전으로 운동화를 찾아 ${st.bm25.in}건입니다. kNN 은 운동화를 하나도 못 찾았고 1위가 선글라스입니다. 두 목록이 <strong>하나도 안 겹쳐</strong> RRF 1위 자리를 kNN 1위와 BM25 1위가 같은 점수로 나눕니다.`;
                return `「${q.q}」은 BM25 가 ${fmtN(st.bm25.in)}건을 맞췄고, 합친 위 10개 가운데 <strong>${both}개</strong>가 두 목록에 다 있습니다. 글자가 맞는 질의에서는 두 목록이 거의 같아 RRF 가 할 일이 적습니다.`;
                function fmtN(n) { return Number(n).toLocaleString('ko-KR'); }
            },
            '#sr-go': () => '100배 느리게 다시 그립니다. 다섯 칸의 걸린 시간을 더하면 API 안에서 쓴 시간이고, 가장 긴 칸은 <strong>kNN 질의 왕복</strong>입니다.',
            '.sr-shard': ({ el }) => el.dataset.prirep === 'p'
                ? `샤드 ${el.dataset.shard} 의 <strong>primary</strong> 입니다. 쓰기는 여기가 먼저 받고 replica 로 복사합니다. 읽기는 primary 와 replica 가운데 아무 쪽이나 받습니다.`
                : `샤드 ${el.dataset.shard} 의 <strong>replica</strong> 입니다. primary 와 같은 문서를 다른 노드에 둡니다. 그 노드가 꺼져도 검색이 계속되고, 읽기를 나눠 받아 처리량이 늡니다.`,
            '#sr-swap-range': ({ value }) => {
                const W = window.SEARCH_REPLAY && window.SEARCH_REPLAY.swap;
                const p = W && W.series[Number(value)];
                if (!p) return '';
                const t = Math.round(p.t);
                if (p.t >= W.a_window[0] && p.t <= W.a_window[1]) return `${t}초. (가) 지금 읽는 인덱스에 바로 bulk 하는 중입니다. 같은 id 로 다시 넣는 것은 지우고 새로 넣는 일이라 검색과 같은 세그먼트에서 다툽니다. p99 <strong>${p.p99.toFixed(1)}ms</strong>.`;
                if (p.t >= W.b_window[0] && p.t <= W.b_window[1]) return `${t}초. (나) 새 인덱스를 만드는 중입니다. 검색은 아직 옛 인덱스를 읽습니다. 이 실습 환경은 같은 노드 둘이 만들기도 해서 p99 가 <strong>${p.p99.toFixed(1)}ms</strong> 입니다.`;
                if (p.t > W.b_window[1]) return `${t}초. 별칭이 새 인덱스로 옮겨졌습니다. p99 가 평소 값으로 돌아와 <strong>${p.p99.toFixed(1)}ms</strong> 입니다. 옛 인덱스는 남아 있어 별칭만 되돌리면 롤백입니다.`;
                return `${t}초. 아무것도 바꾸지 않는 평소입니다. p99 <strong>${p.p99.toFixed(1)}ms</strong>. 부하를 막 켠 첫 몇 초는 연결을 맺느라 높습니다.`;
            },
            '#sr-swap-fast': ({ el }) => el.getAttribute('aria-pressed') === 'true'
                ? '4배 빠르게 넘깁니다. 기록은 1초마다 하나입니다.'
                : '기록한 속도로 넘깁니다. 82초가 걸립니다.',
            '.sr-tbl tr[data-ph]': ({ el }) => {
                switch (el.dataset.ph) {
                    case 'a': return '(가)는 문서를 바꾸는 동안 검색이 같은 인덱스를 읽습니다. 바꾼 문서를 1초마다 refresh 해 새 세그먼트를 만들고, 그 색인 일이 검색과 같은 노드의 CPU 와 디스크를 나눠 씁니다. 그래서 <strong>p99 가 가장 높습니다</strong>.';
                    case 'create': return '새 인덱스를 replica 0, refresh 끔으로 만듭니다. 만드는 것은 0.2초인데, 그래프의 표시선은 1초마다 찍어서 이 줄의 p99 에는 bulk 의 첫 1초가 섞여 있습니다.';
                    case 'bulk': return 'refresh 를 끄고 replica 없이 넣어서 <strong>3만 건을 4.2초</strong>에 넣었습니다. (가)가 1만 5천 건에 8.8초 걸린 것과 비교합니다. 이 동안 검색은 옛 인덱스를 읽습니다.';
                    case 'refresh': return 'replica 를 켜면 다른 노드로 샤드를 복사하고, refresh 로 넣어 둔 문서를 검색할 수 있게 만듭니다. 복사가 끝나 green 이 될 때까지 기다려 <strong>6.4초</strong>입니다.';
                    case 'forcemerge': return '세그먼트를 하나로 합칩니다. 질의가 볼 세그먼트가 줄고, 지운 표시가 붙은 문서도 이때 정리됩니다. 쓰기가 계속되는 운영 인덱스에는 하지 않고, 쓰기가 끝난 새 인덱스에만 합니다.';
                    case 'swap': return '읽기 별칭을 옛 인덱스에서 새 인덱스로 옮기는 요청 하나입니다. 빼기와 더하기가 한 요청 안에서 같이 일어나 <strong>22ms</strong> 에 끝나고, 그 사이 검색이 비는 순간이 없습니다.';
                    case 'after': return '교체 뒤 30초의 p99 평균입니다. 세그먼트가 하나인 새 인덱스를 읽습니다. 이 값이 <strong>평소 p99</strong> 입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '#sr-tabs', title: '질의 고르기', body: '셋을 차례로 눌러 봅니다. 「헤드셋」은 BM25 가 0건, 「스니커즈」는 두 목록이 하나도 안 겹칩니다.', waitFor: 'click' },
            { el: '#sr-stages', title: '시간이 어디서 드나', body: '다섯 칸이 차례로 찹니다. 가장 긴 칸은 kNN 질의 왕복이고, RRF 와 거르기는 1ms 도 안 됩니다.' },
            { el: '#sr-nodes', title: '샤드 지도', body: '샤드 둘이 노드 둘에 primary 와 replica 로 나뉘어 있습니다. 노드 하나가 꺼져도 샤드 0 과 1 이 다 남습니다.' },
            { el: '#sr-swap-chart', title: '두 방법의 p99', body: '붉은 띠가 바로 bulk, 파란 띠가 새 인덱스 만들기와 교체입니다. 교체가 끝나면 p99 가 바로 평소 값으로 돌아옵니다.' }
        ]
    },

    // ==========================================
    // 유저 프로파일 카드 네 장 (입문)
    // ==========================================
    'profile-cards': {
        analogy: '회원 한 명의 30일 행동은 같은 기록에서 번호 하나와 숫자 8개가 된다. 규칙은 맞나 안 맞나만 남기고, 벡터는 언제 얼마나 했는지를 남긴다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'logs': return '헷갈리는 것은 <strong>운동 앱 실행 일수</strong>입니다. 횟수가 아니라 켠 날의 수라서 하루에 10번 켜도 1 로 세고, 그래서 이 줄은 한 칸에 네모가 둘 쌓이는 일이 없습니다.';
                    case 'agg': return '헷갈리는 것은 <strong>30일과 7일</strong>입니다. 30일은 어디까지 세나이고 7일은 그 안에서 얼마나 빨리 덜 세나라서, 29일 전 사건도 0.06 으로 남고 30일 전 사건은 아예 빠집니다.';
                    case 'vector': return '헷갈리는 것은 <strong>값이 크면 많이 한 것인가</strong>입니다. 드문 행동일수록 표준편차가 작아서, 운동 용품을 한 번 산 것이 카페 글 3편보다 큰 값을 받습니다.';
                    case 'rule': return '헷갈리는 것은 <strong>번호와 벡터가 같은 것을 측정하나</strong>입니다. 같은 30일에서 나오지만 번호는 맞나 안 맞나 하나라서, 러닝 글 3편인 사람과 9편인 사람이 같은 317 이고 차이는 벡터에만 남습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 셋과 점선', body: '파랑은 회원 A, 벽돌색은 회원 B, 회색은 날짜만 옮겨 본 가정입니다. 점선 상자는 적어 둔 조건입니다.' },
            { el: '[data-card="logs"]', title: '가장 먼저 볼 것', body: '칸 하나가 하루이고 네모 하나가 센 일 하나입니다. 운동 앱 줄은 켠 날을 셉니다. 줄마다 더하면 30일 합계입니다.', waitFor: 'click' },
            { el: '[data-card="agg"]', title: '날짜가 값을 바꿉니다', body: '같은 9편이라도 이번 주면 7.21, 모두 2주 전이면 1.80 입니다. 7일마다 절반입니다.' }
        ]
    },

    // ==========================================
    // 관심사 분류 카드 네 장 (입문)
    // ==========================================
    'interest-cards': {
        analogy: '같은 글 200건에 키워드 규칙, 단어 가방 분류 모델, LLM 이 라벨을 붙인다. 규칙은 사전의 낱말만 잡고, 모델은 학습 160건에 나온 낱말만 알고, LLM 은 글마다 토큰 값과 시간이 든다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'rule': return '헷갈리는 것은 <strong>키워드가 낱말 안에 들어 있을 때</strong>입니다. 「키즈카페」에는 「카페」가 들어 있어서, 육아 글이 사전에서 더 위에 있는 cafe 에 먼저 걸립니다.';
                    case 'model': return '헷갈리는 것은 <strong>점수 8개를 더하면 1 인가</strong>입니다. 관심사마다 모델을 따로 배워서 합이 1 이 아니고, 처음 보는 낱말로 쓴 글은 8개가 모두 낮게 나옵니다.';
                    case 'llm': return '헷갈리는 것은 <strong>같은 답이 나오면 맞는 답인가</strong>입니다. 종아리 마사지 글은 네 번 물어 네 번 모두 beauty 였고, 제목을 따른 사람 라벨은 running 입니다.';
                    case 'compare': return '헷갈리는 것은 <strong>맞힌 수가 같으면 같은 방법인가</strong>입니다. 모델은 처음 보는 낱말의 글에서 틀리고, LLM 은 제목을 따른다는 사람 기준을 프롬프트에 적지 않아 헷갈리는 글에서 틀립니다. 그래서 틀린 글이 서로 다릅니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 셋과 점선', body: '회색은 규칙, 파랑은 분류 모델, 벽돌색은 LLM 입니다. 점선 상자는 사람이 미리 적어 둔 키워드 사전과 시스템 메시지입니다.' },
            { el: '[data-card="rule"]', title: '가장 먼저 볼 것', body: '사전을 위에서부터 살펴보고 처음 맞는 관심사를 붙입니다. 맞는 낱말이 없으면 라벨이 비어 있습니다.', waitFor: 'click' },
            { el: '[data-card="compare"]', title: '같은 40건에 셋', body: '모델과 LLM 은 둘 다 38건을 맞힙니다. 비용이 드는 쪽은 LLM 하나입니다.' }
        ]
    },

    // ==========================================
    // Lookalike 배치 카드 네 장 (중급)
    // ==========================================
    'lookalike-batch-cards': {
        analogy: '시드 114명의 벡터를 평균한 중심 벡터 하나로 시드를 뺀 19,886명의 순위를 매기고, 앞 1, 5, 10% 를 자른다. 넓게 자를수록 정밀도가 0.985 에서 0.709 로 내려가고, 해시로 버킷만 측정하면 계산은 줄지만 가까운 사람을 놓친다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'seed': return '헷갈리는 것은 <strong>운동 용품 구매의 두 숫자</strong>입니다. 앞 글의 1.5회는 90일 동안 센 값이고 이 글의 2.07회는 30일 동안 센 값이라, 크기를 바로 비교하지 않습니다.';
                    case 'centroid': return '헷갈리는 것은 <strong>시드를 누구로 채워도 중심이 같은가</strong>입니다. 같은 구매자 577명에서 무작위로 114명을 뽑으면 운동 용품 구매 2.90 이 가장 큰 중심이 되어, 러닝 성향이 아닌 구매자가 앞 1,000명에 541명 듭니다.';
                    case 'search': return '헷갈리는 것은 <strong>재현율이 낮으면 목록이 나쁜가</strong>입니다. 재현율은 전수 검색의 앞 2,000명 가운데 찾은 몫이라, 놓친 자리는 다음으로 가까운 후보가 채웁니다. 목록이 얼마나 좋은지는 정밀도로 따로 봅니다.';
                    case 'cut': return '헷갈리는 것은 <strong>1% 가 무엇의 1% 인가</strong>입니다. 시드 114명의 1% 가 아니라 표본 20,000명의 1% 인 200명이고, 회원 1,400만 명이면 14만 명입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 셋과 점선', body: '파랑은 러닝 성향, 벽돌색은 러닝 성향이 아닌 회원, 회색은 거리를 측정한 횟수입니다. 점선은 앞 글에 적힌 8만 명 평균입니다.' },
            { el: '[data-card="centroid"]', title: '가장 먼저 볼 것', body: '시드 114명의 벡터를 평균한 화살표 하나가 줄의 기준입니다. 회원 A 는 그 화살표와 방향이 가까워 162번째에 섭니다.', waitFor: 'click' },
            { el: '[data-card="cut"]', title: '넓게 자르면', body: '1% 는 200명 중 197명이 러닝 성향이고, 10% 는 2,000명 중 1,417명입니다. 도달은 10배가 되고 정밀도는 내려갑니다.' }
        ]
    },

    // ==========================================
    // pCVR 타겟 카드 네 장 (중급)
    // ==========================================
    'pcvr-target-cards': {
        analogy: '표본 20,000명을 pCVR 이 큰 순서로 정렬해 세그먼트 317 과 같은 2,290명을 자르면 1,390명이 317 밖 사람으로 바뀐다. 기대 전환은 1.55배가 된다. 더 작게 자를수록 전환율은 오르고 전환 수는 준다. 위쪽일수록 어차피 살 사람의 비율이 크다고 두면 증분의 차이가 줄어든다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'segment': return '헷갈리는 것은 <strong>평균 0.60% 가 회원마다의 값인가</strong>입니다. 2,290명의 pCVR 을 더해 나눈 값이고, 회원마다는 0.1% 아래부터 3% 넘게까지 퍼져 있습니다. 그래서 1% 넘는 341명이 기대 전환의 절반 넘게를 냅니다.';
                    case 'topn': return '헷갈리는 것은 <strong>317 밖에서 들어온 사람이 러닝과 상관없는 사람인가</strong>입니다. 조건 셋의 문턱에 안 닿았을 뿐이고, 1,390명 가운데 272명은 30일 안에 운동 용품을 샀습니다. 나머지는 문턱 아래의 러닝 기록이 조금 있거나, 벡터 밖의 피처가 pCVR 을 올린 사람입니다.';
                    case 'tradeoff': return '헷갈리는 것은 <strong>전환당 비용이 낮은 쪽이 늘 나은가</strong>입니다. 상위 1% 는 세그먼트를 1.00 으로 둔 지수가 0.18 로 가장 쌉니다. 그래도 전환은 약 4,600건뿐이라, 전환 수를 늘리려면 넓게 잘라야 합니다.';
                    case 'lift': return '헷갈리는 것은 <strong>기대 전환이 많으면 증분도 많은가</strong>입니다. 상위 5% 는 기대 전환이 14.721 로 세그먼트의 13.740 보다 많습니다. 그런데 시나리오 2 의 증분은 3.042 로 세그먼트의 3.117 보다 적습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷', body: '파랑은 세그먼트 317, 벽돌색은 그 밖의 회원, 먹색은 pCVR 상위로 자른 집합, 회색은 광고 없이도 일어났을 기저 전환입니다.' },
            { el: '[data-card="topn"]', title: '가장 먼저 볼 것', body: '317 과 같은 2,290명을 pCVR 순서로 자르면 1,390명이 바뀝니다. 빠진 317 회원은 모두 경계 pCVR 0.392% 아래입니다.', waitFor: 'click' },
            { el: '[data-card="lift"]', title: '어차피 살 사람을 빼면', body: '기저를 어떻게 두느냐에 따라 증분이 달라지고, 상위 5% 와 세그먼트의 순서도 바뀝니다. 어느 쪽인지는 대조군으로 측정합니다.' }
        ]
    },

    // ==========================================
    // 컨텍스추얼 타겟팅 카드 네 장 (입문)
    // ==========================================
    'contextual-cards': {
        analogy: '회원 번호가 없는 요청에는 지면의 글만 남는다. 가상 지면 50개에 낱말 사전, TF-IDF 코사인, LLM 을 대면 33개, 34개, 43개를 맞힌다. 제목과 첫 문단이 다른 지면 10개는 thinking 을 켠 LLM 만 모두 제목을 따르고, 출력 토큰은 106배가 된다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'page': return '헷갈리는 것은 <strong>사람 라벨이 무엇을 따르나</strong>입니다. 이 글은 제목이 지면의 주제라고 정했습니다. 그래서 첫 문단이 운동 이야기인 여권 사진 지면의 사람 라벨은 travel 입니다.';
                    case 'keyword': return '헷갈리는 것은 <strong>낱말이 맞으면 맞는 카테고리인가</strong>입니다. 「부모 교육」에는 family 의 「부모」와 education 의 「교육」이 다 있습니다. 사전에서 위에 있는 education 이 먼저 맞습니다.';
                    case 'embedding': return '헷갈리는 것은 <strong>코사인이 크면 주제가 같은가</strong>입니다. 자동차 지면 p031 은 「오늘은」, 「이야기까지」 같은 틀의 낱말이 health 지면과 겹쳐서, health 쪽 코사인이 더 컸습니다.';
                    case 'llm': return '헷갈리는 것은 <strong>프롬프트에 적으면 따르나</strong>입니다. 「제목을 따른다」는 줄이 있어도 thinking 을 끈 답은 헷갈리는 10개 중 6개가 첫 문단을 따랐습니다. thinking 을 켜면 10개 모두 제목을 따랐습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '회색은 낱말 사전과 틀의 낱말, 파랑은 TF-IDF 와 지면의 명사, 먹색은 지면 하나, 벽돌색은 LLM 입니다. 점선 상자는 사람이 미리 적어 둔 사전과 시스템 메시지입니다.' },
            { el: '[data-card="page"]', title: '가장 먼저 볼 것', body: '비로그인 C 가 읽던 지면 한 편이 낱말 23개로 잘립니다. 사전과 TF-IDF 는 이 낱말을 쓰고, LLM 은 글 그대로를 받습니다.', waitFor: 'click' },
            { el: '[data-card="llm"]', title: 'thinking 을 켜면', body: '헷갈리는 10개가 모두 제목을 따르는 대신, 출력 토큰이 61개에서 6,476개로 늡니다.' }
        ]
    },

    // ==========================================
    // 자연어 오디언스 카드 네 장 (중급)
    // ==========================================
    'nl-audience-cards': {
        analogy: '광고주가 쓴 문장 하나는 판정, 조건 추출, 필터, 명단 크기를 지나 회원 수가 된다. 기록한 LLM 은 「러닝화 살 사람」을 「러닝화 검색 1회 이상」 하나로 옮겨 표본 63명을 남긴다. 「우리 광고 안 본」이 붙은 캠핑 요청은 일부 지원이어야 했지만 기준 답은 불가로 판정했다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'intent': return '헷갈리는 것은 <strong>이유가 맞으면 판정도 맞는가</strong>입니다. 캠핑 요청의 기준 답은 노출 기록이 없다는 이유를 맞게 적었습니다. 그래도 판정은 일부 지원이 아니라 불가였습니다.';
                    case 'slots': return '헷갈리는 것은 <strong>조건이 문장을 그대로 옮겼나</strong>입니다. 「살 사람」은 기준 답에서 「검색 1회 이상」이 되었고, 「캠핑 용품 본」은 thinking 을 켠 답에서 검색 횟수가 되었습니다. 둘 다 필드 10개 안에서 고른 가장 가까운 것입니다.';
                    case 'query': return '헷갈리는 것은 <strong>59명이 원하는 사람 수인가</strong>입니다. 「우리 광고 안 본」을 빼고 센 수라서, 그 조건을 더해도 이 수보다 늘지는 않습니다.';
                    case 'bridge': return '헷갈리는 것은 <strong>꼴을 맞추면 판정도 맞는가</strong>입니다. 답 19개는 모두 꼴을 지켰지만, 캠핑 요청의 기준 답은 그 꼴 안에서 판정이 틀렸습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 셋과 점선', body: '벽돌색은 LLM 이 쓴 답, 파랑은 코드가 하는 일과 표본 회원, 회색은 명단을 만들지 않는 답입니다. 점선 상자는 사람이 미리 적어 둔 시스템 메시지와 템플릿입니다.' },
            { el: '[data-card="intent"]', title: '가장 먼저 볼 것', body: '세 요청의 판정입니다. 캠핑 요청은 일부 지원이어야 했지만, thinking 을 끈 기준 답은 불가로 판정했습니다.', waitFor: 'click' },
            { el: '[data-card="bridge"]', title: 'LLM 과 코드의 경계', body: '판정과 조건 추출만 LLM 이 하고, 검사와 쿼리와 응답은 코드가 합니다. 거절 문장은 템플릿 한 문장입니다.' }
        ]
    },

    // ==========================================
    // Lookalike 확장 비율 놀이터 (입문)
    // ==========================================
    // 해설은 렌더가 끝난 지표 칸의 글자를 읽어 쓴다. 슬라이더 해설은 300ms 뒤에, 프리셋 해설은 데모의 클릭 처리 뒤에 돈다.
    'lookalike-ratio': {
        analogy: '줄을 넓게 자를수록 도달은 늘고 정밀도와 전환율은 내려간다. 도달에 전환율을 곱한 전환 수는 기본값에서 10% 가 12,600건으로 가장 많다. 시드가 작거나 닮음이 빨리 옅어지면 그 자리가 앞으로 온다',
        anchor: '.lr-controls',
        embedKeep: ['.lr-controls'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.lr-intro', '.demo-tldr', '.demo-practice', '.demo-next'],
        explain: {
            '#lr-ratio': ({ value, prev }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `확장 비율을 ${value > prev ? '넓혔' : '좁혔'}습니다 (<strong>${prev}% → ${value}%</strong>). ` +
                    `도달은 ${t('lr-reach')}, 정밀도는 ${t('lr-prec')}, 전환율은 ${t('lr-cvr')} 입니다. ` +
                    (value > prev ? '줄의 뒤쪽에서 덜 닮은 회원이 들어와 두 값이 내려갑니다. ' : '줄의 앞쪽만 남아 두 값이 오릅니다. ') +
                    `예상 전환은 ${t('lr-conv')}입니다.`;
            },
            '#lr-seed': ({ value, prev }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                const man = v => (v / 10000) + '만 명';
                return `시드 크기를 ${value > prev ? '늘렸' : '줄였'}습니다 (<strong>${man(prev)} → ${man(value)}</strong>). ` +
                    `도달은 ${t('lr-reach')} 그대로입니다. 확장 비율의 분모는 시드가 아니라 회원 1,400만 명이기 때문입니다. ` +
                    (value < prev ? '시드가 작으면 중심 벡터가 흔들려 닮음이 빨리 옅어집니다. ' : '시드가 크면 중심 벡터가 덜 흔들려 닮음이 천천히 옅어집니다. ') +
                    t('lr-verdict').split('.')[0] + '.';
            },
            '#lr-k': ({ value, prev }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `정밀도 감쇠 계수를 ${value > prev ? '올렸' : '내렸'}습니다 (<strong>${prev.toFixed(1)} → ${value.toFixed(1)}</strong>). ` +
                    `빠르기 s 는 ${t('lr-s')} 입니다. ` +
                    (value > prev
                        ? '1% 에서 멀수록 정밀도와 전환율이 더 빨리 내려가, 전환 수가 가장 많은 자리가 앞으로 오거나 그대로입니다. '
                        : '1% 에서 멀어도 정밀도와 전환율이 덜 내려가, 전환 수가 가장 많은 자리가 뒤로 가거나 그대로입니다. ') +
                    t('lr-verdict').split('.')[0] + '.';
            },
            '.lr-preset-btn': ({ el }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `<strong>${el.textContent.trim()}</strong> 프리셋을 적용했습니다. ` +
                    `도달은 ${t('lr-reach')}, 빠르기 s 는 ${t('lr-s')} 입니다. ` + t('lr-verdict').split('.')[0] + '.';
            }
        },
        tour: [
            {
                el: '.lr-metrics',
                title: '숫자 넷',
                body: '도달, 정밀도, 전환율, 전환 수입니다. 기본값 10% 는 두 글의 표와 같은 <strong>140만 명, 0.709, 0.90%, 12,600건</strong>입니다.'
            },
            {
                el: '#lr-seed',
                title: '시드를 바꿔 봅니다',
                body: '<strong>시드 크기</strong>를 움직여 봅니다. 도달은 그대로이고 판정의 비율이 바뀝니다.',
                waitFor: 'input'
            },
            {
                el: '.lr-chart-card:last-child',
                title: '전환 수가 가장 많은 자리',
                body: '붉은 점이 1~20% 가운데 전환 수가 가장 많은 비율이고, 파란 고리가 지금 고른 비율입니다.'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '슬라이더와 프리셋을 움직일 때마다 여기에 지금 일어난 일이 적힙니다.'
            }
        ]
    },

    // ==========================================
    // LLM 호출 한 번 카드 네 장 (입문)
    // ==========================================
    'first-call-cards': {
        analogy: '요청 JSON 한 덩이의 메시지 둘이 역할 표시와 이어져 프롬프트 78토큰이 된다. 답 {"objective": "conversion"} 은 출력 토큰 6개와 1,114ms 로 돌아온다. thinking 을 켜면 답은 같고 출력 토큰이 505개로 84.2배가 된다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'request': return '헷갈리는 것은 <strong>think 를 빼면 thinking 이 꺼지나</strong>입니다. qwen3.5:27b 는 think 를 빼면 thinking 을 켠 채로 답합니다. 끄려면 false 를 적어 보냅니다.';
                    case 'tokens': return '헷갈리는 것은 <strong>78토큰이 두 메시지의 글만 센 수인가</strong>입니다. 역할 표시와 풀이 자리 표시까지 센 수입니다. 그래서 같은 두 메시지도 thinking 을 켜면 76토큰입니다.';
                    case 'response': return '헷갈리는 것은 <strong>시간 필드의 단위</strong>입니다. Ollama 의 시간 필드는 모두 나노초입니다. 기록 도구가 total_duration 을 100만으로 나눠 ms 로 적습니다.';
                    case 'think': return '헷갈리는 것은 <strong>풀이 글자가 답에 섞이나</strong>입니다. 풀이 1,905자는 message 의 thinking 에 따로 옵니다. content 는 끈 답과 같은 JSON 한 줄입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '벽돌색은 이번 요청과 답, 먹색은 모델과 서버가 붙이는 표시, 파랑은 기록에 남은 값입니다. 회색은 기록에 옮기지 않는 응답 필드, 점선 상자는 시스템 메시지입니다.' },
            { el: '[data-card="request"]', title: '가장 먼저 볼 것', body: '요청은 JSON 한 덩이이고, 이 요청의 맨 위 필드는 다섯입니다. 두 요청은 think 하나만 다릅니다.', waitFor: 'click' },
            { el: '[data-card="think"]', title: 'thinking 을 켜면', body: '답은 같고, 출력 토큰이 6개에서 505개로, 시간이 1.1초에서 32.0초로 늡니다.' }
        ]
    },

    // ==========================================
    // LLM 모델 고르기 카드 네 장 (입문)
    // ==========================================
    'model-selection-cards': {
        analogy: '모델은 어디서 도는지, 크기와 활성 파라미터, 컨텍스트 길이, thinking 넷으로 고른다. hard 10개는 thinking 을 켜면 맞힘이 4개에서 10개가 되고 출력 토큰은 92.9배가 된다. 하루 100만 요청은 가상 단가로 720,000원, 7,800,000원, 캐시를 쓰면 4,200,000원이다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'landscape': return '헷갈리는 것은 <strong>공개 가중치 모델은 API 로 못 부르나</strong>입니다. Qwen 과 DeepSeek 은 가중치를 공개하면서 만든 회사의 API 로도 엽니다. 두 갈래를 나누는 것은 가중치 파일을 받을 수 있느냐입니다.';
                    case 'size': return '헷갈리는 것은 <strong>활성 파라미터가 작으면 메모리도 작나</strong>입니다. 26B A4B 는 3.8B 만 계산하지만 메모리에는 25.2B 를 다 올립니다. 4비트로 14.4GB 라 31B 의 17.5GB 와 가깝습니다.';
                    case 'thinking': return '헷갈리는 것은 <strong>풀이 토큰도 값을 내나</strong>입니다. 풀이도 출력 토큰이라 hard 10개의 출력 토큰이 83개에서 7,713개가 되었습니다. 상용 API 는 이 토큰을 출력 단가로 셉니다.';
                    case 'cost': return '헷갈리는 것은 <strong>출력이 150 토큰뿐이니 값도 작나</strong>입니다. 큰 모델에서 출력은 토큰 수의 11% 인데 값의 38% 입니다. 출력 단가가 입력 단가의 5배이기 때문입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '먹색은 모델과 서버, 파랑은 thinking 을 끈 답과 입력 토큰과 활성 파라미터입니다. 벽돌색은 thinking 을 켠 답과 출력 토큰, 회색은 문서에 없는 값, 점선 상자는 가상 값입니다.' },
            { el: '[data-card="landscape"]', title: '가장 먼저 볼 것', body: '모델은 상용 API 와 공개 가중치 두 갈래로 나뉩니다. 가중치를 받아 회사 안 서버에서 돌리면 요청이 밖으로 나가지 않습니다.', waitFor: 'click' },
            { el: '[data-card="thinking"]', title: 'thinking 을 켜면', body: 'hard 10개의 맞힘이 4개에서 10개가 되고, 출력 토큰은 92.9배, 시간은 43.6배가 됩니다.' }
        ]
    },

    // ==========================================
    // 프롬프트 카드 네 장 (중급)
    // ==========================================
    'prompting-cards': {
        analogy: '같은 문제에 답이 달라지는 자리는 시스템 메시지의 할 일 설명, 예시, 지시 한 줄 셋이다. 문제 20개에서 맞힘은 plain 14개, fewshot 13개, steps 17개였고, 출력 토큰 합은 163개, 163개, 1,223개였다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'system': return '헷갈리는 것은 <strong>사용자 메시지를 바꿔야 답이 바뀌나</strong>입니다. 세 벌은 사용자 메시지가 모두 같고 시스템 메시지만 다릅니다. 그래도 맞힘이 14개, 13개, 17개로 달랐습니다.';
                    case 'fewshot': return '헷갈리는 것은 <strong>예시가 답을 알려 주나</strong>입니다. 예시 셋은 20개 밖의 문제이고, 보여 주는 것은 답의 꼴입니다. 이 기록에서는 맞힘이 14개에서 13개가 되었습니다.';
                    case 'cot': return '헷갈리는 것은 <strong>단계를 쓰면 thinking 을 켠 것인가</strong>입니다. 단계는 답 안의 steps 칸에 적은 글이고, thinking 은 끈 채로 기록했습니다. 단계도 출력 토큰이라 p12 는 9개에서 64개가 되었습니다.';
                    case 'result': return '헷갈리는 것은 <strong>17개와 14개의 차이가 큰가</strong>입니다. 20개에서는 한 문제 차이도 커 보이고, 이 차이는 hard 3개에서 났습니다. 다른 문제로 다시 측정해야 같은 차이인지 압니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 plain, 먹색은 fewshot 과 모델, 벽돌색은 steps 입니다. 회색은 틀린 답, 점선 상자는 가상 값입니다.' },
            { el: '[data-card="system"]', title: '가장 먼저 볼 것', body: '세 벌은 시스템 메시지만 다릅니다. 바꾼 자리는 할 일 설명, 예시, 지시 한 줄입니다.', waitFor: 'click' },
            { el: '[data-card="result"]', title: '세 벌을 비교하면', body: '맞힘은 14개, 13개, 17개이고, 출력 토큰 합은 163개, 163개, 1,223개입니다.' }
        ]
    },
    'structured-output-cards': {
        analogy: '모델의 답은 JSON 으로 받고 코드가 파싱과 검증을 거쳐 쓴다. 요청 12건 중 글 전체로는 10건, 중괄호 사이만 자르면 12건이 읽혔고 8건이 검증을 통과했다. 빠진 필드만 다시 묻자 9건이 통과하고 3건이 review 로 갔다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'freeform': return '헷갈리는 것은 <strong>JSON 으로 읽히면 쓸 수 있는 답인가</strong>입니다. 필드가 빠진 2건과 enum 밖 값 2건은 JSON 으로 읽혔습니다. 그래도 코드가 그대로 쓸 수 없는 답입니다.';
                    case 'schema': return '헷갈리는 것은 <strong>스키마는 모델에게만 주는 것인가</strong>입니다. 시스템 메시지는 이 꼴로 답하라고 적고, validate 는 받은 답이 이 꼴과 맞는지 봅니다. 두 곳이 같은 스키마를 봅니다.';
                    case 'validate': return '헷갈리는 것은 <strong>중괄호 사이만 자르면 늘 읽히나</strong>입니다. 설명 문장에 중괄호가 있으면 엉뚱한 자리부터 잘립니다. 그래서 잘라 읽은 답도 검증을 똑같이 거칩니다.';
                    case 'retry': return '헷갈리는 것은 <strong>다시 묻기와 재시도가 같은가</strong>입니다. 다시 묻기는 빠진 필드 이름만 적어 그 필드만 받습니다. 재시도는 요청을 처음부터 다시 보내 답 전체를 새로 받습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 코드가 하는 일, 벽돌색은 모델의 답, 먹색은 스키마입니다. 회색은 review 로 가는 답, 점선 상자는 가상 값입니다.' },
            { el: '[data-card="freeform"]', title: '가장 먼저 볼 것', body: '요청 12건의 답은 정상 6, 설명이 붙은 답 2, 필드가 빠진 답 2, enum 밖 값 2입니다.', waitFor: 'click' },
            { el: '[data-card="retry"]', title: '끝에 남는 것', body: '빠진 필드만 다시 묻자 9건이 통과했고, 3건은 사람이 보는 review 로 갔습니다.' }
        ]
    },
    'embedding-cards': {
        analogy: '상품 이름은 글자 두 개 조각을 384칸에 더한 벡터가 되고, 가까움은 코사인으로 측정한다. 3,000건 전수 검색은 검색어 하나에 곱셈 1,152,000번이었다. 해시 버킷의 이웃까지 보자 142~254번만 측정하고 재현율@10 은 0.7~0.9 였다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'vector': return '헷갈리는 것은 <strong>384차원이면 진짜 모델과 같은가</strong>입니다. 이 장난감은 문장 임베딩 모델과 길이만 같습니다. 학습이 없어 가까움은 조각이 떨어진 칸으로만 정해집니다.';
                    case 'cosine': return '헷갈리는 것은 <strong>코사인과 내적은 늘 같은가</strong>입니다. 코사인은 내적을 두 길이로 나눈 값입니다. 길이를 1 로 맞춘 벡터끼리만 둘이 같습니다.';
                    case 'bruteforce': return '헷갈리는 것은 <strong>전수 검색의 1위는 늘 맞는 상품인가</strong>입니다. 전수 검색은 임베딩이 정한 순서를 그대로 보입니다. 헤드셋의 2위는 해시 충돌로 올라온 텀블러였습니다.';
                    case 'ann': return '헷갈리는 것은 <strong>재현율 1.0 이면 좋은 결과인가</strong>입니다. 재현율은 전수 검색의 답을 얼마나 찾았는지만 봅니다. 결과가 좋은지는 임베딩이 정합니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 코드가 하는 일, 벽돌색은 검색어, 먹색은 벡터와 칸입니다. 회색은 놓친 상품, 점선 상자는 가상 값입니다.' },
            { el: '[data-card="vector"]', title: '가장 먼저 볼 것', body: '첫 상품 이름은 숫자 384개가 되고, 그 가운데 19칸만 0 이 아닙니다.', waitFor: 'click' },
            { el: '[data-card="ann"]', title: '끝에 남는 것', body: '이웃 버킷까지 보면 142~254번만 측정하고, 재현율@10 은 0.7~0.9 입니다.' }
        ]
    },
    'rag-cards': {
        analogy: '상품 문서 100건은 문장 두 개씩 조각 200개가 되고, 질문과 코사인이 큰 조각 셋을 모델에 넣는다. 정답 문서가 상위 3 에 든 질문은 15/20 이었다. 기록한 답은 20/20 을 맞혔고, 근거 없는 답은 0개였다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'chunk': return '헷갈리는 것은 <strong>조각은 클수록 좋은가</strong>입니다. 조각이 크면 값이 함께 들어오기 쉽지만 다른 글도 같이 들어옵니다. 이 글은 문장 두 개씩 잘랐습니다.';
                    case 'retrieve': return '헷갈리는 것은 <strong>검색이 놓치면 모델 탓인가</strong>입니다. 놓친 5개는 정답 문서의 조각이 프롬프트에 없었습니다. 모델이 볼 수 없는 값은 답할 수 없습니다.';
                    case 'prompt': return '헷갈리는 것은 <strong>조각을 넣으면 모델이 그 값만 쓰는가</strong>입니다. 시스템 메시지는 그렇게 하라고 적을 뿐입니다. 정말 그랬는지는 답을 받은 뒤 코드가 봅니다.';
                    case 'grounding': return '헷갈리는 것은 <strong>Context Recall 과 답 정확도는 같은 값인가</strong>입니다. Recall 은 0.75 였고 맞힌 답은 20/20 이었습니다. 놓친 5개는 not_found 가 맞는 답이기 때문입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 코드가 하는 일, 벽돌색은 질문과 모델의 답, 먹색은 문서와 조각입니다. 회색은 정답 문서가 아닌 조각, 점선 상자는 가상 값입니다.' },
            { el: '[data-card="chunk"]', title: '가장 먼저 볼 것', body: '문서 한 건은 문장 두 개씩 조각 둘이 되고, 조각마다 문서 id 가 붙습니다.', waitFor: 'click' },
            { el: '[data-card="grounding"]', title: '끝에 남는 것', body: '근거 대조는 코드가 합니다. 이 기록은 15개 모두 통과했고, 근거 없는 답은 0개였습니다.' }
        ]
    },
    'tool-loop-cards': {
        analogy: '모델은 부를 도구와 입력을 적고, 코드가 실행해 결과를 다시 넣는다. 첫 과제는 4단계, 도구 호출 5번에 끝났다. 끝나지 않는 과제는 반복 검사가 5단계에서, 단계 상한이 6단계에서 멈췄고, 20% 넘는 변경은 코드가 거부했다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'tools': return '헷갈리는 것은 <strong>도구 정의가 곧 함수인가</strong>입니다. 정의는 이름, 설명, 입력 꼴을 적은 글입니다. 함수는 코드 쪽에 따로 있고, 모델은 정의만 읽습니다.';
                    case 'loop': return '헷갈리는 것은 <strong>입찰가를 바꾼 것이 모델인가</strong>입니다. 모델은 set_bid 를 불러 달라고 적었을 뿐입니다. 18000원으로 바꾼 것은 run_tool 이었습니다.';
                    case 'stop': return '헷갈리는 것은 <strong>모델이 언젠가 끝내 주는가</strong>입니다. 목표에 닿을 수 없는 과제에서는 끝내지 않았습니다. 반복 검사와 단계 상한은 코드가 정하는 멈춤입니다.';
                    case 'guard': return '헷갈리는 것은 <strong>설명에 적으면 지켜지는가</strong>입니다. set_bid 설명에 20% 를 적었지만 30% 호출이 2번 왔습니다. 막은 것은 실행 코드의 비교였습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 코드가 하는 일, 벽돌색은 모델이 고른 것, 먹색은 도구와 캠페인입니다. 회색은 거부되거나 멈춘 것, 점선 상자는 가상 값입니다.' },
            { el: '[data-card="loop"]', title: '가장 먼저 볼 것', body: '모델이 tool_use 블록을 적고, 코드가 실행해 tool_result 로 다시 넣습니다.', waitFor: 'click' },
            { el: '[data-card="guard"]', title: '끝에 남는 것', body: '20% 상한은 코드가 지킵니다. 거부도 결과로 돌아가 모델이 다시 고릅니다.' }
        ]
    },
    'judge-cards': {
        analogy: '채점표를 준 모델의 점수를 사람 라벨 세 칸과 비교했다. 일치율은 0.64, 우연 일치를 덜어 낸 kappa 는 0.45 였다. 사람의 중 15쌍은 모두 하로 판정되었고, 짝비교 20쌍 가운데 2쌍은 자리를 바꾸자 승자가 바뀌었다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'rubric': return '헷갈리는 것은 <strong>채점표에 적으면 모델이 사람의 기준을 아는가</strong>입니다. 3점에 「가까운 분류」라고 적었지만 이웃 분류의 목록은 주지 않았습니다. 모델은 그 문장만 읽습니다.';
                    case 'score': return '헷갈리는 것은 <strong>0.64 면 꽤 맞은 것인가</strong>입니다. 상과 하는 거의 맞았지만 중은 15쌍 모두 하로 판정되었습니다. 칸마다 센 표를 봐야 어디서 어긋났는지 보입니다.';
                    case 'swap': return '헷갈리는 것은 <strong>한 번 물은 답이 그 쌍의 승자인가</strong>입니다. c07 은 처음 순서와 바꾼 순서 모두 A 자리가 이겼습니다. 두 번 물어야 이런 쌍이 드러납니다.';
                    case 'kappa': return '헷갈리는 것은 <strong>일치율이 높을수록 좋은 판정인가</strong>입니다. 모두 상이라 답하는 판정은 일치율 0.90 이지만 kappa 는 0.00 입니다. 상품을 읽지 않아도 얻는 몫이기 때문입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 코드가 하는 일, 벽돌색은 모델의 판정, 먹색은 질의와 상품입니다. 회색은 사람과 다른 판정, 점선 상자는 가상 값입니다.' },
            { el: '[data-card="score"]', title: '가장 먼저 볼 것', body: '점수 50개를 세 칸으로 옮겨 사람 라벨과 같은 칸인지 셉니다.', waitFor: 'click' },
            { el: '[data-card="kappa"]', title: '끝에 남는 것', body: '일치율에서 우연히 맞을 몫을 덜어 낸 값이 kappa 입니다. 이 글의 판정은 0.45 였습니다.' }
        ]
    },
    'llm-cost-cards': {
        analogy: '요청 한 건은 시스템 1,000, 사용자 200, 출력 150 토큰으로 값을 낸다. 가상 단가로 하루 100만 요청은 720,000원, 7,800,000원, 캐시로 4,200,000원이다. 같은 입력을 10번 물으면 temperature 0 은 같았고, 0.7 은 steps 가 42/45 회차 바뀌었다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'tokens': return '헷갈리는 것은 <strong>토큰이 많은 쪽이 값도 많이 내는가</strong>입니다. 출력은 150 토큰뿐인데 3.00원입니다. 출력 단가가 입력 단가의 5배이기 때문입니다.';
                    case 'cache': return '헷갈리는 것은 <strong>캐시를 다 맞히면 값이 얼마까지 주는가</strong>입니다. 깎이는 것은 시스템 메시지 몫뿐이라 54% 에서 멈춥니다. 출력 3,000,000원은 그대로입니다.';
                    case 'daily': return '헷갈리는 것은 <strong>단가표만 보면 하루 값이 나오는가</strong>입니다. 토큰 셋과 하루 요청 수를 곱해야 나옵니다. 요청 수가 열 배면 하루 값도 열 배입니다.';
                    case 'variance': return '헷갈리는 것은 <strong>같은 답이 열 번 나오면 맞는 답인가</strong>입니다. temperature 0 의 p19 는 10번 모두 같은 답으로 틀렸습니다. 같은지와 맞는지는 따로 측정합니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 입력 토큰과 temperature 0, 벽돌색은 출력 토큰과 temperature 0.7 입니다. 회색은 캐시에서 읽은 몫, 점선 상자는 가상 값입니다.' },
            { el: '[data-card="tokens"]', title: '가장 먼저 볼 것', body: '요청 한 건의 토큰 셋을 가상 단가로 셉니다.', waitFor: 'click' },
            { el: '[data-card="variance"]', title: '끝에 남는 것', body: '같은 입력을 10번 물어 answer 와 steps 가 몇 번 바뀌었는지 셉니다.' }
        ]
    },
    // ==========================================
    // 자연어 → 타겟 조건 카드 네 장 (중급)
    // ==========================================
    'nl-query-cards': {
        analogy: '요청 30개를 판정과 조건 두 번으로 나눠 물었다. 판정만 물은 답은 24/30 을 맞혀 한 번에 물은 25/30 보다 하나 적었고, 틀린 답은 모두 일부 지원을 불가로 본 답이었다. 조건 단계의 답만 채점하면 정답 필드 37개 중 35개가 맞았지만, 「러닝화 살 사람」에는 구매 조건 하나를 더 붙였다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'steps': return '헷갈리는 것은 <strong>단계를 나누면 답이 더 맞는가</strong>입니다. 이 기록에서 판정만 따로 물은 답은 n12 를 하나 더 틀렸고, 조건 단계는 n01 에 구매 조건 하나를 더 붙였습니다. 나눠서 얻은 것은 정답 수가 아니라, 단계마다 따로 채점하고 고칠 수 있게 된 것입니다.';
                    case 'verdict': return '헷갈리는 것은 <strong>틀린 판정은 다 같은 틀림인가</strong>입니다. 일부 지원을 불가로 본 답은 만들 수 있던 명단을 막습니다. 불가여야 할 요청을 받은 답은 막아야 할 명단을 만듭니다. 이 기록의 틀린 답은 모두 앞쪽이었습니다.';
                    case 'query': return '헷갈리는 것은 <strong>조건 JSON 이 맞는 꼴이면 쿼리도 맞는가</strong>입니다. 꼴은 맞아도 조건 하나가 더해지면 명단이 63명에서 12명이 됩니다. 꼴은 허용 목록이 보고, 뜻은 정답과 비교해서 봅니다.';
                    case 'reply': return '헷갈리는 것은 <strong>거절 문장도 LLM 이 쓰면 되는가</strong>입니다. 같은 판정에는 늘 같은 문장이 가야 하고, 무엇을 받지 않는지는 사람이 정한 말이어야 합니다. 그래서 문장은 템플릿에서만 나옵니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 셋과 점선', body: '벽돌색은 LLM 이 쓴 판정과 조건, 파랑은 코드가 하는 일과 회원 표본, 회색은 명단을 만들지 않는 답입니다. 점선 상자는 사람이 미리 적어 둔 템플릿입니다.' },
            { el: '[data-card="steps"]', title: '가장 먼저 볼 것', body: '요청 한 문장이 판정, 조건 추출, 쿼리, 명단 크기를 지납니다. 앞의 둘만 LLM 이 맡습니다.', waitFor: 'click' },
            { el: '[data-card="verdict"]', title: '틀린 자리', body: '두 혼동표에서 틀린 칸은 정답 일부 지원, 답 불가 하나뿐입니다. 판정만 따로 물으면 5에서 6이 됩니다.' }
        ]
    },
    // ==========================================
    // 유저를 문서로 카드 네 장 (중급)
    // ==========================================
    'user-docs-cards': {
        analogy: '회원 2,000명의 30일 행동을 문서 한 편씩으로 적고, 러닝화 광고의 키워드 전략 셋으로 BM25 검색을 했다. 세 목록을 RRF 로 합쳐 앞 200명을 자르자 세그먼트 317 의 229명과 165명이 겹쳤다. 다음 30일 구매자 비율은 20.5% 와 20.1% 였다. 러닝화를 12번 검색한 회원 A 는 문서가 길어 direct 49위였고, 목록 하나에만 들어 합친 순위는 171위였다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'doc': return '헷갈리는 것은 <strong>문서에 든 낱말은 다 검색에 걸리는가</strong>입니다. 질의는 광고 키워드라서 검색어만 맞을 수 있습니다. 「러닝글」 같은 행동 낱말은 어떤 질의와도 맞지 않고 문서 길이만 늘립니다.';
                    case 'bm25': return '헷갈리는 것은 <strong>많이 검색할수록 점수가 그만큼 오르는가</strong>입니다. TF 항(낱말이 든 횟수로 만든 값)은 0 과 1 사이라 12번째 검색은 첫 검색보다 훨씬 적게 더합니다. 그래서 다른 낱말 하나가 같은 낱말 여러 번보다 점수를 더 올립니다.';
                    case 'rrf': return '헷갈리는 것은 <strong>BM25 점수를 그대로 더하면 안 되는가</strong>입니다. 질의마다 낱말 수와 idf 가 달라 점수의 크기도 다릅니다. 그래서 같은 질의 안에서 매긴 순위만 가져와 1 ÷ (60 + 순위) 로 더합니다.';
                    case 'cut': return '헷갈리는 것은 <strong>검색이 세그먼트를 대신하는가</strong>입니다. 두 명단의 구매자 비율은 비슷하지만, 질의 낱말을 검색한 적 없는 세그먼트 회원 17명은 검색이 찾지 못합니다. 자르는 수는 예산과 도달로 정합니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 셋과 점선', body: '파랑은 규칙으로 고른 세그먼트 317 쪽, 벽돌색은 광고 키워드로 검색한 쪽, 회색은 질의에 맞지 않는 낱말과 목록 밖입니다. 점선 상자는 문서 원문입니다.' },
            { el: '[data-card="doc"]', title: '가장 먼저 볼 것', body: '회원 A 의 30일 행동 여섯 줄이 낱말 37개의 문서가 됩니다. 광고 키워드와 맞을 수 있는 낱말은 러닝화 하나입니다.', waitFor: 'click' },
            { el: '[data-card="cut"]', title: '두 명단의 차이', body: '검색 200명과 세그먼트 317 은 165명이 겹칩니다. 겹친 회원의 구매자 비율이 가장 높고, 겹침 밖의 두 무리는 낮습니다.' }
        ]
    },
    // ==========================================
    // 키워드 확장 전략 카드 네 장 (중급)
    // ==========================================
    'keyword-expansion-cards': {
        analogy: '서연 씨 러닝화의 상품 설명과 키워드 120개로 전략 일곱의 키워드를 사전에서 고르게 했다. 한 번에 맡기면 direct 를 그 상품의 이름으로 읽어 정답 direct 가 0/7 이었다. thinking 을 끄고 전략마다 따로 부르면 맞은 수의 합이 27에서 30으로 늘고 겹친 id 가 14개였다. 코드가 겹침과 health 를 뺀 최종 목록은 34, 15, 30, 26개였다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'strategies': return '헷갈리는 것은 <strong>정답 전략이 하나면 모델도 하나만 고르는가</strong>입니다. 정답은 키워드마다 하나지만, 시스템 메시지는 두 전략에 다 맞으면 둘 다 넣어도 된다고 적었습니다. 그래서 겹친 id 는 코드가 하나로 남깁니다.';
                    case 'one_vs_each': return '헷갈리는 것은 <strong>thinking 을 켜면 키워드를 더 잘 고르는가</strong>입니다. 한 번에 물을 때 thinking 을 켠 답은 17개만 골라 맞은 수의 합이 13/44 였습니다. 시간은 34.3초에서 334.2초로 늘었습니다.';
                    case 'overlap': return '헷갈리는 것은 <strong>겹친 id 는 틀린 답인가</strong>입니다. 따로 부른 direct 와 category 는 둘 다 러닝화를 골랐습니다. 겹침은 틀림이 아니라, 같은 키워드를 두 번 사지 않도록 코드가 하나로 남길 자리입니다.';
                    case 'filter': return '헷갈리는 것은 <strong>시스템 메시지에 건강을 빼라고 적으면 코드 거르기는 없어도 되는가</strong>입니다. 모델이 그 줄을 지켰는지는 답을 받아 봐야 압니다. 그래서 같은 답에 늘 같은 결과를 내는 코드가 마지막에 거릅니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 셋과 점선', body: '파랑은 사전과 정답과 코드가 남긴 키워드, 벽돌색은 모델이 고른 키워드, 회색은 정책 거르기로 빠지는 health 키워드입니다. 점선은 시스템 메시지의 정의입니다.' },
            { el: '[data-card="strategies"]', title: '가장 먼저 볼 것', body: '상품 설명 하나를 전략 일곱으로 읽습니다. 사전에서 정답 전략이 있는 키워드는 44개입니다.', waitFor: 'click' },
            { el: '[data-card="filter"]', title: '끝에 남는 것', body: '겹침을 하나로 남기고 health 와 noise 를 빼면 최종 목록은 34, 15, 30, 26개입니다.' }
        ]
    },
    'interest-library-cards': {
        analogy: '검색 키워드 120개를 temperature 0 과 0.7 의 두 투표로 걸렀다. keep 이 다른 4개만 thinking 을 켠 심판에게 보냈다. 최종 결정은 정답과 112개가 맞았고, 틀린 8개 가운데 7개는 두 답이 같아 심판에게 가지 않았다. 남은 94개를 모델이 그룹 9개로 묶고 이름을 붙였고, 코드의 나누기와 최소 크기 규칙은 바꾼 것이 없었다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'filter': return '헷갈리는 것은 <strong>모델이 답하는 단계는 모델이 다 하는가</strong>입니다. 답을 스키마대로 읽고, 정답과 비교하고, 다음 단계에 보낼 키워드를 정하는 일은 코드가 합니다. 모델은 keep 과 이름만 냅니다.';
                    case 'vote': return '헷갈리는 것은 <strong>두 답이 같으면 맞은 답인가</strong>입니다. 두 투표자는 같은 모델이라 운동화와 런솔을 둘 다 too_broad 로 걸렀습니다. 두 답이 같다는 것은 이 설정에서 흔들리지 않았다는 뜻일 뿐입니다.';
                    case 'referee': return '헷갈리는 것은 <strong>심판이 다 맞히면 거르기가 완벽해지는가</strong>입니다. 심판은 두 답이 다른 4개만 봅니다. 두 답이 같은데 틀린 7개는 심판이 보지 못하므로, 심판이 4개를 다 맞혀도 그 7개는 틀린 채로 남습니다.';
                    case 'group': return '헷갈리는 것은 <strong>나누기 규칙이 뜻이 섞인 그룹도 고치는가</strong>입니다. 규칙은 키워드 수만 봅니다. 버너, 토너, 번역기가 섞인 office_supplies 는 3개라 규칙에 걸리지 않습니다.';
                    case 'size': return '헷갈리는 것은 <strong>가장 큰 오디언스가 가장 쓸 만한가</strong>입니다. office_supplies 는 795명으로 가장 크지만, 713명이 noise 인 번역기를 검색한 회원입니다. 크기는 코드가 세고, 이름과 키워드는 사람이 읽습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 셋과 점선', body: '파랑은 코드와 정답, 벽돌색은 모델의 답과 정답과 다른 자리, 회색은 두 답이 같은데 틀린 키워드와 어림한 값입니다. 점선은 다섯 단계의 이름입니다.' },
            { el: '[data-card="filter"]', title: '가장 먼저 볼 것', body: '키워드 120개가 다섯 단계를 지나 오디언스 9개가 됩니다. 앞의 셋은 모델이, 뒤의 둘은 코드가 맡습니다.', waitFor: 'click' },
            { el: '[data-card="size"]', title: '끝에 남는 것', body: '오디언스 9개가 모두 20명 이상이라 그대로 사전이 됩니다. 가장 큰 office_supplies 는 번역기 때문에 커졌습니다.' }
        ]
    },
    'label-ranker-cards': {
        analogy: '러닝화 질의의 광고 후보 30개를 모델이 하나씩 판정했다. 그 답은 정답과 17/30 이 맞았고, kappa 는 0.45, low 는 한 번도 나오지 않았다. 근거 없는 주장 3개는 모두 policy_risk 로 걸렀다. 코드가 라벨 가중치 × pCTR × 입찰가로 정한 상위 5개는 모두 high 였다. 30개를 한 번에 맡긴 목록은 400 토큰 상한에서 잘려 읽지 못했다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'label': return '헷갈리는 것은 <strong>라벨이 넷이면 모델도 넷을 다 쓰는가</strong>입니다. 후보를 하나씩 물은 기록에서 모델은 low 를 한 번도 고르지 않았습니다. 조금만 이어지는 후보를 모두 exclude 로 보아, 라벨 넷이 셋처럼 쓰였습니다.';
                    case 'rank': return '헷갈리는 것은 <strong>라벨이 high 면 늘 위에 오는가</strong>입니다. 점수는 가중치에 pCTR 과 입찰가를 곱한 값이라, high 끼리는 상업 가치가 순서를 정합니다. 와이드 러닝화(a26)는 high 지만 점수 3.50 으로 5위였습니다.';
                    case 'evidence': return '헷갈리는 것은 <strong>근거도 모델이 문장으로 써야 하는가</strong>입니다. 모델은 문장 id 만 적고, 코드가 그 후보의 문장을 붙입니다. 그래서 그 id 가 그 후보의 문장인지 코드가 바로 확인합니다.';
                    case 'listwise': return '헷갈리는 것은 <strong>잘린 답도 앞부분은 쓸 수 있는가</strong>입니다. 닫는 괄호가 없으면 JSON 으로 읽히지 않아 30개 모두 틀린 답으로 셉니다. 이 기록의 run 2 는 앞 14개 항목만 run 1 과 같았습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 셋과 점선', body: '파랑은 코드와 정답, 벽돌색은 모델의 답, 회색은 노출되지 않거나 읽지 못한 자리입니다. 점선은 시스템 메시지의 정의입니다.' },
            { el: '[data-card="label"]', title: '가장 먼저 볼 것', body: '후보 하나를 보여 주고 라벨, 이유 코드, 근거 id 를 받습니다. 30개를 하나씩 30번 물었습니다.', waitFor: 'click' },
            { el: '[data-card="listwise"]', title: '끝에 남는 것', body: '30개를 한 번에 맡기면 답이 길어지고, 출력 상한 400 토큰에서 잘린 답은 읽지 못한 답이 됩니다.' }
        ]
    },
    'distillation-cards': {
        analogy: '앞 글의 기록에서 판정 한 번은 평균 2.73초였고, 가상 단가로 라벨 1만 건은 작은 상용 모델 2,138원이었다. 가짜 교사가 1만 쌍에 라벨을 붙이고, 피처 여섯의 로지스틱 회귀가 그 라벨을 배웠다. 시험 2,000쌍에서 학생은 교사와 92.0% 가 같았고 kappa 는 0.84 였다. 라벨 100만 건은 학생이 465원이고, 교사의 라벨과 가짜 클릭은 36.1% 가 달랐다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'teacher_student': return '헷갈리는 것은 <strong>학생도 교사처럼 광고 문장을 읽는가</strong>입니다. 학생은 피처 여섯의 숫자만 봅니다. 그래서 교사가 문장에서 본 근거 없는 주장은 학생에게 보이지 않습니다.';
                    case 'agreement': return '헷갈리는 것은 <strong>일치율 92.0% 가 학생의 실수만 센 수인가</strong>입니다. 다른 161쌍 가운데 102쌍은 가짜 교사가 뒤집은 라벨입니다. 학생은 그 쌍에 규칙대로 답하고도 틀린 답으로 셉니다.';
                    case 'cost': return '헷갈리는 것은 <strong>학생을 쓰면 교사의 값이 사라지는가</strong>입니다. 학습 데이터 1만 건은 교사가 붙여야 합니다. 교사의 모델이나 프롬프트가 바뀌면 다시 붙이고 학생도 다시 배웁니다.';
                    case 'click_gap': return '헷갈리는 것은 <strong>관련 있는 광고가 클릭도 많이 받는가</strong>입니다. 교사가 관련으로 본 비율은 가격대마다 비슷했지만, 클릭은 싼 광고와 브랜드가 맞는 광고에 몰렸습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 교사의 라벨, 벽돌색은 학생의 답, 먹색은 클릭, 회색은 학생이 볼 수 없는 자리입니다. 점선은 가짜 교사의 규칙입니다.' },
            { el: '[data-card="teacher_student"]', title: '가장 먼저 볼 것', body: '가짜 교사가 1만 쌍에 라벨을 붙이고, 학생이 학습 8,000쌍으로 그 라벨을 배웁니다.', waitFor: 'click' },
            { el: '[data-card="click_gap"]', title: '끝에 남는 것', body: '교사의 라벨과 클릭은 723쌍이 달랐습니다. 관련성 라벨과 성과 라벨은 쓰는 자리가 다릅니다.' }
        ]
    },
    'user-embedding-cards': {
        analogy: '회원 2,000명의 30일 문서를 장난감 인코더로 64차원 벡터로 바꿔, 새벽에 한 번 피처 스토어에 넣었다. 회원 1,400만 명이면 3.58GB 다. 유저 벡터와 광고 벡터의 코사인을 피처 하나로 더하자 시험 AUC 가 0.637 에서 0.670 으로 올랐다. 기록의 LLM 호출 한 번은 1,114ms 로 예산 8ms 의 139배라, LLM 은 새벽 배치에만 둔다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'batch': return '헷갈리는 것은 <strong>장난감 인코더도 뜻이 비슷한 낱말을 가깝게 두는가</strong>입니다. 해시는 글자가 같은 낱말만 같은 버킷에 넣습니다. 러닝화와 런닝화는 25번과 35번 버킷으로 떨어져, 둘을 가깝게 두는 것은 학습한 인코더뿐입니다.';
                    case 'store': return '헷갈리는 것은 <strong>요청 때 인코더를 다시 돌리는가</strong>입니다. 랭커는 회원 번호로 피처 스토어의 값을 읽기만 합니다. 그래서 그 값에는 새벽 배치가 본 기록까지만 들어 있습니다.';
                    case 'ranker': return '헷갈리는 것은 <strong>AUC 는 1 까지 오를 수 있는가</strong>입니다. 가짜 클릭을 만든 숨은 관심을 그대로 알아도 AUC 는 0.738 입니다. 클릭이 확률로 일어나서, 확률을 정확히 알아도 클릭한 노출이 모두 위에 오지는 않습니다.';
                    case 'budget': return '헷갈리는 것은 <strong>서버의 GPU 에서는 8ms 안에 드는가</strong>입니다. 기록의 1,114ms 는 맥에서 받은 값이라 서버에서는 더 짧을 수 있습니다. 그래도 8ms 에 들려면 139분의 1 로 줄어야 하고, 하루 토큰 값도 그대로 남습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 문서와 벡터와 피처 스토어, 벽돌색은 요청과 코사인과 LLM 호출, 먹색은 모델과 서버입니다. 회색은 새벽 배치와 비교할 기준값, 점선은 낱말마다 인코더가 정한 버킷입니다.' },
            { el: '[data-card="batch"]', title: '가장 먼저 볼 것', body: '회원 2,000명의 문서가 새벽 배치에서 64차원 벡터가 되어 피처 스토어에 들어갑니다.', waitFor: 'click' },
            { el: '[data-card="budget"]', title: '끝에 남는 것', body: 'LLM 호출 한 번은 예산 8ms 의 139배입니다. 그래서 랭커는 요청 때 미리 만든 벡터를 읽습니다.' }
        ]
    },
    'copy-gen-cards': {
        analogy: '광고주 자산 10개를 모델에게 주고 카피를 5개까지, 카피마다 자산에서 옮긴 구절(quote)을 받았다. 얇은 자산 둘은 no_generation 이었다. 카피 40개를 근거, 길이, 중복, 최상급 게이트에 넣자 35개가 남았고, 걸린 5개는 모두 quote 의 숫자 뒤 공백이 자산과 달랐다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'quote': return '헷갈리는 것은 <strong>quote 가 있으면 카피의 사실이 맞는가</strong>입니다. 근거 게이트는 quote 가 자산 안에 글자 그대로 있는지만 봅니다. 카피가 quote 에 없는 말을 더해도, 숫자가 없으면 게이트를 지납니다.';
                    case 'generate': return '헷갈리는 것은 <strong>5개까지라고 했는데 왜 모두 5개인가</strong>입니다. 시스템 메시지는 상한만 정했고, 사실을 적은 자산 8개는 모두 상한을 채웠습니다. 그 가운데 여럿은 자산의 구절을 그대로 옮긴 카피입니다.';
                    case 'gates': return '헷갈리는 것은 <strong>0개인 게이트는 없어도 되는가</strong>입니다. 길이, 중복, 최상급은 이 기록에서 하나도 걸지 않았지만, 손으로 만든 카피에는 각각 걸렸습니다. 자산과 기록이 바뀌면 걸리는 수도 바뀝니다.';
                    case 'none': return '헷갈리는 것은 <strong>no_generation 은 실패인가</strong>입니다. 쓸 사실이 없는 글에 카피를 쓰면 사실을 지어내거나 인사말을 옮기게 됩니다. 코드는 no_generation 을 게이트 실패와 따로 세고, 광고주에게 안내 문장을 보입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 자산 텍스트와 게이트를 지난 카피, 벽돌색은 모델의 답입니다. 회색은 게이트에 걸리거나 카피를 쓰지 않은 자리, 점선은 시스템 메시지와 게이트의 조건입니다.' },
            { el: '[data-card="quote"]', title: '가장 먼저 볼 것', body: '카피마다 자산에서 옮긴 구절을 같이 받습니다. 코드는 그 구절이 자산 안에 있는지 글자로 봅니다.', waitFor: 'click' },
            { el: '[data-card="none"]', title: '끝에 남는 것', body: '쓸 사실이 없는 자산에는 카피 대신 no_generation 을 받습니다. 이것도 정상인 답입니다.' }
        ]
    },
    'copy-judge-cards': {
        analogy: '게이트를 지난 카피 35개를 다섯 번씩 채점하자 28개는 같은 점수였고, 중앙값과 가상 사람 라벨의 kappa 는 -0.00 이었다. 20쌍을 좌우를 바꿔 두 번 물으니 6쌍은 두 번 다 A 자리가 이겼다. 흔들린 카피 1개와 바뀐 6쌍만 thinking 을 켠 비싼 판정자에게 넘기자 4쌍의 승자가 정해졌다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'layers': return '헷갈리는 것은 <strong>판정자 하나를 세 자리에 똑같이 두는가</strong>입니다. 노출 전 게이트는 카피마다 빨라야 하고, 오프라인 비교는 버전마다 넓게 봅니다. 사후 원인 귀속은 문제가 생긴 카피만 기록을 거슬러 깊게 봅니다.';
                    case 'spread': return '헷갈리는 것은 <strong>다섯 번 같은 점수면 맞는 점수인가</strong>입니다. 28개는 다섯 번 모두 같았지만, 중앙값이 사람 라벨과 같은 카피는 16개였고 kappa 는 -0.00 이었습니다. 흔들리지 않는 것과 사람과 맞는 것은 다릅니다.';
                    case 'swap': return '헷갈리는 것은 <strong>짝비교에는 위치 편향이 없는가</strong>입니다. 20쌍 가운데 6쌍은 두 번 다 A 자리가 이겼습니다. 그래서 좌우를 바꿔 두 번 묻고, 승자가 바뀐 쌍은 판정자가 정하지 못한 쌍으로 셉니다.';
                    case 'cascade': return '헷갈리는 것은 <strong>비싼 판정자는 늘 답을 정하는가</strong>입니다. thinking 을 켜도 바뀐 6쌍 가운데 x03-1-2 와 x02-1-3 은 두 번 다 A 자리가 이겼습니다. 비싼 판정자도 정하지 못한 쌍은 사람이 보도록 넘깁니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 코드와 사람 라벨, 벽돌색은 싼 판정자, 먹색은 비싼 판정자의 답입니다. 회색은 점수가 흔들리거나 승자가 바뀐 자리, 점선은 채점표와 고르는 규칙입니다.' },
            { el: '[data-card="layers"]', title: '가장 먼저 볼 것', body: '카피를 판정하는 자리는 노출 전 게이트, 오프라인 비교, 사후 원인 귀속 셋입니다.', waitFor: 'click' },
            { el: '[data-card="cascade"]', title: '끝에 남는 것', body: '모두를 싼 판정자가 먼저 보고, 흔들린 13건만 비싼 판정자에게 넘깁니다. 시간은 3,054.6초로, 다 볼 때를 평균 × 75개로 어림한 16,444.1초보다 짧습니다.' }
        ]
    },
    'advertiser-agent-cards': {
        analogy: '서연 씨의 MCP 서버는 JSON-RPC 요청 셋에 답하고, 쓰기를 끄면 도구 목록에서 set_bid 가 빠진다. 서연 씨가 승인한 set_bid 하나로 입찰가가 20,000원에서 18,000원이 되었다. 승인 기록이 없는 쓰기, 승인한 35% 인하, 쓰기를 끈 서버의 set_bid 는 서로 다른 자리에서 막혔다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'mcp': return '헷갈리는 것은 <strong>MCP 서버가 모델을 부르는가</strong>입니다. 이 글의 서버는 도구 목록과 도구의 결과만 돌려줍니다. 모델을 부르는 것은 호스트이고, 서버와는 JSON-RPC 메시지로만 주고받습니다.';
                    case 'tools': return '헷갈리는 것은 <strong>annotations 를 믿고 승인을 건너뛰어도 되는가</strong>입니다. 명세는 힌트가 도구를 그대로 설명한다는 보장이 없다고 적었습니다. 그래서 승인은 호스트가 따로 가진 데이터로 정합니다.';
                    case 'approval': return '헷갈리는 것은 <strong>한 번 승인한 변경은 다시 묻지 않는가</strong>입니다. 승인은 호출의 id 와 그때 본 이름과 입력에 함께 붙습니다. 내용이 같아도 id 가 다른 toolu_06 도, id 가 같아도 입력을 바꾼 toolu_03 도 막혔습니다.';
                    case 'guard': return '헷갈리는 것은 <strong>막힌 호출은 모두 오류인가</strong>입니다. 가드레일의 거부는 isError 가 참인 result 이고, 쓰기를 끈 서버의 답은 JSON-RPC error 입니다. 앞의 것은 모델이 읽고 고칠 수 있게 돌려준 결과입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 호스트와 클라이언트의 코드, 벽돌색은 모델이 고른 것, 먹색은 MCP 서버입니다. 회색은 막힌 호출, 점선은 가상 값과 승인 기록입니다.' },
            { el: '[data-card="mcp"]', title: '가장 먼저 볼 것', body: '모델은 호스트 안에 있고, 도구는 서버가 내놓습니다. 요청마다 _meta 에 버전 2026-07-28 을 적습니다.', waitFor: 'click' },
            { el: '[data-card="guard"]', title: '끝에 남는 것', body: '막힌 길 셋은 호스트의 approve, 서버의 가드레일, 서버의 도구 목록이 막았습니다. 세 길 모두 입찰가는 20,000원 그대로입니다.' }
        ]
    },
    'workflow-loop-cards': {
        analogy: '같은 입찰가 일을 두 방식으로 10번씩 돌렸다. 자율 루프는 LLM 을 run 마다 3~5번 불렀고, 최종 입찰가가 세 가지였다. 워크플로는 LLM 을 1번 불렀고 10번 모두 18,000원이었다. A2A 로 맡긴 일은 작업 상태와 함께 돌아왔다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'two_ways': return '헷갈리는 것은 <strong>워크플로에는 LLM 이 없는가</strong>입니다. 이 카드의 워크플로도 마지막에 LLM 을 한 번 불러 요약을 받습니다. 다른 것은 다음 할 일을 정하는 쪽입니다.';
                    case 'calls': return '헷갈리는 것은 <strong>시간 차이가 모델이 느려서인가</strong>입니다. 두 방식은 같은 기록의 호출 시간 30개를 호출 차례대로 돌려 썼고, 도구 시간은 0 으로 쳤습니다. 그래서 run 의 시간은 LLM 호출 수와 각 호출이 받은 값으로 정해지고, 비교는 중앙값으로 합니다.';
                    case 'variance': return '헷갈리는 것은 <strong>흔들림이 모두 모델 탓인가</strong>입니다. 이 카드의 확률표에서 reread 는 이미 읽은 통계를 다시 부르는 행동입니다. 뽑히면 코드의 같은 호출 반복 검사가 그 단계에서 run 을 멈춥니다. 이 10번에서는 7번이 그렇게 멈췄고, 그 가운데 3번은 쓰기 전이었습니다.';
                    case 'a2a': return '헷갈리는 것은 <strong>A2A 가 MCP 를 대신하는가</strong>입니다. MCP 는 에이전트가 도구에 붙는 방법이고, A2A 는 에이전트끼리 일을 주고받는 방법입니다. A2A 의 서버 에이전트가 안에서 MCP 로 도구를 부를 수 있습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 코드가 정한 일, 벽돌색은 모델이 고른 것, 먹색은 서버와 에이전트입니다. 회색은 막힌 호출과 멈춘 run, 점선은 가상 값과 승인 기록입니다.' },
            { el: '[data-card="two_ways"]', title: '가장 먼저 볼 것', body: '두 방식은 같은 서버와 같은 approve 를 지납니다. 다른 것은 다음 할 일을 모델이 고르는지, 코드가 정하는지입니다.', waitFor: 'click' },
            { el: '[data-card="variance"]', title: '끝에 남는 것', body: '최종 입찰가는 자율 루프가 세 가지, 워크플로가 한 가지였습니다. 자율 루프에서 러닝화를 내린 run 은 5번입니다.' }
        ]
    },
    'semantic-id-cards': {
        analogy: '상품 300건의 384차원 벡터를 단마다 중심 16개의 k-means 로 3단 양자화해 상품마다 코드 셋을 붙였다. 단마다 같은 상품에서 출발하는 규칙 탓에 셋째 단은 길이 0 인 초기 중심에 284건이 몰려 코드 셋이 147가지였다. 회원 A 의 평균 벡터로 빔 3 을 돌려 10건을 꺼냈고, 전수 코사인 상위 10건과 겹친 것은 1건이었다. 새 상품 10건은 노출 기록 없이 바로 코드를 받았다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'codebook': return '헷갈리는 것은 <strong>3단이 상품을 거의 나누지 못한 것이 잔차 양자화의 성질인가</strong>입니다. 이 글은 단마다 같은 상품 16건에서 출발해서, 3단의 초기 중심 하나가 길이 0 인 상품 29 의 잔차였습니다. 그 코드 9 에 284건이 몰렸고, 그 284건은 잔차 길이가 평균 0.000 줄었습니다. 초기값 규칙에서 온 결과라, 잔차 양자화의 성질로 읽지 않습니다.';
                    case 'tree': return '헷갈리는 것은 <strong>코드 셋 하나가 상품 하나를 가리키는가</strong>입니다. 코드 셋 147가지에 상품 300건이라, 226건이 다른 상품과 코드 셋을 함께 씁니다. 앞 두 코드의 조합이 138가지라, 대부분은 3단이 거의 나누지 못한 몫입니다. 그래서 같은 코드 셋 안의 차례를 넷째 자리로 붙여야 상품 하나가 정해집니다.';
                    case 'beam': return '헷갈리는 것은 <strong>빔이 꺼낸 상품이 가장 가까운 상품인가</strong>입니다. 빔은 코드의 중심들로 고르고, 전수 검색은 상품 하나하나의 벡터로 고릅니다. 이 카드에서는 전수 상위 10건 가운데 1건만 겹쳤고, 6건은 1단에서 빠졌습니다.';
                    case 'cold': return '헷갈리는 것은 <strong>코드를 받은 새 상품을 바로 믿어도 되는가</strong>입니다. 새 상품은 이웃과 같은 코드를 받을 뿐이라, 잘 팔릴지는 빔이 모릅니다. 랭킹 단계가 비슷한 상품의 숫자를 빌리고 노출을 조금씩 주는 일은 그대로 남습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 상품과 코드북, 벽돌색은 회원 A 의 질의와 빔이 고른 것, 먹색은 트리의 노드와 상품이 받은 코드입니다. 회색은 빔에서 빠진 것과 비교할 기준값, 점선은 가상 값입니다.' },
            { el: '[data-card="codebook"]', title: '가장 먼저 볼 것', body: '상품 벡터가 1단, 2단, 3단 코드북을 차례로 지나 코드 셋 (8, 6, 9) 를 받습니다.', waitFor: 'click' },
            { el: '[data-card="cold"]', title: '끝에 남는 것', body: '새 상품 10건은 코드북을 다시 학습하지 않고 코드를 받았고, 회원 A 의 빔이 그 가운데 2건을 바로 꺼냈습니다.' }
        ]
    },
    'coding-agent-cards': {
        analogy: '31주째 관심사 사전 실험을 맡긴 Claude Code 세션은 계획, 구현, 실행, 보고를 지나 약 44분 만에 커밋했다. 모델 기록 셋은 기록 도구가 측정한 662초였고, 보고 단계가 27분 20초였다. git 규칙 넷을 옮긴 PreToolUse 훅은 예시 다섯 가운데 셋을 종료 코드 2 로 막았다. 사람은 계획서를 승인했고, 병합과 push 는 마지막 전체 검토 뒤로 미리 승인했다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'steps': return '헷갈리는 것은 <strong>실험에서 가장 오래 걸린 것이 모델 호출인가</strong>입니다. 기록 셋은 기록 도구가 측정한 662초였고, 커밋까지의 보고 단계는 27분 20초였습니다. 발췌를 보면 그 단계에는 블록을 글에 넣는 일, 검사, 데크와 화면 확인, 커밋이 들어 있었습니다.';
                    case 'skill': return '헷갈리는 것은 <strong>스킬의 지시만으로 규칙이 지켜지는가</strong>입니다. 스킬의 본문은 대화에 들어가는 지시입니다. 이 세션에서 순서를 코드로 지킨 것은 생성기의 빌더와 검사 스크립트였고, git 규칙은 훅으로 옮깁니다.';
                    case 'hook': return '헷갈리는 것은 <strong>훅이 권한 규칙을 대신하는가</strong>입니다. 문서는 종료 코드 2 로 막는 훅이 allow 규칙보다 먼저 막는다고 적었습니다. 훅이 allow 를 돌려줘도 deny 규칙은 그대로라고도 적었습니다. bash -c 안의 명령은 이 카드의 함수도, 문서가 든 Bash 규칙도 막지 못해서 문서는 sandboxing 을 따로 권합니다.';
                    case 'ledger': return '헷갈리는 것은 <strong>보고서의 숫자를 그대로 믿어도 되는가</strong>입니다. 보고서의 숫자는 구현자의 주장이라, 커밋 전에는 검사 스크립트가, 커밋 뒤에는 검토자가 다시 셉니다. 장부에는 그 판정과 정한 것이 남습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 저장소의 파일, 벽돌색은 에이전트가 보낸 도구 호출, 먹색은 Claude Code 와 검사 스크립트입니다. 회색은 막힌 호출과 기록이 도는 시간, 점선은 적어 둔 규칙과 사람의 승인입니다.' },
            { el: '[data-card="steps"]', title: '가장 먼저 볼 것', body: '실험 하나가 계획, 구현, 실행, 보고를 지났습니다. 시작에서 커밋까지 약 44분이었습니다.', waitFor: 'click' },
            { el: '[data-card="ledger"]', title: '끝에 남는 것', body: '보고서와 장부가 남고, 검사 스크립트와 검토자가 숫자를 다시 셉니다. 사람의 승인은 트랙 작업 전체에 두 번이었습니다.' }
        ]
    },
    'sft-dpo-cards': {
        analogy: '토큰 12개짜리 모델에서 SFT 한 걸음은 rejected 도 올렸고, DPO 한 걸음은 공유 토큰 셋을 0.000 움직였다. 가상 선호 쌍 20개 가운데 d02 는 margin -0.080, 손실 0.734, 무게 0.520 이었다. 가중치 셋을 300걸음 학습하자 손실은 내내 줄었지만 통과율은 50걸음의 0.597 에서 0.008 로 떨어졌다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'sft': return '헷갈리는 것은 <strong>SFT 는 chosen 만 올리는가</strong>입니다. SFT 의 손실은 chosen 하나만 보지만, rejected 도 -12.425 에서 -12.121 로 올랐습니다. 두 카피가 쿠션, 폼, 러닝화를 함께 쓰기 때문입니다.';
                    case 'pairs': return '헷갈리는 것은 <strong>쌍만 많으면 출처는 상관없는가</strong>입니다. 판정자 쌍 8개는 chosen 이 평균 14.4자 길어 길이를 가르칩니다. 그래서 쌍마다 출처를 적어 두고, 출처별로 무엇을 가르치는지 셉니다.';
                    case 'loss': return '헷갈리는 것은 <strong>margin 이 양수면 정책이 chosen 을 더 좋아하는가</strong>입니다. d07 은 margin +0.170 이지만, 정책의 로그 확률은 rejected 가 -16.7 로 chosen 의 -17.4 보다 높습니다. margin 은 두 카피의 로그 비율, 곧 참조 모델에서 움직인 양을 비교합니다.';
                    case 'overopt': return '헷갈리는 것은 <strong>손실이 줄면 카피도 좋아지는가</strong>입니다. 손실은 300걸음 내내 줄었지만 통과율은 50걸음 뒤로 떨어졌습니다. 손실은 쌍 20개의 margin 만 보고, 쌍에 없는 c06, c07 의 확률은 보지 않습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 참조 모델, 선호 쌍, 게이트를 지난 카피, chosen 과 공유 토큰입니다. 벽돌색은 학습하는 정책과 margin 이 음수인 쌍입니다. 먹색은 손실, 기울기, 글자 수 차이, 로그 비율과 margin 상자이고, 회색은 게이트에 걸린 카피입니다. 점선은 게이트 조건, margin 0, c06+c07 의 확률입니다.' },
            { el: '[data-card="sft"]', title: '가장 먼저 볼 것', body: 'SFT 는 chosen 하나를 보고, DPO 는 chosen 과 rejected 를 함께 봅니다. 두 걸음 모두 같은 시작점에서 출발합니다.', waitFor: 'click' },
            { el: '[data-card="overopt"]', title: '끝에 남는 것', body: '손실이 가장 낮은 300걸음이 아니라, 통과율이 가장 높은 50걸음의 체크포인트로 되돌립니다.' }
        ]
    },
    'reward-loop-cards': {
        analogy: '선호 쌍 20개로 배운 보상 모델 A 는 글자 10자에 2.79 를 더하고, 판정자 쌍을 빼고 배운 B 는 -0.32 를 준다. A 에 KL 벌점을 건 최적 정책은 β 를 2 에서 0.25 로 내리자 통과율이 0.732 에서 0.000 이 되었다. A 로 60걸음 학습한 뒤 B 로 바꾸자 같은 정책의 적힌 보상이 14.95 에서 2.34 로 떨어졌다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'loop': return '헷갈리는 것은 <strong>보상 모델은 사람이 원하는 것만 배우는가</strong>입니다. 보상 모델은 쌍의 라벨에 든 버릇까지 배웁니다. 판정자 쌍 8개를 빼고 배우면 글자 수 가중치가 +2.79 에서 -0.32 로 바뀝니다.';
                    case 'hack': return '헷갈리는 것은 <strong>보상이 오르면 카피도 좋아지는가</strong>입니다. β 를 0.25 로 내리자 E[r_A] 는 17.77 로 가장 높았지만, 통과율은 0.000 이었습니다. 확률이 길이 게이트에 걸리는 c06 으로 모였기 때문입니다.';
                    case 'grpo': return '헷갈리는 것은 <strong>그룹 평균이 보상 모델을 대신하는가</strong>입니다. 그룹 평균은 이점의 기준만 정하고, 보상은 여전히 보상 모델 A 가 매깁니다. 게이트에 걸린 c08 도 평균보다 보상이 높아 이점 +0.24 를 받았습니다.';
                    case 'switch': return '헷갈리는 것은 <strong>적힌 보상이 떨어지면 정책이 나빠진 것인가</strong>입니다. 60걸음에 정책은 그대로였고, 측정한 판정자만 A 에서 B 로 바뀌었습니다. 바꾼 뒤 A 로 측정한 값은 14.95 에서 10.70 으로 줄었지만, 통과율은 0.423 에서 0.745 로 올랐습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 선호 쌍, 참조 정책, 게이트를 지난 카피입니다. 벽돌색은 학습하는 정책, 먹색은 보상 모델, 회색은 게이트에 걸린 카피입니다. 점선은 KL 항, 고정할 판정자 버전, 그룹 평균입니다.' },
            { el: '[data-card="loop"]', title: '가장 먼저 볼 것', body: '선호 쌍으로 보상 모델을 배우고, 정책은 그 점수를 따라갑니다. 판정자 쌍이 있느냐에 따라 글자 수 가중치의 부호가 바뀝니다.', waitFor: 'click' },
            { el: '[data-card="switch"]', title: '끝에 남는 것', body: '한 학습 동안 판정자를 고정하고, 체크포인트는 판정자 하나로 다시 측정합니다. 게이트 통과율은 보상과 따로 측정합니다.' }
        ]
    },
    'kd-methods-cards': {
        analogy: '같은 쌍으로 배운 세 학생은 교사에게 받는 것만 다르다. 라벨 증류는 답 글자 하나, 로짓 증류는 온도로 펼친 확률 넷, 임베딩 증류는 교사 안의 숫자 여덟을 맞힌다. 50쌍 다섯 벌의 평균 일치율은 라벨 0.685, 로짓 T=2 0.755, 임베딩 0.758 이다. 1,000쌍에서는 로짓 T=1 과 T=4 까지 다섯 학생이 0.771~0.789 다. 서빙 100만 건은 작은 상용 모델 교사가 720,000원, CPU 서버 학생이 465원이다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'three': return '헷갈리는 것은 <strong>세 학생이 서빙 때 하는 일이 다른가</strong>입니다. 세 학생 모두 서빙 때는 교사 없이 피처 여섯만 받아 답합니다. 다른 것은 학습 때 교사에게 받은 것뿐입니다.';
                    case 'soft': return '헷갈리는 것은 <strong>온도를 올리면 교사의 답이 바뀌는가</strong>입니다. 가장 큰 라벨은 세 온도 모두 중이고, 그 밖의 몫만 0.433 에서 0.649 로 커집니다. 서빙 때 학생은 T = 1 로 답합니다.';
                    case 'small_data': return '헷갈리는 것은 <strong>소프트 타깃이 쌍이 많아도 늘 앞서는가</strong>입니다. 이 글의 1,000쌍에서는 다섯 학생의 일치율 차이가 0.018 이었고, 라벨 증류도 0.783 이었습니다. 차이가 컸던 것은 50쌍입니다.';
                    case 'cost': return '헷갈리는 것은 <strong>로짓 증류나 임베딩 증류의 학생이 서빙에서 더 비싼가</strong>입니다. 이 글은 세 학생의 판정 한 건을 같은 서버의 요청 한 건으로 셉니다. 100만 건에 CPU 서버로 465원입니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 교사의 출력, 벽돌색은 학생의 답, 먹색은 서버와 값, 회색은 학생이 못 보는 피처입니다. 점선은 온도입니다.' },
            { el: '[data-card="three"]', title: '가장 먼저 볼 것', body: '같은 쌍에서 교사에게 받는 것이 라벨 하나, 확률 넷, 숫자 여덟으로 다릅니다. 받을 수 있는 것은 교사를 어디까지 열 수 있느냐에 달려 있습니다.', waitFor: 'click' },
            { el: '[data-card="cost"]', title: '끝에 남는 것', body: '서빙 값은 세 학생이 같습니다. 그래서 방법은 교사에게서 받을 수 있는 것과 받을 수 있는 쌍의 수로 고릅니다.' }
        ]
    },
    'contrastive-cards': {
        analogy: '같은 카테고리의 두 낱말을 양성 쌍으로 둔 가상 로그 200개로 23주째 임베딩 위의 8차원 사상 W 하나를 학습한다. 배치는 카테고리마다 한 쌍이라 10 × 10 점수표의 대각선 10칸이 정답이고 나머지 90칸이 음성이다. τ 0.05 로 40에포크 학습하자 검증 recall@5 가 0.100 에서 0.675 로 올랐다. τ 0.2 와 1.0 은 검증 쌍을 모두 찾았고, 1.0 은 카테고리 안 코사인의 평균이 1.000 이 되었다',
        anchor: '.tg-host',
        embedKeep: ['.tg-grid'],
        embedHide: ['.tg-hero', '.tg-real'],
        explain: {
            '.tg-card': ({ el }) => {
                switch (el.dataset.card) {
                    case 'pairs': return '헷갈리는 것은 <strong>검증 짝을 한쪽 방향만 떼어도 되는가</strong>입니다. 한쪽만 떼면 반대 방향이 학습에 남아, 검증 쌍의 두 낱말이 학습 쌍으로도 들어갑니다. 그래서 카테고리마다 짝 둘을 양쪽 방향으로 떼어 검증 4쌍을 둡니다.';
                    case 'batch': return '헷갈리는 것은 <strong>음성을 따로 모아야 하는가</strong>입니다. 음성은 같은 배치에 든 다른 쌍의 짝입니다. 배치를 카테고리마다 한 쌍으로 짜서, 같은 카테고리 낱말이 앉은 음성 칸은 배치 640개에서 0개였습니다.';
                    case 'recall': return '헷갈리는 것은 <strong>학습 쌍을 다 맞히면 학습이 끝난 것인가</strong>입니다. 학습 recall@5 는 에포크 24 에 1.000 이었지만, 검증 recall@5 는 에포크 39 에도 0.675 였습니다. 온도와 체크포인트는 검증 쌍으로 고릅니다.';
                    case 'temperature': return '헷갈리는 것은 <strong>온도가 작을수록 좋은가</strong>입니다. τ 0.05 는 정답 칸 확률이 0.991 로 가장 높았지만 검증 recall@5 는 0.675 로 가장 낮았습니다. τ 1.0 은 검증 쌍을 다 찾았지만 카테고리 안 코사인이 평균 1.000 으로 모였습니다.';
                    default: return '';
                }
            }
        },
        tour: [
            { el: '.tg-legend', title: '색 넷과 점선', body: '파랑은 낱말과 양성 쌍, 벽돌색은 배치의 점수표, 먹색은 8차원 사상 W 입니다. 회색은 학습에 쓰지 않는 검증 쌍이고, 점선은 온도와 손실 식입니다.' },
            { el: '[data-card="pairs"]', title: '가장 먼저 볼 것', body: '같은 카테고리의 두 낱말이 양성 쌍입니다. 카테고리마다 짝 둘을 양쪽 방향으로 떼어 학습 160쌍과 검증 40쌍으로 나눕니다.', waitFor: 'click' },
            { el: '[data-card="temperature"]', title: '끝에 남는 것', body: '온도는 학습 쌍의 정답 칸 확률이 아니라 검증 쌍의 recall@k 로 고릅니다. 이 글의 낱말에서는 τ 0.2 가 검증 쌍을 모두 찾으면서 카테고리 안의 차이도 남겼습니다.' }
        ]
    },
    // ==========================================
    // LLM 비용 놀이터 (입문)
    // ==========================================
    'llm-cost': {
        analogy: '요청 한 건의 값은 입력과 출력 토큰에 단가를 곱한 값이고, 하루 값은 거기에 하루 요청 수를 곱한다. 큰 모델 하루 100만 요청은 캐시 없이 7,800,000원, 시스템 메시지를 모두 캐시에서 읽으면 4,200,000원이다. 캐시는 시스템 메시지 몫만 깎는다',
        anchor: '.lc-controls',
        embedKeep: ['.lc-controls'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.lc-intro', '.demo-tldr', '.demo-practice', '.demo-next'],
        explain: {
            '#lc-system': ({ value, prev }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `시스템 토큰을 ${value > prev ? '늘렸' : '줄였'}습니다 (<strong>${prev.toLocaleString('ko-KR')} → ${value.toLocaleString('ko-KR')}</strong>). ` +
                    `요청 한 건은 ${t('lc-one')}, 하루는 ${t('lc-day')}입니다. ` +
                    '캐시에 맞는 몫은 입력 단가의 0.1배로 셉니다. ' + t('lc-verdict').split('.')[0] + '.';
            },
            '#lc-user': ({ value, prev }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `사용자 토큰을 ${value > prev ? '늘렸' : '줄였'}습니다 (<strong>${prev.toLocaleString('ko-KR')} → ${value.toLocaleString('ko-KR')}</strong>). ` +
                    `하루는 ${t('lc-day')}입니다. 사용자 메시지는 요청마다 바뀌어 캐시와 상관없이 단가 그대로 셉니다.`;
            },
            '#lc-out': ({ value, prev }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `출력 토큰을 ${value > prev ? '늘렸' : '줄였'}습니다 (<strong>${prev.toLocaleString('ko-KR')} → ${value.toLocaleString('ko-KR')}</strong>). ` +
                    `하루는 ${t('lc-day')}입니다. 출력 단가는 입력의 4~5배이고, 캐시는 출력을 깎지 않습니다.`;
            },
            '#lc-cache': ({ value, prev }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `캐시 적중 비율을 ${value > prev ? '올렸' : '내렸'}습니다 (<strong>${prev}% → ${value}%</strong>). ` +
                    `하루는 ${t('lc-day')}입니다. ` + t('lc-verdict').split('.')[0] + '.';
            },
            '#lc-daily': () => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `하루 요청 수를 <strong>${t('lc-daily-val')}</strong>으로 바꿨습니다. ` +
                    `한 건의 값 ${t('lc-one')}은 그대로이고, 하루는 ${t('lc-day')}, 한 달은 ${t('lc-month')}입니다.`;
            },
            '.lc-model-btn': ({ el }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `<strong>${el.firstChild.textContent.trim()}</strong>을 골랐습니다. ` +
                    `요청 한 건은 ${t('lc-one')}, 하루는 ${t('lc-day')}입니다. 단가는 둘 다 가상 값입니다.`;
            },
            '.lc-preset-btn': ({ el }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `<strong>${el.textContent.trim()}</strong> 프리셋을 적용했습니다. ` +
                    `하루는 ${t('lc-day')}입니다. ` + t('lc-verdict').split('.')[0] + '.';
            }
        },
        tour: [
            {
                el: '.lc-metrics',
                title: '숫자 넷',
                body: '요청 한 건, 하루, 한 달, 캐시가 깎은 몫입니다. 기본값은 큰 모델의 <strong>4.20원, 4,200,000원, 126,000,000원, 3,600,000원</strong>입니다.'
            },
            {
                el: '#lc-cache',
                title: '캐시를 내려 봅니다',
                body: '<strong>캐시 적중 비율</strong>을 움직여 봅니다. 0% 에서 하루 값이 7,800,000원이 됩니다.',
                waitFor: 'input'
            },
            {
                el: '.lc-chart-card:last-child',
                title: '한 건의 값은 어디서 나오나',
                body: '캐시가 깎는 것은 시스템 메시지 몫뿐입니다. 출력 막대는 캐시와 상관없이 그대로입니다.'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '슬라이더와 버튼을 움직일 때마다 여기에 지금 일어난 일이 적힙니다.'
            }
        ]
    },

    'users-as-documents': {
        analogy: '회원마다 30일 행동을 문서 한 편으로 적고 광고 키워드로 BM25 검색을 한다. 전략별 목록을 RRF 로 합쳐 앞 200명을 자르면 세그먼트 317 과 165명이 겹친다. 구매자 비율은 20.5% 와 20.1% 로 비슷하고, 회원 A 는 171위다',
        anchor: '.ua-controls',
        embedKeep: ['.ua-controls'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.ua-intro', '.demo-tldr', '.demo-practice', '.demo-next'],
        explain: {
            // 판정은 두 문장이다. 앞은 구매자 비율과 수, 뒤는 회원 A 의 자리다. 숫자의 소수점 뒤에는 공백이 없어 「. 」로 나눈다.
            // 전략을 모두 끄면 판정의 뒤 문장 자리에 「체크 상자를 하나 이상 켭니다」가 온다.
            '#ua-k1': ({ value, prev }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                // 전략을 모두 끄면 겹침은 0명, 비율은 「—」라 그 문장 대신 고른 전략이 없다고 적는다
                const none = !document.querySelector('.ua-strat input:checked');
                return `BM25 의 k1 을 ${value > prev ? '올렸' : '내렸'}습니다 (<strong>${prev.toFixed(1)} → ${value.toFixed(1)}</strong>). ` +
                    (value > prev
                        ? 'TF 항이 1 에 더 천천히 다가가, 같은 낱말의 검색 횟수가 점수를 더 오래 올립니다. '
                        : 'TF 항이 1 에 더 빨리 다가가, 같은 낱말을 몇 번만 검색해도 TF 항이 1 에 가까워집니다. ') +
                    (none ? '고른 전략이 없습니다. ' : `겹침은 ${t('ua-overlap')}, 구매자 비율은 ${t('ua-rate')} 입니다. `) +
                    (t('ua-verdict').split('. ')[1] || '');
            },
            '#ua-b': ({ value, prev }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `BM25 의 b 를 ${value > prev ? '올렸' : '내렸'}습니다 (<strong>${prev.toFixed(2)} → ${value.toFixed(2)}</strong>). ` +
                    (value > prev ? '문서 길이를 더 봐서, 평균보다 긴 문서의 점수가 더 깎입니다. ' : '문서 길이를 덜 봐서, 평균보다 긴 문서의 점수가 덜 깎입니다. ') +
                    '회원 A 의 문서는 37낱말로 평균 15.7낱말의 두 배가 넘습니다. ' + (t('ua-verdict').split('. ')[1] || '');
            },
            '#ua-k': ({ value, prev }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `RRF 의 k 를 ${value > prev ? '올렸' : '내렸'}습니다 (<strong>${prev} → ${value}</strong>). ` +
                    (value > prev
                        ? '순위마다 받는 값의 차이가 작아져, 순위보다 든 목록 수가 합친 순위를 더 크게 정합니다. '
                        : '앞 순위와 뒤 순위가 받는 값의 차이가 커져, 한 목록의 앞 순위가 합친 순위를 더 크게 정합니다. ') +
                    (t('ua-verdict').split('. ')[1] || '');
            },
            '#ua-cut': ({ value, prev }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `자르는 수를 ${value > prev ? '늘렸' : '줄였'}습니다 (<strong>${prev}명 → ${value}명</strong>). ` +
                    '합친 순위는 그대로이고, 앞에서 몇 명을 고르는지만 바뀝니다. ' + t('ua-verdict').split('. ')[0] + '.';
            },
            // 체크 상자 input 에 직접 걸면 해설이 안 나온다(click 은 input 을 걸러내고, input 이벤트는 value 가 그대로라 바뀐 것으로 보지 않는다).
            // 감싸는 label 에 걸고, 라벨 글자를 눌러 click 이 두 번 오는 것은 data-edu-said(마지막으로 설명한 체크 상태)로 막는다.
            '.ua-strat': ({ el }) => {
                const box = el.querySelector('input');
                const on = box.checked ? '1' : '0';
                if (el.dataset.eduSaid === on) return '';
                el.dataset.eduSaid = on;
                const v = document.getElementById('ua-verdict');
                return `질의에 <strong>${box.value}</strong> 전략을 ${box.checked ? '넣었' : '뺐'}습니다. ` +
                    `질의 낱말은 ${v.dataset.terms}개, 합친 회원은 ${v.dataset.merged}명입니다. ` + v.textContent;
            },
            '.ua-preset-btn': ({ el }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `<strong>${el.textContent.trim()}</strong> 프리셋을 적용했습니다. ` + t('ua-verdict');
            }
        },
        tour: [
            {
                el: '.ua-metrics',
                title: '숫자 넷',
                body: '고른 회원, 세그먼트 317 과 겹침, 다음 30일 구매자 비율, 회원 A 의 순위입니다. 기본값은 글의 출력과 같은 <strong>200명, 165명, 20.5%, 171위</strong>입니다.'
            },
            {
                el: '#ua-b',
                title: '길이를 덜 봅니다',
                body: '<strong>b</strong> 를 움직여 봅니다. 0 이면 문서 길이를 보지 않아 회원 A 가 171위에서 143위로 오릅니다.',
                waitFor: 'input'
            },
            {
                el: '.ua-chart-card:first-child',
                title: '자르는 수와 구매자 비율',
                body: '고리가 지금 자르는 수이고, 점선은 세그먼트 317 의 구매자 비율입니다.'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '체크 상자와 슬라이더를 움직일 때마다 여기에 지금 일어난 일이 적힙니다.'
            }
        ]
    },

    // ==========================================
    // DPO 손실 놀이터 (중급)
    // ==========================================
    'dpo-loss': {
        analogy: '선호 쌍 하나의 DPO 손실은 정책과 참조 모델이 두 카피에 준 로그 확률 넷과 β 로 정해진다. 기본값 d02 와 β 0.1 은 margin -0.080, 손실 0.734, 무게 0.520 이다. margin 이 음수인 쌍은 무게가 0.5 보다 커서 더 세게 밀린다',
        anchor: '.dl-controls',
        embedKeep: ['.dl-controls'],
        embedHide: ['.demo-prereq', '.demo-tldr-analogy', '.demo-intro', '.demo-steps', '.dl-intro', '.demo-tldr', '.demo-practice', '.demo-next'],
        explain: {
            // 판정은 소수점이 든 한 문장이라 「.」로 나누지 않고 한 문장 그대로 붙인다.
            // 로그 확률 넷은 margin = β × ((정책 chosen − 참조 chosen) − (정책 rejected − 참조 rejected)) 에 든 부호대로 margin 을 옮긴다.
            '#dl-pw': ({ value, prev }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `정책 chosen 의 로그 확률을 ${value > prev ? '올렸' : '내렸'}습니다 (<strong>${prev.toFixed(1)} → ${value.toFixed(1)}</strong>). ` +
                    (value > prev
                        ? 'chosen 의 로그 비율이 커져 margin 이 커지고, 손실과 무게는 작아집니다. '
                        : 'chosen 의 로그 비율이 작아져 margin 이 작아지고, 손실과 무게는 커집니다. ') +
                    `지금 margin 은 ${t('dl-margin')}, 손실은 ${t('dl-loss')} 입니다. ` + t('dl-verdict');
            },
            '#dl-pl': ({ value, prev }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `정책 rejected 의 로그 확률을 ${value > prev ? '올렸' : '내렸'}습니다 (<strong>${prev.toFixed(1)} → ${value.toFixed(1)}</strong>). ` +
                    (value > prev
                        ? 'rejected 의 로그 비율이 커져 margin 이 작아지고, 손실과 무게는 커집니다. '
                        : 'rejected 의 로그 비율이 작아져 margin 이 커지고, 손실과 무게는 작아집니다. ') +
                    `지금 margin 은 ${t('dl-margin')}, 손실은 ${t('dl-loss')} 입니다. ` + t('dl-verdict');
            },
            '#dl-rw': ({ value, prev }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `참조 chosen 의 로그 확률을 ${value > prev ? '올렸' : '내렸'}습니다 (<strong>${prev.toFixed(1)} → ${value.toFixed(1)}</strong>). ` +
                    (value > prev
                        ? 'chosen 의 로그 비율이 작아져 margin 이 작아지고, 손실과 무게는 커집니다. '
                        : 'chosen 의 로그 비율이 커져 margin 이 커지고, 손실과 무게는 작아집니다. ') +
                    '참조 모델은 학습하는 동안 고정하는 기준이고, 이 슬라이더는 그 기준이 다를 때의 margin 을 보여 줍니다. ' +
                    `지금 margin 은 ${t('dl-margin')} 입니다. ` + t('dl-verdict');
            },
            '#dl-rl': ({ value, prev }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `참조 rejected 의 로그 확률을 ${value > prev ? '올렸' : '내렸'}습니다 (<strong>${prev.toFixed(1)} → ${value.toFixed(1)}</strong>). ` +
                    (value > prev
                        ? 'rejected 의 로그 비율이 작아져 margin 이 커지고, 손실과 무게는 작아집니다. '
                        : 'rejected 의 로그 비율이 커져 margin 이 작아지고, 손실과 무게는 커집니다. ') +
                    '참조 모델은 학습하는 동안 고정하는 기준이고, 이 슬라이더는 그 기준이 다를 때의 margin 을 보여 줍니다. ' +
                    `지금 margin 은 ${t('dl-margin')} 입니다. ` + t('dl-verdict');
            },
            // β 슬라이더의 값은 일곱 칸의 자리라, 지금 β 는 화면에 적힌 글자로 읽는다.
            '#dl-beta': ({ value, prev }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `β 를 ${value > prev ? '키웠' : '줄였'}습니다. 지금 β 는 <strong>${t('dl-beta-val')}</strong> 입니다. ` +
                    '같은 로그 확률 넷에서 margin 은 β 에 비례해 바뀝니다. ' +
                    (value > prev
                        ? '무게 막대는 margin 이 음수인 쌍이 0.5 위로, 양수인 쌍이 0.5 아래로 더 멀어집니다. '
                        : '무게 막대는 모두 0.5 쪽으로 다가갑니다. ') +
                    `지금 margin 은 ${t('dl-margin')}, 손실은 ${t('dl-loss')} 입니다. ` + t('dl-verdict');
            },
            '.dl-preset-btn': ({ el }) => {
                const t = id => (document.getElementById(id) || {}).textContent || '';
                return `<strong>${el.textContent.trim()}</strong> 쌍의 로그 확률 넷을 불러왔습니다. β 는 그대로 ${t('dl-beta-val')} 입니다. ` +
                    `지금 margin 은 ${t('dl-margin')}, 손실은 ${t('dl-loss')} 입니다. ` + t('dl-verdict');
            }
        },
        tour: [
            {
                el: '.dl-metrics',
                title: '숫자 넷',
                body: 'DPO 손실, margin, 기울기 무게, 미는 크기입니다. 기본값 d02, β 0.1 은 SFT 와 DPO 편 블록 2 의 d02 줄과 같은 <strong>0.734, -0.080, 0.520</strong> 입니다. 미는 크기는 0.0520 입니다.'
            },
            {
                el: '#dl-pl',
                title: 'rejected 를 내려 봅니다',
                body: '<strong>정책 rejected</strong> 를 움직여 봅니다. -14.8 에서 두 로그 비율이 같아 margin 이 0 이 되고, 그보다 내리면 무게가 0.5 아래로 내려갑니다.',
                waitFor: 'input'
            },
            {
                el: '.dl-chart-card:last-child',
                title: '쌍 20개의 무게',
                body: '지금 β 에서 쌍마다 센 무게입니다. 점선 0.5 위의 막대가 margin 이 음수인 쌍이고, 슬라이더 넷이 어느 쌍과 같으면 그 막대가 벽돌색입니다.'
            },
            {
                el: '#demo-edu-explain',
                title: '해설 패널',
                body: '슬라이더와 쌍 버튼을 움직일 때마다 여기에 지금 일어난 일이 적힙니다.'
            }
        ]
    }
};
