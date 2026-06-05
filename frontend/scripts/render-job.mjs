/**
 * Headless Remotion render worker (invoked by Django).
 *
 * Usage: node scripts/render-job.mjs --job-dir=/path/to/job
 *
 * Reads:  job-dir/project.json
 * Writes: job-dir/output.mp4, job-dir/progress.json
 */

import { spawn } from "node:child_process";
import {
  readFileSync,
  writeFileSync,
  existsSync,
  renameSync,
  unlinkSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { webpackOverride } from "../remotion-webpack-override.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const FRONTEND_ROOT = join(__dirname, "..");
const COMPOSITION_ID = "CodeShort";

function parseArgs(argv) {
  let jobDir = null;
  for (const arg of argv) {
    if (arg.startsWith("--job-dir=")) jobDir = arg.slice("--job-dir=".length);
    else if (arg === "--job-dir") jobDir = argv[argv.indexOf(arg) + 1];
  }
  if (!jobDir) {
    console.error("Missing --job-dir");
    process.exit(1);
  }
  return jobDir;
}

function writeProgress(jobDir, data) {
  const payload = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  writeFileSync(
    join(jobDir, "progress.json"),
    JSON.stringify(payload, null, 0),
    "utf8",
  );
}

function loadProject(jobDir) {
  const raw = readFileSync(join(jobDir, "project.json"), "utf8");
  const project = JSON.parse(raw);
  if (project.format && project.source && project.scenes) {
    const audioTracks = (project.audioTracks ?? []).map((track) => {
      let src = track.src;
      if (
        src &&
        !src.includes("://") &&
        !/^[A-Za-z]:[\\/]/.test(src) &&
        !src.startsWith("/")
      ) {
        src = join(jobDir, src);
      }
      return { ...track, src };
    });

    return {
      format: project.format,
      source: project.source,
      style: project.style,
      scenes: project.scenes,
      metadata: project.metadata,
      audioTracks,
    };
  }
  throw new Error("Invalid project.json shape");
}

function runFfmpegFastStart(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    const args = [
      "-y",
      "-i",
      inputPath,
      "-c",
      "copy",
      "-movflags",
      "+faststart",
      outputPath,
    ];
    const proc = spawn("ffmpeg", args, { stdio: ["ignore", "pipe", "pipe"] });
    let stderr = "";
    proc.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    proc.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited ${code}: ${stderr.slice(-500)}`));
    });
    proc.on("error", (err) => {
      if (err.code === "ENOENT") {
        reject(new Error("ffmpeg not found on PATH"));
      } else {
        reject(err);
      }
    });
  });
}

async function main() {
  const jobDir = parseArgs(process.argv.slice(2));
  const inputProps = loadProject(jobDir);
  const outputPath = join(jobDir, "output.mp4");
  const tempPath = join(jobDir, "output.tmp.mp4");

  try {
    writeProgress(jobDir, { progress: 0, stage: "bundling" });

    const bundleLocation = await bundle({
      entryPoint: join(FRONTEND_ROOT, "src", "remotion", "entry.tsx"),
      rootDir: FRONTEND_ROOT,
      webpackOverride,
      onProgress: (p) => {
        writeProgress(jobDir, {
          progress: Math.min(0.08, p * 0.08),
          stage: "bundling",
        });
      },
    });

    writeProgress(jobDir, { progress: 0.1, stage: "preparing" });

    const composition = await selectComposition({
      serveUrl: bundleLocation,
      id: COMPOSITION_ID,
      inputProps,
    });

    const totalFrames = composition.durationInFrames;

    await renderMedia({
      composition,
      serveUrl: bundleLocation,
      codec: "h264",
      outputLocation: tempPath,
      inputProps,
      onProgress: ({ progress }) => {
        writeProgress(jobDir, {
          progress: 0.1 + progress * 0.8,
          stage: "rendering",
          renderedFrames: Math.round(progress * totalFrames),
          totalFrames,
        });
      },
    });

    writeProgress(jobDir, { progress: 0.92, stage: "encoding" });

    try {
      await runFfmpegFastStart(tempPath, outputPath);
      if (existsSync(tempPath)) {
        try {
          unlinkSync(tempPath);
        } catch {
          /* ignore */
        }
      }
    } catch (ffmpegErr) {
      console.warn("ffmpeg faststart skipped:", ffmpegErr.message);
      if (existsSync(tempPath)) {
        renameSync(tempPath, outputPath);
      }
    }

    writeProgress(jobDir, {
      progress: 1,
      stage: "completed",
      renderedFrames: totalFrames,
      totalFrames,
    });

    console.log("Render complete:", outputPath);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    writeProgress(jobDir, {
      progress: 0,
      stage: "failed",
      error: message,
    });
    console.error(message);
    process.exit(1);
  }
}

main();
