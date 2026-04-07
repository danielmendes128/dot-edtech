function createAccordion(rootElement) {
  const items = Array.from(rootElement.querySelectorAll("details"));

  if (items.length === 0) {
    return null;
  }

  items.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) {
        return;
      }

      items.forEach((sibling) => {
        if (sibling !== item) {
          sibling.open = false;
        }
      });
    });
  });

  return {
    closeAll() {
      items.forEach((item) => {
        item.open = false;
      });
    },
  };
}

export function initAccordions(scope = document) {
  const accordionRoots = Array.from(scope.querySelectorAll("[data-accordion]"));
  return accordionRoots.map(createAccordion).filter(Boolean);
}
