export type ProjectStatus = "live" | "building" | "open-source";

export const PROJECT_STATUS: Record<string, ProjectStatus> = {
  argus: "live",
  "draftly-ai": "live",
  "retry-storm-simulator": "open-source",
};

export function resolveProjectStatus(
  slug: string,
  projectUrl?: string | null
): ProjectStatus {
  if (slug in PROJECT_STATUS) {
    return PROJECT_STATUS[slug];
  }
  return projectUrl && projectUrl.trim().length > 0 ? "live" : "building";
}
