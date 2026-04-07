import * as esbuild from "esbuild";
import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = resolve(__dirname, "..");

const buildTargets = [
  {
    entryPoints: ["scripts/app.js"],
    outfile: "dist/app.min.js",
    format: "iife",
    platform: "browser",
    target: ["es2019"],
  },
  {
    entryPoints: ["styles/app.css"],
    outfile: "dist/app.min.css",
    loader: {
      ".png": "file",
      ".svg": "file",
      ".jpg": "file",
      ".jpeg": "file",
      ".webp": "file",
    },
    target: ["chrome90", "firefox90", "safari14"],
  },
];

export async function buildProject({ watch = false } = {}) {
  await mkdir(resolve(rootDir, "dist"), { recursive: true });

  if (!watch) {
    await Promise.all(
      buildTargets.map((target) =>
        esbuild.build({
          absWorkingDir: rootDir,
          bundle: true,
          minify: true,
          sourcemap: false,
          logLevel: "info",
          ...target,
        })
      )
    );

    return async () => {};
  }

  const contexts = await Promise.all(
    buildTargets.map((target) =>
      esbuild.context({
        absWorkingDir: rootDir,
        bundle: true,
        minify: true,
        sourcemap: true,
        logLevel: "info",
        ...target,
      })
    )
  );

  await Promise.all(contexts.map((context) => context.watch()));

  return async () => {
    await Promise.all(contexts.map((context) => context.dispose()));
  };
}

const isDirectRun = process.argv[1] && resolve(process.argv[1]) === __filename;

if (isDirectRun) {
  const watch = process.argv.includes("--watch");

  buildProject({ watch }).catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
