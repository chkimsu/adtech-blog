광고 검색 결과에서 1위 광고의 CTR(광고가 노출된 횟수 가운데 클릭된 비율)이 3위 광고의 2배라면, 1위 광고가 2배 더 좋은 광고일까요? 아닙니다. 1절 표에서 같은 광고를 1위에 두면 CTR 이 5.0%, 3위에 두면 2.5% 로 2배 차이가 나는데, 광고는 그대로이고 유저가 **1위를 2배 더 자주 봤을** 뿐입니다(유저의 눈길이 닿을 확률이 1위는 100%, 3위는 50%). 광고 품질과 상관없이 광고가 놓인 자리 때문에 CTR 이 달라지는 이 현상을 **자리 편향(Position Bias)**이라고 부릅니다. 광고가 클릭될 확률을 예측하는 pCTR 모델을 클릭 기록으로 학습하면서 자리 편향을 보정하지 않으면, 모델은 「좋은 광고」가 아니라 「좋은 위치」를 배웁니다.

이 글은 클릭 하나가 어떤 단계를 거쳐 자리 편향을 띠게 되는지 살펴본 뒤, 편향된 클릭에서 광고의 진짜 품질만 떼어 내는 방법인 **편향을 걷어낸 랭킹 학습(Unbiased Learning to Rank, ULTR)**을 다룹니다. 랭킹 학습은 광고나 검색 결과를 어떤 순서로 보여 줄지 정하는 모델을 학습하는 일입니다. ULTR 은 그 학습 데이터인 클릭이 위치 때문에 치우쳐 있다는 점을 알고 학습 단계에서 바로잡는 방법들을 가리킵니다. 관점은 ML Engineer, 곧 모델을 직접 고치는 사람의 시선입니다.

> 자리 편향과, 유저가 광고를 먼저 봐야 누를 수 있다는 전제(Examination Hypothesis, 이 글에서는 「먼저 봐야 누른다는 전제」)는 [닫힌 생태계(Walled Garden) 포스트](post.html?id=walled-garden)에서 처음 소개했습니다. 이 글은 그 두 개념에서 출발해 모델 학습에서 실제로 어떻게 보정하는지까지 다룹니다.

---

## 1. 자리 편향의 뜻

**관측 CTR 은 유저가 그 자리의 광고를 볼 확률과 본 광고를 누를 확률을 곱한 값이라, 품질이 같은 광고도 CTR 이 1위 5.0% 와 5위 0.75% 로 6.7배 차이 납니다.**

로그에는 노출과 클릭만 남으므로 광고가 덜 눌린 까닭이 품질이 나빠서인지 덜 보여서인지 알 수 없습니다. 그래서 클릭을 두 단계로 나눠 두 까닭을 식에 따로 적는 데서 시작합니다.

### 먼저 봐야 누른다는 전제

클릭 하나가 일어나려면 두 단계를 차례로 지나야 합니다. 먼저 유저의 눈길이 그 자리의 광고에 닿아야 하고(Examination) 그다음 광고를 본 유저가 누를지 말지를 정합니다(Click). 아래 그림은 두 단계가 각각 무엇에 달려 있는지 보여 줍니다.

<div class="chart-steps">
  <div style="font-size:0.85rem; font-weight:700; color:var(--text-primary); margin-bottom:12px;">클릭이 발생하는 두 단계</div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot blue">1</div>
      <div class="chart-step-line"></div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">Examination (관찰)</div>
      <div class="chart-step-desc">유저가 해당 위치의 광고를 실제로 봤는가? 위치에만 의존하며, 광고 내용과 무관합니다.</div>
      <span class="chart-step-badge blue">P(examine | position) -- 위치 효과</span>
    </div>
  </div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot pink">2</div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">Click (클릭 결정)</div>
      <div class="chart-step-desc">광고를 본 유저가 클릭할 것인가? 광고 품질, 유저 관심사, 쿼리 관련성에 의존합니다.</div>
      <span class="chart-step-badge pink">P(click | examine, ad, user, query) -- 진짜 품질</span>
    </div>
  </div>
</div>

첫 단계의 확률은 광고 내용과 상관없이 위치에만 달려 있어 위치 효과라고 부릅니다. 둘째 단계의 확률은 광고 품질, 유저 관심사, 쿼리(유저가 입력한 검색어)와의 관련성에 달려 있어 광고의 진짜 품질에 해당합니다. 로그에서 보이는 관측 CTR 은 이 두 확률을 곱한 값이라, 아래 식처럼 앞 항 Position Bias 와 뒤 항 True Relevance 가 숫자 하나로 섞여 찍힙니다.

$$P(\text{click}) = \underbrace{P(\text{examine} | \text{position})}_{\text{Position Bias}} \times \underbrace{P(\text{click} | \text{examine}, \text{ad}, \text{user})}_{\text{True Relevance}}$$

### 위치별 Examination 확률 예시

품질이 같은 광고 하나를 1위부터 5위까지 옮겨 가며 보여 주면 식의 뒤 항 True Relevance 는 5.0% 로 그대로이고 앞 항인 Examination 확률만 위치마다 바뀝니다. 아래 표의 관측 CTR 은 두 값을 곱한 결과로, 2위는 75% × 5.0% = 3.75%, 5위는 15% × 5.0% = 0.75% 입니다.

| 위치 | Examination 확률 | 관측 CTR (동일 광고) | True Relevance |
|------|-----------------|---------------------|---------------|
| 1위 | 100% | 5.0% | 5.0% |
| 2위 | 75% | 3.75% | 5.0% |
| 3위 | 50% | 2.5% | 5.0% |
| 4위 | 30% | 1.5% | 5.0% |
| 5위 | 15% | 0.75% | 5.0% |

광고는 하나인데 1위의 5.0% 와 5위의 0.75% 사이에서 CTR 이 **6.7배** 벌어집니다. True Relevance 가 다섯 줄 모두 5.0% 이므로 이 차이는 전부 Examination 확률 100% 와 15% 의 차이에서 오는데, 로그에는 두 확률을 곱한 관측 CTR 만 남습니다. 그래서 자리 편향을 보정하지 않으면 모델은 이 6.7배를 광고 품질의 차이로 배웁니다.

카드에서는 위 표의 다섯 자리를 막대로 그린 왼쪽과, 2절에서 다룰 광고 D 의 관측 CTR 1.20% 를 Examination 확률 29.5% 로 나눠 4.06% 로 되돌리는 오른쪽을 보면 됩니다.

<div class="demo-embed-wrap">
<iframe class="demo-embed" src="demo-training-cards.html?embed=1&card=position" height="480" loading="lazy" title="자리가 만드는 착각"></iframe>
<a class="demo-embed-open" href="demo-training-cards.html" target="_blank" rel="noopener">↗ 카드 여섯 장 전체로 열기</a>
</div>

### Rich-Get-Richer 문제

자리 편향을 보정하지 않으면 위치가 만든 CTR 차이를 품질 차이로 배우는 모델의 착각은 한 번으로 끝나지 않습니다. 모델이 매긴 순위가 다음 노출의 위치를 정하고 그 위치에서 나온 클릭이 다시 다음 학습 데이터가 되므로, 한 번 1위에 놓인 광고가 계속 1위를 지키는 강화 루프가 생깁니다. 강화 루프는 앞 단계의 결과가 다음 단계의 입력이 되어 같은 방향으로 계속 커지는 순환 구조입니다. 부자가 더 부자가 된다는 뜻에서 이 루프를 Rich-Get-Richer 라고 부릅니다. 아래 다섯 줄이 루프 한 바퀴입니다.

```text
1. 광고 A가 1위에 배치됨
2. Position Bias로 CTR 높게 관측됨
3. 모델이 "A는 좋은 광고"라고 학습
4. A가 다시 1위에 배치됨
5. → 반복 (A는 영원히 1위, 더 좋은 B는 기회를 못 받음)
```

마지막 줄처럼 A 가 1위를 지키는 동안 A 보다 좋은 B 는 노출될 기회를 얻지 못하므로, 모델이 B 의 품질을 배울 클릭도 모이지 않습니다.

:::deep 더 깊이 — Position-Based Model(PBM)의 가정과 균열

이 글 전체가 기대는 가정을 위치 $k$ 마다 기호로 적으면 아래와 같습니다. 이 가정을 Position-Based Model(PBM)이라고 부릅니다.

