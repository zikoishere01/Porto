// GSAP Animation Controller
class AnimationController {
  constructor() {
    if (typeof gsap === "undefined") {
      const preloader = document.getElementById("preloader");
      if (preloader) preloader.style.display = "none";
      return;
    }

    if (typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
    }

    this.reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    this.initPreloader();
  }

  initPreloader() {
    const preloader = document.getElementById("preloader");
    if (!preloader) return;

    if (this.reducedMotion) {
      preloader.style.display = "none";
      this.initHeroAnimations();
      this.initScrollAnimations();
      return;
    }

    const progress = document.getElementById("preloader-progress");
    const pctEl = document.getElementById("preloader-pct");
    const statusEl = document.getElementById("preloader-status");
    const content = preloader.querySelector(".preloader-content");
    const fx = preloader.querySelector(".preloader-fx");
    const corners = preloader.querySelectorAll(".preloader-corner");
    const curtainLeft = preloader.querySelector(".preloader-curtain--left");
    const curtainRight = preloader.querySelector(".preloader-curtain--right");

    if (!progress || !content || !curtainLeft || !curtainRight) {
      preloader.style.display = "none";
      this.initHeroAnimations();
      this.initScrollAnimations();
      return;
    }

    const setStatus = (text) => {
      if (!statusEl) return;
      statusEl.textContent = text;
      gsap.fromTo(
        statusEl,
        { opacity: 0.25 },
        { opacity: 1, duration: 0.25, ease: "power1.out" },
      );
    };

    const counter = { value: 0 };
    const tl = gsap.timeline();

    tl.to(progress, { width: "100%", duration: 1.3, ease: "power2.inOut" }, 0);

    if (pctEl) {
      tl.to(
        counter,
        {
          value: 100,
          duration: 1.3,
          ease: "power2.inOut",
          onUpdate: () => {
            pctEl.textContent = `${Math.round(counter.value)}%`;
          },
        },
        0,
      );
    }

    tl.call(() => setStatus("Loading assets"), null, 0.42);
    tl.call(() => setStatus("Building 3D scene"), null, 0.82);
    tl.call(() => setStatus("Ready"), null, 1.12);

    tl.to(
      [content, fx, ...corners],
      { opacity: 0, y: -14, duration: 0.36, ease: "power2.out" },
      1.42,
    );

    // Start hero motion while the curtains open, so it feels connected
    tl.call(() => this.initHeroAnimations(), null, 1.5);

    tl.to(
      curtainLeft,
      { xPercent: -100, duration: 0.8, ease: "power4.inOut" },
      1.52,
    );
    tl.to(
      curtainRight,
      { xPercent: 100, duration: 0.8, ease: "power4.inOut" },
      1.52,
    );

    tl.set(preloader, { display: "none" });
    tl.call(() => this.initScrollAnimations());
  }

  initHeroAnimations() {
    if (this.reducedMotion) return;

    const tl = gsap.timeline();

    tl.from(".availability-badge", {
      y: -20,
      opacity: 0,
      duration: 0.6,
      ease: "power3.out",
    })
      .from(
        ".hero-title .reveal-text",
        {
          y: 40,
          opacity: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: "power3.out",
        },
        "-=0.3",
      )
      .from(
        ".hero-subtitle",
        {
          y: 20,
          opacity: 0,
          duration: 0.6,
          ease: "power3.out",
        },
        "-=0.4",
      )
      .from(
        ".hero-bio",
        {
          y: 20,
          opacity: 0,
          duration: 0.6,
          ease: "power3.out",
        },
        "-=0.4",
      )
      .from(
        ".hero-actions",
        {
          y: 20,
          opacity: 0,
          duration: 0.6,
          ease: "power3.out",
        },
        "-=0.4",
      )
      .from(
        ".scroll-indicator",
        {
          opacity: 0,
          duration: 0.6,
          ease: "power3.out",
        },
        "-=0.2",
      );
  }

  initScrollAnimations() {
    // Navbar background toggle (plain listener: does not depend on GSAP ranges)
    const navbar = document.getElementById("navbar");
    if (navbar) {
      const updateNavbar = () => {
        navbar.classList.toggle("scrolled", window.scrollY > 50);
      };
      updateNavbar();
      window.addEventListener("scroll", updateNavbar, { passive: true });
    }

    if (this.reducedMotion || typeof ScrollTrigger === "undefined") return;

    // Fade-in reveal for general section elements
    gsap.utils.toArray(".reveal-on-scroll").forEach((el) => {
      gsap.from(el, {
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          toggleActions: "play none none none",
        },
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
      });
    });
  }
}
