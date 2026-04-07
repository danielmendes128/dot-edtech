import { readSessionValue, writeSessionValue } from "../utils/storage.js";

const STORAGE_KEY = "edtech:objective-activity";
const CORRECT_OPTION = "b";

const FEEDBACK_MESSAGES = {
  correct: {
    title: "É isso aí!",
    copy:
      "Lorem ipsum dolor sit, amet consectetur adipisicing elit. Pariatur commodi odio maiores accusamus aspernatur consequatur ipsam dignissimos magnam hic, velit est perferendis explicabo aperiam ratione veritatis labore.",
  },
  error: {
    title: "Tente novamente!",
    copy:
      "Lorem ipsum dolor sit, amet consectetur adipisicing elit. Pariatur commodi odio maiores accusamus aspernatur consequatur ipsam dignissimos magnam hic, velit est perferendis explicabo aperiam ratione veritatis labore.",
  },
};

const DEFAULT_STATE = {
  selectedOption: null,
  status: "editing",
  feedbackVisible: false,
  feedbackVariant: "error",
};

function normalizeState(state) {
  if (!state || typeof state !== "object") {
    return { ...DEFAULT_STATE };
  }

  const selectedOption =
    typeof state.selectedOption === "string" && state.selectedOption.length > 0
      ? state.selectedOption
      : null;
  const status = state.status === "answered" ? "answered" : "editing";
  const feedbackVisible = Boolean(state.feedbackVisible) && status === "answered";
  const feedbackVariant = state.feedbackVariant === "correct" ? "correct" : "error";

  return {
    selectedOption,
    status,
    feedbackVisible,
    feedbackVariant,
  };
}

function createObjectiveActivity(rootElement) {
  const form = rootElement.querySelector("[data-objective-form]");
  const inputs = Array.from(rootElement.querySelectorAll("[data-objective-input]"));
  const options = Array.from(rootElement.querySelectorAll("[data-objective-option]"));
  const submitButton = rootElement.querySelector("[data-objective-submit]");
  const editButton = rootElement.querySelector("[data-objective-edit]");
  const feedback = rootElement.querySelector("[data-objective-feedback]");
  const feedbackTitle = rootElement.querySelector("[data-objective-feedback-title]");
  const feedbackCopy = rootElement.querySelector("[data-objective-feedback-copy]");
  const feedbackClose = rootElement.querySelector("[data-objective-feedback-close]");

  if (
    !form ||
    inputs.length === 0 ||
    !submitButton ||
    !editButton ||
    !feedback ||
    !feedbackTitle ||
    !feedbackCopy ||
    !feedbackClose
  ) {
    return null;
  }

  let state = normalizeState(readSessionValue(STORAGE_KEY, DEFAULT_STATE));

  function persistState() {
    writeSessionValue(STORAGE_KEY, state);
  }

  function hasSelection() {
    return state.selectedOption !== null;
  }

  function syncOptions() {
    const isAnswered = state.status === "answered";

    options.forEach((option) => {
      const input = option.querySelector("[data-objective-input]");
      const isSelected = input?.value === state.selectedOption;

      option.dataset.selected = isSelected ? "true" : "false";
      option.dataset.locked = isAnswered ? "true" : "false";
    });

    inputs.forEach((input) => {
      input.checked = input.value === state.selectedOption;
      input.disabled = isAnswered;
    });
  }

  function renderState() {
    const isAnswered = state.status === "answered";

    syncOptions();
    submitButton.disabled = isAnswered || !hasSelection();
    editButton.disabled = !isAnswered;
    feedback.hidden = !(isAnswered && state.feedbackVisible);
    feedback.dataset.feedbackVariant = state.feedbackVariant;
    feedbackTitle.textContent = FEEDBACK_MESSAGES[state.feedbackVariant].title;
    feedbackCopy.textContent = FEEDBACK_MESSAGES[state.feedbackVariant].copy;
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

  inputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (state.status === "answered") {
        renderState();
        return;
      }

      setState({
        selectedOption: input.checked ? input.value : null,
        status: "editing",
        feedbackVisible: false,
        feedbackVariant: "error",
      });
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!hasSelection()) {
      renderState();
      return;
    }

    setState({
      status: "answered",
      feedbackVisible: true,
      feedbackVariant: state.selectedOption === CORRECT_OPTION ? "correct" : "error",
    });
  });

  editButton.addEventListener("click", () => {
    setState({
      status: "editing",
      feedbackVisible: false,
    });

    const selectedInput = inputs.find((input) => input.value === state.selectedOption);
    selectedInput?.focus();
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

export function initObjectiveActivities(scope = document) {
  const activityRoots = Array.from(scope.querySelectorAll("[data-objective-activity]"));
  return activityRoots.map(createObjectiveActivity).filter(Boolean);
}
