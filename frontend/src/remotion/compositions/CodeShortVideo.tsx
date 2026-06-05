import type { FC } from "react";
import { AbsoluteFill } from "remotion";
import { buildTimeline, type VideoCompositionProps } from "@tutorial-generator/shared";
import { TimelineAudioTracks } from "@/remotion/components/TimelineAudioTracks";
import { TimelineSequences } from "@/remotion/components/TimelineSequences";
import { SceneRenderer } from "@/remotion/components/SceneRenderer";

/**
 * Root timeline for YouTube Shorts code explanations.
 * Props are driven by mock/AI storyboard data from the Next.js app.
 */
export const CodeShortVideo: FC<Record<string, unknown>> = (rawProps) => {
  const { format, source, style, scenes, metadata, audioTracks } =
    rawProps as unknown as VideoCompositionProps;

  const timeline = buildTimeline(scenes, {
    fps: format.fps,
    layoutMode: "preserve",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {audioTracks?.length ? <TimelineAudioTracks tracks={audioTracks} /> : null}
      <TimelineSequences
        timeline={timeline}
        renderScene={(seq) => (
          <SceneRenderer
            scene={seq.scene}
            source={source}
            style={style}
            metadata={metadata}
          />
        )}
      />
    </AbsoluteFill>
  );
};
