import { Router, Request, Response } from "express";
import path from "node:path";
import { existsSync } from "node:fs";
import { slugSchema } from "../schemas/slugs.js";
import { getProjectDir } from "../utils/paths.js";
import { apiError } from "../utils/errors.js";

const router = Router();

const filenameSchema = /^[a-z0-9_-]+\.(mp3|wav)$/i;

router.get(
  "/audio/:projectId/generated/dialogue/:sectionId/:filename",
  async (req: Request, res: Response) => {
    const { projectId, sectionId, filename } = req.params;
    if (
      !slugSchema.safeParse(projectId).success ||
      !slugSchema.safeParse(sectionId).success ||
      !filenameSchema.test(filename)
    ) {
      return res.status(400).json(apiError("INVALID_REQUEST", "Invalid path"));
    }
    const projectDir = getProjectDir(projectId);
    const requestedPath = path.join(
      projectDir,
      "generated",
      "dialogue",
      sectionId,
      filename
    );
    const resolved = path.resolve(requestedPath);
    const projectDirResolved = path.resolve(projectDir);
    if (!resolved.startsWith(projectDirResolved)) {
      return res.status(400).json(apiError("INVALID_REQUEST", "Invalid path"));
    }
    if (!existsSync(resolved)) {
      return res.status(404).json(apiError("INTERNAL_ERROR", "File not found"));
    }
    res.sendFile(resolved);
  }
);

export default router;
