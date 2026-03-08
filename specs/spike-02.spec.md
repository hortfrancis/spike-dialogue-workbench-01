# `spike-dialogue-workbench-01` — Cursor spec

## Goal

Build a **local full-stack dialogue workbench spike** that lets a user:

* paste in dialogue text
* split it into separate lines
* assign a voice to each line
* generate speech audio for a selected line
* save generated files into the local project folder
* show generated files in the UI
* click a file to play/pause it

This spike should **reuse/adapt ideas from** the existing local repo at:

```text
../spike-elevenlabs-dialogue-generator-01/
```

That earlier repo should be treated as a **reference implementation** for the backend dialogue-generation flow, but **must not be modified**.

---

## Starting point

Start from a **brand new empty repo/folder** called:

```text
spike-dialogue-workbench-01
```

This new repo should be a **standalone local app** with:

* a React/Vite/TypeScript frontend
* a small local Node/TypeScript backend

The new repo should run independently and should not depend on the old repo being started as a separate process.

However, the implementation should **borrow/adapt** useful backend ideas from:

```text
../spike-elevenlabs-dialogue-generator-01/
```

especially for:

* ElevenLabs API calling
* voice label resolution via `voices.json`
* file naming
* local file output
* request validation
* error handling patterns

---

## Scope

### In scope

Build a local workbench that supports:

* entering/pasting raw dialogue text
* splitting raw text into separate editable lines
* assigning a voice label to each line
* generating one dialogue line at a time
* saving generated files locally
* listing generated files in the UI
* simple play/pause of generated files in the UI

### Out of scope

Do **not** implement:

* timeline UI
* batch section generation
* XML tagging editor
* ambience generation
* looping background audio
* Strudel
* auth
* cloud deployment
* drag and drop
* multi-project management
* polished styling
* advanced audio transport
* waveform rendering

Keep it small and functional.

---

## Product behavior

The user workflow should be:

1. run the app locally
2. see a text area for raw dialogue input
3. paste in a chunk of dialogue text
4. click **Split into lines**
5. see a list of editable dialogue rows
6. for each row:

   * edit the text
   * choose a voice from a dropdown
   * click **Generate**
7. the app sends that single line to the local backend
8. backend resolves the voice label via `voices.json`
9. backend calls ElevenLabs
10. backend saves the audio file into the local project directory
11. frontend refreshes and shows the generated file
12. user clicks the file to play/pause it

---

## Tech stack

### Frontend

* Vite
* React
* TypeScript
* simple CSS or minimal styling only

### Backend

* Node.js
* TypeScript
* Express or Fastify
* dotenv
* Zod

### Audio playback

* simple browser audio playback only
* use `HTMLAudioElement`
* no advanced Web Audio work needed yet

---

## Project structure

Use a lightweight workspace-style structure:

```text
spike-dialogue-workbench-01/
  package.json
  apps/
    web/
    api/
  packages/
    shared/
  projects/
    demo-project/
      voices.json
      generated/
        dialogue/
  README.md
```

### Notes

* `apps/web` = frontend
* `apps/api` = local backend
* `packages/shared` = shared types/schemas if useful
* `projects/demo-project` = local project data and generated files

Do not introduce heavy monorepo tooling unless needed. Keep it simple.

---

## Local project conventions

Generated files must be stored under:

```text
projects/<projectId>/generated/dialogue/<sectionId>/
```

For this spike, use a fixed default project and section if needed.

Example:

```text
projects/demo-project/generated/dialogue/default-section/001-doctor.mp3
```

It is acceptable for this spike to default to:

* `projectId = "demo-project"`
* `sectionId = "default-section"`

rather than building full project/section management UI.

---

## Voice mapping

The backend should use a local JSON mapping file:

```text
projects/demo-project/voices.json
```

Example:

```json
{
  "doctor": {
    "voiceId": "JBFqnCBsd6RMkjVDRZzb",
    "displayName": "Doctor"
  },
  "naz": {
    "voiceId": "EXAVITQu4vr4xnSDxMaL",
    "displayName": "Naz"
  }
}
```

The frontend should load available voices from the backend and show them in a dropdown.

The user should choose a human-friendly voice label, not a raw ElevenLabs ID.

---

## Frontend requirements

Build a simple UI with these pieces:

### 1. Raw input panel

* large textarea
* label like `Raw dialogue input`
* button: `Split into lines`

### 2. Dialogue lines panel

After splitting, show one row per line.

Each row should include:

* line number
* editable text input or textarea
* voice dropdown
* generate button
* generation status
* generated filename/path if available

Rules:

* ignore blank lines when splitting
* each non-empty line becomes one row
* rows should be editable after splitting

### 3. Generated files panel

Show generated files returned by backend.

Each file row should include:

* filename
* voice label
* original text snippet
* play/pause button

Use simple browser audio playback.

Only one audio file needs to play at a time.

---

## Backend requirements

The new backend should include the core behavior from the previous spike, but inside this repo.

