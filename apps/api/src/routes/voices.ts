import { Router, Request, Response } from "express";
import { existsSync } from "node:fs";
import { slugSchema } from "../schemas/slugs.js";
import { loadVoices } from "../services/voiceResolver.js";
import { getProjectDir } from "../utils/paths.js";
import { apiError } from "../utils/errors.js";

const router = Router();

router.get("/voices", async (req: Request, res: Response) => {
  const projectIdRaw = (req.query.projectId as string) || "demo-project";
  const projectIdResult = slugSchema.safeParse(projectIdRaw);
  if (!projectIdResult.success) {
    return res.status(400).json(apiError("INVALID_REQUEST", "Invalid projectId"));
  }
  const projectId = projectIdResult.data;
  const projectDir = getProjectDir(projectId);
  if (!existsSync(projectDir)) {
    return res
      .status(400)
      .json(apiError("UNKNOWN_PROJECT", `Project '${projectId}' not found`));
  }
  try {
    const voices = await loadVoices(projectId);
    const voicesList = Object.entries(voices).map(([label, entry]) => ({
      label,
      displayName: entry.displayName ?? label,
    }));
    return res.json({ voices: voicesList });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load voices.json";
    return res
      .status(400)
      .json(
        apiError(
          "UNKNOWN_PROJECT",
          `Could not load voices for project '${projectId}': ${message}`
        )
      );
  }
});

export default router;
