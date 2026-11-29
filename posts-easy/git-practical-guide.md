Git 은 코드의 각 시점 상태를 커밋(commit)이라는 기록으로 남겨 두는 버전 관리 도구입니다. 그런데 코드를 작성하는 일보다 Git 을 잘못 써서 작성해 둔 코드를 날리는 일이 더 무섭습니다. 원격 서버의 변경을 받아 오는 `git pull` 과 `git fetch` 가 어떻게 다른지 모르는 채로, 따로 진행한 두 작업 갈래(브랜치)를 합치는 `merge` 와 `rebase` 는 감으로 고르고 충돌이 나면 원격의 기록을 덮어쓰는 `--force` 부터 쓰는 상황에서 이 글은 출발합니다. Git 의 핵심 명령은 **다이어그램으로 그려서** 명령마다 어느 공간에서 어떤 데이터를 어디로 옮기는지 한눈에 보이게 정리했습니다.

---

## 1. Git의 4개 공간 — 전체 멘탈 모델

**모든 Git 명령은 Working Directory(고치는 파일이 있는 폴더), Staging Area(다음 커밋에 넣을 변경을 담는 곳), Local Repository(내 컴퓨터에 쌓인 커밋 기록), Remote Repository(팀이 함께 쓰는 서버의 저장소)의 4개 공간 사이에서 데이터를 옮깁니다.**

`git pull` 과 `git fetch` 는 둘 다 원격에서 변경을 받아 오는 명령이라 이름만 외워서는 차이가 보이지 않는데, 데이터를 어느 공간까지 옮기는지로 보면 `git fetch` 는 Local Repository 까지만 옮기고 `git pull` 은 Working Directory 까지 옮긴다는 차이가 바로 보입니다. 그래서 Git 을 이해하려면 4개 공간부터 구분합니다.

Working Directory 는 에디터에서 열어 보고 수정, 추가, 삭제하는 실제 파일이 있는 작업 폴더입니다. Staging Area 는 Index 라고도 부릅니다. Local Repository 는 내 컴퓨터의 `.git/` 폴더로, 여기에 커밋이 차례로 쌓인 기록을 커밋 히스토리라고 합니다. Remote Repository(원격 저장소)는 GitHub 나 GitLab 같은 서버의 저장소로 팀원 모두가 공유합니다. 아래 그림의 `origin` 은 이 원격 저장소에 붙는 기본 이름이고 `origin/main` 과 `origin/feature` 는 origin 의 `main`, `feature` 브랜치를 가리키는 이름입니다.

그림에서 위로 향하는 화살표는 `git add`, `git commit`, `git push` 가 변경을 한 공간씩 위로 올리는 방향입니다. 아래로 향하는 화살표 가운데 `git fetch` 와 `git checkout` 은 위 공간의 내용을 아래 공간으로 가져오고 `git restore` 는 아래 공간을 위 공간의 상태로 되돌리는데, `--staged` 를 붙이면 Working Directory 는 그대로 두고 Staging Area 만 마지막 커밋 상태로 되돌립니다. Local Repository 칸의 `main` 과 `feature/login` 은 브랜치 이름이고 `HEAD` 는 지금 작업 중인 위치를 가리키는 표시인데, 둘 다 바로 아래 HEAD 절에서 자세히 봅니다.

<div class="chart-layer">
  <div class="chart-layer-title">REMOTE REPOSITORY (origin)</div>
  <div class="chart-layer-row">
    <div class="chart-layer-group">
      <div class="chart-layer-group-label">GitHub / GitLab 서버</div>
      <div class="chart-layer-items">
        <span class="chart-layer-item pink">origin/main</span>
        <span class="chart-layer-item pink">origin/feature</span>
        <span class="chart-layer-item pink">팀원 모두가 공유</span>
      </div>
    </div>
  </div>
  <div class="chart-layer-arrow">&#8595; git fetch &nbsp;&nbsp;&nbsp; &#8593; git push</div>
  <div class="chart-layer-title">LOCAL REPOSITORY (.git/)</div>
  <div class="chart-layer-row">
    <div class="chart-layer-group">
      <div class="chart-layer-group-label">커밋 히스토리</div>
      <div class="chart-layer-items">
        <span class="chart-layer-item blue">HEAD</span>
        <span class="chart-layer-item blue">main</span>
        <span class="chart-layer-item blue">feature/login</span>
      </div>
    </div>
  </div>
  <div class="chart-layer-arrow">&#8595; git checkout / restore --staged &nbsp;&nbsp;&nbsp; &#8593; git commit</div>
  <div class="chart-layer-title">STAGING AREA (Index)</div>
  <div class="chart-layer-row">
    <div class="chart-layer-group">
      <div class="chart-layer-group-label">다음 커밋에 포함될 변경</div>
      <div class="chart-layer-items">
        <span class="chart-layer-item orange">git add로 등록한 파일</span>
        <span class="chart-layer-item orange">커밋 전 최종 검토 단계</span>
      </div>
    </div>
  </div>
  <div class="chart-layer-arrow">&#8595; git restore &nbsp;&nbsp;&nbsp; &#8593; git add</div>
  <div class="chart-layer-title">WORKING DIRECTORY</div>
  <div class="chart-layer-row">
    <div class="chart-layer-group">
      <div class="chart-layer-group-label">실제 파일 시스템</div>
      <div class="chart-layer-items">
        <span class="chart-layer-item green">에디터에서 보는 파일</span>
        <span class="chart-layer-item green">수정/추가/삭제 작업</span>
      </div>
    </div>
  </div>
</div>

같은 흐름을 왼쪽에서 오른쪽으로 한 줄에 놓으면 아래와 같습니다. `git pull` 은 fetch 와 merge 를 한 번에 실행하므로 그림에서 Remote Repository 에서 Working Directory 로 바로 이어집니다.

```mermaid
graph LR
    WD["Working Directory<br/>(파일 편집)"] -->|"git add"| SA["Staging Area<br/>(Index)"]
    SA -->|"git commit"| LR["Local Repo<br/>(.git/)"]
    LR -->|"git push"| RR["Remote Repo<br/>(origin)"]
    RR -->|"git fetch"| LR
    RR -->|"git pull<br/>(fetch+merge)"| WD
    LR -->|"git checkout"| WD

    style WD stroke:#5b7d6a
    style SA stroke:#8f6231
    style LR stroke:#4a6b8a
    style RR stroke:#b0442c
```

> 아래 절에서도 명령이 새로 나올 때마다 「이 명령은 데이터를 어느 공간에서 어느 공간으로 옮기는가?」를 먼저 확인합니다.

### HEAD 포인터

`HEAD` 는 이 글의 명령에 기준점으로 자주 나오므로 뜻부터 정확히 정해 둡니다. 아래 그림은 HEAD 에서 커밋까지 무엇이 무엇을 가리키는지 보여 줍니다.

```mermaid
graph LR
    HEAD["HEAD<br/>(현재 위치 포인터)"] -->|"가리킴"| MAIN["main<br/>(브랜치 포인터)"]
    MAIN -->|"가리킴"| C3["commit C3<br/>(최신 커밋)"]
    C3 -->|"parent"| C2["commit C2"]
    C2 -->|"parent"| C1["commit C1"]

    style HEAD stroke:#b0442c
    style MAIN stroke:#4a6b8a
    style C3 stroke:#5b7d6a
    style C2 stroke:#5b7d6a
    style C1 stroke:#5b7d6a
```

**HEAD 는 「지금 내가 어디에 있는가」를 알려 주는 포인터입니다.** 포인터(pointer)는 대상 자체가 아니라 대상이 어디 있는지를 적어 둔 값입니다. HEAD 는 보통 브랜치를 가리키고 그 브랜치가 다시 최신 커밋을 가리키는데, 그림에서는 HEAD 가 `main` 을, `main` 이 C3 을 가리킵니다. 커밋은 저마다 바로 앞 커밋인 부모(parent)를 가리키므로 C3 에서 C2, C1 로 거슬러 올라갈 수 있습니다. 아래 표의 체크아웃(checkout)은 브랜치나 커밋으로 옮겨 가면서 그 시점의 파일을 Working Directory 에 꺼내 놓는 동작입니다.

| 개념 | 정체 |
|------|------|
| **HEAD** | 현재 체크아웃된 위치를 가리키는 포인터 |
| **브랜치** (main, feature/x) | 특정 커밋을 가리키는 포인터. 이름이 붙은 것뿐이라 만들고 지우는 비용이 거의 없습니다 |
| **커밋** | 그 시점 코드 전체의 저장본 + 부모 커밋 링크. 언제든 그 시점으로 되돌릴 수 있습니다 |

HEAD 는 아래처럼 비교하거나 옮길 때 기준점으로 쓰입니다. `HEAD~1` 은 HEAD 가 가리키는 커밋에서 부모를 1번 거슬러 올라간 커밋이고 `HEAD~5..HEAD` 는 HEAD~5 바로 다음부터 HEAD 까지인 최근 5개 커밋을 가리킵니다.

```bash
git diff HEAD          # Working Dir과 현재 커밋 비교
git reset --soft HEAD~1  # HEAD를 1개 전 커밋으로 이동 (변경은 유지)
git log HEAD~5..HEAD   # 최근 5개 커밋 보기
```

