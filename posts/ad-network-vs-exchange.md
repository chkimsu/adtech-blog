DSP, SSP, RTB, 헤더비딩(Header Bidding)... 광고 기술(Ad Tech) 생태계를 처음 접하면 약어가 한꺼번에 쏟아집니다. 하지만 이 모든 개념의 출발점은 하나의 질문입니다: **"매체(Publisher)의 광고 지면을 광고주(Advertiser)에게 어떻게 연결할 것인가?"**

이 질문의 답은 시대에 따라 **광고 네트워크(Ad Network)**에서 **광고 거래소(Ad Exchange)**로 진화했습니다. 그 과정에서 순차 호출(Waterfall), RTB, 헤더비딩이라는 기술이 차례로 등장했습니다. 이 글은 그 **전환이 왜 일어났고 무엇을 바꿨는지**를 숫자로 따라갑니다.

> 각 회사가 정확히 무슨 일을 하는지는 [DSP, SSP, 광고 거래소](post.html?id=dsp-ssp-exchange)에서 다룹니다. 전체 조감도는 [생태계 전체 지도](post.html?id=adtech-ecosystem-map)에 있습니다.

---

## 1. 핵심 비교 (Executive Summary)

**광고 네트워크는 지면을 묶어 미리 정한 값으로 파는 중개자이고, 광고 거래소는 노출 한 건씩 실시간 경매로 파는 장입니다.** 파는 물건이 아니라 파는 단위와 값 정하는 방법이 다릅니다.

아래 표는 위에서 아래로 읽으면 인과가 보입니다. 첫 줄 다음의 세 줄(거래 단위, 가격 결정, 속도)이 원인이고 나머지는 그 결과입니다. 거래 단위가 패키지면 값을 미리 정해 둘 수밖에 없습니다. 그러면 지면마다 다른 가치를 반영할 수 없습니다. 반대로 노출 한 건으로 쪼개면 값도 건마다 새로 정할 수 있습니다. 그 방법이 실시간 경매입니다. 아래쪽 차이는 모두 여기서 따라 나옵니다.

| 차원 | 광고 네트워크 | 광고 거래소 |
|------|-----------|-------------|
| **한 줄로** | 지면을 묶어 미리 정한 값으로 파는 중개자 | 노출 한 건씩 실시간 경매로 파는 장 |
| **거래 단위** | 인벤토리 패키지 (여러 건을 묶어서) | 개별 Impression (1건씩) |
| **가격 결정** | 사전 협상 / 고정 CPM | 실시간 경매 (RTB) |
| **의사결정 속도** | 수 시간~수 일 (캠페인 단위) | 100ms 이내 (impression 단위) |
| **투명성** | 낮음 (매체, 가격 불투명) | 높음 (입찰 요청(Bid Request)에 지면 정보 포함) |
| **참여자** | Publisher ↔ Advertiser (중개) | DSP, SSP, Agency, 광고 네트워크 모두 참여 |
| **타겟팅** | 세그먼트 단위 (카테고리, 지면 등급) | 유저 단위 (실시간 피처 활용) |
| **매체 제어권** | 제한적 (Network이 가격, 배치 결정) | 높음 (최저가(Floor Price), Block List 설정 가능) |
| **등장 시기** | 1990년대 후반 | 2005년~ (Right Media) |

---

## 2. 광고 네트워크: 디지털 광고의 첫 번째 중개자

### 역할과 동작 원리

1990년대 후반, 웹사이트 수가 폭발적으로 증가하면서 개별 매체가 직접 광고주를 찾아 영업하는 것이 불가능해졌습니다. **광고 네트워크**는 이 문제를 해결한 최초의 중개 플랫폼입니다.

광고 네트워크의 핵심 역할은 **인벤토리 애그리게이션(Aggregation)**입니다:

```mermaid
graph LR
    subgraph Publishers["매체 (Publishers)"]
        P1["뉴스 사이트 A"]
        P2["블로그 B"]
        P3["커뮤니티 C"]
        P4["앱 D"]
    end

    subgraph Network["Ad Network"]
        AGG["인벤토리 수집<br/>& 세그먼트 분류"]
        SEG["Premium / Standard<br/>/ Remnant 등급"]
        PKG["패키지 구성<br/>(카테고리, 지면 등급)"]
    end

    subgraph Advertisers["광고주 (Advertisers)"]
        A1["광고주 X<br/>패션 브랜드"]
        A2["광고주 Y<br/>게임사"]
    end

    P1 --> AGG
    P2 --> AGG
    P3 --> AGG
    P4 --> AGG
    AGG --> SEG
    SEG --> PKG
    PKG --> A1
    PKG --> A2

    style Network stroke:#4a6b8a,stroke-width:2px
    style AGG fill:#4a6b8a,stroke:#4a6b8a,color:#fff
    style SEG fill:#4a6b8a,stroke:#4a6b8a,color:#fff
    style PKG fill:#4a6b8a,stroke:#4a6b8a,color:#fff
```

동작 방식:

