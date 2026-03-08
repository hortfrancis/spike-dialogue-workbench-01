import { Router, Request, Response } from "express";
import { readdir } from "node:fs/promises";
import type { Dirent } from "node:fs";
import { slugSchema } from "../schemas/slugs.js";
import { getDialogueOutputDir } from "../utils/paths.js";
import { getRelativeDialoguePath } from "../utils/paths.js";
import { apiError } from "../utils/errors.js";

const router = Router();

router.get("/generated-files", async (req: Request, res: Response) => {
  const projectIdRaw = (req.query.projectId as string) || "demo-project";
  const sectionIdRaw = (req.query.sectionId as string) || "default-section";
  const projectIdResult = slugSchema.safeParse(projectIdRaw);
  const sectionIdResult = slugSchema.safeParse(sectionIdRaw);
  if (!projectIdResult.success || !sectionIdResult.success) {
    return res
      .status(400)
      .json(apiError("INVALID_REQUEST", "Invalid projectId or sectionId"));
  }
  const projectId = projectIdResult.data;
  const sectionId = sectionIdResult.data;

  let entries: Dirent[];
  try {
    const outputDir = getDialogueOutputDir(projectId, sectionId);
    entries = await readdir(outputDir, { withFileTypes: true });
  } catch (err) {
    const nodeErr = err as NodeJS.ErrnoException;
    if (nodeErr.code === "ENOENT") {
      return res.json({ files: [] });
    }
    return res.status(500).json(
      apiError(
        "INTERNAL_ERROR",
        err instanceof Error ? err.message : "Failed to list generated files"
      )
    );
  }

  const files = entries
    .filter((e) => e.isFile() && /\.(mp3|wav)$/i.test(e.name))
    .map((e) => ({
      filename: e.name,
      relativePath: getRelativeDialoguePath(sectionId, e.name),
    }))
    .sort((a, b) => a.filename.localeCompare(b.filename));

  return res.json({ files });
});

export default router;
