import type { Scene } from "@tutorial-generator/shared";
import type { EditorLanguageId, EditorThemeId } from "@/lib/editor/constants";
import { getApiBaseUrl } from "@/lib/env";
import { ApiError } from "@/lib/api/errors";

export type RenderJobStatus =
  | "queued"
  | "rendering"
  | "completed"
  | "failed";

export type RenderJob = {
  id: string;
  status: RenderJobStatus;
  progress: number;
  stage: string;
  created_at: string;
  updated_at: string;
  output_url: string | null;
  error?: string | null;
  output_filename?: string;
  rendered_frames?: number | null;
  total_frames?: number | null;
};

export type CreateRenderJobRequest = {
  code: string;
  language: EditorLanguageId;
  title: string;
  scenes: Scene[];
  editor_theme?: EditorThemeId;
};

function apiUrl(path: string): string {
  const base = getApiBaseUrl().replace(/\/$/, "");
  return base ? `${base}${path}` : path;
}

function parseErrorMessage(body: unknown, fallback: string): string {
  if (!body || typeof body !== "object") return fallback;

  const record = body as Record<string, unknown>;

  if (typeof record.detail === "string") {
    return record.detail;
  }

  if (Array.isArray(record.scenes) && typeof record.scenes[0] === "string") {
    return record.scenes[0];
  }

  return fallback;
}

function isRenderJob(value: unknown): value is RenderJob {
  if (!value || typeof value !== "object") return false;
  const job = value as Record<string, unknown>;
  return (
    typeof job.id === "string" &&
    typeof job.status === "string" &&
    typeof job.progress === "number" &&
    typeof job.stage === "string"
  );
}

async function parseJsonResponse(response: Response): Promise<unknown> {
  return response.json().catch(() => null);
}

export async function createRenderJob(
  request: CreateRenderJobRequest,
  signal?: AbortSignal,
): Promise<RenderJob> {
  const url = apiUrl("/api/jobs/");

  let response: Response;

  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: request.code,
        language: request.language,
        title: request.title,
        scenes: request.scenes,
        editor_theme: request.editor_theme ?? "vs-dark",
      }),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ApiError(
      "Cannot reach the API. Is the Django server running on port 8000?",
    );
  }

  const body = await parseJsonResponse(response);

  if (!response.ok) {
    throw new ApiError(
      parseErrorMessage(body, "Failed to start video render."),
      response.status,
      body,
    );
  }

  if (!isRenderJob(body)) {
    throw new ApiError("Invalid render job response from server.", response.status, body);
  }

  return body;
}

export async function fetchRenderJob(
  jobId: string,
  signal?: AbortSignal,
): Promise<RenderJob> {
  const url = apiUrl(`/api/jobs/${jobId}/`);

  let response: Response;

  try {
    response = await fetch(url, { method: "GET", signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ApiError(
      "Cannot reach the API. Is the Django server running on port 8000?",
    );
  }

  const body = await parseJsonResponse(response);

  if (!response.ok) {
    throw new ApiError(
      parseErrorMessage(body, "Failed to fetch render status."),
      response.status,
      body,
    );
  }

  if (!isRenderJob(body)) {
    throw new ApiError("Invalid render job response from server.", response.status, body);
  }

  return body;
}

export function getRenderDownloadUrl(jobId: string): string {
  return apiUrl(`/api/jobs/${jobId}/download/`);
}

export function sanitizeDownloadFilename(title: string): string {
  const base =
    title
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 80) || "short";
  return `${base}.mp4`;
}

export function triggerRenderDownload(jobId: string, filename: string): void {
  const link = document.createElement("a");
  link.href = getRenderDownloadUrl(jobId);
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}