> **Detached HEAD:** `git checkout <커밋해시>` 처럼 브랜치 대신 커밋 해시(커밋마다 붙는 고유한 ID)로 특정 커밋을 직접 체크아웃하면 HEAD 가 브랜치를 거치지 않고 커밋을 바로 가리키는데, 이 상태를 Detached HEAD 라고 부릅니다. 이 상태에서 만든 커밋은 어떤 브랜치에도 속하지 않으므로 반드시 `git checkout -b <새 브랜치>` 로 브랜치를 만듭니다.

---

## 2. git add & git commit — 변경을 기록하는 기본 단위

**고친 파일은 `git add` 로 Staging Area 에 골라 담은 다음 `git commit` 으로 저장하는데, 골라 담는 단계가 있어야 커밋 하나를 되돌릴 수 있는 최소 단위로 나눌 수 있습니다.**

가장 기본이 되는 워크플로우는 파일 수정 → 스테이징 → 커밋입니다. 여기서 스테이징(staging)은 변경을 Staging Area 에 담는 동작입니다. 처음 배울 때는 수정했으면 바로 저장하면 될 것 같은데 `add` 를 한 번 더 해야 하는 이 **두 단계**가 가장 헷갈립니다.

파일 5개를 고쳤는데 그중 3개는 기능 A, 2개는 오타 수정이라고 해 봅니다. 5개를 한 커밋에 섞어 넣으면 나중에 기능 A 만 되돌리려 해도 오타 수정 2개까지 같이 사라지므로 되돌리기가 어렵습니다. 스테이징 단계가 있으면 기능 A 의 3개만 Staging Area 에 담아 커밋하고 나머지 2개는 다음 커밋으로 넘길 수 있는데, 이렇게 **커밋을 골라 담으려고** 두 단계를 둡니다.

그래서 실무에서는 전부 담는 `git add .` 보다 파일을 지정해 담는 `git add <파일>` 이나 변경 조각 단위로 고르는 `git add -p` 를 더 자주 씁니다. 변경 조각(hunk)은 한 파일 안에서 서로 붙어 있는 변경 줄의 덩어리입니다. 그래서 한 파일에 기능 A 와 오타 수정이 섞여 있어도 `-p` 로 기능 A 의 hunk 만 담을 수 있습니다.

**커밋 하나는 「되돌릴 수 있는 최소 단위」여야 합니다.** 이 기준으로 담으면 무엇을 한 커밋에 넣을지는 저절로 정해집니다.

아래 그림은 파일 수정에서 커밋까지 한 바퀴를 보여 줍니다. 3단계의 `git status` 는 변경을 Staged(Staging Area 에 담은 변경), Unstaged(고쳤지만 아직 담지 않은 변경), Untracked(한 번도 `add` 하지 않아 Git 이 추적하지 않는 새 파일)로 나눠 보여 줍니다.

<div class="chart-steps">
  <div style="font-size:0.85rem; font-weight:700; color:var(--text-primary); margin-bottom:12px;">기본 Edit → Add → Commit 사이클</div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot green">1</div>
      <div class="chart-step-line"></div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">파일 수정 (Working Directory)</div>
      <div class="chart-step-desc">에디터에서 코드를 수정합니다. 이 시점에서 변경은 Working Directory에만 존재합니다.</div>
      <span class="chart-step-badge green">Working Directory</span>
    </div>
  </div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot orange">2</div>
      <div class="chart-step-line"></div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git add — 스테이징</div>
      <div class="chart-step-desc">커밋에 포함할 변경을 선택합니다. <code>git add -p</code>를 쓰면 파일 내 특정 부분만 선택 가능.</div>
      <span class="chart-step-badge orange">Working Dir → Staging Area</span>
    </div>
  </div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot yellow">3</div>
      <div class="chart-step-line"></div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git status — 상태 확인</div>
      <div class="chart-step-desc">Staged(초록), Unstaged(빨강), Untracked 파일을 확인합니다.</div>
      <span class="chart-step-badge yellow">확인 단계</span>
    </div>
  </div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot pink">4</div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git commit — 스냅샷 저장</div>
      <div class="chart-step-desc">Staging Area의 내용을 Local Repository에 새 커밋으로 저장합니다.</div>
      <span class="chart-step-badge pink">Staging Area → Local Repo</span>
    </div>
  </div>
</div>

### git add 옵션 비교

아래 4가지 `git add` 는 한 번에 담는 범위가 다릅니다.

| 명령 | 동작 | 사용 시점 |
|------|------|----------|
| `git add <file>` | 특정 파일만 스테이징 | 정확히 원하는 파일만 커밋할 때 |
| `git add -p` | 파일 내 변경을 hunk 단위로 선택 | 하나의 파일에 여러 변경이 섞여 있을 때 |
| `git add .` | 현재 디렉토리 하위 전체 | 모든 변경을 한 번에 커밋할 때 |
| `git add -A` | 전체 리포지토리의 모든 변경 | 어느 디렉토리에서 실행하든 저장소 전체를 커밋할 때 |

### 좋은 커밋 메시지의 구조

커밋 메시지는 첫 줄에 변경의 종류(type)와 50자 이내의 한 줄 요약을 씁니다. 아래 예시의 `feat` 는 새 기능, `fix` 는 버그 수정, `refactor` 는 동작은 그대로 두고 코드 구조만 바꾼 변경입니다.

```bash
# 형식
git commit -m "type: 한 줄 요약 (50자 이내)"

# 예시
git commit -m "feat: 유저 로그인 API 추가"
git commit -m "fix: pCTR 모델 로딩 시 null pointer 수정"
git commit -m "refactor: bid shading 모듈 인터페이스 분리"
```

> **Tip:** `git commit --amend` 는 마지막 커밋의 메시지나 내용을 고친 새 커밋으로 마지막 커밋을 바꿉니다. 다만 이미 push 한 커밋은 amend 하지 않는데, amend 하면 원격의 기록을 덮어쓰는 force push 가 필요해지기 때문입니다.

---

## 3. git diff — 두 시점 사이의 변경 비교

**변경 사항을 보여 주는 `git diff` 는 어느 두 시점을 비교하느냐에 따라 완전히 다른 결과를 내므로, Working Directory, Staging Area, 마지막 커밋 가운데 어느 두 곳을 볼지 정하고 명령을 고릅니다.**

분명히 파일을 고쳤는데 `git diff` 가 아무것도 보여 주지 않을 때가 있어 초보자가 가장 자주 속습니다. 버그가 아니라 그 변경을 **이미 `add` 했기 때문**인데, 옵션 없는 `git diff` 는 Working Directory 를 Staging Area 와 비교하므로 `add` 해서 두 공간에 똑같이 들어간 변경은 차이로 잡히지 않습니다.

비교할 수 있는 자리는 앞 절의 Working Directory(방금 고친 것), Staging Area(담아 둔 것), 마지막 커밋(저장된 것, HEAD 가 가리키는 커밋) 3개라 비교할 짝도 3개이고 명령도 3개입니다.

- `git diff` 는 Working Directory 를 Staging Area 와 비교해 **아직 담지 않은 변경**을 보여 줍니다.
- `git diff --staged` 는 Staging Area 를 마지막 커밋과 비교하므로 **커밋하기 직전의 최종 점검**에 씁니다.
- `git diff HEAD` 는 Working Directory 를 마지막 커밋과 비교해 **담았든 안 담았든 전부** 보여 줍니다.

실무에서는 **커밋 직전에 `git diff --staged` 를 항상 한 번 보는** 습관을 권합니다. 디버깅용 `print` 나 주석 처리해 둔 코드가 커밋에 딸려 들어가는 사고를 대부분 여기서 막습니다.

아래 그림에서 세 자리를 잇는 선마다 그 짝을 비교하는 명령이 적혀 있습니다.

```mermaid
graph LR
    WD["Working<br/>Directory"] ---|"git diff"| SA["Staging<br/>Area"]
    SA ---|"git diff --staged"| HC["HEAD<br/>Commit"]
    WD ---|"git diff HEAD"| HC

    style WD stroke:#5b7d6a
    style SA stroke:#8f6231
    style HC stroke:#4a6b8a

    linkStyle 0 stroke:#5b7d6a
    linkStyle 1 stroke:#8f6231
    linkStyle 2 stroke:#b0442c
```

| 명령 | 비교 대상 | 용도 |
|------|----------|------|
| `git diff` | Working Dir vs Staging | 아직 `add`하지 않은 변경 확인 |
| `git diff --staged` | Staging vs HEAD | `commit` 전 최종 점검 |
| `git diff HEAD` | Working Dir vs HEAD | 전체 변경을 한눈에 |
| `git diff main...feature` | main과 갈라진 뒤 feature의 변경 | PR 전 변경 범위 확인 |
| `git diff HEAD~3..HEAD` | 최근 3개 커밋의 변경 | 작업 범위 리뷰 |

표의 마지막 두 줄은 이 세 자리가 아니라 브랜치나 커밋끼리 비교합니다. `main...feature` 처럼 점이 3개면 `main` 과 갈라진 지점부터 `feature` 끝까지의 변경만 보여 주므로 `main` 에 새로 쌓인 커밋은 섞이지 않습니다. PR(pull request)은 내 브랜치를 `main` 에 합치기 전에 팀원에게 변경을 리뷰받으려고 올리는 요청입니다.

### diff 출력 읽는 법

아래는 `src/model.py` 에서 `self.lr` 을 0.01 에서 0.001 로 바꾸고 `self.dropout = 0.3` 줄을 새로 넣었을 때의 `git diff` 출력입니다. 줄 끝의 화살표 설명은 읽기 쉽게 붙인 주석입니다.