1. **인벤토리 수집**: 다수의 매체가 Network에 자사 광고 지면을 등록
2. **세그먼트 분류**: Network이 지면을 카테고리(스포츠, IT, 패션 등)와 품질 등급(Premium, Standard, Remnant)으로 분류. 유저 인구통계(연령, 성별, 지역) 등으로도 분류
3. **패키지 판매**: 광고주가 원하는 세그먼트를 선택하면, Network이 해당 세그먼트에 속하는 지면들에 광고를 배치
4. **가격 결정**: 사전에 협상된 고정 CPM(Cost Per Mille) 또는 CPC(Cost Per Click) 기준

### 가격 모델: 고정 가격의 한계

광고 네트워크의 가격은 **사전 협상 기반**입니다. 광고주와 Network이 캠페인 시작 전에 CPM $2.00 같은 고정 단가를 합의합니다. 이 모델의 문제:

- **시장 가격 미반영**: 프라임타임(출퇴근 시간)에도, 새벽 3시에도 같은 가격
- **수요-공급 불일치**: 인벤토리가 넘쳐도 가격이 내려가지 않고, 경쟁이 치열해도 올라가지 않음
- **매체 수익 최적화 불가**: 더 높은 가격을 지불할 의사가 있는 광고주가 있어도, 이미 계약된 가격으로 판매

### 묶어 팔면 얼마를 흘리나

**한 가격에 묶으면 프리미엄은 헐값에 넘기고 롱테일은 안 팔립니다.** 아래 **가상 데이터**는 어느 매체의 지면 5종입니다. 프리미엄(위 두 줄)이 노출의 20%, 롱테일이 80%입니다. "진짜 가치"는 광고주가 그 한 건에 낼 수 있는 최대 CPM입니다.

| 지면 | 노출 비중 | 진짜 가치(CPM) |
|---|---|---|
| 메인 상단 | 5% | ₩4,200 |
| 기사 상단 | 15% | ₩2,400 |
| 기사 중간 | 25% | ₩1,100 |
| 사이드바 | 30% | ₩620 |
| 스크롤 하단 | 25% | ₩280 |

```python
# 하는 일: 지면 5종을 고정 CPM 하나로 묶어 팔 때와 노출마다 경매로 팔 때의 실효 CPM 을 비교한다.
# 1단계: 가상 지면 5종을 둔다
# 가상 데이터다. 지면마다 이름, 노출 비중, 진짜 가치 CPM 을 담는다.
INV = [("메인 상단", .05, 4200), ("기사 상단", .15, 2400), ("기사 중간", .25, 1100),
       ("사이드바", .30, 620), ("스크롤 하단", .25, 280)]

# 2단계: 고정가로 묶어 팔 때를 계산하는 함수를 만든다
# 진짜 가치가 고정가 이상인 지면만 팔리고, 나머지는 유찰된다.
def bundle(price):
    """고정 CPM 하나로 묶어 팔 때의 (실효 CPM, 헐값 손실, 유찰 손실).
    진짜 가치가 그 값 이상인 지면만 팔리고, 나머지는 유찰된다."""
    rev = cheap = unsold = 0.0
    for _, share, v in INV:
        if v >= price:
            rev += share * price          # 매체가 실제로 받는 값
            cheap += share * (v - price)  # 더 받을 수 있었는데 못 받은 몫
        else:
            unsold += share * v           # 팔 수 있었는데 못 판 몫
    return rev, cheap, unsold

# 3단계: 경매와 고정가 셋, 최선의 고정가를 비교한다
# 노출마다 제 값으로 파는 경매가 쪼갰을 때의 상한이다.
auc = sum(share * v for _, share, v in INV)
print(f"노출 단위 경매   실효 CPM ₩{auc:,.0f}")
for price in (620, 1100, 2400):
    rev, cheap, unsold = bundle(price)
    print(f"고정 ₩{price:>5,}    실효 ₩{rev:>3,.0f}"
          f"  (헐값 {cheap:>3,.0f}, 유찰 {unsold:>3,.0f})  경매 대비 {rev/auc-1:+.0%}")
best = max((bundle(v)[0], v) for _, _, v in INV)
print(f"최선의 고정가 ₩{best[1]:,}조차 경매의 {best[0]/auc:.0%}밖에 못 번다")

# 출력:
# 3단계 뜻: 노출마다 제 값으로 파는 경매는 실효 CPM 이 1,101원이다. 고정가는 620원, 1,100원, 2,400원 어느 것이든 헐값이나 유찰로 잃어, 최선인 1,100원조차 경매의 45% 만 번다.
# 노출 단위 경매   실효 CPM ₩1,101
# 고정 ₩  620    실효 ₩465  (헐값 566, 유찰  70)  경매 대비 -58%
# 고정 ₩1,100    실효 ₩495  (헐값 350, 유찰 256)  경매 대비 -55%
# 고정 ₩2,400    실효 ₩480  (헐값  90, 유찰 531)  경매 대비 -56%
# 최선의 고정가 ₩1,100조차 경매의 45%밖에 못 번다
```

