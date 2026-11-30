// App Initializer & UI Interactions
document.addEventListener("DOMContentLoaded", () => {
  // Render dynamic content first so animation targets exist
  safe(renderSkills);
  safe(renderProjects);

  safe(() => {
    if (typeof HeroScene !== "undefined") new HeroScene();
  });

  safe(() => {
    if (typeof AnimationController !== "undefined") new AnimationController();
  });

  safe(initPreloaderFallback);
  safe(initPreloaderScrollLock);
  safe(initCursor);
  safe(initMagneticButtons);
  safe(initMobileMenu);
  safe(initModal);
  safe(initCardTilt);
  safe(initScrollSpy);
});

function safe(fn) {
  try {
    fn();
  } catch (error) {
    console.error("[portfolio]", error);
  }
}

// Safety net: never let the preloader trap the page if a CDN script fails.
function initPreloaderFallback() {
  const preloader = document.getElementById("preloader");
  if (!preloader) return;

  window.setTimeout(() => {
    if (preloader.style.display !== "none") {
      preloader.style.display = "none";
    }
  }, 5000);
}

// Keep the page from scrolling underneath the intro until it finishes.
function initPreloaderScrollLock() {
  const preloader = document.getElementById("preloader");
  if (!preloader) return;

  const unlock = () => {
    if (preloader.style.display === "none") {
      document.documentElement.classList.remove("preloader-locked");
      observer.disconnect();
    }
  };

  document.documentElement.classList.add("preloader-locked");
  const observer = new MutationObserver(unlock);
  observer.observe(preloader, { attributes: true, attributeFilter: ["style"] });
  unlock();
}

function renderSkills() {
  const container = document.getElementById("skills-container");
  if (!container || typeof PORTFOLIO_DATA === "undefined") return;

  container.innerHTML = PORTFOLIO_DATA.skills
    .map(
      (s) => `
    <div class="skill-card reveal-on-scroll">
      <i class="bi ${s.icon} skill-icon" aria-hidden="true"></i>
      <h3 class="skill-category-title">${s.category}</h3>
      <div class="skill-tags">
        ${s.tags.map((t) => `<span class="skill-tag">${t}</span>`).join("")}
      </div>
    </div>
  `,
    )
    .join("");
}

function renderProjects() {
  const container = document.getElementById("projects-container");
  if (!container || typeof PORTFOLIO_DATA === "undefined") return;

  container.innerHTML = PORTFOLIO_DATA.projects
    .map(
      (p) => `
    <div
      class="project-card reveal-on-scroll"
      data-project-id="${p.id}"
      role="button"
      tabindex="0"
      aria-label="View details for ${p.title}"
    >
      <div class="project-number" aria-hidden="true">${p.num}</div>
      <div class="project-content">
        <div class="project-header">
          <h3 class="project-title">${p.title}</h3>
          <span class="project-category">${p.category}</span>
        </div>
        <p class="project-description">${p.description}</p>
        <div class="project-tech-stack">
          ${p.tech.map((t) => `<span class="project-tech-item">${t}</span>`).join("")}
        </div>
      </div>
    </div>
  `,
    )
    .join("");
}

function syncScrollLock() {
  const menuOpen = document
    .getElementById("mobile-menu")
    ?.classList.contains("active");
  const modalOpen = document
    .getElementById("project-modal")
    ?.classList.contains("active");
  document.body.classList.toggle("scroll-locked", Boolean(menuOpen || modalOpen));
}