```diff
diff --git a/src/model.py b/src/model.py
index 3a1b2c3..4d5e6f7 100644
--- a/src/model.py        ← 변경 전 파일
+++ b/src/model.py        ← 변경 후 파일
@@ -10,4 +10,5 @@        ← 10번째 줄부터 4줄 → 5줄로 변경
 class CTRModel:
     def __init__(self):
-        self.lr = 0.01    ← 삭제된 줄 (빨강)
+        self.lr = 0.001   ← 추가된 줄 (초록)
+        self.dropout = 0.3
         self.epochs = 10
```

`@@ -10,4 +10,5 @@` 는 변경 전 파일의 10번째 줄부터 4줄이 변경 후 파일에서는 10번째 줄부터 5줄이 되었다는 뜻인데, 4줄에서 `-` 로 시작하는 1줄(`self.lr = 0.01`)이 빠지고 `+` 로 시작하는 2줄(`self.lr = 0.001`, `self.dropout = 0.3`)이 들어와 4 - 1 + 2 = 5줄이 됩니다. 공백으로 시작하는 줄은 바뀌지 않은 앞뒤 줄입니다. `@@` 줄부터 다음 `@@` 줄 전까지가 2절에서 말한 hunk 하나입니다.

---

## 4. git stash — 작업 중 임시 저장소

**`git stash` 는 작업 중인 변경을 커밋하지 않고 임시로 저장해 Working Directory 를 깨끗하게 만들므로, 작업 도중 급한 일이 생겨도 다른 브랜치로 옮겨 갈 수 있습니다.**

브랜치를 옮기려는데 작업 중에 고친 파일이 옮겨 갈 브랜치에서 내용이 다르면 고친 내용과 그 브랜치의 파일이 충돌할 수 있어 Git 이 이동을 막습니다. 그렇다고 「일단 커밋」을 하면 **미완성 코드가 히스토리에 남습니다.** stash 는 막힌 이동과 미완성 커밋 사이의 선택지입니다.

아래 그림은 `feature/login` 에서 작업하다 긴급 버그 리포트를 받았을 때 `git stash -u` 로 변경을 임시 저장하고 `hotfix/urgent` 에서 버그를 고친 뒤 돌아와 `git stash pop` 으로 복원하는 순서입니다. `-u` 는 Untracked 파일까지 함께 저장하는 옵션입니다.

```mermaid
sequenceDiagram
    participant WD as Working Directory
    participant ST as Stash Stack
    participant BR as 다른 브랜치

    Note over WD: feature/login 작업 중...
    WD->>WD: 파일 수정 중 (아직 커밋 전)
    
    Note over WD,BR: 긴급 버그 리포트 발생!
    WD->>ST: git stash -u (변경 임시 저장)
    Note over WD: Working Directory 깨끗해짐
    
    WD->>BR: git checkout hotfix/urgent
    BR->>BR: 버그 수정, git commit, git push
    
    BR->>WD: git checkout feature/login
    ST->>WD: git stash pop (저장한 변경 복원)
    Note over WD: 원래 작업 이어서 진행!
```

stash 에는 함정도 있습니다. **stash 에 넣은 변경은 잊힙니다.** stash 는 브랜치나 커밋처럼 눈에 보이지 않아 며칠 뒤에는 「그 작업 어디 갔지?」 하고 찾습니다. `git stash list` 를 쳐 보고 나서야 5개가 쌓여 있는 것을 발견하는 일도 흔합니다.

그래서 실무에서는 **stash 를 몇 분에서 몇 시간짜리 변경에만** 씁니다. 하루를 넘길 것 같으면 이름이 붙어 잊히지 않는 임시 브랜치를 만들어 커밋하는 편이 낫습니다. stash 를 쓰더라도 `git stash push -m "설명"` 으로 메모를 남겨 두면 최소한의 보험이 됩니다.

### stash 명령어 정리

| 명령 | 동작 | 비고 |
|------|------|------|
| `git stash` | 현재 변경 임시 저장 | tracked 파일만 |
| `git stash -u` | untracked 파일 포함 저장 | 새로 만든 파일도 포함 |
| `git stash push -m "메시지"` | 설명 붙여서 저장 | 여러 stash 관리 시 유용 |
| `git stash list` | 저장 목록 확인 | `stash@{0}`, `stash@{1}`, ... |
| `git stash pop` | 최근 stash 적용 + 삭제 | 가장 많이 사용 |
| `git stash apply` | 적용만 (삭제 안 함) | 여러 브랜치에 같은 변경 적용 시 |
| `git stash drop stash@{n}` | 특정 stash 삭제 | 불필요한 stash 정리 |
| `git stash clear` | 전체 stash 삭제 | 주의: 복구가 어려움 |

> **Tip:** stash 는 마지막에 넣은 것이 먼저 나오는 스택(stack) 구조입니다. stash 를 2번 하면 먼저 넣은 것이 `stash@{1}`, 가장 최근에 넣은 것이 `stash@{0}` 이 되므로 `pop` 하면 가장 최근에 넣은 `stash@{0}` 부터 나옵니다.

---

## 5. git fetch vs git pull — Remote 동기화의 두 가지 방법

**`git fetch` 는 원격의 새 커밋을 Local Repository 로 내려받기만 하는 반면 `git pull` 은 내려받은 커밋을 지금 브랜치에 합쳐 Working Directory 까지 바로 바꿉니다.**

`git pull` 은 fetch 다음에 merge 까지 자동으로 실행하므로, 두 명령의 차이를 모르고 쓰면 의도하지 않은 merge 가 생기거나 작업이 꼬일 수 있습니다. 아래 카드 2장에서는 Working Dir 줄과 다음 단계 줄이 서로 다릅니다.

<div class="chart-cards two-col">
  <div class="chart-card">
    <div class="chart-card-header">
      <div class="chart-card-icon blue">F</div>
      <div>
        <div class="chart-card-name">git fetch</div>
        <div class="chart-card-subtitle">안전한 다운로드</div>
      </div>
    </div>
    <div class="chart-card-body">
      <div class="chart-card-row">
        <span class="chart-card-row-label">동작</span>
        <span class="chart-card-row-value">Remote → Local Repo 다운로드</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">Working Dir</span>
        <span class="chart-card-row-value">변경 없음 (안전)</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">다음 단계</span>
        <span class="chart-card-row-value">git merge 또는 git rebase 수동 실행</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">사용 시점</span>
        <span class="chart-card-row-value">변경을 먼저 확인하고 싶을 때</span>
      </div>
    </div>
    <div class="chart-card-tags">
      <span class="chart-card-tag">안전</span>
      <span class="chart-card-tag">2단계</span>
    </div>
  </div>
  <div class="chart-card">
    <div class="chart-card-header">
      <div class="chart-card-icon orange">P</div>
      <div>
        <div class="chart-card-name">git pull</div>
        <div class="chart-card-subtitle">한 번에 가져오기</div>
      </div>
    </div>
    <div class="chart-card-body">
      <div class="chart-card-row">
        <span class="chart-card-row-label">동작</span>
        <span class="chart-card-row-value">git fetch + git merge 자동 실행</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">Working Dir</span>
        <span class="chart-card-row-value">즉시 업데이트 (충돌 가능)</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">다음 단계</span>
        <span class="chart-card-row-value">없음 (자동 merge)</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">사용 시점</span>
        <span class="chart-card-row-value">빠르게 최신 코드를 받고 싶을 때</span>
      </div>
    </div>
    <div class="chart-card-tags">
      <span class="chart-card-tag">빠름</span>
      <span class="chart-card-tag">1단계</span>
    </div>
  </div>
</div>

두 명령의 흐름을 시간 순서대로 그리면 아래와 같습니다. 방법 1 의 `git fetch` 는 Local Repository 의 `origin/main` 을 업데이트할 뿐 Working Directory 는 바꾸지 않습니다. `origin/main` 은 마지막으로 fetch 했을 때 원격 `main` 브랜치가 가리키던 커밋을 내 쪽에 적어 둔 원격 추적 브랜치(remote-tracking branch)입니다. 그래서 `git log origin/main` 으로 받아 온 커밋을 먼저 확인한 뒤 `git merge origin/main` 으로 적용할 수 있습니다. 방법 2 의 `git pull` 은 이 과정을 한 번에 실행해 Working Directory 를 바로 업데이트합니다.

```mermaid
sequenceDiagram
    participant R as Remote Repo
    participant L as Local Repo
    participant W as Working Directory

    rect rgba(54, 162, 235, 0.1)
    Note over R,W: 방법 1 — git fetch + git merge (안전)
    R->>L: git fetch (변경 다운로드)
    Note over L: origin/main 업데이트됨
    Note over L: git log origin/main 으로 확인
    L->>W: git merge origin/main (적용)
    end

    rect rgba(255, 159, 64, 0.1)
    Note over R,W: 방법 2 — git pull (빠름)
    R->>W: git pull (fetch + merge 한 번에)
    Note over W: Working Dir 즉시 업데이트
    end
```

> **실무 권장:** `git pull --rebase` 는 받아 온 커밋과 내 커밋을 merge 대신 rebase 로 합치므로, 두 갈래를 합친 지점에 새로 생기는 merge commit 을 불필요하게 만들지 않고 히스토리를 깔끔하게 유지할 수 있습니다. 많은 팀이 이 방식을 아래처럼 기본으로 설정합니다:
> ```bash
> git config --global pull.rebase true
> ```

### "Divergent Branch" 경고 — git pull이 갑자기 멈추는 이유

평소처럼 `git pull` 을 했는데 어느 날 아래 메시지가 뜰 때가 있습니다.