손실 두 열을 봅니다. 고정가를 올리면 헐값 손실은 줄지만 유찰 손실이 커지고, 내리면 그 반대입니다. 값이 하나뿐이라 둘을 같이 줄일 수 없습니다. ₩1,101은 수수료를 뺀 상한이라 실제로 이만큼은 아닙니다. 방향만 봅니다. **쪼갤수록 매체가 받는 값은 올라갑니다.**

### Waterfall: 순차 호출의 비효율

매체는 수익을 극대화하기 위해 여러 광고 네트워크에 동시에 등록합니다. 이때 **Waterfall(폭포수)** 방식으로 Network를 순차 호출합니다:

```mermaid
graph TD
    REQ["유저 페이지 방문<br/>→ 광고 요청 발생"] --> N1

    N1{"Ad Network A<br/>(우선순위 1위)<br/>CPM $3.00"}
    N1 -->|Fill| DONE1["광고 노출<br/>CPM $3.00"]
    N1 -->|No Fill| N2

    N2{"Ad Network B<br/>(우선순위 2위)<br/>CPM $2.00"}
    N2 -->|Fill| DONE2["광고 노출<br/>CPM $2.00"]
    N2 -->|No Fill| N3

    N3{"Ad Network C<br/>(우선순위 3위)<br/>CPM $1.00"}
    N3 -->|Fill| DONE3["광고 노출<br/>CPM $1.00"]
    N3 -->|No Fill| PASS["Passback<br/>(광고 없음)"]

    style REQ fill:#b0442c,stroke:#b0442c,color:#fff
    style DONE1 fill:#5b7d6a,stroke:#5b7d6a,color:#fff
    style DONE2 fill:#5b7d6a,stroke:#5b7d6a,color:#fff
    style DONE3 fill:#5b7d6a,stroke:#5b7d6a,color:#fff
    style PASS fill:#8f6231,stroke:#8f6231,color:#fff
```

순차 호출의 치명적 문제:

| 문제 | 설명 |
|------|------|
| **순서 고정** | 우선순위는 과거 평균 CPM 기준으로 설정. 특정 impression에서 Network B가 `$5.00`을 지불할 의사가 있어도, Network A가 먼저 호출됨 |
| **레이턴시 누적** | Network A가 No Fill을 반환할 때까지 대기 → B 호출 → 대기... 사용자 경험 악화 |
| **가격 최적화 불가** | Network A가 Fill하면 거기서 끝. B, C가 더 높은 가격을 제시할 기회조차 없음 |
| **불투명한 마진** | Network이 매체에 `$2.00`을 지불하면서 광고주에게 `$5.00`을 청구해도, 매체는 알 수 없음 |

이 비효율성이 광고 거래소 등장의 직접적 원인입니다.

### 순서가 수익을 정한다 — 숫자로

**순차 호출의 성적은 Network의 실력이 아니라 매체가 매긴 순서가 정합니다.** 같은 5곳, 같은 입찰가로 순서만 120가지 바꿔 봅니다.

```python
# 하는 일: Ad Network 5곳을 Waterfall 로 한 곳씩 물을 때, 120가지 순서의 평균 CPM 을 동시 입찰(경매)과 비교한다.
import itertools, random
random.seed(42)

# 1단계: 바닥값과 Network 5곳의 입찰을 만든다
# 가상 데이터다. 노출 2,000건 하나하나에 다섯 곳이 부를 값을 미리 뽑아 둔다.
FLOOR = 900   # 바닥값(CPM). 이 값을 못 넘는 응답은 No Fill로 센다.
# 가상 데이터: Ad Network 5곳의 (평균 CPM, 표준편차). 평균은 비슷한데 노출마다 크게 흔들린다.
NET = {"A": (1500, 700), "B": (1400, 900), "C": (1300, 400),
       "D": (1250, 1100), "E": (1100, 600)}
# 노출 2,000건. 매 건마다 5곳이 각자 값을 부른다(음수는 0).
rounds = [{n: max(0.0, random.gauss(*p)) for n, p in NET.items()} for _ in range(2000)]

# 2단계: 두 방식의 낙찰가를 계산한다
# Waterfall 은 정한 순서로 한 곳씩 묻고, 동시 입찰은 다섯 곳의 최고가에 판다. Waterfall 은 5! = 120가지 순서를 전부 돌린다.
def waterfall(bids, order):
    """정한 순서로 한 곳씩 묻고, 바닥값을 넘는 첫 응답에서 판다. 뒤 순번은 안 묻는다."""
    for n in order:
        if bids[n] >= FLOOR:
            return bids[n]
    return 0.0   # 다섯 곳 다 못 넘기면 유찰

# 동시에 물으면 그중 최고가가 낙찰가다. '순서'라는 개념 자체가 없다.
auc = sum(t for t in (max(b.values()) for b in rounds) if t >= FLOOR) / len(rounds)
# 5! = 120가지 순서를 전부 돌린다. 같은 수요인데 순서만으로 성적이 어디까지 벌어지나?
sc = {o: sum(waterfall(b, o) for b in rounds) / len(rounds)
      for o in itertools.permutations(NET)}
hi, lo = max(sc, key=sc.get), min(sc, key=sc.get)

# 3단계: 최선과 최악의 순서, 실무 관행을 찍는다
# 실무 관행은 평균 CPM 1위인 A 를 맨 앞에 세우는 것이다.
print(f"동시 입찰(경매)   평균 CPM ₩{auc:,.0f}")
for tag, o in (("최선", hi), ("최악", lo)):
    print(f"Waterfall {tag}  ₩{sc[o]:,.0f}  ({', '.join(o)})  경매 대비 {sc[o]/auc-1:+.0%}")
# '평균 CPM 1위' A를 맨 앞에 세운 24가지 순서의 평균 — 실무 관행
print(f"A를 1순위로 세움  ₩{sum(v for o, v in sc.items() if o[0] == 'A')/24:,.0f}")

# 출력:
# 3단계 뜻: 동시 입찰의 평균 CPM 은 2,217원이다. Waterfall 은 순서만 바꿔도 1,847원에서 1,435원까지 오가고, 최선의 순서도 17% 를 덜 받는다. A 를 1순위로 세우는 관행은 1,711원이다.
# 동시 입찰(경매)   평균 CPM ₩2,217
# Waterfall 최선  ₩1,847  (D, B, A, E, C)  경매 대비 -17%
# Waterfall 최악  ₩1,435  (C, E, A, D, B)  경매 대비 -35%
# A를 1순위로 세움  ₩1,711
```

