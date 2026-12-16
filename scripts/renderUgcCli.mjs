import path from "path";
import fs from "fs";
import http from "http";
import os from "os";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

let cachedBundleLocation = null;

function newestMtime(dir) {
  let newest = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    newest = Math.max(newest, entry.isDirectory() ? newestMtime(full) : fs.statSync(full).mtimeMs);
  }
  return newest;
}

async function getOrBuildBundle() {
  const entryPoint = path.join(process.cwd(), "src/remotion/index.ts");
  const publicDir = path.join(process.cwd(), "public");
  const stampPath = path.join(os.tmpdir(), "autougc-remotion-bundle.json");
  const entryMtime = newestMtime(path.join(process.cwd(), "src/remotion"));
  if (!cachedBundleLocation && fs.existsSync(stampPath)) {
    try {
      const saved = JSON.parse(fs.readFileSync(stampPath, "utf8"));
      if (saved.location && saved.entryMtime === entryMtime && fs.existsSync(saved.location)) {
        cachedBundleLocation = saved.location;
      }
    } catch {
      cachedBundleLocation = null;
    }
  }
  if (cachedBundleLocation && fs.existsSync(cachedBundleLocation)) {
    return cachedBundleLocation;
  }
  const bundleLocation = await bundle({
    entryPoint,
    publicDir,
    webpackOverride: (config) => config,
  });
  cachedBundleLocation = bundleLocation;
  fs.writeFileSync(stampPath, JSON.stringify({ location: bundleLocation, entryMtime }));
  return bundleLocation;
}

function serveLocalMp4(filePath) {
  const server = http.createServer((req, res) => {
    const size = fs.statSync(filePath).size;
    const match = typeof req.headers.range === "string" ? /bytes=(\d*)-(\d*)/.exec(req.headers.range) : null;
    if (match) {
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Number(match[2]) : size - 1;
      if (start >= size || end < start) {
        res.writeHead(416, { "Content-Range": `bytes */${size}` });
        res.end();
        return;
      }
      res.writeHead(206, {
        "Content-Type": "video/mp4",
        "Content-Range": `bytes ${start}-${end}/${size}`,
        "Accept-Ranges": "bytes",
        "Content-Length": end - start + 1,
      });
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, {
      "Content-Type": "video/mp4",
      "Content-Length": size,
      "Accept-Ranges": "bytes",
    });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise((resolve, reject) => {
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        reject(new Error("The source clip could not be served to the renderer."));
        return;
      }
      resolve({
        url: `http://127.0.0.1:${address.port}/source.mp4`,
        close: () => new Promise((done) => server.close(() => done())),
      });
    });
  });
}

async function main() {
  const payloadArg = process.argv[2];
  if (!payloadArg) {
    console.error(JSON.stringify({ error: "Missing JSON payload argument" }));
    process.exit(1);
  }

  let payload;
  try {
    const raw = payloadArg.startsWith("{") ? payloadArg : fs.readFileSync(payloadArg, "utf8");
    payload = JSON.parse(raw);
  } catch {
    console.error(JSON.stringify({ error: "Invalid JSON payload" }));
    process.exit(1);
  }

  const { videoId, inputProps, framesToRender = 90, compositionId = "UgcAd" } = payload;
  const outputDir = path.join(process.cwd(), "public/renders");
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputPath = path.join(outputDir, `${videoId}.mp4`);

  let closeSource = async () => {};
  let reactionProps = inputProps;
  if (
    compositionId === "ReactionOverlay" &&
    typeof inputProps?.videoUrl === "string" &&
    fs.existsSync(inputProps.videoUrl)
  ) {
    const served = await serveLocalMp4(inputProps.videoUrl);
    reactionProps = { ...inputProps, videoUrl: served.url };
    closeSource = served.close;
  }

  const resolvedProps =
    compositionId === "UgcAd"
      ? {
          ...inputProps,
          productImageUrl: inputProps.productImageUrl?.startsWith("http")
            ? inputProps.productImageUrl
            : `http://localhost:3000${inputProps.productImageUrl?.startsWith("/") ? "" : "/"}${inputProps.productImageUrl || "images/creator-glasses.jpg"}`,
          videoUrl: inputProps.videoUrl
            ? inputProps.videoUrl.startsWith("http")
              ? inputProps.videoUrl
              : `http://localhost:3000${inputProps.videoUrl.startsWith("/") ? "" : "/"}${inputProps.videoUrl}`
            : undefined,
        }
      : reactionProps;

  try {
    const bundleLocation = await getOrBuildBundle();

    const composition = await selectComposition({
      serveUrl: bundleLocation,
      id: compositionId,
      inputProps: resolvedProps,
      port: 8421,
      timeoutInMilliseconds: 60000,
    });

    const duration = Math.min(composition.durationInFrames, framesToRender);
    const width = compositionId === "ReactionOverlay" && payload.width ? payload.width : composition.width;
    const height = compositionId === "ReactionOverlay" && payload.height ? payload.height : composition.height;

    await renderMedia({
      composition: {
        ...composition,
        durationInFrames: duration,
        width,
        height,
      },
      serveUrl: bundleLocation,
      port: 8421,
      codec: "h264",
      outputLocation: outputPath,
      inputProps: resolvedProps,
      concurrency: 1,
      timeoutInMilliseconds: 120000,
      logLevel: "warn",
    });

    console.log(
      JSON.stringify({
        success: true,
        outputPath,
        publicUrl: `/renders/${videoId}.mp4`,
        durationSeconds: Number((duration / 30).toFixed(1)),
      })
    );
  } finally {
    await closeSource();
  }
}

main().catch((err) => {
  console.error(JSON.stringify({ error: err.message || String(err) }));
  process.exit(1);
});