```
hint: You have divergent branches and need to specify how to reconcile them.
hint: You can do so by running one of the following commands sometime before
hint: your next pull:
hint:
hint:   git config pull.rebase false  # merge
hint:   git config pull.rebase true   # rebase
hint:   git config pull.ff only       # fast-forward only
hint:
hint: You can replace "git config" with "git config --global" to set a default
hint: preference for all repositories. You can also pass --rebase, --no-rebase,
hint: or --ff-only on the command line to override the configured default per
hint: invocation.
fatal: Need to specify how to reconcile divergent branches.
```

메시지는 두 갈래를 합칠 방법을 merge(`pull.rebase false`), rebase(`pull.rebase true`), fast-forward only(`pull.ff only`) 가운데 하나로 정해 두라고 안내합니다. 이 경고는 로컬과 원격이 같은 커밋에서 출발해 **각자 따로 커밋을 쌓은 상태**, 곧 분기(diverge)된 상태일 때 뜹니다. 아래 그림에서는 로컬 `main` 이 B 다음에 C 를 쌓는 동안 원격 `origin/main` 은 B 다음에 D 와 E 를 쌓았습니다.

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    branch origin/main
    commit id: "D (remote)"
    commit id: "E (remote)"
    checkout main
    commit id: "C (local)"
```

이 상태에서 `git pull` 은 두 갈래를 합쳐야 하는데, **merge 로 합칠지 rebase 로 합칠지 아예 거부할지를 Git 이 알 수 없어** 사용자에게 묻습니다. Git 2.33.1 부터는 기본 전략을 정하지 않은 채 두 갈래가 분기됐을 때만 이 메시지를 띄우고 pull 을 멈춥니다.

### git pull의 3가지 전략: merge vs rebase vs ff-only

기본 전략은 아래 3가지 가운데 하나로 정합니다. ff 는 fast-forward 의 줄임말이고 뜻은 표 바로 아래에서 봅니다.

| 전략 | 설정 | 동작 | 히스토리 모양 | 적합한 상황 |
|------|------|------|-------------|------------|
| **merge** | `pull.rebase false` | fetch + merge → 합류 커밋 생성 | 갈래가 보이는 다이아몬드 형태 | merge commit을 명시적으로 남기고 싶을 때 |
| **rebase** | `pull.rebase true` | fetch + rebase → 내 커밋을 remote 뒤에 재배치 | 일직선 | 깔끔한 히스토리 선호, 대부분의 실무 팀 |
| **ff-only** | `pull.ff only` | fast-forward가 가능할 때만 pull, 불가능하면 **거부** | 일직선 (항상) | 분기 자체를 허용하지 않는 엄격한 워크플로우 |

#### Fast-Forward 의 뜻

Fast-forward 는 **합칠 것이 없는 상황**입니다. 아래 그림처럼 로컬에는 B 다음에 새 커밋이 없고 원격에만 C 와 D 가 쌓여 원격이 앞서 나간 경우입니다.

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    commit id: "C (remote)"
    commit id: "D (remote)"
```

이때는 로컬 `main` 포인터를 B 에서 원격의 최신 커밋 D 로 **그냥 앞으로 옮기면** 됩니다. merge 도 rebase 도 없이 포인터만 빨리 감기(fast-forward)하므로 충돌 가능성이 0 이라 가장 안전합니다.

`pull.ff only` 를 설정하면 Git 은 fast-forward 가 가능할 때만 pull 하며 내가 로컬 커밋을 쌓아 분기가 생긴 상태에서는 pull 을 거부합니다. **분기가 생기기 전에 먼저 해결하라**는 엄격한 정책입니다. pull 이 거부되면 사용자가 직접 `git rebase` 나 `git merge` 를 골라 분기를 해소한 다음 다시 pull 해야 합니다.

### git config 로 정하는 기본 전략

경고를 다시 보지 않으려면 아래 3가지 가운데 하나를 기본 전략으로 설정해 둡니다.

```bash
# 방법 1: rebase (가장 많이 쓰는 실무 설정)
git config --global pull.rebase true

# 방법 2: merge (전통적 방식, merge commit 남김)
git config --global pull.rebase false

# 방법 3: fast-forward only (분기 자체를 거부)
git config --global pull.ff only
```

`--global` 을 붙인 설정은 모든 저장소에 적용됩니다. 특정 저장소에만 다르게 설정하려면 그 저장소 안에서 `--global` 을 빼고 실행합니다.

```bash
# 이 저장소에서만 rebase 사용
git config pull.rebase true
```

> **실무 추천:**
> - **개인 프로젝트**나 **소규모 팀**에는 `pull.rebase true` 를 권합니다. 히스토리가 깔끔하고 대부분의 상황에서 안전합니다.
> - **팀 컨벤션(팀이 정해 둔 규칙)이 이미 있으면** 팀 설정을 따릅니다. merge 기반 워크플로우를 쓰는 팀에서 혼자 rebase 하면 히스토리가 꼬입니다.
> - **분기를 원천 차단하려면** `pull.ff only` 를 씁니다. 가장 엄격한 대신 `git pull` 전에 늘 최신 상태를 유지하는 규율이 필요합니다.

---

## 6. Branching — 브랜치의 생성, 이동, 삭제

**브랜치는 특정 커밋을 가리키는 포인터라 새로 만들어도 커밋 해시를 적은 41바이트짜리 파일 하나만 생기므로, 실험할 때마다 만들고 지워도 됩니다.**

일부 버전 관리 도구는 브랜치를 만들 때 파일 전체를 복사했기 때문에 브랜치를 아끼는 문화가 생겼습니다. Git 에서는 브랜치를 만드는 일이 포인터 하나를 추가하는 일이라 비용이 거의 없는데, 이 차이는 작아 보여도 작업 방식까지 바꿉니다. 브랜치가 싸므로 「이 방법이 될까?」 싶을 때마다 브랜치를 만들어 해 보고 안 되면 지웁니다. 지울 때도 Git 은 포인터만 없앱니다.

이때 **브랜치를 지우면 커밋도 사라지는지** 헷갈리기 쉬운데, 커밋은 그대로 남고 커밋을 가리키던 이름만 없어집니다. 다만 아무 이름도 가리키지 않는 커밋은 시간이 지나면 Git 이 정리하는데, 이 정리를 garbage collection 이라고 부릅니다. 실수로 브랜치를 지웠다면 HEAD 가 옮겨 다닌 기록을 보여 주는 `git reflog` 로 그 커밋의 해시를 찾아 되살릴 수 있습니다. 대개 몇 주 안에는 가능합니다.

**브랜치는 무겁지 않으니 아끼지 않아도 됩니다.** 대신 이름은 `feature/login` 처럼 무엇을 하는 브랜치인지 보이게 지어야 몇 주 뒤에 다시 봐도 알아볼 수 있습니다.

아래 그림은 `main` 의 `model v1` 커밋에서 `feature/login` 을 만든 경우입니다.

```mermaid
gitGraph
    commit id: "init"
    commit id: "config"
    commit id: "model v1"
    branch feature/login
    commit id: "login UI"
    commit id: "login API"
    checkout main
    commit id: "hotfix"
    checkout feature/login
    commit id: "login test"
```

`feature/login` 에 `login UI`, `login API`, `login test` 가 쌓이는 동안 `main` 에는 `hotfix` 가 쌓였지만 두 브랜치는 독립적이라 서로의 작업에 영향을 주지 않습니다.

### 브랜치 명령어

| 명령 | 동작 | 비고 |
|------|------|------|
| `git branch` | 로컬 브랜치 목록 | 현재 브랜치에 `*` 표시 |
| `git branch -a` | 로컬 + 리모트 브랜치 전체 | `remotes/origin/...` 포함 |
| `git branch feature/x` | 새 브랜치 생성 | 이동하지는 않음 |
| `git checkout -b feature/x` | 생성 + 이동 | 가장 많이 쓰는 패턴 |
| `git switch feature/x` | 브랜치 이동 | Git 2.23+ 최신 방식 |
| `git switch -c feature/x` | 생성 + 이동 | `checkout -b`의 최신 대안 |
| `git branch -d feature/x` | 병합된 브랜치 삭제 | merge 안 된 경우 거부 |
| `git branch -D feature/x` | 강제 삭제 | 주의: merge 여부 무시 |

표의 `remotes/origin/...` 은 5절에서 본 원격 추적 브랜치입니다.

### 브랜치 네이밍 컨벤션

브랜치 이름 앞에는 하는 일의 종류를 나타내는 접두사(prefix)를 아래처럼 붙입니다.

```
feature/  → 새 기능 개발        (feature/user-auth)
bugfix/   → 버그 수정           (bugfix/null-pointer)
hotfix/   → 긴급 수정           (hotfix/prod-crash)
release/  → 릴리스 준비         (release/v2.1.0)
chore/    → 설정/인프라 변경    (chore/update-deps)
```

---

## 7. git merge vs git rebase — 브랜치 통합의 두 가지 철학

**같은 두 브랜치를 합쳐도 merge 는 원본 커밋을 그대로 두고 merge commit 을 하나 남기는 반면 rebase 는 내 커밋을 상대 브랜치 끝 뒤로 복사해 히스토리를 한 줄로 만듭니다.**

아래 두 그림은 모두 `main` 의 커밋 B 에서 `feature` 를 만들어 C 와 D 를 쌓는 동안 `main` 에 E 가 쌓인 같은 상황을 합친 결과인데, 히스토리 모양은 완전히 다릅니다.