$$P(C_k = 1) = P(E_k = 1) \times P(R_k = 1)$$

- $C_k = 1$: 유저가 위치 $k$의 광고를 클릭했다는 뜻
- $E_k = 1$: 유저가 위치 $k$의 광고를 실제로 봤다는 뜻 (Examination)
- $R_k = 1$: 그 광고가 유저의 의도에 실제로 관련 있다는 뜻 (Relevance)

**PBM 은 $E_k$ 가 위치 $k$ 하나에만 달려 있다고 가정합니다.** 그 위 자리에 어떤 광고가 있었는지, 유저가 그 전에 다른 광고를 눌렀는지는 $E_k$ 를 바꾸지 않는다고 보는 가정입니다. 이 가정 덕분에 위치마다 Examination 확률을 하나씩만 알면 충분하며 어떤 광고든 같은 값(그 위치의 Examination 확률의 역수)을 곱해 원래 품질로 되돌릴 수 있습니다. 계산이 이렇게 쉬워지는 대신 유저의 행동에 강한 가정을 둡니다.

실제로는 이 가정이 자주 깨지는데, 대표적인 대안이 **Cascade Model** 입니다. Cascade Model 은 유저가 1위부터 한 자리씩 아래로 내려가며 살펴보다가 광고 하나를 누르면 그 자리에서 멈춘다고 가정하므로, 위치 $k$ 까지 내려와 그 광고를 볼 확률은 그 위 자리들에서 아무것도 누르지 않았을 확률로 정해집니다.

$$P(E_k = 1) = \prod_{j < k} P(R_j = 0)$$

식을 3위에 적용하면 $P(E_3 = 1) = P(R_1 = 0) \times P(R_2 = 0)$ 이라, 유저가 3위를 보려면 1위와 2위를 보고도 둘 다 누르지 않아야 하고 그 확률은 1위와 2위 광고가 얼마나 매력적인지로 정해집니다. **3위의 Examination 확률이 3위 광고 자신이 아니라 위에 놓인 경쟁 광고의 품질에 달려 있다는 뜻입니다.** PBM 이라면 3위의 Examination 확률은 위에 어떤 광고가 있든 같은 상수(예를 들어 1절 표의 50%)여야 하는데, Cascade Model 에서는 1위 광고가 매력적일수록 유저가 1위에서 멈추는 일이 늘어 3위를 볼 확률이 낮아집니다. 내 광고의 위치는 그대로여도 위의 경쟁 광고가 바뀌면 내 Examination 확률이 바뀝니다.

그래도 실무는 대개 PBM 으로 시작하는데, 구현이 단순한 데다 4절의 IPS(클릭마다 그 위치의 Examination 확률의 역수를 곱하는 보정) 공식도 위치마다 확률 하나라는 PBM 의 전제 위에서 만들어졌기 때문입니다. Cascade 계열은 유저가 위에서 아래로 차례로 살펴본다는 확신이 강할 때 검토 대상이 됩니다. PBM 으로 보정한 뒤에도 순위가 이상하게 불안정하다면 그때 PBM 의 가정이 깨졌는지 의심해 볼 수 있습니다.
:::

---

## 2. 자리 편향을 보정하지 않으면 생기는 문제

**자리 편향을 그대로 두면 모델은 클릭 차이 가운데 얼마가 품질 몫이고 얼마가 자리 몫인지 구별하지 못해, 자리가 만든 차이까지 품질로 배웁니다.**

검색 결과 화면에서 맨 위 광고는 화면을 열자마자 보이지만 다섯 번째 광고는 스크롤을 내린 유저만 봅니다. 그러니 1위 광고가 가장 많이 눌렸다고 해서 가장 좋은 광고라고 말할 수는 없습니다. 노출 로그(광고가 화면에 나간 기록과 그때의 클릭 여부)에는 유저가 광고를 봤는지와 본 광고가 마음에 들었는지가 클릭 여부 하나로 섞여 남는데, 모델은 클릭 여부만 보고는 이 두 가지를 나누지 못합니다.

1절 표에서 같은 광고가 1위에서는 CTR 5.0%, 5위에서는 0.75% 로 6.7배 차이 났습니다. 모델이 이 차이를 그대로 배우면 「5위에 있던 광고는 원래 나쁘다」고 잘못 결론짓고 다음 노출에서도 그 광고를 5위 밑으로 내립니다. 아래 자리에서는 다시 적게 보이고 적게 눌리므로 한 번 밀린 광고는 계속 밀립니다. 1절의 Rich-Get-Richer 루프가 여기서 실제 피해로 이어집니다.

### 랭킹 모델에 미치는 영향

같은 착각이 순위, 예측값, 경매에서 아래 네 가지 문제를 만듭니다. 표의 탐색은 아래 자리의 광고에도 노출 기회를 주어 품질을 알아보는 일입니다. Calibration 은 모델이 예측한 pCTR 이 실제 CTR 과 맞는 정도를 말합니다. 서빙은 학습한 모델이 실제 요청마다 예측값을 계산해 광고 순서를 정하는 단계입니다. eCPM 은 pCTR 에 클릭당 입찰가를 곱해 구하는 노출 기준의 기대 수익으로, 경매가 광고마다 이 값을 비교해 어느 광고를 내보낼지 정합니다.

| 문제 | 원인 | 결과 |
|------|------|------|
| **품질 과대추정** | 상위 노출 광고의 CTR을 그대로 학습 | 진짜 품질이 아니라 위치 효과를 반영한 순위 |
| **탐색 실패** | 하위 광고에 기회를 주지 않음 | 잠재적 좋은 광고가 묻힘 |
| **Calibration 왜곡** | 동일 광고가 위치별로 다른 pCTR | 서빙 위치 변경 시 예측 부정확 |
| **경매 불공정** | 위치 효과가 입찰가에 반영 | eCPM 기반 경매의 효율성 저하 |

네 가지 문제는 원인 열의 표현이 달라도 뿌리가 같습니다. **모델이 위치 때문에 생긴 CTR 차이를 광고 품질의 차이로 잘못 읽습니다.** 다음 표에서 그 착각이 순위를 어떻게 뒤집는지 숫자로 확인합니다.

### 다섯 광고로 확인하는 뒤바뀐 순위

이번에는 품질이 서로 다른 광고 A~E 5개가 같은 슬롯(검색 결과 화면에서 광고가 들어가는 영역)의 1위~5위에 하나씩 놓여 각각 10,000회 노출됐다고 합시다. 실무처럼 광고의 진짜 품질은 아무도 모르고 로그에서 보이는 값은 노출과 클릭뿐이므로, 표에서 알고 있는 값은 노출과 클릭 그리고 4절의 실험으로 위치마다 추정한 Examination 확률(Examination 추정치)입니다. 관측 CTR 은 클릭을 노출로 나눠 구합니다. 보정 CTR 은 그 관측 CTR 을 위치의 Examination 추정치로 나눠 위치 효과를 없앤 값입니다.

| 광고 | 위치 | 노출 | 클릭 | 관측 CTR | 관측 순위 | Examination 추정 | 보정 CTR | 보정 순위 |
|---|---|---|---|---|---|---|---|---|
| A | 1위 | 10,000 | 277 | 2.77% | 1위 | 100.0% | 2.77% | 3위 |
| B | 2위 | 10,000 | 192 | 1.92% | 2위 | 74.4% | 2.58% | 4위 |
| C | 3위 | 10,000 | 146 | 1.46% | 3위 | 49.4% | 2.95% | 2위 |
| D | 4위 | 10,000 | 120 | 1.20% | 4위 | 29.5% | 4.06% | **1위** |
| E | 5위 | 10,000 | 17 | 0.17% | 5위 | 16.4% | 1.03% | 5위 |

**관측 CTR 로 매긴 순위는 노출 위치의 순서와 똑같습니다.** 관측 CTR 은 A 2.77%, B 1.92%, C 1.46%, D 1.20%, E 0.17% 로 1위 자리의 A 부터 5위 자리의 E 까지 위치 순서에서 한 자리도 벗어나지 않습니다. 표 어디에도 광고 품질을 알려 주는 값이 없는데 순위가 이렇게 위치 순서 그대로 나옵니다.

