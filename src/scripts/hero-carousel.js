export function initHeroCarousel() {
  const carousel = document.querySelector("[data-hero-carousel]");
  if (!carousel) return;

  const slides = Array.from(carousel.querySelectorAll("[data-carousel-slide]"));
  const dots = Array.from(carousel.querySelectorAll("[data-carousel-dot]"));
  const credit = carousel.querySelector("[data-carousel-credit]");
  const previous = carousel.querySelector("[data-carousel-previous]");
  const next = carousel.querySelector("[data-carousel-next]");

  if (slides.length < 2) return;

  let activeIndex = 0;

  const showSlide = (index) => {
    activeIndex = (index + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeIndex;
      slide.classList.toggle("opacity-100", isActive);
      slide.classList.toggle("opacity-0", !isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });

    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === activeIndex;
      dot.setAttribute("aria-current", String(isActive));
      dot.classList.toggle("w-6", isActive);
      dot.classList.toggle("bg-white", isActive);
      dot.classList.toggle("w-2", !isActive);
      dot.classList.toggle("bg-white/55", !isActive);
    });

    const activeSlide = slides[activeIndex];
    if (credit && activeSlide) {
      credit.textContent = activeSlide.dataset.credit || "View image source";
      credit.href = activeSlide.dataset.creditHref || activeSlide.src;
    }
  };

  previous?.addEventListener("click", () => showSlide(activeIndex - 1));
  next?.addEventListener("click", () => showSlide(activeIndex + 1));
  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const index = Number(dot.dataset.carouselDot);
      if (Number.isInteger(index)) showSlide(index);
    });
  });

  carousel.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showSlide(activeIndex - 1);
    if (event.key === "ArrowRight") showSlide(activeIndex + 1);
  });
}
