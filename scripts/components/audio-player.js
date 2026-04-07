function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "00:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function setRangeProgress(input, value) {
  const min = Number(input.min) || 0;
  const max = Number(input.max) || 100;
  const progress = max === min ? 0 : ((value - min) / (max - min)) * 100;

  input.style.setProperty("--range-progress", `${Math.min(Math.max(progress, 0), 100)}%`);
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function setScrubbingState(rootElement, input, isScrubbing) {
  input.dataset.scrubbing = isScrubbing ? "true" : "false";

  if (input.matches("[data-audio-progress]")) {
    rootElement.dataset.scrubbing = isScrubbing ? "true" : "false";
  }
}

function createAudioPlayer(rootElement) {
  const audio = rootElement.querySelector(".audio-player__media");
  const playButton = rootElement.querySelector("[data-audio-toggle]");
  const progressInput = rootElement.querySelector("[data-audio-progress]");
  const timeOutput = rootElement.querySelector("[data-audio-time]");
  const muteButton = rootElement.querySelector("[data-audio-mute]");
  const volumeInput = rootElement.querySelector("[data-audio-volume]");
  const settingsButton = rootElement.querySelector("[data-audio-settings]");
  const settingsMenu = rootElement.querySelector("[data-audio-menu]");
  const rateButtons = Array.from(rootElement.querySelectorAll("[data-audio-rate]"));

  if (!audio || !playButton || !progressInput || !timeOutput || !muteButton || !volumeInput) {
    return null;
  }

  function syncPlayState() {
    const isPlaying = !audio.paused;

    rootElement.dataset.state = isPlaying ? "playing" : "paused";
    playButton.setAttribute("aria-label", isPlaying ? "Pausar áudio" : "Reproduzir áudio");
    playButton.setAttribute("aria-pressed", isPlaying ? "true" : "false");
  }

  function getProgressDuration() {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      return audio.duration;
    }

    const fallbackDuration = Number(progressInput.max);
    return Number.isFinite(fallbackDuration) && fallbackDuration > 0 ? fallbackDuration : 0;
  }

  function syncProgress({ force = false, currentTime = audio.currentTime } = {}) {
    if (!force && progressInput.dataset.scrubbing === "true") {
      return;
    }

    const duration = getProgressDuration();
    const safeCurrentTime = duration ? clamp(currentTime || 0, 0, duration) : 0;
    const remainingTime = duration ? duration - safeCurrentTime : 0;

    progressInput.max = duration ? String(duration) : "100";
    progressInput.value = duration ? String(safeCurrentTime) : "0";
    setRangeProgress(progressInput, Number(progressInput.value));
    timeOutput.value = formatTime(duration ? remainingTime : 0);
    timeOutput.textContent = formatTime(duration ? remainingTime : 0);
  }

  function syncVolume() {
    const volume = audio.muted ? 0 : audio.volume;

    volumeInput.value = String(volume);
    setRangeProgress(volumeInput, volume);
    muteButton.setAttribute("aria-label", volume === 0 ? "Ativar áudio" : "Silenciar áudio");
    muteButton.setAttribute("aria-pressed", volume === 0 ? "true" : "false");
    rootElement.dataset.muted = volume === 0 ? "true" : "false";
  }

  function closeSettingsMenu() {
    if (!settingsButton || !settingsMenu) {
      return;
    }

    settingsButton.setAttribute("aria-expanded", "false");
    settingsMenu.hidden = true;
  }

  function updateAudioTimeFromProgress() {
    const duration = getProgressDuration();
    const requestedTime = duration ? clamp(Number(progressInput.value), 0, duration) : 0;

    progressInput.value = String(requestedTime);
    syncProgress({ force: true, currentTime: requestedTime });

    if (duration) {
      audio.currentTime = requestedTime;
    }
  }

  playButton.addEventListener("click", () => {
    closeSettingsMenu();

    if (audio.paused) {
      audio.play().catch(() => {
        syncPlayState();
      });
      return;
    }

    audio.pause();
  });

  progressInput.addEventListener("input", () => {
    updateAudioTimeFromProgress();
  });

  progressInput.addEventListener("change", () => {
    updateAudioTimeFromProgress();
  });

  progressInput.addEventListener("pointerdown", () => {
    setScrubbingState(rootElement, progressInput, true);
  });

  progressInput.addEventListener("pointerup", () => {
    updateAudioTimeFromProgress();
    setScrubbingState(rootElement, progressInput, false);
  });

  progressInput.addEventListener("lostpointercapture", () => {
    setScrubbingState(rootElement, progressInput, false);
  });

  progressInput.addEventListener("pointercancel", () => {
    setScrubbingState(rootElement, progressInput, false);
  });

  progressInput.addEventListener("keyup", () => {
    updateAudioTimeFromProgress();
  });

  progressInput.addEventListener("blur", () => {
    setScrubbingState(rootElement, progressInput, false);
  });

  muteButton.addEventListener("click", () => {
    audio.muted = !audio.muted;
    syncVolume();
  });

  volumeInput.addEventListener("input", () => {
    audio.volume = Number(volumeInput.value);
    audio.muted = audio.volume === 0;
    syncVolume();
  });

  volumeInput.addEventListener("change", () => {
    audio.volume = Number(volumeInput.value);
    audio.muted = audio.volume === 0;
    syncVolume();
  });

  volumeInput.addEventListener("pointerdown", () => {
    setScrubbingState(rootElement, volumeInput, true);
  });

  volumeInput.addEventListener("pointerup", () => {
    setScrubbingState(rootElement, volumeInput, false);
  });

  volumeInput.addEventListener("lostpointercapture", () => {
    setScrubbingState(rootElement, volumeInput, false);
  });

  volumeInput.addEventListener("pointercancel", () => {
    setScrubbingState(rootElement, volumeInput, false);
  });

  volumeInput.addEventListener("blur", () => {
    setScrubbingState(rootElement, volumeInput, false);
  });

  if (settingsButton && settingsMenu) {
    settingsButton.addEventListener("click", () => {
      const isOpen = settingsButton.getAttribute("aria-expanded") === "true";

      settingsButton.setAttribute("aria-expanded", isOpen ? "false" : "true");
      settingsMenu.hidden = isOpen;
    });

    rootElement.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeSettingsMenu();
        settingsButton.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (!rootElement.contains(event.target)) {
        closeSettingsMenu();
      }
    });
  }

  rateButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const rate = Number(button.dataset.audioRate);

      if (!Number.isFinite(rate)) {
        return;
      }

      audio.playbackRate = rate;
      rateButtons.forEach((rateButton) => {
        const isActive = rateButton === button;

        rateButton.dataset.active = isActive ? "true" : "false";
        rateButton.setAttribute("aria-pressed", isActive ? "true" : "false");
      });
      closeSettingsMenu();
    });
  });

  audio.volume = Number(volumeInput.value);
  audio.addEventListener("loadedmetadata", syncProgress);
  audio.addEventListener("timeupdate", syncProgress);
  audio.addEventListener("play", syncPlayState);
  audio.addEventListener("pause", syncPlayState);
  audio.addEventListener("ended", () => {
    syncPlayState();
    syncProgress();
  });

  syncPlayState();
  syncProgress();
  syncVolume();

  return audio;
}

export function initAudioPlayers(scope = document) {
  const playerRoots = Array.from(scope.querySelectorAll("[data-audio-player]"));
  return playerRoots.map(createAudioPlayer).filter(Boolean);
}