**최선의 순서(−17%)조차 경매를 못 이깁니다.** 순서를 아무리 맞춰도 1등이 뒷줄에 서는 노출은 남습니다. 마지막 줄이 더 반직관적입니다. 평균 1위 A를 앞세우면 최선(₩1,847)보다 낮은 ₩1,711입니다. **값이 크게 흔들리는 곳**(D)이 어쩌다 아주 높게 부르는데, 뒷줄이면 그 순간이 버려집니다.

:::deep 더 깊이 — 순차 호출은 시간까지 잡아먹는다
두 번째 대가는 시간입니다. 한 곳씩 물으면 응답 시간이 더해집니다.

```python
# 하는 일: Network 5곳을 순차로 물을 때와 동시에 물을 때의 대기 시간과 사용자 이탈을 비교한다.
RESP, FILL, N = 120, 0.45, 5     # 한 곳 응답 ms, 한 곳이 채울 확률, Network 수
leave = lambda ms: 0.015 * ms / 100    # 100ms 기다릴수록 이탈 +1.5%p라는 가정
# k번째에서 채워질 확률 × 그때까지 기다린 시간을 다 더하면 평균 대기 시간이 나온다
wait = sum((1 - FILL) ** (k - 1) * FILL * k * RESP for k in range(1, N + 1))
wait += (1 - FILL) ** N * N * RESP     # 다 실패해도 기다린 시간은 그대로 쓴다
fill = 1 - (1 - FILL) ** N             # 채움 비율. 순차든 동시든 수요가 같으니 똑같다
print(f"순차 대기 {wait:.0f}ms, 이탈 {leave(wait):.1%}"
      f"   (최악 {N*RESP}ms, 이탈 {leave(N*RESP):.0%})")
print(f"동시 대기 {RESP}ms, 이탈 {leave(RESP):.1%}   채움은 양쪽 다 {fill:.1%}")
print(f"하루 1,000만 노출이면 사라지는 노출 "
      f"{(leave(wait) - leave(RESP)) * fill * 1e7:,.0f}건")

# 출력:
# 뜻: 순차로 물으면 평균 253ms 를 기다려 이탈이 3.8% 이고, 동시에 물으면 120ms 에 1.8% 다. 채움은 95.0% 로 같아서, 하루 1,000만 노출이면 189,810건이 그 차이로 사라진다.
# 순차 대기 253ms, 이탈 3.8%   (최악 600ms, 이탈 9%)
# 동시 대기 120ms, 이탈 1.8%   채움은 양쪽 다 95.0%
# 하루 1,000만 노출이면 사라지는 노출 189,810건
```

채움 비율은 두 방식이 같습니다. 다른 것은 대기 시간뿐입니다. 253ms 대 120ms. 그 차이가 이탈로 바뀌어 하루 1,000만 노출에서 19만 건이 사라집니다. 이탈 계수는 가정치입니다.
:::

---

## 3. 광고 거래소: 실시간 경매 마켓플레이스

### 역할과 동작 원리

Waterfall 은 순차 호출로 첫 번째 응답을 채택하는 방식이었습니다. **광고 거래소**는 이것을 **모든 바이어에게 동시에 입찰 기회를 주고 경매로 최고가를 고르는 방식**으로 바꿨습니다.

핵심 기술은 **RTB(Real-Time Bidding)**: 유저가 페이지를 로딩하는 100ms 안에 수십~수백 개의 DSP가 동시에 입찰하고, 경매를 통해 낙찰자를 결정합니다.

