import "dotenv/config";
import express from "express";
import voicesRouter from "./routes/voices.js";
import generateDialogueLineRouter from "./routes/generateDialogueLine.js";
import generatedFilesRouter from "./routes/generatedFiles.js";
import audioRouter from "./routes/audio.js";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use(voicesRouter);
app.use(generateDialogueLineRouter);
app.use(generatedFilesRouter);
app.use(audioRouter);

const PORT = Number(process.env.PORT) || 3001;
app.listen(PORT, () => {
  console.log(`Server listening at http://localhost:${PORT}`);
});
