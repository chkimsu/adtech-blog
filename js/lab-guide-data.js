// ===================================================================
// 랩 길잡이 데이터 — 랩, 페이지, 회차, 단계, 실험
//   js/lab-guide-data.js
//
// 데이터만 둔다. 계산은 js/lab-shell.js 의 logic 이 맡는다.
// 준비되지 않은 회차는 제목과 단계 수만 두고, 단계 문장은 준비되면 채운다.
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
  const READY = { easy: 'sim', index: 'sim', trace: 'sim', experiments: 'sim', inspect: 'sim', console: 'sim', latency: 'rec', monitor: 'rec', glossary: null, redis: null, bypass: null, concepts: null, depth: null, logs: null, interview: null, platform: null, 'system-design': null };
  // 준비된 페이지에서 아직 쓸 수 없는 조작부의 선택자다. 가상 랩이 아직 답하지 않는 경로를 부르거나
  // 누른 값을 엔진이 쓰지 않는 조작부이고, 틀이 그 조작부를 끈다. 그 경로가 준비되면 여기서 뺀다.
  const HOLD = {};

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
        { n: 4, title: 'Flink와 배치', ready: false, count: 7 },
        { n: 5, title: '학습, 배포, 모델 API, 면접', ready: false, count: 13 },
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
  // 모니터링(monitor)은 알림 상태와 단계별 측정값(걸린 시간, p99)을 기록이 답하고 상태 코드와 건수는 가상 랩이 답한다
  const recPages = { pipeline: ['experiments', 'console', 'latency', 'monitor'] };

  // 틀이 그리는 안내 줄의 글. 칸이 없거나 빈 문자열이면 그 안내를 그리지 않는다.
  //   storage      브라우저가 저장을 막았을 때 회차 띠 아래 한 줄. 표지에서는 회차 길잡이 상자 위 한 줄
  //   resetFailed  「처음으로 되돌리기」가 실패했을 때의 글
  //   rec          기록 재생 카드의 결과 아래 한 줄. 카드 밖 결과 칸(API 테스트의 받은 JSON 칸)도 기록한 값을 그리는 동안 아래에 한 줄
  //   recPage      recPages 의 페이지 맨 위 한 줄. {date}, {kafka}, {pairs} 는 틀이 기록 파일의 값으로 채운다
  //   notRecorded  기록 재생에 기록에 없는 요청이 왔을 때(409 lab_not_recorded) 결과 칸과 API 테스트 상태 줄의 글
  //   recSettings  기록에는 있는 요청인데 그 단추가 바꾸지 않는 설정이 처음 값과 다를 때(409 의 reason 이 settings) 같은 두 자리의 글
  //   notListed    API 테스트에서 예시 목록에 없는 요청(또는 준비 중인 예시)을 보내려 할 때 상태 줄의 글. 요청은 보내지 않는다
  const notices = {
    storage: '이 브라우저는 저장이 막혀 있어 체크한 기록과 가상 랩에 보낸 이벤트가 페이지를 옮기면 사라집니다.',
    resetFailed: '처음 상태로 되돌리지 못했습니다. 페이지를 새로 고친 뒤 다시 누릅니다.',
    rec: '원본 랩에서 한 번 기록한 값이라 누를 때마다 같은 결과가 나옵니다.',
    recPage: '이 페이지의 측정값은 {date}에 원본 랩에서 기록했습니다. 그때 랩에는 Kafka 메시지 {kafka}건과 시청 기록 {pairs}건이 쌓여 있었습니다.',
    notRecorded: '이 요청은 기록에 없습니다. 기록 재생은 원본 랩에서 기록해 둔 요청에만 답합니다.',
    recSettings: '지금 켜 둔 설정이 기록할 때와 달라 기록을 보여 주지 않습니다. 「처음으로 되돌리기」를 누른 뒤 다시 시도합니다.',
    notListed: '가상 랩은 목록에 있는 예시 요청만 답합니다. 목록에서 다시 고릅니다.',
  };

  // 화면이 부르지만 가상 랩이 아직 답하지 않는 경로. 줄마다 [메서드, 경로 틀]이고 틀의 {x} 는 경로 한 마디다.
  // 준비 안 된 카드와 꺼 둔 조작부가 부르는 경로이며, 엔진의 경로 표(LabSimPipeline.ROUTES)에 더하거나 기록 파일(LAB_REC_PIPELINE)이
  // 답하게 되면 여기서 뺀다. scripts/check-lab-routes.js 가 화면 코드, 이 목록, 경로 표, 기록 파일을 대조한다. 순서는 화면 코드에 처음 나오는 순서다.
  // API 테스트의 예시 목록(화면 코드의 PRESETS)에서 이 목록에 맞는 예시는 고를 수도 보낼 수도 없다(「준비 중」이 붙는다)
  const pending = {
    pipeline: [
      ['POST', '/model/predict-pair'], ['POST', '/model/predict'], ['GET', '/model/info'], ['POST', '/model/train'], ['GET', '/model/runs'],
      ['POST', '/model/reload'], ['POST', '/model-api/v0/score-all'], ['GET', '/model/log'], ['POST', '/batch/sql'], ['POST', '/model/build'],
      ['POST', '/model/reset-stats'], ['GET', '/model/servers'],
      ['GET', '/retrieval/status'], ['GET', '/retrieval/search'], ['GET', '/retrieval/point'],
      ['POST', '/catalog/videos'], ['DELETE', '/catalog/videos/ent999'], ['POST', '/retrieval/reindex'], ['POST', '/retrieval/bench'],
      ['GET', '/flink/status'], ['POST', '/flink/send/{x}'], ['POST', '/flink/tick'], ['POST', '/flink/savepoint'],
      ['GET', '/batch/dates'], ['GET', '/batch/runs'], ['GET', '/batch/log'], ['GET', '/batch/partitions'], ['GET', '/batch/compare'],
      ['GET', '/batch/trainset'], ['POST', '/batch/backfill'], ['POST', '/batch/run'],
    ],
  };

  // 회차의 마지막 단계 다음에 가는 표지 링크
  const cover = { href: 'labs.html#guide', label: '표지의 회차 길잡이' };

  return { labs: labs, exps: { pipeline: pipeline }, cards: cards, pending: pending, cover: cover, recPages: recPages, notices: notices };
});