```mermaid
sequenceDiagram
    participant User as 유저
    participant Pub as Publisher
    participant SSP as SSP
    participant Exchange as Ad Exchange
    participant DSP1 as DSP A
    participant DSP2 as DSP B
    participant DSP3 as DSP C

    User->>Pub: 페이지 방문
    Pub->>SSP: 광고 슬롯 요청
    SSP->>Exchange: Bid Request (유저, 지면 정보)

    par 동시 입찰 요청
        Exchange->>DSP1: Bid Request
        Exchange->>DSP2: Bid Request
        Exchange->>DSP3: Bid Request
    end

    DSP1-->>Exchange: $3.20
    DSP2-->>Exchange: $4.10
    DSP3-->>Exchange: $2.80

    Note over Exchange: 경매 실행: DSP B 낙찰

    Exchange-->>SSP: 낙찰 결과 (DSP B, $4.10)
    SSP-->>Pub: 광고 소재 전달
    Pub-->>User: 광고 노출

    Note over User,DSP3: 전체 과정 ~100ms
```

### 순차 호출과의 결정적 차이

순차 호출에서는 Network A가 거절해야 B에게 기회가 갔습니다. Exchange에서는 **모든 바이어가 동시에 입찰**합니다. 따라서:

- **가격 발견(Price Discovery)**: 시장의 수요-공급이 실시간으로 가격에 반영
- **매체 수익 극대화**: 가장 높은 가격을 제시한 바이어에게 판매
- **광고주 효율 극대화**: 특정 유저, 지면에 높은 가치를 부여하는 광고주만 높게 입찰

### 참여자의 확장

광고 거래소의 핵심적 특징은 **광고 네트워크도 바이어로 참여**할 수 있다는 점입니다:

```mermaid
graph TB
    subgraph Buyers["Demand Side (바이어)"]
        DSP1["DSP A<br/>(The Trade Desk)"]
        DSP2["DSP B<br/>(DV360)"]
        AN["Ad Network<br/>(바이어로 참여!)"]
        AGENCY["Agency<br/>Trading Desk"]
    end

    subgraph Exchange["Ad Exchange"]
        AUCTION["Auction Engine<br/>실시간 경매"]
    end

    subgraph Sellers["Supply Side (셀러)"]
        SSP1["SSP A<br/>(Magnite)"]
        SSP2["SSP B<br/>(PubMatic)"]
    end

    DSP1 -->|Bid| AUCTION
    DSP2 -->|Bid| AUCTION
    AN -->|Bid| AUCTION
    AGENCY -->|Bid| AUCTION
    SSP1 -->|인벤토리 공급| AUCTION
    SSP2 -->|인벤토리 공급| AUCTION

    style Exchange stroke:#4a6b8a,stroke-width:2px
    style AUCTION fill:#4a6b8a,stroke:#4a6b8a,color:#fff
    style AN fill:#8f6231,stroke:#8f6231,color:#fff
```

광고 네트워크가 Exchange의 바이어로 참여한다는 것은, **Network과 Exchange가 경쟁 관계가 아닌 보완 관계**임을 의미합니다. Network은 자체 광고주 풀의 수요를 모아 Exchange에서 입찰합니다. Exchange는 Network에게 더 넓은 인벤토리를 열어 줍니다.

### 경매 메커니즘: 1st Price vs 2nd Price

광고 거래소 초기에는 **2nd Price Auction**이 표준이었습니다. 2등 가격 + `$0.01`을 지불하므로 광고주는 참 가치(True Value) 그대로 입찰하면 됩니다(Truthful Bidding). 하지만 2017년 무렵부터 거래소들이 차례로 **1st Price Auction**으로 옮겨 갔고 2019년 Google AdX 가 합류했습니다. 그러면서 DSP는 [Bid Shading](post.html?id=bid-shading-censored)이라는 최적화 기법을 도입해야 했습니다. 규칙 자체는 [2등 가격 경매](post.html?id=second-price-auction)에서 다룹니다.

| 경매 방식 | 지불 금액 | DSP 전략 | 시기 |
|-----------|----------|----------|------|
| 2nd Price | 2등 가격 + `$0.01` | Truthful Bidding ($b = V$) | ~2017 |
| 1st Price | 내 입찰가 그대로 | Bid Shading ($b < V$) | 2017~ |

---

## 4. 기술 아키텍처 비교

### 시스템 설계의 근본적 차이

Ad Network과 Ad Exchange는 **아키텍처 패러다임 자체가 다릅니다**:

| 차원 | Ad Network | Ad Exchange |
|------|-----------|-------------|
| **처리 모드** | 배치(Batch) | 실시간 스트리밍(Real-Time) |
| **의사결정 단위** | 캠페인 단위 (impression 수천~수만 건) | Impression 단위 (1건) |
| **레이턴시 요구** | 수 초~수 분 (비동기) | 100ms 이내 (동기) |
| **프로토콜** | 자체 API (비표준) | OpenRTB 표준 프로토콜 |
| **ML 모델 역할** | 제한적 (세그먼트 분류 정도) | 핵심 (pCTR, pCVR, Bid Shading) |
| **데이터 활용** | 사전 집계된 세그먼트 | 실시간 유저, 컨텍스트 피처 |
| **확장 과제** | 매체 온보딩 | 수십만 QPS 처리, 10ms 추론 |