### Merge: 히스토리 보존

merge 로 합치면 아래처럼 갈래가 남습니다.

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    branch feature
    commit id: "C"
    commit id: "D"
    checkout main
    commit id: "E"
    merge feature id: "M" tag: "merge commit"
```

`git merge feature` 는 `main` 의 끝 E 와 `feature` 의 끝 D 를 합치는 **merge commit M** 을 새로 만들고 원본 커밋 C, D 는 그대로 보존합니다.

### Rebase: 히스토리 정리

rebase 로 합치면 아래처럼 한 줄이 됩니다.

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    commit id: "E"
    commit id: "C'" tag: "rebased"
    commit id: "D'" tag: "rebased"
```

`git rebase main` 은 `feature` 의 커밋 C, D 를 `main` 의 끝 E 뒤에 **복사**합니다. 복사한 결과는 원본과 해시가 다른 새 커밋 C', D' 이 되고 원본 C, D 는 사라집니다.

아래 카드 2장에서는 원본 커밋 줄과 안전성 줄을 나란히 봅니다.

<div class="chart-cards two-col">
  <div class="chart-card">
    <div class="chart-card-header">
      <div class="chart-card-icon green">M</div>
      <div>
        <div class="chart-card-name">git merge</div>
        <div class="chart-card-subtitle">히스토리 보존</div>
      </div>
    </div>
    <div class="chart-card-body">
      <div class="chart-card-row">
        <span class="chart-card-row-label">히스토리</span>
        <span class="chart-card-row-value">비선형 (merge commit 생성)</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">원본 커밋</span>
        <span class="chart-card-row-value">보존됨 (해시 변경 없음)</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">안전성</span>
        <span class="chart-card-row-value">높음 — 공유 브랜치에 안전</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">단점</span>
        <span class="chart-card-row-value">히스토리가 복잡해질 수 있음</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">적합한 상황</span>
        <span class="chart-card-row-value">main 통합, PR merge</span>
      </div>
    </div>
    <div class="chart-card-tags">
      <span class="chart-card-tag">Non-destructive</span>
      <span class="chart-card-tag">Shared Branch</span>
    </div>
  </div>
  <div class="chart-card">
    <div class="chart-card-header">
      <div class="chart-card-icon orange">R</div>
      <div>
        <div class="chart-card-name">git rebase</div>
        <div class="chart-card-subtitle">히스토리 정리</div>
      </div>
    </div>
    <div class="chart-card-body">
      <div class="chart-card-row">
        <span class="chart-card-row-label">히스토리</span>
        <span class="chart-card-row-value">선형 (깔끔한 일직선)</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">원본 커밋</span>
        <span class="chart-card-row-value">재작성됨 (새 해시)</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">안전성</span>
        <span class="chart-card-row-value">위험 — 공유 브랜치 금지</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">단점</span>
        <span class="chart-card-row-value">force push 필요할 수 있음</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">적합한 상황</span>
        <span class="chart-card-row-value">로컬 feature 브랜치 정리</span>
      </div>
    </div>
    <div class="chart-card-tags">
      <span class="chart-card-tag">Linear History</span>
      <span class="chart-card-tag">Local Only</span>
    </div>
  </div>
</div>

> **Golden Rule:** 다른 사람이 그 브랜치를 받아 쓰고 있다면 이미 원격 저장소에 push 한 커밋은 rebase 하지 않습니다. rebase 는 커밋을 새 해시로 다시 만들므로 그 커밋을 이미 가진 다른 팀원의 히스토리와 충돌합니다.

### 상황별 선택

어느 쪽을 쓸지는 아래 표처럼 상황마다 정합니다.

| 상황 | 권장 | 이유 |
|------|------|------|
| main에 feature 브랜치 통합 (PR) | `merge` | 히스토리 보존, 롤백 쉬움 |
| feature 브랜치에 main 최신 반영 | `rebase` | 깔끔한 히스토리, PR diff 명확 |
| 로컬 커밋 정리 (push 전) | `rebase -i` | squash, reword로 커밋 정리 |
| 팀 규칙이 없을 때 | `merge` | 더 안전한 기본값 |

표의 `rebase -i` 는 rebase 를 대화형(interactive)으로 실행해 커밋마다 처리 방법을 고르는 방식입니다. squash 는 여러 커밋을 하나로 합치고 reword 는 커밋 메시지만 고칩니다. 롤백은 바꾼 내용을 이전 상태로 되돌리는 작업입니다.

---

## 8. git push — Local에서 Remote로

**`git push` 는 Local Repository 의 커밋을 Remote Repository 로 올리는데, 원격에 내가 안 가진 커밋이 있으면 Git 이 거절하므로 받고(pull) 합친 뒤 올리는(push) 순서를 지킵니다.**

push 는 대개 잘 되지만 어느 날 아래처럼 거절당할 때가 있습니다.

```
Updates were rejected because the remote contains work that you do not have locally.
```

찍힌 문장 「the remote contains work that you do not have locally」는 원격에 내 Local Repository 에 없는 작업이 있다는 뜻입니다. **Git 은 안전 때문에 거절합니다.** 내가 커밋을 만드는 동안 다른 사람도 커밋을 올렸는데 내 것을 그대로 올리면 상대의 커밋이 히스토리에서 밀려나므로, Git 은 push 를 막고 「먼저 받아서 합쳐라」라고 알려 줍니다.

그래서 **받고(pull) → 합치고 → 올리는(push)** 순서가 정해집니다. `git pull` 은 원격에서 가져오는 fetch 와 내 것과 합치는 merge 또는 rebase 를 한 번에 실행하므로 앞의 두 단계를 명령 하나로 끝냅니다.

합치는 단계에서는 **merge 와 rebase 가운데 하나**를 고릅니다. merge 는 「합쳤다」는 커밋을 하나 남기고 rebase 는 내 커밋을 상대 커밋 위로 옮겨 붙여 히스토리를 한 줄로 만듭니다. 혼자 쓰는 브랜치라면 rebase 가 히스토리를 깔끔하게 유지해 주지만 이미 push 해서 남이 받아 쓰는 커밋을 rebase 하면 커밋 해시가 바뀌어 남의 작업 기준이 흔들리므로 위험합니다.

**`--force` 로 밀어 버리는 일은 절대 하지 않습니다.** 거절을 힘으로 뚫으면 남의 커밋이 정말 사라지므로, 꼭 필요하면 내가 아는 원격의 상태와 지금 원격이 다를 때 멈춰 주는 `--force-with-lease` 를 씁니다.

아래 그림은 push 의 3가지 경우입니다. Case 2 의 rejected (fetch first) 는 원격에 내가 아직 받아 오지 않은 커밋이 있다는 뜻이라, `git pull --rebase origin main` 으로 원격의 커밋을 받고 내 커밋을 그 위로 옮긴 뒤 다시 push 하면 성공합니다. Case 3 의 `--force-with-lease` 는 원격을 강제로 덮어씁니다.

```mermaid
sequenceDiagram
    participant L as Local Repo
    participant R as Remote Repo

    rect rgba(75, 192, 192, 0.1)
    Note over L,R: Case 1: 정상 Push
    L->>R: git push
    R-->>L: 성공
    end

    rect rgba(255, 159, 64, 0.1)
    Note over L,R: Case 2: Rejected (Remote가 앞서 있음)
    L->>R: git push
    R-->>L: rejected (fetch first)
    Note over L: git pull --rebase 로 동기화
    L->>L: git pull --rebase origin main
    L->>R: git push
    R-->>L: 성공
    end

    rect rgba(255, 99, 132, 0.1)
    Note over L,R: Case 3: Force Push (주의!)
    L->>R: git push --force-with-lease
    R-->>L: 강제 덮어쓰기
    end
```

### push 명령어 비교

표의 upstream 은 지금 브랜치가 기본으로 push 하고 pull 하는 원격 브랜치이며 처음 push 할 때 `-u` 로 정해 둡니다.

| 명령 | 동작 | 안전성 |
|------|------|--------|
| `git push` | 현재 브랜치를 upstream으로 push | 안전 |
| `git push -u origin feature/x` | upstream 설정 + push | 안전 (최초 push 시) |
| `git push --force-with-lease` | 강제 push (다른 사람 커밋 확인) | 보통 |
| `git push --force` | 강제 push (확인 없이 덮어쓰기) | 위험 |

> **항상 `--force-with-lease` 를 씁니다.** `--force` 는 다른 팀원이 push 한 커밋까지 확인 없이 덮어쓰는 반면 `--force-with-lease` 는 내가 마지막으로 fetch 한 뒤에 다른 사람이 push 했다면 push 를 거부합니다.

---

## 9. Conflict 해결 — 충돌 마커와 해결 순서

**merge 나 rebase 도중 양쪽 브랜치가 같은 파일의 같은 부분을 고쳤으면 Git 이 자동으로 합칠 수 없어 충돌(conflict)이 나는데, 그때는 충돌한 자리를 직접 고친 뒤 `git add` 와 `git commit`(rebase 중이면 `git rebase --continue`)으로 마무리합니다.**

충돌은 피할 수 없으므로 푸는 순서를 미리 익혀 둡니다. 아래 순서도에서 내 코드 유지, 상대 코드 수용, 둘 다 합치기는 모두 `git add` 를 거쳐 마무리됩니다. 포기하고 원복할 때만 merge 중이면 `git merge --abort`, rebase 중이면 `git rebase --abort` 로 끝납니다.

