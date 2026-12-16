import path from "path";
import os from "os";
import fs from "fs";
import { spawn } from "child_process";
import { UgcAdCompositionProps } from "@/remotion/types";
import type { ReactionCompositionProps } from "@/remotion/compositions/ReactionComposition";

export interface RenderResult {
  outputPath: string;
  publicUrl: string;
  durationSeconds: number;
}

export async function renderUgcVideo(
  videoId: string,
  inputProps: UgcAdCompositionProps,
  options?: { durationInFrames?: number; compositionId?: string; width?: number; height?: number }
): Promise<RenderResult> {
  const outputDir = path.join(process.cwd(), "public/renders");
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputPath = path.join(outputDir, `${videoId}.mp4`);
  const framesToRender = options?.durationInFrames || 90; // ~3 seconds for SaaS responsiveness

  const scriptPath = path.join(process.cwd(), "scripts/renderUgcCli.mjs");
  const payload = JSON.stringify({
    videoId,
    inputProps,
    framesToRender,
    compositionId: options?.compositionId ?? "UgcAd",
    width: options?.width,
    height: options?.height,
  });
  const payloadPath = path.join(os.tmpdir(), `autougc-render-${videoId}.json`);
  await fs.promises.writeFile(payloadPath, payload);

  return new Promise((resolve, reject) => {
    const finish = () => {
      void fs.promises.unlink(payloadPath).catch(() => undefined);
    };
    const child = spawn("node", [scriptPath, payloadPath], {
      cwd: process.cwd(),
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (data) => {
      stdout += data.toString();
    });

    child.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    child.on("close", (code) => {
      finish();
      if (code === 0 && fs.existsSync(outputPath)) {
        try {
          const lines = stdout.trim().split("\n");
          const lastLine = lines[lines.length - 1];
          if (lastLine) {
            const result = JSON.parse(lastLine);
            if (result.success) {
              resolve({
                outputPath: result.outputPath,
                publicUrl: result.publicUrl,
                durationSeconds: result.durationSeconds,
              });
              return;
            }
          }
        } catch {
          resolve({
            outputPath,
            publicUrl: `/renders/${videoId}.mp4`,
            durationSeconds: Number((framesToRender / 30).toFixed(1)),
          });
          return;
        }
      }

      reject(
        new Error(
          `Render process exited with code ${code}: ${publicRenderError(stderr || stdout || "Unknown error")}`
        )
      );
    });

    child.on("error", (err) => {
      finish();
      reject(err);
    });
  });
}

function publicRenderError(text: string): string {
  return text.replace(/https?:\/\/\S+/g, "[storage-url]").slice(0, 500);
}

export async function renderReactionVideo(
  videoId: string,
  inputProps: ReactionCompositionProps,
  options: { durationInFrames: number; width: number; height: number },
): Promise<RenderResult> {
  return renderUgcVideo(videoId, inputProps as unknown as UgcAdCompositionProps, {
    durationInFrames: options.durationInFrames,
    compositionId: "ReactionOverlay",
    width: options.width,
    height: options.height,
  });
}
