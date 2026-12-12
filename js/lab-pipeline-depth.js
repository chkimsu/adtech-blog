(function () {
  "use strict";
  if (window.__depthLoaded) return;
  window.__depthLoaded = true;

  // 깊이 네 단계. 숫자가 클수록 깊다. 「선」은 실무에서 혼자 할 수 있어야 하는 마지막 단계다
  const LEVELS = [
    { n: 1, name: "이해", what: "그 기술이 무엇인지 설명하고 화면과 로그를 읽어 해석합니다" },
    { n: 2, name: "수정", what: "설정 파일과 코드를 혼자 만들고 고칩니다" },
    { n: 3, name: "수치 산정", what: "코어 수, replica 수, 파티션 수, 용량 같은 숫자를 계산해 정합니다" },
    { n: 4, name: "내부 튜닝", what: "그 기술의 전담 팀처럼 내부 구조와 커널, 네트워크 층까지 튜닝하는 단계로, ML 엔지니어에게는 모델 학습과 평가가 여기에 해당합니다" },
  ];

  const GROUPS = [
    { id: "g-serve", name: "API와 서빙", items: ["api", "latency", "monitor", "auth"] },
    { id: "g-flow", name: "데이터 흐름", items: ["kafka", "flink", "kv", "processing"] },
    { id: "g-batch", name: "배치와 모델", items: ["pipeline", "model", "packaging"] },
    { id: "g-plat", name: "플랫폼과 배포", items: ["container", "platform"] },
  ];

  // 기술마다 — 선, 한 줄, 세 목록(여기까지는 혼자 / 알면 좋다 / 몰라도 된다), 왜, 선이 움직이는 때, 랩의 자리
  const TECH = {
    api: {
      name: "API 설계와 서빙", sub: "FastAPI", line: 3,
      one: "엔드포인트와 스키마를 설계하고 워커 수, 코어 수, replica 수, 메모리를 계산해 정하며 p99를 책임집니다",
      must: [
        "엔드포인트와 요청, 응답 스키마를 정하고 문서로 남깁니다.",
        "타임아웃, 폴백, 재시도를 넣고 그중 타임아웃 값은 하위 호출의 p99를 보고 평소 호출이 끊기지 않게 정합니다.",
        "p50, p99와 초당 요청 수를 읽고 워커 수 × 코어 수, replica 수, 메모리를 계산해 정합니다.",
        "요청 파싱이나 직렬화(JSON 만들기) 비용을 측정해 줄입니다.",
      ],
      good: ["이벤트 루프와 GIL이 지연을 늘리는 경우", "커넥션 풀 크기와 연결 재사용(keep-alive)", "워밍업과 안전한 종료(graceful shutdown)"],
      skip: ["커널 네트워크 파라미터 튜닝", "로드밸런서와 게이트웨이 튜닝", "웹 프레임워크 내부 구현"],
      why: "모델 팀이 서빙을 끝까지 맡는 조직에서는 replica 수와 Pod의 CPU, 메모리를 직접 정하고 p99를 책임지는데, Grafana에서 p99를 읽는 데서 그치면 장애 때 「서버를 몇 개 더 띄울지」를 숫자로 말할 수 없으므로 수치 산정까지 해야 합니다.",
      moves: "플랫폼 팀이나 서빙 팀이 모델 API 운영을 맡는 곳이면 2로 내려갑니다.",
      where: [["lab-pipeline-contract.html#sec-features", "모델 API 스펙"], ["lab-pipeline-console.html#sec-console", "API 테스트"], ["lab-pipeline-latency.html#sec-latency", "응답 지연 분석"]],
    },
    latency: {
      name: "지연, 타임아웃, 폴백", sub: "p99, 브레이커, 리틀의 법칙", line: 3,
      one: "응답 시간을 CPU 시간과 대기 시간으로 나눠 느린 곳을 찾고 타임아웃 값과 필요한 워커 수를 계산합니다",
      must: [
        "응답 시간을 CPU 시간과 대기 시간으로 나눠 어느 구간이 느린지 찾습니다.",
        "타임아웃 값을 하위 호출의 p99에서 정하고 시간을 넘기면 대신 줄 폴백을 넣습니다.",
        "뒤 서비스가 연속 실패하면 호출을 끊는 서킷 브레이커의 열림, 닫힘 조건과 복구 순서를 정합니다.",
        "리틀의 법칙(동시 요청 수 = 초당 요청 수 × 평균 응답 시간)으로 필요한 워커 수를 계산합니다.",
      ],
      good: ["꼬리 지연(p999)이 평균과 다르게 움직이는 이유", "재시도가 폭주하는 조건과 재시도 간격에 무작위 값을 더하는 지터(jitter)", "벌크헤드와 요청 합치기"],
      skip: ["커널 스케줄러와 NUMA", "네트워크 스택 내부", "로드밸런서 알고리즘"],
      why: "모델 팀이 서빙을 맡으면 장애 대응도 모델 팀의 일인데, 장애가 나면 지표를 읽는 데서 그치지 않고 「타임아웃을 몇 ms로, replica를 몇 개로」를 숫자로 말해야 하므로 선이 수치 산정에 있습니다.",
      moves: "서빙 팀이 따로 있으면 2로 내려가며 그때는 읽고 고칠 수 있으면 됩니다.",
      where: [["lab-pipeline-latency.html#sec-latency", "응답 지연 분석"], ["lab-pipeline-monitor.html#sec-monitor", "모니터링과 장애"]],
    },
    monitor: {
      name: "모니터링", sub: "Prometheus, Grafana, 알림", line: 2,
      one: "서버 코드에서 지표를 노출하고 대시보드와 알림 규칙을 직접 만듭니다",
      must: [
        "요청 수, 지연 히스토그램, 오류 수를 코드에서 지표로 노출합니다.",
        "대시보드와 알림 규칙을 만들고 알림이 울릴 임계값을 정합니다.",
        "장애 때 지표와 로그를 같이 읽어 원인이 있는 범위를 좁힙니다.",
      ],
      good: ["프로세스가 여럿인 서버에서 지표를 모으는 법", "히스토그램 버킷 경계를 정하는 법", "지표 라벨 값의 종류가 많아질 때(카디널리티)의 비용"],
      skip: ["Prometheus 서버 운영과 장기 저장", "알림 라우팅 인프라", "수집기(exporter) 내부"],
      why: "대시보드는 필요할 때 보고 A/B 테스트를 돌리는 동안에는 매일 확인하는 정도로 씁니다. 대시보드와 알림은 직접 만들지만 Prometheus와 Grafana 서버는 대개 플랫폼이 제공하므로 수정 단계면 충분합니다.",
      moves: "플랫폼이 대시보드까지 만들어 주는 곳이면 1로 내려갑니다.",
      where: [["lab-pipeline-monitor.html#sec-monitor", "모니터링과 장애"]],
    },
    auth: {
      name: "인증과 권한", sub: "JWT, 스코프", line: 1,
      one: "401과 403의 차이를 설명하고 토큰을 헤더에 넣어 호출할 수 있으면 충분합니다",
      must: ["401(누구인지 모름)과 403(누구인지는 알지만 권한이 없음)의 차이를 설명합니다.", "토큰을 헤더에 넣어 호출하고 토큰이 만료되면 새로 받아 다시 호출합니다.", "서비스끼리 쓰는 서비스 토큰과 사용자 토큰을 구분합니다."],
      good: ["엔드포인트에 스코프(토큰에 담긴 권한 목록) 검사를 넣는 법", "토큰 안의 claim을 읽는 법"],
      skip: ["발급 체계와 키 순환", "게이트웨이 정책", "OAuth 흐름의 세부"],
      why: "모델 API는 대개 내부망의 게이트웨이 뒤에 놓여서 인증은 게이트웨이 팀이 맡고, 모델 엔지니어는 호출할 때 막히지 않을 정도로만 알면 되므로 선이 이해 단계에 있습니다.",
      moves: "외부에 직접 여는 API를 맡으면 2로 올라갑니다.",
      where: [["lab-pipeline-console.html#sec-console", "API 테스트"]],
    },
    kafka: {
      name: "Kafka", sub: "메시지 큐", line: 1,
      one: "토픽, 파티션, 오프셋, 컨슈머 그룹, lag를 설명하고 화면에서 읽을 수 있으면 충분합니다",
      must: [
        "토픽, 파티션, 오프셋, 컨슈머 그룹, lag가 무엇인지 설명합니다.",
        "키가 같은 메시지는 늘 같은 파티션으로 가서 그 키 안의 순서가 지켜지는 원리를 설명합니다.",
        "Kafka UI나 명령으로 lag와 메시지 원문을 확인합니다.",
      ],
      good: ["프로듀서와 컨슈머 코드 작성", "커밋 시점에 따라 생기는 중복과 그 처리(멱등성)", "오프셋을 되돌려 다시 읽어 본 경험"],
      skip: ["파티션 수 산정과 복제, ISR", "브로커 운영과 보관 정책 튜닝", "정확히 한 번 전달(exactly-once)의 내부"],
      why: "데이터를 배치로 받는 팀에서는 Kafka를 직접 다룰 일이 드문데, 개념을 알고 화면을 읽을 수 있으면 회의에서 막히지 않으므로 이해 단계면 됩니다.",
      moves: "실시간 피처 적재가 과제로 잡히면 컨슈머를 직접 작성하므로 2로 올라갑니다.",
      where: [["lab-pipeline-trace.html#sec-trace", "이벤트 추적"], ["lab-pipeline-inspect.html#sec-inspect", "저장소 조회"], ["lab-pipeline-experiments.html#sec-exp", "실험"]],
    },
    flink: {
      name: "스트림 처리", sub: "Flink", line: 1,
      one: "배치와 어디가 다른지, 워터마크, 상태, 체크포인트가 무엇인지 설명할 수 있으면 충분합니다",
      must: ["스트림 처리가 배치와 어디가 다른지 설명합니다.", "워터마크, 상태, 체크포인트가 무엇인지 설명합니다.", "늦게 온 데이터를 버리거나 따로 모으는 처리 방식을 압니다."],
      good: ["작은 작업을 PyFlink로 짜 본 경험", "윈도우 종류와 트리거"],
      skip: ["클러스터 운영", "상태 백엔드 튜닝", "정확히 한 번 보장의 구현"],
      why: "스트림 처리는 전담 팀이 운영하는 경우가 많아서, 실시간 적재를 직접 맡기 전까지는 개념을 설명할 수 있으면 됩니다.",
      moves: "실시간 피처 적재가 과제가 되면 2로 올라갑니다.",
      where: [["lab-pipeline-flink.html#sec-flink", "Flink"]],
    },
    kv: {
      name: "키-값 피처 스토어", sub: "Redis. 실무에서는 Aerospike 같은 다른 키-값 저장소", line: 3,
      one: "키 이름 규칙, 자료형, TTL을 정하고 키 수와 값 크기로 용량을, 호출 수로 읽기 TPS를, 서버 수 × 프로세스 수 × 커넥션 풀 크기로 커넥션 수를 계산해 인프라 팀에 요청합니다",
      must: [
        "키 이름 규칙과 자료형(Hash, Set, ZSet, List, String)을 정하고 키에는 모델 버전을 넣어 버전끼리 섞이지 않게 합니다.",
        "「ID마다 최신 하나만」으로 충분한지 먼저 확인한 뒤 TTL(키가 지워지기까지 남은 시간)과 보관 기간을 정합니다.",
        "조회 왕복 횟수를 세어 여러 키를 한 번에 읽는 배치 조회로 줄입니다.",
        "레코드 한 건의 바이트 × 키 수로 저장 용량을 내고 하루 적재량은 따로 계산합니다.",
        "읽는 서비스마다 읽기 TPS를 적은 뒤 합쳐서 피크를 계산하고 쓰기는 배치인지 실시간인지 적습니다.",
        "서버 수 × 프로세스 수 × 커넥션 풀 크기로 저장소에 열릴 연결 수를 계산해 노드당 연결 상한과 비교하는데, 클라이언트가 노드마다 연결을 맺는 저장소라면 이 수가 노드마다 열립니다.",
        "다른 적재 작업 때문에 p99.9가 튀면 내 API의 지연 예산과 비교해 클러스터 분리를 요청합니다.",
      ],
      good: ["조회가 키 하나에 몰리는 핫키가 생기는 조건과 나누는 법", "읽기와 쓰기 경합(HINCRBY와 읽고 고쳐 쓰기)", "배포 전 확인 환경(stage)에서 연결 수와 지연을 측정해 산정을 고치는 일"],
      skip: ["클러스터 운영과 샤딩 내부", "노드당 연결 상한 같은 서버 설정 변경", "장비 교체와 과거 장애 분석"],
      why: "저장소는 인프라 팀에서 받아 쓰더라도 무엇을 얼마나 넣고 얼마나 읽을지는 모델 엔지니어가 숫자로 계산해 요청합니다. 용량과 읽기 TPS, 커넥션 수는 모델 팀이 내고 인프라 팀은 받을 수 있는지와 서버 설정을 답하므로 선이 수치 산정에 있습니다.",
      moves: "플랫폼이 용량과 TPS 산정까지 대신 해 주는 곳이면 키 모양과 TTL만 정하면 되므로 2로 내려갑니다.",
      where: [["lab-pipeline-inspect.html#sec-inspect", "저장소 조회"], ["lab-pipeline-trace.html#sec-trace", "이벤트 추적"]],
    },
    processing: {
      name: "처리 로직", sub: "상태 기계, 멱등성, 순서, 늦게 온 데이터", line: 2,
      one: "같은 이벤트가 두 번 와도 결과가 같게 만들고 순서가 바뀌거나 늦게 온 이벤트를 다루는 규칙을 정합니다",
      must: [
        "같은 이벤트가 두 번 와도 결과가 한 번 온 것과 같게(멱등성) 처리합니다.",
        "순서가 뒤바뀌어 도착한 이벤트를 다루는 규칙을 정합니다.",
        "늦게 온 데이터를 버릴지 고쳐 넣을지 정하고 집계합니다.",
        "처리 규칙을 입력이 같으면 결과도 같은 순수 함수로 짜고 테스트를 붙입니다.",
      ],
      good: ["기다리는 시간(hold)과 늦게 온 이벤트 비율을 데이터로 정하는 법", "상태를 저장할 곳과 장애 뒤 복구하는 방법"],
      skip: ["분산 스트림 엔진의 정확히 한 번 구현"],
      why: "배치든 스트림이든 중복과 순서 문제는 모델 팀이 만든 처리 로직에서 생기므로 그 로직을 직접 짜고 고칠 수 있어야 합니다.",
      moves: "팀이 달라도 거의 움직이지 않습니다.",
      where: [["lab-pipeline-experiments.html#sec-exp", "실험"], ["lab-pipeline-trace.html#sec-trace", "이벤트 추적"]],
    },
    pipeline: {
      name: "데이터 파이프라인과 배치", sub: "SQL, Spark 류, 하루 한 번 작업", line: 3,
      one: "원천 로그에서 레이블과 피처를 만들고 조인 비용과 샘플링 비율을 계산하며 백필을 직접 실행합니다",
      must: [
        "원천 로그에서 레이블과 피처를 SQL로 만듭니다.",
        "조인 비용과 샘플링 비율을 계산하고 point-in-time 조인으로 레이블 시각 전의 값만 붙여 데이터 leakage를 막습니다.",
        "파이프라인 단계를 짜고 실패하면 다시 돌도록 구성합니다.",
        "백필(지난 날짜를 다시 계산해 채우는 작업)을 직접 돌리고 결과를 검증합니다.",
      ],
      good: ["파티션 수와 셔플 비용", "Parquet 파일 크기와 압축", "데이터 권한과 개인정보 검토 절차"],
      skip: ["클러스터 자원 관리자와 스케줄러 내부", "분산 파일 시스템 운영"],
      why: "대용량 로그를 꺼내 가공해 적재하는 ETL과 시간 단위 적재 배치, 백필은 모델 팀이 직접 돌리는 경우가 많고, 모델 팀의 일 가운데 시간을 많이 차지합니다. 행 수가 커지면 조인 비용과 샘플링 비율을 직접 계산해야 하므로 수치 산정까지 갑니다.",
      moves: "데이터 팀이 피처 표를 만들어 주는 곳이면 2로 내려갑니다.",
      where: [["lab-pipeline-batch.html#sec-batch", "배치 파이프라인"], ["lab-pipeline-platform.html#p-map", "ML 플랫폼 구성"]],
    },
    model: {
      name: "모델 학습과 평가", sub: "PyTorch 류", line: 4,
      one: "모델 구조, 손실 함수, 학습률 일정을 바꿔 지표를 올리고 배포 임계값을 정하며 학습이 안 되면 프레임워크 안을 읽어 원인을 찾습니다",
      must: [
        "문제에 맞는 모델 구조를 고르고 학습 코드를 씁니다.",
        "검증 지표와 배포 임계값을 정하고 임계값을 못 넘는 모델은 배포하지 않습니다.",
        "학습 데이터 크기로 필요한 GPU 시간을 추정합니다.",
        "학습과 서빙이 같은 피처 정의를 쓰게 맞춰 학습-서빙 불일치(skew)를 막습니다.",
        "손실 함수, 모델 구조, 학습률 일정을 바꿔 지표를 올립니다.",
        "여러 GPU로 나눠 학습하는 DDP와 bf16 정밀도로 학습 시간을 줄입니다.",
        "시드와 데이터 버전을 고정해 같은 모델을 다시 만들 수 있게(재현성) 합니다.",
        "예측 모델은 확률값 자체를 쓰므로 예측 확률이 실제 비율과 맞는지(보정, calibration)까지 확인합니다.",
        "학습이 안 되면 그래디언트와 프레임워크 안을 읽어 원인을 찾습니다.",
      ],
      good: ["커스텀 CUDA 커널과 torch.compile", "양자화와 증류로 서빙 비용을 줄이는 법"],
      skip: ["프레임워크 자체를 만드는 일", "GPU 드라이버와 하드웨어"],
      why: "모델 학습과 평가는 ML 엔지니어의 본업이라 다른 기술 12개와 달리 멈추는 선 없이 「내부 튜닝」까지 직접 합니다. 재학습을 정기적으로 돌리고 임계값을 못 넘는 모델은 배포하지 않는 규칙도 직접 정합니다.",
      moves: "어느 팀에 가도 ML 엔지니어의 선은 4라서 움직이지 않습니다.",
      where: [["lab-pipeline-training.html#sec-model-image", "모델 학습과 배포"], ["lab-pipeline-contract.html#sec-features", "모델 API 스펙"]],
    },
    packaging: {
      name: "모델 패키징 도구", sub: "BentoML, KServe, Triton 류", line: 1,
      one: "모델을 파일로 저장하고 불러오는 법과 모델 저장소, 버전이 무엇인지 설명할 수 있으면 충분합니다",
      must: ["학습한 모델을 파일로 저장하고 서버에서 불러옵니다.", "모델 저장소와 버전이 무엇인지 설명합니다."],
      good: ["한 도구로 패키징해 띄워 본 경험(이 랩의 BentoML)"],
      skip: ["도구별 세부 기능", "추론 서버 제품의 내부"],
      why: "패키징 도구 없이 FastAPI와 PyTorch로 직접 서빙하는 팀도 있고 도구는 팀마다 다르지만, 저장, 불러오기, 버전의 개념을 알면 새 도구는 하루면 익히므로 이해 단계면 됩니다.",
      moves: "팀이 특정 도구를 표준으로 쓰면 그 도구만 2로 올라갑니다.",
      where: [["lab-pipeline-training.html#sec-model-image", "모델 학습과 배포"]],
    },
    container: {
      name: "컨테이너와 배포", sub: "Docker, compose, 쿠버네티스, Helm", line: 2,
      one: "이미지를 만들고 배포 설정에서 replica, 자원, 헬스 체크, 롤링 방식을 고칠 수 있으면 충분합니다",
      must: [
        "이미지를 만들고 compose로 여러 컨테이너를 함께 띄웁니다.",
        "배포 설정에서 replica, 자원 요청, 헬스 체크, 롤링 방식(Pod를 몇 개씩 차례로 바꾸는 배포)을 고칩니다.",
        "컨테이너 로그와 재시작 원인을 확인합니다.",
      ],
      good: ["지연을 측정해 자원 요청과 한도를 정하는 법", "롤링 중 무중단 조건(워밍업, graceful shutdown)", "Git 저장소의 설정대로 배포되는 GitOps 방식"],
      skip: ["클러스터 네트워크와 스토리지", "노드 운영", "스케줄러 내부"],
      why: "배포 설정은 모델 팀이 고치고 클러스터와 배포 방식은 플랫폼 팀이 정하는 경우가 많으므로 수정 단계가 선입니다.",
      moves: "서빙 replica와 자원을 모델 팀이 정하는 곳이면 자원 계산은 3으로 올라가 API 설계와 서빙의 선과 같아집니다. 이 페이지는 그 자원 계산을 「API 설계와 서빙」(선 3)에서 세므로 이 카드의 선은 배포 설정을 고치는 2에 둡니다.",
      where: [["lab-pipeline-index.html", "개요"], ["lab-pipeline-platform.html#p-map", "ML 플랫폼 구성"]],
    },
    platform: {
      name: "ML 플랫폼", sub: "학습 잡, 파이프라인 도구, GPU 자원", line: 2,
      one: "플랫폼에서 학습 잡과 파이프라인을 만들어 돌리고 실패한 단계를 찾아 다시 돌릴 수 있으면 충분합니다",
      must: ["플랫폼에서 학습 잡과 파이프라인을 만들고 실행합니다.", "실패한 단계를 로그로 찾아 다시 실행합니다.", "CPU, GPU, 메모리 자원을 신청해 씁니다."],
      good: ["GPU 서빙에서 사용률과 지연의 관계", "배치 크기와 워커 수를 정하는 법", "플랫폼 장애 때 대안 경로"],
      skip: ["플랫폼 자체 운영", "스케줄러와 네트워크"],
      why: "파이프라인은 플랫폼 위에 직접 짜고 GPU 서빙 최적화는 팀에 들어가서 겪으며 배우는 일로 보는 경우가 많으므로 수정 단계면 됩니다.",
      moves: "GPU로 서빙하면 사용률, 지연, 배치 크기를 직접 정해야 하므로 3으로 올라갑니다.",
      where: [["lab-pipeline-platform.html#p-map", "ML 플랫폼 구성"]],
    },
  };

  // 페이지마다 보여 줄 기술. 셋까지. 없는 페이지는 상자를 그리지 않는다
  const PAGES = {
    "lab-pipeline-index.html": ["kafka", "kv", "api"],
    "lab-pipeline-trace.html": ["kafka", "kv", "processing"],
    "lab-pipeline-experiments.html": ["processing", "kafka", "kv"],
    "lab-pipeline-inspect.html": ["kafka", "kv"],
    "lab-pipeline-flink.html": ["flink", "processing"],
    "lab-pipeline-batch.html": ["pipeline"],
    "lab-pipeline-features.html": ["pipeline", "kv"],
    "lab-pipeline-training.html": ["model", "packaging"],
    "lab-pipeline-two-tower.html": ["model"],
    "lab-pipeline-serving.html": ["api", "model"],
    "lab-pipeline-contract.html": ["api", "model"],
    "lab-pipeline-console.html": ["api", "auth"],
    "lab-pipeline-latency.html": ["latency", "api"],
    "lab-pipeline-monitor.html": ["monitor", "latency"],
    "lab-pipeline-platform.html": ["platform", "pipeline", "container"],
  };

  const page = (location.pathname.split("/").pop() || "lab-pipeline-index.html");
  const lv = (n) => LEVELS[n - 1];

  function meter(line) {
    return `<div class="dmeter" role="img" aria-label="깊이 ${line} 단계, ${lv(line).name}">` +
      LEVELS.map((l) => `<span class="${l.n < line ? "on" : l.n === line ? "on line" : ""}" title="${l.n} ${l.name}: ${l.what}"><b>${l.n}</b>${l.name}</span>`).join("") +
      `</div>`;
  }
  const links = (where) => where.map(([h, t]) => `<a href="${h}">${t}</a>`).join(", ");
  const list = (arr) => `<ul>${arr.map((s) => `<li>${s}</li>`).join("")}</ul>`;

  // 페이지 상자 — 그 페이지의 기술만, 한 줄씩
  function box() {
    const keys = PAGES[page];
    if (!keys || document.querySelector(".depth")) return;
    const host = document.querySelector(".panel.hero") || document.querySelector(".panel.head") || document.querySelector(".panel");
    if (!host) return;
    // 첫 장은 소개 문단 바로 아래(차례 앞). 다른 페이지는 「학습 목표」 아래
    const anchor = (page === "lab-pipeline-index.html" && Array.from(host.querySelectorAll("p.sub")).pop()) ||
      host.querySelector("p.goal") || Array.from(host.querySelectorAll("p.sec-desc, p.sub")).pop() || host.querySelector("h2, h1");
    if (!anchor) return;
    const el = document.createElement("aside");
    el.className = "depth";
    el.setAttribute("aria-label", "기술별 요구 역량");
    el.innerHTML = `<div class="depth-h"><span class="k">기술별 요구 역량</span><span class="t">이 페이지에 나오는 기술마다 실무에서 어느 깊이까지 알아야 하는지 보여 주는데, 파란 칸까지 혼자 할 수 있으면 충분합니다</span><a class="all" href="lab-pipeline-depth.html">기술별 깊이 표 →</a></div>` +
      keys.map((k) => {
        const t = TECH[k];
        return `<div class="drow"><div class="dn">${t.name}<small>${t.sub}</small></div>${meter(t.line)}<div class="dl"><b>혼자 하는 범위</b>${t.one}. <a href="lab-pipeline-depth.html#${k}">이유 →</a></div></div>`;
      }).join("");
    // 머리 칸이 2칸(설명 | 학습 목표)으로 묶였으면 그 아래 전체 폭에 붙인다
    const intro = host.querySelector(":scope > .hero-intro");
    if (intro) intro.after(el); else anchor.after(el);
  }

  // 지도 페이지 — 표 하나와 기술마다 접힌 카드
  function map() {
    const tbl = document.getElementById("dmap");
    const cards = document.getElementById("dcards");
    const lvl = document.getElementById("dlevels");
    if (lvl) {
      const apiEx = ["Grafana에서 API의 p99를 읽습니다", "엔드포인트와 타임아웃 값을 고칩니다", "워커 수 × 코어 수, replica 수, 메모리를 계산해 정합니다", "이벤트 루프 내부, 커널 파라미터, 로드밸런서를 튜닝합니다"];
      lvl.innerHTML = `<table class="dlv"><thead><tr><th>단계</th><th>뜻</th><th>API 예시</th></tr></thead><tbody>` +
        LEVELS.map((l, i) => `<tr class="${l.n === 3 ? "line" : ""}"><td><b>${l.n}</b> ${l.name}</td><td>${l.what}${l.n === 4 ? ' <span class="badge">모델 학습과 평가의 선</span>' : ""}</td><td>${apiEx[i]}${l.n === 3 ? ' <span class="badge">API의 선</span>' : ""}</td></tr>`).join("") +
        `</tbody></table>`;
    }
    if (tbl) {
      tbl.innerHTML = `<thead><tr><th>기술</th><th>깊이 (파란 칸까지 혼자)</th><th>혼자 하는 범위</th><th>이 랩의 페이지</th></tr></thead><tbody>` +
        GROUPS.map((g) => `<tr class="grp"><th colspan="4" id="${g.id}">${g.name}</th></tr>` +
          g.items.map((k) => {
            const t = TECH[k];
            return `<tr><td class="dn"><a href="#${k}">${t.name}</a><small>${t.sub}</small></td><td>${meter(t.line)}</td><td class="dl">${t.one}</td><td class="dw">${links(t.where)}</td></tr>`;
          }).join("")).join("") + `</tbody>`;
    }
    if (cards) {
      cards.innerHTML = GROUPS.map((g) => `<h3 class="dg">${g.name}</h3>` + g.items.map((k) => {
        const t = TECH[k];
        return `<details class="more dcard" id="${k}"><summary>${t.name} <span class="dsum">선 ${t.line} ${lv(t.line).name}</span><span class="dsub">${t.sub}</span></summary><div>` +
          `<div class="dcols"><div><h4>혼자 하는 범위</h4>${list(t.must)}</div><div><h4>알면 좋은 범위</h4>${list(t.good)}</div><div><h4>몰라도 되는 범위</h4>${list(t.skip)}</div></div>` +
          `<p class="dwhy"><b>선을 그은 이유</b>${t.why}</p><p class="dwhy"><b>선이 움직이는 때</b>${t.moves}</p><p class="dwhy"><b>이 랩의 페이지</b>${links(t.where)}</p>` +
          `</div></details>`;
      }).join("")).join("");
      // 주소에 #api처럼 기술이 붙어 오면 그 카드를 펼친다
      const open = () => { const h = location.hash.slice(1); const d = h && document.getElementById(h); if (d && d.tagName === "DETAILS") { d.open = true; d.scrollIntoView({ block: "start" }); } };
      open(); window.addEventListener("hashchange", open);
    }
    const nav = document.querySelector('nav.pages a[href="lab-pipeline-depth.html"]');
    if (nav) nav.classList.add("on");
  }

  if (page === "lab-pipeline-depth.html") map(); else box();
})();
