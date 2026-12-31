import type { RawQuestion } from '../types';

export const BACKEND_A: RawQuestion[] = [
  // === 20 CORE FUNDAMENTALS ===
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'HTTP methods, safety, and idempotency',
    prompt: 'Define safe and idempotent HTTP methods, and explain why `POST` is neither while `PUT` and `DELETE` are idempotent.',
    answer: 'A method is safe if it produces no server-side state mutation (`GET`, `HEAD`, `OPTIONS`). A method is idempotent if repeating the exact same request N times leaves server state identical to calling it once (`GET`, `PUT`, `DELETE`). `POST` creates new resources or triggers side effects repeatedly unless guarded by an idempotency key.',
    explanation: 'Network retries depend on idempotency: proxies and clients can safely retry `GET`/`PUT`/`DELETE` on timeout without duplicating orders or charges.',
    example: 'Sending `DELETE /items/42` twice removes item 42 once; returning 204 or 404 on the second call still leaves the resource absent.',
    followUps: [
      'Is `PATCH` always idempotent? Give a counterexample.',
      'How do `409 Conflict` and `422 Unprocessable Entity` differ semantically?',
    ],
    commonMistakes: [
      'Using `GET` endpoints to trigger state changes like account deletion or email unsubscribe.',
      'Confusing idempotent (same resulting state) with returning identical HTTP status codes.',
    ],
    tags: ['http', 'rest', 'idempotency'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'ACID transactions explained with concrete failures',
    prompt: 'Walk through Atomicity, Consistency, Isolation, and Durability by naming the real failure mode each property prevents.',
    answer: 'Atomicity prevents half-applied multi-step writes on crash/error (debit without credit). Consistency preserves declared invariants (foreign keys, unique/check constraints). Isolation prevents concurrent transactions from corrupting each other’s views. Durability guarantees committed changes survive power loss via WAL/`fsync`.',
    explanation: 'Note that "C" in ACID refers to application/schema invariants, not distributed replica consistency (the "C" in CAP).',
    example: 'A bank transfer wrapped in a single transaction guarantees money never disappears if the process crashes between debiting A and crediting B.',
    followUps: [
      'Why does disabling `fsync` dramatically increase benchmark TPS at the cost of Durability?',
      'Can a single statement fail Durability even with ACID enabled if asynchronous replication loses the primary?',
    ],
    commonMistakes: [
      'Conflating ACID Consistency with CAP linearizability.',
      'Assuming every ORM save automatically runs inside one atomic transaction.',
    ],
    tags: ['databases', 'acid', 'transactions'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'SQL isolation levels and concurrency anomalies',
    prompt: 'Compare Read Uncommitted, Read Committed, Repeatable Read, and Serializable against dirty reads, non-repeatable reads, phantom reads, and write skew.',
    answer: 'Read Uncommitted allows dirty reads. Read Committed blocks dirty reads (Postgres default) but allows non-repeatable and phantom reads. Repeatable Read gives a consistent snapshot (blocking non-repeatable reads, and phantoms in MVCC Postgres) yet still permits write skew. Serializable guarantees outcomes match some serial execution order, eliminating all anomalies.',
    explanation: 'Snapshot Isolation (used by Postgres Repeatable Read) lets two transactions read the same precondition (e.g. "two doctors on call"), each delete a different row, and commit both—leaving zero doctors on call (write skew).',
    example: 'Using `SELECT ... FOR UPDATE` or `SERIALIZABLE` prevents double-booking a seat or overdrafting a shared wallet balance.',
    followUps: [
      'How does Serializable Snapshot Isolation (SSI) differ from Two-Phase Locking (2PL)?',
      'Why must application code retry serialization failure errors (`40001`)?',
    ],
    commonMistakes: [
      'Assuming Postgres `READ COMMITTED` protects against read-modify-write lost updates.',
      'Thinking `REPEATABLE READ` automatically stops write skew anomalies.',
    ],
    tags: ['sql', 'isolation', 'mvcc'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'B-Tree indexing and leftmost prefix rule',
    prompt: 'How does a composite B-Tree index on `(tenant_id, status, created_at)` accelerate queries—and which queries cannot use it efficiently?',
    answer: 'Composite indexes sort keys lexicographically: first by `tenant_id`, then `status`, then `created_at`. Queries filtering on a leftmost prefix (`tenant_id`, or `tenant_id + status`, or equality on the first two + range on `created_at`) use fast range scans. Filtering only on `status` or putting a range predicate on the first column prevents full composite narrowing.',
    explanation: 'Think of a phone book sorted by `(last_name, first_name)`: looking up all Smiths starting with J is instant; looking up everyone named John requires scanning every page.',
    example: 'Place equality columns before range columns (`(tenant_id, created_at)` beats `(created_at, tenant_id)` for tenant dashboards).',
    codeExample: {
      language: 'sql',
      title: 'Covering composite index matching equality-then-range',
      code: `CREATE INDEX idx_orders_tenant_status_created
  ON orders (tenant_id, status, created_at DESC)
  INCLUDE (total_cents);

-- Uses full index seek + index-only scan:
SELECT total_cents
FROM orders
WHERE tenant_id = $1 AND status = 'paid' AND created_at >= $2
ORDER BY created_at DESC LIMIT 50;`,
    },
    followUps: [
      'What is an index-only scan and what role does Postgres’s visibility map play?',
      'Why do too many indexes hurt write throughput and vacuum cost?',
    ],
    commonMistakes: [
      'Wrapping indexed columns in functions (`WHERE LOWER(email) = ...`) without a matching expression index.',
      'Adding a separate single-column index on every column blindly.',
    ],
    tags: ['indexing', 'postgres', 'sql'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'REST vs. GraphQL vs. gRPC tradeoffs',
    prompt: 'How do you choose between REST/JSON, GraphQL, and gRPC for public APIs vs. internal service-to-service traffic?',
    answer: 'REST/JSON excels for public APIs, HTTP caching, broad tooling, and simple resource semantics. GraphQL shines when diverse clients fetch nested flexible shapes and want to avoid over-fetching/chattiness. gRPC (HTTP/2 + Protobuf) excels for low-latency internal microservices needing strict contracts, compact binary payloads, and bidirectional streaming.',
    explanation: 'Never pick a protocol purely for novelty—GraphQL shifts query-cost protection (depth limits, N+1 batching) onto the server, and gRPC requires transcoding/gRPC-Web proxies for browser clients.',
    example: 'Use gRPC between internal payment/ledger services, REST with OpenAPI for partner webhooks/public APIs, and GraphQL (or BFF) for complex mobile/web aggregators.',
    followUps: [
      'How do HTTP CDN caches behave differently with REST GET vs. GraphQL POST?',
      'How does Protobuf achieve backward and forward compatibility via field numbers?',
    ],
    commonMistakes: [
      'Exposing naive un-bounded GraphQL resolvers vulnerable to nested N+1 amplification DoS.',
      'Reusing Protobuf field numbers when deleting deprecated fields.',
    ],
    tags: ['apis', 'grpc', 'graphql'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Database normalization vs. intentional denormalization',
    prompt: 'Explain 1NF–3NF briefly and describe when controlled denormalization is justified in production.',
    answer: 'Normalization eliminates update anomalies and redundancy by storing each fact once keyed by its entity (3NF: every non-key attribute depends on the key, the whole key, and nothing but the key). Denormalize selectively—via cached counters, materialized views, or snapshotted fields—only after profiling shows join/aggregation bottlenecks or when historical immutability is required.',
    explanation: 'Order line items *must* snapshot `unit_price_at_purchase` instead of joining live `products.price`—that is domain history, not careless denormalization.',
    example: 'Storing `comment_count` on a `posts` row avoids `COUNT(*)` joins on busy feeds, updated transactionally or asynchronously with periodic reconciliation.',
    followUps: [
      'What update anomaly appears if a user’s email is duplicated across 5 tables?',
      'Compare Postgres regular views vs. materialized views refreshed concurrently.',
    ],
    commonMistakes: [
      'Denormalizing prematurely before measuring query plans.',
      'Forgetting to reconcile derived counters, letting drift accumulate silently.',
    ],
    tags: ['modeling', 'sql', 'normalization'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'HTTP status codes: 400 vs 401 vs 403 vs 404 vs 409 vs 429',
    prompt: 'When should an API return 401 vs. 403, and when is returning 404 safer than 403?',
    answer: '401 Unauthorized means unauthenticated (missing or invalid credentials). 403 Forbidden means authenticated but lacking permission. 404 Not Found means missing—and is often returned intentionally *instead* of 403 on private resources to avoid leaking whether a resource ID exists to unauthorized callers. 409 signals state conflict; 429 signals rate limiting (with `Retry-After`).',
    explanation: 'Consistent status codes allow automated clients, retries, and WAFs to behave correctly without parsing fragile English error strings.',
    example: 'On `GET /orgs/acme/invoices/999`, returning 404 for both nonexistent IDs and another tenant’s invoice prevents enumeration.',
    followUps: [
      'Should a retry client ever automatically retry 401, 403, or 400?',
      'What belongs inside a structured RFC 9457 Problem Details error body?',
    ],
    commonMistakes: [
      'Returning HTTP 200 OK with `{ "error": "unauthorized" }` inside the JSON body.',
      'Leaking stack traces or SQL constraint text inside 500 responses.',
    ],
    tags: ['http', 'apis', 'security'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Connection pooling and database exhaustion',
    prompt: 'Why is opening a new TCP/TLS database connection per HTTP request disastrous, and how should pool size be reasoned about?',
    answer: 'Each DB connection allocates backend memory/processes, completes TCP+TLS+auth handshakes (tens of ms), and triggers lock/scheduler thrashing under concurrency. A connection pool reuses persistent warm connections. Keep pools modest (often ~2–4× DB CPU cores *total* across all app replicas, or put PgBouncer in front) to minimize context switching.',
    explanation: 'More connections ≠ more throughput. Once DB CPU/I/O saturates, 500 active connections thrash the scheduler and run slower than 40 connections queuing neatly.',
    example: 'When 50 Kubernetes pods each open a pool of 20 connections (1,000 total) against a 4-core Postgres instance, transaction-mode PgBouncer multiplexes them onto 30 real backends.',
    followUps: [
      'What breaks when switching PgBouncer from session pooling to transaction pooling (prepared statements, `SET`, advisory locks)?',
      'Why set an aggressive pool acquire timeout (e.g., 2s)?',
    ],
    commonMistakes: [
      'Setting pool size to 200 per pod without multiplying by replica count.',
      'Letting serverless Lambdas connect directly to Postgres without a proxy.',
    ],
    tags: ['postgres', 'pooling', 'scalability'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Stateless vs. stateful backend services',
    prompt: 'Why are stateless application servers easier to scale horizontally, and where does state actually move?',
    answer: 'Stateless app nodes store no user session or authoritative data in local RAM/disk, allowing load balancers to route any request to any instance and autoscalers to replace crashing nodes safely. State moves to dedicated stores built for replication and durability (databases, Redis, object storage).',
    explanation: 'Local in-memory caches *are* still fine for immutable/TTL-bounded read optimizations—only *authoritative* mutable state must stay externalized.',
    example: 'Replacing sticky-session in-memory Express sessions with Redis-backed or signed HttpOnly session tokens lets deploys drain pods without logging users out.',
    followUps: [
      'When are sticky sessions still genuinely helpful (e.g., WebSockets or heavy ML GPU KV caches)?',
      'What operational tradeoffs remain when you externalize state to Redis?',
    ],
    commonMistakes: [
      'Writing user-uploaded files to a pod’s local `/uploads` folder.',
      'Assuming stateless servers eliminate the need for graceful shutdown draining.',
    ],
    tags: ['architecture', 'scaling', 'sessions'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'TCP vs. UDP and TLS handshake essentials',
    prompt: 'What guarantees does TCP add over UDP, and what happens conceptually during a TLS 1.3 handshake?',
    answer: 'TCP delivers an ordered, reliable, congestion-controlled byte stream via sequence numbers, ACKs, retransmissions, and flow control. UDP sends unordered best-effort datagrams without connection state—ideal for DNS, VoIP, gaming, and QUIC/HTTP3. TLS 1.3 completes in 1-RTT using ephemeral Diffie-Hellman (ECDHE) for forward secrecy, verifying the server certificate and deriving symmetric AEAD keys.',
    explanation: 'HTTP/3 runs over QUIC (built on UDP) specifically to eliminate TCP head-of-line blocking when a single packet drops on multiplexed streams.',
    example: 'Persistent HTTP Keep-Alive amortizes the 1-RTT TCP + 1-RTT TLS 1.3 setup cost across thousands of API requests.',
    followUps: [
      'Why does Perfect Forward Secrecy protect past traffic even if a server’s private key leaks later?',
      'What is TCP head-of-line blocking in HTTP/2?',
    ],
    commonMistakes: [
      'Treating TCP as message-framed (a single `send()` can arrive split across multiple `recv()` calls).',
      'Ignoring certificate chain expiry and revocation hygiene.',
    ],
    tags: ['networking', 'tcp', 'tls'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Caching strategies: cache-aside, write-through, write-back',
    prompt: 'Compare cache-aside, read-through, write-through, and write-back caching in terms of consistency and latency.',
    answer: 'Cache-aside (lazy loading) reads cache first, falls back to DB on miss, and writes DB then invalidates cache. Write-through updates cache and DB synchronously (low stale risk, higher write latency). Write-back buffers writes in cache and flushes asynchronously (fastest writes, risks data loss on cache crash).',
    explanation: 'Cache-aside + delete-on-write (not set-on-write) avoids most race conditions where two concurrent writers overwrite the cache out of order.',
    example: 'Most CRUD backends default to Redis cache-aside with short jittered TTLs as a safety net against missed invalidations.',
    followUps: [
      'Why is deleting a cache key on update safer than updating the cache value directly?',
      'Describe the race condition between a slow DB reader and a concurrent writer invalidating cache.',
    ],
    commonMistakes: [
      'Caching without an eviction policy or memory cap.',
      'Assuming Redis is the source of truth when running with default persistence settings.',
    ],
    tags: ['caching', 'redis', 'consistency'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'SQL JOIN types and NULL semantics',
    prompt: 'Explain the subtle difference between filtering a `LEFT JOIN` table inside the `ON` clause versus inside the `WHERE` clause.',
    answer: 'Putting a condition on the right table inside `WHERE` discards rows where the right side is `NULL`, silently turning a `LEFT JOIN` into an `INNER JOIN`. Placing that filter inside the `ON` clause filters matching candidates *before* padding unmatched left rows with `NULL`s.',
    explanation: 'Three-valued SQL logic (`TRUE`, `FALSE`, `UNKNOWN`) means `col != "x"` skips `NULL` rows—always use `IS NULL` / `IS NOT NULL` or `IS DISTINCT FROM`.',
    example: 'Finding all users and their *paid* orders (including users with zero paid orders) requires `AND o.status = \'paid\'` inside the `ON` clause.',
    codeExample: {
      language: 'sql',
      title: 'Preserving unmatched left rows',
      code: `SELECT u.id, COUNT(o.id) AS paid_orders
FROM users u
LEFT JOIN orders o
  ON o.user_id = u.id
 AND o.status = 'paid'
GROUP BY u.id;`,
    },
    followUps: [
      'Why does `WHERE id NOT IN (SELECT user_id FROM bans)` return zero rows if any `user_id` is `NULL`?',
      'Compare `NOT IN`, `NOT EXISTS`, and `LEFT JOIN ... IS NULL` anti-joins.',
    ],
    commonMistakes: [
      'Using `COUNT(*)` instead of `COUNT(o.id)` after a `LEFT JOIN` (counts unmatched rows as 1).',
      'Using `NOT IN` on nullable subqueries.',
    ],
    tags: ['sql', 'joins', 'nulls'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Authentication vs. authorization (AuthN vs AuthZ)',
    prompt: 'Differentiate authentication from authorization and explain Broken Object Level Authorization (BOLA/IDOR).',
    answer: 'Authentication verifies *who* the caller is (credentials, OIDC, session). Authorization verifies *what* that caller may do on a specific resource. BOLA/IDOR happens when an authenticated user swaps an object ID (`GET /invoices/102`) and the server fails to verify ownership or tenant scope.',
    explanation: 'Never rely on hiding buttons in the UI or guessing hard-to-enumerate UUIDs as access control—every data query and mutation must enforce tenant/owner checks server-side.',
    example: 'Scoping every SQL query with `WHERE id = $1 AND org_id = $2` derived strictly from the verified session prevents cross-tenant leakage systematically.',
    followUps: [
      'Compare RBAC, ABAC, and relationship-based access control (ReBAC / Zanzibar).',
      'Why must authorization checks run on *both* list endpoints and single-record endpoints?',
    ],
    commonMistakes: [
      'Trusting `org_id` or `role` sent inside the client request body.',
      'Assuming unguessable UUIDs substitute for ownership checks.',
    ],
    tags: ['auth', 'security', 'rbac'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Password hashing: bcrypt, scrypt, and Argon2id',
    prompt: 'Why are SHA-256 and MD5 unsafe for storing passwords even with a random salt?',
    answer: 'SHA-256 is designed to be blazing fast—modern GPUs compute billions of hashes per second, letting attackers brute-force leaked hashes offline rapidly. Password KDFs like Argon2id, scrypt, and bcrypt are intentionally slow and (for Argon2id/scrypt) memory-hard, neutralizing GPU parallelism while embedding per-user random salts.',
    explanation: 'Always compare secrets/tokens with constant-time functions (`crypto.timingSafeEqual`) to prevent timing side-channel leaks.',
    example: 'Argon2id with tuned memory (64 MiB), iterations (3), and parallelism (1) keeps legitimate logins fast (~150ms) while crippling offline cracking.',
    followUps: [
      'Why does a unique salt per user defeat rainbow tables?',
      'How do you upgrade existing bcrypt hashes to Argon2id transparently on login?',
    ],
    commonMistakes: [
      'Encrypting passwords reversibly instead of hashing them one-way.',
      'Reusing a single global salt across all users.',
    ],
    tags: ['security', 'cryptography', 'passwords'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Reverse proxies, load balancers (L4 vs L7)',
    prompt: 'Compare Layer 4 (transport) and Layer 7 (application) load balancers and when you chain both.',
    answer: 'L4 load balancers route packets by IP/port (TCP/UDP) with ultra-low overhead and no TLS termination needed. L7 load balancers terminate TLS and inspect HTTP paths, headers, and cookies—enabling path routing, canary splits, rate limiting, and compression. Production edges commonly pair L4 (Anycast/NLB) in front of scalable L7 proxies (Envoy/ALB/Nginx).',
    explanation: 'L7 understands HTTP Keep-Alive multiplexing, so one slow backend can be health-checked and routed around per request rather than only per TCP connection.',
    example: 'Routing `/api/v2/*` to a canary cluster and `/webhooks/*` to isolated workers happens at L7.',
    followUps: [
      'Why must apps trust `X-Forwarded-For` only from known upstream proxy hops?',
      'Compare round-robin, least-connections, and power-of-two-choices balancing.',
    ],
    commonMistakes: [
      'Using naive round-robin for heterogeneous endpoints with wildly different response times.',
      'Trusting spoofable client-supplied `X-Forwarded-For` headers for rate limiting.',
    ],
    tags: ['networking', 'load-balancing', 'proxies'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'SQL injection prevention and parameterized queries',
    prompt: 'Why do parameterized (prepared) queries completely eliminate SQL injection even for arbitrary untrusted strings?',
    answer: 'Parameterized queries transmit SQL syntax and parameter values separately over the wire protocol. The database parses and compiles the query plan strictly from the template, treating bound values strictly as literal data—never executable SQL tokens.',
    explanation: 'Dynamic identifiers (table names, column names, `ASC`/`DESC` sort order) cannot be bound as parameters; validate them strictly against a hardcoded allowlist.',
    example: 'Mapping user input `sort=price_desc` via a `switch` statement to literal SQL column names guarantees zero injection surface.',
    codeExample: {
      language: 'typescript',
      title: 'Safe parameterized query with allowlisted sort',
      code: `const SORT_COLUMNS = new Map([
  ['created', 'created_at'],
  ['total', 'total_cents'],
]);
const col = SORT_COLUMNS.get(input.sort) ?? 'created_at';
await db.query(\`SELECT id, total_cents FROM orders WHERE org_id = $1 ORDER BY \${col} DESC LIMIT $2\`, [
  orgId,
  Math.min(Math.max(input.limit, 1), 100),
]);`,
    },
    followUps: [
      'Can ORMs still be vulnerable to SQL injection?',
      'How do `LIKE` wildcards (`%`, `_`) need escaping even inside parameterized queries?',
    ],
    commonMistakes: [
      'Attempting to sanitize SQL via blacklist regexes or stripping quotes.',
      'Interpolating dynamic `ORDER BY` parameters directly.',
    ],
    tags: ['security', 'sql', 'injection'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Message queues vs. pub/sub logs',
    prompt: 'Compare point-to-point work queues (SQS, RabbitMQ) with append-only event logs (Kafka, Pulsar).',
    answer: 'Work queues distribute individual tasks to competing consumers, delete messages once acknowledged, and excel at retries/visibility timeouts/per-item DLQs. Append-only logs persist ordered partitions for a retention period, allowing multiple independent consumer groups to read at their own offset and replay historical events.',
    explanation: 'Choosing the right model matches your access pattern: background email/PDF jobs fit queues cleanly; audit streams, CDC, and multi-subscriber domain pipelines fit Kafka-style logs.',
    example: 'With Kafka, adding a new analytics consumer six months later lets it replay the retained log from offset 0 without altering producers.',
    followUps: [
      'How do consumer groups scale parallelism in Kafka—and why are extra consumers beyond partition count idle?',
      'What happens when one poison message blocks a single-partition queue?',
    ],
    commonMistakes: [
      'Expecting Kafka to perform arbitrary per-message selective deletion like a task queue.',
      'Ignoring message ordering constraints when scaling competing consumers.',
    ],
    tags: ['queues', 'kafka', 'messaging'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Timeouts, retries, and exponential backoff with jitter',
    prompt: 'Why must retries always combine capped exponential backoff with jitter—and why is retrying without timeouts dangerous?',
    answer: 'Without timeouts, hung sockets tie up worker threads indefinitely until total outage. Without jitter, thousands of clients failing together retry in synchronized waves (thundering herd), prolonging the outage. Exponential backoff spreads retries out geometrically while full/equal jitter decorrelates clients.',
    explanation: 'Also define retry *budgets* (e.g., max 10% retry overhead) and retry only transient errors (`429`, `503`, timeouts) on idempotent operations.',
    example: 'Full jitter picks `random(0, min(capMs, baseMs * 2^attempt))`, smoothing recovery spikes cleanly.',
    followUps: [
      'Explain retry amplification across a 4-hop microservice call chain (3 retries per hop = 81× load).',
      'Where should retries live—at every hop or primarily at the caller edge?',
    ],
    commonMistakes: [
      'Enabling automatic retries inside non-idempotent payment endpoints.',
      'Retrying `400 Bad Request` or `401 Unauthorized` responses.',
    ],
    tags: ['resilience', 'retries', 'timeouts'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Database keys: UUIDv4 vs UUIDv7 vs BIGSERIAL',
    prompt: 'Why do random UUIDv4 primary keys hurt B-Tree insert performance compared to sequential `BIGSERIAL` or time-ordered UUIDv7?',
    answer: 'Random UUIDv4 keys insert into arbitrary B-Tree leaf pages, causing constant random disk I/O, page splits (~50% fill factor), bloated indexes, and poor cache locality. `BIGSERIAL` appends monotonically at the rightmost leaf page. UUIDv7 combines a Unix millisecond timestamp prefix with random entropy, giving globally unique sortable IDs with B-Tree-friendly append locality.',
    explanation: 'Sequential integer IDs also leak rough row counts/velocity if exposed externally—using internal `BIGINT` PKs paired with public UUID/NanoID slugs or UUIDv7 solves both cleanly.',
    example: 'Switching a high-write events table from UUIDv4 to UUIDv7 routinely cuts index bloat by 30–50% and triples sustained insert throughput.',
    followUps: [
      'How do ULIDs compare with UUIDv7?',
      'What contention edge case happens with strictly monotonic keys in globally sharded databases (hot write shard)?',
    ],
    commonMistakes: [
      'Using `VARCHAR(36)` strings to store UUIDs instead of native 16-byte `UUID` columns.',
      'Ignoring JavaScript 53-bit precision limits when exposing 64-bit `BIGINT` IDs as JSON numbers.',
    ],
    tags: ['databases', 'uuid', 'indexing'],
  },
  {
    category: 'fundamentals',
    difficulty: 'Foundational',
    title: 'Structured logging vs. plain-text logs',
    prompt: 'What makes backend logs genuinely useful during a 3 AM production incident?',
    answer: 'Emit machine-parseable JSON logs containing timestamp, severity, service/version, `trace_id`/`span_id`, `request_id`, route/operation, status, duration, and tenant hash—while strictly redacting secrets, passwords, tokens, and raw PII. Log actionable state transitions once at service boundaries rather than noisy per-line spam.',
    explanation: 'Correlation IDs propagated across HTTP headers and message envelopes allow jumping instantly from a user-reported error to every downstream query and retry involved.',
    example: 'Replacing `"User failed checkout"` with `{ level: "error", event: "checkout.charge_failed", trace_id, order_id, code: "card_declined", ms: 412 }` makes querying across millions of lines instantaneous.',
    followUps: [
      'How do logs, metrics, and distributed traces complement each other?',
      'Why avoid high-cardinality labels in metrics while keeping them freely in logs/traces?',
    ],
    commonMistakes: [
      'Logging full Authorization headers, cookies, or credit-card payloads.',
      'Swallowing error causes when re-logging a wrapped exception.',
    ],
    tags: ['observability', 'logging', 'operations'],
  },

  // === 20 TECHNICAL CONCEPTS ===
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Storage engines: LSM-trees vs. B+ trees',
    prompt: 'Compare B+ trees (PostgreSQL, InnoDB) and LSM-trees (RocksDB, Cassandra) across write throughput, read latency, and amplification tradeoffs.',
    answer: 'B+ trees update fixed-size pages in place, delivering predictable low read latency and lower space amplification, but incur random write I/O. LSM-trees buffer writes in memory (MemTable) and flush sorted immutable SSTables sequentially, maximizing write throughput and compression—at the cost of read amplification (checking MemTable + multiple SSTable levels) and background compaction spikes.',
    explanation: 'Bloom filters, block indexes, and compaction tuning (size-tiered vs. leveled) govern how fast LSM reads and background I/O behave under load.',
    example: 'Write-heavy time-series ingestion, logs, and KV stores favor LSM-trees; general-purpose OLTP with frequent point/range reads favors B+ trees.',
    followUps: [
      'Explain read, write, and space amplification (RUM conjecture).',
      'How do deletes work in an LSM-tree (tombstones)?',
    ],
    commonMistakes: [
      'Assuming LSM-trees always perform worse on reads regardless of Bloom filters.',
      'Forgetting compaction storms can degrade p99 latency severely when disk I/O saturates.',
    ],
    tags: ['storage', 'lsm', 'b-tree'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'MVCC internals and PostgreSQL vacuuming',
    prompt: 'How does Multi-Version Concurrency Control (MVCC) let readers avoid blocking writers, and why does PostgreSQL need `VACUUM`?',
    answer: 'Instead of overwriting rows in place, MVCC appends a new row tuple tagged with transaction IDs (`xmin`/`xmax`). Readers see only committed versions visible at their snapshot, so reads never block writes and vice versa. Old superseded ("dead") tuples remain on disk until `VACUUM` marks their space reusable and freezes transaction IDs to prevent 32-bit wraparound.',
    explanation: 'Long-lived idle transactions pin old snapshots, blocking autovacuum from reclaiming dead tuples and causing table/index bloat and latency regressions.',
    example: 'A 10-hour analytics query running against the primary prevents vacuuming dead rows on high-churn tables until it finishes.',
    followUps: [
      'Compare Postgres append-only tuple MVCC with InnoDB’s rollback undo log approach.',
      'What is transaction ID (XID) wraparound and how does Postgres protect against it?',
    ],
    commonMistakes: [
      'Confusing `VACUUM` (marks space reusable) with `VACUUM FULL` (rewrites table while holding an exclusive lock).',
      'Running heavy unbatched `UPDATE`s across 10M rows in one transaction.',
    ],
    tags: ['postgres', 'mvcc', 'internals'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'CAP and PACELC theorem applied realistically',
    prompt: 'Why is the classic "pick 2 of 3 in CAP" phrasing misleading, and how does PACELC describe real distributed databases better?',
    answer: 'Network partitions are unavoidable in real systems, so during a partition (P) you *must* choose Availability (A) or Consistency (C)—never drop P. PACELC adds the crucial normal-case tradeoff: **E**lse (when no partition exists), do you trade **L**atency against **C**onsistency? Databases like Spanner are PC/EC; Dynamo-style stores default to PA/EL.',
    explanation: 'Synchronous quorum replication reduces stale reads but adds cross-AZ/cross-region RTT to every write. Tunable consistency lets teams choose per query.',
    example: 'User balance deductions require strong consistency (abort on partition); social like counts tolerate eventual convergence to stay available globally.',
    followUps: [
      'Differentiate linearizability (strong single-copy feel) from serializability (transaction isolation).',
      'Does a single-node database satisfy CAP?',
    ],
    commonMistakes: [
      'Answering "we choose CA" for a multi-node distributed database.',
      'Treating CAP consistency and ACID consistency as the same concept.',
    ],
    tags: ['cap', 'pacelc', 'distributed'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Quorum reads and writes (`W + R > N`)',
    prompt: 'If a replicated store uses `N=3, W=2, R=2`, does `W + R > N` automatically guarantee linearizable reads?',
    answer: 'No. `W + R > N` guarantees the read set and write set overlap on at least one replica, so the reader sees the latest timestamp—but it does *not* guarantee linearizability alone when sloppy quorums, concurrent partial writes, clock skew, or non-atomic read-repair occur.',
    explanation: 'True linearizability over Dynamo-style quorums requires extra mechanisms (like reading all latest versions and performing a synchronous write-back before returning, as in ABD/Spanner Paxos leases).',
    example: 'Under `W=2, R=2`, Client A writes v2 to Replica 1 before timing out on Replica 2; Client B reads Replicas 1+3 (sees v2), while Client C reads Replicas 2+3 (sees v1) — violating monotonicity.',
    followUps: [
      'Why do Dynamo-style stores favor `W=2, R=2` over `W=3, R=1`?',
      'What is read-repair and hinted handoff?',
    ],
    commonMistakes: [
      'Assuming `W + R > N` is mathematically equivalent to strong linearizability.',
      'Forgetting that clock skew breaks Last-Write-Wins conflict resolution.',
    ],
    tags: ['quorum', 'replication', 'distributed'],
  },
  {
    category: 'concepts',
    difficulty: 'Senior',
    title: 'The Transactional Outbox pattern',
    prompt: 'How do you atomically update a database row *and* publish an event to Kafka/SQS without risking lost messages or ghost events?',
    answer: 'Insert the domain mutation *and* an event record into an `outbox` table inside the same local ACID database transaction. A separate relay worker (polling or Debezium CDC tailing the WAL) reads committed outbox rows and publishes them to the broker, marking them sent. Consumers remain idempotent using `event_id` deduplication.',
    explanation: 'Dual-writing directly to Postgres and Kafka cannot be atomic without slow brittle 2PC. Outbox converts two networks into one local transaction plus at-least-once relay.',
    example: 'When `POST /orders` commits, both `orders` and `outbox_events(type="OrderCreated")` exist durably; even if Kafka is down for 20 minutes, the relay catches up automatically.',
    codeExample: {
      language: 'sql',
      title: 'Atomic order + outbox transaction',
      code: `BEGIN;
INSERT INTO orders (id, customer_id, total_cents, status)
VALUES ($1, $2, $3, 'confirmed');

INSERT INTO outbox_events (id, aggregate_id, event_type, payload)
VALUES ($4, $1, 'order.confirmed', $5::jsonb);
COMMIT;`,
    },
    followUps: [
      'Compare polling the outbox table with `FOR UPDATE SKIP LOCKED` vs. WAL-based CDC (Debezium).',
      'How do you prevent the outbox table from growing unboundedly?',
    ],
    commonMistakes: [
      'Publishing to Kafka *inside* an open DB transaction before `COMMIT` succeeds (ghost events on rollback).',
      'Assuming the relay guarantees exactly-once delivery without consumer idempotency.',
    ],
    tags: ['outbox', 'kafka', 'consistency'],
  },
  {
    category: 'concepts',
    difficulty: 'Senior',
    title: 'Idempotency keys in payment and mutation APIs',
    prompt: 'Design an idempotency-key implementation for `POST /charges` that handles concurrent identical retries cleanly.',
    answer: 'Require a client-generated `Idempotency-Key` header stored with a unique constraint `(account_id, key)`. On arrival, insert the key atomically as `in_progress` with a canonical request-body hash. Return `409` or wait if already `in_progress`; return `422` if the payload hash differs; replay the cached status/body verbatim if `completed`. Run state mutation and key completion transactionally where possible.',
    explanation: 'Storing the request hash prevents a buggy client from accidentally reusing yesterday’s key for a different dollar amount.',
    example: 'Stripe retains idempotency keys for 24 hours so mobile retries after tunnel drops return the exact original charge object without double billing.',
    followUps: [
      'What happens if the app crashes mid-call to an external payment network *after* claiming the key?',
      'How long should idempotency keys be retained?',
    ],
    commonMistakes: [
      'Doing a check-then-insert (`SELECT` then `INSERT`) without a unique constraint, allowing concurrent duplicate charges.',
      'Not scoping idempotency keys per tenant/account.',
    ],
    tags: ['idempotency', 'payments', 'apis'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Circuit breakers and bulkheads',
    prompt: 'Explain how circuit breakers and bulkheads work together to stop cascading microservice failures.',
    answer: 'A bulkhead partitions resources (separate connection pools, thread pools, or worker queues per dependency) so one slow upstream cannot consume 100% of server capacity. A circuit breaker tracks failure/timeout ratios; when thresholds trip, it opens to fail fast immediately (zero wait), periodically letting a probe request through in half-open state to verify recovery.',
    explanation: 'Fail-fast shedding preserves healthy endpoints while allowing overloaded downstreams breathing room to recover.',
    example: 'Isolating the recommendation engine inside its own 200ms bulkhead lets checkout stay 100% online when recommendations hang.',
    followUps: [
      'Why should circuit breakers distinguish 4xx client errors from 5xx/timeout infrastructure faults?',
      'What fallback should run when a circuit opens on a critical vs. optional call?',
    ],
    commonMistakes: [
      'Sharing one global HTTP client pool across critical auth and flaky third-party analytics calls.',
      'Tripping circuit breakers on user validation 400 errors.',
    ],
    tags: ['resilience', 'microservices', 'fault-isolation'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'JWT vs. opaque server-side session tokens',
    prompt: 'Compare stateless JWTs with opaque DB/Redis session tokens for web authentication and revocation.',
    answer: 'Opaque session tokens (random 256-bit IDs looked up in Redis/DB) support instant revocation, tiny cookie size, and zero claim staleness. Self-contained JWTs avoid central lookup on reads across microservices, yet cannot be revoked before expiry without maintaining a deny-list (which reintroduces state) and risk leaking sensitive payloads if merely base64-encoded.',
    explanation: 'A strong hybrid uses short-lived JWT access tokens (5–15 min) paired with revocable opaque refresh tokens stored securely in HttpOnly cookies.',
    example: 'Browser apps talking to one backend rarely gain anything from JWTs over HttpOnly opaque session cookies—and lose instant logout/compromise revocation.',
    followUps: [
      'Explain the `alg: none` and asymmetric/symmetric key confusion attacks on JWT verifiers.',
      'How does refresh-token rotation detect stolen refresh tokens?',
    ],
    commonMistakes: [
      'Storing sensitive PII or secrets inside JWT payloads (they are signed, not encrypted).',
      'Issuing 30-day non-revocable JWTs with no logout strategy.',
    ],
    tags: ['auth', 'jwt', 'sessions'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Distributed rate limiting architectures',
    prompt: 'Compare local in-memory rate limiting, centralized Redis Lua sliding windows, and approximate gossip/edge limiting.',
    answer: 'Centralized Redis with atomic Lua scripts enforces strict global limits accurately across stateless nodes, trading an extra ~1ms RTT and Redis hotspot risk. Edge/CDN or Envoy global rate limiters shift protection before app servers. Local in-memory limiters with periodic sync scale infinitely with zero RTT and serve as a resilient fallback when Redis is unavailable.',
    explanation: 'Sliding window counters (interpolating previous + current fixed bucket counts) avoid the 2× boundary burst vulnerability of fixed windows while using only two integer keys per user.',
    example: 'Using a single Redis Lua script for token-bucket refill + decrement makes check-and-update strictly atomic with zero race conditions.',
    codeExample: {
      language: 'lua',
      title: 'Atomic Redis fixed-window counter with expiry',
      code: `local current = redis.call("INCR", KEYS[1])
if current == 1 then
  redis.call("EXPIRE", KEYS[1], ARGV[1])
end
return current`,
    },
    followUps: [
      'Should a rate limiter fail-open or fail-closed if Redis goes down?',
      'How do you protect Redis itself from a massive single-IP DDoS?',
    ],
    commonMistakes: [
      'Calling `INCR` and `EXPIRE` as two separate non-atomic round-trips (leaving keys immortal if the client crashes between them).',
      'Rate limiting exclusively by IP and accidentally blocking entire corporate NATs or universities.',
    ],
    tags: ['rate-limiting', 'redis', 'distributed'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Database sharding strategies and tradeoffs',
    prompt: 'When should you shard horizontally vs. scale vertically/add read replicas, and compare hash vs. range vs. directory sharding?',
    answer: 'Exhaust indexing, query tuning, vertical scaling, caching, read replicas, and archival partitioning before sharding—sharding breaks cross-shard joins, transactions, and global uniqueness. Hash sharding balances writes evenly but hurts range scans; range sharding preserves locality yet risks hot-spot shards; directory sharding adds flexible tenant placement via a lookup service.',
    explanation: 'Pick a shard key aligned with your dominant access pattern (`tenant_id` in multi-tenant SaaS keeps 99% of transactions local to one shard).',
    example: 'Time-range sharding sends *every* current write to today’s single shard—hash/composite partitioning avoids creating one hot primary.',
    followUps: [
      'How do you reshard a live database with zero downtime?',
      'What is the scatter-gather problem and how does it hurt p99 latency?',
    ],
    commonMistakes: [
      'Sharding prematurely at 50 GB when one tuned Postgres node handles terabytes.',
      'Picking a low-cardinality or non-query-aligned shard key.',
    ],
    tags: ['sharding', 'scaling', 'databases'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Synchronous vs. asynchronous replication and lag',
    prompt: 'How do semi-synchronous and asynchronous database replication differ on durability, latency, and failover risk?',
    answer: 'Async replication acknowledges writes immediately on the primary, maximizing speed but risking lost committed transactions (nonzero RPO) if the primary dies before shipping WAL. Sync replication waits for ≥1 standby ACK before returning commit, guaranteeing zero data loss (RPO=0) at the cost of cross-AZ RTT and blocked writes if standbys stall.',
    explanation: 'Semi-sync / quorum sync (e.g., 1 of 2 standbys confirms) balances high availability with durability so losing a single standby does not freeze writes.',
    example: 'A user who updates their profile and immediately reloads can see stale data if the follow-up read hits a lagging async replica (read-your-own-writes violation).',
    followUps: [
      'How do you preserve read-your-own-writes when using read replicas?',
      'Explain split-brain risk during automatic failover and how fencing prevents it.',
    ],
    commonMistakes: [
      'Routing immediate post-write redirects to an async read replica unconditionally.',
      'Assuming async standbys guarantee zero data loss on sudden hardware death.',
    ],
    tags: ['replication', 'durability', 'databases'],
  },
  {
    category: 'concepts',
    difficulty: 'Senior',
    title: 'Backpressure in high-throughput backends',
    prompt: 'What happens to a service without backpressure when upstream traffic exceeds downstream processing speed?',
    answer: 'Unbounded queues grow linearly in memory until GC thrashing or OOMKilled crashes wipe out *all* in-flight work. Backpressure signals producers to slow down—via bounded queues, HTTP `429`/`503` load shedding, TCP flow control, or reactive pull credits—keeping latency bounded and service alive under overload.',
    explanation: 'Shedding 20% of excess requests with fast `503` responses beats letting 100% of requests time out at 30 seconds.',
    example: 'Priority load shedding drops non-critical analytics/search suggestions while preserving authenticated checkout requests.',
    followUps: [
      'Compare LIFO vs. FIFO queue processing under overload (CoDel algorithm).',
      'How do streaming frameworks propagate backpressure across network sockets?',
    ],
    commonMistakes: [
      'Creating unbounded in-memory channels or worker task arrays.',
      'Letting callers queue behind 10-second timeouts already doomed to expire before execution begins.',
    ],
    tags: ['backpressure', 'overload', 'reliability'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Event sourcing and CQRS tradeoffs',
    prompt: 'Explain event sourcing and CQRS honestly—when do they shine and when are they costly over-engineering?',
    answer: 'Event sourcing persists an immutable append-only log of domain events as the source of truth rather than overwriting current rows; CQRS separates write command models from denormalized read projections. They excel in strict audit/ledger/temporal domains (banking, accounting, collaborative versioning) but add steep complexity around schema evolution, eventual consistency, snapshots, and GDPR deletion.',
    explanation: 'You can adopt lightweight CQRS (optimized read views/replicas) *without* full event sourcing whenever read and write shapes diverge.',
    example: 'Double-entry accounting ledgers are naturally event-sourced: balances are sums of immutable journal entries, never overwritten `UPDATE balance` statements.',
    followUps: [
      'How do snapshots prevent replaying 50 million events to load one aggregate?',
      'How do you handle GDPR "right to be forgotten" in an immutable event store (crypto-shredding)?',
    ],
    commonMistakes: [
      'Using event sourcing for ordinary CRUD apps just to get an audit log (an audit table is far simpler).',
      'Mutating past event schemas without upcasters.',
    ],
    tags: ['event-sourcing', 'cqrs', 'architecture'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Saga pattern for multi-service workflows',
    prompt: 'Since distributed 2PC locks do not scale across microservices, how do sagas handle partial failures?',
    answer: 'A saga sequences local ACID transactions across services; if step k fails, it executes explicit *compensating transactions* for steps k-1..1 to undo business effects (e.g., refund payment, release inventory). Choreography uses events; orchestration uses a durable state machine/workflow engine (like Temporal) for visibility and clear retries.',
    explanation: 'Because intermediate states are briefly visible to other users (no global isolation), sagas rely on semantic locks (like `"pending_confirmation"`) and idempotent compensations.',
    example: 'Booking a trip reserves flight → hotel → car; if car reservation fails, the orchestrator reliably cancels hotel then flight.',
    followUps: [
      'What happens if a compensating action itself fails transiently?',
      'Compare choreography vs. orchestration when workflows grow to 8+ steps.',
    ],
    commonMistakes: [
      'Designing compensations that cannot be retried safely or assume external emails can be "unsent."',
      'Using distributed choreography without a correlation trace or timeout monitor.',
    ],
    tags: ['saga', 'microservices', 'workflows'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Full-text search engines vs. SQL `LIKE`',
    prompt: 'Why does `WHERE body LIKE \'%error%\'` fail at scale, and how do inverted indexes in Elasticsearch/Postgres FTS solve it?',
    answer: 'Leading-wildcard `LIKE` cannot use a standard B-Tree, forcing sequential full-table scans. Inverted indexes tokenize, normalize, and stem text, mapping every term to sorted posting lists of document IDs/positions—enabling fast Boolean, phrase, fuzzy, and BM25 relevance-ranked queries.',
    explanation: 'PostgreSQL `tsvector` + GIN indexes and `pg_trgm` trigram indexes often handle tens of millions of rows without operating a separate Elasticsearch cluster.',
    example: 'Syncing orders to Elasticsearch adds eventual consistency lag and dual-write complexity; add a dedicated search engine only when relevance tuning, faceting, or scale justifies it.',
    followUps: [
      'What is BM25 relevance scoring conceptually?',
      'How do you keep a search index synchronized with Postgres reliably?',
    ],
    commonMistakes: [
      'Spinning up Elasticsearch for simple exact-match filters or tiny 10k-row tables.',
      'Skipping deletion sync so deleted private records stay searchable.',
    ],
    tags: ['search', 'inverted-index', 'postgres'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Zero-downtime database schema migrations',
    prompt: 'Describe the expand-and-contract workflow for renaming or splitting a live column on a 100M-row table with zero downtime.',
    answer: 'Never rename or drop a column while old app code still references it. Expand in 4 safe deploys: (1) add new nullable column, (2) dual-write old+new in app code, (3) backfill historical rows in throttled batches, (4) switch reads to new column, then later (5) stop writing old and drop it cleanly. Create indexes `CONCURRENTLY` to avoid write locks.',
    explanation: 'In PostgreSQL, adding a `NOT NULL` constraint naively scans and locks the table exclusively; add `CHECK (...) NOT VALID`, validate concurrently, then promote.',
    example: 'Rolling deploys run old and new app versions side-by-side—expand-and-contract ensures both versions stay valid simultaneously.',
    followUps: [
      'Why does `ALTER TABLE ADD COLUMN ... DEFAULT` behave safely in Postgres 11+ (metadata-only) vs. volatile defaults?',
      'How do lock timeouts (`SET lock_timeout = \'2s\'`) prevent a queued migration from freezing production traffic?',
    ],
    commonMistakes: [
      'Combining destructive schema drops and app changes inside the same deploy.',
      'Running unthrottled 100M-row backfills that saturate replication lag.',
    ],
    tags: ['migrations', 'postgres', 'zero-downtime'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Object storage semantics and multipart design',
    prompt: 'How does object storage (S3/GCS) differ fundamentally from POSIX block filesystems?',
    answer: 'Object storage exposes flat key-value namespaces over HTTP with immutable object blobs, massive durability (11 nines), virtually unlimited scale, and higher per-request latency—no arbitrary mid-file byte overwrites, no true atomic directory renames, and per-prefix rate partitioning. Use conditional writes (`If-None-Match`) when coordinating concurrent uploads.',
    explanation: 'Modern S3 supports strong read-after-write consistency and conditional `PUT`s, enabling serverless locking patterns and lakehouse table commits directly on object storage.',
    example: 'Instead of updating a single 10 GB CSV file in S3 repeatedly, append immutable Parquet objects partitioned by date and swap a tiny manifest.',
    followUps: [
      'Why are presigned URLs ideal for both uploads and private downloads?',
      'How do you prevent path-traversal or bucket-policy leaks when accepting user filenames as object keys?',
    ],
    commonMistakes: [
      'Mounting S3 as a POSIX filesystem for active SQLite/database files.',
      'Using user-supplied raw filenames directly as keys instead of opaque UUIDs.',
    ],
    tags: ['s3', 'storage', 'cloud'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'WebSockets, SSE, and long polling compared',
    prompt: 'Compare Server-Sent Events (SSE), WebSockets, and long polling for delivering real-time backend updates.',
    answer: 'SSE streams unidirectional server→client events over plain HTTP with built-in browser auto-reconnect, `Last-Event-ID` resume, and easy proxy/load-balancer support—ideal for notifications, feeds, and LLM streaming. WebSockets provide low-latency full-duplex binary/text frames for chat, gaming, and collaborative editors. Long polling is a fallback for constrained proxies.',
    explanation: 'Because SSE rides standard HTTP, auth cookies, compression, and corporate firewalls work smoothly out of the box without upgrade handshakes.',
    example: 'Stock tickers and AI token streams fit SSE cleanly; multiplayer cursor sync fits WebSockets.',
    followUps: [
      'How do you fan out a message to 100k WebSocket clients connected across 40 backend nodes?',
      'Why do idle WebSocket/SSE connections need periodic heartbeat pings?',
    ],
    commonMistakes: [
      'Adopting WebSockets when data only flows one direction from server to client.',
      'Storing WebSocket session routing only in one pod’s memory without a Redis/NATS pub-sub backplane.',
    ],
    tags: ['realtime', 'sse', 'websockets'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Thread pools vs. async event loops',
    prompt: 'Compare thread-per-request servers (Java/Tomcat), goroutines (Go), and single-threaded event loops (Node.js/asyncio) under high concurrency.',
    answer: 'Thread-per-request simplifies blocking code but costs ~1 MB stack per thread and context-switching overhead above a few thousand concurrent connections. Event loops multiplex tens of thousands of I/O sockets on one thread with minimal RAM, yet freeze completely if any CPU-heavy or blocking sync call runs on the loop. Go/JVM virtual threads combine simple sequential code with lightweight M:N user-space scheduling.',
    explanation: 'Match model to workload: CPU-bound video encoding needs worker threads/processes equal to CPU cores; I/O-bound API gateways thrive on non-blocking multiplexing or virtual threads.',
    example: 'Running synchronous password hashing or huge JSON parsing on Node’s main loop stalls every other user’s HTTP request until completion.',
    followUps: [
      'How do Java 21 virtual threads avoid "pinning" issues?',
      'Why must CPU-intensive work in Node.js move to `worker_threads` or separate job queues?',
    ],
    commonMistakes: [
      'Assuming async/await executes CPU loops in parallel automatically.',
      'Mixing blocking drivers inside Python `asyncio` coroutines.',
    ],
    tags: ['concurrency', 'event-loop', 'runtimes'],
  },
  {
    category: 'concepts',
    difficulty: 'Intermediate',
    title: 'Graceful shutdown and SIGTERM handling',
    prompt: 'What exact sequence must a backend server execute upon receiving `SIGTERM` to achieve zero dropped requests during deploys?',
    answer: 'Stop accepting new traffic (mark readiness probe failing immediately and wait briefly for load balancer endpoint removal), close listening sockets, stop picking up new queue jobs, wait for in-flight requests/transactions to finish up to a drain deadline, flush telemetry/buffers, close DB pools cleanly, and exit 0 before the platform sends `SIGKILL`.',
    explanation: 'Kubernetes removes a terminating pod from Services *asynchronously* while delivering `SIGTERM`. A short pre-stop sleep (e.g., 5s) avoids race-condition 502s from edge proxies still routing to the dying pod.',
    example: 'A payment worker draining gracefully finishes writing the active charge + outbox event instead of getting killed halfway through.',
    followUps: [
      'What happens to long-lived WebSocket/SSE connections during rolling deploys?',
      'Why set `terminationGracePeriodSeconds` slightly above your HTTP drain timeout?',
    ],
    commonMistakes: [
      'Exiting `process.exit(0)` immediately inside the `SIGTERM` handler.',
      'Never registering a readiness flip separately from liveness probes.',
    ],
    tags: ['lifecycle', 'kubernetes', 'zero-downtime'],
  },

  // === 10 PRACTICAL SCENARIOS ===
  {
    category: 'scenarios',
    difficulty: 'Senior',
    title: 'Eliminating the N+1 query problem cleanly',
    prompt: 'An endpoint listing 50 orders with customer names and line items executes 101 SQL queries. Show two clean ways to fix it and note their tradeoffs.',
    answer: 'Option 1: SQL `JOIN` (clean for 1:1 relations like order→customer, watch Cartesian row explosion on multiple 1:N joins). Option 2: Batched `WHERE order_id = ANY($1)` eager loading (DataLoader pattern) returning 2–3 flat queries total regardless of list size, merging rows in memory via a `Map`.',
    explanation: 'Catching N+1 regressions automatically with query-count assertions in integration tests prevents them from creeping back in via ORM lazy loading.',
    example: 'Fetching 50 orders + 1 batched customer lookup + 1 batched line-item lookup runs in 3 predictable index scans (~3ms vs 180ms).',
    codeExample: {
      language: 'typescript',
      title: 'Batched eager-loading without ORM magic',
      code: `const orders = await db.orders.list(orgId, limit);
const ids = orders.map((o) => o.id);
const items = await db.orderItems.findByOrderIds(ids); // single SELECT ... WHERE order_id = ANY($1)
const byOrder = Map.groupBy(items, (item) => item.orderId);
return orders.map((o) => ({ ...o, items: byOrder.get(o.id) ?? [] }));`,
    },
    followUps: [
      'When can joining two independent 1:N relations accidentally multiply row counts (fan-out explosion)?',
      'How does Facebook’s DataLoader coalesce concurrent field lookups inside one GraphQL tick?',
    ],
    commonMistakes: [
      'Enabling ORM lazy loading across nested loops inside API serializers.',
      'Passing 100,000 IDs inside a single `IN (...)` clause without batch chunking.',
    ],
    tags: ['sql', 'n-plus-one', 'performance'],
  },
  {
    category: 'scenarios',
    difficulty: 'Senior',
    title: 'Preventing double-booking under high concurrency',
    prompt: '1,000 users click "Reserve Seat 14A" at the exact same millisecond. Design the backend flow so exactly one succeeds and none wait forever.',
    answer: 'Enforce uniqueness in the database itself: either a unique partial index (`CREATE UNIQUE INDEX ON reservations (event_id, seat_id) WHERE status IN (\'held\', \'confirmed\')`) or conditional atomic `UPDATE seats SET status = \'held\', held_by = $1, hold_expires_at = NOW() + \'10 min\' WHERE id = $2 AND (status = \'available\' OR hold_expires_at < NOW())`. Handle the winning row vs. zero-rows-updated (`409 Conflict`) without check-then-act races.',
    explanation: 'A short TTL hold (`10 min`) lets the winner complete payment calmly; expired holds become reclaimable automatically by conditional update or cleanup job.',
    example: 'Relying on an in-memory mutex or `SELECT status` before `UPDATE` fails immediately across multiple API nodes or concurrent transactions.',
    followUps: [
      'How do you absorb 100,000 ticket requests at drop time without crushing Postgres (virtual waiting room)?',
      'What happens if payment completes 2 seconds *after* the hold expires?',
    ],
    commonMistakes: [
      'Checking availability in Redis/code with `if (seat.available)` and updating in a separate query.',
      'Holding a database transaction open while waiting for the user to type their credit card.',
    ],
    tags: ['concurrency', 'locking', 'postgres'],
  },
  {
    category: 'scenarios',
    difficulty: 'Senior',
    title: 'Designing a multi-tenant data isolation model',
    prompt: 'Compare silo (DB per tenant), bridge (schema per tenant), and pool (shared tables + `tenant_id` + RLS) for a B2B SaaS backend.',
    answer: 'Shared pool (`tenant_id` + Postgres Row-Level Security) minimizes cost, simplifies migrations, and supports thousands of tenants efficiently. Schema-per-tenant isolates lightly but degrades migration and catalog performance beyond a few hundred/thousand tenants. DB-per-tenant gives maximum blast-radius isolation and residency compliance for large enterprise customers at higher ops cost.',
    explanation: 'Many mature SaaS platforms use a hybrid: pooled Postgres for SMB tiers plus dedicated siloed instances for regulated enterprise contracts.',
    example: 'Setting `SET LOCAL app.current_tenant = $1` per transaction with RLS policies enforced by Postgres ensures even a forgotten `WHERE tenant_id` clause never leaks cross-tenant data.',
    followUps: [
      'How do you prevent one noisy tenant from starving others on a shared pool?',
      'Why does connection pooling require `SET LOCAL` instead of session-level `SET`?',
    ],
    commonMistakes: [
      'Using session-level `SET` with PgBouncer transaction pooling, leaking Tenant A’s context into Tenant B’s query.',
      'Creating 20,000 Postgres schemas and hitting metadata/migration bottlenecks.',
    ],
    tags: ['multi-tenancy', 'rls', 'postgres'],
  },
  {
    category: 'scenarios',
    difficulty: 'Senior',
    title: 'Designing a distributed lock safely (and knowing when not to)',
    prompt: 'A cron service runs across 3 pods and a nightly invoice job must run once. How do you coordinate safely—and why is Redis Redlock controversial?',
    answer: 'Prefer a durable DB-backed lease (`INSERT ... ON CONFLICT`) or Postgres advisory lock where lock ownership stays tied to a real transactional store with monotonically increasing **fencing tokens**. Every downstream write checks the fencing token so a paused/GC-stalled old leader can never overwrite a newer leader’s work. Redlock depends on bounded wall-clock assumptions that can break during long GC pauses.',
    explanation: 'No lock prevents corruption *by itself* if the worker stalls past TTL and resumes writing—only idempotency and fencing tokens protect correctness.',
    example: 'Better yet: give every nightly invoice a unique constraint `(customer_id, billing_period)`, turning duplicate runs into harmless no-ops.',
    followUps: [
      'Explain Martin Kleppmann’s fencing-token critique of timed leases.',
      'How do leader-election leases in etcd/ZooKeeper handle network partitions?',
    ],
    commonMistakes: [
      'Using Redis `SET NX EX` without a unique owner token on `DEL` (deleting another worker’s lock).',
      'Assuming a lock alone guarantees exactly-once side effects.',
    ],
    tags: ['distributed-locks', 'fencing', 'redis'],
  },
  {
    category: 'scenarios',
    difficulty: 'Intermediate',
    title: 'Processing large CSV exports without exhausting RAM',
    prompt: 'Customers request exports of 5 million order rows as CSV. How do you deliver them safely without timing out or OOMing API nodes?',
    answer: 'Move large exports to async background jobs: enqueue the export request, return `202 Accepted` with a job ID, stream rows using a database server-side cursor in batches of 5,000 straight through a CSV encoder into S3 multipart upload (keeping constant ~20 MB RAM), store the checksum/expiry, and notify the user with a short-lived presigned download URL.',
    explanation: 'Running heavy exports on read replicas also protects OLTP primary performance from long-lived MVCC snapshots.',
    example: 'Even for smaller synchronous downloads, pipe DB stream → HTTP response with backpressure instead of building a giant string array in memory.',
    followUps: [
      'How do you keep a long export cursor from causing autovacuum bloat or replica conflict cancellations?',
      'How do you sanitize CSV cell values starting with `=`, `+`, `-`, or `@`?',
    ],
    commonMistakes: [
      'Calling `SELECT * FROM orders` into a Node/Python array before joining strings.',
      'Running 20-minute export queries directly against the OLTP primary.',
    ],
    tags: ['streaming', 'exports', 'postgres'],
  },
  {
    category: 'scenarios',
    difficulty: 'Senior',
    title: 'Designing a global URL shortener at high read skew',
    prompt: 'Architect a URL shortener serving 50,000 reads/sec and 500 writes/sec with low redirect latency.',
    answer: 'Pre-generate unique 62-base short codes (7 chars = 3.5T combinations) using allocated ID ranges (KGS/counter shard) + Feistel permutation so codes aren’t trivially enumerable. Store canonical mappings in a replicated KV/SQL store, cache hot keys aggressively in Redis + CDN edge with `302` (for analytics) or `301` (max edge offload), and buffer click analytics asynchronously onto Kafka/SQS rather than writing Postgres per redirect.',
    explanation: 'Because reads outnumber writes 100:1 and a few viral links take huge traffic (Zipf distribution), edge/CDN caching absorbs the vast majority of hits cleanly.',
    example: 'Using HTTP `301` saves backend CPU completely for immutable links, whereas `302` lets you track clicks and swap destinations later.',
    followUps: [
      'How do you handle malicious phishing links and instant takedown when cached at the CDN?',
      'How do you prevent race conditions if two users request the same custom alias simultaneously?',
    ],
    commonMistakes: [
      'Using MD5 truncation without collision detection and retry.',
      'Performing a synchronous `UPDATE clicks = clicks + 1` row lock on Postgres for every redirect.',
    ],
    tags: ['system-design', 'caching', 'scale'],
  },
  {
    category: 'scenarios',
    difficulty: 'Intermediate',
    title: 'Handling GDPR deletion across microservices and backups',
    prompt: 'A user deletes their account. How do you remove or anonymize their PII across primary DBs, search indexes, caches, logs, and immutable backups?',
    answer: 'Publish a durable `UserDeleted` event tracked by a deletion-orchestration workflow: delete/anonymize primary PII rows (preserving anonymized financial ledger totals required by tax law), purge Redis caches and search indexes, revoke sessions/API keys, and mark completion per downstream service. For immutable backups, document bounded retention TTL or use per-user encryption keys (crypto-shredding).',
    explanation: 'Keep a minimal hashed tombstone/audit record proving compliance without retaining the erased personal data itself.',
    example: 'Replacing `email` with `deleted_<hash>@redacted.invalid` keeps foreign keys intact for historical invoice accounting without identifying the person.',
    followUps: [
      'How do you verify a restored old backup does not accidentally resurrect deleted users?',
      'Which transactional records may legally be retained despite erasure requests?',
    ],
    commonMistakes: [
      'Running `DELETE FROM users CASCADE` and silently destroying legally required tax invoices.',
      'Forgetting PII copies inside Elasticsearch, analytics warehouses, and Redis caches.',
    ],
    tags: ['privacy', 'gdpr', 'architecture'],
  },
  {
    category: 'scenarios',
    difficulty: 'Senior',
    title: 'Protecting an API from thundering herd cache stampedes',
    prompt: 'When a popular homepage cache key expires under 20,000 req/s, how do you prevent all 20,000 requests from hammering the database simultaneously?',
    answer: 'Combine three defenses: (1) singleflight / request coalescing inside each node so only one caller recomputes a missing key per process, (2) distributed soft-lock or background refresh-ahead before hard TTL expiry (serve stale briefly while one worker refreshes), and (3) jittered TTLs so unrelated keys never expire on the same second.',
    explanation: 'Stale-while-revalidate on Redis/CDN caches turns tail latency spikes into flat single-digit milliseconds even under heavy spikes.',
    example: 'Storing `{ payload, softExpireAt }` inside Redis with a longer hard TTL lets the first caller arriving after `softExpireAt` refresh asynchronously while everyone else reads the valid cached copy.',
    followUps: [
      'What happens if the singleflight leader request crashes or hangs?',
      'How does probabilistic early expiration (XFetch) eliminate locks completely?',
    ],
    commonMistakes: [
      'Relying only on TTL jitter—which does nothing for a single ultra-hot key.',
      'Blocking all 20,000 callers behind a distributed lock without serving stale data.',
    ],
    tags: ['caching', 'stampede', 'resilience'],
  },
  {
    category: 'scenarios',
    difficulty: 'Senior',
    title: 'Designing a fair multi-tenant background job queue',
    prompt: 'Tenant A enqueues 500,000 email jobs right before Tenant B enqueues 5 password-reset emails. How do you guarantee Tenant B’s emails aren’t delayed hours?',
    answer: 'Separate queues by priority/latency SLA (critical transactional vs. bulk batch) *and* apply fair scheduling across tenants (weighted round-robin / deficit round-robin / per-tenant concurrency caps). Never dump bulk imports and password resets into a single FIFO queue.',
    explanation: 'Critical user-facing flows deserve dedicated worker pools and strict queue-age alerts so a marketing blast can never starve authentication.',
    example: 'Routing `auth_reset` to a fast lane (`maxAge < 10s`) and capping each tenant to at most 10% of bulk workers guarantees responsive UX for every customer.',
    followUps: [
      'How do you prevent starvation of large tenants when small tenants keep trickling in?',
      'How should visibility timeout + heartbeats work for variable-duration jobs?',
    ],
    commonMistakes: [
      'Running a single global FIFO queue for every job type.',
      'Retrying failed bulk emails infinitely ahead of fresh high-priority jobs.',
    ],
    tags: ['queues', 'fairness', 'multi-tenancy'],
  },
  {
    category: 'scenarios',
    difficulty: 'Intermediate',
    title: 'Safely consuming third-party APIs with strict rate limits',
    prompt: 'Your backend integrates with a partner API capped at 100 req/min globally across all your pods. How do you maximize throughput without triggering 429 bans?',
    answer: 'Route outbound calls through a shared distributed token-bucket limiter (or single egress proxy/worker) keyed to the partner account, respect `Retry-After` / `X-RateLimit-Remaining` headers dynamically, prioritize interactive requests over background sync jobs, and batch multiple items into bulk partner endpoints wherever supported.',
    explanation: 'Client-side local throttling multiplied across autoscaled pods breaks hard account-wide quotas whenever traffic scales up.',
    example: 'Coalescing 10 individual customer lookups into one partner `POST /batch-lookup` endpoint cuts quota consumption by 90%.',
    followUps: [
      'How do you queue overflow background work durably while returning fast errors to live callers?',
      'What happens when the partner changes limits temporarily without notice?',
    ],
    commonMistakes: [
      'Hardcoding `sleep(600ms)` locally on every worker without considering pod count.',
      'Ignoring the partner’s `Retry-After` header during backoff.',
    ],
    tags: ['rate-limiting', 'integrations', 'resilience'],
  },
];