function initCursor() {
  const dot = document.getElementById("cursor-dot");
  const follower = document.getElementById("cursor-follower");

  const finePointer = window.matchMedia("(pointer: fine)").matches;
  if (!dot || !follower || !finePointer || window.innerWidth <= 768) return;
  if (typeof gsap === "undefined") return;

  document.documentElement.classList.add("has-custom-cursor");
  gsap.set(dot, { xPercent: -50, yPercent: -50, x: -100, y: -100 });
  gsap.set(follower, { xPercent: -50, yPercent: -50, x: -100, y: -100 });

  window.addEventListener(
    "mousemove",
    (e) => {
      gsap.to(dot, { x: e.clientX, y: e.clientY, duration: 0.1 });
      gsap.to(follower, { x: e.clientX, y: e.clientY, duration: 0.3 });
    },
    { passive: true },
  );

  const hoverables = document.querySelectorAll(
    "a, button, .project-card, .skill-card",
  );
  hoverables.forEach((el) => {
    el.addEventListener("mouseenter", () => follower.classList.add("active"));
    el.addEventListener("mouseleave", () =>
      follower.classList.remove("active"),
    );
  });
}

function initMagneticButtons() {
  if (!window.matchMedia("(hover: hover)").matches) return;

  document.querySelectorAll(".magnetic-btn").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
}

function initMobileMenu() {
  const toggle = document.getElementById("menu-toggle");
  const menu = document.getElementById("mobile-menu");
  const links = document.querySelectorAll(".mobile-nav-link");

  if (!toggle || !menu) return;

  const setOpen = (open) => {
    menu.classList.toggle("active", open);
    menu.setAttribute("aria-hidden", String(!open));
    menu.inert = !open;
    toggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);
    syncScrollLock();
  };

  toggle.addEventListener("click", () => setOpen(!menu.classList.contains("active")));
  links.forEach((link) => link.addEventListener("click", () => setOpen(false)));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("active")) setOpen(false);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 768 && menu.classList.contains("active")) {
      setOpen(false);
    }
  });
}

function initModal() {
  const modal = document.getElementById("project-modal");
  const modalBody = document.getElementById("modal-content-body");
  const closeBtn = document.getElementById("modal-close");

  if (!modal || !modalBody || !closeBtn) return;

  let lastFocused = null;

  const openModal = (project) => {
    modalBody.innerHTML = `
      <div class="modal-category">${project.category}</div>
      <h2 class="modal-title">${project.title}</h2>
      <p class="modal-body-text">${project.description}</p>
      <h3 class="modal-tech-heading">Technologies Used:</h3>
      <div class="modal-tech-list">
        ${project.tech.map((t) => `<span class="project-tech-item">${t}</span>`).join("")}
      </div>
    `;

    lastFocused = document.activeElement;
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    modal.inert = false;
    syncScrollLock();
    closeBtn.focus();
  };

  const closeModal = () => {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    modal.inert = true;
    syncScrollLock();
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
    lastFocused = null;
  };

  document.addEventListener("click", (e) => {
    const card = e.target.closest(".project-card");
    if (!card || typeof PORTFOLIO_DATA === "undefined") return;

    const project = PORTFOLIO_DATA.projects.find(
      (p) => p.id === card.dataset.projectId,
    );
    if (project) openModal(project);
  });

  document.addEventListener("keydown", (e) => {
    const card = document.activeElement;
    if (
      (e.key === "Enter" || e.key === " ") &&
      card &&
      card.classList.contains("project-card")
    ) {
      e.preventDefault();
      card.click();
    }

    if (e.key === "Escape" && modal.classList.contains("active")) {
      closeModal();
    }
  });

  // Keep keyboard focus inside the open dialog
  modal.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || !modal.classList.contains("active")) return;

    const focusable = modal.querySelectorAll(
      'button, [href], [tabindex]:not([tabindex="-1"])',
    );
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  closeBtn.addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
}

// 3D Card Tilt Effect on Hover
function initCardTilt() {
  const card = document.getElementById("profile-card");
  if (!card || !window.matchMedia("(hover: hover)").matches) return;

  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    const tiltX = (y / (rect.height / 2)) * -6;
    const tiltY = (x / (rect.width / 2)) * 6;

    card.style.transform = `translateY(-8px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "";
  });
}

function initScrollSpy() {
  const links = Array.from(document.querySelectorAll(".nav-link"));
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (!sections.length || !("IntersectionObserver" in window)) return;

  const setActive = (id) => {
    links.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
  );

  sections.forEach((section) => observer.observe(section));
}
