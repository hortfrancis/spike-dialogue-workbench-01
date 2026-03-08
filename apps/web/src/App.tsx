import { useState, useEffect, useCallback, useRef } from "react";

type VoiceOption = { label: string; displayName: string };

type DialogueLineRow = {
  id: string;
  text: string;
  voice: string;
  status: "idle" | "generating" | "success" | "error";
  generatedFile?: { filename: string; relativePath: string };
  errorMessage?: string;
};

type GeneratedFile = {
  filename: string;
  relativePath: string;
};

const PROJECT_ID = "demo-project";
const SECTION_ID = "default-section";

function nextId() {
  return Math.random().toString(36).slice(2, 11);
}

export default function App() {
  const [rawInput, setRawInput] = useState("");
  const [lines, setLines] = useState<DialogueLineRow[]>([]);
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [voicesError, setVoicesError] = useState<string | null>(null);
  const [generatedFiles, setGeneratedFiles] = useState<GeneratedFile[]>([]);
  const [filesError, setFilesError] = useState<string | null>(null);
  const [playingPath, setPlayingPath] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const fetchVoices = useCallback(async () => {
    setVoicesError(null);
    try {
      const res = await fetch("/voices");
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error?.message ?? "Failed to load voices");
      }
      const data = await res.json();
      setVoices(data.voices ?? []);
    } catch (e) {
      setVoicesError(e instanceof Error ? e.message : "Failed to load voices");
    }
  }, []);

  const fetchGeneratedFiles = useCallback(async () => {
    setFilesError(null);
    try {
      const res = await fetch(
        `/generated-files?projectId=${PROJECT_ID}&sectionId=${SECTION_ID}`
      );
      if (!res.ok) throw new Error("Failed to load generated files");
      const data = await res.json();
      setGeneratedFiles(data.files ?? []);
    } catch (e) {
      setFilesError(e instanceof Error ? e.message : "Failed to load files");
    }
  }, []);

  useEffect(() => {
    fetchVoices();
  }, [fetchVoices]);

  useEffect(() => {
    fetchGeneratedFiles();
  }, [fetchGeneratedFiles]);

  const handleSplit = () => {
    const trimmed = rawInput
      .split(/\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    setLines(
      trimmed.map((text) => ({
        id: nextId(),
        text,
        voice: voices[0]?.label ?? "",
        status: "idle" as const,
      }))
    );
  };

  const updateLine = (id: string, updates: Partial<DialogueLineRow>) => {
    setLines((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...updates } : row))
    );
  };

  const generateLine = async (row: DialogueLineRow) => {
    if (!row.text.trim() || !row.voice) return;
    updateLine(row.id, { status: "generating", errorMessage: undefined });
    try {
      const res = await fetch("/generate-dialogue-line", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: PROJECT_ID,
          sectionId: SECTION_ID,
          voice: row.voice,
          text: row.text,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        updateLine(row.id, {
          status: "error",
          errorMessage: data?.error?.message ?? "Generation failed",
        });
        return;
      }
      updateLine(row.id, {
        status: "success",
        generatedFile: {
          filename: data.filename,
          relativePath: data.relativePath,
        },
      });
      await fetchGeneratedFiles();
    } catch (e) {
      updateLine(row.id, {
        status: "error",
        errorMessage: e instanceof Error ? e.message : "Generation failed",
      });
    }
  };

  const audioUrl = (relativePath: string) =>
    `/audio/${PROJECT_ID}/${relativePath}`;

  const togglePlay = (relativePath: string) => {
    if (playingPath === relativePath) {
      audioRef.current?.pause();
      setPlayingPath(null);
      return;
    }
    audioRef.current?.pause();
    setPlayingPath(relativePath);
  };

  useEffect(() => {
    if (!playingPath || !audioRef.current) return;
    const el = audioRef.current;
    el.play().catch(() => setPlayingPath(null));
  }, [playingPath]);

  const voiceLabelFromFilename = (filename: string) => {
    const m = filename.match(/^\d+-(.+)\.(mp3|wav)$/i);
    return m ? m[1] : "";
  };

  return (
    <div>
      <h1>Dialogue Workbench</h1>

      <section>
        <label>
          <strong>Raw dialogue input</strong>
        </label>
        <textarea
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          rows={6}
          style={{ width: "100%", display: "block", marginTop: 4 }}
          placeholder="Paste dialogue text here, one line per speaker..."
        />
        <button type="button" onClick={handleSplit} style={{ marginTop: 8 }}>
          Split into lines
        </button>
      </section>

      {voicesError && (
        <p style={{ color: "crimson" }}>Voices: {voicesError}</p>
      )}

      {lines.length > 0 && (
        <section style={{ marginTop: 24 }}>
          <h2>Dialogue lines</h2>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {lines.map((row, idx) => (
              <li
                key={row.id}
                style={{
                  border: "1px solid #ccc",
                  padding: 8,
                  marginBottom: 8,
                  borderRadius: 4,
                }}
              >
                <div style={{ marginBottom: 6 }}>
                  <strong>Line {idx + 1}</strong>
                </div>
                <div style={{ marginBottom: 6 }}>
                  <input
                    type="text"
                    value={row.text}
                    onChange={(e) => updateLine(row.id, { text: e.target.value })}
                    style={{ width: "100%", padding: 4 }}
                  />
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <select
                    value={row.voice}
                    onChange={(e) => updateLine(row.id, { voice: e.target.value })}
                    style={{ padding: 4 }}
                  >
                    <option value="">Select voice</option>
                    {voices.map((v) => (
                      <option key={v.label} value={v.label}>
                        {v.displayName}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={
                      !row.text.trim() ||
                      !row.voice ||
                      row.status === "generating"
                    }
                    onClick={() => generateLine(row)}
                  >
                    {row.status === "generating" ? "Generating…" : "Generate"}
                  </button>
                  {row.status === "success" && row.generatedFile && (
                    <span style={{ color: "green" }}>
                      {row.generatedFile.filename}
                    </span>
                  )}
                  {row.status === "error" && row.errorMessage && (
                    <span style={{ color: "crimson" }}>{row.errorMessage}</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section style={{ marginTop: 24 }}>
        <h2>Generated files</h2>
        {filesError && (
          <p style={{ color: "crimson" }}>{filesError}</p>
        )}
        <ul style={{ listStyle: "none", padding: 0 }}>
          {generatedFiles.map((f) => (
            <li
              key={f.relativePath}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 6,
              }}
            >
              <button
                type="button"
                onClick={() => togglePlay(f.relativePath)}
                style={{ padding: "4px 8px" }}
              >
                {playingPath === f.relativePath ? "Pause" : "Play"}
              </button>
              <span>{f.filename}</span>
              <span style={{ color: "#666" }}>
                ({voiceLabelFromFilename(f.filename)})
              </span>
            </li>
          ))}
        </ul>
        {generatedFiles.length === 0 && !filesError && (
          <p style={{ color: "#666" }}>No generated files yet.</p>
        )}
      </section>

      <audio
        ref={audioRef}
        src={playingPath ? audioUrl(playingPath) : undefined}
        onEnded={() => setPlayingPath(null)}
        style={{ display: "none" }}
      />
    </div>
  );
}
