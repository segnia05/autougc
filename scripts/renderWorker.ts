import fs from "fs";
import os from "os";
import path from "path";
import { failStaleRenderJobs, pumpRenderQueue } from "../src/lib/video/renderQueue";

const lockPath = path.join(os.tmpdir(), "autougc-render-worker.json");
fs.writeFileSync(lockPath, JSON.stringify({ pid: process.pid }));

async function main() {
  await failStaleRenderJobs();
  let idle = 0;
  while (idle < 15) {
    const worked = await pumpRenderQueue();
    if (worked) {
      idle = 0;
      continue;
    }
    idle += 1;
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Render worker failed.");
    process.exitCode = 1;
  })
  .finally(() => {
    fs.rmSync(lockPath, { force: true });
  });