### Ad Network: 배치 매칭 아키텍처

Ad Network의 핵심 로직은 **오프라인 매칭**입니다:

```mermaid
graph LR
    subgraph Offline["오프라인 (배치)"]
        INV["인벤토리 DB<br/>(매체, 지면, 카테고리)"]
        CAMP["캠페인 DB<br/>(광고주, 타겟, 예산)"]
        MATCH["매칭 엔진<br/>(세그먼트 → 캠페인)"]
        INV --> MATCH
        CAMP --> MATCH
        MATCH --> PLAN["광고 배치 계획<br/>(Allocation Plan)"]
    end

    subgraph Online["온라인 (실시간)"]
        REQ["Ad Request"] --> LOOKUP["Plan Lookup"]
        PLAN --> LOOKUP
        LOOKUP --> SERVE["광고 서빙"]
    end

    style Offline stroke:#8f6231,stroke-width:2px
    style Online stroke:#5b7d6a,stroke-width:2px
    style MATCH fill:#8f6231,stroke:#8f6231,color:#fff
    style LOOKUP fill:#5b7d6a,stroke:#5b7d6a,color:#fff
```

- 매칭은 **사전에 계산**: "스포츠 카테고리 Premium 지면 → 나이키 캠페인" 같은 규칙
- 실시간에는 **단순 Lookup**: 미리 계산된 배치 결과를 조회하여 서빙
- ML 모델의 역할이 제한적: 유저 단위 실시간 예측이 불필요

### 광고 거래소: 실시간 추론 아키텍처

광고 거래소를 활용하는 DSP의 아키텍처는 **실시간 ML 추론**이 핵심입니다:

```mermaid
graph LR
    subgraph RTB["실시간 (100ms 이내)"]
        BR["Bid Request<br/>(유저, 지면, 시간 정보)"] --> FE["Feature<br/>Engineering"]
        FE --> PCTR["pCTR 모델"]
        FE --> PCVR["pCVR 모델"]
        PCTR --> TV["True Value 계산<br/>V = pCTR x pCVR x ConvValue"]
        PCVR --> TV
        TV --> BS["Bid Shading<br/>최적 입찰가 b*"]
        BS --> RESP["Bid Response"]
    end

    subgraph Offline_Train["오프라인 (학습)"]
        LOG["Impression/Click/Conv<br/>로그 데이터"] --> TRAIN["모델 학습<br/>(일 단위 재학습)"]
        TRAIN --> PCTR
        TRAIN --> PCVR
    end

    style RTB stroke:#4a6b8a,stroke-width:2px
    style Offline_Train stroke:#8f6231,stroke-width:2px
    style PCTR fill:#b0442c,stroke:#b0442c,color:#fff
    style PCVR fill:#b0442c,stroke:#b0442c,color:#fff
    style BS fill:#4a6b8a,stroke:#4a6b8a,color:#fff
```

- **입찰 요청마다 ML 추론**: 유저 특성, 지면 특성, 시간대 등을 입력으로 pCTR/pCVR을 실시간 예측
- **개인화된 입찰**: 같은 지면이라도 유저마다 다른 가격으로 입찰
- **모델 서빙 인프라**: [10ms 안에 수백 개 광고를 스코어링](post.html?id=model-serving-architecture)해야 하므로, GPU 추론, 모델 경량화, Feature Store 등 고도화된 ML 인프라 필요

---

## 5. 진화의 역사: 순차 호출에서 헤더비딩까지 [무대: 열린 RTB]

### 타임라인

| 연도 | 사건 | 의미 |
|------|------|------|
| **1996** | DoubleClick 설립 | 최초의 대형 광고 네트워크. 배너 광고 서빙 + 리포팅 |
| **2005** | Right Media 출시 | **최초의 광고 거래소**. Impression 단위 실시간 거래 도입 |
| **2007** | DoubleClick 광고 거래소 출시. 같은 해 Google 이 DoubleClick 인수를 발표(2008년 완료) | 검색 광고를 넘어 디스플레이 광고 시장 진입 |
| **2009** | Google AdX 로 재출시 | 세계 최대 Exchange |
| **2011** | OpenRTB 1.0 발표(모바일 입찰 API, 프로젝트는 2010년 11월 출범) | 입찰 요청/Response 포맷 표준화 → DSP-Exchange 연동 비용 감소 |
| **2014** | 헤더비딩 등장 | 순차 호출 우회. 모든 Exchange에 동시 입찰 요청 |
| **2017~** | 1st Price Auction 전환 | AppNexus, Index Exchange, Google AdX 순차 전환 |
| **2019** | Google Open Bidding 으로 이름 바꿈(2016년 EBDA 로 시작) | Server-to-Server 헤더비딩. 레이턴시 최적화 |
| **현재** | SSP-Exchange 경계 소멸 | Magnite, PubMatic 등 SSP가 Exchange 기능 통합 |

