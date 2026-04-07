import Swiper from "swiper/bundle";

function createSlider(rootElement) {
  const sliderElement = rootElement.querySelector(".swiper");
  const nextButton = rootElement.querySelector(".image-slider-card__nav--next");
  const prevButton = rootElement.querySelector(".image-slider-card__nav--prev");
  const pagination = rootElement.querySelector(".image-slider-card__pagination");

  if (!sliderElement || !nextButton || !prevButton || !pagination) {
    return null;
  }

  return new Swiper(sliderElement, {
    slidesPerView: 1,
    speed: 500,
    spaceBetween: 0,
    navigation: {
      nextEl: nextButton,
      prevEl: prevButton,
    },
    pagination: {
      el: pagination,
      clickable: true,
    },
    a11y: {
      enabled: true,
    },
    keyboard: {
      enabled: true,
      onlyInViewport: true,
    },
  });
}

export function initImageSliders(scope = document) {
  const sliderRoots = Array.from(scope.querySelectorAll("[data-image-slider]"));
  return sliderRoots.map(createSlider).filter(Boolean);
}
