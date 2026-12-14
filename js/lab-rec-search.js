// 검색 랩을 실행해 2026-12-14에 기록한 응답과 장면별 상태다. 기록 원본에서 조립 도구가 만든 파일이라 손으로 고치지 않고, 다시 조립하면 파일 전체를 바꾼다
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LAB_REC_SEARCH = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    "recorded_at": "2026-12-14",
    "lab": {
      "docs": 30000,
      "queries": 13
    },
    "topics": {
      "idx": [
        "base",
        "batch",
        "rolled",
        "bulked",
        "split",
        "stopped",
        "cycled",
        "rollout-wrong",
        "rollout-right"
      ],
      "node": [
        "up"
      ],
      "load": [
        "off",
        "on",
        "marked",
        "stopped"
      ],
      "exp15": [
        "idle",
        "run1",
        "run2"
      ],
      "exp17": [
        "idle",
        "on",
        "off"
      ]
    },
    "frag": {
      "idx": {
        "base": {
          "read_alias": [
            "kw_20261031_175642"
          ],
          "docs": 30000,
          "segments": 4,
          "indices": 8,
          "job": null,
          "encoder": {
            "kind": "e5",
            "version": "v1",
            "setting": "auto",
            "index_version": "v1"
          },
          "indexer_encoder": {
            "kind": "e5",
            "version": "v1",
            "loaded": [
              "v1"
            ]
          }
        },
        "batch": {
          "read_alias": [
            "kw_20261214_131315"
          ],
          "docs": 30000,
          "segments": 4,
          "indices": 8,
          "job": {
            "name": "build",
            "state": "done",
            "progress": 1.0,
            "step": "",
            "steps": [
              {
                "name": "create",
                "ms": 116.6
              },
              {
                "name": "embed",
                "ms": 10.7
              },
              {
                "name": "bulk",
                "ms": 5871.3
              },
              {
                "name": "refresh",
                "ms": 6102.8
              },
              {
                "name": "forcemerge",
                "ms": 2221.0
              },
              {
                "name": "swap",
                "ms": 23.6
              },
              {
                "name": "prune",
                "ms": 28.9
              },
              {
                "name": "ensure_live",
                "ms": 6.3
              }
            ],
            "error": null
          },
          "encoder": {
            "kind": "e5",
            "version": "v1",
            "setting": "auto",
            "index_version": "v1"
          },
          "indexer_encoder": {
            "kind": "e5",
            "version": "v1",
            "loaded": [
              "v1"
            ]
          }
        },
        "rolled": {
          "read_alias": [
            "kw_20261031_175642"
          ],
          "docs": 30000,
          "segments": 4,
          "indices": 8,
          "job": {
            "name": "build",
            "state": "done",
            "progress": 1.0,
            "step": "",
            "steps": [
              {
                "name": "create",
                "ms": 116.6
              },
              {
                "name": "embed",
                "ms": 10.7
              },
              {
                "name": "bulk",
                "ms": 5871.3
              },
              {
                "name": "refresh",
                "ms": 6102.8
              },
              {
                "name": "forcemerge",
                "ms": 2221.0
              },
              {
                "name": "swap",
                "ms": 23.6
              },
              {
                "name": "prune",
                "ms": 28.9
              },
              {
                "name": "ensure_live",
                "ms": 6.3
              }
            ],
            "error": null
          },
          "encoder": {
            "kind": "e5",
            "version": "v1",
            "setting": "auto",
            "index_version": "v1"
          },
          "indexer_encoder": {
            "kind": "e5",
            "version": "v1",
            "loaded": [
              "v1"
            ]
          }
        },
        "bulked": {
          "read_alias": [
            "kw_20261031_175642"
          ],
          "docs": 30000,
          "segments": 42,
          "indices": 8,
          "job": {
            "name": "live-bulk",
            "state": "done",
            "progress": 1.0,
            "step": "",
            "steps": [
              {
                "name": "perturb",
                "ms": 47.7
              },
              {
                "name": "embed",
                "ms": 6.2
              },
              {
                "name": "bulk",
                "ms": 4027.7
              }
            ],
            "error": null
          },
          "encoder": {
            "kind": "e5",
            "version": "v1",
            "setting": "auto",
            "index_version": "v1"
          },
          "indexer_encoder": {
            "kind": "e5",
            "version": "v1",
            "loaded": [
              "v1"
            ]
          }
        },
        "split": {
          "read_alias": [
            "kw_20261031_175642"
          ],
          "docs": 30000,
          "segments": 24,
          "indices": 8,
          "job": {
            "name": "live-bulk",
            "state": "done",
            "progress": 1.0,
            "step": "",
            "steps": [
              {
                "name": "perturb",
                "ms": 47.7
              },
              {
                "name": "embed",
                "ms": 6.2
              },
              {
                "name": "bulk",
                "ms": 4027.7
              }
            ],
            "error": null
          },
          "encoder": {
            "kind": "e5",
            "version": "v1",
            "setting": "auto",
            "index_version": "v1"
          },
          "indexer_encoder": {
            "kind": "e5",
            "version": "v1",
            "loaded": [
              "v1"
            ]
          }
        },
        "stopped": {
          "read_alias": [
            "kw_20261031_175642"
          ],
          "docs": 30000,
          "segments": 24,
          "indices": 8,
          "job": {
            "name": "live-bulk",
            "state": "done",
            "progress": 1.0,
            "step": "",
            "steps": [
              {
                "name": "perturb",
                "ms": 47.7
              },
              {
                "name": "embed",
                "ms": 6.2
              },
              {
                "name": "bulk",
                "ms": 4027.7
              }
            ],
            "error": null
          },
          "encoder": {
            "kind": "e5",
            "version": "v1",
            "setting": "auto",
            "index_version": "v1"
          },
          "indexer_encoder": {
            "kind": "e5",
            "version": "v1",
            "loaded": [
              "v1"
            ]
          }
        },
        "cycled": {
          "read_alias": [
            "kw_20261214_131541"
          ],
          "docs": 30303,
          "segments": 12,
          "indices": 8,
          "job": {
            "name": "live-bulk",
            "state": "done",
            "progress": 1.0,
            "step": "",
            "steps": [
              {
                "name": "perturb",
                "ms": 47.7
              },
              {
                "name": "embed",
                "ms": 6.2
              },
              {
                "name": "bulk",
                "ms": 4027.7
              }
            ],
            "error": null
          },
          "encoder": {
            "kind": "e5",
            "version": "v1",
            "setting": "auto",
            "index_version": "v1"
          },
          "indexer_encoder": {
            "kind": "e5",
            "version": "v1",
            "loaded": [
              "v1"
            ]
          }
        },
        "rollout-wrong": {
          "read_alias": [
            "kw_20261214_132225"
          ],
          "docs": 30911,
          "segments": 4,
          "indices": 8,
          "job": {
            "name": "rollout",
            "state": "done",
            "progress": 1.0,
            "step": "",
            "steps": [
              {
                "name": "recall@10 처음",
                "ms": 0,
                "recall10": 0.95
              },
              {
                "name": "switch_encoder_first",
                "ms": 825.3
              },
              {
                "name": "recall@10 인코더만 바꾼 뒤",
                "ms": 0,
                "recall10": 0.0
              },
              {
                "name": "prepare_v2",
                "ms": 928.7
              },
              {
                "name": "create",
                "ms": 183.5
              },
              {
                "name": "embed",
                "ms": 55.0
              },
              {
                "name": "bulk",
                "ms": 5267.4
              },
              {
                "name": "refresh",
                "ms": 7675.9
              },
              {
                "name": "forcemerge",
                "ms": 1843.8
              },
              {
                "name": "swap_index",
                "ms": 13.9
              },
              {
                "name": "recall@10 교체 뒤",
                "ms": 0,
                "recall10": 0.95
              },
              {
                "name": "retire_v1",
                "ms": 1127.1
              }
            ],
            "error": null
          },
          "encoder": {
            "kind": "e5",
            "version": "v2",
            "setting": "auto",
            "index_version": "v2"
          },
          "indexer_encoder": {
            "kind": "e5",
            "version": "v2",
            "loaded": [
              "v2"
            ]
          }
        },
        "rollout-right": {
          "read_alias": [
            "kw_20261214_132304"
          ],
          "docs": 30911,
          "segments": 4,
          "indices": 8,
          "job": {
            "name": "rollout",
            "state": "done",
            "progress": 1.0,
            "step": "",
            "steps": [
              {
                "name": "recall@10 처음",
                "ms": 0,
                "recall10": 0.95
              },
              {
                "name": "prepare_v1",
                "ms": 1117.1
              },
              {
                "name": "create",
                "ms": 210.9
              },
              {
                "name": "embed",
                "ms": 10.7
              },
              {
                "name": "bulk",
                "ms": 4242.9
              },
              {
                "name": "refresh",
                "ms": 7492.7
              },
              {
                "name": "forcemerge",
                "ms": 2681.8
              },
              {
                "name": "switch",
                "ms": 45.8
              },
              {
                "name": "recall@10 교체 뒤",
                "ms": 0,
                "recall10": 0.95
              },
              {
                "name": "retire_v2",
                "ms": 344.9
              }
            ],
            "error": null
          },
          "encoder": {
            "kind": "e5",
            "version": "v1",
            "setting": "auto",
            "index_version": "v1"
          },
          "indexer_encoder": {
            "kind": "e5",
            "version": "v1",
            "loaded": [
              "v1"
            ]
          }
        }
      },
      "node": {
        "up": {
          "es": true,
          "cluster": {
            "status": "green",
            "number_of_nodes": 2,
            "active_shards": 40,
            "unassigned_shards": 0
          },
          "nodes": [
            {
              "name": "es1",
              "roles": "dm",
              "master": "*",
              "heap_pct": "40"
            },
            {
              "name": "es2",
              "roles": "d",
              "master": "-",
              "heap_pct": "33"
            }
          ]
        }
      },
      "load": {
        "off": {
          "load": {
            "running": false,
            "qps": 0,
            "p50": 0.0,
            "p99": 0.0,
            "observed_qps": 0.0,
            "errors": 0
          }
        },
        "on": {
          "load": {
            "running": true,
            "qps": 50,
            "p50": 6.5,
            "p99": 17.2,
            "observed_qps": 54.5,
            "errors": 0
          }
        },
        "marked": {
          "load": {
            "running": true,
            "qps": 50,
            "p50": 6.5,
            "p99": 17.2,
            "observed_qps": 54.5,
            "errors": 0
          }
        },
        "stopped": {
          "load": {
            "running": false,
            "qps": 50,
            "p50": 6.5,
            "p99": 17.3,
            "observed_qps": 49.4,
            "errors": 0
          }
        }
      },
      "exp15": {
        "idle": {},
        "run1": {},
        "run2": {}
      },
      "exp17": {
        "idle": {},
        "on": {},
        "off": {}
      }
    },
    "ctl": {
      "query_encoder": "auto",
      "group_cnt_cut": 11,
      "rrf_k": 60,
      "n_each": 100
    },
    "items": [
      {
        "m": "GET",
        "p": "/indexer/aliases",
        "sc": "idx",
        "at": "base",
        "status": 200,
        "body": {
          "kw_read": [
            "kw_20261031_175642"
          ],
          "kw_write": [
            "kw_live"
          ],
          "indices": [
            {
              "index": "kw_20261031_115207",
              "docs": 30000,
              "size": "106.1mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-10-31T02:52:07.239Z",
              "segments": 4,
              "role": ""
            },
            {
              "index": "kw_20261031_120731",
              "docs": 30074,
              "size": "123.5mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-10-31T03:07:31.898Z",
              "segments": 22,
              "role": ""
            },
            {
              "index": "kw_20261031_175642",
              "docs": 30000,
              "size": "105.7mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-10-31T08:56:42.975Z",
              "segments": 4,
              "role": "읽기"
            },
            {
              "index": "kw_live",
              "docs": 438,
              "size": "936.6kb",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:52:21.550Z",
              "segments": 6,
              "role": "쓰기"
            },
            {
              "index": "kw_live2",
              "docs": 0,
              "size": "249b",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:52:21.626Z",
              "segments": 0,
              "role": ""
            },
            {
              "index": "shards_1",
              "docs": 30000,
              "size": "8.1mb",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:15.465Z",
              "segments": 4,
              "role": ""
            },
            {
              "index": "shards_12",
              "docs": 30000,
              "size": "8.9mb",
              "shards": 12,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:16.893Z",
              "segments": 18,
              "role": ""
            },
            {
              "index": "shards_3",
              "docs": 30000,
              "size": "8.5mb",
              "shards": 3,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:16.104Z",
              "segments": 10,
              "role": ""
            }
          ]
        }
      },
      {
        "m": "GET",
        "p": "/indexer/status",
        "sc": "idx",
        "at": "base",
        "status": 200,
        "body": {
          "job": null,
          "encoder": {
            "kind": "e5",
            "version": "v1",
            "loaded": [
              "v1"
            ]
          },
          "corpus_n": 30000,
          "history": [],
          "stream": {
            "running": false,
            "per_sec": 0,
            "written": 0,
            "new_docs": 601
          },
          "cycle": {
            "running": false,
            "every_s": 60,
            "forcemerge": false,
            "runs": 0,
            "last": null,
            "next_at": null
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/_cat/shards/kw_*,shards_*,lab_*?format=json&h=index,shard,prirep,state,node,docs,store&s=index,shard,prirep",
        "sc": "idx",
        "at": "base",
        "status": 200,
        "body": [
          {
            "index": "kw_20261031_115207",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15042",
            "store": "26.5mb"
          },
          {
            "index": "kw_20261031_115207",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15042",
            "store": "26.6mb"
          },
          {
            "index": "kw_20261031_115207",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "14958",
            "store": "26.4mb"
          },
          {
            "index": "kw_20261031_115207",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "14958",
            "store": "26.4mb"
          },
          {
            "index": "kw_20261031_120731",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15078",
            "store": "31.2mb"
          },
          {
            "index": "kw_20261031_120731",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15078",
            "store": "30.7mb"
          },
          {
            "index": "kw_20261031_120731",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "14996",
            "store": "30.4mb"
          },
          {
            "index": "kw_20261031_120731",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "14996",
            "store": "31mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15042",
            "store": "26.5mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15042",
            "store": "26.4mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "14958",
            "store": "26.3mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "14958",
            "store": "26.3mb"
          },
          {
            "index": "kw_live",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "438",
            "store": "936.6kb"
          },
          {
            "index": "kw_live2",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "0",
            "store": "249b"
          },
          {
            "index": "shards_1",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "30000",
            "store": "8.1mb"
          },
          {
            "index": "shards_12",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2608",
            "store": "780.2kb"
          },
          {
            "index": "shards_12",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2508",
            "store": "751.2kb"
          },
          {
            "index": "shards_12",
            "shard": "2",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2493",
            "store": "750.5kb"
          },
          {
            "index": "shards_12",
            "shard": "3",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2480",
            "store": "745.5kb"
          },
          {
            "index": "shards_12",
            "shard": "4",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2418",
            "store": "729.9kb"
          },
          {
            "index": "shards_12",
            "shard": "5",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2461",
            "store": "768.6kb"
          },
          {
            "index": "shards_12",
            "shard": "6",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2470",
            "store": "754.4kb"
          },
          {
            "index": "shards_12",
            "shard": "7",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2502",
            "store": "748.6kb"
          },
          {
            "index": "shards_12",
            "shard": "8",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2563",
            "store": "778.2kb"
          },
          {
            "index": "shards_12",
            "shard": "9",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2522",
            "store": "782.3kb"
          },
          {
            "index": "shards_12",
            "shard": "10",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2490",
            "store": "776.6kb"
          },
          {
            "index": "shards_12",
            "shard": "11",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2485",
            "store": "776.5kb"
          },
          {
            "index": "shards_3",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "10080",
            "store": "2.8mb"
          },
          {
            "index": "shards_3",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "9918",
            "store": "2.8mb"
          },
          {
            "index": "shards_3",
            "shard": "2",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "10002",
            "store": "2.8mb"
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/kw_20261031_115207/_segments",
        "status": 200,
        "body": {
          "_shards": {
            "total": 4,
            "successful": 4,
            "failed": 0
          },
          "indices": {
            "kw_20261031_115207": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_4": {
                        "generation": 4,
                        "num_docs": 15042,
                        "deleted_docs": 0,
                        "size_in_bytes": 27891442,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 15042,
                        "deleted_docs": 0,
                        "size_in_bytes": 27917436,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "1": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 14958,
                        "deleted_docs": 0,
                        "size_in_bytes": 27763516,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_4": {
                        "generation": 4,
                        "num_docs": 14958,
                        "deleted_docs": 0,
                        "size_in_bytes": 27726578,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/kw_20261031_120731/_segments",
        "status": 200,
        "body": {
          "_shards": {
            "total": 4,
            "successful": 4,
            "failed": 0
          },
          "indices": {
            "kw_20261031_120731": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 6,
                    "num_search_segments": 6,
                    "segments": {
                      "_2": {
                        "generation": 2,
                        "num_docs": 113,
                        "deleted_docs": 0,
                        "size_in_bytes": 238268,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_9": {
                        "generation": 9,
                        "num_docs": 1064,
                        "deleted_docs": 0,
                        "size_in_bytes": 2006076,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_a": {
                        "generation": 10,
                        "num_docs": 12417,
                        "deleted_docs": 2538,
                        "size_in_bytes": 27683820,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_b": {
                        "generation": 11,
                        "num_docs": 204,
                        "deleted_docs": 0,
                        "size_in_bytes": 410556,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_c": {
                        "generation": 12,
                        "num_docs": 1096,
                        "deleted_docs": 0,
                        "size_in_bytes": 2070716,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_d": {
                        "generation": 13,
                        "num_docs": 184,
                        "deleted_docs": 0,
                        "size_in_bytes": 373244,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n2"
                    },
                    "num_committed_segments": 6,
                    "num_search_segments": 6,
                    "segments": {
                      "_5": {
                        "generation": 5,
                        "num_docs": 82,
                        "deleted_docs": 0,
                        "size_in_bytes": 176764,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_d": {
                        "generation": 13,
                        "num_docs": 1215,
                        "deleted_docs": 0,
                        "size_in_bytes": 2283964,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_e": {
                        "generation": 14,
                        "num_docs": 190,
                        "deleted_docs": 0,
                        "size_in_bytes": 383036,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_f": {
                        "generation": 15,
                        "num_docs": 12704,
                        "deleted_docs": 2283,
                        "size_in_bytes": 27741166,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_g": {
                        "generation": 16,
                        "num_docs": 785,
                        "deleted_docs": 0,
                        "size_in_bytes": 1473084,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_h": {
                        "generation": 17,
                        "num_docs": 102,
                        "deleted_docs": 0,
                        "size_in_bytes": 215228,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "1": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 5,
                    "num_search_segments": 5,
                    "segments": {
                      "_h": {
                        "generation": 17,
                        "num_docs": 1043,
                        "deleted_docs": 0,
                        "size_in_bytes": 1966716,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_i": {
                        "generation": 18,
                        "num_docs": 189,
                        "deleted_docs": 0,
                        "size_in_bytes": 382844,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_j": {
                        "generation": 19,
                        "num_docs": 12788,
                        "deleted_docs": 2200,
                        "size_in_bytes": 27725960,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_k": {
                        "generation": 20,
                        "num_docs": 860,
                        "deleted_docs": 0,
                        "size_in_bytes": 1606908,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_l": {
                        "generation": 21,
                        "num_docs": 116,
                        "deleted_docs": 0,
                        "size_in_bytes": 243004,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n2"
                    },
                    "num_committed_segments": 5,
                    "num_search_segments": 5,
                    "segments": {
                      "_8": {
                        "generation": 8,
                        "num_docs": 1322,
                        "deleted_docs": 0,
                        "size_in_bytes": 2483068,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_9": {
                        "generation": 9,
                        "num_docs": 192,
                        "deleted_docs": 0,
                        "size_in_bytes": 387324,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_a": {
                        "generation": 10,
                        "num_docs": 12458,
                        "deleted_docs": 2528,
                        "size_in_bytes": 27744408,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_b": {
                        "generation": 11,
                        "num_docs": 951,
                        "deleted_docs": 0,
                        "size_in_bytes": 1773628,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_c": {
                        "generation": 12,
                        "num_docs": 73,
                        "deleted_docs": 0,
                        "size_in_bytes": 159548,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/kw_20261031_175642/_segments",
        "sc": "idx",
        "at": "base",
        "status": 200,
        "body": {
          "_shards": {
            "total": 4,
            "successful": 4,
            "failed": 0
          },
          "indices": {
            "kw_20261031_175642": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 15042,
                        "deleted_docs": 0,
                        "size_in_bytes": 27809020,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_4": {
                        "generation": 4,
                        "num_docs": 15042,
                        "deleted_docs": 0,
                        "size_in_bytes": 27782322,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "1": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_4": {
                        "generation": 4,
                        "num_docs": 14958,
                        "deleted_docs": 0,
                        "size_in_bytes": 27626674,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 14958,
                        "deleted_docs": 0,
                        "size_in_bytes": 27656956,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/kw_live/_segments",
        "sc": "idx",
        "at": "base",
        "status": 200,
        "body": {
          "_shards": {
            "total": 1,
            "successful": 1,
            "failed": 0
          },
          "indices": {
            "kw_live": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 6,
                    "num_search_segments": 6,
                    "segments": {
                      "_i": {
                        "generation": 18,
                        "num_docs": 338,
                        "deleted_docs": 4,
                        "size_in_bytes": 685753,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_j": {
                        "generation": 19,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54204,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_k": {
                        "generation": 20,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54716,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_l": {
                        "generation": 21,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54524,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_m": {
                        "generation": 22,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54460,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_n": {
                        "generation": 23,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54652,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/kw_live2/_segments",
        "sc": "idx",
        "at": "base",
        "status": 200,
        "body": {
          "_shards": {
            "total": 1,
            "successful": 1,
            "failed": 0
          },
          "indices": {
            "kw_live2": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 0,
                    "num_search_segments": 0,
                    "segments": {}
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/shards_1/_segments",
        "status": 200,
        "body": {
          "_shards": {
            "total": 1,
            "successful": 1,
            "failed": 0
          },
          "indices": {
            "shards_1": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n2"
                    },
                    "num_committed_segments": 4,
                    "num_search_segments": 4,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 7554,
                        "deleted_docs": 0,
                        "size_in_bytes": 2162187,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 7434,
                        "deleted_docs": 0,
                        "size_in_bytes": 2127825,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_2": {
                        "generation": 2,
                        "num_docs": 7031,
                        "deleted_docs": 0,
                        "size_in_bytes": 2018550,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_3": {
                        "generation": 3,
                        "num_docs": 7981,
                        "deleted_docs": 0,
                        "size_in_bytes": 2268571,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/shards_12/_segments",
        "status": 200,
        "body": {
          "_shards": {
            "total": 12,
            "successful": 12,
            "failed": 0
          },
          "indices": {
            "shards_12": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 2608,
                        "deleted_docs": 0,
                        "size_in_bytes": 798591,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "1": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 2508,
                        "deleted_docs": 0,
                        "size_in_bytes": 768945,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "2": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 2493,
                        "deleted_docs": 0,
                        "size_in_bytes": 768195,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "3": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 2480,
                        "deleted_docs": 0,
                        "size_in_bytes": 763059,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "4": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 2418,
                        "deleted_docs": 0,
                        "size_in_bytes": 747094,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "5": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n2"
                    },
                    "num_committed_segments": 2,
                    "num_search_segments": 2,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 2361,
                        "deleted_docs": 0,
                        "size_in_bytes": 728679,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 100,
                        "deleted_docs": 0,
                        "size_in_bytes": 58038,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "6": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n2"
                    },
                    "num_committed_segments": 2,
                    "num_search_segments": 2,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 2465,
                        "deleted_docs": 0,
                        "size_in_bytes": 757465,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 5,
                        "deleted_docs": 0,
                        "size_in_bytes": 14667,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "7": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 2502,
                        "deleted_docs": 0,
                        "size_in_bytes": 766230,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "8": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 2,
                    "num_search_segments": 2,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 2562,
                        "deleted_docs": 0,
                        "size_in_bytes": 785459,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 1,
                        "deleted_docs": 0,
                        "size_in_bytes": 11043,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "9": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 2,
                    "num_search_segments": 2,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 2461,
                        "deleted_docs": 0,
                        "size_in_bytes": 758054,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 61,
                        "deleted_docs": 0,
                        "size_in_bytes": 42642,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "10": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 2,
                    "num_search_segments": 2,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 2407,
                        "deleted_docs": 0,
                        "size_in_bytes": 742985,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 83,
                        "deleted_docs": 0,
                        "size_in_bytes": 51868,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "11": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 2,
                    "num_search_segments": 2,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 2402,
                        "deleted_docs": 0,
                        "size_in_bytes": 743281,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 83,
                        "deleted_docs": 0,
                        "size_in_bytes": 51530,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/shards_3/_segments",
        "status": 200,
        "body": {
          "_shards": {
            "total": 3,
            "successful": 3,
            "failed": 0
          },
          "indices": {
            "shards_3": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n2"
                    },
                    "num_committed_segments": 3,
                    "num_search_segments": 3,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 489,
                        "deleted_docs": 0,
                        "size_in_bytes": 193055,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 1930,
                        "deleted_docs": 0,
                        "size_in_bytes": 606977,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_2": {
                        "generation": 2,
                        "num_docs": 7661,
                        "deleted_docs": 0,
                        "size_in_bytes": 2181542,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "1": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n2"
                    },
                    "num_committed_segments": 4,
                    "num_search_segments": 4,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 1516,
                        "deleted_docs": 0,
                        "size_in_bytes": 489218,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 3975,
                        "deleted_docs": 0,
                        "size_in_bytes": 1179993,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_2": {
                        "generation": 2,
                        "num_docs": 427,
                        "deleted_docs": 0,
                        "size_in_bytes": 167407,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_3": {
                        "generation": 3,
                        "num_docs": 4000,
                        "deleted_docs": 0,
                        "size_in_bytes": 1189329,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "2": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 3,
                    "num_search_segments": 3,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 5290,
                        "deleted_docs": 0,
                        "size_in_bytes": 1540813,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 4711,
                        "deleted_docs": 0,
                        "size_in_bytes": 1387460,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_2": {
                        "generation": 2,
                        "num_docs": 1,
                        "deleted_docs": 0,
                        "size_in_bytes": 11363,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/_cat/aliases?format=json&h=alias,index,is_write_index&s=alias",
        "sc": "idx",
        "at": "base",
        "status": 200,
        "body": [
          {
            "alias": "kw_read",
            "index": "kw_20261031_175642",
            "is_write_index": "-"
          },
          {
            "alias": "kw_write",
            "index": "kw_live",
            "is_write_index": "true"
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/kw_read/_mapping",
        "sc": "idx",
        "at": "base",
        "status": 200,
        "body": {
          "kw_20261031_175642": {
            "mappings": {
              "dynamic": "strict",
              "_meta": {
                "docs": 30000,
                "model_version": "v1",
                "built_at": "2026-10-31T17:56:42"
              },
              "properties": {
                "attrs": {
                  "type": "keyword"
                },
                "brand": {
                  "type": "keyword"
                },
                "category": {
                  "type": "keyword"
                },
                "click_factor": {
                  "type": "float"
                },
                "concept": {
                  "type": "keyword"
                },
                "emb": {
                  "type": "dense_vector",
                  "dims": 384,
                  "index": true,
                  "similarity": "cosine",
                  "index_options": {
                    "type": "hnsw",
                    "m": 16,
                    "ef_construction": 100
                  }
                },
                "group_cnt": {
                  "type": "integer"
                },
                "id": {
                  "type": "keyword"
                },
                "item": {
                  "type": "keyword"
                },
                "median_bid": {
                  "type": "float"
                },
                "model_version": {
                  "type": "keyword"
                },
                "price": {
                  "type": "integer"
                },
                "req_cnt": {
                  "type": "long"
                },
                "status": {
                  "type": "keyword"
                },
                "title": {
                  "type": "text",
                  "fields": {
                    "raw": {
                      "type": "keyword"
                    },
                    "std": {
                      "type": "text",
                      "analyzer": "std"
                    }
                  },
                  "analyzer": "ko",
                  "search_analyzer": "ko_search"
                }
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/health",
        "sc": "node",
        "at": "up",
        "status": 200,
        "body": {
          "ok": true,
          "es": true,
          "cluster": {
            "status": "green",
            "timed_out": false,
            "number_of_nodes": 2,
            "number_of_data_nodes": 2,
            "active_primary_shards": 29,
            "active_shards": 40,
            "relocating_shards": 0,
            "initializing_shards": 0,
            "unassigned_shards": 0,
            "unassigned_primary_shards": 0,
            "delayed_unassigned_shards": 0,
            "number_of_pending_tasks": 0,
            "number_of_in_flight_fetch": 0,
            "task_max_waiting_in_queue_millis": 0,
            "active_shards_percent_as_number": 100.0
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/_cat/nodes?format=json&h=name,node.role,master,heap.percent,heap.max,ram.percent,disk.used_percent,cpu,load_1m,uptime",
        "sc": "node",
        "at": "up",
        "status": 200,
        "body": [
          {
            "name": "es1",
            "node.role": "dm",
            "master": "*",
            "heap.percent": "40",
            "heap.max": "1gb",
            "ram.percent": "77",
            "disk.used_percent": "32.11",
            "cpu": "6",
            "load_1m": "0.25",
            "uptime": "4.4h"
          },
          {
            "name": "es2",
            "node.role": "d",
            "master": "-",
            "heap.percent": "33",
            "heap.max": "1gb",
            "ram.percent": "89",
            "disk.used_percent": "32.11",
            "cpu": "3",
            "load_1m": "0.25",
            "uptime": "1.7m"
          }
        ]
      },
      {
        "m": "GET",
        "p": "/exp/status/live_vs_swap",
        "sc": "exp15",
        "at": "idle",
        "status": 200,
        "body": {
          "name": "live_vs_swap",
          "state": "none"
        }
      },
      {
        "m": "POST",
        "p": "/exp/node_down",
        "sc": "node",
        "status": 200,
        "body": {
          "ok": true,
          "title": "노드 장애",
          "tables": [
            {
              "title": "클러스터",
              "cols": [
                "항목",
                "값"
              ],
              "rows": [
                [
                  "status",
                  "green"
                ],
                [
                  "노드",
                  "es1(dm master), es2(d)"
                ],
                [
                  "미배정 샤드",
                  0
                ],
                [
                  "활성 샤드",
                  40
                ]
              ]
            },
            {
              "title": "인덱스별 health",
              "cols": [
                "인덱스",
                "status",
                "활성",
                "미배정"
              ],
              "rows": [
                [
                  "kw_20261031_115207",
                  "green",
                  4,
                  0
                ],
                [
                  "kw_20261031_120731",
                  "green",
                  4,
                  0
                ],
                [
                  "kw_20261031_175642",
                  "green",
                  4,
                  0
                ],
                [
                  "kw_live",
                  "green",
                  1,
                  0
                ],
                [
                  "kw_live2",
                  "green",
                  1,
                  0
                ],
                [
                  "shards_1",
                  "green",
                  1,
                  0
                ],
                [
                  "shards_12",
                  "green",
                  12,
                  0
                ],
                [
                  "shards_3",
                  "green",
                  3,
                  0
                ]
              ]
            },
            {
              "title": "샤드 위치",
              "cols": [
                "인덱스",
                "샤드",
                "종류",
                "상태",
                "노드"
              ],
              "rows": [
                [
                  "kw_20261031_115207",
                  "0",
                  "primary",
                  "STARTED",
                  "es1"
                ],
                [
                  "kw_20261031_115207",
                  "0",
                  "replica",
                  "STARTED",
                  "es2"
                ],
                [
                  "kw_20261031_115207",
                  "1",
                  "primary",
                  "STARTED",
                  "es1"
                ],
                [
                  "kw_20261031_115207",
                  "1",
                  "replica",
                  "STARTED",
                  "es2"
                ],
                [
                  "kw_20261031_120731",
                  "0",
                  "primary",
                  "STARTED",
                  "es1"
                ],
                [
                  "kw_20261031_120731",
                  "0",
                  "replica",
                  "STARTED",
                  "es2"
                ],
                [
                  "kw_20261031_120731",
                  "1",
                  "primary",
                  "STARTED",
                  "es1"
                ],
                [
                  "kw_20261031_120731",
                  "1",
                  "replica",
                  "STARTED",
                  "es2"
                ],
                [
                  "kw_20261031_175642",
                  "0",
                  "primary",
                  "STARTED",
                  "es1"
                ],
                [
                  "kw_20261031_175642",
                  "0",
                  "replica",
                  "STARTED",
                  "es2"
                ],
                [
                  "kw_20261031_175642",
                  "1",
                  "primary",
                  "STARTED",
                  "es1"
                ],
                [
                  "kw_20261031_175642",
                  "1",
                  "replica",
                  "STARTED",
                  "es2"
                ],
                [
                  "kw_live",
                  "0",
                  "primary",
                  "STARTED",
                  "es1"
                ],
                [
                  "kw_live2",
                  "0",
                  "primary",
                  "STARTED",
                  "es1"
                ],
                [
                  "shards_1",
                  "0",
                  "primary",
                  "STARTED",
                  "es2"
                ],
                [
                  "shards_12",
                  "0",
                  "primary",
                  "STARTED",
                  "es1"
                ],
                [
                  "shards_12",
                  "1",
                  "primary",
                  "STARTED",
                  "es2"
                ],
                [
                  "shards_12",
                  "2",
                  "primary",
                  "STARTED",
                  "es2"
                ],
                [
                  "shards_12",
                  "3",
                  "primary",
                  "STARTED",
                  "es2"
                ],
                [
                  "shards_12",
                  "4",
                  "primary",
                  "STARTED",
                  "es2"
                ],
                [
                  "shards_12",
                  "5",
                  "primary",
                  "STARTED",
                  "es2"
                ],
                [
                  "shards_12",
                  "6",
                  "primary",
                  "STARTED",
                  "es2"
                ],
                [
                  "shards_12",
                  "7",
                  "primary",
                  "STARTED",
                  "es1"
                ],
                [
                  "shards_12",
                  "8",
                  "primary",
                  "STARTED",
                  "es1"
                ],
                [
                  "shards_12",
                  "9",
                  "primary",
                  "STARTED",
                  "es1"
                ],
                [
                  "shards_12",
                  "10",
                  "primary",
                  "STARTED",
                  "es1"
                ],
                [
                  "shards_12",
                  "11",
                  "primary",
                  "STARTED",
                  "es1"
                ],
                [
                  "shards_3",
                  "0",
                  "primary",
                  "STARTED",
                  "es2"
                ],
                [
                  "shards_3",
                  "1",
                  "primary",
                  "STARTED",
                  "es2"
                ],
                [
                  "shards_3",
                  "2",
                  "primary",
                  "STARTED",
                  "es1"
                ]
              ]
            }
          ],
          "note": "지금 클러스터는 green, 노드 2, 미배정 샤드 0입니다. 터미널에서 scripts/node.sh stop es2로 노드 하나를 끈 뒤 이 버튼을 다시 누르면 인덱스별 health 표의 status가 yellow와 red로 나뉩니다. 레플리카가 있던 인덱스는 프라이머리가 다 남고 복사본만 모자라서 yellow(복사본 하나 없음)가 되지만, 레플리카가 0인 shards_*와 쓰기 인덱스 kw_live, kw_live2는 꺼진 es2에 프라이머리가 있었다면 red(프라이머리 자체가 없음)가 되어 그 샤드의 문서를 찾지 못합니다. scripts/node.sh start es2로 다시 켜면 샤드가 다시 배정되어 green으로 돌아옵니다. es1은 하나뿐인 master라서 끄면 클러스터 전체가 멈추는데, master가 죽어도 과반수로 새 master를 뽑으려면 master 후보가 3대 이상 있어야 합니다.",
          "ms": 16.3
        }
      },
      {
        "m": "POST",
        "p": "/indexer/build",
        "q": "{\"forcemerge\":true}",
        "sc": "idx",
        "to": "batch",
        "status": 202,
        "body": {
          "job": "build"
        }
      },
      {
        "m": "GET",
        "p": "/indexer/status",
        "sc": "idx",
        "at": "batch",
        "frames": [
          {
            "status": 200,
            "body": {
              "job": {
                "name": "build",
                "params": {
                  "n": 30000,
                  "shards": 2,
                  "replicas": 1,
                  "model_version": "v1",
                  "forcemerge": true
                },
                "state": "running",
                "started": "2026-12-14T13:13:15",
                "progress": 0.0,
                "step": "create",
                "steps": [],
                "error": null,
                "result": {
                  "index": "kw_20261214_131315"
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v1",
                "loaded": [
                  "v1"
                ]
              },
              "corpus_n": 30000,
              "history": [],
              "stream": {
                "running": false,
                "per_sec": 0,
                "written": 0,
                "new_docs": 601
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 0,
                "last": null,
                "next_at": null
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "build",
                "params": {
                  "n": 30000,
                  "shards": 2,
                  "replicas": 1,
                  "model_version": "v1",
                  "forcemerge": true
                },
                "state": "running",
                "started": "2026-12-14T13:13:15",
                "progress": 0.403,
                "step": "bulk",
                "steps": [
                  {
                    "name": "create",
                    "ms": 116.6
                  },
                  {
                    "name": "embed",
                    "ms": 10.7
                  }
                ],
                "error": null,
                "result": {
                  "index": "kw_20261214_131315"
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v1",
                "loaded": [
                  "v1"
                ]
              },
              "corpus_n": 30000,
              "history": [],
              "stream": {
                "running": false,
                "per_sec": 0,
                "written": 0,
                "new_docs": 601
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 0,
                "last": null,
                "next_at": null
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "build",
                "params": {
                  "n": 30000,
                  "shards": 2,
                  "replicas": 1,
                  "model_version": "v1",
                  "forcemerge": true
                },
                "state": "running",
                "started": "2026-12-14T13:13:15",
                "progress": 0.787,
                "step": "refresh",
                "steps": [
                  {
                    "name": "create",
                    "ms": 116.6
                  },
                  {
                    "name": "embed",
                    "ms": 10.7
                  },
                  {
                    "name": "bulk",
                    "ms": 5871.3
                  }
                ],
                "error": null,
                "result": {
                  "index": "kw_20261214_131315",
                  "bulk": {
                    "n": 30000,
                    "errors": 0,
                    "chunks": 30
                  }
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v1",
                "loaded": [
                  "v1"
                ]
              },
              "corpus_n": 30000,
              "history": [],
              "stream": {
                "running": false,
                "per_sec": 0,
                "written": 0,
                "new_docs": 601
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 0,
                "last": null,
                "next_at": null
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "build",
                "params": {
                  "n": 30000,
                  "shards": 2,
                  "replicas": 1,
                  "model_version": "v1",
                  "forcemerge": true
                },
                "state": "running",
                "started": "2026-12-14T13:13:15",
                "progress": 0.835,
                "step": "forcemerge",
                "steps": [
                  {
                    "name": "create",
                    "ms": 116.6
                  },
                  {
                    "name": "embed",
                    "ms": 10.7
                  },
                  {
                    "name": "bulk",
                    "ms": 5871.3
                  },
                  {
                    "name": "refresh",
                    "ms": 6102.8
                  }
                ],
                "error": null,
                "result": {
                  "index": "kw_20261214_131315",
                  "bulk": {
                    "n": 30000,
                    "errors": 0,
                    "chunks": 30
                  }
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v1",
                "loaded": [
                  "v1"
                ]
              },
              "corpus_n": 30000,
              "history": [],
              "stream": {
                "running": false,
                "per_sec": 0,
                "written": 0,
                "new_docs": 601
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 0,
                "last": null,
                "next_at": null
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "build",
                "params": {
                  "n": 30000,
                  "shards": 2,
                  "replicas": 1,
                  "model_version": "v1",
                  "forcemerge": true
                },
                "state": "done",
                "started": "2026-12-14T13:13:15",
                "progress": 1.0,
                "step": "",
                "steps": [
                  {
                    "name": "create",
                    "ms": 116.6
                  },
                  {
                    "name": "embed",
                    "ms": 10.7
                  },
                  {
                    "name": "bulk",
                    "ms": 5871.3
                  },
                  {
                    "name": "refresh",
                    "ms": 6102.8
                  },
                  {
                    "name": "forcemerge",
                    "ms": 2221.0
                  },
                  {
                    "name": "swap",
                    "ms": 23.6
                  },
                  {
                    "name": "prune",
                    "ms": 28.9
                  },
                  {
                    "name": "ensure_live",
                    "ms": 6.3
                  }
                ],
                "error": null,
                "result": {
                  "index": "kw_20261214_131315",
                  "bulk": {
                    "n": 30000,
                    "errors": 0,
                    "chunks": 30
                  },
                  "swap": {
                    "from": [
                      "kw_20261031_175642"
                    ],
                    "to": "kw_20261214_131315",
                    "ms": 22.4
                  },
                  "pruned": [
                    "kw_20261031_115207"
                  ],
                  "docs": 30000
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v1",
                "loaded": [
                  "v1"
                ]
              },
              "corpus_n": 30000,
              "history": [
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:13:15",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 116.6
                    },
                    {
                      "name": "embed",
                      "ms": 10.7
                    },
                    {
                      "name": "bulk",
                      "ms": 5871.3
                    },
                    {
                      "name": "refresh",
                      "ms": 6102.8
                    },
                    {
                      "name": "forcemerge",
                      "ms": 2221.0
                    },
                    {
                      "name": "swap",
                      "ms": 23.6
                    },
                    {
                      "name": "prune",
                      "ms": 28.9
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.3
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131315",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261031_175642"
                      ],
                      "to": "kw_20261214_131315",
                      "ms": 22.4
                    },
                    "pruned": [
                      "kw_20261031_115207"
                    ],
                    "docs": 30000
                  }
                }
              ],
              "stream": {
                "running": false,
                "per_sec": 0,
                "written": 0,
                "new_docs": 601
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 0,
                "last": null,
                "next_at": null
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "build",
                "params": {
                  "n": 30000,
                  "shards": 2,
                  "replicas": 1,
                  "model_version": "v1",
                  "forcemerge": true
                },
                "state": "done",
                "started": "2026-12-14T13:13:15",
                "progress": 1.0,
                "step": "",
                "steps": [
                  {
                    "name": "create",
                    "ms": 116.6
                  },
                  {
                    "name": "embed",
                    "ms": 10.7
                  },
                  {
                    "name": "bulk",
                    "ms": 5871.3
                  },
                  {
                    "name": "refresh",
                    "ms": 6102.8
                  },
                  {
                    "name": "forcemerge",
                    "ms": 2221.0
                  },
                  {
                    "name": "swap",
                    "ms": 23.6
                  },
                  {
                    "name": "prune",
                    "ms": 28.9
                  },
                  {
                    "name": "ensure_live",
                    "ms": 6.3
                  }
                ],
                "error": null,
                "result": {
                  "index": "kw_20261214_131315",
                  "bulk": {
                    "n": 30000,
                    "errors": 0,
                    "chunks": 30
                  },
                  "swap": {
                    "from": [
                      "kw_20261031_175642"
                    ],
                    "to": "kw_20261214_131315",
                    "ms": 22.4
                  },
                  "pruned": [
                    "kw_20261031_115207"
                  ],
                  "docs": 30000
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v1",
                "loaded": [
                  "v1"
                ]
              },
              "corpus_n": 30000,
              "history": [
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:13:15",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 116.6
                    },
                    {
                      "name": "embed",
                      "ms": 10.7
                    },
                    {
                      "name": "bulk",
                      "ms": 5871.3
                    },
                    {
                      "name": "refresh",
                      "ms": 6102.8
                    },
                    {
                      "name": "forcemerge",
                      "ms": 2221.0
                    },
                    {
                      "name": "swap",
                      "ms": 23.6
                    },
                    {
                      "name": "prune",
                      "ms": 28.9
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.3
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131315",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261031_175642"
                      ],
                      "to": "kw_20261214_131315",
                      "ms": 22.4
                    },
                    "pruned": [
                      "kw_20261031_115207"
                    ],
                    "docs": 30000
                  }
                }
              ],
              "stream": {
                "running": false,
                "per_sec": 0,
                "written": 0,
                "new_docs": 601
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 0,
                "last": null,
                "next_at": null
              }
            }
          }
        ]
      },
      {
        "m": "GET",
        "p": "/indexer/aliases",
        "sc": "idx",
        "at": "batch",
        "frames": [
          {
            "status": 200,
            "body": {
              "kw_read": [
                "kw_20261031_175642"
              ],
              "kw_write": [
                "kw_live"
              ],
              "indices": [
                {
                  "index": "kw_20261031_115207",
                  "docs": 30000,
                  "size": "106.1mb",
                  "shards": 2,
                  "replicas": 1,
                  "health": "green",
                  "created": "2026-10-31T02:52:07.239Z",
                  "segments": 4,
                  "role": ""
                },
                {
                  "index": "kw_20261031_120731",
                  "docs": 30074,
                  "size": "123.5mb",
                  "shards": 2,
                  "replicas": 1,
                  "health": "green",
                  "created": "2026-10-31T03:07:31.898Z",
                  "segments": 22,
                  "role": ""
                },
                {
                  "index": "kw_20261031_175642",
                  "docs": 30000,
                  "size": "105.7mb",
                  "shards": 2,
                  "replicas": 1,
                  "health": "green",
                  "created": "2026-10-31T08:56:42.975Z",
                  "segments": 4,
                  "role": "읽기"
                },
                {
                  "index": "kw_live",
                  "docs": 438,
                  "size": "936.6kb",
                  "shards": 1,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:52:21.550Z",
                  "segments": 6,
                  "role": "쓰기"
                },
                {
                  "index": "kw_live2",
                  "docs": 0,
                  "size": "249b",
                  "shards": 1,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:52:21.626Z",
                  "segments": 0,
                  "role": ""
                },
                {
                  "index": "shards_1",
                  "docs": 30000,
                  "size": "8.1mb",
                  "shards": 1,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:13:15.465Z",
                  "segments": 4,
                  "role": ""
                },
                {
                  "index": "shards_12",
                  "docs": 30000,
                  "size": "8.9mb",
                  "shards": 12,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:13:16.893Z",
                  "segments": 18,
                  "role": ""
                },
                {
                  "index": "shards_3",
                  "docs": 30000,
                  "size": "8.5mb",
                  "shards": 3,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:13:16.104Z",
                  "segments": 10,
                  "role": ""
                }
              ]
            }
          },
          {
            "status": 200,
            "body": {
              "kw_read": [
                "kw_20261031_175642"
              ],
              "kw_write": [
                "kw_live"
              ],
              "indices": [
                {
                  "index": "kw_20261031_115207",
                  "docs": 30000,
                  "size": "106.1mb",
                  "shards": 2,
                  "replicas": 1,
                  "health": "green",
                  "created": "2026-10-31T02:52:07.239Z",
                  "segments": 4,
                  "role": ""
                },
                {
                  "index": "kw_20261031_120731",
                  "docs": 30074,
                  "size": "123.5mb",
                  "shards": 2,
                  "replicas": 1,
                  "health": "green",
                  "created": "2026-10-31T03:07:31.898Z",
                  "segments": 22,
                  "role": ""
                },
                {
                  "index": "kw_20261031_175642",
                  "docs": 30000,
                  "size": "105.7mb",
                  "shards": 2,
                  "replicas": 1,
                  "health": "green",
                  "created": "2026-10-31T08:56:42.975Z",
                  "segments": 4,
                  "role": "읽기"
                },
                {
                  "index": "kw_20261214_131315",
                  "docs": 0,
                  "size": "2.8mb",
                  "shards": 2,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-12-14T04:13:15.045Z",
                  "segments": 0,
                  "role": ""
                },
                {
                  "index": "kw_live",
                  "docs": 438,
                  "size": "936.6kb",
                  "shards": 1,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:52:21.550Z",
                  "segments": 6,
                  "role": "쓰기"
                },
                {
                  "index": "kw_live2",
                  "docs": 0,
                  "size": "249b",
                  "shards": 1,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:52:21.626Z",
                  "segments": 0,
                  "role": ""
                },
                {
                  "index": "shards_1",
                  "docs": 30000,
                  "size": "8.1mb",
                  "shards": 1,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:13:15.465Z",
                  "segments": 4,
                  "role": ""
                },
                {
                  "index": "shards_12",
                  "docs": 30000,
                  "size": "8.9mb",
                  "shards": 12,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:13:16.893Z",
                  "segments": 18,
                  "role": ""
                },
                {
                  "index": "shards_3",
                  "docs": 30000,
                  "size": "8.5mb",
                  "shards": 3,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:13:16.104Z",
                  "segments": 10,
                  "role": ""
                }
              ]
            }
          },
          {
            "status": 200,
            "body": {
              "kw_read": [
                "kw_20261214_131315"
              ],
              "kw_write": [
                "kw_live"
              ],
              "indices": [
                {
                  "index": "kw_20261031_120731",
                  "docs": 30074,
                  "size": "123.5mb",
                  "shards": 2,
                  "replicas": 1,
                  "health": "green",
                  "created": "2026-10-31T03:07:31.898Z",
                  "segments": 22,
                  "role": ""
                },
                {
                  "index": "kw_20261031_175642",
                  "docs": 30000,
                  "size": "105.7mb",
                  "shards": 2,
                  "replicas": 1,
                  "health": "green",
                  "created": "2026-10-31T08:56:42.975Z",
                  "segments": 4,
                  "role": ""
                },
                {
                  "index": "kw_20261214_131315",
                  "docs": 30000,
                  "size": "5.4mb",
                  "shards": 2,
                  "replicas": 1,
                  "health": "green",
                  "created": "2026-12-14T04:13:15.045Z",
                  "segments": 4,
                  "role": "읽기"
                },
                {
                  "index": "kw_live",
                  "docs": 438,
                  "size": "936.6kb",
                  "shards": 1,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:52:21.550Z",
                  "segments": 6,
                  "role": "쓰기"
                },
                {
                  "index": "kw_live2",
                  "docs": 0,
                  "size": "249b",
                  "shards": 1,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:52:21.626Z",
                  "segments": 0,
                  "role": ""
                },
                {
                  "index": "shards_1",
                  "docs": 30000,
                  "size": "8.1mb",
                  "shards": 1,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:13:15.465Z",
                  "segments": 4,
                  "role": ""
                },
                {
                  "index": "shards_12",
                  "docs": 30000,
                  "size": "8.9mb",
                  "shards": 12,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:13:16.893Z",
                  "segments": 18,
                  "role": ""
                },
                {
                  "index": "shards_3",
                  "docs": 30000,
                  "size": "8.5mb",
                  "shards": 3,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:13:16.104Z",
                  "segments": 10,
                  "role": ""
                }
              ]
            }
          },
          {
            "status": 200,
            "body": {
              "kw_read": [
                "kw_20261214_131315"
              ],
              "kw_write": [
                "kw_live"
              ],
              "indices": [
                {
                  "index": "kw_20261031_120731",
                  "docs": 30074,
                  "size": "123.5mb",
                  "shards": 2,
                  "replicas": 1,
                  "health": "green",
                  "created": "2026-10-31T03:07:31.898Z",
                  "segments": 22,
                  "role": ""
                },
                {
                  "index": "kw_20261031_175642",
                  "docs": 30000,
                  "size": "105.7mb",
                  "shards": 2,
                  "replicas": 1,
                  "health": "green",
                  "created": "2026-10-31T08:56:42.975Z",
                  "segments": 4,
                  "role": ""
                },
                {
                  "index": "kw_20261214_131315",
                  "docs": 30000,
                  "size": "55.6mb",
                  "shards": 2,
                  "replicas": 1,
                  "health": "green",
                  "created": "2026-12-14T04:13:15.045Z",
                  "segments": 4,
                  "role": "읽기"
                },
                {
                  "index": "kw_live",
                  "docs": 438,
                  "size": "936.6kb",
                  "shards": 1,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:52:21.550Z",
                  "segments": 6,
                  "role": "쓰기"
                },
                {
                  "index": "kw_live2",
                  "docs": 0,
                  "size": "249b",
                  "shards": 1,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:52:21.626Z",
                  "segments": 0,
                  "role": ""
                },
                {
                  "index": "shards_1",
                  "docs": 30000,
                  "size": "8.1mb",
                  "shards": 1,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:13:15.465Z",
                  "segments": 4,
                  "role": ""
                },
                {
                  "index": "shards_12",
                  "docs": 30000,
                  "size": "8.9mb",
                  "shards": 12,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:13:16.893Z",
                  "segments": 18,
                  "role": ""
                },
                {
                  "index": "shards_3",
                  "docs": 30000,
                  "size": "8.5mb",
                  "shards": 3,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:13:16.104Z",
                  "segments": 10,
                  "role": ""
                }
              ]
            }
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/_cat/shards/kw_*,shards_*,lab_*?format=json&h=index,shard,prirep,state,node,docs,store&s=index,shard,prirep",
        "sc": "idx",
        "at": "batch",
        "status": 200,
        "body": [
          {
            "index": "kw_20261031_120731",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15078",
            "store": "31.2mb"
          },
          {
            "index": "kw_20261031_120731",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15078",
            "store": "30.7mb"
          },
          {
            "index": "kw_20261031_120731",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "14996",
            "store": "30.4mb"
          },
          {
            "index": "kw_20261031_120731",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "14996",
            "store": "31mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15042",
            "store": "26.5mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15042",
            "store": "26.4mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "14958",
            "store": "26.3mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "14958",
            "store": "26.3mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15042",
            "store": "26.5mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15042",
            "store": "1.3mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "14958",
            "store": "26.4mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es1",
            "docs": "14958",
            "store": "1.3mb"
          },
          {
            "index": "kw_live",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "438",
            "store": "936.6kb"
          },
          {
            "index": "kw_live2",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "0",
            "store": "249b"
          },
          {
            "index": "shards_1",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "30000",
            "store": "8.1mb"
          },
          {
            "index": "shards_12",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2608",
            "store": "780.2kb"
          },
          {
            "index": "shards_12",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2508",
            "store": "751.2kb"
          },
          {
            "index": "shards_12",
            "shard": "2",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2493",
            "store": "750.5kb"
          },
          {
            "index": "shards_12",
            "shard": "3",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2480",
            "store": "745.5kb"
          },
          {
            "index": "shards_12",
            "shard": "4",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2418",
            "store": "729.9kb"
          },
          {
            "index": "shards_12",
            "shard": "5",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2461",
            "store": "768.6kb"
          },
          {
            "index": "shards_12",
            "shard": "6",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2470",
            "store": "754.4kb"
          },
          {
            "index": "shards_12",
            "shard": "7",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2502",
            "store": "748.6kb"
          },
          {
            "index": "shards_12",
            "shard": "8",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2563",
            "store": "778.2kb"
          },
          {
            "index": "shards_12",
            "shard": "9",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2522",
            "store": "782.3kb"
          },
          {
            "index": "shards_12",
            "shard": "10",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2490",
            "store": "776.6kb"
          },
          {
            "index": "shards_12",
            "shard": "11",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2485",
            "store": "776.5kb"
          },
          {
            "index": "shards_3",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "10080",
            "store": "2.8mb"
          },
          {
            "index": "shards_3",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "9918",
            "store": "2.8mb"
          },
          {
            "index": "shards_3",
            "shard": "2",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "10002",
            "store": "2.8mb"
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/kw_20261214_131315/_segments",
        "status": 200,
        "body": {
          "_shards": {
            "total": 4,
            "successful": 4,
            "failed": 0
          },
          "indices": {
            "kw_20261214_131315": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_4": {
                        "generation": 4,
                        "num_docs": 15042,
                        "deleted_docs": 0,
                        "size_in_bytes": 27887602,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 15042,
                        "deleted_docs": 0,
                        "size_in_bytes": 27918140,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "1": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n1"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 14958,
                        "deleted_docs": 0,
                        "size_in_bytes": 27764412,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_4": {
                        "generation": 4,
                        "num_docs": 14958,
                        "deleted_docs": 0,
                        "size_in_bytes": 27719218,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/_cat/aliases?format=json&h=alias,index,is_write_index&s=alias",
        "sc": "idx",
        "at": "batch",
        "status": 200,
        "body": [
          {
            "alias": "kw_read",
            "index": "kw_20261214_131315",
            "is_write_index": "-"
          },
          {
            "alias": "kw_write",
            "index": "kw_live",
            "is_write_index": "true"
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/kw_read/_mapping",
        "sc": "idx",
        "at": "batch",
        "status": 200,
        "body": {
          "kw_20261214_131315": {
            "mappings": {
              "dynamic": "strict",
              "_meta": {
                "docs": 30000,
                "model_version": "v1",
                "built_at": "2026-12-14T13:13:15"
              },
              "properties": {
                "attrs": {
                  "type": "keyword"
                },
                "brand": {
                  "type": "keyword"
                },
                "category": {
                  "type": "keyword"
                },
                "click_factor": {
                  "type": "float"
                },
                "concept": {
                  "type": "keyword"
                },
                "emb": {
                  "type": "dense_vector",
                  "dims": 384,
                  "index": true,
                  "similarity": "cosine",
                  "index_options": {
                    "type": "hnsw",
                    "m": 16,
                    "ef_construction": 100
                  }
                },
                "group_cnt": {
                  "type": "integer"
                },
                "id": {
                  "type": "keyword"
                },
                "item": {
                  "type": "keyword"
                },
                "median_bid": {
                  "type": "float"
                },
                "model_version": {
                  "type": "keyword"
                },
                "price": {
                  "type": "integer"
                },
                "req_cnt": {
                  "type": "long"
                },
                "status": {
                  "type": "keyword"
                },
                "title": {
                  "type": "text",
                  "fields": {
                    "raw": {
                      "type": "keyword"
                    },
                    "std": {
                      "type": "text",
                      "analyzer": "std"
                    }
                  },
                  "analyzer": "ko",
                  "search_analyzer": "ko_search"
                }
              }
            }
          }
        }
      },
      {
        "m": "POST",
        "p": "/indexer/alias/rollback",
        "sc": "idx",
        "to": "rolled",
        "status": 200,
        "body": {
          "from": [
            "kw_20261214_131315"
          ],
          "to": "kw_20261031_175642",
          "ms": 16.1
        }
      },
      {
        "m": "GET",
        "p": "/indexer/aliases",
        "sc": "idx",
        "at": "rolled",
        "status": 200,
        "body": {
          "kw_read": [
            "kw_20261031_175642"
          ],
          "kw_write": [
            "kw_live"
          ],
          "indices": [
            {
              "index": "kw_20261031_120731",
              "docs": 30074,
              "size": "123.5mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-10-31T03:07:31.898Z",
              "segments": 22,
              "role": ""
            },
            {
              "index": "kw_20261031_175642",
              "docs": 30000,
              "size": "105.7mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-10-31T08:56:42.975Z",
              "segments": 4,
              "role": "읽기"
            },
            {
              "index": "kw_20261214_131315",
              "docs": 30000,
              "size": "55.6mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-12-14T04:13:15.045Z",
              "segments": 4,
              "role": ""
            },
            {
              "index": "kw_live",
              "docs": 438,
              "size": "936.6kb",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:52:21.550Z",
              "segments": 6,
              "role": "쓰기"
            },
            {
              "index": "kw_live2",
              "docs": 0,
              "size": "249b",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:52:21.626Z",
              "segments": 0,
              "role": ""
            },
            {
              "index": "shards_1",
              "docs": 30000,
              "size": "8.1mb",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:15.465Z",
              "segments": 4,
              "role": ""
            },
            {
              "index": "shards_12",
              "docs": 30000,
              "size": "8.9mb",
              "shards": 12,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:16.893Z",
              "segments": 18,
              "role": ""
            },
            {
              "index": "shards_3",
              "docs": 30000,
              "size": "8.5mb",
              "shards": 3,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:16.104Z",
              "segments": 10,
              "role": ""
            }
          ]
        }
      },
      {
        "m": "GET",
        "p": "/indexer/status",
        "sc": "idx",
        "at": "rolled",
        "status": 200,
        "body": {
          "job": {
            "name": "build",
            "params": {
              "n": 30000,
              "shards": 2,
              "replicas": 1,
              "model_version": "v1",
              "forcemerge": true
            },
            "state": "done",
            "started": "2026-12-14T13:13:15",
            "progress": 1.0,
            "step": "",
            "steps": [
              {
                "name": "create",
                "ms": 116.6
              },
              {
                "name": "embed",
                "ms": 10.7
              },
              {
                "name": "bulk",
                "ms": 5871.3
              },
              {
                "name": "refresh",
                "ms": 6102.8
              },
              {
                "name": "forcemerge",
                "ms": 2221.0
              },
              {
                "name": "swap",
                "ms": 23.6
              },
              {
                "name": "prune",
                "ms": 28.9
              },
              {
                "name": "ensure_live",
                "ms": 6.3
              }
            ],
            "error": null,
            "result": {
              "index": "kw_20261214_131315",
              "bulk": {
                "n": 30000,
                "errors": 0,
                "chunks": 30
              },
              "swap": {
                "from": [
                  "kw_20261031_175642"
                ],
                "to": "kw_20261214_131315",
                "ms": 22.4
              },
              "pruned": [
                "kw_20261031_115207"
              ],
              "docs": 30000
            }
          },
          "encoder": {
            "kind": "e5",
            "version": "v1",
            "loaded": [
              "v1"
            ]
          },
          "corpus_n": 30000,
          "history": [
            {
              "name": "build",
              "params": {
                "n": 30000,
                "shards": 2,
                "replicas": 1,
                "model_version": "v1",
                "forcemerge": true
              },
              "state": "done",
              "started": "2026-12-14T13:13:15",
              "progress": 1.0,
              "step": "",
              "steps": [
                {
                  "name": "create",
                  "ms": 116.6
                },
                {
                  "name": "embed",
                  "ms": 10.7
                },
                {
                  "name": "bulk",
                  "ms": 5871.3
                },
                {
                  "name": "refresh",
                  "ms": 6102.8
                },
                {
                  "name": "forcemerge",
                  "ms": 2221.0
                },
                {
                  "name": "swap",
                  "ms": 23.6
                },
                {
                  "name": "prune",
                  "ms": 28.9
                },
                {
                  "name": "ensure_live",
                  "ms": 6.3
                }
              ],
              "error": null,
              "result": {
                "index": "kw_20261214_131315",
                "bulk": {
                  "n": 30000,
                  "errors": 0,
                  "chunks": 30
                },
                "swap": {
                  "from": [
                    "kw_20261031_175642"
                  ],
                  "to": "kw_20261214_131315",
                  "ms": 22.4
                },
                "pruned": [
                  "kw_20261031_115207"
                ],
                "docs": 30000
              }
            }
          ],
          "stream": {
            "running": false,
            "per_sec": 0,
            "written": 0,
            "new_docs": 601
          },
          "cycle": {
            "running": false,
            "every_s": 60,
            "forcemerge": false,
            "runs": 0,
            "last": null,
            "next_at": null
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/_cat/shards/kw_*,shards_*,lab_*?format=json&h=index,shard,prirep,state,node,docs,store&s=index,shard,prirep",
        "sc": "idx",
        "at": "rolled",
        "status": 200,
        "body": [
          {
            "index": "kw_20261031_120731",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15078",
            "store": "31.2mb"
          },
          {
            "index": "kw_20261031_120731",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15078",
            "store": "30.7mb"
          },
          {
            "index": "kw_20261031_120731",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "14996",
            "store": "30.4mb"
          },
          {
            "index": "kw_20261031_120731",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "14996",
            "store": "31mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15042",
            "store": "26.5mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15042",
            "store": "26.4mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "14958",
            "store": "26.3mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "14958",
            "store": "26.3mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15042",
            "store": "26.5mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15042",
            "store": "1.3mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "14958",
            "store": "26.4mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es1",
            "docs": "14958",
            "store": "1.3mb"
          },
          {
            "index": "kw_live",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "438",
            "store": "936.6kb"
          },
          {
            "index": "kw_live2",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "0",
            "store": "249b"
          },
          {
            "index": "shards_1",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "30000",
            "store": "8.1mb"
          },
          {
            "index": "shards_12",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2608",
            "store": "780.2kb"
          },
          {
            "index": "shards_12",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2508",
            "store": "751.2kb"
          },
          {
            "index": "shards_12",
            "shard": "2",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2493",
            "store": "750.5kb"
          },
          {
            "index": "shards_12",
            "shard": "3",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2480",
            "store": "745.5kb"
          },
          {
            "index": "shards_12",
            "shard": "4",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2418",
            "store": "729.9kb"
          },
          {
            "index": "shards_12",
            "shard": "5",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2461",
            "store": "768.6kb"
          },
          {
            "index": "shards_12",
            "shard": "6",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2470",
            "store": "754.4kb"
          },
          {
            "index": "shards_12",
            "shard": "7",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2502",
            "store": "748.6kb"
          },
          {
            "index": "shards_12",
            "shard": "8",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2563",
            "store": "778.2kb"
          },
          {
            "index": "shards_12",
            "shard": "9",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2522",
            "store": "782.3kb"
          },
          {
            "index": "shards_12",
            "shard": "10",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2490",
            "store": "776.6kb"
          },
          {
            "index": "shards_12",
            "shard": "11",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2485",
            "store": "776.5kb"
          },
          {
            "index": "shards_3",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "10080",
            "store": "2.8mb"
          },
          {
            "index": "shards_3",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "9918",
            "store": "2.8mb"
          },
          {
            "index": "shards_3",
            "shard": "2",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "10002",
            "store": "2.8mb"
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/_cat/aliases?format=json&h=alias,index,is_write_index&s=alias",
        "sc": "idx",
        "at": "rolled",
        "status": 200,
        "body": [
          {
            "alias": "kw_read",
            "index": "kw_20261031_175642",
            "is_write_index": "-"
          },
          {
            "alias": "kw_write",
            "index": "kw_live",
            "is_write_index": "true"
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/kw_read/_mapping",
        "sc": "idx",
        "at": "rolled",
        "status": 200,
        "body": {
          "kw_20261031_175642": {
            "mappings": {
              "dynamic": "strict",
              "_meta": {
                "docs": 30000,
                "model_version": "v1",
                "built_at": "2026-10-31T17:56:42"
              },
              "properties": {
                "attrs": {
                  "type": "keyword"
                },
                "brand": {
                  "type": "keyword"
                },
                "category": {
                  "type": "keyword"
                },
                "click_factor": {
                  "type": "float"
                },
                "concept": {
                  "type": "keyword"
                },
                "emb": {
                  "type": "dense_vector",
                  "dims": 384,
                  "index": true,
                  "similarity": "cosine",
                  "index_options": {
                    "type": "hnsw",
                    "m": 16,
                    "ef_construction": 100
                  }
                },
                "group_cnt": {
                  "type": "integer"
                },
                "id": {
                  "type": "keyword"
                },
                "item": {
                  "type": "keyword"
                },
                "median_bid": {
                  "type": "float"
                },
                "model_version": {
                  "type": "keyword"
                },
                "price": {
                  "type": "integer"
                },
                "req_cnt": {
                  "type": "long"
                },
                "status": {
                  "type": "keyword"
                },
                "title": {
                  "type": "text",
                  "fields": {
                    "raw": {
                      "type": "keyword"
                    },
                    "std": {
                      "type": "text",
                      "analyzer": "std"
                    }
                  },
                  "analyzer": "ko",
                  "search_analyzer": "ko_search"
                }
              }
            }
          }
        }
      },
      {
        "m": "POST",
        "p": "/indexer/live-bulk",
        "q": "{\"n\":15000}",
        "sc": "idx",
        "to": "bulked",
        "status": 202,
        "body": {
          "job": "live-bulk"
        }
      },
      {
        "m": "GET",
        "p": "/indexer/status",
        "sc": "idx",
        "at": "bulked",
        "frames": [
          {
            "status": 200,
            "body": {
              "job": {
                "name": "live-bulk",
                "params": {
                  "n": 15000,
                  "index": "kw_20261031_175642"
                },
                "state": "running",
                "started": "2026-12-14T13:13:51",
                "progress": 0.1,
                "step": "bulk",
                "steps": [
                  {
                    "name": "perturb",
                    "ms": 47.7
                  },
                  {
                    "name": "embed",
                    "ms": 6.2
                  }
                ],
                "error": null,
                "result": {}
              },
              "encoder": {
                "kind": "e5",
                "version": "v1",
                "loaded": [
                  "v1"
                ]
              },
              "corpus_n": 30000,
              "history": [
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:13:15",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 116.6
                    },
                    {
                      "name": "embed",
                      "ms": 10.7
                    },
                    {
                      "name": "bulk",
                      "ms": 5871.3
                    },
                    {
                      "name": "refresh",
                      "ms": 6102.8
                    },
                    {
                      "name": "forcemerge",
                      "ms": 2221.0
                    },
                    {
                      "name": "swap",
                      "ms": 23.6
                    },
                    {
                      "name": "prune",
                      "ms": 28.9
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.3
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131315",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261031_175642"
                      ],
                      "to": "kw_20261214_131315",
                      "ms": 22.4
                    },
                    "pruned": [
                      "kw_20261031_115207"
                    ],
                    "docs": 30000
                  }
                }
              ],
              "stream": {
                "running": false,
                "per_sec": 0,
                "written": 0,
                "new_docs": 601
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 0,
                "last": null,
                "next_at": null
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "live-bulk",
                "params": {
                  "n": 15000,
                  "index": "kw_20261031_175642"
                },
                "state": "done",
                "started": "2026-12-14T13:13:51",
                "progress": 1.0,
                "step": "",
                "steps": [
                  {
                    "name": "perturb",
                    "ms": 47.7
                  },
                  {
                    "name": "embed",
                    "ms": 6.2
                  },
                  {
                    "name": "bulk",
                    "ms": 4027.7
                  }
                ],
                "error": null,
                "result": {
                  "bulk": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  },
                  "index": "kw_20261031_175642",
                  "docs": 15000
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v1",
                "loaded": [
                  "v1"
                ]
              },
              "corpus_n": 30000,
              "history": [
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261031_175642"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:13:51",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 47.7
                    },
                    {
                      "name": "embed",
                      "ms": 6.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4027.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261031_175642",
                    "docs": 15000
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:13:15",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 116.6
                    },
                    {
                      "name": "embed",
                      "ms": 10.7
                    },
                    {
                      "name": "bulk",
                      "ms": 5871.3
                    },
                    {
                      "name": "refresh",
                      "ms": 6102.8
                    },
                    {
                      "name": "forcemerge",
                      "ms": 2221.0
                    },
                    {
                      "name": "swap",
                      "ms": 23.6
                    },
                    {
                      "name": "prune",
                      "ms": 28.9
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.3
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131315",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261031_175642"
                      ],
                      "to": "kw_20261214_131315",
                      "ms": 22.4
                    },
                    "pruned": [
                      "kw_20261031_115207"
                    ],
                    "docs": 30000
                  }
                }
              ],
              "stream": {
                "running": false,
                "per_sec": 0,
                "written": 0,
                "new_docs": 601
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 0,
                "last": null,
                "next_at": null
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "live-bulk",
                "params": {
                  "n": 15000,
                  "index": "kw_20261031_175642"
                },
                "state": "done",
                "started": "2026-12-14T13:13:51",
                "progress": 1.0,
                "step": "",
                "steps": [
                  {
                    "name": "perturb",
                    "ms": 47.7
                  },
                  {
                    "name": "embed",
                    "ms": 6.2
                  },
                  {
                    "name": "bulk",
                    "ms": 4027.7
                  }
                ],
                "error": null,
                "result": {
                  "bulk": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  },
                  "index": "kw_20261031_175642",
                  "docs": 15000
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v1",
                "loaded": [
                  "v1"
                ]
              },
              "corpus_n": 30000,
              "history": [
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261031_175642"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:13:51",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 47.7
                    },
                    {
                      "name": "embed",
                      "ms": 6.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4027.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261031_175642",
                    "docs": 15000
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:13:15",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 116.6
                    },
                    {
                      "name": "embed",
                      "ms": 10.7
                    },
                    {
                      "name": "bulk",
                      "ms": 5871.3
                    },
                    {
                      "name": "refresh",
                      "ms": 6102.8
                    },
                    {
                      "name": "forcemerge",
                      "ms": 2221.0
                    },
                    {
                      "name": "swap",
                      "ms": 23.6
                    },
                    {
                      "name": "prune",
                      "ms": 28.9
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.3
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131315",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261031_175642"
                      ],
                      "to": "kw_20261214_131315",
                      "ms": 22.4
                    },
                    "pruned": [
                      "kw_20261031_115207"
                    ],
                    "docs": 30000
                  }
                }
              ],
              "stream": {
                "running": false,
                "per_sec": 0,
                "written": 0,
                "new_docs": 601
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 0,
                "last": null,
                "next_at": null
              }
            }
          }
        ]
      },
      {
        "m": "GET",
        "p": "/indexer/aliases",
        "sc": "idx",
        "at": "bulked",
        "frames": [
          {
            "status": 200,
            "body": {
              "kw_read": [
                "kw_20261031_175642"
              ],
              "kw_write": [
                "kw_live"
              ],
              "indices": [
                {
                  "index": "kw_20261031_120731",
                  "docs": 30074,
                  "size": "123.5mb",
                  "shards": 2,
                  "replicas": 1,
                  "health": "green",
                  "created": "2026-10-31T03:07:31.898Z",
                  "segments": 22,
                  "role": ""
                },
                {
                  "index": "kw_20261031_175642",
                  "docs": 30000,
                  "size": "105.7mb",
                  "shards": 2,
                  "replicas": 1,
                  "health": "green",
                  "created": "2026-10-31T08:56:42.975Z",
                  "segments": 4,
                  "role": "읽기"
                },
                {
                  "index": "kw_20261214_131315",
                  "docs": 30000,
                  "size": "106.1mb",
                  "shards": 2,
                  "replicas": 1,
                  "health": "green",
                  "created": "2026-12-14T04:13:15.045Z",
                  "segments": 4,
                  "role": ""
                },
                {
                  "index": "kw_live",
                  "docs": 438,
                  "size": "936.6kb",
                  "shards": 1,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:52:21.550Z",
                  "segments": 6,
                  "role": "쓰기"
                },
                {
                  "index": "kw_live2",
                  "docs": 0,
                  "size": "249b",
                  "shards": 1,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:52:21.626Z",
                  "segments": 0,
                  "role": ""
                },
                {
                  "index": "shards_1",
                  "docs": 30000,
                  "size": "8.1mb",
                  "shards": 1,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:13:15.465Z",
                  "segments": 4,
                  "role": ""
                },
                {
                  "index": "shards_12",
                  "docs": 30000,
                  "size": "8.9mb",
                  "shards": 12,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:13:16.893Z",
                  "segments": 18,
                  "role": ""
                },
                {
                  "index": "shards_3",
                  "docs": 30000,
                  "size": "8.5mb",
                  "shards": 3,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:13:16.104Z",
                  "segments": 10,
                  "role": ""
                }
              ]
            }
          },
          {
            "status": 200,
            "body": {
              "kw_read": [
                "kw_20261031_175642"
              ],
              "kw_write": [
                "kw_live"
              ],
              "indices": [
                {
                  "index": "kw_20261031_120731",
                  "docs": 30074,
                  "size": "123.5mb",
                  "shards": 2,
                  "replicas": 1,
                  "health": "green",
                  "created": "2026-10-31T03:07:31.898Z",
                  "segments": 22,
                  "role": ""
                },
                {
                  "index": "kw_20261031_175642",
                  "docs": 30000,
                  "size": "105.7mb",
                  "shards": 2,
                  "replicas": 1,
                  "health": "green",
                  "created": "2026-10-31T08:56:42.975Z",
                  "segments": 42,
                  "role": "읽기"
                },
                {
                  "index": "kw_20261214_131315",
                  "docs": 30000,
                  "size": "106.1mb",
                  "shards": 2,
                  "replicas": 1,
                  "health": "green",
                  "created": "2026-12-14T04:13:15.045Z",
                  "segments": 4,
                  "role": ""
                },
                {
                  "index": "kw_live",
                  "docs": 438,
                  "size": "936.6kb",
                  "shards": 1,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:52:21.550Z",
                  "segments": 6,
                  "role": "쓰기"
                },
                {
                  "index": "kw_live2",
                  "docs": 0,
                  "size": "249b",
                  "shards": 1,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:52:21.626Z",
                  "segments": 0,
                  "role": ""
                },
                {
                  "index": "shards_1",
                  "docs": 30000,
                  "size": "8.1mb",
                  "shards": 1,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:13:15.465Z",
                  "segments": 4,
                  "role": ""
                },
                {
                  "index": "shards_12",
                  "docs": 30000,
                  "size": "8.9mb",
                  "shards": 12,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:13:16.893Z",
                  "segments": 18,
                  "role": ""
                },
                {
                  "index": "shards_3",
                  "docs": 30000,
                  "size": "8.5mb",
                  "shards": 3,
                  "replicas": 0,
                  "health": "green",
                  "created": "2026-10-31T02:13:16.104Z",
                  "segments": 10,
                  "role": ""
                }
              ]
            }
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/_cat/shards/kw_*,shards_*,lab_*?format=json&h=index,shard,prirep,state,node,docs,store&s=index,shard,prirep",
        "sc": "idx",
        "at": "bulked",
        "status": 200,
        "body": [
          {
            "index": "kw_20261031_120731",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15078",
            "store": "31.2mb"
          },
          {
            "index": "kw_20261031_120731",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15078",
            "store": "30.7mb"
          },
          {
            "index": "kw_20261031_120731",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "14996",
            "store": "30.4mb"
          },
          {
            "index": "kw_20261031_120731",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "14996",
            "store": "31mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15042",
            "store": "26.5mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15042",
            "store": "26.4mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "14958",
            "store": "26.3mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "14958",
            "store": "26.3mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15042",
            "store": "26.5mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15042",
            "store": "26.6mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "14958",
            "store": "26.4mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es1",
            "docs": "14958",
            "store": "26.4mb"
          },
          {
            "index": "kw_live",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "438",
            "store": "936.6kb"
          },
          {
            "index": "kw_live2",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "0",
            "store": "249b"
          },
          {
            "index": "shards_1",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "30000",
            "store": "8.1mb"
          },
          {
            "index": "shards_12",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2608",
            "store": "780.2kb"
          },
          {
            "index": "shards_12",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2508",
            "store": "751.2kb"
          },
          {
            "index": "shards_12",
            "shard": "2",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2493",
            "store": "750.5kb"
          },
          {
            "index": "shards_12",
            "shard": "3",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2480",
            "store": "745.5kb"
          },
          {
            "index": "shards_12",
            "shard": "4",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2418",
            "store": "729.9kb"
          },
          {
            "index": "shards_12",
            "shard": "5",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2461",
            "store": "768.6kb"
          },
          {
            "index": "shards_12",
            "shard": "6",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2470",
            "store": "754.4kb"
          },
          {
            "index": "shards_12",
            "shard": "7",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2502",
            "store": "748.6kb"
          },
          {
            "index": "shards_12",
            "shard": "8",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2563",
            "store": "778.2kb"
          },
          {
            "index": "shards_12",
            "shard": "9",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2522",
            "store": "782.3kb"
          },
          {
            "index": "shards_12",
            "shard": "10",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2490",
            "store": "776.6kb"
          },
          {
            "index": "shards_12",
            "shard": "11",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2485",
            "store": "776.5kb"
          },
          {
            "index": "shards_3",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "10080",
            "store": "2.8mb"
          },
          {
            "index": "shards_3",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "9918",
            "store": "2.8mb"
          },
          {
            "index": "shards_3",
            "shard": "2",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "10002",
            "store": "2.8mb"
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/kw_20261031_175642/_segments",
        "sc": "idx",
        "at": "bulked",
        "status": 200,
        "body": {
          "_shards": {
            "total": 4,
            "successful": 4,
            "failed": 0
          },
          "indices": {
            "kw_20261031_175642": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 3,
                    "num_search_segments": 12,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 7504,
                        "deleted_docs": 7538,
                        "size_in_bytes": 27820852,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "1182852518"
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 367,
                        "deleted_docs": 0,
                        "size_in_bytes": 709948,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "1182852518"
                      },
                      "_2": {
                        "generation": 2,
                        "num_docs": 122,
                        "deleted_docs": 0,
                        "size_in_bytes": 253756,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "1182852518"
                      },
                      "_3": {
                        "generation": 3,
                        "num_docs": 46,
                        "deleted_docs": 0,
                        "size_in_bytes": 105788,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "1182852518"
                      },
                      "_4": {
                        "generation": 4,
                        "num_docs": 1159,
                        "deleted_docs": 0,
                        "size_in_bytes": 2182076,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "1182852518"
                      },
                      "_5": {
                        "generation": 5,
                        "num_docs": 305,
                        "deleted_docs": 0,
                        "size_in_bytes": 595196,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "1182852518"
                      },
                      "_6": {
                        "generation": 6,
                        "num_docs": 2147,
                        "deleted_docs": 0,
                        "size_in_bytes": 3996732,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "1182852518"
                      },
                      "_7": {
                        "generation": 7,
                        "num_docs": 380,
                        "deleted_docs": 0,
                        "size_in_bytes": 734268,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "1182852518"
                      },
                      "_8": {
                        "generation": 8,
                        "num_docs": 1896,
                        "deleted_docs": 0,
                        "size_in_bytes": 3537660,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_a": {
                        "generation": 10,
                        "num_docs": 350,
                        "deleted_docs": 0,
                        "size_in_bytes": 677308,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_b": {
                        "generation": 11,
                        "num_docs": 724,
                        "deleted_docs": 0,
                        "size_in_bytes": 1363900,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_c": {
                        "generation": 12,
                        "num_docs": 42,
                        "deleted_docs": 0,
                        "size_in_bytes": 98556,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 9,
                    "segments": {
                      "_4": {
                        "generation": 4,
                        "num_docs": 7504,
                        "deleted_docs": 7538,
                        "size_in_bytes": 27794154,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "138179014"
                      },
                      "_5": {
                        "generation": 5,
                        "num_docs": 420,
                        "deleted_docs": 0,
                        "size_in_bytes": 808508,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "138179014"
                      },
                      "_6": {
                        "generation": 6,
                        "num_docs": 69,
                        "deleted_docs": 0,
                        "size_in_bytes": 151676,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "138179014"
                      },
                      "_7": {
                        "generation": 7,
                        "num_docs": 2023,
                        "deleted_docs": 0,
                        "size_in_bytes": 3776892,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "138179014"
                      },
                      "_8": {
                        "generation": 8,
                        "num_docs": 539,
                        "deleted_docs": 0,
                        "size_in_bytes": 1026236,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "138179014"
                      },
                      "_9": {
                        "generation": 9,
                        "num_docs": 2391,
                        "deleted_docs": 0,
                        "size_in_bytes": 4451004,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "138179014"
                      },
                      "_a": {
                        "generation": 10,
                        "num_docs": 388,
                        "deleted_docs": 0,
                        "size_in_bytes": 748284,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "138179014"
                      },
                      "_b": {
                        "generation": 11,
                        "num_docs": 1395,
                        "deleted_docs": 0,
                        "size_in_bytes": 2618556,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_d": {
                        "generation": 13,
                        "num_docs": 313,
                        "deleted_docs": 0,
                        "size_in_bytes": 611004,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "1": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 3,
                    "num_search_segments": 12,
                    "segments": {
                      "_4": {
                        "generation": 4,
                        "num_docs": 7496,
                        "deleted_docs": 7462,
                        "size_in_bytes": 27638506,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "553751354"
                      },
                      "_5": {
                        "generation": 5,
                        "num_docs": 433,
                        "deleted_docs": 0,
                        "size_in_bytes": 830012,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "553751354"
                      },
                      "_6": {
                        "generation": 6,
                        "num_docs": 78,
                        "deleted_docs": 0,
                        "size_in_bytes": 169212,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "553751354"
                      },
                      "_7": {
                        "generation": 7,
                        "num_docs": 179,
                        "deleted_docs": 0,
                        "size_in_bytes": 360828,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "553751354"
                      },
                      "_8": {
                        "generation": 8,
                        "num_docs": 1043,
                        "deleted_docs": 0,
                        "size_in_bytes": 1968956,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "553751354"
                      },
                      "_9": {
                        "generation": 9,
                        "num_docs": 36,
                        "deleted_docs": 0,
                        "size_in_bytes": 86908,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "553751354"
                      },
                      "_a": {
                        "generation": 10,
                        "num_docs": 1993,
                        "deleted_docs": 0,
                        "size_in_bytes": 3714684,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "553751354"
                      },
                      "_b": {
                        "generation": 11,
                        "num_docs": 725,
                        "deleted_docs": 0,
                        "size_in_bytes": 1364092,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "553751354"
                      },
                      "_c": {
                        "generation": 12,
                        "num_docs": 1690,
                        "deleted_docs": 0,
                        "size_in_bytes": 3156668,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_e": {
                        "generation": 14,
                        "num_docs": 488,
                        "deleted_docs": 0,
                        "size_in_bytes": 933116,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_f": {
                        "generation": 15,
                        "num_docs": 722,
                        "deleted_docs": 0,
                        "size_in_bytes": 1357884,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_g": {
                        "generation": 16,
                        "num_docs": 75,
                        "deleted_docs": 0,
                        "size_in_bytes": 163580,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 9,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 7496,
                        "deleted_docs": 7462,
                        "size_in_bytes": 27668788,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "829029796"
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 68,
                        "deleted_docs": 0,
                        "size_in_bytes": 149116,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "829029796"
                      },
                      "_2": {
                        "generation": 2,
                        "num_docs": 1,
                        "deleted_docs": 0,
                        "size_in_bytes": 13876,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "829029796"
                      },
                      "_3": {
                        "generation": 3,
                        "num_docs": 2376,
                        "deleted_docs": 0,
                        "size_in_bytes": 4426620,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "829029796"
                      },
                      "_4": {
                        "generation": 4,
                        "num_docs": 566,
                        "deleted_docs": 0,
                        "size_in_bytes": 1075644,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "829029796"
                      },
                      "_5": {
                        "generation": 5,
                        "num_docs": 2104,
                        "deleted_docs": 0,
                        "size_in_bytes": 3921532,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "829029796"
                      },
                      "_6": {
                        "generation": 6,
                        "num_docs": 348,
                        "deleted_docs": 0,
                        "size_in_bytes": 677820,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true,
                        "merge_id": "829029796"
                      },
                      "_7": {
                        "generation": 7,
                        "num_docs": 1661,
                        "deleted_docs": 0,
                        "size_in_bytes": 3108860,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_9": {
                        "generation": 9,
                        "num_docs": 338,
                        "deleted_docs": 0,
                        "size_in_bytes": 656956,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/_cat/aliases?format=json&h=alias,index,is_write_index&s=alias",
        "sc": "idx",
        "at": "bulked",
        "status": 200,
        "body": [
          {
            "alias": "kw_read",
            "index": "kw_20261031_175642",
            "is_write_index": "-"
          },
          {
            "alias": "kw_write",
            "index": "kw_live",
            "is_write_index": "true"
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/kw_read/_mapping",
        "sc": "idx",
        "at": "bulked",
        "status": 200,
        "body": {
          "kw_20261031_175642": {
            "mappings": {
              "dynamic": "strict",
              "_meta": {
                "docs": 30000,
                "model_version": "v1",
                "built_at": "2026-10-31T17:56:42"
              },
              "properties": {
                "attrs": {
                  "type": "keyword"
                },
                "brand": {
                  "type": "keyword"
                },
                "category": {
                  "type": "keyword"
                },
                "click_factor": {
                  "type": "float"
                },
                "concept": {
                  "type": "keyword"
                },
                "emb": {
                  "type": "dense_vector",
                  "dims": 384,
                  "index": true,
                  "similarity": "cosine",
                  "index_options": {
                    "type": "hnsw",
                    "m": 16,
                    "ef_construction": 100
                  }
                },
                "group_cnt": {
                  "type": "integer"
                },
                "id": {
                  "type": "keyword"
                },
                "item": {
                  "type": "keyword"
                },
                "median_bid": {
                  "type": "float"
                },
                "model_version": {
                  "type": "keyword"
                },
                "price": {
                  "type": "integer"
                },
                "req_cnt": {
                  "type": "long"
                },
                "status": {
                  "type": "keyword"
                },
                "title": {
                  "type": "text",
                  "fields": {
                    "raw": {
                      "type": "keyword"
                    },
                    "std": {
                      "type": "text",
                      "analyzer": "std"
                    }
                  },
                  "analyzer": "ko",
                  "search_analyzer": "ko_search"
                }
              }
            }
          }
        }
      },
      {
        "m": "POST",
        "p": "/load/start",
        "q": "{\"qps\":50}",
        "sc": "load",
        "to": "on",
        "status": 200,
        "body": {
          "running": true,
          "qps": 50,
          "p50": 0.0,
          "p99": 0.0,
          "observed_qps": 0.0,
          "sent": 0,
          "errors": 0,
          "mix": {
            "bm25": 0.5,
            "knn": 0.5
          }
        }
      },
      {
        "m": "POST",
        "p": "/load/mark",
        "sc": "load",
        "to": "marked",
        "status": 200,
        "body": {
          "marks": [
            {
              "t": 12.848,
              "label": "표시"
            }
          ]
        }
      },
      {
        "m": "POST",
        "p": "/load/stop",
        "sc": "load",
        "to": "stopped",
        "status": 200,
        "body": {
          "running": false,
          "qps": 50,
          "p50": 6.5,
          "p99": 17.3,
          "observed_qps": 49.4,
          "sent": 806,
          "errors": 0,
          "mix": {
            "bm25": 0.5,
            "knn": 0.5
          }
        }
      },
      {
        "m": "POST",
        "p": "/indexer/stream/start",
        "q": "{\"per_sec\":20}",
        "sc": "idx",
        "status": 200,
        "body": {
          "running": true,
          "per_sec": 20,
          "written": 0,
          "new_docs": 601
        }
      },
      {
        "m": "POST",
        "p": "/indexer/cycle/start",
        "q": "{\"every_s\":60,\"forcemerge\":false}",
        "sc": "idx",
        "to": "split",
        "status": 200,
        "body": {
          "running": true,
          "every_s": 60,
          "forcemerge": false,
          "runs": 0,
          "last": null,
          "next_at": null
        }
      },
      {
        "m": "GET",
        "p": "/indexer/status",
        "sc": "idx",
        "at": "split",
        "frames": [
          {
            "status": 200,
            "body": {
              "job": {
                "name": "live-bulk",
                "params": {
                  "n": 15000,
                  "index": "kw_20261031_175642"
                },
                "state": "done",
                "started": "2026-12-14T13:13:51",
                "progress": 1.0,
                "step": "",
                "steps": [
                  {
                    "name": "perturb",
                    "ms": 47.7
                  },
                  {
                    "name": "embed",
                    "ms": 6.2
                  },
                  {
                    "name": "bulk",
                    "ms": 4027.7
                  }
                ],
                "error": null,
                "result": {
                  "bulk": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  },
                  "index": "kw_20261031_175642",
                  "docs": 15000
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v1",
                "loaded": [
                  "v1"
                ]
              },
              "corpus_n": 30124,
              "history": [
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261031_175642"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:13:51",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 47.7
                    },
                    {
                      "name": "embed",
                      "ms": 6.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4027.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261031_175642",
                    "docs": 15000
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:13:15",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 116.6
                    },
                    {
                      "name": "embed",
                      "ms": 10.7
                    },
                    {
                      "name": "bulk",
                      "ms": 5871.3
                    },
                    {
                      "name": "refresh",
                      "ms": 6102.8
                    },
                    {
                      "name": "forcemerge",
                      "ms": 2221.0
                    },
                    {
                      "name": "swap",
                      "ms": 23.6
                    },
                    {
                      "name": "prune",
                      "ms": 28.9
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.3
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131315",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261031_175642"
                      ],
                      "to": "kw_20261214_131315",
                      "ms": 22.4
                    },
                    "pruned": [
                      "kw_20261031_115207"
                    ],
                    "docs": 30000
                  }
                }
              ],
              "stream": {
                "running": true,
                "per_sec": 20,
                "written": 400,
                "new_docs": 725
              },
              "cycle": {
                "running": true,
                "every_s": 60,
                "forcemerge": false,
                "runs": 0,
                "last": null,
                "next_at": 60.0
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "live-bulk",
                "params": {
                  "n": 15000,
                  "index": "kw_20261031_175642"
                },
                "state": "done",
                "started": "2026-12-14T13:13:51",
                "progress": 1.0,
                "step": "",
                "steps": [
                  {
                    "name": "perturb",
                    "ms": 47.7
                  },
                  {
                    "name": "embed",
                    "ms": 6.2
                  },
                  {
                    "name": "bulk",
                    "ms": 4027.7
                  }
                ],
                "error": null,
                "result": {
                  "bulk": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  },
                  "index": "kw_20261031_175642",
                  "docs": 15000
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v1",
                "loaded": [
                  "v1"
                ]
              },
              "corpus_n": 30162,
              "history": [
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261031_175642"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:13:51",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 47.7
                    },
                    {
                      "name": "embed",
                      "ms": 6.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4027.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261031_175642",
                    "docs": 15000
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:13:15",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 116.6
                    },
                    {
                      "name": "embed",
                      "ms": 10.7
                    },
                    {
                      "name": "bulk",
                      "ms": 5871.3
                    },
                    {
                      "name": "refresh",
                      "ms": 6102.8
                    },
                    {
                      "name": "forcemerge",
                      "ms": 2221.0
                    },
                    {
                      "name": "swap",
                      "ms": 23.6
                    },
                    {
                      "name": "prune",
                      "ms": 28.9
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.3
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131315",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261031_175642"
                      ],
                      "to": "kw_20261214_131315",
                      "ms": 22.4
                    },
                    "pruned": [
                      "kw_20261031_115207"
                    ],
                    "docs": 30000
                  }
                }
              ],
              "stream": {
                "running": true,
                "per_sec": 20,
                "written": 540,
                "new_docs": 763
              },
              "cycle": {
                "running": true,
                "every_s": 60,
                "forcemerge": false,
                "runs": 0,
                "last": null,
                "next_at": 53.9
              }
            }
          }
        ]
      },
      {
        "m": "GET",
        "p": "/indexer/aliases",
        "sc": "idx",
        "at": "split",
        "status": 200,
        "body": {
          "kw_read": [
            "kw_20261031_175642"
          ],
          "kw_write": [
            "kw_live"
          ],
          "indices": [
            {
              "index": "kw_20261031_120731",
              "docs": 30074,
              "size": "123.5mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-10-31T03:07:31.898Z",
              "segments": 22,
              "role": ""
            },
            {
              "index": "kw_20261031_175642",
              "docs": 30000,
              "size": "230.7mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-10-31T08:56:42.975Z",
              "segments": 24,
              "role": "읽기"
            },
            {
              "index": "kw_20261214_131315",
              "docs": 30000,
              "size": "106.1mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-12-14T04:13:15.045Z",
              "segments": 4,
              "role": ""
            },
            {
              "index": "kw_live",
              "docs": 952,
              "size": "3.1mb",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:52:21.550Z",
              "segments": 16,
              "role": "쓰기"
            },
            {
              "index": "kw_live2",
              "docs": 0,
              "size": "249b",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:52:21.626Z",
              "segments": 0,
              "role": ""
            },
            {
              "index": "shards_1",
              "docs": 30000,
              "size": "8.1mb",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:15.465Z",
              "segments": 4,
              "role": ""
            },
            {
              "index": "shards_12",
              "docs": 30000,
              "size": "8.9mb",
              "shards": 12,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:16.893Z",
              "segments": 18,
              "role": ""
            },
            {
              "index": "shards_3",
              "docs": 30000,
              "size": "8.5mb",
              "shards": 3,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:16.104Z",
              "segments": 10,
              "role": ""
            }
          ]
        }
      },
      {
        "m": "GET",
        "p": "/cluster/_cat/shards/kw_*,shards_*,lab_*?format=json&h=index,shard,prirep,state,node,docs,store&s=index,shard,prirep",
        "sc": "idx",
        "at": "split",
        "status": 200,
        "body": [
          {
            "index": "kw_20261031_120731",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15078",
            "store": "31.2mb"
          },
          {
            "index": "kw_20261031_120731",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15078",
            "store": "30.7mb"
          },
          {
            "index": "kw_20261031_120731",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "14996",
            "store": "30.4mb"
          },
          {
            "index": "kw_20261031_120731",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "14996",
            "store": "31mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15042",
            "store": "59.3mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15042",
            "store": "56mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "14958",
            "store": "59mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "14958",
            "store": "56.3mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15042",
            "store": "26.5mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15042",
            "store": "26.6mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "14958",
            "store": "26.4mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es1",
            "docs": "14958",
            "store": "26.4mb"
          },
          {
            "index": "kw_live",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "952",
            "store": "3.1mb"
          },
          {
            "index": "kw_live2",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "0",
            "store": "249b"
          },
          {
            "index": "shards_1",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "30000",
            "store": "8.1mb"
          },
          {
            "index": "shards_12",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2608",
            "store": "780.2kb"
          },
          {
            "index": "shards_12",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2508",
            "store": "751.2kb"
          },
          {
            "index": "shards_12",
            "shard": "2",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2493",
            "store": "750.5kb"
          },
          {
            "index": "shards_12",
            "shard": "3",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2480",
            "store": "745.5kb"
          },
          {
            "index": "shards_12",
            "shard": "4",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2418",
            "store": "729.9kb"
          },
          {
            "index": "shards_12",
            "shard": "5",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2461",
            "store": "768.6kb"
          },
          {
            "index": "shards_12",
            "shard": "6",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2470",
            "store": "754.4kb"
          },
          {
            "index": "shards_12",
            "shard": "7",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2502",
            "store": "748.6kb"
          },
          {
            "index": "shards_12",
            "shard": "8",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2563",
            "store": "778.2kb"
          },
          {
            "index": "shards_12",
            "shard": "9",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2522",
            "store": "782.3kb"
          },
          {
            "index": "shards_12",
            "shard": "10",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2490",
            "store": "776.6kb"
          },
          {
            "index": "shards_12",
            "shard": "11",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2485",
            "store": "776.5kb"
          },
          {
            "index": "shards_3",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "10080",
            "store": "2.8mb"
          },
          {
            "index": "shards_3",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "9918",
            "store": "2.8mb"
          },
          {
            "index": "shards_3",
            "shard": "2",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "10002",
            "store": "2.8mb"
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/kw_20261031_175642/_segments",
        "sc": "idx",
        "at": "split",
        "status": 200,
        "body": {
          "_shards": {
            "total": 4,
            "successful": 4,
            "failed": 0
          },
          "indices": {
            "kw_20261031_175642": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 3,
                    "num_search_segments": 5,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 14553,
                        "deleted_docs": 489,
                        "size_in_bytes": 27813382,
                        "committed": true,
                        "search": false,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 367,
                        "deleted_docs": 0,
                        "size_in_bytes": 709948,
                        "committed": true,
                        "search": false,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_2": {
                        "generation": 2,
                        "num_docs": 122,
                        "deleted_docs": 0,
                        "size_in_bytes": 253756,
                        "committed": true,
                        "search": false,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_8": {
                        "generation": 8,
                        "num_docs": 1896,
                        "deleted_docs": 0,
                        "size_in_bytes": 3537660,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_9": {
                        "generation": 9,
                        "num_docs": 12030,
                        "deleted_docs": 3012,
                        "size_in_bytes": 27794081,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_a": {
                        "generation": 10,
                        "num_docs": 350,
                        "deleted_docs": 0,
                        "size_in_bytes": 677308,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_b": {
                        "generation": 11,
                        "num_docs": 724,
                        "deleted_docs": 0,
                        "size_in_bytes": 1363900,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_c": {
                        "generation": 12,
                        "num_docs": 42,
                        "deleted_docs": 0,
                        "size_in_bytes": 98556,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 3,
                    "segments": {
                      "_4": {
                        "generation": 4,
                        "num_docs": 15042,
                        "deleted_docs": 0,
                        "size_in_bytes": 27782322,
                        "committed": true,
                        "search": false,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_b": {
                        "generation": 11,
                        "num_docs": 1395,
                        "deleted_docs": 0,
                        "size_in_bytes": 2618556,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_c": {
                        "generation": 12,
                        "num_docs": 13334,
                        "deleted_docs": 1708,
                        "size_in_bytes": 27800113,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_d": {
                        "generation": 13,
                        "num_docs": 313,
                        "deleted_docs": 0,
                        "size_in_bytes": 611004,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "1": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 3,
                    "num_search_segments": 5,
                    "segments": {
                      "_4": {
                        "generation": 4,
                        "num_docs": 14447,
                        "deleted_docs": 511,
                        "size_in_bytes": 27631080,
                        "committed": true,
                        "search": false,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_5": {
                        "generation": 5,
                        "num_docs": 433,
                        "deleted_docs": 0,
                        "size_in_bytes": 830012,
                        "committed": true,
                        "search": false,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_6": {
                        "generation": 6,
                        "num_docs": 78,
                        "deleted_docs": 0,
                        "size_in_bytes": 169212,
                        "committed": true,
                        "search": false,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_c": {
                        "generation": 12,
                        "num_docs": 1690,
                        "deleted_docs": 0,
                        "size_in_bytes": 3156668,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_d": {
                        "generation": 13,
                        "num_docs": 11983,
                        "deleted_docs": 2975,
                        "size_in_bytes": 27649623,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_e": {
                        "generation": 14,
                        "num_docs": 488,
                        "deleted_docs": 0,
                        "size_in_bytes": 933116,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_f": {
                        "generation": 15,
                        "num_docs": 722,
                        "deleted_docs": 0,
                        "size_in_bytes": 1357884,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_g": {
                        "generation": 16,
                        "num_docs": 75,
                        "deleted_docs": 0,
                        "size_in_bytes": 163580,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 3,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 14958,
                        "deleted_docs": 0,
                        "size_in_bytes": 27656956,
                        "committed": true,
                        "search": false,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_7": {
                        "generation": 7,
                        "num_docs": 1661,
                        "deleted_docs": 0,
                        "size_in_bytes": 3108860,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_8": {
                        "generation": 8,
                        "num_docs": 12959,
                        "deleted_docs": 1999,
                        "size_in_bytes": 27630839,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_9": {
                        "generation": 9,
                        "num_docs": 338,
                        "deleted_docs": 0,
                        "size_in_bytes": 656956,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/kw_live/_segments",
        "sc": "idx",
        "at": "split",
        "status": 200,
        "body": {
          "_shards": {
            "total": 1,
            "successful": 1,
            "failed": 0
          },
          "indices": {
            "kw_live": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 7,
                    "num_search_segments": 9,
                    "segments": {
                      "_i": {
                        "generation": 18,
                        "num_docs": 338,
                        "deleted_docs": 4,
                        "size_in_bytes": 685753,
                        "committed": true,
                        "search": false,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_j": {
                        "generation": 19,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54204,
                        "committed": true,
                        "search": false,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_k": {
                        "generation": 20,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54716,
                        "committed": true,
                        "search": false,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_l": {
                        "generation": 21,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54524,
                        "committed": true,
                        "search": false,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_m": {
                        "generation": 22,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54460,
                        "committed": true,
                        "search": false,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_n": {
                        "generation": 23,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54652,
                        "committed": true,
                        "search": false,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_o": {
                        "generation": 24,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54396,
                        "committed": true,
                        "search": false,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_18": {
                        "generation": 44,
                        "num_docs": 792,
                        "deleted_docs": 2,
                        "size_in_bytes": 1511878,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_19": {
                        "generation": 45,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54271,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1a": {
                        "generation": 46,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54271,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1b": {
                        "generation": 47,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54463,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1c": {
                        "generation": 48,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54463,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1d": {
                        "generation": 49,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54079,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1e": {
                        "generation": 50,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54975,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1f": {
                        "generation": 51,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54079,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1g": {
                        "generation": 52,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 55039,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/_cat/aliases?format=json&h=alias,index,is_write_index&s=alias",
        "sc": "idx",
        "at": "split",
        "status": 200,
        "body": [
          {
            "alias": "kw_read",
            "index": "kw_20261031_175642",
            "is_write_index": "-"
          },
          {
            "alias": "kw_write",
            "index": "kw_live",
            "is_write_index": "true"
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/kw_read/_mapping",
        "sc": "idx",
        "at": "split",
        "status": 200,
        "body": {
          "kw_20261031_175642": {
            "mappings": {
              "dynamic": "strict",
              "_meta": {
                "docs": 30000,
                "model_version": "v1",
                "built_at": "2026-10-31T17:56:42"
              },
              "properties": {
                "attrs": {
                  "type": "keyword"
                },
                "brand": {
                  "type": "keyword"
                },
                "category": {
                  "type": "keyword"
                },
                "click_factor": {
                  "type": "float"
                },
                "concept": {
                  "type": "keyword"
                },
                "emb": {
                  "type": "dense_vector",
                  "dims": 384,
                  "index": true,
                  "similarity": "cosine",
                  "index_options": {
                    "type": "hnsw",
                    "m": 16,
                    "ef_construction": 100
                  }
                },
                "group_cnt": {
                  "type": "integer"
                },
                "id": {
                  "type": "keyword"
                },
                "item": {
                  "type": "keyword"
                },
                "median_bid": {
                  "type": "float"
                },
                "model_version": {
                  "type": "keyword"
                },
                "price": {
                  "type": "integer"
                },
                "req_cnt": {
                  "type": "long"
                },
                "status": {
                  "type": "keyword"
                },
                "title": {
                  "type": "text",
                  "fields": {
                    "raw": {
                      "type": "keyword"
                    },
                    "std": {
                      "type": "text",
                      "analyzer": "std"
                    }
                  },
                  "analyzer": "ko",
                  "search_analyzer": "ko_search"
                }
              }
            }
          }
        }
      },
      {
        "m": "POST",
        "p": "/indexer/stream/stop",
        "sc": "idx",
        "status": 200,
        "body": {
          "running": false,
          "per_sec": 20,
          "written": 540,
          "new_docs": 763
        }
      },
      {
        "m": "POST",
        "p": "/indexer/cycle/stop",
        "sc": "idx",
        "to": "stopped",
        "status": 200,
        "body": {
          "running": false,
          "every_s": 60,
          "forcemerge": false,
          "runs": 0,
          "last": null,
          "next_at": 53.8
        }
      },
      {
        "m": "GET",
        "p": "/indexer/aliases",
        "sc": "idx",
        "at": "stopped",
        "status": 200,
        "body": {
          "kw_read": [
            "kw_20261031_175642"
          ],
          "kw_write": [
            "kw_live"
          ],
          "indices": [
            {
              "index": "kw_20261031_120731",
              "docs": 30074,
              "size": "123.5mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-10-31T03:07:31.898Z",
              "segments": 22,
              "role": ""
            },
            {
              "index": "kw_20261031_175642",
              "docs": 30000,
              "size": "230.7mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-10-31T08:56:42.975Z",
              "segments": 24,
              "role": "읽기"
            },
            {
              "index": "kw_20261214_131315",
              "docs": 30000,
              "size": "106.1mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-12-14T04:13:15.045Z",
              "segments": 4,
              "role": ""
            },
            {
              "index": "kw_live",
              "docs": 952,
              "size": "3.1mb",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:52:21.550Z",
              "segments": 16,
              "role": "쓰기"
            },
            {
              "index": "kw_live2",
              "docs": 0,
              "size": "249b",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:52:21.626Z",
              "segments": 0,
              "role": ""
            },
            {
              "index": "shards_1",
              "docs": 30000,
              "size": "8.1mb",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:15.465Z",
              "segments": 4,
              "role": ""
            },
            {
              "index": "shards_12",
              "docs": 30000,
              "size": "8.9mb",
              "shards": 12,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:16.893Z",
              "segments": 18,
              "role": ""
            },
            {
              "index": "shards_3",
              "docs": 30000,
              "size": "8.5mb",
              "shards": 3,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:16.104Z",
              "segments": 10,
              "role": ""
            }
          ]
        }
      },
      {
        "m": "GET",
        "p": "/indexer/status",
        "sc": "idx",
        "at": "stopped",
        "status": 200,
        "body": {
          "job": {
            "name": "live-bulk",
            "params": {
              "n": 15000,
              "index": "kw_20261031_175642"
            },
            "state": "done",
            "started": "2026-12-14T13:13:51",
            "progress": 1.0,
            "step": "",
            "steps": [
              {
                "name": "perturb",
                "ms": 47.7
              },
              {
                "name": "embed",
                "ms": 6.2
              },
              {
                "name": "bulk",
                "ms": 4027.7
              }
            ],
            "error": null,
            "result": {
              "bulk": {
                "n": 15000,
                "errors": 0,
                "chunks": 30
              },
              "index": "kw_20261031_175642",
              "docs": 15000
            }
          },
          "encoder": {
            "kind": "e5",
            "version": "v1",
            "loaded": [
              "v1"
            ]
          },
          "corpus_n": 30162,
          "history": [
            {
              "name": "live-bulk",
              "params": {
                "n": 15000,
                "index": "kw_20261031_175642"
              },
              "state": "done",
              "started": "2026-12-14T13:13:51",
              "progress": 1.0,
              "step": "",
              "steps": [
                {
                  "name": "perturb",
                  "ms": 47.7
                },
                {
                  "name": "embed",
                  "ms": 6.2
                },
                {
                  "name": "bulk",
                  "ms": 4027.7
                }
              ],
              "error": null,
              "result": {
                "bulk": {
                  "n": 15000,
                  "errors": 0,
                  "chunks": 30
                },
                "index": "kw_20261031_175642",
                "docs": 15000
              }
            },
            {
              "name": "build",
              "params": {
                "n": 30000,
                "shards": 2,
                "replicas": 1,
                "model_version": "v1",
                "forcemerge": true
              },
              "state": "done",
              "started": "2026-12-14T13:13:15",
              "progress": 1.0,
              "step": "",
              "steps": [
                {
                  "name": "create",
                  "ms": 116.6
                },
                {
                  "name": "embed",
                  "ms": 10.7
                },
                {
                  "name": "bulk",
                  "ms": 5871.3
                },
                {
                  "name": "refresh",
                  "ms": 6102.8
                },
                {
                  "name": "forcemerge",
                  "ms": 2221.0
                },
                {
                  "name": "swap",
                  "ms": 23.6
                },
                {
                  "name": "prune",
                  "ms": 28.9
                },
                {
                  "name": "ensure_live",
                  "ms": 6.3
                }
              ],
              "error": null,
              "result": {
                "index": "kw_20261214_131315",
                "bulk": {
                  "n": 30000,
                  "errors": 0,
                  "chunks": 30
                },
                "swap": {
                  "from": [
                    "kw_20261031_175642"
                  ],
                  "to": "kw_20261214_131315",
                  "ms": 22.4
                },
                "pruned": [
                  "kw_20261031_115207"
                ],
                "docs": 30000
              }
            }
          ],
          "stream": {
            "running": false,
            "per_sec": 20,
            "written": 540,
            "new_docs": 763
          },
          "cycle": {
            "running": false,
            "every_s": 60,
            "forcemerge": false,
            "runs": 0,
            "last": null,
            "next_at": 53.8
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/_cat/shards/kw_*,shards_*,lab_*?format=json&h=index,shard,prirep,state,node,docs,store&s=index,shard,prirep",
        "sc": "idx",
        "at": "stopped",
        "status": 200,
        "body": [
          {
            "index": "kw_20261031_120731",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15078",
            "store": "31.2mb"
          },
          {
            "index": "kw_20261031_120731",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15078",
            "store": "30.7mb"
          },
          {
            "index": "kw_20261031_120731",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "14996",
            "store": "30.4mb"
          },
          {
            "index": "kw_20261031_120731",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "14996",
            "store": "31mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15042",
            "store": "59.3mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15042",
            "store": "56mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "14958",
            "store": "59mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "14958",
            "store": "56.3mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15042",
            "store": "26.5mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15042",
            "store": "26.6mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "14958",
            "store": "26.4mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es1",
            "docs": "14958",
            "store": "26.4mb"
          },
          {
            "index": "kw_live",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "952",
            "store": "3.1mb"
          },
          {
            "index": "kw_live2",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "0",
            "store": "249b"
          },
          {
            "index": "shards_1",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "30000",
            "store": "8.1mb"
          },
          {
            "index": "shards_12",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2608",
            "store": "780.2kb"
          },
          {
            "index": "shards_12",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2508",
            "store": "751.2kb"
          },
          {
            "index": "shards_12",
            "shard": "2",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2493",
            "store": "750.5kb"
          },
          {
            "index": "shards_12",
            "shard": "3",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2480",
            "store": "745.5kb"
          },
          {
            "index": "shards_12",
            "shard": "4",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2418",
            "store": "729.9kb"
          },
          {
            "index": "shards_12",
            "shard": "5",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2461",
            "store": "768.6kb"
          },
          {
            "index": "shards_12",
            "shard": "6",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2470",
            "store": "754.4kb"
          },
          {
            "index": "shards_12",
            "shard": "7",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2502",
            "store": "748.6kb"
          },
          {
            "index": "shards_12",
            "shard": "8",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2563",
            "store": "778.2kb"
          },
          {
            "index": "shards_12",
            "shard": "9",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2522",
            "store": "782.3kb"
          },
          {
            "index": "shards_12",
            "shard": "10",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2490",
            "store": "776.6kb"
          },
          {
            "index": "shards_12",
            "shard": "11",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2485",
            "store": "776.5kb"
          },
          {
            "index": "shards_3",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "10080",
            "store": "2.8mb"
          },
          {
            "index": "shards_3",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "9918",
            "store": "2.8mb"
          },
          {
            "index": "shards_3",
            "shard": "2",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "10002",
            "store": "2.8mb"
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/_cat/aliases?format=json&h=alias,index,is_write_index&s=alias",
        "sc": "idx",
        "at": "stopped",
        "status": 200,
        "body": [
          {
            "alias": "kw_read",
            "index": "kw_20261031_175642",
            "is_write_index": "-"
          },
          {
            "alias": "kw_write",
            "index": "kw_live",
            "is_write_index": "true"
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/kw_read/_mapping",
        "sc": "idx",
        "at": "stopped",
        "status": 200,
        "body": {
          "kw_20261031_175642": {
            "mappings": {
              "dynamic": "strict",
              "_meta": {
                "docs": 30000,
                "model_version": "v1",
                "built_at": "2026-10-31T17:56:42"
              },
              "properties": {
                "attrs": {
                  "type": "keyword"
                },
                "brand": {
                  "type": "keyword"
                },
                "category": {
                  "type": "keyword"
                },
                "click_factor": {
                  "type": "float"
                },
                "concept": {
                  "type": "keyword"
                },
                "emb": {
                  "type": "dense_vector",
                  "dims": 384,
                  "index": true,
                  "similarity": "cosine",
                  "index_options": {
                    "type": "hnsw",
                    "m": 16,
                    "ef_construction": 100
                  }
                },
                "group_cnt": {
                  "type": "integer"
                },
                "id": {
                  "type": "keyword"
                },
                "item": {
                  "type": "keyword"
                },
                "median_bid": {
                  "type": "float"
                },
                "model_version": {
                  "type": "keyword"
                },
                "price": {
                  "type": "integer"
                },
                "req_cnt": {
                  "type": "long"
                },
                "status": {
                  "type": "keyword"
                },
                "title": {
                  "type": "text",
                  "fields": {
                    "raw": {
                      "type": "keyword"
                    },
                    "std": {
                      "type": "text",
                      "analyzer": "std"
                    }
                  },
                  "analyzer": "ko",
                  "search_analyzer": "ko_search"
                }
              }
            }
          }
        }
      },
      {
        "m": "POST",
        "p": "/indexer/cycle/once",
        "q": "{\"forcemerge\":false}",
        "sc": "idx",
        "to": "cycled",
        "status": 200,
        "body": {
          "at": "2026-12-14T13:15:41",
          "steps": [
            {
              "name": "rotate_write",
              "ms": 39.4
            },
            {
              "name": "clone",
              "ms": 235.6
            },
            {
              "name": "reindex",
              "ms": 157.2
            },
            {
              "name": "refresh",
              "ms": 1.0
            },
            {
              "name": "swap",
              "ms": 20.5
            },
            {
              "name": "clear",
              "ms": 102.1
            },
            {
              "name": "prune",
              "ms": 30.4
            }
          ],
          "index": "kw_20261214_131541",
          "reindex": {
            "total": 971,
            "created": 303,
            "updated": 668,
            "took": 134
          },
          "swap": {
            "from": [
              "kw_20261031_175642"
            ],
            "to": "kw_20261214_131541",
            "ms": 19.4
          },
          "pruned": [
            "kw_20261031_120731"
          ],
          "total_ms": 586.2
        }
      },
      {
        "m": "GET",
        "p": "/indexer/aliases",
        "sc": "idx",
        "at": "cycled",
        "status": 200,
        "body": {
          "kw_read": [
            "kw_20261214_131541"
          ],
          "kw_write": [
            "kw_live2"
          ],
          "indices": [
            {
              "index": "kw_20261031_175642",
              "docs": 30000,
              "size": "176mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-10-31T08:56:42.975Z",
              "segments": 18,
              "role": ""
            },
            {
              "index": "kw_20261214_131315",
              "docs": 30000,
              "size": "106.1mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-12-14T04:13:15.045Z",
              "segments": 4,
              "role": ""
            },
            {
              "index": "kw_20261214_131541",
              "docs": 30303,
              "size": "65.4mb",
              "shards": 2,
              "replicas": 1,
              "health": "yellow",
              "created": "2026-12-14T04:15:41.336Z",
              "segments": 12,
              "role": "읽기"
            },
            {
              "index": "kw_live",
              "docs": 0,
              "size": "227b",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-12-14T04:15:41.744Z",
              "segments": 0,
              "role": ""
            },
            {
              "index": "kw_live2",
              "docs": 0,
              "size": "249b",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:52:21.626Z",
              "segments": 0,
              "role": "쓰기"
            },
            {
              "index": "shards_1",
              "docs": 30000,
              "size": "8.1mb",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:15.465Z",
              "segments": 4,
              "role": ""
            },
            {
              "index": "shards_12",
              "docs": 30000,
              "size": "8.9mb",
              "shards": 12,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:16.893Z",
              "segments": 18,
              "role": ""
            },
            {
              "index": "shards_3",
              "docs": 30000,
              "size": "8.5mb",
              "shards": 3,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:16.104Z",
              "segments": 10,
              "role": ""
            }
          ]
        }
      },
      {
        "m": "GET",
        "p": "/indexer/status",
        "sc": "idx",
        "at": "cycled",
        "status": 200,
        "body": {
          "job": {
            "name": "live-bulk",
            "params": {
              "n": 15000,
              "index": "kw_20261031_175642"
            },
            "state": "done",
            "started": "2026-12-14T13:13:51",
            "progress": 1.0,
            "step": "",
            "steps": [
              {
                "name": "perturb",
                "ms": 47.7
              },
              {
                "name": "embed",
                "ms": 6.2
              },
              {
                "name": "bulk",
                "ms": 4027.7
              }
            ],
            "error": null,
            "result": {
              "bulk": {
                "n": 15000,
                "errors": 0,
                "chunks": 30
              },
              "index": "kw_20261031_175642",
              "docs": 15000
            }
          },
          "encoder": {
            "kind": "e5",
            "version": "v1",
            "loaded": [
              "v1"
            ]
          },
          "corpus_n": 30162,
          "history": [
            {
              "name": "live-bulk",
              "params": {
                "n": 15000,
                "index": "kw_20261031_175642"
              },
              "state": "done",
              "started": "2026-12-14T13:13:51",
              "progress": 1.0,
              "step": "",
              "steps": [
                {
                  "name": "perturb",
                  "ms": 47.7
                },
                {
                  "name": "embed",
                  "ms": 6.2
                },
                {
                  "name": "bulk",
                  "ms": 4027.7
                }
              ],
              "error": null,
              "result": {
                "bulk": {
                  "n": 15000,
                  "errors": 0,
                  "chunks": 30
                },
                "index": "kw_20261031_175642",
                "docs": 15000
              }
            },
            {
              "name": "build",
              "params": {
                "n": 30000,
                "shards": 2,
                "replicas": 1,
                "model_version": "v1",
                "forcemerge": true
              },
              "state": "done",
              "started": "2026-12-14T13:13:15",
              "progress": 1.0,
              "step": "",
              "steps": [
                {
                  "name": "create",
                  "ms": 116.6
                },
                {
                  "name": "embed",
                  "ms": 10.7
                },
                {
                  "name": "bulk",
                  "ms": 5871.3
                },
                {
                  "name": "refresh",
                  "ms": 6102.8
                },
                {
                  "name": "forcemerge",
                  "ms": 2221.0
                },
                {
                  "name": "swap",
                  "ms": 23.6
                },
                {
                  "name": "prune",
                  "ms": 28.9
                },
                {
                  "name": "ensure_live",
                  "ms": 6.3
                }
              ],
              "error": null,
              "result": {
                "index": "kw_20261214_131315",
                "bulk": {
                  "n": 30000,
                  "errors": 0,
                  "chunks": 30
                },
                "swap": {
                  "from": [
                    "kw_20261031_175642"
                  ],
                  "to": "kw_20261214_131315",
                  "ms": 22.4
                },
                "pruned": [
                  "kw_20261031_115207"
                ],
                "docs": 30000
              }
            }
          ],
          "stream": {
            "running": false,
            "per_sec": 20,
            "written": 540,
            "new_docs": 763
          },
          "cycle": {
            "running": false,
            "every_s": 60,
            "forcemerge": false,
            "runs": 1,
            "last": {
              "at": "2026-12-14T13:15:41",
              "steps": [
                {
                  "name": "rotate_write",
                  "ms": 39.4
                },
                {
                  "name": "clone",
                  "ms": 235.6
                },
                {
                  "name": "reindex",
                  "ms": 157.2
                },
                {
                  "name": "refresh",
                  "ms": 1.0
                },
                {
                  "name": "swap",
                  "ms": 20.5
                },
                {
                  "name": "clear",
                  "ms": 102.1
                },
                {
                  "name": "prune",
                  "ms": 30.4
                }
              ],
              "index": "kw_20261214_131541",
              "reindex": {
                "total": 971,
                "created": 303,
                "updated": 668,
                "took": 134
              },
              "swap": {
                "from": [
                  "kw_20261031_175642"
                ],
                "to": "kw_20261214_131541",
                "ms": 19.4
              },
              "pruned": [
                "kw_20261031_120731"
              ],
              "total_ms": 586.2
            },
            "next_at": 33.1
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/_cat/shards/kw_*,shards_*,lab_*?format=json&h=index,shard,prirep,state,node,docs,store&s=index,shard,prirep",
        "sc": "idx",
        "at": "cycled",
        "status": 200,
        "body": [
          {
            "index": "kw_20261031_175642",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15042",
            "store": "31.9mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15042",
            "store": "56mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "14958",
            "store": "31.7mb"
          },
          {
            "index": "kw_20261031_175642",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "14958",
            "store": "56.3mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15042",
            "store": "26.5mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15042",
            "store": "26.6mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "14958",
            "store": "26.4mb"
          },
          {
            "index": "kw_20261214_131315",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es1",
            "docs": "14958",
            "store": "26.4mb"
          },
          {
            "index": "kw_20261214_131541",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15205",
            "store": "32.8mb"
          },
          {
            "index": "kw_20261214_131541",
            "shard": "0",
            "prirep": "r",
            "state": "INITIALIZING",
            "node": "es2",
            "docs": null,
            "store": null
          },
          {
            "index": "kw_20261214_131541",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15098",
            "store": "32.6mb"
          },
          {
            "index": "kw_20261214_131541",
            "shard": "1",
            "prirep": "r",
            "state": "INITIALIZING",
            "node": "es2",
            "docs": null,
            "store": null
          },
          {
            "index": "kw_live",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "0",
            "store": "227b"
          },
          {
            "index": "kw_live2",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "0",
            "store": "249b"
          },
          {
            "index": "shards_1",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "30000",
            "store": "8.1mb"
          },
          {
            "index": "shards_12",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2608",
            "store": "780.2kb"
          },
          {
            "index": "shards_12",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2508",
            "store": "751.2kb"
          },
          {
            "index": "shards_12",
            "shard": "2",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2493",
            "store": "750.5kb"
          },
          {
            "index": "shards_12",
            "shard": "3",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2480",
            "store": "745.5kb"
          },
          {
            "index": "shards_12",
            "shard": "4",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2418",
            "store": "729.9kb"
          },
          {
            "index": "shards_12",
            "shard": "5",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2461",
            "store": "768.6kb"
          },
          {
            "index": "shards_12",
            "shard": "6",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2470",
            "store": "754.4kb"
          },
          {
            "index": "shards_12",
            "shard": "7",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2502",
            "store": "748.6kb"
          },
          {
            "index": "shards_12",
            "shard": "8",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2563",
            "store": "778.2kb"
          },
          {
            "index": "shards_12",
            "shard": "9",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2522",
            "store": "782.3kb"
          },
          {
            "index": "shards_12",
            "shard": "10",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2490",
            "store": "776.6kb"
          },
          {
            "index": "shards_12",
            "shard": "11",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2485",
            "store": "776.5kb"
          },
          {
            "index": "shards_3",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "10080",
            "store": "2.8mb"
          },
          {
            "index": "shards_3",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "9918",
            "store": "2.8mb"
          },
          {
            "index": "shards_3",
            "shard": "2",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "10002",
            "store": "2.8mb"
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/kw_20261031_175642/_segments",
        "sc": "idx",
        "at": "cycled",
        "status": 200,
        "body": {
          "_shards": {
            "total": 4,
            "successful": 4,
            "failed": 0
          },
          "indices": {
            "kw_20261031_175642": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 5,
                    "num_search_segments": 5,
                    "segments": {
                      "_8": {
                        "generation": 8,
                        "num_docs": 1896,
                        "deleted_docs": 0,
                        "size_in_bytes": 3537660,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_9": {
                        "generation": 9,
                        "num_docs": 12030,
                        "deleted_docs": 3012,
                        "size_in_bytes": 27794081,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_a": {
                        "generation": 10,
                        "num_docs": 350,
                        "deleted_docs": 0,
                        "size_in_bytes": 677308,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_b": {
                        "generation": 11,
                        "num_docs": 724,
                        "deleted_docs": 0,
                        "size_in_bytes": 1363900,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_c": {
                        "generation": 12,
                        "num_docs": 42,
                        "deleted_docs": 0,
                        "size_in_bytes": 98556,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 3,
                    "segments": {
                      "_4": {
                        "generation": 4,
                        "num_docs": 15042,
                        "deleted_docs": 0,
                        "size_in_bytes": 27782322,
                        "committed": true,
                        "search": false,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_b": {
                        "generation": 11,
                        "num_docs": 1395,
                        "deleted_docs": 0,
                        "size_in_bytes": 2618556,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_c": {
                        "generation": 12,
                        "num_docs": 13334,
                        "deleted_docs": 1708,
                        "size_in_bytes": 27800113,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_d": {
                        "generation": 13,
                        "num_docs": 313,
                        "deleted_docs": 0,
                        "size_in_bytes": 611004,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "1": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 5,
                    "num_search_segments": 5,
                    "segments": {
                      "_c": {
                        "generation": 12,
                        "num_docs": 1690,
                        "deleted_docs": 0,
                        "size_in_bytes": 3156668,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_d": {
                        "generation": 13,
                        "num_docs": 11983,
                        "deleted_docs": 2975,
                        "size_in_bytes": 27649623,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_e": {
                        "generation": 14,
                        "num_docs": 488,
                        "deleted_docs": 0,
                        "size_in_bytes": 933116,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_f": {
                        "generation": 15,
                        "num_docs": 722,
                        "deleted_docs": 0,
                        "size_in_bytes": 1357884,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_g": {
                        "generation": 16,
                        "num_docs": 75,
                        "deleted_docs": 0,
                        "size_in_bytes": 163580,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 3,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 14958,
                        "deleted_docs": 0,
                        "size_in_bytes": 27656956,
                        "committed": true,
                        "search": false,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_7": {
                        "generation": 7,
                        "num_docs": 1661,
                        "deleted_docs": 0,
                        "size_in_bytes": 3108860,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_8": {
                        "generation": 8,
                        "num_docs": 12959,
                        "deleted_docs": 1999,
                        "size_in_bytes": 27630839,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_9": {
                        "generation": 9,
                        "num_docs": 338,
                        "deleted_docs": 0,
                        "size_in_bytes": 656956,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/kw_20261214_131541/_segments",
        "status": 200,
        "body": {
          "_shards": {
            "total": 4,
            "successful": 2,
            "failed": 0
          },
          "indices": {
            "kw_20261214_131541": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 5,
                    "num_search_segments": 6,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 11739,
                        "deleted_docs": 3303,
                        "size_in_bytes": 27794663,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 1871,
                        "deleted_docs": 25,
                        "size_in_bytes": 3541094,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_2": {
                        "generation": 2,
                        "num_docs": 347,
                        "deleted_docs": 3,
                        "size_in_bytes": 680698,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_3": {
                        "generation": 3,
                        "num_docs": 713,
                        "deleted_docs": 11,
                        "size_in_bytes": 1367306,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_4": {
                        "generation": 4,
                        "num_docs": 41,
                        "deleted_docs": 1,
                        "size_in_bytes": 101942,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_5": {
                        "generation": 5,
                        "num_docs": 494,
                        "deleted_docs": 0,
                        "size_in_bytes": 947900,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "1": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 5,
                    "num_search_segments": 6,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 11680,
                        "deleted_docs": 3278,
                        "size_in_bytes": 27650229,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 482,
                        "deleted_docs": 6,
                        "size_in_bytes": 936512,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_2": {
                        "generation": 2,
                        "num_docs": 1670,
                        "deleted_docs": 20,
                        "size_in_bytes": 3160092,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_3": {
                        "generation": 3,
                        "num_docs": 716,
                        "deleted_docs": 6,
                        "size_in_bytes": 1361280,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_4": {
                        "generation": 4,
                        "num_docs": 73,
                        "deleted_docs": 2,
                        "size_in_bytes": 166968,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_5": {
                        "generation": 5,
                        "num_docs": 477,
                        "deleted_docs": 0,
                        "size_in_bytes": 918780,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/kw_live/_segments",
        "sc": "idx",
        "at": "cycled",
        "status": 200,
        "body": {
          "_shards": {
            "total": 1,
            "successful": 1,
            "failed": 0
          },
          "indices": {
            "kw_live": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 0,
                    "num_search_segments": 0,
                    "segments": {}
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/_cat/aliases?format=json&h=alias,index,is_write_index&s=alias",
        "sc": "idx",
        "at": "cycled",
        "status": 200,
        "body": [
          {
            "alias": "kw_read",
            "index": "kw_20261214_131541",
            "is_write_index": "-"
          },
          {
            "alias": "kw_write",
            "index": "kw_live2",
            "is_write_index": "true"
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/kw_read/_mapping",
        "sc": "idx",
        "at": "cycled",
        "status": 200,
        "body": {
          "kw_20261214_131541": {
            "mappings": {
              "dynamic": "strict",
              "_meta": {
                "docs": 30000,
                "model_version": "v1",
                "built_at": "2026-10-31T17:56:42"
              },
              "properties": {
                "attrs": {
                  "type": "keyword"
                },
                "brand": {
                  "type": "keyword"
                },
                "category": {
                  "type": "keyword"
                },
                "click_factor": {
                  "type": "float"
                },
                "concept": {
                  "type": "keyword"
                },
                "emb": {
                  "type": "dense_vector",
                  "dims": 384,
                  "index": true,
                  "similarity": "cosine",
                  "index_options": {
                    "type": "hnsw",
                    "m": 16,
                    "ef_construction": 100
                  }
                },
                "group_cnt": {
                  "type": "integer"
                },
                "id": {
                  "type": "keyword"
                },
                "item": {
                  "type": "keyword"
                },
                "median_bid": {
                  "type": "float"
                },
                "model_version": {
                  "type": "keyword"
                },
                "price": {
                  "type": "integer"
                },
                "req_cnt": {
                  "type": "long"
                },
                "status": {
                  "type": "keyword"
                },
                "title": {
                  "type": "text",
                  "fields": {
                    "raw": {
                      "type": "keyword"
                    },
                    "std": {
                      "type": "text",
                      "analyzer": "std"
                    }
                  },
                  "analyzer": "ko",
                  "search_analyzer": "ko_search"
                }
              }
            }
          }
        }
      },
      {
        "m": "POST",
        "p": "/exp/live_vs_swap",
        "q": "{\"forcemerge\":true,\"rest\":20}",
        "sc": "exp15",
        "to": "run1",
        "status": 200,
        "body": {
          "job": "live_vs_swap"
        }
      },
      {
        "m": "GET",
        "p": "/exp/status/live_vs_swap",
        "sc": "exp15",
        "at": "run1",
        "frames": [
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "running",
              "started": 0.0,
              "steps": [],
              "result": {},
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "running",
              "started": 0.0,
              "steps": [],
              "result": {},
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "running",
              "started": 0.0,
              "steps": [
                {
                  "name": "(가) 운영 인덱스에 bulk",
                  "ms": 4800,
                  "detail": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  }
                }
              ],
              "result": {},
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "running",
              "started": 0.0,
              "steps": [
                {
                  "name": "(가) 운영 인덱스에 bulk",
                  "ms": 4800,
                  "detail": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  }
                }
              ],
              "result": {},
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "running",
              "started": 0.0,
              "steps": [
                {
                  "name": "(가) 운영 인덱스에 bulk",
                  "ms": 4800,
                  "detail": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  }
                }
              ],
              "result": {},
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "running",
              "started": 0.0,
              "steps": [
                {
                  "name": "(가) 운영 인덱스에 bulk",
                  "ms": 4800,
                  "detail": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  }
                }
              ],
              "result": {},
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "running",
              "started": 0.0,
              "steps": [
                {
                  "name": "(가) 운영 인덱스에 bulk",
                  "ms": 4800,
                  "detail": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  }
                },
                {
                  "name": "(나) 새 인덱스 + 교체",
                  "ms": 12574,
                  "detail": [
                    [
                      "create",
                      202.9
                    ],
                    [
                      "embed",
                      8.7
                    ],
                    [
                      "bulk",
                      4227.0
                    ],
                    [
                      "refresh",
                      6111.1
                    ],
                    [
                      "forcemerge",
                      1624.3
                    ],
                    [
                      "swap",
                      14.7
                    ],
                    [
                      "prune",
                      40.5
                    ],
                    [
                      "ensure_live",
                      6.7
                    ]
                  ]
                }
              ],
              "result": {},
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "running",
              "started": 0.0,
              "steps": [
                {
                  "name": "(가) 운영 인덱스에 bulk",
                  "ms": 4800,
                  "detail": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  }
                },
                {
                  "name": "(나) 새 인덱스 + 교체",
                  "ms": 12574,
                  "detail": [
                    [
                      "create",
                      202.9
                    ],
                    [
                      "embed",
                      8.7
                    ],
                    [
                      "bulk",
                      4227.0
                    ],
                    [
                      "refresh",
                      6111.1
                    ],
                    [
                      "forcemerge",
                      1624.3
                    ],
                    [
                      "swap",
                      14.7
                    ],
                    [
                      "prune",
                      40.5
                    ],
                    [
                      "ensure_live",
                      6.7
                    ]
                  ]
                }
              ],
              "result": {},
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "running",
              "started": 0.0,
              "steps": [
                {
                  "name": "(가) 운영 인덱스에 bulk",
                  "ms": 4800,
                  "detail": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  }
                },
                {
                  "name": "(나) 새 인덱스 + 교체",
                  "ms": 12574,
                  "detail": [
                    [
                      "create",
                      202.9
                    ],
                    [
                      "embed",
                      8.7
                    ],
                    [
                      "bulk",
                      4227.0
                    ],
                    [
                      "refresh",
                      6111.1
                    ],
                    [
                      "forcemerge",
                      1624.3
                    ],
                    [
                      "swap",
                      14.7
                    ],
                    [
                      "prune",
                      40.5
                    ],
                    [
                      "ensure_live",
                      6.7
                    ]
                  ]
                }
              ],
              "result": {},
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "done",
              "started": 0.0,
              "steps": [
                {
                  "name": "(가) 운영 인덱스에 bulk",
                  "ms": 4800,
                  "detail": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  }
                },
                {
                  "name": "(나) 새 인덱스 + 교체",
                  "ms": 12574,
                  "detail": [
                    [
                      "create",
                      202.9
                    ],
                    [
                      "embed",
                      8.7
                    ],
                    [
                      "bulk",
                      4227.0
                    ],
                    [
                      "refresh",
                      6111.1
                    ],
                    [
                      "forcemerge",
                      1624.3
                    ],
                    [
                      "swap",
                      14.7
                    ],
                    [
                      "prune",
                      40.5
                    ],
                    [
                      "ensure_live",
                      6.7
                    ]
                  ]
                }
              ],
              "result": {
                "base_p99_avg": 16.9,
                "after_p99_avg": 19.8,
                "a_p99_max": 52.5,
                "a_p99_avg": 40.5,
                "b_p99_max": 65.8,
                "b_p99_avg": 24.6,
                "a_window": [10.001, 14.801],
                "b_window": [34.805, 47.379],
                "n": 15000,
                "qps": 50,
                "phases": [
                  [
                    "create",
                    1.4,
                    32.0,
                    58.1
                  ],
                  [
                    "bulk",
                    3.0,
                    41.3,
                    65.8
                  ],
                  [
                    "refresh",
                    7.0,
                    17.5,
                    46.0
                  ],
                  [
                    "forcemerge",
                    1.0,
                    9.8,
                    9.8
                  ]
                ],
                "a_bulk": {
                  "n": 15000,
                  "errors": 0,
                  "chunks": 30
                },
                "a_seconds": 4.8,
                "b_seconds": 12.6
              },
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "done",
              "started": 0.0,
              "steps": [
                {
                  "name": "(가) 운영 인덱스에 bulk",
                  "ms": 4800,
                  "detail": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  }
                },
                {
                  "name": "(나) 새 인덱스 + 교체",
                  "ms": 12574,
                  "detail": [
                    [
                      "create",
                      202.9
                    ],
                    [
                      "embed",
                      8.7
                    ],
                    [
                      "bulk",
                      4227.0
                    ],
                    [
                      "refresh",
                      6111.1
                    ],
                    [
                      "forcemerge",
                      1624.3
                    ],
                    [
                      "swap",
                      14.7
                    ],
                    [
                      "prune",
                      40.5
                    ],
                    [
                      "ensure_live",
                      6.7
                    ]
                  ]
                }
              ],
              "result": {
                "base_p99_avg": 16.9,
                "after_p99_avg": 19.8,
                "a_p99_max": 52.5,
                "a_p99_avg": 40.5,
                "b_p99_max": 65.8,
                "b_p99_avg": 24.6,
                "a_window": [10.001, 14.801],
                "b_window": [34.805, 47.379],
                "n": 15000,
                "qps": 50,
                "phases": [
                  [
                    "create",
                    1.4,
                    32.0,
                    58.1
                  ],
                  [
                    "bulk",
                    3.0,
                    41.3,
                    65.8
                  ],
                  [
                    "refresh",
                    7.0,
                    17.5,
                    46.0
                  ],
                  [
                    "forcemerge",
                    1.0,
                    9.8,
                    9.8
                  ]
                ],
                "a_bulk": {
                  "n": 15000,
                  "errors": 0,
                  "chunks": 30
                },
                "a_seconds": 4.8,
                "b_seconds": 12.6
              },
              "error": null
            }
          }
        ]
      },
      {
        "m": "POST",
        "p": "/exp/live_vs_swap",
        "q": "{\"forcemerge\":false,\"rest\":20}",
        "sc": "exp15",
        "to": "run2",
        "status": 200,
        "body": {
          "job": "live_vs_swap"
        }
      },
      {
        "m": "GET",
        "p": "/exp/status/live_vs_swap",
        "sc": "exp15",
        "at": "run2",
        "frames": [
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "running",
              "started": 0.0,
              "steps": [],
              "result": {},
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "running",
              "started": 0.0,
              "steps": [],
              "result": {},
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "running",
              "started": 0.0,
              "steps": [],
              "result": {},
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "running",
              "started": 0.0,
              "steps": [
                {
                  "name": "(가) 운영 인덱스에 bulk",
                  "ms": 6782,
                  "detail": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  }
                }
              ],
              "result": {},
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "running",
              "started": 0.0,
              "steps": [
                {
                  "name": "(가) 운영 인덱스에 bulk",
                  "ms": 6782,
                  "detail": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  }
                }
              ],
              "result": {},
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "running",
              "started": 0.0,
              "steps": [
                {
                  "name": "(가) 운영 인덱스에 bulk",
                  "ms": 6782,
                  "detail": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  }
                }
              ],
              "result": {},
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "running",
              "started": 0.0,
              "steps": [
                {
                  "name": "(가) 운영 인덱스에 bulk",
                  "ms": 6782,
                  "detail": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  }
                },
                {
                  "name": "(나) 새 인덱스 + 교체",
                  "ms": 13769,
                  "detail": [
                    [
                      "create",
                      204.9
                    ],
                    [
                      "embed",
                      11.3
                    ],
                    [
                      "bulk",
                      4637.0
                    ],
                    [
                      "refresh",
                      7918.9
                    ],
                    [
                      "swap",
                      28.2
                    ],
                    [
                      "prune",
                      65.4
                    ],
                    [
                      "ensure_live",
                      12.5
                    ]
                  ]
                }
              ],
              "result": {},
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "running",
              "started": 0.0,
              "steps": [
                {
                  "name": "(가) 운영 인덱스에 bulk",
                  "ms": 6782,
                  "detail": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  }
                },
                {
                  "name": "(나) 새 인덱스 + 교체",
                  "ms": 13769,
                  "detail": [
                    [
                      "create",
                      204.9
                    ],
                    [
                      "embed",
                      11.3
                    ],
                    [
                      "bulk",
                      4637.0
                    ],
                    [
                      "refresh",
                      7918.9
                    ],
                    [
                      "swap",
                      28.2
                    ],
                    [
                      "prune",
                      65.4
                    ],
                    [
                      "ensure_live",
                      12.5
                    ]
                  ]
                }
              ],
              "result": {},
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "running",
              "started": 0.0,
              "steps": [
                {
                  "name": "(가) 운영 인덱스에 bulk",
                  "ms": 6782,
                  "detail": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  }
                },
                {
                  "name": "(나) 새 인덱스 + 교체",
                  "ms": 13769,
                  "detail": [
                    [
                      "create",
                      204.9
                    ],
                    [
                      "embed",
                      11.3
                    ],
                    [
                      "bulk",
                      4637.0
                    ],
                    [
                      "refresh",
                      7918.9
                    ],
                    [
                      "swap",
                      28.2
                    ],
                    [
                      "prune",
                      65.4
                    ],
                    [
                      "ensure_live",
                      12.5
                    ]
                  ]
                }
              ],
              "result": {},
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "done",
              "started": 0.0,
              "steps": [
                {
                  "name": "(가) 운영 인덱스에 bulk",
                  "ms": 6782,
                  "detail": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  }
                },
                {
                  "name": "(나) 새 인덱스 + 교체",
                  "ms": 13769,
                  "detail": [
                    [
                      "create",
                      204.9
                    ],
                    [
                      "embed",
                      11.3
                    ],
                    [
                      "bulk",
                      4637.0
                    ],
                    [
                      "refresh",
                      7918.9
                    ],
                    [
                      "swap",
                      28.2
                    ],
                    [
                      "prune",
                      65.4
                    ],
                    [
                      "ensure_live",
                      12.5
                    ]
                  ]
                }
              ],
              "result": {
                "base_p99_avg": 19.0,
                "after_p99_avg": 21.9,
                "a_p99_max": 60.2,
                "a_p99_avg": 34.8,
                "b_p99_max": 151.4,
                "b_p99_avg": 43.9,
                "a_window": [10.001, 16.782],
                "b_window": [36.782, 50.551],
                "n": 15000,
                "qps": 50,
                "phases": [
                  [
                    "create",
                    1.6,
                    43.1,
                    79.2
                  ],
                  [
                    "bulk",
                    4.0,
                    34.5,
                    57.6
                  ],
                  [
                    "refresh",
                    8.1,
                    48.8,
                    151.4
                  ]
                ],
                "a_bulk": {
                  "n": 15000,
                  "errors": 0,
                  "chunks": 30
                },
                "a_seconds": 6.8,
                "b_seconds": 13.8
              },
              "error": null
            }
          },
          {
            "status": 200,
            "body": {
              "name": "live_vs_swap",
              "state": "done",
              "started": 0.0,
              "steps": [
                {
                  "name": "(가) 운영 인덱스에 bulk",
                  "ms": 6782,
                  "detail": {
                    "n": 15000,
                    "errors": 0,
                    "chunks": 30
                  }
                },
                {
                  "name": "(나) 새 인덱스 + 교체",
                  "ms": 13769,
                  "detail": [
                    [
                      "create",
                      204.9
                    ],
                    [
                      "embed",
                      11.3
                    ],
                    [
                      "bulk",
                      4637.0
                    ],
                    [
                      "refresh",
                      7918.9
                    ],
                    [
                      "swap",
                      28.2
                    ],
                    [
                      "prune",
                      65.4
                    ],
                    [
                      "ensure_live",
                      12.5
                    ]
                  ]
                }
              ],
              "result": {
                "base_p99_avg": 19.0,
                "after_p99_avg": 21.9,
                "a_p99_max": 60.2,
                "a_p99_avg": 34.8,
                "b_p99_max": 151.4,
                "b_p99_avg": 43.9,
                "a_window": [10.001, 16.782],
                "b_window": [36.782, 50.551],
                "n": 15000,
                "qps": 50,
                "phases": [
                  [
                    "create",
                    1.6,
                    43.1,
                    79.2
                  ],
                  [
                    "bulk",
                    4.0,
                    34.5,
                    57.6
                  ],
                  [
                    "refresh",
                    8.1,
                    48.8,
                    151.4
                  ]
                ],
                "a_bulk": {
                  "n": 15000,
                  "errors": 0,
                  "chunks": 30
                },
                "a_seconds": 6.8,
                "b_seconds": 13.8
              },
              "error": null
            }
          }
        ]
      },
      {
        "m": "POST",
        "p": "/exp/write_read_split",
        "q": "{\"action\":\"start\",\"every_s\":60,\"per_sec\":20,\"qps\":30}",
        "sc": "exp17",
        "to": "on",
        "status": 200,
        "body": {
          "job": "write_read_split",
          "state": "running",
          "stream": {
            "running": true,
            "per_sec": 20,
            "written": 540,
            "new_docs": 763
          },
          "cycle": {
            "running": true,
            "every_s": 60,
            "forcemerge": false,
            "runs": 1,
            "last": {
              "at": "2026-12-14T13:15:41",
              "steps": [
                {
                  "name": "rotate_write",
                  "ms": 39.4
                },
                {
                  "name": "clone",
                  "ms": 235.6
                },
                {
                  "name": "reindex",
                  "ms": 157.2
                },
                {
                  "name": "refresh",
                  "ms": 1.0
                },
                {
                  "name": "swap",
                  "ms": 20.5
                },
                {
                  "name": "clear",
                  "ms": 102.1
                },
                {
                  "name": "prune",
                  "ms": 30.4
                }
              ],
              "index": "kw_20261214_131541",
              "reindex": {
                "total": 971,
                "created": 303,
                "updated": 668,
                "took": 134
              },
              "swap": {
                "from": [
                  "kw_20261031_175642"
                ],
                "to": "kw_20261214_131541",
                "ms": 19.4
              },
              "pruned": [
                "kw_20261031_120731"
              ],
              "total_ms": 586.2
            },
            "next_at": -201.2
          }
        }
      },
      {
        "m": "GET",
        "p": "/indexer/stream",
        "sc": "exp17",
        "at": "on",
        "frames": [
          {
            "status": 200,
            "body": {
              "running": true,
              "per_sec": 20,
              "written": 540,
              "new_docs": 771,
              "write_index": "kw_live2",
              "pending": 0
            }
          },
          {
            "status": 200,
            "body": {
              "running": true,
              "per_sec": 20,
              "written": 600,
              "new_docs": 789,
              "write_index": "kw_live2",
              "pending": 59
            }
          },
          {
            "status": 200,
            "body": {
              "running": true,
              "per_sec": 20,
              "written": 960,
              "new_docs": 893,
              "write_index": "kw_live2",
              "pending": 417
            }
          },
          {
            "status": 200,
            "body": {
              "running": true,
              "per_sec": 20,
              "written": 1260,
              "new_docs": 988,
              "write_index": "kw_live2",
              "pending": 713
            }
          },
          {
            "status": 200,
            "body": {
              "running": true,
              "per_sec": 20,
              "written": 1620,
              "new_docs": 1083,
              "write_index": "kw_live2",
              "pending": 1067
            }
          },
          {
            "status": 200,
            "body": {
              "running": true,
              "per_sec": 20,
              "written": 1920,
              "new_docs": 1183,
              "write_index": "kw_live",
              "pending": 160
            }
          },
          {
            "status": 200,
            "body": {
              "running": true,
              "per_sec": 20,
              "written": 2280,
              "new_docs": 1293,
              "write_index": "kw_live",
              "pending": 535
            }
          },
          {
            "status": 200,
            "body": {
              "running": true,
              "per_sec": 20,
              "written": 2580,
              "new_docs": 1377,
              "write_index": "kw_live",
              "pending": 832
            }
          },
          {
            "status": 200,
            "body": {
              "running": true,
              "per_sec": 20,
              "written": 2940,
              "new_docs": 1497,
              "write_index": "kw_live",
              "pending": 1181
            }
          },
          {
            "status": 200,
            "body": {
              "running": true,
              "per_sec": 20,
              "written": 3000,
              "new_docs": 1512,
              "write_index": "kw_live2",
              "pending": 40
            }
          }
        ]
      },
      {
        "m": "GET",
        "p": "/indexer/cycle",
        "sc": "exp17",
        "at": "on",
        "frames": [
          {
            "status": 200,
            "body": {
              "running": true,
              "every_s": 60,
              "forcemerge": false,
              "runs": 1,
              "last": {
                "at": "2026-12-14T13:15:41",
                "steps": [
                  {
                    "name": "rotate_write",
                    "ms": 39.4
                  },
                  {
                    "name": "clone",
                    "ms": 235.6
                  },
                  {
                    "name": "reindex",
                    "ms": 157.2
                  },
                  {
                    "name": "refresh",
                    "ms": 1.0
                  },
                  {
                    "name": "swap",
                    "ms": 20.5
                  },
                  {
                    "name": "clear",
                    "ms": 102.1
                  },
                  {
                    "name": "prune",
                    "ms": 30.4
                  }
                ],
                "index": "kw_20261214_131541",
                "reindex": {
                  "total": 971,
                  "created": 303,
                  "updated": 668,
                  "took": 134
                },
                "swap": {
                  "from": [
                    "kw_20261031_175642"
                  ],
                  "to": "kw_20261214_131541",
                  "ms": 19.4
                },
                "pruned": [
                  "kw_20261031_120731"
                ],
                "total_ms": 586.2
              },
              "next_at": 60.0
            }
          },
          {
            "status": 200,
            "body": {
              "running": true,
              "every_s": 60,
              "forcemerge": false,
              "runs": 1,
              "last": {
                "at": "2026-12-14T13:15:41",
                "steps": [
                  {
                    "name": "rotate_write",
                    "ms": 39.4
                  },
                  {
                    "name": "clone",
                    "ms": 235.6
                  },
                  {
                    "name": "reindex",
                    "ms": 157.2
                  },
                  {
                    "name": "refresh",
                    "ms": 1.0
                  },
                  {
                    "name": "swap",
                    "ms": 20.5
                  },
                  {
                    "name": "clear",
                    "ms": 102.1
                  },
                  {
                    "name": "prune",
                    "ms": 30.4
                  }
                ],
                "index": "kw_20261214_131541",
                "reindex": {
                  "total": 971,
                  "created": 303,
                  "updated": 668,
                  "took": 134
                },
                "swap": {
                  "from": [
                    "kw_20261031_175642"
                  ],
                  "to": "kw_20261214_131541",
                  "ms": 19.4
                },
                "pruned": [
                  "kw_20261031_120731"
                ],
                "total_ms": 586.2
              },
              "next_at": 57.0
            }
          },
          {
            "status": 200,
            "body": {
              "running": true,
              "every_s": 60,
              "forcemerge": false,
              "runs": 1,
              "last": {
                "at": "2026-12-14T13:15:41",
                "steps": [
                  {
                    "name": "rotate_write",
                    "ms": 39.4
                  },
                  {
                    "name": "clone",
                    "ms": 235.6
                  },
                  {
                    "name": "reindex",
                    "ms": 157.2
                  },
                  {
                    "name": "refresh",
                    "ms": 1.0
                  },
                  {
                    "name": "swap",
                    "ms": 20.5
                  },
                  {
                    "name": "clear",
                    "ms": 102.1
                  },
                  {
                    "name": "prune",
                    "ms": 30.4
                  }
                ],
                "index": "kw_20261214_131541",
                "reindex": {
                  "total": 971,
                  "created": 303,
                  "updated": 668,
                  "took": 134
                },
                "swap": {
                  "from": [
                    "kw_20261031_175642"
                  ],
                  "to": "kw_20261214_131541",
                  "ms": 19.4
                },
                "pruned": [
                  "kw_20261031_120731"
                ],
                "total_ms": 586.2
              },
              "next_at": 41.9
            }
          },
          {
            "status": 200,
            "body": {
              "running": true,
              "every_s": 60,
              "forcemerge": false,
              "runs": 1,
              "last": {
                "at": "2026-12-14T13:15:41",
                "steps": [
                  {
                    "name": "rotate_write",
                    "ms": 39.4
                  },
                  {
                    "name": "clone",
                    "ms": 235.6
                  },
                  {
                    "name": "reindex",
                    "ms": 157.2
                  },
                  {
                    "name": "refresh",
                    "ms": 1.0
                  },
                  {
                    "name": "swap",
                    "ms": 20.5
                  },
                  {
                    "name": "clear",
                    "ms": 102.1
                  },
                  {
                    "name": "prune",
                    "ms": 30.4
                  }
                ],
                "index": "kw_20261214_131541",
                "reindex": {
                  "total": 971,
                  "created": 303,
                  "updated": 668,
                  "took": 134
                },
                "swap": {
                  "from": [
                    "kw_20261031_175642"
                  ],
                  "to": "kw_20261214_131541",
                  "ms": 19.4
                },
                "pruned": [
                  "kw_20261031_120731"
                ],
                "total_ms": 586.2
              },
              "next_at": 24.0
            }
          },
          {
            "status": 200,
            "body": {
              "running": true,
              "every_s": 60,
              "forcemerge": false,
              "runs": 1,
              "last": {
                "at": "2026-12-14T13:15:41",
                "steps": [
                  {
                    "name": "rotate_write",
                    "ms": 39.4
                  },
                  {
                    "name": "clone",
                    "ms": 235.6
                  },
                  {
                    "name": "reindex",
                    "ms": 157.2
                  },
                  {
                    "name": "refresh",
                    "ms": 1.0
                  },
                  {
                    "name": "swap",
                    "ms": 20.5
                  },
                  {
                    "name": "clear",
                    "ms": 102.1
                  },
                  {
                    "name": "prune",
                    "ms": 30.4
                  }
                ],
                "index": "kw_20261214_131541",
                "reindex": {
                  "total": 971,
                  "created": 303,
                  "updated": 668,
                  "took": 134
                },
                "swap": {
                  "from": [
                    "kw_20261031_175642"
                  ],
                  "to": "kw_20261214_131541",
                  "ms": 19.4
                },
                "pruned": [
                  "kw_20261031_120731"
                ],
                "total_ms": 586.2
              },
              "next_at": 9.0
            }
          },
          {
            "status": 200,
            "body": {
              "running": true,
              "every_s": 60,
              "forcemerge": false,
              "runs": 2,
              "last": {
                "at": "2026-12-14T13:20:36",
                "steps": [
                  {
                    "name": "rotate_write",
                    "ms": 34.6
                  },
                  {
                    "name": "clone",
                    "ms": 284.6
                  },
                  {
                    "name": "reindex",
                    "ms": 156.5
                  },
                  {
                    "name": "refresh",
                    "ms": 1.3
                  },
                  {
                    "name": "swap",
                    "ms": 12.4
                  },
                  {
                    "name": "clear",
                    "ms": 74.7
                  },
                  {
                    "name": "prune",
                    "ms": 34.1
                  }
                ],
                "index": "kw_20261214_132036",
                "reindex": {
                  "total": 1183,
                  "created": 367,
                  "updated": 816,
                  "took": 154
                },
                "swap": {
                  "from": [
                    "kw_20261214_131709"
                  ],
                  "to": "kw_20261214_132036",
                  "ms": 11.7
                },
                "pruned": [
                  "kw_20261214_131541"
                ],
                "total_ms": 598.2
              },
              "next_at": 57.6
            }
          },
          {
            "status": 200,
            "body": {
              "running": true,
              "every_s": 60,
              "forcemerge": false,
              "runs": 2,
              "last": {
                "at": "2026-12-14T13:20:36",
                "steps": [
                  {
                    "name": "rotate_write",
                    "ms": 34.6
                  },
                  {
                    "name": "clone",
                    "ms": 284.6
                  },
                  {
                    "name": "reindex",
                    "ms": 156.5
                  },
                  {
                    "name": "refresh",
                    "ms": 1.3
                  },
                  {
                    "name": "swap",
                    "ms": 12.4
                  },
                  {
                    "name": "clear",
                    "ms": 74.7
                  },
                  {
                    "name": "prune",
                    "ms": 34.1
                  }
                ],
                "index": "kw_20261214_132036",
                "reindex": {
                  "total": 1183,
                  "created": 367,
                  "updated": 816,
                  "took": 154
                },
                "swap": {
                  "from": [
                    "kw_20261214_131709"
                  ],
                  "to": "kw_20261214_132036",
                  "ms": 11.7
                },
                "pruned": [
                  "kw_20261214_131541"
                ],
                "total_ms": 598.2
              },
              "next_at": 48.6
            }
          },
          {
            "status": 200,
            "body": {
              "running": true,
              "every_s": 60,
              "forcemerge": false,
              "runs": 2,
              "last": {
                "at": "2026-12-14T13:20:36",
                "steps": [
                  {
                    "name": "rotate_write",
                    "ms": 34.6
                  },
                  {
                    "name": "clone",
                    "ms": 284.6
                  },
                  {
                    "name": "reindex",
                    "ms": 156.5
                  },
                  {
                    "name": "refresh",
                    "ms": 1.3
                  },
                  {
                    "name": "swap",
                    "ms": 12.4
                  },
                  {
                    "name": "clear",
                    "ms": 74.7
                  },
                  {
                    "name": "prune",
                    "ms": 34.1
                  }
                ],
                "index": "kw_20261214_132036",
                "reindex": {
                  "total": 1183,
                  "created": 367,
                  "updated": 816,
                  "took": 154
                },
                "swap": {
                  "from": [
                    "kw_20261214_131709"
                  ],
                  "to": "kw_20261214_132036",
                  "ms": 11.7
                },
                "pruned": [
                  "kw_20261214_131541"
                ],
                "total_ms": 598.2
              },
              "next_at": 33.6
            }
          },
          {
            "status": 200,
            "body": {
              "running": true,
              "every_s": 60,
              "forcemerge": false,
              "runs": 2,
              "last": {
                "at": "2026-12-14T13:20:36",
                "steps": [
                  {
                    "name": "rotate_write",
                    "ms": 34.6
                  },
                  {
                    "name": "clone",
                    "ms": 284.6
                  },
                  {
                    "name": "reindex",
                    "ms": 156.5
                  },
                  {
                    "name": "refresh",
                    "ms": 1.3
                  },
                  {
                    "name": "swap",
                    "ms": 12.4
                  },
                  {
                    "name": "clear",
                    "ms": 74.7
                  },
                  {
                    "name": "prune",
                    "ms": 34.1
                  }
                ],
                "index": "kw_20261214_132036",
                "reindex": {
                  "total": 1183,
                  "created": 367,
                  "updated": 816,
                  "took": 154
                },
                "swap": {
                  "from": [
                    "kw_20261214_131709"
                  ],
                  "to": "kw_20261214_132036",
                  "ms": 11.7
                },
                "pruned": [
                  "kw_20261214_131541"
                ],
                "total_ms": 598.2
              },
              "next_at": 15.6
            }
          },
          {
            "status": 200,
            "body": {
              "running": true,
              "every_s": 60,
              "forcemerge": false,
              "runs": 2,
              "last": {
                "at": "2026-12-14T13:20:36",
                "steps": [
                  {
                    "name": "rotate_write",
                    "ms": 34.6
                  },
                  {
                    "name": "clone",
                    "ms": 284.6
                  },
                  {
                    "name": "reindex",
                    "ms": 156.5
                  },
                  {
                    "name": "refresh",
                    "ms": 1.3
                  },
                  {
                    "name": "swap",
                    "ms": 12.4
                  },
                  {
                    "name": "clear",
                    "ms": 74.7
                  },
                  {
                    "name": "prune",
                    "ms": 34.1
                  }
                ],
                "index": "kw_20261214_132036",
                "reindex": {
                  "total": 1183,
                  "created": 367,
                  "updated": 816,
                  "took": 154
                },
                "swap": {
                  "from": [
                    "kw_20261214_131709"
                  ],
                  "to": "kw_20261214_132036",
                  "ms": 11.7
                },
                "pruned": [
                  "kw_20261214_131541"
                ],
                "total_ms": 598.2
              },
              "next_at": 0.6
            }
          },
          {
            "status": 200,
            "body": {
              "running": true,
              "every_s": 60,
              "forcemerge": false,
              "runs": 3,
              "last": {
                "at": "2026-12-14T13:21:36",
                "steps": [
                  {
                    "name": "rotate_write",
                    "ms": 57.0
                  },
                  {
                    "name": "clone",
                    "ms": 391.4
                  },
                  {
                    "name": "reindex",
                    "ms": 244.4
                  },
                  {
                    "name": "refresh",
                    "ms": 1.8
                  },
                  {
                    "name": "swap",
                    "ms": 21.3
                  },
                  {
                    "name": "clear",
                    "ms": 131.5
                  },
                  {
                    "name": "prune",
                    "ms": 46.4
                  }
                ],
                "index": "kw_20261214_132136",
                "reindex": {
                  "total": 1200,
                  "created": 375,
                  "updated": 825,
                  "took": 242
                },
                "swap": {
                  "from": [
                    "kw_20261214_132036"
                  ],
                  "to": "kw_20261214_132136",
                  "ms": 20.2
                },
                "pruned": [
                  "kw_20261214_131709"
                ],
                "total_ms": 893.8
              },
              "next_at": 58.5
            }
          }
        ]
      },
      {
        "m": "POST",
        "p": "/exp/write_read_split",
        "q": "{\"action\":\"stop\"}",
        "sc": "exp17",
        "to": "off",
        "status": 200,
        "body": {
          "job": "write_read_split",
          "state": "stopped",
          "stream": {
            "running": false,
            "per_sec": 20,
            "written": 3000,
            "new_docs": 1512
          },
          "cycle": {
            "running": false,
            "every_s": 60,
            "forcemerge": false,
            "runs": 3,
            "last": {
              "at": "2026-12-14T13:21:36",
              "steps": [
                {
                  "name": "rotate_write",
                  "ms": 57.0
                },
                {
                  "name": "clone",
                  "ms": 391.4
                },
                {
                  "name": "reindex",
                  "ms": 244.4
                },
                {
                  "name": "refresh",
                  "ms": 1.8
                },
                {
                  "name": "swap",
                  "ms": 21.3
                },
                {
                  "name": "clear",
                  "ms": 131.5
                },
                {
                  "name": "prune",
                  "ms": 46.4
                }
              ],
              "index": "kw_20261214_132136",
              "reindex": {
                "total": 1200,
                "created": 375,
                "updated": 825,
                "took": 242
              },
              "swap": {
                "from": [
                  "kw_20261214_132036"
                ],
                "to": "kw_20261214_132136",
                "ms": 20.2
              },
              "pruned": [
                "kw_20261214_131709"
              ],
              "total_ms": 893.8
            },
            "next_at": 58.5
          }
        }
      },
      {
        "m": "POST",
        "p": "/exp/model_rollout",
        "q": "{\"order\":\"wrong\"}",
        "sc": "idx",
        "to": "rollout-wrong",
        "status": 200,
        "body": {
          "job": "rollout",
          "indexer": true,
          "order": "wrong"
        }
      },
      {
        "m": "GET",
        "p": "/indexer/status",
        "sc": "idx",
        "at": "rollout-wrong",
        "frames": [
          {
            "status": 200,
            "body": {
              "job": {
                "name": "rollout",
                "params": {
                  "order": "wrong",
                  "from": "v1",
                  "to": "v2"
                },
                "state": "running",
                "started": "2026-12-14T13:22:22",
                "progress": 0.0,
                "step": "",
                "steps": [],
                "error": null,
                "result": {}
              },
              "encoder": {
                "kind": "e5",
                "version": "v1",
                "loaded": [
                  "v1"
                ]
              },
              "corpus_n": 30911,
              "history": [
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": false
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:40",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 204.9
                    },
                    {
                      "name": "embed",
                      "ms": 11.3
                    },
                    {
                      "name": "bulk",
                      "ms": 4637.0
                    },
                    {
                      "name": "refresh",
                      "ms": 7918.9
                    },
                    {
                      "name": "swap",
                      "ms": 28.2
                    },
                    {
                      "name": "prune",
                      "ms": 65.4
                    },
                    {
                      "name": "ensure_live",
                      "ms": 12.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131840",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131709"
                      ],
                      "to": "kw_20261214_131840",
                      "ms": 26.4
                    },
                    "pruned": [
                      "kw_20261214_131315"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131709"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:13",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 37.4
                    },
                    {
                      "name": "embed",
                      "ms": 4.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4790.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131709",
                    "docs": 15000
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:17:09",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 202.9
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4227.0
                    },
                    {
                      "name": "refresh",
                      "ms": 6111.1
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1624.3
                    },
                    {
                      "name": "swap",
                      "ms": 14.7
                    },
                    {
                      "name": "prune",
                      "ms": 40.5
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131709",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131541"
                      ],
                      "to": "kw_20261214_131709",
                      "ms": 13.0
                    },
                    "pruned": [
                      "kw_20261031_175642"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131541"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:16:44",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 40.0
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4563.3
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131541",
                    "docs": 15000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261031_175642"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:13:51",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 47.7
                    },
                    {
                      "name": "embed",
                      "ms": 6.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4027.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261031_175642",
                    "docs": 15000
                  }
                }
              ],
              "stream": {
                "running": false,
                "per_sec": 20,
                "written": 3000,
                "new_docs": 1512
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 3,
                "last": {
                  "at": "2026-12-14T13:21:36",
                  "steps": [
                    {
                      "name": "rotate_write",
                      "ms": 57.0
                    },
                    {
                      "name": "clone",
                      "ms": 391.4
                    },
                    {
                      "name": "reindex",
                      "ms": 244.4
                    },
                    {
                      "name": "refresh",
                      "ms": 1.8
                    },
                    {
                      "name": "swap",
                      "ms": 21.3
                    },
                    {
                      "name": "clear",
                      "ms": 131.5
                    },
                    {
                      "name": "prune",
                      "ms": 46.4
                    }
                  ],
                  "index": "kw_20261214_132136",
                  "reindex": {
                    "total": 1200,
                    "created": 375,
                    "updated": 825,
                    "took": 242
                  },
                  "swap": {
                    "from": [
                      "kw_20261214_132036"
                    ],
                    "to": "kw_20261214_132136",
                    "ms": 20.2
                  },
                  "pruned": [
                    "kw_20261214_131709"
                  ],
                  "total_ms": 893.8
                },
                "next_at": 15.2
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "rollout",
                "params": {
                  "order": "wrong",
                  "from": "v1",
                  "to": "v2"
                },
                "state": "running",
                "started": "2026-12-14T13:22:22",
                "progress": 0.05,
                "step": "prepare_v2",
                "steps": [
                  {
                    "name": "recall@10 처음",
                    "ms": 0,
                    "recall10": 0.95
                  },
                  {
                    "name": "switch_encoder_first",
                    "ms": 825.3
                  },
                  {
                    "name": "recall@10 인코더만 바꾼 뒤",
                    "ms": 0,
                    "recall10": 0.0
                  }
                ],
                "error": null,
                "result": {
                  "recall_before": 0.95,
                  "recall_after_wrong_switch": 0.0
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v1",
                "loaded": [
                  "v1"
                ]
              },
              "corpus_n": 30911,
              "history": [
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": false
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:40",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 204.9
                    },
                    {
                      "name": "embed",
                      "ms": 11.3
                    },
                    {
                      "name": "bulk",
                      "ms": 4637.0
                    },
                    {
                      "name": "refresh",
                      "ms": 7918.9
                    },
                    {
                      "name": "swap",
                      "ms": 28.2
                    },
                    {
                      "name": "prune",
                      "ms": 65.4
                    },
                    {
                      "name": "ensure_live",
                      "ms": 12.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131840",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131709"
                      ],
                      "to": "kw_20261214_131840",
                      "ms": 26.4
                    },
                    "pruned": [
                      "kw_20261214_131315"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131709"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:13",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 37.4
                    },
                    {
                      "name": "embed",
                      "ms": 4.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4790.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131709",
                    "docs": 15000
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:17:09",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 202.9
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4227.0
                    },
                    {
                      "name": "refresh",
                      "ms": 6111.1
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1624.3
                    },
                    {
                      "name": "swap",
                      "ms": 14.7
                    },
                    {
                      "name": "prune",
                      "ms": 40.5
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131709",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131541"
                      ],
                      "to": "kw_20261214_131709",
                      "ms": 13.0
                    },
                    "pruned": [
                      "kw_20261031_175642"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131541"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:16:44",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 40.0
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4563.3
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131541",
                    "docs": 15000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261031_175642"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:13:51",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 47.7
                    },
                    {
                      "name": "embed",
                      "ms": 6.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4027.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261031_175642",
                    "docs": 15000
                  }
                }
              ],
              "stream": {
                "running": false,
                "per_sec": 20,
                "written": 3000,
                "new_docs": 1512
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 3,
                "last": {
                  "at": "2026-12-14T13:21:36",
                  "steps": [
                    {
                      "name": "rotate_write",
                      "ms": 57.0
                    },
                    {
                      "name": "clone",
                      "ms": 391.4
                    },
                    {
                      "name": "reindex",
                      "ms": 244.4
                    },
                    {
                      "name": "refresh",
                      "ms": 1.8
                    },
                    {
                      "name": "swap",
                      "ms": 21.3
                    },
                    {
                      "name": "clear",
                      "ms": 131.5
                    },
                    {
                      "name": "prune",
                      "ms": 46.4
                    }
                  ],
                  "index": "kw_20261214_132136",
                  "reindex": {
                    "total": 1200,
                    "created": 375,
                    "updated": 825,
                    "took": 242
                  },
                  "swap": {
                    "from": [
                      "kw_20261214_132036"
                    ],
                    "to": "kw_20261214_132136",
                    "ms": 20.2
                  },
                  "pruned": [
                    "kw_20261214_131709"
                  ],
                  "total_ms": 893.8
                },
                "next_at": 13.2
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "rollout",
                "params": {
                  "order": "wrong",
                  "from": "v1",
                  "to": "v2"
                },
                "state": "running",
                "started": "2026-12-14T13:22:22",
                "progress": 0.415,
                "step": "bulk",
                "steps": [
                  {
                    "name": "recall@10 처음",
                    "ms": 0,
                    "recall10": 0.95
                  },
                  {
                    "name": "switch_encoder_first",
                    "ms": 825.3
                  },
                  {
                    "name": "recall@10 인코더만 바꾼 뒤",
                    "ms": 0,
                    "recall10": 0.0
                  },
                  {
                    "name": "prepare_v2",
                    "ms": 928.7
                  },
                  {
                    "name": "create",
                    "ms": 183.5
                  },
                  {
                    "name": "embed",
                    "ms": 55.0
                  }
                ],
                "error": null,
                "result": {
                  "recall_before": 0.95,
                  "recall_after_wrong_switch": 0.0,
                  "index": "kw_20261214_132225"
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v1",
                "loaded": [
                  "v1",
                  "v2"
                ]
              },
              "corpus_n": 30911,
              "history": [
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": false
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:40",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 204.9
                    },
                    {
                      "name": "embed",
                      "ms": 11.3
                    },
                    {
                      "name": "bulk",
                      "ms": 4637.0
                    },
                    {
                      "name": "refresh",
                      "ms": 7918.9
                    },
                    {
                      "name": "swap",
                      "ms": 28.2
                    },
                    {
                      "name": "prune",
                      "ms": 65.4
                    },
                    {
                      "name": "ensure_live",
                      "ms": 12.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131840",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131709"
                      ],
                      "to": "kw_20261214_131840",
                      "ms": 26.4
                    },
                    "pruned": [
                      "kw_20261214_131315"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131709"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:13",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 37.4
                    },
                    {
                      "name": "embed",
                      "ms": 4.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4790.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131709",
                    "docs": 15000
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:17:09",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 202.9
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4227.0
                    },
                    {
                      "name": "refresh",
                      "ms": 6111.1
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1624.3
                    },
                    {
                      "name": "swap",
                      "ms": 14.7
                    },
                    {
                      "name": "prune",
                      "ms": 40.5
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131709",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131541"
                      ],
                      "to": "kw_20261214_131709",
                      "ms": 13.0
                    },
                    "pruned": [
                      "kw_20261031_175642"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131541"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:16:44",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 40.0
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4563.3
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131541",
                    "docs": 15000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261031_175642"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:13:51",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 47.7
                    },
                    {
                      "name": "embed",
                      "ms": 6.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4027.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261031_175642",
                    "docs": 15000
                  }
                }
              ],
              "stream": {
                "running": false,
                "per_sec": 20,
                "written": 3000,
                "new_docs": 1512
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 3,
                "last": {
                  "at": "2026-12-14T13:21:36",
                  "steps": [
                    {
                      "name": "rotate_write",
                      "ms": 57.0
                    },
                    {
                      "name": "clone",
                      "ms": 391.4
                    },
                    {
                      "name": "reindex",
                      "ms": 244.4
                    },
                    {
                      "name": "refresh",
                      "ms": 1.8
                    },
                    {
                      "name": "swap",
                      "ms": 21.3
                    },
                    {
                      "name": "clear",
                      "ms": 131.5
                    },
                    {
                      "name": "prune",
                      "ms": 46.4
                    }
                  ],
                  "index": "kw_20261214_132136",
                  "reindex": {
                    "total": 1200,
                    "created": 375,
                    "updated": 825,
                    "took": 242
                  },
                  "swap": {
                    "from": [
                      "kw_20261214_132036"
                    ],
                    "to": "kw_20261214_132136",
                    "ms": 20.2
                  },
                  "pruned": [
                    "kw_20261214_131709"
                  ],
                  "total_ms": 893.8
                },
                "next_at": 11.2
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "rollout",
                "params": {
                  "order": "wrong",
                  "from": "v1",
                  "to": "v2"
                },
                "state": "running",
                "started": "2026-12-14T13:22:22",
                "progress": 0.715,
                "step": "refresh",
                "steps": [
                  {
                    "name": "recall@10 처음",
                    "ms": 0,
                    "recall10": 0.95
                  },
                  {
                    "name": "switch_encoder_first",
                    "ms": 825.3
                  },
                  {
                    "name": "recall@10 인코더만 바꾼 뒤",
                    "ms": 0,
                    "recall10": 0.0
                  },
                  {
                    "name": "prepare_v2",
                    "ms": 928.7
                  },
                  {
                    "name": "create",
                    "ms": 183.5
                  },
                  {
                    "name": "embed",
                    "ms": 55.0
                  },
                  {
                    "name": "bulk",
                    "ms": 5267.4
                  }
                ],
                "error": null,
                "result": {
                  "recall_before": 0.95,
                  "recall_after_wrong_switch": 0.0,
                  "index": "kw_20261214_132225",
                  "bulk": {
                    "n": 30911,
                    "errors": 0,
                    "chunks": 31
                  }
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v1",
                "loaded": [
                  "v1",
                  "v2"
                ]
              },
              "corpus_n": 30911,
              "history": [
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": false
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:40",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 204.9
                    },
                    {
                      "name": "embed",
                      "ms": 11.3
                    },
                    {
                      "name": "bulk",
                      "ms": 4637.0
                    },
                    {
                      "name": "refresh",
                      "ms": 7918.9
                    },
                    {
                      "name": "swap",
                      "ms": 28.2
                    },
                    {
                      "name": "prune",
                      "ms": 65.4
                    },
                    {
                      "name": "ensure_live",
                      "ms": 12.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131840",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131709"
                      ],
                      "to": "kw_20261214_131840",
                      "ms": 26.4
                    },
                    "pruned": [
                      "kw_20261214_131315"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131709"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:13",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 37.4
                    },
                    {
                      "name": "embed",
                      "ms": 4.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4790.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131709",
                    "docs": 15000
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:17:09",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 202.9
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4227.0
                    },
                    {
                      "name": "refresh",
                      "ms": 6111.1
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1624.3
                    },
                    {
                      "name": "swap",
                      "ms": 14.7
                    },
                    {
                      "name": "prune",
                      "ms": 40.5
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131709",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131541"
                      ],
                      "to": "kw_20261214_131709",
                      "ms": 13.0
                    },
                    "pruned": [
                      "kw_20261031_175642"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131541"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:16:44",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 40.0
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4563.3
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131541",
                    "docs": 15000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261031_175642"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:13:51",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 47.7
                    },
                    {
                      "name": "embed",
                      "ms": 6.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4027.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261031_175642",
                    "docs": 15000
                  }
                }
              ],
              "stream": {
                "running": false,
                "per_sec": 20,
                "written": 3000,
                "new_docs": 1512
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 3,
                "last": {
                  "at": "2026-12-14T13:21:36",
                  "steps": [
                    {
                      "name": "rotate_write",
                      "ms": 57.0
                    },
                    {
                      "name": "clone",
                      "ms": 391.4
                    },
                    {
                      "name": "reindex",
                      "ms": 244.4
                    },
                    {
                      "name": "refresh",
                      "ms": 1.8
                    },
                    {
                      "name": "swap",
                      "ms": 21.3
                    },
                    {
                      "name": "clear",
                      "ms": 131.5
                    },
                    {
                      "name": "prune",
                      "ms": 46.4
                    }
                  ],
                  "index": "kw_20261214_132136",
                  "reindex": {
                    "total": 1200,
                    "created": 375,
                    "updated": 825,
                    "took": 242
                  },
                  "swap": {
                    "from": [
                      "kw_20261214_132036"
                    ],
                    "to": "kw_20261214_132136",
                    "ms": 20.2
                  },
                  "pruned": [
                    "kw_20261214_131709"
                  ],
                  "total_ms": 893.8
                },
                "next_at": 5.2
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "rollout",
                "params": {
                  "order": "wrong",
                  "from": "v1",
                  "to": "v2"
                },
                "state": "running",
                "started": "2026-12-14T13:22:22",
                "progress": 0.752,
                "step": "forcemerge",
                "steps": [
                  {
                    "name": "recall@10 처음",
                    "ms": 0,
                    "recall10": 0.95
                  },
                  {
                    "name": "switch_encoder_first",
                    "ms": 825.3
                  },
                  {
                    "name": "recall@10 인코더만 바꾼 뒤",
                    "ms": 0,
                    "recall10": 0.0
                  },
                  {
                    "name": "prepare_v2",
                    "ms": 928.7
                  },
                  {
                    "name": "create",
                    "ms": 183.5
                  },
                  {
                    "name": "embed",
                    "ms": 55.0
                  },
                  {
                    "name": "bulk",
                    "ms": 5267.4
                  },
                  {
                    "name": "refresh",
                    "ms": 7675.9
                  }
                ],
                "error": null,
                "result": {
                  "recall_before": 0.95,
                  "recall_after_wrong_switch": 0.0,
                  "index": "kw_20261214_132225",
                  "bulk": {
                    "n": 30911,
                    "errors": 0,
                    "chunks": 31
                  }
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v1",
                "loaded": [
                  "v1",
                  "v2"
                ]
              },
              "corpus_n": 30911,
              "history": [
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": false
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:40",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 204.9
                    },
                    {
                      "name": "embed",
                      "ms": 11.3
                    },
                    {
                      "name": "bulk",
                      "ms": 4637.0
                    },
                    {
                      "name": "refresh",
                      "ms": 7918.9
                    },
                    {
                      "name": "swap",
                      "ms": 28.2
                    },
                    {
                      "name": "prune",
                      "ms": 65.4
                    },
                    {
                      "name": "ensure_live",
                      "ms": 12.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131840",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131709"
                      ],
                      "to": "kw_20261214_131840",
                      "ms": 26.4
                    },
                    "pruned": [
                      "kw_20261214_131315"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131709"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:13",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 37.4
                    },
                    {
                      "name": "embed",
                      "ms": 4.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4790.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131709",
                    "docs": 15000
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:17:09",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 202.9
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4227.0
                    },
                    {
                      "name": "refresh",
                      "ms": 6111.1
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1624.3
                    },
                    {
                      "name": "swap",
                      "ms": 14.7
                    },
                    {
                      "name": "prune",
                      "ms": 40.5
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131709",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131541"
                      ],
                      "to": "kw_20261214_131709",
                      "ms": 13.0
                    },
                    "pruned": [
                      "kw_20261031_175642"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131541"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:16:44",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 40.0
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4563.3
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131541",
                    "docs": 15000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261031_175642"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:13:51",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 47.7
                    },
                    {
                      "name": "embed",
                      "ms": 6.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4027.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261031_175642",
                    "docs": 15000
                  }
                }
              ],
              "stream": {
                "running": false,
                "per_sec": 20,
                "written": 3000,
                "new_docs": 1512
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 3,
                "last": {
                  "at": "2026-12-14T13:21:36",
                  "steps": [
                    {
                      "name": "rotate_write",
                      "ms": 57.0
                    },
                    {
                      "name": "clone",
                      "ms": 391.4
                    },
                    {
                      "name": "reindex",
                      "ms": 244.4
                    },
                    {
                      "name": "refresh",
                      "ms": 1.8
                    },
                    {
                      "name": "swap",
                      "ms": 21.3
                    },
                    {
                      "name": "clear",
                      "ms": 131.5
                    },
                    {
                      "name": "prune",
                      "ms": 46.4
                    }
                  ],
                  "index": "kw_20261214_132136",
                  "reindex": {
                    "total": 1200,
                    "created": 375,
                    "updated": 825,
                    "took": 242
                  },
                  "swap": {
                    "from": [
                      "kw_20261214_132036"
                    ],
                    "to": "kw_20261214_132136",
                    "ms": 20.2
                  },
                  "pruned": [
                    "kw_20261214_131709"
                  ],
                  "total_ms": 893.8
                },
                "next_at": -0.8
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "rollout",
                "params": {
                  "order": "wrong",
                  "from": "v1",
                  "to": "v2"
                },
                "state": "running",
                "started": "2026-12-14T13:22:22",
                "progress": 0.95,
                "step": "retire_v1",
                "steps": [
                  {
                    "name": "recall@10 처음",
                    "ms": 0,
                    "recall10": 0.95
                  },
                  {
                    "name": "switch_encoder_first",
                    "ms": 825.3
                  },
                  {
                    "name": "recall@10 인코더만 바꾼 뒤",
                    "ms": 0,
                    "recall10": 0.0
                  },
                  {
                    "name": "prepare_v2",
                    "ms": 928.7
                  },
                  {
                    "name": "create",
                    "ms": 183.5
                  },
                  {
                    "name": "embed",
                    "ms": 55.0
                  },
                  {
                    "name": "bulk",
                    "ms": 5267.4
                  },
                  {
                    "name": "refresh",
                    "ms": 7675.9
                  },
                  {
                    "name": "forcemerge",
                    "ms": 1843.8
                  },
                  {
                    "name": "swap_index",
                    "ms": 13.9
                  },
                  {
                    "name": "recall@10 교체 뒤",
                    "ms": 0,
                    "recall10": 0.95
                  }
                ],
                "error": null,
                "result": {
                  "recall_before": 0.95,
                  "recall_after_wrong_switch": 0.0,
                  "index": "kw_20261214_132225",
                  "bulk": {
                    "n": 30911,
                    "errors": 0,
                    "chunks": 31
                  },
                  "swap": {
                    "from": [
                      "kw_20261214_132136"
                    ],
                    "to": "kw_20261214_132225",
                    "ms": 12.7
                  },
                  "recall_after": 0.95
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v2",
                "loaded": [
                  "v2"
                ]
              },
              "corpus_n": 30911,
              "history": [
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": false
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:40",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 204.9
                    },
                    {
                      "name": "embed",
                      "ms": 11.3
                    },
                    {
                      "name": "bulk",
                      "ms": 4637.0
                    },
                    {
                      "name": "refresh",
                      "ms": 7918.9
                    },
                    {
                      "name": "swap",
                      "ms": 28.2
                    },
                    {
                      "name": "prune",
                      "ms": 65.4
                    },
                    {
                      "name": "ensure_live",
                      "ms": 12.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131840",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131709"
                      ],
                      "to": "kw_20261214_131840",
                      "ms": 26.4
                    },
                    "pruned": [
                      "kw_20261214_131315"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131709"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:13",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 37.4
                    },
                    {
                      "name": "embed",
                      "ms": 4.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4790.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131709",
                    "docs": 15000
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:17:09",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 202.9
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4227.0
                    },
                    {
                      "name": "refresh",
                      "ms": 6111.1
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1624.3
                    },
                    {
                      "name": "swap",
                      "ms": 14.7
                    },
                    {
                      "name": "prune",
                      "ms": 40.5
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131709",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131541"
                      ],
                      "to": "kw_20261214_131709",
                      "ms": 13.0
                    },
                    "pruned": [
                      "kw_20261031_175642"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131541"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:16:44",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 40.0
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4563.3
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131541",
                    "docs": 15000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261031_175642"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:13:51",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 47.7
                    },
                    {
                      "name": "embed",
                      "ms": 6.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4027.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261031_175642",
                    "docs": 15000
                  }
                }
              ],
              "stream": {
                "running": false,
                "per_sec": 20,
                "written": 3000,
                "new_docs": 1512
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 3,
                "last": {
                  "at": "2026-12-14T13:21:36",
                  "steps": [
                    {
                      "name": "rotate_write",
                      "ms": 57.0
                    },
                    {
                      "name": "clone",
                      "ms": 391.4
                    },
                    {
                      "name": "reindex",
                      "ms": 244.4
                    },
                    {
                      "name": "refresh",
                      "ms": 1.8
                    },
                    {
                      "name": "swap",
                      "ms": 21.3
                    },
                    {
                      "name": "clear",
                      "ms": 131.5
                    },
                    {
                      "name": "prune",
                      "ms": 46.4
                    }
                  ],
                  "index": "kw_20261214_132136",
                  "reindex": {
                    "total": 1200,
                    "created": 375,
                    "updated": 825,
                    "took": 242
                  },
                  "swap": {
                    "from": [
                      "kw_20261214_132036"
                    ],
                    "to": "kw_20261214_132136",
                    "ms": 20.2
                  },
                  "pruned": [
                    "kw_20261214_131709"
                  ],
                  "total_ms": 893.8
                },
                "next_at": -2.8
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "rollout",
                "params": {
                  "order": "wrong",
                  "from": "v1",
                  "to": "v2"
                },
                "state": "done",
                "started": "2026-12-14T13:22:22",
                "progress": 1.0,
                "step": "",
                "steps": [
                  {
                    "name": "recall@10 처음",
                    "ms": 0,
                    "recall10": 0.95
                  },
                  {
                    "name": "switch_encoder_first",
                    "ms": 825.3
                  },
                  {
                    "name": "recall@10 인코더만 바꾼 뒤",
                    "ms": 0,
                    "recall10": 0.0
                  },
                  {
                    "name": "prepare_v2",
                    "ms": 928.7
                  },
                  {
                    "name": "create",
                    "ms": 183.5
                  },
                  {
                    "name": "embed",
                    "ms": 55.0
                  },
                  {
                    "name": "bulk",
                    "ms": 5267.4
                  },
                  {
                    "name": "refresh",
                    "ms": 7675.9
                  },
                  {
                    "name": "forcemerge",
                    "ms": 1843.8
                  },
                  {
                    "name": "swap_index",
                    "ms": 13.9
                  },
                  {
                    "name": "recall@10 교체 뒤",
                    "ms": 0,
                    "recall10": 0.95
                  },
                  {
                    "name": "retire_v1",
                    "ms": 1127.1
                  }
                ],
                "error": null,
                "result": {
                  "recall_before": 0.95,
                  "recall_after_wrong_switch": 0.0,
                  "index": "kw_20261214_132225",
                  "bulk": {
                    "n": 30911,
                    "errors": 0,
                    "chunks": 31
                  },
                  "swap": {
                    "from": [
                      "kw_20261214_132136"
                    ],
                    "to": "kw_20261214_132225",
                    "ms": 12.7
                  },
                  "recall_after": 0.95,
                  "pruned": [
                    "kw_20261214_131840"
                  ],
                  "from": "v1",
                  "to": "v2",
                  "order": "wrong"
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v2",
                "loaded": [
                  "v2"
                ]
              },
              "corpus_n": 30911,
              "history": [
                {
                  "name": "rollout",
                  "params": {
                    "order": "wrong",
                    "from": "v1",
                    "to": "v2"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:22:22",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "recall@10 처음",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "switch_encoder_first",
                      "ms": 825.3
                    },
                    {
                      "name": "recall@10 인코더만 바꾼 뒤",
                      "ms": 0,
                      "recall10": 0.0
                    },
                    {
                      "name": "prepare_v2",
                      "ms": 928.7
                    },
                    {
                      "name": "create",
                      "ms": 183.5
                    },
                    {
                      "name": "embed",
                      "ms": 55.0
                    },
                    {
                      "name": "bulk",
                      "ms": 5267.4
                    },
                    {
                      "name": "refresh",
                      "ms": 7675.9
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1843.8
                    },
                    {
                      "name": "swap_index",
                      "ms": 13.9
                    },
                    {
                      "name": "recall@10 교체 뒤",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "retire_v1",
                      "ms": 1127.1
                    }
                  ],
                  "error": null,
                  "result": {
                    "recall_before": 0.95,
                    "recall_after_wrong_switch": 0.0,
                    "index": "kw_20261214_132225",
                    "bulk": {
                      "n": 30911,
                      "errors": 0,
                      "chunks": 31
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_132136"
                      ],
                      "to": "kw_20261214_132225",
                      "ms": 12.7
                    },
                    "recall_after": 0.95,
                    "pruned": [
                      "kw_20261214_131840"
                    ],
                    "from": "v1",
                    "to": "v2",
                    "order": "wrong"
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": false
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:40",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 204.9
                    },
                    {
                      "name": "embed",
                      "ms": 11.3
                    },
                    {
                      "name": "bulk",
                      "ms": 4637.0
                    },
                    {
                      "name": "refresh",
                      "ms": 7918.9
                    },
                    {
                      "name": "swap",
                      "ms": 28.2
                    },
                    {
                      "name": "prune",
                      "ms": 65.4
                    },
                    {
                      "name": "ensure_live",
                      "ms": 12.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131840",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131709"
                      ],
                      "to": "kw_20261214_131840",
                      "ms": 26.4
                    },
                    "pruned": [
                      "kw_20261214_131315"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131709"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:13",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 37.4
                    },
                    {
                      "name": "embed",
                      "ms": 4.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4790.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131709",
                    "docs": 15000
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:17:09",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 202.9
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4227.0
                    },
                    {
                      "name": "refresh",
                      "ms": 6111.1
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1624.3
                    },
                    {
                      "name": "swap",
                      "ms": 14.7
                    },
                    {
                      "name": "prune",
                      "ms": 40.5
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131709",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131541"
                      ],
                      "to": "kw_20261214_131709",
                      "ms": 13.0
                    },
                    "pruned": [
                      "kw_20261031_175642"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131541"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:16:44",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 40.0
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4563.3
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131541",
                    "docs": 15000
                  }
                }
              ],
              "stream": {
                "running": false,
                "per_sec": 20,
                "written": 3000,
                "new_docs": 1512
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 3,
                "last": {
                  "at": "2026-12-14T13:21:36",
                  "steps": [
                    {
                      "name": "rotate_write",
                      "ms": 57.0
                    },
                    {
                      "name": "clone",
                      "ms": 391.4
                    },
                    {
                      "name": "reindex",
                      "ms": 244.4
                    },
                    {
                      "name": "refresh",
                      "ms": 1.8
                    },
                    {
                      "name": "swap",
                      "ms": 21.3
                    },
                    {
                      "name": "clear",
                      "ms": 131.5
                    },
                    {
                      "name": "prune",
                      "ms": 46.4
                    }
                  ],
                  "index": "kw_20261214_132136",
                  "reindex": {
                    "total": 1200,
                    "created": 375,
                    "updated": 825,
                    "took": 242
                  },
                  "swap": {
                    "from": [
                      "kw_20261214_132036"
                    ],
                    "to": "kw_20261214_132136",
                    "ms": 20.2
                  },
                  "pruned": [
                    "kw_20261214_131709"
                  ],
                  "total_ms": 893.8
                },
                "next_at": -4.8
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "rollout",
                "params": {
                  "order": "wrong",
                  "from": "v1",
                  "to": "v2"
                },
                "state": "done",
                "started": "2026-12-14T13:22:22",
                "progress": 1.0,
                "step": "",
                "steps": [
                  {
                    "name": "recall@10 처음",
                    "ms": 0,
                    "recall10": 0.95
                  },
                  {
                    "name": "switch_encoder_first",
                    "ms": 825.3
                  },
                  {
                    "name": "recall@10 인코더만 바꾼 뒤",
                    "ms": 0,
                    "recall10": 0.0
                  },
                  {
                    "name": "prepare_v2",
                    "ms": 928.7
                  },
                  {
                    "name": "create",
                    "ms": 183.5
                  },
                  {
                    "name": "embed",
                    "ms": 55.0
                  },
                  {
                    "name": "bulk",
                    "ms": 5267.4
                  },
                  {
                    "name": "refresh",
                    "ms": 7675.9
                  },
                  {
                    "name": "forcemerge",
                    "ms": 1843.8
                  },
                  {
                    "name": "swap_index",
                    "ms": 13.9
                  },
                  {
                    "name": "recall@10 교체 뒤",
                    "ms": 0,
                    "recall10": 0.95
                  },
                  {
                    "name": "retire_v1",
                    "ms": 1127.1
                  }
                ],
                "error": null,
                "result": {
                  "recall_before": 0.95,
                  "recall_after_wrong_switch": 0.0,
                  "index": "kw_20261214_132225",
                  "bulk": {
                    "n": 30911,
                    "errors": 0,
                    "chunks": 31
                  },
                  "swap": {
                    "from": [
                      "kw_20261214_132136"
                    ],
                    "to": "kw_20261214_132225",
                    "ms": 12.7
                  },
                  "recall_after": 0.95,
                  "pruned": [
                    "kw_20261214_131840"
                  ],
                  "from": "v1",
                  "to": "v2",
                  "order": "wrong"
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v2",
                "loaded": [
                  "v2"
                ]
              },
              "corpus_n": 30911,
              "history": [
                {
                  "name": "rollout",
                  "params": {
                    "order": "wrong",
                    "from": "v1",
                    "to": "v2"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:22:22",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "recall@10 처음",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "switch_encoder_first",
                      "ms": 825.3
                    },
                    {
                      "name": "recall@10 인코더만 바꾼 뒤",
                      "ms": 0,
                      "recall10": 0.0
                    },
                    {
                      "name": "prepare_v2",
                      "ms": 928.7
                    },
                    {
                      "name": "create",
                      "ms": 183.5
                    },
                    {
                      "name": "embed",
                      "ms": 55.0
                    },
                    {
                      "name": "bulk",
                      "ms": 5267.4
                    },
                    {
                      "name": "refresh",
                      "ms": 7675.9
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1843.8
                    },
                    {
                      "name": "swap_index",
                      "ms": 13.9
                    },
                    {
                      "name": "recall@10 교체 뒤",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "retire_v1",
                      "ms": 1127.1
                    }
                  ],
                  "error": null,
                  "result": {
                    "recall_before": 0.95,
                    "recall_after_wrong_switch": 0.0,
                    "index": "kw_20261214_132225",
                    "bulk": {
                      "n": 30911,
                      "errors": 0,
                      "chunks": 31
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_132136"
                      ],
                      "to": "kw_20261214_132225",
                      "ms": 12.7
                    },
                    "recall_after": 0.95,
                    "pruned": [
                      "kw_20261214_131840"
                    ],
                    "from": "v1",
                    "to": "v2",
                    "order": "wrong"
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": false
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:40",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 204.9
                    },
                    {
                      "name": "embed",
                      "ms": 11.3
                    },
                    {
                      "name": "bulk",
                      "ms": 4637.0
                    },
                    {
                      "name": "refresh",
                      "ms": 7918.9
                    },
                    {
                      "name": "swap",
                      "ms": 28.2
                    },
                    {
                      "name": "prune",
                      "ms": 65.4
                    },
                    {
                      "name": "ensure_live",
                      "ms": 12.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131840",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131709"
                      ],
                      "to": "kw_20261214_131840",
                      "ms": 26.4
                    },
                    "pruned": [
                      "kw_20261214_131315"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131709"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:13",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 37.4
                    },
                    {
                      "name": "embed",
                      "ms": 4.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4790.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131709",
                    "docs": 15000
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:17:09",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 202.9
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4227.0
                    },
                    {
                      "name": "refresh",
                      "ms": 6111.1
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1624.3
                    },
                    {
                      "name": "swap",
                      "ms": 14.7
                    },
                    {
                      "name": "prune",
                      "ms": 40.5
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131709",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131541"
                      ],
                      "to": "kw_20261214_131709",
                      "ms": 13.0
                    },
                    "pruned": [
                      "kw_20261031_175642"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131541"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:16:44",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 40.0
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4563.3
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131541",
                    "docs": 15000
                  }
                }
              ],
              "stream": {
                "running": false,
                "per_sec": 20,
                "written": 3000,
                "new_docs": 1512
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 3,
                "last": {
                  "at": "2026-12-14T13:21:36",
                  "steps": [
                    {
                      "name": "rotate_write",
                      "ms": 57.0
                    },
                    {
                      "name": "clone",
                      "ms": 391.4
                    },
                    {
                      "name": "reindex",
                      "ms": 244.4
                    },
                    {
                      "name": "refresh",
                      "ms": 1.8
                    },
                    {
                      "name": "swap",
                      "ms": 21.3
                    },
                    {
                      "name": "clear",
                      "ms": 131.5
                    },
                    {
                      "name": "prune",
                      "ms": 46.4
                    }
                  ],
                  "index": "kw_20261214_132136",
                  "reindex": {
                    "total": 1200,
                    "created": 375,
                    "updated": 825,
                    "took": 242
                  },
                  "swap": {
                    "from": [
                      "kw_20261214_132036"
                    ],
                    "to": "kw_20261214_132136",
                    "ms": 20.2
                  },
                  "pruned": [
                    "kw_20261214_131709"
                  ],
                  "total_ms": 893.8
                },
                "next_at": -4.9
              }
            }
          }
        ]
      },
      {
        "m": "GET",
        "p": "/indexer/aliases",
        "sc": "idx",
        "at": "rollout-wrong",
        "status": 200,
        "body": {
          "kw_read": [
            "kw_20261214_132225"
          ],
          "kw_write": [
            "kw_live2"
          ],
          "indices": [
            {
              "index": "kw_20261214_132036",
              "docs": 30450,
              "size": "128.4mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-12-14T04:20:36.309Z",
              "segments": 24,
              "role": ""
            },
            {
              "index": "kw_20261214_132136",
              "docs": 30825,
              "size": "132.8mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-12-14T04:21:36.941Z",
              "segments": 28,
              "role": ""
            },
            {
              "index": "kw_20261214_132225",
              "docs": 30911,
              "size": "108.6mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-12-14T04:22:25.162Z",
              "segments": 4,
              "role": "읽기"
            },
            {
              "index": "kw_live",
              "docs": 0,
              "size": "227b",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-12-14T04:21:37.603Z",
              "segments": 0,
              "role": ""
            },
            {
              "index": "kw_live2",
              "docs": 40,
              "size": "107.1kb",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-12-14T04:20:36.747Z",
              "segments": 2,
              "role": "쓰기"
            },
            {
              "index": "shards_1",
              "docs": 30000,
              "size": "8.1mb",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:15.465Z",
              "segments": 4,
              "role": ""
            },
            {
              "index": "shards_12",
              "docs": 30000,
              "size": "8.9mb",
              "shards": 12,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:16.893Z",
              "segments": 18,
              "role": ""
            },
            {
              "index": "shards_3",
              "docs": 30000,
              "size": "8.5mb",
              "shards": 3,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:16.104Z",
              "segments": 10,
              "role": ""
            }
          ]
        }
      },
      {
        "m": "GET",
        "p": "/cluster/_cat/shards/kw_*,shards_*,lab_*?format=json&h=index,shard,prirep,state,node,docs,store&s=index,shard,prirep",
        "sc": "idx",
        "at": "rollout-wrong",
        "status": 200,
        "body": [
          {
            "index": "kw_20261214_132036",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15266",
            "store": "32.1mb"
          },
          {
            "index": "kw_20261214_132036",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15266",
            "store": "32.1mb"
          },
          {
            "index": "kw_20261214_132036",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "15184",
            "store": "32.1mb"
          },
          {
            "index": "kw_20261214_132036",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es1",
            "docs": "15184",
            "store": "32.1mb"
          },
          {
            "index": "kw_20261214_132136",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15448",
            "store": "33.2mb"
          },
          {
            "index": "kw_20261214_132136",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15448",
            "store": "33.2mb"
          },
          {
            "index": "kw_20261214_132136",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "15377",
            "store": "33.2mb"
          },
          {
            "index": "kw_20261214_132136",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es1",
            "docs": "15377",
            "store": "33.2mb"
          },
          {
            "index": "kw_20261214_132225",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15491",
            "store": "27.2mb"
          },
          {
            "index": "kw_20261214_132225",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15491",
            "store": "27.2mb"
          },
          {
            "index": "kw_20261214_132225",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "15420",
            "store": "27mb"
          },
          {
            "index": "kw_20261214_132225",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es1",
            "docs": "15420",
            "store": "27.1mb"
          },
          {
            "index": "kw_live",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "0",
            "store": "227b"
          },
          {
            "index": "kw_live2",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "40",
            "store": "107.1kb"
          },
          {
            "index": "shards_1",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "30000",
            "store": "8.1mb"
          },
          {
            "index": "shards_12",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2608",
            "store": "780.2kb"
          },
          {
            "index": "shards_12",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2508",
            "store": "751.2kb"
          },
          {
            "index": "shards_12",
            "shard": "2",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2493",
            "store": "750.5kb"
          },
          {
            "index": "shards_12",
            "shard": "3",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2480",
            "store": "745.5kb"
          },
          {
            "index": "shards_12",
            "shard": "4",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2418",
            "store": "729.9kb"
          },
          {
            "index": "shards_12",
            "shard": "5",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2461",
            "store": "768.6kb"
          },
          {
            "index": "shards_12",
            "shard": "6",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2470",
            "store": "754.4kb"
          },
          {
            "index": "shards_12",
            "shard": "7",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2502",
            "store": "748.6kb"
          },
          {
            "index": "shards_12",
            "shard": "8",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2563",
            "store": "778.2kb"
          },
          {
            "index": "shards_12",
            "shard": "9",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2522",
            "store": "782.3kb"
          },
          {
            "index": "shards_12",
            "shard": "10",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2490",
            "store": "776.6kb"
          },
          {
            "index": "shards_12",
            "shard": "11",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2485",
            "store": "776.5kb"
          },
          {
            "index": "shards_3",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "10080",
            "store": "2.8mb"
          },
          {
            "index": "shards_3",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "9918",
            "store": "2.8mb"
          },
          {
            "index": "shards_3",
            "shard": "2",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "10002",
            "store": "2.8mb"
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/kw_20261214_132036/_segments",
        "status": 200,
        "body": {
          "_shards": {
            "total": 4,
            "successful": 4,
            "failed": 0
          },
          "indices": {
            "kw_20261214_132036": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 6,
                    "num_search_segments": 6,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 12244,
                        "deleted_docs": 2834,
                        "size_in_bytes": 27813564,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 58,
                        "deleted_docs": 0,
                        "size_in_bytes": 130236,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_2": {
                        "generation": 2,
                        "num_docs": 1410,
                        "deleted_docs": 40,
                        "size_in_bytes": 2719684,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_3": {
                        "generation": 3,
                        "num_docs": 884,
                        "deleted_docs": 23,
                        "size_in_bytes": 1696418,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_4": {
                        "generation": 4,
                        "num_docs": 86,
                        "deleted_docs": 3,
                        "size_in_bytes": 195194,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_5": {
                        "generation": 5,
                        "num_docs": 584,
                        "deleted_docs": 0,
                        "size_in_bytes": 1111164,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n2"
                    },
                    "num_committed_segments": 6,
                    "num_search_segments": 6,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 12244,
                        "deleted_docs": 2834,
                        "size_in_bytes": 27813564,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 58,
                        "deleted_docs": 0,
                        "size_in_bytes": 130236,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_2": {
                        "generation": 2,
                        "num_docs": 1410,
                        "deleted_docs": 40,
                        "size_in_bytes": 2719684,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_3": {
                        "generation": 3,
                        "num_docs": 884,
                        "deleted_docs": 23,
                        "size_in_bytes": 1696418,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_4": {
                        "generation": 4,
                        "num_docs": 86,
                        "deleted_docs": 3,
                        "size_in_bytes": 195194,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_5": {
                        "generation": 5,
                        "num_docs": 584,
                        "deleted_docs": 0,
                        "size_in_bytes": 1111164,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "1": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n1"
                    },
                    "num_committed_segments": 6,
                    "num_search_segments": 6,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 12060,
                        "deleted_docs": 2915,
                        "size_in_bytes": 27633310,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 140,
                        "deleted_docs": 7,
                        "size_in_bytes": 306114,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_2": {
                        "generation": 2,
                        "num_docs": 1200,
                        "deleted_docs": 26,
                        "size_in_bytes": 2308456,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_3": {
                        "generation": 3,
                        "num_docs": 1144,
                        "deleted_docs": 29,
                        "size_in_bytes": 2212846,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_4": {
                        "generation": 4,
                        "num_docs": 41,
                        "deleted_docs": 0,
                        "size_in_bytes": 96124,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_5": {
                        "generation": 5,
                        "num_docs": 599,
                        "deleted_docs": 0,
                        "size_in_bytes": 1138172,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n2"
                    },
                    "num_committed_segments": 6,
                    "num_search_segments": 6,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 12060,
                        "deleted_docs": 2915,
                        "size_in_bytes": 27633310,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 140,
                        "deleted_docs": 7,
                        "size_in_bytes": 306114,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_2": {
                        "generation": 2,
                        "num_docs": 1200,
                        "deleted_docs": 26,
                        "size_in_bytes": 2308456,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_3": {
                        "generation": 3,
                        "num_docs": 1144,
                        "deleted_docs": 29,
                        "size_in_bytes": 2212846,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_4": {
                        "generation": 4,
                        "num_docs": 41,
                        "deleted_docs": 0,
                        "size_in_bytes": 96124,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_5": {
                        "generation": 5,
                        "num_docs": 599,
                        "deleted_docs": 0,
                        "size_in_bytes": 1138172,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/kw_20261214_132136/_segments",
        "status": 200,
        "body": {
          "_shards": {
            "total": 4,
            "successful": 4,
            "failed": 0
          },
          "indices": {
            "kw_20261214_132136": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 6,
                    "num_search_segments": 7,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 11907,
                        "deleted_docs": 3171,
                        "size_in_bytes": 27814238,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 56,
                        "deleted_docs": 2,
                        "size_in_bytes": 133624,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_2": {
                        "generation": 2,
                        "num_docs": 1359,
                        "deleted_docs": 91,
                        "size_in_bytes": 2719786,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_3": {
                        "generation": 3,
                        "num_docs": 866,
                        "deleted_docs": 41,
                        "size_in_bytes": 1696454,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_4": {
                        "generation": 4,
                        "num_docs": 86,
                        "deleted_docs": 3,
                        "size_in_bytes": 195194,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_5": {
                        "generation": 5,
                        "num_docs": 567,
                        "deleted_docs": 17,
                        "size_in_bytes": 1114582,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_6": {
                        "generation": 6,
                        "num_docs": 607,
                        "deleted_docs": 0,
                        "size_in_bytes": 1154684,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n2"
                    },
                    "num_committed_segments": 7,
                    "num_search_segments": 7,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 11907,
                        "deleted_docs": 3171,
                        "size_in_bytes": 27814238,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 56,
                        "deleted_docs": 2,
                        "size_in_bytes": 133624,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_2": {
                        "generation": 2,
                        "num_docs": 1359,
                        "deleted_docs": 91,
                        "size_in_bytes": 2719786,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_3": {
                        "generation": 3,
                        "num_docs": 866,
                        "deleted_docs": 41,
                        "size_in_bytes": 1696454,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_4": {
                        "generation": 4,
                        "num_docs": 86,
                        "deleted_docs": 3,
                        "size_in_bytes": 195194,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_5": {
                        "generation": 5,
                        "num_docs": 567,
                        "deleted_docs": 17,
                        "size_in_bytes": 1114582,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_6": {
                        "generation": 6,
                        "num_docs": 607,
                        "deleted_docs": 0,
                        "size_in_bytes": 1154684,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "1": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n1"
                    },
                    "num_committed_segments": 7,
                    "num_search_segments": 7,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 11746,
                        "deleted_docs": 3229,
                        "size_in_bytes": 27633938,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 137,
                        "deleted_docs": 10,
                        "size_in_bytes": 306120,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_2": {
                        "generation": 2,
                        "num_docs": 1169,
                        "deleted_docs": 57,
                        "size_in_bytes": 2308518,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_3": {
                        "generation": 3,
                        "num_docs": 1108,
                        "deleted_docs": 65,
                        "size_in_bytes": 2212918,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_4": {
                        "generation": 4,
                        "num_docs": 41,
                        "deleted_docs": 0,
                        "size_in_bytes": 96124,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_5": {
                        "generation": 5,
                        "num_docs": 583,
                        "deleted_docs": 16,
                        "size_in_bytes": 1141588,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_6": {
                        "generation": 6,
                        "num_docs": 593,
                        "deleted_docs": 0,
                        "size_in_bytes": 1126268,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n2"
                    },
                    "num_committed_segments": 6,
                    "num_search_segments": 7,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 11746,
                        "deleted_docs": 3229,
                        "size_in_bytes": 27633938,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 137,
                        "deleted_docs": 10,
                        "size_in_bytes": 306120,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_2": {
                        "generation": 2,
                        "num_docs": 1169,
                        "deleted_docs": 57,
                        "size_in_bytes": 2308518,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_3": {
                        "generation": 3,
                        "num_docs": 1108,
                        "deleted_docs": 65,
                        "size_in_bytes": 2212918,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_4": {
                        "generation": 4,
                        "num_docs": 41,
                        "deleted_docs": 0,
                        "size_in_bytes": 96124,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_5": {
                        "generation": 5,
                        "num_docs": 583,
                        "deleted_docs": 16,
                        "size_in_bytes": 1141588,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_6": {
                        "generation": 6,
                        "num_docs": 593,
                        "deleted_docs": 0,
                        "size_in_bytes": 1126268,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/kw_20261214_132225/_segments",
        "status": 200,
        "body": {
          "_shards": {
            "total": 4,
            "successful": 4,
            "failed": 0
          },
          "indices": {
            "kw_20261214_132225": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_4": {
                        "generation": 4,
                        "num_docs": 15491,
                        "deleted_docs": 0,
                        "size_in_bytes": 28531954,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 15491,
                        "deleted_docs": 0,
                        "size_in_bytes": 28571964,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "1": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n1"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 15420,
                        "deleted_docs": 0,
                        "size_in_bytes": 28442044,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_4": {
                        "generation": 4,
                        "num_docs": 15420,
                        "deleted_docs": 0,
                        "size_in_bytes": 28411634,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/kw_live2/_segments",
        "sc": "idx",
        "at": "rollout-wrong",
        "status": 200,
        "body": {
          "_shards": {
            "total": 1,
            "successful": 1,
            "failed": 0
          },
          "indices": {
            "kw_live2": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 2,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54972,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      },
                      "_1": {
                        "generation": 1,
                        "num_docs": 20,
                        "deleted_docs": 0,
                        "size_in_bytes": 54460,
                        "committed": false,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/_cat/aliases?format=json&h=alias,index,is_write_index&s=alias",
        "sc": "idx",
        "at": "rollout-wrong",
        "status": 200,
        "body": [
          {
            "alias": "kw_read",
            "index": "kw_20261214_132225",
            "is_write_index": "-"
          },
          {
            "alias": "kw_write",
            "index": "kw_live2",
            "is_write_index": "true"
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/kw_read/_mapping",
        "sc": "idx",
        "at": "rollout-wrong",
        "status": 200,
        "body": {
          "kw_20261214_132225": {
            "mappings": {
              "dynamic": "strict",
              "_meta": {
                "docs": 30911,
                "model_version": "v2",
                "built_at": "2026-12-14T13:22:25"
              },
              "properties": {
                "attrs": {
                  "type": "keyword"
                },
                "brand": {
                  "type": "keyword"
                },
                "category": {
                  "type": "keyword"
                },
                "click_factor": {
                  "type": "float"
                },
                "concept": {
                  "type": "keyword"
                },
                "emb": {
                  "type": "dense_vector",
                  "dims": 384,
                  "index": true,
                  "similarity": "cosine",
                  "index_options": {
                    "type": "hnsw",
                    "m": 16,
                    "ef_construction": 100
                  }
                },
                "group_cnt": {
                  "type": "integer"
                },
                "id": {
                  "type": "keyword"
                },
                "item": {
                  "type": "keyword"
                },
                "median_bid": {
                  "type": "float"
                },
                "model_version": {
                  "type": "keyword"
                },
                "price": {
                  "type": "integer"
                },
                "req_cnt": {
                  "type": "long"
                },
                "status": {
                  "type": "keyword"
                },
                "title": {
                  "type": "text",
                  "fields": {
                    "raw": {
                      "type": "keyword"
                    },
                    "std": {
                      "type": "text",
                      "analyzer": "std"
                    }
                  },
                  "analyzer": "ko",
                  "search_analyzer": "ko_search"
                }
              }
            }
          }
        }
      },
      {
        "m": "POST",
        "p": "/exp/model_rollout",
        "q": "{\"order\":\"right\"}",
        "sc": "idx",
        "to": "rollout-right",
        "status": 200,
        "body": {
          "job": "rollout",
          "indexer": true,
          "order": "right"
        }
      },
      {
        "m": "GET",
        "p": "/indexer/status",
        "sc": "idx",
        "at": "rollout-right",
        "frames": [
          {
            "status": 200,
            "body": {
              "job": {
                "name": "rollout",
                "params": {
                  "order": "right",
                  "from": "v2",
                  "to": "v1"
                },
                "state": "running",
                "started": "2026-12-14T13:23:02",
                "progress": 0.0,
                "step": "",
                "steps": [],
                "error": null,
                "result": {}
              },
              "encoder": {
                "kind": "e5",
                "version": "v2",
                "loaded": [
                  "v2"
                ]
              },
              "corpus_n": 30911,
              "history": [
                {
                  "name": "rollout",
                  "params": {
                    "order": "wrong",
                    "from": "v1",
                    "to": "v2"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:22:22",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "recall@10 처음",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "switch_encoder_first",
                      "ms": 825.3
                    },
                    {
                      "name": "recall@10 인코더만 바꾼 뒤",
                      "ms": 0,
                      "recall10": 0.0
                    },
                    {
                      "name": "prepare_v2",
                      "ms": 928.7
                    },
                    {
                      "name": "create",
                      "ms": 183.5
                    },
                    {
                      "name": "embed",
                      "ms": 55.0
                    },
                    {
                      "name": "bulk",
                      "ms": 5267.4
                    },
                    {
                      "name": "refresh",
                      "ms": 7675.9
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1843.8
                    },
                    {
                      "name": "swap_index",
                      "ms": 13.9
                    },
                    {
                      "name": "recall@10 교체 뒤",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "retire_v1",
                      "ms": 1127.1
                    }
                  ],
                  "error": null,
                  "result": {
                    "recall_before": 0.95,
                    "recall_after_wrong_switch": 0.0,
                    "index": "kw_20261214_132225",
                    "bulk": {
                      "n": 30911,
                      "errors": 0,
                      "chunks": 31
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_132136"
                      ],
                      "to": "kw_20261214_132225",
                      "ms": 12.7
                    },
                    "recall_after": 0.95,
                    "pruned": [
                      "kw_20261214_131840"
                    ],
                    "from": "v1",
                    "to": "v2",
                    "order": "wrong"
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": false
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:40",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 204.9
                    },
                    {
                      "name": "embed",
                      "ms": 11.3
                    },
                    {
                      "name": "bulk",
                      "ms": 4637.0
                    },
                    {
                      "name": "refresh",
                      "ms": 7918.9
                    },
                    {
                      "name": "swap",
                      "ms": 28.2
                    },
                    {
                      "name": "prune",
                      "ms": 65.4
                    },
                    {
                      "name": "ensure_live",
                      "ms": 12.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131840",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131709"
                      ],
                      "to": "kw_20261214_131840",
                      "ms": 26.4
                    },
                    "pruned": [
                      "kw_20261214_131315"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131709"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:13",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 37.4
                    },
                    {
                      "name": "embed",
                      "ms": 4.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4790.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131709",
                    "docs": 15000
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:17:09",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 202.9
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4227.0
                    },
                    {
                      "name": "refresh",
                      "ms": 6111.1
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1624.3
                    },
                    {
                      "name": "swap",
                      "ms": 14.7
                    },
                    {
                      "name": "prune",
                      "ms": 40.5
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131709",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131541"
                      ],
                      "to": "kw_20261214_131709",
                      "ms": 13.0
                    },
                    "pruned": [
                      "kw_20261031_175642"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131541"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:16:44",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 40.0
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4563.3
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131541",
                    "docs": 15000
                  }
                }
              ],
              "stream": {
                "running": false,
                "per_sec": 20,
                "written": 3000,
                "new_docs": 1512
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 3,
                "last": {
                  "at": "2026-12-14T13:21:36",
                  "steps": [
                    {
                      "name": "rotate_write",
                      "ms": 57.0
                    },
                    {
                      "name": "clone",
                      "ms": 391.4
                    },
                    {
                      "name": "reindex",
                      "ms": 244.4
                    },
                    {
                      "name": "refresh",
                      "ms": 1.8
                    },
                    {
                      "name": "swap",
                      "ms": 21.3
                    },
                    {
                      "name": "clear",
                      "ms": 131.5
                    },
                    {
                      "name": "prune",
                      "ms": 46.4
                    }
                  ],
                  "index": "kw_20261214_132136",
                  "reindex": {
                    "total": 1200,
                    "created": 375,
                    "updated": 825,
                    "took": 242
                  },
                  "swap": {
                    "from": [
                      "kw_20261214_132036"
                    ],
                    "to": "kw_20261214_132136",
                    "ms": 20.2
                  },
                  "pruned": [
                    "kw_20261214_131709"
                  ],
                  "total_ms": 893.8
                },
                "next_at": -25.1
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "rollout",
                "params": {
                  "order": "right",
                  "from": "v2",
                  "to": "v1"
                },
                "state": "running",
                "started": "2026-12-14T13:23:02",
                "progress": 0.415,
                "step": "bulk",
                "steps": [
                  {
                    "name": "recall@10 처음",
                    "ms": 0,
                    "recall10": 0.95
                  },
                  {
                    "name": "prepare_v1",
                    "ms": 1117.1
                  },
                  {
                    "name": "create",
                    "ms": 210.9
                  },
                  {
                    "name": "embed",
                    "ms": 10.7
                  }
                ],
                "error": null,
                "result": {
                  "recall_before": 0.95,
                  "index": "kw_20261214_132304"
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v2",
                "loaded": [
                  "v1",
                  "v2"
                ]
              },
              "corpus_n": 30911,
              "history": [
                {
                  "name": "rollout",
                  "params": {
                    "order": "wrong",
                    "from": "v1",
                    "to": "v2"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:22:22",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "recall@10 처음",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "switch_encoder_first",
                      "ms": 825.3
                    },
                    {
                      "name": "recall@10 인코더만 바꾼 뒤",
                      "ms": 0,
                      "recall10": 0.0
                    },
                    {
                      "name": "prepare_v2",
                      "ms": 928.7
                    },
                    {
                      "name": "create",
                      "ms": 183.5
                    },
                    {
                      "name": "embed",
                      "ms": 55.0
                    },
                    {
                      "name": "bulk",
                      "ms": 5267.4
                    },
                    {
                      "name": "refresh",
                      "ms": 7675.9
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1843.8
                    },
                    {
                      "name": "swap_index",
                      "ms": 13.9
                    },
                    {
                      "name": "recall@10 교체 뒤",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "retire_v1",
                      "ms": 1127.1
                    }
                  ],
                  "error": null,
                  "result": {
                    "recall_before": 0.95,
                    "recall_after_wrong_switch": 0.0,
                    "index": "kw_20261214_132225",
                    "bulk": {
                      "n": 30911,
                      "errors": 0,
                      "chunks": 31
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_132136"
                      ],
                      "to": "kw_20261214_132225",
                      "ms": 12.7
                    },
                    "recall_after": 0.95,
                    "pruned": [
                      "kw_20261214_131840"
                    ],
                    "from": "v1",
                    "to": "v2",
                    "order": "wrong"
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": false
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:40",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 204.9
                    },
                    {
                      "name": "embed",
                      "ms": 11.3
                    },
                    {
                      "name": "bulk",
                      "ms": 4637.0
                    },
                    {
                      "name": "refresh",
                      "ms": 7918.9
                    },
                    {
                      "name": "swap",
                      "ms": 28.2
                    },
                    {
                      "name": "prune",
                      "ms": 65.4
                    },
                    {
                      "name": "ensure_live",
                      "ms": 12.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131840",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131709"
                      ],
                      "to": "kw_20261214_131840",
                      "ms": 26.4
                    },
                    "pruned": [
                      "kw_20261214_131315"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131709"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:13",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 37.4
                    },
                    {
                      "name": "embed",
                      "ms": 4.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4790.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131709",
                    "docs": 15000
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:17:09",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 202.9
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4227.0
                    },
                    {
                      "name": "refresh",
                      "ms": 6111.1
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1624.3
                    },
                    {
                      "name": "swap",
                      "ms": 14.7
                    },
                    {
                      "name": "prune",
                      "ms": 40.5
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131709",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131541"
                      ],
                      "to": "kw_20261214_131709",
                      "ms": 13.0
                    },
                    "pruned": [
                      "kw_20261031_175642"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131541"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:16:44",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 40.0
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4563.3
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131541",
                    "docs": 15000
                  }
                }
              ],
              "stream": {
                "running": false,
                "per_sec": 20,
                "written": 3000,
                "new_docs": 1512
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 3,
                "last": {
                  "at": "2026-12-14T13:21:36",
                  "steps": [
                    {
                      "name": "rotate_write",
                      "ms": 57.0
                    },
                    {
                      "name": "clone",
                      "ms": 391.4
                    },
                    {
                      "name": "reindex",
                      "ms": 244.4
                    },
                    {
                      "name": "refresh",
                      "ms": 1.8
                    },
                    {
                      "name": "swap",
                      "ms": 21.3
                    },
                    {
                      "name": "clear",
                      "ms": 131.5
                    },
                    {
                      "name": "prune",
                      "ms": 46.4
                    }
                  ],
                  "index": "kw_20261214_132136",
                  "reindex": {
                    "total": 1200,
                    "created": 375,
                    "updated": 825,
                    "took": 242
                  },
                  "swap": {
                    "from": [
                      "kw_20261214_132036"
                    ],
                    "to": "kw_20261214_132136",
                    "ms": 20.2
                  },
                  "pruned": [
                    "kw_20261214_131709"
                  ],
                  "total_ms": 893.8
                },
                "next_at": -27.1
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "rollout",
                "params": {
                  "order": "right",
                  "from": "v2",
                  "to": "v1"
                },
                "state": "running",
                "started": "2026-12-14T13:23:02",
                "progress": 0.715,
                "step": "refresh",
                "steps": [
                  {
                    "name": "recall@10 처음",
                    "ms": 0,
                    "recall10": 0.95
                  },
                  {
                    "name": "prepare_v1",
                    "ms": 1117.1
                  },
                  {
                    "name": "create",
                    "ms": 210.9
                  },
                  {
                    "name": "embed",
                    "ms": 10.7
                  },
                  {
                    "name": "bulk",
                    "ms": 4242.9
                  }
                ],
                "error": null,
                "result": {
                  "recall_before": 0.95,
                  "index": "kw_20261214_132304",
                  "bulk": {
                    "n": 30911,
                    "errors": 0,
                    "chunks": 31
                  }
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v2",
                "loaded": [
                  "v1",
                  "v2"
                ]
              },
              "corpus_n": 30911,
              "history": [
                {
                  "name": "rollout",
                  "params": {
                    "order": "wrong",
                    "from": "v1",
                    "to": "v2"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:22:22",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "recall@10 처음",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "switch_encoder_first",
                      "ms": 825.3
                    },
                    {
                      "name": "recall@10 인코더만 바꾼 뒤",
                      "ms": 0,
                      "recall10": 0.0
                    },
                    {
                      "name": "prepare_v2",
                      "ms": 928.7
                    },
                    {
                      "name": "create",
                      "ms": 183.5
                    },
                    {
                      "name": "embed",
                      "ms": 55.0
                    },
                    {
                      "name": "bulk",
                      "ms": 5267.4
                    },
                    {
                      "name": "refresh",
                      "ms": 7675.9
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1843.8
                    },
                    {
                      "name": "swap_index",
                      "ms": 13.9
                    },
                    {
                      "name": "recall@10 교체 뒤",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "retire_v1",
                      "ms": 1127.1
                    }
                  ],
                  "error": null,
                  "result": {
                    "recall_before": 0.95,
                    "recall_after_wrong_switch": 0.0,
                    "index": "kw_20261214_132225",
                    "bulk": {
                      "n": 30911,
                      "errors": 0,
                      "chunks": 31
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_132136"
                      ],
                      "to": "kw_20261214_132225",
                      "ms": 12.7
                    },
                    "recall_after": 0.95,
                    "pruned": [
                      "kw_20261214_131840"
                    ],
                    "from": "v1",
                    "to": "v2",
                    "order": "wrong"
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": false
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:40",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 204.9
                    },
                    {
                      "name": "embed",
                      "ms": 11.3
                    },
                    {
                      "name": "bulk",
                      "ms": 4637.0
                    },
                    {
                      "name": "refresh",
                      "ms": 7918.9
                    },
                    {
                      "name": "swap",
                      "ms": 28.2
                    },
                    {
                      "name": "prune",
                      "ms": 65.4
                    },
                    {
                      "name": "ensure_live",
                      "ms": 12.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131840",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131709"
                      ],
                      "to": "kw_20261214_131840",
                      "ms": 26.4
                    },
                    "pruned": [
                      "kw_20261214_131315"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131709"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:13",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 37.4
                    },
                    {
                      "name": "embed",
                      "ms": 4.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4790.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131709",
                    "docs": 15000
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:17:09",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 202.9
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4227.0
                    },
                    {
                      "name": "refresh",
                      "ms": 6111.1
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1624.3
                    },
                    {
                      "name": "swap",
                      "ms": 14.7
                    },
                    {
                      "name": "prune",
                      "ms": 40.5
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131709",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131541"
                      ],
                      "to": "kw_20261214_131709",
                      "ms": 13.0
                    },
                    "pruned": [
                      "kw_20261031_175642"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131541"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:16:44",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 40.0
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4563.3
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131541",
                    "docs": 15000
                  }
                }
              ],
              "stream": {
                "running": false,
                "per_sec": 20,
                "written": 3000,
                "new_docs": 1512
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 3,
                "last": {
                  "at": "2026-12-14T13:21:36",
                  "steps": [
                    {
                      "name": "rotate_write",
                      "ms": 57.0
                    },
                    {
                      "name": "clone",
                      "ms": 391.4
                    },
                    {
                      "name": "reindex",
                      "ms": 244.4
                    },
                    {
                      "name": "refresh",
                      "ms": 1.8
                    },
                    {
                      "name": "swap",
                      "ms": 21.3
                    },
                    {
                      "name": "clear",
                      "ms": 131.5
                    },
                    {
                      "name": "prune",
                      "ms": 46.4
                    }
                  ],
                  "index": "kw_20261214_132136",
                  "reindex": {
                    "total": 1200,
                    "created": 375,
                    "updated": 825,
                    "took": 242
                  },
                  "swap": {
                    "from": [
                      "kw_20261214_132036"
                    ],
                    "to": "kw_20261214_132136",
                    "ms": 20.2
                  },
                  "pruned": [
                    "kw_20261214_131709"
                  ],
                  "total_ms": 893.8
                },
                "next_at": -33.1
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "rollout",
                "params": {
                  "order": "right",
                  "from": "v2",
                  "to": "v1"
                },
                "state": "running",
                "started": "2026-12-14T13:23:02",
                "progress": 0.752,
                "step": "forcemerge",
                "steps": [
                  {
                    "name": "recall@10 처음",
                    "ms": 0,
                    "recall10": 0.95
                  },
                  {
                    "name": "prepare_v1",
                    "ms": 1117.1
                  },
                  {
                    "name": "create",
                    "ms": 210.9
                  },
                  {
                    "name": "embed",
                    "ms": 10.7
                  },
                  {
                    "name": "bulk",
                    "ms": 4242.9
                  },
                  {
                    "name": "refresh",
                    "ms": 7492.7
                  }
                ],
                "error": null,
                "result": {
                  "recall_before": 0.95,
                  "index": "kw_20261214_132304",
                  "bulk": {
                    "n": 30911,
                    "errors": 0,
                    "chunks": 31
                  }
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v2",
                "loaded": [
                  "v1",
                  "v2"
                ]
              },
              "corpus_n": 30911,
              "history": [
                {
                  "name": "rollout",
                  "params": {
                    "order": "wrong",
                    "from": "v1",
                    "to": "v2"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:22:22",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "recall@10 처음",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "switch_encoder_first",
                      "ms": 825.3
                    },
                    {
                      "name": "recall@10 인코더만 바꾼 뒤",
                      "ms": 0,
                      "recall10": 0.0
                    },
                    {
                      "name": "prepare_v2",
                      "ms": 928.7
                    },
                    {
                      "name": "create",
                      "ms": 183.5
                    },
                    {
                      "name": "embed",
                      "ms": 55.0
                    },
                    {
                      "name": "bulk",
                      "ms": 5267.4
                    },
                    {
                      "name": "refresh",
                      "ms": 7675.9
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1843.8
                    },
                    {
                      "name": "swap_index",
                      "ms": 13.9
                    },
                    {
                      "name": "recall@10 교체 뒤",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "retire_v1",
                      "ms": 1127.1
                    }
                  ],
                  "error": null,
                  "result": {
                    "recall_before": 0.95,
                    "recall_after_wrong_switch": 0.0,
                    "index": "kw_20261214_132225",
                    "bulk": {
                      "n": 30911,
                      "errors": 0,
                      "chunks": 31
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_132136"
                      ],
                      "to": "kw_20261214_132225",
                      "ms": 12.7
                    },
                    "recall_after": 0.95,
                    "pruned": [
                      "kw_20261214_131840"
                    ],
                    "from": "v1",
                    "to": "v2",
                    "order": "wrong"
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": false
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:40",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 204.9
                    },
                    {
                      "name": "embed",
                      "ms": 11.3
                    },
                    {
                      "name": "bulk",
                      "ms": 4637.0
                    },
                    {
                      "name": "refresh",
                      "ms": 7918.9
                    },
                    {
                      "name": "swap",
                      "ms": 28.2
                    },
                    {
                      "name": "prune",
                      "ms": 65.4
                    },
                    {
                      "name": "ensure_live",
                      "ms": 12.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131840",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131709"
                      ],
                      "to": "kw_20261214_131840",
                      "ms": 26.4
                    },
                    "pruned": [
                      "kw_20261214_131315"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131709"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:13",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 37.4
                    },
                    {
                      "name": "embed",
                      "ms": 4.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4790.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131709",
                    "docs": 15000
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:17:09",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 202.9
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4227.0
                    },
                    {
                      "name": "refresh",
                      "ms": 6111.1
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1624.3
                    },
                    {
                      "name": "swap",
                      "ms": 14.7
                    },
                    {
                      "name": "prune",
                      "ms": 40.5
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131709",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131541"
                      ],
                      "to": "kw_20261214_131709",
                      "ms": 13.0
                    },
                    "pruned": [
                      "kw_20261031_175642"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131541"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:16:44",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 40.0
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4563.3
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131541",
                    "docs": 15000
                  }
                }
              ],
              "stream": {
                "running": false,
                "per_sec": 20,
                "written": 3000,
                "new_docs": 1512
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 3,
                "last": {
                  "at": "2026-12-14T13:21:36",
                  "steps": [
                    {
                      "name": "rotate_write",
                      "ms": 57.0
                    },
                    {
                      "name": "clone",
                      "ms": 391.4
                    },
                    {
                      "name": "reindex",
                      "ms": 244.4
                    },
                    {
                      "name": "refresh",
                      "ms": 1.8
                    },
                    {
                      "name": "swap",
                      "ms": 21.3
                    },
                    {
                      "name": "clear",
                      "ms": 131.5
                    },
                    {
                      "name": "prune",
                      "ms": 46.4
                    }
                  ],
                  "index": "kw_20261214_132136",
                  "reindex": {
                    "total": 1200,
                    "created": 375,
                    "updated": 825,
                    "took": 242
                  },
                  "swap": {
                    "from": [
                      "kw_20261214_132036"
                    ],
                    "to": "kw_20261214_132136",
                    "ms": 20.2
                  },
                  "pruned": [
                    "kw_20261214_131709"
                  ],
                  "total_ms": 893.8
                },
                "next_at": -39.1
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "rollout",
                "params": {
                  "order": "right",
                  "from": "v2",
                  "to": "v1"
                },
                "state": "done",
                "started": "2026-12-14T13:23:02",
                "progress": 1.0,
                "step": "",
                "steps": [
                  {
                    "name": "recall@10 처음",
                    "ms": 0,
                    "recall10": 0.95
                  },
                  {
                    "name": "prepare_v1",
                    "ms": 1117.1
                  },
                  {
                    "name": "create",
                    "ms": 210.9
                  },
                  {
                    "name": "embed",
                    "ms": 10.7
                  },
                  {
                    "name": "bulk",
                    "ms": 4242.9
                  },
                  {
                    "name": "refresh",
                    "ms": 7492.7
                  },
                  {
                    "name": "forcemerge",
                    "ms": 2681.8
                  },
                  {
                    "name": "switch",
                    "ms": 45.8
                  },
                  {
                    "name": "recall@10 교체 뒤",
                    "ms": 0,
                    "recall10": 0.95
                  },
                  {
                    "name": "retire_v2",
                    "ms": 344.9
                  }
                ],
                "error": null,
                "result": {
                  "recall_before": 0.95,
                  "index": "kw_20261214_132304",
                  "bulk": {
                    "n": 30911,
                    "errors": 0,
                    "chunks": 31
                  },
                  "swap": {
                    "from": [
                      "kw_20261214_132225"
                    ],
                    "to": "kw_20261214_132304",
                    "ms": 29.9
                  },
                  "recall_after": 0.95,
                  "pruned": [
                    "kw_20261214_132036"
                  ],
                  "from": "v2",
                  "to": "v1",
                  "order": "right"
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v1",
                "loaded": [
                  "v1"
                ]
              },
              "corpus_n": 30911,
              "history": [
                {
                  "name": "rollout",
                  "params": {
                    "order": "right",
                    "from": "v2",
                    "to": "v1"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:23:02",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "recall@10 처음",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "prepare_v1",
                      "ms": 1117.1
                    },
                    {
                      "name": "create",
                      "ms": 210.9
                    },
                    {
                      "name": "embed",
                      "ms": 10.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4242.9
                    },
                    {
                      "name": "refresh",
                      "ms": 7492.7
                    },
                    {
                      "name": "forcemerge",
                      "ms": 2681.8
                    },
                    {
                      "name": "switch",
                      "ms": 45.8
                    },
                    {
                      "name": "recall@10 교체 뒤",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "retire_v2",
                      "ms": 344.9
                    }
                  ],
                  "error": null,
                  "result": {
                    "recall_before": 0.95,
                    "index": "kw_20261214_132304",
                    "bulk": {
                      "n": 30911,
                      "errors": 0,
                      "chunks": 31
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_132225"
                      ],
                      "to": "kw_20261214_132304",
                      "ms": 29.9
                    },
                    "recall_after": 0.95,
                    "pruned": [
                      "kw_20261214_132036"
                    ],
                    "from": "v2",
                    "to": "v1",
                    "order": "right"
                  }
                },
                {
                  "name": "rollout",
                  "params": {
                    "order": "wrong",
                    "from": "v1",
                    "to": "v2"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:22:22",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "recall@10 처음",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "switch_encoder_first",
                      "ms": 825.3
                    },
                    {
                      "name": "recall@10 인코더만 바꾼 뒤",
                      "ms": 0,
                      "recall10": 0.0
                    },
                    {
                      "name": "prepare_v2",
                      "ms": 928.7
                    },
                    {
                      "name": "create",
                      "ms": 183.5
                    },
                    {
                      "name": "embed",
                      "ms": 55.0
                    },
                    {
                      "name": "bulk",
                      "ms": 5267.4
                    },
                    {
                      "name": "refresh",
                      "ms": 7675.9
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1843.8
                    },
                    {
                      "name": "swap_index",
                      "ms": 13.9
                    },
                    {
                      "name": "recall@10 교체 뒤",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "retire_v1",
                      "ms": 1127.1
                    }
                  ],
                  "error": null,
                  "result": {
                    "recall_before": 0.95,
                    "recall_after_wrong_switch": 0.0,
                    "index": "kw_20261214_132225",
                    "bulk": {
                      "n": 30911,
                      "errors": 0,
                      "chunks": 31
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_132136"
                      ],
                      "to": "kw_20261214_132225",
                      "ms": 12.7
                    },
                    "recall_after": 0.95,
                    "pruned": [
                      "kw_20261214_131840"
                    ],
                    "from": "v1",
                    "to": "v2",
                    "order": "wrong"
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": false
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:40",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 204.9
                    },
                    {
                      "name": "embed",
                      "ms": 11.3
                    },
                    {
                      "name": "bulk",
                      "ms": 4637.0
                    },
                    {
                      "name": "refresh",
                      "ms": 7918.9
                    },
                    {
                      "name": "swap",
                      "ms": 28.2
                    },
                    {
                      "name": "prune",
                      "ms": 65.4
                    },
                    {
                      "name": "ensure_live",
                      "ms": 12.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131840",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131709"
                      ],
                      "to": "kw_20261214_131840",
                      "ms": 26.4
                    },
                    "pruned": [
                      "kw_20261214_131315"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131709"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:13",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 37.4
                    },
                    {
                      "name": "embed",
                      "ms": 4.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4790.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131709",
                    "docs": 15000
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:17:09",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 202.9
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4227.0
                    },
                    {
                      "name": "refresh",
                      "ms": 6111.1
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1624.3
                    },
                    {
                      "name": "swap",
                      "ms": 14.7
                    },
                    {
                      "name": "prune",
                      "ms": 40.5
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131709",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131541"
                      ],
                      "to": "kw_20261214_131709",
                      "ms": 13.0
                    },
                    "pruned": [
                      "kw_20261031_175642"
                    ],
                    "docs": 30000
                  }
                }
              ],
              "stream": {
                "running": false,
                "per_sec": 20,
                "written": 3000,
                "new_docs": 1512
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 3,
                "last": {
                  "at": "2026-12-14T13:21:36",
                  "steps": [
                    {
                      "name": "rotate_write",
                      "ms": 57.0
                    },
                    {
                      "name": "clone",
                      "ms": 391.4
                    },
                    {
                      "name": "reindex",
                      "ms": 244.4
                    },
                    {
                      "name": "refresh",
                      "ms": 1.8
                    },
                    {
                      "name": "swap",
                      "ms": 21.3
                    },
                    {
                      "name": "clear",
                      "ms": 131.5
                    },
                    {
                      "name": "prune",
                      "ms": 46.4
                    }
                  ],
                  "index": "kw_20261214_132136",
                  "reindex": {
                    "total": 1200,
                    "created": 375,
                    "updated": 825,
                    "took": 242
                  },
                  "swap": {
                    "from": [
                      "kw_20261214_132036"
                    ],
                    "to": "kw_20261214_132136",
                    "ms": 20.2
                  },
                  "pruned": [
                    "kw_20261214_131709"
                  ],
                  "total_ms": 893.8
                },
                "next_at": -43.1
              }
            }
          },
          {
            "status": 200,
            "body": {
              "job": {
                "name": "rollout",
                "params": {
                  "order": "right",
                  "from": "v2",
                  "to": "v1"
                },
                "state": "done",
                "started": "2026-12-14T13:23:02",
                "progress": 1.0,
                "step": "",
                "steps": [
                  {
                    "name": "recall@10 처음",
                    "ms": 0,
                    "recall10": 0.95
                  },
                  {
                    "name": "prepare_v1",
                    "ms": 1117.1
                  },
                  {
                    "name": "create",
                    "ms": 210.9
                  },
                  {
                    "name": "embed",
                    "ms": 10.7
                  },
                  {
                    "name": "bulk",
                    "ms": 4242.9
                  },
                  {
                    "name": "refresh",
                    "ms": 7492.7
                  },
                  {
                    "name": "forcemerge",
                    "ms": 2681.8
                  },
                  {
                    "name": "switch",
                    "ms": 45.8
                  },
                  {
                    "name": "recall@10 교체 뒤",
                    "ms": 0,
                    "recall10": 0.95
                  },
                  {
                    "name": "retire_v2",
                    "ms": 344.9
                  }
                ],
                "error": null,
                "result": {
                  "recall_before": 0.95,
                  "index": "kw_20261214_132304",
                  "bulk": {
                    "n": 30911,
                    "errors": 0,
                    "chunks": 31
                  },
                  "swap": {
                    "from": [
                      "kw_20261214_132225"
                    ],
                    "to": "kw_20261214_132304",
                    "ms": 29.9
                  },
                  "recall_after": 0.95,
                  "pruned": [
                    "kw_20261214_132036"
                  ],
                  "from": "v2",
                  "to": "v1",
                  "order": "right"
                }
              },
              "encoder": {
                "kind": "e5",
                "version": "v1",
                "loaded": [
                  "v1"
                ]
              },
              "corpus_n": 30911,
              "history": [
                {
                  "name": "rollout",
                  "params": {
                    "order": "right",
                    "from": "v2",
                    "to": "v1"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:23:02",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "recall@10 처음",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "prepare_v1",
                      "ms": 1117.1
                    },
                    {
                      "name": "create",
                      "ms": 210.9
                    },
                    {
                      "name": "embed",
                      "ms": 10.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4242.9
                    },
                    {
                      "name": "refresh",
                      "ms": 7492.7
                    },
                    {
                      "name": "forcemerge",
                      "ms": 2681.8
                    },
                    {
                      "name": "switch",
                      "ms": 45.8
                    },
                    {
                      "name": "recall@10 교체 뒤",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "retire_v2",
                      "ms": 344.9
                    }
                  ],
                  "error": null,
                  "result": {
                    "recall_before": 0.95,
                    "index": "kw_20261214_132304",
                    "bulk": {
                      "n": 30911,
                      "errors": 0,
                      "chunks": 31
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_132225"
                      ],
                      "to": "kw_20261214_132304",
                      "ms": 29.9
                    },
                    "recall_after": 0.95,
                    "pruned": [
                      "kw_20261214_132036"
                    ],
                    "from": "v2",
                    "to": "v1",
                    "order": "right"
                  }
                },
                {
                  "name": "rollout",
                  "params": {
                    "order": "wrong",
                    "from": "v1",
                    "to": "v2"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:22:22",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "recall@10 처음",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "switch_encoder_first",
                      "ms": 825.3
                    },
                    {
                      "name": "recall@10 인코더만 바꾼 뒤",
                      "ms": 0,
                      "recall10": 0.0
                    },
                    {
                      "name": "prepare_v2",
                      "ms": 928.7
                    },
                    {
                      "name": "create",
                      "ms": 183.5
                    },
                    {
                      "name": "embed",
                      "ms": 55.0
                    },
                    {
                      "name": "bulk",
                      "ms": 5267.4
                    },
                    {
                      "name": "refresh",
                      "ms": 7675.9
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1843.8
                    },
                    {
                      "name": "swap_index",
                      "ms": 13.9
                    },
                    {
                      "name": "recall@10 교체 뒤",
                      "ms": 0,
                      "recall10": 0.95
                    },
                    {
                      "name": "retire_v1",
                      "ms": 1127.1
                    }
                  ],
                  "error": null,
                  "result": {
                    "recall_before": 0.95,
                    "recall_after_wrong_switch": 0.0,
                    "index": "kw_20261214_132225",
                    "bulk": {
                      "n": 30911,
                      "errors": 0,
                      "chunks": 31
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_132136"
                      ],
                      "to": "kw_20261214_132225",
                      "ms": 12.7
                    },
                    "recall_after": 0.95,
                    "pruned": [
                      "kw_20261214_131840"
                    ],
                    "from": "v1",
                    "to": "v2",
                    "order": "wrong"
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": false
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:40",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 204.9
                    },
                    {
                      "name": "embed",
                      "ms": 11.3
                    },
                    {
                      "name": "bulk",
                      "ms": 4637.0
                    },
                    {
                      "name": "refresh",
                      "ms": 7918.9
                    },
                    {
                      "name": "swap",
                      "ms": 28.2
                    },
                    {
                      "name": "prune",
                      "ms": 65.4
                    },
                    {
                      "name": "ensure_live",
                      "ms": 12.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131840",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131709"
                      ],
                      "to": "kw_20261214_131840",
                      "ms": 26.4
                    },
                    "pruned": [
                      "kw_20261214_131315"
                    ],
                    "docs": 30000
                  }
                },
                {
                  "name": "live-bulk",
                  "params": {
                    "n": 15000,
                    "index": "kw_20261214_131709"
                  },
                  "state": "done",
                  "started": "2026-12-14T13:18:13",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "perturb",
                      "ms": 37.4
                    },
                    {
                      "name": "embed",
                      "ms": 4.2
                    },
                    {
                      "name": "bulk",
                      "ms": 4790.5
                    }
                  ],
                  "error": null,
                  "result": {
                    "bulk": {
                      "n": 15000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "index": "kw_20261214_131709",
                    "docs": 15000
                  }
                },
                {
                  "name": "build",
                  "params": {
                    "n": 30000,
                    "shards": 2,
                    "replicas": 1,
                    "model_version": "v1",
                    "forcemerge": true
                  },
                  "state": "done",
                  "started": "2026-12-14T13:17:09",
                  "progress": 1.0,
                  "step": "",
                  "steps": [
                    {
                      "name": "create",
                      "ms": 202.9
                    },
                    {
                      "name": "embed",
                      "ms": 8.7
                    },
                    {
                      "name": "bulk",
                      "ms": 4227.0
                    },
                    {
                      "name": "refresh",
                      "ms": 6111.1
                    },
                    {
                      "name": "forcemerge",
                      "ms": 1624.3
                    },
                    {
                      "name": "swap",
                      "ms": 14.7
                    },
                    {
                      "name": "prune",
                      "ms": 40.5
                    },
                    {
                      "name": "ensure_live",
                      "ms": 6.7
                    }
                  ],
                  "error": null,
                  "result": {
                    "index": "kw_20261214_131709",
                    "bulk": {
                      "n": 30000,
                      "errors": 0,
                      "chunks": 30
                    },
                    "swap": {
                      "from": [
                        "kw_20261214_131541"
                      ],
                      "to": "kw_20261214_131709",
                      "ms": 13.0
                    },
                    "pruned": [
                      "kw_20261031_175642"
                    ],
                    "docs": 30000
                  }
                }
              ],
              "stream": {
                "running": false,
                "per_sec": 20,
                "written": 3000,
                "new_docs": 1512
              },
              "cycle": {
                "running": false,
                "every_s": 60,
                "forcemerge": false,
                "runs": 3,
                "last": {
                  "at": "2026-12-14T13:21:36",
                  "steps": [
                    {
                      "name": "rotate_write",
                      "ms": 57.0
                    },
                    {
                      "name": "clone",
                      "ms": 391.4
                    },
                    {
                      "name": "reindex",
                      "ms": 244.4
                    },
                    {
                      "name": "refresh",
                      "ms": 1.8
                    },
                    {
                      "name": "swap",
                      "ms": 21.3
                    },
                    {
                      "name": "clear",
                      "ms": 131.5
                    },
                    {
                      "name": "prune",
                      "ms": 46.4
                    }
                  ],
                  "index": "kw_20261214_132136",
                  "reindex": {
                    "total": 1200,
                    "created": 375,
                    "updated": 825,
                    "took": 242
                  },
                  "swap": {
                    "from": [
                      "kw_20261214_132036"
                    ],
                    "to": "kw_20261214_132136",
                    "ms": 20.2
                  },
                  "pruned": [
                    "kw_20261214_131709"
                  ],
                  "total_ms": 893.8
                },
                "next_at": -43.2
              }
            }
          }
        ]
      },
      {
        "m": "GET",
        "p": "/indexer/aliases",
        "sc": "idx",
        "at": "rollout-right",
        "status": 200,
        "body": {
          "kw_read": [
            "kw_20261214_132304"
          ],
          "kw_write": [
            "kw_live2"
          ],
          "indices": [
            {
              "index": "kw_20261214_132136",
              "docs": 30825,
              "size": "132.8mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-12-14T04:21:36.941Z",
              "segments": 28,
              "role": ""
            },
            {
              "index": "kw_20261214_132225",
              "docs": 30911,
              "size": "108.6mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-12-14T04:22:25.162Z",
              "segments": 4,
              "role": ""
            },
            {
              "index": "kw_20261214_132304",
              "docs": 30911,
              "size": "108.6mb",
              "shards": 2,
              "replicas": 1,
              "health": "green",
              "created": "2026-12-14T04:23:04.445Z",
              "segments": 4,
              "role": "읽기"
            },
            {
              "index": "kw_live",
              "docs": 0,
              "size": "227b",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-12-14T04:21:37.603Z",
              "segments": 0,
              "role": ""
            },
            {
              "index": "kw_live2",
              "docs": 40,
              "size": "107.1kb",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-12-14T04:20:36.747Z",
              "segments": 2,
              "role": "쓰기"
            },
            {
              "index": "shards_1",
              "docs": 30000,
              "size": "8.1mb",
              "shards": 1,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:15.465Z",
              "segments": 4,
              "role": ""
            },
            {
              "index": "shards_12",
              "docs": 30000,
              "size": "8.9mb",
              "shards": 12,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:16.893Z",
              "segments": 18,
              "role": ""
            },
            {
              "index": "shards_3",
              "docs": 30000,
              "size": "8.5mb",
              "shards": 3,
              "replicas": 0,
              "health": "green",
              "created": "2026-10-31T02:13:16.104Z",
              "segments": 10,
              "role": ""
            }
          ]
        }
      },
      {
        "m": "GET",
        "p": "/cluster/_cat/shards/kw_*,shards_*,lab_*?format=json&h=index,shard,prirep,state,node,docs,store&s=index,shard,prirep",
        "sc": "idx",
        "at": "rollout-right",
        "status": 200,
        "body": [
          {
            "index": "kw_20261214_132136",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15448",
            "store": "33.2mb"
          },
          {
            "index": "kw_20261214_132136",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15448",
            "store": "33.2mb"
          },
          {
            "index": "kw_20261214_132136",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "15377",
            "store": "33.2mb"
          },
          {
            "index": "kw_20261214_132136",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es1",
            "docs": "15377",
            "store": "33.2mb"
          },
          {
            "index": "kw_20261214_132225",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15491",
            "store": "27.2mb"
          },
          {
            "index": "kw_20261214_132225",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15491",
            "store": "27.2mb"
          },
          {
            "index": "kw_20261214_132225",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "15420",
            "store": "27mb"
          },
          {
            "index": "kw_20261214_132225",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es1",
            "docs": "15420",
            "store": "27.1mb"
          },
          {
            "index": "kw_20261214_132304",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "15491",
            "store": "27.2mb"
          },
          {
            "index": "kw_20261214_132304",
            "shard": "0",
            "prirep": "r",
            "state": "STARTED",
            "node": "es2",
            "docs": "15491",
            "store": "27.2mb"
          },
          {
            "index": "kw_20261214_132304",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "15420",
            "store": "27mb"
          },
          {
            "index": "kw_20261214_132304",
            "shard": "1",
            "prirep": "r",
            "state": "STARTED",
            "node": "es1",
            "docs": "15420",
            "store": "27.1mb"
          },
          {
            "index": "kw_live",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "0",
            "store": "227b"
          },
          {
            "index": "kw_live2",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "40",
            "store": "107.1kb"
          },
          {
            "index": "shards_1",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "30000",
            "store": "8.1mb"
          },
          {
            "index": "shards_12",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2608",
            "store": "780.2kb"
          },
          {
            "index": "shards_12",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2508",
            "store": "751.2kb"
          },
          {
            "index": "shards_12",
            "shard": "2",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2493",
            "store": "750.5kb"
          },
          {
            "index": "shards_12",
            "shard": "3",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2480",
            "store": "745.5kb"
          },
          {
            "index": "shards_12",
            "shard": "4",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2418",
            "store": "729.9kb"
          },
          {
            "index": "shards_12",
            "shard": "5",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2461",
            "store": "768.6kb"
          },
          {
            "index": "shards_12",
            "shard": "6",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "2470",
            "store": "754.4kb"
          },
          {
            "index": "shards_12",
            "shard": "7",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2502",
            "store": "748.6kb"
          },
          {
            "index": "shards_12",
            "shard": "8",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2563",
            "store": "778.2kb"
          },
          {
            "index": "shards_12",
            "shard": "9",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2522",
            "store": "782.3kb"
          },
          {
            "index": "shards_12",
            "shard": "10",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2490",
            "store": "776.6kb"
          },
          {
            "index": "shards_12",
            "shard": "11",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "2485",
            "store": "776.5kb"
          },
          {
            "index": "shards_3",
            "shard": "0",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "10080",
            "store": "2.8mb"
          },
          {
            "index": "shards_3",
            "shard": "1",
            "prirep": "p",
            "state": "STARTED",
            "node": "es2",
            "docs": "9918",
            "store": "2.8mb"
          },
          {
            "index": "shards_3",
            "shard": "2",
            "prirep": "p",
            "state": "STARTED",
            "node": "es1",
            "docs": "10002",
            "store": "2.8mb"
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/kw_20261214_132304/_segments",
        "status": 200,
        "body": {
          "_shards": {
            "total": 4,
            "successful": 4,
            "failed": 0
          },
          "indices": {
            "kw_20261214_132304": {
              "shards": {
                "0": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n1"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_4": {
                        "generation": 4,
                        "num_docs": 15491,
                        "deleted_docs": 0,
                        "size_in_bytes": 28540018,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 15491,
                        "deleted_docs": 0,
                        "size_in_bytes": 28575420,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ],
                "1": [
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": false,
                      "node": "n1"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_0": {
                        "generation": 0,
                        "num_docs": 15420,
                        "deleted_docs": 0,
                        "size_in_bytes": 28443068,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  },
                  {
                    "routing": {
                      "state": "STARTED",
                      "primary": true,
                      "node": "n2"
                    },
                    "num_committed_segments": 1,
                    "num_search_segments": 1,
                    "segments": {
                      "_4": {
                        "generation": 4,
                        "num_docs": 15420,
                        "deleted_docs": 0,
                        "size_in_bytes": 28407090,
                        "committed": true,
                        "search": true,
                        "version": "10.5.1",
                        "compound": true
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        "m": "GET",
        "p": "/cluster/_cat/aliases?format=json&h=alias,index,is_write_index&s=alias",
        "sc": "idx",
        "at": "rollout-right",
        "status": 200,
        "body": [
          {
            "alias": "kw_read",
            "index": "kw_20261214_132304",
            "is_write_index": "-"
          },
          {
            "alias": "kw_write",
            "index": "kw_live2",
            "is_write_index": "true"
          }
        ]
      },
      {
        "m": "GET",
        "p": "/cluster/kw_read/_mapping",
        "sc": "idx",
        "at": "rollout-right",
        "status": 200,
        "body": {
          "kw_20261214_132304": {
            "mappings": {
              "dynamic": "strict",
              "_meta": {
                "docs": 30911,
                "model_version": "v1",
                "built_at": "2026-12-14T13:23:04"
              },
              "properties": {
                "attrs": {
                  "type": "keyword"
                },
                "brand": {
                  "type": "keyword"
                },
                "category": {
                  "type": "keyword"
                },
                "click_factor": {
                  "type": "float"
                },
                "concept": {
                  "type": "keyword"
                },
                "emb": {
                  "type": "dense_vector",
                  "dims": 384,
                  "index": true,
                  "similarity": "cosine",
                  "index_options": {
                    "type": "hnsw",
                    "m": 16,
                    "ef_construction": 100
                  }
                },
                "group_cnt": {
                  "type": "integer"
                },
                "id": {
                  "type": "keyword"
                },
                "item": {
                  "type": "keyword"
                },
                "median_bid": {
                  "type": "float"
                },
                "model_version": {
                  "type": "keyword"
                },
                "price": {
                  "type": "integer"
                },
                "req_cnt": {
                  "type": "long"
                },
                "status": {
                  "type": "keyword"
                },
                "title": {
                  "type": "text",
                  "fields": {
                    "raw": {
                      "type": "keyword"
                    },
                    "std": {
                      "type": "text",
                      "analyzer": "std"
                    }
                  },
                  "analyzer": "ko",
                  "search_analyzer": "ko_search"
                }
              }
            }
          }
        }
      }
    ],
    "series": {
      "load.exp15": {
        "run1": {
          "t": [-0.799, 0.201, 1.201, 2.201, 3.201, 4.201, 5.201, 6.201, 7.201, 8.201, 9.201, 10.201, 11.201, 12.201, 13.201, 14.201, 15.201, 16.201, 17.201, 18.201, 19.201, 20.201, 21.201, 22.201, 23.201, 24.201, 25.201, 26.201, 27.201, 28.201, 29.201, 30.201, 31.201, 32.201, 33.201, 34.201, 35.201, 36.201, 37.201, 38.201, 39.201, 40.201, 41.201, 42.201, 43.201, 44.201, 45.201, 46.201, 47.201, 48.201, 49.201, 50.201, 51.201, 52.201, 53.201, 54.201, 55.201, 56.201, 57.201, 58.201, 59.201, 60.201, 61.201, 62.201, 63.201, 64.201, 65.201, 66.201, 67.201],
          "n": [10, 50, 50, 50, 50, 50, 49, 51, 49, 50, 50, 50, 50, 49, 51, 50, 50, 50, 49, 51, 50, 50, 50, 49, 50, 50, 50, 50, 50, 50, 50, 49, 50, 50, 50, 50, 50, 49, 51, 50, 50, 50, 50, 50, 50, 50, 50, 50, 49, 50, 50, 50, 50, 50, 50, 50, 50, 49, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 9],
          "p50": [4.7, 4.6, 6.1, 8.1, 7.7, 6.3, 7.3, 5.9, 6.9, 7.3, 6.7, 6.3, 10.4, 10.8, 11.1, 9.6, 7.2, 8.9, 7.9, 4.8, 4.4, 4.0, 4.0, 3.5, 6.2, 7.2, 7.2, 6.9, 6.3, 5.6, 4.1, 7.3, 7.2, 7.0, 7.6, 6.6, 4.0, 16.8, 16.0, 14.8, 6.3, 4.4, 4.4, 4.5, 5.4, 5.1, 5.1, 4.6, 5.9, 7.0, 7.7, 7.5, 7.1, 6.9, 7.5, 6.8, 7.8, 7.6, 8.1, 7.6, 6.9, 6.7, 6.7, 6.5, 7.3, 7.5, 8.2, 6.0, 6.8],
          "p99": [35.9, 10.7, 12.7, 13.0, 13.0, 13.9, 14.2, 13.1, 15.3, 14.4, 11.7, 45.6, 31.1, 52.5, 45.2, 27.9, 15.3, 28.3, 19.4, 15.9, 10.9, 5.7, 10.0, 8.7, 13.8, 12.1, 11.4, 18.1, 18.0, 12.5, 9.6, 13.3, 15.6, 14.2, 21.4, 17.0, 5.9, 58.1, 36.8, 65.8, 21.4, 13.4, 11.5, 14.8, 14.0, 12.1, 46.0, 10.7, 9.8, 11.7, 13.1, 80.8, 26.4, 12.1, 12.2, 12.9, 13.1, 16.3, 11.5, 14.8, 12.9, 14.3, 21.2, 15.2, 25.4, 18.3, 13.7, 36.1, 14.2],
          "err": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          "marks": [
            {
              "t": 10.001,
              "label": "(가) 운영 인덱스에 bulk 시작"
            },
            {
              "t": 14.801,
              "label": "(가) 끝"
            },
            {
              "t": 34.805,
              "label": "(나) 새 인덱스 만들기 시작"
            },
            {
              "t": 34.865,
              "label": "(나) create"
            },
            {
              "t": 36.314,
              "label": "(나) bulk"
            },
            {
              "t": 39.344,
              "label": "(나) refresh"
            },
            {
              "t": 46.376,
              "label": "(나) forcemerge"
            },
            {
              "t": 47.379,
              "label": "(나) 교체"
            }
          ],
          "running": false,
          "qps": 50,
          "stats": {
            "running": false,
            "qps": 50,
            "p50": 7.2,
            "p99": 20.9,
            "observed_qps": 45.9,
            "sent": 4170,
            "errors": 0,
            "mix": {
              "bm25": 0.5,
              "knn": 0.5
            }
          },
          "upto": [-0.799, 2.201, 14.201, 17.201, 29.201, 38.201, 47.201, 53.201, 65.201, 67.201, 67.201]
        },
        "run2": {
          "t": [-0.872, 0.128, 1.128, 2.128, 3.128, 4.128, 5.128, 6.128, 7.128, 8.128, 9.128, 10.128, 11.128, 12.128, 13.128, 14.128, 15.128, 16.128, 17.128, 18.128, 19.128, 20.128, 21.128, 22.128, 23.128, 24.128, 25.128, 26.128, 27.128, 28.128, 29.128, 30.128, 31.128, 32.128, 33.128, 34.128, 35.128, 36.128, 37.128, 38.128, 39.128, 40.128, 41.128, 42.128, 43.128, 44.128, 45.128, 46.128, 47.128, 48.128, 49.128, 50.128, 51.128, 52.128, 53.128, 54.128, 55.128, 56.128, 57.128, 58.128, 59.128, 60.128, 61.128, 62.128, 63.128, 64.128, 65.128, 66.128, 67.128, 68.128, 69.128, 70.128],
          "n": [6, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 49, 51, 48, 51, 51, 49, 51, 49, 50, 50, 50, 50, 50, 50, 50, 50, 50, 49, 50, 50, 47, 53, 50, 50, 50, 50, 50, 50, 49, 50, 51, 49, 50, 50, 50, 50, 50, 49, 51, 50, 50, 50, 50, 49, 50, 50, 50, 50, 50, 50, 50, 50, 49, 50, 50, 50, 50, 50, 50, 50, 22],
          "p50": [8.3, 7.4, 7.9, 7.3, 7.8, 6.8, 4.3, 7.7, 7.7, 7.7, 7.4, 4.0, 9.4, 13.7, 16.4, 12.1, 10.3, 4.8, 6.5, 7.6, 7.2, 7.8, 7.4, 6.5, 7.8, 7.4, 7.6, 7.8, 7.7, 7.5, 6.9, 9.3, 5.9, 6.0, 8.3, 8.4, 8.0, 7.6, 5.0, 10.1, 10.6, 11.8, 7.7, 5.4, 5.3, 5.2, 4.5, 7.5, 9.2, 9.9, 6.5, 7.4, 8.0, 8.3, 7.2, 7.0, 7.4, 8.5, 7.9, 7.6, 7.7, 7.9, 7.0, 7.7, 8.2, 8.8, 7.9, 7.9, 7.6, 7.8, 8.9, 8.5],
          "p99": [22.3, 15.0, 14.4, 11.8, 14.4, 18.1, 10.9, 14.2, 12.4, 13.2, 13.8, 29.5, 21.2, 41.2, 60.2, 45.6, 19.2, 26.5, 11.5, 18.4, 19.6, 11.4, 18.6, 14.4, 11.9, 18.6, 12.9, 13.9, 14.7, 14.2, 12.9, 83.9, 241.4, 11.7, 13.2, 12.3, 14.7, 13.3, 7.1, 79.2, 36.8, 57.6, 22.8, 20.9, 10.6, 23.9, 12.8, 79.6, 35.9, 61.8, 151.4, 14.6, 14.9, 12.0, 14.6, 16.5, 15.4, 12.8, 16.4, 13.3, 14.0, 27.4, 14.1, 14.4, 12.0, 12.9, 14.1, 16.6, 15.5, 16.4, 152.0, 12.7],
          "err": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          "marks": [
            {
              "t": 10.001,
              "label": "(가) 운영 인덱스에 bulk 시작"
            },
            {
              "t": 16.782,
              "label": "(가) 끝"
            },
            {
              "t": 36.782,
              "label": "(나) 새 인덱스 만들기 시작"
            },
            {
              "t": 36.831,
              "label": "(나) create"
            },
            {
              "t": 38.43,
              "label": "(나) bulk"
            },
            {
              "t": 42.476,
              "label": "(나) refresh"
            },
            {
              "t": 50.551,
              "label": "(나) 교체"
            }
          ],
          "running": false,
          "qps": 50,
          "stats": {
            "running": false,
            "qps": 50,
            "p50": 8.0,
            "p99": 72.5,
            "observed_qps": 47.1,
            "sent": 7693,
            "errors": 0,
            "mix": {
              "bm25": 0.5,
              "knn": 0.5
            }
          },
          "upto": [-0.872, 2.128, 14.128, 17.128, 29.128, 41.128, 50.128, 56.128, 68.128, 70.128, 70.128]
        }
      },
      "load.exp17": {
        "on": {
          "t": [176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 195, 196, 197, 198, 199, 200, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 224, 225, 226, 227, 228, 229, 230, 231, 232, 233, 234, 235, 236, 237, 238, 239, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 252, 253, 254, 255, 256, 257, 258, 259, 260, 261, 262, 263, 264, 265, 266, 267, 268, 269, 270, 271, 272, 273, 274, 275, 276, 277, 278, 279, 280, 281, 282, 283, 284, 285, 286, 287, 288, 289, 290, 291, 292, 293, 294, 295, 296, 297, 298, 299],
          "n": [24, 31, 30, 29, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 29, 30, 31, 29, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 29, 31, 30, 30, 29, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 29, 30, 30, 31, 29, 30, 30, 30, 30, 30, 30, 30, 30, 30, 29, 31, 30, 30, 30, 30, 30, 29, 31, 29, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 29, 30, 31, 29, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 29, 31, 30, 7],
          "p50": [8.8, 10.2, 9.4, 11.1, 11.2, 10.6, 10.8, 9.3, 10.6, 9.8, 5.6, 9.9, 9.8, 10.6, 9.6, 9.9, 10.6, 10.2, 10.6, 11.2, 10.5, 8.0, 10.4, 9.0, 9.5, 9.2, 9.5, 10.0, 10.3, 9.6, 9.1, 10.1, 9.3, 9.2, 10.3, 11.0, 11.0, 10.7, 8.7, 9.7, 8.9, 8.4, 9.7, 8.6, 9.3, 10.3, 11.0, 11.4, 10.4, 9.7, 10.6, 8.4, 10.6, 9.8, 9.5, 9.7, 8.4, 9.3, 10.8, 8.9, 7.0, 4.3, 4.1, 8.1, 9.0, 10.6, 10.8, 10.2, 8.4, 9.5, 4.5, 8.5, 8.5, 9.5, 10.6, 10.3, 8.0, 11.5, 8.9, 9.9, 10.4, 7.8, 10.1, 8.1, 7.9, 10.3, 9.2, 8.7, 11.2, 10.4, 8.7, 8.3, 8.7, 9.7, 10.3, 9.6, 9.9, 11.1, 9.6, 9.1, 5.5, 10.1, 9.8, 9.9, 8.4, 10.0, 9.9, 8.7, 9.3, 9.3, 9.9, 9.5, 9.0, 8.5, 9.7, 9.2, 7.5, 9.4, 11.5, 9.6, 7.5, 8.1, 7.1, 8.6],
          "p99": [76.4, 24.5, 15.2, 18.4, 16.7, 26.2, 17.1, 17.9, 14.7, 14.3, 13.5, 23.4, 14.4, 20.9, 21.3, 19.5, 23.1, 15.8, 29.9, 17.1, 19.8, 14.7, 22.3, 16.5, 17.7, 18.0, 17.0, 26.0, 15.1, 14.6, 14.8, 23.7, 24.9, 15.6, 29.9, 14.9, 18.3, 14.0, 18.6, 18.5, 28.1, 18.8, 21.2, 27.1, 14.5, 25.7, 16.5, 31.4, 15.8, 23.2, 19.8, 15.5, 21.7, 18.7, 18.6, 20.9, 13.8, 18.5, 22.3, 21.8, 16.5, 12.9, 16.0, 17.4, 19.7, 17.5, 21.0, 21.4, 19.0, 16.8, 21.7, 24.2, 16.6, 18.7, 15.1, 14.8, 17.7, 16.3, 17.0, 26.4, 20.0, 19.6, 20.5, 20.2, 24.6, 219.2, 29.2, 17.6, 27.4, 41.8, 13.9, 16.2, 16.6, 15.2, 18.4, 16.9, 45.2, 26.9, 27.2, 20.4, 17.7, 21.9, 15.8, 25.7, 26.3, 22.1, 25.0, 29.6, 17.6, 14.8, 65.9, 27.3, 27.7, 23.9, 19.7, 29.4, 23.5, 14.9, 51.3, 16.5, 14.0, 33.7, 15.3, 18.2],
          "err": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          "marks": [
            {
              "t": 176.218,
              "label": "쓰기 20/s + 주기 60초 시작"
            }
          ],
          "running": true,
          "qps": 30,
          "stats": {
            "running": true,
            "qps": 30,
            "p50": 8.7,
            "p99": 31.7,
            "observed_qps": 30.7,
            "sent": 11379,
            "errors": 0,
            "mix": {
              "bm25": 0.5,
              "knn": 0.5
            }
          },
          "upto": [176, 179, 194, 212, 227, 239, 248, 263, 281, 296, 299]
        }
      },
      "load.off": {
        "t": [],
        "n": [],
        "p50": [],
        "p99": [],
        "err": [],
        "marks": [],
        "running": false,
        "qps": 0,
        "stats": {
          "running": false,
          "qps": 0,
          "p50": 0.0,
          "p99": 0.0,
          "observed_qps": 0.0,
          "sent": 0,
          "errors": 0,
          "mix": {
            "bm25": 0.5,
            "knn": 0.5
          }
        }
      },
      "load.on": {
        "t": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        "n": [12, 50, 50, 50, 50, 49, 51, 49, 50, 50, 41],
        "p50": [9.8, 3.3, 4.8, 3.8, 4.9, 6.9, 6.0, 6.9, 7.1, 7.6, 6.0],
        "p99": [51.2, 16.7, 20.7, 10.8, 16.7, 18.1, 15.8, 16.8, 16.9, 13.6, 13.7],
        "err": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "marks": [],
        "running": true,
        "qps": 50,
        "stats": {
          "running": true,
          "qps": 50,
          "p50": 5.7,
          "p99": 20.6,
          "observed_qps": 50.2,
          "sent": 502,
          "errors": 0,
          "mix": {
            "bm25": 0.5,
            "knn": 0.5
          }
        }
      },
      "load.marked": {
        "t": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
        "n": [12, 50, 50, 50, 50, 49, 51, 49, 50, 50, 50, 50, 49, 51, 50, 49, 46],
        "p50": [9.8, 3.3, 4.8, 3.8, 4.9, 6.9, 6.0, 6.9, 7.1, 7.6, 6.0, 5.8, 7.2, 7.8, 6.2, 6.2, 4.5],
        "p99": [51.2, 16.7, 20.7, 10.8, 16.7, 18.1, 15.8, 16.8, 16.9, 13.6, 15.8, 15.3, 16.1, 15.3, 16.6, 16.5, 11.4],
        "err": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "marks": [
          {
            "t": 12.848,
            "label": "표시"
          }
        ],
        "running": true,
        "qps": 50,
        "stats": {
          "running": true,
          "qps": 50,
          "p50": 6.5,
          "p99": 17.2,
          "observed_qps": 54.5,
          "sent": 806,
          "errors": 0,
          "mix": {
            "bm25": 0.5,
            "knn": 0.5
          }
        }
      },
      "load.stopped": {
        "t": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
        "n": [12, 50, 50, 50, 50, 49, 51, 49, 50, 50, 50, 50, 49, 51, 50, 49, 46],
        "p50": [9.8, 3.3, 4.8, 3.8, 4.9, 6.9, 6.0, 6.9, 7.1, 7.6, 6.0, 5.8, 7.2, 7.8, 6.2, 6.2, 4.5],
        "p99": [51.2, 16.7, 20.7, 10.8, 16.7, 18.1, 15.8, 16.8, 16.9, 13.6, 15.8, 15.3, 16.1, 15.3, 16.6, 16.5, 11.4],
        "err": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "marks": [
          {
            "t": 12.848,
            "label": "표시"
          }
        ],
        "running": false,
        "qps": 50,
        "stats": {
          "running": false,
          "qps": 50,
          "p50": 6.5,
          "p99": 17.3,
          "observed_qps": 49.4,
          "sent": 806,
          "errors": 0,
          "mix": {
            "bm25": 0.5,
            "knn": 0.5
          }
        }
      }
    }
  };
});