관측 CTR 을 Examination 추정치로 나누면 순위가 크게 바뀌어 **4위였던 D 가 보정 순위 1위로 올라섭니다.** D 의 관측 CTR 은 클릭 120번을 노출 10,000번으로 나눈 1.20% 인데, 4위는 유저의 눈길이 닿을 확률이 29.5% 로 추정되는 불리한 자리라 1.20% 를 이 추정치로 나눈 보정 CTR 은 4.06% 가 되어 다섯 광고 가운데 가장 높습니다. 표에 적힌 값으로 손으로 나누면 C 는 2.96%, D 는 4.07%, E 는 1.04% 가 나와 끝자리가 조금 다른데, 코드가 반올림하기 전의 값으로 나누기 때문입니다.

1위였던 A 는 반대로 내려갑니다. 1위의 Examination 추정치는 100.0% 라 A 는 보정해도 2.77% 그대로인데, D 의 4.06% 와 C 의 2.95% 가 A 를 넘어서므로 보정 순위에서는 3위가 됩니다. A 는 밀어주는 1위 자리 덕에 실제보다 좋아 보였을 뿐입니다.

3위였던 C 도 관측 CTR 1.46% 가 보정 CTR 2.95% 로 바뀌어 A 의 2.77% 와 B 의 2.58% 를 앞지르고 보정 순위 2위로 올라오지만 C 의 역전은 노이즈입니다. 노이즈는 같은 광고를 다시 노출해도 클릭 수가 매번 조금씩 달라지는 우연한 흔들림을 말합니다. 4절 코드에 적어 둔 진짜 품질(실무에서는 아무도 모르는 값)은 C 가 0.0260 으로 A 의 0.0300 과 B 의 0.0280 보다 낮은데, 광고 하나당 노출이 10,000번뿐이라 클릭 수가 우연히 요동쳐 C 가 A 와 B 를 앞질렀습니다. 보정 CTR 은 관측 CTR 을 Examination 추정치로 나눈 값이라 클릭 수의 흔들림도 Examination 추정치로 나눈 만큼 커집니다(C 는 49.4% 로 나눕니다). 관측값을 Examination 확률로 나누는 이 보정을 IPS 라고 부르는데, 4절에서 다시 다루는 **IPS 의 분산 문제**가 바로 이 흔들림입니다.

D 처럼 4위에서 1위로 올라서는 극단적인 반전은 표본이 작아도 믿을 만합니다. 코드에 적어 둔 진짜 품질도 D 가 0.0400 으로 다섯 광고 가운데 가장 높습니다. 하지만 C, A, B 처럼 중간 순위의 작은 차이는 표본을 늘리기 전에는 장담하기 어렵습니다.

표의 Examination 추정치를 얻은 실험과 보정 CTR 을 계산하는 코드는 4절에서 이어서 다룹니다.

### 실전 예시: 서빙 위치와 학습 위치의 불일치

이번에는 위치를 따로 다루지 않은 채 배운 pCTR 이 서빙에서 얼마나 틀리는지 봅니다. 아래 블록의 학습 데이터는 광고 A 를 1위에, 광고 B 를 3위에 두고 모았습니다. 서빙에서는 두 광고의 자리가 서로 바뀝니다.

```text
[학습 데이터]
  광고 A: position=1, CTR=5.0% → 모델 학습: pCTR(A) = 5.0%
  광고 B: position=3, CTR=2.2% → 모델 학습: pCTR(B) = 2.2%

[서빙 시: A와 B의 위치가 바뀌면?]
  광고 A: position=3 → 실제 CTR = 2.5% (모델 예측 5.0% → 2배 과대추정)
  광고 B: position=1 → 실제 CTR = 4.4% (모델 예측 2.2% → 2배 과소추정)

→ True Relevance는 A=5.0%, B=4.4%로 비슷한데,
  Position Bias 때문에 pCTR이 2배 왜곡됨
```

B 는 True Relevance 4.4% 에 3위의 Examination 확률 50% 가 곱해져 학습 데이터에 2.2% 로 찍혔고 모델은 이 2.2% 를 B 의 pCTR 로 배웠습니다. 그런데 서빙에서 1위로 올라간 B 는 Examination 확률이 100% 라 실제 CTR 이 4.4% 이므로 예측이 2배 작습니다. A 는 반대로 모델이 1위에서 본 5.0% 를 pCTR 로 배웠지만 3위에서는 5.0% × 50% = 2.5% 만 눌려 예측이 2배 큽니다. 두 광고의 True Relevance 는 A 5.0%, B 4.4% 로 비슷한데 자리 편향 때문에 두 pCTR 이 모두 2배씩 틀립니다.

이런 오차가 생기는 경우는 두 가지입니다. 위치를 피처(모델이 예측에 쓰는 입력값)로 넣지 않은 모델은 위치 때문에 생긴 CTR 차이를 광고의 피처로 설명할 수밖에 없어 pCTR 자체에 위치 효과가 섞여 들어갑니다. 위치를 피처로 넣은 모델도 학습 때 본 위치의 분포와 서빙 때 광고가 실제로 놓이는 위치의 분포가 다르면 똑같이 틀립니다. 실무에서는 이 오차가 입찰가까지 이어지는데, eCPM 을 pCTR 로 계산하므로 pCTR 이 틀리면 입찰가도 틀려 광고주는 손해를 보고 플랫폼은 경매의 효율을 잃습니다.

---

## 3. Unbiased Learning to Rank (ULTR) 기법

**ULTR 은 광고가 눌리지 않은 까닭을 「광고가 별로였다」와 「아예 안 봤다」로 나누는 기법들입니다. 어느 기법을 쓸지는 자리마다 볼 확률(Propensity)을 실험으로 측정할 수 있는지, 로그에서 추정해야 하는지에 달려 있습니다.**

모델이 배워야 하는 값은 「이 광고가 이 사람에게 얼마나 맞나」인데, 로그에 남는 기록은 「이 광고가 3번 자리에 있었고 클릭되지 않았다」 한 줄뿐입니다. 그 한 줄의 「클릭되지 않았다」에는 **광고가 별로였을 수도 있고 유저가 아예 안 봤을 수도 있다**는 두 가지 까닭이 섞여 있습니다. ULTR(Unbiased Learning to Rank)은 이 두 까닭을 나눠 눈길이 닿지 않아 생긴 몫을 빼고 광고 품질만 학습하려는 기법입니다.

두 까닭을 나누려면 결국 **「광고가 이 자리에 있었다면 유저가 볼 확률이 얼마인가」**를 알아야 합니다. 이 확률을 Propensity 라고 부릅니다. 이 글에서 관측 확률, Examination 확률이라고 부르는 값은 모두 같은 Propensity 입니다. 1번 자리는 볼 확률이 높고 10번 자리는 낮은데, 그 확률을 알면 보는 유저가 적은 낮은 자리의 클릭 하나를 더 무겁게 세어 위치 사이의 균형을 맞출 수 있습니다.

기법은 Propensity 를 어디서 구하느냐에 따라 나뉩니다. **광고 순서를 일부러 섞는 실험으로 측정하는 방법**은 정확하지만 실험하는 동안 좋은 광고가 아래 자리로 밀려 수익이 줄어듭니다. **실험 없이 로그만으로 추정하는 방법**은 비용이 들지 않는 대신 추정이 틀릴 수 있습니다. 아래 세 카드의 IPS, DLA, Regression EM 은 이 두 방법 사이에서 서로 다른 지점을 고른 기법입니다. 카드마다 원리, 장점, 단점, 복잡도를 나란히 적었습니다.

카드의 낱말 몇 가지를 먼저 풀어 둡니다. unbiased estimator 는 평균을 내면 정답에서 치우치지 않는 추정 방법입니다. 분산은 같은 방법을 다른 표본으로 다시 돌렸을 때 결과가 흔들리는 크기를 말합니다. 수렴은 학습을 되풀이하다 값이 더 바뀌지 않게 된 상태를, 초기값은 학습을 시작할 때 넣어 두는 값을 뜻합니다. Regression EM 의 EM(Expectation-Maximization)은 로그에 찍히지 않는 값(잠재 변수, 여기서는 유저의 눈길이 광고에 닿았는지)을 추정하는 단계와 그 추정으로 모델을 다시 맞추는 단계를 번갈아 되풀이하는 알고리즘입니다. 로컬 최적해는 가장 좋은 답이 아닌데도 주변의 어느 답보다는 나아 학습이 거기서 멈춰 버린 답입니다.

