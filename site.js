(() => {
  const activeNavLink = document.querySelector(".nav-links a.active");
  if (activeNavLink && window.matchMedia?.("(max-width: 900px)").matches) {
    const navList = activeNavLink.closest(".nav-links");
    const navBounds = navList.getBoundingClientRect();
    const activeBounds = activeNavLink.getBoundingClientRect();

    if (activeBounds.right > navBounds.right) {
      navList.scrollLeft += activeBounds.right - navBounds.right;
    } else if (activeBounds.left < navBounds.left) {
      navList.scrollLeft -= navBounds.left - activeBounds.left;
    }
  }

  const revealItems = document.querySelectorAll("[data-reveal]");
  const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  if (!revealItems.length || prefersReducedMotion || !("IntersectionObserver" in window)) {
    return;
  }

  document.documentElement.classList.add("reveal-enabled");

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -32px 0px" });

  revealItems.forEach((item) => observer.observe(item));
})();