### 헤더비딩: 순차 호출을 없앤 전환점

Waterfall의 근본적 문제는 **"순차 호출"**이었습니다. 헤더비딩은 이를 **"병렬 호출"**로 바꿨습니다:

```mermaid
graph TB
    subgraph Waterfall["Waterfall (순차)"]
        W_REQ["Ad Request"] --> W_N1["Network A"]
        W_N1 -->|No Fill| W_N2["Network B"]
        W_N2 -->|No Fill| W_N3["Exchange C"]
        W_N3 --> W_WIN["낙찰"]
    end

    subgraph HB["Header Bidding (병렬)"]
        H_REQ["Ad Request"]
        H_REQ --> H_E1["Exchange A"]
        H_REQ --> H_E2["Exchange B"]
        H_REQ --> H_E3["Exchange C"]
        H_E1 --> H_AUCTION["통합 경매<br/>최고가 선택"]
        H_E2 --> H_AUCTION
        H_E3 --> H_AUCTION
        H_AUCTION --> H_WIN["낙찰"]
    end

    style W_REQ fill:#b0442c,stroke:#b0442c,color:#fff
    style H_REQ fill:#5b7d6a,stroke:#5b7d6a,color:#fff
    style W_WIN fill:#8f6231,stroke:#8f6231,color:#fff
    style H_WIN fill:#5b7d6a,stroke:#5b7d6a,color:#fff
    style H_AUCTION fill:#4a6b8a,stroke:#4a6b8a,color:#fff
```

헤더비딩의 핵심 효과:

| 효과 | 순차 호출 | 헤더비딩 |
|------|-----------|----------------|
| **입찰 기회** | 순차 (앞 Network이 거절해야 다음으로) | 동시 (모든 Exchange가 동시 입찰) |
| **가격 발견** | 불완전 (첫 Fill에서 종료) | 완전 (전체 시장 수요 반영) |
| **매체 수익** | 과소 (잠재적 최고가 미발견) | 극대화 (최고 입찰가 선택) |
| **레이턴시** | 순차 누적 (최악 N x timeout) | 병렬 (최대 1 x timeout) |
| **Network/Exchange 구분** | 명확 (순서대로 호출) | 모호 (모두 같은 경매에 참여) |

마지막 행이 핵심입니다. 헤더비딩 이후 **광고 네트워크와 광고 거래소의 기술적 경계가 희미해졌습니다**. 둘 다 동일한 경매에 바이어로 참여하기 때문입니다.

### 담장 안에는 순차 호출이 없었다 [무대: 닫힌 생태계]

**위 타임라인은 열린 RTB의 역사입니다.** 네이버, 카카오는 지면을 갖고 광고주도 직접 모으니 중개를 맡길 Network이 없었습니다. 순서를 정할 일이 없으니 순차 호출도, 그 뒤의 [헤더비딩](post.html?id=header-bidding)도 필요하지 않았습니다.

---

## 6. 현대 생태계에서의 위치: 경계의 소멸

### SSP = Exchange?

현대 Ad Tech에서 **SSP와 광고 거래소의 경계는 사실상 소멸**했습니다:

- **Magnite** (구 Rubicon Project): SSP로 출발했지만 현재 자체 Exchange 운영
- **PubMatic**: SSP + Exchange 통합 플랫폼
- **Google Ad Manager**: AdX(Exchange) + DFP(Ad Server) 통합

매체 입장에서 "SSP에 연동하는 것"과 "Exchange에 인벤토리를 올리는 것"은 사실상 같은 행위가 되었습니다.

### 광고 네트워크의 현대적 형태

전통적 광고 네트워크가 사라진 것은 아닙니다. **형태가 진화**했습니다:

| 유형 | 예시 | 특징 |
|------|------|------|
| **Audience Network** | Meta Audience Network, TikTok Pangle | 자사 광고주 수요를 외부 매체에 확장. Network의 핵심 역할(수요 애그리게이션) 유지 |
| **Vertical Network** | AdMob (모바일 특화) | 특정 도메인에 특화된 수요와 인벤토리 매칭 |
| **닫힌 생태계(Walled Garden)** | Google, Meta, Amazon, 네이버, 카카오 | DSP + Exchange + Network + Publisher를 모두 자사 내에서 운영. [닫힌 생태계 상세 분석](post.html?id=walled-garden) 참고 |

### 통합의 흐름

```mermaid
graph TB
    subgraph Past["과거: 명확한 분리"]
        P_AN["Ad Network"] --- P_AX["Ad Exchange"]
        P_AX --- P_SSP["SSP"]
        P_SSP --- P_DSP["DSP"]
    end

    subgraph Present["현재: 기능 통합"]
        C_SSP_AX["SSP + Exchange<br/>(Magnite, PubMatic)"]
        C_DSP_AX["DSP + Exchange<br/>(DV360 + AdX)"]
        C_WG["Walled Garden<br/>(모두 통합)"]
    end

    P_AN -.->|"Audience Network<br/>으로 진화"| C_WG
    P_AX -.->|"SSP에 흡수"| C_SSP_AX
    P_SSP -.->|"Exchange 기능<br/>통합"| C_SSP_AX
    P_DSP -.->|"Exchange 접근<br/>통합"| C_DSP_AX

    style Past stroke:#8f6231,stroke-width:2px
    style Present stroke:#5b7d6a,stroke-width:2px
    style C_WG fill:#7a5a30,stroke:#7a5a30,color:#fff
```

