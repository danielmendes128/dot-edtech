import { getRequiredElement, onDocumentReady, query } from "./utils/dom.js";
import { initDiscursiveActivities } from "./activities/discursive.js";
import { initObjectiveActivities } from "./activities/objective.js";
import { initAccordions } from "./components/accordion.js";
import { initAudioPlayers } from "./components/audio-player.js";
import { initFooter } from "./components/footer.js";
import { initInteractiveCards } from "./components/interactive-card.js";
import { initImageSliders } from "./components/slider.js";
import { initVideoPlayers } from "./components/video-player.js";
import { isSessionStorageAvailable } from "./utils/storage.js";

function createAppContext() {
  return {
    header: query(".site-header"),
    main: getRequiredElement("#main-content"),
    footer: query(".site-footer"),
    hasSessionStorage: isSessionStorageAvailable(),
  };
}

function bootstrapApp() {
  const app = createAppContext();

  document.documentElement.classList.add("js-enabled");

  if (app.hasSessionStorage) {
    document.documentElement.dataset.storage = "session";
  }

  initImageSliders(app.main);
  initInteractiveCards(app.main);
  initVideoPlayers(app.main);
  initAudioPlayers(app.main);
  initDiscursiveActivities(app.main);
  initObjectiveActivities(app.main);
  initAccordions(app.main);
  initFooter(app.footer);

  return app;
}

onDocumentReady(() => {
  bootstrapApp();
});