<div class="chart-cards">
  <div class="chart-card">
    <div class="chart-card-header">
      <div class="chart-card-icon yellow">A</div>
      <div>
        <div class="chart-card-name">IPS (Inverse Propensity Scoring)</div>
        <div class="chart-card-subtitle">관측 확률의 역수로 가중.</div>
      </div>
    </div>
    <div class="chart-card-body">
      <div class="chart-card-row">
        <span class="chart-card-row-label">원리</span>
        <span class="chart-card-row-value">클릭 데이터에 1/P(examine) 가중치.</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">장점</span>
        <span class="chart-card-row-value">이론적 보장 (unbiased estimator).</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">단점</span>
        <span class="chart-card-row-value">높은 분산, propensity 추정 필요.</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">복잡도</span>
        <span class="chart-card-row-value">낮음.</span>
      </div>
    </div>
  </div>
  <div class="chart-card">
    <div class="chart-card-header">
      <div class="chart-card-icon green">B</div>
      <div>
        <div class="chart-card-name">Dual Learning Algorithm (DLA)</div>
        <div class="chart-card-subtitle">Relevance + Propensity 동시 학습.</div>
      </div>
    </div>
    <div class="chart-card-body">
      <div class="chart-card-row">
        <span class="chart-card-row-label">원리</span>
        <span class="chart-card-row-value">두 모델이 서로의 가중치를 제공.</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">장점</span>
        <span class="chart-card-row-value">Propensity를 별도 실험 없이 추정.</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">단점</span>
        <span class="chart-card-row-value">수렴 불안정 가능, 초기값 민감.</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">복잡도</span>
        <span class="chart-card-row-value">중간.</span>
      </div>
    </div>
  </div>
  <div class="chart-card">
    <div class="chart-card-header">
      <div class="chart-card-icon orange">C</div>
      <div>
        <div class="chart-card-name">Regression EM</div>
        <div class="chart-card-subtitle">EM 알고리즘으로 잠재 변수 추정.</div>
      </div>
    </div>
    <div class="chart-card-body">
      <div class="chart-card-row">
        <span class="chart-card-row-label">원리</span>
        <span class="chart-card-row-value">Examination을 잠재 변수로, EM으로 추정.</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">장점</span>
        <span class="chart-card-row-value">확률 모델 기반, 실험 없이 로그만으로 추정.</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">단점</span>
        <span class="chart-card-row-value">수렴 속도 느림, 로컬 최적해.</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">복잡도</span>
        <span class="chart-card-row-value">높음.</span>
      </div>
    </div>
  </div>
</div>

세 카드를 나란히 놓고 보면 기법을 고르는 기준은 **「Propensity 를 어디서 얻을 수 있나」** 한 가지로 모입니다.

순서를 섞는 실험을 돌릴 수 있다면 IPS 가 가장 낫습니다. 실험으로 직접 측정한 확률을 가중치에 넣으므로 이론적으로는 편향이 사라지지만 실무에서 실험 기간은 늘 짧고 그동안 좋은 광고를 일부러 아래 자리로 내려 보내야 해서 눈에 보이는 손실이 생깁니다. 또 가중치가 확률의 역수라 낮은 자리의 확률이 아주 작으면 가중치가 커져 클릭 한 건이 수십 건처럼 세어집니다(분산 폭발). 4절 표의 10위는 확률이 0.05 라 클릭 한 건이 가중치 20x 를 받으므로, 실무에서는 가중치에 상한을 두고 씁니다.

실험을 돌릴 수 없는 상황이라면 DLA 나 Regression EM 으로 넘어갑니다. 둘 다 로그만으로 Propensity 와 관련도(광고가 유저의 의도에 맞는 정도로, 1절의 True Relevance)를 함께 추정합니다. DLA 는 관련도를 맞히는 모델과 Propensity 를 맞히는 모델이 서로의 출력을 학습 재료로 써서 번갈아 학습하는 방법입니다(자세한 내용은 5절). Regression EM 은 클릭이 일어나는 확률 모델을 만든 뒤 EM 의 두 단계를 되풀이하며 값을 다듬습니다. 두 방법 모두 실험 비용이 들지 않는 대신 수렴이 느리고 로컬 최적해 같은 엉뚱한 답에 갇힐 수 있습니다.

**현실적인 순서는 실험으로 시작해 추정으로 이어집니다.** 먼저 작은 규모로 순서를 섞는 실험을 한 번 돌려 위치마다 Propensity 가 대략 어떤 모양인지 파악하고 그 값을 DLA 의 초기값으로 넣은 뒤, 이후로는 DLA 가 로그로 계속 갱신합니다. DLA 는 시작점이 나쁘면 엉뚱한 답에 멈출 수 있어(5절) 실험값을 시작점으로 씁니다. 비용이 드는 실험은 한 번으로 끝내고 그 뒤의 변화는 로그가 따라잡게 합니다.

---

## 4. IPS (Inverse Propensity Scoring) 상세

**IPS 는 클릭마다 그 위치의 Propensity 추정값의 역수를 가중치로 곱해 손실을 계산합니다. Propensity 가 15% 인 5위의 클릭은 약 6.7배로 세어지는데, 확률이 작은 자리일수록 가중치가 커져 분산이 높아집니다.**

IPS 는 ULTR 기법 가운데 가장 널리 쓰입니다. 2절의 보정 CTR 은 관측 CTR 을 Propensity 로 나눈 값이었는데, IPS 는 같은 나눗셈을 모델의 학습 손실 안에서 합니다.

### IPS 손실 식

관측된 클릭은 자리 편향 때문에 위 자리 쪽으로 치우쳐 있으므로, 클릭마다 **관측 확률의 역수**를 가중치로 곱해 그 치우침을 없앱니다. 관측 확률은 그 위치의 광고가 유저 눈에 띌 확률로, Examination 확률과 같은 값입니다. 아래 식에서 $w_i$ 가 그 역수를 담은 가중치입니다.

$$\mathcal{L}_{\text{IPS}} = \sum_{i} \left[ w_i \cdot \ell(f(x_i), 1) + (1 - w_i) \cdot \ell(f(x_i), 0) \right], \quad w_i = \frac{c_i}{\hat{P}(\text{examine} | \text{pos}_i)}$$

- $c_i$: 클릭 여부 (0 또는 1)
- $\hat{P}(\text{examine} | \text{pos}_i)$: 위치 $\text{pos}_i$의 Examination 확률 추정값
- $\ell(f, y)$: 예측 $f$ 와 정답 $y$ 사이의 손실 함수 (cross-entropy 등)
- $f(x_i)$: 모델의 예측값

손실 함수 $\ell$ 은 모델의 예측이 정답에서 얼마나 틀렸는지를 숫자 하나로 계산합니다. 학습은 이 숫자를 줄이는 방향으로 모델을 고칩니다. cross-entropy 는 모델이 낸 클릭 확률이 실제 정답(클릭 1, 클릭 없음 0)에서 멀수록 커지는 손실입니다.

식은 노출 하나($i$)마다 두 항을 더합니다. 앞 항 $\ell(f(x_i), 1)$ 은 정답을 1(클릭)로 둔 손실이고 뒤 항 $\ell(f(x_i), 0)$ 은 정답을 0(클릭 없음)으로 둔 손실인데, 가중치 $w_i$ 가 두 항의 몫을 나눕니다. 클릭된 노출은 $c_i = 1$ 이라 $w_i = 1/\hat{P}$ 가 되어 정답 1 쪽 항이 $1/\hat{P}$ 배의 가중치를 받고 남은 몫 $1 - w_i$ 는 정답 0 쪽 항으로 셉니다. 클릭이 없는 노출은 $c_i = 0$ 이라 $w_i = 0$ 이므로 정답 1 쪽 항은 사라지고 정답 0 쪽 항만 가중치 1 로 남아, 평범한 정답 0 표본 하나로 들어갑니다.

정답 0 쪽 항이 식에 없다면 클릭이 없는 노출은 가중치 0 으로 손실에서 빠집니다. 그러면 노출 하나하나를 따로 놓고 클릭 여부를 맞히는 pointwise cross-entropy 가 부정 표본(정답이 0 인 표본)을 하나도 보지 못합니다. 정답 1 인 표본만으로 학습하면 모든 노출에 1 에 가까운 확률을 내는 모델의 손실이 가장 작아지므로, IPS 손실은 정답 0 쪽 항까지 넣은 이 꼴로 씁니다.

