import { Audio, Sequence } from "remotion";
import type { AudioTrack } from "@tutorial-generator/shared";

type TimelineAudioTracksProps = {
  tracks: AudioTrack[];
};

/**
 * Voiceover sequences aligned to storyboard scene start frames.
 */
export function TimelineAudioTracks({ tracks }: TimelineAudioTracksProps) {
  if (!tracks.length) {
    return null;
  }

  return (
    <>
      {tracks.map((track) => (
        <Sequence
          key={track.id}
          from={track.startFrame}
          durationInFrames={track.durationInFrames}
          name={`audio-${track.sceneId}`}
        >
          <Audio src={track.src} volume={1} />
        </Sequence>
      ))}
    </>
  );
}