```mermaid
flowchart TD
    A["git merge / git rebase / git pull"] --> B{"충돌 발생?"}
    B -->|"No"| C["자동 merge 완료"]
    B -->|"Yes"| D["CONFLICT 상태 진입"]
    D --> E["git status로 충돌 파일 확인"]
    E --> F["에디터에서 충돌 마커 확인"]
    F --> G{"해결 방법 선택"}
    G -->|"내 코드 유지"| H["상대 코드 삭제"]
    G -->|"상대 코드 수용"| I["내 코드 삭제"]
    G -->|"둘 다 합치기"| J["수동 편집"]
    G -->|"포기하고 원복"| K["git merge --abort / git rebase --abort"]
    H --> L["git add 충돌파일"]
    I --> L
    J --> L
    L --> M["git commit (merge 시)<br/>git rebase --continue (rebase 시)"]
    M --> N["충돌 해결 완료"]

    style C stroke:#5b7d6a
    style D stroke:#b0442c
    style N stroke:#5b7d6a
    style K stroke:#8f6231
```

### 충돌 마커 읽는 법

충돌이 난 파일을 열면 Git 이 양쪽 코드를 아래처럼 충돌 마커(`<<<<<<<`, `=======`, `>>>>>>>` 줄)로 나눠 적어 둡니다.

```text
<<<<<<< HEAD (현재 브랜치 — 내 코드)
learning_rate = 0.001
=======
learning_rate = 0.01
>>>>>>> feature/experiment (들어오는 브랜치 — 상대 코드)
```

`<<<<<<< HEAD` 와 `=======` 사이는 HEAD 쪽, 곧 merge 중이면 지금 있는 브랜치의 내 코드 `learning_rate = 0.001` 입니다. `=======` 와 `>>>>>>> feature/experiment` 사이는 들어오는 브랜치 `feature/experiment` 의 상대 코드 `learning_rate = 0.01` 입니다. rebase 중에는 Git 이 `main` 의 끝에서 출발해 내 커밋을 하나씩 다시 적용하므로 HEAD 쪽이 `main`, 아래쪽이 내 커밋입니다. 두 값을 참고해 0.005 로 정했다면 마커 3줄과 두 값 줄을 지우고 그 자리에 아래 한 줄을 씁니다.

```python
# 하는 일: 두 브랜치가 다르게 고친 learning_rate 를 둘 다 참고해 0.005 로 정한, 충돌을 푼 뒤의 줄이다.
learning_rate = 0.005  # 둘 다 참고하여 결정
```

그다음 `git add` 로 해결한 파일을 스테이징한 뒤 merge 중이면 `git commit` 으로, rebase 중이면 `git rebase --continue` 로 마무리합니다.

> **Tip:** VS Code, IntelliJ 같은 대부분의 에디터는 충돌 마커를 알아보고 「Accept Current / Accept Incoming / Accept Both」(VS Code 기준) 버튼을 띄웁니다. Current 는 HEAD 쪽 코드를, Incoming 은 들어오는 브랜치 쪽 코드를 받아들이고 Both 는 둘 다 남깁니다.

---

## 10. 자주 쓰는 보조 명령어 모음

**보조 명령은 과거를 보는 명령, 되돌리는 명령, 사고 뒤에 찾는 명령의 세 부류로 나뉩니다. 다 외울 필요 없이 어떤 상황에서 무엇을 찾아봐야 하는지만 알아 두면 됩니다.**

이 절의 명령은 몰라도 일은 되지만 알면 훨씬 편합니다.

**보는 명령**(`log`, `show`, `blame`)은 과거를 읽는 명령으로, 「이 줄을 누가 왜 이렇게 바꿨지?」가 궁금할 때 씁니다. `git log` 는 커밋 히스토리를, `git show` 는 커밋 하나의 내용을, `git blame` 은 파일의 줄마다 그 줄을 마지막으로 바꾼 커밋을 보여 줍니다. 특히 `git blame` 은 남을 탓하려는 명령이 아니라 그 커밋 메시지를 읽어 **당시의 의도**를 알아내려고 씁니다.

**되돌리는 명령**(`reset`, `revert`, `restore`)은 가장 조심해서 써야 합니다. 3개가 비슷해 보여도 되돌리는 대상이 달라서 `restore` 는 파일 내용을, `reset` 은 브랜치 포인터를 되돌리고 `revert` 는 지정한 커밋을 취소하는 새 커밋을 만듭니다. `reset` 으로 히스토리를 바꾸면 남의 작업 기준이 흔들리므로 **이미 push 한 커밋을 되돌릴 때는 `revert` 만 씁니다.**

사고가 난 뒤에는 **찾는 명령**(`reflog`, `bisect`)을 씁니다. `git reflog` 는 내가 지난 며칠 동안 HEAD 를 어디로 옮겼는지를 모두 기억하므로 잘못 지운 브랜치나 날린 커밋을 되살릴 마지막 수단입니다. `git bisect` 는 어느 커밋부터 망가졌는지를 이분 탐색으로 찾습니다. 이분 탐색은 남은 후보의 가운데 커밋을 확인해 문제가 있는 쪽 절반만 남기기를 되풀이하는 방법입니다. 한 번 확인할 때마다 후보가 절반으로 줄어 커밋 1,000개 가운데 원인 커밋을 찾는 데도 열 번만 확인하면 됩니다.

아래 카드 6장에는 명령마다 대표 사용법과 주의할 점을 적었습니다.

<div class="chart-cards">
  <div class="chart-card">
    <div class="chart-card-header">
      <div class="chart-card-icon blue">L</div>
      <div>
        <div class="chart-card-name">git log</div>
        <div class="chart-card-subtitle">커밋 히스토리 조회</div>
      </div>
    </div>
    <div class="chart-card-body">
      <div class="chart-card-row">
        <span class="chart-card-row-label">기본</span>
        <span class="chart-card-row-value">git log</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">한 줄</span>
        <span class="chart-card-row-value">git log --oneline</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">그래프</span>
        <span class="chart-card-row-value">git log --oneline --graph --all</span>
      </div>
    </div>
    <div class="chart-card-tags">
      <span class="chart-card-tag">조회</span>
    </div>
  </div>
  <div class="chart-card">
    <div class="chart-card-header">
      <div class="chart-card-icon pink">R</div>
      <div>
        <div class="chart-card-name">git reset</div>
        <div class="chart-card-subtitle">커밋 되돌리기</div>
      </div>
    </div>
    <div class="chart-card-body">
      <div class="chart-card-row">
        <span class="chart-card-row-label">--soft</span>
        <span class="chart-card-row-value">commit 취소 (staging 유지)</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">--mixed</span>
        <span class="chart-card-row-value">commit + add 취소 (기본값)</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">--hard</span>
        <span class="chart-card-row-value">모든 변경 삭제 (위험!)</span>
      </div>
    </div>
    <div class="chart-card-tags">
      <span class="chart-card-tag">되돌리기</span>
      <span class="chart-card-tag">주의</span>
    </div>
  </div>
  <div class="chart-card">
    <div class="chart-card-header">
      <div class="chart-card-icon green">V</div>
      <div>
        <div class="chart-card-name">git revert</div>
        <div class="chart-card-subtitle">안전한 되돌리기</div>
      </div>
    </div>
    <div class="chart-card-body">
      <div class="chart-card-row">
        <span class="chart-card-row-label">동작</span>
        <span class="chart-card-row-value">되돌리기 커밋을 새로 생성</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">히스토리</span>
        <span class="chart-card-row-value">원본 커밋 보존 (안전)</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">사용</span>
        <span class="chart-card-row-value">이미 push한 커밋 되돌릴 때</span>
      </div>
    </div>
    <div class="chart-card-tags">
      <span class="chart-card-tag">안전</span>
      <span class="chart-card-tag">push 후</span>
    </div>
  </div>
  <div class="chart-card">
    <div class="chart-card-header">
      <div class="chart-card-icon orange">C</div>
      <div>
        <div class="chart-card-name">git cherry-pick</div>
        <div class="chart-card-subtitle">특정 커밋만 가져오기</div>
      </div>
    </div>
    <div class="chart-card-body">
      <div class="chart-card-row">
        <span class="chart-card-row-label">동작</span>
        <span class="chart-card-row-value">다른 브랜치의 커밋을 복사</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">사용</span>
        <span class="chart-card-row-value">git cherry-pick &lt;hash&gt;</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">주의</span>
        <span class="chart-card-row-value">새 해시 생성 (복사본)</span>
      </div>
    </div>
    <div class="chart-card-tags">
      <span class="chart-card-tag">선택적</span>
    </div>
  </div>
  <div class="chart-card">
    <div class="chart-card-header">
      <div class="chart-card-icon yellow">T</div>
      <div>
        <div class="chart-card-name">git tag</div>
        <div class="chart-card-subtitle">릴리스 표시</div>
      </div>
    </div>
    <div class="chart-card-body">
      <div class="chart-card-row">
        <span class="chart-card-row-label">lightweight</span>
        <span class="chart-card-row-value">git tag v1.0.0</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">annotated</span>
        <span class="chart-card-row-value">git tag -a v1.0.0 -m "msg"</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">push</span>
        <span class="chart-card-row-value">git push origin --tags</span>
      </div>
    </div>
    <div class="chart-card-tags">
      <span class="chart-card-tag">릴리스</span>
    </div>
  </div>
  <div class="chart-card">
    <div class="chart-card-header">
      <div class="chart-card-icon green">S</div>
      <div>
        <div class="chart-card-name">git reflog</div>
        <div class="chart-card-subtitle">Git의 안전망</div>
      </div>
    </div>
    <div class="chart-card-body">
      <div class="chart-card-row">
        <span class="chart-card-row-label">동작</span>
        <span class="chart-card-row-value">HEAD 이동 기록 전체 조회</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">사용</span>
        <span class="chart-card-row-value">실수로 삭제한 커밋 복구</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">복구</span>
        <span class="chart-card-row-value">git reset --hard HEAD@{n}</span>
      </div>
    </div>
    <div class="chart-card-tags">
      <span class="chart-card-tag">복구</span>
      <span class="chart-card-tag">안전망</span>
    </div>
  </div>