한 광고가 한 위치에서 받은 노출의 정답 1 쪽 가중치 $w_i$ 를 모두 더해 노출 수로 나누면 관측 CTR 을 다시 $\hat{P}$ 로 나눈 값이 되는데, 2절 표의 보정 CTR 이 이렇게 구한 값입니다. D 라면 노출 10,000번 가운데 클릭된 120번이 각각 1 을 4위의 Examination 추정치로 나눈 가중치를 받고 나머지는 0 을 받으므로, 10,000번에 걸친 평균이 2절 표의 보정 CTR 4.06% 와 같습니다. $\hat{P}$ 가 실제 Examination 확률과 같다면 이 평균의 기댓값은 광고의 True Relevance 와 같아지는데, IPS 카드의 장점에 적힌 unbiased estimator 가 이 성질을 말합니다. 실제로 D 의 4.06% 는 아래 코드의 2단계에 적힌 진짜 품질 0.0400 에 가깝습니다.

**직관**: 1절 표에서 유저가 5위까지 내려와 광고를 볼 확률은 15% 뿐이라, 5위에서 일어난 클릭 하나는 $1/0.15 \approx 6.7$배의 가중치를 받아 정답 1 쪽 손실에 6.7배로 들어갑니다. 1위의 클릭은 확률이 100% 라 가중치 1 그대로이므로, 보는 유저가 적은 5위에서도 눌렸다는 사실이 「5위에서도 클릭했으니 진짜 좋은 광고」라는 신호로 6.7배 크게 반영됩니다.

### Propensity 추정 방법

IPS 가중치의 분모에 들어갈 Examination 확률 $P(\text{examine} | \text{position})$ 은 아래 네 가지 방법으로 구합니다.

| 방법 | 원리 | 장점 | 단점 |
|------|------|------|------|
| **Randomized Experiment** | 같은 광고를 랜덤 위치에 배치 | 가장 정확 (ground truth) | 매출 손실 (최적 아닌 배치) |
| **Result Randomization** | 상위 K개 결과의 순서를 셔플 | 유저 경험 훼손 적음 | 부분적 추정만 가능 |
| **EM Algorithm** | 클릭 데이터에서 위치별 확률 추정 | 실험 불필요 | 수렴 보장 약함 |
| **Regression-based** | 위치를 피처로 넣고 효과 분리 | 유연, 다른 편향(bias)도 처리 | 모델 의존적 |

앞의 두 방법은 광고 순서를 일부러 바꿔 직접 측정합니다. Randomized Experiment 는 같은 광고를 무작위 위치에 놓아 가장 정확한 기준값(ground truth, 다른 추정이 맞는지 비교할 정답)을 얻지만 최적이 아닌 배치 때문에 매출을 잃습니다. Result Randomization 은 상위 K개(위에서부터 K개) 결과의 순서만 셔플(무작위로 섞기)해 유저 경험을 덜 해치는 대신 그 K개 위치만 부분적으로 추정합니다. 뒤의 두 방법은 이미 쌓인 클릭 로그에서 추정하므로 실험이 필요 없는 대신, EM Algorithm 은 수렴 보장이 약하고 Regression-based 는 위치를 피처로 넣어 다른 편향까지 함께 처리할 만큼 유연하지만 결과가 어떤 모델을 쓰느냐에 달려 있습니다.

### 실전 예시: 2절의 표를 코드로 직접 계산하기

아래 코드는 2절의 다섯 광고 표를 처음부터 다시 계산해, 실험으로 Examination 확률을 추정하는 일과 그 확률로 관측 CTR 을 되돌리는 일이 각각 어떤 값을 내는지 보여 줍니다. 1단계는 진짜 품질이 5.0%(`PROBE_TRUE_RELEVANCE = 0.05`)로 고정된 프로브 광고(위치만 바꿔 보여 주는 실험용 광고)를 위치마다 5만 번씩 노출하고 위치마다 나온 CTR 을 1위의 CTR 로 나눠 Examination 확률을 추정합니다. 프로브 광고는 어느 위치에서나 품질이 같으므로 위치별 CTR 의 차이는 모두 Examination 확률에서 오고 1위를 100% 로 두면 그 비율이 각 위치의 추정값이 됩니다.

2단계는 품질이 서로 다른 광고 A~E 가 각자 자기 위치에서 10,000번씩 노출되며 낸 클릭을 만듭니다. 3단계는 관측 CTR 을 1단계의 추정값으로 나눠 보정 CTR 을 구합니다. 코드 주석의 IPW(Inverse Propensity Weighting)는 IPS 처럼 관측값을 Propensity 로 나눠 되돌리는 보정을 가리킵니다. 난수 시드를 42 로 고정해 두어 그대로 돌리면 2절 표와 같은 값이 나옵니다.

```python
# 하는 일: 위치만 바꿔 보여 준 프로브 광고로 위치마다 Examination 확률을 추정하고, 그 확률로 광고 5개의 관측 CTR 을 IPW 로 되돌려 진짜 순위에 가깝게 고친다.
import random

random.seed(42)

# 1단계: 같은 광고를 위치만 바꿔 보여 주는 실험에서 Examination 확률을 추정한다
# 표준 라이브러리만 쓴다. 그대로 복사해 붙여 돌리면 2절 표의 "보정 CTR" "보정 순위"가 똑같이 나온다.
def simulate_clicks(n_impressions, click_prob):
    # 노출 하나하나에 동전을 던져(무작위) 클릭 여부를 정하고, 클릭 수를 센다.
    return sum(1 for _ in range(n_impressions) if random.random() < click_prob)

# 진짜 Examination 확률(TRUE_EXAM)은 세상만 알고, 우리는 노출, 클릭만 본다고 가정한다.
TRUE_EXAM = {1: 1.00, 2: 0.75, 3: 0.50, 4: 0.30, 5: 0.15}   # 검증용 정답 -- 코드는 모르는 척한다
PROBE_TRUE_RELEVANCE = 0.05      # 프로브 광고의 진짜 품질(위치를 바꿔도 불변)
PROBE_IMPRESSIONS = 50_000       # 위치마다 이만큼 무작위로 노출

probe_ctr = {}
for pos, exam in TRUE_EXAM.items():
    clicks = simulate_clicks(PROBE_IMPRESSIONS, PROBE_TRUE_RELEVANCE * exam)
    probe_ctr[pos] = clicks / PROBE_IMPRESSIONS

# 1위를 기준(100%)으로 삼아 상대 비율로 Examination 확률을 추정한다.
est_exam = {pos: ctr / probe_ctr[1] for pos, ctr in probe_ctr.items()}

# 2단계: 서로 다른 5개 광고가 각자 자기 위치에서 낸 관측 데이터를 만든다
ads = {
    #  광고: (위치, 노출수, 진짜 품질 -- 실무에선 아무도 모르는 값)
    "A": (1, 10_000, 0.0300),
    "B": (2, 10_000, 0.0280),
    "C": (3, 10_000, 0.0260),
    "D": (4, 10_000, 0.0400),   # 위치는 4위지만 진짜 품질은 다섯 광고 중 가장 높다
    "E": (5, 10_000, 0.0100),
}

observed = {}
for ad, (pos, n, true_relevance) in ads.items():
    exam = TRUE_EXAM[pos]                                # 세상은 이 확률로 실제 노출을 만든다
    clicks = simulate_clicks(n, true_relevance * exam)
    observed[ad] = {"pos": pos, "n": n, "clicks": clicks, "ctr": clicks / n}

# 3단계: 관측 CTR 을 추정 Examination 확률로 나눠 되돌린다
# 이것이 IPW 다. 추정한 확률과 관측 순위, 보정 순위를 함께 찍는다.
for ad, row in observed.items():
    row["corrected"] = row["ctr"] / est_exam[row["pos"]]

raw_rank = sorted(observed, key=lambda a: -observed[a]["ctr"])
corrected_rank = sorted(observed, key=lambda a: -observed[a]["corrected"])

print("추정 Examination 확률 (실제 vs 추정):")
for pos in sorted(est_exam):
    print(f"  {pos}위  실제 {TRUE_EXAM[pos]*100:5.1f}%   추정 {est_exam[pos]*100:5.1f}%")
print()
print(f"{'광고':<4}{'위치':<6}{'관측 CTR':>10}{'보정 CTR':>10}")
for ad in "ABCDE":
    row = observed[ad]
    print(f"{ad:<4}{row['pos']:<6}{row['ctr']*100:>9.2f}%{row['corrected']*100:>9.2f}%")
print()
print("관측 순위(그냥 CTR 순)  :", " > ".join(raw_rank))
print("보정 순위(IPW 적용 후)  :", " > ".join(corrected_rank))

# 출력:
# 3단계 뜻: 프로브 광고로 추정한 Examination 확률은 2위 74.4%, 5위 16.4% 처럼 실제 값에 가깝다.
# 추정 Examination 확률 (실제 vs 추정):
#   1위  실제 100.0%   추정 100.0%
#   2위  실제  75.0%   추정  74.4%
#   3위  실제  50.0%   추정  49.4%
#   4위  실제  30.0%   추정  29.5%
#   5위  실제  15.0%   추정  16.4%
#
# 3단계 뜻: 관측 CTR 은 위치 순서대로 A 2.77% 에서 E 0.17% 로 떨어진다. 추정 확률로 나누면 4위 D 가 4.06% 로 가장 높다.
# 광고  위치        관측 CTR    보정 CTR
# A   1          2.77%     2.77%
# B   2          1.92%     2.58%
# C   3          1.46%     2.95%
# D   4          1.20%     4.06%
# E   5          0.17%     1.03%
#
# 3단계 뜻: 관측 순위는 A > B > C > D > E 인데, 위치 효과를 걷어낸 보정 순위는 D > C > A > B > E 다.
# 관측 순위(그냥 CTR 순)  : A > B > C > D > E
# 보정 순위(IPW 적용 후)  : D > C > A > B > E
```

