import type { QuestionCategory, TrackSlug } from './types';

export interface TrackDefinition {
  slug: TrackSlug;
  volume: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  focusAreas: string[];
}

export const TRACK_DEFINITIONS: TrackDefinition[] = [
  {
    slug: 'software-engineer',
    volume: 'Volume 01',
    title: 'Software Engineer',
    shortTitle: 'Software',
    subtitle: 'Algorithms, data structures, design patterns & core systems craft',
    description:
      'A disciplined foundation across complexity analysis, memory models, object-oriented and functional design, concurrency, testing strategy, and high-signal coding interviews.',
    focusAreas: [
      'Data Structures & Complexity',
      'Concurrency & Memory Models',
      'Design Patterns & Modularity',
      'Production Debugging & Testing',
    ],
  },
  {
    slug: 'backend-engineer',
    volume: 'Volume 02',
    title: 'Backend Engineer',
    shortTitle: 'Backend',
    subtitle: 'APIs, distributed systems, databases, messaging & reliability',
    description:
      'Deep server-side engineering covering relational internals, indexing, caching topologies, consensus, idempotency, rate limiting, and incident response under load.',
    focusAreas: [
      'Databases & Storage Engines',
      'Distributed Systems & Consensus',
      'API Design & Idempotency',
      'Caching, Queues & Throughput',
    ],
  },
  {
    slug: 'ai-engineer',
    volume: 'Volume 03',
    title: 'AI Engineer',
    shortTitle: 'AI Engineer',
    subtitle: 'LLMs, RAG, evaluation, agents, inference serving & ML systems',
    description:
      'Production AI engineering across transformers, retrieval-augmented generation, fine-tuning, alignment, constrained decoding, multi-agent safety, eval harnesses, and GPU serving.',
    focusAreas: [
      'LLMs, Attention & Fine-Tuning',
      'RAG, Retrieval & Reranking',
      'Evaluation, Safety & Agents',
      'Inference Serving & Drift',
    ],
  },
  {
    slug: 'fullstack-developer',
    volume: 'Volume 04',
    title: 'Full Stack Developer',
    shortTitle: 'Full Stack',
    subtitle: 'End-to-end architecture, auth, data contracts & product delivery',
    description:
      'End-to-end product engineering uniting browser UX, API contracts, session security, database migrations, real-time sync, caching layers, and safe production rollouts.',
    focusAreas: [
      'API Contracts & Validation',
      'Authentication & Session Flows',
      'Full-Stack Caching & Rendering',
      'Zero-Downtime Migrations',
    ],
  },
  {
    slug: 'data-engineer',
    volume: 'Volume 05',
    title: 'Data Engineer',
    shortTitle: 'Data',
    subtitle: 'Warehousing, streaming, lakehouse formats, SQL & data quality',
    description:
      'Modern data platform craft covering dimensional modeling, columnar formats, Apache Spark and Kafka internals, idempotent backfills, lineage, and governance at scale.',
    focusAreas: [
      'Dimensional & Lakehouse Modeling',
      'Spark, Flink & Stream Processing',
      'SQL Tuning & Partitioning',
      'Quality, Backfills & Governance',
    ],
  },
  {
    slug: 'devops-cloud-engineer',
    volume: 'Volume 06',
    title: 'DevOps / Cloud Engineer',
    shortTitle: 'DevOps & Cloud',
    subtitle: 'Kubernetes, networking, IaC, CI/CD, observability & resilience',
    description:
      'Production infrastructure and SRE mastery across Linux primitives, container orchestration, VPC networking, Terraform state safety, SLOs, zero-trust security, and disaster recovery.',
    focusAreas: [
      'Kubernetes & Linux Internals',
      'Networking, TLS & Zero Trust',
      'Terraform, CI/CD & GitOps',
      'Observability, SLOs & Failover',
    ],
  },
];

export const CATEGORY_TARGETS: Record<QuestionCategory, number> = {
  fundamentals: 20,
  concepts: 20,
  scenarios: 15,
  advanced: 15,
  troubleshooting: 15,
  realworld: 15,
};
