// GSAP Animation Controller
class AnimationController {
  constructor() {
    if (typeof gsap === "undefined") return;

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
    const progress = document.getElementById("preloader-progress");
    if (!preloader || !progress) return;

    if (this.reducedMotion) {
      preloader.style.display = "none";
      this.initHeroAnimations();
      this.initScrollAnimations();
      return;
    }

    gsap.to(progress, {
      width: "100%",
      duration: 1.4,
      ease: "power2.inOut",
      onComplete: () => {
        gsap.to(preloader, {
          opacity: 0,
          duration: 0.6,
          ease: "power2.out",
          onComplete: () => {
            preloader.style.display = "none";
            gsap.set(preloader, { clearProps: "opacity" });
            this.initHeroAnimations();
            this.initScrollAnimations();
          },
        });
      },
    });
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
