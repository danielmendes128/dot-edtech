import Swiper from "swiper/bundle";

function setExpandedState(card, expanded) {
  const closedFace = card.querySelector(".interactive-card__face--closed");
  const openFace = card.querySelector(".interactive-card__face--open");
  const openButton = card.querySelector('[data-card-toggle="open"]');
  const closeButton = card.querySelector('[data-card-toggle="close"]');

  if (!closedFace || !openFace || !openButton || !closeButton) {
    return;
  }

  card.dataset.expanded = expanded ? "true" : "false";
  closedFace.hidden = expanded;
  openFace.hidden = !expanded;
  openButton.setAttribute("aria-expanded", expanded ? "true" : "false");
  closeButton.setAttribute("aria-expanded", expanded ? "true" : "false");
}

function getAllCards(rootElement) {
  return Array.from(rootElement.querySelectorAll("[data-interactive-card]"));
}

function collapseAllCards(rootElement) {
  getAllCards(rootElement).forEach((card) => {
    setExpandedState(card, false);
  });
}

function syncExpandedByIndex(rootElement, index = null) {
  const expandedIndex = typeof index === "number" ? index : null;

  getAllCards(rootElement).forEach((card) => {
    const cardIndex = Number(card.dataset.cardIndex);
    const shouldExpand = expandedIndex !== null && cardIndex === expandedIndex;
    setExpandedState(card, shouldExpand);
  });

  return expandedIndex;
}

function createInteractiveCards(rootElement) {
  const sliderElement = rootElement.querySelector(".interactive-cards__swiper");
  const nextButton = rootElement.querySelector(".interactive-cards__nav--next");
  const prevButton = rootElement.querySelector(".interactive-cards__nav--prev");
  const pagination = rootElement.querySelector(".interactive-cards__pagination");
  const sourceCards = Array.from(
    rootElement.querySelectorAll(".interactive-cards__swiper .swiper-slide [data-interactive-card]")
  );

  if (!sliderElement || sourceCards.length === 0) {
    return null;
  }

  const initialExpandedIndex = sourceCards.findIndex((card) => card.dataset.expanded === "true");
  const initialIndex = initialExpandedIndex >= 0 ? initialExpandedIndex : 0;
  let expandedIndex = initialIndex;

  sourceCards.forEach((card, index) => {
    setExpandedState(card, index === initialIndex);
  });

  const slider = new Swiper(sliderElement, {
    init: false,
    loop: true,
    slidesPerView: "auto",
    centeredSlides: true,
    slideToClickedSlide: false,
    grabCursor: true,
    speed: 450,
    spaceBetween: 16,
    breakpoints: {
      768: {
        spaceBetween: 20,
      },
      1024: {
        spaceBetween: 24,
      },
    },
    a11y: {
      enabled: true,
    },
    keyboard: {
      enabled: true,
      onlyInViewport: true,
    },
    navigation:
      nextButton && prevButton
        ? {
            nextEl: nextButton,
            prevEl: prevButton,
          }
        : undefined,
    pagination: pagination
      ? {
          el: pagination,
          clickable: true,
        }
      : undefined,
  });

  function collapseCards() {
    expandedIndex = syncExpandedByIndex(rootElement, null);
  }

  function expandActiveCard() {
    expandedIndex = syncExpandedByIndex(rootElement, slider.realIndex);
  }

  slider.on("slideChangeTransitionStart", collapseCards);
  slider.on("slideChangeTransitionEnd", expandActiveCard);

  rootElement.addEventListener("click", (event) => {
    const card = event.target.closest("[data-interactive-card]");

    if (!card) {
      return;
    }

    const cardIndex = Number(card.dataset.cardIndex);
    const slide = card.closest(".swiper-slide");
    const closeButton = event.target.closest('[data-card-toggle="close"]');
    const isActiveCard = slide?.classList.contains("swiper-slide-active") ?? false;

    if (Number.isNaN(cardIndex)) {
      return;
    }

    if (closeButton) {
      collapseCards();
      return;
    }

    if (isActiveCard) {
      return;
    }

    slider.slideToLoop(cardIndex);
  });

  slider.init();

  window.requestAnimationFrame(() => {
    slider.slideToLoop(initialIndex, 0, false);
    slider.updateSlidesClasses();
    expandActiveCard();
  });

  return slider;
}

export function initInteractiveCards(scope = document) {
  const sliderRoots = Array.from(scope.querySelectorAll("[data-interactive-cards]"));
  return sliderRoots.map(createInteractiveCards).filter(Boolean);
}
