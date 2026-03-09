# spike-dialogue-workbench-01

Local full-stack dialogue workbench: paste dialogue text, split into lines, assign voices, generate speech via ElevenLabs, and play generated files.

## Setup

1. Install dependencies (from repo root):

   ```bash
   npm install
   ```

2. Backend env: copy `apps/api/.env.example` to `apps/api/.env` and set:

   - `ELEVENLABS_API_KEY` – your ElevenLabs API key
   - `PORT` – optional, default `3011`
   - `PROJECT_ROOT` – path to this repo root (directory that contains `projects/`). Use `.` when running from the repo root, or an absolute path.

## Run

From the repo root:

```bash
npm run dev
```

This starts the API on port 3011 and the Vite frontend on port 5173. Open http://localhost:5173.

Or run separately:

- `npm run dev:api` – backend only
- `npm run dev:web` – frontend only (proxies API requests to localhost:3011)

## Project structure

- `apps/web` – Vite + React + TypeScript frontend
- `apps/api` – Node + Express + TypeScript backend
- `packages/shared` – shared types (optional)
- `projects/demo-project/` – demo project with `voices.json` and `generated/dialogue/`

## Usage

1. Paste raw dialogue in the text area.
2. Click **Split into lines** (blank lines are ignored).
3. For each row: edit text, choose a voice, click **Generate**.
4. Generated files appear in **Generated files**; click **Play** / **Pause** to listen.