첫 출력에는 1단계가 추정한 Examination 확률이 코드가 모르는 척한 정답 `TRUE_EXAM` 과 나란히 찍혀 있습니다. 2위는 실제 75.0% 에 추정 74.4%, 4위는 실제 30.0% 에 추정 29.5% 로 추정치가 정답과 거의 일치합니다. 5위는 실제 15.0% 에 추정 16.4% 로 차이가 가장 큰데, 노출 5만 번에 프로브 품질 5.0% 와 5위의 Examination 확률 15% 를 곱하면 5위에서 나올 클릭은 평균 375번 안팎뿐입니다. 위치마다 노출이 5만 번이어도 아래 위치일수록 클릭이 적어 추정 오차가 커집니다.

둘째 출력은 2절 표의 관측 CTR 과 보정 CTR 열과 같습니다. 관측 CTR 은 위치 순서대로 A 2.77% 에서 E 0.17% 까지 떨어지지만 추정 확률로 나눈 보정 CTR 에서는 4위 D 가 4.06% 로 가장 높습니다. 마지막 두 줄의 관측 순위 A > B > C > D > E 는 위치 순서 그대로인데, 위치 효과를 없앤 보정 순위는 D > C > A > B > E 입니다. 2절에서 본 대로 D 의 역전은 2단계에 적힌 진짜 품질(D 0.0400)과 맞습니다. C 가 A 와 B 를 앞지른 역전은 노이즈입니다.

### IPS의 분산 문제와 해결

IPS 의 가장 큰 약점은 **높은 분산**입니다. 가중치가 Propensity 의 역수라 확률이 작은 하위 위치일수록 가중치가 커지는데, 가중치가 큰 클릭이 몇 건 생기느냐에 따라 손실이 크게 달라져 학습이 불안정해집니다. 아래 표에 위치마다 Propensity 와 그 역수인 IPS 가중치를 적었습니다.

| 위치 | Propensity | IPS 가중치 | 문제 |
|------|-----------|-----------|------|
| 1위 | 1.0 | 1.0x | 안정 |
| 3위 | 0.5 | 2.0x | 보통 |
| 5위 | 0.15 | 6.7x | 분산 높음 |
| 10위 | 0.05 | 20x | 매우 불안정 |

1위는 확률 1.0 이라 가중치 1.0x 로 클릭을 그대로 셉니다. 5위는 1/0.15 로 6.7x, 10위는 1/0.05 로 20x 라 10위의 클릭 한 건이 1위 클릭 20건만큼 학습에 들어갑니다.

**분산 감소 기법**: 가중치가 큰 클릭 때문에 커지는 분산을 줄이는 방법은 아래 세 가지입니다.

| 기법 | 원리 | 효과 |
|------|------|------|
| **Clipping** | 가중치 상한 설정 (예: max 10x) | 분산 감소, 약간의 편향 도입 |
| **Self-Normalized IPS (SNIPS)** | 가중치를 합으로 정규화 | 분산 크게 감소, bounded |
| **Doubly Robust** | IPS + 직접 추정의 결합 | 편향과 분산 모두 개선 |

Clipping 은 가중치에 상한을 두는 방법으로, 표의 예처럼 상한을 10x 로 두면 10위의 20x 는 10x 로 잘리고 5위의 6.7x 는 그대로 남습니다. 큰 가중치가 잘려 분산은 줄지만 10위 클릭이 원래 받아야 할 20x 보다 작게 세어지므로 편향이 약간 다시 들어옵니다. SNIPS(Self-Normalized IPS)는 가중치를 가중치 전체의 합으로 나눠 정규화합니다. 가중치가 큰 클릭 하나가 결과에서 차지하는 몫도 전체 합 안으로 제한되어 분산이 크게 줄고 결과가 일정한 범위를 넘지 않습니다(bounded). Doubly Robust 는 IPS 의 추정에 모델이 직접 예측한 값(직접 추정)을 함께 써서 편향과 분산을 모두 개선합니다.

---

## 5. DLA (Dual Learning Algorithm): 실험 없이 보정

**DLA 는 관련도를 맞히는 모델과 Propensity 를 맞히는 모델을 함께 두고 한쪽의 추정을 다른 쪽의 가중치로 빌려 쓰며 번갈아 학습해, 순서를 섞는 실험 없이 로그만으로 자리 편향을 보정합니다. 시작점이 나쁘면 엉뚱한 답에 멈출 수 있어 실무에서는 작은 실험으로 얻은 값을 초기값으로 넣습니다.**

4절의 IPS 는 **Propensity(자리마다 유저가 볼 확률)를 이미 안다**고 전제합니다. 그런데 그 확률을 알려면 순서를 섞는 실험을 돌려야 하고 실험에는 매출 손실이라는 비용이 듭니다.

실험 없이 로그만으로 풀려고 하면 순환 문제에 부딪힙니다. 관련도를 제대로 배우려면 먼저 자리 효과를 없애야 하는데, 자리 효과를 측정하려면 관련도가 같은 광고끼리 위치별 클릭률을 비교해야 하므로 관련도를 먼저 알아야 합니다. 2절의 D 를 예로 들면 4위에서 나온 관측 CTR 1.20% 는 4위의 Examination 을 2절 표의 추정치 29.5% 로 두면 보정 CTR 4.06% 짜리 광고가 낸 값이지만 1위처럼 100% 로 두면 보정 CTR 1.20% 짜리 광고가 낸 값입니다. 자리 효과를 정하지 않으면 관련도를 정할 수 없고 관련도를 정하지 않으면 자리 효과도 정할 수 없어, 어느 쪽도 먼저 알 수 없습니다.

**DLA(Dual Learning Algorithm)는 관련도와 자리 효과를 동시에, 서로의 추정을 이용해 구하는 방법입니다.** 광고, 유저, 쿼리를 받아 관련도를 내는 Relevance Model 과 위치를 받아 그 자리를 볼 확률을 내는 Propensity Model(자리별 관찰 확률 모델)을 나란히 두고 학습할 때 두 모델이 서로의 답을 가중치로 빌려 쓰게 합니다.

이름의 dual 은 두 모델이 서로의 출력을 학습 재료로 쓴다는 뜻입니다. 위치마다 정답 확률을 알려 주는 실험값이 없어도 두 모델이 번갈아 서로의 추정을 고쳐 나갑니다.

