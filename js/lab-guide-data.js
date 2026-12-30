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

  // 랩마다 페이지 id 와 제목. 파일 이름은 lab-<랩>-<id>.html 로 정해진다.
  const TITLES = {};
  TITLES.pipeline = {
    easy: '입문', index: '개요',
    trace: '이벤트 추적', logs: '로그', experiments: '실험', inspect: '저장소 조회', redis: 'Redis 키 구성', flink: 'Flink', batch: '배치 파이프라인',
    features: '피처와 학습 데이터', training: '모델 학습과 배포', 'two-tower': '투 타워', serving: '추천 서빙', contract: '모델 API 스펙',
    bypass: 'API Bypass', console: 'API 테스트', latency: '지연 분석', deploy: '코어와 배포', monitor: '모니터링',
    platform: 'ML 플랫폼 구성', interview: '면접 준비', 'system-design': '설계 면접', concepts: '개념도', glossary: '용어', depth: '요구 역량',
  };
  TITLES.search = {
    index: '개요', concepts: '기본 개념', anatomy: '색인 구조', console: '질의 콘솔', swap: '색인 교체', retrieval: '후보군 추출',
    experiments: '실험', interview: '면접 준비', glossary: '용어',
  };
  TITLES.targeting = {
    index: '개요', conditions: '캠페인 조건', segments: '세그먼트', pool: '후보풀',
    predict: 'pCTR과 pCVR', auction: '경매', unified: '통합 모델과 지면별 모델',
  };
  // 에이전트 랩은 페이지가 하나다. 단계 9개가 그 페이지의 절이다
  TITLES.agent = { index: 'LLM, MCP, A2A' };
  // 준비된 페이지의 출처(sim, rec, 아직 출처가 없으면 null). 이 표에 없는 페이지는 준비 중이다. 랩이 준비 중(ready: false)이어도 이 표에 있는 페이지는 열린다
  const READY = {};
  READY.pipeline = { easy: 'sim', index: 'sim', trace: 'sim', experiments: 'sim', inspect: 'sim', console: 'sim', latency: 'rec', monitor: 'rec', glossary: null, redis: null, bypass: null, concepts: null, depth: null, logs: null, interview: null, platform: null, 'system-design': null,
    flink: 'sim', batch: 'rec', features: 'rec', training: 'rec', 'two-tower': 'rec', serving: 'rec', contract: 'rec', deploy: 'rec' };
  READY.search = { index: 'rec', anatomy: 'rec', console: 'rec', swap: 'rec', retrieval: 'rec', experiments: 'rec', concepts: null, glossary: null, interview: null };
  // 타겟팅과 예측 랩은 읽는 페이지만 있어 기록 파일도 가상 랩도 없다. 준비된 페이지는 출처를 null 로 적는다
  READY.targeting = { index: null, conditions: null, segments: null, pool: null, predict: null, auction: null, unified: null };
  // 에이전트 랩의 단추는 모두 원본 랩에서 기록한 응답을 재생한다
  READY.agent = { index: 'rec' };
  // 준비된 페이지에서 아직 쓸 수 없는 조작부의 선택자다. 가상 랩이 아직 답하지 않는 경로를 부르거나
  // 누른 값을 엔진이 쓰지 않는 조작부이고, 틀이 그 조작부를 끈다. 그 경로가 준비되면 여기서 뺀다.
  // 랩마다 { 랩: { 페이지 id: [선택자, …] } } 꼴이다
  const HOLD = {};
  // 블로그 판에서 없앤 조작부의 선택자다. 페이지 id 마다 [선택자, …] 이고 원본 랩에서만 쓸 수 있는 조작부다.
  // 틀이 그 조작부를 끄고 바로 뒤에 notices.originOnly 글을 붙인다. HOLD 와 달리 경로가 준비되어도 빼지 않는다.
  // Flink(flink)의 「찍고 멈추기」는 작업을 멈춘 뒤 터미널 명령으로만 다시 올릴 수 있어 기록하지 않았다.
  // 배치(batch)의 「날짜 범위 다시 돌리기」(백필)는 단추만 올린다. 안내 글이 선택자마다 하나씩 생겨서 날짜 입력 둘(#b-start, #b-end)은
  // 화면 코드가 끈다
  // 모델 API 스펙(contract)의 「집계 지우기」와 노출 로그 「비우기」는 기록에 그 뒤의 화면이 없어 단추만 없앤다
  // 검색 랩 색인 교체(swap)의 숫자 칸 넷은 기록한 값으로 고정하고 끈다. 단추 줄마다 칸 하나(#sw-qps, #sw-live-n, #sw-every)만 여기 올리고
  // 나머지 하나(#sw-per-sec)는 화면 코드가 끈다
  const offOrigin = { pipeline: { flink: ['#fo-sp-stop'], batch: ['#b-backfill'], training: ['#m-reset-stats'], contract: ['#f-reset', '#sv-clear'] },
    search: { swap: ['#sw-qps', '#sw-live-n', '#sw-every'] } };

  const pagesOf = (lab) => {
    const out = {};
    Object.keys(TITLES[lab]).forEach((id) => {
      const p = { title: TITLES[lab][id], file: 'lab-' + lab + '-' + id + '.html', ready: id in READY[lab] };
      if (READY[lab][id]) p.src = READY[lab][id];
      if (id in READY[lab]) p.hold = ((HOLD[lab] || {})[id] || []).slice();
      out[id] = p;
    });
    return out;
  };

  const labs = [
    {
      id: 'pipeline', title: '파이프라인 랩', short: '파이프라인', ready: true,
      groups: [
        ['시작', ['easy', 'index']],
        ['데이터 흐름', ['trace', 'logs', 'experiments', 'inspect', 'redis', 'flink', 'batch']],
        ['모델과 서빙', ['features', 'training', 'two-tower', 'serving', 'contract', 'bypass', 'console', 'latency', 'deploy', 'monitor']],
        ['정리와 면접', ['platform', 'interview', 'system-design', 'concepts', 'glossary', 'depth']],
      ],
      pages: pagesOf('pipeline'),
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
    {
      id: 'search', title: '검색 랩', short: '검색', ready: true,
      groups: [
        ['시작', ['index']],
        ['색인과 질의', ['concepts', 'anatomy', 'console', 'swap']],
        ['후보군과 실험', ['retrieval', 'experiments']],
        ['정리와 면접', ['interview', 'glossary']],
      ],
      pages: pagesOf('search'),
      rounds: [
        {
          n: 1, title: '기본 개념', ready: true,
          say: '역색인, text와 keyword, refresh, 질의 문맥과 필터 문맥, update가 각각 무엇을 하는지 한 문장씩 말합니다',
          steps: [
            { id: '1a', page: 'concepts', href: 'lab-search-concepts.html#c-inverted', short: '역색인 그림 읽기',
              do: '「기본 개념」의 역색인 절과 그림을 읽습니다',
              see: '토큰(token, 분석기가 글을 잘라 낸 단위)마다 그 토큰이 나오는 문서 목록이 붙은 표가 보이는데, 검색은 문서를 하나씩 읽는 대신 이 표에서 질의 토큰을 찾습니다' },
            { id: '1b', page: 'experiments', href: 'lab-search-experiments.html#exp-analyze_inverted', short: '분석기와 역색인',
              do: '1번 실험(분석기와 역색인)의 버튼을 누릅니다',
              see: '분석기 std와 ko는 같은 글을 서로 다르게 자르며 둘째 표에는 문서 하나의 역색인 항목(토큰마다 tf, df, 위치)이 나옵니다' },
            { id: '1c', page: 'experiments', href: 'lab-search-experiments.html#exp-text_keyword', short: 'text와 keyword',
              do: '2번 실험(text와 keyword 필드)의 버튼을 누릅니다',
              see: '제목 전체로 찾는 term 질의가 text 필드에서는 0건, raw(keyword) 필드에서는 1건이고 text 필드의 집계와 정렬은 오류가 납니다' },
            { id: '1d', page: 'experiments', href: 'lab-search-experiments.html#exp-refresh_translog', short: 'refresh와 translog',
              do: '3번 실험(refresh와 translog)의 버튼을 누릅니다',
              see: '문서를 넣은 직후 0건이던 검색 건수가 refresh 뒤 1건으로 늘고 flush 뒤에는 translog가 0이 됩니다' },
            { id: '1e', page: 'experiments', href: 'lab-search-experiments.html#exp-query_filter', short: '질의 문맥과 필터 문맥',
              do: '4번 실험(질의 문맥과 필터 문맥)의 버튼을 누릅니다',
              see: '같은 조건을 filter에 둔 줄은 must에 둔 줄보다 점수가 조금 작게 나오고 terms 필터를 보낸 뒤에는 query_cache에 담긴 수가 늘어나는데, ES는 같은 조건이 여러 번 쓰인 뒤에야 담고 1만 건보다 작은 세그먼트는 건너뛰므로 하나도 담기지 않을 때도 있습니다' },
            { id: '1f', page: 'experiments', href: 'lab-search-experiments.html#exp-update_identity', short: 'update의 내부 동작',
              do: '5번 실험(update의 내부 동작)의 버튼을 누릅니다',
              see: '지움 표시가 50개 쌓이고 같은 seq_no로 두 번째 쓰기를 하면 409가 납니다' },
            { id: '1g', page: 'glossary', href: 'lab-search-glossary.html', short: '용어 4개 찾기',
              do: '용어 페이지에서 역색인, 세그먼트, refresh, 샤드 4개를 찾아 읽습니다',
              see: '세그먼트와 샤드가 개요 페이지 상자의 어느 숫자인지 가리킬 수 있고, 역색인과 refresh를 말로 설명할 수 있습니다' },
          ],
        },
        {
          n: 2, title: '샤드와 클러스터', ready: true,
          say: '샤드 수를 정하는 기준, 레플리카로 얻는 것과 얻지 못하는 것, 노드가 죽으면 어떤 순서로 무엇이 바뀌는지 말합니다',
          steps: [
            { id: '2a', page: 'anatomy', href: 'lab-search-anatomy.html#sec-nodes', short: '노드와 샤드 지도',
              do: '「색인 구조」에서 노드 2대와 샤드 지도를 봅니다',
              see: '같은 샤드의 프라이머리(p)와 레플리카(r)가 서로 다른 노드에 있습니다' },
            { id: '2b', page: 'experiments', href: 'lab-search-experiments.html#exp-shards_fixed', short: '샤드 수 변경과 _split',
              do: '6번 실험(샤드 수 변경과 _split)의 버튼을 누릅니다',
              see: '샤드 수를 바꾸는 요청은 400 오류로 거절되는데 _split으로 만든 새 인덱스에는 샤드 3개가 생깁니다' },
            { id: '2c', page: 'experiments', href: 'lab-search-experiments.html#exp-scatter_gather', short: 'scatter-gather 질의',
              do: '7번 실험(scatter-gather 질의)의 버튼 하나를 누릅니다',
              see: 'profile 표에 샤드마다 걸린 시간이 나오고 routing 값을 준 질의는 샤드 하나만 검색합니다' },
            { id: '2d', page: 'experiments', href: 'lab-search-experiments.html#exp-deep_paging', short: '깊은 페이지',
              do: '8번 실험(깊은 페이지)의 버튼을 누릅니다',
              see: 'from 10000은 오류가 나고 search_after와 PIT로는 다음 쪽을 가져옵니다' },
            { id: '2e', page: 'experiments', href: 'lab-search-experiments.html#exp-rejections', short: '거절 429',
              do: '9번 실험(거절 429)의 동시 600 버튼을 누릅니다',
              see: '응답 코드 429가 수백 건 나오고 스레드 풀 표의 rejected가 오릅니다' },
            { id: '2f', page: 'experiments', href: 'lab-search-experiments.html#exp-shard_counts', short: '샤드 수 비교',
              do: '10번 실험(샤드 수 1, 3, 12 비교)의 버튼을 누릅니다',
              see: '데이터가 작아서 샤드가 많을수록 p99가 오릅니다' },
            { id: '2g', page: 'experiments', href: 'lab-search-experiments.html#exp-replicas', short: '레플리카 0에서 1',
              do: '11번 실험(레플리카 0 → 1)의 버튼을 누릅니다',
              see: '레플리카 1에서 초당 질의 수가 오르지만 두 배는 아닙니다' },
            { id: '2h', page: 'experiments', href: 'lab-search-experiments.html#exp-routing', short: '라우팅 키',
              do: '12번 실험(라우팅 키)의 버튼을 누릅니다',
              see: '샤드마다 문서 수가 쏠리고 routing 값을 준 검색은 샤드 하나만 봅니다' },
            { id: '2i', page: 'experiments', href: 'lab-search-experiments.html#exp-node_down', short: '노드 장애',
              do: '13번 실험(노드 장애)의 버튼을 누릅니다',
              see: '정상 상태의 인덱스별 health가 나옵니다. 원본 랩에서는 터미널에서 es2를 끄면(scripts/node.sh stop es2) 인덱스별 health가 yellow와 red로 나뉘고 다시 켜면(scripts/node.sh start es2) green으로 돌아옵니다' },
          ],
        },
        {
          n: 3, title: '세그먼트와 색인 교체', ready: true,
          say: '세그먼트 머지가 검색 지연을 올리는 이유, 새 인덱스 + 별칭 교체의 순서, 롤백, 쓰기와 읽기 분리를 말합니다',
          steps: [
            { id: '3a', page: 'swap', href: 'lab-search-swap.html#sec-batch', short: '새벽 배치 한 바퀴',
              do: '「색인 교체」에서 「새벽 배치 한 바퀴」를 누릅니다',
              see: '진행표에 단계 8개가 걸린 ms와 함께 채워지고 배치가 끝나면 인덱스 표의 「읽기」 표시가 새 인덱스로 옮겨 갑니다' },
            { id: '3b', page: 'experiments', href: 'lab-search-experiments.html#exp-segments_forcemerge', short: '세그먼트와 force merge',
              do: '14번 실험(세그먼트와 force merge)의 버튼을 누릅니다',
              see: '세그먼트가 여러 개에서 1개로 줄고 p50도 줄어듭니다' },
            { id: '3c', page: 'experiments', href: 'lab-search-experiments.html#exp-live_vs_swap', short: '직접 갱신과 인덱스 교체',
              do: '15번 실험(직접 갱신과 인덱스 교체)의 버튼 하나를 누릅니다. 원본 랩에서는 1분 10초쯤 걸리며 이 페이지에서는 그 진행을 줄여서 보여 줍니다',
              see: '그래프에 표시선이 찍히고 두 구간의 p99가 표로 나오는데, 어느 단계에서 p99가 크게 오르는지 봅니다' },
            { id: '3d', page: 'experiments', href: 'lab-search-experiments.html#exp-alias_rollback', short: '별칭 롤백',
              do: '16번 실험(별칭 롤백)의 버튼을 누릅니다',
              see: 'kw_read가 수십 ms 만에 직전 인덱스 이름으로 바뀝니다' },
            { id: '3e', page: 'experiments', href: 'lab-search-experiments.html#exp-write_read_split', short: '쓰기와 읽기 분리',
              do: '17번 실험(쓰기와 읽기 분리)에서 「켜기」를 누르고 20초쯤 뒤 「끄기」를 누릅니다. 원본 랩에서는 2분 뒤에 끄며 이 페이지에서는 그 진행을 줄여서 보여 줍니다',
              see: '주기가 돌 때마다 실행 횟수가 오르고 읽기 p99는 대체로 평평합니다' },
            { id: '3f', page: 'experiments', href: 'lab-search-experiments.html#exp-bulk_refresh', short: 'bulk와 refresh_interval',
              do: '18번 실험(bulk 때의 refresh_interval)의 버튼을 누릅니다',
              see: 'refresh를 끄고 레플리카를 0으로 둔 쪽이 더 빨리 넣습니다' },
          ],
        },
        {
          n: 4, title: '후보군 추출', ready: true,
          say: 'BM25와 kNN이 각각 잘 찾는 질의, RRF가 두 순위를 합치는 방식, 피처를 미리 색인하는 이유, 자르는 기준을 서빙 때 두는 이유를 말합니다',
          steps: [
            { id: '4a', page: 'retrieval', href: 'lab-search-retrieval.html#sec-funnel', short: '뜻 질의의 BM25와 kNN',
              do: '「후보군 추출」에서 뜻 예시 버튼(뜻 3)을 누릅니다',
              see: 'BM25 열은 속성 단어 「방수」만 맞는 문서로 채워져 정답에서 빗나가고 kNN 열에 정답이 파란 글씨로 나옵니다' },
            { id: '4b', page: 'retrieval', href: 'lab-search-retrieval.html#sec-cut', short: '서빙 컷 다시 자르기',
              do: 'group_cnt 컷을 11에서 3으로 내리고 「다시 자르기」를 누릅니다',
              see: '컷을 통과한 후보 수가 늘고 재색인은 일어나지 않습니다' },
            { id: '4c', page: 'console', href: 'lab-search-console.html#sec-console', short: 'explain 프리셋',
              do: '「질의 콘솔」에서 프리셋 explain을 고른 뒤 「보내기」를 누릅니다',
              see: '응답에 idf 항과 tf 항이 나오고 길이 정규화에 쓰는 b, dl, avgdl은 tf 항 안에 나옵니다' },
            { id: '4d', page: 'console', href: 'lab-search-console.html#sec-console', short: 'rrf retriever 프리셋',
              do: '프리셋 rrf retriever를 골라 보냅니다',
              see: '라이선스 때문에 403 오류가 나므로 이 랩에서는 RRF를 API가 계산합니다' },
            { id: '4e', page: 'experiments', href: 'lab-search-experiments.html#exp-bm25_knn_rrf', short: 'BM25, kNN, RRF 비교',
              do: '19번 실험(BM25, kNN, RRF)의 버튼 하나를 누릅니다',
              see: '질의 종류마다 10개 중 정답을 찾은 수가 나오는데, 뜻 질의는 kNN 쪽 수가 큽니다' },
            { id: '4f', page: 'experiments', href: 'lab-search-experiments.html#exp-prefeatures', short: '미리 색인한 피처',
              do: '20번 실험(미리 색인한 피처와 서빙 컷)의 버튼 하나를 누릅니다',
              see: '컷을 바꿔도 재색인 없이 후보 수가 바뀝니다' },
            { id: '4g', page: 'experiments', href: 'lab-search-experiments.html#exp-filter_cache', short: '필터 캐시와 사전 필터',
              do: '21번 실험(필터 캐시와 kNN 사전 필터)의 버튼을 누릅니다',
              see: '사후 필터는 돌아온 수가 k에 모자라고 사전 필터는 k를 채웁니다' },
            { id: '4h', page: 'experiments', href: 'lab-search-experiments.html#exp-nori', short: 'nori 분석기',
              do: '22번 실험(nori 분석기)의 버튼을 누릅니다',
              see: '「데님팬츠」로 청바지 문서를 찾는 반면 「노트」는 노트북 문서까지 끌어옵니다' },
          ],
        },
        {
          n: 5, title: '전체 흐름과 면접', ready: true,
          say: '검색 시스템을 상자 6개로 그리고 숫자 3개를 말합니다',
          steps: [
            { id: '5a', page: 'experiments', href: 'lab-search-experiments.html#exp-end_to_end', short: '후보군 추출 전 과정',
              do: '23번 실험(후보군 추출 전 과정)의 버튼 하나를 누릅니다',
              see: '단계마다 걸린 ms와 최종 10개의 점수 항 6개가 나옵니다' },
            { id: '5b', page: 'experiments', href: 'lab-search-experiments.html#exp-model_rollout', short: '모델 교체 틀린 순서',
              do: '24번 실험(모델 교체 순서)의 틀린 순서 버튼을 누릅니다',
              see: 'recall이 0으로 떨어졌다가 인덱스를 교체한 뒤 돌아옵니다' },
            { id: '5c', page: 'experiments', href: 'lab-search-experiments.html#exp-model_rollout', short: '모델 교체 맞는 순서',
              do: '24번 실험의 맞는 순서 버튼을 누릅니다',
              see: 'recall이 처음 값 그대로입니다' },
            { id: '5d', page: 'interview', href: 'lab-search-interview.html', short: '2분 설명 연습',
              do: '「면접 준비」 페이지의 순서대로 2분 동안 소리 내어 설명합니다',
              see: '상자 6개와 숫자 3개가 막힘없이 나오면 끝납니다' },
            { id: '5e', page: 'index', href: 'lab-search-index.html#sec-arch', short: '빈 그림 그리기',
              do: '개요 페이지에서 「빈 그림」을 누르고 종이에 그린 뒤 「답 보기」를 누릅니다',
              see: '화살표 글자 12개 중 몇 개를 맞혔는지 셉니다' },
          ],
        },
      ],
    },
    {
      id: 'targeting', title: '타겟팅과 예측', short: '타겟팅', ready: true,
      groups: [
        ['시작', ['index']],
        ['타겟팅', ['conditions', 'segments', 'pool']],
        ['예측과 경매', ['predict', 'auction', 'unified']],
      ],
      pages: pagesOf('targeting'),
      rounds: [],
    },
    {
      id: 'agent', title: '에이전트 랩', short: '에이전트', ready: true,
      groups: [
        ['단계 9개', ['index']],
      ],
      pages: pagesOf('agent'),
      rounds: [
        {
          n: 1, title: '요청 하나의 흐름', ready: true,
          say: '요청 한 줄이 판정, 키워드 생성, 검색, 재랭킹을 거쳐 세그먼트가 되는 순서와 LLM이 불리는 3곳을 말합니다',
          steps: [
            { id: '1a', page: 'index', href: 'lab-agent-index.html#ask', short: '1~4번 한 번에 실행',
              do: '「요청 입력」에서 예시 「캠핑 요리를 즐기는 사람」을 고르고 「1~4번 한 번에 실행」을 누릅니다',
              see: '1번 판정이 SUPPORTED로 나오고 2번에서 키워드 6개, 3번에서 후보 12개가 나온 뒤 4번에서 「캠핑 조리도구 구매 관심」과 「밀키트와 간편식 관심」 2개가 남습니다' },
            { id: '1b', page: 'index', href: 'lab-agent-index.html#s1', short: '출력 형식 3가지',
              do: '1번의 출력 형식을 「형식 지정 없음」과 「tool calling」으로 바꿔 가며 「LLM 호출」을 누릅니다',
              see: '형식 지정 없음에서는 긴 글이 나와 「읽지 못함」이 되고, tool calling에서는 글 대신 tool_calls가 오며 입력 토큰이 219에서 483으로 늘어납니다' },
            { id: '1c', page: 'index', href: 'lab-agent-index.html#s1', short: '프롬프트 v1과 v2',
              do: '출력 형식을 「프롬프트로 JSON 요청」으로 되돌리고 예시를 「차에서 자는 차박 여행을 준비하는 사람」으로 바꾼 뒤 프롬프트 v1과 v2로 한 번씩 「LLM 호출」을 누릅니다',
              see: 'v1에서는 UNSUPPORTED가 나오고 예시 8개가 든 v2에서는 SUPPORTED가 나옵니다' },
            { id: '1d', page: 'index', href: 'lab-agent-index.html#s2', short: '검사에 걸린 답',
              do: '예시를 「캠핑 요리를 즐기는 사람」으로 되돌리고 2번의 「LLM 호출」을 누릅니다',
              see: '시도가 2번 나옵니다. 첫 답에 한자가 섞여 검사에 걸렸고 시도 2의 입력 칸 아래쪽에 그 답과 틀린 이유가 붙어 있습니다' },
            { id: '1e', page: 'index', href: 'lab-agent-index.html#s3', short: '두 검색을 합친 순위',
              do: '3번의 「검색 실행」을 누르고 「키워드마다 두 검색이 찾은 상위 3개」를 펼칩니다',
              see: '후보 12개가 RRF 점수 순서로 나오고 키워드마다 임베딩 검색과 BM25가 찾은 세그먼트가 따로 보입니다' },
            { id: '1f', page: 'index', href: 'lab-agent-index.html#s4', short: '재랭킹이 남긴 것',
              do: '4번의 「LLM 호출」을 누릅니다',
              see: '후보 12개 가운데 2개가 이유와 함께 남고 입력 칸에는 후보 12개의 이름과 설명이 모두 들어 있습니다' },
            { id: '1g', page: 'index', href: 'lab-agent-index.html#ask', short: '처리할 수 없는 요청',
              do: '예시를 「전환율이 높을 것 같은 유저를 찾아 줘」로 바꾸고 「1~4번 한 번에 실행」을 누릅니다',
              see: '1번에서 UNSUPPORTED로 끝나고 2~4번은 실행되지 않습니다' },
          ],
        },
        {
          n: 2, title: 'MCP와 A2A', ready: true,
          say: 'MCP가 도구 목록을 주고받는 방식과 A2A가 오래 걸리는 일을 맡기는 방식을 요청 이름과 함께 말합니다',
          steps: [
            { id: '2a', page: 'index', href: 'lab-agent-index.html#s5', short: '도구 목록 받기',
              do: '5번의 「tools/list」를 누릅니다',
              see: '도구 3개(find_segments, list_segments, get_segment)의 이름, 설명, 입력 스키마가 옵니다' },
            { id: '2b', page: 'index', href: 'lab-agent-index.html#s5', short: '도구 실행',
              do: '「tools/call find_segments」를 누릅니다',
              see: '1~4번이 서버 안에서 실행된 결과가 content 안에 글로 담겨 옵니다' },
            { id: '2c', page: 'index', href: 'lab-agent-index.html#s5', short: 'LLM이 고른 도구',
              do: '질문을 3가지로 바꿔 가며 「LLM에게 도구를 주고 질문」을 누릅니다',
              see: '질문에 따라 LLM이 find_segments, get_segment, list_segments를 하나씩 고릅니다' },
            { id: '2d', page: 'index', href: 'lab-agent-index.html#s6', short: 'agent card',
              do: '6번의 「agent card 받기」를 누릅니다',
              see: '에이전트의 이름, 할 수 있는 일(skills), 요청을 보낼 url이 적힌 JSON 한 장이 옵니다' },
            { id: '2e', page: 'index', href: 'lab-agent-index.html#s6', short: '작업 맡기기와 상태 조회',
              do: '「SendMessage」를 누른 뒤 바로 「GetTask」를 누르고 10초쯤 뒤에 「GetTask」를 한 번 더 누릅니다',
              see: '작업 상태가 SUBMITTED, WORKING, COMPLETED 순서로 바뀌고 마지막 응답의 artifacts에 찾은 유저 수와 유저 ID 10개가 있습니다' },
          ],
        },
        {
          n: 3, title: '평가, 증류, 미세조정', ready: true,
          say: '프롬프트와 모델을 정답 세트로 비교하는 방법, LLM의 답으로 작은 모델을 학습하는 증류, 작은 LLM의 가중치를 고치는 SFT와 DPO를 숫자와 함께 말합니다',
          steps: [
            { id: '3a', page: 'index', href: 'lab-agent-index.html#s7', short: '비교표 읽기',
              do: '7번의 비교표에서 작은 모델의 v1 줄과 v2 줄, 큰 모델의 v1 줄을 읽습니다',
              see: '다수결 정답이 작은 모델은 v1에서 17 / 20, v2에서 20 / 20이고 큰 모델은 v1에서 18 / 20입니다' },
            { id: '3b', page: 'index', href: 'lab-agent-index.html#s7', short: '요청별 결과',
              do: '평가 「판정」, 작은 모델, 프롬프트 v1을 고르고 「평가 결과 보기」를 누른 뒤 요청별 결과를 펼칩니다',
              see: '틀린 3건과 3번의 답이 서로 달랐던 요청 2건이 표에서 보입니다' },
            { id: '3c', page: 'index', href: 'lab-agent-index.html#s8', short: '증류 학습',
              do: '8번의 「학습 실행」을 누릅니다',
              see: 'AUC 0.877, 「1위를 LLM도 골랐음」 35 / 40(검색 1위를 그대로 쓰면 24 / 40), 요청 하나에 걸린 시간 0.3ms가 나옵니다' },
            { id: '3d', page: 'index', href: 'lab-agent-index.html#s8', short: 'LLM과 나란히 비교',
              do: '「지금 요청으로 LLM과 비교」를 누릅니다',
              see: '같은 후보 12개에서 LLM과 LightGBM이 고른 세그먼트와 걸린 시간이 나란히 나옵니다' },
            { id: '3e', page: 'index', href: 'lab-agent-index.html#s9', short: '학습 데이터',
              do: '9번의 「학습 데이터 보기」를 누릅니다',
              see: '연습 요청 296건 가운데 222건이 SFT 학습에 쓰이고 예시 1건의 입력과 모범 답이 글자열 그대로 나옵니다' },
            { id: '3f', page: 'index', href: 'lab-agent-index.html#s9', short: 'SFT',
              do: '「SFT 실행」을 누른 뒤 「세 모델 평가」를 누릅니다',
              see: '손실이 1.47에서 0.25로 내려가고 정답 세트가 학습 전 10 / 20에서 SFT 뒤 18 / 20이 됩니다' },
            { id: '3g', page: 'index', href: 'lab-agent-index.html#s9', short: 'DPO',
              do: '「DPO 실행」을 누른 뒤 「세 모델 평가」를 다시 누릅니다',
              see: '선호 쌍 13개가 나오고 「확률대로 뽑은 답」이 110 / 120에서 115 / 120으로 늘어납니다' },
            { id: '3h', page: 'index', href: 'lab-agent-index.html#s9', short: '세 모델의 답',
              do: '예시를 「30대 남성 중에서 골프를 시작하려는 사람」으로 바꾸고 「지금 요청으로 비교」를 누릅니다',
              see: '학습 전 모델은 SUPPORTED라고 답하고 SFT 뒤와 DPO 뒤 모델은 PARTIAL이라고 답합니다' },
          ],
        },
      ],
    },
  ];

  // 실험 20개. 번호순이고 rec 는 랩에서 기록해 둔 응답을 재생하는 것이다.
  const KEYS = ['sample', 'duplicate', 'out_of_order', 'late', 'flood', 'pause', 'replay', 'batch', 'recommend', 'slow',
    'hot', 'scale', 'ratelimit', 'auth', 'breaker', 'dlq', 'bulkhead', 'coalesce', 'redis_split', 'history_budget'];
  const REC = ['batch', 'bulkhead', 'coalesce', 'redis_split'];
  const pipeline = {};
  KEYS.forEach((k, i) => { pipeline[k] = { n: i + 1, src: REC.indexOf(k) >= 0 ? 'rec' : 'sim', ready: true }; });
  // 검색 랩의 실험 24개. 번호순이고 모두 원본 랩에서 기록한 응답을 재생한다
  const SEARCH_KEYS = ['analyze_inverted', 'text_keyword', 'refresh_translog', 'query_filter', 'update_identity', 'shards_fixed', 'scatter_gather', 'deep_paging',
    'rejections', 'shard_counts', 'replicas', 'routing', 'node_down', 'segments_forcemerge', 'live_vs_swap', 'alias_rollback', 'write_read_split', 'bulk_refresh',
    'bm25_knn_rrf', 'prefeatures', 'filter_cache', 'nori', 'end_to_end', 'model_rollout'];
  const search = {};
  SEARCH_KEYS.forEach((k, i) => { search[k] = { n: i + 1, src: 'rec', ready: true }; });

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
  const recPages = { pipeline: ['experiments', 'console', 'latency', 'monitor', 'flink', 'batch', 'features', 'training', 'two-tower', 'serving', 'contract', 'deploy'],
    search: ['index', 'anatomy', 'console', 'swap', 'retrieval', 'experiments'], agent: ['index'] };
  // recPages 의 페이지마다 맨 위 줄이 LabRec.parts 의 몇째 기록 파일 값(기록한 날과 그때 쌓여 있던 양)을 쓰는지. 적지 않은 페이지는 0(첫 파일)이다
  const recPart = { pipeline: { flink: 1, batch: 1, features: 1, training: 1, 'two-tower': 1, serving: 1, contract: 1, deploy: 1 } };
  // 단추를 기록한 순서가 화면에 드러나는 페이지, 곧 기록 재생에 장면이 있는 페이지의 키다. 틀이 이 페이지의 맨 위 줄 바로 다음에 notices.recOrder 줄을 그린다.
  // recPages 에도 있어야 한다. 장면이 없는 페이지는 둘째 기록 파일을 써도 넣지 않는다
  const scenePages = { pipeline: ['batch', 'features', 'training', 'serving', 'contract'], search: ['swap', 'experiments'] };

  // 틀이 그리는 안내 줄의 글. 칸이 없거나 빈 문자열이면 그 안내를 그리지 않는다.
  //   storage      브라우저가 저장을 막았을 때 회차 띠 아래 한 줄. 표지에서는 회차 길잡이 상자 위 한 줄
  //   resetFailed  「처음으로 되돌리기」가 실패했을 때의 글
  //   rec          기록 재생 카드의 결과 아래 한 줄. 카드 밖 결과 칸(API 테스트의 받은 JSON 칸)도 기록한 값을 그리는 동안 아래에 한 줄
  //   recPage      recPages 의 페이지 맨 위 한 줄(파이프라인 랩 꼴). {date}, {kafka}, {pairs} 는 틀이 기록 파일의 값으로 채운다
  //   recPageLab   랩마다 다른 맨 위 한 줄. { 랩: 글 } 이고 그 랩의 글이 있으면 recPage 대신 쓴다. {date} 말고 {이름} 은 기록 파일 lab 칸의 같은 이름 숫자로 채우며,
  //                채우지 못하는 자리가 하나라도 있으면 줄을 그리지 않는다
  //   notRecorded  기록 재생에 기록에 없는 요청이 왔을 때(409 lab_not_recorded) 결과 칸과 API 테스트 상태 줄의 글
  //   recSettings  기록에는 있는 요청인데 그 단추가 바꾸지 않는 설정이 처음 값과 다를 때(409 의 reason 이 settings) 같은 두 자리의 글
  //   notListed    API 테스트에서 예시 목록에 없는 요청(또는 준비 중인 예시)을 보내려 할 때 상태 줄의 글. 요청은 보내지 않는다
  //   originOnly   블로그 판에서 없앤 조작부(offOrigin) 바로 뒤에 붙이는 작은 줄의 글
  //   recOrder     scenePages 의 페이지에서 recPage 줄 바로 다음 한 줄. 단추를 기록한 순서를 알린다
  //   recReset     recOrder 줄 끝 단추의 글. 이 랩의 기록 재생 장면만 처음으로 되돌린다. 비면 단추를 그리지 않는다
  //   recResetTip  그 단추의 title(마우스를 올렸을 때 설명)
  //   recResetTipLab  랩마다 다른 단추 title. { 랩: 글 } 이고 그 랩의 글이 있으면 recResetTip 대신 쓴다
  const notices = {
    storage: '이 브라우저는 저장이 막혀 있어 체크한 기록과 가상 랩에 보낸 이벤트가 페이지를 옮기면 사라집니다.',
    resetFailed: '처음 상태로 되돌리지 못했습니다. 페이지를 새로 고친 뒤 다시 누릅니다.',
    rec: '원본 랩에서 한 번 기록한 값이라 누를 때마다 같은 결과가 나옵니다.',
    recPage: '이 페이지의 측정값은 {date}에 원본 랩에서 기록했습니다. 그때 랩에는 Kafka 메시지 {kafka}건과 시청 기록 {pairs}건이 쌓여 있었습니다.',
    notRecorded: '이 요청은 기록에 없습니다. 기록 재생은 원본 랩에서 기록해 둔 요청에만 답합니다.',
    recSettings: '지금 켜 둔 설정이 기록할 때와 달라 기록을 보여 주지 않습니다. 「처음으로 되돌리기」를 누른 뒤 다시 시도합니다.',
    notListed: '가상 랩은 목록에 있는 예시 요청만 답합니다. 목록에서 다시 고릅니다.',
    recPageLab: {
      search: '이 페이지의 상태 값과 측정값은 {date}에 원본 랩에서 기록했습니다. 기록을 시작할 때 읽기 인덱스에는 문서 {docs}건이 들어 있었습니다.',
      agent: '이 페이지의 응답은 {date}에 원본 랩에서 기록했습니다. 예시 요청 {queries}개를 작은 모델로 보낸 결과이고 그때 랩에는 세그먼트 {segments}개와 정답 {golden}건이 있었습니다. 7번 평가와 9번 미세조정은 그 전에 원본 랩에서 실행해 저장해 둔 결과입니다.',
    },
    originOnly: '원본 랩에서만',
    recOrder: '이 페이지의 단추는 원본 랩에서 순서대로 한 번씩 눌러 기록한 것이라 순서를 건너뛰어 누르면 앞 단추의 결과가 이미 든 화면이 나옵니다.',
    recReset: '누르기 전으로 되돌리기',
    recResetTip: '이 랩의 기록 재생 단추를 누르기 전 처음 화면으로 돌아갑니다. 가상 랩에 보낸 이벤트와 체크한 기록은 남습니다.',
    recResetTipLab: {
      search: '이 랩의 기록 재생 단추를 누르기 전 처음 화면으로 돌아갑니다. 체크한 기록은 남습니다.',
    },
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

  return { labs: labs, exps: { pipeline: pipeline, search: search }, cards: cards, pending: pending, gone: gone, cover: cover, recPages: recPages, recPart: recPart, scenePages: scenePages, offOrigin: offOrigin, notices: notices };
});
