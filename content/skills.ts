export type SkillGroup = "Frontend" | "Backend" | "Data" | "DevOps";

export const SKILL_GROUPS: SkillGroup[] = [
  "Frontend",
  "Backend",
  "Data",
  "DevOps",
];

export interface SkillDefinition {
  id: string;
  name: string;
  group: SkillGroup;
}

export const SKILLS: SkillDefinition[] = [
  { id: "react", name: "React", group: "Frontend" },
  { id: "nextjs", name: "Next.js", group: "Frontend" },
  { id: "javascript", name: "JavaScript", group: "Frontend" },
  { id: "typescript", name: "TypeScript", group: "Frontend" },
  { id: "tailwind", name: "Tailwind CSS", group: "Frontend" },

  { id: "nodejs", name: "Node.js", group: "Backend" },
  { id: "express", name: "Express.js", group: "Backend" },
  { id: "bullmq", name: "BullMQ", group: "Backend" },
  { id: "redis", name: "Redis", group: "Backend" },

  { id: "postgresql", name: "PostgreSQL", group: "Data" },
  { id: "mongodb", name: "MongoDB", group: "Data" },
  { id: "prisma", name: "Prisma", group: "Data" },
  { id: "sql", name: "SQL", group: "Data" },

  { id: "docker", name: "Docker", group: "DevOps" },
  { id: "kubernetes", name: "Kubernetes", group: "DevOps" },
  { id: "aws", name: "AWS", group: "DevOps" },
  { id: "github", name: "GitHub", group: "DevOps" },
  { id: "prometheus", name: "Prometheus", group: "DevOps" },
  { id: "grafana", name: "Grafana", group: "DevOps" },
  { id: "postman", name: "Postman", group: "DevOps" },
];