</div>

카드의 `git cherry-pick` 은 다른 브랜치의 커밋 하나를 지금 브랜치로 복사해 오는 명령이라 복사본은 새 해시를 받습니다. `git tag` 는 릴리스한 커밋에 `v1.0.0` 같은 이름을 붙여 두는 명령으로, lightweight 태그는 이름만 붙이고 annotated 태그는 `-m` 의 메시지까지 함께 남깁니다.

### git reset 모드 상세 비교

`git reset` 은 브랜치 포인터를 지정한 커밋으로 옮기는데, 모드에 따라 Staging Area 와 Working Directory 까지 되돌리는지가 다릅니다.

| 모드 | Staging Area | Working Directory | 사용 시점 |
|------|-------------|-------------------|----------|
| `--soft` | 유지 | 유지 | commit 메시지만 수정하고 싶을 때 |
| `--mixed` (기본값) | 초기화 | 유지 | add까지 취소하고 다시 선별할 때 |
| `--hard` | 초기화 | 초기화 | 모든 변경을 완전히 버릴 때 (위험!) |

예를 들어 `git reset --soft HEAD~1` 은 마지막 커밋만 취소하고 Staging Area 와 Working Directory 는 그대로 두므로 담아 둔 변경으로 커밋을 다시 만들 수 있습니다. 반면 `--hard` 는 둘 다 초기화해 커밋하지 않은 변경까지 버립니다.

> **`reset --hard` 를 쓰기 전에는 항상 `git stash` 로 백업합니다.** `git reflog` 는 HEAD 가 옮겨 다닌 기록만 남기므로 커밋하지 않은 변경은 `git reflog` 로도 되살릴 수 없습니다.

---

## 11. 실무 브랜치 전략 — Git Flow vs GitHub Flow vs Trunk-Based

**세 브랜치 전략은 배포를 얼마나 자주 하느냐로 고르며 배포가 한 달에 1~2번이면 Git Flow, 주 단위면 GitHub Flow, 하루 여러 번이면 Trunk-Based 가 자연스럽습니다.**

브랜치 전략은 팀이 어떤 브랜치를 언제 만들고 어디로 합칠지 정해 둔 규칙입니다. 맞는 전략은 팀의 규모와 배포(deploy, 새 코드를 실제 서비스에 내보내는 작업) 주기에 따라 다르지만 세 전략을 나누는 기준은 **「배포를 얼마나 자주 하나」** 하나입니다.

배포가 월 1회나 분기 1회처럼 드물면 배포 자체가 행사가 됩니다. 릴리스를 준비하는 기간이 필요하고 그 기간에도 다음 개발은 계속돼야 하므로 다음 개발을 모으는 `develop`, 릴리스를 준비하는 `release`, 긴급 수정을 하는 `hotfix` 같은 브랜치가 따로 생기는데, 이 방식이 **Git Flow** 입니다. 브랜치가 많아 복잡하지만 **드문 배포라는 상황이 그 복잡함을 요구하므로** 단점이 아닙니다.

배포가 주 단위로 잦으면 반대로 릴리스 브랜치를 만들 틈이 없어서 `main` 에서 브랜치를 만들어 리뷰받고 합친 뒤 바로 배포하는데, 이렇게 하는 방식을 **GitHub Flow** 라고 부릅니다. 브랜치가 며칠 이상 살아 있으면 충돌이 커지므로 작게 쪼개 자주 합치는 것을 전제로 합니다.

**Trunk-Based** 는 여기서 한 걸음 더 나아가 브랜치를 거의 만들지 않고 모두가 함께 쓰는 줄기(trunk)인 `main` 에 바로 넣습니다. 그러면 미완성 기능도 배포되므로 그 기능을 코드로 켜고 끄는 스위치인 **기능 플래그(feature flag)** 로 숨깁니다. 이렇게 하면 코드를 내보내는 배포와 사용자에게 기능을 여는 공개가 분리됩니다.

**고를 때 헷갈리면** 우리 팀이 한 달에 배포를 몇 번 하는지부터 세어 보고 이 절 첫 줄의 기준에 맞춥니다. 반대로 배포가 월 1회인 팀이 Trunk-Based 를 쓰면 기능 플래그가 쌓여 코드가 스위치 덩어리가 됩니다.

### Git Flow — 정기 릴리스 조직

아래 그림은 Git Flow 에서 기능 하나가 릴리스되기까지의 흐름입니다. `feature/auth` 는 `develop` 에 합쳐지고 `develop` 에서 만든 `release/1.0` 은 버전 번호를 올리고(bump version) QA(배포 전 품질 검사)에서 나온 문제를 고친 뒤 `main` 에 합쳐져 `v1.0` 태그를 받습니다. `release/1.0` 은 `develop` 에도 다시 합쳐져 QA 에서 고친 내용이 다음 개발로 이어집니다.

```mermaid
gitGraph
    commit id: "init"
    branch develop
    commit id: "dev setup"
    branch feature/auth
    commit id: "auth logic"
    commit id: "auth test"
    checkout develop
    merge feature/auth id: "merge auth"
    branch release/1.0
    commit id: "bump version"
    commit id: "QA fix"
    checkout main
    merge release/1.0 id: "v1.0" tag: "v1.0"
    checkout develop
    merge release/1.0 id: "sync dev"
```

아래 카드 3장은 전략마다 쓰는 브랜치, 배포 주기, 맞는 팀을 비교합니다. GitHub Flow 카드의 CI/CD 는 코드를 합칠 때마다 빌드, 테스트, 배포를 자동으로 실행하는 체계입니다.

<div class="chart-cards">
  <div class="chart-card">
    <div class="chart-card-header">
      <div class="chart-card-icon orange">G</div>
      <div>
        <div class="chart-card-name">Git Flow</div>
        <div class="chart-card-subtitle">정기 릴리스</div>
      </div>
    </div>
    <div class="chart-card-body">
      <div class="chart-card-row">
        <span class="chart-card-row-label">브랜치</span>
        <span class="chart-card-row-value">main, develop, feature, release, hotfix</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">배포 주기</span>
        <span class="chart-card-row-value">월 단위 정기 릴리스</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">적합한 팀</span>
        <span class="chart-card-row-value">대규모, QA 프로세스 존재</span>
      </div>
    </div>
    <div class="chart-card-tags">
      <span class="chart-card-tag">복잡</span>
      <span class="chart-card-tag">엄격</span>
    </div>
  </div>
  <div class="chart-card">
    <div class="chart-card-header">
      <div class="chart-card-icon blue">H</div>
      <div>
        <div class="chart-card-name">GitHub Flow</div>
        <div class="chart-card-subtitle">PR 기반 배포</div>
      </div>
    </div>
    <div class="chart-card-body">
      <div class="chart-card-row">
        <span class="chart-card-row-label">브랜치</span>
        <span class="chart-card-row-value">main + feature 브랜치만</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">배포 주기</span>
        <span class="chart-card-row-value">PR merge 시 자동 배포</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">적합한 팀</span>
        <span class="chart-card-row-value">CI/CD 갖춘 중소 규모 팀</span>
      </div>
    </div>
    <div class="chart-card-tags">
      <span class="chart-card-tag">간단</span>
      <span class="chart-card-tag">CI/CD</span>
    </div>
  </div>
  <div class="chart-card">
    <div class="chart-card-header">
      <div class="chart-card-icon green">T</div>
      <div>
        <div class="chart-card-name">Trunk-Based</div>
        <div class="chart-card-subtitle">빈번한 통합</div>
      </div>
    </div>
    <div class="chart-card-body">
      <div class="chart-card-row">
        <span class="chart-card-row-label">브랜치</span>
        <span class="chart-card-row-value">main + 단명 브랜치 (1-2일)</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">배포 주기</span>
        <span class="chart-card-row-value">하루 여러 번</span>
      </div>
      <div class="chart-card-row">
        <span class="chart-card-row-label">적합한 팀</span>
        <span class="chart-card-row-value">소규모, Feature Flag 사용</span>
      </div>
    </div>
    <div class="chart-card-tags">
      <span class="chart-card-tag">최소</span>
      <span class="chart-card-tag">Feature Flag</span>
    </div>
  </div>
</div>

> **현실적인 선택:** 중소 규모 팀에는 대부분 **GitHub Flow** 가 맞습니다. Git Flow 는 모바일 앱처럼 릴리스 관리가 복잡한 경우에, Trunk-Based 는 Google 이나 Netflix 처럼 고도의 자동화가 갖춰진 환경에 맞습니다.

---

## 12. 실무 워크플로우 치트시트 — 상황별 명령어 시퀀스

**Git 은 명령이 많아서가 아니라 상황마다 명령의 조합과 순서가 달라서 어려우므로, 이 절에는 명령을 상황별 순서로 모았습니다. 외우는 표가 아니라 필요할 때 펼쳐 보는 표입니다.**

