export function query(selector, scope = document) {
  return scope.querySelector(selector);
}

export function queryAll(selector, scope = document) {
  return Array.from(scope.querySelectorAll(selector));
}

export function getRequiredElement(selector, scope = document) {
  const element = query(selector, scope);

  if (!element) {
    throw new Error(`Required element not found: ${selector}`);
  }

  return element;
}

export function onDocumentReady(callback) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", callback, { once: true });
    return;
  }

  callback();
}
