import type { RawQuestion } from '../types';

export const AI_B: RawQuestion[] = [
  // ─── 15 Practical Scenarios ──────────────────────────────────────────────
  {
    category: 'scenarios',
    difficulty: 'Intermediate',
    title: 'Multi-Tenant RAG with Strict Document ACLs',
    prompt:
      'Design a RAG system for an enterprise SaaS workspace where 5,000 companies share one index, yet users must never see answers synthesized from documents they lack permission to read.',
    answer:
      'Enforce permissions BEFORE generation—never ask the LLM to redact unauthorized context. Attach tenant_id, workspace_id, and allowed_role_ids (or group ACL tokens) as indexed metadata on every chunk. At query time, resolve the caller’s authoritative permissions from your identity service in backend code, apply mandatory pre-filtering in the vector and BM25 queries, verify every returned chunk ID against the live ACL store for critical docs, and isolate any semantic or KV caches by tenant and permission hash.',
    explanation:
      'Even if a document leaks into the prompt and you instruct the LLM "only mention allowed items," indirect prompt injection or summarization will leak restricted facts. Pre-retrieval filtering guarantees zero unauthorized bytes ever enter the context window.',
    example:
      'When an employee leaves the Finance group, their JWT revokes the `group:finance` claim immediately—even before document re-indexing—because every retrieval query injects `allowed_groups IN user.active_groups` dynamically.',
    codeExample: {
      language: 'typescript',
      title: 'Mandatory tenant + ACL filter before vector retrieval',
      code: `interface RetrievalAuth {
  tenantId: string;
  activeGroupIds: string[];
}

export function buildAclFilter(auth: RetrievalAuth) {
  if (!auth.tenantId || auth.activeGroupIds.length === 0) {
    throw new Error('Missing authoritative tenant or group scope');
  }
  return {
    must: [
      { key: 'tenant_id', match: { value: auth.tenantId } },
      { key: 'allowed_groups', match: { any: auth.activeGroupIds } },
    ],
  };
}`,
    },
    followUps: [
      'What happens to HNSW recall when a small tenant holds only 0.02% of the shared index?',
      'When would you shard physically per enterprise tenant instead of logical metadata filtering?',
    ],
    commonMistakes: [
      'Letting the LLM pass tenant_id or user permissions via a tool argument.',
      'Filtering ACLs only after retrieving top-10 global chunks, leaving zero results for restricted users.',
    ],
    tags: ['rag', 'security', 'multi-tenant', 'acl'],
  },
  {
    category: 'scenarios',
    difficulty: 'Intermediate',
    title: 'Cutting LLM Inference Spend by 70% Without Quality Loss',
    prompt:
      'Your product’s AI API bill hit $120k/month using a frontier model for every request. How would you systematically cut cost by 70% while protecting answer quality?',
    answer:
      'First profile traffic by workflow, token breakdown (system vs. retrieved context vs. output), and difficulty. Introduce model routing: send classification, routing, extraction, and simple FAQs to a small fast model or distilled classifier, reserving the frontier model for ambiguous or multi-step reasoning. Stabilize static system prompts at the prefix to hit prompt/KV caching (50–90% input discount). Trim bloated retrieval payloads via reranking, shorten verbose output schemas, and move async jobs (evals, nightly summaries) to 50%-off batch APIs.',
    explanation:
      'Teams routinely discover that 60–80% of requests are straightforward tasks where a frontier model delivers identical accuracy to a model 15× cheaper. Measure every optimization against a locked golden eval set before rolling out.',
    example:
      'Routing 72% of support ticket triage to a small model, enabling prefix caching on 4k-token instructions, and reranking from top-20 down to top-5 chunks drops spend from $120k to $31k/month with flat CSAT.',
    followUps: [
      'How do you design a confidence-based cascade from a cheap model up to a frontier model?',
      'How do dynamic timestamps in system prompts silently destroy prompt cache hit rates?',
    ],
    commonMistakes: [
      'Switching every workflow blindly to a smaller model without per-slice regression evals.',
      'Running real-time streaming endpoints for offline batch summarization jobs.',
    ],
    tags: ['cost-optimization', 'routing', 'caching', 'llmops'],
  },
  {
    category: 'scenarios',
    difficulty: 'Senior',
    title: 'Evaluating a RAG Assistant Before Production Launch',
    prompt:
      'You are launching a legal-policy RAG assistant where unsupported claims create compliance risk. Design the pre-launch evaluation harness.',
    answer:
      'Build a versioned golden set of 200–400 realistic queries covering direct lookups, multi-hop syntheses, ambiguous phrasing, out-of-scope refusals, and adversarial injections, labeled by legal SMEs with required source chunk IDs and reference key facts. Evaluate retrieval and generation separately: track Recall@K, MRR, and NDCG for the retriever; track atomic claim faithfulness/groundedness, citation precision, answer completeness, and abstention accuracy for the generator. Run automated judge checks calibrated against SME labels as CI release gates.',
    explanation:
      'Separating retrieval metrics from generation metrics prevents wasted debugging: if the right clause never entered the prompt, rewriting the system prompt cannot fix the hallucination.',
    example:
      'When an assistant falsely claims "30-day refunds apply globally," the harness flags Recall@5 = 1.0 (the EU exception chunk WAS retrieved) and Faithfulness = 0.5, isolating the issue to synthesis rather than search.',
    followUps: [
      'How do you quantify "appropriate abstention" when the answer genuinely does not exist in the corpus?',
      'How do you prevent overfitting prompts to your 200-question golden set?',
    ],
    commonMistakes: [
      'Using only generic BLEU or cosine similarity between generated and reference answers.',
      'Having no unanswerable negative test cases to verify safe refusal.',
    ],
    tags: ['evaluation', 'rag', 'compliance', 'testing'],
  },
  {
    category: 'scenarios',
    difficulty: 'Intermediate',
    title: 'Building a Reliable Document Extraction Pipeline',
    prompt:
      'Architect a pipeline extracting structured line-item JSON from 100,000 scanned PDFs and multi-page invoices daily.',
    answer:
      'Classify pages upfront (native text PDF vs. scanned image/table). Route clean PDFs through layout-aware parsers preserving reading order and table grids; route scans through modern vision-language models or layout OCR. Feed parsed page markdown + page images into a constrained-schema LLM call returning line items, bounding/page citations, and per-field confidence cues. Validate arithmetically in deterministic code (subtotal + tax == total, valid dates, known vendor IDs). Queue failures and low-confidence records to a human review UI, persisting immutable source hashes and model versions for idempotent reruns.',
    explanation:
      'Deterministic cross-field invariant checks catch silent OCR and LLM digit swaps immediately ("$1,480" vs "$1,840") at near-zero cost, turning 97% extraction accuracy into 99.9% verified ledger accuracy.',
    example:
      'If a 3-page invoice yields line items summing to $4,210.00 while the extracted total says $4,310.00, the pipeline automatically retries that single page with a high-resolution vision crop before escalating to human review.',
    followUps: [
      'How do you handle a table split cleanly across pages 2 and 3 without duplicating header rows?',
      'How would you benchmark OCR-then-LLM vs. end-to-end multimodal VLM extraction?',
    ],
    commonMistakes: [
      'Using naive pypdf plain-text dumps that scramble multi-column invoices.',
      'Storing extracted outputs without linking back to exact source page numbers for audit review.',
    ],
    tags: ['extraction', 'ocr', 'vlm', 'pipelines'],
  },
  {
    category: 'scenarios',
    difficulty: 'Senior',
    title: 'Designing Safe Human-in-the-Loop Tool Agents',
    prompt:
      'Design an AI customer-operations agent that can inspect accounts, draft replies, issue refunds, and cancel subscriptions safely.',
    answer:
      'Classify tools into risk tiers: read-only tools execute automatically; reversible low-value writes run behind strict policy limits (e.g., refund <= $50 with idempotency key and rate limit); irreversible or high-value mutations emit a pending action proposal requiring explicit human approval with full diff preview. Bind every tool execution to the authenticated user/tenant context on the server, cap max loop iterations and token spend per run, log full structured trace steps, and validate arguments deterministically before calling downstream services.',
    explanation:
      'Autonomous loops fail asymmetrically—one prompt injection or misread ID during a refund loop can cause financial damage in seconds. Tiered approval concentrates human attention strictly on high-blast-radius actions while automating routine lookups.',
    example:
      'For a $240 refund request, the agent gathers shipment tracking, verifies the late-delivery policy, creates a `pending_approval` record with evidence links, and pauses cleanly until a support lead clicks Approve.',
    followUps: [
      'How do you prevent duplicate side effects when an agent retries after a network timeout?',
      'How do you design timeout and fallback behavior when an external API returns 5xx mid-loop?',
    ],
    commonMistakes: [
      'Giving a single agent loop unrestricted write access to production admin APIs.',
      'Omitting max-step and max-cost circuit breakers on agent execution loops.',
    ],
    tags: ['agents', 'safety', 'hitl', 'tool-calling'],
  },
  {
    category: 'scenarios',
    difficulty: 'Intermediate',
    title: 'Incremental Re-Indexing Without Downtime or Stale Chunks',
    prompt:
      'Your RAG knowledge base syncs 50,000 docs from Notion and Confluence where pages are edited, renamed, and deleted continuously. How do you keep embeddings fresh without duplicate or orphaned chunks?',
    answer:
      'Track each source document by immutable `doc_id` plus `content_hash` and `source_updated_at`. On webhook or polling sync, skip unchanged docs immediately. When a doc changes, chunk and embed the new revision outside the live read path using deterministic IDs (`doc_id:revision:chunk_idx`), upsert new chunks, atomically swap or mark the active revision pointer, and delete prior revision chunks. Handle deletions via tombstones and periodic reconciliation sweeps against the source API to catch missed webhooks.',
    explanation:
      'Naively appending chunks on edits creates ghostly duplicate passages where old 2024 policies compete with updated 2026 clauses inside top-k retrieval.',
    example:
      'Embedding model upgrades use blue/green index collections (`kb_v2_e5_large`): backfill offline, run shadow Recall@K evaluation, flip the read alias atomically, then retire the old collection.',
    followUps: [
      'How do you prevent unnecessary re-embedding when only metadata tags or permissions change?',
      'Why should chunk-level content hashes avoid redundant embedding calls on minor typo edits elsewhere in a huge doc?',
    ],
    commonMistakes: [
      'Deleting old chunks before confirming new embeddings succeeded, leaving search blind during failures.',
      'Mixing two embedding model versions inside one vector collection during a partial rollout.',
    ],
    tags: ['rag', 'indexing', 'sync', 'pipelines'],
  },
  {
    category: 'scenarios',
    difficulty: 'Senior',
    title: 'Real-Time Streaming UX with Citations and Tool Progress',
    prompt:
      'Design a low-latency streaming chat API using SSE that streams tokens, surfaces inline source citations, shows live tool execution steps, and supports clean cancellation.',
    answer:
      'Use Server-Sent Events (SSE) over HTTP with typed event frames (`status`, `citation`, `token`, `error`, `done`). Emit `status` updates immediately as retrieval or tools start so perceived latency feels instant even before the first token. Send indexed `citation` payloads as soon as retrieval completes so inline markers like `[1]` render live as tokens stream. Propagate `AbortController` cancellation from the client connection all the way to the upstream LLM stream to stop burning tokens immediately when a user clicks Stop or disconnects.',
    explanation:
      'Waiting for full completion before showing citations or tool status makes a 4-second response feel broken. Streaming structured event envelopes lets the UI show progressive trust cues immediately.',
    example:
      'Within 180ms the user sees "Searching 42 policy docs…", at 450ms source pills attach, and at 650ms tokens stream smoothly at ~60 tok/s.',
    followUps: [
      'How do you prevent reverse proxies like Nginx from buffering SSE chunks?',
      'How do you validate that every `[n]` citation the model emits actually exists in the retrieved list?',
    ],
    commonMistakes: [
      'Leaving upstream LLM requests running to completion after the user closes the tab.',
      'Parsing half-streamed JSON with brittle string slicing instead of typed SSE event envelopes.',
    ],
    tags: ['streaming', 'sse', 'ux', 'latency'],
  },
  {
    category: 'scenarios',
    difficulty: 'Intermediate',
    title: 'Choosing Between Prompting, RAG, Fine-Tuning, and Distillation',
    prompt:
      'A product lead asks to "fine-tune an LLM on our company wiki and Slack." How do you decide which approach—prompting, RAG, SFT, or distillation—solves the actual problem?',
    answer:
      'Follow a disciplined escalation ladder. Start with structured prompting + evaluation to confirm baseline capability and build a golden set. Use RAG for proprietary, frequently updated, or permission-scoped facts requiring citations. Use SFT/LoRA when you need strict output style, domain phrasing, complex schemas, or shorter prompts where base prompting hits a ceiling. Use distillation only once you have high-volume proven workflows and want to cut unit cost/latency using a smaller model trained on verified traces.',
    explanation:
      'Slack messages contain contradictions, stale jokes, and sensitive HR threads—fine-tuning a model on raw Slack bakes transient misinformation permanently into weights with zero access control or citation ability.',
    example:
      'For the wiki assistant, RAG over curated Notion/wiki pages with ACL filters delivers accurate cited answers in one week; later, 3,000 vetted routing calls can be distilled into a small model to cut latency.',
    followUps: [
      'What concrete evidence from your eval suite justifies moving from RAG to SFT?',
      'How do you handle a problem needing both domain jargon understanding AND live changing inventory?',
    ],
    commonMistakes: [
      'Jumping straight to GPU fine-tuning before building an evaluation dataset.',
      'Using fine-tuning as a substitute for a searchable, permission-aware database.',
    ],
    tags: ['architecture', 'rag', 'fine-tuning', 'strategy'],
  },
  {
    category: 'scenarios',
    difficulty: 'Senior',
    title: 'Hybrid Search & Query Rewriting for Conversational Memory',
    prompt:
      'In a multi-turn assistant, a user asks "What are its limits?" right after discussing a specific API endpoint. How do you retrieve the right documents cleanly?',
    answer:
      'Do not embed the raw follow-up pronoun string directly. Add a lightweight query-condensing step using a fast model that rewrites the latest turn plus recent chat history into a standalone search query (e.g., "POST /v1/batches rate limits and max file size"), while leaving the user’s original wording intact for the final answer generator. Combine rewritten query retrieval with HyDE or multi-query expansion only when initial recall scores low.',
    explanation:
      'Standalone rewriting resolves coreferences ("it", "that plan", "the second option") that destroy both BM25 matching and vector similarity, while keeping the rewrite model fast (<150ms) and small.',
    example:
      'Rewriting "How about the Enterprise tier?" to "Enterprise tier SSO and audit log retention limits" lifts Recall@5 on multi-turn benchmarks from 58% to 89%.',
    followUps: [
      'When can query rewriting accidentally inject hallucinations or drop key error codes?',
      'How do you run query rewriting in parallel with other UI setup steps to hide latency?',
    ],
    commonMistakes: [
      'Concatenating the entire 10-turn chat history into a single embedding query vector.',
      'Using an expensive frontier model just to condense follow-up search strings.',
    ],
    tags: ['conversational-rag', 'query-rewriting', 'search'],
  },
  {
    category: 'scenarios',
    difficulty: 'Senior',
    title: 'Guardrails and PII Redaction Pipeline',
    prompt:
      'Your healthcare startup sends customer inquiries to an external LLM API. Design a low-latency PII redaction and guardrail layer.',
    answer:
      'Run deterministic regex/checksum detectors (SSN, card Luhn checks, MRN formats, emails) plus a lightweight local NER model (running on CPU/ONNX in <25ms) BEFORE any external API call. Replace sensitive entities with consistent reversible placeholders (`<PATIENT_1>`, `<EMAIL_1>`) using an encrypted in-memory/per-request vault, forward only scrubbed text to the LLM (under a Zero Data Retention / BAA contract), and rehydrate authorized tokens strictly inside the trusted backend response path. Audit-log guardrail triggers without storing raw PHI.',
    explanation:
      'Regex alone misses free-form names and addresses; an external LLM scrubber defeats the compliance goal by sending PHI outside the boundary first. Combining deterministic detectors with a fast local NER model catches structured and unstructured entities safely.',
    example:
      'Using deterministic placeholders keeps multi-turn context coherent: "Contact <EMAIL_1> regarding <PATIENT_1>" preserves entity identity without exposing the real patient name to third-party inference servers.',
    followUps: [
      'How do you measure false-negative PII leakage recall without keeping raw production PHI in test logs?',
      'What happens when a redaction placeholder is slightly altered by the LLM on output?',
    ],
    commonMistakes: [
      'Logging full unredacted user prompts to third-party observability tools by default.',
      'Relying on prompt instructions ("please ignore SSNs") instead of scrubbing prior to egress.',
    ],
    tags: ['pii', 'privacy', 'guardrails', 'security'],
  },
  {
    category: 'scenarios',
    difficulty: 'Intermediate',
    title: 'Automated Code-Review Assistant Architecture',
    prompt:
      'Design a PR code-review bot that surfaces real bugs and architectural issues without drowning engineers in noisy nitpicks.',
    answer:
      'Fetch the git diff plus surrounding AST/function definitions and repository convention files (lint rules, architecture notes)—never review isolated 3-line hunks blind. Split analysis into specialized narrow checks (security/auth, correctness/edge cases, concurrency) alongside deterministic linters/typecheckers so the LLM never wastes comments on formatting. Deduplicate findings, require each comment to cite exact line numbers and a concrete failure scenario, score confidence/severity, cap comments per PR (e.g., top 5), and track accepted vs. dismissed comment rates to continuously prune noisy rules.',
    explanation:
      'Engineers disable AI review bots within a week if 70% of comments are subjective style nits or false positives. Signal-to-noise ratio—not comment volume—defines product retention.',
    example:
      'A finding must include: exact changed line, concrete input triggering failure, and minimal fix diff. Running deterministic TypeScript/ESLint first eliminates style noise automatically.',
    followUps: [
      'How do you avoid re-commenting on identical unchanged lines after a developer pushes a follow-up commit?',
      'How would you use historical PR review rejections to improve prompt rules?',
    ],
    commonMistakes: [
      'Sending entire 500-file diffs in one bloated prompt expecting reliable bug detection.',
      'Generating comments with no severity threshold or feedback tracking.',
    ],
    tags: ['code-review', 'agents', 'developer-tools'],
  },
  {
    category: 'scenarios',
    difficulty: 'Senior',
    title: 'Natural-Language-to-SQL (Text-to-SQL) Safely in Production',
    prompt:
      'Build a Text-to-SQL analytics copilot over a 200-table warehouse that produces accurate queries and never harms production databases.',
    answer:
      'Never dump all 200 table DDLs into the prompt. Retrieve only the top 5–10 relevant schemas using vector + keyword search over curated table descriptions, column semantics, join keys, and verified example SQL pairs (semantic layer). Constrain execution strictly to a read-only replica role with tenant row-level security, statement timeouts, row limits, and AST validation rejecting DDL/DML/unbounded cross joins. Execute generated SQL against the sandbox, inspect DB errors or empty-result anomalies, allow bounded self-correction (max 2 retries), and show the exact SQL + assumptions beside every chart.',
    explanation:
      'Most Text-to-SQL failures come from ambiguous business definitions ("active user", "net revenue"), not SQL syntax. Anchoring retrieval on a curated metric/semantic layer solves far more errors than switching to a bigger model.',
    example:
      'Mapping "MRR" to a vetted view `mart_monthly_recurring_revenue` removes guesswork around refunds, trials, and annual proration across 12 raw billing tables.',
    followUps: [
      'Why is executing against an AST-validated read-only user with row-level security essential even for internal tools?',
      'How do you detect silently wrong SQL that executes cleanly with 0 syntax errors?',
    ],
    commonMistakes: [
      'Using regex to block "DROP" or "DELETE" instead of DB-enforced read-only roles and AST parsing.',
      'Letting the LLM invent column names instead of supplying exact pruned DDL + sample values.',
    ],
    tags: ['text-to-sql', 'analytics', 'security', 'rag'],
  },
  {
    category: 'scenarios',
    difficulty: 'Intermediate',
    title: 'Model Fallback, Circuit Breakers, and Provider Resilience',
    prompt:
      'Your app depends on an external LLM provider that experiences periodic 429 rate limits and 502 latency spikes. Design a resilient AI gateway layer.',
    answer:
      'Centralize all model calls behind an internal AI gateway implementing timeouts, exponential backoff with jitter on 429/503 (never retrying 400 validation errors), per-provider token/RPM budgeting, circuit breakers that trip when error rate or p95 TTFT breaches SLO, and automatic failover to a secondary region or compatible backup model. Pin prompt templates to work cleanly across fallback models, validate output schemas uniformly, and emit per-model cost, latency, and fallback-rate metrics.',
    explanation:
      'An AI outage often manifests not as a clean 500 error but as a hanging 45-second stream that exhausts your web server’s connection pool. Aggressive first-token timeouts + circuit breakers isolate slow upstream providers before they cascade.',
    example:
      'If primary provider TTFT exceeds 3.5 seconds across >20% of requests over 30 seconds, the gateway opens the circuit for 60s and routes cleanly to a secondary cloud region hosting the same model class.',
    followUps: [
      'Why is jitter mandatory when retrying rate-limited LLM calls?',
      'How do you avoid silent quality regressions when failing over to a backup model family?',
    ],
    commonMistakes: [
      'Putting unbounded retries inside client browsers instead of a rate-aware backend gateway.',
      'Ignoring differences in JSON schema support or system-prompt handling on fallback models.',
    ],
    tags: ['reliability', 'ai-gateway', 'resilience', 'llmops'],
  },
  {
    category: 'scenarios',
    difficulty: 'Senior',
    title: 'Long-Term Memory Architecture for Personal AI Assistants',
    prompt:
      'Design a persistent memory system for a personal assistant that remembers user preferences across months without bloating context or storing incorrect assumptions.',
    answer:
      'Separate memory into three tiers: short-term working window (recent turns + rolling summary), structured episodic/semantic profile facts (key-value preferences, goals, entities with timestamps and confidence), and archival searchable past sessions (RAG). Extract candidate memories asynchronously after conversations using strict rules prioritizing explicit user statements ("remember I prefer TypeScript"), deduplicate/update conflicting facts with temporal validity (`valid_from`, `superseded_at`), let users inspect/edit/delete every stored memory, and retrieve only the small relevant slice per turn.',
    explanation:
      'Unbounded memory append turns contradictory remarks ("I live in Austin" -> "I moved to Seattle") into confused prompts. Modeling explicit supersession and giving users transparent edit controls prevents creepy or stale recall.',
    example:
      'When a user writes "Actually I switched to dark mode and dropped Python for Go," the memory consolidator marks the old language preference superseded instead of keeping both active.',
    followUps: [
      'How do you stop one-off hypothetical statements ("pretend I am a chef") from poisoning persistent memory?',
      'What privacy deletion guarantees (GDPR right to erasure) must your memory store enforce?',
    ],
    commonMistakes: [
      'Injecting every historical memory into every prompt regardless of topic relevance.',
      'Extracting memories synchronously inside the user’s critical streaming response path.',
    ],
    tags: ['memory', 'agents', 'rag', 'architecture'],
  },
  {
    category: 'scenarios',
    difficulty: 'Intermediate',
    title: 'Real-Time Voice AI Agent Latency Budget',
    prompt:
      'You are building a conversational voice AI agent that must feel natural (<800ms end-to-end turn latency). Break down the latency budget and key architectural choices.',
    answer:
      'Natural conversation requires roughly 500–800ms from end of user speech to start of agent audio. Pipeline architectures allocate: ~120ms endpointing/VAD (detecting user pause), ~150ms streaming STT finalization, ~200–300ms LLM time-to-first-sentence/chunk, and ~120ms streaming TTS first audio byte. Minimize latency via streaming at every stage (never wait for full paragraphs), semantic turn detection, concise spoken-style system prompts, filler/acknowledgment phrasing only when tools run slow, barge-in cancellation on user speech, or native speech-to-speech models when prosody matters most.',
    explanation:
      'If you run sequential non-streaming calls (wait for full audio -> full STT -> full LLM -> full TTS), latency balloons past 4–6 seconds and feels broken. Sentence-level pipelining overlaps LLM token generation with TTS synthesis.',
    example:
      'Flushing the first complete clause from the LLM directly into streaming TTS starts audio playback 2.1 seconds earlier than waiting for the full 4-sentence reply.',
    followUps: [
      'How do you handle barge-in when the user interrupts mid-sentence so audio stops within 100ms?',
      'When do you prefer a cascaded STT->LLM->TTS stack over an end-to-end speech-to-speech model?',
    ],
    commonMistakes: [
      'Using naive silence-only VAD (300ms) that constantly interrupts users pausing mid-thought.',
      'Formatting voice LLM outputs with Markdown bullets, URLs, or tables that TTS reads awkwardly.',
    ],
    tags: ['voice-ai', 'latency', 'streaming', 'realtime'],
  },

  // ─── 15 Advanced Concepts ────────────────────────────────────────────────
  {
    category: 'advanced',
    difficulty: 'Senior',
    title: 'Test-Time Compute Scaling and Reasoning Models',
    prompt:
      'Explain test-time compute scaling (inference-time search, verification, and reasoning traces) and when spending more inference tokens beats scaling model weights.',
    answer:
      'Instead of relying solely on larger pretraining runs, test-time scaling allocates dynamic compute at query time—longer internal chain-of-thought traces, parallel sampling with best-of-N / majority voting, or tree search guided by a Process Reward Model (PRM) or deterministic verifier. On hard coding, math, and formal planning tasks where verification is reliable, allocating extra reasoning tokens on a smaller model can match or surpass a much larger model running single-pass.',
    explanation:
      'Easy prompts waste money under fixed heavy reasoning, so adaptive routing decides whether a query merits instant response vs. deep test-time reasoning. Verifiable domains (unit tests, compilers, theorem provers) multiply the payoff of search dramatically.',
    example:
      'Generating 16 candidate patches from a mid-sized coding model, running the test suite in parallel sandboxes, and selecting the passing minimal diff outperforms a single greedy pass from a larger model.',
    followUps: [
      'Contrast Outcome Reward Models (ORM) with Process Reward Models (PRM) during tree search.',
      'What is "overthinking" in reasoning models on trivial queries?',
    ],
    commonMistakes: [
      'Applying max reasoning budget indiscriminately to simple FAQ or extraction endpoints.',
      'Running Best-of-N without a reliable verifier or reward signal to pick the winner.',
    ],
    tags: ['reasoning', 'test-time-compute', 'search', 'advanced'],
  },
  {
    category: 'advanced',
    difficulty: 'Senior',
    title: 'PagedAttention and GPU Memory Virtualization',
    prompt:
      'How does PagedAttention solve KV cache memory waste in high-concurrency LLM serving engines?',
    answer:
      'Traditional serving engines pre-allocate a contiguous VRAM block per request sized for the maximum possible context length—wasting 60–80% of GPU memory on internal fragmentation and reserved empty slots. Inspired by OS virtual memory paging, PagedAttention divides each sequence’s KV cache into fixed-size logical blocks (e.g., 16 tokens) mapped via a block table to non-contiguous physical GPU blocks allocated strictly on demand as tokens arrive.',
    explanation:
      'Paging enables near-zero waste (<4%), effortless memory sharing via copy-on-write for parallel sampling (beam search / Best-of-N) and shared system prompt prefixes, and dramatically larger concurrent batch sizes on the same GPU.',
    example:
      'Ten concurrent requests sharing a 3,000-token system prompt store the KV blocks for that prefix once in physical VRAM, multiplying available headroom for dynamic conversation tokens.',
    followUps: [
      'How does copy-on-write paging make parallel beam search or Best-of-N cheap?',
      'What kernel overhead does block-table indirection introduce during attention reads?',
    ],
    commonMistakes: [
      'Confusing PagedAttention (memory layout optimization) with FlashAttention (SRAM tiling kernel).',
      'Ignoring block-size tuning when workload sequences are predominantly very short or huge.',
    ],
    tags: ['pagedattention', 'vllm', 'kv-cache', 'systems'],
  },
  {
    category: 'advanced',
    difficulty: 'Staff',
    title: 'Tensor, Pipeline, and Data Parallelism (3D Parallelism)',
    prompt:
      'Compare Data Parallelism (DDP/FSDP), Tensor Parallelism (TP), and Pipeline Parallelism (PP) when training or serving models that exceed one GPU’s memory.',
    answer:
      'Data Parallelism replicates the model across GPUs and splits batches; FSDP/ZeRO-3 shards parameters, gradients, and optimizer states across GPUs with all-gather/reduce-scatter communication. Tensor Parallelism splits individual matrix multiplies horizontally/vertically across fast intra-node NVLink GPUs, cutting per-GPU weight memory and latency but requiring heavy per-layer all-reduce syncs. Pipeline Parallelism splits sequential layers into stages across nodes—lower network bandwidth needed, but introduces pipeline bubbles unless micro-batches are carefully scheduled.',
    explanation:
      'Standard topology places Tensor Parallelism inside a single 8-GPU NVLink node (high bandwidth, microsecond latency), Pipeline Parallelism across nodes for giant models, and FSDP/Data Parallelism across replicas for throughput scaling.',
    example:
      'Serving a 70B BF16 model (~140 GB) on one 4×H100 node uses TP=4 over NVLink for minimal single-request latency, whereas scaling to 10× traffic adds independent TP=4 replicas behind a router.',
    followUps: [
      'Why does Tensor Parallelism collapse in latency when stretched across slow inter-node Ethernet?',
      'How does ZeRO Stage 1, 2, and 3 progressively reduce memory overhead?',
    ],
    commonMistakes: [
      'Configuring TP across multiple machines without NVLink/InfiniBand.',
      'Forgetting activation checkpointing memory tradeoffs when scaling long context training.',
    ],
    tags: ['distributed-training', 'fsdp', 'tensor-parallelism', 'gpu'],
  },
  {
    category: 'advanced',
    difficulty: 'Senior',
    title: 'Disaggregated Prefill and Decode Serving',
    prompt:
      'Why do large-scale LLM inference platforms separate prefill GPUs from decode GPUs?',
    answer:
      'Prefill is compute-bound (high prompt tokens, large GEMMs) while decode is memory-bandwidth-bound (single token per request, heavy KV reads). Colocating them causes long incoming prompts to spike Inter-Token Latency (ITL) for every streaming decode user on the same GPU, while decode-tuned configs underutilize compute during prefill. Disaggregation runs dedicated prefill pools feeding KV caches over high-speed RDMA/NVLink into dedicated decode pools, letting each tier scale and tune independently for TTFT and ITL SLOs.',
    explanation:
      'Prefill benefits from high-FLOP tensor parallel configs; decode benefits from large batches, weight quantization, and fast HBM bandwidth. Separation eliminates interference and reduces tail-latency jitter dramatically.',
    example:
      'When an enterprise workload sends 30k-token codebases alongside interactive chat, isolating prefill prevents chat streaming from freezing for 600ms whenever a big prompt arrives.',
    followUps: [
      'What network bandwidth is required to transfer a 32k-token KV cache between prefill and decode nodes quickly?',
      'When is chunked prefill on unified nodes simpler and better than full disaggregation?',
    ],
    commonMistakes: [
      'Attempting disaggregation over slow public Ethernet where KV transfer dominates TTFT.',
      'Neglecting backpressure queues between prefill and decode workers during spikes.',
    ],
    tags: ['inference', 'disaggregation', 'slo', 'systems'],
  },
  {
    category: 'advanced',
    difficulty: 'Staff',
    title: 'Multi-Head Latent Attention (MLA) and KV Compression',
    prompt:
      'How does Multi-Head Latent Attention (MLA) shrink KV cache size far below standard Grouped-Query Attention without sacrificing capacity?',
    answer:
      'Instead of caching full high-dimensional Key and Value vectors per head, MLA jointly projects tokens down into a compact low-rank latent vector `c_KV` (often 4–10× smaller than GQA KV caches). During attention, lightweight up-projection matrices reconstruct K and V—and because projections are linear, they can be absorbed directly into the Q and O matrices at inference time, avoiding extra memory materialization.',
    explanation:
      'KV cache compression lets servers hold far longer contexts and dramatically higher concurrent batch sizes on fixed GPU HBM, directly reducing cost per million tokens at frontier model scale.',
    example:
      'On a 128k-context workload, compressing KV state per token from hundreds of kilobytes down to tens allows fitting 5–8× more simultaneous users per node.',
    followUps: [
      'Why does MLA require decoupled RoPE keys to allow absorbing up-projection matrices cleanly?',
      'How does MLA compare to FP8 KV cache quantization—can both be combined?',
    ],
    commonMistakes: [
      'Thinking MLA discards positional information—decoupled RoPE preserves exact relative positions.',
      'Assuming KV cache memory is negligible compared to model weights at 64k+ context.',
    ],
    tags: ['mla', 'kv-cache', 'architecture', 'transformers'],
  },
  {
    category: 'advanced',
    difficulty: 'Senior',
    title: 'Chinchilla Scaling Laws and Over-Training for Inference',
    prompt:
      'What did Chinchilla scaling laws reveal about compute-optimal training, and why do modern models intentionally "over-train" smaller models beyond Chinchilla optimality?',
    answer:
      'Chinchilla showed that for a fixed *training* FLOP budget, parameters and training tokens should scale roughly equally (~20 tokens per parameter)—earlier models like GPT-3 were under-trained relative to their size. However, Chinchilla optimizes training compute, ignoring *inference* cost. Production labs intentionally over-train smaller models (e.g., 8B parameters on 15T tokens, ~1,800 tokens/param) because paying extra training FLOPs once yields a compact model that serves billions of queries far cheaper and faster forever.',
    explanation:
      'Whenever expected lifetime inference FLOPs exceed training FLOPs, shifting compute from parameters toward more high-quality tokens minimizes total lifecycle cost.',
    example:
      'An over-trained 8B model matching the quality of an older 70B model runs on one-eighth the GPUs with dramatically lower latency for millions of daily users.',
    followUps: [
      'Why does data quality and deduplication bend scaling laws as web corpora saturate?',
      'How do synthetic data and curricula extend scaling beyond raw web crawl limits?',
    ],
    commonMistakes: [
      'Treating 20 tokens/param as optimal for deployed inference workloads.',
      'Assuming more noisy repeated tokens continue scaling linearly without degradation.',
    ],
    tags: ['scaling-laws', 'chinchilla', 'pretraining'],
  },
  {
    category: 'advanced',
    difficulty: 'Senior',
    title: 'Mechanistic Interpretability Basics: Linear Probes & SAEs',
    prompt:
      'How do linear probes and Sparse Autoencoders (SAEs) help engineers inspect internal representations of language models?',
    answer:
      'Linear probes train a lightweight logistic classifier on frozen hidden-state activations at a chosen layer to test whether a concept (e.g., truthfulness, toxicity, syntax depth) is linearly encoded. Because individual neurons are often polysemantic (firing for multiple unrelated concepts via superposition), Sparse Autoencoders project dense residual-stream activations into a much wider sparse dictionary, disentangling interpretable monosemantic features that can be inspected or causally steered.',
    explanation:
      'Activation steering adds or subtracts a concept direction at inference time to measure causal impact on outputs—useful for safety testing, hallucination detection, and refusal auditing.',
    example:
      'A linear probe on mid-layer residual activations can flag likely unsupported claims or policy violations in milliseconds as a complement to external output guardrails.',
    followUps: [
      'What is superposition and why does it prevent reading individual neurons cleanly?',
      'Why does high linear-probe accuracy NOT prove the model actually uses that feature causally?',
    ],
    commonMistakes: [
      'Over-claiming causal certainty from correlational probe accuracy alone.',
      'Ignoring layer selection—syntax peaks early while abstract semantics peak in middle/late layers.',
    ],
    tags: ['interpretability', 'probes', 'sae', 'safety'],
  },
  {
    category: 'advanced',
    difficulty: 'Senior',
    title: 'Multi-Agent Orchestration Patterns and Failure Modes',
    prompt:
      'When does a multi-agent system outperform a single well-prompted workflow, and what failure modes make multi-agent graphs brittle?',
    answer:
      'Single structured workflows (chaining, routing, parallel fan-out, evaluator-optimizer) beat open-ended multi-agent swarms for most production apps because they are deterministic, cheaper, debuggable, and lower latency. Multi-agent architectures earn their complexity only when subtasks require genuinely distinct tool scopes, isolated context windows (e.g., keeping noisy search logs out of a planner), or independent adversarial verification. Common failures include telephone-game context loss, infinite handoff loops, duplicated tool calls, and exploding token spend.',
    explanation:
      'Every extra agent handoff introduces serialization loss and compounds error probability (0.9^5 ≈ 0.59). Always constrain handoffs with typed schemas, clear supervisor termination conditions, and global step budgets.',
    example:
      'A coding assistant separating a read-only Explorer sub-agent (summarizing 30 files cleanly into a concise map) from an Editor agent keeps the editor’s context sharp and slashes hallucinations.',
    followUps: [
      'Contrast orchestrator-worker delegation against peer-to-peer agent debate.',
      'How do you trace and unit-test individual agent nodes in isolation?',
    ],
    commonMistakes: [
      'Splitting simple linear prompts into five role-played personas that just re-summarize each other.',
      'Omitting strict handoff schemas and global recursion/token caps.',
    ],
    tags: ['multi-agent', 'orchestration', 'agents', 'architecture'],
  },
  {
    category: 'advanced',
    difficulty: 'Senior',
    title: 'State-Space Models (Mamba) vs. Hybrid Transformer-SSM',
    prompt:
      'How do linear-time State Space Models like Mamba compare to Transformers, and why are hybrid architectures gaining adoption?',
    answer:
      'Transformers perform global O(N^2) pairwise attention with a growing KV cache, giving razor-sharp exact associative recall over long contexts. Selective SSMs (Mamba) compress history into a fixed-size recurrent hidden state, running in O(N) time and O(1) memory per decode step—blazing fast for ultra-long sequences—but struggle with exact verbatim copying/needle recall far back in context. Hybrid models interleave ~90% SSM layers with periodic full-attention layers to capture both fast O(1) state efficiency and exact recall.',
    explanation:
      'Fixed-size compression inevitably trades off lossless verbatim memory for speed. Adding even a small fraction of global attention layers restores strong retrieval fidelity while shrinking overall KV cache dramatically.',
    example:
      'A hybrid genomics or log-analysis model running 1M-token windows stays within modest VRAM while still referencing exact error codes thousands of lines earlier.',
    followUps: [
      'Explain why hardware-aware parallel scan makes SSM training fast despite recurrent semantics.',
      'Why does exact copying degrade in pure fixed-state models?',
    ],
    commonMistakes: [
      'Claiming SSMs universally dominate Transformers on associative recall benchmarks.',
      'Ignoring inference ecosystem maturity (kernels, quantization, serving engines).',
    ],
    tags: ['mamba', 'ssm', 'hybrid-models', 'architecture'],
  },
  {
    category: 'advanced',
    difficulty: 'Senior',
    title: 'Late-Interaction Retrieval (ColBERT / MaxSim)',
    prompt:
      'How does ColBERT’s late-interaction MaxSim scoring improve retrieval accuracy over standard single-vector bi-encoders?',
    answer:
      'Instead of collapsing an entire document into one vector, ColBERT stores a compact vector per token in the document (often quantized to 1–2 bits for memory efficiency). At query time, each query token computes its maximum cosine similarity (MaxSim) against all document tokens, and those maxima are summed. This preserves exact phrase, entity, and multi-aspect matching like a cross-encoder while still supporting precomputed offline document indexing.',
    explanation:
      'Single-vector embeddings struggle when a long document discusses five distinct topics—their average blurs all five. Per-token embeddings let a query match exact technical terms without losing semantic flexibility.',
    example:
      'Searching "PCI-DSS token vault rotation period" matches exact "PCI-DSS", "vault", and "rotation" token vectors cleanly even inside a 400-token compliance paragraph.',
    followUps: [
      'What storage overhead does ColBERT add compared to single-vector HNSW, and how does PLAID compress it?',
      'When is hybrid BM25 + dense + cross-encoder simpler to operate than ColBERT?',
    ],
    commonMistakes: [
      'Underestimating index disk/RAM requirements when storing hundreds of vectors per chunk.',
      'Using ColBERT without testing residual quantization recall tradeoffs.',
    ],
    tags: ['colbert', 'late-interaction', 'retrieval', 'rag'],
  },
  {
    category: 'advanced',
    difficulty: 'Staff',
    title: 'Model Merging (SLERP, Task Arithmetic, TIES)',
    prompt:
      'How do weight-space model merging techniques like Task Arithmetic and TIES combine multiple fine-tuned specialists without extra training?',
    answer:
      'Given checkpoints fine-tuned from the *same* base model, each task vector is `tau_i = W_i - W_base`. Task Arithmetic averages or scales weighted task vectors added back to `W_base`. TIES resolves interference by trimming tiny noisy deltas, electing a consensus sign per parameter across tasks, and averaging only deltas agreeing with the sign. SLERP interpolates smoothly along spherical arcs between two checkpoints to preserve weight norms.',
    explanation:
      'Weight merging works only when models share a common ancestor basin in parameter space. It provides an inexpensive way to combine domain skills (e.g., medical reasoning + structured JSON following) or stabilize RLHF checkpoints.',
    example:
      'Merging a French instruction adapter and a SQL-specialist fine-tune derived from the same 8B base yields strong French-to-SQL behavior in seconds on CPU—validated carefully against both eval suites.',
    followUps: [
      'Why does merging checkpoints trained from two completely different random initializations fail?',
      'How do DARE (drop and rescale) methods complement TIES?',
    ],
    commonMistakes: [
      'Skipping thorough safety and capability regression checks on merged weights.',
      'Forgetting that linear merging of heavily diverged LR runs often collapses into gibberish.',
    ],
    tags: ['model-merging', 'ties', 'slerp', 'fine-tuning'],
  },
  {
    category: 'advanced',
    difficulty: 'Senior',
    title: 'Constrained Grammar Decoding (CFGs & Regex)',
    prompt:
      'How do grammar-constrained decoding engines guarantee 100% syntactically valid JSON, SQL, or custom DSL outputs during LLM generation?',
    answer:
      'The engine compiles a JSON Schema, Regex, or Context-Free Grammar (CFG) into an incremental parser/state machine. Before each token sampling step, it masks out (sets logit = -infinity) every vocabulary token that cannot legally extend the current prefix under the grammar. Modern engines (like XGrammar or Outlines) precompute token bitmasks per parser state to keep per-token masking overhead near microseconds.',
    explanation:
      'Because constraints apply right before softmax, the model retains calibrated probabilities across all *valid* continuations without needing wasteful retry loops or fragile regex stripping.',
    example:
      'Restricting an incident classifier to a CFG forces exact enum output `{"severity":"P1"|"P2"|"P3","service":...}` with zero Markdown fences or chatty preambles.',
    followUps: [
      'Can aggressive structural constraints subtly degrade reasoning quality if the model is forced to emit a verdict before thinking?',
      'How do you allow a reasoning scratchpad field before the constrained enum field?',
    ],
    commonMistakes: [
      'Putting the final enum classification field BEFORE the justification field in the JSON schema.',
      'Assuming grammar validity prevents hallucinated business values or impossible dates.',
    ],
    tags: ['constrained-decoding', 'json-schema', 'serving'],
  },
  {
    category: 'advanced',
    difficulty: 'Staff',
    title: 'Training Data Deduplication and Contamination Audits',
    prompt:
      'Why do near-duplicate removal (MinHash LSH) and benchmark decontamination matter so deeply when building custom datasets or fine-tuning models?',
    answer:
      'Duplicates waste training compute, distort sampling weights, cause models to memorize boilerplate verbatim (raising copyright/privacy risk), and inflate validation scores when copies leak across splits. MinHash with Locality-Sensitive Hashing (LSH) detects fuzzy near-duplicates across billions of documents in near-linear time using Jaccard similarity over n-gram shingles. Decontamination strips n-gram and semantic overlaps with evaluation benchmarks so offline metrics reflect genuine generalization.',
    explanation:
      'Even 10-gram overlap checks miss paraphrased benchmark questions—modern pipelines pair n-gram matching with embedding similarity audits against held-out eval suites.',
    example:
      'After running MinHash LSH on a scraped code corpus, removing 38% boilerplate duplicates speeds convergence and lifts true unseen unit-test pass rate by 6%.',
    followUps: [
      'How do exact URL/hash dedup, MinHash LSH, and semantic embedding dedup complement each other?',
      'What Jaccard similarity threshold balances duplicate removal against losing legitimate template docs?',
    ],
    commonMistakes: [
      'Skipping cross-split deduplication between training and validation datasets.',
      'Running decontamination only after celebrating suspiciously high benchmark scores.',
    ],
    tags: ['datasets', 'deduplication', 'minhash', 'contamination'],
  },
  {
    category: 'advanced',
    difficulty: 'Senior',
    title: 'Multimodal Vision-Language Models (Patching & Alignment)',
    prompt:
      'How do modern Vision-Language Models (VLMs) align images with an LLM token stream, and why does dynamic image tiling improve OCR/chart accuracy?',
    answer:
      'VLMs divide an image into fixed patches processed by a vision encoder (e.g., SigLIP/ViT), project patch embeddings via a lightweight adapter/MLP into the LLM’s hidden dimension, and interleave those visual tokens alongside text tokens inside self-attention. Dynamic high-resolution tiling splits dense images (screenshots, PDFs, charts) into crisp sub-crops plus a low-res global thumbnail so fine text stays legible instead of getting blurred by aggressive downsampling.',
    explanation:
      'Naive fixed 336×336 resizing turns 10pt invoice numbers into 2-pixel smudges. Tiling preserves character clarity at the cost of more visual input tokens (higher prefill latency and cost).',
    example:
      'A dense architecture diagram processed at native tiled resolution yields exact box labels and arrow directions, whereas a downscaled single thumbnail misreads half the annotations.',
    followUps: [
      'How do token-merging or spatial pooling projectors reduce visual token count without destroying small text?',
      'What failure modes appear when counting dense overlapping objects in VLMs?',
    ],
    commonMistakes: [
      'Downscaling dense PDF scans to tiny dimensions before sending them to a VLM.',
      'Estimating multimodal API budgets by ignoring image tile token counts.',
    ],
    tags: ['multimodal', 'vlm', 'vision', 'ocr'],
  },
  {
    category: 'advanced',
    difficulty: 'Staff',
    title: 'Model Drift, Concept Drift, and Continuous Monitoring',
    prompt:
      'Distinguish covariate (data) shift from concept drift in production ML/AI systems, and explain how you detect both before business KPIs crash.',
    answer:
      'Covariate shift happens when input feature distributions change while the underlying input-to-outcome mapping stays constant (e.g., a surge of mobile traffic or new languages). Concept drift happens when the relationship between inputs and true labels shifts (e.g., evolving fraud patterns, changing customer slang, or new product rules). Monitor input distributions (PSI, embedding centroid drift, null rates), output distributions (refusal rates, citation counts, confidence histograms), and—most critically—delayed ground-truth quality metrics and shadow SME spot-checks.',
    explanation:
      'Feature distribution alerts trigger early warning, even when labels arrive weeks later (chargebacks, churn). Embedding drift catches novel emerging user intents automatically inside LLM apps.',
    example:
      'A sudden jump in average cosine distance between live queries and indexed KB chunks signals a new product launch whose docs were never ingested into the RAG corpus.',
    followUps: [
      'Why can PSI alerts fire harmlessly without actual model performance degradation?',
      'How do you design retraining triggers that avoid oscillating on transient holiday traffic?',
    ],
    commonMistakes: [
      'Monitoring HTTP 200 status and latency only while flying blind to answer quality drift.',
      'Retraining automatically on drifted unverified labels, reinforcing feedback loops.',
    ],
    tags: ['monitoring', 'drift', 'mlops', 'production'],
  },

  // ─── 15 Troubleshooting Questions ────────────────────────────────────────
  {
    category: 'troubleshooting',
    difficulty: 'Intermediate',
    title: 'Debugging Sudden RAG Answer Hallucinations',
    prompt:
      'Users report that your RAG assistant started inventing policy numbers this week after months of accurate behavior. Walk through your root-cause triage.',
    answer:
      'Isolate retrieval vs. generation first on 20 failing traces. Inspect the exact retrieved chunks injected into the prompt: if the authoritative chunk is missing, trace ingestion/sync logs, embedding model version changes, chunking regressions, or broken ACL/metadata filters. If the correct chunk IS present, inspect prompt diffs, model snapshot updates (check unpinned aliases), temperature shifts, or conflicting stale duplicate chunks sitting alongside the right one.',
    explanation:
      'Over 70% of sudden "hallucination spikes" trace back to silent retrieval breakage (deleted index shards, expired sync tokens, stale duplicates) rather than the LLM suddenly losing reasoning ability.',
    example:
      'Inspecting traces reveals the Notion webhook token expired 6 days ago, leaving old pricing chunks live while new edits vanished from retrieval—fixing sync and adding a staleness monitor resolves it completely.',
    followUps: [
      'What single metric on ingestion health catches stale or missing chunks earliest?',
      'Why should you log exact retrieved chunk IDs and prompt hashes for every production answer?',
    ],
    commonMistakes: [
      'Rewriting the system prompt blindly before looking at actual retrieved chunks.',
      'Using unpinned model names (`model-latest`) that silently change behavior overnight.',
    ],
    tags: ['rag', 'hallucination', 'debugging', 'tracing'],
  },
  {
    category: 'troubleshooting',
    difficulty: 'Senior',
    title: 'Loss Spike / NaN Gradients During Fine-Tuning',
    prompt:
      'Halfway through an LLM SFT or LoRA fine-tuning run, training loss suddenly spikes from 0.8 to 4.2 and turns into NaN. How do you isolate and fix it?',
    answer:
      'Check gradient norm spikes right before the NaN, inspect the offending micro-batch for corrupt/empty sequences (e.g., all labels masked to -100 producing 0/0 division!), check mixed-precision FP16 overflow (switch to BF16 which shares FP32 exponent range), verify learning rate + warmup adequacy, and check outlier long packed sequences. Restore the last clean checkpoint, lower LR slightly, enable global gradient clipping (max_norm=1.0), and replay with NaN anomaly guards logging sample IDs.',
    explanation:
      'In FP16, activations above 65,504 overflow to Inf/NaN instantly. Switching to BF16 on Ampere/Hopper GPUs eliminates nearly all precision-related overflow without needing dynamic loss scaling.',
    example:
      'Logging the exact failing batch uncovers a truncated JSON row where the assistant response was empty, leaving every token label masked to `-100` and causing cross-entropy reduction to return NaN.',
    followUps: [
      'Why does BF16 rarely suffer NaNs compared to FP16 despite having fewer mantissa bits?',
      'How do you detect silent corrupted weights in a checkpoint before promoting it?',
    ],
    commonMistakes: [
      'Dropping learning rate by 100× before checking for bad zero-label batches.',
      'Ignoring gradient norms until the run actually crashes with NaN.',
    ],
    tags: ['training', 'nan', 'debugging', 'bf16'],
  },
  {
    category: 'troubleshooting',
    difficulty: 'Intermediate',
    title: 'Diagnosing High Time-to-First-Token (TTFT) Spikes',
    prompt:
      'Your streaming LLM endpoint has great decode speed (65 tok/s) but p95 TTFT jumped from 400ms to 4.2s during peak hours. What are the likely culprits?',
    answer:
      'Break TTFT down into queue wait time, network/retrieval overhead, prompt cache miss rate, and prefill compute time. If queue wait spiked, GPU concurrency or KV cache capacity is saturated—enable autoscaling, chunked prefill, or shed excess load. If prompt cache hit rate dropped, inspect dynamic content placed early in the system prompt (timestamps, request IDs). If prefill compute spiked, check average prompt length growth from un-capped RAG context or giant pasted files.',
    explanation:
      'Because prefill is compute-bound and queue-sensitive, measuring end-to-end TTFT without splitting `queue_ms`, `retrieval_ms`, and `prefill_ms` leaves you guessing at the wrong bottleneck.',
    example:
      'Adding a single `Current timestamp: 2026-12-31T13:02:11Z` line at the top of a 6,000-token system prompt dropped prefix cache hits from 88% to 0%, immediately tripling p95 TTFT.',
    followUps: [
      'Where should dynamic user metadata sit in a prompt to preserve prefix caching?',
      'How does chunked prefill protect existing streaming users during a large-prompt spike?',
    ],
    commonMistakes: [
      'Scaling GPU decode quantization when the true bottleneck is queue saturation or cache busting.',
      'Omission of server-side per-phase spans (retrieval vs queue vs prefill vs decode).',
    ],
    tags: ['ttft', 'latency', 'caching', 'serving'],
  },
  {
    category: 'troubleshooting',
    difficulty: 'Intermediate',
    title: 'GPU Out-of-Memory (CUDA OOM) During Serving or Training',
    prompt:
      'Your vLLM/PyTorch service crashes with CUDA Out of Memory under concurrent load even though single requests work fine. How do you fix it systematically?',
    answer:
      'Inventory VRAM across four buckets: model weights, KV cache / activations, temporary scratchpad/CUDA graphs, and fragmentation. During serving, cap `max_model_len` to real workload bounds (huge unused max lengths starve KV blocks), reduce `max_num_seqs` or reserve realistic `gpu_memory_utilization` (0.88–0.92), enable FP8/INT4 weight or KV quantization, and verify no memory leaks from retained Python references. During training, apply gradient checkpointing, smaller micro-batch size with gradient accumulation, or FSDP/ZeRO.',
    explanation:
      'CUDA OOM often strikes at p99 traffic bursts when 20 users send max-length prompts simultaneously—capacity sizing must account for worst-case total active tokens across the whole batch, not just weight size.',
    example:
      'Lowering `max_model_len` from 128k to 32k (matching actual 99.9th percentile prompt sizes) frees 26 GB of KV reservation and eliminates burst OOMs immediately.',
    followUps: [
      'How do PyTorch CUDA memory snapshots distinguish a real leak from allocator fragmentation?',
      'What throughput tradeoff comes with enabling gradient checkpointing during training?',
    ],
    commonMistakes: [
      'Assuming a 16 GB weight model fits happily on a 24 GB GPU for 32k-context concurrent traffic.',
      'Calling `torch.cuda.empty_cache()` in a hot loop, destroying throughput without fixing root allocation.',
    ],
    tags: ['cuda', 'oom', 'gpu', 'vllm'],
  },
  {
    category: 'troubleshooting',
    difficulty: 'Intermediate',
    title: 'Agent Stuck in Infinite Tool-Calling Loops',
    prompt:
      'An autonomous research agent occasionally calls the same search tool 15 times in a row until hitting timeout. How do you diagnose and stop it?',
    answer:
      'Inspect the tool responses returned to the model: loops frequently happen because errors are vague ("Request failed"), empty results look ambiguous ("[]"), or truncated outputs hide the key field the model seeks. Fix both the tool contract and the loop runtime: return structured actionable error hints ("No orders matched id X; try searching by email"), include exact pagination/truncation cues, detect repeated identical `(tool, normalized_args)` calls and inject a corrective system nudge, enforce strict `max_steps` and per-run token budgets, and fall back gracefully to partial synthesis when capped.',
    explanation:
      'LLMs often retry identically when a tool response omits *why* nothing matched or *what* to try next. Designing clear, LLM-ergonomic tool feedback stops most loops at the source.',
    example:
      'Changing a search tool’s empty reply from `[]` to `{"results":[],"note":"0 matches for query. Broaden terms or report no results to user."}` cuts retry loops by 85%.',
    followUps: [
      'How do you hash tool arguments canonically to catch semantically duplicate retry calls?',
      'Why should circuit breakers distinguish transient 503 retries from identical semantic dead-ends?',
    ],
    commonMistakes: [
      'Allowing unbounded `while True` agent loops without step, wall-clock, or dollar caps.',
      'Swallowing downstream error details and returning generic HTTP 500 strings to the model.',
    ],
    tags: ['agents', 'loops', 'tool-calling', 'debugging'],
  },
  {
    category: 'troubleshooting',
    difficulty: 'Intermediate',
    title: 'Poor RAG Recall on Exact Error Codes and Product SKUs',
    prompt:
      'Users complain your dense vector RAG cannot find specific IDs like `ERR-4092` or `SKU-X92-B` even though those exact strings are in the database.',
    answer:
      'Dense embeddings compress arbitrary alphanumeric identifiers into approximate semantic directions, blurring `ERR-4092` with `ERR-4095`. Add BM25/inverted-index lexical search alongside dense vectors and fuse them using RRF. Tune the lexical analyzer so hyphens, underscores, and camelCase identifiers tokenize predictably (preserving exact tokens plus split sub-tokens), and verify whether chunking broke identifiers across boundaries or stripped metadata columns like SKU codes.',
    explanation:
      'Confirm the failure cleanly by inspecting top-50 dense hits vs. BM25 hits for exact-ID queries. Almost always, BM25 ranks the exact document #1 immediately.',
    example:
      'Switching from dense-only Qdrant search to hybrid dense + BM25 RRF jumps Recall@5 on internal error-code tickets from 34% to 97%.',
    followUps: [
      'How should a custom tokenizer index strings like `v2.payment_failed` for both exact and partial matches?',
      'When would you add structured exact-match SQL/key-value lookup as a dedicated tool alongside RAG?',
    ],
    commonMistakes: [
      'Trying to "solve" exact SKU lookup by buying a bigger dense embedding model.',
      'Defaulting to English stemming analyzers that mangle technical identifiers and acronyms.',
    ],
    tags: ['rag', 'bm25', 'recall', 'debugging'],
  },
  {
    category: 'troubleshooting',
    difficulty: 'Senior',
    title: 'Fine-Tuned Model Suffers Catastrophic Forgetting',
    prompt:
      'After fine-tuning an 8B model on your domain classification dataset, accuracy on that task rises to 94%, yet general reasoning, formatting, and instruction following collapse.',
    answer:
      'Catastrophic forgetting occurs when narrow, repetitive fine-tuning updates overwrite general pretrained weights. Check dataset diversity, epoch count, and learning rate first. Fix by mixing 10–30% diverse general instruction replay examples alongside your domain data, reducing learning rate and epochs (stop early on validation loss), switching from full fine-tuning to constrained LoRA with lower rank, or testing weight interpolation (merging) between the base checkpoint and fine-tuned checkpoint.',
    explanation:
      'Narrow single-template datasets ("Classify into A/B/C; output single letter") train extreme token priors that bleed into every other prompt unless replay data anchors general behavior.',
    example:
      'Blending 20% general reasoning/JSON replay data into a 3,000-row triage SFT set preserves 93.8% triage accuracy while restoring general instruction benchmarks from 61% back to 86%.',
    followUps: [
      'How do you detect forgetting automatically during SFT training before the run ends?',
      'When should you keep a dedicated narrow specialist adapter instead of forcing one model to do everything?',
    ],
    commonMistakes: [
      'Running 8–10 epochs on a small homogeneous dataset with a high full-FT learning rate.',
      'Evaluating only the target domain metric without regression checks on general capabilities.',
    ],
    tags: ['catastrophic-forgetting', 'fine-tuning', 'sft', 'debugging'],
  },
  {
    category: 'troubleshooting',
    difficulty: 'Intermediate',
    title: 'Silent JSON Schema Failures & Truncated Outputs',
    prompt:
      'Your extraction pipeline intermittently fails JSON parsing with `Unexpected end of JSON input` even though you enabled JSON mode.',
    answer:
      'The #1 cause of truncated JSON is hitting `max_tokens` (stop_reason = `length` instead of `stop`), often triggered by unexpectedly dense PDFs or runaway repetitive token loops. Always inspect `finish_reason` before parsing! Raise/size output token budgets appropriately, switch to strict schema-constrained decoding (preventing extra keys or verbose commentary), paginate giant inputs so each call extracts bounded batches, and add structured retry/split logic (halve batch size on truncation).',
    explanation:
      'JSON mode guarantees valid JSON *if generation terminates naturally*, not when truncated mid-string by an output cap. Checking `finish_reason` differentiates token-limit truncation from model defects instantly.',
    example:
      'A 4-page invoice containing 190 line items exceeded a 2,048-token cap and cut off mid-item; processing one page per call with truncation fallback dropped parse failures from 3.4% to 0%.',
    followUps: [
      'What causes an LLM to get stuck repeating `"    "` whitespace or identical JSON objects until hitting `max_tokens`?',
      'Why does checking `finish_reason === "length"` beat blindly retrying the exact same call?',
    ],
    commonMistakes: [
      'Ignoring `finish_reason` / `stop_reason` in API response handlers.',
      'Retrying a truncated oversized input identically without chunking it smaller.',
    ],
    tags: ['json', 'structured-outputs', 'truncation', 'debugging'],
  },
  {
    category: 'troubleshooting',
    difficulty: 'Senior',
    title: 'Vector Index Recall Collapse Under Selective Metadata Filters',
    prompt:
      'Your vector search returns only 2 irrelevant results (or 0) whenever querying for a small customer tenant, even though that tenant has 50 matching docs in the index.',
    answer:
      'You are hitting HNSW post-filtering starvation: the graph walks globally for the top-K closest vectors, then discards 99.8% belonging to other tenants, leaving empty or poor results. Switch to an engine supporting true filtered HNSW traversal (evaluating predicates during graph expansion), maintain a fallback to exact brute-force scan when the selective filter matches fewer than a threshold (e.g., <2,000 vectors—tiny and instant!), or shard large/small tenants into dedicated collections or namespaces.',
    explanation:
      'Exact scan over 1,500 vectors takes under 1 millisecond on modern CPUs with 100% recall—far better than starving an approximate global graph.',
    example:
      'Enabling pre-filter bitset traversal with automatic flat-scan fallback below 5,000 matching docs lifts small-tenant Recall@10 from 22% to 100% with <3ms latency impact.',
    followUps: [
      'Explain the difference between pre-filtering, inline filtered traversal, and post-filtering.',
      'Why can inline HNSW graph connectivity break into disconnected islands under ultra-selective filters?',
    ],
    commonMistakes: [
      'Raising `efSearch` to extreme values to compensate for post-filtering, exploding p99 latency.',
      'Assuming a vector DB’s filter flag guarantees 100% recall at 0.01% selectivity.',
    ],
    tags: ['hnsw', 'filtering', 'vector-db', 'recall'],
  },
  {
    category: 'troubleshooting',
    difficulty: 'Senior',
    title: 'Severe Offline-to-Online Metric Drop in Classical ML',
    prompt:
      'Your churn prediction model achieved 0.94 AUC on validation yet performs barely above random (0.56 AUC) in the first two weeks of production.',
    answer:
      'Audit systematically in order of highest frequency: (1) Target/temporal leakage in offline splits (features computed after the event timestamp or random split on time series); (2) Train-serving skew (null encoding, timezone mismatch, feature scaling or ordering bugs between Python training and live serving); (3) Population mismatch (evaluating on filtered active users offline while scoring all accounts live); (4) Label definition drift or silent pipeline failures feeding default zeros to online features.',
    explanation:
      'Shadow-log live feature vectors at inference time and compare exact values against offline recomputed features for the same entity IDs and timestamps. Any mismatch exposes skew within minutes.',
    example:
      'Shadow comparison exposes that online serving serialized `days_since_last_login` in seconds while the model expected days—multiplying inputs by 86,400 silently cratered live AUC.',
    followUps: [
      'How do schema contracts and golden inference parity tests catch skew before deployment?',
      'What checks detect silent upstream ETL null spikes feeding zeros into models?',
    ],
    commonMistakes: [
      'Blaming "market drift" before inspecting actual live feature vectors for bugs.',
      'Deploying new features with duplicated offline SQL and online code paths.',
    ],
    tags: ['train-serving-skew', 'debugging', 'mlops', 'leakage'],
  },
  {
    category: 'troubleshooting',
    difficulty: 'Intermediate',
    title: 'LLM Judge Disagrees Heavily with Human Reviewers',
    prompt:
      'Your automated LLM-as-a-Judge rates your new prompt 18% better, yet human domain experts say the new prompt is actually worse. What went wrong?',
    answer:
      'Inspect the disagreements side by side. The most common culprits are verbosity bias (longer, more formatted answers tricking the judge into higher scores), position bias (new option always placed in slot A), missing rubric constraints (experts penalize subtle policy errors absent from the judge’s prompt), or self-preference bias when the judge shares a family with the candidate generator. Fix by swapping A/B order, stripping Markdown flair if irrelevant, writing anchored binary pass/fail criteria derived from expert failure notes, and measuring Cohen’s kappa before trusting the judge again.',
    explanation:
      'An uncalibrated LLM judge optimizes for *what sounds authoritative*, not necessarily *what is correct for your users*. Ground truth human correlation is the contract that makes automated evaluation trustworthy.',
    example:
      'Inspection shows the new prompt doubled word count with polite disclaimers that experts hated; adding a brevity + directness criterion and A/B position swapping restores judge agreement from 0.34 to 0.81 kappa.',
    followUps: [
      'How large a human-labeled calibration set do you need to detect significant judge drift?',
      'Should you use a stronger model family as judge when evaluating distilled small models?',
    ],
    commonMistakes: [
      'Shipping exclusively on automated judge deltas without reading 20 raw winning/losing outputs.',
      'Giving the judge vague prompts like "score overall helpfulness from 1 to 10."',
    ],
    tags: ['llm-judge', 'evaluation', 'debugging', 'bias'],
  },
  {
    category: 'troubleshooting',
    difficulty: 'Intermediate',
    title: 'Fixing Repetitive Generation Loops in Small Models',
    prompt:
      'Your quantized 8B model sometimes repeats the same phrase indefinitely until hitting `max_tokens`. How do you diagnose and resolve it?',
    answer:
      'Check greedy decoding (`temperature=0`) combined with low quantization (e.g., aggressive INT4) and malformed chat-template stop tokens (missing `<|eot_id|>` or EOS ID in serving config!). First verify the exact tokenizer chat template and `stop` / `eos_token_id` tokens match what the model was trained on. Next test mild repetition/frequency penalty (careful—too high breaks code/JSON!) or small temperature (0.15–0.3) with `top_p=0.9`, and validate against higher precision (FP8/AWQ vs naive RTN).',
    explanation:
      'The single most overlooked cause of runaway loops on self-hosted models is a mismatched EOS stop token between HuggingFace training config and vLLM/llama.cpp serving config.',
    example:
      'Adding the missing `<|eot_id|>` stop token in the serving config immediately stops post-answer rambling and repetition across 100% of test prompts without distorting probabilities with heavy penalties.',
    followUps: [
      'Why do repetition penalties often corrupt valid JSON or source-code generation?',
      'How do dry-run logits inspection and stop-token audits catch chat-template mismatches?',
    ],
    commonMistakes: [
      'Cranking `repetition_penalty` to 1.4 globally, breaking variable names and repeated closing braces.',
      'Hand-assembling raw chat strings instead of using the model’s exact `apply_chat_template`.',
    ],
    tags: ['decoding', 'quantization', 'eos', 'debugging'],
  },
  {
    category: 'troubleshooting',
    difficulty: 'Senior',
    title: 'Diagnosing High Variance in Prompt Evaluation Runs',
    prompt:
      'Running the exact same prompt eval suite twice produces scores swinging by ±6%, making A/B decisions impossible. How do you stabilize it?',
    answer:
      'Identify the variance sources: small eval set size (binomial sampling error on N=50 is huge—standard error exceeds 7%!), non-zero generation temperature, unseeded or fluctuating LLM judge calls, live mutable retrieval indices changing between runs, and nondeterministic external tool calls. Pin retrieval snapshots and tool fixtures, use temperature=0 for both generation and judge where appropriate, expand the eval set (N >= 200–400) or use paired McNemar/bootstrap confidence intervals on the exact same items, and report error bars rather than single point estimates.',
    explanation:
      'On 50 binary questions, a single 3-question flip swings the headline score by 6%. Paired significance tests reveal whether a +3% jump is real signal or pure noise.',
    example:
      'Freezing the index snapshot, switching judge decoding to temperature=0, and tracking paired deltas across 300 questions shrinks run-to-run jitter from ±6% to ±0.7%.',
    followUps: [
      'Why do paired bootstrap tests on item-level diffs detect smaller true improvements than comparing unpaired averages?',
      'What does API seed determinism guarantee—and what can still vary?',
    ],
    commonMistakes: [
      'Celebrating a +2% prompt win on a 40-question eval set with no confidence interval.',
      'Running prompt comparisons against a live mutating web search API.',
    ],
    tags: ['evaluation', 'statistics', 'variance', 'debugging'],
  },
  {
    category: 'troubleshooting',
    difficulty: 'Senior',
    title: 'Debugging Sudden Embedding Quality Degradation After Migration',
    prompt:
      'You upgraded from Embedding Model v2 to v3 expecting better RAG accuracy, yet Recall@5 dropped by 15% on production queries.',
    answer:
      'Check migration invariants immediately: (1) Did you re-embed BOTH documents and queries with v3, or are old v2 docs still sitting in the index? (2) Does v3 require asymmetric instruction prefixes (`query: ` vs `passage: `)? (3) Were vectors normalized if using inner-product distance? (4) Did truncation dimension (Matryoshka slicing) change default vector size or normalization? (5) Run paired comparison directly on your domain query set—newer generic leaderboard leaders occasionally regress on narrow jargon or short keyword queries.',
    explanation:
      'Omitting a required query prefix or failing to L2-normalize after Matryoshka dimension truncation silently degrades cosine ordering with zero runtime exceptions.',
    example:
      'Auditing the migration script catches that Matryoshka slicing from 3072 down to 512 dims skipped re-normalizing vectors afterward—re-normalizing restores Recall@5 past the old v2 baseline immediately.',
    followUps: [
      'How do you run a zero-downtime shadow embedding evaluation before flipping production traffic?',
      'What is Matryoshka Representation Learning (MRL) and why must sliced vectors be re-normalized?',
    ],
    commonMistakes: [
      'Trusting public MTEB average rank blindly without testing on your real domain queries.',
      'Slicing Matryoshka embeddings without applying L2 normalization afterward.',
    ],
    tags: ['embeddings', 'migration', 'debugging', 'rag'],
  },
  {
    category: 'troubleshooting',
    difficulty: 'Senior',
    title: 'Slow Embedding Ingestion Pipeline Backpressure',
    prompt:
      'Backfilling 2 million document chunks into your vector database is projected to take 4 days. How do you optimize throughput down to a few hours?',
    answer:
      'Profile each stage separately: parsing, chunking, embedding network/GPU batching, and vector DB upsert + HNSW indexing. Batch embedding calls efficiently (e.g., 128–512 chunks per request within token limits), parallelize across async workers respecting provider rate limits with token-bucket throttling, deduplicate identical boilerplate chunks by SHA-256 hash before embedding, and during bulk backfill temporarily relax vector DB HNSW indexing (`m=0` or deferred segment build) followed by a single final index build.',
    explanation:
      'Incremental HNSW insertion updates graph edges on every single vector, creating severe CPU/lock contention at bulk scale. Bulk-loading raw vectors first and building the graph once is frequently 5–10× faster.',
    example:
      'Deduplicating repeated legal footers (cutting 32% of chunks), raising embed batch size from 8 to 256 with 16 async workers, and deferring HNSW indexing cuts backfill from 96 hours to 4.5 hours.',
    followUps: [
      'How do you checkpoint backfill progress so a crash at 85% resumes cleanly without re-paying embedding fees?',
      'Why does packing batches by similar token length eliminate wasted padding compute on local GPUs?',
    ],
    commonMistakes: [
      'Calling the embedding API sequentially one chunk at a time in a Python for-loop.',
      'Re-embedding unchanged boilerplate headers millions of times without content hashing.',
    ],
    tags: ['ingestion', 'embeddings', 'performance', 'backfill'],
  },

  // ─── 15 Real-World Interview Questions ───────────────────────────────────
  {
    category: 'realworld',
    difficulty: 'Staff',
    title: 'End-to-End Enterprise Knowledge Assistant Architecture',
    prompt:
      'Design a company-wide AI assistant indexing Slack, Google Drive, Jira, and GitHub for 50,000 employees with real-time ACL enforcement, source citations, and sub-2s TTFT.',
    answer:
      'Build four decoupled planes: (1) Connectors & Sync plane pulling incremental changes with source `doc_id`, content hash, and ACL group tokens into durable queues; (2) Indexing plane performing structure-aware parsing, deduplication, contextual enrichment, and dual indexing (BM25 + dense vectors with tenant/ACL metadata) supporting blue/green model upgrades; (3) Online Serving plane enforcing live group ACL resolution in backend code, query rewriting, hybrid retrieval + RRF, cross-encoder reranking, prefix-cached streaming generation, and verified inline citations; (4) Evaluation & Governance plane capturing redacted traces, user feedback, hallucination audits, and continuous regression suites.',
    explanation:
      'Interviewers evaluate whether you design security, freshness, evaluation, and latency together as one cohesive system rather than drawing "PDF -> Vector DB -> LLM." Clear separation of offline sync from online serving keeps p95 latency predictable.',
    example:
      'When a confidential M&A folder is locked to executives, group tokens update dynamically at query time while stale index cleanup runs asynchronously—guaranteeing zero unauthorized synthesis.',
    followUps: [
      'How do you rank freshness when an outdated 2022 wiki page competes semantically with a 2026 Slack decision?',
      'How would you measure ROI and adoption beyond simple daily active users?',
    ],
    commonMistakes: [
      'Treating ACL filtering as an afterthought or prompt-level instruction.',
      'Omitting an offline evaluation pipeline, staleness monitoring, and citation verification.',
    ],
    tags: ['system-design', 'rag', 'enterprise', 'architecture'],
  },
  {
    category: 'realworld',
    difficulty: 'Senior',
    title: 'Build vs. Buy: Hosted Frontier APIs vs. Self-Hosted Open Weights',
    prompt:
      'How do you make a defensible technical and financial decision between hosted LLM APIs and self-hosting open-weight models on your own GPUs?',
    answer:
      'Compare total cost of ownership (TCO)—not just raw token price vs. GPU hourly rate. Include GPU idle capacity during off-peak valleys, DevOps/SRE staffing, quantization/eval engineering, failover redundancy, and upgrade velocity. Hosted APIs win early stage, for spiky traffic, or when frontier reasoning quality drives core value. Self-hosting wins at sustained high utilization (predictable 24/7 volume), strict data-residency/air-gap compliance, custom fine-tuned weights/adapters, or sub-100ms p99 SLA guarantees.',
    explanation:
      'Many teams run a hybrid stack: self-host specialized high-volume models (embeddings, rerankers, fine-tuned 8B extraction/routing) while routing rare, hard reasoning tasks to hosted frontier APIs.',
    example:
      'At 500M tokens/day of steady document classification, two reserved H100s running a distilled 8B FP8 model cut spend 8× compared to frontier APIs; meanwhile, complex legal drafting stays on a hosted frontier model.',
    followUps: [
      'What GPU utilization threshold typically flips self-hosting from more expensive to cheaper?',
      'How do you preserve vendor portability so you can swap APIs or open weights quickly?',
    ],
    commonMistakes: [
      'Comparing peak theoretical GPU throughput against API prices while ignoring off-peak idle hours and SRE time.',
      'Self-hosting without an automated upgrade and regression eval harness.',
    ],
    tags: ['build-vs-buy', 'tco', 'serving', 'strategy'],
  },
  {
    category: 'realworld',
    difficulty: 'Senior',
    title: 'Debugging a 10% Conversion Drop After Launching AI Search',
    prompt:
      'After replacing keyword search with semantic AI search on an e-commerce site, zero-result pages dropped 60%, yet checkout conversion fell 10%. How do you investigate?',
    answer:
      'Segment conversion by query type (exact brand/SKU, broad natural language, price/size filters, mobile vs desktop) and funnel step (impression -> click -> add-to-cart -> purchase). Hypothesis 1: latency regression hurt bounce rate. Hypothesis 2: dense search surfaced semantically similar *wrong* brands/sizes ("Nike size 10" showing Adidas), eroding buyer trust. Hypothesis 3: dropping "no results" stuffed junk alternatives without surfacing constraints clearly. Inspect side-by-side diffs of degraded high-revenue queries and run hybrid BM25 + dense with strict structured attribute filters.',
    explanation:
      'Lowering "zero-result rate" is a vanity metric if irrelevant substitutions displace exact buyer intent and waste shoppers’ clicks.',
    example:
      'Query slicing reveals exact-brand/model searches ("iPhone 16 Pro 256GB") dropped 24% in conversion because semantic retrieval blended refurbished cases and older models into the top row.',
    followUps: [
      'How do you design an adaptive query router that preserves exact lexical ranking for navigational SKU queries?',
      'What guardrail metrics should accompany zero-result rate in search A/B tests?',
    ],
    commonMistakes: [
      'Declaring victory because zero-result rate fell without auditing downstream purchase metrics.',
      'Removing structured attribute filtering (price, availability, size) in favor of pure vector similarity.',
    ],
    tags: ['search', 'experimentation', 'ecommerce', 'debugging'],
  },
  {
    category: 'realworld',
    difficulty: 'Staff',
    title: 'Zero-Downtime Model & Prompt Rollout Strategy',
    prompt:
      'How do you roll out a new LLM version or major system-prompt overhaul to millions of users without breaking quality or spiking costs?',
    answer:
      'Treat prompts, retrieval configs, and model IDs as versioned immutable artifacts under Git and CI. Gate every change through offline regression evals (accuracy, groundedness, safety, token count, latency). Next deploy in shadow mode on a small slice of live traffic to compare latency, schema validity, refusal rate, and judge-scored deltas without impacting users. Then canary ramp (1% -> 10% -> 50% -> 100%) using sticky user/tenant routing so multi-turn conversations stay consistent, wired to automated rollback on error, cost, or CSAT regressions.',
    explanation:
      'Switching models mid-conversation breaks user experience and prefix caches simultaneously—sticky session bucketing ensures a user completes a thread on one pinned artifact version.',
    example:
      'Shadow traffic catches that the upgraded model outputs 2.1× more tokens on summarization, triggering a budget alert before a single live user or finance bill feels the spike.',
    followUps: [
      'Why is mid-thread model switching especially risky for tool-calling agents?',
      'How do you run clean rollback if users already accumulated new-model memories or tool traces?',
    ],
    commonMistakes: [
      'Editing production system prompts live inside an admin dashboard without versioning or eval gates.',
      'Ramping traffic 0% -> 100% Friday afternoon because a 20-question test looked fine.',
    ],
    tags: ['deployment', 'canary', 'llmops', 'versioning'],
  },
  {
    category: 'realworld',
    difficulty: 'Senior',
    title: 'Real-Time Abuse, Jailbreak, and Cost-Drain Protection',
    prompt:
      'Your public AI endpoint just went viral and attackers are hammering it with jailbreaks and adversarial long-context prompts designed to spike your API bill. How do you defend it?',
    answer:
      'Apply layered edge controls immediately: enforce authenticated rate limits and per-user/IP token budgets (both input and output caps—never just request counts!), strict max prompt length limits, server-side concurrency caps, and fast pre-flight moderation/injection classifiers before expensive frontier model calls. Separate free-tier traffic onto smaller/cheaper model pools with tight daily quotas, cache repetitive prompts, log abuse patterns asynchronously, and keep zero sensitive keys or privileged actions accessible from the public model.',
    explanation:
      'Traditional HTTP rate limiting ("60 req/min") fails against LLM "denial of wallet": a single attacker sending 60 requests of 100k tokens each burns dozens of dollars per minute.',
    example:
      'Adding token-weighted rate limiting (e.g., 50k tokens/hour on free tier) and capping `max_tokens=1024` shuts down cost-drain attacks within seconds while leaving normal users unaffected.',
    followUps: [
      'How do you handle legitimate bursty coding users without flagging them as abusers?',
      'Why are layered input/output guardrails safer than relying solely on system prompt refusals?',
    ],
    commonMistakes: [
      'Rate-limiting purely by request count instead of token/dollar cost units.',
      'Exposing unauthenticated frontier model endpoints directly to public browsers.',
    ],
    tags: ['security', 'rate-limiting', 'abuse', 'llmops'],
  },
  {
    category: 'realworld',
    difficulty: 'Senior',
    title: 'Designing Synthetic Data Generation Pipelines Safely',
    prompt:
      'You need 25,000 labeled training examples for a specialized legal/medical classifier where human annotation is expensive. How do you generate high-signal synthetic data without collapse or leakage?',
    answer:
      'Anchor diversity with a taxonomy of real intents, edge cases, difficulty tiers, and anonymized seed examples—never ask a model generically to "write 100 examples." Generate drafts with a frontier model, filter aggressively using deterministic checks, semantic deduplication, and cross-model verification/critique, route the highest-uncertainty or boundary slice to human SMEs for gold verification, and keep your final *evaluation test set* 100% real human-authored data untouched by the generator.',
    explanation:
      'Training a student model on unverified, repetitive synthetic data causes distributional collapse and teaches the student the teacher’s blind spots as fact. Human-verified real eval sets expose synthetic overfitting immediately.',
    example:
      'Generating 40k taxonomy-guided contracts, filtering down to 18k unique verified samples via rule checks + judge agreement, and testing on 500 real lawyer-labeled contracts lifts F1 from 0.72 to 0.89.',
    followUps: [
      'What is "model collapse" when training iteratively on ungrounded synthetic generations?',
      'Why must real production errors be mixed back in every iteration?',
    ],
    commonMistakes: [
      'Evaluating a model trained on synthetic data using a test set generated by the exact same prompt/model.',
      'Skipping deduplication, resulting in 10,000 nearly identical sentence templates.',
    ],
    tags: ['synthetic-data', 'datasets', 'fine-tuning', 'evaluation'],
  },
  {
    category: 'realworld',
    difficulty: 'Senior',
    title: 'Explainable AI Features That Actually Build User Trust',
    prompt:
      'When shipping an AI copilot inside a high-stakes workflow (finance, clinical notes, legal review), what UX and engineering primitives earn durable user trust?',
    answer:
      'Ground every factual claim with clickable inline source citations highlighting the exact source passage; clearly distinguish verified retrieved data from model inference or uncertainty; expose editable intermediate outputs (drafts, filters, SQL) rather than opaque final commits; support one-click source verification, undo, and structured feedback ("Wrong source", "Outdated", "Incomplete"); and calibrate abstention so saying "I could not verify this in the attached docs" builds more credibility than confident guesswork.',
    explanation:
      'Trust is destroyed by silent confident hallucinations and earned through transparent verifiability, fast correction loops, and honest uncertainty signaling.',
    example:
      'In a financial audit assistant, clicking `$4.2M Q3 variance` scrolls directly to the highlighted table cell on page 14 of the 10-Q PDF.',
    followUps: [
      'How do you verify programmatically that a highlighted quote actually appears verbatim in the source PDF?',
      'Why should abstention messages suggest the closest verified document or next human action?',
    ],
    commonMistakes: [
      'Displaying fake animated confidence bars generated by asking the LLM "how sure are you (0-100%)?"',
      'Hiding generated actions behind silent auto-execution with no preview or diff.',
    ],
    tags: ['ux', 'trust', 'citations', 'product'],
  },
  {
    category: 'realworld',
    difficulty: 'Staff',
    title: 'Observability and Tracing Stack for Complex AI Workflows',
    prompt:
      'What telemetry and trace schema do you instrument across a multi-step RAG and agent application so engineers can debug failures in minutes?',
    answer:
      'Emit OpenTelemetry-aligned hierarchical traces per user turn capturing child spans for query rewriting, retrieval (index version, filter clauses, returned chunk IDs + scores, latencies), reranking, each LLM call (model ID, pinned prompt hash, input/cached/output token counts, TTFT, ITL, finish_reason, cost), tool calls (sanitized args, status, duration), and guardrail verdicts. Store traces with configurable PII redaction and sampling (100% of errors/escalations/thumbs-down, sampled happy path), linking trace IDs directly to offline eval export pipelines.',
    explanation:
      'Standard web logs tell you an API returned HTTP 200 in 2.4s—they tell you nothing about whether retrieval missed the right document or a prompt revision doubled output tokens.',
    example:
      'One click on a negative user rating loads the full span tree, immediately revealing the reranker dropped the correct runbook from rank #2 to rank #11.',
    followUps: [
      'How do you balance trace observability richness against sensitive customer data retention policies?',
      'Which 5 dashboard charts belong on an AI service’s primary SRE overview?',
    ],
    commonMistakes: [
      'Logging full unredacted user documents indefinitely without retention or tenant deletion controls.',
      'Not tracking cached vs. uncached input tokens separately when debugging sudden spend spikes.',
    ],
    tags: ['observability', 'tracing', 'opentelemetry', 'llmops'],
  },
  {
    category: 'realworld',
    difficulty: 'Senior',
    title: 'Handling Conflicting Sources and Temporal Truth in RAG',
    prompt:
      'Your corporate knowledge base contains a 2023 blog post, a 2025 draft RFC, and a 2026 signed policy all contradicting each other on the same question. How should your RAG system resolve the conflict?',
    answer:
      'Assign explicit metadata authority tiers and temporal validity fields (`doc_status: official | draft | archived`, `effective_date`, `supersedes_id`) at ingestion time. Exclude archived/superseded docs by default unless the user asks historically. Apply authority + recency weighting alongside semantic relevance during reranking. Pass source status and publication dates explicitly inside the XML/markdown context header of each chunk, and instruct the generator to prefer authoritative current sources while transparently surfacing unresolved material conflicts to the user.',
    explanation:
      'Embeddings cannot tell a draft brainstorm apart from a ratified policy—without explicit authority and date metadata, an older wordy post often outscores a crisp current directive.',
    example:
      'Attaching `<source status="official_policy" effective="2026-01-01">` vs `<source status="draft_rfc" date="2025-04-12">` lets both reranking and synthesis elevate the binding rule reliably.',
    followUps: [
      'How do you handle a user explicitly asking "What was our refund policy in 2023?"',
      'What automated signal detects two authoritative live documents actively contradicting each other?',
    ],
    commonMistakes: [
      'Stripping dates and approval status from documents during chunking.',
      'Blindly sorting everything by newest timestamp (a new Slack message should not override a signed legal contract).',
    ],
    tags: ['rag', 'conflicts', 'metadata', 'temporal'],
  },
  {
    category: 'realworld',
    difficulty: 'Staff',
    title: 'GDPR Right-to-Erasure Across Vector Stores and Fine-Tuned Models',
    prompt:
      'An enterprise customer triggers a GDPR deletion request covering all their documents and chat histories. How do you guarantee compliance across RAG, caches, logs, and fine-tuned models?',
    answer:
      'Architecture determines feasibility: keep personal/customer data strictly in deletable stores (source DB, vector DB keyed by `tenant_id`/`doc_id`, Redis semantic/exact caches, redacted observability logs, backup retention policies)—NOT baked into shared fine-tuned model weights! On deletion, run an orchestrated purge job across every index, cache, and trace bucket with cryptographic/audit proof of removal. If customer-specific fine-tuning is required, use isolated per-tenant LoRA adapters that can be cleanly deleted without retraining shared base weights.',
    explanation:
      'Retraining a shared foundation model every time one user clicks Delete is economically impossible; separating parametric base intelligence from deletable non-parametric memory makes compliance instant and provable.',
    example:
      'Deleting tenant `org_482` purges its vector namespace, drops its exact/semantic cache prefix, tombstones its traces, and unlinks its private LoRA artifact within minutes.',
    followUps: [
      'What happens to derived artifacts like GraphRAG community summaries referencing a deleted user’s document?',
      'Why do Zero Data Retention (ZDR) agreements with LLM API providers matter for enterprise sales?',
    ],
    commonMistakes: [
      'Training shared multi-tenant fine-tuned models directly on raw customer PII.',
      'Forgetting to purge vector indices, semantic caches, and eval datasets copied from prod logs.',
    ],
    tags: ['gdpr', 'privacy', 'compliance', 'architecture'],
  },
  {
    category: 'realworld',
    difficulty: 'Senior',
    title: 'Designing an AI Feature From Ambiguous Product Requirements',
    prompt:
      'An executive says: "Add AI to our CRM to help reps close deals faster." Walk through how you scope, validate, and deliver the first high-impact release.',
    answer:
      'Reject vague "add AI" framing and shadow actual sales reps to locate the highest-friction repetitive bottleneck (e.g., manual call summaries and CRM field updates, or digging through past deal objections). Define one concrete workflow with measurable business outcome (hours saved/week, field completion rate, reply lift), baseline human performance, and failure tolerance. Collect 50–100 real examples first to create a quick eval rubric, ship a narrow read/draft-only copilot in two weeks behind feature flags, measure real adoption/edit rate rather than vanity clicks, and iterate before adding autonomous actions.',
    explanation:
      'Strong AI engineers resist building sprawling autonomous agents on day one; they isolate a narrow, verifiable, high-frequency workflow with clean feedback signals.',
    example:
      'Shipping "draft post-call CRM summary + next steps email for 1-click edit/send" cuts 45 minutes/day per rep and produces immediate accept/edit telemetry for future improvement.',
    followUps: [
      'What concrete signal tells you to kill or pivot an AI prototype early?',
      'How do you distinguish an AI quality failure from a workflow UX friction failure?',
    ],
    commonMistakes: [
      'Building a generic chatbox bolted onto a sidebar that forces users to invent prompts.',
      'Starting infrastructure work (custom vector cluster, fine-tuning) before validating user value.',
    ],
    tags: ['product', 'scoping', 'strategy', 'execution'],
  },
  {
    category: 'realworld',
    difficulty: 'Senior',
    title: 'Evaluating Multimodal Document QA on Charts and Diagrams',
    prompt:
      'Your product answers analyst questions over quarterly earnings PDFs packed with bar charts, footnotes, and dense financial tables. How do you evaluate and harden accuracy?',
    answer:
      'Build a multimodal golden set targeting chart reading, dual-axis traps, footnotes/asterisks ("in millions"), multi-page table rollups, and negative questions where a figure is absent. Pair high-resolution tiled page images with layout-aware OCR table extraction so numeric tables are cross-checked structurally rather than read from pixels alone. Require exact source page + chart/table references in outputs, verify arithmetic sums programmatically in a sandboxed calculator tool (never letting LLMs do mental multi-column math), and track exact-match numeric tolerance alongside visual grounding.',
    explanation:
      'LLMs excel at interpreting financial narrative yet reliably make subtle digit errors on dense tables and mental percentage-change arithmetic. Pairing visual perception with deterministic Python/SQL calculation eliminates math hallucinations.',
    example:
      'Extracting Q2 and Q3 revenue directly from the table and handing `(q3 - q2) / q2` to a deterministic calculator guarantees 100% accurate YoY growth percentages.',
    followUps: [
      'How do you handle a chart lacking printed bar labels where values must be inferred from the y-axis?',
      'Why do footnotes like "restated in 2026" break naive single-chunk extraction?',
    ],
    commonMistakes: [
      'Dropping chart images during PDF text extraction and wondering why analysts get wrong answers.',
      'Allowing the LLM to compute multi-row sums and CAGRs mentally in prose.',
    ],
    tags: ['multimodal', 'finance', 'evaluation', 'tables'],
  },
  {
    category: 'realworld',
    difficulty: 'Senior',
    title: 'Designing Rate-Adaptive Background AI Processing Queues',
    prompt:
      'Customers upload batches of 10,000 audio recordings or documents at once and expect fair processing without one giant tenant starving small interactive users.',
    answer:
      'Separate interactive real-time traffic onto a high-priority pool and route bulk uploads to asynchronous worker queues with tenant-fair scheduling (weighted fair queuing or per-tenant concurrency caps). Track job state durably (`queued -> chunking -> processing -> validating -> done/failed`) with idempotent per-item keys so retries never re-bill completed segments. Use adaptive token-bucket pacing that responds dynamically to upstream `Retry-After` / `x-ratelimit-remaining-tokens` headers, emit progressive webhooks/UI percentages, and route bulk non-urgent jobs onto discounted batch APIs where SLA permits.',
    explanation:
      'Naive FIFO queues let one whale tenant dumping 10,000 files stall a new user’s 2-file trial for four hours, hurting activation and SLA reliability simultaneously.',
    example:
      'Per-tenant round-robin queues ensure the new customer’s 2-file upload finishes in 35 seconds right alongside the enterprise tenant’s ongoing 10,000-file backfill.',
    followUps: [
      'How do you handle dead-letter jobs caused by permanently corrupt files without stalling worker pools?',
      'How do you estimate accurate ETA progress bars when upstream rate limits fluctuate?',
    ],
    commonMistakes: [
      'Using a single global FIFO queue for both interactive and bulk uploads.',
      'Charging LLM API tokens again from scratch on item #1 when item #99 fails a retry.',
    ],
    tags: ['queues', 'fairness', 'batch', 'llmops'],
  },
  {
    category: 'realworld',
    difficulty: 'Senior',
    title: 'Preventing Hallucinated APIs in Developer Coding Agents',
    prompt:
      'Your internal coding agent frequently invents deprecated SDK methods or nonexistent package options when generating code for your private monorepo.',
    answer:
      'Anchor generation on authoritative ground truth: index exact current repository files, type definitions (`.d.ts`, OpenAPI specs, Python stubs), and vetted migration examples rather than letting the model guess from stale pretraining weights. Execute generated code inside an ephemeral sandbox running the real compiler, typechecker, linter, and targeted unit tests in a tight feedback loop—feeding exact error lines back to the agent (max 3–5 attempts). Strip deprecated docs from the retrieval index or tag them clearly as deprecated.',
    explanation:
      'Pretraining cutoffs inevitably lag behind private internal SDKs. Pairing exact type-definition retrieval with deterministic compiler verification turns guessing into grounded engineering.',
    example:
      'Attaching `tsc --noEmit` + targeted Jest output directly in the agent loop catches nonexistent method calls immediately and raises first-PR compile success from 61% to 96%.',
    followUps: [
      'How do you sandbox agent-executed unit tests safely so untrusted code cannot read secrets or hit production?',
      'Why does feeding full 500-line stack traces waste context compared to focused error frames?',
    ],
    commonMistakes: [
      'Asking a coding agent to rely on memory for internal private APIs.',
      'Giving coding agents shell access with live production environment variables loaded.',
    ],
    tags: ['coding-agents', 'rag', 'sandboxing', 'verification'],
  },
  {
    category: 'realworld',
    difficulty: 'Staff',
    title: 'Planning GPU Capacity & SLOs for an Open-Weight Launch',
    prompt:
      'You are launching a self-hosted 70B model expected to serve 80 req/s peak (avg 2,000 input / 350 output tokens) with SLOs of p95 TTFT <= 800ms and p95 ITL <= 35ms. How do you size the cluster?',
    answer:
      'Do not guess from theoretical GPU FLOPs—benchmark the exact quantized model, serving engine (vLLM/SGLang/TensorRT-LLM), and real prompt/output length distribution using synthetic load replay. Calculate weight VRAM (e.g., FP8/INT4 + overhead) plus active KV cache VRAM at peak concurrency (`active_seqs × avg_total_tokens × bytes_per_token_kv`). Measure sustainable req/s per replica while holding p95 TTFT and ITL under SLO—not max batch throughput! Add N+1/regional redundancy, 25–30% peak headroom for traffic spikes and autoscaling warm-up latency (model download + CUDA graph capture takes minutes), and compare total cost against autoscaling serverless APIs.',
    explanation:
      'Max-throughput benchmarks happily push TTFT to 8 seconds, which violates interactive UX SLOs. Always read throughput *at your exact latency SLO knee*, and factor cold-start minutes into autoscaling buffers.',
    example:
      'If one FP8 2×H100 TP=2 replica sustains 6.5 req/s at p95 TTFT < 800ms / ITL < 30ms, serving 80 req/s peak needs ~13 active replicas plus 3–4 headroom/failover replicas (16–17 replicas total) with pre-warmed image caches.',
    followUps: [
      'How do you cut cold-start autoscaling lag from 6 minutes down to under 45 seconds?',
      'How does prefix caching change your effective replica count for multi-turn chat?',
    ],
    commonMistakes: [
      'Sizing GPU count by dividing target RPS by peak offline batch throughput.',
      'Forgetting KV cache bytes or multi-minute container cold-start latency during traffic bursts.',
    ],
    tags: ['capacity-planning', 'gpu', 'slo', 'serving'],
  },
];
