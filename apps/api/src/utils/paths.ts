import path from "node:path";

function getProjectRoot(): string {
  const root = process.env.PROJECT_ROOT;
  if (!root) {
    throw new Error(
      "PROJECT_ROOT is not set. Set it to the repo root (directory containing projects/) in .env or environment."
    );
  }
  return path.resolve(root);
}

/** Directory for all projects. */
export function getProjectsDir(): string {
  return path.join(getProjectRoot(), "projects");
}

export function getProjectDir(projectId: string): string {
  return path.join(getProjectsDir(), projectId);
}

export function getVoicesJsonPath(projectId: string): string {
  return path.join(getProjectDir(projectId), "voices.json");
}

export function getDialogueOutputDir(
  projectId: string,
  sectionId: string
): string {
  return path.join(
    getProjectDir(projectId),
    "generated",
    "dialogue",
    sectionId
  );
}

/**
 * Relative path from project root: generated/dialogue/<sectionId>/<filename>
 */
export function getRelativeDialoguePath(
  sectionId: string,
  filename: string
): string {
  return path.join("generated", "dialogue", sectionId, filename);
}
