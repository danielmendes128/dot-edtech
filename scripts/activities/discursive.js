import { readSessionValue, writeSessionValue } from "../utils/storage.js";

const STORAGE_KEY = "edtech:discursive-activity";

const DEFAULT_STATE = {
  answer: "",
  status: "editing",
  feedbackVisible: false,
};

function normalizeState(state) {
  if (!state || typeof state !== "object") {
    return { ...DEFAULT_STATE };
  }

  const answer = typeof state.answer === "string" ? state.answer : "";
  const status = state.status === "answered" ? "answered" : "editing";
  const feedbackVisible = Boolean(state.feedbackVisible) && status === "answered";

  return {
    answer,
    status,
    feedbackVisible,
  };
}

function createDiscursiveActivity(rootElement) {
  const form = rootElement.querySelector("[data-discursive-form]");
  const textarea = rootElement.querySelector("[data-discursive-answer]");
  const submitButton = rootElement.querySelector("[data-discursive-submit]");
  const editButton = rootElement.querySelector("[data-discursive-edit]");
  const feedback = rootElement.querySelector("[data-discursive-feedback]");
  const feedbackClose = rootElement.querySelector("[data-discursive-feedback-close]");

  if (!form || !textarea || !submitButton || !editButton || !feedback || !feedbackClose) {
    return null;
  }

  let state = normalizeState(readSessionValue(STORAGE_KEY, DEFAULT_STATE));

  function persistState() {
    writeSessionValue(STORAGE_KEY, state);
  }

  function hasAnswer() {
    return state.answer.trim().length > 0;
  }

  function renderState() {
    const isAnswered = state.status === "answered";

    textarea.value = state.answer;
    textarea.readOnly = isAnswered;
    textarea.tabIndex = isAnswered ? -1 : 0;
    submitButton.disabled = isAnswered || !hasAnswer();
    editButton.disabled = !isAnswered;
    feedback.hidden = !(isAnswered && state.feedbackVisible);
    rootElement.dataset.activityState = state.status;
  }

  function setState(nextState) {
    state = normalizeState({
      ...state,
      ...nextState,
    });

    persistState();
    renderState();
  }

  textarea.addEventListener("input", () => {
    setState({
      answer: textarea.value,
      status: "editing",
      feedbackVisible: false,
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!hasAnswer()) {
      renderState();
      return;
    }

    setState({
      answer: textarea.value,
      status: "answered",
      feedbackVisible: true,
    });
  });

  editButton.addEventListener("click", () => {
    setState({
      status: "editing",
      feedbackVisible: false,
    });
    textarea.focus();
  });

  feedbackClose.addEventListener("click", () => {
    setState({
      feedbackVisible: false,
    });
  });

  renderState();

  return {
    getState: () => ({ ...state }),
  };
}

export function initDiscursiveActivities(scope = document) {
  const activityRoots = Array.from(scope.querySelectorAll("[data-discursive-activity]"));
  return activityRoots.map(createDiscursiveActivity).filter(Boolean);
}