`git pull` 을 언제 하는지, `rebase` 를 어느 시점에 넣는지는 명령 설명만 읽어서는 잡히지 않습니다. 그래서 아래 흐름은 명령별이 아니라 아침에 일을 시작할 때, 작업 중에 긴급 핫픽스를 요청받을 때, PR 전에 브랜치를 정리할 때, 사고를 되돌릴 때처럼 **상황별로** 묶었습니다. 흐름마다 한 번씩 따라 해 보면 순서가 손에 남습니다. 처음에는 그대로 베껴 쓰기를 권합니다. **왜 그 순서인지는 몇 번 해 본 뒤에 이해하는 편이 빠릅니다.** `Remote → Local Repo` 처럼 화살표가 있는 배지는 그 단계에서 데이터가 어느 공간에서 어느 공간으로 옮겨 가는지를 보여 줍니다.

### Workflow A: 아침의 코드 동기화와 작업 시작

원격의 최신 코드를 받은 뒤 작업 브랜치를 만들어 커밋하고 push 하기까지 5단계입니다.

<div class="chart-steps">
  <div style="font-size:0.85rem; font-weight:700; color:var(--text-primary); margin-bottom:12px;">Daily Workflow: 코드 받기 → 작업 → Push</div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot green">1</div>
      <div class="chart-step-line"></div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git fetch origin</div>
      <div class="chart-step-desc">Remote 변경 사항 확인. Working Directory는 아직 변경 없음.</div>
      <span class="chart-step-badge green">Remote → Local Repo</span>
    </div>
  </div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot green">2</div>
      <div class="chart-step-line"></div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git pull --rebase origin main</div>
      <div class="chart-step-desc">최신 코드를 받으면서 로컬 커밋을 그 위에 재배치.</div>
      <span class="chart-step-badge green">Remote → Working Dir</span>
    </div>
  </div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot orange">3</div>
      <div class="chart-step-line"></div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git checkout -b feature/my-task</div>
      <div class="chart-step-desc">작업용 브랜치를 생성하고 이동.</div>
      <span class="chart-step-badge orange">브랜치 생성</span>
    </div>
  </div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot yellow">4</div>
      <div class="chart-step-line"></div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">코드 작성 → git add -p → git commit</div>
      <div class="chart-step-desc">의미 있는 단위로 커밋. -p 옵션으로 변경을 선별.</div>
      <span class="chart-step-badge yellow">Working Dir → Local Repo</span>
    </div>
  </div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot pink">5</div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git push -u origin feature/my-task</div>
      <div class="chart-step-desc">Remote에 push하고 PR 생성 준비.</div>
      <span class="chart-step-badge pink">Local Repo → Remote</span>
    </div>
  </div>
</div>

### Workflow B: 작업 중 긴급 핫픽스 요청

작업하다가 운영 중인 서비스의 버그를 급히 고치는 핫픽스(hotfix)를 요청받으면, 하던 변경을 4절의 stash 로 임시 저장해 두고 `main` 에서 핫픽스 브랜치를 만들어 고친 뒤 원래 브랜치로 돌아와 변경을 복원합니다.

<div class="chart-steps">
  <div style="font-size:0.85rem; font-weight:700; color:var(--text-primary); margin-bottom:12px;">Hotfix Workflow: 현재 작업 보존 → 긴급 수정 → 복원</div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot green">1</div>
      <div class="chart-step-line"></div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git stash -u</div>
      <div class="chart-step-desc">현재 변경 임시 저장 (untracked 포함).</div>
      <span class="chart-step-badge green">Working Dir → Stash</span>
    </div>
  </div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot orange">2</div>
      <div class="chart-step-line"></div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git checkout main && git pull</div>
      <div class="chart-step-desc">main으로 이동하고 최신 코드 받기.</div>
      <span class="chart-step-badge orange">Remote → Working Dir</span>
    </div>
  </div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot orange">3</div>
      <div class="chart-step-line"></div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git checkout -b hotfix/urgent-fix</div>
      <div class="chart-step-desc">핫픽스 브랜치 생성.</div>
      <span class="chart-step-badge orange">브랜치 생성</span>
    </div>
  </div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot yellow">4</div>
      <div class="chart-step-line"></div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">수정 → git commit → git push -u origin hotfix/urgent-fix</div>
      <div class="chart-step-desc">버그 수정하고 commit, push. PR 생성.</div>
      <span class="chart-step-badge yellow">Working Dir → Remote</span>
    </div>
  </div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot pink">5</div>
      <div class="chart-step-line"></div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git checkout feature/my-task</div>
      <div class="chart-step-desc">원래 작업 브랜치로 복귀.</div>
      <span class="chart-step-badge pink">브랜치 이동</span>
    </div>
  </div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot blue">6</div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git stash pop</div>
      <div class="chart-step-desc">임시 저장한 변경 복원. 원래 작업 이어서 진행.</div>
      <span class="chart-step-badge blue">Stash → Working Dir</span>
    </div>
  </div>
</div>

### Workflow C: PR 전 브랜치 정리

PR 을 올리기 전에는 `main` 의 최신 커밋 위로 내 커밋을 재배치하는데, rebase 로 히스토리가 바뀌므로 마지막 push 는 반드시 `--force-with-lease` 로 합니다.

<div class="chart-steps">
  <div style="font-size:0.85rem; font-weight:700; color:var(--text-primary); margin-bottom:12px;">PR 준비: main 최신 반영 → 히스토리 정리 → Push</div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot green">1</div>
      <div class="chart-step-line"></div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git fetch origin</div>
      <div class="chart-step-desc">Remote의 최신 상태 가져오기.</div>
      <span class="chart-step-badge green">Remote → Local Repo</span>
    </div>
  </div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot orange">2</div>
      <div class="chart-step-line"></div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git rebase origin/main</div>
      <div class="chart-step-desc">main의 최신 커밋 위에 내 커밋을 재배치. 충돌 발생 시 해결.</div>
      <span class="chart-step-badge orange">Local Repo 히스토리 재배치</span>
    </div>
  </div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot pink">3</div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git push --force-with-lease</div>
      <div class="chart-step-desc">rebase로 변경된 히스토리를 Remote에 반영. 반드시 --force-with-lease 사용.</div>
      <span class="chart-step-badge pink">Local Repo → Remote (강제)</span>
    </div>
  </div>
</div>

### Workflow D: 실수로 main에 직접 commit한 경우

`main` 에 실수로 커밋했다면 그 커밋을 가리키는 브랜치 `feature/rescue` 를 먼저 만들어 둡니다. 그러면 `main` 을 원격 상태로 되돌려도 실수 커밋은 `feature/rescue` 에 남아 있어 거기서 작업을 이어 갈 수 있습니다.

<div class="chart-steps">
  <div style="font-size:0.85rem; font-weight:700; color:var(--text-primary); margin-bottom:12px;">실수 복구: main 커밋을 새 브랜치로 이전</div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot pink">1</div>
      <div class="chart-step-line"></div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git log --oneline</div>
      <div class="chart-step-desc">실수로 main에 들어간 커밋을 확인.</div>
      <span class="chart-step-badge pink">상황 파악</span>
    </div>
  </div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot orange">2</div>
      <div class="chart-step-line"></div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git branch feature/rescue</div>
      <div class="chart-step-desc">현재 위치에서 새 브랜치 생성. 커밋은 이 브랜치에 남음.</div>
      <span class="chart-step-badge orange">브랜치 생성 (커밋 보존)</span>
    </div>
  </div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot yellow">3</div>
      <div class="chart-step-line"></div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git checkout main</div>
      <div class="chart-step-desc">main에 있는지 확인. 2단계의 git branch는 이동하지 않으므로 Already on 'main'이 출력됨.</div>
      <span class="chart-step-badge yellow">위치 확인</span>
    </div>
  </div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot yellow">4</div>
      <div class="chart-step-line"></div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git reset --hard origin/main</div>
      <div class="chart-step-desc">main을 Remote 상태로 원복. 실수 커밋은 feature/rescue에만 남음.</div>
      <span class="chart-step-badge yellow">main 원복</span>
    </div>
  </div>
  <div class="chart-step">
    <div class="chart-step-indicator">
      <div class="chart-step-dot green">5</div>
    </div>
    <div class="chart-step-content">
      <div class="chart-step-title">git checkout feature/rescue</div>
      <div class="chart-step-desc">구출한 브랜치에서 작업 이어가기.</div>
      <span class="chart-step-badge green">정상 워크플로우 복귀</span>
    </div>
  </div>
</div>

### 종합 치트시트

마지막 표에는 이 글에 나온 명령을 상황마다 한 줄로 모았습니다.

| 상황 | 명령어 시퀀스 |
|------|-------------|
| 최신 코드 받기 | `git fetch && git pull --rebase` |
| 새 기능 시작 | `git checkout -b feature/x` |
| 작업 임시 저장 | `git stash -u` |
| 변경 확인 | `git diff --staged` |
| 커밋 메시지 수정 | `git commit --amend` (push 전만!) |
| 마지막 커밋 취소 | `git reset --soft HEAD~1` |
| push한 커밋 되돌리기 | `git revert <hash>` |
| 브랜치에 main 최신 반영 | `git fetch && git rebase origin/main` |
| PR 준비 push | `git push -u origin feature/x` |
| 삭제한 커밋 복구 | `git reflog` → `git reset --hard HEAD@{n}` |
| 특정 커밋만 가져오기 | `git cherry-pick <hash>` |
| 릴리스 태그 | `git tag -a v1.0.0 -m "msg" && git push --tags` |
