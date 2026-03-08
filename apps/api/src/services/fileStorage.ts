import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getDialogueOutputDir } from "../utils/paths.js";

function safeVoiceSegment(voice: string): string {
  return voice
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

async function getNextSequenceNumber(outputDir: string): Promise<number> {
  let next = 1;
  try {
    const entries = await readdir(outputDir, { withFileTypes: true });
    const prefixPattern = /^(\d+)-/;
    for (const e of entries) {
      if (!e.isFile()) continue;
      const m = e.name.match(prefixPattern);
      if (m) {
        const n = parseInt(m[1]!, 10);
        if (n >= next) next = n + 1;
      }
    }
  } catch (err) {
    const nodeErr = err as NodeJS.ErrnoException;
    if (nodeErr.code !== "ENOENT") throw err;
  }
  return next;
}

export interface SaveDialogueResult {
  filename: string;
  absolutePath: string;
}

export async function saveDialogueAudio(
  projectId: string,
  sectionId: string,
  voice: string,
  audioBuffer: ArrayBuffer,
  extension: string = "mp3"
): Promise<SaveDialogueResult> {
  const outputDir = getDialogueOutputDir(projectId, sectionId);
  await mkdir(outputDir, { recursive: true });

  const voiceSegment = safeVoiceSegment(voice);
  const nextNum = await getNextSequenceNumber(outputDir);
  const filename = `${String(nextNum).padStart(3, "0")}-${voiceSegment}.${extension}`;
  const absolutePath = path.join(outputDir, filename);

  const buffer = Buffer.from(audioBuffer);
  await writeFile(absolutePath, buffer);

  return { filename, absolutePath };
}
