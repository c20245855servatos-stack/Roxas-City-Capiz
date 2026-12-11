import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register the ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

export function initAnimations() {
  const hero = document.querySelector("[data-hero]");
  if (hero) {
    const heroBackground = hero.querySelector("[data-hero-background]");
    const heroTitle = hero.querySelector("[data-hero-title]");
    const heroTagline = hero.querySelector("[data-hero-tagline]");
    const heroCta = hero.querySelector("[data-hero-cta]");
    const intro = gsap.timeline({ defaults: { ease: "power3.out" } });

    if (heroBackground) {
      intro.fromTo(heroBackground, { scale: 1.08 }, { scale: 1, duration: 1.5, ease: "power2.out" });
    }
    if (heroTitle) {
      intro.from(heroTitle, { y: 32, opacity: 0, duration: 0.75 }, 0.15);
    }
    if (heroTagline) {
      intro.from(heroTagline, { y: 18, opacity: 0, duration: 0.55 }, "-=0.35");
    }
    if (heroCta) {
      intro.from(heroCta, { y: 12, opacity: 0, duration: 0.45 }, "-=0.25");
    }
  }

  const pageHeader = document.querySelector("[data-page-header]");
  if (pageHeader) {
    gsap.from(pageHeader, {
      y: 24,
      opacity: 0,
      duration: 0.65,
      ease: "power3.out",
      scrollTrigger: {
        trigger: pageHeader,
        start: "top 92%",
        once: true,
      },
    });
  }

  document.querySelectorAll(".grid").forEach((grid) => {
    const cards = Array.from(grid.children).filter((child) => child.matches("article"));
    if (cards.length === 0) return;

    gsap.from(cards, {
      y: 24,
      opacity: 0,
      duration: 0.6,
      stagger: 0.1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: grid,
        start: "top 88%",
        once: true,
      },
    });
  });

  const progressBar = document.querySelector("[data-progress-bar]");
  if (progressBar) {
    gsap.to(progressBar, {
      scaleX: 1,
      transformOrigin: "left center",
      ease: "none",
      scrollTrigger: {
        trigger: document.body,
        start: "top top",
        end: "max",
        scrub: 0.25,
      },
    });
  }
}

export function safeInit() {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  initAnimations();
}