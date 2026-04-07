import { queryAll } from "../utils/dom.js";

function createEmbedUrl(rawUrl) {
  const embedUrl = new URL(rawUrl);
  embedUrl.searchParams.set("autoplay", "1");
  embedUrl.searchParams.set("rel", "0");
  embedUrl.searchParams.set("playsinline", "1");

  if (window.location.protocol === "http:" || window.location.protocol === "https:") {
    embedUrl.searchParams.set("origin", window.location.origin);
  }

  return embedUrl.toString();
}

function mountIframe(player) {
  const frame = player.querySelector(".video-player__frame");
  const embedUrl = player.dataset.embedUrl;
  const videoTitle = player.dataset.videoTitle || "Embedded video";

  if (!frame || !embedUrl || frame.childElementCount > 0) {
    return;
  }

  const iframe = document.createElement("iframe");
  iframe.src = createEmbedUrl(embedUrl);
  iframe.title = videoTitle;
  iframe.allow =
    "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  iframe.allowFullscreen = true;

  frame.appendChild(iframe);
  frame.removeAttribute("aria-hidden");
  player.dataset.state = "playing";
}

export function initVideoPlayers(scope = document) {
  const players = queryAll("[data-video-player]", scope);

  players.forEach((player) => {
    const trigger = player.querySelector(".video-player__trigger");

    if (!trigger) {
      return;
    }

    trigger.addEventListener("click", () => {
      mountIframe(player);
    });
  });
}
