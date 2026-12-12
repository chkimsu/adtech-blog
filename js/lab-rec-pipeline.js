// 파이프라인 랩을 실행해 2026-12-10에 기록한 응답과 측정값이다. 원본 랩의 scripts/record-lab.py 가 쓴 파일이라 손으로 고치지 않고, 다시 기록하면 파일 전체를 바꾼다
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LAB_REC_PIPELINE = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    "recorded_at": "2026-12-10",
    "lab": {
      "kafka_end_total": 5340,
      "feature_pairs": 708
    },
    "items": [
      {
        "m": "POST",
        "p": "/experiment/single-vs-batch?n=100",
        "when": {},
        "status": 200,
        "body": {
          "n": 100,
          "redis": {
            "single_ms": 6.77,
            "batch_ms": 0.98,
            "single_round_trips": 100,
            "batch_round_trips": 1,
            "speedup": 6.9
          },
          "model": {
            "single_ms": 1.11,
            "batch_ms": 0.21,
            "speedup": 5.2
          },
          "same_result": true
        }
      },
      {
        "m": "POST",
        "p": "/chaos/burst?n=200&concurrency=50&client=noisy&quiet_n=20",
        "when": {
          "bulkhead_client": "0",
          "model_pool": "0"
        },
        "status": 200,
        "body": {
          "client": "noisy",
          "sent": 200,
          "concurrency": 50,
          "same_user": false,
          "ms": 681,
          "noisy": {
            "status_counts": {
              "200": 200
            },
            "p50_ms": 126.2,
            "p99_ms": 183.6,
            "answers": {
              "model": 200
            }
          },
          "quiet": {
            "sent": 20,
            "status_counts": {
              "200": 20
            },
            "p50_ms": 25.8,
            "p99_ms": 141.3,
            "max_ms": 141.3
          },
          "model_requests_delta": 51,
          "api_model_calls_delta": 51,
          "score_requests_delta": 51,
          "followers_delta": 0,
          "rejected_delta": 0,
          "model_full_delta": 0,
          "ctl": {
            "bulkhead_client": "0",
            "model_pool": "0",
            "coalesce_ms": "0",
            "model_backend": "bentoml"
          }
        }
      },
      {
        "m": "POST",
        "p": "/chaos/burst?n=200&concurrency=50&client=noisy&quiet_n=20",
        "when": {
          "bulkhead_client": "10",
          "model_pool": "4"
        },
        "status": 200,
        "body": {
          "client": "noisy",
          "sent": 200,
          "concurrency": 50,
          "same_user": false,
          "ms": 769,
          "noisy": {
            "status_counts": {
              "200": 198,
              "429": 2
            },
            "p50_ms": 132.0,
            "p99_ms": 194.0,
            "answers": {
              "model": 146,
              "model_full": 52
            }
          },
          "quiet": {
            "sent": 20,
            "status_counts": {
              "200": 20
            },
            "p50_ms": 35.0,
            "p99_ms": 93.8,
            "max_ms": 93.8
          },
          "model_requests_delta": 156,
          "api_model_calls_delta": 156,
          "score_requests_delta": 156,
          "followers_delta": 0,
          "rejected_delta": 2,
          "model_full_delta": 62,
          "ctl": {
            "bulkhead_client": "10",
            "model_pool": "4",
            "coalesce_ms": "0",
            "model_backend": "bentoml"
          }
        }
      },
      {
        "m": "POST",
        "p": "/chaos/burst?client=burst&quiet_n=0&n=50&concurrency=50",
        "when": {
          "coalesce_ms": "0"
        },
        "status": 200,
        "body": {
          "client": "burst",
          "sent": 50,
          "concurrency": 50,
          "same_user": false,
          "ms": 201,
          "noisy": {
            "status_counts": {
              "200": 50
            },
            "p50_ms": 157.5,
            "p99_ms": 189.1,
            "answers": {
              "model": 50
            }
          },
          "quiet": {
            "sent": 0,
            "status_counts": {},
            "p50_ms": null,
            "p99_ms": null,
            "max_ms": null
          },
          "model_requests_delta": 50,
          "api_model_calls_delta": 50,
          "score_requests_delta": 50,
          "followers_delta": 0,
          "rejected_delta": 0,
          "model_full_delta": 0,
          "ctl": {
            "bulkhead_client": "0",
            "model_pool": "0",
            "coalesce_ms": "0",
            "model_backend": "bentoml"
          }
        }
      },
      {
        "m": "POST",
        "p": "/chaos/burst?client=burst&quiet_n=0&n=50&concurrency=50",
        "when": {
          "coalesce_ms": "20"
        },
        "status": 200,
        "body": {
          "client": "burst",
          "sent": 50,
          "concurrency": 50,
          "same_user": false,
          "ms": 166,
          "noisy": {
            "status_counts": {
              "200": 50
            },
            "p50_ms": 150.5,
            "p99_ms": 158.3,
            "answers": {
              "leader": 50
            }
          },
          "quiet": {
            "sent": 0,
            "status_counts": {},
            "p50_ms": null,
            "p99_ms": null,
            "max_ms": null
          },
          "model_requests_delta": 3,
          "api_model_calls_delta": 3,
          "score_requests_delta": 50,
          "followers_delta": 0,
          "rejected_delta": 0,
          "model_full_delta": 0,
          "ctl": {
            "bulkhead_client": "0",
            "model_pool": "0",
            "coalesce_ms": "20",
            "model_backend": "bentoml"
          }
        }
      },
      {
        "m": "POST",
        "p": "/chaos/burst?client=burst&quiet_n=0&n=30&concurrency=30&same_user=1",
        "when": {
          "coalesce_ms": "20"
        },
        "status": 200,
        "body": {
          "client": "burst",
          "sent": 30,
          "concurrency": 30,
          "same_user": true,
          "ms": 80,
          "noisy": {
            "status_counts": {
              "200": 30
            },
            "p50_ms": 50.5,
            "p99_ms": 71.9,
            "answers": {
              "leader": 2,
              "follower": 28
            }
          },
          "quiet": {
            "sent": 0,
            "status_counts": {},
            "p50_ms": null,
            "p99_ms": null,
            "max_ms": null
          },
          "model_requests_delta": 2,
          "api_model_calls_delta": 2,
          "score_requests_delta": 2,
          "followers_delta": 28,
          "rejected_delta": 0,
          "model_full_delta": 0,
          "ctl": {
            "bulkhead_client": "0",
            "model_pool": "0",
            "coalesce_ms": "20",
            "model_backend": "bentoml"
          }
        }
      },
      {
        "m": "POST",
        "p": "/chaos/redis-pause?store=cache&sec=5",
        "when": {},
        "status": 200,
        "body": {
          "store": "cache",
          "paused_sec": 5.0,
          "container": "cp-redis-cache",
          "note": "멈춘 동안에는 그 Redis로 가는 명령이 모두 기다리지만 캐시 쪽은 API가 200ms만 기다린 뒤 건너뜁니다"
        }
      },
      {
        "m": "POST",
        "p": "/chaos/redis-pause?store=feat&sec=5",
        "when": {},
        "status": 200,
        "body": {
          "store": "feat",
          "paused_sec": 5.0,
          "container": "cp-redis",
          "note": "멈춘 동안에는 그 Redis로 가는 명령이 모두 기다리지만 캐시 쪽은 API가 200ms만 기다린 뒤 건너뜁니다"
        }
      },
      {
        "m": "GET",
        "p": "/monitor/alerts",
        "when": {},
        "status": 200,
        "body": {
          "rules": [
            {
              "name": "KafkaLagHigh",
              "state": "inactive",
              "expr": "sum(kafka_consumer_lag) > 300",
              "for_sec": 20,
              "summary": "처리기가 따라가지 못해 lag 합계가 {{ $value }}건(기준 300)이므로 처리기나 파티션을 늘립니다",
              "severity": "warning",
              "group": "포화",
              "active": []
            },
            {
              "name": "ApiP99High",
              "state": "inactive",
              "expr": "histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket{path=~\"/features.*|/recommend.*\"}[1m]))) > 0.15",
              "for_sec": 30,
              "summary": "조회와 추천의 p99가 {{ $value | humanizeDuration }}(기준 150ms)이므로 구간별 p99로 어디가 늦는지 확인합니다",
              "severity": "warning",
              "group": "지연",
              "active": []
            },
            {
              "name": "FallbackRatioHigh",
              "state": "inactive",
              "expr": "sum(rate(recommend_total{source=\"fallback\"}[1m])) / sum(rate(recommend_total[1m])) > 0.05",
              "for_sec": 30,
              "summary": "추천의 {{ $value | humanizePercentage }}가 폴백(기준 5%)이라 덜 좋은 답이 조용히 나가고 있습니다",
              "severity": "warning",
              "group": "오류",
              "active": []
            },
            {
              "name": "BreakerOpen",
              "state": "inactive",
              "expr": "breaker_state == 2",
              "for_sec": 0,
              "summary": "모델 서버 서킷 브레이커가 열려 모델 서버를 부르지 않고 폴백으로 답하는 중입니다",
              "severity": "critical",
              "group": "오류",
              "active": []
            },
            {
              "name": "Gateway429Burst",
              "state": "inactive",
              "expr": "sum(increase(gateway_blocked{kind=~\"429.*\"}[1m])) > 20",
              "for_sec": 0,
              "summary": "지난 1분에 429로 막은 요청이 {{ $value }}건으로, 한 호출자가 요청을 대량으로 보내고 있을 수 있습니다",
              "severity": "info",
              "group": "트래픽",
              "active": []
            },
            {
              "name": "ProcessorDown",
              "state": "inactive",
              "expr": "processor_alive == 0",
              "for_sec": 20,
              "summary": "처리기 심장박동이 없습니다. 처리기가 멈췄거나(6번 실험) 죽어 lag가 자라기 시작합니다",
              "severity": "critical",
              "group": "포화",
              "active": []
            },
            {
              "name": "DlqGrowing",
              "state": "inactive",
              "expr": "increase(processor_stat{field=\"dlq\"}[5m]) > 0",
              "for_sec": 0,
              "summary": "처리기가 깨진 메시지를 DLQ로 보냈으므로({{ $value }}건/5분) 저장소 조회 페이지의 DLQ 절에서 원문과 이유를 확인합니다",
              "severity": "warning",
              "group": "오류",
              "active": []
            }
          ],
          "firing": 0,
          "pending": 0
        }
      },
      {
        "m": "GET",
        "p": "/monitor/health",
        "when": {},
        "status": 200,
        "body": {
          "prometheus": true,
          "grafana": true
        }
      },
      {
        "m": "POST",
        "p": "/latency/ladder?n=200",
        "when": {},
        "status": 200,
        "body": {
          "rows": [
            {
              "key": "mem_dict",
              "what": "딕셔너리에서 값 하나 꺼내기",
              "kind": "메모리",
              "p50_us": 0.042,
              "p99_us": 0.064,
              "n": 200,
              "note": "파이썬 객체 하나를 찾는 시간이며 1,000번을 측정해서 나눈 값입니다"
            },
            {
              "key": "mem_copy",
              "what": "메모리에서 1MB 복사",
              "kind": "메모리",
              "p50_us": 32.667,
              "p99_us": 219.336,
              "n": 200,
              "note": "메모리 대역폭이 정하는 값입니다"
            },
            {
              "key": "cpu_json",
              "what": "추천 응답 JSON 만들기 (10건)",
              "kind": "CPU",
              "p50_us": 10.625,
              "p99_us": 24.792,
              "n": 200,
              "note": "응답을 글자로 바꾸는 일도 계산입니다"
            },
            {
              "key": "cpu_numpy",
              "what": "API 안에서 numpy로 30행 점수",
              "kind": "CPU",
              "p50_us": 118.293,
              "p99_us": 410.089,
              "n": 200,
              "note": "네트워크 없이 이 프로세스에서 계산합니다"
            },
            {
              "key": "disk_cache",
              "what": "파일 4KB 읽기, 페이지 캐시에 있을 때",
              "kind": "디스크",
              "p50_us": 0.708,
              "p99_us": 1.459,
              "n": 200,
              "note": "운영체제가 메모리에 올려 둔 파일 조각을 읽으므로 디스크에 가지 않습니다"
            },
            {
              "key": "disk_cold",
              "what": "파일 4KB 읽기, 캐시를 비운 뒤",
              "kind": "디스크",
              "p50_us": 30.584,
              "p99_us": 61.667,
              "n": 200,
              "note": "가상 머신의 페이지 캐시를 비우고 읽지만 맥 쪽 캐시가 한 겹 더 있어 진짜 SSD보다 빠르게 나올 수 있습니다"
            },
            {
              "key": "disk_seq_cache",
              "what": "파일 64MB 순차 읽기, 캐시",
              "kind": "디스크",
              "p50_us": 1990.149,
              "p99_us": 2346.529,
              "n": 3,
              "note": "초당 약 32,158MB"
            },
            {
              "key": "disk_seq_cold",
              "what": "파일 64MB 순차 읽기, 캐시를 비운 뒤",
              "kind": "디스크",
              "p50_us": 10178.165,
              "p99_us": 20425.914,
              "n": 3,
              "note": "초당 약 6,288MB"
            },
            {
              "key": "disk_fsync",
              "what": "파일에 4KB 쓰고 fsync",
              "kind": "디스크",
              "p50_us": 156.044,
              "p99_us": 774.76,
              "n": 100,
              "note": "디스크에 닿았다는 확인까지 기다리는 반면 fsync 없이 쓰면 페이지 캐시에만 들어가 빠릅니다"
            },
            {
              "key": "net_redis_ping",
              "what": "Redis PING (다른 컨테이너)",
              "kind": "네트워크",
              "p50_us": 28.584,
              "p99_us": 60.668,
              "n": 200,
              "note": "왕복 한 번이고 같은 가상 머신 안이라 데이터센터보다 짧습니다"
            },
            {
              "key": "net_redis_hgetall",
              "what": "Redis 피처 한 건 (HGETALL)",
              "kind": "네트워크",
              "p50_us": 34.375,
              "p99_us": 62.793,
              "n": 200,
              "note": "왕복 한 번 + 응답 풀기"
            },
            {
              "key": "net_redis_100",
              "what": "Redis 피처 100건, 한 건씩",
              "kind": "네트워크",
              "p50_us": 6341.285,
              "p99_us": 6626.497,
              "n": 20,
              "note": "왕복 100번"
            },
            {
              "key": "net_redis_pipe",
              "what": "Redis 피처 100건, 파이프라인 한 번",
              "kind": "네트워크",
              "p50_us": 901.011,
              "p99_us": 959.345,
              "n": 20,
              "note": "왕복 1번에 100건"
            },
            {
              "key": "net_dns",
              "what": "DNS 조회 (model)",
              "kind": "네트워크",
              "p50_us": 88.835,
              "p99_us": 1206.306,
              "n": 100,
              "note": "이름을 주소로 바꾸는 왕복이며 연결을 재사용하면 한 번만 합니다"
            },
            {
              "key": "net_tcp",
              "what": "TCP 연결 맺기 (주소는 알 때)",
              "kind": "네트워크",
              "p50_us": 10.375,
              "p99_us": 88.251,
              "n": 100,
              "note": "SYN, SYN-ACK 왕복 한 번이며 TLS를 쓰면 왕복이 더 붙습니다"
            },
            {
              "key": "net_model_livez",
              "what": "모델 서버 /livez (계산과 배칭 없이 HTTP 왕복만)",
              "kind": "네트워크",
              "p50_us": 351.129,
              "p99_us": 35147.759,
              "n": 100,
              "note": "아래 점수 줄에서 이 값을 빼면 모델 서버 안에서 쓴 시간입니다"
            },
            {
              "key": "net_model",
              "what": "모델 서버 점수 30행, 연결 재사용",
              "kind": "네트워크",
              "p50_us": 1605.686,
              "p99_us": 2050.941,
              "n": 100,
              "note": "HTTP 왕복 + 모델 서버의 계산 + JSON 두 번 + 적응형 배칭이 묶으려고 기다린 시간(최대 30 ms)이며, 이 기다림은 동시 요청을 받고 몇 초 뒤부터 늘어 10 ms 가까이 될 수 있습니다"
            },
            {
              "key": "net_model_new",
              "what": "모델 서버 점수 30행, 매번 새 클라이언트",
              "kind": "네트워크",
              "p50_us": 4877.017,
              "p99_us": 8947.942,
              "n": 40,
              "note": "요청마다 클라이언트 만들기 + DNS + TCP 연결이 붙는 흔한 실수입니다"
            },
            {
              "key": "kafka_linger5",
              "what": "Kafka 한 건 보내고 확인 받기 (linger_ms 5, acks all)",
              "kind": "네트워크",
              "p50_us": 5608.776,
              "p99_us": 9804.244,
              "n": 100,
              "note": "이 API의 설정이며 묶어 보내려고 5ms를 기다린 뒤 보냅니다"
            },
            {
              "key": "kafka_linger0",
              "what": "Kafka 한 건 보내고 확인 받기 (linger_ms 0, acks all)",
              "kind": "네트워크",
              "p50_us": 541.007,
              "p99_us": 2317.07,
              "n": 100,
              "note": "기다리지 않고 바로 보내는 대신 배치가 작아 처리량이 줄어듭니다"
            }
          ],
          "ms": 2006,
          "cpu_count": 4
        }
      },
      {
        "m": "POST",
        "p": "/latency/serial-parallel",
        "when": {},
        "status": 200,
        "body": {
          "pairs": [
            {
              "what": "Redis 피처 조회",
              "one_ms": 0.092,
              "serial_ms": 0.446,
              "parallel_ms": 0.216,
              "sum_ms": 0.458,
              "speedup": 2.1
            },
            {
              "what": "모델 서버 점수 30행",
              "one_ms": 2.158,
              "serial_ms": 11.124,
              "parallel_ms": 9.203,
              "sum_ms": 10.79,
              "speedup": 1.2
            }
          ],
          "tail": [
            {
              "n": 1,
              "p50_ms": 2.4,
              "p99_ms": 3.3,
              "slow_share": 0.008,
              "theory": 0.01
            },
            {
              "n": 5,
              "p50_ms": 2.7,
              "p99_ms": 51.0,
              "slow_share": 0.067,
              "theory": 0.049
            },
            {
              "n": 20,
              "p50_ms": 3.2,
              "p99_ms": 52.0,
              "slow_share": 0.2,
              "theory": 0.182
            },
            {
              "n": 100,
              "p50_ms": 51.9,
              "p99_ms": 55.0,
              "slow_share": 0.65,
              "theory": 0.634
            }
          ],
          "trials": 30
        }
      },
      {
        "m": "POST",
        "p": "/latency/workers?kind=io",
        "when": {},
        "status": 200,
        "body": {
          "kind": "io",
          "rows": [
            {
              "group": "wait",
              "label": "상대가 20ms 기다렸다 답하는 호출",
              "how": "차례로 (한 스레드)",
              "ms": 1013.9
            },
            {
              "group": "wait",
              "label": "상대가 20ms 기다렸다 답하는 호출",
              "how": "스레드 8개",
              "ms": 147.7
            },
            {
              "group": "wait",
              "label": "상대가 20ms 기다렸다 답하는 호출",
              "how": "asyncio로 40개 동시에 (스레드 하나)",
              "ms": 95.4
            },
            {
              "group": "wait",
              "label": "상대가 20ms 기다렸다 답하는 호출",
              "how": "프로세스 4개 (풀이 떠 있을 때)",
              "ms": 283.5
            },
            {
              "group": "busy",
              "label": "모델 서버 점수 30행 (상대가 계산하느라 바쁨)",
              "how": "차례로 (한 스레드)",
              "ms": 78.4
            },
            {
              "group": "busy",
              "label": "모델 서버 점수 30행 (상대가 계산하느라 바쁨)",
              "how": "스레드 8개",
              "ms": 47.1
            },
            {
              "group": "busy",
              "label": "모델 서버 점수 30행 (상대가 계산하느라 바쁨)",
              "how": "asyncio로 40개 동시에 (스레드 하나)",
              "ms": 63.9
            },
            {
              "group": "busy",
              "label": "모델 서버 점수 30행 (상대가 계산하느라 바쁨)",
              "how": "프로세스 4개 (풀이 떠 있을 때)",
              "ms": 48.5
            },
            {
              "group": "start",
              "label": "프로세스 풀",
              "how": "프로세스 4개 띄우기 (한 번만 드는 비용)",
              "ms": 134.9
            }
          ],
          "note": "같은 40번을 네 가지 방식으로 부르는데, 상대가 기다렸다 답하는 호출은 거의 전부 기다림이라 기다리는 동안 다른 호출을 내보내면 전체가 크게 줄어듭니다. 이때 스레드는 기다리는 동안 GIL을 놓고 asyncio는 await에서 다른 코루틴으로 넘어갑니다. 반면 모델 서버는 계산하느라 바빠 하나씩 처리하므로 동시에 보내도 덜 줄어들고 기다리는 줄이 API 쪽에서 모델 서버 쪽으로 옮겨 갈 뿐입니다.",
          "cpu_count": 4,
          "switch_interval_ms": 5.0
        }
      },
      {
        "m": "POST",
        "p": "/latency/workers?kind=cpu",
        "when": {},
        "status": 200,
        "body": {
          "kind": "cpu",
          "rows": [
            {
              "how": "차례로 (한 스레드)",
              "ms": 464.6
            },
            {
              "how": "스레드 8개",
              "ms": 467.4
            },
            {
              "how": "asyncio로 8개 동시에 (이벤트 루프가 멈춤)",
              "ms": 454.4
            },
            {
              "how": "프로세스 4개 (풀이 떠 있을 때)",
              "ms": 124.7
            },
            {
              "how": "프로세스 4개 띄우기 (한 번만 드는 비용)",
              "ms": 51.8
            },
            {
              "how": "sha256 32MB 8개, 차례로",
              "ms": 89.1,
              "group": "gil_free"
            },
            {
              "how": "sha256 32MB 8개, 스레드 8개",
              "ms": 27.0,
              "group": "gil_free"
            }
          ],
          "note": "순수 파이썬 반복문 8개는 파이썬이 한 프로세스에서 한 번에 한 스레드만 파이썬 코드를 돌리므로(GIL) 스레드를 늘려도 그대로이고 프로세스로 나눠야 코어 4개를 씁니다. 반면 sha256처럼 C 코드가 GIL을 놓는 계산은 스레드로도 빨라집니다.",
          "cpu_count": 4,
          "switch_interval_ms": 5.0
        }
      },
      {
        "m": "GET",
        "p": "/latency/block/sync-in-async?ms=1000",
        "when": {},
        "status": 200,
        "body": {
          "how": "sync-in-async",
          "ms": 1000
        }
      },
      {
        "m": "GET",
        "p": "/latency/block/await?ms=1000",
        "when": {},
        "status": 200,
        "body": {
          "how": "await",
          "ms": 1000
        }
      },
      {
        "m": "GET",
        "p": "/latency/block/def?ms=1000",
        "when": {},
        "status": 200,
        "body": {
          "how": "def",
          "ms": 1000
        }
      },
      {
        "m": "GET",
        "p": "/latency/block/cpu-in-async?ms=1000",
        "when": {},
        "status": 200,
        "body": {
          "how": "cpu-in-async",
          "ms": 1000
        }
      },
      {
        "m": "GET",
        "p": "/latency/block/cpu-to-thread?ms=1000",
        "when": {},
        "status": 200,
        "body": {
          "how": "cpu-to-thread",
          "ms": 1000
        }
      },
      {
        "m": "POST",
        "p": "/latency/anatomy?n=20",
        "when": {},
        "status": 200,
        "body": {
          "user": "f12",
          "n": 20,
          "steps": [
            {
              "key": "cache_get",
              "what": "캐시 Redis 확인 (GET)",
              "kind": "왕복",
              "wall_ms": 0.166,
              "cpu_ms": 0.093,
              "wait_ms": 0.073,
              "p99_ms": 0.558
            },
            {
              "key": "rank",
              "what": "후보 순위 (ZREVRANGE)",
              "kind": "왕복",
              "wall_ms": 0.166,
              "cpu_ms": 0.091,
              "wait_ms": 0.074,
              "p99_ms": 0.428
            },
            {
              "key": "features",
              "what": "후보마다 사용자의 피처 (파이프라인 1번)",
              "kind": "왕복",
              "wall_ms": 0.311,
              "cpu_ms": 0.22,
              "wait_ms": 0.09,
              "p99_ms": 0.762
            },
            {
              "key": "user_stats",
              "what": "사용자의 통계 (SMEMBERS + 파이프라인)",
              "kind": "왕복",
              "wall_ms": 0.396,
              "cpu_ms": 0.236,
              "wait_ms": 0.16,
              "p99_ms": 0.821
            },
            {
              "key": "video_stats",
              "what": "영상 통계 (파이프라인 1번)",
              "kind": "왕복",
              "wall_ms": 0.397,
              "cpu_ms": 0.295,
              "wait_ms": 0.102,
              "p99_ms": 0.82
            },
            {
              "key": "featurize",
              "what": "피처 행렬 만들기 (numpy)",
              "kind": "CPU",
              "wall_ms": 0.06,
              "cpu_ms": 0.06,
              "wait_ms": 0.0,
              "p99_ms": 0.321
            },
            {
              "key": "encode",
              "what": "모델 서버에 보낼 JSON 만들기",
              "kind": "CPU",
              "wall_ms": 0.384,
              "cpu_ms": 0.37,
              "wait_ms": 0.014,
              "p99_ms": 0.915
            },
            {
              "key": "model_http",
              "what": "모델 서버 왕복 (네트워크 + 배칭 대기 + 그쪽 계산)",
              "kind": "왕복",
              "wall_ms": 7.984,
              "cpu_ms": 0.0,
              "wait_ms": 7.984,
              "p99_ms": 10.95
            },
            {
              "key": "decode",
              "what": "모델 서버 응답 JSON 풀기",
              "kind": "CPU",
              "wall_ms": 0.023,
              "cpu_ms": 0.023,
              "wait_ms": 0.0,
              "p99_ms": 0.063
            },
            {
              "key": "respond",
              "what": "정렬하고 응답 JSON 만들기",
              "kind": "CPU",
              "wall_ms": 0.03,
              "cpu_ms": 0.03,
              "wait_ms": 0.0,
              "p99_ms": 0.061
            }
          ],
          "sum_ms": 9.917,
          "cpu_sum_ms": 1.418,
          "wait_sum_ms": 8.497,
          "http_layer": {
            "client_ms": 1.293,
            "server_ms": 0.19
          }
        }
      },
      {
        "m": "POST",
        "p": "/latency/anatomy?n=10",
        "when": {},
        "status": 200,
        "body": {
          "user": "f37",
          "n": 10,
          "steps": [
            {
              "key": "cache_get",
              "what": "캐시 Redis 확인 (GET)",
              "kind": "왕복",
              "wall_ms": 0.164,
              "cpu_ms": 0.084,
              "wait_ms": 0.08,
              "p99_ms": 0.188
            },
            {
              "key": "rank",
              "what": "후보 순위 (ZREVRANGE)",
              "kind": "왕복",
              "wall_ms": 0.135,
              "cpu_ms": 0.074,
              "wait_ms": 0.06,
              "p99_ms": 0.173
            },
            {
              "key": "features",
              "what": "후보마다 사용자의 피처 (파이프라인 1번)",
              "kind": "왕복",
              "wall_ms": 0.238,
              "cpu_ms": 0.169,
              "wait_ms": 0.069,
              "p99_ms": 0.268
            },
            {
              "key": "user_stats",
              "what": "사용자의 통계 (SMEMBERS + 파이프라인)",
              "kind": "왕복",
              "wall_ms": 0.284,
              "cpu_ms": 0.175,
              "wait_ms": 0.109,
              "p99_ms": 0.309
            },
            {
              "key": "video_stats",
              "what": "영상 통계 (파이프라인 1번)",
              "kind": "왕복",
              "wall_ms": 0.305,
              "cpu_ms": 0.224,
              "wait_ms": 0.08,
              "p99_ms": 0.742
            },
            {
              "key": "featurize",
              "what": "피처 행렬 만들기 (numpy)",
              "kind": "CPU",
              "wall_ms": 0.056,
              "cpu_ms": 0.056,
              "wait_ms": 0.0,
              "p99_ms": 0.118
            },
            {
              "key": "encode",
              "what": "모델 서버에 보낼 JSON 만들기",
              "kind": "CPU",
              "wall_ms": 0.28,
              "cpu_ms": 0.28,
              "wait_ms": 0.0,
              "p99_ms": 0.302
            },
            {
              "key": "model_http",
              "what": "모델 서버 왕복 (네트워크 + 배칭 대기 + 그쪽 계산)",
              "kind": "왕복",
              "wall_ms": 7.715,
              "cpu_ms": 0.0,
              "wait_ms": 7.715,
              "p99_ms": 8.071
            },
            {
              "key": "decode",
              "what": "모델 서버 응답 JSON 풀기",
              "kind": "CPU",
              "wall_ms": 0.028,
              "cpu_ms": 0.028,
              "wait_ms": 0.001,
              "p99_ms": 0.045
            },
            {
              "key": "respond",
              "what": "정렬하고 응답 JSON 만들기",
              "kind": "CPU",
              "wall_ms": 0.028,
              "cpu_ms": 0.028,
              "wait_ms": 0.0,
              "p99_ms": 0.035
            }
          ],
          "sum_ms": 9.233,
          "cpu_sum_ms": 1.118,
          "wait_sum_ms": 8.114,
          "http_layer": {
            "client_ms": 1.004,
            "server_ms": 0.16
          }
        }
      },
      {
        "m": "POST",
        "p": "/latency/queue?ms=20&seconds=4&arrival=random",
        "when": {},
        "status": 200,
        "body": {
          "service_ms": 21.22,
          "capacity": 47.1,
          "rows": [
            {
              "rate": 14.1,
              "sent": 56,
              "done": 56,
              "errors": 0,
              "seconds": 3.28,
              "throughput": 17.1,
              "p50": 30.8,
              "p99": 120.6,
              "mean": 39.3,
              "inflight_mean": 0.68,
              "little": 0.67,
              "rho": 0.3
            },
            {
              "rate": 28.3,
              "sent": 113,
              "done": 113,
              "errors": 0,
              "seconds": 3.94,
              "throughput": 28.7,
              "p50": 47.2,
              "p99": 199.7,
              "mean": 62.2,
              "inflight_mean": 1.79,
              "little": 1.79,
              "rho": 0.6
            },
            {
              "rate": 40.1,
              "sent": 160,
              "done": 160,
              "errors": 0,
              "seconds": 3.98,
              "throughput": 40.2,
              "p50": 73.1,
              "p99": 296.2,
              "mean": 93.4,
              "inflight_mean": 3.77,
              "little": 3.76,
              "rho": 0.85
            },
            {
              "rate": 44.8,
              "sent": 179,
              "done": 179,
              "errors": 0,
              "seconds": 3.97,
              "throughput": 45.1,
              "p50": 126.1,
              "p99": 422.3,
              "mean": 142.8,
              "inflight_mean": 6.42,
              "little": 6.43,
              "rho": 0.95
            },
            {
              "rate": 54.2,
              "sent": 216,
              "done": 216,
              "errors": 0,
              "seconds": 4.53,
              "throughput": 47.7,
              "p50": 622.7,
              "p99": 1323.4,
              "mean": 654.9,
              "inflight_mean": 30.97,
              "little": 31.24,
              "rho": 1.15
            }
          ],
          "seconds": 4.0,
          "arrival": "random"
        }
      },
      {
        "m": "POST",
        "p": "/latency/queue?ms=20&seconds=4&arrival=even",
        "when": {},
        "status": 200,
        "body": {
          "service_ms": 21.44,
          "capacity": 46.6,
          "rows": [
            {
              "rate": 14.0,
              "sent": 56,
              "done": 56,
              "errors": 0,
              "seconds": 3.95,
              "throughput": 14.2,
              "p50": 21.6,
              "p99": 32.6,
              "mean": 21.8,
              "inflight_mean": 0.31,
              "little": 0.31,
              "rho": 0.3
            },
            {
              "rate": 28.0,
              "sent": 112,
              "done": 112,
              "errors": 0,
              "seconds": 3.99,
              "throughput": 28.1,
              "p50": 21.3,
              "p99": 23.8,
              "mean": 21.5,
              "inflight_mean": 0.61,
              "little": 0.6,
              "rho": 0.6
            },
            {
              "rate": 39.6,
              "sent": 158,
              "done": 158,
              "errors": 0,
              "seconds": 3.99,
              "throughput": 39.6,
              "p50": 21.2,
              "p99": 29.7,
              "mean": 21.4,
              "inflight_mean": 0.85,
              "little": 0.85,
              "rho": 0.85
            },
            {
              "rate": 44.3,
              "sent": 177,
              "done": 177,
              "errors": 0,
              "seconds": 4.0,
              "throughput": 44.3,
              "p50": 21.2,
              "p99": 52.3,
              "mean": 22.3,
              "inflight_mean": 1.0,
              "little": 0.99,
              "rho": 0.95
            },
            {
              "rate": 53.6,
              "sent": 214,
              "done": 214,
              "errors": 0,
              "seconds": 4.47,
              "throughput": 47.9,
              "p50": 429.4,
              "p99": 1103.3,
              "mean": 437.5,
              "inflight_mean": 20.81,
              "little": 20.97,
              "rho": 1.15
            }
          ],
          "seconds": 4.0,
          "arrival": "even"
        }
      },
      {
        "m": "POST",
        "p": "/latency/loadtest?steps=1,2,4,8,16,32&seconds=3",
        "when": {},
        "status": 200,
        "body": {
          "target": "GET /recommend/{사용자}?k=5&nocache=1",
          "seconds": 3.0,
          "rows": [
            {
              "vusers": 1,
              "requests": 1630,
              "errors": 0,
              "seconds": 3.0,
              "tps": 543.1,
              "mean": 1.8,
              "p50": 1.8,
              "p95": 2.1,
              "p99": 2.5,
              "little": 1.0,
              "start": 0.0,
              "end": 3.0
            },
            {
              "vusers": 2,
              "requests": 2007,
              "errors": 0,
              "seconds": 3.0,
              "tps": 668.7,
              "mean": 3.0,
              "p50": 2.9,
              "p95": 3.7,
              "p99": 4.4,
              "little": 2.0,
              "start": 3.0,
              "end": 6.0
            },
            {
              "vusers": 4,
              "requests": 2136,
              "errors": 0,
              "seconds": 3.0,
              "tps": 711.8,
              "mean": 5.6,
              "p50": 5.5,
              "p95": 7.4,
              "p99": 8.5,
              "little": 4.0,
              "start": 6.0,
              "end": 9.0
            },
            {
              "vusers": 8,
              "requests": 2163,
              "errors": 0,
              "seconds": 3.01,
              "tps": 719.2,
              "mean": 11.1,
              "p50": 10.7,
              "p95": 15.3,
              "p99": 19.6,
              "little": 7.99,
              "start": 9.0,
              "end": 12.01
            },
            {
              "vusers": 16,
              "requests": 2242,
              "errors": 0,
              "seconds": 3.01,
              "tps": 744.0,
              "mean": 21.5,
              "p50": 21.1,
              "p95": 28.7,
              "p99": 37.0,
              "little": 15.97,
              "start": 12.01,
              "end": 15.03
            },
            {
              "vusers": 32,
              "requests": 2105,
              "errors": 0,
              "seconds": 3.05,
              "tps": 690.0,
              "mean": 45.9,
              "p50": 38.8,
              "p95": 121.2,
              "p99": 187.8,
              "little": 31.67,
              "start": 15.03,
              "end": 18.08
            }
          ],
          "series": [
            {
              "t": 0.0,
              "tps": 516
            },
            {
              "t": 0.5,
              "tps": 536
            },
            {
              "t": 1.0,
              "tps": 548
            },
            {
              "t": 1.5,
              "tps": 556
            },
            {
              "t": 2.0,
              "tps": 544
            },
            {
              "t": 2.5,
              "tps": 558
            },
            {
              "t": 3.0,
              "tps": 646
            },
            {
              "t": 3.5,
              "tps": 682
            },
            {
              "t": 4.0,
              "tps": 662
            },
            {
              "t": 4.5,
              "tps": 654
            },
            {
              "t": 5.0,
              "tps": 674
            },
            {
              "t": 5.5,
              "tps": 692
            },
            {
              "t": 6.0,
              "tps": 700
            },
            {
              "t": 6.5,
              "tps": 716
            },
            {
              "t": 7.0,
              "tps": 718
            },
            {
              "t": 7.5,
              "tps": 700
            },
            {
              "t": 8.0,
              "tps": 716
            },
            {
              "t": 8.5,
              "tps": 718
            },
            {
              "t": 9.0,
              "tps": 690
            },
            {
              "t": 9.5,
              "tps": 736
            },
            {
              "t": 10.0,
              "tps": 700
            },
            {
              "t": 10.5,
              "tps": 748
            },
            {
              "t": 11.0,
              "tps": 704
            },
            {
              "t": 11.5,
              "tps": 734
            },
            {
              "t": 12.0,
              "tps": 748
            },
            {
              "t": 12.5,
              "tps": 736
            },
            {
              "t": 13.0,
              "tps": 764
            },
            {
              "t": 13.5,
              "tps": 740
            },
            {
              "t": 14.0,
              "tps": 746
            },
            {
              "t": 14.5,
              "tps": 724
            },
            {
              "t": 15.0,
              "tps": 686
            },
            {
              "t": 15.5,
              "tps": 724
            },
            {
              "t": 16.0,
              "tps": 704
            },
            {
              "t": 16.5,
              "tps": 688
            },
            {
              "t": 17.0,
              "tps": 680
            },
            {
              "t": 17.5,
              "tps": 676
            }
          ]
        }
      }
    ],
    "series": {
      "exp8": {
        "n": 100,
        "single_ms": 240.15,
        "batch_ms": 5.2
      },
      "exp19.cache": [
        {
          "at": 0.0,
          "rec": {
            "status": 200,
            "cache": "SKIP",
            "source": "model",
            "cache_error": "캐시 Redis가 200ms 안에 답하지 않아"
          },
          "rec_ms": 207.31,
          "feat": {
            "status": 200,
            "exists": true
          },
          "feat_ms": 5.78
        },
        {
          "at": 0.9,
          "rec": {
            "status": 200,
            "cache": "SKIP",
            "source": "model",
            "cache_error": "캐시 Redis가 200ms 안에 답하지 않아"
          },
          "rec_ms": 221.44,
          "feat": {
            "status": 200,
            "exists": true
          },
          "feat_ms": 5.54
        },
        {
          "at": 1.8,
          "rec": {
            "status": 200,
            "cache": "SKIP",
            "source": "model",
            "cache_error": "캐시 Redis가 200ms 안에 답하지 않아"
          },
          "rec_ms": 220.89,
          "feat": {
            "status": 200,
            "exists": true
          },
          "feat_ms": 8.89
        },
        {
          "at": 2.7,
          "rec": {
            "status": 200,
            "cache": "SKIP",
            "source": "model",
            "cache_error": "캐시 Redis가 200ms 안에 답하지 않아"
          },
          "rec_ms": 221.0,
          "feat": {
            "status": 200,
            "exists": true
          },
          "feat_ms": 10.01
        },
        {
          "at": 3.6,
          "rec": {
            "status": 200,
            "cache": "SKIP",
            "source": "model",
            "cache_error": "캐시 Redis가 200ms 안에 답하지 않아"
          },
          "rec_ms": 222.62,
          "feat": {
            "status": 200,
            "exists": true
          },
          "feat_ms": 11.96
        },
        {
          "at": 4.5,
          "rec": {
            "status": 200,
            "cache": "SKIP",
            "source": "model",
            "cache_error": "캐시 Redis가 200ms 안에 답하지 않아"
          },
          "rec_ms": 225.24,
          "feat": {
            "status": 200,
            "exists": true
          },
          "feat_ms": 11.18
        }
      ],
      "exp19.feat": [
        {
          "at": 0.0,
          "rec": {
            "status": 200,
            "cache": "MISS",
            "source": "model"
          },
          "rec_ms": 5036.77,
          "feat": {
            "status": 200,
            "exists": true
          },
          "feat_ms": 10.91
        },
        {
          "at": 5.0,
          "rec": {
            "status": 200,
            "cache": "HIT",
            "source": "cache"
          },
          "rec_ms": 5.96,
          "feat": {
            "status": 200,
            "exists": true
          },
          "feat_ms": 8.71
        },
        {
          "at": 5.9,
          "rec": {
            "status": 200,
            "cache": "HIT",
            "source": "cache"
          },
          "rec_ms": 6.58,
          "feat": {
            "status": 200,
            "exists": true
          },
          "feat_ms": 4.32
        },
        {
          "at": 6.0,
          "rec": {
            "status": 200,
            "cache": "HIT",
            "source": "cache"
          },
          "rec_ms": 5.12,
          "feat": {
            "status": 200,
            "exists": true
          },
          "feat_ms": 4.22
        },
        {
          "at": 6.0,
          "rec": {
            "status": 200,
            "cache": "HIT",
            "source": "cache"
          },
          "rec_ms": 5.5,
          "feat": {
            "status": 200,
            "exists": true
          },
          "feat_ms": 4.74
        },
        {
          "at": 6.0,
          "rec": {
            "status": 200,
            "cache": "HIT",
            "source": "cache"
          },
          "rec_ms": 5.08,
          "feat": {
            "status": 200,
            "exists": true
          },
          "feat_ms": 4.53
        }
      ],
      "monitor.step1": {
        "yujin": {
          "before_ms": [6.49, 7.95, 5.04],
          "during_ms": [13.23, 12.45, 17.0, 17.73, 12.75, 18.07, 11.94, 20.04, 21.09],
          "codes": {
            "200": 9
          }
        },
        "noisy_ms": 624,
        "watch": [
          {
            "s": 1,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 3,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": 19.829
          },
          {
            "s": 6,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": 19.829
          },
          {
            "s": 8,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": 19.829
          },
          {
            "s": 11,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": 19.829
          },
          {
            "s": 13,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": 19.829
          },
          {
            "s": 16,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": 19.829
          },
          {
            "s": 18,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": 19.829
          },
          {
            "s": 21,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": 19.829
          },
          {
            "s": 23,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": 19.829
          },
          {
            "s": 26,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": 19.829
          },
          {
            "s": 28,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": 19.829
          },
          {
            "s": 31,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": 19.829
          },
          {
            "s": 34,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": 19.829
          },
          {
            "s": 36,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": 19.829
          },
          {
            "s": 39,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": 19.829
          },
          {
            "s": 41,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": 19.829
          },
          {
            "s": 44,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": 19.829
          },
          {
            "s": 46,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": 19.829
          }
        ]
      },
      "monitor.step2": {
        "yujin": {
          "before_ms": [6.4, 4.85, 4.49],
          "during_ms": [16.06, 21.54, 19.58, 11.44, 15.35, 17.15, 15.39],
          "codes": {
            "200": 7
          }
        },
        "noisy_ms": 481,
        "watch": [
          {
            "s": 1,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 3,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 6,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 8,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          }
        ]
      },
      "monitor.step3": {
        "yujin": null,
        "noisy_ms": null,
        "watch": [
          {
            "s": 0,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 3,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 5,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 8,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 10,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "firing",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          }
        ]
      },
      "monitor.step4": {
        "yujin": null,
        "noisy_ms": null,
        "watch": [
          {
            "s": 0,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "firing",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 3,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "firing",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 5,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "firing",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 8,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "firing",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 10,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 13,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 15,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 18,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 20,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 23,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 25,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 28,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 30,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 33,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 35,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 38,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 40,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "firing",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          },
          {
            "s": 43,
            "states": {
              "KafkaLagHigh": "inactive",
              "ApiP99High": "inactive",
              "FallbackRatioHigh": "inactive",
              "BreakerOpen": "inactive",
              "Gateway429Burst": "inactive",
              "ProcessorDown": "inactive",
              "DlqGrowing": "inactive"
            },
            "p99_ms": null
          }
        ]
      },
      "lat.ladder.ping": [4.194, 3.451, 2.525, 2.807, 2.758, 2.335, 2.893, 2.728, 2.1, 2.268, 2.309, 2.277, 2.243, 2.167, 2.092, 2.206, 2.495, 2.13, 2.266, 2.466, 2.41, 2.237, 2.337, 2.757, 2.246, 1.997, 2.319, 2.239, 1.965, 2.216],
      "lat.block.sync-in-async": [971.572],
      "lat.block.await": [10.825, 12.554, 12.909, 11.431, 15.908, 8.839, 7.621, 7.621, 5.962, 9.151, 9.333, 9.08, 11.236, 12.355, 13.811, 13.717, 11.361, 9.689, 11.455, 9.898, 6.441, 5.711, 9.258, 4.379],
      "lat.block.def": [10.648, 10.262, 14.389, 9.972, 15.111, 8.282, 12.118, 10.123, 13.411, 8.99, 7.194, 9.679, 7.229, 8.584, 8.083, 8.751, 14.322, 11.278, 12.085, 10.183, 10.901, 11.378, 9.088, 13.231],
      "lat.block.cpu-in-async": [985.507],
      "lat.block.cpu-to-thread": [10.805, 25.263, 14.333, 24.714, 8.587, 13.866, 23.472, 29.723, 19.727, 24.282, 24.411, 14.381, 13.373, 7.996, 18.661, 13.401, 11.504, 19.007, 20.261, 18.763, 16.312],
      "lat.anatomy.ping": [4.034, 3.077, 2.803, 2.709, 2.564, 2.124, 2.715, 2.927, 2.403, 3.179, 3.044, 2.144, 2.583, 2.742, 2.422, 2.173, 2.27, 2.312, 1.919, 2.139],
      "lat.figure.ping": [3.707, 3.318, 2.818, 2.983, 2.784, 2.733, 2.129, 2.281, 2.706, 2.237],
      "lat.host_ssd": {
        "at": "2026-10-31 17:34",
        "read4k_p50_us": 109.5,
        "read4k_p99_us": 2094.4,
        "seq_mb": 256,
        "seq_ms": 108.1,
        "seq_mb_s": 2368
      }
    }
  };
});
