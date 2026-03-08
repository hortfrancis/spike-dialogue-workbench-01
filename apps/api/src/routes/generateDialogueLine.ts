import { Router, Request, Response } from "express";
import { existsSync } from "node:fs";
import {
  generateDialogueLineBodySchema,
  type GenerateDialogueLineBody,
} from "../schemas/generateDialogueLineSchema.js";
import { loadVoices, resolveVoice } from "../services/voiceResolver.js";
import {
  generateDialogueLine as callElevenLabs,
  ElevenLabsError,
} from "../services/elevenlabsService.js";
import { saveDialogueAudio } from "../services/fileStorage.js";
import { getProjectDir, getRelativeDialoguePath } from "../utils/paths.js";
import { apiError } from "../utils/errors.js";

const router = Router();

router.post("/generate-dialogue-line", async (req: Request, res: Response) => {
  const bodyResult = generateDialogueLineBodySchema.safeParse(req.body);
  if (!bodyResult.success) {
    return res.status(400).json(
      apiError(
        "INVALID_REQUEST",
        bodyResult.error.errors.map((e) => e.message).join("; ") ||
          "Invalid request body"
      )
    );
  }

  const { projectId, sectionId, voice, text } = bodyResult.data as GenerateDialogueLineBody;

  const projectDir = getProjectDir(projectId);
  if (!existsSync(projectDir)) {
    return res
      .status(400)
      .json(apiError("UNKNOWN_PROJECT", `Project '${projectId}' not found`));
  }

  let voices;
  try {
    voices = await loadVoices(projectId);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load voices.json";
    return res.status(400).json(
      apiError(
        "UNKNOWN_PROJECT",
        `Could not load voices for project '${projectId}': ${message}`
      )
    );
  }

  const voiceId = resolveVoice(voices, voice);
  if (voiceId === null) {
    return res.status(400).json(
      apiError(
        "UNKNOWN_VOICE",
        `Voice label '${voice}' was not found in projects/${projectId}/voices.json`
      )
    );
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return res.status(500).json(
      apiError(
        "INTERNAL_ERROR",
        "ELEVENLABS_API_KEY is not set. Set it in your environment or .env file."
      )
    );
  }

  let audioBuffer: ArrayBuffer;
  let contentType: string | undefined;
  try {
    const result = await callElevenLabs({ voiceId, text }, { apiKey });
    audioBuffer = result.audioBuffer;
    contentType = result.contentType;
  } catch (err) {
    if (err instanceof ElevenLabsError) {
      return res.status(502).json(apiError("ELEVENLABS_ERROR", err.message));
    }
    return res.status(502).json(
      apiError(
        "ELEVENLABS_ERROR",
        err instanceof Error ? err.message : "Upstream generation failed"
      )
    );
  }

  const extension =
    contentType?.includes("mpeg") || contentType?.includes("mp3") ? "mp3" : "wav";
  let saveResult;
  try {
    saveResult = await saveDialogueAudio(
      projectId,
      sectionId,
      voice,
      audioBuffer,
      extension
    );
  } catch (err) {
    return res.status(500).json(
      apiError(
        "INTERNAL_ERROR",
        err instanceof Error ? err.message : "Failed to save audio file"
      )
    );
  }

  const relativePath = getRelativeDialoguePath(sectionId, saveResult.filename);
  return res.status(201).json({
    projectId,
    sectionId,
    voice,
    filename: saveResult.filename,
    relativePath,
    text,
  });
});

export default router;
