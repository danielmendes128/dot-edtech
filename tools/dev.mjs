import { buildProject } from "./build.mjs";
import { startServer } from "./server.mjs";

const port = Number(process.env.PORT || 4173);
let stopWatching = async () => {};
let server = null;
let isCleaningUp = false;

async function cleanup(exitCode = 0) {
  if (isCleaningUp) {
    return;
  }

  isCleaningUp = true;

  try {
    await stopWatching();
    await new Promise((resolve) => {
      if (!server) {
        resolve();
        return;
      }

      server.close(() => resolve());
    });
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    process.exit(exitCode);
  }
}

try {
  stopWatching = await buildProject({ watch: true });
  server = startServer({ port, liveReload: true });

  process.on("SIGINT", () => {
    cleanup(0);
  });

  process.on("SIGTERM", () => {
    cleanup(0);
  });
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
