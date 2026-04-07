import { createReadStream, watch } from "node:fs";
import { access, readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".m4a": "audio/mp4",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".png": "image/png",
  ".svg": "image/svg+xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".wav": "audio/wav",
  ".webp": "image/webp",
};

const __filename = fileURLToPath(import.meta.url);
const rootDir = resolve(__filename, "..", "..");
const LIVE_RELOAD_ENDPOINT = "/__live_reload";

const LIVE_RELOAD_SNIPPET = `
<script>
(() => {
  if (!window.EventSource) {
    return;
  }

  const liveReload = new EventSource("${LIVE_RELOAD_ENDPOINT}");
  let isReloading = false;

  liveReload.addEventListener("reload", () => {
    if (isReloading) {
      return;
    }

    isReloading = true;
    window.location.reload();
  });
})();
</script>
`;

function getContentType(filePath) {
  return MIME_TYPES[extname(filePath).toLowerCase()] || "application/octet-stream";
}

function resolveRequestPath(urlPath) {
  const requestedPath = urlPath === "/" ? "/index.html" : urlPath;
  const normalizedPath = normalize(requestedPath).replace(/^(\.\.[/\\])+/, "");
  return join(rootDir, normalizedPath);
}

function injectLiveReload(htmlContent) {
  if (htmlContent.includes(LIVE_RELOAD_SNIPPET.trim())) {
    return htmlContent;
  }

  if (htmlContent.includes("</body>")) {
    return htmlContent.replace("</body>", `${LIVE_RELOAD_SNIPPET}</body>`);
  }

  return `${htmlContent}${LIVE_RELOAD_SNIPPET}`;
}

function normalizeWatchedPath(fileName = "") {
  return String(fileName).replace(/\\/g, "/");
}

function shouldTriggerLiveReload(fileName = "") {
  const normalizedPath = normalizeWatchedPath(fileName);

  if (!normalizedPath) {
    return false;
  }

  if (
    normalizedPath.startsWith(".git/") ||
    normalizedPath.startsWith("node_modules/")
  ) {
    return false;
  }

  return (
    normalizedPath === "index.html" ||
    normalizedPath.startsWith("assets/") ||
    normalizedPath.startsWith("scripts/") ||
    normalizedPath.startsWith("styles/") ||
    normalizedPath.startsWith("dist/")
  );
}

function createLiveReloadManager() {
  const clients = new Set();
  let debounceTimer = null;

  const watcher = watch(rootDir, { recursive: true }, (_, fileName) => {
    if (!shouldTriggerLiveReload(fileName)) {
      return;
    }

    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      for (const client of clients) {
        client.write("event: reload\n");
        client.write(`data: ${Date.now()}\n\n`);
      }
    }, 120);
  });

  return {
    addClient(request, response) {
      response.writeHead(200, {
        "Cache-Control": "no-store",
        Connection: "keep-alive",
        "Content-Type": "text/event-stream; charset=utf-8",
      });

      response.write(": connected\n\n");
      clients.add(response);

      request.on("close", () => {
        clients.delete(response);
        response.end();
      });
    },
    close() {
      clearTimeout(debounceTimer);
      watcher.close();

      for (const client of clients) {
        client.end();
      }

      clients.clear();
    },
  };
}

function parseRangeHeader(rangeHeader, fileSize) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader || "");

  if (!match) {
    return null;
  }

  const [, startValue, endValue] = match;

  if (!startValue && !endValue) {
    return null;
  }

  if (!startValue) {
    const suffixLength = Number(endValue);

    if (!Number.isFinite(suffixLength) || suffixLength <= 0) {
      return null;
    }

    return {
      start: Math.max(fileSize - suffixLength, 0),
      end: fileSize - 1,
    };
  }

  const start = Number(startValue);
  const end = endValue ? Number(endValue) : fileSize - 1;

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    end < start ||
    start >= fileSize
  ) {
    return null;
  }

  return {
    start,
    end: Math.min(end, fileSize - 1),
  };
}

async function sendFile(request, response, filePath, { liveReload = false } = {}) {
  const contentType = getContentType(filePath);

  if (liveReload && contentType.startsWith("text/html")) {
    const htmlContent = await readFile(filePath, "utf8");
    const htmlWithLiveReload = injectLiveReload(htmlContent);

    response.writeHead(200, {
      "Cache-Control": "no-store",
      "Content-Length": Buffer.byteLength(htmlWithLiveReload),
      "Content-Type": contentType,
    });

    response.end(htmlWithLiveReload);
    return;
  }

  const fileStats = await stat(filePath);
  const range = parseRangeHeader(request.headers.range, fileStats.size);

  if (range) {
    const contentLength = range.end - range.start + 1;

    response.writeHead(206, {
      "Accept-Ranges": "bytes",
      "Content-Length": contentLength,
      "Content-Range": `bytes ${range.start}-${range.end}/${fileStats.size}`,
      "Content-Type": contentType,
    });

    createReadStream(filePath, { start: range.start, end: range.end }).pipe(response);
    return;
  }

  const headers = {
    "Accept-Ranges": "bytes",
    "Content-Length": fileStats.size,
    "Content-Type": contentType,
  };

  if (liveReload) {
    headers["Cache-Control"] = "no-store";
  }

  response.writeHead(200, headers);

  createReadStream(filePath).pipe(response);
}

export function startServer({ port = 4173, liveReload = false } = {}) {
  const liveReloadManager = liveReload ? createLiveReloadManager() : null;

  const server = createServer(async (request, response) => {
    try {
      const requestUrl = new URL(request.url || "/", `http://${request.headers.host}`);

      if (liveReload && requestUrl.pathname === LIVE_RELOAD_ENDPOINT) {
        liveReloadManager.addClient(request, response);
        return;
      }

      const filePath = resolveRequestPath(requestUrl.pathname);

      await access(filePath);
      await sendFile(request, response, filePath, { liveReload });
    } catch {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not found");
    }
  });

  server.on("close", () => {
    liveReloadManager?.close();
  });

  server.listen(port, () => {
    const liveReloadLabel = liveReload ? " with live reload" : "";
    console.log(`Server running at http://localhost:${port}${liveReloadLabel}`);
  });

  return server;
}

const isDirectRun = process.argv[1] && resolve(process.argv[1]) === __filename;

if (isDirectRun) {
  startServer();
}
