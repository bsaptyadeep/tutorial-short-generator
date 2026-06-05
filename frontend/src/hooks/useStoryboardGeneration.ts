"use client";

import { useCallback, useRef, useState } from "react";
import type { AudioTrack, Scene } from "@tutorial-generator/shared";
import type { EditorLanguageId } from "@/lib/editor/constants";
import { fetchStoryboard } from "@/lib/api/storyboard";
import { getErrorMessage } from "@/lib/api/errors";

export type StoryboardGenerationStatus = "idle" | "loading" | "success" | "error";

type LastRequest = {
  code: string;
  language: EditorLanguageId;
};

export function useStoryboardGeneration() {
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [audioTracks, setAudioTracks] = useState<AudioTrack[]>([]);
  const [status, setStatus] = useState<StoryboardGenerationStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const lastRequestRef = useRef<LastRequest | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const generate = useCallback(async (code: string, language: EditorLanguageId) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    lastRequestRef.current = { code, language };
    setStatus("loading");
    setError(null);

    try {
      const { scenes: nextScenes, audioTracks: nextAudio } = await fetchStoryboard(
        { code, language },
        controller.signal,
      );

      if (controller.signal.aborted) return;

      setScenes(nextScenes);
      setAudioTracks(nextAudio ?? []);
      setStatus("success");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setError(getErrorMessage(err));
      setStatus("error");
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  }, []);

  const retry = useCallback(() => {
    const last = lastRequestRef.current;
    if (!last) return;
    return generate(last.code, last.language);
  }, [generate]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setScenes([]);
    setAudioTracks([]);
    setStatus("idle");
    setError(null);
    lastRequestRef.current = null;
  }, []);

  return {
    scenes,
    audioTracks,
    status,
    error,
    isLoading: status === "loading",
    generate,
    retry,
    reset,
  };
}
