export type ExperimentKind = "retry-storm" | "load-balancer" | "queue-jam";

export interface ExperimentItem {
  slug: string;
  title: string;
  description: string;
  href: string;
  tag: string;
  kind: ExperimentKind;
}

export const EXPERIMENTS: ExperimentItem[] = [
  {
    slug: "retry-storm-simulator",
    title: "BullMQ Retry-Storm Simulator",
    description:
      "Visualize fixed, exponential, and jittered backoff under failure.",
    href: "/experiments#retry-storm",
    tag: "BullMQ · Backoff",
    kind: "retry-storm",
  },
  {
    slug: "load-balancer-playground",
    title: "Load Balancer Playground",
    description:
      "Four servers, four routing algorithms, and simulated node failures.",
    href: "/experiments#load-balancer",
    tag: "Routing · Failover",
    kind: "load-balancer",
  },
  {
    slug: "queue-jam",
    title: "Queue Jam",
    description:
      "Inject job bursts and watch a single worker drain the backlog.",
    href: "/experiments#stage",
    tag: "Queues · Backpressure",
    kind: "queue-jam",
  },
];
