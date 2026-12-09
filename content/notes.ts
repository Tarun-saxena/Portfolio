export interface NoteEntry {
  slug: string;
  title: string;
  date: string;
  summary: string;
  body: string[];
}

export const NOTES: NoteEntry[] = [
  {
    slug: "why-jitter-matters-in-bullmq-retries",
    title: "Why jitter matters in BullMQ retries",
    date: "Dec 4, 2026",
    summary:
      "Fixed and deterministic exponential backoffs synchronize failing workers into retry storms; adding full jitter spreads recovery load.",
    body: [
      "When an upstream API trips a rate limit or briefly drops connections, naive retry settings make the outage worse. If fifty BullMQ jobs fail within the same 200ms window and share a fixed 5-second delay, all fifty wake up together five seconds later and hit the recovering service in lockstep.",
      "Exponential backoff helps stretch the retry window over time, yet deterministic powers of two still cluster jobs that failed in the same incident wave. Every spike reproduces a smaller copy of the original stampede.",
      "Adding full jitter — sampling a delay uniformly between zero and the exponential cap — breaks that synchronization. In practice, pairing a custom BullMQ backoff strategy with a hard maxAttempts ceiling and a dead-letter queue keeps Redis memory predictable while upstream dependencies recover cleanly.",
    ],
  },
  {
    slug: "etag-polling-for-github-rate-limits",
    title: "Cutting GitHub API quota usage with ETag polling",
    date: "Nov 19, 2026",
    summary:
      "How Argus polls hundreds of repositories on a schedule without burning through GitHub's hourly REST quota.",
    body: [
      "GitHub's authenticated REST API gives you 5,000 requests per hour, which disappears quickly once a worker polls repository issue feeds across dozens of active projects every few minutes.",
      "The cleanest lever is conditional requests with ETag headers. Every time a BullMQ worker fetches a repo's issues endpoint, we store the returned ETag alongside the repository record in PostgreSQL and send it back on the next poll via the If-None-Match header.",
      "When nothing has changed, GitHub responds with 304 Not Modified — and crucially, 304 responses do not count against the core rate limit. Most polls skip JSON parsing, skip Gemini classification, and keep worker CPU idle until a repository actually opens or updates an issue.",
    ],
  },
  {
    slug: "turborepo-boundaries-web-api-worker",
    title: "Splitting web, HTTP API, and workers in a Turborepo",
    date: "Oct 28, 2026",
    summary:
      "Why keeping Next.js, Express, and BullMQ workers in separate apps inside one monorepo keeps deployments and types sane.",
    body: [
      "Putting background queues, OAuth callbacks, and UI routes inside one Next.js app feels fast on day one, until long-running jobs hit request timeouts or scaling the frontend accidentally spins up duplicate queue consumers.",
      "In a Turborepo setup, separating apps/web (Next.js), apps/http-server (Express), and apps/worker (Node + BullMQ) gives each process its own lifecycle and scaling rules. Meanwhile, shared packages hold the Prisma schema, Zod validators, and TypeScript contracts so API handlers and workers never drift.",
      "The trade-off is running three processes instead of one, which is straightforward with PM2 or Docker Compose once health checks and environment validation live in a shared config package.",
    ],
  },
  {
    slug: "nginx-pm2-zero-downtime-ec2",
    title: "Zero-downtime reloads on a single EC2 box with PM2 and Nginx",
    date: "Oct 9, 2026",
    summary:
      "Handling SIGTERM, draining database pools, and configuring Nginx upstream retries when deploying without Kubernetes.",
    body: [
      "You do not need a container orchestrator to avoid dropped requests during a deploy on a single EC2 instance. Most deploy blips happen because a process manager kills an app while in-flight HTTP requests or Postgres queries are still open.",
      "With PM2 cluster reloads and listen_timeout configured, the new worker boots and binds before the old worker receives SIGINT/SIGTERM. On the Node.js side, a shutdown hook stops accepting new connections via server.close(), waits for active requests to finish, and disconnects Prisma and Redis cleanly.",
      "Putting Nginx in front with proxy_next_upstream error timeout lets brief socket transitions retry against a ready worker instead of surfacing a 502 to the browser.",
    ],
  },
  {
    slug: "prisma-connection-pooling-under-load",
    title: "Taming Prisma connection pools under worker bursts",
    date: "Sep 21, 2026",
    summary:
      "Sizing connection_limit across Express replicas and concurrent BullMQ workers so PostgreSQL does not run out of slots.",
    body: [
      "PostgreSQL defaults to 100 max_connections, and Prisma's default pool size scales with CPU cores. Multiply that across an API server, two Next.js workers, and a BullMQ consumer running concurrency 10, and a small RDS or EC2 Postgres instance hits 'too many clients' under modest load.",
      "The fix starts with basic arithmetic: reserve connections for migrations and admin access, then cap each process explicitly via ?connection_limit= on DATABASE_URL or pool settings in the pg adapter.",
      "On the worker side, batching small lookups and avoiding opening transactions around slow external LLM calls prevents jobs from holding idle connections hostage while waiting on network I/O.",
    ],
  },
  {
    slug: "manifest-v3-dom-injection-quirks",
    title: "Notes on DOM insertion in Manifest V3 extensions",
    date: "Aug 30, 2026",
    summary:
      "Why setting element.value breaks React and Draft.js comment boxes, and what works reliably across X and LinkedIn.",
    body: [
      "Building DraftlyAi taught me that modern social platforms rarely use plain HTML textareas. Most comment composers are contenteditable divs backed by React state, Lexical, or Draft.js, and mutating textContent directly leaves framework state out of sync.",
      "When framework state disagrees with the DOM, hitting submit either posts an empty string or wipes your generated draft on the next keystroke.",
      "Dispatching synthetic InputEvent / beforeinput sequences or using Selection and Range APIs after focusing the active element triggers the host editor's own change pipeline. Testing against both plain textareas and rich editors keeps insertion reliable without brittle per-site hacks.",
    ],
  },
  {
    slug: "idempotency-keys-for-background-jobs",
    title: "Making background jobs safe to retry twice",
    date: "Aug 11, 2026",
    summary:
      "At-least-once queue delivery means every worker eventually runs a job twice; design database writes around that assumption.",
    body: [
      "Redis-backed queues like BullMQ give you at-least-once delivery: if a worker crashes right after writing to Postgres but before acknowledging the job, Redis hands the same payload to another worker.",
      "Assuming a job only runs once leads to duplicate records, double notifications, or wasted AI token calls. Every side-effecting job needs a deterministic jobId or an idempotency key checked inside a database transaction.",
      "Using PostgreSQL upserts and unique constraints turns retries from a source of subtle data corruption into a boring, repeatable no-op.",
    ],
  },
  {
    slug: "health-checks-that-dont-lie",
    title: "Writing /health endpoints that actually reflect readiness",
    date: "Jul 24, 2026",
    summary:
      "Separating shallow liveness pings from bounded PostgreSQL and Redis readiness probes behind a reverse proxy.",
    body: [
      "A GET /health handler that unconditionally returns 200 OK only proves the Node event loop is alive. If Redis credentials rotated or Postgres ran out of disk, Nginx keeps routing traffic to an instance that fails every real request.",
      "At the same time, running heavy queries on every load-balancer tick can overload a struggling database. Separating /health/live (process up) from /health/ready (fast SELECT 1 and Redis PING with a 500ms timeout) avoids turning monitoring into self-inflicted load.",
      "Returning 503 with minimal diagnostic fields when a dependency times out gives Nginx and uptime alerts an honest signal before users notice broken pages.",
    ],
  },
];

export function getNoteBySlug(slug: string): NoteEntry | undefined {
  return NOTES.find((note) => note.slug === slug);
}
