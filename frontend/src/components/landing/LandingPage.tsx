"use client";

import { useCallback, useState } from "react";
import { DEFAULT_TITLE } from "@/lib/constants";
import { useEditorState } from "@/hooks/useEditorState";
import { useStoryboardGeneration } from "@/hooks/useStoryboardGeneration";
import { useVideoRender } from "@/hooks/useVideoRender";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { EditorPanel } from "@/components/landing/EditorPanel";
import { PreviewPanel } from "@/components/landing/PreviewPanel";
import { GenerateVideoButton } from "@/components/landing/GenerateVideoButton";
import { DownloadVideoButton } from "@/components/landing/DownloadVideoButton";

export function LandingPage() {
  const {
    code,
    language,
    theme,
    setCode,
    setTheme,
    handleLanguageChange,
  } = useEditorState();

  const [title, setTitle] = useState(DEFAULT_TITLE);

  const {
    scenes,
    audioTracks,
    status,
    error,
    isLoading,
    generate,
    retry,
  } = useStoryboardGeneration();

  const {
    status: renderStatus,
    progress: renderProgress,
    stage: renderStage,
    error: renderError,
    isRendering,
    download: downloadVideo,
    retry: retryDownload,
    reset: resetRender,
  } = useVideoRender();

  const hasGenerated = status === "success";

  const handleGenerate = useCallback(() => {
    resetRender();
    void generate(code, language);
  }, [code, language, generate, resetRender]);

  const handleRetry = useCallback(() => {
    void retry();
  }, [retry]);

  const canGenerate =
    code.trim().length > 0 && title.trim().length > 0 && !isLoading;

  const canDownload =
    hasGenerated &&
    scenes.length > 0 &&
    code.trim().length > 0 &&
    title.trim().length > 0 &&
    !isLoading &&
    !isRendering;

  const handleDownload = useCallback(() => {
    void downloadVideo(code, language, title, scenes, theme);
  }, [code, language, title, scenes, theme, downloadVideo]);

  const handleDownloadRetry = useCallback(() => {
    void retryDownload();
  }, [retryDownload]);

  const downloadButtonProps = {
    onClick: handleDownload,
    onRetry: renderError ? handleDownloadRetry : undefined,
    disabled: !canDownload && renderStatus !== "completed",
    isRendering,
    progress: renderProgress,
    stage: renderStage,
    isCompleted: renderStatus === "completed",
    error: renderError,
  };

  return (
    <div className="flex min-h-full flex-col bg-zinc-950 text-zinc-100">
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(139,92,246,0.12),transparent)]"
        aria-hidden
      />

      <LandingHeader />

      <main className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        <div className="mb-5 lg:mb-6">
          <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            Turn code into YouTube Shorts
          </h1>
          <p className="mt-1 max-w-lg text-sm text-zinc-500">
            Paste a snippet, generate a storyboard, preview on device, export MP4.
          </p>
        </div>

        <div className="grid flex-1 gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-6 lg:items-start">
          <EditorPanel
            code={code}
            language={language}
            theme={theme}
            title={title}
            onCodeChange={setCode}
            onLanguageChange={handleLanguageChange}
            onThemeChange={setTheme}
            onTitleChange={setTitle}
            className="min-h-[480px] lg:min-h-[calc(100vh-12rem)]"
          />
          <PreviewPanel
            code={code}
            language={language}
            theme={theme}
            title={title}
            scenes={scenes}
            audioTracks={audioTracks}
            isLoading={isLoading}
            error={error}
            onRetry={handleRetry}
            hasGenerated={hasGenerated}
          />
        </div>
      </main>

      <GenerateVideoButton
        onClick={handleGenerate}
        onRetry={error ? handleRetry : undefined}
        disabled={!canGenerate && !error}
        isLoading={isLoading}
        error={error}
        actions={<DownloadVideoButton {...downloadButtonProps} />}
      />
    </div>
  );
}
