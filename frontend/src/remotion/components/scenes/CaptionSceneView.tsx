import type { CaptionScene, VideoStyle } from "@tutorial-generator/shared";
import { TikTokStyleCaptions } from "@/remotion/components/captions";
import { ShortsFrame } from "@/remotion/components/ShortsFrame";

type CaptionSceneViewProps = {
  scene: CaptionScene;
  style: VideoStyle;
};

export function CaptionSceneView({ scene, style }: CaptionSceneViewProps) {
  const variant =
    scene.position === "top"
      ? "center"
      : scene.position === "center"
        ? "center"
        : "lower";

  return (
    <ShortsFrame style={style}>
      <TikTokStyleCaptions
        text={scene.text}
        accentColor={style.accentColor ?? "#fef08a"}
        variant={variant}
        maxWidthPercent={scene.maxWidthPercent ?? 88}
      />
    </ShortsFrame>
  );
}
