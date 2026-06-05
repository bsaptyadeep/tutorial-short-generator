import type { ReactNode } from "react";
import { Sequence } from "remotion";
import type { RemotionTimelineSequence, TimelineResult } from "@tutorial-generator/shared";

export type TimelineSequencesProps = {
  timeline: Pick<TimelineResult, "sequences">;
  renderScene: (sequence: RemotionTimelineSequence) => ReactNode;
};

/**
 * Maps timeline engine output to Remotion `<Sequence />` components.
 */
export function TimelineSequences({
  timeline,
  renderScene,
}: TimelineSequencesProps) {
  return (
    <>
      {timeline.sequences.map((seq) => (
        <Sequence
          key={seq.key}
          from={seq.from}
          durationInFrames={seq.durationInFrames}
          name={seq.name}
        >
          {renderScene(seq)}
        </Sequence>
      ))}
    </>
  );
}
