import type { AudioTrack, Scene } from "@tutorial-generator/shared";
import type { EditorLanguageId } from "@/lib/editor/constants";
import { getApiBaseUrl } from "@/lib/env";
import { ApiError } from "@/lib/api/errors";

export type StoryboardRequest = {
  code: string;
  language: EditorLanguageId;
};

export type StoryboardResponse = {
  scenes: Scene[];
  audioTracks?: AudioTrack[];
};

function parseErrorMessage(body: unknown): string {
  if (!body || typeof body !== "object") {
    return "Failed to generate storyboard.";
  }

  const record = body as Record<string, unknown>;

  if (typeof record.detail === "string") {
    return record.detail;
  }

  if (Array.isArray(record.code) && typeof record.code[0] === "string") {
    return record.code[0];
  }

  if (Array.isArray(record.language) && typeof record.language[0] === "string") {
    return record.language[0];
  }

  if (typeof record.non_field_errors === "object" && record.non_field_errors) {
    const errors = record.non_field_errors as string[];
    if (errors[0]) return errors[0];
  }

  return "Failed to generate storyboard.";
}

function isScene(value: unknown): value is Scene {
  if (!value || typeof value !== "object") return false;
  const s = value as Record<string, unknown>;
  return (
    typeof s.id === "string" &&
    typeof s.type === "string" &&
    typeof s.startFrame === "number" &&
    typeof s.durationInFrames === "number"
  );
}

export async function fetchStoryboard(
  request: StoryboardRequest,
  signal?: AbortSignal,
): Promise<StoryboardResponse> {
  const base = getApiBaseUrl().replace(/\/$/, "");
  const url = base ? `${base}/api/storyboard/` : "/api/storyboard/";

  let response: Response;

  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: request.code,
        language: request.language,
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

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(parseErrorMessage(body), response.status, body);
  }

  if (
    !body ||
    typeof body !== "object" ||
    !Array.isArray((body as StoryboardResponse).scenes)
  ) {
    throw new ApiError("Invalid storyboard response from server.", response.status, body);
  }

  const scenes = (body as StoryboardResponse).scenes;

  if (!scenes.every(isScene)) {
    throw new ApiError("Storyboard scenes are missing required fields.", response.status, body);
  }

  const audioTracks = (body as StoryboardResponse).audioTracks;
  if (
    audioTracks !== undefined &&
    (!Array.isArray(audioTracks) ||
      !audioTracks.every(
        (t) =>
          t &&
          typeof t === "object" &&
          typeof (t as AudioTrack).id === "string" &&
          typeof (t as AudioTrack).src === "string" &&
          typeof (t as AudioTrack).startFrame === "number" &&
          typeof (t as AudioTrack).durationInFrames === "number",
      ))
  ) {
    throw new ApiError("Invalid audioTracks in storyboard response.", response.status, body);
  }

  return {
    scenes,
    audioTracks: audioTracks ?? [],
  };
}