---

## 7. 실무적 시사점: 엔지니어가 알아야 하는 이유

"광고 네트워크 vs 광고 거래소"가 역사 이야기로만 끝나는 것이 아닙니다. **현재도 두 구조가 공존**하며, 엔지니어의 시스템 설계에 직접적 영향을 미칩니다.

### pCTR/pCVR 모델 학습 데이터의 차이

| 차원 | Network 경유 트래픽 | Exchange(RTB) 트래픽 |
|------|---------------------|---------------------|
| **입찰 요청 정보** | 제한적 (카테고리, 사이즈 정도) | 풍부 (URL, 유저 ID, 디바이스, 위치 등) |
| **가격 피드백** | 고정 가격 (시장 가격 정보 없음) | 낙찰 시 Winning Price, Clearing Price 관측 (패찰 시 미관측) |
| **유저 피처** | 세그먼트 레벨 (25-34세 남성) | 유저 레벨 (실시간 브라우징 이력) |
| **모델 학습 영향** | Feature sparse → 모델 정확도 한계 | Feature rich → 개인화 정밀 예측 가능 |

같은 pCTR 모델이라도, Network 경유 트래픽과 Exchange 트래픽을 **분리해서 학습**하거나, 트래픽 소스를 피처로 포함해야 합니다.

### Bid Optimization의 적용 범위

- **Exchange 트래픽**: Bid Shading, Budget Pacing, Auto-Bidding 등 모든 입찰 최적화 기법이 적용 가능. 시장 가격 분포를 학습하여 최적 입찰가를 탐색
- **Network 트래픽**: 가격이 사전 고정되므로 Bid Shading이 무의미. 최적화 대상은 "어떤 Network에 얼마의 예산을 배분할 것인가" (Allocation 문제)

### 피처 엔지니어링(Feature Engineering) 전략

Exchange(RTB) 환경에서는 입찰 요청에 포함된 **실시간 피처**를 활용할 수 있습니다:

- **유저 컨텍스트**: 디바이스, OS, 브라우저, IP 기반 위치
- **지면 컨텍스트**: URL, 도메인, 카테고리, 광고 사이즈, 위치(above/below fold)
- **시간 컨텍스트**: 시간대, 요일, 계절성
- **경매 컨텍스트**: Exchange ID, Floor Price(이보다 낮으면 안 판다는 최저가), 경매 유형(1st/2nd Price)

이 피처들이 pCTR 모델의 정확도를 결정합니다. 정확한 pCTR이 참 가치를 정확하게 만들고, 참 가치가 입찰 최적화의 성패를 좌우합니다. **Exchange → 풍부한 피처 → 정확한 모델 → 효율적 입찰**이라는 흐름입니다.

---

## 마무리

1. **광고 네트워크는 패키지 판매의 중개자, 광고 거래소는 impression 단위의 실시간 경매장입니다.** 거래 단위와 가격 결정 메커니즘이 근본적으로 다릅니다.

2. **순차 호출의 비효율이 Exchange 등장의 직접적 원인입니다.** 순차 호출은 가격 발견을 방해하고, 매체와 광고주 모두에게 불리합니다.

3. **헤더비딩이 두 세계의 경계를 허물었다.** 모든 바이어가 같은 경매에 참여하면서, Network과 Exchange의 기술적 구분이 희미해졌습니다.

4. **현대 Ad Tech은 통합의 시대입니다.** SSP가 Exchange를 흡수하고, 닫힌 생태계가 모든 역할을 통합합니다. 하지만 두 구조의 설계 철학(배치 매칭 vs 실시간 경매)은 여전히 시스템 아키텍처의 근간입니다.

5. **엔지니어에게 이 구분은 실무적으로 중요합니다.** 학습 데이터 특성, 입찰 최적화 전략, 피처 엔지니어링 전략이 트래픽 소스(Network vs Exchange)에 따라 달라집니다.

---

## 더 깊이 보기

- [헤더비딩](post.html?id=header-bidding) — Waterfall 다음 이야기
- [2등 가격 경매](post.html?id=second-price-auction) — 경매 규칙 자체
- [ML 엔지니어 트랙](ml-track.html) — pCTR, pCVR부터 서빙까지

### 참고 자료

- Mintegral. (2023). *Ad Tech 101: Ad Network vs. Ad Exchange*. YouTube.
- IAB Tech Lab. *OpenRTB Specification*. https://iabtechlab.com/standards/openrtb/
- Google Ad Manager Help. *How Ad Exchange works*.
- Prebid.org. *Header Bidding Overview*.
