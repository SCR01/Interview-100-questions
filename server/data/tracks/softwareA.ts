import type { RawQuestion } from '../types';

export const SOFTWARE_A: RawQuestion[] = [
  // === 20 CORE FUNDAMENTALS ===
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Amortized time complexity of dynamic array resizing',
    prompt: 'Why is appending to a dynamic array (like std::vector or JavaScript Array) O(1) amortized when resizing itself copies O(n) elements?',
    answer: 'Doubling capacity on overflow means each element is copied only O(1) times on average over a sequence of n appends. Total work across n insertions forms a geometric series n + n/2 + n/4 + ... < 2n, yielding O(1) amortized cost per append.',
    explanation: 'Amortized analysis averages the cost across a worst-case sequence of operations rather than a single operation. With the potential method (Φ = 2·size - capacity), cheap inserts bank credit that pays for the expensive copy step. Growing by a constant number of slots (+k) fails this property and degrades to O(n²).',
    example: 'Appending 1,000,000 items starting at capacity 1 triggers only 20 resizes and roughly 2,000,000 element copies total—about 2 copies per push.',
    codeExample: {
      language: 'typescript',
      title: 'Minimal doubling dynamic array',
      code: `class DynamicArray<T> {
  private buf = new Array<T>(4);
  length = 0;

  push(value: T): void {
    if (this.length === this.buf.length) {
      const next = new Array<T>(this.buf.length * 2);
      for (let i = 0; i < this.length; i++) next[i] = this.buf[i];
      this.buf = next;
    }
    this.buf[this.length++] = value;
  }
}`,
    },
    followUps: [
      'What happens if you shrink the array by half immediately at 50% capacity?',
      'Why do some runtimes choose a 1.5× growth factor instead of 2×?',
      'When is worst-case single-operation latency unacceptable despite O(1) amortized cost?',
    ],
    commonMistakes: [
      'Confusing amortized O(1) with average-case O(1) over random inputs.',
      'Forgetting that constant additive growth (+100 slots) causes quadratic total time.',
      'Shrinking eagerly at 50% load, causing thrashing on alternating push/pop.',
    ],
    tags: ['complexity', 'arrays', 'amortized'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Hash map collision resolution strategies',
    prompt: 'Compare separate chaining and open addressing in hash table design. What tradeoffs drive the choice in real standard libraries?',
    answer: 'Separate chaining stores colliding entries in linked lists or small trees per bucket, tolerating high load factors and simple deletions. Open addressing stores every entry inside one contiguous array using probing (linear, quadratic, or Robin Hood), improving CPU cache locality at the cost of sensitivity to clustering and tombstones.',
    explanation: 'On modern hardware, pointer chasing in linked lists triggers frequent L1/L2 cache misses. Linear probing or SwissTable-style SIMD metadata groups keep probes in the same cache line, making open addressing significantly faster when load factor stays below ~0.7–0.875.',
    example: 'Java HashMap uses chaining (upgrading buckets to red-black trees at ≥8 collisions); Rust HashMap and Go map use open-addressed SIMD/bucketed tables for cache efficiency.',
    codeExample: {
      language: 'python',
      title: 'Linear probing lookup',
      code: `def find_slot(keys, target):
    mask = len(keys) - 1
    idx = hash(target) & mask
    while keys[idx] is not None and keys[idx] != target:
        idx = (idx + 1) & mask
    return idx`,
    },
    followUps: [
      'Why does deletion in open addressing require tombstones or backward shifting?',
      'How does Robin Hood hashing reduce worst-case probe variance?',
      'What is a hash-flooding DoS attack and how does SipHash prevent it?',
    ],
    commonMistakes: [
      'Assuming hash map lookup is always strictly O(1) without discussing collision pathology.',
      'Deleting from an open-addressed table by setting the slot to null, breaking probe chains.',
    ],
    tags: ['hash-maps', 'cache-locality', 'data-structures'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Stack memory vs. heap memory allocation',
    prompt: 'What are the structural, lifetime, and performance differences between stack and heap memory?',
    answer: 'The stack is a thread-local LIFO region managed by moving a single stack pointer, making allocation and cleanup near-instantaneous and strictly tied to lexical scope. The heap is a shared pool managed by an allocator (or GC), supporting dynamic sizes and arbitrary lifetimes at the expense of indirection, synchronization, and fragmentation.',
    explanation: 'Escape analysis lets compilers such as Go and the JVM promote seemingly heap-allocated objects onto the stack when their reference never outlives the creating frame, eliminating GC pressure and improving spatial locality.',
    example: 'Returning a pointer to a local C stack variable creates a dangling pointer; returning a pointer to a local struct in Go causes the compiler to allocate it on the heap automatically.',
    followUps: [
      'How does a stack overflow happen and how do guard pages detect it?',
      'What causes heap fragmentation in long-running native services?',
      'How does thread-local caching (tcache in glibc / TCMalloc) speed up malloc?',
    ],
    commonMistakes: [
      'Claiming heap memory is always slower because of disk paging rather than allocator bookkeeping and cache misses.',
      'Thinking all objects in Java/Go always live on the heap regardless of escape analysis.',
    ],
    tags: ['memory', 'compilers', 'runtime'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'BFS vs. DFS traversal and shortest paths',
    prompt: 'When should you choose Breadth-First Search over Depth-First Search, and why does BFS guarantee shortest paths in unweighted graphs?',
    answer: 'BFS explores vertices in non-decreasing order of edge count using a FIFO queue, so the first time it visits a node in an unweighted graph is guaranteed to be via a shortest path. DFS uses a stack (or recursion) to go deep first, using O(h) memory on trees and suiting topological sort, cycle detection, and backtracking.',
    explanation: 'Because every edge has unit cost, the frontier queue forms concentric distance layers: no node at distance d+1 can be dequeued before all nodes at distance d are processed. In weighted graphs with non-negative edges, Dijkstra replaces the queue with a min-heap.',
    example: 'Finding minimum clicks between two wiki pages uses BFS; checking whether a dependency graph contains a cycle uses DFS with three-color marking (unvisited, visiting, done).',
    codeExample: {
      language: 'typescript',
      title: 'BFS shortest path distance',
      code: `function shortestPath(adj: Map<string, string[]>, start: string, goal: string): number {
  const queue: Array<[string, number]> = [[start, 0]];
  const seen = new Set([start]);
  for (let i = 0; i < queue.length; i++) {
    const [node, dist] = queue[i];
    if (node === goal) return dist;
    for (const next of adj.get(node) ?? []) {
      if (!seen.has(next)) {
        seen.add(next);
        queue.push([next, dist + 1]);
      }
    }
  }
  return -1;
}`,
    },
    followUps: [
      'Why should you mark a node visited on enqueue rather than dequeue?',
      'How does bidirectional BFS cut the search space dramatically?',
      'Why does naive recursive DFS fail on a chain of 100,000 nodes?',
    ],
    commonMistakes: [
      'Marking nodes visited after dequeuing, leading to duplicate queue entries and blowup.',
      'Using BFS on weighted graphs expecting shortest weighted paths.',
    ],
    tags: ['graphs', 'bfs', 'dfs'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Binary search boundary invariants',
    prompt: 'Why is binary search famously prone to off-by-one bugs, and what invariant eliminates them?',
    answer: 'Maintain a clear half-open or closed interval invariant—for example [lo, hi) where every index < lo is strictly false and every index >= hi is true—and update only lo = mid + 1 or hi = mid using mid = lo + Math.floor((hi - lo) / 2).',
    explanation: 'Formulating binary search as finding the first index where a monotonic predicate p(x) becomes true handles exact search, lower_bound, upper_bound, and rotated/answer-space search uniformly without ad-hoc break conditions.',
    example: 'Searching for the minimum server count that keeps latency under 200ms applies binary search on the answer space [1, maxServers] with predicate canMeetSlo(k).',
    codeExample: {
      language: 'python',
      title: 'Lower bound predicate binary search',
      code: `def first_true(lo: int, hi: int, pred) -> int:
    # Invariant: pred(hi) is conceptually True, answer in [lo, hi]
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if pred(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo`,
    },
    followUps: [
      'Why does (lo + hi) / 2 overflow in fixed-width signed integers?',
      'How do you adapt binary search for floating-point answers?',
      'When is a linear scan faster than binary search on small arrays?',
    ],
    commonMistakes: [
      'Mixing closed and half-open bounds, causing infinite loops when lo + 1 == hi.',
      'Forgetting that the predicate must be monotonic across the entire search interval.',
    ],
    tags: ['binary-search', 'algorithms', 'invariants'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Process vs. thread execution models',
    prompt: 'Explain the isolation and context-switching differences between OS processes and threads.',
    answer: 'A process owns an isolated virtual address space, file descriptor table, and security context. Threads inside the same process share heap memory and open descriptors while maintaining separate registers and call stacks, making thread creation and IPC much cheaper but exposing shared-state race conditions.',
    explanation: 'Switching between processes requires swapping page-table bases (CR3 on x86) and flushing or tagging TLB entries, hurting cache warmth. Threads share address mappings, so context switches only save registers and swap stacks—yet a crash in one thread tears down the whole process.',
    example: 'Browsers run tabs in separate processes for fault and security isolation, while a single tab uses worker threads for compositing, decoding, and audio.',
    followUps: [
      'What happens inside the kernel during a context switch?',
      'How do green threads/goroutines improve on OS threads for I/O-bound workloads?',
      'Which IPC mechanisms avoid kernel copies when sharing large buffers?',
    ],
    commonMistakes: [
      'Saying threads run in parallel automatically on single-core CPUs.',
      'Forgetting that thread-local storage exists even though the heap is shared.',
    ],
    tags: ['os', 'concurrency', 'processes'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Pass-by-value vs. pass-by-reference semantics',
    prompt: 'How does pass-by-sharing (used in Python, Java, and JavaScript) differ from true pass-by-reference (as in C++)?',
    answer: 'In pass-by-sharing (technically pass-by-value of object references), mutating the passed object affects the caller, but reassigning the parameter variable inside the callee never rebinds the caller’s variable. True pass-by-reference creates an alias to the caller’s storage slot so reassignment mutates the caller binding itself.',
    explanation: 'Distinguishing between mutating an object’s contents and rebinding a local name eliminates subtle bugs across Java, Python, Go, and TypeScript.',
    example: 'A JavaScript function that calls `arr.push(1)` modifies the caller’s array, whereas `arr = [1]` only redirects the local parameter.',
    codeExample: {
      language: 'cpp',
      title: 'True pass-by-reference vs pointer copy',
      code: `void rebindRef(int*& p, int* target) { p = target; } // updates caller's pointer
void rebindVal(int* p, int* target)  { p = target; } // updates local copy only`,
    },
    followUps: [
      'How does Go represent slices when passed to functions?',
      'Why do immutable data types make pass-by-sharing safer?',
    ],
    commonMistakes: [
      'Describing Java or JavaScript as "pass-by-reference for objects."',
      'Ignoring hidden copies when passing large structs by value in C++ or Rust.',
    ],
    tags: ['languages', 'semantics', 'memory'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Recursion, tail calls, and iteration',
    prompt: 'How do you decide between recursion and explicit iteration, and what does tail-call optimization actually require?',
    answer: 'Recursion mirrors inductive structures (trees, grammars, divide-and-conquer) cleanly, while iteration avoids call-stack overhead and overflow on deep inputs. Tail-call optimization reuses the current stack frame only when the recursive call is the very last operation with no pending computation or cleanup on return.',
    explanation: 'Languages like Scheme, Erlang, and OCaml guarantee TCO. Python and standard JVM bytecode intentionally omit general TCO to preserve informative stack traces and simplify security/runtime inspection.',
    example: 'A factorial written as `n * fact(n - 1)` is not tail-recursive because the multiplication happens after the recursive call returns; passing an accumulator makes it tail-recursive.',
    codeExample: {
      language: 'python',
      title: 'Iterative DFS replacing deep recursion',
      code: `def dfs_iterative(root):
    if not root:
        return []
    out, stack = [], [root]
    while stack:
        node = stack.pop()
        out.append(node.val)
        if node.right: stack.append(node.right)
        if node.left:  stack.append(node.left)
    return out`,
    },
    followUps: [
      'How do trampolines emulate tail calls in languages without TCO?',
      'Why do destructors/defer statements block tail-call elimination?',
    ],
    commonMistakes: [
      'Assuming every language with a compiler optimizes tail recursion automatically.',
      'Forgetting right-before-left push ordering in iterative preorder traversal.',
    ],
    tags: ['recursion', 'compilers', 'algorithms'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Stable vs. unstable sorting algorithms',
    prompt: 'What does sorting stability mean, why does it matter in real applications, and which standard sorts are stable?',
    answer: 'A sort is stable if two elements with equal keys keep their original relative order after sorting. Stability matters for multi-column sorting (e.g., sort by date, then stably by status) and deterministic UI lists. Merge sort and Timsort are stable; classic quicksort and heapsort are unstable.',
    explanation: 'Without stability, sorting a table by department after sorting by hire date scrambles the hire-date ordering inside each department. Python’s Timsort and Java’s object sort guarantee stability for this reason.',
    example: 'Radix sort relies critically on a stable inner sort (counting sort) at each digit position; an unstable inner sort breaks earlier digit ordering.',
    followUps: [
      'How can you force any unstable sort to behave stably using O(n) extra memory?',
      'Why does Timsort outperform textbook merge sort on nearly sorted data?',
    ],
    commonMistakes: [
      'Claiming quicksort is inherently fast in the worst case without randomized/median-of-three pivots or introsort fallback.',
      'Assuming Array.prototype.sort is unstable in modern JS (ES2019 mandated stability).',
    ],
    tags: ['sorting', 'algorithms', 'stability'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Balanced BSTs vs. hash tables for ordered queries',
    prompt: 'If hash tables give O(1) average lookup, when is a balanced binary search tree (or B-tree) the better choice?',
    answer: 'Use balanced trees whenever you need sorted iteration, range queries, predecessor/successor lookups, rank queries, or guaranteed O(log n) worst-case latency without rehashing pauses.',
    explanation: 'Hash functions intentionally destroy locality and ordering. Self-balancing trees (AVL, red-black, B+) preserve order invariants and support prefix scans, making them indispensable for database indexes, schedulers, and ordered maps.',
    example: 'Finding all log entries between 14:00 and 14:15 is O(log n + k) in a B-tree but requires a full O(n) scan in a hash table.',
    followUps: [
      'Compare AVL trees and red-black trees in read-heavy vs. write-heavy workloads.',
      'Why do on-disk databases prefer B+ trees over red-black trees?',
    ],
    commonMistakes: [
      'Choosing a hash map for range-heavy queries and sorting keys on every read.',
      'Ignoring worst-case rehashing latency in latency-sensitive loops.',
    ],
    tags: ['trees', 'b-trees', 'data-structures'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Heap / priority queue invariants and heapify cost',
    prompt: 'Why can building a binary heap from an unsorted array be done in O(n) rather than O(n log n)?',
    answer: 'Bottom-up Floyd heapify sifts nodes down starting from the last internal node (n/2 - 1). Half the nodes are leaves (0 swaps), a quarter sift at most 1 level, an eighth at most 2, so the total work sums to Σ (n / 2^(h+1)) · h ≤ n, which is O(n).',
    explanation: 'Inserting elements one by one pushes leaves upward where most nodes travel log n levels. Sifting down concentrates work on the few nodes near the root.',
    example: 'Finding the top-k largest elements out of n using a min-heap of size k runs in O(n log k) time and O(k) memory—ideal when k ≪ n.',
    codeExample: {
      language: 'python',
      title: 'Top-k streaming selection with min-heap',
      code: `import heapq

def top_k(nums, k):
    heap = []
    for x in nums:
        if len(heap) < k:
            heapq.heappush(heap, x)
        elif x > heap[0]:
            heapq.heapreplace(heap, x)
    return sorted(heap, reverse=True)`,
    },
    followUps: [
      'How do you support arbitrary element updates (decrease-key) efficiently?',
      'When would quickselect beat a heap for k-th largest?',
    ],
    commonMistakes: [
      'Using a max-heap of size n instead of a min-heap of size k for top-k queries.',
      'Assuming a binary heap lets you search arbitrary values faster than O(n).',
    ],
    tags: ['heaps', 'priority-queue', 'complexity'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Two-pointer and sliding window patterns',
    prompt: 'What property allows a sliding window to reduce an O(n²) subarray problem to O(n)?',
    answer: 'Monotonicity of the window validity condition: expanding the right boundary moves toward violating (or satisfying) a constraint, and shrinking the left boundary monotonically restores it, so each index enters and leaves the window at most once.',
    explanation: 'Because neither pointer ever moves backward, the inner while loop performs at most n total iterations across the entire outer loop, making total time O(n).',
    example: 'Longest substring without repeating characters or minimum window substring with positive counts works in O(n); subarrays with negative numbers targeting an exact sum break monotonicity and need prefix sums + hash map.',
    codeExample: {
      language: 'typescript',
      title: 'Longest substring without repeating characters',
      code: `function lengthOfLongestSubstring(s: string): number {
  const lastSeen = new Map<string, number>();
  let best = 0, left = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if ((lastSeen.get(ch) ?? -1) >= left) {
      left = lastSeen.get(ch)! + 1;
    }
    lastSeen.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    },
    followUps: [
      'Why does sliding window fail for subarray sum equals k with negative integers?',
      'How do you maintain the sliding window maximum in O(n) using a monotonic deque?',
    ],
    commonMistakes: [
      'Forgetting to check `lastSeen.get(ch) >= left`, causing the left pointer to jump backward.',
      'Assuming the nested while loop implies O(n²) complexity.',
    ],
    tags: ['sliding-window', 'two-pointers', 'algorithms'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Bit manipulation idioms and safe usage',
    prompt: 'Name three practical bit-manipulation operations used in real systems code and when readability should win over clever tricks.',
    answer: 'Common systems idioms include alignment masks (`x & (align - 1)` when align is a power of two), checking power-of-two (`x > 0 && (x & (x - 1)) === 0`), and compact permission/feature bitflags (`flags | READ`, `flags & WRITE`). Reserve them for hot paths, wire protocols, or allocators where semantics are obvious.',
    explanation: 'Two’s complement arithmetic means flipping the lowest set bit (`x & (x - 1)`) clears one set bit per step, powering popcount loops and Fenwick tree index traversal (`i += i & -i`).',
    example: 'Hash table indexing replaces expensive modulo `% capacity` with `& (capacity - 1)` by forcing capacity to always be a power of two.',
    followUps: [
      'How do you safely compute bitwise shifts without undefined behavior in C/C++?',
      'What does Brian Kernighan’s bit-counting algorithm do step by step?',
    ],
    commonMistakes: [
      'Using `x & (x - 1) == 0` without checking `x > 0` (incorrectly classifies 0 as a power of two).',
      'Ignoring operator precedence between `&` and `==` in C-family languages.',
    ],
    tags: ['bits', 'systems', 'low-level'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Unicode, UTF-8 encoding, and string length traps',
    prompt: 'Why is `str.length` rarely equal to the number of user-perceived characters in modern software?',
    answer: 'Strings store code units (UTF-8 bytes or UTF-16 units), not grapheme clusters. Non-BMP characters like emojis take 4 bytes in UTF-8 or a surrogate pair (2 units) in UTF-16, and combining marks or ZWJ sequences merge multiple code points into one visual glyph.',
    explanation: 'UTF-8 is self-synchronizing, ASCII-compatible, and endianness-independent, making it the standard wire and storage encoding. Slicing a UTF-8 buffer by byte offset can split a multi-byte character and corrupt output.',
    example: 'The family emoji or accented character `"é"` (U+0065 + U+0301) has different `.length` values depending on normalization form (NFC vs NFD) and encoding.',
    codeExample: {
      language: 'typescript',
      title: 'Grapheme-safe character counting',
      code: `const seg = new Intl.Segmenter('en', { granularity: 'grapheme' });
const countGraphemes = (text: string) => [...seg.segment(text)].length;
// countGraphemes('e\\u0301') === 1`,
    },
    followUps: [
      'How does UTF-8 encode a 2-byte, 3-byte, and 4-byte sequence?',
      'Why must user usernames or identifiers be normalized before uniqueness checks?',
    ],
    commonMistakes: [
      'Truncating strings at fixed byte indices without respecting character boundaries.',
      'Comparing unnormalized Unicode strings for equality or database uniqueness.',
    ],
    tags: ['unicode', 'utf8', 'strings'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Floating-point precision (IEEE 754)',
    prompt: 'Why does `0.1 + 0.2 !== 0.3` in IEEE 754 floating point, and how should financial values be represented instead?',
    answer: 'Binary floating point stores numbers as sign × significand × 2^exponent. Fractions like 1/10 and 2/10 are repeating binary fractions, so they round to the nearest representable 53-bit significand and accumulate small rounding error. Financial amounts should use exact decimal types (`DECIMAL`, `BigDecimal`) or integer minor units (cents).',
    explanation: 'Floating-point spacing grows proportionally with magnitude (ULP doubles every power of two). Above 2^53, IEEE 754 doubles can no longer even represent every consecutive integer—a notorious bug with 64-bit snowflake IDs in JSON/JavaScript.',
    example: 'Ledger systems store `$19.99` as integer `1999` (`currency: "USD"`) and apply explicit banker’s rounding only at display or allocation boundaries.',
    followUps: [
      'Why is `abs(a - b) < 1e-9` risky when numbers span vastly different magnitudes?',
      'What happens to a 64-bit database ID serialized as a JSON number into JavaScript?',
    ],
    commonMistakes: [
      'Using `FLOAT` or `DOUBLE` columns for monetary balances or tax math.',
      'Using equality checks on accumulated floating-point sums.',
    ],
    tags: ['ieee754', 'precision', 'finance'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Union-Find (Disjoint Set Union) fundamentals',
    prompt: 'How do path compression and union by rank give Union-Find nearly O(1) operations?',
    answer: 'Union by rank/size keeps tree height logarithmic by always attaching the shorter/smaller root under the taller/larger root. Path compression flattens visited nodes directly to the root during `find`. Together they achieve O(α(n)) amortized time per operation, where α is the inverse Ackermann function (≤ 4 for all practical n).',
    explanation: 'DSU excels at dynamic connectivity queries where edges arrive incrementally—such as Kruskal’s MST, equivalence classes, and network component merging.',
    example: 'Detecting whether adding a friendship edge merges two isolated social groups takes a single `union(u, v)` call.',
    codeExample: {
      language: 'typescript',
      title: 'DSU with path compression and union by size',
      code: `class DSU {
  parent: number[];
  size: number[];
  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.size = Array(n).fill(1);
  }
  find(x: number): number {
    if (this.parent[x] !== x) this.parent[x] = this.find(this.parent[x]);
    return this.parent[x];
  }
  union(a: number, b: number): boolean {
    let ra = this.find(a), rb = this.find(b);
    if (ra === rb) return false;
    if (this.size[ra] < this.size[rb]) [ra, rb] = [rb, ra];
    this.parent[rb] = ra;
    this.size[ra] += this.size[rb];
    return true;
  }
}`,
    },
    followUps: [
      'Why cannot standard DSU easily support edge deletion?',
      'What is the time complexity of path compression without union by rank?',
    ],
    commonMistakes: [
      'Comparing raw `parent[a] === parent[b]` instead of calling `find(a) === find(b)`.',
      'Forgetting to decrement a component counter only when `union` actually merges distinct sets.',
    ],
    tags: ['dsu', 'graphs', 'algorithms'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Dynamic programming: memoization vs. tabulation',
    prompt: 'What separates overlapping subproblems from divide-and-conquer, and when is top-down memoization better than bottom-up tabulation?',
    answer: 'Divide-and-conquer splits into independent subproblems (merge sort); DP has overlapping subproblems solved repeatedly. Top-down memoization visits only reachable states and mirrors the recurrence naturally. Bottom-up tabulation avoids recursion overhead, ensures predictable memory access, and enables space rolling (keeping only the previous row).',
    explanation: 'Every DP solution needs three components: precise state definition, transition equation, and base cases. Defining the state cleanly solves 80% of the problem.',
    example: 'For coin change with sparse target values, top-down memoization skips unreachable sums; for edit distance over two strings, bottom-up 2-row tabulation cuts space from O(mn) to O(min(m, n)).',
    followUps: [
      'How do you reconstruct the actual optimal path rather than just the numeric score?',
      'What indicates that a problem has optimal substructure?',
    ],
    commonMistakes: [
      'Starting code before stating the exact meaning of `dp[i][j]`.',
      'Using greedy heuristics on problems like arbitrary coin denominations where local optima fail globally.',
    ],
    tags: ['dp', 'memoization', 'algorithms'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Topological sorting and DAG cycle detection',
    prompt: 'Explain Kahn’s algorithm for topological sorting and how it naturally detects cycles.',
    answer: 'Kahn’s algorithm tracks the in-degree of every node, queues all nodes with in-degree 0, repeatedly pops a node to emit it and decrement its neighbors’ in-degrees, enqueuing any neighbor that drops to 0. If the emitted count is less than total vertices, the remaining nodes participate in or depend on a cycle.',
    explanation: 'Unlike DFS post-order reversal, Kahn’s algorithm is iterative (immune to stack overflow) and can be swapped to a min-heap to produce the lexicographically smallest valid order.',
    example: 'Build systems (Bazel, Make), database migration runners, and task schedulers use topological ordering to compute parallelizable execution waves.',
    followUps: [
      'How do you group tasks into parallel execution levels using Kahn’s algorithm?',
      'Why is topological ordering undefined for graphs containing directed cycles?',
    ],
    commonMistakes: [
      'Reversing edge direction so prerequisites appear after dependents.',
      'Forgetting to return an error when `result.length < numNodes`.',
    ],
    tags: ['dag', 'toposort', 'graphs'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Composition over inheritance',
    prompt: 'Why do experienced engineers favor object composition over deep inheritance hierarchies?',
    answer: 'Inheritance couples subclasses tightly to parent implementation details (fragile base class problem) and locks behavior statically at compile time. Composition delegates capabilities to small, replaceable collaborators behind interfaces, enabling runtime swaps, simpler testing, and flat dependency graphs.',
    explanation: 'Deep hierarchies fail whenever requirements combine orthogonally—such as a service client needing retry + logging + auth in arbitrary permutations—resulting in a combinatorial explosion of subclasses.',
    example: 'Instead of `RetryingAuthenticatedHttpClient extends AuthenticatedHttpClient extends HttpClient`, compose middleware wrappers implementing a single `Transport` interface.',
    followUps: [
      'When is inheritance genuinely the cleanest tool?',
      'Explain the Liskov Substitution Principle using a concrete violation (Square vs Rectangle).',
    ],
    commonMistakes: [
      'Using inheritance solely to reuse helper methods instead of modeling true behavioral substitutability.',
      'Over-abstracting a simple two-line delegation behind five unnecessary interfaces.',
    ],
    tags: ['oop', 'design', 'architecture'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'SOLID principles in practical engineering',
    prompt: 'Pick the two SOLID principles you find most impactful in everyday codebases and describe how they reduce change risk.',
    answer: 'Single Responsibility (one reason to change / one cohesive actor) isolates blast radius during feature edits, and Dependency Inversion (depend on stable abstractions, not volatile implementations) enables isolated unit tests and swappable infrastructure without rewriting domain logic.',
    explanation: 'Good boundaries align with axes of change rather than arbitrary class counts. Injecting a `Clock` or `PaymentGateway` interface into business rules lets tests run deterministically in milliseconds.',
    example: 'Extracting invoice tax calculation out of an HTTP controller allows unit-testing rounding rules directly without spinning up a database or web server.',
    followUps: [
      'When does strict adherence to Single Responsibility harm readability?',
      'How does Interface Segregation prevent bloated mock setups in tests?',
    ],
    commonMistakes: [
      'Reciting acronym definitions without tying them to concrete change or testing friction.',
      'Creating a 1:1 `FooInterface` for every trivial `Foo` class that has only one implementation.',
    ],
    tags: ['solid', 'maintainability', 'design'],
  },

  // === 20 TECHNICAL CONCEPTS ===
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'CPU caches, false sharing, and memory alignment',
    prompt: 'What is false sharing in multi-threaded programs and how can it destroy multi-core scalability even without locks?',
    answer: 'Modern CPUs transfer and invalidate memory in cache lines (typically 64 bytes). If two threads on different cores frequently write to independent variables that happen to reside on the same cache line, the cache-coherency protocol (MESI) bounces that line back and forth between cores, stalling both threads.',
    explanation: 'Even with zero shared logical state, hardware coherency operates at cache-line granularity. Separating hot per-thread counters with padding (`alignas(64)`) or thread-local aggregation eliminates cache-line ping-ponging.',
    example: 'Two threads incrementing `stats[0]` and `stats[1]` in an adjacent `int64[2]` array can run 5–10× slower than padding each counter to its own 64-byte slot.',
    codeExample: {
      language: 'cpp',
      title: 'Preventing false sharing with cache-line alignment',
      code: `struct alignas(64) PaddedCounter {
  std::atomic<uint64_t> value{0};
};
PaddedCounter perThread[8];`,
    },
    followUps: [
      'Explain the difference between spatial and temporal cache locality.',
      'How does struct-of-arrays (SoA) beat array-of-structs (AoS) for numeric loops?',
    ],
    commonMistakes: [
      'Assuming lock-free code automatically scales linearly across cores.',
      'Padding every tiny struct indiscriminately, wasting L1/L2 cache capacity.',
    ],
    tags: ['hardware', 'concurrency', 'performance'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Mutex, semaphore, and condition variable semantics',
    prompt: 'Distinguish between a mutex, a counting semaphore, and a condition variable, including why condition waits must always be inside a `while` loop.',
    answer: 'A mutex enforces exclusive ownership (only the locking thread unlocks it). A semaphore tracks a permit count to limit concurrent access or signal across threads without ownership. A condition variable lets threads sleep until a predicate guarded by a mutex becomes true—always checked in a `while` loop to guard against spurious wakeups and stolen conditions.',
    explanation: 'When a thread wakes from `cond.wait()`, another thread may have already consumed the item or altered the predicate before the woken thread reacquired the mutex. POSIX and JVM specs also explicitly allow spurious wakeups.',
    example: 'A bounded producer-consumer queue uses one mutex with two condition variables (`notFull` and `notEmpty`) so producers and consumers wake selectively.',
    codeExample: {
      language: 'go',
      title: 'Condition wait loop invariant',
      code: `mu.Lock()
for len(queue) == 0 && !closed {
    notEmpty.Wait()
}
if len(queue) > 0 {
    item := queue[0]
    queue = queue[1:]
    _ = item
}
mu.Unlock()`,
    },
    followUps: [
      'How does priority inversion happen and how does priority inheritance solve it?',
      'What is the difference between `signal()` and `broadcast()`?',
    ],
    commonMistakes: [
      'Using `if` instead of `while` around `wait()`.',
      'Holding a mutex while performing blocking network I/O.',
    ],
    tags: ['concurrency', 'synchronization', 'os'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Deadlock conditions and prevention strategies',
    prompt: 'State the four Coffman conditions for deadlock and describe two practical ways production systems prevent them.',
    answer: 'Deadlock requires mutual exclusion, hold-and-wait, no preemption, and circular wait. Breaking any single condition prevents deadlock—most commonly by enforcing a strict global lock acquisition ordering (breaking circular wait) or using timed `tryLock` with randomized backoff.',
    explanation: 'In database transactions, lock ordering (e.g., always lock account rows ordered by ascending `account_id`) prevents classic transfer deadlocks (`A→B` racing `B→A`).',
    example: 'If transfer(1, 2) and transfer(2, 1) both lock `min(a,b)` first and `max(a,b)` second, a cycle in the wait-for graph is mathematically impossible.',
    followUps: [
      'Differentiate deadlock from livelock and starvation.',
      'How do databases detect deadlocks when static lock ordering is impractical?',
    ],
    commonMistakes: [
      'Ignoring transitive lock ordering hidden inside callbacks or virtual method calls.',
      'Adding retries without jitter when resolving timed lock failures, causing livelock.',
    ],
    tags: ['deadlock', 'concurrency', 'reliability'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Garbage collection algorithms: mark-sweep, copying, generational',
    prompt: 'How do modern generational garbage collectors minimize pause times while reclaiming high allocation rates?',
    answer: 'Based on the weak generational hypothesis (most objects die young), generational GCs split memory into a small young generation collected rapidly by copying live survivors, and an older tenured generation collected less often via concurrent marking, incremental sweeping, or region-based compaction (G1/ZGC).',
    explanation: 'Copying collection costs time proportional to *live* objects rather than *allocated* objects, so a 98%-garbage nursery finishes in milliseconds with zero fragmentation.',
    example: 'ZGC and Shenandoah use read/load barriers and colored pointers to relocate objects concurrently while application threads keep running, keeping pauses sub-millisecond.',
    followUps: [
      'Why do write barriers exist in generational collectors?',
      'What causes a memory leak even inside a garbage-collected runtime?',
    ],
    commonMistakes: [
      'Assuming GC eliminates all memory leaks (unbounded caches, global listeners, and closures still retain live references).',
      'Misdiagnosing high allocation rate in tight loops as a GC bug.',
    ],
    tags: ['gc', 'jvm', 'runtime'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Virtual memory, paging, and page faults',
    prompt: 'How does virtual memory isolate processes and enable memory-mapped files (`mmap`)?',
    answer: 'The OS and MMU translate each process’s virtual addresses to physical frames via multi-level page tables cached in the TLB. Mapping a file via `mmap` wires virtual pages directly to the OS page cache, letting reads/writes bypass explicit `read()` copies and load pages lazily on minor page faults.',
    explanation: 'Minor page faults resolve in RAM (updating a page table entry). Major page faults require fetching bytes from disk or swap, which is orders of magnitude slower.',
    example: 'Databases like LMDB and SQLite WAL leverage `mmap` for zero-copy reads, though they must handle eviction stalls carefully when working sets exceed RAM.',
    followUps: [
      'What is copy-on-write (CoW) in `fork()` and why is it fast?',
      'How do huge pages (2MB/1GB) reduce TLB misses?',
    ],
    commonMistakes: [
      'Confusing virtual memory size (VSZ) with actual resident RAM usage (RSS).',
      'Treating every page fault as a disk read.',
    ],
    tags: ['os', 'virtual-memory', 'systems'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Design patterns: Strategy, Observer, Adapter, Decorator',
    prompt: 'Compare Decorator and Proxy patterns structurally and semantically—why do people confuse them?',
    answer: 'Both wrap an object implementing the same interface. Decorator layers composable behavior added dynamically by the caller (e.g., buffered + compressed stream). Proxy controls access to a target object (lazy initialization, auth check, remote RPC stub, caching) while typically managing its lifecycle transparently.',
    explanation: 'Pattern intent matters far more than class diagrams. Strategy swaps algorithms; Adapter translates between incompatible interfaces; Observer broadcasts state changes without coupling publishers to subscribers.',
    example: 'Java’s `BufferedInputStream(new GzipInputStream(fileStream))` is Decorator; a gRPC client stub or ORM lazy-loading entity wrapper is Proxy.',
    followUps: [
      'What happens to debuggability when five decorators are stacked carelessly?',
      'How does the Observer pattern cause memory leaks if unsubscribe is omitted?',
    ],
    commonMistakes: [
      'Forcing Gang of Four patterns into problems that a plain higher-order function solves cleanly.',
      'Conflating Adapter (changes interface) with Decorator (preserves interface).',
    ],
    tags: ['patterns', 'architecture', 'design'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Compiler vs. interpreter vs. JIT execution',
    prompt: 'How does Just-In-Time (JIT) compilation achieve speeds competitive with ahead-of-time compiled languages?',
    answer: 'A JIT starts executing bytecode quickly via an interpreter while profiling real runtime behavior (hot loops, concrete types, branch probabilities). It then compiles hot paths to native machine code using speculative optimizations like devirtualization and inline caching—with deoptimization guards if assumptions ever break.',
    explanation: 'AOT compilers cannot observe dynamic call-site distributions unless given PGO profiles. V8, HotSpot, and LuaJIT exploit live type feedback to inline polymorphic calls directly.',
    example: 'In V8, keeping object property shapes consistent (hidden classes) keeps inline caches monomorphic, avoiding slow dictionary lookups.',
    followUps: [
      'Why do JVM/Node services suffer cold-start warm-up latency?',
      'What triggers a JIT deoptimization bailout?',
    ],
    commonMistakes: [
      'Claiming interpreted languages are always fundamentally slower than compiled ones without considering JITs.',
      'Overlooking memory footprint costs of JIT code caches.',
    ],
    tags: ['compilers', 'jit', 'performance'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Immutability and structural sharing',
    prompt: 'How do persistent immutable data structures avoid copying the entire collection on every update?',
    answer: 'They represent collections as shallow trees (like HAMTs or bit-partitioned vector tries) and copy only the O(log n) nodes along the path from root to the modified leaf while reusing all unchanged subtrees via structural sharing.',
    explanation: 'Immutable structures eliminate defensive copying, race conditions on reads, and accidental aliasing bugs, enabling instant undo/redo snapshots and cheap equality checks by reference.',
    example: 'Clojure vectors and Immutable.js `Map` use branching factor 32, so even a million-element structure has tree depth ~4.',
    followUps: [
      'Why does structural sharing simplify concurrency and snapshot backups?',
      'Where do persistent structures lose to mutable in-place arrays?',
    ],
    commonMistakes: [
      'Equating immutability with calling `structuredClone()` on every update.',
      'Assuming `Object.freeze` in JavaScript performs a deep freeze.',
    ],
    tags: ['functional', 'immutability', 'data-structures'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Trie (prefix tree) vs. hash map for autocomplete',
    prompt: 'When does a trie beat a hash table for string workloads, and how do radix trees reduce its memory overhead?',
    answer: 'A trie supports O(L) prefix lookup, lexicographic enumeration, and longest-prefix matching independent of dictionary size. Standard tries waste memory on long unbranched chains; radix trees (compressed tries) collapse single-child chains into multi-character edge labels.',
    explanation: 'IP routing tables use longest-prefix radix trees, and Redis/search engines combine compact tries or FSTs (finite state transducers) to fit millions of terms tightly in RAM.',
    example: 'An autocomplete engine storing `"internationalization"` uses 20 node pointers in a naive trie but a single compressed edge in a radix tree.',
    codeExample: {
      language: 'python',
      title: 'Minimal trie prefix insert and check',
      code: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.end = False

def insert(root, word):
    cur = root
    for ch in word:
        cur = cur.children.setdefault(ch, TrieNode())
    cur.end = True`,
    },
    followUps: [
      'How do you rank top-5 suggestions per prefix without scanning the whole subtree?',
      'What is a Ternary Search Tree and when is it preferred?',
    ],
    commonMistakes: [
      'Allocating a fixed 26-element array per node when handling full Unicode or sparse alphabets.',
      'Forgetting the `end` marker so prefixes are misreported as complete words.',
    ],
    tags: ['trie', 'strings', 'autocomplete'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Testing pyramid: unit, integration, and E2E tradeoffs',
    prompt: 'How do you balance unit, integration, and end-to-end tests in a fast, trustworthy CI pipeline?',
    answer: 'Invest heavily in fast deterministic unit tests for domain rules, a solid layer of high-signal integration tests against real dependencies (containers for Postgres/Redis), and a thin slice of critical-path E2E tests covering revenue/auth journeys. Avoid heavy mocks that assert internal implementation details rather than observable behavior.',
    explanation: 'The goal of testing is confidence per unit of runtime and maintenance cost. Over-mocked unit tests stay green while real SQL queries or API contracts break; bloated E2E suites become flaky and stall deployments.',
    example: 'Running domain logic tests in 2 seconds, Testcontainers DB tests in 20 seconds, and 6 smoke E2E flows in 90 seconds keeps PR feedback tight.',
    followUps: [
      'How do contract tests replace fragile cross-service E2E environments?',
      'What makes a test flaky and how do you eliminate non-determinism?',
    ],
    commonMistakes: [
      'Chasing 100% line coverage with trivial getter/mock assertions.',
      'Using `sleep(500)` inside async tests instead of deterministic synchronization.',
    ],
    tags: ['testing', 'ci', 'quality'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Property-based testing and fuzzing',
    prompt: 'What bugs do property-based tests and fuzzers catch that hand-written example tests routinely miss?',
    answer: 'They generate hundreds or thousands of randomized or coverage-guided inputs to verify universal invariants (round-trip encoding, idempotency, monotonicity, crash freedom), uncovering edge cases humans rarely imagine—empty Unicode strings, integer overflows, malformed headers, and parser state confusion.',
    explanation: 'When a failure occurs, shrinking algorithms automatically reduce the counterexample to the minimal input that reproduces the bug.',
    example: 'Testing `decode(encode(x)) === x` with Hypothesis or fast-check quickly catches escaping and surrogate-pair bugs in custom serializers.',
    followUps: [
      'How does coverage-guided fuzzing (libFuzzer/AFL) differ from pure random generation?',
      'What makes a good invariant when you do not want to reimplement the algorithm as a test oracle?',
    ],
    commonMistakes: [
      'Asserting the exact same formula inside the property test (tautology).',
      'Not recording the random seed so CI failures become non-reproducible.',
    ],
    tags: ['testing', 'fuzzing', 'correctness'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Dependency injection vs. service locator',
    prompt: 'Why is constructor dependency injection generally safer than a global service locator?',
    answer: 'Constructor injection makes every component’s dependencies explicit in its type signature, enforces valid construction at compile time, and requires zero global mutable state in tests. A service locator hides dependencies inside method bodies and turns missing wiring into runtime failures.',
    explanation: 'Explicit wiring makes architectural coupling visible immediately: a constructor taking 9 dependencies strongly signals a class doing too much.',
    example: 'Passing `(repo, mailer, clock)` to `BillingService` prevents a surprise nil-pointer panic in production when a new feature secretly queries a global container.',
    followUps: [
      'Do you always need a reflection-based DI framework, or is manual wiring in `main()` enough?',
      'How do you avoid circular dependencies cleanly?',
    ],
    commonMistakes: [
      'Using reflection-heavy DI containers for small services where plain constructor calls are clearer.',
      'Injecting a `Container` object itself into domain services (disguised service locator).',
    ],
    tags: ['di', 'architecture', 'testing'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Error handling: exceptions vs. explicit Result types',
    prompt: 'Compare exception-based error handling with explicit `Result<T, E>` return values for expected domain failures.',
    answer: 'Explicit `Result` values make failure paths visible in function signatures and force callers to handle expected domain errors (invalid coupon, insufficient balance) without hidden control-flow jumps. Exceptions work well for truly unrecoverable/programmer faults (assertion violations, OOM) where aborting up to a top-level boundary is cleanest.',
    explanation: 'Using exceptions for routine control flow obscures which calls can fail and invites silent bugs when a catch block swallows errors too broadly or loses stack context.',
    example: 'Rust (`Result`), Go (`value, err`), and TypeScript discriminated unions model expected failures explicitly while reserving panics/throws for invariants.',
    codeExample: {
      language: 'typescript',
      title: 'Exhaustive Result union',
      code: `type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

function parsePort(raw: string): Result<number, 'INVALID_PORT'> {
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1 || n > 65535) {
    return { ok: false, error: 'INVALID_PORT' };
  }
  return { ok: true, value: n };
}`,
    },
    followUps: [
      'How do you wrap lower-level errors with context without leaking internal stack traces to users?',
      'When is failing fast better than returning a fallback default?',
    ],
    commonMistakes: [
      'Swallowing exceptions in empty `catch {}` blocks.',
      'Returning `null` ambiguously for both "not found" and "database error."',
    ],
    tags: ['errors', 'types', 'api-design'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Semantic versioning and backward compatibility',
    prompt: 'What constitutes a breaking change in a library or API beyond deleting a method signature?',
    answer: 'Breaking changes include behavioral contract shifts: tightening input validation, changing default values, throwing a new exception type, altering sort order or timing guarantees, changing serialized wire formats, or dropping supported runtime versions—even when compilation still succeeds.',
    explanation: 'Hyrum’s Law observes that with enough users, every observable behavior of an API becomes relied upon. Deprecating gracefully with dual-support windows protects downstream callers.',
    example: 'Returning `[]` instead of `null` or changing an enum string casing breaks clients silently despite identical HTTP status codes.',
    followUps: [
      'How do automated API diff tools detect accidental breaking changes in CI?',
      'What does the "expand and contract" pattern look like for public SDKs?',
    ],
    commonMistakes: [
      'Treating SemVer as strictly about compiler syntax rather than runtime semantics.',
      'Adding a new required field to an existing JSON request payload in a minor release.',
    ],
    tags: ['versioning', 'apis', 'contracts'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Type systems: nominal vs. structural typing',
    prompt: 'Compare nominal typing (Java, C#) and structural typing (TypeScript, Go interfaces) and show how to protect against ID mix-ups in structural systems.',
    answer: 'Nominal typing determines compatibility by explicit declared name/hierarchy; structural typing matches by shape (fields and methods). Structural systems reduce boilerplate coupling, but two distinct concepts sharing the same underlying primitive (like `UserId` and `OrderId` as `string`) can be swapped accidentally unless wrapped with branded/opaque types.',
    explanation: 'Branded types in TypeScript attach a phantom compile-time tag with zero runtime overhead, giving nominal safety where it matters most.',
    example: 'Preventing `charge(orderId, userId)` when the function expects `(userId, orderId)`.',
    codeExample: {
      language: 'typescript',
      title: 'Zero-cost branded nominal IDs',
      code: `type Brand<T, Name extends string> = T & { readonly __brand: Name };
type UserId = Brand<string, 'UserId'>;
type OrderId = Brand<string, 'OrderId'>;

const asUserId = (s: string) => s as UserId;
function fetchUser(id: UserId) { /* ... */ }`,
    },
    followUps: [
      'How does duck typing differ from static structural typing?',
      'What is variance (covariance vs. contravariance) in generic types?',
    ],
    commonMistakes: [
      'Using `any` or unchecked casts to silence structural mismatches instead of narrowing.',
      'Assuming TypeScript types exist at runtime for external JSON payloads.',
    ],
    tags: ['types', 'typescript', 'languages'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Git internals: blobs, trees, commits, and rebase safety',
    prompt: 'Explain Git’s content-addressed object model and why `git rebase` rewrites history while `git merge` preserves it.',
    answer: 'Git stores content-addressed objects (SHA-1/SHA-256 keyed): blobs (file bytes), trees (directory entries), and commits (tree pointer, parent commit IDs, metadata). Merge creates a new commit with two parents. Rebase replays commits onto a new base, generating brand-new commit hashes because parent pointers changed.',
    explanation: 'Understanding immutable objects clarifies why `git push --force-with-lease` is safer than `--force` on feature branches and why force-pushing shared `main` breaks collaborators.',
    example: 'If you accidentally rebase away a commit, `git reflog` recovers its SHA until garbage collection expires unreachable objects.',
    followUps: [
      'How does `git bisect` pinpoint a regression commit in O(log n) builds?',
      'What happens structurally during a fast-forward merge?',
    ],
    commonMistakes: [
      'Rebasing shared public branches that others have already branched from.',
      'Thinking Git stores diffs internally rather than compressed full snapshots with packfile deltas.',
    ],
    tags: ['git', 'internals', 'tooling'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Event-driven vs. request-response architectures',
    prompt: 'What tradeoffs appear when you replace synchronous RPC calls with asynchronous domain events?',
    answer: 'Events decouple producers from consumers, absorb traffic bursts, and allow independent fan-out to new subscribers. The tradeoff is eventual consistency, harder end-to-end debugging/tracing, duplicate delivery requiring idempotent consumers, and schema evolution discipline.',
    explanation: 'Synchronous RPC makes failure immediate and workflows obvious. Events excel when downstream reactions (sending emails, updating analytics, refreshing search indexes) should not block or fail the core transaction.',
    example: 'Checkout synchronously charges payment and writes the order, then emits `OrderPlaced` for fulfillment, receipts, and analytics.',
    followUps: [
      'How do you avoid losing an event if the DB commits right before the broker publish crashes?',
      'Differentiate event notification from event-carried state transfer.',
    ],
    commonMistakes: [
      'Using async events for steps where the caller strictly needs an immediate authoritative result.',
      'Skipping correlation/trace IDs across asynchronous hops.',
    ],
    tags: ['architecture', 'events', 'async'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Regular expressions and catastrophic backtracking (ReDoS)',
    prompt: 'Why can certain regexes freeze a single-threaded runtime like Node.js on short malicious strings, and how do you avoid ReDoS?',
    answer: 'Backtracking regex engines (PCRE, JS RegExp, Python `re`) explore nested quantifiers like `(a+)+$` exponentially when a match fails near the end, yielding O(2^n) CPU burn. Fix it by eliminating ambiguous overlapping quantifiers, using atomic groups/possessive quantifiers, or switching to linear-time NFA/DFA engines like RE2 or Rust’s `regex`.',
    explanation: 'On a 30-character string of `"a"` followed by `"!"`, `(a+)+$` triggers millions of backtracking steps, blocking the entire event loop.',
    example: 'Replacing `^([a-zA-Z0-9._-]+)+@` with a non-nested character class or dedicated email/URL parser eliminates exponential blowup.',
    followUps: [
      'Why do RE2/linear-time engines omit backreferences?',
      'How do input length caps reduce blast radius around regex validation?',
    ],
    commonMistakes: [
      'Copying complex regexes from forums without testing worst-case non-matching inputs.',
      'Using regex to parse nested structures like HTML or balanced JSON.',
    ],
    tags: ['regex', 'security', 'performance'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Time handling, monotonic clocks, and DST pitfalls',
    prompt: 'Why must timeouts and latency measurements always use a monotonic clock rather than wall-clock system time?',
    answer: 'Wall-clock time (`Date.now()`, `gettimeofday`) jumps forward or backward during NTP adjustments, VM pauses, or manual changes, causing negative durations or expired timeouts. Monotonic clocks (`performance.now()`, `clock_gettime(CLOCK_MONOTONIC)`) strictly advance and measure elapsed intervals accurately.',
    explanation: 'Persist timestamps in UTC (ISO-8601/epoch), keep IANA time zone IDs (`America/New_York`) for future scheduled events rather than fixed offsets (`-05:00`), and format for locale only at the UI edge.',
    example: 'Scheduling a recurring 9:00 AM standup as a fixed UTC offset breaks twice a year during daylight saving transitions.',
    followUps: [
      'What is a leap second and how does Google’s time smear handle it?',
      'Why do ambiguous local times happen when clocks "fall back"?',
    ],
    commonMistakes: [
      'Storing local wall times without timezone identifiers.',
      'Computing `end - start` with `Date.now()` for circuit breakers or SLIs.',
    ],
    tags: ['time', 'reliability', 'distributed'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Consistent hashing basics',
    prompt: 'Why does naive `hash(key) % N` fail when servers join or leave a cache cluster, and how does consistent hashing fix it?',
    answer: 'With modulo N, adding or removing one node remaps nearly `(N-1)/N` of all keys, causing a massive cache stampede. Consistent hashing places nodes and keys on a virtual ring so each key maps clockwise to the next node; changing N moves only roughly `K/N` keys. Virtual nodes balance load skew.',
    explanation: 'Without virtual nodes (vnodes), placing only 4 physical servers randomly on a ring produces wildly uneven arc lengths. Assigning 100–200 vnodes per server smooths variance dramatically.',
    example: 'When scaling a 10-node Memcached ring to 11 nodes, ~9% of keys migrate instead of ~91%.',
    followUps: [
      'Compare consistent hashing with Rendezvous (Highest Random Weight) hashing.',
      'How do you replicate a key across distinct physical failure domains on a ring?',
    ],
    commonMistakes: [
      'Forgetting virtual nodes, causing one machine to hold 40% of the keyspace.',
      'Assuming consistent hashing automatically eliminates hot-key overload.',
    ],
    tags: ['hashing', 'caching', 'distributed'],
  },

  // === 10 PRACTICAL SCENARIOS ===
  {
    category: 'scenarios',
    difficulty: 'Intermediate',
    title: 'Designing an O(1) LRU cache with TTL',
    prompt: 'Design an in-memory LRU cache supporting O(1) `get`, `put`, and lazy/active TTL expiration.',
    answer: 'Combine a hash map (`key -> node`) with a doubly linked list ordered from most-recent head to least-recent tail. Every `get` and `put` splices the node to the head in O(1); eviction drops the tail in O(1). Store `expiresAt` on each node using a monotonic clock and purge expired entries lazily on read plus periodically via sampled background sweeps.',
    explanation: 'For strict bounded memory when expired items sit unread, a separate min-heap or timing wheel can prune expired nodes without scanning the entire cache.',
    example: 'A session or config cache of 50,000 entries uses a dummy sentinel head/tail to eliminate null-pointer edge cases on list splices.',
    codeExample: {
      language: 'typescript',
      title: 'Concise O(1) LRU using JS Map insertion order',
      code: `class LRUCache<K, V> {
  private map = new Map<K, { value: V; exp: number }>();
  constructor(private capacity: number) {}

  get(key: K): V | undefined {
    const entry = this.map.get(key);
    if (!entry) return undefined;
    if (performance.now() > entry.exp) {
      this.map.delete(key);
      return undefined;
    }
    this.map.delete(key);
    this.map.set(key, entry);
    return entry.value;
  }

  put(key: K, value: V, ttlMs: number): void {
    if (this.map.has(key)) this.map.delete(key);
    this.map.set(key, { value, exp: performance.now() + ttlMs });
    if (this.map.size > this.capacity) {
      const oldest = this.map.keys().next().value!;
      this.map.delete(oldest);
    }
  }
}`,
    },
    followUps: [
      'How would you make this thread-safe without contending on a single global mutex?',
      'Why does LRU perform poorly under sequential full-table scans compared to LFU or W-TinyLFU?',
    ],
    commonMistakes: [
      'Updating `map.set(key, val)` in JS without deleting first (does not move the key to MRU order).',
      'Ignoring concurrency locks or sharding in multi-threaded languages.',
    ],
    tags: ['lru', 'caching', 'design'],
  },
  {
    category: 'scenarios',
    difficulty: 'Intermediate',
    title: 'Refactoring a 2,000-line God class safely',
    prompt: 'You inherit a 2,000-line legacy billing class with no tests and an urgent feature request. How do you refactor it without breaking production?',
    answer: 'Start with characterization tests capturing current observable behavior (including quirks), introduce clean seams around I/O and clock calls, then peel off one cohesive responsibility at a time behind the existing public facade using small, reviewable PRs before adding the new feature.',
    explanation: 'Big-bang rewrites freeze delivery and silently drop undocumented edge cases accumulated over years. Incremental strangler refactoring keeps production deployable every day.',
    example: 'First pin invoice totals for 30 golden historical payloads, extract `TaxCalculator` verbatim, verify green CI, ship, and only then implement the new regional tax rule.',
    followUps: [
      'How do you use shadow execution (dark reads/diffs) to verify the extracted module on live traffic?',
      'When do you stop refactoring and ship?',
    ],
    commonMistakes: [
      'Combining structural refactors and behavior changes inside the same commit.',
      'Rewriting from scratch without capturing existing edge cases first.',
    ],
    tags: ['refactoring', 'legacy', 'testing'],
  },
  {
    category: 'scenarios',
    difficulty: 'Senior',
    title: 'Thread-safe rate limiter (token bucket)',
    prompt: 'Implement an in-memory per-user token bucket rate limiter that refills continuously without spawning one timer per user.',
    answer: 'Store `{ tokens, lastRefill }` per key and compute refills lazily on each request: `elapsed * refillRate`, capped at `burstCapacity`. Synchronize updates per shard or with CAS loops, and expire idle buckets using an LRU or periodic sweep.',
    explanation: 'Lazy refill uses O(1) CPU per request and zero background timers, scaling effortlessly to millions of distinct keys.',
    example: 'Allowing 10 req/s steady with burst 20 lets a mobile app open multiple parallel tabs smoothly while throttling abusive loops.',
    codeExample: {
      language: 'typescript',
      title: 'Lazy-refill token bucket',
      code: `interface Bucket { tokens: number; lastMs: number }

class TokenBucketLimiter {
  private buckets = new Map<string, Bucket>();
  constructor(private capacity: number, private refillPerSec: number) {}

  allow(key: string, nowMs = performance.now()): boolean {
    const b = this.buckets.get(key) ?? { tokens: this.capacity, lastMs: nowMs };
    const elapsedSec = Math.max(0, (nowMs - b.lastMs) / 1000);
    b.tokens = Math.min(this.capacity, b.tokens + elapsedSec * this.refillPerSec);
    b.lastMs = nowMs;
    if (b.tokens < 1) {
      this.buckets.set(key, b);
      return false;
    }
    b.tokens -= 1;
    this.buckets.set(key, b);
    return true;
  }
}`,
    },
    followUps: [
      'Compare token bucket with sliding window log and fixed window counters at boundary spikes.',
      'How do you extend this across 20 stateless API instances?',
    ],
    commonMistakes: [
      'Creating a `setInterval` per user ID, leaking memory and timers.',
      'Forgetting to clamp `elapsed` to `>= 0` or using wall-clock time.',
    ],
    tags: ['rate-limiting', 'algorithms', 'concurrency'],
  },
  {
    category: 'scenarios',
    difficulty: 'Intermediate',
    title: 'Designing an undo/redo command history',
    prompt: 'How would you architect undo/redo for a collaborative diagram editor with large documents?',
    answer: 'Model edits as reversible Command objects (or inverse patches/deltas) rather than cloning full document snapshots. Push executed commands onto an undo stack, clear the redo stack on any new mutation, and cap memory by coalescing rapid consecutive edits (like dragging a node) into one logical transaction.',
    explanation: 'In multiplayer collaborative editors, undo must only invert *your own* operations without reverting teammates’ concurrent changes—often implemented via CRDTs or per-user inverse operation transformation.',
    example: 'Dragging a rectangle fires 60 pointer-move events per second, but only the start/end delta `{ dx, dy }` commits to the undo stack on pointer-up.',
    followUps: [
      'How do you prevent undo from getting stuck if an intermediate server validation rejects a command?',
      'What is the memory tradeoff between snapshots + checkpoints vs. pure delta logs?',
    ],
    commonMistakes: [
      'Forgetting to clear the redo stack after executing a new command.',
      'Storing deep clones of the whole canvas on every keystroke.',
    ],
    tags: ['architecture', 'patterns', 'state'],
  },
  {
    category: 'scenarios',
    difficulty: 'Senior',
    title: 'Deduplicating massive log files exceeding RAM',
    prompt: 'You must deduplicate a 500 GB unsorted text file of URLs on a machine with 8 GB of RAM. How do you solve it?',
    answer: 'Use hash partitioning (external bucketing): stream the file line by line, compute `hash(url) % 256`, and append each URL to one of 256 shard files (~2 GB each). Then load each shard independently into an in-memory hash set, emit unique lines, and clear memory before moving to the next shard. Alternatively, use external merge sort.',
    explanation: 'Because identical URLs always hash to the same shard, deduplication across shards is completely independent with zero cross-shard communication. Skewed URL distributions can be handled by recursively re-hashing any shard that still exceeds RAM.',
    example: 'On NVMe storage, 256 buffered append writers stream sequentially at hundreds of MB/s, avoiding random disk seeks.',
    followUps: [
      'When is a Bloom filter acceptable instead of exact deduplication?',
      'How would you sort the unique URLs globally afterward?',
    ],
    commonMistakes: [
      'Ignoring buffered I/O and calling `flush()` per line.',
      'Assuming a fixed shard count handles pathological skew where one shard is 100 GB.',
    ],
    tags: ['external-memory', 'systems', 'streaming'],
  },
  {
    category: 'scenarios',
    difficulty: 'Intermediate',
    title: 'Safely rolling out a breaking parser rewrite',
    prompt: 'You replaced a legacy config parser with a faster rewrite. How do you verify correctness against production traffic with zero customer risk?',
    answer: 'Run a dual-read shadow comparison: execute the legacy parser as the source of truth, run the new parser asynchronously (or within a strict timeout) on a sampled subset of inputs, compare normalized outputs deeply, log structured diffs/metrics on mismatches, and ramp traffic behind a feature flag only after days of zero unexpected diffs.',
    explanation: 'Synthetic test suites rarely capture decade-old edge cases like trailing whitespace, legacy encoding quirks, or omitted optional keys. Dark traffic surfaces them safely.',
    example: 'GitHub’s Scientist pattern runs control and candidate blocks together, records timing deltas and mismatches, and always returns control’s result until cutover.',
    followUps: [
      'How do you avoid side effects or double latency inside the shadow path?',
      'What criteria tell you it is safe to delete the legacy parser?',
    ],
    commonMistakes: [
      'Logging full raw customer payloads (leaking PII or secrets) during diff reporting.',
      'Cutting over 100% instantly without a rollback flag.',
    ],
    tags: ['rollout', 'shadow-testing', 'reliability'],
  },
  {
    category: 'scenarios',
    difficulty: 'Intermediate',
    title: 'Handling unbounded fan-out with bounded concurrency',
    prompt: 'You must fetch metadata from an external API for 10,000 item IDs in Node.js or Python without exhausting sockets or tripping rate limits. How do you structure it?',
    answer: 'Use a bounded worker pool (e.g., concurrency = 16) pulling from a shared queue, paired with per-request timeouts, exponential backoff + jitter on 429/5xx responses, and explicit cancellation via `AbortSignal` / context. Never fire `Promise.all(ids.map(fetch))` unboundedly.',
    explanation: 'Unbounded fan-out spikes open file descriptors, buffers thousands of TLS sockets in memory, and triggers retry storms when the upstream slows down.',
    example: 'With 10,000 items at 40ms each, concurrency 16 finishes in ~25 seconds while keeping memory flat and honoring upstream connection limits.',
    codeExample: {
      language: 'typescript',
      title: 'Bounded concurrency mapper',
      code: `async function mapLimit<T, R>(
  items: T[],
  limit: number,
  worker: (item: T, idx: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIdx = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (nextIdx < items.length) {
      const i = nextIdx++;
      results[i] = await worker(items[i], i);
    }
  });
  await Promise.all(runners);
  return results;
}`,
    },
    followUps: [
      'How do you preserve partial successes when 3 of 10,000 requests fail permanently?',
      'What happens when you also have a strict global requests-per-second quota?',
    ],
    commonMistakes: [
      'Batching with `Promise.all` chunks of 16 where one slow tail request stalls the entire batch.',
      'Retrying 400/404 client errors blindly.',
    ],
    tags: ['concurrency', 'async', 'resilience'],
  },
  {
    category: 'scenarios',
    difficulty: 'Senior',
    title: 'Designing a task scheduler with delayed execution',
    prompt: 'Design a local in-process job scheduler supporting delayed execution (`runAt`), cancellation, and graceful shutdown.',
    answer: 'Store scheduled jobs in a min-heap keyed by `runAt` monotonic timestamp plus a hash map (`jobId -> entry`) for O(1) lazy cancellation (`cancelled = true`). One scheduler loop peeks the earliest job, sleeps until its deadline (or wakes immediately on a condition/event when an earlier job arrives), executes ready jobs on a worker pool, and drains cleanly on shutdown.',
    explanation: 'Using lazy cancellation avoids costly arbitrary-index removals inside the heap and keeps concurrency logic clean.',
    example: 'For thousands of short fixed-delay timeouts (e.g. TCP retransmits), a hierarchical timing wheel gives O(1) insert and cancel.',
    followUps: [
      'How do you handle a job that takes longer than its recurring interval?',
      'What changes when the scheduler must survive process crashes across multiple nodes?',
    ],
    commonMistakes: [
      'Polling every 10ms in a busy loop, wasting CPU and jittering accuracy.',
      'Running heavy job callbacks directly on the timer thread, delaying subsequent deadlines.',
    ],
    tags: ['scheduler', 'heaps', 'concurrency'],
  },
  {
    category: 'scenarios',
    difficulty: 'Intermediate',
    title: 'Implementing deterministic CSV parsing and streaming',
    prompt: 'Why does `line.split(",")` fail on real-world CSV exports, and how should a robust parser work?',
    answer: 'RFC 4180 CSV permits quoted fields containing commas, escaped double quotes (`""`), embedded newlines inside quotes, UTF-8 BOMs, and mixed CRLF/LF line endings. Build a streaming character-level state machine (inside-quote vs outside-quote) or use a proven streaming parser that handles backpressure.',
    explanation: 'Splitting by newline first breaks rows containing multi-line addresses or notes inside quoted fields. Streaming prevents loading a multi-gigabyte upload completely into RAM.',
    example: 'The row `"Smith, Jane","12 Main St\nApt 4B","He said ""hi"""` has 3 fields spanning 2 physical lines.',
    followUps: [
      'How do you defend against CSV formula injection (`=CMD|...`) when exporting user data?',
      'How would you validate header columns and surface row-level errors cleanly?',
    ],
    commonMistakes: [
      'Splitting lines before tracking quote state.',
      'Ignoring formula injection when generating downloadable spreadsheets from user input.',
    ],
    tags: ['parsing', 'streaming', 'security'],
  },
  {
    category: 'scenarios',
    difficulty: 'Senior',
    title: 'Designing an extensible plugin / rule engine',
    prompt: 'Your product needs customer-configurable pricing/validation rules without deploying code per customer. How do you architect it safely?',
    answer: 'Define a constrained declarative AST/JSON rule schema evaluated by a deterministic interpreter with explicit resource budgets (max depth, max steps, no arbitrary code execution). Validate schemas at save time, version rules immutably, and provide a dry-run simulator against sample inputs before activation.',
    explanation: 'Calling `eval()` or arbitrary user scripts opens remote code execution and infinite-loop DoS risks. Declarative expression languages (like CEL or JSON Logic) are sandboxed, fast, and auditable.',
    example: 'An approval rule `order.total > 5000 && customer.tier != "enterprise"` parses into a typed AST evaluated safely in microseconds.',
    followUps: [
      'How do you explain *why* a rule matched or failed to non-technical admins?',
      'How do you handle backward compatibility when a referenced field is renamed?',
    ],
    commonMistakes: [
      'Evaluating user-supplied JavaScript via `new Function()` or `eval()`.',
      'Mutating live rule sets in place without audit logs or version rollback.',
    ],
    tags: ['architecture', 'sandboxing', 'dsl'],
  },
];
