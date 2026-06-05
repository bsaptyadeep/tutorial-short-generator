/** Target Short length (seconds) from editor code size — mirrors backend duration_planner.py */

export const MIN_DURATION_SECONDS = 18;
export const MAX_DURATION_SECONDS = 60;

export interface CodeMetrics {
  totalLines: number;
  nonEmptyLines: number;
  chars: number;
}

export function countCodeMetrics(code: string): CodeMetrics {
  const lines = code.split("\n");
  const nonEmpty = lines.filter((line) => line.trim().length > 0);
  return {
    totalLines: lines.length,
    nonEmptyLines: nonEmpty.length,
    chars: code.trim().length,
  };
}

export function computeTargetDurationSeconds(code: string): number {
  const { nonEmptyLines: loc, chars } = countCodeMetrics(code);

  const lineScore = Math.min(1, Math.max(0, (loc - 4) / 36));
  const charScore = Math.min(1, Math.max(0, (chars - 80) / 1200));
  const score = 0.65 * lineScore + 0.35 * charScore;

  const target =
    MIN_DURATION_SECONDS +
    Math.round(score * (MAX_DURATION_SECONDS - MIN_DURATION_SECONDS));

  return Math.max(MIN_DURATION_SECONDS, Math.min(MAX_DURATION_SECONDS, target));
}

export function recommendedMaxHighlights(code: string): number {
  const loc = countCodeMetrics(code).nonEmptyLines;
  if (loc <= 6) return 1;
  if (loc <= 12) return 2;
  if (loc <= 22) return 3;
  if (loc <= 35) return 4;
  return 5;
}
