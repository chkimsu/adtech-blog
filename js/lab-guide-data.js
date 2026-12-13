// ===================================================================
// 랩 길잡이 데이터 — 랩, 페이지, 회차, 단계, 실험
//   js/lab-guide-data.js
//
// 데이터만 둔다. 계산은 js/lab-shell.js 의 logic 이 맡는다.
// 회차 다섯이 모두 열려 있다. 아직 열지 않는 회차를 둔다면 제목과 단계 수(count)만 두고, 단계 문장은 열 때 채운다.
// ===================================================================
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LabGuide = api;
})(typeof self !== 'undefined' ? self : globalThis, function () {
  'use strict';

  // 페이지 id 와 제목. 파일 이름은 lab-pipeline-<id>.html 로 정해진다.
  const TITLES = {
    easy: '입문', index: '개요',
    trace: '이벤트 추적', logs: '로그', experiments: '실험', inspect: '저장소 조회', redis: 'Redis 키 구성', flink: 'Flink', batch: '배치 파이프라인',
    features: '피처와 학습 데이터', training: '모델 학습과 배포', 'two-tower': '투 타워', serving: '추천 서빙', contract: '모델 API 스펙',
    bypass: 'API Bypass', console: 'API 테스트', latency: '지연 분석', deploy: '코어와 배포', monitor: '모니터링',
    platform: 'ML 플랫폼 구성', interview: '면접 준비', 'system-design': '설계 면접', concepts: '개념도', glossary: '용어', depth: '요구 역량',
  };
  const READY = { easy: 'sim', index: 'sim', trace: 'sim', experiments: 'sim', inspect: 'sim', console: 'sim', latency: 'rec', monitor: 'rec', glossary: null, redis: null, bypass: null, concepts: null, depth: null, logs: null, interview: null, platform: null, 'system-design': null,
    flink: 'sim', batch: 'rec', features: 'rec', training: 'rec', 'two-tower': 'rec', serving: 'rec', contract: 'rec', deploy: 'rec' };
  // 준비된 페이지에서 아직 쓸 수 없는 조작부의 선택자다. 가상 랩이 아직 답하지 않는 경로를 부르거나
  // 누른 값을 엔진이 쓰지 않는 조작부이고, 틀이 그 조작부를 끈다. 그 경로가 준비되면 여기서 뺀다.
  const HOLD = {};
  // 블로그 판에서 없앤 조작부의 선택자다. 페이지 id 마다 [선택자, …] 이고 원본 랩에서만 쓸 수 있는 조작부다.
  // 틀이 그 조작부를 끄고 바로 뒤에 notices.originOnly 글을 붙인다. HOLD 와 달리 경로가 준비되어도 빼지 않는다.
  // Flink(flink)의 「찍고 멈추기」는 작업을 멈춘 뒤 터미널 명령으로만 다시 올릴 수 있어 기록하지 않았다.
  // 배치(batch)의 「날짜 범위 다시 돌리기」(백필)는 단추만 올린다. 안내 글이 선택자마다 하나씩 생겨서 날짜 입력 둘(#b-start, #b-end)은
  // 화면 코드가 끈다
  // 모델 API 스펙(contract)의 「집계 지우기」와 노출 로그 「비우기」는 기록에 그 뒤의 화면이 없어 단추만 없앤다
  const offOrigin = { pipeline: { flink: ['#fo-sp-stop'], batch: ['#b-backfill'], training: ['#m-reset-stats'], contract: ['#f-reset', '#sv-clear'] } };

  const pages = {};
  Object.keys(TITLES).forEach((id) => {
    const p = { title: TITLES[id], file: 'lab-pipeline-' + id + '.html', ready: id in READY };
    if (READY[id]) p.src = READY[id];
    if (id in READY) p.hold = (HOLD[id] || []).slice();
    pages[id] = p;
  });

  const labs = [
    {
      id: 'pipeline', title: '파이프라인 랩', short: '파이프라인', ready: true,
      groups: [
        ['시작', ['easy', 'index']],
        ['데이터 흐름', ['trace', 'logs', 'experiments', 'inspect', 'redis', 'flink', 'batch']],
        ['모델과 서빙', ['features', 'training', 'two-tower', 'serving', 'contract', 'bypass', 'console', 'latency', 'deploy', 'monitor']],
        ['정리와 면접', ['platform', 'interview', 'system-design', 'concepts', 'glossary', 'depth']],
      ],
      pages: pages,
      rounds: [
        {
          n: 1, title: '전체 흐름', ready: true,
          say: '이벤트 한 건이 지나는 단계 5개를 그리고 단계마다 왜 있는지 한 문장씩 말합니다',
          steps: [
            { id: '1a', page: 'index', href: 'lab-pipeline-index.html#sec-arch', short: '아키텍처 그림 읽기',
              do: '아키텍처 그림의 화살표 글자를 왼쪽부터 읽습니다',
              see: '브라우저에서 API, Kafka, 처리기, Redis로 이어지고 다시 API가 Redis를 읽는 순서가 보입니다' },
            { id: '1b', page: 'trace', href: 'lab-pipeline-trace.html#sec-trace', short: '이벤트 추적',
              do: '「이벤트 추적」에서 「보내고 따라가기」를 두세 번 누릅니다',
              see: '칸 5개가 값과 가상 랩 시계의 시간으로 채워지고 아래 Kafka 파티션과 Redis 키 그림이 바뀝니다' },
            { id: '1c', page: 'experiments', href: 'lab-pipeline-experiments.html#exp-sample', short: '예제 보내고 검증',
              do: '1번 실험의 「보내고 검증」을 누릅니다',
              see: '16건을 보낸 뒤 대조 표 6줄이 모두 OK가 되고 「검증 OK — 기대 답과 같음」이 나오며, a1 c1(두 번째부터는 뒤에 회차 번호가 붙음)은 390초 완주입니다' },
            { id: '1d', page: 'index', href: 'lab-pipeline-index.html#n-kafka', short: '개요에서 상자 숫자 보기',
              do: '개요 페이지로 돌아와 상자 5개의 숫자를 봅니다',
              see: 'Kafka 끝 오프셋 합계가 16 늘고 lag는 0으로 돌아오며 Redis에는 시청 기록이 4건 늘어납니다' },
            { id: '1e', page: 'index', href: 'lab-pipeline-index.html#sec-arch', short: '빈 그림 그리기',
              do: '「빈 그림」을 누르고 종이에 상자와 화살표 글자를 그린 뒤 「답 보기」를 누릅니다',
              see: '화살표 글자 12개 중 몇 개를 맞혔는지 셉니다' },
            { id: '1f', page: 'glossary', href: 'lab-pipeline-glossary.html', short: '용어 4개 읽기',
              do: '용어 페이지에서 파티션, 오프셋, 커밋, lag 4개를 찾아 읽습니다',
              see: '4개가 개요 페이지 Kafka 상자의 어느 숫자인지 가리킬 수 있습니다' },
          ],
        },
        {
          n: 2, title: '처리기가 하는 일', ready: true,
          say: '중복, 순서 뒤바뀜, 늦은 이벤트, lag, 커밋, 재처리를 각각 한 문장으로 설명하고 그때 처리기가 하는 일을 말합니다',
          steps: [
            { id: '2a', page: 'experiments', href: 'lab-pipeline-experiments.html#exp-duplicate', short: '중복 전송',
              do: '2번 실험(중복 전송)의 「보내기」를 누릅니다',
              see: '재생 시간은 60초 그대로이고 처리기의 「중복 버림」만 2 늘어납니다' },
            { id: '2b', page: 'experiments', href: 'lab-pipeline-experiments.html#exp-out_of_order', short: '순서 바꿔 전송',
              do: '3번 실험을 hold 0으로, 그다음 hold 2로 보냅니다',
              see: '같은 이벤트인데도 기다림에 따라 hold 0은 재생 시간 0초, hold 2는 60초로 답이 달라집니다' },
            { id: '2c', page: 'experiments', href: 'lab-pipeline-experiments.html#exp-late', short: '늦게 도착',
              do: '4번 실험(늦게 도착)의 「보내기」를 누릅니다',
              see: '몇 초 뒤 「늦어서 버림」이 1 늘고 재생 시간은 90초 그대로입니다' },
            { id: '2d', page: 'experiments', href: 'lab-pipeline-experiments.html#exp-flood', short: '1000건과 lag',
              do: '5번 실험(1000건 한꺼번에 전송)의 「느리게 하고 1000건」을 누르고 개요 페이지 Kafka 상자를 봅니다',
              see: 'lag가 쌓였다가 20초쯤 뒤 0으로 돌아오고 끝나면 「되돌리기 (delay 0)」를 누릅니다' },
            { id: '2e', page: 'experiments', href: 'lab-pipeline-experiments.html#exp-pause', short: '일시정지와 재처리',
              do: '6번 실험의 일시정지와 재개, 7번 실험의 「다시 읽기」를 누릅니다',
              see: '멈추면 lag만 쌓였다가 재개하면 빠지고, 재처리는 집계를 지운 뒤 Kafka에 남은 메시지로만 다시 계산하므로 보관 기간 7일이 지난 이벤트의 집계는 돌아오지 않습니다' },
            { id: '2f', page: 'inspect', href: 'lab-pipeline-inspect.html#sec-inspect', short: '저장소 조회 실습',
              do: '「저장소 조회」의 실습 8단계를 순서대로 따라 합니다',
              see: '보낸 메시지 원문과 그 키의 Redis 값(playtime_sec 390)을 한 화면에서 연결해 봅니다' },
            { id: '2g', page: 'index', href: 'lab-pipeline-index.html#n-proc', short: '집계 규칙 말해 보기',
              do: '개요 페이지 「설명 — 처리기」의 「재생 시간을 세는 규칙」과 「PLAY 없이 온 PAUSE와 END」를 읽은 뒤 보지 않은 채 집계 규칙을 말해 봅니다',
              see: 'PLAY부터 다음 PAUSE나 END까지를 세고, START가 오면 닫히지 않은 PLAY를 버리며, PLAY 없이 온 END도 완주로 표시한다는 3가지를 말할 수 있습니다' },
          ],
        },
        {
          n: 3, title: '서빙과 지키는 장치', ready: true,
          say: '지연 예산을 구간으로 나누고 캐시, 타임아웃, 폴백, 브레이커, 레이트 리밋, 벌크헤드를 어디에 두는지, 그리고 응답 시간을 CPU 시간, 기다림, 큐 대기로 나눠 더하는 법을 말합니다',
          steps: [
            { id: '3a', page: 'experiments', href: 'lab-pipeline-experiments.html#exp-batch', short: '단건 100번과 배치 1번',
              do: '8번 실험(단건 100번 대 배치 1번)의 「측정」을 누릅니다',
              see: 'Redis 왕복이 100번 대 1번이고 모델 계산도 배치가 더 빠릅니다' },
            { id: '3b', page: 'experiments', href: 'lab-pipeline-experiments.html#exp-recommend', short: '캐시와 폴백',
              do: '9번 실험의 「추천 요청」을 두 번, 10번 실험의 「느리게 하고 추천 요청」을 누릅니다',
              see: '두 번째 추천은 캐시 HIT로 나오고 느리게 하면 200ms 타임아웃 뒤 인기순 폴백이 나갑니다' },
            { id: '3c', page: 'experiments', href: 'lab-pipeline-experiments.html#exp-hot', short: '핫키',
              do: '11번 실험의 핫키 버튼 두 가지를 누릅니다',
              see: '한 키에 몰리면 개요 페이지 Redis 상자의 핫키 막대 하나만 길어집니다' },
            { id: '3d', page: 'experiments', href: 'lab-pipeline-experiments.html#exp-ratelimit', short: '게이트웨이 3가지',
              do: '13, 14, 15번 실험(게이트웨이 3가지)을 누릅니다',
              see: '429와 Retry-After, 401과 403, 브레이커의 열림과 닫힘이 나옵니다' },
            { id: '3e', page: 'experiments', href: 'lab-pipeline-experiments.html#exp-dlq', short: 'DLQ',
              do: '16번 실험의 「깨진 메시지 두 건 보내기」를 누릅니다',
              see: '처리기가 죽지 않고 「DLQ로 보냄」이 2 늘어나며 그 원문은 저장소 조회 페이지의 DLQ 절에 있습니다' },
            { id: '3f', page: 'experiments', href: 'lab-pipeline-experiments.html#exp-bulkhead', short: '벌크헤드, 요청 합치기, Redis 2대',
              do: '17번 벌크헤드, 18번 요청 합치기, 19번 Redis 2대 실험을 누릅니다',
              see: '조용한 호출자의 p99가 내려가고 모델 호출이 50번에서 몇 번으로 줄며 캐시가 멈춰도 추천이 답합니다' },
            { id: '3g', page: 'console', href: 'lab-pipeline-console.html#sec-console', short: 'API 테스트',
              do: '「API 테스트」에서 엔드포인트 하나를 골라 보냅니다',
              see: '요청 JSON과 응답 JSON이 그대로 보이고 curl 줄이 생깁니다' },
            { id: '3h', page: 'monitor', href: 'lab-pipeline-monitor.html#sec-chaos', short: '장애 실험',
              do: '모니터링의 장애 실험 1단계(한도 없이)와 2단계(쿼터 60)를 누릅니다',
              see: 'noisy만 429를 240번 받고 유진은 200을 받으며 Gateway429Burst가 울립니다. 이 결과를 카드마다 「결과 읽는 법」과 비교합니다' },
            { id: '3i', page: 'experiments', href: 'lab-pipeline-experiments.html#sec-calc', short: '계산기',
              do: '계산기에서 초당 건수를 2000으로 바꿉니다',
              see: '필요한 처리기 수가 파티션 수를 넘어 파티션부터 늘려야 한다고 나옵니다' },
            { id: '3j', page: 'latency', href: 'lab-pipeline-latency.html#lat-ladder', short: '지연 시간 비교표와 이벤트 루프',
              do: '「응답 지연 분석」에서 L1 지연 시간 비교표의 「20가지 측정」과 L3의 「이벤트 루프 막기 다섯 가지」를 누릅니다',
              see: '지연 시간은 메모리 수십 ns, 페이지 캐시 1 µs, SSD 수십 µs, Redis 왕복 수십 µs, 모델 서버 1~2 ms로 나오고, async 함수 안의 time.sleep은 ping을 1초 가까이 멈춥니다' },
            { id: '3k', page: 'latency', href: 'lab-pipeline-latency.html#lat-anatomy', short: '추천 한 번 쪼개기와 큐잉',
              do: 'L4의 「추천 한 번 쪼개기」와 「큐잉 — 무작위로 올 때」를 누릅니다',
              see: '단계 합이 CPU와 기다림으로 나뉘고 사용률 0.95에서는 p50이 처리 시간의 여러 배가 되며 리틀의 법칙 두 열은 거의 같게 나옵니다' },
          ],
        },
        {
          n: 4, title: 'Flink와 배치', ready: true,
          say: '도착 시각 hold와 이벤트 시각 워터마크의 차이, 체크포인트와 세이브포인트, 배치와 스트림이 다른 답을 내는 이유를 말합니다',
          steps: [
            { id: '4a', page: 'flink', href: 'lab-pipeline-flink.html#sec-flink', short: 'Flink 시뮬레이션 4가지',
              do: 'Flink 시뮬레이션에서 데이터 4가지를 한 줄씩 실행합니다',
              see: '워터마크가 움직이고 타이머가 울리는 줄과 늦은 데이터가 빠지는 줄이 나옵니다' },
            { id: '4b', page: 'flink', href: 'lab-pipeline-flink.html#sec-flink-real', short: '시각순 도착과 시계 돌리기',
              do: 'Flink 가상 모델에 「예제 16건, 시각순 도착」을 보내고 「시계 돌리기」를 누릅니다',
              see: '결과 비교 표에서 Python 처리기와 Flink가 「같음」으로 나오고 서브태스크 열에는 0과 1이 보입니다' },
            { id: '4c', page: 'flink', href: 'lab-pipeline-flink.html#sec-flink-real', short: '파일 순서 도착',
              do: '앞 단계에서 「시계 돌리기」를 누른 지 5초 넘게 지난 다음 「예제 16건, 파일 순서 도착」을 보냅니다',
              see: 'p1로 온 a2와 a3의 9건이 늦은 데이터로 빠져 세 줄이 「다름」으로 나오며 늦은 건수가 보내는 때에 따라 달라지는 이유는 아래 설명에서 확인합니다' },
            { id: '4d', page: 'flink', href: 'lab-pipeline-flink.html#sec-flink-ops', short: '세이브포인트와 복구',
              do: '「세이브포인트 찍기」를 누르고 TaskManager를 끄고 다시 켜는 원본 랩의 터미널 명령을 읽습니다',
              see: '「세이브포인트」 상자의 목록에 세이브포인트 경로가 한 줄 생깁니다. 원본 랩에서 TaskManager를 끄고 다시 켜면(원본 랩의 터미널 명령 scripts/flink.sh kill-tm, scripts/flink.sh revive-tm) RESTARTING 뒤 RUNNING으로 돌아오고 적용 수가 0으로 가지 않습니다' },
            { id: '4e', page: 'batch', href: 'lab-pipeline-batch.html#sec-batch', short: '배치 한 번 실행',
              do: '배치 페이지에서 기록한 날짜(2026-12-13)를 실행합니다',
              see: 'extract, features, trainset 3단계가 성공하고 레이크 파티션 표에 그 날짜 줄이 7개 생깁니다' },
            { id: '4f', page: 'batch', href: 'lab-pipeline-batch.html#sec-lake', short: '한 번 더 돌리기',
              do: '「한 번 더 돌리기」를 누릅니다',
              see: '행 수와 값이 그대로 나오는데, 멱등 쓰기라서 백필이 안전합니다' },
            { id: '4g', page: 'batch', href: 'lab-pipeline-batch.html#sec-cmp', short: '배치 대 스트림, point-in-time 조인',
              do: '배치 대 스트림 표와 point-in-time 조인 표를 봅니다',
              see: '값이 다른 시청 기록의 「이유」와 asof와 now가 다른 행 수가 나옵니다' },
          ],
        },
        {
          n: 5, title: '학습, 배포, 모델 API, 면접', ready: true,
          say: '학습-서빙 불일치가 생기는 지점 3곳, 피처가 서빙에 오는 경로 4가지, 버전과 롤백, 적응형 배칭, 블루 그린, 그리고 랩에 없는 칸이 실제로 어떻게 생겼는지 말합니다',
          steps: [
            { id: '5a', page: 'training', href: 'lab-pipeline-training.html#m-node-train', short: '레이크로 학습',
              do: '「레이크(point-in-time)로 학습」을 누릅니다',
              see: '로그에 파티션 수와 asof와 now가 다른 행 수가 나오고 끝에 검증 정확도와 AUC가 나옵니다' },
            { id: '5b', page: 'training', href: 'lab-pipeline-training.html#m-node-train', short: 'Redis 지금 값으로 학습',
              do: '「Redis 지금 값으로 학습」을 누르고 두 결과를 비교합니다',
              see: 'Redis 쪽은 검증 정확도가 더 높게 나오지만 정답 비율이 달라 기준선도 더 높으며 AUC는 레이크 쪽보다 낮게 나옵니다' },
            { id: '5c', page: 'training', href: 'lab-pipeline-training.html#m-node-server', short: '모델 교체와 단건 100개',
              do: '「새 모델로 교체」를 누른 뒤 「단건 100개 동시 전송」을 누릅니다',
              see: '올라 있는 모델 태그가 바뀌고 배치 수가 추론한 행보다 작습니다' },
            { id: '5d', page: 'training', href: 'lab-pipeline-training.html#m-node-server', short: '추천을 모델 서버로',
              do: '「추천을 모델 서버로 보내기」를 켜고 실험 페이지의 9번 실험에서 「추천 요청」을 다시 누릅니다',
              see: '결과 줄에 「점수는 bentoml」(응답의 backend)이 나오고 괄호 안에 「모델 서버 왕복」(model_server_ms) 칸이 생깁니다. 가상 랩은 모델 서버 왕복 시간을 측정하지 않아 그 칸은 「-」로 나옵니다' },
            { id: '5e', page: 'training', href: 'lab-pipeline-training.html#sec-model-image', short: '이미지 서버로 전환과 되돌리기',
              do: '화면의 스위치로 추천을 이미지 서버로 넘겼다가 되돌립니다. 이미지를 만들어 띄우는 일은 원본 랩의 터미널 명령(scripts/model-image.sh build, scripts/model-image.sh deploy)으로 하며 이 페이지의 기록은 이미지 서버가 이미 떠 있는 상태에서 시작합니다',
              see: '이미지 서버는 처음부터 「켜짐」이고 「지금 답함」이 이미지 서버로 옮겨 가며 되돌릴 때는 버튼 한 번이면 됩니다' },
            { id: '5h', page: 'contract', href: 'lab-pipeline-contract.html#sec-store', short: '영상 저장소와 폴링',
              do: '모델 API 스펙에서 「샘플 영상 200개 넣기」를 누르고 「지금 폴링」을 누릅니다',
              see: '넣은 직후에는 저장소 「문서 수」만 200이고 「캐시 영상」은 0이며, 폴링 뒤에 「캐시 영상」도 200이 됩니다' },
            { id: '5i', page: 'contract', href: 'lab-pipeline-contract.html#sec-paths', short: 'v0와 v1 점수 비교',
              do: '히스토리 절에서 ①, ②, ③을 차례로 누릅니다',
              see: '②와 ③의 p_play가 소수점까지 같게 나오는데, 이는 v0와 v1이 같은 입력을 만들었다는 뜻입니다' },
            { id: '5j', page: 'contract', href: 'lab-pipeline-contract.html#sec-gaps', short: '외부 임베딩 버전 불일치',
              do: '누락 값 절에서 「버전 틀리게」를 누릅니다',
              see: '다른 버전의 벡터는 같은 위치의 숫자라도 뜻이 다르므로 외부 임베딩이 0 벡터로 들어갑니다' },
            { id: '5k', page: 'contract', href: 'lab-pipeline-contract.html#sec-serve', short: '노출 로그와 라벨',
              do: '추천 서버 역할 절에서 ①, ②, ③, ④를 차례로 누릅니다',
              see: '「최근 노출 로그」 줄의 재생과 완주가 「예」로 바뀌고 모델 버전별 재생률이 나옵니다' },
            { id: '5f', page: 'platform', href: 'lab-pipeline-platform.html#p-map', short: '플랫폼 구성 연습',
              do: 'ML 플랫폼 구성에서 「연습 시작」을 누르고 랩에 있는 칸을 고릅니다',
              see: '15칸 중 몇 개를 맞혔는지 점수가 나옵니다' },
            { id: '5g', page: 'interview', href: 'lab-pipeline-interview.html', short: '2분 설명 연습',
              do: '「면접 답변 순서」대로 2분 동안 소리 내어 설명합니다',
              see: '첫 2분, 그림 한 장, 숫자 3개가 막힘없이 나오면 끝납니다' },
            { id: '5m', page: 'system-design', href: 'lab-pipeline-system-design.html#sec-replay', short: '보드 그리기 재생',
              do: '「설계 면접」의 「보드 그리기 재생」에서 「재생」을 눌러 추천 문제를 끝까지 보고, 두 번째에는 「말할 문장 먼저 숨기기」를 켠 채 장마다 먼저 소리 내어 말합니다',
              see: '보드의 구역이 45분 시간표 순서대로 한 장씩 채워지고 장마다 지금 쓰는 내용과 말할 문장이 나옵니다' },
            { id: '5l', page: 'system-design', href: 'lab-pipeline-system-design.html#sec-practice', short: '질문 하나 뽑아 답하기',
              do: '「설계 면접」에서 「질문 하나 뽑기」를 누르고 2분 동안 소리 내어 답한 뒤 「답 보기」를 누릅니다',
              see: '뽑힌 질문의 단계와 시간이 나오고 「답 보기」가 그 질문의 답을 펼치면 결론, 원리, 트레이드오프 순서로 말했는지 비교합니다' },
          ],
        },
      ],
    },
    { id: 'search', title: '검색 랩', ready: false },
    { id: 'targeting', title: '타겟팅과 예측', ready: false },
  ];

  // 실험 20개. 번호순이고 rec 는 랩에서 기록해 둔 응답을 재생하는 것이다.
  const KEYS = ['sample', 'duplicate', 'out_of_order', 'late', 'flood', 'pause', 'replay', 'batch', 'recommend', 'slow',
    'hot', 'scale', 'ratelimit', 'auth', 'breaker', 'dlq', 'bulkhead', 'coalesce', 'redis_split', 'history_budget'];
  const REC = ['batch', 'bulkhead', 'coalesce', 'redis_split'];
  const pipeline = {};
  KEYS.forEach((k, i) => { pipeline[k] = { n: i + 1, src: REC.indexOf(k) >= 0 ? 'rec' : 'sim', ready: true }; });

  // 실험 페이지 밖의 [data-exp] 카드. 모양은 exps 의 칸과 같고(src, ready) 틀의 cardState 가 exps 다음으로 여기를 본다.
  // 지연 분석(latency)의 측정 카드 넷은 원본 랩에서 기록한 응답과 측정값을 그린다
  const cards = {
    pipeline: {
      lat_budget: { src: 'rec', ready: true }, lat_ladder: { src: 'rec', ready: true },
      lat_serial: { src: 'rec', ready: true }, lat_workers: { src: 'rec', ready: true },
    },
  };

  // 기록한 값이 섞인 페이지의 키(pages 의 키). 틀이 이 페이지의 본문 맨 위에 notices.recPage 줄을 한 번 그린다.
  // API 테스트(console)는 예시 요청 가운데 둘(단건과 배치 비교, 호출자 폭주)을 기록이 답한다. 지연 분석(latency)은 측정 단추가 모두 기록 재생이다.
  // 모니터링(monitor)은 알림 상태와 단계별 측정값(걸린 시간, p99)을 기록이 답하고 상태 코드와 건수는 가상 랩이 답한다.
  // 코어와 배포(deploy)는 Gunicorn 부하 측정 단추 둘이 모두 둘째 기록 파일의 답이다.
  // Flink(flink)는 클러스터, 작업, 체크포인트, 컨슈머 그룹, 세이브포인트를 둘째 기록 파일이 답하고 보낸 데이터의 결과는 Flink 가상 모델이 답한다
  const recPages = { pipeline: ['experiments', 'console', 'latency', 'monitor', 'flink', 'batch', 'features', 'training', 'two-tower', 'serving', 'contract', 'deploy'] };
  // recPages 의 페이지마다 맨 위 줄이 LabRec.parts 의 몇째 기록 파일 값(기록한 날과 그때 쌓여 있던 양)을 쓰는지. 적지 않은 페이지는 0(첫 파일)이다
  const recPart = { pipeline: { flink: 1, batch: 1, features: 1, training: 1, 'two-tower': 1, serving: 1, contract: 1, deploy: 1 } };
  // 단추를 기록한 순서가 화면에 드러나는 페이지, 곧 기록 재생에 장면이 있는 페이지의 키다. 틀이 이 페이지의 맨 위 줄 바로 다음에 notices.recOrder 줄을 그린다.
  // recPages 에도 있어야 한다. 장면이 없는 페이지는 둘째 기록 파일을 써도 넣지 않는다
  const scenePages = { pipeline: ['batch', 'features', 'training', 'serving', 'contract'] };

  // 틀이 그리는 안내 줄의 글. 칸이 없거나 빈 문자열이면 그 안내를 그리지 않는다.
  //   storage      브라우저가 저장을 막았을 때 회차 띠 아래 한 줄. 표지에서는 회차 길잡이 상자 위 한 줄
  //   resetFailed  「처음으로 되돌리기」가 실패했을 때의 글
  //   rec          기록 재생 카드의 결과 아래 한 줄. 카드 밖 결과 칸(API 테스트의 받은 JSON 칸)도 기록한 값을 그리는 동안 아래에 한 줄
  //   recPage      recPages 의 페이지 맨 위 한 줄. {date}, {kafka}, {pairs} 는 틀이 기록 파일의 값으로 채운다
  //   notRecorded  기록 재생에 기록에 없는 요청이 왔을 때(409 lab_not_recorded) 결과 칸과 API 테스트 상태 줄의 글
  //   recSettings  기록에는 있는 요청인데 그 단추가 바꾸지 않는 설정이 처음 값과 다를 때(409 의 reason 이 settings) 같은 두 자리의 글
  //   notListed    API 테스트에서 예시 목록에 없는 요청(또는 준비 중인 예시)을 보내려 할 때 상태 줄의 글. 요청은 보내지 않는다
  //   originOnly   블로그 판에서 없앤 조작부(offOrigin) 바로 뒤에 붙이는 작은 줄의 글
  //   recOrder     scenePages 의 페이지에서 recPage 줄 바로 다음 한 줄. 단추를 기록한 순서를 알린다
  //   recReset     recOrder 줄 끝 단추의 글. 이 랩의 기록 재생 장면만 처음으로 되돌린다. 비면 단추를 그리지 않는다
  //   recResetTip  그 단추의 title(마우스를 올렸을 때 설명)
  const notices = {
    storage: '이 브라우저는 저장이 막혀 있어 체크한 기록과 가상 랩에 보낸 이벤트가 페이지를 옮기면 사라집니다.',
    resetFailed: '처음 상태로 되돌리지 못했습니다. 페이지를 새로 고친 뒤 다시 누릅니다.',
    rec: '원본 랩에서 한 번 기록한 값이라 누를 때마다 같은 결과가 나옵니다.',
    recPage: '이 페이지의 측정값은 {date}에 원본 랩에서 기록했습니다. 그때 랩에는 Kafka 메시지 {kafka}건과 시청 기록 {pairs}건이 쌓여 있었습니다.',
    notRecorded: '이 요청은 기록에 없습니다. 기록 재생은 원본 랩에서 기록해 둔 요청에만 답합니다.',
    recSettings: '지금 켜 둔 설정이 기록할 때와 달라 기록을 보여 주지 않습니다. 「처음으로 되돌리기」를 누른 뒤 다시 시도합니다.',
    notListed: '가상 랩은 목록에 있는 예시 요청만 답합니다. 목록에서 다시 고릅니다.',
    originOnly: '원본 랩에서만',
    recOrder: '이 페이지의 단추는 원본 랩에서 순서대로 한 번씩 눌러 기록한 것이라 순서를 건너뛰어 누르면 앞 단추의 결과가 이미 든 화면이 나옵니다.',
    recReset: '누르기 전으로 되돌리기',
    recResetTip: '이 랩의 기록 재생 단추를 누르기 전 처음 화면으로 돌아갑니다. 가상 랩에 보낸 이벤트와 체크한 기록은 남습니다.',
  };

  // 화면이 부르지만 가상 랩이 아직 답하지 않는 경로. 줄마다 [메서드, 경로 틀]이고 틀의 {x} 는 경로 한 마디다.
  // 준비 안 된 카드와 꺼 둔 조작부가 부르는 경로이며, 엔진의 경로 표(LabSimPipeline.ROUTES)에 더하거나 기록 파일이
  // 답하게 되면 여기서 뺀다. scripts/check-lab-routes.js 가 화면 코드, 이 목록, 경로 표, 기록 파일을 대조한다. 순서는 화면 코드에 처음 나오는 순서다.
  // API 테스트의 예시 목록(화면 코드의 PRESETS)에서 이 목록에 맞는 예시는 고를 수도 보낼 수도 없다(「준비 중」이 붙는다)
  const pending = {
    pipeline: [],
  };

  // 화면이 부르지만 블로그 판에서는 답하지 않는 것이 맞는 경로. 형식은 pending 과 같고, 없앤 조작부가 부르는 경로가 든다.
  // 기록할 수 없는 경로라 언젠가 답하게 되는 것이 아니므로 pending 과 달리 예시 목록에 「준비 중」을 붙이는 데 쓰지 않는다
  const gone = {
    pipeline: [['POST', '/batch/backfill'], ['POST', '/model-api/v0/features/reset'], ['POST', '/model-api/v0/serve/clear']],
  };

  // 회차의 마지막 단계 다음에 가는 표지 링크
  const cover = { href: 'labs.html#guide', label: '표지의 회차 길잡이' };

  return { labs: labs, exps: { pipeline: pipeline }, cards: cards, pending: pending, gone: gone, cover: cover, recPages: recPages, recPart: recPart, scenePages: scenePages, offOrigin: offOrigin, notices: notices };
});