### Required endpoints

#### `GET /health`

Returns:

```json
{ "ok": true }
```

#### `GET /voices`

Returns available voices from:

```text
projects/demo-project/voices.json
```

Response example:

```json
{
  "voices": [
    { "label": "doctor", "displayName": "Doctor" },
    { "label": "naz", "displayName": "Naz" }
  ]
}
```

#### `POST /generate-dialogue-line`

Request body:

```json
{
  "projectId": "demo-project",
  "sectionId": "default-section",
  "voice": "doctor",
  "text": "[thoughtful] I thought there might something like this going on..."
}
```

Behavior:

* validate request
* resolve voice label from `voices.json`
* call ElevenLabs
* save returned file to local disk
* return metadata JSON

Success response example:

```json
{
  "projectId": "demo-project",
  "sectionId": "default-section",
  "voice": "doctor",
  "filename": "001-doctor.mp3",
  "relativePath": "generated/dialogue/default-section/001-doctor.mp3",
  "text": "[thoughtful] I thought there might something like this going on..."
}
```

#### `GET /generated-files`

Accept query params:

* `projectId`
* `sectionId`

Returns generated files for the current section.

Example response:

```json
{
  "files": [
    {
      "filename": "001-doctor.mp3",
      "relativePath": "generated/dialogue/default-section/001-doctor.mp3"
    }
  ]
}
```

#### `GET /audio/*`

Serve generated audio files statically so the frontend can play them.

---

## Validation rules

Use Zod for backend validation.

Validate:

* `projectId`
* `sectionId`
* `voice`
* `text`

Use simple slug-safe validation for `projectId` and `sectionId` to avoid path traversal.

---

## File naming

Generated files should use deterministic incrementing numbering within a section:

```text
001-doctor.mp3
002-naz.mp3
003-doctor.mp3
```

Do not overwrite existing files automatically in this spike.

---

## Reuse from previous spike

Inspect the repo at:

```text
../spike-elevenlabs-dialogue-generator-01/
```

Reuse or adapt relevant ideas/code for:

* ElevenLabs service wrapper
* route validation
* voice resolution
* file storage
* error response format

But do **not** try to literally clone the old repo structure wholesale.

The new repo should be organized around this UI workflow.

---

## Frontend-backend interaction

Expected flow:

1. frontend loads
2. frontend calls `GET /voices`
3. user pastes text
4. frontend splits text into lines locally
5. user assigns voice per line
6. user clicks `Generate` on one row
7. frontend calls `POST /generate-dialogue-line`
8. frontend updates that row with status/result
9. frontend refreshes generated files list via `GET /generated-files`
10. user clicks play/pause on returned file

---

## State handling

Keep frontend state simple.

Suggested local state:

* raw input text
* split dialogue lines
* available voices
* generated files
* current playing file
* loading/error state per row

No need for Redux or heavy state libraries unless clearly helpful.

React state/hooks is fine.

---

## Suggested line data shape

A frontend dialogue row can look like:

```ts
type DialogueLineRow = {
  id: string;
  text: string;
  voice: string;
  status: 'idle' | 'generating' | 'success' | 'error';
  generatedFile?: {
    filename: string;
    relativePath: string;
  };
  errorMessage?: string;
};
```

---

## UI behavior details

### Split into lines

* split on newline
* trim whitespace
* discard empty lines
* create one row per line

### Generate button

* disabled if text is empty
* disabled if no voice selected
* disabled while generating

### Play/pause

* clicking play on a file starts playback
* clicking again pauses playback
* if another file is playing, stop/pause it first

---

## Error handling

### Backend

Return:

* `400` for invalid input or unknown voice
* `502` for ElevenLabs failures
* `500` for unexpected/local errors

### Frontend

Show simple inline errors:

* per row if generation fails
* global if voices/files fail to load

---

## Environment variables

Backend should use `.env` with:

```env
ELEVENLABS_API_KEY=your_key_here
PORT=3001
```

Frontend can assume backend is local.

You may hardcode dev URLs if needed for this spike, but keep them easy to change.

---

## Development experience

The repo should have easy dev scripts so the whole local app can be started conveniently.

Acceptable approaches:

* one command per app
* or one root command that starts both apps

Keep it simple.

---

## Definition of done

This spike is done when:

* repo installs cleanly
* frontend runs locally
* backend runs locally
* frontend loads voices from local `voices.json`
* user can paste dialogue text
* user can split it into separate lines
* user can choose a voice per line
* user can generate a single line
* backend saves the audio file locally
* frontend lists generated files
* user can play/pause generated files in the browser

---

## Recommended implementation order

1. scaffold repo structure
2. add backend copied/adapted from previous spike
3. add `GET /voices`
4. add `GET /generated-files`
5. add static file serving for generated audio
6. scaffold frontend UI
7. implement raw input and line splitting
8. load voices into dropdown
9. connect Generate button to backend
10. implement generated files list
11. implement play/pause