학습은 이런 순서로 진행됩니다. 처음에는 자리 효과를 대강 정해 두고(예: 모든 자리가 같다) 그 값으로 Relevance Model 을 한 걸음(학습 스텝 한 번) 학습시킵니다. 관련도를 대략 알게 되면 **관련도가 같은 광고들이 자리에 따라 클릭률이 어떻게 다른지** 볼 수 있는데, 그 차이가 자리 효과라 Propensity Model 을 그 값으로 갱신한 뒤 다시 관련도를 학습합니다. 이 두 걸음을 되풀이하면 두 모델의 추정이 함께 맞는 값에 가까워집니다.

대가도 있습니다. 시작점이 나쁘면 두 모델이 엉뚱한 답 한 쌍에서 서로 만족한 채 멈출 수 있습니다(로컬 최적해). 클릭 확률은 Examination 확률과 관련도의 곱이라 관련도를 실제보다 낮게 본 만큼 Examination 확률을 높게 보면 곱이 그대로여서 같은 클릭 수가 설명됩니다. Relevance Model 의 「이 광고는 원래 별로다」와 Propensity Model 의 「이 자리는 잘 보인다」가 이렇게 서로를 정당화하면 둘 다 더 바뀌지 않습니다. 반대 방향의 쌍인 「이 광고는 좋다」와 「이 자리는 원래 안 보인다」도 마찬가지입니다. 그래서 실무에서는 작은 실험으로 자리 효과의 대략적인 모양을 한 번 잡아 DLA 의 초기값으로 넣고 이후의 변화만 DLA 가 따라잡게 하는데, 3절의 「현실적인 순서」가 바로 이 방식입니다.

아래 그림은 두 모델이 무엇을 입력으로 받고 서로에게서 어떤 가중치를 받아 쓰는지, 그리고 두 모델을 번갈아 학습하는 세 단계를 보여 줍니다.

<div class="chart-arch">
  <div class="chart-arch-row">
    <div class="chart-arch-section">
      <div class="chart-arch-section-header">
        <span class="chart-arch-section-title pink">Relevance Model</span>
      </div>
      <div class="chart-arch-grid">
        <div class="chart-arch-node">
          <div class="chart-arch-node-name">입력: 광고, 유저, 쿼리</div>
          <div class="chart-arch-node-desc">P(click | examine, ad, user, query).</div>
        </div>
        <div class="chart-arch-node">
          <div class="chart-arch-node-name">가중치: Propensity Model이 제공</div>
          <div class="chart-arch-node-desc">1 / P(examine | position).</div>
        </div>
      </div>
    </div>
    <div class="chart-arch-section">
      <div class="chart-arch-section-header">
        <span class="chart-arch-section-title blue">Propensity Model</span>
      </div>
      <div class="chart-arch-grid">
        <div class="chart-arch-node">
          <div class="chart-arch-node-name">입력: 위치 (position)</div>
          <div class="chart-arch-node-desc">P(examine | position).</div>
        </div>
        <div class="chart-arch-node">
          <div class="chart-arch-node-name">가중치: Relevance Model이 제공</div>
          <div class="chart-arch-node-desc">1 / P(click | examine).</div>
        </div>
      </div>
    </div>
  </div>
  <div class="chart-arch-connector">v</div>
  <div class="chart-arch-section">
    <div class="chart-arch-section-header">
      <span class="chart-arch-section-title green">학습 과정</span>
    </div>
    <div class="chart-arch-grid">
      <div class="chart-arch-node">
        <div class="chart-arch-node-name">1. Relevance 고정, Propensity 업데이트</div>
        <div class="chart-arch-node-desc">현재 Relevance 추정값으로 Propensity 학습.</div>
      </div>
      <div class="chart-arch-node">
        <div class="chart-arch-node-name">2. Propensity 고정, Relevance 업데이트</div>
        <div class="chart-arch-node-desc">현재 Propensity 추정값으로 Relevance 학습 (IPS).</div>
      </div>
      <div class="chart-arch-node">
        <div class="chart-arch-node-name">3. 반복 수렴</div>
        <div class="chart-arch-node-desc">두 모델이 서로를 점진적으로 개선.</div>
      </div>
    </div>
  </div>
</div>

**DLA 가 기대는 식**: 1절의 먼저 봐야 누른다는 전제에서 클릭 확률은 두 확률의 곱입니다.

$$P(\text{click}) = P(\text{examine}) \times P(\text{relevance})$$

두 확률이 곱으로 이어져 있으므로 한쪽을 알면 관측된 클릭 확률을 그 값으로 나눠 다른 쪽을 추정할 수 있습니다. 2절 표의 D 는 클릭 확률 1.20% 와 Examination 29.5% 로 relevance(보정 CTR)가 4.06% 였습니다. 거꾸로 relevance 를 알면 클릭 확률을 relevance 로 나눠 Examination 을 얻습니다. 그림에서 Relevance Model 은 1 / P(examine | position) 을 가중치로 받고 Propensity Model 은 1 / P(click | examine) 을 가중치로 받는데, 두 가중치는 이 두 나눗셈을 서로 맞바꾼 꼴입니다. DLA 는 이 대칭성을 활용해 두 모델을 번갈아 학습시킵니다.

---

## 6. 광고 시스템에서의 실전 적용

**자리 편향을 얼마나 무겁게 다뤄야 하는지는 광고가 어떤 지면에서 나가는지에 달려 있습니다.** 지면(광고가 실리는 화면)의 한 자리에 광고가 하나만 딱 뜬다면 자리 편향은 계산에서 거의 무시해도 되지만 광고 여러 개가 줄줄이 늘어서는 지면이라면 1절처럼 자리마다 Examination 확률이 바뀌어 사정이 다릅니다.

### 열린 RTB(Open RTB) vs 닫힌 생태계에서의 차이

열린 RTB(Real-Time Bidding)는 광고 자리가 하나 날 때마다 여러 광고주가 실시간 경매로 입찰하는 거래 방식입니다. DSP(Demand-Side Platform)는 광고주를 대신해 그 경매에 입찰하는 시스템을 말합니다. 닫힌 생태계는 표의 네이버, 카카오, 구글처럼 자기 지면에 자기 광고를 싣는 플랫폼입니다. 표의 랭킹 공정성은 위치가 아니라 품질대로 순위가 매겨지는 정도를 뜻합니다.

| | 열린 RTB (DSP) | 닫힌 생태계 (네이버/카카오/구글) |
|---|---|---|
| **자리 편향 심각도** | 낮음 (보통 1개 광고만 노출) | 높음 (검색: 3-5개, 피드: 연속 노출) |
| **보정 필요성** | pCTR 정확도에 간접 영향 | 랭킹 공정성에 직접 영향 |
| **Propensity 추정** | 어려움 (위치가 거의 고정) | 가능 (다양한 위치에 노출) |
| **주요 활용** | Calibration 보정 | 랭킹 모델 학습 + 광고 품질 평가 |

표의 네 줄은 모두 「광고의 위치를 내가 정하는가」라는 물음에서 나옵니다. 열린 RTB 의 DSP 는 보통 광고 하나만 나가는 자리에 입찰하고 위치도 거의 고정이라 같은 광고가 여러 위치에 나간 기록이 드뭅니다. 닫힌 생태계는 같은 광고를 여러 위치에 노출합니다. 그래서 이 물음의 답에 따라 Examination 확률을 측정하는 방법부터 달라집니다. 두 무대를 차례로 들여다봅시다.

### 열린 RTB에서는 위치를 짐작만 한다 [무대: 열린 RTB]

열린 RTB 의 DSP 는 자기 광고가 화면 어디에 실렸는지 정확히 알기 어려운데, 광고가 실리는 매체(퍼블리셔, 지면을 가진 웹사이트나 앱)가 DSP 에 슬롯 번호를 성실하게 넘겨주지 않는 경우가 흔하고 넘겨주더라도 그 번호의 정의가 매체마다 다르기 때문입니다. 그래서 실전에서는 위치를 직접 세는 대신 **뷰어빌리티(viewability)** 신호로 위치 효과를 간접 추정합니다. 뷰어빌리티는 광고 면적의 몇 퍼센트가 몇 초 동안 화면에 보였는지를 측정하는 IAB(온라인 광고 업계의 표준을 만드는 단체) 표준 지표라, DSP 는 「1위였다」는 말하지 못해도 「50% 이상이 1초 넘게 보였다」는 측정할 수 있습니다.

