export function initFooter(footerElement) {
  if (!footerElement) {
    return null;
  }

  const yearElement = footerElement.querySelector("[data-current-year]");

  if (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  }

  return { yearElement };
}
