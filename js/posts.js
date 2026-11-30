// Blog Posts Data Structure
// All blog posts are stored here as JavaScript objects
// Content is loaded dynamically from Markdown files in the posts/ directory

// Category/tag 표준 목록은 data/taxonomy.json 이 단일 소스다.
// 새 글은 `node scripts/new-post.js` 로 추가하고, 추가 후
// `node scripts/validate-posts.js` 를 돌린다.

const posts = [
  {
    id: 'algorithm-lesson-dp-intro',
    world: 'na',
    title: 'DP 입문: 같은 계산을 되풀이하는 재귀에 메모를 붙이고 표로 채우는 법',
    excerpt: '코딩테스트를 준비하는 지훈 씨가 DFS와 백트래킹 다음 시간에 LeetCode Easy~Medium 에 나오는 DP(Dynamic Programming, 동적 계획법)가 많이 어려운지 물은 데서 시작합니다. 계단 오르기를 dfs(step - 1) + dfs(step - 2) 로 푸는 재귀는 같은 dfs(3) 을 두 번 불러 계단 5칸에서 호출이 9번이고 45칸에서는 2,269,806,339번입니다. 구한 답을 dict 에 적어 두고 다시 물으면 꺼내는 메모이제이션은 같은 부분 문제가 겹칠 때 호출을 줄여서 계단 5칸의 9번이 7번, 45칸은 87번이 됩니다. 같은 점화식을 dp[1] 부터 작은 칸 순서로 채우는 표 채우기는 재귀 깊이가 없어 메모 재귀가 RecursionError 를 내는 계단 2,000칸에서도 돌고 직전 두 칸만 남기면 공간이 O(1) 입니다. visited 와 memo 의 차이, DP 로 풀 문제를 알아보는 두 조건, Climbing Stairs, Min Cost Climbing Stairs, House Robber 풀이를 줄마다 주석을 단 코드와 버튼 데모로 따라갑니다.',
    date: '2026-11-15',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Coding Test'],
    contentUrl: 'posts/algorithm-lesson-dp-intro.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-lesson-dfs-backtracking',
    world: 'na',
    title: 'DFS와 백트래킹: 끝까지 들어갔다가 표시를 지우며 되돌아오는 탐색',
    excerpt: '코딩테스트를 준비하는 지훈 씨가 BFS 다음 시간에 DFS(Depth-First Search, 깊이 우선 탐색)도 그림으로 볼 수 있게 예시 문제와 함께 내 달라고 한 데서 시작합니다. DFS 는 재귀 호출로 한 갈래를 갈 수 있는 데까지 들어갔다가 막히면 바로 전 호출로 돌아와 남은 갈래로 가는 탐색이고 백트래킹은 돌아올 때 들어가며 바꾼 표시를 원래대로 돌려 다른 길에서 그 칸을 다시 쓰게 합니다. LeetCode 79 의 판에서 칸을 # 로 표시하고 되돌리는 순서를 ABCCED 와 SEE 로 따라가고 되돌리기 한 줄을 빼면 판에 있는 CCB 를 못 찾는 자리를 봅니다. 숫자마다 + 와 - 를 고르는 Target Sum 은 for 문을 겹친 완전 탐색과 경우의 수가 그대로 같은 지수라 숫자 N개에서 잎 2^N 개를 다 봅니다. 가지치기는 남은 숫자를 모두 더하거나 빼도 target 에 못 닿는 노드처럼 잘라 낼 갈래가 있을 때만 호출을 줄여서 첫 예제 [1, 1, 1, 1, 1], target 3 의 호출 63번이 31번이 됩니다. 과외에서 쓴 「합이 target 을 넘으면 버린다」는 뒤에서 빼는 수가 있어 답을 5 에서 4 로 잃습니다. DFS 가 처음 찾은 길이 가장 짧지 않은 3×3 격자, 파이썬의 재귀 한도, Word Search, Target Sum, Permutations 풀이를 줄마다 주석을 단 코드와 버튼 데모로 따라갑니다.',
    date: '2026-11-15',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Coding Test'],
    contentUrl: 'posts/algorithm-lesson-dfs-backtracking.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-lesson-heap-internals',
    world: 'na',
    title: '힙의 내부: 리스트 칸 번호로 부모를 찾고 꺼낸 자리를 마지막 값으로 채우는 이유',
    excerpt: '코딩테스트를 준비하는 지훈 씨가 트리와 BST 다음 시간에 완전 이진 트리의 규칙과 heapq 의 관계를 물은 데서 시작합니다. heapq 의 힙은 i번 칸의 부모 칸이 (i - 1) // 2, 자식 칸이 2i + 1 과 2i + 2 인 리스트이고 모든 부모와 자식 사이에서 부모 ≤ 자식을 지켜서 맨 앞 값이 가장 작지만 층끼리는 정렬돼 있지 않습니다. heappush 는 끝에 붙인 값을 부모보다 작은 동안 올리고 heappop 은 리스트가 끝에서만 O(1) 에 줄어들므로 꺼낸 빈칸을 리스트 끝의 마지막 값으로 채웁니다. 마지막 값을 0번 칸에서 내리는 교과서 방식과 빈칸을 잎까지 내린 뒤 마지막 값을 올리는 CPython 3.9 의 방식은 값이 모두 다를 때 같은 리스트를 남기지만 무작위로 고른 서로 다른 값 1,000개 한 벌(seed 0)을 모두 꺼내는 비교는 15,003번과 8,650번으로 다릅니다(seed 1~5 로 고른 다섯 벌에서는 14,977~15,013번과 8,655~8,679번). 최대 힙에서 두 번째로 큰 값, Last Stone Weight, Kth Largest Element in a Stream, Sort an Array 풀이를 줄마다 주석을 단 코드와 버튼 데모로 따라갑니다.',
    date: '2026-11-15',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Data Structure', 'Coding Test'],
    contentUrl: 'posts/algorithm-lesson-heap-internals.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-lesson-tree-bst',
    world: 'na',
    title: '트리와 BST: root 하나로 받는 트리와 중위 순회가 정렬 배열이 되는 이유',
    excerpt: '코딩테스트를 준비하는 지훈 씨가 힙 다음 시간에 트리의 종류를 묻고 트리 구조와 순회를 코드로 직접 구현하는지 물은 데서 시작합니다. LeetCode 는 트리를 층별 순서에 null 을 넣은 배열로 보여 주고 그 배열로 만든 트리의 root 하나를 함수에 넘기므로 풀이는 트리를 만들지 않고 root.left 와 root.right 로 내려가는 순회만 씁니다. 예제 [1, null, 2] 에서 root.right.left.val 이 AttributeError 를 내는 자리와 재귀의 if not root 가 잎이 아니라 None 에서만 참이 되는 까닭을 따라가고, 이진 탐색 트리(BST)를 중위 순회하면 정렬된 배열이 나오는 까닭을 부모와 자식이 아니라 부분 트리 전체에 걸리는 규칙으로 봅니다. BST 의 비용은 높이 h 에 비례해서 균형이면 O(log N), 정렬된 순서로 넣으면 O(N) 이라 같은 값 7개도 넣는 순서에 따라 80 을 찾는 비교가 3번과 7번으로 다릅니다. Maximum Depth of Binary Tree, Invert Binary Tree, Binary Tree Level Order Traversal, Kth Smallest Element in a BST 풀이를 줄마다 주석을 단 코드와 버튼 데모로 따라갑니다.',
    date: '2026-11-15',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Data Structure', 'Coding Test'],
    contentUrl: 'posts/algorithm-lesson-tree-bst.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-lesson-heap-top-k',
    world: 'na',
    title: '힙과 Top K: 가장 큰 K개를 고를 때 크기 K 최소 힙을 쓰는 이유',
    excerpt: '코딩테스트를 준비하는 지훈 씨가 이진 탐색 다음 시간에 heapq 를 설명해 달라고 하고 Top K 에서 heapq 를 어떻게 쓰는지 물은 데서 시작합니다. heapq 의 힙은 맨 앞 값 heap[0] 이 가장 작은 최소 힙이라 가장 큰 K개를 고를 때는 값을 하나씩 넣고 넣은 뒤 길이가 K 를 넘으면 맨 앞 값을 꺼내는 크기 K 최소 힙을 씁니다. 리스트는 많아야 K + 1칸이라 값 하나를 비교하는 데 O(1) 이면 값 N개에 O(N log K) 시간과 O(K) 메모리가 들고 모든 값을 넣은 뒤의 맨 앞 값이 K번째로 큰 수입니다. LeetCode 215 의 nums = [3, 2, 1, 5, 6, 4], k = 2 에서 값마다 바뀌는 리스트를 따라가고 가장 작은 K개에 부호를 뒤집은 최대 힙을 쓰는 까닭, Python 3.14 에서 생긴 최대 힙 함수, 값이 모두 있을 때의 정렬과 heapify 풀이를 봅니다. 값 100,000개에서 직접 센 비교 횟수로는 K = 5 에서 크기 K 힙이 정렬보다 적고 K = 1,000 에서는 많으며 맨 앞 값과 먼저 비교하는 방법과 nlargest 가 두 K 에서 모두 가장 적습니다. Top K Frequent Elements, K Closest Points to Origin 풀이까지 줄마다 주석을 단 코드와 버튼 데모로 따라갑니다.',
    date: '2026-11-15',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Data Structure', 'Coding Test'],
    contentUrl: 'posts/algorithm-lesson-heap-top-k.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-lesson-binary-search',
    world: 'na',
    title: '이진 탐색: 가운데 값과 비교해 절반을 버리는 법과 답의 범위를 좁히는 파라메트릭 서치',
    excerpt: '코딩테스트를 준비하는 지훈 씨가 투 포인터 다음 시간에 이진 탐색을 배우자고 한 데서 시작합니다. 이진 탐색은 정렬된 배열에서 가운데 값과 비교해 찾는 값이 있을 수 없는 절반을 버리는 방법이라, 값이 100만 개여도 반복은 많아야 floor(log2 N) + 1 = 20번이고 값 하나를 비교하는 데 O(1) 이면 시간은 O(log N) 입니다. 닫힌 구간 [left, right] 에서 while left <= right 를 쓰는 이유, mid 를 빼지 않고 right = mid 로 두면 배열에 없는 값에서 같은 남은 범위가 되풀이되는 자리, int 가 32비트인 언어에서 두 인덱스의 합이 넘치는 계산을 LeetCode 704 의 nums = [-1, 0, 3, 5, 9, 12] 로 따라갑니다. 같은 값이 여럿일 때 bisect_left 와 bisect_right 가 돌려주는 넣을 자리와 그 차로 세는 개수, 배열 대신 속도의 범위를 좁히는 파라메트릭 서치까지 Find First and Last Position of Element in Sorted Array, Koko Eating Bananas 풀이를 줄마다 주석을 단 코드와 버튼 데모로 따라갑니다.',
    date: '2026-11-15',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Coding Test'],
    contentUrl: 'posts/algorithm-lesson-binary-search.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-lesson-sliding-window',
    world: 'na',
    title: '슬라이딩 윈도우: 나간 값을 빼고 들어온 값을 더해 구간 합을 O(N) 에 구하는 법',
    excerpt: '코딩테스트를 준비하는 지훈 씨가 Two Sum 풀이를 보고 슬라이딩 윈도우 방식이냐고 물은 데서 시작합니다. 슬라이딩 윈도우는 배열에서 연속한 구간(윈도우)을 한 칸씩 옮기며 그 구간의 값을 구하는 방법이라 떨어져 있어도 되는 두 값을 짝짓는 Two Sum 과 다릅니다. 크기가 k 인 연속한 구간의 합은 첫 윈도우만 k 개를 다 더하고 그 뒤로는 옮길 때마다 나간 값을 빼고 들어온 값을 더하므로 nums = [2, 1, 5, 1, 3, 2], k = 3 에서 최대 합 9 를 연산 9번에 구하고 매번 다 더하면 12번이 듭니다. 값이 10만 개이고 윈도우 크기가 5만이면 다 더하기는 (N - k + 1) × k = 2,500,050,000번, 빼고 더하기는 k + 2(N - k) = 150,000번입니다. 오른쪽 끝을 늘리고 왼쪽 끝을 조건에 맞춰 줄이는 크기가 바뀌는 윈도우와 Maximum Average Subarray I, Longest Substring Without Repeating Characters, Minimum Size Subarray Sum 풀이까지 줄마다 주석을 단 코드와 버튼 데모로 따라갑니다.',
    date: '2026-11-14',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Data Structure', 'Coding Test'],
    contentUrl: 'posts/algorithm-lesson-sliding-window.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-lesson-two-pointers',
    world: 'na',
    title: '투 포인터: 정렬된 배열의 양 끝에서 좁혀 와도 답을 놓치지 않는 이유',
    excerpt: '코딩테스트를 준비하는 지훈 씨가 정렬된 배열에서 쓰는 방법과 아닌 방법이 따로 있느냐고 물은 데서 시작합니다. 정렬된 배열에서 합이 target 인 두 값을 찾을 때 L 은 맨 왼쪽, R 은 맨 오른쪽에서 출발해 두 값의 합이 target 보다 크면 R 을 왼쪽으로, 작으면 L 을 오른쪽으로 한 칸 옮깁니다. 합이 크면 R 의 값은 L 부터 R 바로 앞까지의 어느 값과 더해도 target 보다 커서 R 이 들어간 짝을 모두 버려도 답을 놓치지 않으며, nums = [1, 3, 4, 6, 8, 11], target = 10 에서 짝 15개 가운데 5번만 비교해 답을 찾습니다. 같은 값을 섞은 [11, 3, 8, 1, 6, 4] 에 같은 규칙을 쓰면 첫 비교에서 답을 버립니다. 정렬 비용, 원래 인덱스를 돌려줄 때 드는 메모리와 해시 맵을 고르는 기준, Two Sum II, Valid Palindrome, 3Sum 풀이까지 줄마다 주석을 단 코드와 버튼 데모로 따라갑니다.',
    date: '2026-11-14',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Data Structure', 'Coding Test'],
    contentUrl: 'posts/algorithm-lesson-two-pointers.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-lesson-hash-map',
    world: 'na',
    title: '해시 맵: Two Sum 에서 지나온 숫자를 dict 에 적어 짝을 한 번에 찾는 법',
    excerpt: '코딩테스트를 준비하는 지훈 씨가 Two Sum(LeetCode 1)을 풀고 어떤 방법을 쓴 것인지 물은 데서 시작합니다. 값마다 짝(target - num)이 지나온 숫자를 적어 둔 dict seen 에 있는지 먼저 확인하고 짝이 없을 때만 지금 숫자와 인덱스를 적으면 배열을 한 번 순회하며 짝을 찾습니다. 모든 숫자를 먼저 적어 두고 확인하면 nums = [3, 2, 4], target = 6 에서 0번 칸의 3 이 자기 자신과 짝이 되어 틀린 답 [0, 0] 이 나옵니다. 이중 for 문은 많아야 두 인덱스 조합의 수 N(N-1)/2 만큼 비교하므로 답이 마지막 조합이면 값 10,000개에서 49,995,000번입니다. key in dict 가 키만 보는 이유, 해시 테이블이 차면 더 큰 테이블을 만들어 키를 모두 옮기는 비용, set 과 dict 를 고르는 기준, Contains Duplicate 와 Group Anagrams 풀이까지 줄마다 주석을 단 코드와 버튼 데모로 따라갑니다.',
    date: '2026-11-14',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Data Structure', 'Coding Test'],
    contentUrl: 'posts/algorithm-lesson-hash-map.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-lesson-bfs',
    world: 'na',
    title: 'BFS: 섬의 개수와 미로 최단 거리를 깊이별로 구하는 법',
    excerpt: '코딩테스트를 준비하는 지훈 씨가 BFS 를 쓰려면 트리를 직접 짜야 하느냐고 물은 데서 시작합니다. BFS 는 트리 없이 문제가 주는 격자에서 바로 씁니다. 큐에서 꺼낸 칸의 상하좌우에서 아직 넣지 않은 이웃만 큐 맨 뒤에 넣으면 시작 칸에서 0번, 1번, 2번 움직여 닿는 칸 순서로 한 겹씩 퍼집니다. 섬의 개수(LeetCode 200)는 땅을 만날 때마다 그 섬 전체를 BFS 로 칠해 같은 섬을 두 번 세지 않습니다. 미로 최단 거리는 출구에 처음 닿은 순간의 이동 수가 답이라 5×5 미로에서 12번 이동, 경로 13칸이 나옵니다. visited 가 필요한 경우와 필요 없는 경우, 이동 수와 지나간 칸 수가 1 다른 이유, Flood Fill, Max Area of Island, Shortest Path in Binary Matrix, Rotting Oranges 풀이까지 줄마다 주석을 단 코드와 버튼 데모로 따라갑니다.',
    date: '2026-11-14',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Data Structure', 'Coding Test'],
    contentUrl: 'posts/algorithm-lesson-bfs.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-ml-coding',
    world: 'na',
    title: 'ML 코딩: AUC, log loss, 샘플링, k-means 를 직접 짜는 법',
    excerpt: 'ML 코딩 면접에 나올 수 있는 AUC, log loss, 샘플링, k-means, softmax 를 표준 라이브러리만으로 짜고, 지어낸 광고 데이터로 경계를 확인합니다. AUC 는 쌍 세기 정의와 정렬과 순위로 구하는 O(n log n) 방식이 동점을 0.5 로 세어 같은 0.7667 을 내고 무작위 입력 300개에서도 같은 값인지 봅니다. log loss 는 확률 1.0 을 준 오답 하나에서 log(0) 오류가 나고, 잘라도 eps 에 따라 1.3094 에서 4.3796 까지 달라집니다. 누적합과 bisect 로 가중치 랜덤 선택을, reservoir sampling 으로 길이를 모르는 스트림의 표본을 뽑고, negative 를 10% 만 남긴 모델의 예측 0.1695 를 q / (q + (1 - q) / r) 로 0.0200 에 되돌립니다. k-means 는 시작 중심에 따라 inertia 19.67 과 27.67 로 다르게 멈추고, softmax 는 최댓값을 빼 넘침을 막습니다.',
    date: '2026-11-10',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Coding Test', 'Calibration'],
    contentUrl: 'posts/algorithm-ml-coding.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-more-structures',
    world: 'na',
    title: '연결 리스트, 문자열, Union-Find, Trie, 구간: 시리즈에서 빠진 다섯 가지',
    excerpt: '알고리즘 트랙에서 다루지 않은 연결 리스트, 문자열, Union-Find, Trie, 구간 다섯 가지를 지어낸 광고 데이터로 돌려 봅니다. 연결 리스트는 prev 와 cur, slow 와 fast 두 포인터로 뒤집기, 가운데, 순환을 풀고, 문자열은 Counter 로 애너그램을 확인하고 슬라이딩 윈도우로 같은 글자가 없는 가장 긴 부분 문자열을 구하며, 조각 2만 개를 += 로 붙이면 최적화가 꺼졌을 때 16억 글자를 복사해 join 의 1만 배라는 것을 계산합니다. Union-Find 는 경로 압축과 크기 기준 합치기로 찾기 1,000번의 걸음을 499,500에서 999로 줄이고, Trie 와 정렬된 list 와 bisect 로 같은 접두어 검색 답을 내며, 구간은 시작 정렬로 합치고 시작과 끝 사건을 정렬해 최대 겹침 3을 셉니다. 마지막에 지문 신호, 구조, 비용 표를 둡니다.',
    date: '2026-11-10',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Data Structure', 'Coding Test'],
    contentUrl: 'posts/algorithm-more-structures.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-think-aloud',
    world: 'na',
    title: '말하며 풀기: 질문, 설명, 테스트를 말로 하는 순서',
    excerpt: '라이브 코딩에서 면접관이 볼 수 있는 것은 코드와 소리 내어 한 말뿐이라, 말하며 풀기를 아홉 단계 순서로 정리했습니다. 문제를 다시 말하고, 입력 크기와 빈 입력과 중복과 돌려줄 모양을 묻고, 브루트 포스와 비용을 먼저 말한 뒤 더 나은 풀이로 동의를 받고, 코드를 쓰며 설명하고, 테스트 입력을 손으로 따라가고, 복잡도와 시간이 더 있으면 할 일을 말합니다. 지어낸 광고 입찰가 Two Sum 문제로 할 말을 코드 줄 옆에 적고, n 이 10만이면 모든 쌍은 약 50억 번, 해시는 10만 번이라는 숫자와 손 따라가기를 실행 출력에 맞춥니다. 막혔을 때 말하는 법, 힌트 받는 법, 영어 면접 표현 16개까지 다룹니다.',
    date: '2026-11-10',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Coding Test'],
    contentUrl: 'posts/algorithm-think-aloud.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-practical-live-coding',
    world: 'na',
    title: '실무형 라이브 코딩: 로그 집계, 작은 클래스, 요구가 늘어나는 문제',
    excerpt: '실무형 라이브 코딩은 레코드 집계, 상태가 있는 작은 클래스, 요구가 하나씩 늘어나는 추가 질문 세 가지 모양으로 나옵니다. 지어낸 광고 로그 14줄로 광고별 클릭 수, 중복 이벤트 제거, 최근 N초, 상위 K 네 부분을 차례로 풀며, 요구마다 함수 하나를 두면 앞 함수를 고치지 않고 함수 하나씩만 더한다는 것을 봅니다. = 와 += 를 바꿔 쓴 덮어쓰기 버그, None 과 0 을 섞은 TypeError, 시각 정렬을 가정한 코드가 빈 결과를 내는 자리를 실행 출력으로 보이고 고칩니다. OrderedDict 로 짠 LRU 캐시, deque 로 짠 rate limiter, 스트림 Top-K, 메모리 키-값 저장소와 빈 목록, 빠진 필드, 0 같은 경계 입력, 오류를 낼지 기본값을 줄지의 선택까지 다룹니다.',
    date: '2026-11-10',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Coding Test', 'Data Structure'],
    contentUrl: 'posts/algorithm-practical-live-coding.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-solving-steps',
    world: 'na',
    title: '코딩테스트 풀이 순서: 제약에서 복잡도, 자료구조, 접근 방법, 확인까지',
    excerpt: '코딩테스트 문제를 푸는 순서를 이해, 제약 보기, 자료구조, 접근 방법, 구현과 확인 다섯 단계로 정리했습니다. 면접 준비 자료가 UMPIRE 라고 부르는 순서입니다. n 의 최댓값으로 허용 시간 복잡도를 거꾸로 계산하는 어림 기준, 자주 하는 연산으로 고르는 자료구조 다섯, 지문 신호에서 투 포인터, 슬라이딩 윈도우, 이진 탐색, 그리디, BFS/DFS, DP 로 가는 표를 담았습니다. 지어낸 클릭 수 문제 하나를 처음부터 끝까지 풀며 브루트 포스와 무작위 입력 500개로 비교하고, 함수형과 표준 입력형 템플릿, 30분 라이브 코딩의 시간 배분 제안까지 다룹니다.',
    date: '2026-11-10',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Coding Test'],
    contentUrl: 'posts/algorithm-solving-steps.md',
    series: 'algorithm-track'
  },
  {
    id: 'embedding-model-finetuning',
    world: 'both',
    worldNote: '양성 쌍으로 사상을 학습하는 셈과 온도를 고르는 법은 두 무대가 같습니다. 다른 것은 양성 쌍을 어디서 얼마나 얻느냐입니다. 담장 안은 검색 로그의 질의와 클릭이 바로 양성 쌍이 됩니다. 열린 RTB 의 DSP 는 이긴 노출의 클릭으로만 쌍을 얻어 쌍이 적습니다.',
    worldPractical: '담장 안의 플랫폼은 검색어와 그 뒤의 클릭을 한 회사에 쌓아, 질의와 클릭한 상품을 바로 양성 쌍으로 씁니다. 같이 클릭된 상품끼리도 쌍을 만들 수 있습니다. 같은 상품이 한 배치에 두 번 들면 Two-Tower 학습 편처럼 상품 번호가 같은 칸을 소프트맥스에서 뺍니다. 상품 벡터는 미리 만들어 색인에 두고, 다시 학습하면 같은 사상으로 색인을 다시 만듭니다. 열린 RTB 의 DSP 는 경매에 이긴 노출의 클릭만 보고, 입찰 요청에는 검색어 대신 지면의 맥락이 옵니다. 그래서 지면 맥락과 클릭한 소재의 쌍이 적고, 검증 쌍을 떼어 두기도 빠듯합니다. 두 무대 모두 온도와 체크포인트는 학습 쌍이 아니라 떼어 둔 검증 쌍의 recall@k 로 고릅니다.',
    title: '임베딩 모델 파인튜닝: sentence-BERT 에서 contrastive 학습으로',
    excerpt: '지훈 씨가 모델 팀 44주째에, 23주째의 장난감 임베딩을 같이 클릭된 낱말 쌍으로 고칩니다. 같은 카테고리의 짝 100개 가운데 90개는 칸을 하나도 나누지 않았고, 스니커즈와 운동화의 코사인은 0.000 이었습니다. 가상 양성 쌍 200개를 학습 160개와 검증 40개로 나누고, 384칸 위의 8차원 사상 하나를 질의와 짝에 같이 씁니다. in-batch negatives 와 온도 0.05 로 40에포크 학습하자 검증 recall@5 가 0.100 에서 0.675 로 올랐습니다. 스니커즈와 운동화의 코사인은 -0.397 에서 0.685 가 되었습니다. 온도 0.2 와 1.0 은 검증 쌍을 모두 찾았고, 1.0 은 카테고리 안 코사인의 평균이 1.000 이 되었습니다.',
    date: '2026-12-05',
    categories: ['LLM & Agents', 'ML Infrastructure'],
    tags: ['Embedding', 'Fine-tuning', 'Two-Tower'],
    contentUrl: 'posts/embedding-model-finetuning.md',
    series: 'llm-training-track'
  },
  {
    id: 'knowledge-distillation',
    world: 'both',
    worldNote: '세 증류의 셈과 서빙 값은 두 무대가 같습니다. 다른 것은 학생이 판정하는 자리와 교사를 열 수 있는 범위입니다. 담장 안은 학생을 경매 점수 계산 안에 두고, 교사가 자기 모델이면 확률과 내부 벡터를 꺼낼 수 있습니다. 열린 RTB 의 DSP 는 입찰 응답 시간 안에 학생이 판정합니다.',
    worldPractical: '담장 안의 플랫폼은 검색어와 광고 쌍마다 학생의 점수를 경매 점수 계산에 넣습니다. 교사가 플랫폼이 직접 돌리는 모델이면 출력 확률과 내부 벡터를 꺼낼 수 있어, 세 방법을 모두 쓸 수 있습니다. 임베딩 증류의 학생은 교사의 헤드를 그대로 쓰므로, 교사를 다시 학습하면 학생도 같이 다시 배웁니다. 열린 RTB 의 DSP 는 입찰 요청마다 정해진 시간 안에 답해야 해서, 요청 때는 학생만 판정합니다. 교사가 답 글자만 주는 API 라면 라벨 증류만 쓸 수 있으니, 학습 쌍을 넉넉히 받아 둡니다. 두 무대 모두 서빙 값은 학생이 정하고, 방법은 교사를 어디까지 열 수 있느냐와 받을 수 있는 쌍의 수로 고릅니다.',
    title: '지식 증류: 큰 모델의 답을 작은 모델에 옮기는 세 방법',
    excerpt: '지훈 씨가 모델 팀 43주째에, 큰 모델의 답을 작은 모델에 옮기는 세 방법을 같은 쌍으로 비교합니다. 가상 교사는 질의와 광고 쌍 2,000개에 상, 중, 하, 무관의 로짓을 냅니다. 교사의 답 글자만 배운 라벨 증류 학생은 50쌍 다섯 벌에서 평균 일치율 0.685 였습니다. 온도 2 의 소프트 타깃을 배운 로짓 증류는 0.755, 교사의 벡터를 따라 쓴 임베딩 증류는 0.758 이었습니다. 1,000쌍에서는 온도 1 과 4 의 로짓 증류까지 다섯 학생이 0.771~0.789 에 모였습니다. 서빙 100만 건은 작은 상용 모델 교사가 720,000원, CPU 서버 학생이 465원으로 1,550배 차이입니다.',
    date: '2026-12-04',
    categories: ['LLM & Agents', 'ML Infrastructure'],
    tags: ['Fine-tuning', 'Model Serving', 'LLM'],
    contentUrl: 'posts/knowledge-distillation.md',
    series: 'llm-training-track'
  },
  {
    id: 'rlhf-rlaif-grpo-reward-model',
    world: 'both',
    worldNote: '보상 모델, KL 벌점, GRPO 의 셈과 판정자를 고정하는 원칙은 두 무대가 같습니다. 다른 것은 판정자와 심사 기준을 누가 정하느냐입니다. 담장 안은 한 회사가 판정자, 정책, 게이트를 함께 굴려 버전을 고정합니다. 열린 RTB 의 DSP 는 매체와 거래소의 심사를 따로 받고, 그 기준은 DSP 밖에서 바뀔 수 있습니다.',
    worldPractical: '담장 안의 플랫폼은 카피를 쓰는 정책, 점수를 매기는 판정자, 노출 전 게이트를 모두 직접 굴립니다. 그래서 한 학습 동안 판정자 모델과 채점표의 버전을 고정하고, 끝난 뒤 모든 체크포인트를 같은 판정자로 다시 측정합니다. 심사 결과와 신고도 같은 회사에 쌓여, 게이트 통과율을 보상과 따로 측정하고 판정자 버전으로 사후 원인을 거슬러 갑니다. 열린 RTB 의 DSP 는 자기 판정자로 점수를 매긴 카피를 입찰 응답에 담아 보내고, 매체와 거래소의 심사를 따로 받습니다. 그 기준은 DSP 밖에서 바뀔 수 있어서, DSP 가 판정자를 고정해도 보상과 밖의 심사는 다른 기준입니다. 두 무대 모두 보상이 오른 것만으로 체크포인트를 고르지 않고, 게이트 통과율처럼 따로 측정한 값을 같이 봅니다.',
    title: 'RLHF, RLAIF, GRPO 와 보상 모델: 판정자를 보상으로 쓰면 무엇을 배우나',
    excerpt: '지훈 씨가 모델 팀 42주째에, 판정자의 점수로 카피 모델을 학습하면 무엇을 배우는지 봅니다. 가상 선호 쌍 20개로 배운 선형 보상 모델 A 는 글자 수 피처에 +2.79 를 줍니다. 판정자 쌍 8개를 빼고 배운 B 는 -0.32 를 줍니다. A 에 KL 벌점을 건 최적 정책에서 β 를 2 에서 0.25 로 내리자, 보상은 11.63 에서 17.77 로 올랐습니다. 같은 사이 통과율은 0.732 에서 0.000 이 되었습니다. GRPO 는 걸음마다 그룹으로 뽑은 카피 8개의 보상 평균(첫 그룹은 7.05)을 기준으로 이점을 셌고 60걸음 뒤 통과율은 0.031 이었습니다. A 로 60걸음 학습한 뒤 판정자를 B 로 바꾸자, 같은 정책의 적힌 보상이 14.95 에서 2.34 로 떨어졌습니다. 120걸음에 B 로 측정한 값은 2.40 으로, 처음부터 B 를 쓴 3.19 보다 낮았습니다.',
    date: '2026-12-03',
    categories: ['LLM & Agents', 'Measurement & Modeling'],
    tags: ['Fine-tuning', 'LLM Evaluation', 'LLM'],
    contentUrl: 'posts/rlhf-rlaif-grpo-reward-model.md',
    series: 'llm-training-track'
  },
  {
    id: 'sft-and-dpo',
    world: 'both',
    worldNote: 'SFT 와 DPO 의 셈과 체크포인트를 고르는 법은 두 무대가 같습니다. 다른 것은 선호 쌍의 출처 셋을 어디까지 모을 수 있느냐입니다. 담장 안은 광고주 편집과 심사 결과가 한 회사에 쌓입니다. 열린 RTB 의 DSP 는 매체 쪽의 심사 결과를 받지 못할 수 있습니다.',
    worldPractical: '담장 안의 플랫폼은 카피를 만들고 게이트와 판정자에 넣은 뒤 자기 지면에 노출합니다. 광고주가 고친 카피와 심사에서 빠진 카피도 같은 회사에 쌓여, 게이트 쌍과 판정자 쌍과 편집 쌍을 한 곳에서 모읍니다. 쌍마다 출처를 적어 두면, 판정자 쌍이 긴 카피를 가르치는 것 같은 버릇을 학습 전에 셀 수 있습니다. 열린 RTB 의 DSP 는 카피를 판정해 입찰 응답에 담아 보내고, 게이트 쌍과 판정자 쌍은 DSP 안에서 만듭니다. 매체 쪽의 심사 결과는 오지 않을 수 있어서, 심사에서 빠진 카피로 쌍을 만들기 어렵습니다. 두 무대 모두 체크포인트는 손실이 아니라 통과율처럼 따로 측정한 값으로 고릅니다.',
    title: 'SFT 와 DPO: 선호 쌍이 모델을 어느 쪽으로 미는지 손으로 계산',
    excerpt: '지훈 씨가 모델 팀 41주째에 카피를 쓰는 모델을 선호 쌍으로 학습합니다. 토큰 12개짜리 유니그램 모델에서 SFT 한 걸음은 chosen 과 함께 rejected 도 -12.425 에서 -12.121 로 올렸습니다. 같은 시작점에서 DPO 한 걸음은 chosen 을 올리고 rejected 를 내렸고, 공유 토큰은 0.000 움직였습니다. 가상 선호 쌍 20개의 DPO 손실은 정책과 참조 모델의 로그 확률 넷으로 셉니다. d02 는 margin -0.080, 손실 0.734, 무게 0.520 이었고, 판정자 쌍 8개는 chosen 이 평균 14.4자 길었습니다. 피처 셋의 가중치를 300걸음 학습하자 손실은 0.693 에서 0.354 로 줄었습니다. 통과율은 50걸음의 0.597 에서 0.008 로 떨어졌습니다. LoRA 는 4096 × 4096 행렬 하나에서 r 이 8 이면 0.39% 만 학습합니다.',
    date: '2026-12-02',
    categories: ['LLM & Agents', 'Measurement & Modeling'],
    tags: ['Fine-tuning', 'LLM'],
    contentUrl: 'posts/sft-and-dpo.md',
    series: 'llm-training-track'
  },
  {
    id: 'coding-agent-experiments',
    world: 'both',
    worldNote: '계획, 구현, 실행, 보고의 순서와 훅의 꼴은 두 무대가 같습니다. 다른 것은 실험이 읽는 기록과, 결과가 광고비에 닿는 자리입니다. 담장 안은 회원 로그와 광고 서버가 한 회사에 있습니다. 열린 RTB 의 DSP 는 받은 입찰 요청과 이긴 경매의 기록으로 실험합니다.',
    worldPractical: '담장 안의 플랫폼에서는 에이전트가 같은 저장소에서 회원 단위의 원본 로그를 여는 명령도 칠 수 있습니다. 그래서 훅의 규칙에 원본 로그를 여는 명령과 서빙 설정을 바꾸는 명령을 더하고, 사람의 승인은 병합과 서빙 배포 앞에 둡니다. 열린 RTB 의 DSP 는 진 경매의 낙찰가를 보지 못해, 에이전트의 실험도 입찰 기록을 다시 돌리는 오프라인 실험이 됩니다. 입찰기는 거래소의 요청에 정해진 시간 안에 답해야 해서, 입찰 코드를 바꾸면 응답 시간과 지출이 함께 바뀝니다. 사람의 승인은 입찰기에 새 코드가 올라가기 전에 둡니다.',
    title: '코딩 에이전트로 실험 돌리기: 계획, 구현, 실행, 보고를 스킬과 훅으로',
    excerpt: '지훈 씨가 모델 팀 40주째에, 31주째 관심사 사전 실험을 맡긴 Claude Code 세션을 다시 봅니다. 계획서의 칸과 Task 마다의 순서는 스킬이 정했고, 구현자는 Task 4 의 브리프 하나만 받았습니다. 생성기는 투표 기록이 없으면 심판 프롬프트를 만들지 않았고, 투표 뒤에는 keep 이 다른 키워드 4개만 심판에게 보냈습니다. 모델 기록 셋은 기록 도구가 측정한 662초였고, 시작에서 커밋까지는 약 44분이었습니다. git 규칙 넷을 PreToolUse 훅의 판단 함수로 옮기자 예시 다섯 가운데 셋이 종료 코드 2 로 막혔습니다. 사람은 계획서를 승인했고, 병합과 push 는 마지막 전체 검토 뒤로 미리 승인했습니다.',
    date: '2026-12-01',
    categories: ['LLM & Agents', 'Software Engineering'],
    tags: ['Agent', 'Workflow', 'Git'],
    contentUrl: 'posts/coding-agent-experiments.md',
    series: 'llm-ads-track'
  },
  {
    id: 'generative-retrieval-semantic-id',
    world: 'both',
    worldNote: '코드 셋을 만들고 빔으로 꺼내는 셈은 두 무대가 같습니다. 다른 것은 코드를 받는 대상과 생성 모델이 읽을 기록입니다. 담장 안은 상품과 광고와 회원의 기록을 한곳에서 학습합니다. 열린 RTB 의 DSP 는 자기 캠페인의 소재로만 코드를 만들고, 쿠키에 쌓인 기록이 짧습니다.',
    worldPractical: '담장 안의 플랫폼은 상품 이름과 설명, 이미지로 내용 벡터를 만들고 코드북을 학습합니다. 새 광고는 등록하는 날 코드를 받아, 같은 리프의 후보로 바로 나올 수 있습니다. 코드북을 다시 학습하면 상품의 코드가 바뀔 수 있어서, 코드북과 생성 모델은 한 버전으로 묶어 내보냅니다. 열린 RTB 의 DSP 는 자기 캠페인의 소재에만 코드를 붙이고, 매체의 상품 목록은 보지 못합니다. 쿠키가 지워지면 회원의 기록이 짧아져서, 지면의 글을 질의로 쓰는 방법을 함께 둡니다. 입찰 요청에 답할 시간 안에 빔 탐색과 생성 모델이 끝나야 합니다.',
    title: '생성형 검색과 Semantic ID: 광고를 코드 몇 개로 적고 생성해 꺼내기',
    excerpt: '지훈 씨가 모델 팀 39주째에 상품 300건을 코드 셋으로 적습니다. 384차원 벡터를 단마다 중심 16개의 k-means 로 나누고, 잔차를 다음 단에서 다시 나눴습니다. 잔차 길이 평균은 1.000 에서 0.748 로 줄었습니다. 단마다 같은 상품에서 출발하는 규칙 탓에 셋째 단은 길이 0 인 초기 중심에 284건이 몰려, 코드 셋이 147가지였습니다. 코드 셋이 같은 상품은 넷째 자리로 구분했습니다. 회원 A 가 본 상품 셋의 평균 벡터로 빔 3 을 돌려 10건을 꺼냈고, 전수 코사인 상위 10건과 겹친 것은 1건이었습니다. 새 상품 10건은 노출 기록 없이 바로 코드를 받았고, 그 가운데 2건은 회원 A 의 빔이 꺼냈습니다.',
    date: '2026-11-30',
    categories: ['LLM & Agents', 'Measurement & Modeling'],
    tags: ['Embedding', 'LLM', 'Two-Tower'],
    contentUrl: 'posts/generative-retrieval-semantic-id.md',
    series: 'llm-ads-track'
  },
  {
    id: 'workflow-vs-autonomous-loop',
    world: 'both',
    worldNote: '워크플로와 자율 루프를 고르는 기준은 두 무대가 같습니다. 다른 것은 작업이 닿는 데이터와, 일을 맡기는 에이전트가 같은 회사 안에 있느냐입니다. 담장 안은 캠페인, 통계, 입찰가 API 와 에이전트가 한 회사에 있습니다. 열린 RTB 의 DSP 는 입찰 경로 밖에서 자기 캠페인 설정을 고치고, 바깥 에이전트는 카드로만 압니다.',
    worldPractical: '담장 안의 플랫폼은 캠페인 설정, 통계, 입찰가 API 를 모두 가져, 순서가 정해진 밤 작업을 워크플로로 둡니다. 광고주의 미리 승인은 같은 플랫폼의 광고주 화면에서 받고, 승인 데이터의 규칙으로 적습니다. 타겟 에이전트와 카피 에이전트가 다른 팀의 것이어도, 카드의 인증 필드는 회사 안의 방식으로 정합니다. 열린 RTB 의 DSP 는 입찰 요청에 짧은 시간 안에 답해야 해서, LLM 을 부르는 작업은 입찰 경로 밖에서 돕니다. 바깥 회사의 에이전트에게 일을 맡기면, 그 에이전트가 하는 일은 카드에 적힌 만큼만 압니다. 그래서 오케스트레이터는 받은 작업의 상태와 결과물을 쓰기 전에 검사합니다.',
    title: '워크플로와 자율 루프: 비용, 지연, 예측 가능성으로 고르는 기준',
    excerpt: '지훈 씨가 모델 팀 38주째에, 목표 ROAS 아래 캠페인의 입찰가를 내리는 밤 작업을 두 방식으로 10번씩 돌립니다. 서버와 승인 검사는 37주째 편의 코드를 그대로 옮겼습니다. 가짜 LLM 이 확률표로 다음 도구를 고르는 자율 루프는 LLM 을 run 마다 3~5번 불렀습니다. 코드가 순서를 정한 워크플로는 요약에 한 번만 불렀습니다. 28주째 기록의 호출 시간을 빌려 세면 run 하나는 중앙값 7,236.5ms 와 1,712.5ms 였습니다. 최종 입찰가는 자율 루프가 세 가지, 워크플로가 한 가지였습니다. 자율 루프에서 러닝화를 내린 run 은 5번이었습니다. A2A 로 맡긴 일은 COMPLETED 와 REJECTED 같은 작업 상태로 돌아왔습니다.',
    date: '2026-11-29',
    categories: ['LLM & Agents', 'Software Engineering'],
    tags: ['Agent', 'Workflow', 'System Design'],
    contentUrl: 'posts/workflow-vs-autonomous-loop.md',
    series: 'llm-ads-track'
  },
  {
    id: 'advertiser-agent-mcp',
    world: 'both',
    worldNote: 'MCP 서버로 도구를 내놓고 승인과 가드레일을 두는 꼴은 두 무대가 같습니다. 다른 것은 서버가 닿는 데이터입니다. 담장 안은 플랫폼의 캠페인, 통계, 입찰가가 한 회사에 있습니다. 열린 RTB 의 DSP 는 입찰 경로 밖에서 자기 캠페인 설정만 도구로 내놓습니다.',
    worldPractical: '담장 안의 플랫폼은 캠페인 설정, 통계, 입찰가 API 를 모두 가져 MCP 서버 하나로 내놓을 수 있습니다. 광고주는 로그인으로 알아보고, 승인 버튼은 광고주 화면 안에 둡니다. 서버는 요청의 인증 정보로 그 계정의 캠페인만 보여 줍니다. 열린 RTB 의 DSP 는 입찰 요청에 짧은 시간 안에 답해야 해서, 에이전트는 입찰 경로 밖에서 캠페인 설정을 고칩니다. 거래소와 매체의 데이터는 도구로 부를 수 없습니다. 대행사가 여러 광고주를 맡으면, 서버가 보여 줄 캠페인을 광고주 계정마다 나눕니다.',
    title: '광고주 에이전트: 캠페인 설정을 대화로 하면 무엇이 열리고 막히나',
    excerpt: '지훈 씨가 모델 팀 37주째에, 서연 씨가 대화로 캠페인을 손보는 에이전트를 MCP 서버로 만듭니다. 한 프로세스 안의 서버는 MCP 명세 2026-07-28 버전을 따라 JSON-RPC 요청 셋에 답합니다. 쓰기를 끈 서버의 도구 목록에는 읽기 도구 둘만 나오고, 서연 씨의 서버는 c1 만 보여 줍니다. 「러닝화 캠페인 ROAS 가 목표보다 낮습니다」는 읽기 둘, 10% 인하 제안, 승인을 거쳐 4단계에 끝났습니다. 입찰가는 20,000원에서 18,000원이 되었습니다. 승인 기록이 없는 쓰기는 호스트가, 승인한 35% 인하는 서버의 가드레일이, 쓰기를 끈 서버의 set_bid 는 도구 목록이 막았습니다.',
    date: '2026-11-28',
    categories: ['LLM & Agents', 'Bidding & Auction'],
    tags: ['Agent', 'LLM', 'Auto-Bidding'],
    contentUrl: 'posts/advertiser-agent-mcp.md',
    series: 'llm-ads-track'
  },
  {
    id: 'generated-copy-judging-system',
    world: 'both',
    worldNote: '세 겹의 판정과 캐스케이드의 셈은 두 무대가 같습니다. 다른 것은 노출 뒤의 신호가 판정 기록과 이어지는 범위입니다. 담장 안은 카피 id 하나로 클릭, 심사 결과, 신고까지 잇습니다. 열린 RTB 의 DSP 는 입찰의 crid 와 거래소의 통지로 이긴 카피를 압니다.',
    worldPractical: '담장 안의 플랫폼은 카피를 만들고 게이트와 판정자에 넣은 뒤 자기 지면에 노출합니다. 클릭, 전환, 심사 결과, 신고가 한 회사 안에 쌓여, 노출 로그의 카피 id 로 판정 기록까지 거슬러 갑니다. 사후 원인 귀속에서 찾은 카피는 사람 라벨에 더해 다음 판정자를 측정합니다. 열린 RTB 의 DSP 는 판정한 카피를 입찰 응답에 담고, OpenRTB 의 crid 에 creative id 를 적습니다. 거래소가 부르는 낙찰 통지와 과금 통지로 이긴 카피를 알지만, 매체 쪽의 심사 결과와 신고는 오지 않을 수 있습니다. 두 무대 모두 판정 결과와 함께 판정자의 모델과 채점표 버전을 남깁니다.',
    title: '생성 문구 판정 체계: 노출 전 게이트, 오프라인 비교, 사후 원인 귀속',
    excerpt: '지훈 씨가 모델 팀 36주째에 지난주 게이트를 지난 카피 35개를 판정합니다. qwen3.5:27b 에게 채점표로 다섯 번씩 채점하게 하자 28개는 다섯 번 모두 같은 점수였고 7개가 흔들렸습니다. 판정자는 거의 4 점과 5 점만 썼는데, 그 둘이 사람 라벨과 상관없이 나뉘어 중앙값과 가상 사람 라벨의 kappa 는 -0.00 이었습니다. 같은 자산의 카피 20쌍을 좌우를 바꿔 두 번씩 물으니 6쌍은 두 번 다 A 자리가 이겼습니다. 2 점 흔들린 카피 1개와 바뀐 6쌍, 항목 13/75 만 thinking 을 켠 비싼 판정자에게 넘기자 4쌍의 승자가 정해졌습니다. 캐스케이드는 3,054.6초로, 비싼 판정자로 다 볼 때를 평균 × 75개로 어림한 16,444.1초보다 훨씬 짧았습니다.',
    date: '2026-11-27',
    categories: ['LLM & Agents', 'Measurement & Modeling'],
    tags: ['LLM Evaluation', 'LLM'],
    contentUrl: 'posts/generated-copy-judging-system.md',
    series: 'llm-ads-track'
  },
  {
    id: 'grounded-ad-copy-generation',
    world: 'both',
    worldNote: '자산에서 인용해 쓰고 코드 게이트가 거르는 순서는 두 무대가 같습니다. 다른 것은 카피의 길이를 누가 정하느냐입니다. 담장 안은 플랫폼이 자기 광고 규칙으로 길이를 정합니다. 열린 RTB 의 DSP 는 입찰 요청마다 지면이 정한 길이에 맞춰 카피를 고릅니다.',
    worldPractical: '담장 안의 플랫폼은 광고주가 자산 텍스트를 올릴 때 카피를 만들고, 게이트를 지난 카피만 광고주에게 보입니다. 걸린 카피에는 게이트 이름이 남아, 심사 전에 고칠 곳을 알려 줍니다. 길이 상한은 플랫폼의 규칙이라, 한국어를 두 자로 세는 곳이면 길이 게이트도 그렇게 셉니다. 열린 RTB 의 DSP 는 여러 매체의 네이티브 지면에 입찰하고, 입찰 요청의 제목 자산에는 최대 길이가 적혀 옵니다. 그래서 게이트를 지난 카피를 길이별로 미리 갖고 있다가, 요청마다 길이에 맞는 것을 고릅니다. 두 무대 모두 카피는 요청이 오기 전에 미리 만들어 둡니다.',
    title: '광고 카피 생성: 근거를 인용해 쓰고 코드 게이트가 거른다',
    excerpt: '지훈 씨가 모델 팀 35주째에 서연 씨의 상품 설명으로 광고 카피를 씁니다. 광고주 자산 10개를 qwen3.5:27b 에 주고, 카피마다 자산에서 옮긴 구절을 quote 로 같이 받았습니다. 답 10개가 모두 읽혔고, 상품 사실이 없는 얇은 자산 둘은 no_generation 이었습니다. 카피 40개를 근거, 길이, 중복, 최상급 게이트에 차례로 넣자 35개가 남았습니다. 걸린 5개는 모두 quote 의 숫자 뒤에 공백이 끼어 자산의 글자와 달랐습니다. 남은 카피 가운데 13개는 자산의 구절 그대로였고, 범위가 빠진 「가장 가벼운」도 게이트를 지났습니다.',
    date: '2026-11-26',
    categories: ['LLM & Agents', 'Targeting & Audience'],
    tags: ['LLM', 'RAG', 'Prompting'],
    contentUrl: 'posts/grounded-ad-copy-generation.md',
    series: 'llm-ads-track'
  },
  {
    id: 'llm-user-embedding-features',
    world: 'both',
    worldNote: '새벽에 만든 유저 벡터를 요청 때 읽는 셈은 두 무대가 같습니다. 다른 것은 벡터를 찾는 키입니다. 담장 안은 로그인한 회원 번호로 거의 모든 회원의 벡터를 찾습니다. 열린 RTB 의 DSP 는 쿠키나 기기의 광고 ID 로 찾아서, 벡터가 없는 요청이 많습니다.',
    worldPractical: '담장 안의 플랫폼은 검색어와 읽은 글이 같은 회원 번호로 쌓여, 새벽 배치가 회원 전부의 벡터를 만들고 요청 때 그 번호로 읽습니다. 광고 벡터도 같은 인코더로 만들어 두 벡터의 버전을 맞춥니다. 새로 가입해 기록이 없는 회원은 벡터가 0 이라 기본 피처로만 확률을 매깁니다. 열린 RTB 의 DSP 는 지워졌거나 처음 보는 쿠키가 많아, 어제 만든 벡터를 찾을 키가 없는 요청이 흔합니다. 그래서 다시 오는 쿠키의 벡터만 새벽에 만들고, 처음 보는 쿠키에는 지면의 글로 광고를 고르는 방법을 함께 씁니다. 입찰 요청에도 답할 시간이 정해져 있어, 큰 LLM 을 요청마다 부를 수 없는 것은 같습니다.',
    title: 'LLM 유저 임베딩을 pCTR 피처로: 들어가는 자리와 얻는 것',
    excerpt: '지훈 씨가 모델 팀 34주째에 회원의 30일 기록을 64차원 유저 벡터로 바꿔 pCTR 랭커의 피처로 넣습니다. 장난감 인코더로 회원 2,000명의 문서를 새벽 배치처럼 한 번에 피처 스토어에 넣었고, 회원 1,400만 명이면 3.58GB 입니다. 유저 벡터와 광고 벡터의 코사인을 피처 하나로 더하자 시험 AUC 가 0.637 에서 0.670 으로 올랐습니다. 가짜 클릭을 만든 숨은 관심을 그대로 알아도 AUC 는 0.738 입니다. 기록의 LLM 호출 한 번은 thinking 을 끄고도 1,114ms 로, 모델 서버 예산 8ms 의 139배입니다. 노출마다 부르면 하루 9,302,400원 이상이고, 새벽 배치는 GPU 서버 한 대로 낙관적으로 어림해 6,425원입니다.',
    date: '2026-11-25',
    categories: ['LLM & Agents', 'ML Infrastructure'],
    tags: ['Embedding', 'pCTR', 'Model Serving'],
    contentUrl: 'posts/llm-user-embedding-features.md',
    series: 'llm-ads-track'
  },
  {
    id: 'llm-labeling-distillation',
    world: 'both',
    worldNote: '교사가 학습 데이터를 붙이고 학생이 서빙을 맡는 나눔은 두 무대가 같습니다. 다른 것은 학생이 판정하는 쌍과 클릭 라벨이 남는 범위입니다. 담장 안은 검색어와 광고 쌍의 학생 점수를 자기 경매의 점수에 곱합니다. 열린 RTB 의 DSP 는 지면의 글과 광고 쌍을 학생이 판정하고, 클릭은 이긴 경매의 노출에만 남습니다.',
    worldPractical: '담장 안의 플랫폼은 자주 들어오는 검색어와 광고 쌍 1만 건에 교사의 라벨을 받고, 날마다 새로 생기는 쌍은 학생이 판정합니다. 학생의 점수는 라벨 가중치 자리에 들어가 pCTR 과 입찰가에 곱해집니다. 근거 없는 주장은 학생의 피처에 없어서, 광고가 처음 들어올 때 광고마다 한 번 따로 검사합니다. 열린 RTB 의 DSP 는 미리 모아 둔 지면의 글과 자기 광고의 쌍에 교사의 라벨을 받습니다. 입찰 요청이 오면 학생이 그 쌍을 정해진 시간 안에 판정하고, 판정 한 번에 2초가 넘는 교사는 그 자리에 들어가지 못합니다. 클릭은 이긴 경매의 노출에만 남아서, 관련성 라벨이 학습 데이터를 클릭보다 넓게 잡아 줍니다.',
    title: 'LLM 라벨링과 증류: 관련성 라벨 1만 건으로 작은 랭커를 학습하기',
    excerpt: '지훈 씨가 모델 팀 33주째에 qwen3.5:27b 의 관련성 판정을 작은 랭커로 옮깁니다. 앞 글의 기록에서 판정 한 번은 평균 2.73초였고, 가상 단가로 라벨 1만 건은 작은 상용 모델 2,138원이었습니다. 규칙으로 라벨을 붙이고 500건을 뒤집는 가짜 교사가 1만 쌍에 라벨을 붙였습니다. 피처 여섯의 로지스틱 회귀가 학생으로 그 라벨을 배웠습니다. 학생은 시험 2,000쌍에서 교사와 92.0% 가 같았고, kappa 는 0.84 였습니다. 다른 161쌍 가운데 102쌍은 뒤집은 라벨, 48쌍은 학생이 볼 수 없는 근거 없는 주장이었습니다. 라벨 100만 건은 학생이 CPU 서버 한 대로 465원이고, 교사의 라벨과 가짜 클릭은 36.1% 가 달랐습니다.',
    date: '2026-11-24',
    categories: ['LLM & Agents', 'Measurement & Modeling'],
    tags: ['LLM', 'Fine-tuning', 'Ad Ranking'],
    contentUrl: 'posts/llm-labeling-distillation.md',
    series: 'llm-ads-track'
  },
  {
    id: 'llm-labels-code-ranker',
    world: 'both',
    worldNote: '판정은 모델이, 순위는 코드가 맡는 나눔은 두 무대가 같습니다. 다른 것은 라벨을 어떤 쌍에 붙이고, 그 가중치가 누구의 점수에 들어가느냐입니다. 담장 안은 검색어와 광고 쌍의 라벨을 자기 경매의 점수에 곱합니다. 열린 RTB 의 DSP 는 지면과 광고 쌍의 라벨을 입찰할 광고와 입찰가를 정하는 데 씁니다.',
    worldPractical: '담장 안의 플랫폼은 검색어와 광고와 경매를 모두 가져, 검색어와 광고 쌍마다 라벨을 받고 그 가중치를 경매 점수에 곱합니다. 판정 한 번은 응답 예산보다 훨씬 길어서, 자주 오는 쌍의 라벨은 미리 받아 저장해 두고 요청이 오면 읽습니다. 라벨과 함께 받은 이유 코드와 근거 id 는 정책으로 거른 광고를 검수할 때 씁니다. 열린 RTB 의 DSP 는 검색어 대신 입찰 요청이 가리키는 지면의 글을 봅니다. 그래서 지면과 광고 쌍에 라벨을 붙이고, exclude 는 그 지면에 입찰하지 않는다는 뜻이 됩니다. 거래소는 DSP 가 낸 입찰가로 승자를 정하므로, 라벨은 DSP 안의 선택에만 들어갑니다.',
    title: 'LLM 라벨과 코드 랭커: 판정은 LLM 이, 순위는 코드가',
    excerpt: '지훈 씨가 모델 팀 32주째에 「러닝화 추천」의 광고 후보 30개를 qwen3.5:27b 에게 하나씩 판정하게 합니다. 하나씩 받은 답은 정답과 17/30 이 맞았고, kappa 는 0.45 였으며, low 는 한 번도 나오지 않았습니다. 근거 없이 성능, 가격, 인기를 내세운 광고 3개는 모두 policy_risk 로 걸렀고, 근거 id 도 그 문장을 가리켰습니다. 순위는 코드가 라벨 가중치 × pCTR × 입찰가로 정했고, 상위 5개가 모두 high 였습니다. 라벨 없이 정한 상위 5개와 비교하면 4개가 바뀌어, 서연 씨 러닝화가 9위에서 3위로 올라왔습니다. 30개를 한 번에 맡긴 목록은 맞은 라벨이 10/30 이었고, 출력 상한 400 토큰에서는 답이 잘려 읽지 못했습니다.',
    date: '2026-11-23',
    categories: ['LLM & Agents', 'Measurement & Modeling'],
    tags: ['LLM', 'Ad Ranking', 'LLM Evaluation'],
    contentUrl: 'posts/llm-labels-code-ranker.md',
    series: 'llm-ads-track'
  },
  {
    id: 'interest-audience-library',
    world: 'both',
    worldNote: '거르고 묶고 회원 수로 자르는 순서는 두 무대가 같습니다. 다른 것은 키워드가 어디서 오고, 최소 크기를 무엇의 수로 세느냐입니다. 담장 안은 회원의 검색어를 회원 번호로 세고, 열린 RTB 의 DSP 는 지면과 데이터 회사의 세그먼트를 쿠키나 광고 ID 로 셉니다.',
    worldPractical: '담장 안의 플랫폼은 회원이 쓴 검색어를 회원 번호와 함께 남겨, 키워드 사전과 오디언스 크기를 직접 셉니다. 새 검색어가 쌓일 때마다 사전을 다시 만들고, 두 투표의 답이 다른 키워드만 심판에게 보내면 비용이 다른 답의 수만큼만 듭니다. 건강 키워드는 묶기 전에 빠져야 해서, 모델의 거르기 뒤에도 코드 거르기를 둡니다. 열린 RTB 의 DSP 는 검색창이 없어 지면의 글과 데이터 회사의 세그먼트로 사전을 채웁니다. 세그먼트 이름은 IAB Audience Taxonomy 같은 표준 분류에 맞춥니다. 크기는 사람이 아니라 쿠키나 광고 ID 의 수라는 것도 함께 적습니다.',
    title: '관심사 사전 만들기: 로그 키워드가 이름 붙은 오디언스가 되기까지',
    excerpt: '지훈 씨가 모델 팀 31주째에 검색 키워드 120개로 관심사 사전을 만듭니다. qwen3.5:27b 에게 남길지 거를지를 temperature 0 과 0.7 로 두 번 물었습니다. keep 이 다른 4개만 thinking 을 켠 심판에게 보냈습니다. 최종 결정은 정답과 112개가 맞았습니다. 틀린 8개 가운데 7개는 두 투표가 같은 답을 내서 심판에게 가지 않은 키워드였습니다. 남은 94개는 모델이 그룹 9개로 나누고 영어 이름을 붙였고, 코드의 나누기와 최소 크기 규칙은 아무것도 바꾸지 않았습니다. 가장 큰 office_supplies 795명 가운데 713명은 noise 인 번역기를 검색한 회원이었습니다.',
    date: '2026-11-22',
    categories: ['LLM & Agents', 'Targeting & Audience'],
    tags: ['LLM', 'Segmentation', 'LLM Evaluation'],
    contentUrl: 'posts/interest-audience-library.md',
    series: 'llm-ads-track'
  },
  {
    id: 'keyword-expansion-strategies',
    world: 'both',
    worldNote: '사전에서 고르고 코드가 거르는 순서는 두 무대가 같습니다. 다른 것은 사전이 어디서 오고, 고른 키워드로 무엇을 고르느냐입니다. 담장 안은 검색 기록으로 사전을 만들고, 열린 RTB 의 DSP 는 키워드를 지면의 글과 맞춥니다.',
    worldPractical: '담장 안의 플랫폼은 회원이 쓴 검색어를 자기 서버에 남겨, 키워드 사전과 하루 검색 수를 직접 만듭니다. 고른 키워드는 검색 광고로 사고, 그 말을 검색한 회원을 찾는 질의로도 씁니다. 회원을 찾는 데 쓰기 전에 health 키워드는 코드가 뺍니다. 열린 RTB 의 DSP 에는 검색창이 없어서, 키워드는 입찰 요청이 가리키는 지면의 글과 맞출 낱말이 됩니다. 그래서 사전에는 검색 수 대신 그 낱말이 든 지면의 요청 수를 적게 됩니다. 거르는 함수는 두 무대가 같이 씁니다.',
    title: '키워드 확장 전략: 광고 하나에서 전략 일곱으로 키워드를 넓히기',
    excerpt: '지훈 씨가 모델 팀 30주째에 서연 씨 러닝화의 상품 설명과 키워드 120개를 qwen3.5:27b 에 줍니다. 모델은 전략 일곱의 키워드를 지어내지 않고 사전의 id 로 고릅니다. 한 번에 일곱을 맡기면 direct 를 런솔 라이트라는 그 상품으로 읽어, 러닝화 같은 정답 direct 를 하나도 맞히지 못했습니다. thinking 을 끄고 전략마다 따로 부르면 맞은 수의 합이 27개에서 30개로 늘었지만, 전략끼리 id 14개가 겹쳤습니다. problem_goal 은 네 설정 모두 무릎통증 같은 health 키워드를 끌어왔습니다. 코드가 겹침을 하나로 남기고 health 와 noise 를 뺀 최종 목록은 34, 15, 30, 26개였습니다.',
    date: '2026-11-21',
    categories: ['LLM & Agents', 'Targeting & Audience'],
    tags: ['LLM', 'Prompting', 'Targeting'],
    contentUrl: 'posts/keyword-expansion-strategies.md',
    series: 'llm-ads-track'
  },
  {
    id: 'users-as-documents',
    world: 'both',
    worldNote: '문서를 쓰고 키워드로 검색해 순위로 합치는 셈은 두 무대가 같습니다. 다른 것은 회원의 검색어와 행동을 누가 같은 번호로 갖고 있느냐입니다. 담장 안은 검색창과 피드를 한 회사가 갖고, 열린 RTB 의 DSP 는 자기가 받은 입찰 요청만 압니다.',
    worldPractical: '담장 안의 플랫폼은 회원이 쓴 검색어와 읽은 글을 같은 회원 번호로 갖고 있습니다. 그래서 회원마다 문서를 쓰고 매일 밤 색인을 새로 만들 수 있습니다. 광고주는 키워드만 건네고, 검색이 고른 명단은 세그먼트 번호가 되어 회원 프로필에 적힙니다. 건강 같은 민감한 검색어는 질의에서 빼고, 문서에서 무엇을 뺄지는 광고 정책과 함께 정합니다. 열린 RTB 의 DSP 는 검색창을 보지 못하고, 입찰 요청의 지면 카테고리와 앱 이름을 쿠키나 광고 ID 마다 쌓을 수 있을 뿐입니다. 그래서 같은 키워드도 사람의 기록보다 입찰 요청이 가리키는 지면의 글과 맞춰 보기 쉽습니다.',
    title: '유저를 문서로: 광고 키워드로 사람을 검색하는 역방향 검색',
    excerpt: '지훈 씨가 모델 팀 29주째에 회원 2,000명의 30일 행동을 회원마다 문서 한 편으로 적습니다. 서연 씨 러닝화 광고의 키워드를 전략 셋으로 나눠 BM25 로 검색하고, 세 목록을 RRF 로 합쳐 앞 200명을 자릅니다. 러닝화를 12번 검색한 회원 A 는 행동 낱말로 문서가 길어 direct 목록에서 49위였습니다. 그 목록 하나에만 들어 합친 순위는 171위였습니다. 검색 200명은 세그먼트 317 의 229명과 165명이 겹쳤고, 다음 30일 구매자 비율은 20.5% 와 20.1% 로 비슷했습니다. 질의 낱말을 검색한 적 없는 세그먼트 회원 17명은 검색이 찾지 못했습니다.',
    date: '2026-11-20',
    categories: ['LLM & Agents', 'Targeting & Audience'],
    tags: ['Targeting', 'Segmentation', 'Elasticsearch'],
    contentUrl: 'posts/users-as-documents.md',
    series: 'llm-ads-track'
  },
  {
    id: 'nl-to-targeting-query',
    world: 'both',
    worldNote: '판정, 조건 추출, 쿼리, 답의 네 단계와 허용 목록의 쓰임은 두 무대가 같습니다. 다른 것은 허용 목록에 넣을 수 있는 필드와 쿼리가 도는 데이터입니다. 담장 안은 노출 기록까지 필드로 더할 수 있고, 열린 RTB 의 DSP 는 자기가 이긴 경매의 노출만 압니다.',
    worldPractical: '담장 안에서는 플랫폼이 회원의 행동, 나이, 지역과 광고 노출 기록을 같은 회원 번호로 갖고 있습니다. 그래서 노출 횟수 필드를 더하면 「우리 광고 안 본」 같은 요청도 조건이 됩니다. 그때는 두 시스템 메시지와 코드의 허용 목록, 템플릿을 같이 고칩니다. 민감한 정보를 막는 줄은 플랫폼의 광고 정책과 같은 쪽을 봅니다. 열린 RTB 의 DSP 는 쿠키나 기기의 광고 ID 로 사람을 알아보고, 자기가 이긴 경매의 노출만 기록합니다. 그래서 같은 요청도 그 DSP 가 보인 적이 없다는 뜻에 그칩니다. 명단은 두 무대 모두 캠페인을 걸 때 만들어서, 판정과 조건 두 번의 호출은 입찰 응답 시간과 상관이 없습니다.',
    title: '자연어 → 타겟 조건: 의도 분류와 조건 추출로 쿼리를 만드는 워크플로',
    excerpt: '지훈 씨가 모델 팀 28주째에 서연 씨의 요청 30개를 받습니다. 18주째에는 문장마다 판정과 조건을 한 번에 받았지만, 이번에는 두 번으로 나눠 묻고 쿼리와 답은 코드가 씁니다. 판정만 따로 물은 답은 24/30 을 맞혀, 한 번에 물은 25/30 보다 하나 적었습니다. 두 기록 모두 노출 이력이 붙은 일부 지원 5개를 불가로 보았고, 받으면 안 되는 요청을 받은 답은 0개였습니다. 조건 단계는 「러닝화 살 사람」에 구매 조건 하나를 더 붙여 명단을 441,000명에서 84,000명으로 줄였습니다. 나눠서 얻은 것은 정답 수가 아니라, 단계마다 따로 채점하고 고칠 수 있게 된 것입니다. 쿼리는 코드가 허용 목록을 확인한 뒤 쓰고, 거절과 일부 지원은 고정 템플릿으로 답합니다.',
    date: '2026-11-19',
    categories: ['LLM & Agents', 'Targeting & Audience'],
    tags: ['LLM', 'Targeting', 'Prompting'],
    contentUrl: 'posts/nl-to-targeting-query.md',
    series: 'llm-ads-track'
  },
  {
    id: 'llm-cost-cache-nondeterminism',
    world: 'both',
    worldNote: '값을 세는 식과 흔들림을 측정하는 법은 두 무대가 같습니다. 다른 것은 요청 수가 어디서 오고, 답이 바뀌면 누가 보는지입니다. 담장 안은 광고주 화면의 질문을 세고, 열린 RTB 는 입찰 밖의 일을 셉니다.',
    worldPractical: '담장 안에서는 광고주가 캠페인 화면에서 묻는 질문이 한 회사의 서버로 옵니다. 그래서 하루 요청 수와 시스템 메시지를 그 회사가 정하고, 앞부분을 같게 두어 캐시에 맞히기 쉽습니다. 답이 바뀌면 광고주가 보므로 숫자 답은 temperature 0 으로 받습니다. 열린 RTB 의 DSP 는 입찰 요청에 짧은 시간 안에 답해야 해서, 요청마다 모델을 부르지 않습니다. 그래서 모델은 지면 분류처럼 미리 하는 일에 쓰고, 값은 그 일의 건수로 셉니다. 분류 결과는 저장해 다시 씁니다.',
    title: '비용, 캐시, 비결정성: 하루 100만 요청의 값과 같은 입력에 다른 답',
    excerpt: '지훈 씨가 모델 팀 27주째에 하루 100만 요청의 값을 셉니다. 가상 단가로 작은 모델 720,000원, 큰 모델 7,800,000원입니다. 시스템 메시지 1,000 토큰을 캐시에서 읽으면 큰 모델도 4,200,000원입니다. 같은 문제 다섯을 temperature 0 으로 10번씩 물으니 50개 답이 문제마다 같았습니다. temperature 0.7 로 물으니 1회차와 다른 회차가 answer 21/45, steps 42/45 였습니다.',
    date: '2026-11-18',
    categories: ['LLM & Agents'],
    tags: ['LLM', '입문'],
    contentUrl: 'posts/llm-cost-cache-nondeterminism.md',
    series: 'llm-basics-track'
  },
  {
    id: 'llm-as-a-judge',
    world: 'both',
    worldNote: '채점표와 kappa, 자리를 바꿔 다시 묻는 방법은 두 무대가 같습니다. 다른 것은 판정할 결과와 사람 라벨이 어디에 모여 있는지입니다. 담장 안은 한 회사 안에 있고, 열린 RTB 는 입찰 밖에서 판정합니다.',
    worldPractical: '담장 안에서는 검색 질의, 노출한 상품, 사람이 단 라벨이 모두 한 회사 안에 있습니다. 그래서 판의 결과를 판정이 채점하고, 같은 질의의 사람 라벨로 kappa 를 바로 측정할 수 있습니다. 광고 문구의 노출 전 게이트도 같은 회사 안에서 돌립니다. 열린 RTB 의 DSP 는 입찰 요청에 짧은 시간 안에 답해야 해서, 요청마다 판정을 부를 수 없습니다. 그래서 판정은 소재 검수나 지면과 광고의 어울림 채점처럼 입찰 전에 미리 하는 일에 씁니다. 사람 라벨도 DSP 가 따로 모아야 합니다.',
    title: 'LLM-as-a-Judge: 채점표로 채점하고 사람과 얼마나 맞는지 측정',
    excerpt: '지훈 씨가 모델 팀 26주째에 질의와 상품 쌍 50개의 채점을 모델에게 맡깁니다. 점수마다 뜻을 적은 채점표를 주고 1~5 점을 받아, 가상 사람 라벨 상, 중, 하와 비교했습니다. 일치율은 32/50 = 0.64, 우연 일치를 덜어 낸 Cohen\'s kappa 는 0.45 였습니다. 사람이 중을 단 15쌍은 모두 하로 판정되었습니다. 상품 둘의 짝비교 20쌍은 자리를 바꿔 두 번 물었습니다. 18쌍은 두 번 다 사람과 같은 쪽을 골랐고, 2쌍은 두 번 다 A 자리가 이겼습니다.',
    date: '2026-11-17',
    categories: ['LLM & Agents'],
    tags: ['LLM Evaluation', 'LLM'],
    contentUrl: 'posts/llm-as-a-judge.md',
    series: 'llm-basics-track'
  },
  {
    id: 'tool-use-agent-loop',
    world: 'both',
    worldNote: '도구를 고르고 실행하는 루프는 두 무대가 같습니다. 다른 것은 도구가 닿는 데이터와 루프를 돌릴 시간입니다. 담장 안은 설정과 통계가 한 회사에 있고, 열린 RTB 는 입찰 경로 밖에서 돌립니다.',
    worldPractical: '담장 안에서는 캠페인 설정, 어제 통계, 입찰가를 바꾸는 API 가 모두 한 회사 안에 있습니다. 그래서 get_stats 와 set_bid 를 같은 회사의 API 로 만들 수 있습니다. 광고주 화면 안의 도우미가 도구를 부르고, 바꾸기 전에 광고주의 확인을 받기도 쉽습니다. 열린 RTB 의 DSP 는 입찰 요청에 짧은 시간 안에 답해야 해서, 요청마다 루프를 돌릴 수 없습니다. 그래서 에이전트는 입찰 전에 DSP 안의 캠페인 설정을 손보고, 입찰은 고친 값을 씁니다.',
    title: 'Tool use 와 에이전트 루프: LLM 이 고르고 코드가 실행한다',
    excerpt: '지훈 씨가 모델 팀 25주째에 답 대신 도구를 불러 달라는 모델을 봅니다. 모델은 부를 도구와 입력을 적을 뿐이고, 실행은 코드가 합니다. 규칙으로 고르는 가짜 LLM 에 도구 셋과 가상 캠페인 셋을 줬습니다. 첫 과제는 4단계, 도구 호출 5번에 끝났고 러닝화 입찰가만 18000원이 되었습니다. 끝나지 않는 과제는 같은 호출 반복 검사가 5단계에서, 단계 상한이 6단계에서 멈췄습니다. 한 번에 20% 넘는 변경은 코드가 거부했고, 거부도 결과로 돌아갔습니다.',
    date: '2026-11-16',
    categories: ['LLM & Agents'],
    tags: ['Agent', 'LLM'],
    contentUrl: 'posts/tool-use-agent-loop.md',
    series: 'llm-basics-track'
  },
  {
    id: 'rag-basics',
    world: 'both',
    worldNote: '문서를 자르고 찾아 넣는 계산은 두 무대가 같습니다. 다른 것은 넣을 문서가 어디에 모여 있는지입니다. 담장 안은 한 회사 안에, 열린 RTB 는 여러 회사에 흩어져 있습니다.',
    worldPractical: '담장 안에서는 광고주가 올린 상품 설명과 정책, 도움말이 모두 한 회사 안에 있습니다. 그래서 문서를 자르고 벡터로 둔 색인을 하나로 만들 수 있습니다. 문서가 바뀌면 그 문서의 청크만 다시 만들어 넣습니다. 열린 RTB 의 DSP 는 지면을 가진 회사의 문서를 갖고 있지 않습니다. 그래서 RAG 는 광고주 도움말이나 소재 검수처럼 DSP 안의 문서로 하는 일에 씁니다. 입찰에 답할 시간이 짧아, 모델을 부르는 일은 입찰 전에 미리 합니다.',
    title: 'RAG: 검색한 문서를 넣고 답하게 하기, 근거 없는 문장 세기',
    excerpt: '지훈 씨가 모델 팀 24주째에 모델이 본 적 없는 상품 질문 20개를 받습니다. 가상 상품 문서 100건을 두 문장씩 잘라 청크 200개를 만들었습니다. 질문마다 코사인이 큰 청크 셋을 찾자 Context Recall 은 15/20 이었습니다. 청크 셋을 넣고 받은 답 20개는 모두 맞았습니다. 근거 대조는 15개 통과, 근거 없는 답은 0개였습니다. 검색이 놓친 5개는 모두 not_found 로 답했습니다.',
    date: '2026-11-15',
    categories: ['LLM & Agents'],
    tags: ['RAG', 'LLM', 'Embedding'],
    contentUrl: 'posts/rag-basics.md',
    series: 'llm-basics-track'
  },
  {
    id: 'embeddings-vector-search',
    world: 'both',
    worldNote: '벡터로 바꾸고 가까운 것을 찾는 계산은 두 무대가 같습니다. 다른 것은 질의 쪽 벡터를 무엇으로 만드는지입니다. 담장 안은 검색어와 회원의 행동으로, 열린 RTB 는 지면의 내용으로 만듭니다.',
    worldPractical: '담장 안에서는 사용자가 친 검색어와 로그인한 회원의 행동이 한 곳에 모입니다. 그래서 검색어 벡터와 유저 벡터를 둘 다 만들 수 있습니다. 상품 벡터는 미리 만들어 색인해 두고, 검색어 벡터만 요청 때 만듭니다. 열린 RTB 의 DSP 가 받는 입찰 요청에는 검색어가 거의 없고, 지면의 주소와 카테고리가 옵니다. 그래서 지면 글을 벡터로 바꿔 소재 벡터와 비교합니다. 입찰에 답할 시간이 짧아, 지면 벡터와 찾은 결과는 미리 만들어 둡니다.',
    title: '임베딩과 벡터 검색: 문장 하나가 384개 숫자가 되고 이웃을 찾기까지',
    excerpt: '지훈 씨가 모델 팀 23주째에 상품 이름 한 줄이 숫자 384개가 되는 것을 처음 봅니다. 글자 두 개 조각을 384칸에 더하는 장난감 임베딩을 짜고, 가까움은 코사인으로 측정합니다. 가상 상품 3,000건을 다 측정하는 전수 검색은 검색어 하나에 곱셈 1,152,000번입니다. 「헤드셋」의 2위는 해시 충돌로 올라온 텀블러였습니다. 랜덤 투영 해시로 이웃 버킷까지 보자 142~254번만 측정했습니다. 재현율@10 은 0.7~0.9 로, 10위 점수 이상인 상품을 일부 놓쳤습니다. 재현율@10 은 근사 검색의 10건 중 그런 상품의 몫입니다.',
    date: '2026-11-14',
    categories: ['LLM & Agents'],
    tags: ['Embedding', 'LLM', '입문'],
    contentUrl: 'posts/embeddings-vector-search.md',
    series: 'llm-basics-track'
  },
  {
    id: 'structured-output',
    world: 'both',
    worldNote: '꼴을 정하고 검증하는 일은 두 무대가 같습니다. 다른 것은 review 로 간 답을 누가, 언제 보는지입니다. 담장 안은 화면 앞의 광고주에게 다시 물을 수 있고, 열린 RTB 는 검증을 마친 결과만 입찰에 씁니다.',
    worldPractical: '담장 안에서는 광고주가 캠페인 화면에 요청을 적고, 검증을 통과한 답만 회원 수가 됩니다. review 로 간 답은 담당자가 보거나, 화면에서 광고주에게 요청을 다시 적어 달라고 합니다. 광고주가 화면 앞에 있으니 다시 묻기 한두 번은 기다릴 수 있습니다. 열린 RTB 의 DSP 는 입찰 요청에 100ms 안팎으로 답해야 해서, 입찰 경로에서 모델에 다시 물을 시간이 없습니다. 지면 분류처럼 미리 하는 일의 답을 검증해 적어 두고, 입찰 때는 그 값만 꺼냅니다.',
    title: '구조화 출력: JSON 으로 받아 코드가 검증하는 이유',
    excerpt: '지훈 씨가 모델 팀 22주째에 답 앞에 영어 문장이 붙어 멈춘 코드를 엽니다. 답은 JSON 으로 받고, 묻기 전에 필드와 자료형, enum 을 적은 스키마를 정합니다. 규칙으로 답하는 가짜 LLM 에 요청 12건을 보냈습니다. 글 전체를 JSON 으로 읽으면 10건이 읽히고, 중괄호 사이만 자르면 12건이 읽힙니다. 스키마 검증은 8건이 통과했고, 빠진 필드만 다시 묻자 9건이 되었습니다. 상용 API 의 스키마 강제는 꼴을 맞춰 주지만, 값의 뜻은 코드가 따로 봅니다.',
    date: '2026-11-13',
    categories: ['LLM & Agents'],
    tags: ['LLM', '입문'],
    contentUrl: 'posts/structured-output.md',
    series: 'llm-basics-track'
  },
  {
    id: 'prompting-chain-of-thought',
    world: 'both',
    worldNote: '프롬프트의 세 자리는 두 무대가 같습니다. 다른 것은 답을 기다릴 수 있는 시간과, 같은 프롬프트를 몇 번 보내는지입니다. 담장 안은 캠페인 화면에서 단계를 쓰는 시간을 기다릴 수 있고, 열린 RTB 는 미리 하는 일에만 프롬프트를 씁니다.',
    worldPractical: '담장 안에서는 광고주가 캠페인 화면에서 묻는 숫자 질문에 모델이 답합니다. 단계를 먼저 쓰게 한 steps 는 20개에 95.6초로, 문제만 보낸 plain 의 4.2배가 걸렸습니다. 단계는 영어 짧은 구라, 답을 고칠 때 어디서 틀렸는지 찾는 데 씁니다. 열린 RTB 의 DSP 는 입찰 요청에 100ms 안팎으로 답해야 해서, 입찰 경로에는 모델을 둘 수 없습니다. 지면 분류처럼 미리 하는 일에 같은 프롬프트를 많이 보냅니다. 예시 셋은 요청마다 입력 토큰을 139개씩 더하니, 하루 요청 수만큼 쌓입니다.',
    title: '프롬프트와 Chain-of-Thought: 같은 질문에 답이 달라지는 자리',
    excerpt: '지훈 씨가 모델 팀 21주째에 같은 문제를 묻는 말만 바꿔 세 번 보냅니다. 답을 바꾸는 자리는 시스템 메시지의 할 일 설명, 예시, 지시 한 줄 셋입니다. 광고 운영 숫자 문제 20개를 qwen3.5:27b 에 세 벌로 물었습니다. 문제만 보낸 plain 은 14개, 예시 셋을 더한 fewshot 은 13개를 맞혔습니다. 단계를 먼저 쓰게 한 steps 는 17개를 맞혔고, 차이는 두세 단계 문제에서 났습니다. 대신 출력 토큰 합은 163개에서 1,223개로 7.5배가 되었습니다.',
    date: '2026-11-12',
    categories: ['LLM & Agents'],
    tags: ['LLM', 'Prompting'],
    contentUrl: 'posts/prompting-chain-of-thought.md',
    series: 'llm-basics-track'
  },
  {
    id: 'llm-model-selection',
    world: 'both',
    worldNote: '모델을 고르는 네 가지는 두 무대가 같습니다. 다른 것은 답을 기다릴 수 있는 시간과, 요청에 담는 글이 누구의 자료인지입니다. 담장 안은 캠페인 화면에서 1초 안팎을 기다릴 수 있고, 열린 RTB 는 입찰 요청마다 모델을 부를 시간이 없습니다.',
    worldPractical: '담장 안에서는 광고주가 캠페인 화면에서 묻는 숫자 질문에 모델이 답합니다. thinking 을 끈 답의 1초 안팎은 기다릴 수 있지만, 켠 답의 32.9초에서 69.6초는 화면에서 깁니다. 그래서 어려운 질문에만 켜거나, 계산은 코드에 맡기고 모델은 질문을 식으로 옮기게 합니다. 광고주의 예산과 단가는 회사 안 자료라, 회사 안 서버의 공개 모델로 부르면 밖으로 나가지 않습니다. 열린 RTB 의 DSP 는 입찰 요청에 100ms 안팎으로 답해야 해서, 입찰 경로에는 모델을 둘 수 없습니다. 캠페인 설정이나 지면 분류처럼 미리 할 일에 씁니다. 하루 100만 건이면 작은 모델 72만 원과 큰 모델 780만 원의 차이가 날마다 쌓입니다.',
    title: 'LLM 모델 고르기: 자주 쓰는 모델, reasoning 과 thinking 이 뜻하는 것',
    excerpt: '지훈 씨가 모델 팀 20주째에 모델 이름이 길게 적힌 목록을 받습니다. 모델은 이름보다 네 가지로 고릅니다. 상용 API 인지 공개 가중치인지, 크기와 활성 파라미터, 컨텍스트 길이, thinking 입니다. thinking 은 답 앞에 모델이 쓰는 풀이 토큰이고, 풀이도 출력 토큰으로 값을 냅니다. 광고 운영 숫자 문제 20개를 qwen3.5:27b 에 thinking 을 끄고 물으니 14개를 맞혔습니다. 두세 단계로 푸는 hard 10개는 thinking 을 켜자 맞힘이 4개에서 10개가 되었습니다. 대신 출력 토큰은 92.9배, 시간은 43.6배였습니다. 가상 단가로 하루 100만 요청은 작은 모델 72만 원, 큰 모델 780만 원, 캐시를 쓰면 420만 원입니다.',
    date: '2026-11-11',
    categories: ['LLM & Agents'],
    tags: ['LLM', '입문'],
    contentUrl: 'posts/llm-model-selection.md',
    series: 'llm-basics-track'
  },
  {
    id: 'llm-first-call',
    world: 'both',
    worldNote: '요청의 꼴과 토큰을 세는 법은 두 무대가 같습니다. 다른 것은 요청 한 건을 기다릴 수 있는 시간입니다. 담장 안은 캠페인을 만들 때 한 번 부르면 되고, 열린 RTB 는 입찰 요청마다 LLM 을 부를 시간이 없습니다.',
    worldPractical: '담장 안에서는 목표를 고르는 호출을 캠페인을 만들 때 한 번 보내고, 답을 캠페인 설정에 적어 둡니다. 광고 요청마다 다시 묻지 않으니 호출 수는 캠페인 수만큼입니다. 캠페인 설명은 광고주의 자료라, 회사 안 서버의 공개 모델로 부르면 그 글이 밖으로 나가지 않습니다. 열린 RTB 의 DSP 는 입찰 요청에 100ms 안팎으로 답해야 합니다. 이 글의 노트북에서는 thinking 을 끈 답도 1.1초가 걸렸으니, 입찰 요청마다 부를 수는 없습니다. 캠페인 설정이나 지면 분류처럼 미리 할 수 있는 일에 쓰고, 입찰 때는 적어 둔 결과를 꺼냅니다.',
    title: 'LLM 호출 한 번: 프롬프트가 토큰이 되고 답이 돌아오는 길',
    excerpt: '지훈 씨가 모델 팀 19주째에 노트북의 공개 모델에 첫 요청을 보냅니다. 요청은 모델 이름, 메시지 둘, thinking 을 켤지를 담은 JSON 한 덩이입니다. 시스템 메시지와 사용자 메시지는 역할 표시와 이어져 프롬프트 78토큰이 됩니다. 서연 씨 캠페인 한 줄의 목표는 {"objective": "conversion"} 한 줄로 돌아왔습니다. 응답에는 출력 토큰 6개와 걸린 시간 1,114ms 가 같이 담겨 옵니다. thinking 을 켜면 답은 같고, 출력 토큰은 505개로 84.2배, 시간은 28.7배가 됩니다.',
    date: '2026-11-10',
    categories: ['LLM & Agents'],
    tags: ['LLM', '입문'],
    contentUrl: 'posts/llm-first-call.md',
    series: 'llm-basics-track'
  },
  {
    id: 'natural-language-audience',
    world: 'both',
    worldNote: '문장을 판정하고 조건으로 옮겨 회원을 세는 셈은 두 무대가 같습니다. 다른 것은 LLM 에게 보여 줄 필드 목록에 무엇을 둘 수 있느냐입니다. 담장 안은 회원의 필드와 광고 노출 기록을 다 갖고 있고, 열린 RTB 의 DSP 는 자기가 이긴 경매의 노출만 압니다.',
    worldPractical: '담장 안에서는 플랫폼이 회원의 행동, 나이, 지역과 광고 노출 기록을 같은 회원 번호로 갖고 있습니다. 그래서 「우리 광고 안 본」도 노출 횟수 필드를 더하면 조건이 됩니다. 필드를 더할 때는 시스템 메시지의 목록과 코드의 스키마를 같이 고치고, 민감한 정보를 막는 줄은 그대로 둡니다. 열린 RTB 의 DSP 는 쿠키로 사람을 알아보고 자기가 이긴 경매의 노출만 기록합니다. 그래서 같은 조건도 그 DSP 가 보인 적이 없다는 뜻에 그칩니다. 문장으로 오디언스를 만드는 CDP 의 도구도 정해 둔 낱말 목록 대신 데이터 모델이 실제로 내놓는 컬럼과 계산된 속성을 씁니다.',
    title: '자연어 오디언스: 「러닝화 살 사람」 한 문장이 조건과 명단이 되기까지',
    excerpt: '지훈 씨가 모델 팀 18주째에 새 과제의 첫 화면을 엽니다. 광고주가 번호 대신 「러닝화 살 사람」 같은 문장을 적으면 회원 수가 나오는 입력 칸입니다. 문장은 판정, 조건 추출, 필터, 명단 크기를 지나고, 앞의 둘은 LLM 이 JSON 한 줄로, 뒤의 둘은 코드가 맡습니다. 한 번 기록한 답에서 「러닝화 살 사람」은 「러닝화 검색 1회 이상」이 되어 표본 2,000명 중 63명이 남습니다. 「우리 광고 안 본」이 붙은 캠핑 요청은 일부 지원이어야 했지만, 기준 답은 전부 불가로 판정했습니다. thinking 을 켜고 한 번 더 물으면 조건 셋이 나왔지만 출력 토큰이 114배였습니다. 건강 상태 요청은 여섯 번 모두 불가였고, 광고주에게는 코드가 고른 템플릿 한 문장만 갑니다.',
    date: '2026-11-09',
    categories: ['Targeting & Audience'],
    tags: ['Targeting', 'LLM', 'Segmentation'],
    contentUrl: 'posts/natural-language-audience.md',
    series: 'targeting-model-track'
  },
  {
    id: 'contextual-targeting',
    world: 'both',
    worldNote: '지면의 글에 카테고리를 붙이는 세 방법과 맞는 정도를 세는 법은 두 무대가 같습니다. 다른 것은 지면이 누구 것인지와 사람에 대한 값이 남아 있느냐입니다. 담장 안은 로그인한 회원의 번호와 지면의 카테고리를 같이 쓰고, 열린 RTB 는 쿠키가 없는 요청을 지면의 카테고리 하나로 고릅니다.',
    worldPractical: '담장 안에서는 지면도 자기 서비스의 글이라, 글이 올라올 때 카테고리를 한 번 붙여 저장합니다. 로그인한 회원에게는 세그먼트와 지면 카테고리를 같이 쓰고, 비로그인 요청에는 카테고리 하나가 남습니다. LLM 은 글이 올라올 때 부르고, 지면 하나에 수십 초가 걸리는 thinking 은 따로 고른 지면에만 켭니다. 열린 RTB 의 DSP 는 입찰 요청의 site.page 주소와 매체가 적은 site.cat, site.pagecat 을 받습니다. 카테고리는 IAB Content Taxonomy 의 ID 이고, 버전은 cattax 에 적힙니다. 처음 본 주소는 미리 읽어 카테고리를 붙이고 캐시합니다. 입찰 응답을 100ms 안팎에 돌려줘야 해서 그 자리에서 LLM 을 부르지 않습니다.',
    title: '컨텍스추얼 타겟팅: 지면 글만으로 광고를 고르는 세 방법',
    excerpt: '지훈 씨가 모델 팀 17주째에 비로그인 C 의 광고 요청을 열어 보니 회원 번호가 없고 지면 주소만 있습니다. 가상 지면 50개에 카테고리 10개를 붙이는 세 방법을 나란히 봅니다. 카테고리마다 낱말 4개를 적은 사전은 33개를 맞히고 10개를 비워 둡니다. TF-IDF 벡터와 카테고리 중심의 코사인은 빈칸 없이 34개를 맞히지만, 되풀이되는 틀의 낱말에 끌리기도 합니다. 한 번 기록한 LLM 은 43개를 맞히는데, 제목과 첫 문단이 다른 지면 10개 중 6개는 적어 둔 기준과 달리 첫 문단을 따랐습니다. thinking 을 켜면 10개 모두 제목을 따르는 대신, 출력 토큰은 106배, 시간은 46배가 됩니다.',
    date: '2026-11-08',
    categories: ['Targeting & Audience'],
    tags: ['Targeting', 'LLM', '입문'],
    contentUrl: 'posts/contextual-targeting.md',
    series: 'targeting-model-track'
  },
  {
    id: 'pcvr-based-targeting',
    world: 'both',
    worldNote: 'pCVR 이 높은 순서로 사람을 고르고 기대 전환과 증분을 세는 셈은 두 무대가 같습니다. 다른 것은 고르는 단위와 전환 라벨이 돌아오는 범위입니다. 담장 안은 회원 목록에서 상위 N 명을 고르고, 보인 노출의 전환을 회원 번호로 받습니다. 열린 RTB 는 입찰 요청마다 입찰가를 정하고, 이긴 경매의 전환만 받습니다.',
    worldPractical: '담장 안에서는 회원 1,400만 명의 벡터와 pCVR 모델, 광고주 사이트의 전환이 한 곳에 있습니다. 그래서 광고주의 조건을 제안으로 두고, 그 밖에서 pCVR 이 높은 회원까지 고를 수 있습니다. 회원 번호로 대조군을 떼어 광고를 막을 수 있으니, 집합마다 증분을 측정하고 예산 일부로 넓게 보여 라벨을 모읍니다. 열린 RTB 의 DSP 는 입찰 요청마다 pCVR 로 입찰가를 정하고, 이긴 경매에서 보인 노출에만 전환 라벨이 붙습니다. 대조군에게 광고를 막기 어려워서, 입찰했을 요청을 기록만 하는 유령 입찰로 증분을 측정합니다.',
    title: '전환 예측으로 타겟 고르기: 세그먼트 대신 pCVR 상위를 쓰면 무엇이 달라지나',
    excerpt: '지훈 씨가 모델 팀 16주째에 서연 씨의 「살 사람에게만」 부탁을 받습니다. 표본 20,000명에 가상 pCVR 을 매기면 세그먼트 317 안의 평균은 0.60% 입니다. 그 안에서 1% 넘는 341명이 기대 전환의 절반 넘게를 냅니다. 같은 2,290명을 pCVR 순서로 고르면 1,390명이 317 밖 사람으로 바뀌고 기대 전환이 1.55배가 됩니다. 상위 5% 로 좁히면 세그먼트를 1.00 으로 둔 전환당 비용이 0.41 로 내려갑니다. 광고 없이도 살 사람의 비율이 pCVR 이 높을수록 크다고 두면, 증분의 차이가 줄고 상위 5% 의 증분은 세그먼트보다 적어집니다. 어느 가정이 맞는지는 대조군으로 측정합니다.',
    date: '2026-11-07',
    categories: ['Targeting & Audience', 'Measurement & Modeling'],
    tags: ['pCVR', 'Targeting', 'Incrementality'],
    contentUrl: 'posts/pcvr-based-targeting.md',
    series: 'targeting-model-track'
  },
  {
    id: 'lookalike-computation',
    world: 'both',
    worldNote: '시드의 벡터를 평균한 중심 벡터 하나와 코사인 유사도로 순위를 매기고 앞에서 자르는 셈은 두 무대가 같습니다. 다른 것은 시드를 회원과 맞추는 키와 줄에 설 사람의 기록입니다. 담장 안은 이메일 해시를 로그인 회원과 맞추고 1,400만 명 모두의 벡터로 순위를 매깁니다. 열린 RTB 는 쿠키로 맞춰 일부를 놓치고, 기록도 며칠로 끊기기 쉽습니다.',
    worldPractical: '담장 안에서는 광고주가 올린 구매자 이메일 해시를 로그인 회원과 맞춰 시드를 만듭니다. 매일 밤 배치가 회원 1,400만 명의 벡터로 순위를 매겨, 앞 10% 의 프로필에 번호 6001 을 적습니다. 광고주마다 시드가 다르므로 회원 벡터의 근사 검색 색인을 하루 한 번 만들어 두고, 시드마다 중심 벡터 하나로 그 색인을 찾습니다. 열린 RTB 의 DSP 는 쿠키나 기기 광고 ID 로 시드를 맞춰 일부만 맞고 일부는 다른 사람입니다. 닮은 사람을 찾는 계산은 DMP 나 데이터 회사가 쿠키 기록으로 하고, 결과를 쿠키 목록으로 넘기는 일이 많습니다. 그래서 확장 비율을 낮게 잡고, 광고를 보인 쪽과 안 보인 쪽을 나눠 효과를 따로 측정합니다.',
    title: 'Lookalike 계산: 시드 8만 명에서 140만 명을 뽑는 실제 순서',
    excerpt: '지훈 씨가 모델 팀 15주째에 번호 6001 을 만드는 밤 배치를 맡습니다. 표본 20,000명에서, 「우수 고객」이 대부분인 서연 씨의 구매자 목록을 옮긴 시드 114명을 고릅니다. 그 벡터를 평균한 중심 벡터 하나와 코사인 유사도로 시드를 뺀 19,886명의 순위를 매깁니다. 앞 1% 는 러닝 성향이 0.985, 10% 는 0.709 로 넓게 자를수록 정밀도가 내려갑니다. 구매자 가운데 아무나 시드로 고르면 중심이 운동 용품 구매 쪽으로 쏠려 5% 가 10% 보다 낮아집니다. 방향을 한 번 뽑은 랜덤 투영 해시로 중심 근처의 버킷만 측정하면 거리 계산이 2,678번으로 줄어듭니다. 대신 전수 검색의 앞 2,000명 가운데 0.383 만 찾습니다. 이웃 버킷까지 보면 9,955번에 0.782 이고, 방향을 다시 뽑으면 이 값들이 달라집니다.',
    date: '2026-11-06',
    categories: ['Targeting & Audience'],
    tags: ['Lookalike', 'Targeting', 'Segmentation'],
    contentUrl: 'posts/lookalike-computation.md',
    series: 'targeting-model-track'
  },
  {
    id: 'interest-classification',
    world: 'both',
    worldNote: '글에 관심사 라벨을 붙이는 세 방법과, 맞는 정도와 건당 비용을 세는 법은 두 무대가 같습니다. 다른 것은 라벨을 붙일 글이 누구 것이냐입니다. 담장 안은 자기 서비스에 올라온 글에 한 번 붙여 두고, 열린 RTB 는 입찰 요청에 담긴 카테고리를 쓰거나 남의 지면을 미리 읽어 둡니다.',
    worldPractical: '담장 안에서는 글이 우리 서비스에 올라올 때 라벨을 한 번 붙여 저장해 두고, 새벽 배치가 회원이 읽은 글의 라벨로 「러닝 글」 횟수를 셉니다. LLM 은 글마다 한 번이라 100만 건에 가상 단가로 약 7만 원이고, 광고 요청 때는 저장해 둔 라벨을 읽기만 합니다. 열린 RTB 의 DSP 는 남의 지면에 광고를 사므로, OpenRTB 입찰 요청에 담긴 IAB Tech Lab 콘텐츠 카테고리를 씁니다. 아니면 처음 본 주소를 미리 읽어 라벨을 붙이고 캐시합니다. 입찰 응답을 100ms 안팎에 돌려줘야 해서 그 자리에서 LLM 을 부르지 않습니다.',
    title: '관심사 분류: 같은 글 200건에 규칙, 분류 모델, LLM 라벨을 나란히',
    excerpt: '지훈 씨가 모델 팀 14주째에 회원 A 의 「러닝 글 9편」을 거슬러 올라가 봅니다. 글의 관심사 칸은 키워드 몇 개로 붙이는 규칙이 채우고 있었습니다. 가상 글 200건에 키워드 규칙, 단어 가방 로지스틱 회귀, LLM 을 나란히 붙여 봅니다. 규칙은 붙인 라벨이 대부분 맞지만 79건을 비워 두고, 분류 모델과 LLM 은 평가 40건 중 똑같이 38건을 맞히되 틀리는 글이 다릅니다. 로컬 모델로 한 번 기록한 LLM 의 답은 헷갈리지 않는 글 180건을 모두 맞힙니다. 헷갈리는 글 20건 중 16건은 제목 대신 첫 문장을 따랐고, 다시 물어도 바뀐 답은 0건이었습니다. 한 건에 가상 단가로 0.070원과 0.86초가 드는 LLM 을 모델 점수가 낮은 10건에만 부르면 같은 38건을 맞힙니다.',
    date: '2026-11-05',
    categories: ['Targeting & Audience'],
    tags: ['Targeting', 'Segmentation', 'LLM', '입문'],
    contentUrl: 'posts/interest-classification.md',
    series: 'targeting-model-track'
  },
  {
    id: 'user-profile-features',
    world: 'both',
    worldNote: '행동 로그를 사람마다 30일 모아 합계와 가중합을 세고, 표본의 평균과 표준편차로 표준화하는 셈은 두 무대가 같습니다. 다른 것은 30일 기록을 한 사람에게 모을 수 있느냐입니다. 담장 안은 로그인한 회원 번호 하나에 쌓이고, 열린 RTB 는 쿠키가 바뀌어 며칠 만에 끊깁니다.',
    worldPractical: '담장 안에서는 앱과 웹의 행동이 로그인한 회원 번호 하나로 모입니다. 새벽 배치가 회원 1,400만 명 모두의 30일 합계와 반감기 7일 가중합을 셉니다. 같은 기록에서 세그먼트 317 같은 규칙 번호와 8차원 벡터가 함께 나옵니다. 벡터 표는 1,400만 명 × 8개 × 4바이트로 448MB 입니다. 열린 RTB 의 DSP 는 입찰 요청의 쿠키나 기기 광고 ID 로 자기 기록을 찾습니다. 쿠키가 지워지거나 바뀌면 30일이 며칠로 끊기고, 처음 보는 쿠키는 행동이 비어 있습니다. 그래서 집계 창을 짧게 잡고, 비어 있는 사람에게는 지면과 시간 같은 요청 안의 정보로 광고를 고릅니다.',
    title: '유저 프로파일 피처: 행동 로그 30일이 세그먼트 번호와 벡터가 되기까지',
    excerpt: '지훈 씨가 모델 팀 13주째 월요일에 세그먼트 317 의 정의 코드를 엽니다. 회원 A 의 최근 30일은 러닝화 검색 12회, 운동 앱 8일, 러닝 글 9편 같은 행동 8종의 기록입니다. 같은 기록에 규칙을 대면 번호가 붙고, 숫자로 세면 8차원 벡터가 됩니다. 합계는 날짜를 보지 않아서, 사건을 7일마다 절반으로 덜 쳐서 더합니다. 그러면 이번 주의 러닝 글 9편은 7.21, 같은 9편이 2주 전이었다면 1.80 입니다. 행동마다 표본 2,000명의 평균을 빼고 표준편차로 나눕니다. 이 값으로는 회원 A 의 운동 용품 구매 1회가 카페 글 3편보다 큽니다. 오디언스와 세그먼트 편의 조건 셋을 그대로 대 보면 표본 2,000명 중 229명(11.4%)에게 317 이 붙습니다. 같은 생성기를 20,000명으로 키우면 2,290명입니다.',
    date: '2026-11-04',
    categories: ['Targeting & Audience'],
    tags: ['Targeting', 'Segmentation', '입문'],
    contentUrl: 'posts/user-profile-features.md',
    series: 'targeting-model-track'
  },
  {
    id: 'elasticsearch-hybrid-retrieval',
    world: 'both',
    worldNote: '글자로 찾고 뜻으로 찾아 순위로 합치는 방법과 날마다 새 인덱스로 바꾸는 운영은 두 무대가 같습니다. 다른 것은 질의가 사용자의 검색어인지 지면의 내용인지와, 찾는 데 쓸 수 있는 시간입니다.',
    worldPractical: '담장 안 검색 광고에서는 사용자가 친 검색어가 그대로 질의가 되고 상품 이름과 상태와 피처도 우리 데이터베이스에서 오므로, 새 인덱스를 만드는 일정과 동의어 사전과 임베딩 모델을 우리 검색 로그로 고칩니다. 열린 RTB 의 DSP 는 입찰 요청에 검색어가 거의 없어 지면의 주소와 카테고리와 글을 질의로 쓰고, 입찰 응답 전체를 100ms 안팎에 돌려줘야 해서 지면마다 찾은 결과를 캐시해 두고 처음 보는 지면에만 검색을 돌립니다.',
    title: 'Elasticsearch 하이브리드 검색: 글자와 뜻으로 찾고 순위로 합치기',
    excerpt: '지훈 씨가 검색 광고의 후보를 맡았는데 「헤드셋」을 검색하면 헤드폰 상품이 하나도 후보에 오르지 않습니다. 노트북에 Elasticsearch 노드 둘을 띄우고 상품 3만 건을 넣어 질의 셋의 응답을 기록합니다. BM25 는 토큰이 상품 이름에 있어야 찾아서 「헤드셋」이 0건이었고, kNN 은 질의를 384차원 벡터로 바꿔 헤드폰 100개를 찾았지만 「스니커즈」에는 선글라스를 1위로 줬습니다. RRF 는 점수 대신 순위로 1 ÷ (60 + 순위) 를 더해 두 목록을 합칩니다. 샤드 둘과 replica 의 자리, 그리고 날마다 바뀌는 피처를 운영 인덱스에 바로 넣을 때와 새 인덱스를 만들어 별칭을 옮길 때의 p99 까지 기록한 응답 그대로 다시 봅니다.',
    date: '2026-11-01',
    categories: ['ML Infrastructure'],
    tags: ['Elasticsearch', 'ML Infra', 'System Design', 'Two-Tower', '입문'],
    contentUrl: 'posts/elasticsearch-hybrid-retrieval.md'
  },
  {
    id: 'realtime-feature-pipeline',
    world: 'both',
    worldNote: '이벤트가 API, Kafka, 처리기, Redis 를 지나는 구조와 hold, lag, 읽는 길의 예산은 두 무대가 같습니다. 다른 것은 Kafka 의 key 로 쓸 식별자가 얼마나 안정적인가와 이벤트가 얼마나 늦게 오는가입니다.',
    worldPractical: '담장 안에서는 우리 앱이 로그인한 회원 번호를 key 로 재생 이벤트를 보내서 한 사람의 이벤트가 한 partition 에 모이고, 대부분 몇 초 안에 도착해 2초 hold 로 순서를 바로잡습니다. 보관 기간 안의 이벤트를 다시 읽어 피처를 새 정의로 다시 셀 수도 있습니다. 열린 RTB 의 DSP 는 매체와 거래소를 거쳐 오는 추적 이벤트를 받아 늦게 오거나 순서가 바뀐 이벤트가 많고, 쿠키와 기기 ID 가 바뀌면 같은 사람이 다른 key 가 됩니다. 그래서 순서에 덜 기대는 진행 추적 이벤트를 세고, 늦게 온 것은 배치에서 고칩니다.',
    title: '실시간 피처 파이프라인: 이벤트 한 건이 Redis 값이 되는 2초',
    excerpt: '지훈 씨가 노트북에 Kafka, 처리기, Redis, API 를 띄우고 동영상 광고의 재생 이벤트 다섯 건을 보내며 자리마다 응답을 기록합니다. PAUSE 한 건은 Kafka 의 partition 3, offset 710 에 앉고, 처리기가 2초 들고 있다가 이벤트 시각 순서로 정렬해 적용해 보낸 지 2,035ms 뒤에 Redis 의 누적 재생 초가 0 에서 12 로 바뀝니다. 처리기를 12초 멈추면 lag 이 80 에서 552 로 자라지만, 다시 켜고 2초 뒤 한꺼번에 적용돼 잃는 이벤트는 없습니다. 같은 피처를 읽어 추천 점수를 내는 요청은 5.2ms 이고 그중 77% 가 모델 서버 한 번입니다. 기록한 응답을 시간 순서대로 다시 그리는 그림 셋이 1절, 5절, 6절에 들어 있습니다.',
    date: '2026-11-01',
    categories: ['ML Infrastructure'],
    tags: ['Kafka', 'ML Infra', 'Event-Driven', '입문'],
    contentUrl: 'posts/realtime-feature-pipeline.md'
  },
  {
    id: 'position1-pairwise-ltr',
    world: 'walled-garden',
    worldNote: '서빙 때 위치를 모르는 문제와 쌍으로 학습한 점수의 크기 문제는 광고가 여러 개 줄을 서는 지면에서 커집니다. 검색과 피드에 광고를 여러 개 세우는 닫힌 생태계의 문제이고, 지면 하나에 광고 하나가 많은 열린 RTB 에서는 위치 문제가 덜한 대신 확률의 크기가 곧 입찰가입니다.',
    worldPractical: '담장 안에서는 위치 로그가 정확하고 순서를 섞는 실험도 직접 할 수 있어서, 위치 효과를 측정하고 위치 1 점수를 되돌리는 일을 스스로 합니다. 예상 클릭, 예상 광고비, 매출 시뮬레이션을 내는 쪽도 같은 조직이라 크기가 틀린 점수가 어디로 번지는지 바로 보입니다.',
    title: 'Position 1 추론과 Pairwise LTR: 순서는 맞는데 점수 크기가 틀리는 이유',
    excerpt: '지훈 씨가 pCTR 점수로 센 예상 클릭이 실제보다 많은 것을 봅니다. 순서를 정하기 전에 불리는 pCTR 은 위치를 모르므로 모든 후보를 1위로 두고 추론하고, 그 점수는 1위 기준이라 아래 위치에서 커집니다. 가상 데이터에서 2위 광고는 1.3배, 3위 광고는 2배 커지고, 하루 1만 번 노출이면 2위 광고의 예상 광고비가 20만 원 대 15만 원으로 어긋납니다. 순서를 정할 때는 위치 1 점수를 그대로 쓰고, 돈을 셀 때는 정해진 위치의 효과를 곱합니다. Pairwise LTR 은 같은 검색 안의 순서만 배우고 점수 크기는 정하지 않아, 입찰가를 곱하면 클릭률 2% 광고가 3% 로 커져 1위가 뒤집힐 수 있습니다. 쌍 데이터가 기우는 세 자리와 PAL, skip-above 같은 처방까지 다룹니다.',
    date: '2026-10-26',
    categories: ['Measurement & Modeling'],
    tags: ['pCTR', 'Calibration', 'Ad Ranking', 'eCPM'],
    contentUrl: 'posts/position1-pairwise-ltr.md'
  },
  {
    id: 'model-api-from-training-script',
    world: 'both',
    worldNote: '학습 스크립트와 서버 코드의 차이, 요청 하나의 예산 배분, 사용자 수에서 서버 대수로 가는 셈은 두 무대가 같습니다. 다른 것은 셈의 첫 줄을 누가 주느냐입니다. 담장 안은 우리 로그의 요청량과 우리 게이트웨이의 예산으로 적고, 열린 RTB 는 거래소가 정한 예산과 튀는 트래픽으로 적습니다.',
    worldPractical: '담장 안에서는 하루 노출 2억 2,800만 건과 저녁 피크가 우리 로그에 있어 서버 대수를 어제 값으로 셉니다. 회원 ID 로 피처를 미리 만들어 두니 피처 조회가 2ms 안에 끝나고, 요청 전체 예산 12ms 의 구간 배분도 우리가 바꿉니다. 열린 RTB 에서는 거래소가 예산을 정하고 그 안에 네트워크 왕복이 들어 있어 서버가 쓸 시간이 더 짧습니다. 요청량은 거래소 사정에 따라 튀어 피크 배수를 우리가 정할 수 없고, 쿠키라 피처를 미리 만들어 둘 수 없어 그 자리에서 계산하는 몫이 붙습니다. 그래서 같은 셈을 거래소별 로그의 피크로 하고 폴백이 더 자주 나갑니다.',
    title: '모델 API: 학습 스크립트에서 바뀌는 것은 함수 모양, 동시성, 실패 처리 셋',
    excerpt: '지훈 씨가 열째 주에 광고 소재 품질 모델의 추론 서버를 직접 짜게 됐습니다. 학습 스크립트와 도커 이미지와 쿠버네티스 배포는 해 봤는데 요청을 받아 답하는 서버는 처음입니다. 학습 스크립트와 서버 코드의 차이는 「끝나는가, 기다리는가」이고 기다리는 부분은 라이브러리가 합니다. 표준 라이브러리만으로 API 하나를 띄워 요청 하나를 보내 보면 직접 쓴 줄은 셋입니다. 하루 노출 2억 2,800만 건은 평균 2,639 QPS, 피크 7,917 QPS 이고, 요청 하나에 CPU 6ms 가 들면 8코어 서버가 안전선 60% 에서 800 QPS 를 받아 10대, 예비 2대를 더해 12대입니다. 피처 조회가 2ms 를 넘기면 기본 피처로 점수를 내서 예산 12ms 를 넘기는 요청을 0건으로 만듭니다. 트래픽은 플랫폼, 앞단 서버, 모델 서버 세 층이 나눠 받고, 쿠버네티스 설정의 replicas 와 HPA 와 readiness probe 가 그대로 서빙 낱말입니다.',
    date: '2026-10-16',
    categories: ['ML Infrastructure'],
    tags: ['MLOps', 'ML Infra', 'Model Serving', '입문'],
    contentUrl: 'posts/model-api-from-training-script.md',
    series: 'mlops-track'
  },
  {
    id: 'dcn-vs-din-slot',
    world: 'both',
    worldNote: '세 자리 구조와 DIN 모듈을 더할 때 바뀌는 곳은 두 무대가 같습니다. 다른 것은 행동 목록을 얼마나 길게 만들 수 있느냐입니다.',
    worldPractical: '담장 안에서는 검색, 클릭, 구매가 한 계정에 쌓여 행동 목록을 길게 만들 수 있고, 가중치 계산을 후보 수 × 행동 수만큼 돌리는 비용이 운영 과제가 됩니다. 열린 RTB 의 DSP 는 입찰 요청에 지면과 기기 정보 정도만 오고 쿠키가 자주 바뀌어, 붙일 수 있는 이력이 몇 개에 그칩니다. 목록이 짧으니 미리 센 숫자와 DIN 모듈의 차이도 작아집니다.',
    title: 'DCN 앞에 DIN 모듈 하나: 랭킹 모델의 세 자리와 무엇이 달라지나',
    excerpt: 'DCN-V2 로만 pCTR 모델을 학습해 본 지훈 씨가 모델 계보 세 줄이 서로 대신하는 것인지, 같이 쓰는 것인지 헷갈립니다. pCTR 모델 한 개 안에는 ① 행동 기록 정리, ② 피처 섞기, ③ 답 내기의 세 자리가 있고 계보 세 줄은 이 자리에 하나씩 들어갑니다. DCN 만 쓰던 모델에 DIN 모듈을 더하면 DCN 과 출력, 손실은 그대로이고, 미리 센 숫자 {행동 4, 러닝 3, 커피 1} 만 보던 모델에 광고마다 다른 관심 벡터가 들어갑니다. 세 자리는 같은 정답으로 함께 학습하고, 대가는 행동 목록 데이터 준비와 요청 한 건에 가중치 계산 40,000번입니다. 행동 정보를 통계 숫자, 행동 목록, 둘 다로 넣는 세 방법과 자리별 연표도 함께 봅니다.',
    date: '2026-10-11',
    categories: ['Measurement & Modeling'],
    tags: ['pCTR', 'Ad Ranking'],
    contentUrl: 'posts/dcn-vs-din-slot.md'
  },
  {
    id: 'din-architecture',
    world: 'both',
    worldNote: '모델의 일곱 층과 광고마다 가중치를 매기는 두 층은 두 무대가 같습니다. 다른 것은 행동 기록의 길이입니다.',
    worldPractical: '담장 안에서는 검색, 클릭, 구매가 한 계정에 쌓여 사용자당 행동이 수천 개를 넘고, activation unit 을 행동 수 × 후보 수만큼 돌리는 비용이 운영 과제가 됩니다. 열린 RTB 의 DSP 는 입찰 요청에 지면과 기기 정보 정도만 오고 쿠키가 자주 바뀌어, 가중치를 매길 이력이 몇 개에 그칩니다. 그래서 DIN 의 관심 벡터가 합이나 평균과 거의 같아집니다.',
    title: 'DIN 모델 구조: 일곱 층 가운데 attention 은 두 층, 가변 길이는 행동의 개수',
    excerpt: 'attention 이 무엇을 하는지는 알지만 DIN 그림의 어느 상자에 들어가는지 헷갈리는 지훈 씨가 민지 씨의 행동 넷과 광고 둘로 모델 구조를 따라갑니다. DIN 은 입력, 임베딩, activation unit, 가중합, 이어 붙이기, MLP, 출력의 일곱 층이고 attention 은 가운데 두 층뿐입니다. 사람마다 다른 것은 임베딩이 아니라 행동의 개수이고, 합이나 평균으로도 고정 길이로 줄일 수는 있었습니다. DIN 이 푼 것은 광고와 상관없이 만든 고정 길이 벡터 하나가 병목이 되는 문제입니다. 러닝 양말과 러닝화 광고로 가중치 2.4 를 손으로 내고, 가중치 합이 6.20 대 2.48 로 남는 까닭과 padding, mask 까지 봅니다.',
    date: '2026-10-11',
    categories: ['Measurement & Modeling'],
    tags: ['pCTR', 'Ad Ranking'],
    contentUrl: 'posts/din-architecture.md'
  },
  {
    id: 'two-tower-training',
    world: 'both',
    worldNote: '배치 안에서 클릭한 광고를 고르게 하는 학습과 두 보정은 두 무대가 같습니다. 다른 것은 양성 쌍을 얼마나 고르게 모으느냐와 회원 벡터를 언제 만드느냐입니다.',
    worldPractical: '담장 안에서는 노출과 클릭이 한 회사 로그에 남고, 회원 ID 로 요청 때의 회원 정보를 붙일 수 있어 양성 쌍을 30일 치로 넉넉히 모읍니다. 회원 정보가 하루 단위로 바뀌는 지면이면 회원 벡터도 밤에 미리 만들어 둘 수 있습니다. 열린 RTB 의 DSP 는 자기가 낙찰한 노출의 클릭만 보므로 양성 쌍이 적고, 이긴 경매 쪽으로 쏠립니다. 쿠키가 바뀌어 회원 정보를 붙이기 어렵고, 회원 타워는 요청마다 돌립니다.',
    title: 'Two-Tower 학습: 배치 안에서 클릭한 광고를 고르게 하는 손실과 보정',
    excerpt: '후보 생성 모델을 처음 맡은 지훈 씨가 클릭 로그 네 줄로 학습 한 바퀴를 따라갑니다. 정답은 클릭 한 건이고, 음성은 따로 모으지 않고 같은 배치에 든 다른 회원의 광고를 씁니다. 4×4 점수표의 줄마다 대각선을 고르게 하면 처음 1.390 이던 손실이 0.009 로 내려가고, 온도를 1로 두면 순서를 맞혀도 0.915 에서 멈춥니다. 4,096줄 배치에 러닝화가 81.9번, 요가 매트가 4.1번 들어와 인기 광고가 깎이는 것은 logQ 보정으로 되돌리고, 같은 광고가 두 번 든 칸은 지웁니다. 평가는 AUC 대신 다음 날 클릭이 상위 500 안에 드는 비율이고, 배포는 광고 벡터 256MB 를 미리 색인에 넣고 회원 타워를 요청마다 돌립니다. 노출 후 안 누른 광고만 음성으로 쓰면 재현율이 크게 떨어진다는 보고도 함께 봅니다.',
    date: '2026-10-10',
    categories: ['ML Infrastructure'],
    tags: ['Two-Tower', 'ML Infra', 'Ad Ranking'],
    contentUrl: 'posts/two-tower-training.md'
  },
  {
    id: 'campaign-setup-flow',
    world: 'both',
    worldNote: '광고주가 적는 칸이 요청 한 건의 단계에서 차례로 쓰이는 구조는 두 무대가 같습니다. 다른 것은 사람 쪽 번호를 읽는 길과 마지막으로 겨루는 자리입니다. 담장 안은 회원 ID 로 프로필의 번호를 확정으로 읽고, 광고 서버의 1등이 곧 화면에 나갑니다.',
    worldPractical: '담장 안에서는 캠페인 칸 다섯 그룹이 한 플랫폼의 후보풀과 광고 서버에서 차례로 쓰이고, 회원 ID 로 프로필의 번호(317, 402, 905)를 읽어 맞춰 봅니다. 열린 RTB 에서는 같은 일이 DSP 한 곳 안에서 일어납니다. DSP 가 자기 광고주의 캠페인 칸으로 1건을 고르고, 그 1건이 거래소에서 다른 DSP 의 1건과 한 번 더 겨룹니다. 사람 쪽 번호도 쿠키로 찾아서 못 찾는 사람이 생깁니다.',
    title: '캠페인 설정: 광고주가 적은 칸이 요청 한 건의 어느 단계에서 쓰이나',
    excerpt: '서연 씨가 처음 건 러닝화 캠페인을 열어 본 지훈 씨는 「보여 줄 사람」 칸에 숫자 317 하나만 적힌 것을 보고 멈춥니다. 160만 명에게 보인다는데 회원 명단은 어디 있는지, 나머지 칸은 언제 읽히는지, 후보는 매일 밤 미리 뽑아 두는지 모르겠습니다. 캠페인에는 명단이 아니라 세그먼트 번호가 적히고, 같은 번호가 회원마다 프로필에 붙습니다. 광고주가 적는 칸은 켜 두기, 누구에게, 어디에와 얼마나, 얼마에, 무엇을 다섯 그룹이고 요청의 다른 단계에서 쓰입니다. 매일 밤 바뀌는 것은 사람 쪽 번호이고, 후보는 앱을 열 때마다 후보풀 12만 건에서 꺼내 800건에 점수를 매깁니다. 맞춤타겟과 Lookalike 은 같은 칸에 넣을 번호를 만드는 갈래로 마지막에 따로 봅니다. 그림 여섯 장과 예시 표로 봅니다.',
    date: '2026-10-09',
    categories: ['Targeting & Audience'],
    tags: ['Targeting', 'Segmentation', 'Ad Ranking', '입문'],
    contentUrl: 'posts/campaign-setup-flow.md',
    series: 'targeting-track'
  },
  {
    id: 'candidate-pool-questions',
    world: 'both',
    worldNote: '풀 전부를 사람의 번호에 맞춰 보고 꺼내는 방법은 두 무대가 같습니다. 다른 것은 풀의 개수와 사람을 알아보는 길입니다. 담장 안은 풀이 하나이고 회원 ID 로 번호를 확정으로 읽습니다. 열린 RTB 는 DSP 마다 풀이 있고, 쿠키로 번호를 찾아 못 찾는 사람이 생깁니다.',
    worldPractical: '담장 안에서는 캠페인 셋이 한 풀에서 겨루고, 회원 ID 로 프로필의 번호(317, 402, 905, 6001)를 읽어 맞춰 봅니다. Lookalike 번호 6001 도 같은 프로필에 확정으로 붙습니다. 열린 RTB 에서는 같은 셋을 DSP 둘이 나눠 맡아 DSP 마다 1등을 뽑고 거래소에서 다시 겨룹니다. 번호도 DSP 가 자기 쿠키 기록으로 만들어서, 쿠키로 사람을 못 알아보면 6001 을 찾지 못하고 서연 씨 캠페인을 꺼내지 못합니다.',
    title: '후보풀 여덟 질문: 풀은 광고, 번호는 사람, 꺼내기는 맞춰 보기',
    excerpt: '메인 pCTR 서버가 받는 후보 800건이 「후보풀」에서 온다는 말을 듣고 지훈 씨는 질문 여덟을 적었습니다. 어느 풀에서 꺼내나, 매일 바뀌고 어디에 두나, 수억 번의 요청이 같은 풀을 쓰나, 풀은 무엇으로 나뉘나, 꺼낸 뒤 순서는 늘 같나, Lookalike 은 어디 들어가나, 열린 RTB 면 어느 풀인가, Lookalike 은 풀을 고르는 것인가. 캠페인을 셋으로, 사람을 회원 A, 회원 B, 비로그인 C 로 줄여 하나씩 답합니다. 풀은 누가 오든 같은 세 줄인데 A 는 셋, B 는 하나를 꺼냅니다. 풀이 다른 것이 아니라 사람에게 붙은 번호가 다르기 때문입니다. 자동입찰은 랭킹 앞에 오고, Lookalike 은 풀에 손대지 않고 사람 140만 명에게 번호 6001 을 붙이는 두 줄입니다.',
    date: '2026-10-07',
    categories: ['Targeting & Audience'],
    tags: ['Targeting', 'Lookalike', 'Segmentation', '입문'],
    contentUrl: 'posts/candidate-pool-questions.md',
    series: 'targeting-track'
  },
  {
    id: 'candidate-pool-basics',
    world: 'both',
    worldNote: '풀이 색인으로 놓이고 요청의 키로 꺼내는 구조는 두 무대가 같습니다. 다른 것은 풀의 개수입니다. 담장 안은 플랫폼이 매체이자 거래소이자 DSP 라 풀이 하나이고, 열린 RTB 는 DSP 마다 자기 풀이 있어 거래소 위에서 1건씩이 다시 겨룹니다.',
    worldPractical: '담장 안에서는 켜져 있는 캠페인 12만 건이 광고 서버 수백 대의 메모리에 같은 색인으로 놓이고, 요청에 담긴 회원 ID 로 프로필에서 세그먼트 번호를 읽어 그 키로 색인을 조회합니다. Lookalike 세그먼트도 같은 프로필 저장소에 번호로 적혀 확정으로 붙습니다. 열린 RTB 에서는 DSP 30곳이 저마다 자기 광고주의 캠페인만 색인해 두고, 요청의 쿠키로 자기 목록을 뒤져 키를 만든 뒤 1건을 골라 거래소에 입찰합니다. 후보가 DSP 안과 거래소 위 두 층이 되고, 쿠키라서 Lookalike 시드가 일부만 맞고 일부는 다른 사람이라 비율을 보수적으로 잡습니다.',
    title: '후보풀: 어느 풀에서 후보를 꺼내고 Lookalike 은 어디에 들어가나',
    excerpt: '유사타겟 10% 캠페인이 돈 지 4주째, 서연 씨는 「후보풀에서 잘 걸린다」는 말을 듣고 멈춥니다. 풀이 무엇이고 매일 새로 만드는지, 어디에 두는지, 수천만 명이 같은 풀을 쓰는지, 유사타겟은 어디 들어가는지 모르겠습니다. 풀은 지금 켜져 있는 캠페인 전부 하나이고, 광고 서버 수백 대가 메모리에 같은 색인을 듭니다. 바뀌는 때는 매일 새벽이 아니라 광고주가 켜고 끄는 그 순간이고, 수억 요청이 같은 색인을 보되 요청에 담긴 키가 달라 꺼내는 조각이 다릅니다. 열린 RTB 는 DSP 마다 풀이 있어 후보가 두 층이 되고, Lookalike 은 풀이 아니라 세그먼트 번호 6001 하나를 만들어 프로필과 캠페인 조건 양쪽에 적습니다. 그림 다섯 장으로 봅니다.',
    date: '2026-10-07',
    categories: ['Targeting & Audience'],
    tags: ['Targeting', 'Lookalike', 'Segmentation', '입문'],
    contentUrl: 'posts/candidate-pool-basics.md',
    series: 'targeting-track'
  },
  {
    id: 'behavior-sequence-attention',
    world: 'both',
    worldNote: '행동 하나를 벡터로 만들고 attention 으로 가중치를 매겨 더하는 계산은 두 무대가 같습니다. 다른 것은 시퀀스의 길이입니다. 담장 안은 로그인 계정에 몇 해 치 이력이 쌓여 수만 개를 쓰고, 열린 RTB 는 입찰 요청에 붙는 사용자 정보가 적어 몇 개에 그칩니다.',
    worldPractical: '담장 안에서는 검색, 클릭, 구매가 한 계정에 쌓여 사용자당 이력이 수천에서 수만 개가 됩니다. 그래서 먼저 고르고 attention 을 하는 SIM, TWIN 방식이 실제로 값을 하고, 이력 저장소의 크기와 고르는 단계의 지연이 운영 과제가 됩니다. 열린 RTB 의 DSP 는 쿠키가 자주 바뀌고 입찰 요청에 지면과 기기 정보 정도만 와서 붙일 수 있는 이력이 몇 개입니다. 이때 target attention 은 평균과 거의 같아지고, 고르는 단계는 쓸 일이 없습니다.',
    title: '행동 시퀀스 Attention: 클릭 이력을 벡터 하나로 만드는 계산, 평균에서 TWIN 까지',
    excerpt: '민지의 하루 행동 네 개를 상품, 카테고리, 시간 간격의 숫자로 바꾸면 4차원 벡터 네 개가 됩니다. 평균을 내면 어느 광고 앞에서나 같은 벡터가 되어, 커피머신 광고에는 맞는 신호의 30% 만 남습니다. DIN 의 target attention 은 광고마다 가중치를 따로 매겨 사용자 벡터를 두 개 내고, 논문대로 softmax 로 나누지 않아 가중치 합이 6.20 대 2.48 로 관심의 세기가 남습니다. BST 의 self-attention 은 행동들이 서로를 보고 자기 벡터를 다시 씁니다. 이력이 2만 개면 전부에 attention 하는 데 곱셈이 5,434억 번 들어서 SIM 은 200개를 먼저 고릅니다. 고르는 점수가 attention 과 다르면 남는 가중치가 69.6% 에서 47.9% 까지 떨어지고, TWIN 은 같은 점수로 골라 이 어긋남을 없앱니다.',
    date: '2026-10-04',
    categories: ['Measurement & Modeling'],
    tags: ['pCTR', 'Ad Ranking', 'Model Serving'],
    contentUrl: 'posts/behavior-sequence-attention.md'
  },
  {
    id: 'bentoml-model-serving',
    world: 'both',
    worldNote: 'BentoML 이 무엇을 대신 만들어 주고 파이썬 오버헤드가 얼마나 붙는지는 두 무대가 같습니다. 다른 것은 지연 예산을 누가 정하느냐입니다. 담장 안은 플랫폼이 단계마다 예산을 나눠 주니 BentoML 을 쓸 곳을 만들 수 있고, 열린 RTB 는 거래소가 정한 시간 안에 답해야 해 쓸 곳이 좁습니다.',
    worldPractical: '담장 안에서는 광고를 고르는 경로에 들어가지 않는 모델이 많습니다. 운영자 화면의 실험용 모델, 광고주 리포트의 예상 전환, 하루 한 번 도는 배치 추론은 요청이 경매를 지나지 않아 지연 예산이 수백 밀리초 이상이거나 없습니다. 자사 데이터로 만드는 내부 도구가 많아 이런 모델이 계속 생깁니다. 열린 RTB 에서는 입찰 요청에 답하는 시간을 거래소가 정하고 그 안에 네트워크 왕복이 들어 있어, 서버가 쓸 수 있는 시간이 더 짧습니다. 거래소마다 시간이 달라 가장 빠듯한 곳에 맞춰야 합니다. 그래서 입찰 경로에 있는 모델은 BentoML 로 띄우기 어렵고, 리포트나 소재 점수 계산처럼 경로 밖에서 도는 것에 BentoML 을 씁니다.',
    title: 'BentoML: 모델 파일을 API 서버로 만드는 도구, 쓸 때와 안 쓸 때',
    excerpt: '분석 팀이 새 pCVR 실험용 모델을 가져왔고, 운영자 내부 화면에서 예측값을 먼저 확인하려고 합니다. 요청은 초당 40건입니다. 직접 짠 추론 서버에는 HTTP 엔드포인트부터 버전 전환까지 기능 일곱 가지, 약 1,800줄이 들어 있습니다. BentoML 을 쓰면 그 가운데 HTTP 엔드포인트, 모델 로딩, readiness probe, 메트릭 넷은 짜지 않아도 됩니다. 대신 HTTP 요청을 파이썬이 처리해서 요청마다 1.68ms 의 오버헤드가 붙고, 지연 예산 8ms 에서 초과율이 3.53% 에서 10.69% 로 세 배가 됩니다. 지연 예산이 200ms 인 내부 화면에서는 둘 다 0.00% 라 차이가 보이지 않습니다. 동적 배칭도 요청 하나에 후보 800건이 담겨 있으면 건당 계산이 1% 만 줄어듭니다.',
    date: '2026-10-04',
    categories: ['ML Infrastructure'],
    tags: ['MLOps', 'ML Infra', 'Model Serving', '입문'],
    contentUrl: 'posts/bentoml-model-serving.md',
    series: 'mlops-track'
  },
  {
    id: 'stats-confidence-interval-ttest',
    world: 'na',
    title: '신뢰구간과 t 검정: 95% 는 무엇의 95% 이고 두 클릭률의 차이는 언제 믿나',
    excerpt: '운동화 브랜드의 마케터 서연 씨가 대시보드에서 소재 A 1.08% 와 소재 B 1.21% 를 보고 「B 로 바꿔도 되나요」를 묻습니다. 노출 40,000 씩에서 나온 두 값이라, 차이 0.13%p 를 그 차이의 흔들림 0.0752%p 로 나누면 1.73 이고 문턱 1.96 을 못 넘습니다. 95% 신뢰구간은 「참값이 이 안에 있을 확률 95%」가 아닙니다. 같은 실험을 100번 하면 구간이 참값을 포함하는 횟수가 95번쯤이라는 뜻입니다. 시드를 고정한 시뮬레이션에서 1,000번 중 949번이 포함했습니다. 노출을 4배인 160,000 씩으로 모으면 같은 차이에서 값이 3.46 으로 올라 확인됩니다. 주문 금액처럼 평균을 비교할 때 왜 t 가 되는지, 소재가 셋이면 왜 분산을 나누는지까지 같은 숫자 한 벌로 봅니다.',
    date: '2026-10-03',
    categories: [
      'Measurement & Modeling'
    ],
    tags: [
      'A/B Testing',
      'Causal Inference',
      '입문'
    ],
    contentUrl: 'posts/stats-confidence-interval-ttest.md'
  },
  {
    id: 'distributed-training',
    world: 'both',
    worldNote: '데이터를 나누고 기울기를 합치는 방법은 두 무대가 같습니다. 다른 것은 임베딩 표의 크기입니다. 담장 안은 로그인 ID 2억 줄이 표의 86% 라 파라미터 서버로 빼야 하고, 열린 RTB 는 쿠키가 며칠이면 바뀌어 임베딩이 몇 GB 에 그칩니다.',
    worldPractical: '담장 안에서는 유저 표 23.8GB 가 든 임베딩 표 27.7GB 가 학습 때 83.2GB 가 되어 GPU 80GB 한 장에 안 들어가므로, 임베딩만 파라미터 서버 두 대에 41.6GB 씩 나누고 신경망 38MB 만 GPU 넷이 복제합니다. 열린 RTB 에서는 유저 줄에 자리를 주지 않고 광고 소재와 지면과 문맥에 예산을 써서 모델 전체가 GPU 한 장에 들어가고, 파라미터 서버 없이 데이터 병렬만으로 끝납니다. 그래서 담장 안의 설계를 그대로 옮기면 쓰지 않는 서버를 띄우고, 반대로 옮기면 학습이 메모리 부족으로 시작조차 못 합니다.',
    title: '분산 학습: 임베딩이 큰 광고 모델은 왜 다르게 나누나',
    excerpt: '피처를 하나 더하자 이어 학습이 막히고 30일 전체를 처음부터 다시 배워야 합니다. 7억 4,550만 행을 초당 32,700행으로 넘기면 GPU 한 장에 6시간 20분이고, 04:00 에 시작해도 배포 요청 시각 06:09 를 네 시간 넘깁니다. 데이터를 넷으로 나눠 같은 모델 넷이 함께 배우면 1시간 50분이 되는데 네 배가 아니라 3.5배입니다. 기울기를 합치고 늦은 장을 기다리는 시간이 장이 하나 늘 때마다 5.3% 씩 붙기 때문입니다. 광고 모델이 다른 점은 임베딩 표 27.7GB 가 학습 때 83.2GB 가 되어 GPU 80GB 한 장에 안 들어간다는 것이고, 그래서 임베딩만 파라미터 서버 두 대에 쪼개고 GPU 는 한 배치가 건드리는 0.002% 의 줄만 받아 옵니다.',
    date: '2026-10-02',
    categories: [
      'ML Infrastructure'
    ],
    tags: [
      'MLOps',
      'ML Infra',
      'System Design',
      '입문'
    ],
    contentUrl: 'posts/distributed-training.md',
    series: 'mlops-track'
  },
  {
    id: 'batch-vs-realtime-inference',
    world: 'both',
    worldNote: '무엇을 미리 계산해 두고 무엇을 요청 안에서 계산하나는 두 무대가 같은 질문입니다. 다른 것은 미리 만든 값을 찾을 키가 있느냐입니다. 담장 안은 회원 번호가 어제와 오늘이 같고, 열린 RTB 는 쿠키가 자주 바뀝니다.',
    worldPractical: '담장 안에서는 요청에 회원 번호가 담겨 와서 새벽에 만든 유저 벡터 표를 그대로 찾습니다. 3.58GB 표가 회원 1,400만 명 거의 전부에게 쓸모가 있고, 요청 때는 0.20ms 짜리 조회 한 번으로 끝납니다. 남는 문제는 값이 낡는 것이라 활성 유저 168만 명만 한 시간마다 다시 만듭니다. 열린 RTB 에서는 쿠키가 바뀌어 어제 만든 벡터를 찾을 키가 없어 요청마다 유저 타워를 돌리고, 그 2.0ms 가 매 입찰 예산에 더해집니다. 처음 보는 쿠키는 입력이 비어 있어 지면과 시간 같은 요청 안의 정보가 그 자리를 채웁니다.',
    title: '배치 추론과 실시간 추론: 무엇을 미리 계산해 두나',
    excerpt: '지훈 씨가 일곱째 주에 후보 생성 코드를 열어 보니 요청마다 유저 벡터를 만들고 있었습니다. 한 요청에 2.0ms 지만 하루 2억 2,800만 번이면 126.7시간입니다. 같은 사람이 하루 16.3번 요청하고 새벽 배치는 한 명에 0.86ms 로 요청 때보다 싸니, 새벽에 한 번만 만들면 3.3시간으로 38배 줄어듭니다. 회원 1,400만 명의 벡터는 64차원 4바이트로 3.58GB 이고 워커 8개로 25분입니다. 다만 새벽 값은 오늘 낮을 모르니 활성 유저 12% 168만 명만 한 시간마다 다시 만듭니다. 요청 2,639 QPS 를 받는 값은 CPU 12대 한 달 4,147,200원, GPU 3대 8,208,000원입니다.',
    date: '2026-10-01',
    categories: [
      'ML Infrastructure'
    ],
    tags: [
      'MLOps',
      'ML Infra',
      'Model Serving',
      'Two-Tower',
      '입문'
    ],
    contentUrl: 'posts/batch-vs-realtime-inference.md',
    series: 'mlops-track'
  },
  {
    id: 'stream-window-aggregation',
    world: 'both',
    worldNote: '윈도우를 자르는 방법과 워터마크, 늦게 온 클릭을 어떻게 하나는 두 무대가 같습니다. 다른 것은 클릭이 몇 회사를 거쳐 오느냐입니다. 담장 안은 자기 수집 API 로 바로 와 2분이 99.9% 를 덮고, 열린 RTB 는 매체와 중개 회사를 거쳐 와 도착 지연이 시간 단위가 되기도 합니다.',
    worldPractical: '담장 안에서는 클릭이 자기 수집 API 로 바로 오고 회원 ID 까지 붙어 와서, 광고별 윈도우만이 아니라 사람별 윈도우(최근 5분에 누른 광고 수)도 같은 잡에서 만들 수 있습니다. 열린 RTB 에서는 클릭이 매체 서버와 중개 회사를 지나 오고 회사마다 자기 배치 주기가 있어, 워터마크 2분으로는 덮이는 비율이 크게 떨어집니다. 그래서 실시간 피처의 재료를 남을 거쳐 오는 클릭 대신 우리 서버 안에서 생기는 것(받은 입찰 요청 수, 우리가 낸 응답, 이긴 횟수)으로 바꾸고, 전환은 며칠 뒤에 와서 실시간 전환 피처를 사실상 만들지 않습니다.',
    title: '스트림 집계: 최근 1시간 클릭 수는 누가 어떻게 세나',
    excerpt: '모델 팀이 「광고별 최근 1시간 클릭 수」를 실시간 피처로 써 달라고 합니다. 한 줄이라 쉬워 보이지만 15시 1분의 최근 1시간과 15시 7분의 최근 1시간은 다른 구간이고, 그 6분에 클릭 120건이 오갑니다. 클릭은 topic ad.click 에 놓이고 Flink 잡 ad_click_1h 이 세어 Redis 키 ad:9931:clk_1h 에 TTL 2분으로 놓습니다. 윈도우를 자르는 방법이 둘이고(텀블링, 슬라이딩) 윈도우를 닫는 시각을 정하는 값이 워터마크입니다. 워터마크 2분이면 14:00~15:00 윈도우는 15:02 에 닫히고 하루 클릭 228만 건 중 2,280건이 그보다 늦게 와 자기 윈도우를 놓칩니다. 그래서 스트림은 1,203 을 세고 하루 뒤 배치는 1,204 를 셉니다.',
    date: '2026-09-30',
    categories: [
      'ML Infrastructure'
    ],
    tags: [
      'MLOps',
      'ML Infra',
      'Kafka',
      'Event-Driven',
      '입문'
    ],
    contentUrl: 'posts/stream-window-aggregation.md',
    series: 'mlops-track'
  },
  {
    id: 'model-deployment-rollback',
    world: 'both',
    worldNote: '1% 에서 시작해 게이트를 지나며 넓히고 가중치로 되돌리는 순서는 두 무대가 같습니다. 다른 것은 트래픽을 나누는 자리와 게이트를 읽기까지 걸리는 시간입니다. 담장 안은 요청을 우리가 나누고 30분이면 읽고, 열린 RTB 는 거래소에서 오는 입찰 요청만 나눌 수 있고 몇 시간을 기다립니다.',
    worldPractical: '담장 안에서는 앱과 광고 서버가 한 회사 안에 있어 게이트웨이 가중치로 요청을 무작위로 나누고, 두 버전에 같은 지면의 같은 시간 요청이 섞입니다. 클릭이 2분 안에 99.9% 도착하므로 30분 윈도우의 COPC 가 윈도우가 닫힐 때 거의 확정입니다. 열린 RTB 에서는 입찰 요청의 1% 에만 새 모델의 입찰가를 쓰는데, 새 모델이 낮게 부르면 경매에서 져 노출 자체가 줄어 게이트에 낙찰률이 하나 더 붙습니다. 클릭과 전환이 매체와 광고주 쪽에서 늦게 넘어와 단계마다 몇 시간씩 머물고, 1% 를 하루 두는 팀도 있습니다.',
    title: '모델 배포와 롤백: 1% 로 시작해 15분 안에 되돌리는 순서',
    excerpt: '배포 화면의 첫 칸이 「새 버전에 보낼 트래픽 비율」이고 기본값이 1 입니다. 선배는 되돌리는 순서를 먼저 알고 누르라고 합니다. 새 모델은 트래픽 1% 에서 시작해 게이트 넷을 통과할 때마다 10%, 50%, 100% 로 넓힙니다. 게이트는 8ms 초과율 6% 이하, 오류율 0.1% 이하, COPC 0.95~1.05, 클릭률 차이 -2% 이상입니다. 1% 단계는 5분에 클릭이 79건뿐이라 COPC 를 읽지 못하고 서버가 죽지 않나만 봅니다. 지훈 씨의 첫 배포는 10% 단계에서 COPC 1.09 로 걸려 알람부터 14분 만에 돌아왔고, 그중 기계가 쓴 시간은 1분입니다.',
    date: '2026-09-29',
    categories: [
      'ML Infrastructure'
    ],
    tags: [
      'MLOps',
      'ML Infra',
      'Model Serving',
      '입문'
    ],
    contentUrl: 'posts/model-deployment-rollback.md',
    series: 'mlops-track'
  },
  {
    id: 'inference-server',
    world: 'both',
    worldNote: '서버가 뜨는 41초와 후보를 한 텐서로 넣는 계산은 두 무대가 같습니다. 다른 것은 미리 해 둘 수 있는 것의 범위입니다. 담장 안은 회원 ID 로 유저 임베딩을 미리 계산해 두고, 열린 RTB 는 쿠키라 유저 쪽을 요청 때 계산합니다.',
    worldPractical: '담장 안에서는 요청량과 회원을 알아 웜업 200건을 어제 로그에서 실제 분포대로 뽑고, 회원 ID 로 임베딩 줄을 미리 만들어 서버는 요청마다 조회만 합니다. 열린 RTB 에서는 요청량이 거래소 사정에 따라 튀고 쿠키가 며칠 만에 바뀌어 웜업 표본을 거래소별 로그에서 섞어 뽑고 유저 벡터를 요청이 온 그때 계산해 한 텐서 계산에 그 몫이 더 붙습니다.',
    title: '추론 서버: 학습한 모델 파일이 요청에 답하기까지',
    excerpt: '학습이 끝나면 파일이 둘 남습니다. 신경망 38MB 와 임베딩 표 27.7GB 입니다. 작은 쪽은 ONNX 로 바꿔 서버 12대가 뜰 때 내려받고, 큰 쪽은 임베딩 서비스 한 곳에 둡니다. 새 서버는 이미지 시작 12초, 내려받기 6초, 적재 3초, 웜업 20초를 지나 41초에 readiness probe 를 통과합니다. 요청 하나에 담긴 후보 800건은 한 텐서로 한 번에 넣어 3.0ms 이고, 하나씩 부르면 호출 오버헤드가 800번 쌓여 96ms 입니다. 두 버전을 같이 올려 두면 전환이 설정 한 줄이고, 그 비용은 임베딩 27.7GB 입니다. 웜업을 빼면 배포 한 번에 폴백이 33,821건 더 나갑니다.',
    date: '2026-09-28',
    categories: [
      'ML Infrastructure'
    ],
    tags: [
      'MLOps',
      'ML Infra',
      'Model Serving',
      '입문'
    ],
    contentUrl: 'posts/inference-server.md',
    series: 'mlops-track'
  },
  {
    id: 'container-ci-pipeline',
    world: 'both',
    worldNote: '이미지와 CI 검사 세 가지는 두 무대가 같습니다. 다른 것은 둘째 단계인 계약 테스트의 기준을 누가 정하느냐입니다. 담장 안은 우리 팀이 정해 한 가지이고, 열린 RTB 는 거래소마다 정해 거래소 수만큼 늘어납니다.',
    worldPractical: '담장 안에서는 요청과 응답의 모양과 예산 8ms 를 우리 팀이 정하니 계약 테스트가 한 가지이고, 이미지 하나가 우리 게이트웨이 뒤의 서버 12대로 갑니다. 열린 RTB 에서는 입찰 서버가 거래소마다 다른 OpenRTB 버전과 응답 예산에 맞춰야 해서 계약 테스트가 연결된 거래소 수만큼 있고, 거래소 한 곳이 형식을 바꾸면 그 거래소의 테스트만 걸립니다.',
    title: 'Docker 와 CI: 고친 코드가 서버에 오르기까지 거치는 검사 세 가지',
    excerpt: '노트북에서 잘 돌던 코드가 서버에서는 다른 예측값을 냅니다. 0.0412 와 0.0397, 3.6% 차이입니다. 코드는 같은데 그 아래 깔린 라이브러리 버전이 1.17 과 1.18 로 달랐습니다. 이미지는 기본 리눅스부터 코드까지 층을 쌓아 빌드한 파일 하나이고, 서버 12대가 같은 이미지를 씁니다. 커밋 하나는 CI 에서 6분 20초 동안 이미지로 빌드되고 검사 세 가지를 지납니다. 유닛 테스트 214개 48초, 계약 테스트는 스키마 12개와 부하 1,000건에서 8ms 초과율 6% 이하, 이미지 검사는 심각 취약점 0 과 1.5GB 이하입니다. 하나라도 걸리면 이미지는 저장소에 오르지 않습니다.',
    date: '2026-09-27',
    categories: [
      'ML Infrastructure',
      'Software Engineering'
    ],
    tags: [
      'MLOps',
      'ML Infra',
      'DevOps',
      'Workflow',
      '입문'
    ],
    contentUrl: 'posts/container-ci-pipeline.md',
    series: 'mlops-track'
  },
  {
    id: 'model-versioning-reproducibility',
    world: 'both',
    worldNote: '재료 넷을 적어 두는 표는 두 무대가 같습니다. 다른 것은 재료 중 데이터가 얼마나 자주 바뀌나입니다. 담장 안은 04:00 에 닫힌 파티션이 백필이 아니면 다시 안 써지고, 열린 RTB 는 전환이 며칠에 걸쳐 와서 어제 파티션이 오늘도 다시 써집니다.',
    worldPractical: '담장 안에서는 노출과 클릭이 자기 로그라 스냅샷 번호 하나로 30개 파티션의 그때 내용을 다시 읽을 수 있고, 지원이 없어도 30일치 7억 4,550만 행을 복사해 두는 것이 가능합니다. 열린 RTB 에서는 광고주 서버에서 오는 전환이 파티션을 계속 다시 쓰므로, 학습 실행이 읽은 행을 그 자리에서 복사해 두지 않으면 재현이 처음부터 불가능합니다. 그래서 파티션 목록만이 아니라 읽은 행을 담은 복사본의 위치까지 실행 기록에 적습니다.',
    title: '모델 버전과 재현: 지난주 모델을 오늘 똑같이 다시 만들 수 있나',
    excerpt: '팀장이 「9월 3일 모델이 제일 좋았는데 다시 만들어 볼 수 있어요?」라고 묻습니다. 같은 커밋으로 학습을 돌렸는데 COPC 0.98 이 나오지 않습니다. 모델 v412 는 코드 a3f9c21, 데이터 파티션 30개, 설정 네 줄, 학습 이미지 1.14 가 학습을 한 번 지나 나온 결과이고, 넷 중 하나라도 다르면 다른 모델입니다. 오늘 다시 만들면 8월 20일 파티션이 백필로 다시 써졌고 라이브러리가 2.3 에서 2.4 로 올라갔고 시드를 적어 두지 않아서 다른 값이 나옵니다. 레지스트리에 재료 넷과 지표와 상태를 적어 두면 그 질문에 30초 안에 답하고, 적어 둔 대로 맞추면 같은 값이 나옵니다.',
    date: '2026-09-26',
    categories: [
      'ML Infrastructure'
    ],
    tags: [
      'MLOps',
      'ML Infra',
      'System Design',
      '입문'
    ],
    contentUrl: 'posts/model-versioning-reproducibility.md',
    series: 'mlops-track'
  },
  {
    id: 'training-pipeline-dag',
    world: 'both',
    worldNote: '태스크 일곱 개의 순서와 재실행, 백필, 멱등은 두 무대가 같습니다. 다른 것은 「어제 로그가 다 왔다」가 성립하는 시각입니다. 담장 안은 클릭이 2분 안에 99.9% 와서 04:00 에 어제가 닫히고, 열린 RTB 는 전환이 광고주 서버에서 며칠 뒤에 와 어제 파티션이 며칠에 걸쳐 다시 써집니다.',
    worldPractical: '담장 안에서는 노출과 클릭이 자기 로그라 04:00 의 첫 태스크가 보는 파티션 24개가 곧 확정된 어제이고, 백필은 조인이나 피처 코드를 고쳤을 때만 하는 예외입니다. 열린 RTB 에서는 전환 포스트백이 며칠에 걸쳐 오므로 며칠 전 파티션을 매일 다시 만드는 것이 일상이고, 그래서 덮어쓰기(멱등)가 선택이 아니라 전제가 됩니다. 라벨이 전환인 pCVR 모델은 담장 안에서도 그저께 파티션으로 학습하거나 아직 안 온 전환을 보정합니다.',
    title: '학습 파이프라인: 새벽 4시에 모델이 다시 만들어지는 길',
    excerpt: '화요일 05:12 에 「pctr_daily 실패 — build_features」 한 줄이 옵니다. 새벽에 도는 것은 매일 04:00 에 시작하는 태스크 일곱 개입니다. 로그가 다 왔는지 보고, 라벨과 피처를 만들고, 55분 학습하고, 게이트를 지나 06:09 에 새 모델을 내놓습니다. 셋째 태스크가 멈추면 처음부터가 아니라 그 태스크부터 다시 돌려 1시간 40분이면 끝납니다. 조인 조건을 고쳐 지난 30일을 다시 만들면 한 날 63분씩 여섯 날을 동시에 돌려 5시간 15분입니다. 그 둘이 안전하려면 같은 태스크를 두 번 돌려도 결과가 같아야 하고, 덧붙이기로 쓰면 재실행 때 2,485만 행이 4,970만 행이 됩니다.',
    date: '2026-09-25',
    categories: [
      'ML Infrastructure'
    ],
    tags: [
      'MLOps',
      'ML Infra',
      'Workflow',
      '입문'
    ],
    contentUrl: 'posts/training-pipeline-dag.md',
    series: 'mlops-track'
  },
  {
    id: 'retargeting-frequency-cap',
    world: 'both',
    worldNote: '리타겟팅 목록과 빈도 카운터는 두 무대가 다 씁니다. 다른 것은 「이 사람」을 알아보는 식별자입니다. 담장 안은 회원 ID 이고 열린 RTB 는 쿠키라, 쿠키가 막히면 열린 RTB 에서 둘 다 멈춥니다.',
    worldPractical: '담장 안에서는 로그인한 회원 ID 로 사이트의 픽셀 기록도 광고 서버의 카운터도 같은 줄에 적혀서, 폰과 PC 를 오가도 한 사람으로 셉니다. 쿠키가 막혀도 카운터는 영향이 적지만 사이트 픽셀 기록은 붙는 몫이 좁아집니다. 열린 RTB 에서는 쿠키가 같아야 픽셀 기록이 붙고 쿠키마다 카운터가 따로 있어, 폰과 PC 가 다른 사람으로 보이고 쿠키가 지워지면 0 부터 다시 셉니다. 쿠키가 막히면 리타겟팅 목록이 비고 같은 사람이 상한 없이 반복해서 보는 것이 가장 먼저 생기는 일입니다.',
    title: '리타겟팅과 빈도 상한: 다시 보이기와 그만 보이기',
    excerpt: '친구는 「네 광고 오늘 다섯 번 봤어」라 하고 대표는 「장바구니에 담고 안 산 사람에게만 다시 보여 줄 수 있어요?」라 묻습니다. 반대처럼 보이는 둘이 같은 재료를 씁니다. 그 사람이 전에 무엇을 했나입니다. 리타겟팅은 광고주 사이트에 심은 픽셀 한 줄이 보낸 기록으로 10분마다 새로 만드는 목록이고, 「담고 안 산 사람」은 장바구니 7일 목록에서 구매 목록을 뺀 것입니다. 빈도 상한은 사람과 광고의 짝마다 오늘 본 횟수를 세는 카운터이고, 후보 2,310건 중 절반이 여기서 빠집니다. 상한을 1, 3, 5회로 두면 100만 노출이 몇 명에게 닿는지 세어 3회를 고릅니다.',
    date: '2026-09-24',
    categories: ['Targeting & Audience'],
    tags: ['Retargeting', 'Frequency Capping', 'Targeting', '입문'],
    contentUrl: 'posts/retargeting-frequency-cap.md',
    series: 'targeting-track'
  },
  {
    id: 'lookalike-basics',
    world: 'both',
    worldNote: '닮은 사람을 찾는 방법은 두 무대가 같습니다. 담장 안은 이메일 해시를 로그인 회원과 맞춰 시드를 확정으로 붙이고, 열린 RTB 는 쿠키로 붙여 시드에 잡음이 섞입니다.',
    worldPractical: '담장 안에서는 시드 8만 8천 명 중 8만 명이 이메일이나 전화번호 해시로 로그인 회원과 확정으로 맞고, 플랫폼 안의 행동 전체와 친구 관계까지 닮음을 측정하는 데 쓸 수 있어 10% 확장까지도 닮음이 늦게 흐려집니다. 열린 RTB 에서는 시드가 쿠키로 일부만 맞고 일부는 다른 사람이라, 같은 비율에서 정확도가 빨리 떨어집니다. 그래서 비율을 보수적으로 잡고 광고를 보인 쪽과 안 보인 쪽을 나눠 효과를 따로 측정합니다.',
    title: 'Lookalike 기초: 시드 8만 명에서 닮은 사람 140만 명을 찾는 법',
    excerpt: '구매자 8만 명으로 맞춤타겟을 만들자 「유사타겟 만들기」 슬라이더가 생겼습니다. 1% 에서 14만 명, 10% 에서 140만 명입니다. 닮았다는 것은 무엇을 보고 정하고, 1% 는 무엇의 1% 일까요. 회원마다 붙은 벡터가 시드 평균과 얼마나 다른가로 닮음을 측정하고, 전체 회원 1,400만 명을 그 순서로 정렬해 앞에서 자른 것이 유사타겟입니다. 도달에 전환율을 곱하면 가장 닮은 1% 가 4,480건, 10% 가 12,600건으로 가장 많습니다. 시드가 300명이면 우연을 배우고 300만이면 평균이 흐려지는 이유까지 봅니다.',
    date: '2026-09-23',
    categories: ['Targeting & Audience'],
    tags: ['Lookalike', 'Targeting', 'Segmentation', '입문'],
    contentUrl: 'posts/lookalike-basics.md',
    series: 'targeting-track'
  },
  {
    id: 'audience-and-segments',
    world: 'both',
    worldNote: '조건으로 목록을 만드는 방법은 두 무대가 같습니다. 담장 안은 플랫폼이 자기 회원 데이터로 목록을 만들어 광고주가 고르게 하고, 열린 RTB 는 광고주가 쿠키 데이터로 자기 목록을 직접 만듭니다.',
    worldPractical: '담장 안에서는 플랫폼 담당자가 조건을 적고 배치가 매일 새벽 회원 ID 목록을 만들어 광고 서버 옆 저장소로 옮깁니다. 회원 ID 라 목록이 확정이고 광고주는 있는 세그먼트를 고르고 집계 리포트만 받습니다. 열린 RTB 에서는 광고주 쪽 DSP 가 조건을 직접 적고 유저 단위 기록까지 보지만, 쿠키라서 같은 사람이 둘로 세어지거나 못 알아보는 일이 생기고 동기화가 몇 시간에서 하루 늦습니다.',
    title: '오디언스와 세그먼트: 조건 한 벌이 사람 목록이 되는 과정',
    excerpt: '플랫폼 담당자는 「세그먼트 317」이라 하고 화면은 「오디언스 160만 명, 04:10 갱신」이라 합니다. 같은 것일까요. 세그먼트는 사람이 적은 조건 한 벌이고, 오디언스는 배치 작업이 매일 새벽 그 조건으로 만든 회원 ID 목록입니다. 조건 셋에 걸린 사람을 그냥 더하면 213만인데 겹치는 사람을 한 번만 세면 160만이 되는 것, 목록이 데이터 웨어하우스에서 광고 서버 옆 저장소로 옮겨지는 것, 한 사람이 여러 목록에 드는 것, 조건을 더할수록 160만이 92만으로 주는 것을 봅니다. 광고주가 올린 고객 파일이 맞춤타겟이 되는 과정까지입니다.',
    date: '2026-09-22',
    categories: ['Targeting & Audience'],
    tags: ['Segmentation', 'Targeting', 'DMP', 'CDP', '입문'],
    contentUrl: 'posts/audience-and-segments.md',
    series: 'targeting-track'
  },
  {
    id: 'targeting-basics',
    world: 'both',
    worldNote: '조건을 대 보는 방법은 두 무대가 같습니다. 다른 것은 유저 정보가 오는 길입니다. 담장 안은 회원 ID 로 바로 찾고, 열린 RTB 는 쿠키로 자기 목록을 뒤져야 합니다.',
    worldPractical: '담장 안에서는 요청에 회원 ID 가 담겨 와서 프로필과 세그먼트 목록을 한 번에 가져오고, 폰과 PC 도 같은 사람으로 봅니다. 열린 RTB 에서는 쿠키 ID 로 광고주 쪽 목록을 찾아야 해서 폰과 PC 가 60~70% 만 같은 사람으로 붙고, 쿠키가 지워지면 그 사람의 정보가 비어 버립니다. 그래서 같은 조건이라도 열린 RTB 에서는 「모르는 사람」이 더 많이 생깁니다.',
    title: '타겟팅 기초: 광고주의 조건과 유저 정보가 만나는 자리',
    excerpt: '운동화 브랜드의 마케터 서연 씨가 첫 캠페인 화면에서 나이, 성별, 지역, 관심사 네 줄을 고르고 멈춥니다. 이 조건은 어디에 저장되고 누구와 언제 비교될까요. 조건은 캠페인에 놓여 있고, 유저 정보는 누군가 화면을 열어 광고 자리가 생긴 순간 요청과 함께 옵니다. 광고 서버가 둘을 대 보는 자리에서 후보 12만 건이 4,200건으로 줄어듭니다. 타겟 방식 여덟 가지를 셋으로 묶어 보고, 조건을 좁힐수록 전환율은 오르고 도달은 주는 것을 표로 곱해 봅니다.',
    date: '2026-09-21',
    categories: ['Targeting & Audience'],
    tags: ['Targeting', 'Segmentation', 'Ad Ecosystem', '입문'],
    contentUrl: 'posts/targeting-basics.md',
    series: 'targeting-track'
  },
  {
    id: 'data-engineer-first-six-months',
    world: 'na',
    title: '데이터 엔지니어 첫 6개월: 커밋 기록으로 읽은 신입이 하는 일',
    excerpt: '지훈 씨가 여덟째 주에 옆 데이터 플랫폼 팀 저장소를 열어 봅니다. 파일이 수백 개라 어디부터 읽을지 몰라서, 가장 최근에 온 사람 한 명의 커밋을 달별로 늘어놓았습니다. 첫 달은 수급 DAG 한 장, 둘째 달은 SQL 모델, 셋째 달은 실시간 잡 하나, 여섯 달이 지나서는 배포 자동화입니다. 폴더가 곧 일감의 종류이고 순서가 곧 배우는 순서입니다. 그 사이사이에 「리뷰 반영」 커밋이 끼어 있고, 저장소에 pandas 와 PyTorch 는 없습니다.',
    date: '2026-09-20',
    categories: ['Software Engineering', 'ML Infrastructure'],
    tags: ['System Design', 'ML Infra', '입문'],
    contentUrl: 'posts/data-engineer-first-six-months.md',
    series: 'engineering-foundations'
  },
  {
    id: 'hadoop-hive-spark-roles',
    world: 'na',
    title: 'Hadoop, Hive, Spark: 한 워커 노드 위에서 셋이 어떻게 나뉘나',
    excerpt: '지훈 씨가 일곱째 주에 "그 쿼리는 Hive 말고 Spark 로 돌리세요"라는 말을 듣습니다. 같은 클러스터, 같은 테이블인데 무엇이 다를까요. 노드를 엣지, 마스터, 서비스, 워커 넷으로 나누고 워커 한 대를 세로로 잘라 보면 층이 셋입니다. 1층 저장(HDFS)과 2층 자리 배분(YARN)은 Hive 와 Spark 가 같이 쓰고, 다른 것은 3층에서 도는 프로그램뿐입니다. Hive 는 늘 켜진 HiveServer2 가 Tez 조각을 띄우고, Spark 는 작업마다 driver 가 executor 를 띄웁니다. 둘이 만나는 자리는 Metastore 목록과 HDFS 파일입니다.',
    date: '2026-09-19',
    categories: ['Software Engineering', 'ML Infrastructure'],
    tags: ['System Design', 'ML Infra', '입문'],
    contentUrl: 'posts/hadoop-hive-spark-roles.md',
    series: 'engineering-foundations'
  },
  {
    id: 'data-handoff-methods',
    world: 'na',
    title: '데이터 건네기: 다른 팀이 데이터를 받게 하는 여덟 가지 방법',
    excerpt: '지훈 씨가 여섯째 주에 옆 팀에서 "클릭 로그를 우리도 쓰고 싶다"는 말을 듣습니다. csv 로 뽑아 드릴까요, 하고 답하려다 선배에게 붙잡힙니다. 방법은 여덟이지만 오가는 모양은 테이블, 파일, 토픽, API 넷뿐입니다. 하루 228만 건을 방법마다 옮겨 보면 API 는 요청 228만 번, 파일은 705 MB 하나, 토픽은 초당 26.4 건이 됩니다. 어디에 어떤 모양으로 있나, 얼마나 자주 새로 와야 하나, 누가 옮기나 세 가지를 답하면 방법이 하나로 좁혀집니다.',
    date: '2026-09-18',
    categories: ['Software Engineering', 'ML Infrastructure'],
    tags: ['System Design', 'Event-Driven', 'Kafka', '입문'],
    contentUrl: 'posts/data-handoff-methods.md',
    series: 'engineering-foundations'
  },
  {
    id: 'hadoop-hive-basics',
    world: 'na',
    title: 'Hadoop 과 Hive: 접속 주소 한 줄이 가리키는 상자들',
    excerpt: '지훈 씨가 다섯째 주에 데이터 팀에서 받은 것은 서버 이름 다섯 개가 이어진 긴 접속 주소 한 줄입니다. 붙으니 클릭 로그 표가 보이는데, 어느 서버가 표를 내주고 파일은 어디 있는지 모르겠습니다. 서버 한 대를 상자 하나로 그려서 봅니다. 주소에 적힌 다섯 상자는 Hive 가 아니라 ZooKeeper 이고, 파일은 128 MB 조각으로 나뉘어 워커 상자에 세 벌씩 있고, 큐는 서버가 아니라 자원을 나누는 줄입니다. 내가 직접 말하는 상자는 둘뿐이고 나머지는 서로 알고 있습니다.',
    date: '2026-09-17',
    categories: ['Software Engineering', 'ML Infrastructure'],
    tags: ['System Design', 'ML Infra', '입문'],
    contentUrl: 'posts/hadoop-hive-basics.md',
    series: 'engineering-foundations'
  },
  {
    id: 'pipeline-push-and-pull',
    world: 'na',
    title: '데이터 파이프라인 입문: 로그 한 건이 지나는 여섯 자리',
    excerpt: '지훈 씨가 만든 API 가 받은 클릭 한 건이 네 곳에 가 닿습니다 — 대시보드는 2초, 예산 소진 확인은 5초, 광고주 리포트는 5분, 모델 학습은 다음 날 새벽입니다. 그 사이에 자리가 여섯인데, 넘김 다섯 중 셋은 앞에서 밀고 둘은 뒤에서 가지러 갑니다. 앱이 만든 85바이트에는 과금액이 없고(앱이 보낸 값은 고칠 수 있기 때문입니다), 웹서버가 98바이트를 앞에 붙이며, 수집 에이전트는 내용을 한 글자도 안 건드린 채 원문을 감싼 envelope 에만 셋을 적습니다. Kafka 가 며칠 들고 있는 건 마지막 넘김이 "가지러 가는" 방식이기 때문이고, 3시간 멈춘 소비자는 2.4분에 따라잡지만 10일 멈추면 앞 72시간치는 이미 없습니다.',
    date: '2026-08-16',
    categories: ['Software Engineering', 'ML Infrastructure'],
    tags: ['Event-Driven', 'Kafka', 'System Design', '입문'],
    contentUrl: 'posts/pipeline-push-and-pull.md',
    series: 'engineering-foundations'
  },
  {
    id: 'interview-ml-modeling',
    world: 'both',
    worldNote: '보정, 다운샘플링, 랭킹 질문은 두 무대 다 나온다. 다만 담장 안은 경매를 직접 돌려 모든 입찰을 보니 COPC 를 지면, 시간대별로 쪼개 볼 수 있고, 열린 RTB 는 패찰한 경매가 안 보여 같은 지표라도 관측 범위가 좁다.',
    worldPractical: '면접에서 "COPC 가 1.15 인데 원인이 뭘까요"를 받았을 때, 담장 안 지원자는 지면별, 시간대별로 쪼개 보겠다고 답할 수 있다. 노출과 클릭과 전환이 모두 자사 서버에 남아 어느 지면, 어느 시간대에서 어긋나는지 바로 나눠 볼 수 있기 때문이다. 열린 RTB 쪽은 패찰한 경매가 아예 관측되지 않아 그 구간이 전부 비어 있고, 그래서 답이 "관측 가능한 구간에서만 측정하고 그 편향을 따로 보정하겠다"로 바뀐다. 지원하는 회사가 어느 쪽인지 모르면 이 되묻기부터 하는 편이 안전하다. 8절의 랭킹 질문도 무대에 따라 답이 다른데, 담장 안은 품질 점수와 다양성 규칙을 자기가 정하니 "어떻게 정하겠나"까지 답해야 하고, 열린 RTB 는 그 규칙이 남의 손에 있으니 "주어진 규칙 아래서 입찰가를 어떻게 만들겠나"가 질문이 된다.',
    title: 'ML 모델링 면접: 광고 모델 질문 28개와 답하는 순서',
    excerpt: '면접에서 반복되는 광고 ML 모델링 질문 28개를 모범답안과 함께 정리했다. CTR 0.2%에서 아무것도 안 하는 모델이 정확도 99.8%를 받고, AUC가 소수점까지 같은 두 모델의 COPC가 0.95와 0.32로 다르다. 다운샘플링 되돌리기 공식, 시간으로 안 나눈 검증이 AUC를 0.058 키우는 실험, 피처 다섯 그룹, 랭킹에 eCPM 뒤로 무엇을 붙이나, 그리고 모르는 걸 물었을 때 답하는 법까지.',
    date: '2026-08-15',
    categories: ['Interview & Algorithms'],
    tags: ['pCTR', 'Calibration', 'Ad Ranking', '입문'],
    contentUrl: 'posts/interview-ml-modeling.md',
    series: 'interview-track'
  },
  {
    id: 'interview-experiment-metrics',
    world: 'both',
    worldNote: '표본 수 계산과 엿보기 문제는 무대와 무관하다. 간섭은 무대에 따라 다르다 — 담장 안은 예산과 인벤토리를 한 회사가 쥐고 있어 실험군이 대조군을 직접 침범하고, 열린 RTB 는 경매를 통해 간접적으로 영향을 준다.',
    worldPractical: '5절의 간섭 질문이 무대에 따라 답이 다르다. 담장 안에서는 실험군이 입찰가를 올리면 그 캠페인 예산이 빨리 소진되어 대조군에서도 같은 광고가 사라지므로, 캠페인이나 광고주 단위로 나누는 것이 사실상 강제된다. 열린 RTB 에서는 내 실험군이 남의 경매에서 낙찰가를 밀어 올려 내 대조군의 성과를 떨어뜨리는데, 이쪽은 자기 트래픽 비중이 작으면 무시할 만하다는 판단이 가능하다. 그래서 답에 "우리 물량이 그 거래처에서 몇 퍼센트인가요"라는 되묻기가 붙으면 좋다. 9절의 증분 실험도 무대에 따라 다르다 — 담장 안은 자기 지면이라 공익광고로 대체하는 방식을 직접 집행할 수 있고, 열린 RTB 는 입찰을 안 넣는 방식뿐이라 그 자리를 경쟁사가 채워 순수한 대조군이 안 만들어진다.',
    title: '실험, 측정 면접: 언제 멈추고 이 숫자를 믿어도 되나',
    excerpt: '광고 ML 면접의 실험, 측정 질문 24개. A/B 테스트를 며칠 돌리냐는 질문에는 표본 수로 답해야 하고, CTR 0.2%에서 1% 개선을 잡으려면 79일이 걸린다. 매일 보다가 유의할 때 멈추면 진짜 차이가 0인데도 21.6%가 "차이 있다"로 나오고, 지표를 20개 보면 열에 여섯 번은 뭔가 유의하다. CUPED로 표준오차를 2.4배 줄이는 법, 간섭, 가드레일, 어트리뷰션, 증분까지 실행 출력으로 확인한다.',
    date: '2026-08-15',
    categories: ['Interview & Algorithms'],
    tags: ['A/B Testing', 'Attribution', 'Incrementality', 'Causal Inference'],
    contentUrl: 'posts/interview-experiment-metrics.md',
    series: 'interview-track'
  },
  {
    id: 'interview-system-design',
    world: 'na',
    title: 'ML 시스템 설계 면접: 상자를 그리기 전에 숫자를 정한다',
    excerpt: '"광고 추천 시스템을 설계해 보세요"에 바로 그리면 진다. 초당 요청, 응답 예산, 후보 개수, 실시간 여부를 되묻는 것이 답의 절반이다. 100ms 예산을 단계별로 쪼개 보면 피처 조회가 30%로 가장 크고 모델을 두 배로 키우면 예산이 −1ms가 된다. 서버 하나의 p99 확률이 1%여도 30대를 거치면 26%가 되고, 학습, 서빙 피처가 어긋나면 코드를 안 바꿔도 AUC가 0.78에서 0.74로 떨어진다. 배포, 감시, 장애, 확장까지 스물두 문답.',
    date: '2026-08-15',
    categories: ['Interview & Algorithms'],
    tags: ['System Design', 'Model Serving', 'ML Infra', 'Microservices'],
    contentUrl: 'posts/interview-system-design.md',
    series: 'interview-track'
  },
  {
    id: 'algorithm-complexity-array',
    world: 'na',
    title: '복잡도와 배열 순회: 돌아가는 코드와 통과하는 코드의 차이',
    excerpt: '예제 입력에서는 눈 깜짝할 사이에 끝나던 코드가 채점 서버에서 시간 초과로 떨어진다. 같은 문제를 두 방법으로 풀고 n 을 1,000에서 8,000까지 두 배씩 키우며 측정해 보면, 한쪽은 매번 4배씩 늘고 다른 쪽은 2배씩 는다 — 8,000에서 870.3밀리초와 0.397밀리초다. 빅오가 무엇을 측정하는 자인지, 파이썬에서 리스트를 집합으로 바꾸면 왜 11,303배가 빨라지는지, 그리고 배열을 순회하는 세 가지 요령(누적합, 투 포인터, 슬라이딩 윈도우)을 회차별 상태 변화 그림과 실행 출력으로 따라간다.',
    date: '2026-08-15',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Data Structure', 'Coding Test', '입문'],
    contentUrl: 'posts/algorithm-complexity-array.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-hash-sort',
    world: 'na',
    title: '해시와 정렬: 20만 개에서 찾기가 7초에서 0.4밀리초가 되는 이유',
    excerpt: '값 20만 개 중에서 2천 번 찾을 때 리스트는 7초 가까이 걸리고 딕셔너리는 0.4밀리초로 끝난다. 딕셔너리가 스캔 없이 값에서 자리를 계산하기 때문인데, 해시값이 한 슬롯으로 몰리면 같은 딕셔너리가 1.6밀리초에서 701.9밀리초로 느려진다. 충돌과 재배치, 3 과 3.0 이 같은 키인 이유, 두 수의 합을 한 번의 순회로 푸는 법, Counter, defaultdict, 집합 연산, 그리고 해시가 안 통할 때 꺼내는 정렬(안정 정렬, 튜플 key, 구간 병합, 세 수의 합)을 실행 출력과 그림으로 본다.',
    date: '2026-08-15',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Data Structure', 'Coding Test'],
    contentUrl: 'posts/algorithm-hash-sort.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-binary-search-stack',
    world: 'na',
    title: '이분 탐색과 스택: 부등호 하나로 답이 달라지는 자리',
    excerpt: '이분 탐색은 코드가 다섯 줄뿐이라 배우기는 쉽고 맞히기는 어렵다. 배열 [1,3,3,3,7] 에서 3 을 찾으면 네 변형이 각각 2, 1, 4, 3 을 내는데, 전부 맞는 답이고 서로 다른 질문에 답하고 있을 뿐이다. hi 초기값과 부등호와 mid 올림, 내림이 어떻게 맞물리는지, lo = mid 를 쓸 때 무한 루프가 어떻게 생기는지를 실행 출력으로 보고, bisect, 파라메트릭 서치, 회전 배열로 넓힌다. 이어서 스택(괄호, 단조 스택)과 덱(큐, 단조 덱)으로 윈도우 최댓값을 O(n)에 구하는 데까지 간다.',
    date: '2026-08-15',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Data Structure', 'Coding Test'],
    contentUrl: 'posts/algorithm-binary-search-stack.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-tree-heap',
    world: 'na',
    title: '트리와 힙: 넣는 순서만 달라도 찾는 횟수가 두 배 되는 이유',
    excerpt: '같은 값 아홉 개를 같은 코드로 이진 탐색 트리에 넣었는데, 넣은 순서만 달랐더니 찾는 데 4회와 8회로 차이가 났다. 정렬된 순서로 넣으면 트리가 한 줄이 되기 때문이다. 트리를 코드로 담는 법과 순회 순서 네 가지, 파이썬 재귀가 1000에서 멈추는 문제, 그리고 트리처럼 생겼지만 실제로는 배열인 힙까지 — 값 20만 개 중 상위 10개를 뽑는 세 방법을 측정해 보면 직접 짠 힙이 정렬보다 느리다는 뜻밖의 결과도 나온다.',
    date: '2026-08-15',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Data Structure', 'Coding Test'],
    contentUrl: 'posts/algorithm-tree-heap.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-graph-search',
    world: 'na',
    title: '그래프 탐색: 스택을 큐로 바꾸면 최단 거리가 나온다',
    excerpt: '그래프를 순회하는 방법은 둘뿐이다. 스택으로 한 갈래를 끝까지 파고들거나(DFS), 큐로 가까운 것부터 순회하거나(BFS). 두 코드는 자료형과 방문 표시 시점이 다른데 자료형에 따라 최단 거리가 나오는지가 정해진다. 인접 리스트와 행렬의 자리 차이(16칸 vs 49칸), BFS에서 방문 표시를 꺼낼 때 하면 큐가 두 배로 커지는 이유, 격자 미로, 다익스트라의 낡은 값 걸러내기, 위상 정렬까지 실행 기록으로 따라간다.',
    date: '2026-08-15',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Data Structure', 'Coding Test'],
    contentUrl: 'posts/algorithm-graph-search.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-dp-greedy',
    world: 'na',
    title: 'DP, 백트래킹, 그리디: 다 볼 수 없을 때 쓰는 세 가지',
    excerpt: '피보나치 30을 그냥 재귀로 구하면 269만 번을 부른다. 답을 적어 두는 줄 하나를 더하면 59번이 된다. 겹치는 계산을 없애는 동적 계획법(점화식 세우는 네 단계와 배낭 문제 표), 아니면 되돌아오는 백트래킹(4×4 퀸을 배치 256가지 대신 호출 17번에), 지금 최선만 고르는 그리디(회의실 배정은 맞고 거스름돈 4, 3, 1은 틀린다)를 실제 출력으로 비교한다.',
    date: '2026-08-15',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Coding Test'],
    contentUrl: 'posts/algorithm-dp-greedy.md',
    series: 'algorithm-track'
  },
  {
    id: 'algorithm-coding-test-toolkit',
    world: 'na',
    title: '코딩테스트 핵심 도구: 지문 낱말로 이진 탐색, 정렬, 힙, BFS, DFS 고르기',
    excerpt: '지문에 「최소 이동 횟수」가 보이면 BFS, 「상위 K개」가 보이면 힙, 「정렬된 배열에서 개수」가 보이면 bisect 입니다. 출제 빈도가 높은 다섯 도구를 지문 낱말과 짝지은 표와, 표준 라이브러리로 바로 쓰는 템플릿을 정리했습니다. bisect_left 와 bisect_right 의 차로 개수를 세는 법, 크기 K 최소 힙으로 Top-K 를 남기는 법, 격자 BFS 와 DFS 템플릿, 재귀 깊이 한도까지 제출 전에 볼 것을 정리했습니다.',
    date: '2026-10-16',
    categories: ['Interview & Algorithms'],
    tags: ['Algorithm', 'Data Structure', 'Coding Test'],
    contentUrl: 'posts/algorithm-coding-test-toolkit.md',
    series: 'algorithm-track'
  },
  {
    id: 'api-basics',
    world: 'na',
    title: 'API 기초: 요청과 응답, 메서드 다섯, 로그가 남는 두 자리',
    excerpt: '신입 지훈 씨가 첫 주에 막힌 자리부터 시작합니다. POST 는 "수정"이 아니라 "이걸 처리해 주세요"이고, HTTP 는 요청 하나에 응답 하나가 반드시 짝이라 메서드가 무엇이든 답은 옵니다. 실제 요청, 응답 원문 셋, 주소 짓는 규칙, 내부, 파트너, 공개 세 등급, 비밀번호를 숨기면서 남기는 로그 한 줄. 그리고 클릭 한 번에 서버에 남는 두 줄 — nginx 가 저절로 남기는 접속 로그와 앱이 보내야만 남는 이벤트 로그를 실물로 나란히 놓고 봅니다.',
    date: '2026-08-15',
    categories: ['Software Engineering'],
    tags: ['System Design', 'Networking', '입문'],
    contentUrl: 'posts/api-basics.md',
    series: 'engineering-foundations'
  },
  {
    id: 'api-kinds-and-contracts',
    world: 'na',
    title: 'API 연동 실무: 상태코드, 목록 나눠 받기, 버전 호환, 인증',
    excerpt: '지훈 씨가 둘째 주에 남의 회사 서버와 처음 붙습니다. 코드는 30분이면 쓰는데 막히는 것은 그다음입니다 — 답이 안 와서 다시 보내면 그 전환이 한 건인지 두 건인지를 문서가 말해 주지 않습니다. 요청마다 번호를 안 붙이면 전환 1,000건이 1,180건으로 늘어 전환당 광고비가 ₩5,000에서 ₩4,237로 싸 보이고, 그 숫자로 예산이 움직입니다. 상태코드, 5만 행을 커서로 나눠 받기, 필드를 지우기 전에 세어 보는 법, 다시 보내는 시각을 흩는 이유, 인증 셋을 실제 요청과 응답으로 봅니다.',
    date: '2026-08-14',
    categories: ['Software Engineering'],
    tags: ['System Design', 'Microservices', 'Networking'],
    contentUrl: 'posts/api-kinds-and-contracts.md',
    series: 'engineering-foundations'
  },
  {
    id: 'data-pipeline-design',
    world: 'na',
    title: '데이터 파이프라인 설계: 배치와 스트림을 무엇으로 고르나',
    excerpt: '지훈 씨가 올린 티켓 하나를 받고 어떤 팀은 반나절 만에 배포 승인을 받고, 어떤 팀은 처리 잡 다섯 개를 열어 두 주를 씁니다. 두 팀이 달라지는 자리는 파이프라인을 처음 그린 날이고, 먼저 적어야 할 것은 부품이 아니라 읽는 쪽 넷의 마감입니다. 대시보드 마감 2초에서 브로커까지 쓴 1,112밀리초를 빼면 888밀리초가 남고, 그 안에 드는 경로는 스트림 집계 하나뿐입니다. 학습은 30시간이라 후보가 넷 다 들어 가장 싼 하루 배치를 고르는데, 여기서 스트림을 고르면 25배를 더 내고 같은 결과를 얻습니다. 같은 클릭을 스트림은 2,202,480건, 배치는 2,273,160건으로 세는데 틀린 쪽은 없습니다. 원본 하루 21.9GB 를 왜 남기는지와, 필드 하나를 지운 배포가 사흘 뒤 학습을 나빠지게 하는 경로까지 따라갑니다.',
    date: '2026-08-14',
    categories: ['ML Infrastructure', 'Software Engineering'],
    tags: ['ML Infra', 'Kafka', 'Event-Driven', 'System Design'],
    contentUrl: 'posts/data-pipeline-design.md',
    series: 'engineering-foundations'
  },
  {
    id: 'data-distribution-layer',
    world: 'na',
    title: '데이터 유통 층: Logstash, Kafka Connect 로 목적지를 늘린다',
    excerpt: '지훈 씨가 올린 티켓을 받은 팀은 설정 파일에 블록 12줄을 더하고 반나절 만에 승인을 받았습니다. 다른 팀은 같은 요청에 처리 잡 다섯 개를 열어 두 주를 씁니다. 차이는 처리와 목적지 사이에 결과를 나눠 보내는 층이 있느냐입니다. 처리 잡 다섯과 목적지 여섯이면 층이 없을 때 연결이 30개, 설정 자리가 120개입니다. 층을 두면 연결 11개, 설정 자리 44개가 되고 목적지를 하나 더 붙일 때 손대는 잡이 5개에서 0개가 됩니다. 대신 홉이 하나 늘어 남는 예산 888밀리초에 topic 왕복 200밀리초가 붙으니, 목적지 셋과 처리 잡 둘 아래에서는 이 층이 순손해입니다.',
    date: '2026-08-15',
    categories: ['ML Infrastructure', 'Software Engineering'],
    tags: ['ML Infra', 'Kafka', 'Event-Driven', 'System Design'],
    contentUrl: 'posts/data-distribution-layer.md',
    series: 'engineering-foundations'
  },
  {
    id: 'offline-metrics-gauc',
    world: 'both',
    worldNote: '순위 점수(AUC), 요청 안 순위 점수(GAUC), 정규화 엔트로피(NE), 예측 대비 실제(COPC)의 정의와 계산은 두 무대가 똑같다. 다른 건 점수가 틀렸을 때 어디가 아픈지다. 열린 RTB 는 예측 대비 실제의 오차가 곧 입찰가 오차라 경매에서 지는 것으로 바로 이어지고, 닫힌 생태계는 경매를 직접 돌리는 대신 클릭당 과금 물량과 노출당 과금 물량을 함께 정렬하는 자리에서 같은 오차가 드러난다.',
    worldPractical: '닫힌 생태계에서는 요청, 랭킹, 노출, 클릭 로그가 한 회사에 다 남아, 요청 안 순위 점수(GAUC)를 요청 id 로 바로 묶어 계산할 수 있다. 무작위 노출 트래픽을 1% 떼어 치우치지 않은 평가 표본을 따로 쌓는 것도 우리가 정하면 되는 일이다. 대신 지면과 과금 상품이 섞여 있어, 예측 대비 실제(COPC)를 지면별, 광고별로 쪼개 보는 일이 실무의 절반을 차지한다. 열린 RTB 의 수요 쪽 플랫폼(DSP)은 이긴 노출만 로그에 남아 평가 표본이 애초에 승자 쪽으로 기울어 있다. 요청 id 도 거래소가 준 것이라 같은 요청 안 후보를 우리 쪽에서 다 보지 못해 그룹 정의부터 흔들린다. 그래서 예측 대비 실제와 정규화 엔트로피(NE)를 먼저 승인 기준에 걸고, 순위 점수는 무작위 입찰로 따로 모은 표본에서만 믿는 편이 안전하다.',
    title: 'GAUC 와 오프라인 지표: AUC 가 올라도 매출이 그대로인 이유',
    excerpt: '배포 전 점수가 0.7412 에서 0.7434 로 올랐는데 A/B 매출은 +0.1%, 범위는 -0.4% 에서 +0.6% 로 제자리였던 배포를 점수 다섯 개로 다시 읽습니다. 노출 30건을 한 통에 섞어 측정하면 0.7778 이지만, 짝을 같은 요청 안으로 제한하면 0.6000 입니다. 짝 144개 중 124개가 요청을 가로지른 짝이라, 경매가 쓰지도 않는 것을 측정하고 있었기 때문입니다. 확률 벌점만 보면 검색(0.05418)이 뉴스피드(0.15296)보다 세 배 좋아 보이지만, 기저엔트로피로 나누면 0.9788 대 0.8989 로 순서가 뒤집힙니다. 예측에 3을 곱하면 순위 점수는 소수점까지 그대로인데 정규화 엔트로피는 1.2093 이 되니, 승인을 취소하고 중단해야 하는 배포입니다.',
    date: '2026-08-14',
    categories: ['Measurement & Modeling'],
    tags: ['pCTR', 'Calibration', 'Ad Ranking'],
    contentUrl: 'posts/offline-metrics-gauc.md',
    series: 'judgment-track'
  },
  {
    id: 'offpolicy-evaluation',
    world: 'both',
    worldNote: '확률의 역수로 세기(IPS), 가중치 합으로 나누기(SNIPS), 이중 강건(DR)의 식은 두 무대에서 똑같다. 다른 건 성향점수를 누가 쥐고 있느냐다. 담장 안은 경매를 직접 돌리니 탐색 비율과 로그 스키마를 우리가 정한다. 열린 RTB의 DSP는 우리 랭킹 확률만 알고, 경매를 통과할 확률은 거래소 쪽이라 따로 추정해 곱해야 한다.',
    worldPractical: '담장 안에서는 고른 광고의 확률 필드를 노출 로그 스키마에 넣는 것이 우리 결정이고, 탐색 비율도 지면별로 다르게 잡을 수 있다. 대신 광고주와 매체가 둘 다 고객이라, 탐색이 만드는 클릭률 하락을 양쪽에 설명하고 승인을 받아야 한다. 열린 RTB에서는 성향점수가 두 항의 곱이 된다 — 우리 정책이 그 광고를 고를 확률과, 그 입찰이 경매를 통과할 확률이다. 뒤 항은 관측되지 않아 모델로 추정하므로 오차가 더해진다. 그래서 확률 하나에만 기대는 계산보다, 예측 모델이 받쳐 주는 이중 강건이 유리하다. 전환이 포스트백이나 측정 사업자를 거쳐 늦게 들어오고 일부는 아예 안 오는 것도 열린 RTB 쪽에서 더 크게 작용한다.',
    title: 'Off-Policy Evaluation: 안 띄운 광고를 지난주 로그로 채점하는 법',
    excerpt: '지난주 로그에는 옛 정책이 고른 광고의 결과만 있습니다. 두 정책이 같은 광고를 고른 건만 세면 요청 10,000건 중 2,595건이 남고, 나아진 폭이 진짜 22.5%가 아니라 56.3%로 크게 잡힙니다. 겹친 건을 확률의 역수만큼 크게 세면 치우침은 사라지지만, 가중치 80짜리 한 건이 추정치를 1.669%에서 2.469%로 밀어 올립니다. 실제로 값을 받치는 건수는 10,000건이 아니라 339건이고, 클릭 9.5건이 그 숫자를 지탱하는 것입니다. 가중치 상한 20을 걸면 흔들림은 절반이 되지만 400주 평균이 2.124%로 내려앉아, 가중치 합으로 나누기를 같이 걸어야 그 몫이 대부분 돌아옵니다.',
    date: '2026-08-14',
    categories: ['Measurement & Modeling', 'Bandits & Personalization'],
    tags: ['Causal Inference', 'A/B Testing', 'Contextual Bandit', 'Ad Ranking'],
    contentUrl: 'posts/offpolicy-evaluation.md',
    series: 'judgment-track'
  },
  {
    id: 'doubly-robust',
    world: 'both',
    worldNote: '이중 강건의 식은 두 무대에서 같다. 다른 것은 성향점수가 얼마나 미더우냐다. 담장 안은 경매를 직접 돌리니 고른 광고의 확률을 우리가 정확히 남길 수 있다. 열린 RTB의 DSP는 우리 랭킹 확률에 경매 통과 확률을 곱해야 하는데 뒤 항이 모델 추정치라, 예측 모델이 받쳐 주는 이 방법의 값어치가 커진다.',
    worldPractical: '담장 안에서는 성향점수를 직접 남기므로 확률의 역수로 세기만으로도 대개 충분하다. 로깅이 부실했던 지난 기간을 다시 채점할 때만 이 방법을 더한다. 열린 RTB에서는 성향점수가 구조적으로 부정확하다 — 경매 통과 확률을 관측할 수 없어 모델로 추정해 곱하기 때문이다. 확률 하나에만 기대면 값이 낮게 나와 멀쩡한 캠페인을 중단하게 되므로, pCTR 예측을 두 번째 받침으로 쓰는 편이 안전하다. 어느 무대든 예측 모델은 평가에 쓸 로그로 학습하면 안 되고, 앞 기간으로 학습하고 뒤 기간으로 평가하도록 기간을 나눠야 한다.',
    title: 'Doubly Robust: 추정 둘을 겹치면 왜 더 튼튼한가',
    excerpt: '지난주 로그로 새 모델을 채점할 때 쓰는 재료는 옛 정책이 그 광고를 고를 확률 하나입니다. 그 확률이 틀리면 추정치가 전부 기웁니다. 클릭 확률을 예측하는 pCTR 모델로 답을 먼저 깔고 확률의 역수 가중을 예측이 빗나간 몫에만 걸면, 둘 중 하나만 맞아도 값이 진짜에 붙습니다. 성향점수가 틀린 경우 확률의 역수로 세기는 2.442%로 낮게 나오지만 이 방법은 2.797%로 진짜 값 2.807% 옆에 붙습니다. 대신 흔들림은 0.809%에서 0.806%로 거의 그대로이고, 예측 모델을 평가에 쓸 로그로 학습하면 값이 조용히 예측 쪽으로 기웁니다.',
    date: '2026-08-15',
    categories: ['Measurement & Modeling', 'Bandits & Personalization'],
    tags: ['Causal Inference', 'A/B Testing', 'Contextual Bandit', 'Ad Ranking'],
    contentUrl: 'posts/doubly-robust.md',
    series: 'judgment-track'
  },
  {
    id: 'feedback-loop-bias',
    world: 'both',
    worldNote: '고리 자체는 두 무대가 같다 — 모델이 고른 것만 로그가 되고, 그 로그가 다음 모델을 만든다. 다른 것은 고리가 얼마나 완전히 닫히느냐다. 담장 안은 경매, 랭킹, 로그를 한 회사가 다 쥐고 있어 밖에서 섞이는 잡음이 없고, 열린 RTB는 패찰이라는 변동이 끼어들지만 그 변동도 남의 모델이 만든 것이라 무작위가 아니다.',
    worldPractical: '담장 안에서는 배분 규칙이 우리 코드라 그 광고가 뜰 확률(성향점수)을 추정하지 않고 기록하면 된다. 대신 우리가 안 고른 광고는 그 지면에서 정말로 0번 뜨기 때문에, 탐색 예산을 명시적으로 잡지 않으면 고정이 그대로 남는다. 그 예산을 0으로 두면 40세대 내내 진짜 1위가 안 뜨는 결과가 그대로 나온다. 열린 RTB의 DSP는 성향점수가 두 겹이다 — 우리가 입찰했을 확률과 그 입찰이 이겼을 확률인데, 뒤쪽은 경매에서 지면 관측되지 않는다. 그래서 같은 역확률 가중(IPS)을 걸어도 담장 안보다 분산이 크고, 탐색 예산을 잡아도 경매에서 지면 그 예산을 쓰지도 못한다. 실무 순서는 양쪽 다 같다 — 탐색으로 성향점수를 0에서 떼어 놓는 것이 먼저고 역확률 가중은 그다음이다.',
    title: '피드백 루프 편향: 어제 띄운 광고만 학습 데이터가 되면 무엇이 고정되나',
    excerpt: '광고 여덟 개를 하루 한 번씩 40일 돌려 봅니다. 첫날 500건에서 뽑힌 클릭 수 하나가 그 뒤 39일의 예산을 정해 버립니다. 진짜 클릭률 2.60%인 소재가 첫날 8클릭을 받아 추정값 1.793%에 얼어붙으면, 예산을 받는 소재 넷은 사흘째에 고정되고 그 소재의 누적 노출은 500건에서 멈춥니다. 대신 진짜 1.90%인 소재가 102,500건을 가져가 매출 ₩980,500을 만들고, 리포트만 보면 진짜로 좋았던 쪽이 먼저 중단됩니다. 한 번 고정된 뒤 역확률 가중으로 되돌리려 하면 그 소재가 뜰 확률이 0이라 계산에서 아예 빠지고, 진짜 값 2.0875%가 1.880%로 도로 내려앉는 이유까지 숫자로 봅니다.',
    date: '2026-08-14',
    categories: ['Measurement & Modeling', 'Bandits & Personalization'],
    tags: ['pCTR', 'Exploration', 'Online Learning'],
    contentUrl: 'posts/feedback-loop-bias.md',
    series: 'judgment-track'
  },
  {
    id: 'feedback-loop-remedies',
    world: 'both',
    worldNote: '고정을 푸는 처방 자체는 두 무대가 같다 — 추정값이 낮은 광고에도 노출을 떼어 주는 것뿐이다. 다른 것은 그 노출이 실제로 나가느냐다. 담장 안은 우리가 배분을 직접 결정하니 떼어 준 몫이 그대로 화면에 뜨고, 열린 RTB는 떼어 줬어도 경매에서 지면 그 예산이 쓰이지 않는다.',
    worldPractical: '담장 안에서는 ε 탐색, 강제 슬롯의 몫을 배분 코드에 그대로 박아 넣을 수 있어 성향점수를 설계로 확정할 수 있다. 그래서 이 글의 5%, 8% 같은 값이 곧 실제 집행 예산이 되고, 측정 정확도가 필요하면 강제 슬롯 쪽 예산을 늘리는 식으로 조절한다. 열린 RTB의 DSP는 탐색으로 지정한 요청도 낙찰돼야 노출이 되므로, 같은 5%를 걸어도 실제로 쌓이는 표본은 낙찰률만큼 줄어든다. 그래서 열린 RTB에서는 탐색 비율을 낙찰률로 나눠 잡거나 입찰가를 함께 올려야 의도한 표본이 모이고, 그만큼 클릭 손해도 커진다. 어느 쪽이든 판단 기준은 같다 — 순위가 이미 옳게 고정된 경우에는 탐색이 손해이고, 잘못 고정된 경우에만 값을 한다.',
    title: '피드백 루프 끊기: 고정된 것을 푸는 네 방법과 그 대가',
    excerpt: '밀려난 소재를 다시 띄우려면 하루 노출에서 얼마를 떼어 줘야 하고, 그 몫은 그날 포기하는 매출입니다. ε 탐색, 낙관적 초기값, 강제 슬롯, 역확률 가중 넷을 같은 조건에 걸어 보면 앞의 셋은 진짜 1등 소재를 사흘에서 여드레 만에 되살리지만, 역확률 가중은 노출을 한 푼도 안 쓰는 대신 고정을 풀지도 못합니다. 기본 고리는 40일 동안 클릭 17,350건에 그쳐 최선인 18,831건보다 1,481건, ₩740,500을 흘립니다. 시드 100개로 보면 진짜 상위 셋을 맞힌 시드 60개에서 ε 탐색은 16건 손해이고 틀린 시드 40개에서는 403건 이득이라, 탐색은 잘못 고정됐을 때만 값을 합니다. 강제 슬롯은 클릭으로는 시드 68개에서 지지만 측정의 흔들림을 60% 수준으로 줄여 예산 결정을 받쳐 줍니다.',
    date: '2026-08-15',
    categories: ['Measurement & Modeling', 'Bandits & Personalization'],
    tags: ['pCTR', 'Exploration', 'Online Learning'],
    contentUrl: 'posts/feedback-loop-remedies.md',
    series: 'judgment-track'
  },
  {
    id: 'uplift-incrementality',
    world: 'both',
    worldNote: '증분을 측정하는 논리는 두 무대가 같다. 뺄셈도 누적 증분 곡선(Qini)도 똑같다. 다른 것은 대조군에게 광고가 안 나가게 막을 수 있느냐 하나뿐이다.',
    worldPractical: '담장 안에서는 로그인 ID 해시로 홀드아웃을 결정론적으로 잡아, 광고 요청을 받는 자리에서 노출 자체를 막을 수 있다. 그래서 캠페인마다 새로 잡는 대신 계정 단위 상시 홀드아웃을 5~10%로 길게 유지하는 쪽이 기본이다. 대신 홀드아웃에 든 사람에게도 다른 캠페인 광고는 나가므로, 캠페인 단위인지 브랜드 단위인지 계정 단위인지를 먼저 합의해야 숫자가 말이 된다. 열린 RTB에서는 노출 결정권이 경매에 있어 홀드아웃을 직접 만들 수 없다. 가장 깨끗한 것은 유령 입찰(ghost bidding)로, 응찰은 하지 않고 그 입찰가로 이겼을지를 낙찰 확률로 예측해 이겼을 것으로 보이는 요청만 기록한다. 유령 입찰을 쓸 수 없으면 공익광고 대조나 지역 단위 실험으로 내려간다. 낙찰에서 진 요청을 대조군으로 쓰는 것만은 피해야 한다. 그 요청은 경쟁이 치열했던 자리라 증분의 부호까지 뒤집힌다.',
    title: 'Uplift 와 증분 전환: 광고가 진짜 늘린 전환만 세는 법',
    excerpt: '리포트에는 전환 9,000건, 전환당 비용 ₩1,400이 찍혔는데 매출은 안 늘었다. 광고를 일부러 안 보낸 대조군을 같이 돌려 보면, 그 9,000건 중 광고가 만든 것은 1,100건뿐이다. 같은 105,000명 예산을 광고가 잘 먹는 사람 순서로 다시 고르면 리포트 전환은 5,500건으로 39% 줄지만, 실제로 늘어난 전환은 1,350건으로 22.7% 는다. 사람은 설득 가능 6,400명, 확실 구매 17,600명, 청개구리 2,400명, 무관심 773,600명 넷으로 나뉘고, 광고비가 값을 하는 곳은 0.8%인 첫 칸뿐이다. 증분 모델을 만드는 세 가지 방법을 4만 명 가데이터로 돌려 참값과의 상관 +0.105 / +0.905 / +0.911을 비교하고, 정확도가 가장 높은 점수가 오히려 나쁜 선택인 이유까지 짚는다.',
    date: '2026-08-14',
    categories: ['Measurement & Modeling', 'Targeting & Audience'],
    tags: ['Incrementality', 'Causal Inference', 'pCVR', 'Targeting'],
    contentUrl: 'posts/uplift-incrementality.md',
    series: 'judgment-track'
  },
  {
    id: 'privacy-signal-loss',
    world: 'both',
    worldNote: '식별자가 사라지는 일은 두 무대에 같이 닥치지만 맞는 자리가 다르다. 열린 RTB는 남에게서 사 오던 타겟팅 신호가 전부 끊겨 타겟팅 피처부터 빠진다. 담장 안은 로그인 ID를 사용자에게 직접 받은 값(1st-party)이라 피처는 거의 그대로지만, 담장 밖에서 끝나는 전환의 라벨은 똑같이 집계로 바뀐다. 그래서 이 글은 피해를 타겟팅 피처, 전환 라벨, 빈도 제어 세 곳으로 나눠 무대별로 따로 측정한다.',
    worldPractical: '열린 RTB에서는 먼저 피처 목록을 다시 짠다. 서드파티 세그먼트와 쿠키 동기화 리타겟 목록을 걷어내고 지면, 시간, 소재 같은 문맥 피처로 채우는 일이 몇 달짜리 과제가 된다. 담장 안에서는 그 작업이 거의 필요 없고, 대신 전환 확률 모델(pCVR)의 라벨 쪽에 인력이 붙는다. 자사 완결 전환과 외부 전환을 구분해 두 파이프라인으로 나누고, 외부 쪽만 집계 라벨용 학습 경로를 따로 만든다. 두 무대 공통으로 애플이 보내는 설치 성과 통보(SKAN 포스트백)는 윈도우별로 나눠 세야 하고, 집계 리포트의 빈칸을 0이 아니라 결측으로 다뤄야 한다. 판정 수단도 다르다. 열린 RTB는 어트리뷰션 리포트를 계속 못 믿게 되므로 증분 실험 비중을 먼저 늘린다. 담장 안은 자사 지면 안에서 무작위 실험을 돌릴 수 있어 전환이 상대적으로 매끄럽다.',
    title: '프라이버시 신호 손실: 쿠키와 광고 ID가 사라지면 무엇부터 망가지나',
    excerpt: '같은 캠페인 하루치인데 웹 지면 전환 칸에는 3,120이 적히고 iOS 앱 지면 칸에는 940이 적힌다. 940건 중 415건은 금액 칸까지 비었고, 그마저 어제 것이 아니라 나흘 전 설치분이다. 타겟팅 피처가 빠지면 순위 점수가 열린 RTB에서 0.068 내려가고 담장 안은 0.012에 그친다. 사람마다 붙던 정답이 캠페인별 합계로 바뀌면 계수 흔들림이 3.3배가 되어 같은 정밀도까지 데이터가 11배 필요해진다. 노이즈는 절대량으로 붙어 전환 40건짜리는 상대 오차 70.7%로 묻히고, 빈도 상한은 아예 못 걸어 노출의 47.6%가 이미 다섯 번 이상 본 사람에게 간다.',
    date: '2026-08-14',
    categories: ['Measurement & Modeling', 'Targeting & Audience'],
    tags: ['Attribution', 'Targeting', 'Ad Ecosystem', 'DMP'],
    contentUrl: 'posts/privacy-signal-loss.md',
    series: 'judgment-track'
  },
  {
    id: 'log-hops-to-kafka',
    world: 'na',
    title: '로그 수집: nginx, Filebeat, Logstash 를 지나며 로그가 바뀌는 모양',
    excerpt: '지훈 씨가 숫자 둘을 세어 봤더니 안 맞습니다. 서버 파일에 쌓인 줄은 하루 5,928만 줄인데 대시보드가 세는 이벤트는 2억 3,028만 건입니다. 한 줄이 어느 자리에서 네 건이 될까요. 앞 글이 방향으로 본 그 클릭을 이 글은 탭에서 Kafka 도달까지 여섯 자리로 나눠 모양으로 엽니다 — 앱 안에서는 객체 110바이트, 서버 파일에서는 타입 없는 텍스트 183바이트, 변환기를 지나면 필드 15개짜리 JSON 309바이트입니다. 파일을 한 번 거치는 설계는 Kafka 가 멈춰도 113시간을 버티고 직행은 10.9분입니다. 그 차이가 640밀리초 지연의 값입니다.',
    date: '2026-08-11',
    categories: ['ML Infrastructure', 'Software Engineering'],
    tags: ['ML Infra', 'Event-Driven', 'Kafka', 'System Design'],
    contentUrl: 'posts/log-hops-to-kafka.md',
    series: 'engineering-foundations'
  },
  {
    id: 'kafka-log-pipeline',
    world: 'na',
    title: 'Kafka 기초: topic, partition, consumer group, offset',
    excerpt: '앞 글에서 따라온 클릭이 방금 브로커에 놓였습니다. 그런데 그 줄 하나로는 쓸 데가 없습니다 — 그 광고가 왜 그 사람에게 나갔는지는 40분 전 응찰 때 만들어진 다른 줄에 있기 때문입니다. 따로 놓인 두 줄을 어떻게 다시 붙일까요. 그리고 왜 같은 줄을 네 팀이 각자 읽을까요. 네 이름은 모두 이 두 질문에 답하려고 있는 것들입니다. Kafka 없이 직접 부르면 12밀리초 예산이 19.4로 넘치고, 파일로 옮기면 오토스케일 축소에 132,000줄이 사라집니다.',
    date: '2026-08-07',
    categories: ['Software Engineering', 'ML Infrastructure'],
    tags: ['Event-Driven', 'System Design', 'ML Infra', 'Kafka'],
    contentUrl: 'posts/kafka-log-pipeline.md',
    series: 'engineering-foundations'
  },
  {
    id: 'gateway-ingress-router',
    world: 'na',
    title: '로드밸런서, Ingress, API Gateway: 요청이 서비스까지 가는 길',
    excerpt: '지훈 씨가 매체에 서버 IP 를 알려 주려다 선배에게 붙잡힙니다. "그 주소를 주면 다음 배포 때 매체 요청이 전부 날아갑니다." 대신 받은 주소와 지훈 씨 서버 사이에 부품이 셋 서 있는데, 넷 다 "요청을 어디로 보낼지 정하는" 일을 합니다. 왜 넷일까요. 서버 한 대에서 시작해 서비스 넷, 매체 열 곳까지 늘어나는 동안, 사고가 하나 날 때마다 부품이 하나씩 생기는 순서를 실제 설정 파일로 따라갑니다.',
    date: '2026-08-07',
    categories: ['Software Engineering'],
    tags: ['Microservices', 'Networking', 'System Design'],
    contentUrl: 'posts/gateway-ingress-router.md',
    series: 'engineering-foundations'
  },
  {
    id: 'model-monitoring',
    world: 'both',
    worldNote: '층을 나눠 측정하고 세그먼트로 쪼개 보는 원칙은 양쪽 공통이다. 다른 건 라벨이 언제 도착하는지다. 담장 안은 전환이 자사 로그로 바로 들어와 라벨 기반 지표를 빨리 볼 수 있지만, 열린 RTB는 외부 포스트백을 기다려야 하고 일부는 아예 안 온다.',
    worldPractical: '담장 안은 노출, 클릭, 전환 로그가 모두 자사에 있어 라벨이 빨리 도착하고 지면, 세그먼트 구분도 확실해서 감시가 촘촘하다. 그래서 예측 분포와 라벨 지표를 나란히 놓고 볼 수 있고, 지면별로 쪼개 보는 것도 쿼리 한 줄이다. 열린 RTB의 DSP는 전환이 광고주, MMP 포스트백으로 늦게 들어오고 일부는 유실된다. 라벨 기반 지표를 믿기 전에 “며칠까지 기다릴지”를 먼저 정해야 하고, 그동안은 예측 분포 감시가 사실상 유일한 조기 신호가 된다.',
    title: '모델 모니터링: 조용히 나빠지는 것을 어떻게 알아채나',
    excerpt: '서버가 죽으면 알람이 울리지만 모델이 나빠지면 아무 알람도 없습니다. 200 OK로 답하고 그럴듯한 숫자를 내놓는데 그 숫자가 틀린 것입니다. 60일 시뮬레이션에서 40일차에 사고를 넣어 보면, 예측 분포를 보는 쪽은 사고 1일 뒤에 알람이 울리고 라벨 확정을 기다리는 쪽은 8일 뒤에 울립니다. 세그먼트를 쪼개는 것도 필수입니다 — 전체 COPC가 1.000으로 완벽한데 지면별로는 0.42에서 1.50까지 흩어져, 예측 클릭의 7.1%가 엉뚱한 지면에 더해져 있는 상황이 만들어집니다. PSI 임계값 0.1도 표본에 따라 뜻이 달라져서, 표본 300건이면 아무 문제 없어도 평균 0.029가 나옵니다.',
    date: '2026-08-02',
    categories: ['Measurement & Modeling', 'ML Infrastructure'],
    tags: ['Calibration', 'ML Infra', 'Online Learning'],
    contentUrl: 'posts/model-monitoring.md'
  },
  {
    id: 'ctr-feature-engineering',
    world: 'both',
    worldNote: '해싱, 집계, 라벨 누출은 양쪽 세계 공통의 문제다. 다른 건 시퀀스 피처가 성립하는지다. 담장 안은 로그인 ID로 행동이 한 줄로 이어지지만, 열린 RTB는 쿠키가 며칠 만에 바뀌어 시퀀스가 두세 개에 그친다.',
    worldPractical: '담장 안은 로그인 ID가 있어 유저 행동이 한 줄로 이어진다. 시퀀스 중앙값이 23개라 “최근 본 20개” 피처가 실제로 이득을 낸다. 열린 RTB는 쿠키가 며칠 만에 바뀌어 79%가 3개 이하이고 중앙값이 2개라, 20칸을 만들면 대부분이 패딩이다. 그래서 무게 중심이 입찰 요청에 그대로 담겨 오는 지면, 도메인, 문맥 피처와 세그먼트로 옮겨간다.',
    title: 'CTR 피처 엔지니어링: 해싱, 시퀀스, 집계 피처를 만드는 법',
    excerpt: '광고 ID 100만 개를 one-hot으로 넣으면 배치 하나가 3.8GB, 해싱 2^18과 16차원 임베딩으로 접으면 테이블 전체가 16MB입니다. 100만 개를 버킷 26만 개에 밀어 넣으면 ID의 97.8%가 남과 버킷을 나눠 쓰는데, 노출로 가중한 예측 오차는 상위 1만 광고에서 1.59%뿐입니다. 진짜 사고는 머리끼리 부딪친 200쌍에서 나고(오차 19.0%), 전용 칸 0.6MB를 주면 0.00%로 사라집니다. “같은 날 CTR”을 피처로 쓰면 오프라인 AUC가 0.8938까지 올라가지만 실서빙에서는 0.7786으로 떨어집니다.',
    date: '2026-07-26',
    categories: ['Measurement & Modeling', 'ML Infrastructure'],
    tags: ['pCTR', 'ML Infra', 'Model Serving'],
    contentUrl: 'posts/ctr-feature-engineering.md'
  },
  {
    id: 'embedding-table-ops',
    world: 'both',
    worldNote: '테이블을 쪼개고 퇴출하고 정밀도를 줄이는 기술 자체는 양쪽 공통이다. 다른 건 어느 테이블에 예산을 쓰느냐다. 담장 안은 로그인 ID가 몇 년을 살아 유저 테이블이 값지지만, 열린 RTB는 쿠키가 며칠 만에 바뀌어 유저 줄이 거의 학습되지 않는다.',
    worldPractical: '담장 안은 로그인 ID가 몇 년을 살아서 유저 줄이 수백 번 등장하며 제대로 학습되고, 미리 계산한 벡터를 찾아올 키도 흔들리지 않아 캐시에 올려 둘 수 있다. 그래서 테이블 예산이 유저 쪽으로 쏠려 전체의 80% 이상을 먹고, 퇴출 기준도 트래픽이 아니라 탈퇴, 장기 휴면 같은 계정 상태가 된다. 열린 RTB의 DSP는 쿠키가 며칠 만에 바뀌어 유저 줄이 한두 번만 등장해 초기값에서 거의 안 움직이고, 서빙에서도 어제 만든 줄을 찾을 키가 없는 경우가 많다. 그래서 수명이 긴 광고 소재, 지면(도메인, 슬롯), 문맥 테이블로 자원을 옮기는 편이 같은 메모리로 훨씬 많이 배우는 길이다.',
    title: '대규모 임베딩 테이블 운영: 수억 개 ID를 학습하고 서빙하기',
    excerpt: '유저 2억 줄 × 32차원이면 서빙 테이블만 23.8GB입니다. 테이블 4개를 Adam으로 학습하면 옵티마이저 상태까지 더해 83.2GB가 됩니다. 배치 1,024건이 건드리는 줄은 전체의 0.0005%뿐이라 희소 갱신이 전제인데, 밀집으로 짜면 하루치 스텝에 6.6일이 걸려 아예 못 돌립니다. 퇴출 정책은 빈도 컷, LRU, TTL의 커버율 차이가 0.7%p 이내라, 진짜 갈림은 남긴 줄이 아직 살아 있는지(81% vs 96.8%)와 크기를 통제할 수 있는지입니다. 사전과 행렬의 버전이 어긋나면 점수 평균, 표준편차는 정상인데 Top-10 겹침이 0개가 되는, 에러 하나 없는 사고가 납니다.',
    date: '2026-07-19',
    categories: ['ML Infrastructure'],
    tags: ['ML Infra', 'Model Serving', 'pCTR'],
    contentUrl: 'posts/embedding-table-ops.md'
  },
  {
    id: 'conversion-definition',
    world: 'both',
    worldNote: '무엇을 전환으로 셀지는 양쪽 세계 공통의 정책 문제다. 다른 건 그 정의를 확인하고 통제할 수 있는지다. 담장 안은 결제 로그가 자사 것이라 정의와 확정 시점을 직접 정하지만, 열린 RTB는 광고주 포스트백으로 들어와 정의도 지연도 남이 정한다.',
    worldPractical: '담장 안에서는 광고주가 많고 업종이 넓어 전환 정의의 스펙트럼이 그만큼 넓다. 보험, 게임, 쇼핑, 교육을 한 플랫폼이 받으니 기저 전환율이 50배 벌어지고, 유형별 보정이나 유형 피처가 사실상 필수가 된다. 대신 결제 로그가 자사 것이라 확정 시점을 직접 정하고 정의도 스키마를 열어 확인할 수 있다. 열린 RTB의 DSP는 전환이 광고주, MMP 포스트백으로 들어와 지연이 광고주마다 다르고 일부는 아예 안 온다. 안 온 것과 전환이 없었던 것을 구분할 수 없으니, 지연 보정을 걸면 없는 전환까지 되살릴 위험이 있다.',
    title: '전환 정의와 라벨 지연: 어디까지가 전환이고, 언제 확정하나',
    excerpt: 'pCVR 모델을 만들라는 일을 받으면 첫 줄을 쓰기 전에 막힙니다. “전환”이 무엇인지 광고주가 고르는데 모델은 하나입니다. 상담 신청은 클릭한 사람의 15%가 하고 재구매는 0.3%만 해서 50배 차이가 나니, 유형을 구분하지 않은 모델은 어떤 광고주에게 2.5배 과소예측하고 어떤 광고주에게 20배 과대예측합니다. 그런데 전체 COPC는 1.00으로 완벽해 보입니다. 유형별 보정으로 평균은 잡히지만 개별 오차는 3.70%에서 0.70%까지만 줄고 유형을 피처로 넣어 유형별 기저와 민감도를 그대로 배운다고 가정하면 0이 됩니다. 라벨을 1일에 확정하면 -58% 편향이 생기고, 늦은 전환을 과거에 반영하면 하루 1,740건의 라벨이 바뀌어 같은 코드가 다른 모델을 냅니다.',
    date: '2026-07-12',
    categories: ['Measurement & Modeling'],
    tags: ['pCVR', 'Attribution', 'Calibration'],
    contentUrl: 'posts/conversion-definition.md'
  },
  {
    id: 'model-ab-testing',
    world: 'both',
    worldNote: '트래픽을 쪼개 두 모델을 비교하는 일 자체는 양쪽 공통이다. 다른 건 쪼갤 수 있는 범위다. 담장 안은 경매를 직접 열어 조건을 맞출 수 있지만, 열린 RTB의 DSP는 자기 입찰만 쪼갤 수 있고 최종 노출은 매체가 쥐고 있다.',
    worldPractical: '담장 안은 광고주와 매체를 동시에 들고 있어 지켜야 할 가드레일이 양쪽으로 늘어난다. 광고주 CPA도 지키고 자사 지면의 유저 경험도 지켜야 해서, 실험 하나에 지표가 열 개를 넘기도 한다. 열린 RTB의 DSP는 유저 경험 책임이 매체 쪽이라 가드레일이 적은 대신, 패찰하면 관측이 없어 두 그룹의 트래픽 구성 자체가 달라진다. 쿠키는 수명이 짧고 매칭되는 비율도 낮아 유저 단위 쪼개기도 어려우므로, 낙찰률을 먼저 맞춘 뒤에야 성과를 비교할 수 있다.',
    title: '모델 온라인 A/B 설계: 같은 설정에서 +24.9%와 -13.2%가 나오는 이유',
    excerpt: '모델 A/B는 소재 A/B와 다른 종목입니다. 예측이 높아진 모델은 입찰가도 높게 부르니 낙찰을 더 많이 하고 예산도 빨리 씁니다. 즉 두 그룹이 같은 양을 사지 않습니다. 진짜 모델 차이가 8%인 실험에서, 요청당 전환으로 측정하면 +24.9%가 나오고 예산이 구속되면 -13.2%가 나옵니다 — 새 모델이 14시에 예산을 다 써 기존 모델이 18시까지 사는 오후 시간을 놓치기 때문입니다. 요청 단위로 쪼개면 유저의 80.2%가 빈도 상한을 넘고, 5일차 +6.0%였던 차이가 주말이 들어온 7일차에 +8.9%로 뜁니다. 가드레일을 20개 두면 아무 문제 없는 실험의 64.2%가 어딘가에서 빨간불이 됩니다.',
    date: '2026-07-05',
    categories: ['Measurement & Modeling'],
    tags: ['A/B Testing', 'pCTR', 'Ad Ranking'],
    contentUrl: 'posts/model-ab-testing.md'
  },
  {
    id: 'cold-start-pctr',
    world: 'both',
    worldNote: '이력이 0인 광고에 어떤 확률을 줄지는 양쪽 세계 공통의 문제다. 다른 건 빌려 올 계층의 품질이다. 담장 안은 광고주, 캠페인 구조가 플랫폼 소유라 계층이 확실하지만, 열린 RTB는 유저 쪽 계층이 거의 없어 문맥 피처에 기댄다.',
    worldPractical: '담장 안에서는 광고주 계정과 캠페인 구조가 플랫폼 소유라 “누가 무엇을 올렸는지” 계층이 확실하다. 같은 광고주의 지난 1년 이력을 전부 볼 수 있어, 실무 관심사가 “계층을 어떻게 만들까”가 아니라 “몇 층까지 내려갈까”로 옮겨간다. 대개 광고주 층이 표본과 유사성의 균형점이다. 열린 RTB의 DSP는 쿠키가 자주 바뀌어 유저 쪽 계층이 거의 없고 그래서 유저 콜드스타트가 예외가 아니라 기본값이다. 담장 안이 “이 사람을 안다”로 푸는 문제를 열린 RTB는 “이 자리를 안다”로 푼다 — 도메인, 슬롯 크기, 시간대 같은 문맥 피처로.',
    title: 'Cold Start: 이력이 0인 광고에 pCTR을 얼마로 줄까',
    excerpt: '새 광고에 “모르니까 0”을 주면 영원히 노출을 못 받고, 노출이 없으니 데이터도 안 쌓입니다. 모르는 상태가 스스로를 유지하는 것입니다. 답은 남의 이력을 빌려 오는 것인데, 광고주별 CTR이 2.44%와 0.53%로 4.6배 차이 나서 어느 계층에서 빌리는지가 곧 정확도입니다. 얼마나 세게 빌릴지는 손으로 찍지 않고 기존 광고들의 흩어짐에서 계산합니다 — 소재가 비슷한 광고주는 강도 42,744, 천차만별인 곳은 213으로 200배 차이가 납니다. 새 광고 2,000개를 굴려 보면 강도가 약할 때는 흔들림이 0.66%p, 셀 때는 0.06%p로 줄지만 추정이 진짜의 절반까지 눌립니다.',
    date: '2026-06-28',
    categories: ['Measurement & Modeling'],
    tags: ['pCTR', 'Exploration', 'Ad Ranking'],
    contentUrl: 'posts/cold-start-pctr.md'
  },
  {
    id: 'attribution-basics',
    world: 'both',
    worldNote: '닫힌 생태계는 클릭, 구매를 자기 데이터로 한 회사 안에서 다 이어 붙여 ‘누구 공인지’ 나눈다. 열린 RTB는 흩어진 기록을 쿠키, 외부 측정업체로 억지로 꿰매야 해 훨씬 지저분하다.',
    worldPractical: '담장 안에서는 로그인 기준이라 기기가 바뀌어도 사람 단위로 이어 붙는다. 그래서 이 글의 규칙 싸움은 “우리 채널 안에서 어떻게 나눌까”가 된다. 대신 밖에서 그 사람이 본 광고는 안 보이니, 채널 간 비교는 결국 증분 실험으로만 답이 난다.',
    title: '어트리뷰션: 라스트클릭부터 멀티터치까지, 그 전환은 누구 공인가',
    excerpt: '민지가 ₩89,000 운동화를 샀다. 2주간 인스타 노출 2번, 검색광고 클릭, 인스타 클릭, 브랜드검색 클릭 — 이 매출은 누구 공일까? 실제 여정 로그에 라스트클릭, 퍼스트클릭, 선형, 시간감쇠, U자형 다섯 규칙을 그대로 적용해 보면, 같은 여정에서 네이버 검색광고의 성과가 ₩0과 ₩89,000 사이를 오간다. 윈도우를 7일에서 2일로 줄이면 또 달라지고, 홀드아웃으로 측정해 보면 어트리뷰션이 말하는 2,500건 중 실제 광고가 만든 건 500건뿐이다(5배 과대). 파이썬 코드로 직접 나눠 보고, 겉보기 CPA ₩4,000과 증분 CPA ₩20,000이 왜 정반대 결론을 주는지까지.',
    date: '2026-06-21',
    categories: ['Measurement & Modeling'],
    tags: ['Attribution', 'Incrementality', 'Causal Inference', '입문'],
    contentUrl: 'posts/attribution-basics.md',
  },
  {
    id: 'header-bidding',
    world: 'open-rtb',
    worldNote: '헤더비딩은 여러 구매자를 동시에 불러 값을 올리는, 열린 RTB의 기술이다. 네이버, 카카오 같은 닫힌 생태계는 자기 광고 자리를 자기 광고 서버로 판다. 바깥 구매자를 받더라도 그 경쟁은 자기 경매 안에서 일어나니 이 기술이 필요 없다.',
    worldPractical: '담장 안에서 일하면 이 기술을 직접 만질 일은 없다. 다만 “같은 자리를 여럿이 겨루게 해 가격을 발견한다”는 원리는 내부 배분 로직(보장형 vs 성과형)과 같으니, 그 대응 관계로 읽으면 쓸모가 있다.',
    title: '헤더비딩: 순서대로 묻지 말고 동시에 물어 매체 수익을 올리는 법',
    excerpt: '매체가 광고 자리 하나를 파는데, 6개 SSP의 입찰가 중 가장 비싼 ₩1,420짜리는 순서에 밀려 아예 질문도 받지 못한다 — Waterfall이 흘리는 돈은 정확히 ₩420, 42%다. 페이지 머리(header)의 Prebid.js가 SSP들을 동시에 불러 그 손실을 되찾는 원리, 타임아웃을 100ms에서 300ms로 늘릴 때 낙찰가가 ₩980에서 ₩1,420까지 움직이는 트레이드오프, 클라이언트 vs 서버 사이드(Google Open Bidding, Amazon TAM), 그리고 1st-price 전환과 Bid Shading까지 파이썬 시뮬레이터로 직접 확인한다.',
    date: '2026-06-21',
    categories: ['Bidding & Auction'],
    tags: ['RTB', 'SSP', 'Ad Ecosystem', '입문'],
    contentUrl: 'posts/header-bidding.md',
  },
  {
    id: 'pctr-prediction',
    world: 'both',
    worldNote: '누를 확률을 맞히는 건 양쪽 다 똑같이 중요하다. 닫힌 생태계는 자기 로그인 데이터로 더 정확히 맞히고, 열린 RTB의 광고주는 남의 지면 신호와 쿠키만으로 맞혀야 해 불리하다.',
    worldPractical: '담장 안에서는 로그인 기반 1st-party 피처가 넉넉해 같은 모델 구조로도 정확도가 잘 나온다. 대신 자기 트래픽 분포만 배우니, 새 지면, 새 소재가 들어올 때의 cold start와 탐색 설계가 실무의 절반을 차지한다.',
    title: 'pCTR: ‘이 사람이 누를까?’를 맞히는 확률, 그리고 그게 왜 돈이 되나',
    excerpt: 'DSP가 “₩1,200 내겠다”고 부를 때 그 값은 단 하나의 숫자에서 나온다 — ‘이 사람이 이 광고를 누를 확률(pCTR)’. 가장 비싸게 부른 광고(₩2,000)가 꼴찌, 가장 싸게 부른 광고(₩600)가 1등이 되는 eCPM 랭킹 표로 pCTR이 왜 돈인지 보이고, 구간 단위의 순위는 맞지만 전 구간에서 낮게 봐 실제 클릭이 예측보다 전체로 13% 많은 보정(Calibration) 사례(COPC 1.13)를 짚는다. 그리고 모든 예측에 0.5를 곱해도 AUC는 소수점까지 그대로인데 LogLoss만 나빠진다는 걸 파이썬으로 직접 증명해, 순위 지표만으로는 이 사고를 못 잡는 이유를 보인다.',
    date: '2026-06-21',
    categories: ['Measurement & Modeling'],
    tags: ['pCTR', 'pCVR', 'Calibration', 'Ad Ranking', '입문'],
    contentUrl: 'posts/pctr-prediction.md',
  },
  {
    id: 'second-price-auction',
    world: 'open-rtb',
    worldNote: '네이버, 카카오 같은 닫힌 생태계는 경매를 자기가 직접 연다. 그래서 모든 입찰가를 다 볼 수 있어, ‘져서 남이 얼마 썼는지 못 보는’ 문제 자체가 없다.',
    worldPractical: '담장 안에서 일하면 ‘정직하게 부를까 말까’라는 계산 자체가 낯설다 — 네이버, 카카오는 경매를 직접 열어 모든 입찰가를 이미 다 보기 때문이다. 대신 광고주가 신경 쓰지 않아도, 자동입찰이 이베이 자동입찰(proxy bidding)과 같은 원리로 입찰가를 알아서 조절해 준다. 그래서 실무의 관심사는 ‘얼마나 솔직하게 부를까’가 아니라 ‘자동입찰 알고리즘이 목표 성과를 얼마나 잘 맞추는가’로 옮겨간다.',
    title: '2등 가격 경매(Second-Price): 이겨도 왜 2등 값만 내나',
    excerpt: '경매에서 이겼는데 왜 2등이 부른 값만 낼까. DSP 5곳의 가상 입찰표를 놓고 계산해 보면, 2등 가격 경매에서는 정직하게 부르는 쪽이 과대입찰(₩1,500을 불러 −₩400 손해)이나 과소입찰(놓친 이익 ₩250)보다 기대 이익이 항상 앞선다. 그런데 같은 데이터를 1등 가격으로 돌리면 정직 입찰의 이익이 정확히 0이 되고, 20% 낮춰 부르는 Bid Shading이 오히려 이긴다. 헤더비딩으로 ‘2등’이라는 개념 자체가 무의미해지며 2017년 무렵부터 주요 거래소가, 2019년 무렵엔 Google Ad Manager까지 1등 가격으로 갈아탄 배경까지 정리한다.',
    date: '2026-06-21',
    categories: ['Bidding & Auction'],
    tags: ['RTB', 'Bid Shading', 'Ad Ecosystem', '입문'],
    contentUrl: 'posts/second-price-auction.md',
  },
  {
    id: 'dsp-ssp-exchange',
    world: 'open-rtb',
    worldNote: '열린 RTB에선 광고를 사는 쪽, 파는 쪽, 경매장이 서로 다른 회사다. 닫힌 생태계는 이 셋을 한 회사가 다 가져 경계가 안 보인다 — 네이버 GFA, 카카오모먼트가 그 ‘사는 쪽’ 도구다.',
    worldPractical: '담장 안에서 일하면 SSP, Exchange를 직접 다룰 일은 없고, GFA, 카카오모먼트 같은 ‘사는 쪽’ 화면만 만진다. 그래서 이 글의 단계별 take rate 표는 그대로 적용되지 않는다. 다만 외부 매체 연동을 검토할 때는, 이 글의 0.1초 타임라인과 수수료 누적 구조를 참고선으로 삼을 수 있다.',
    title: 'DSP, SSP, Ad Exchange: 각각 무엇을 하는 곳인가',
    excerpt: '광고주와 사용자 사이엔 세 명의 중개인이 있다 — 파는 쪽 대리인 SSP, 사는 쪽 대리인 DSP, 둘이 만나는 경매장 Ad Exchange. 노출 1건이 뜨기까지 데이터가 오가는 0.1초를 8단계 타임라인으로 재구성하고, 광고주가 낸 ₩1,000 중 매체에 도착하는 몫(예시 계산 ₩544, take rate 45.6%)을 파이썬으로 직접 계산해 본다. DV360, The Trade Desk, Magnite, 네이버 GFA, 카카오모먼트 같은 실제 회사 이름과, 열린 RTB, 닫힌 생태계에서 이 구조가 어떻게 달라지는지도 함께 짚는다.',
    date: '2026-06-21',
    categories: ['Bidding & Auction'],
    tags: ['Ad Ecosystem', 'DSP', 'SSP', 'RTB', '입문'],
    contentUrl: 'posts/dsp-ssp-exchange.md',
  },
  {
    id: 'kakao-ads-products',
    world: 'walled-garden',
    worldNote: '카카오 광고는 사는 쪽 도구처럼 보여도 자사 지면에서는 밖의 경매장을 거치지 않는다. 광고를 사고파는 곳과 실을 자리가 모두 카카오 한 회사라, 자기 안에서만 경매가 돈다.',
    worldPractical: '열린 RTB 경험이 있다면, 이 글의 표처럼 ‘패찰가까지 다 보이는’ 랭킹표는 담장 밖에서는 절대 못 만든다는 점부터 새기면 된다. censored data나 bid shading을 고민할 필요는 없어지는 대신, pCTR 예측 오차가 그대로 낙찰 결과와 매출로 번지니 캘리브레이션 점검이 실무의 핵심이 된다. 같은 지면에 보장형(CPT)과 성과형 물량이 공존한다는 것도 알아두면 쓸모 있다.',
    title: '카카오 광고 상품 지도: 비즈보드, 모먼트, 키워드광고는 우리가 배운 무엇인가',
    excerpt: '카카오톡 채팅 목록 위 비즈보드 배너 한 칸은, 우리가 배운 eCPM 랭킹이 실제로 돌아가는 현장이다. 가상의 입찰 후보 5개로 낙찰자를 뽑아 보고, pCTR 예측이 단 10%만 틀려도 낙찰자가 아예 바뀌는 걸 파이썬으로 확인한다. 비즈보드, 카카오모먼트, 키워드광고, 톡채널 메시지를 상품 지도로 엮고, 같은 자리가 열린 RTB였다면 무엇이 달랐을지, 예약(CPT) 물량과 경매 물량은 어떻게 공존하는지까지 짚는 카카오 광고 3부작의 1편.',
    date: '2026-06-13',
    categories: ['Bidding & Auction'],
    tags: ['Ad Ecosystem', 'DSP', 'SSP', 'eCPM', '입문'],
    contentUrl: 'posts/kakao-ads-products.md',
    featured: true,
    series: 'kakao-adtech'
  },
  {
    id: 'kakao-ads-prediction-targeting',
    world: 'walled-garden',
    worldNote: '열린 RTB의 광고주는 여러 사이트를 따라다니는 남의 쿠키로 사람을 추정한다. 카카오는 톡, 다음에 로그인한 자기 데이터로 맞히니, 예측의 출발점부터 다르다.',
    worldPractical: '열린 RTB에서 Custom Audience, Lookalike Audience를 다뤄봤다면 표와 배분 로직이 낯익을 것이다. 시드에서 확장한다는 틀도, ‘좁을수록 정확하지만 도달이 준다’는 트레이드오프도 같다. 다른 건 재료의 품질이다. 카카오는 로그인 기반 결정론적 매칭으로 시드를 붙이지만, 열린 RTB는 쿠키, MAID 같은 확률적 신호에 기대야 해서 같은 확장 비율이라도 정확도가 더 빨리 떨어진다. CPA 낮은 순으로 예산을 채우는 그리디 배분 감각만은 세계와 무관하게 그대로 쓸 수 있다.',
    title: '카카오는 무엇으로 광고를 고르나: pCTR, 톡 데이터, 맞춤/유사타겟',
    excerpt: '카카오는 로그인 데이터로 pCTR을 어떻게 다르게 맞히나? 익명 트래픽과 로그인 기반 피처가 붙었을 때 pCTR이 어떻게 달라지는지, 데모, 관심사, 맞춤, 유사타겟의 도달-전환율 트레이드오프를 가상 데이터로 뜯어본다. CPA만 보면 맞춤타겟이 1등이지만 도달이 8만 명뿐이라 예산 2,000만 원 중 96만 원밖에 못 쓴다 — ‘가장 정확한 타겟이 최선은 아닌’ 이유와 고정 예산의 최적 배분을 파이썬으로 계산한다. 유사타겟이 시드에서 확장되는 원리, 예측이 좋아도 보정이 없으면 낙찰자가 바뀌는 이유까지 잇는 카카오 광고 3부작의 2편.',
    date: '2026-06-13',
    categories: ['Targeting & Audience', 'Measurement & Modeling'],
    tags: ['pCTR', 'Targeting', 'Segmentation', 'Lookalike', 'DMP'],
    contentUrl: 'posts/kakao-ads-prediction-targeting.md',
    series: 'kakao-adtech'
  },
  {
    id: 'kakao-ads-bidding-measurement',
    world: 'walled-garden',
    worldNote: '열린 RTB에선 경매에서 지면 남이 얼마 썼는지 못 봐서, 얼마 낼지 어림짐작으로 깎아야 한다. 카카오의 자동입찰은 플랫폼이 모든 입찰가를 다 보고 대신 정해주니 어림짐작이 필요 없다.',
    worldPractical: '열린 RTB의 DSP에서 Bid Shading을 다뤄봤다면, 목표 CPA 자동입찰의 ‘입찰가 ≈ 목표 × pCVR’ 골격이 낯익을 것이다. 다른 건 정보가 끊기는 지점이다. 열린 RTB는 패찰하면 경쟁가를 못 봐 시장 분포를 추정해야 하지만, 카카오 안에서는 플랫폼이 모든 입찰가를 이미 보고 있어 그 추정 자체가 필요 없다. 대신 광고주는 그 계산 과정을 들여다볼 수 없다는 대가가 붙는다.',
    title: '카카오에서 캠페인이 굴러가는 법: 자동입찰, 예산 페이싱, 성과 측정',
    excerpt: '광고를 골랐으면 얼마를 부를지, 하루 예산을 언제 쓸지, 그리고 그 성과가 진짜인지 정해야 한다. 가상의 시간대별 전환율 데이터로 예산 페이싱 세 전략(아침 몰빵, 균등, 성과 가중)을 비교하면 같은 100만 원으로 22건에서 37.8건까지 벌어진다. 목표 CPA를 3,000원까지 낮추면 승률 3.7%, 예산의 1.5%만 쓰고 마는 것도 파이썬 시뮬레이션으로 확인한다. 자동입찰이 결국 목표(CPA, ROAS)를 받아 매 요청의 입찰가를 정하는 일이라는 것, 그리고 픽셀, SDK가 잡은 전환 수는 어트리뷰션이지 증분이 아니라는 것까지 — 카카오 광고 3부작을 완결하는 마지막 편.',
    date: '2026-06-13',
    categories: ['Bidding & Auction', 'Measurement & Modeling'],
    tags: ['Auto-Bidding', 'Bid Shading', 'Attribution', 'Incrementality', 'eCPM'],
    contentUrl: 'posts/kakao-ads-bidding-measurement.md',
    series: 'kakao-adtech'
  },
  {
    id: 'software-architecture-patterns',
    world: 'na',
    title: '소프트웨어 아키텍처 패턴 여섯: 모놀리식부터 마이크로서비스까지 무엇을 고르나',
    excerpt: '소프트웨어에는 \'어떻게 짜맞출지\'의 정형화된 설계도가 있다. 컴포넌트가 \'사건\'으로 대화하는 이벤트 기반, 책임을 층층이 쌓는 계층형, 한 덩어리로 만드는 모놀리식, 잘게 쪼개는 마이크로서비스, 화면, 로직, 중재자를 나누는 MVC, 읽기/쓰기를 분산하는 마스터-슬레이브까지 — 6가지 대표 패턴을 그림과 숫자로 풀고 언제 무엇을 고를지까지 정리한다.',
    date: '2026-06-07',
    categories: ['Software Engineering'],
    tags: ['Software Architecture', 'System Design', 'Microservices', 'Event-Driven', '입문'],
    contentUrl: 'posts/software-architecture-patterns.md',
    featured: true,
    series: 'engineering-foundations'
  },
  {
    id: 'kubernetes-networking',
    world: 'na',
    title: '쿠버네티스 네트워킹: Pod, Service, Ingress 가 각각 무엇을 하나',
    excerpt: '사용자의 요청 한 건이 쿠버네티스 클러스터 안에서 어떻게 앱까지 도착할까? 앱이 도는 Pod, 바뀌는 Pod 앞의 고정 주소 Service, 클러스터 밖에서 들어오는 입구 Ingress — 이 세 가지가 어떻게 협력하는지 트래픽 흐름 도식과 가상 계산으로 풀어낸다. Pod는 왜 자꾸 바뀌고(ephemeral), 그래서 왜 안정적 주소(Service)와 입구(Ingress)가 필요한지까지.',
    date: '2026-06-07',
    categories: ['Software Engineering'],
    tags: ['Kubernetes', 'Networking', 'DevOps', 'System Design', '입문'],
    contentUrl: 'posts/kubernetes-networking.md',
    series: 'engineering-foundations'
  },
  {
    id: 'causal-inference-101',
    world: 'both',
    worldNote: '광고의 ‘진짜 효과’를 측정하는 방법은 양쪽 공통이다. 닫힌 생태계는 자기 유저를 광고 보임/안 보임으로 직접 나눠 깨끗이 측정할 수 있고, 노출을 통제 못 하는 열린 RTB는 이런 우회 기법에 더 기댄다.',
    worldPractical: '담장 안에서는 노출을 직접 통제할 수 있어 RCT 홀드아웃을 1급 시민으로 쓸 수 있다. 그래도 캠페인 성과를 노출군 vs 비노출군으로 naive하게 보고하기 전에, 타겟팅이 특정 세그먼트에 노출을 몰아주진 않았는지부터 층별로 나눠 확인하는 습관을 들이자. 홀드아웃을 실제로 어떻게 설계하고 증분을 계산하는지는 어트리뷰션 입문 글에서 이어 다룬다.',
    title: '인과추론 입문: 상관과 인과가 왜 다른가, 반사실과 교란변수',
    excerpt: '광고를 본 사람의 구매율(17.0%)이 안 본 사람(4.4%)보다 훨씬 높다 — 그런데 이 naive 비교, 참값보다 6~7배나 크게 잡힌 착시다. 유저를 ‘원래 구매 의향’ 층으로 나눠 보면 naive 효과는 +12.7%p지만, 층별 보정과 무작위 배정(RCT) 시뮬레이션은 둘 다 +2%p 근처로 수렴한다. 같은 사람의 ‘광고 안 본 세계’를 절대 볼 수 없다는 반사실의 근본 문제, 세일 기간부터 계절성, 신제품 출시, 브랜드 검색량까지 교란변수의 실제 얼굴, 그리고 이 빈칸을 채우는 두 갈래 길(랜덤 실험 vs 준실험)까지 파이썬 시뮬레이션과 표로 풀어내는 인과추론 트랙의 출발점.',
    date: '2026-06-07',
    categories: ['Measurement & Modeling'],
    tags: ['Causal Inference'],
    contentUrl: 'posts/causal-inference-101.md',
    series: 'causal-inference-track'
  },
  {
    id: 'rct-randomized-experiment',
    world: 'both',
    worldNote: '누구에게 광고를 보일지 동전 던지듯 나누는 방법은 양쪽 공통이다. 닫힌 생태계는 자기 유저를 직접 그렇게 나눌 수 있고, 최종 노출을 매체가 쥔 열린 RTB의 광고주는 깔끔한 랜덤 배정이 어렵다.',
    worldPractical: '담장 안에서는 홀드아웃을 직접 설계할 수 있는 만큼, 표본 크기 계산과 조기 중단 규칙을 먼저 정하고 시작하는 습관이 실무의 절반이다. 대조군 비율을 얼마나 작게 잡아야 기회비용과 검출력 사이에서 절충이 되는지가 매 실험마다 반복되는 질문이다. 오염(다른 채널 노출)과 스필오버(친구 추천 등 연결된 서비스)는 배정 로직보다 먼저 의심해야 할 지점이다.',
    title: '랜덤 실험(RCT): 동전 던지기 하나가 어떻게 \'진짜 효과\'를 증명하는가',
    excerpt: '약을 먹은 사람이 빨리 나았다 — 약 덕분인가, 원래 건강해서인가? 무작위 배정은 동전 던지기 하나로 이 질문에 답한다. 배정을 특성과 무관하게 만들면, 아는 특성도 모르는 특성도 두 집단에서 평균적으로 같아진다. 기저 전환율 2.0%에서 리프트 +5%, +10%, +20%를 잡으려면 각각 315,207명, 80,680명, 21,106명이 필요하고, 표본을 반으로 줄이면 검출력이 80.5%에서 50.8%로 급락한다는 걸 5,000회 반복 실험으로 직접 확인한다. 아무 차이 없는 A/A 테스트에서도 5.1%는 ‘유의하다’고 나온다.',
    date: '2026-06-07',
    categories: ['Measurement & Modeling'],
    tags: ['Causal Inference', 'A/B Testing'],
    contentUrl: 'posts/rct-randomized-experiment.md',
    series: 'causal-inference-track'
  },
  {
    id: 'difference-in-differences',
    world: 'both',
    worldNote: '이런 우회 기법은 깔끔한 랜덤 실험이 안 될 때 쓴다. 자기 유저를 직접 나눌 수 있는 닫힌 생태계는 덜 필요하고, 노출을 통제 못 하는 열린 RTB에서 더 요긴하다.',
    worldPractical: '열린 RTB에서는 노출을 직접 배정할 수 없으니 지역, 기간 단위로 쪼개는 DiD가 사실상 기본 도구가 된다. 담장 안에서는 유저 단위 홀드아웃을 바로 설계할 수 있어 DiD가 차선책에 머물지만 검색 랭킹 알고리즘이나 수수료 정책을 전체 유저에게 한꺼번에 바꿔 홀드아웃이 남지 않았다면 얘기가 다르다. 이런 경우엔 담장 안에서도 변경이 아직 적용되지 않은 비슷한 다른 카테고리, 지면을 대조군으로 빌려 이중차분하는 것이 답이 된다.',
    title: '이중차분법(DiD): 차이를 두 번 빼서 진짜 효과만 남기는 법',
    excerpt: '서울, 경기에만 배너 광고 캠페인을 켜고 나머지 지역은 그대로 뒀다 — 캠페인 후 매출이 뛰었다면, 광고 효과일까 계절 효과일까 원래 지역 차이일까? 같은 2×2 가데이터에서 단순 전후비교(+19.79억), 단순 지역비교(+35.36억), 이중차분(+15.40억) 세 값을 나란히 계산해, 참값(15억)을 잡는 건 DiD뿐임을 보인다. 광고 전 넉 달의 추이로 평행추세를 확인하고, 그 추세가 깨진 가짜 데이터를 파이썬으로 만들어 DiD가 27% 과대추정으로 틀리는 과정까지 시뮬레이션한다. 회귀식의 교차항 계수가 왜 정확히 DiD 추정량인지, 그리고 유저를 가를 수 없는 플랫폼 정책 변경처럼 담장 안에서도 DiD가 필요해지는 예외까지 다룬다.',
    date: '2026-06-07',
    categories: ['Measurement & Modeling'],
    tags: ['Causal Inference', 'Incrementality', 'A/B Testing'],
    contentUrl: 'posts/difference-in-differences.md',
    series: 'causal-inference-track'
  },
  {
    id: 'regression-discontinuity',
    world: 'both',
    worldNote: '기준선 양옆을 비교하는 이 트릭도 랜덤 실험이 안 될 때의 우회로다. 노출을 직접 나눌 수 있는 닫힌 생태계는 덜 필요하고, 통제가 어려운 열린 RTB에서 더 자주 쓴다.',
    worldPractical: '담장 안에서는 홀드아웃을 직접 설계할 수 있으니 앞으로의 질문이라면 RDD보다 RCT부터 돌리는 게 맞다. 다만 등급 컷, 점수 임계값처럼 이미 굴러가고 있던 규칙은 데이터에 화석처럼 남아 있어, 새 실험 없이도 과거 로그만으로 그 경계의 효과를 사후에 읽어낼 수 있다. 컷오프 규칙을 새로 만들기 전에, 지금 규칙이 이미 만들어 둔 자연 실험부터 확인하는 습관을 들이면 좋다.',
    title: '회귀불연속(RDD): 품질점수 컷 바로 앞뒤가 만드는 자연 실험',
    excerpt: '품질점수 6.95점과 7.00점, 광고 품질은 사실상 같은데 한쪽만 프리미엄 지면을 받는다. 이 컷오프 바로 위, 아래를 비교하면 거의 실험에 가까운 비교가 된다. 품질점수 컷, 예산 소진율, 입찰 바닥값처럼 광고 시스템 곳곳의 칼같은 규칙이 만드는 자연 실험 — 컷 근처 가데이터로 보는 점프, 밴드폭을 넓힐수록 단순 평균차의 편향이 0.05에서 1.20으로 커지는 반면 local linear는 0.033 이하에 머무는 파이썬 시뮬레이션, 조작(manipulation)과 밀도 검정, 그리고 sharp RDD와 fuzzy RDD가 도구변수(IV)로 이어지는 지점까지.',
    date: '2026-06-07',
    categories: ['Measurement & Modeling'],
    tags: ['Causal Inference'],
    contentUrl: 'posts/regression-discontinuity.md',
    series: 'causal-inference-track'
  },
  {
    id: 'instrumental-variables',
    world: 'both',
    worldNote: '원인을 직접 못 흔들 때 쓰는 우회 기법이다. 실험으로 직접 흔들 수 있는 닫힌 생태계는 덜 필요하고, 노출을 통제 못 하는 열린 RTB에서 더 자주 쓴다.',
    worldPractical: '담장 안에서는 노출을 직접 배정할 수 있으니 외부 변동을 도구로 빌려 쓰는 IV를 실무에서 쓸 일은 드물다 — 배정을 RCT로 직접 정하면 되기 때문이다. 그래도 배정(푸시 발송, 노출 대상 지정)과 실제 노출 사이엔 앱 미실행 같은 틈이 늘 있다. 실험 결과를 ‘배정군 vs 대조군’ 차이로만 보고할 때, 그게 배정 효과(ITT)이지 실제 노출자에 대한 효과(LATE)가 아니라는 점을 구분하는 습관이 필요하다. 순응률만 로그로 정확히 측정할 수 있다면 이 글의 나눗셈 한 번으로 LATE를 복원할 수 있다.',
    title: '도구변수(IV): 직접 못 흔드는 원인의 효과를 측정하는 법',
    excerpt: '캠페인을 10만 명에게 배정해도 실제로 광고를 본 건 4만 명뿐이다 — 나머지는 앱을 안 열었거나 노출에 실패했다. 실제로 본 사람과 안 본 사람을 그냥 비교하면 naive 효과가 참값(2.5%p)의 거의 두 배(+4.86%p)로 크게 잡히지만, 배정 효과(ITT, +1.0%p)를 실제 노출 비율(순응률 40%)로 나누면 실제 노출자에 대한 참 효과(LATE, +2.5%p)가 그대로 복원된다. 이게 도구변수(IV)의 핵심 트릭이다. 좋은 도구가 갖춰야 할 조건(관련성, 배제 제약, 독립성), 순응률이 10%로 떨어지면 추정치의 흩어짐이 6배 넘게 커지는 약한 도구 문제, 2SLS가 이 나눗셈의 일반형이라는 사실까지 파이썬으로 확인한다.',
    date: '2026-06-07',
    categories: ['Measurement & Modeling'],
    tags: ['Causal Inference'],
    contentUrl: 'posts/instrumental-variables.md',
    series: 'causal-inference-track'
  },
  {
    id: 'ab-test-vs-mab',
    world: 'both',
    worldNote: '여러 광고 중 승자를 고르는 실험은 양쪽 다 한다. 닫힌 생태계는 자기 트래픽을 마음대로 쪼개 직접 돌리고, 열린 RTB의 광고주는 트래픽을 매체가 쥐고 있어 자기 입찰, 소재 범위 안에서만 실험한다.',
    worldPractical: '담장 안에서는 자기 트래픽이니 A/B든 밴딧이든 원하는 설계 그대로 돌릴 수 있다. 대신 밴딧으로 트래픽을 몰아준 소재는 나중에 되짚어 볼 표본이 부족해지므로, 중요한 소재엔 최소 표본 하한선을 남겨 두는 게 안전하다. 열린 RTB의 광고주는 자기 입찰, 소재 범위 안에서만 실험할 수 있다. 입찰은 경매에서 이겨야 노출되므로 광고주가 보는 성과에는 거래소의 경매와 매체의 인벤토리가 정한 노출이 이미 섞여 들어온다.',
    title: 'A/B 테스트 vs 멀티암드 밴딧: 트래픽을 고정할까 옮길까',
    excerpt: '소재 2개(진짜 CTR 2.0%, 3.0%)에 노출 10만 건을 쓰면, A/B 테스트(50:50 고정)는 2,521클릭에 그치지만 두 소재 모두 ±0.15%p 안팎의 깨끗한 신뢰구간을 남긴다. 밴딧(적응형)은 2,980클릭까지 벌지만, 진 소재의 신뢰구간은 ±0.453%p로 3.7배 넓어진다. 진짜 차이가 2.0%에서 2.1%로 작아지면 밴딧이 오히려 열세 소재에 트래픽을 몰아줄 수 있다. 이 글의 실행에서는 94%를 몰아줘 A/B보다도 못한 결과를 냈다. 목적, 소재 수, 트래픽 규모, 효과 크기, 보고 대상, 비정상성 여섯 기준으로 무엇을 고를지 정리하고, ‘전체 1등’ 하나로는 부족해 Contextual Bandit이 필요해지는 지점까지 다룬다.',
    date: '2026-06-05',
    categories: ['Bandits & Personalization'],
    tags: ['MAB', 'A/B Testing', 'Contextual Bandit', 'Exploration', 'Online Learning'],
    contentUrl: 'posts/ab-test-vs-mab.md',
    featured: true,
    series: 'bandits-track'
  },
  {
    id: 'adtech-30min-primer',
    world: ['open-rtb', 'walled-garden'],
    worldNote: '이 글이 그리는 ‘여러 회사가 경매로 주고받는’ 사슬은 열린 RTB의 모습이다. 네이버, 카카오 같은 닫힌 생태계의 자사 지면에선 그 사슬 전체가 한 회사 안으로 들어와 있다.',
    worldPractical: '담장 안(네이버, 카카오)에서 일한다면 DSP, Exchange, SSP로 나뉘는 사슬 대부분은 실무에서 직접 만날 일이 없다. 그 사슬 전체가 한 회사 안으로 접혀 들어와 있기 때문이다. 그래도 eCPM, pCTR, pCVR로 입찰가를 계산하는 곱셈 하나는 담장 안에서도 그대로 쓰인다. 이 글에서 처음 나오는 ‘무대’ 배지를 기준 삼아, 어느 절이 남의 회사 얘기이고 어느 절이 내 실무와 바로 이어지는지 구분하며 읽으면 나머지 글이 훨씬 빨리 읽힌다.',
    title: '광고 시스템 입문: 생태계, 경매, 랭킹, 측정 전체 지도',
    excerpt: '완전 초보자를 위한 올인원 입문 지도. 생태계(DSP, SSP, Ad Exchange)와 1st Price 경매, Bid Shading부터, eCPM, pCTR, pCVR로 입찰가를 계산하는 파이썬 실습(CPM ₩3,000 지면에서 노출당 원가 ₩3, 기대가치 ₩10, 이문 ₩7), Attribution과 iOS ATT, 타겟팅, 인프라까지 수식 없이 비유와 숫자로 살펴본다. 열린 RTB, 닫힌 생태계 두 무대를 이 글에서 처음 구분해 주고, RTB 경매 데모와 함께 이 블로그 28편으로 연결하는 허브다.',
    date: '2026-04-20',
    categories: ['Bidding & Auction'],
    tags: ['입문', 'Ad Ecosystem', 'RTB', 'DSP', 'SSP', 'pCTR', 'pCVR', 'Attribution', 'eCPM'],
    contentUrl: 'posts/adtech-30min-primer.md',
    featured: true,
    series: 'getting-started'
  },
  {
    id: 'audience-segmentation',
    worldPractical: '담장 안에서는 로그인 ID가 있어 세그먼트가 확정 기반이고, 크로스디바이스 매칭도 95% 이상으로 붙는다. 내부 시스템이라 실시간 세그먼트는 초~분 안에 갱신해 랭킹에 반영할 수 있고 서드파티 쿠키 차단의 영향도 상대적으로 적다. 관심사 같은 집계 세그먼트는 담장 안에서도 배치로 갱신한다. 대신 광고주는 플랫폼이 제공하는 옵션을 고르거나 고객 목록을 올릴 수 있을 뿐이고 집계 리포트만 받는다. 열린 RTB는 반대다. 광고주가 세그먼트를 직접 정의하고 유저 레벨 로그까지 볼 수 있지만, 쿠키, MAID 기반이라 해상도가 낮고 크로스디바이스가 60~70%에 그치며 세그먼트 동기화에 시간~일 지연이 붙는다. 통제권을 얻는 대신 정밀도를 내주는 구조다.',
    world: ['open-rtb', 'walled-garden'],
    worldNote: '이 글은 두 종류의 데이터 플랫폼을 나눠 다룬다. 열린 RTB는 여러 사이트에서 긁어모은 남의 데이터 플랫폼(DMP)을, 닫힌 생태계는 자기 고객 데이터 플랫폼(CDP)을 쓴다.',
    title: '오디언스 세그멘테이션: 누구에게 보여줄지 어떻게 가르나',
    excerpt: '“25~34세 서울 여성”은 수백만 명입니다. 그 안에 운동화를 찾는 사람과 유아용품을 찾는 사람이 섞여 있으니, 인구통계만으로는 광고 반응을 가를 수 없습니다. 이 글은 규칙 기반 SQL, RFM(5×5×5=125셀), K-Means, GMM, 실시간 스트리밍 다섯 접근법을 갱신 지연(초~주)과 해석 가능성으로 비교하고, 세그먼트를 pCTR 모델의 피처로 넣을 때 단순 0/1 플래그보다 임베딩이 나은 이유를 짚습니다. 세그먼트 크기 ±30%, P/O Ratio ±20%, 커버리지 70% 같은 건강성 경보 기준과, 3rd-party 쿠키가 사라지며 DMP에서 CDP로 넘어가는 전환까지 이어집니다.',
    date: '2026-04-13',
    categories: ['Targeting & Audience'],
    tags: ['Segmentation', 'Targeting', 'Ad Ecosystem', 'DMP', 'CDP', 'ML Infra'],
    contentUrl: 'posts/audience-segmentation.md',
    series: 'targeting-track',
  },
  {
    id: 'lookalike-modeling',
    worldPractical: '담장 안에서는 로그인 ID로 시드를 결정론적으로 붙일 수 있어, 같은 확장 비율에서도 정확도가 훨씬 늦게 떨어진다. 친구, 팔로우 같은 관계 데이터까지 있으면 그래프 확장이 실제로 쓸 만해진다(이 글의 5절이 담장 안 전용인 이유다). 열린 RTB에서는 쿠키, MAID 같은 확률적 신호로 시드를 매칭해야 하고 크로스디바이스 정확도가 60~70%에 그친다. 같은 3% 확장이라도 시드 자체에 이미 잡음이 섞여 들어가는 것이다. 그래서 열린 RTB일수록 확장 비율을 보수적으로 잡고, 증분 리프트를 홀드아웃으로 직접 측정하는 습관이 더 중요해진다.',
    world: ['open-rtb', 'walled-garden'],
    worldNote: '닮은 유저를 대량으로 찾는 기법은 양쪽 다 쓴다. 메타, 네이버는 자기 고객 데이터로, 열린 RTB의 광고주는 여러 사이트를 따라다니는 쿠키로 찾는 게 차이다.',
    title: 'Lookalike Modeling: 전환 유저 1,000명에서 유사 유저를 넓히는 법',
    excerpt: '“우리 단골손님과 닮은 사람을 더 찾아 달라” — 이게 유사타겟(Lookalike)입니다. 문제는 얼마나 넓게 닮음을 인정하냐입니다. 모집단 1,000만 명에서 확장 비율을 1%에서 10%로 늘리면 도달은 10만 → 100만 명으로 10배 커지지만, 증분 리프트는 +120%에서 +20%로 6분의 1이 됩니다. 유저가 공간에 고르게 퍼져 있다고 가정하면 128차원 공간에서는 10배 많은 사람을 담는 데 반경이 1.018배만 늘면 충분하고 그 1.8%짜리 확장에 유사도 꼬리의 유저가 쏟아져 들어오기 때문입니다. 임베딩, 성향점수, 그래프 세 접근법과, 1% → 3% → 5%로 올리며 CPA가 목표를 넘는 지점을 최적 경계로 잡는 실무 절차까지 다룹니다.',
    date: '2026-04-13',
    categories: ['Targeting & Audience'],
    tags: ['Lookalike', 'Targeting', 'Ad Ecosystem', 'ML Infra', 'Two-Tower'],
    contentUrl: 'posts/lookalike-modeling.md',
    series: 'targeting-track',
  },
  {
    id: 'git-practical-guide',
    world: 'na',
    title: 'Git 실무 가이드: fetch, merge, rebase, stash 를 언제 쓰나',
    excerpt: 'Working Directory → Staging → Local Repo → Remote Repo 멘탈 모델부터 fetch vs pull, merge vs rebase 비교, stash 활용, 충돌 해결, 실무 브랜치 전략까지 — 다이어그램으로 완전 해부합니다.',
    date: '2026-04-12',
    categories: ['Software Engineering'],
    tags: ['Git', 'DevOps', 'Workflow', 'Collaboration'],
    contentUrl: 'posts/git-practical-guide.md',
    series: 'engineering-foundations'
  },
  {
    id: 'ad-log-pipeline',
    worldPractical: '담장 안에서는 노출, 클릭, 전환이 모두 자사 서버에 남아 조인 키가 확실하다. 결제 시스템이 발급한 주문번호를 그대로 신뢰할 수 있어 중복 제거도 상대적으로 깨끗하다. 열린 RTB는 노출이 SSP, 클릭이 자사, 전환이 광고주 포스트백으로 흩어져 조인 자체가 추정이 된다. 그래서 담장 안의 실무 자원은 “로그를 어떻게 이을까”보다 “이 많은 로그를 어디까지 남길까”라는 비용 결정 쪽으로 옮겨간다. 요청 로그를 샘플링할 때 요청 ID 기준으로 일관되게 뽑는 습관은 양쪽 세계 모두에 필요하다 — 무작위로 행을 버리면 같은 요청의 후보 일부만 남아 체인이 끊긴다.',
    world: 'both',
    worldNote: '로그가 곧 학습 데이터라는 본질은 양쪽 같다. 닫힌 생태계는 한 회사가 모든 입찰을 다 찍어 로그 잇기가 단순하고, 열린 RTB는 이기고 진 기록이 여러 회사에 흩어져 훨씬 복잡하다.',
    title: '광고 시스템 로그 파이프라인: 한 번의 입찰에서 10개의 로그가 만들어지는 구조',
    excerpt: '광고 요청 하나가 남기는 로그 10종을 따라가며, 그 로그가 어떻게 pCTR 모델의 학습 데이터가 되는지 봅니다. 통과율을 순서대로 곱해 보면 요청 대비 전환은 1/31,328입니다. 3만 건이 넘는 요청이 있어야 전환 한 건이 나오니, pCVR 모델이 늘 데이터 부족에 시달리는 이유가 여기 있습니다. 저장량 1위는 보존이 30일뿐인 Bid 로그(23.4TB)이고, 1년을 남기는 노출 로그가 16.6TB입니다. 그래서 비용을 줄일 때는 보존 기간이 아니라 위쪽 로그의 샘플링을 먼저 봐야 합니다. request_id 하나가 요청부터 전환까지를 잇는 유일한 끈이라는 것, 그리고 조용히 지나가는 파이프라인 함정들이 모델을 어느 방향으로 틀어 놓는지까지 다룹니다.',
    date: '2026-04-12',
    categories: ['ML Infrastructure'],
    tags: ['ML Infra', 'pCTR', 'Ad Ecosystem', 'DSP'],
    contentUrl: 'posts/ad-log-pipeline.md',
  },
  {
    id: 'ltv-ad-ranking',
    worldPractical: '담장 안에서 일한다면 이 글의 LTV 계산 대부분이 실무 그대로다. 재구매, 이탈을 자체 로그로 직접 셀 수 있어 90일 LTV를 실제로 예측 모델에 태울 수 있기 때문이다. 다만 그 예측이 가입 후 7일 신호에 기댈 수밖에 없어 오차가 랭킹에 그대로 번진다는 점, 할인율이라는 정책 다이얼이 랭킹을 또 바꾼다는 점은 직접 챙겨야 한다. 열린 RTB의 value-based bidding 절은 직접 만질 일은 없지만, 광고주가 넘기는 전환값의 신빙성을 가늠할 때 참고가 된다.',
    world: 'walled-garden',
    worldNote: '노출당 수익만 보면 광고를 자꾸 띄워 유저가 떠나는 손해가 안 보인다. 지면, 유저를 다 가진 닫힌 생태계라야 그 손해까지 빼서 ‘오래 남을 유저’ 기준으로 순위를 매기기가 현실적이다.',
    title: 'LTV(Long Term Value): eCPM 너머, 광고 랭킹의 진짜 기준',
    excerpt: '단기 eCPM 1위였던 ‘반값특가 이어폰’ 광고가, 재구매율을 반영한 90일 LTV 기준으로는 4위까지 밀립니다. 대신 4위였던 기저귀 정기배송이 1위로 올라옵니다. 사용자 비용(β)과 Squashing Function부터, 월 5% 할인율로 미래 가치를 현재가치로 환산하면 3, 4위가 또 한 번 뒤집히는 과정까지 파이썬으로 직접 계산합니다. 90일을 기다릴 수 없어 가입 후 7일 신호로 LTV를 예측하면 5개 중 4개의 순위가 틀리고, 그 오차가 랭킹에 그대로 번지는 것도 시뮬레이션으로 확인합니다.',
    date: '2026-04-11',
    categories: ['Bidding & Auction'],
    tags: ['eCPM', 'Ad Ranking', 'Ad Ecosystem', 'pCTR'],
    contentUrl: 'posts/ltv-ad-ranking.md',
  },
  {
    id: 'ad-log-system',
    worldPractical: '담장 안에서는 노출, 클릭, 전환이 모두 자사 서버에 남아, 스키마를 한 팀이 통제하고 request_id도 내가 만든 것이라 조인이 확실하다. 필드를 바꿔야 하면 사내 합의 한 번으로 끝나고, 깨지는 지점도 우리 코드 안이라 배포 전에 잡힌다. 열린 RTB는 로그가 SSP, 자사, 광고주 포스트백으로 흩어져 스키마 합의 자체가 회사 간 협상이 되고, 남이 보내주는 필드가 예고 없이 바뀐다. 그래서 내가 만드는 필드와 남이 주는 필드를 스키마에서 나눠 두고 남이 주는 쪽은 전부 nullable로 잡으며, 전환 포스트백은 재시도 규약을 문서로 합의하고 일별 대조로 누락을 잡는다.',
    world: 'both',
    worldNote: '요청, 노출, 클릭, 전환 로그가 곧 학습 데이터라는 건 양쪽 공통이다. 닫힌 생태계는 한 회사가 다 찍어 로그가 한 줄로 이어지고, 열린 RTB는 여러 회사에 흩어지고 진 입찰가는 안 보여 잇기가 훨씬 어렵다.',
    title: '광고 로그 시스템 설계: 수집, 스키마, 저장소, 중복 제거',
    excerpt: '로그 시스템을 수집 계층, 스키마 진화, 저장소 선택, 품질 감시 네 갈래로 설계합니다. 재전송이 있는 곳에는 반드시 중복이 있어서, 노출 1건이 로그 2건이 되면 CTR 분모가 커지고 pCTR이 실제보다 낮게 학습됩니다. 그래서 최소 1회 전송 + 멱등키로 짜고, 저장소는 스트림(며칠), 원본 보관(수개월~수년), 질의용(집계본) 3단으로 나눕니다. 스키마 변경 3종을 어제 로그에 직접 넣어 보면, 필드 추가와 이름 변경은 KeyError로 바로 오류가 나지만 타입 변경은 조용히 5,000자짜리 문자열을 피처로 흘려보냅니다. Candidate Log 유무가 만드는 negative sample 차이(요청당 1건 → 수십~수백 건)와 멀티슬롯 rank=1 추론 문제까지 다룹니다.',
    date: '2026-04-11',
    categories: ['ML Infrastructure'],
    tags: ['ML Infra', 'pCTR', 'pCVR', 'Ad Ecosystem', 'Online Learning'],
    contentUrl: 'posts/ad-log-system.md',
  },
  {
    id: 'adtech-dev-layers',
    worldPractical: '레이어 중 타겟팅이 두 무대에서 가장 크게 다르다. 담장 안은 로그인 ID로 “이 사람이 이 사람”을 확정할 수 있고 기기를 바꿔도 이어지지만, 열린 RTB는 쿠키, 기기 ID에 기대 크로스디바이스 매칭이 60~70%에 그친다. 이 차이가 단발성이 아니라는 게 핵심이다. 타겟팅 오차는 잘못된 노출을 만들고 그 로그가 다시 학습 데이터가 되므로, 재료가 부실한 쪽은 부실함이 시간이 갈수록 누적된다. 반대로 예측, 입찰, 소재 레이어의 작업 내용 자체는 양쪽이 거의 같다.',
    world: ['open-rtb', 'walled-garden'],
    worldNote: '여기 나오는 ‘입찰 최적화’ 층은 열린 RTB 얘기다 — 남의 경매에 얼마 낼지 정하는 일. 닫힌 생태계에선 이 층이 자기 안의 경매, 순위 매기기로 바뀐다.',
    title: 'Ad Tech 개발 레이어: 광고 시스템의 어느 층에서 무슨 일을 하나',
    excerpt: '광고 하나가 뜨기까지 8개 레이어를 통과합니다. 문제는 “다 중요하다”는 말이 우선순위를 못 정해 준다는 것입니다. 기대수익이 곱셈 사슬이라 어느 칸이 10% 나빠져도 매출은 똑같이 10% 줄어들기 때문입니다. 차이가 나는 지점은 오차가 몇 층으로 번지는가입니다. 타겟팅, 측정 오차는 다음 학습을 오염시켜 10%가 34.4%로 커지지만, 소재 오차는 다른 레이어로 번지지 않아 10%로 남습니다. 소재 조합이 180개면 A/B로 전부 검증하는 데 29일이 걸리는데, 밴딧은 진짜 1등(CTR 3.40%)을 못 찾고 3.05%를 골라도 클릭을 40.1% 더 벌어들입니다.',
    date: '2026-04-11',
    categories: ['Bidding & Auction'],
    tags: ['Ad Ecosystem', 'pCTR', 'Auto-Bidding', 'ML Infra', 'RTB'],
    contentUrl: 'posts/adtech-dev-layers.md',
  },
  {
    id: 'negative-sampling-bias',
    worldPractical: '담장 안에서는 다운샘플링 비율 r을 내가 정하고 떨어진 후보의 점수까지 다 로깅되니, 보정이 사실상 산수로 끝난다. 대신 재학습이 r을 바꿨는데 서빙 보정 상수가 안 따라가는 사고가 잦아, r은 코드 상수가 아니라 모델 메타데이터에 기록해 함께 배포한다. 열린 RTB의 DSP는 이긴 노출만 로그가 되고 패찰 원인이 경쟁사 입찰가라, propensity에 추정 불가능한 부분이 남는다. 그래서 ‘노출됐는데 클릭 안 됨’과 ‘입찰했는데 패찰’을 한 통에 담지 말고, 보정은 이긴 노출에만 적용하고 패찰은 낙찰확률 모델로 따로 다룬다.',
    world: 'both',
    worldNote: '학습 데이터가 ‘과거에 보여준 광고’에서만 생겨 처음부터 편향된다는 문제는 양쪽 공통이다. 닫힌 생태계는 자기 지면 노출을 다 봐서 편향이 단순하고, 이긴 노출만 보이는 열린 RTB는 보정이 더 까다롭다.',
    title: 'Negative Sampling: 학습 데이터가 처음부터 편향되는 이유',
    excerpt: '안 눌린 로그를 1/10로 줄여 학습하면 진짜 2%인 클릭률이 학습셋에서 16.86%로, 실제 트래픽 평균 예측은 진짜의 7.6배로 커집니다. 되돌리는 공식은 한 줄, p = q / (q + (1-q)/r) 입니다. 가상 로그 50만 행으로 직접 세어 보면 보정 후 1.98%로 정확히 돌아옵니다. 여기에 노출 자체가 편향된 Sample Selection Bias(IPS, Doubly Robust)와, 담장 안과 열린 RTB에서 달라지는 실무 난이도까지 다룹니다.',
    date: '2026-04-11',
    categories: ['Measurement & Modeling'],
    tags: ['pCTR', 'Ad Ecosystem', 'ML Infra'],
    contentUrl: 'posts/negative-sampling-bias.md',
  },
  {
    id: 'two-tower-retrieval',
    worldPractical: '담장 안은 로그인 ID가 안정적이라 유저 임베딩까지 미리 계산해 캐시에 올려 둘 수 있다. 요청 때는 꺼내 쓰기만 하니 유저 타워 추론 0.8ms를 아예 안 낸다. 열린 RTB의 DSP는 쿠키가 며칠 만에 바뀌어 미리 계산한 벡터를 찾을 키가 없는 경우가 많아 요청마다 유저 타워를 실시간으로 돌린다. 대신 뽑을 후보가 노출 한 자리용 수십 개라 ANN 없이 전수 내적으로 버티는 경우가 많고, 콜드 유저와 패찰 데이터 소실이 더 큰 골칫거리다.',
    world: 'both',
    worldNote: '수백만 후보를 순식간에 추리는 기법은 양쪽 공통이다. 닫힌 생태계는 자기 지면에 여러 광고의 순위를 매기려 크게 돌리고, 열린 RTB의 광고주는 노출 한 자리에 낼 입찰 후보를 추리는 데 쓴다.',
    title: 'Two-Tower Retrieval: 수백만 광고에서 10ms 안에 후보를 추리는 법',
    excerpt: '광고 10만 개에 정밀 랭킹 모델(1건 0.3ms)을 다 돌리면 30초입니다. 100ms 예산의 300배입니다. 같은 10만 개를 유저 벡터와 광고 벡터의 내적으로 스캔하면 13.6ms, 2,206배 빨라집니다. 후보가 100만 개로 늘면 전수 내적도 128.8ms로 예산을 넘고, 그때 ANN이 전체의 2%만 스캔해 3.4ms로 떨어뜨립니다. in-batch negative를 log-Q로 보정하지 않으면 인기 광고가 negative로 11.4배 자주 등장해, 적합도 1위 광고가 4위로 밀립니다.',
    date: '2026-04-11',
    categories: ['ML Infrastructure'],
    tags: ['Model Serving', 'ML Infra', 'pCTR'],
    contentUrl: 'posts/two-tower-retrieval.md',
  },
  {
    id: 'multi-task-learning',
    worldPractical: '담장 안에서는 노출, 클릭, 전환이 한 회사 로그에서 끝나, 노출 한 줄에 “클릭했고 전환까지 갔다”는 라벨을 직접 붙일 수 있다. ESMM이 요구하는 라벨이 정확히 이것이라 구조를 그대로 쓸 수 있고, 좋아요, 저장, 체류 시간까지 태스크를 5~6개로 늘리기도 쉽다. 열린 RTB에서는 클릭 라벨만 깨끗하고 전환은 MMP, 픽셀, 포스트백을 통해 남의 시스템에서 뒤늦게 들어온다. 노출과 전환을 이을 키가 없으면 그 라벨을 못 매기고, 라벨이 절반만 관측되면 곱셈 구조를 타고 pCVR까지 아래로 눌린다. 그래서 태스크마다 라벨 신뢰도를 다르게 보고 손실 가중치를 낮추는 것이 실무의 출발점이다.',
    world: 'both',
    worldNote: '클릭과 전환을 한 모델로 함께 학습하는 기법은 양쪽 공통이다. 닫힌 생태계는 클릭, 전환을 자사 로그로 끝까지 이어 정답이 깨끗하고, 열린 RTB는 전환이 외부에 있어 잇기 어렵고 늦게, 일부만 도착한다.',
    title: 'Multi-Task Learning: pCTR과 pCVR을 같이 배우면 왜 더 좋은가',
    excerpt: '클릭과 전환을 한 모델에서 같이 배우는 이유는 둘입니다. 하나는 pCVR이 배우는 공간을 서빙 공간과 맞추는 것(ESMM), 다른 하나는 데이터가 적은 태스크가 많은 태스크의 표현을 빌려 쓰는 것(Shared-Bottom, MMoE, PLE)입니다. 노출 10만, 클릭 2천, 전환 60의 가상 데이터로 측정해 보면, 클릭만 보고 배운 pCVR의 노출 가중 오차는 0.637%p인데 ESMM 방식은 0.042%p로 15.2배 차이가 납니다. 표현 공유는 태스크가 정렬돼 있으면 상수 예측 대비 -8.5%를 얻지만, 상충하면 +0.1%로 이득이 전부 사라집니다.',
    date: '2026-04-11',
    categories: ['Measurement & Modeling'],
    tags: ['pCTR', 'pCVR', 'Model Serving'],
    contentUrl: 'posts/multi-task-learning.md',
  },
  {
    id: 'exploration-exploitation',
    worldPractical: '담장 안에서는 탐색 비율을 정책으로 직접 정할 수 있다. 소재 수, 트래픽 규모, 소재 수명별로 탐색 비율을 다르게 세팅하는 실무가 가능하고 캠페인마다 다시 점검해야 한다(탐색으로 늘어나는 수익이 트래픽이 크면 22%, 트래픽이 작거나 소재 수명이 짧으면 2~3%로 캠페인마다 크게 다르다). 다만 계산대로 실행하는 건 또 다른 문제다. 캠페인 담당자가 분기 성과 때문에 탐색 비율을 낮춰 달라고 요청하는 조직 인센티브 문제가, 실무에서는 알고리즘 튜닝보다 자주 발목을 잡는다.',
    world: 'both',
    worldNote: '‘잘 되는 광고를 더 쓸까, 새 광고를 시험할까’라는 딜레마는 양쪽 공통이다. 닫힌 생태계는 자기 트래픽으로 새 광고에 노출을 직접 배정해 시험하고, 열린 RTB의 광고주는 노출을 못 줘 입찰가, 소재 안에서만 시험한다.',
    title: '탐색과 활용(Exploration & Exploitation): 새 소재에 노출 몇 번을 걸까',
    excerpt: '신규 소재 하나를 검증하려면 최소 몇 번의 노출이 필요할까요? 10% 향상을 확인하려면 80,679회가 필요하고, 실패하면 80,679원 손해지만 안 해보면 연 1,200만원을 놓칩니다. 탐색 비율을 0%, 5%, 20%, 50%로 시뮬레이션하면 수익이 가장 높은 지점은 20%입니다. 탐색으로 늘어나는 수익은 트래픽이 클수록 커서 노출 20,000회에서는 22%에 이르지만 트래픽이 작거나 소재 수명이 짧으면 2~3%에 그칩니다. Cold-Start 해법과 함께, 조직의 인센티브, 브랜드 리스크처럼 알고리즘으로는 안 풀리는 탐색의 한계까지 다룹니다.',
    date: '2026-04-11',
    categories: ['Bandits & Personalization'],
    tags: ['MAB', 'Contextual Bandit', 'UCB', 'Thompson Sampling'],
    contentUrl: 'posts/exploration-exploitation.md',
  },
  {
    id: 'deep-ctr-models',
    worldPractical: '담장 안에서는 로그인 계정에 검색, 클릭, 장바구니, 구매가 한 줄로 쌓여 유저당 행동 50~100개를 꺼낼 수 있고, 그래서 DIN, DIEN의 attention이 실제로 이득을 낸다(유저 ID를 hashing 없이 그대로 embedding하고, 비광고 로그까지 학습에 쓴다). 열린 RTB의 DSP는 Bid Request에 도메인, 슬롯, 디바이스만 오고 쿠키, 기기 ID 매칭률이 낮아, 시퀀스가 붙어도 3~4개라 attention이 mean pooling과 같아진다. 그래서 열린 RTB는 도메인 × 슬롯 위치 × 시간대 교차와 도메인 단위 집계 피처에 예산을 쓰고, 시퀀스 모듈이 없는 DCN-v2가 DIN보다 유리하다. 한마디로 담장 안은 “유저를 아는 것”, 열린 RTB는 “자리를 아는 것”이 무기다.',
    world: 'both',
    worldNote: '클릭 예측 모델의 구조 자체는 양쪽 그대로다. 닫힌 생태계는 자기 로그인 기반 행동 기록을 풍부히 넣고, 열린 RTB는 쿠키, 광고 요청 신호로 제한적으로 넣는 게 차이다.',
    title: 'Deep CTR 모델: LR에서 DIN까지 무엇이 달라졌나',
    excerpt: 'LR은 ‘20대 × 저녁’을 배울 수 없습니다. 나이, 시간 단독 클릭률이 둘 다 2.43%인 가상 로그에서 원 피처만 쓴 LR은 AUC 0.506, LogLoss 0.1141로 동전 던지기 수준이지만, 교차 피처 하나를 손으로 붙이면 AUC 0.707, LogLoss 0.1050이 됩니다. 이 ‘조합을 누가 만드나’라는 질문이 FM → Wide & Deep → DeepFM → DCN-v2를, ‘유저 행동을 어떻게 압축하나’가 DIN → DIEN을 낳았습니다. one-hot 교차는 37TB인데 16차원 embedding은 0.66GB(5만 6천 배)이고, DIN의 attention은 전체 파라미터의 0.0133%뿐입니다 — 정확도는 파라미터가 아니라 연산 순서에서 나옵니다.',
    date: '2026-04-11',
    categories: ['Measurement & Modeling'],
    tags: ['pCTR', 'Model Serving', 'ML Infra'],
    contentUrl: 'posts/deep-ctr-models.md',
  },
  {
    id: 'calibration',
    worldPractical: '담장 안에서는 요청, 랭킹, 노출, 클릭 로그가 한 회사에 다 남아, 세그먼트별 P/O Ratio를 시간 단위로 갱신할 수 있다. 대신 보정 오차로 1등이 바뀌면 그 손실이 곧 자기 매출이고, CPC, CPM, 예약(CPT) 물량을 eCPM으로 환산해 비교하니 확률의 절댓값이 반드시 필요하다. 열린 RTB의 DSP는 낙찰된 노출만 보이기 때문에 보정용 데이터부터 승자 편향에 걸린다. 과대 예측한 세그먼트는 더 자주 이겨 데이터가 쌓이고, 과소 예측한 세그먼트는 계속 패찰해 보정할 기회조차 오지 않는다.',
    world: 'both',
    worldNote: '예측 확률을 실제에 맞게 바로잡는 건 양쪽 다 중요하다. 열린 RTB는 그 확률이 입찰가에 바로 곱해져 틀리면 곧 손해고, 닫힌 생태계도 과금, 리포트 정확도 때문에 여전히 중요하다.',
    title: 'Calibration(확률 보정): AUC가 높아도 돈을 잃는 이유',
    excerpt: 'AUC 0.85 모델이 왜 돈을 잃는지 가상 데이터 후보 5개로 직접 계산합니다. 보정 없이 뽑은 1등은 A인데, 세그먼트별로 보정하면 1등이 C로 바뀝니다. 전체 COPC를 0.893에서 1.000으로 맞춰도 순위는 그대로 A라서, 노출 1,000회당 3,500원(하루 1,000만 노출이면 3,500만 원)의 손실은 한 푼도 줄지 않습니다. COPC는 실제÷예측이라 1보다 크면 과소예측이고, P/O Ratio는 그 역수입니다.',
    date: '2026-04-11',
    categories: ['Measurement & Modeling'],
    tags: ['pCTR', 'Bid Shading', 'Auto-Bidding'],
    contentUrl: 'posts/calibration.md',
  },
  {
    id: 'ad-network-vs-exchange',
    worldPractical: '열린 RTB에서는 매체가 Network 순서, 바닥값, 타임아웃을 직접 튜닝하고, DSP는 Exchange마다 다른 Bid Request 스펙과 1등 가격 규칙을 감당해야 한다. 담장 안(네이버, 카카오)은 지면도 광고주 계정도 자기 것이어서 중개를 맡길 Network이 없었고, 그래서 Waterfall도 헤더비딩도 겪지 않았다. 대신 같은 자리를 두고 내부 보장형, 성과형을 어떤 기대수익으로 저울질할지가 처음부터 숙제였다. 실무에서는 이 차이가 “트래픽 소스를 피처로 넣을 것인가”로 나타난다 — Exchange 트래픽은 피처가 풍부하고 이긴 경매에서는 낙찰가를 관측할 수 있지만 Network 경유 트래픽은 세그먼트 레벨이라 같은 pCTR 모델에 섞으면 정확도가 깎인다.',
    world: 'open-rtb',
    worldNote: '애드네트워크, 거래소는 광고주와 매체를 이어주는 중개상이다. 구글, 메타, 네이버, 카카오처럼 한 회사가 다 가진 닫힌 생태계에선 중개할 상대가 없어 이 구분이 사라진다.',
    title: 'Ad Network vs Ad Exchange: 묶어 팔기에서 노출 단위 경매로',
    excerpt: '고정 CPM 하나로 지면을 묶어 팔면 프리미엄은 헐값에 넘기고 롱테일은 유찰됩니다. 가상 데이터로 계산하면 최선의 고정가 1,100원조차 노출 단위 경매(실효 CPM 1,101원)의 45%밖에 못 법니다. Waterfall은 순서가 수익을 정합니다. 같은 Network 5곳, 같은 입찰가로 120가지 순서를 전부 돌려 보면 최선 1,847원과 최악 1,435원이 29% 차이가 나고, 최선조차 경매보다 17% 낮습니다. 순차 호출의 지연 누적까지 더하면 하루 1,000만 노출에서 19만 건이 이탈로 사라집니다.',
    date: '2026-04-11',
    categories: ['Bidding & Auction'],
    tags: ['Ad Ecosystem', 'RTB', 'SSP', 'DSP'],
    contentUrl: 'posts/ad-network-vs-exchange.md',
  },
  {
    id: 'position-bias-ultr',
    world: 'walled-garden',
    worldNote: '위에 있는 광고가 더 눌리는 건 좋아서가 아니라 위에 있어서다 — 이 착시를 걷어내는 게 이 글의 주제다. 열린 RTB는 광고가 보통 한 개라 덜 중요하지만, 검색, 피드에 광고가 여러 개 줄 서는 닫힌 생태계에선 핵심 문제다.',
    worldPractical: '담장 안에서 일하면 위치 로그가 정확하고, 트래픽 일부를 떼어 순서를 무작위로 섞는 실험도 직접 설계할 수 있다. 그래서 이 글의 IPS, DLA는 바로 랭킹 모델 학습에 들어가는 실전 도구다. 대신 그만큼 ‘자리 편향을 안 측정하는 것’이 변명이 안 된다 — 측정할 수 있는데 안 측정한 것이 되기 때문이다.',
    title: 'Position Bias: 위치가 만드는 착각을 걷어내는 법',
    excerpt: '같은 광고를 1위와 5위에 놓으면 CTR이 6.7배 차이 난다 — 품질이 아니라 위치 때문이다. 다섯 광고의 가상 데이터에서 위치 효과(Examination Probability)를 역산하는 IPW 코드를 직접 돌려 보면, 관측 순위는 그냥 위치 순서(A~E)인데 보정 후에는 4위였던 광고가 1위로 올라선다. 위치별 프로브 실험으로 편향을 추정하는 방법(2위 실제 75.0% 대 추정 74.4%), IPS, DLA로 이어지는 ULTR 보정 기법, 그리고 이 가정이 깨지는 경우까지 다룬다.',
    date: '2026-04-10',
    categories: ['Measurement & Modeling'],
    tags: ['pCTR', 'Ad Ecosystem', 'MAB'],
    contentUrl: 'posts/position-bias-ultr.md',
  },
  {
    id: 'model-serving-architecture',
    worldPractical: '담장 안은 트래픽이 자기 것이라 어제 이 시간의 요청량이 오늘도 맞고, 그래서 서버 대수를 미리 계산해 용량을 잡을 수 있다. 로그인 ID가 안정적이니 유저 피처와 임베딩을 미리 계산해 캐시에 올려 두면 실제로 적중해서, 튜닝이 “예산 안에 들어가기”보다 “같은 예산으로 더 무거운 모델 돌리기”로 간다. 열린 RTB의 DSP는 요청이 거래소에서 밀려와 평시의 몇 배가 예고 없이 튀고, 쿠키가 며칠 만에 바뀌어 미리 계산한 유저 피처를 찾을 키 자체가 흔들린다. 같은 하드웨어인데 유저 임베딩 조회가 0.453ms 대 1.062ms로 2.3배 느려, 유저 피처를 적게 쓰고 광고, 문맥 피처에 더 기대는 설계로 밀린다.',
    world: 'both',
    worldNote: '예시는 열린 RTB 말투(0.01초 안에 응답, 낙찰률)로 쓰였지만, 여러 단계로 후보를 걸러 순식간에 점수 매기는 기법은 양쪽 그대로다. 닫힌 생태계에선 ‘경매에서 진다’ 대신 ‘내부 응답 시간’이 제약이 된다.',
    title: '광고 모델 서빙 아키텍처: 10ms 안에 수백 개 광고를 스코어링하는 법',
    excerpt: '단건 0.02ms인 가벼운 모델도 후보가 2,000개면 40ms입니다. 배치 크기를 1에서 32로 키우면 같은 트래픽을 서버 41대가 아니라 3대로 받지만, 128까지 키우면 p99가 21.10ms가 되어 10ms 예산에서 탈락합니다. 인기 광고 상위 1%가 요청의 66.6%를 먹으니 상위 10%를 6.1MB로 캐시하면 조회 지연이 1.2ms에서 0.241ms로 5배 줄어듭니다. 조회 하나의 1% 꼬리도 100번 fan-out하면 요청의 63.4%를 물들인다는 계산까지 붙였습니다.',
    date: '2026-04-10',
    categories: ['ML Infrastructure'],
    tags: ['Model Serving', 'ML Infra', 'pCTR'],
    contentUrl: 'posts/model-serving-architecture.md',
  },
  {
    id: 'serving-latency-throughput',
    worldPractical: '닫힌 생태계는 API 팀과 모델 팀이 같은 조직이라 12ms 예산을 8ms 대 4ms 로 나눈 것 자체를 다시 협상할 수 있고, 어제 이 시간의 요청량이 오늘도 맞아 3,000 QPS 상한을 걸고 운영하는 계획이 선다. 모델 호출이 8ms 를 넘긴 하루 1,699만 건은 개인화 없는 폴백 값으로 랭킹되니 손실이 매출이 아니라 순위 품질로 나타난다. 열린 RTB 의 DSP 는 거래소가 준 윈도우 안에 못 들어간 응찰이 그냥 버려지는데, 우리 서버는 200 을 냈으니 오류율 패널이 계속 초록이다. 대시보드가 멀쩡한데 낙찰률만 떨어지는 상태라, 거래소가 본 타임아웃을 따로 측정하는 패널을 붙이지 않으면 하루 82만 노출이 사라지는 것을 못 본다.',
    world: 'both',
    worldNote: '지연을 측정하고 읽는 법은 두 무대가 같다. 다른 건 예산을 누가 정하나와, 늦었을 때 그 사실이 어디에 남나다. 닫힌 생태계는 예산 자체가 협상 대상이고 초과분은 폴백 pCTR 로 랭킹돼 순위 품질로 나타난다. 열린 RTB 는 거래소가 윈도우를 주고 늦은 응찰을 그냥 버려서, 우리 쪽 로그에는 성공으로 남는다.',
    title: '서빙 지연, 처리량과 Grafana: 평균이 멀쩡한데 하루 1,053만 건이 넘긴다',
    excerpt: '모델 팀은 평균 3.49ms 라고 보고하고 API 팀은 하루 1,699만 건이 예산을 넘겼다고 말합니다. 둘 다 맞습니다. 같은 요청도 추론 함수 안에서 측정하면 8ms 초과가 3.72%, API 서버 전체 응답으로 측정하면 19.42% 입니다. 요청량이 3,000에서 3,300으로 10% 느는 동안 초과는 8.93%에서 35.76%가 되고, 타임아웃 재시도는 2,750 QPS 에서 멈추다 2,800 QPS 에서 서비스를 죽입니다. 서버 2대를 굴려 바꾸는 몇 분 동안에는 초과가 20.87% 입니다. Grafana 쪽도 같습니다 — 기본 버킷을 그대로 쓰면 p99 가 11.19ms 대신 16.43ms 로 뜨고, 서버별 p99 를 평균 내면 19.85ms 가 12.97ms 로 눌립니다. 대시보드 패널 여섯과 알람 쿼리까지 붙였습니다.',
    date: '2026-08-23',
    categories: ['ML Infrastructure', 'Software Engineering'],
    tags: ['Model Serving', 'ML Infra', 'System Design', 'DevOps'],
    contentUrl: 'posts/serving-latency-throughput.md',
  },
  {
    id: 'online-learning-delayed-feedback',
    worldPractical: '담장 안에서 pCVR을 만들고 결제까지 자사 결제로 이뤄지면 전환이 자사 결제 로그로 바로 들어온다. 유실이 없으니 1~6시간 윈도우로 자주 학습하면서 아직 안 들어온 전환은 역수 가중으로 되돌리는 게 실제로 먹힌다. 열린 RTB의 DSP는 포스트백이 광고주, MMP에서 넘어오니 지연이 광고주마다 다르고 일부는 영원히 안 온다. 유실을 지연으로 착각해 가중치를 키우면 pCVR이 반대로 과대추정된다. 담장 안은 “언제 오나”만 풀면 되고, 열린 RTB는 “오기는 하나”를 먼저 풀어야 한다.',
    world: 'both',
    worldNote: '모델이 시간이 지나 낡는 문제는 양쪽 다 겪는다. 닫힌 생태계는 전환 결과가 자사 로그로 바로 들어와 덜 낡고, 열린 RTB는 결과가 늦게, 여기저기서 와서 더 빨리 낡는다.',
    title: 'Online Learning 과 지연 피드백: 광고 모델은 왜 매일 낡아지는가',
    excerpt: '6시간만 기다려 학습하면 전환의 59.7%만 잡힙니다. 7일을 기다리면 97.2%를 잡지만 학습 데이터는 평균 252시간 묵습니다. 대기 시간을 1시간, 6시간, 1일, 7일로 바꿔 가며 돌려 보면 최적점이 하나가 아님이 드러납니다. 지연을 무시하고 학습하면 참 CVR 3%가 1.89%로 보이고 입찰가도 참값의 63%로 주저앉는데, 도착 확률의 역수로 되돌리면 2.94%까지 복원됩니다. 마지막 코드는 4주치 평일, 주말 CTR 급변을 굴려, 요일 피처가 없는 학습기 넷은 주말을 세 번 겪고도 매번 1.9% 부근에서 다시 배운다는 걸 보여 줍니다.',
    date: '2026-04-10',
    categories: ['ML Infrastructure'],
    tags: ['Online Learning', 'ML Infra', 'pCTR', 'pCVR'],
    contentUrl: 'posts/online-learning-delayed-feedback.md',
  },
  {
    id: 'auto-bidding-pacing',
    worldPractical: '담장 안에서는 플랫폼이 모든 입찰을 직접 보고 지면의 트래픽 총량도 알아, 시간대별 페이싱 계획을 추정이 아니라 계산으로 세운다. 그래서 실무 관심사가 “얼마나 올까”가 아니라 “같은 예산을 어느 캠페인에 먼저 줄까”라는 내부 배분 정책으로 옮겨간다. 열린 RTB의 DSP는 패찰하면 경쟁가를 못 보고 인벤토리 총량도 남의 것이라, 남은 시간의 기회 수부터 틀리면 페이싱이 전부 흔들린다. 다만 목표 CPA를 낮출 때 물량이 사라지는 절벽과, 제어 계수를 잘못 잡아 λ가 상, 하한을 왕복하는 문제는 양쪽 공통이다.',
    world: 'open-rtb',
    worldNote: '이 글은 남의 경매에 참여하는 열린 RTB의 자동입찰, 예산 배분을 다룬다. 닫힌 생태계는 플랫폼이 경매를 직접 쥐고 있어, 남들이 얼마 쓸지 추정할 필요 없이 자기 신호만으로 예산 속도를 조절한다.',
    title: 'Auto-Bidding 과 예산 페이싱: 하루 예산을 언제 얼마씩 쓰나',
    excerpt: '목표 CPA와 하루 예산을 받아 매 요청의 입찰가를 정하고, 그 예산을 하루 중 언제 쓸지 배분하는 층을 다룹니다. 하루 100만 원을 아침에 몰아 쓰면 전환 34.0건, 시간대 균등이면 35.6건인데, 시간대별 기대 전환율로 가중하면 49.4건이 됩니다 — 같은 예산으로 CPA가 29,411원에서 20,260원으로 내려갑니다. 목표 CPA를 6,000원에서 3,000원으로 낮추면 승률이 50.4%에서 18.8%로, 예산 소진율이 100%에서 46.4%로 떨어집니다. CPA는 지켜지지만 물량이 사라지는 것입니다. PID, 라그랑주 승수, 강화학습 세 방식을 비교하고, 부를 수 있는 입찰가의 상한이 왜 가치를 (1+μ)로 나눈 값이 되는지도 유도합니다.',
    date: '2026-04-10',
    categories: ['Bidding & Auction'],
    tags: ['Auto-Bidding', 'Bid Shading', 'RTB'],
    contentUrl: 'posts/auto-bidding-pacing.md',
  },
  {
    id: 'feature-store-serving',
    worldPractical: '담장 안에서는 로그인 ID가 안정적이라 유저 피처를 미리 계산해 캐시에 올려 두고 꺼내 쓰기만 하면 된다. 조회 시간이 거의 안 들어 100밀리초 예산이 훨씬 여유롭다. 열린 RTB의 DSP는 쿠키가 며칠 만에 바뀌어 미리 계산한 피처를 찾을 키 자체가 흔들리고 그래서 요청 시점에 만들어야 하는 피처가 훨씬 많다. 같은 신선도를 원하면 담장 안보다 비싸게 사야 하는 구조다. 다만 training-serving skew 자체는 양쪽 공통이고, 재학습이 피처 정의를 바꿨는데 서빙 쪽이 안 따라가는 사고는 담장 안에서도 똑같이 난다.',
    world: 'both',
    worldNote: '예시는 열린 RTB 말투(광고 요청, 낙찰)로 쓰였지만, 예측 재료를 모아두고 실시간으로 꺼내 쓰는 방식은 양쪽 그대로다. 데이터가 어디서 오느냐만 다르다.',
    title: 'Feature Store: 학습과 서빙이 다른 피처를 쓰면 모델이 조용히 틀린다',
    excerpt: '학습에 쓴 피처와 서빙에서 쓰는 피처가 다르면 모델은 조용히 틀립니다. 시험 문제를 냈던 교과서와 실제 시험지가 다른 상황입니다. “지난 7일 클릭 수”라는 피처 하나로 측정해 보면, 학습은 자정 기준 배치값을 쓰고 서빙은 실시간 카운터를 쓰는 것만으로 평균 3.366%p가 어긋납니다. 가장 심한 유저는 pCTR이 3.4%에서 14.2%로, 입찰가가 34원에서 142원으로 4배 벌어집니다. 어긋남의 방향이 한쪽이라는 게 더 문제입니다 — 배치값은 항상 과거라서 지금 가장 반응이 좋은 유저를 항상 과소평가합니다. Batch, Streaming, Real-Time 세 파이프라인을 신선도로 나누는 이유와, Point-in-Time Join으로 미래 정보 누출을 막는 방법까지 다룹니다.',
    date: '2026-04-10',
    categories: ['ML Infrastructure'],
    tags: ['ML Infra', 'DSP', 'pCTR'],
    contentUrl: 'posts/feature-store-serving.md',
  },
  {
    id: 'ecpm-ranking',
    world: ['open-rtb', 'walled-garden'],
    worldNote: '노출당 기대수익(eCPM)으로 순위를 매기는 건 공통이지만 시장마다 계산이 다르다. 이 글은 열린 RTB, 클릭당 과금 거래소, 닫힌 생태계 세 시장의 순위 매기기를 나란히 비교한다.',
    worldPractical: '담장 안에서는 eCPM 계산 주체가 플랫폼 자신이라 랭킹 기준을 코드로 직접 확인할 수 있다. 그래서 실무의 관심사는 ‘기준이 뭘까’가 아니라 ‘품질계수, 페이싱 가중치를 얼마로 정할까’라는 정책 결정 쪽으로 옮겨간다. 열린 RTB의 DSP라면 반대로 남이 정한 최종 CPM 하나만 보고 이겨야 하니, 이 글의 Bid Shading, True Value 계산이 훨씬 더 직접적인 실무 문제가 된다.',
    title: 'eCPM과 광고 랭킹: 서로 다른 시장에서 1등을 결정하는 기준',
    excerpt: 'eCPM(1,000회 노출당 기대수익)의 정의와 계산법을 정리하고, Open RTB, CPC Exchange, Walled Garden 세 시장에서 같은 광고가 전혀 다른 순위를 받는 이유를 구체적 숫자로 비교한다. 파스타집이 떡볶이집보다 입찰가가 3배 낮아도 이기는 이유(랭킹 점수 100 대 30), DSP가 내부 가치와 다른 입찰가를 제출하는 이유까지 다룬다. 마지막에는 같은 광고 후보 4개에 순수 eCPM, 품질 가중, LTV 기준을 각각 적용해, 기준을 바꿀 때마다 1등이 대출 광고에서 지역 맛집으로, 다시 구독 서비스로 바뀌는 것을 직접 계산해 보인다.',
    date: '2026-04-11',
    categories: ['Bidding & Auction'],
    tags: ['Ad Ecosystem', 'pCTR', 'RTB'],
    contentUrl: 'posts/ecpm-ranking.md',
  },
  {
    id: 'walled-garden',
    world: ['walled-garden', 'open-rtb'],
    worldNote: '이 글이 바로 ‘닫힌 생태계 vs 열린 RTB’ 개념의 기준점이다. 한 회사가 경매를 직접 열어 모든 입찰가를 다 보니, 열린 RTB처럼 ‘져서 남 값을 못 보는’ 일이 없다.',
    worldPractical: '담장 안에서 일하면 이 글의 수수료 계산이 실무 감각과 맞아떨어진다 — 중개 수수료가 없는 대신, pCTR 캘리브레이션 오차가 그대로 매출과 유저 경험에 번진다. 그래서 실무 자원은 Bid Shading보다 위치 편향 보정이나 반사실 평가처럼 ‘내가 노출을 직접 결정하는’ 데서 오는 문제에 더 쏠린다. 열린 RTB 쪽 기술(Censored Regression, 밴딧)도 하이브리드 구조 때문에 완전히 남의 일은 아니다.',
    title: 'Walled Garden: 한 회사가 DSP부터 매체까지 다 가지면 무엇이 달라지나',
    excerpt: '네이버, 카카오, 구글, 메타는 왜 DSP부터 Publisher까지 다 갖고 있을까. 월 예산 ₩10,000,000이 열린 RTB에서는 DSP, Exchange, SSP 수수료를 거쳐 매체에 ₩6,502,500(65.0%)만 도착하지만, 담장 안에서는 내부 운영비만 떼고 ₩9,700,000(97.0%)이 그대로 남는다 — 구조만으로 1.49배 차이다. 여기에 담장 안의 데이터 우위로 pCTR 예측이 더 정확해지는 효과(평균 진짜 CTR 4.21% 대 3.95%)까지 곱하면 격차는 1.59배로 벌어진다. 프라이버시 규제(쿠키 축소, ATT)가 왜 오히려 이 격차를 더 키우는지, 담장 안 플랫폼이 열린 RTB 시장까지 잠식하는 방식까지 파이썬으로 확인한다.',
    date: '2026-04-06',
    categories: ['Bidding & Auction'],
    tags: ['Ad Ecosystem', 'DSP', 'SSP', 'RTB', 'pCTR'],
    contentUrl: 'posts/walled-garden.md',
  },
  {
    id: 'adtech-ecosystem-map',
    worldPractical: '열린 RTB에서는 지도의 상자 대부분이 남의 회사다. 경계를 넘을 때마다 수수료가 곱으로 쌓이고, 패찰 시 경쟁자 입찰가처럼 아예 넘어오지 않는 정보가 생긴다. 그래서 실무 난이도가 가로 화살표(회사 사이)에 몰린다 — OpenRTB Bid Request에 담긴 필드만으로 예측해야 한다. 담장 안(네이버, 카카오)의 자사 지면에서는 매체, SSP, Exchange, DSP가 대부분 한 회사여서 수수료 칸과 정보 단절 칸이 함께 사라지고 승부는 세로선(두뇌 층 ↔ 거래 층, 예측→입찰가)에서 정해진다.',
    world: ['open-rtb', 'walled-garden'],
    worldNote: '이 글이 그리는 ‘사는 쪽-경매장-파는 쪽’ 사슬은 열린 RTB의 모습이다. 닫힌 생태계에선 이 사슬이 한 회사로 접혀, 이기고 진 기록 없이 자기 데이터만으로 예측, 순위를 돌린다.',
    title: '광고 기술 생태계 지도: 요청 하나가 지나는 23개 모듈',
    excerpt: '광고 생태계 23개 모듈을 두 층(위=두뇌 층, 아래=거래 층)으로 읽는 법을 정리하고, 직접 재생해 보는 지도 페이지로 안내합니다. 지면 5개짜리 페이지가 한 번 열리면 Bid Request 300건, 하루 1,000만 PV면 30억 건, 그런 매체 100곳이면 초당 347만 건이 됩니다. 지도를 그래프로 옮겨 세어 보면 23개 모듈 전부가 심장(pCTR/pCVR)에서 4다리 안에 있고, 두뇌 층 고리는 한 바퀴에 31.5시간(그중 76%가 전환 라벨 대기)이 걸립니다. 열린 RTB는 구간마다 10~20% 수수료와 정보 단절이 쌓이지만, 담장 안에서는 그 두 칸이 함께 사라집니다.',
    date: '2026-04-06',
    categories: ['Bidding & Auction'],
    tags: ['Ad Ecosystem', 'pCTR', 'pCVR', 'Auto-Bidding', 'Bid Shading'],
    contentUrl: 'posts/adtech-ecosystem-map.md',
    featured: true
  },
  {
    id: 'bid-shading-censored',
    worldPractical: '열린 RTB의 DSP는 경매 바깥에 있어 패찰한 입찰의 상대 가격을 볼 수 없다. 그래서 시장 가격 분포를 Censored Regression으로 추정하는 일이 실무의 절반을 차지한다. 담장 안(네이버, 카카오)은 경매를 직접 열어 모든 입찰가가 로그에 남으니 이 추정 문제 자체가 없다. 대신 정보의 비대칭이 뒤집힌다 — 플랫폼이 입찰가를 깎아 준 근거를 광고주가 볼 수 없다. 꼬리를 알려면 일부러 높게 입찰해 사 와야 한다는 점(탐색 비용)은 열린 RTB 쪽만의 숙제다.',
    world: 'open-rtb',
    worldNote: '이 글의 문제 — 얼마 낼지 몰라 입찰가를 깎는 일 — 은 ‘져도 남 값을 못 보는’ 열린 RTB에서만 생긴다. 닫힌 생태계는 모든 입찰가를 실제로 다 보고 경매를 직접 여니 이런 고민이 아예 없다.',
    title: 'Bid Shading: 1st Price 경매에서 얼마를 깎아 부를까',
    excerpt: '1st price 경매에서 진짜 가치를 그대로 부르면 이익이 정확히 0입니다. 가치 1,000원 노출에서 0, 20, 40, 50%를 깎아 보면 기대이익이 0원, 171.7원, 267.6원, 256.4원으로 움직여, 최적점이 양 끝이 아니라 가운데에 있음이 드러납니다. 문제는 패찰하면 경쟁가를 영영 못 본다는 것(censored)입니다. 이긴 경매만 모아 평균을 내면 시장 591원을 356원으로 40% 싸게 보고, 그 편향이 세 바퀴 도는 사이 기대이익이 268.9원에서 237.6원으로 깎입니다. Kaplan-Meier로 패찰을 “적어도 내 입찰가는 넘었다”는 정보로 쓰면 관측 구간은 오차 0.00%로 복원되지만, 내 입찰가 위쪽은 되살릴 수 없습니다 — 그건 데이터가 아니라 가정의 영역입니다.',
    date: '2026-04-06',
    categories: ['Bidding & Auction'],
    tags: ['Bid Shading', 'RTB', 'pCTR'],
    contentUrl: 'posts/bid-shading-censored.md',
  },
  {
    id: 'pcvr-modeling',
    world: 'both',
    worldNote: '클릭한 것만 학습해 생기는 편향, 같은 전환이 여러 번 잡히는 문제는 양쪽 공통이다. 닫힌 생태계는 결제까지 자사 결제로 이뤄지면 전환을 자사 로그로 직접 봐 걸러내기 쉽고 열린 RTB는 전환이 외부 여러 경로로 들어와 중복 걸러내기가 훨씬 어렵다.',
    worldPractical: '담장 안에서 결제까지 자사 결제(네이버페이, 카카오페이)로 이뤄지면 결제 시스템이 발급한 주문번호를 그대로 신뢰할 수 있어 중복 제거 자체는 상대적으로 깨끗하다. 그래서 실무 자원은 지연 전환 보정(라벨이 아직 안 붙은 클릭을 어떻게 다룰지)과 ESMM류 구조로 클릭 편향(SSB)을 우회하는 쪽에 더 쏠린다.',
    title: 'pCVR: ‘누른 다음 살까?’를 맞히는 확률, 그런데 정답지부터 흔들린다',
    excerpt: '같은 캠페인의 전환 로그 10건에 ‘주문키, 시간 윈도우, 기기’ 세 가지 중복 제거 규칙을 각각 적용하면, 학습에 들어갈 전환 수가 5건, 6건, 5건으로 달라진다. 지연 전환 분포를 보면 클릭 당일 학습 시 관측 전환율이 최종 전환율의 42%만 잡혀, pCVR이 실제보다 2.38배 낮게 추정된다. 클릭한 노출에서만 배우고 전체 노출에 서빙하는 불일치(SSB)를 ESMM이 어떻게 우회하는지도 개념으로 짚는다.',
    date: '2026-01-10',
    categories: ['Measurement & Modeling'],
    tags: ['pCVR', 'pCTR'],
    contentUrl: 'posts/pCVR-modeling.md',
  },
  {
    id: 'TS-linTS',
    world: 'both',
    worldNote: '톰슨 샘플링 같은 탐색, 활용 알고리즘은 무대를 구분하지 않는다. 닫힌 생태계는 자기 지면에 어떤 광고를 띄울지 고르는 데 쓰고, 열린 RTB의 광고주는 어떤 입찰에 참여할지 고르는 데 쓴다 — 적용 지점만 다르다.',
    worldPractical: '담장 안에서는 노출마다 클릭 여부가 항상 관측돼 사후분포가 빠르고 예측 가능하게 좁아지고, 유저, 지면 컨텍스트도 로그인 기반이라 Linear TS가 쓸 특징이 안정적이다. 열린 RTB의 DSP는 패찰하면 그 라운드의 관측 자체가 없어 사후분포가 갱신되지 않고, 지연 전환까지 겹치면 진짜 보상에 대한 믿음이 한참 늦게 따라온다 — 같은 톰슨 샘플링이라도 확신이 쌓이는 속도 자체가 다르다.',
    title: 'Thompson Sampling: 분포에서 뽑아 고른다, 기본형부터 Linear TS까지',
    excerpt: '톰슨 샘플링은 소재의 클릭률을 숫자 하나가 아니라 베타 분포(믿음)로 들고 있다가, 매번 그 분포에서 표본을 뽑아 결정한다. 노출이 10회에서 1,000회로 늘면 95% 구간이 [2.3%, 41.3%]에서 [4.8%, 7.8%]로 좁아지고, 선택도 진짜 1등 소재 쪽으로 84.6%까지 쏠린다. 하지만 지면, 연령대에 따라 같은 소재의 성적이 달라지면 기본 톰슨은 전체 평균만 보고 한쪽으로 쏠린다. 계수 자체에 대한 믿음에서 표본을 뽑는 Linear TS가 필요한 지점이다 — 시뮬레이션에서 컨텍스트별 학습(196회 클릭)이 컨텍스트를 무시한 방식(144회)보다 이론상 최선(210회)에 훨씬 가깝게 따라붙었다.',
    date: '2026-01-03',
    categories: ['Bandits & Personalization'],
    tags: ['Thompson Sampling', 'MAB', 'Contextual Bandit'],
    contentUrl: 'posts/TS-linTS.md',
  },
  {
    id: 'mab-summary',
    world: 'both',
    worldNote: '여기 모은 밴딧 알고리즘들은 무대를 구분하지 않는 순수 기법이다. 닫힌 생태계는 자기 지면 노출을 직접 배정하며 쓰고, 열린 RTB의 광고주는 어떤 입찰에 참여할지 고르는 데 쓴다.',
    worldPractical: '담장 안에서는 노출을 직접 배정해 교과서적 밴딧 조건에 가장 가깝고, 탐색 비용도 스스로 감당한다. 열린 RTB의 광고주는 입찰에 이겨야만 피드백을 얻고, 패찰하면 그 라운드는 데이터 자체가 없어 같은 알고리즘이라도 정보가 모이는 속도 자체가 다르다.',
    title: '멀티암드 밴딧: 어느 광고를 더 보여줄까, 알고리즘 계보 지도',
    excerpt: '광고 소재 5개, 진짜 클릭률은 아무도 모른다. 균등분배, 그리디(100회 탐색 후 고정), 밴딧(ε-greedy, UCB1, 톰슨 샘플링) 다섯 전략을 같은 1,000회에 붙이면, 그리디는 누적 후회 99.2로 균등분배(86.0)보다도 나쁜 결과를 냈고 톰슨 샘플링이 19.3으로 가장 낮았다. ε-greedy에서 출발해 UCB 계열, 톰슨 샘플링, 컨텍스추얼(LinUCB, LinTS)로 갈라지는 알고리즘 계보와, 지연 보상, 비정상성, 예산 제약, 패찰 시 피드백 부재처럼 밴딧이 광고 현실에서 안 통하는 지점까지 정리했다.',
    date: '2026-01-17',
    categories: ['Bandits & Personalization'],
    tags: ['MAB', 'LinUCB', 'Thompson Sampling', 'UCB'],
    contentUrl: 'posts/mab.md',
  },
  {
    id: 'ucb-vs-ts',
    world: 'both',
    worldNote: 'UCB든 톰슨 샘플링이든 탐색, 활용 원리는 무대를 구분하지 않는다. 닫힌 생태계는 자기 지면에 띄울 광고를 고르는 데, 열린 RTB의 광고주는 참여할 입찰을 고르는 데 쓴다 — 적용 지점만 다르다.',
    worldPractical: '담장 안에서는 노출을 직접 배정하니 탐색 비용도 스스로 감당하고, 클릭 여부도 항상 관측된다. 다만 트래픽이 몰리는 순간에는 UCB의 결정성이 오히려 같은 소재로의 쏠림을 만들 수 있어, 대규모 서빙에서는 톰슨 샘플링이나 UCB에 무작위 타이브레이크를 더하는 방안을 함께 검토할 만하다.',
    title: 'UCB vs Thompson Sampling: 같은 표에서 왜 다른 소재를 뽑나',
    excerpt: 'UCB는 관측 CTR에 탐색 보너스를 더한 점수로 소재를 고르므로, 노출 1,000, 1,000, 500, 150에 클릭 50, 30, 30, 9인 소재 A~D 표에서 몇 번을 다시 계산해도 항상 소재 D(점수 0.3842)를 뽑는다. 톰슨 샘플링은 같은 표의 베타 사후분포에서 매번 표본을 뽑으므로, 100번 중 D 50번, C 41번, A 9번, B 0번으로 나뉜다. 1,000회 시뮬레이션에서는 톰슨 샘플링의 누적 후회(16.24)가 UCB1(59.96)의 3분의 1 이하였다. 재현성이 중요하면 UCB, 동시 요청이 몰리거나 피드백이 지연되면 톰슨 샘플링이 유리하다.',
    date: '2026-01-17',
    categories: ['Bandits & Personalization'],
    tags: ['UCB', 'Thompson Sampling', 'MAB'],
    contentUrl: 'posts/ucb_ts.md',
  },
  {
    id: 'disjoint-linucb',
    world: 'both',
    worldNote: 'LinUCB 같은 밴딧 기법은 무대를 구분하지 않는다. 닫힌 생태계는 자기 지면 노출을 직접 배정하며 쓰고, 열린 RTB의 광고주는 어떤 입찰에 참여할지 고르는 데 쓴다.',
    worldPractical: '담장 안에서는 로그인 기반 컨텍스트가 넉넉하고 노출을 직접 배정해 피드백도 항상 관측돼, Disjoint LinUCB가 상정하는 조건에 가장 가깝다. 열린 RTB에서는 패찰하면 그 요청의 재료 자체가 사라지고, 캠페인, 소재 교체가 잦아 계수가 쓸 만해지기 전에 arm이 먼저 사라지기도 한다. 그래서 열린 RTB일수록 캠페인 간 지식을 공유하는 Hybrid LinUCB 쪽으로 넘어갈 유인이 커진다.',
    title: 'Disjoint LinUCB: 광고마다 계수를 따로 배우면 무엇이 달라지나',
    excerpt: 'Disjoint LinUCB는 광고(arm)마다 계수를 따로 학습한다. 컨텍스트(연령대, 관심사, 저녁여부) 8건을 학습시키면 스포츠 광고는 관심사 계수 0.73, 육아 광고는 연령대 계수 0.70을 배워 같은 유저에게도 다른 점수를 낸다. 표준 라이브러리만으로 가우스-조던 소거법을 직접 짜 800회를 돌리면, 컨텍스트를 무시하는 UCB1보다 클릭이 38.7% 더 많다. 탐색 강도를 0.1, 1.0, 3.0으로 바꾸면 누적 클릭이 137, 172, 154건으로 달라진다. Sherman-Morrison 갱신, 콜드스타트, 피처 스케일 문제까지 다룬다.',
    date: '2026-01-20',
    categories: ['Bandits & Personalization'],
    tags: ['LinUCB', 'Contextual Bandit', 'MAB'],
    contentUrl: 'posts/disjoint-LinUCB.md',
  },
  {
    id: 'ad-serving-flow',
    world: 'open-rtb',
    worldNote: '이 글은 광고 요청 1건이 한 회사(예: DSP)의 서버 코드 안에서 지나가는 여덟 단계를 그린다. 열린 RTB 에서는 회사 사이를 오가는 시간이 따로 들어 예산이 늘 빠듯하다(8절). 닫힌 생태계에서는 여덟 단계가 모두 한 회사 안에서 일어나 지연이 전부 내 책임이 된다(9절).',
    worldPractical: '담장 안에서 일해도 이 글의 코드 경로(요청 파싱부터 응답 전송까지 여덟 단계와 응답 뒤의 로그 적재)는 거의 그대로 적용된다. 다만 네트워크 홉이 짧아 지연 예산 대부분을 계산 자체에 쓸 수 있고, 이론적으로는 그만큼 더 무거운 모델을 돌릴 여유가 생긴다. 대신 필터 순서 최적화와 비동기 로깅은 오히려 담장 안에서 더 직접적인 압력으로 작동한다 — 늦어지면 네트워크나 남의 회사를 탓할 수 없기 때문이다.',
    title: 'Ad Serving Flow: 후보 12만 건이 800건으로 좁혀지는 순서',
    excerpt: '광고 요청 1건이 응답으로 나가기까지, 서버 코드는 요청 파싱 → 후보 조회 → 피처 조회 → 필터링 → 점수 계산 → 랭킹과 낙찰 → 소재 조립 → 응답 전송의 여덟 단계를 통과한다. 로그 적재는 응답 뒤에 따로 간다. 이 글은 후보 120,000건이 필터링을 거쳐 800건까지 좁혀지는 깔때기와, 여덟 단계가 나눠 쓰는 45ms 지연 예산을 가데이터로 재구성한다. 파이썬으로 필터 순서를 바꿔 보면 최종 결과는 같아도 처리 비용이 8.84배 벌어지고, 나쁜 순서 하나로 45ms 타임아웃을 넘긴다는 것까지 직접 계산해 확인한다.',
    date: '2026-01-25',
    categories: ['Bidding & Auction'],
    tags: ['Ad Ecosystem', 'DSP', 'SSP', 'RTB'],
    contentUrl: 'posts/ad-serving-flow.md',
    series: 'getting-started'
  },
  {
    id: 'ucb-family',
    world: 'both',
    worldNote: 'UCB 계열 알고리즘은 무대를 구분하지 않는 순수 기법이다. 닫힌 생태계는 자기 지면에 띄울 광고를 고르는 데, 열린 RTB의 광고주는 참여할 입찰을 고르는 데 쓴다 — 적용 지점만 다르다.',
    worldPractical: '담장 안에서는 로그인 데이터 덕에 컨텍스트 피처가 풍부해, LinUCB, Hybrid LinUCB가 이론이 아니라 실제로 이득을 낸다. 신규 소재가 잦은 지면이라면 Hybrid의 공유 파라미터로 콜드스타트를 줄이는 설계를 검토할 만하다. 다만 소재 몇 개짜리 배너처럼 컨텍스트가 별 의미 없는 자리에서는, 굳이 행렬 연산을 늘리지 않고 UCB1만으로 충분한 경우도 많다.',
    title: 'UCB 계열: UCB1이 맥락을 못 보는 자리와 LinUCB가 메우는 자리',
    excerpt: '소재 하나가 어느 지면, 어느 시간대에 걸리느냐에 따라 클릭률이 달라지는데, UCB1은 그 맥락을 아예 못 본다. 그래서 ‘평균적으로 좋은’ 소재 하나만 계속 밀고, 4,000회를 돌려도 두 소재를 1,943 대 2,057로 거의 반씩 나눠 쓴다. 맥락별로 따로 배우게 하면 같은 4,000회에서 클릭이 192회에서 245회로 27.6% 늘어난다. 이 격차가 LinUCB를 부른 이유다. 여기에 arm마다 데이터가 흩어져 새 소재가 오래 헤매는 문제를 공유 파라미터로 푸는 Hybrid LinUCB까지, UCB1에서 갈라져 나온 계보를 문제에서 해법으로 짚는다.',
    date: '2026-02-01',
    categories: ['Bandits & Personalization'],
    tags: ['UCB', 'LinUCB', 'MAB', 'Contextual Bandit'],
    contentUrl: 'posts/ucb-family.md',
  },
];

// 읽는 순서(시리즈). 순서는 여기 한 곳에서만 관리한다(데모 learning-path와 동일 사상).
const series = {
  'mlops-track': {
    title: '모델 운영 트랙',
    desc: '만든 모델을 매일 굴리는 자리 — 새벽 학습 파이프라인과 백필, 지난주 모델 재현, 컨테이너와 CI 검사, 추론 서버가 뜨는 41초, 카나리 배포와 14분 롤백, 스트림 윈도우와 워터마크, 미리 계산해 둘 것과 서빙 비용, 분산 학습과 서빙 도구, 그리고 첫 추론 서버를 직접 짜기까지 신입 지훈 씨의 열 주를 따라갑니다',
    posts: ['training-pipeline-dag', 'model-versioning-reproducibility', 'container-ci-pipeline', 'inference-server', 'model-deployment-rollback', 'stream-window-aggregation', 'batch-vs-realtime-inference', 'distributed-training', 'bentoml-model-serving', 'model-api-from-training-script'],
  },
  'judgment-track': {
    title: '판단, 측정 트랙',
    desc: '모델을 만든 다음의 문제 — 어떤 지표를 믿을지, 배포 전에 로그로 어떻게 채점할지, 내 데이터가 어떻게 오염되는지, 광고가 진짜 만든 몫은 얼마인지, 신호가 줄어드는 세계에서 무엇이 먼저 빠지는지',
    posts: ['offline-metrics-gauc', 'offpolicy-evaluation', 'doubly-robust', 'feedback-loop-bias', 'feedback-loop-remedies', 'uplift-incrementality', 'privacy-signal-loss'],
  },
  'kakao-adtech': {
    title: '카카오 광고 사례 트랙',
    desc: '비즈보드, 모먼트, 키워드광고 같은 실제 카카오 광고 상품을, 블로그가 다룬 광고 기술 개념과 하나씩 연결해 읽는 응용 트랙(상품 → 예측, 타겟팅 → 입찰, 측정)',
    posts: ['kakao-ads-products', 'kakao-ads-prediction-targeting', 'kakao-ads-bidding-measurement'],
  },
  'causal-inference-track': {
    title: '인과추론 트랙',
    desc: '상관과 인과의 차이부터, 실험을 못 할 때 효과를 캐내는 도구들(RCT, DiD, RDD, IV)까지',
    posts: ['causal-inference-101', 'rct-randomized-experiment', 'difference-in-differences', 'regression-discontinuity', 'instrumental-variables'],
  },
  'getting-started': {
    title: '광고 시스템 입문 경로',
    desc: '배경지식 없이 시작해 광고 생태계 전체를 한 바퀴',
    posts: ['adtech-30min-primer', 'ad-serving-flow', 'ad-network-vs-exchange', 'ecpm-ranking', 'ltv-ad-ranking'],
  },
  'bandits-track': {
    title: '밴딧 & 개인화 트랙',
    desc: 'A/B vs 밴딧 → MAB 기초 → UCB/TS → Contextual',
    posts: ['ab-test-vs-mab', 'mab-summary', 'exploration-exploitation', 'ucb-vs-ts', 'ucb-family', 'TS-linTS', 'disjoint-linucb'],
  },
  'modeling-track': {
    title: '예측 모델링 트랙',
    desc: 'CTR 모델 진화 → 보정 → 멀티태스크 → 편향 보정',
    posts: ['deep-ctr-models', 'behavior-sequence-attention', 'din-architecture', 'dcn-vs-din-slot', 'calibration', 'multi-task-learning', 'negative-sampling-bias', 'position-bias-ultr', 'position1-pairwise-ltr'],
  },
  'ml-infra-track': {
    title: 'ML 인프라 트랙',
    desc: '로그 수집 → 피처스토어 → 검색 → 서빙 → 온라인 학습, 데이터에서 모델까지',
    posts: ['ad-log-pipeline', 'ad-log-system', 'feature-store-serving', 'two-tower-retrieval', 'two-tower-training', 'model-serving-architecture', 'online-learning-delayed-feedback'],
  },
  'targeting-track': {
    title: '타겟팅 & 오디언스 트랙',
    desc: '마케터 서연 씨의 첫 캠페인을 따라 타겟팅이 일어나는 자리, 세그먼트와 오디언스, 맞춤타겟, Lookalike, 리타겟팅과 빈도 상한, 후보풀 질문 여덟과 그 그림, 캠페인 칸이 쓰이는 단계까지 기초 일곱 편을 카드 그림과 예시 표로 읽고, 그 뒤에 심화 두 편으로 넘어갑니다',
    posts: ['targeting-basics', 'audience-and-segments', 'lookalike-basics', 'retargeting-frequency-cap', 'candidate-pool-questions', 'candidate-pool-basics', 'campaign-setup-flow',
      'audience-segmentation', 'lookalike-modeling'],
  },
  'targeting-model-track': {
    title: '타겟팅 모델 트랙',
    desc: '마케터 서연 씨가 화면에서 본 타겟팅의 뒤에서 모델이 하는 일. 지훈 씨가 13주째부터 유저 프로파일 피처, 관심사 분류, Lookalike 계산, 전환 예측 타겟, 컨텍스추얼, 자연어 오디언스를 한 주에 하나씩 엽니다',
    posts: ['user-profile-features', 'interest-classification', 'lookalike-computation', 'pcvr-based-targeting', 'contextual-targeting', 'natural-language-audience'],
  },
  'llm-basics-track': {
    title: 'LLM 기초 트랙',
    desc: '지훈 씨가 19주째부터 LLM 을 처음 만집니다. 호출 한 번, 모델 고르기, 프롬프트, 구조화 출력, 임베딩, RAG, 에이전트 루프, 판정, 비용을 한 주에 하나씩 엽니다',
    posts: ['llm-first-call', 'llm-model-selection', 'prompting-chain-of-thought', 'structured-output', 'embeddings-vector-search', 'rag-basics', 'tool-use-agent-loop', 'llm-as-a-judge', 'llm-cost-cache-nondeterminism'],
  },
  'llm-ads-track': {
    title: 'LLM 광고 응용 트랙',
    desc: '지훈 씨가 28주째부터 서연 씨 캠페인에 LLM 을 붙입니다. 타겟 조건, 유저 검색, 키워드, 라벨과 랭커, 카피와 판정, 에이전트를 한 주에 하나씩 엽니다',
    posts: ['nl-to-targeting-query', 'users-as-documents', 'keyword-expansion-strategies', 'interest-audience-library', 'llm-labels-code-ranker', 'llm-labeling-distillation', 'llm-user-embedding-features', 'grounded-ad-copy-generation', 'generated-copy-judging-system', 'advertiser-agent-mcp', 'workflow-vs-autonomous-loop', 'generative-retrieval-semantic-id', 'coding-agent-experiments'],
  },
  'llm-training-track': {
    title: 'LLM 학습 트랙',
    desc: '지훈 씨가 41주째부터 LLM 과 임베딩 모델을 직접 학습합니다. SFT 와 DPO, 보상 모델과 RLHF, 지식 증류, 임베딩 파인튜닝을 한 주에 하나씩 엽니다',
    posts: ['sft-and-dpo', 'rlhf-rlaif-grpo-reward-model', 'knowledge-distillation', 'embedding-model-finetuning'],
  },
  'advanced-bidding-track': {
    title: '입찰, 생태계 심화 트랙',
    desc: '생태계 구조 → 개발 레이어 → 자동입찰, 페이싱 → 입찰 셰이딩',
    posts: ['walled-garden', 'adtech-dev-layers', 'auto-bidding-pacing', 'bid-shading-censored'],
  },
  'interview-track': {
    title: 'ML 엔지니어 면접 트랙',
    desc: '광고 ML 면접에서 반복되는 질문 74개와 모범답안 — 모델링, 실험/측정, 시스템 설계 셋으로 나눠, 답의 근거를 실행되는 코드로 확인한다',
    posts: ['interview-ml-modeling', 'interview-experiment-metrics', 'interview-system-design'],
  },
  'algorithm-track': {
    title: '알고리즘 코딩테스트 트랙',
    desc: '복잡도를 직접 측정해 보는 것부터 배열, 해시, 정렬, 이분탐색, 스택큐, 트리, 힙, 그래프, DP까지 — 회차별 상태 변화를 그림과 실행 출력으로 따라가는 코딩테스트 준비',
    posts: ['algorithm-complexity-array', 'algorithm-hash-sort', 'algorithm-binary-search-stack',
            'algorithm-tree-heap', 'algorithm-graph-search', 'algorithm-dp-greedy',
            'algorithm-coding-test-toolkit', 'algorithm-solving-steps',
            'algorithm-practical-live-coding', 'algorithm-think-aloud',
            'algorithm-more-structures', 'algorithm-ml-coding', 'algorithm-lesson-bfs',
            'algorithm-lesson-hash-map', 'algorithm-lesson-two-pointers',
            'algorithm-lesson-sliding-window', 'algorithm-lesson-binary-search',
            'algorithm-lesson-heap-top-k', 'algorithm-lesson-tree-bst',
            'algorithm-lesson-heap-internals', 'algorithm-lesson-dfs-backtracking',
            'algorithm-lesson-dp-intro'],
  },
  'engineering-foundations': {
    title: '엔지니어링 기초 트랙',
    desc: '신입 지훈 씨가 첫 API 를 만들고, 그 API 가 받은 클릭 한 건이 Kafka 를 지나 학습 데이터가 되기까지 — API 두 편, 요청이 오는 길, 파이프라인 다섯 편을 같은 클릭 하나로 이어 읽습니다',
    posts: ['git-practical-guide', 'software-architecture-patterns', 'kubernetes-networking',
      'api-basics', 'api-kinds-and-contracts', 'gateway-ingress-router',
      'pipeline-push-and-pull', 'log-hops-to-kafka', 'kafka-log-pipeline',
      'data-pipeline-design', 'data-distribution-layer', 'hadoop-hive-basics', 'data-handoff-methods',
      'hadoop-hive-spark-roles'],
  },
};

// 홈 "시작하기" 레일 순서(큐레이션). featured와 독립적으로 시퀀스를 정한다.
const startHere = ['adtech-30min-primer', 'adtech-ecosystem-map', 'ad-serving-flow'];

// ML 엔지니어 트랙 — pCTR/pCVR 실무 커리큘럼 (ml-track.html 렌더용).
// posts의 id만 참조한다(검증기가 존재 여부 확인). 3단계는 신규 글이 늘며 채워진다.
const mlTrack = {
  title: 'ML 엔지니어 트랙',
  subtitle: 'pCTR/pCVR 실무 커리큘럼 — 광고 ML 의 핵심을 입문부터 심화까지 다룹니다. 처음 보는 독자도 순서대로 읽을 수 있습니다.',
  stages: [
    {
      id: 'stage-1',
      title: '1단계, 입문 — 예측이 돈이 되는 원리',
      goal: '이 단계를 마치면: pCTR/pCVR이 무엇이고, 왜 절대값(보정)이 중요하며, 어떤 모델로 맞히는지 큰 그림이 잡힙니다.',
      posts: ['pctr-prediction', 'ecpm-ranking', 'calibration', 'pcvr-modeling', 'deep-ctr-models'],
    },
    {
      id: 'stage-2',
      title: '2단계, 실무 — 데이터에서 서빙까지',
      goal: '이 단계를 마치면: 로그가 모델이 되기까지의 파이프라인과, 실서비스의 편향, 지연 문제를 다룰 수 있습니다.',
      posts: ['ad-log-pipeline', 'feature-store-serving', 'model-serving-architecture',
        'serving-latency-throughput', 'negative-sampling-bias',
        'online-learning-delayed-feedback', 'position-bias-ultr', 'multi-task-learning', 'two-tower-retrieval', 'two-tower-training'],
    },
    {
      id: 'stage-3',
      title: '3단계, 심화 — 탐색과 확장',
      goal: '이 단계를 마치면: 탐색-활용부터 피처 실전, 지표 운영, 실험 설계까지 실무 전체가 이어집니다. 앞 두 단계가 “무엇을 어떻게 만드나”였다면, 여기는 “만든 것을 어떻게 굴리고 판단하나”입니다. 타겟팅 모델 두 편도 여기서 읽습니다.',
      posts: ['exploration-exploitation', 'cold-start-pctr', 'ctr-feature-engineering',
        'embedding-table-ops', 'model-monitoring',
        'model-ab-testing', 'conversion-definition',
        'bid-shading-censored', 'auto-bidding-pacing', 'ltv-ad-ranking',
        'lookalike-computation', 'pcvr-based-targeting'],
    },    {
      id: 'stage-4',
      title: '4단계, 판단 — 무엇을 믿고 무엇을 배포하나',
      goal: '이 단계를 마치면: 오프라인 지표가 무엇을 측정하는지 알고, 배포 전에 로그로 정책을 채점하고, 내 학습 데이터가 스스로 오염되는 경로를 막고, 광고가 실제로 만든 몫을 구분할 수 있습니다. 앞 세 단계가 “만들고 굴리는” 이야기였다면 여기는 “믿을지 말지 정하는” 이야기입니다.',
      posts: ['offline-metrics-gauc', 'offpolicy-evaluation', 'doubly-robust', 'feedback-loop-bias', 'feedback-loop-remedies',
        'uplift-incrementality', 'privacy-signal-loss'],
    },
    {
      id: 'stage-5',
      title: '5단계, 운영 — 만든 모델을 매일 굴린다',
      goal: '이 단계를 마치면: 새벽에 도는 학습 파이프라인을 읽고, 지난주 모델을 다시 만들고, CI 검사를 지나 이미지를 올리고, 1% 로 배포해 게이트가 닫히면 되돌리고, 실시간 피처의 윈도우를 정하고, 무엇을 미리 계산해 둘지와 GPU 를 몇 장 쓸지를 정하고, 새 모델을 도구로 띄울지 직접 짤지를 예산 숫자로 고를 수 있습니다. 앞 네 단계가 “무엇을 만들고 무엇을 믿나”였다면 여기는 “그것을 매일 어떻게 굴리나”입니다.',
      posts: ['training-pipeline-dag', 'model-versioning-reproducibility', 'container-ci-pipeline', 'inference-server', 'model-deployment-rollback', 'stream-window-aggregation', 'batch-vs-realtime-inference', 'distributed-training', 'bentoml-model-serving', 'model-api-from-training-script'],
    },
    {
      id: 'stage-6',
      title: '6단계, LLM 기초와 학습 — 호출 한 번부터 선호 학습과 증류까지',
      goal: '이 단계를 마치면: LLM 을 부르고, 답을 JSON 으로 받아 코드가 검사하게 할 수 있습니다. 문서를 넣어 답하게 하고, 도구를 고르게 하고, 답을 채점하고, 하루 비용을 셀 수 있습니다. 선호 쌍으로 모델을 학습하고, 보상 모델의 버릇을 찾고, 큰 모델을 작은 모델로 옮길 수 있습니다. 임베딩 모델도 클릭한 쌍으로 파인튜닝할 수 있습니다.',
      posts: ['llm-first-call', 'llm-model-selection', 'prompting-chain-of-thought', 'structured-output', 'embeddings-vector-search', 'rag-basics', 'tool-use-agent-loop', 'llm-as-a-judge', 'llm-cost-cache-nondeterminism', 'sft-and-dpo', 'rlhf-rlaif-grpo-reward-model', 'knowledge-distillation', 'embedding-model-finetuning'],
    },
    {
      id: 'stage-7',
      title: '7단계, LLM 광고 응용 — 자연어 타겟부터 에이전트까지',
      goal: '이 단계를 마치면: 자연어 요청을 조건과 명단으로 바꾸고, 키워드와 오디언스를 LLM 으로 넓힐 수 있습니다. LLM 라벨로 랭커와 학생 모델을 만들고, 카피를 쓰고 판정할 수 있습니다.',
      posts: ['nl-to-targeting-query', 'users-as-documents', 'keyword-expansion-strategies', 'interest-audience-library', 'llm-labels-code-ranker', 'llm-labeling-distillation', 'llm-user-embedding-features', 'grounded-ad-copy-generation', 'generated-copy-judging-system', 'advertiser-agent-mcp', 'workflow-vs-autonomous-loop', 'generative-retrieval-semantic-id', 'coding-agent-experiments'],
    },

  ],
};

// 글의 "무대"(경매 위치) 렌더용 메타. 값(id)은 data/taxonomy.json 의 worlds 와 동일(단일 소스).
// 'na'(광고 경매 무관)는 배지를 그리지 않으므로 여기 없음 → getWorldMeta 가 null 반환.
const WORLD_META = {
  'open-rtb':      { label: '열린 RTB', short: '남의 경매에 입찰',    tip: '외부 DSP가 남의 실시간 경매에 입찰. 패찰하면 경쟁가를 못 봄(censored).' },
  'walled-garden': { label: '닫힌 생태계',  short: '한 회사의 경매',    tip: '한 회사가 인벤토리, 경매, 데이터를 소유. 경매를 직접 돌려 모든 입찰을 관측.' },
  'both':          { label: '공통',     short: '두 시장 모두',      tip: '두 세계 다 쓰는 기법. 데이터, 전제만 다름.' },
};
function getWorldMeta(world) { return WORLD_META[world] || null; }
// post.world 는 문자열('open-rtb') 또는 배열(['open-rtb','walled-garden']) 둘 다 허용.
// 렌더용으로 항상 배열 반환('na', 미지정은 배지 없음 → 제외). 여러 세계를 다루는 글은 배지 여러 개.
function getWorldList(post) {
  if (!post || post.world == null) return [];
  const arr = Array.isArray(post.world) ? post.world : [post.world];
  return arr.filter(w => w && w !== 'na');
}

// Helper functions for data access
function getAllPosts() {
  return posts.slice().sort((a, b) => new Date(b.date) - new Date(a.date)); // slice로 원본 보존
}

// 옛 주소 → 현재 id. 한번 밖으로 나간 링크는 계속 살려 둔다(북마크, 검색엔진 인덱스).
// 'my-markdown-post'는 템플릿 기본 id가 그대로 고정되어 버린 자리였다.
const POST_ID_ALIASES = {
  'my-markdown-post': 'pcvr-modeling',
};

function getPostById(id) {
  const resolved = POST_ID_ALIASES[id] || id;
  return posts.find(post => post.id === resolved);
}

function getAllCategories() {
  const categories = new Set();
  posts.forEach(post => {
    post.categories.forEach(category => categories.add(category));
  });
  return Array.from(categories).sort();
}

function getAllTags() {
  const tags = new Set();
  posts.forEach(post => {
    post.tags.forEach(tag => tags.add(tag));
  });
  return Array.from(tags).sort();
}

function toList(v) { return !v ? [] : (Array.isArray(v) ? v.filter(Boolean) : [v]); }

// searchTerm + category/tag(문자열 또는 배열). facet 안에서는 OR, facet 사이에서는 AND.
function filterPosts(searchTerm, category, tag) {
  const cats = toList(category);
  const tags = toList(tag);
  const q = (searchTerm || '').toLowerCase();
  return posts.filter(post => {
    const matchesSearch = !q
      || post.title.toLowerCase().includes(q)
      || (post.excerpt || '').toLowerCase().includes(q)
      || (post.tags || []).some(t => t.toLowerCase().includes(q));
    const matchesCategory = cats.length === 0 || cats.some(c => post.categories.includes(c));
    const matchesTag      = tags.length === 0 || tags.some(t => post.tags.includes(t));
    return matchesSearch && matchesCategory && matchesTag;
  });
}

function sortPosts(list, mode) {
  const arr = list.slice();
  if (mode === 'oldest')   return arr.sort((a, b) => new Date(a.date) - new Date(b.date));
  return arr.sort((a, b) => new Date(b.date) - new Date(a.date)); // newest 기본
}

function getFeaturedPosts() { return posts.filter(p => p.featured); }

function getStartHerePosts() {
  const ordered = (typeof startHere !== 'undefined' ? startHere : []).map(getPostById).filter(Boolean);
  return ordered.length ? ordered : getFeaturedPosts();
}

function getSeries(id) {
  const s = series[id];
  if (!s) return null;
  return { id, ...s, posts: s.posts.map(getPostById).filter(Boolean) };
}

function getSeriesForPost(post) {
  if (!post) return null;
  const id = post.series || Object.keys(series).find(k => series[k].posts.includes(post.id));
  if (!id) return null;
  const r = getSeries(id);
  const i = r.posts.findIndex(p => p.id === post.id);
  if (i === -1) return null;
  return { ...r, index: i, position: i + 1, total: r.posts.length,
    prev: i > 0 ? r.posts[i - 1] : null, next: i < r.posts.length - 1 ? r.posts[i + 1] : null };
}

// Node(tooling) interop — 브라우저에선 module이 undefined라 no-op.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { posts, getAllPosts, getPostById, getAllCategories, getAllTags, filterPosts,
    sortPosts, getFeaturedPosts, getStartHerePosts, getSeries, getSeriesForPost, series, startHere,
    WORLD_META, getWorldMeta, getWorldList, mlTrack };
}
