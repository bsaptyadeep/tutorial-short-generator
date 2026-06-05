# Video render pipeline

Storyboard + code → Remotion (Node) → FFmpeg faststart → MP4 on disk.

## Prerequisites

- **Node.js** 18+ on `PATH` (or set `NODE_BINARY`)
- **FFmpeg** on `PATH` (optional; falls back to raw Remotion output if missing)
- **OpenAI API key** for storyboard + TTS narration (`OPENAI_API_KEY`)
- `npm install` in `frontend/` (includes `@remotion/bundler`, `@remotion/renderer`)

## Narration (TTS)

After storyboard generation, the backend synthesizes voiceover per scene (hook headline, explanation text, code-highlight narration) via OpenAI TTS. Clips are cached under `media/narration/` and muxed into the Remotion timeline as `audioTracks`.

- Preview: `GET /api/narration/{hash}.mp3` (proxied through Next as `/api/narration/...`)
- Render: TTS runs again before Remotion with files copied into `media/jobs/{id}/audio/`

Disable with `ENABLE_NARRATION_AUDIO=false`. Voice: `OPENAI_TTS_VOICE` (default `onyx`).

## API

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/jobs/` | Queue render (202) |
| `GET` | `/api/jobs/{id}/` | Status + progress |
| `GET` | `/api/jobs/{id}/download/` | MP4 download |

### Create job

```json
POST /api/jobs/
{
  "code": "print('hi')",
  "language": "python",
  "title": "My Short",
  "scenes": [ /* from POST /api/storyboard/ */ ]
}
```

Response (`202`):

```json
{
  "id": "uuid",
  "status": "queued",
  "progress": 0,
  "stage": "queued",
  "output_url": "http://127.0.0.1:8000/api/jobs/{id}/download/",
  ...
}
```

Poll `GET /api/jobs/{id}/` until `status` is `completed` or `failed`, then download.

## Async execution

- **Development** (no broker): background thread runs `node scripts/render-job.mjs`
- **Production**: set `CELERY_BROKER_URL` (e.g. Redis) and run a worker:

```bash
celery -A app worker -l info
```

## Configuration

See `.env.example`. Key settings:

- `API_PUBLIC_URL` — base URL for `output_url` in JSON
- `REMOTION_FRONTEND_ROOT` — path to `frontend/` (auto-detected)
- `RENDER_JOBS_ROOT` — defaults to `media/jobs/`

## Job layout

```
media/jobs/{uuid}/
  project.json    # VideoProject for Remotion
  status.json     # Django job state
  progress.json   # Node worker progress (polled)
  output.mp4      # Final video
```
