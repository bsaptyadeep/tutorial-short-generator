"use client";

import { useCallback, useRef, useState } from "react";
import type { Scene } from "@tutorial-generator/shared";
import type { EditorLanguageId, EditorThemeId } from "@/lib/editor/constants";
import {
  createRenderJob,
  fetchRenderJob,
  sanitizeDownloadFilename,
  triggerRenderDownload,
  type RenderJob,
} from "@/lib/api/render";
import { getErrorMessage } from "@/lib/api/errors";

export type VideoRenderStatus = "idle" | "rendering" | "completed" | "error";

const POLL_INTERVAL_MS = 1500;
const TERMINAL_STATUSES = new Set(["completed", "failed"]);

type LastRequest = {
  code: string;
  language: EditorLanguageId;
  title: string;
  scenes: Scene[];
  theme: EditorThemeId;
};

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });
}

async function pollUntilDone(
  jobId: string,
  signal: AbortSignal,
  onUpdate: (job: RenderJob) => void,
): Promise<RenderJob> {
  for (;;) {
    const job = await fetchRenderJob(jobId, signal);
    onUpdate(job);

    if (TERMINAL_STATUSES.has(job.status)) {
      return job;
    }

    await sleep(POLL_INTERVAL_MS, signal);
  }
}

export function useVideoRender() {
  const [status, setStatus] = useState<VideoRenderStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [outputFilename, setOutputFilename] = useState("short.mp4");

  const lastRequestRef = useRef<LastRequest | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const download = useCallback(
    async (
      code: string,
      language: EditorLanguageId,
      title: string,
      scenes: Scene[],
      theme: EditorThemeId,
    ) => {
      if (jobId && status === "completed") {
        triggerRenderDownload(jobId, outputFilename);
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      lastRequestRef.current = { code, language, title, scenes, theme };
      setStatus("rendering");
      setError(null);
      setProgress(0);
      setStage("queued");

      const filename = sanitizeDownloadFilename(title);
      setOutputFilename(filename);

      try {
        const created = await createRenderJob(
          { code, language, title, scenes, editor_theme: theme },
          controller.signal,
        );

        if (controller.signal.aborted) return;

        setJobId(created.id);

        const finalJob = await pollUntilDone(
          created.id,
          controller.signal,
          (job) => {
            setProgress(job.progress);
            setStage(job.stage);
          },
        );

        if (controller.signal.aborted) return;

        if (finalJob.status === "failed") {
          throw new Error(finalJob.error ?? "Video render failed.");
        }

        const downloadName = finalJob.output_filename ?? filename;
        setOutputFilename(downloadName);
        setStatus("completed");
        setProgress(1);
        setStage("completed");
        triggerRenderDownload(finalJob.id, downloadName);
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
    },
    [jobId, outputFilename, status],
  );

  const retry = useCallback(() => {
    const last = lastRequestRef.current;
    if (!last) return;
    setJobId(null);
    setStatus("idle");
    return download(
      last.code,
      last.language,
      last.title,
      last.scenes,
      last.theme,
    );
  }, [download]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStatus("idle");
    setProgress(0);
    setStage("");
    setError(null);
    setJobId(null);
    setOutputFilename("short.mp4");
    lastRequestRef.current = null;
  }, []);

  return {
    status,
    progress,
    stage,
    error,
    jobId,
    isRendering: status === "rendering",
    download,
    retry,
    reset,
  };
}
