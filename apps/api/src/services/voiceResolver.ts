import { readFile } from "node:fs/promises";
import { getVoicesJsonPath } from "../utils/paths.js";
import {
  voicesJsonSchema,
  type VoiceEntry,
  type VoicesMap,
} from "../schemas/voicesJson.js";

export type { VoiceEntry, VoicesMap };

export async function loadVoices(projectId: string): Promise<VoicesMap> {
  const voicesPath = getVoicesJsonPath(projectId);
  const raw = await readFile(voicesPath, "utf-8");
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error("voices.json is not valid JSON");
  }
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("voices.json must be an object");
  }
  const result = voicesJsonSchema.safeParse(data);
  if (!result.success) {
    const first = result.error.errors[0];
    const pathStr = first?.path?.length ? first.path.join(".") : "root";
    throw new Error(
      `voices.json validation failed at ${pathStr}: ${first?.message ?? "invalid structure"}`
    );
  }
  return result.data;
}

export function resolveVoice(voices: VoicesMap, voice: string): string | null {
  const entry = voices[voice];
  return entry ? entry.voiceId : null;
}