뷰어빌리티로 짐작한 값이 얼마나 정확한지가 Propensity 추정의 정확도에 그대로 영향을 줍니다. IPS 의 가중치는 4절의 식 $w_i = c_i / \hat{P}$ 처럼 Examination 확률 추정값의 역수라 추정값이 틀리면 클릭마다 곱하는 가중치도 틀리고 보정 자체가 틀어지므로, 열린 RTB 의 자리 편향 보정은 랭킹 공정성까지 가지 못하고 pCTR 을 대략 맞추는 데 머무는 경우가 많습니다.

### 담장 안에서는 위치를 정확히 안다 [무대: 닫힌 생태계]

네이버, 카카오, 구글처럼 자기 지면에 자기 광고를 싣는 닫힌 생태계는 사정이 다릅니다. 광고를 화면 몇 번째 자리에 실었는지 서빙 로그에 그대로 남기므로 위치 기록이 100% 정확합니다. 정확한 위치 기록이 있으니 4절의 프로브 광고처럼 같은 광고를 위치만 바꿔 보여 주는 Propensity 추정 실험도 어렵지 않습니다.

닫힌 생태계의 더 큰 이점은 광고 순서를 직접 정할 수 있어 **무작위 섞기(randomization)**를 할 수 있다는 점입니다. 트래픽(플랫폼에 들어오는 요청)의 일부를 떼어 그 안에서 광고 순서를 일부러 뒤섞으면 같은 광고가 여러 위치에 무작위로 노출되는데, 4절의 파이썬 코드가 프로브 광고로 Examination 확률을 추정한 방식이 바로 무작위 섞기입니다. 무작위 섞기는 실험이라 그동안 매출 손실이 따르지만 그만큼 편향을 직접 측정하는 가장 확실한 방법입니다. 그래서 닫힌 생태계에서는 자리 편향 보정이 랭킹 모델 학습에 그대로 들어갑니다. 4, 5절에서 다룬 IPS 와 DLA 는 이런 닫힌 생태계에서 실제 서빙 랭킹을 바꿉니다.

### 자리 편향 외에 보정해야 할 다른 Bias

클릭 로그를 치우치게 하는 편향은 자리 편향 말고도 더 있습니다. 아래 표에서 자리 편향 다음의 네 가지는 각각 모델이 고른 광고만 노출되는 것(Selection), 유저가 상위 결과를 더 믿는 것(Trust), 광고의 크기와 색상과 이미지(Presentation), 주변 광고의 품질(Context)에서 생깁니다.

| Bias | 원인 | 영향 |
|------|------|------|
| **자리 편향** | 위치에 따른 시선 확률 차이 | 상위 광고 품질 과대추정 |
| **Selection Bias** | 모델이 선택한 광고만 노출 | 미노출 광고의 성과를 모름 |
| **Trust Bias** | 상위 결과를 더 신뢰 | 자리 편향과 복합 작용 |
| **Presentation Bias** | 광고 크기, 색상, 이미지 차이 | 시각적 요소가 CTR에 영향 |
| **Context Bias** | 주변 광고의 품질이 영향 | 좋은 광고 사이에 있으면 CTR 하락 |

### 실전 파이프라인

1절부터 6절까지의 방법을 데이터 수집, Propensity 추정, 모델 학습, 서빙의 네 단계 파이프라인 하나로 연결하면 아래와 같습니다.

```text
[데이터 수집]
  클릭 로그: (user, query, ad, position, clicked)

[Propensity 추정]
  방법 1: Randomized Experiment (5% 트래픽으로 위치 셔플)
  방법 2: DLA (실험 없이 로그 데이터만으로 추정)

[모델 학습]
  IPS-weighted Loss:
    w_i = click_i / propensity[pos_i]
    L = sum(w_i * cross_entropy(pred_i, 1) + (1 - w_i) * cross_entropy(pred_i, 0))
  
  또는 Position을 피처로:
    features = [user_features, ad_features, query_features, position]
    label = click  # IPS 가중 없이 원래 클릭
    서빙 때는 position 을 1위로 고정하거나 빼고 예측

[서빙]
  랭킹 시 position 피처 없이 순수 relevance만으로 순위 결정
  → 이후 비즈니스 로직(diversity, frequency cap) 적용
```

Propensity 추정 단계에는 트래픽의 5% 로 위치를 섞는 실험(방법 1)과 실험 없이 로그만 쓰는 DLA(방법 2)가 있습니다. 모델 학습 단계의 첫 번째 방식은 4절의 IPS 손실 그대로, 클릭에 1/propensity 의 가중치를 준 정답 1 쪽 항과 남은 몫의 정답 0 쪽 항의 합을 손실로 씁니다. 두 번째 방식인 「Position을 피처로」는 IPS 가중치 없이 원래 클릭을 레이블(모델이 맞힐 정답)로 두고 position 을 다른 피처와 함께 학습 입력에 넣어, 위치가 클릭에 주는 효과를 모델이 position 피처로 따로 배우게 합니다. 그래서 이 방식에서는 서빙 때 position 을 1위로 고정하거나 빼고 예측해 모든 광고를 같은 위치 조건에서 비교합니다. 서빙 단계에서는 position 피처 없이 순수 relevance 만으로 순위를 정한 뒤 diversity(비슷한 광고가 한곳에 몰리지 않게 하는 규칙)와 frequency cap(한 유저에게 같은 광고를 보여 주는 횟수의 상한) 같은 비즈니스 로직을 적용합니다.

---

## 마무리

1. **자리 편향은 「위치가 만드는 착각」입니다.** 1위 광고의 높은 CTR 가운데 상당 부분은 광고 품질이 아니라 1위 자리의 위치 효과에서 옵니다. 보정하지 않으면 그 착각으로 매긴 순위가 다음 노출 위치를 정해 Rich-Get-Richer 강화 루프가 생깁니다.

2. **먼저 봐야 누른다는 전제가 이 글 전체의 틀입니다.** 관측 CTR = P(examine|position) x P(click|examine, ad) 로 나눠 써서 위치 효과와 광고 품질을 분리합니다.

3. **IPS 가 가장 실용적인 출발점입니다.** 위치마다 Propensity 를 추정해 클릭에 그 역수를 가중치로 곱하므로 보는 유저가 적은 자리의 클릭일수록 무겁게 세어집니다. 확률이 작은 자리에서 커지는 분산 문제는 Clipping 이나 SNIPS 로 대응합니다.

4. **DLA 는 실험 없이 보정할 수 있습니다.** Relevance Model 과 Propensity Model(그 자리에 있으면 볼 확률을 맞히는 모델)이 서로의 추정을 가중치로 빌려 번갈아 학습하므로, 순서를 섞는 랜덤 실험 없이도 자리 편향을 추정합니다.

5. **광고 랭킹의 공정성이 곧 매출입니다.** 자리 편향을 보정하면 진짜 좋은 광고가 상위에 노출되어 유저 클릭률과 광고주 전환율이 함께 올라갑니다. pCTR 모델의 정확도는 랭킹 공정성으로, 랭킹 공정성은 다시 비즈니스 성과로 이어집니다.

> [닫힌 생태계 포스트](post.html?id=walled-garden)에서 처음 소개한 자리 편향은 그 글이 말한 「닫힌 생태계 고유 문제」의 중심에 있습니다. 열린 RTB 는 보통 한 자리에 광고가 하나만 떠 자리 편향이 덜 중요하지만 검색과 피드처럼 광고 여러 개가 순서대로 뜨는 환경에서는 자리 편향 보정을 빼놓을 수 없습니다.

---

## 더 깊이 보기

- 자리 편향 개념이 처음 나온 곳 → [Walled Garden: 담장 안의 광고 생태계](post.html?id=walled-garden)
- 노출 자체가 편향돼 있는 문제(Sample Selection Bias) → [Negative Sampling & Bias](post.html?id=negative-sampling-bias)
- pCTR 모델이 마주하는 또 다른 노출 편향 → [pCTR 예측 모델링](post.html?id=pctr-prediction)
- 자리 편향을 직접 측정하는 무작위 실험 설계 → [RCT: 무작위 실험](post.html?id=rct-randomized-experiment)
- 밀어주는 자리 없이도 좋은 광고를 찾는 탐색-활용 문제 → [멀티암드 밴딧](post.html?id=mab-summary)
- 광고 ML 전체 지도에서 이 글의 위치 → [ML 엔지니어 트랙](ml-track.html)