(() => {
  const progressBar = document.createElement("div");
  progressBar.className = "scroll-progress";
  progressBar.setAttribute("aria-hidden", "true");
  document.body.append(progressBar);

  let progressFrame = 0;
  const updateScrollProgress = () => {
    if (progressFrame) return;
    progressFrame = window.requestAnimationFrame(() => {
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
      progressFrame = 0;
    });
  };

  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  window.addEventListener("resize", updateScrollProgress);
  window.addEventListener("load", updateScrollProgress, { once: true });
  updateScrollProgress();

  const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  if (finePointer && !reduceMotion) {
    const cursor = document.createElement("span");
    cursor.className = "custom-cursor";
    cursor.setAttribute("aria-hidden", "true");
    document.body.append(cursor);
    document.body.classList.add("has-custom-cursor");

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let cursorFrame = 0;
    let hasPointer = false;

    const followPointer = () => {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;
      cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;

      if (Math.abs(targetX - currentX) > 0.25 || Math.abs(targetY - currentY) > 0.25) {
        cursorFrame = window.requestAnimationFrame(followPointer);
      } else {
        cursorFrame = 0;
      }
    };

    document.addEventListener("pointermove", (event) => {
      targetX = event.clientX;
      targetY = event.clientY;

      if (!hasPointer) {
        currentX = targetX;
        currentY = targetY;
        hasPointer = true;
        cursor.classList.add("is-visible");
      } else if (!cursorFrame) {
        cursorFrame = window.requestAnimationFrame(followPointer);
      }

      const pointerTarget = event.target instanceof Element ? event.target : null;
      cursor.classList.toggle("is-hovering", Boolean(pointerTarget?.closest("a, button, input, select, textarea, [role='button']")));
    });

    document.addEventListener("pointerout", (event) => {
      if (!event.relatedTarget) {
        cursor.classList.remove("is-visible");
        cursor.classList.remove("is-hovering");
      }
    });
  }

  const copyText = async (value) => {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return;
    }

    const field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.append(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();

    if (!copied) {
      throw new Error("A vágólap nem érhető el.");
    }
  };

  document.querySelectorAll("[data-copy-value]").forEach((button) => {
    const label = button.querySelector("[data-copy-label]");
    let resetTimer;

    button.addEventListener("click", async () => {
      try {
        await copyText(button.dataset.copyValue);
        label.textContent = "Másolva!";
        button.classList.add("is-copied");
      } catch (error) {
        console.error("Contact detail copy failed:", error);
        label.textContent = "Nem sikerült";
        button.classList.remove("is-copied");
      }

      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        label.textContent = "Másolás";
        button.classList.remove("is-copied");
      }, 1800);
    });
  });

  const occasionPicker = document.querySelector("[data-occasion-picker]");
  if (occasionPicker) {
    const recommendation = occasionPicker.querySelector("[data-occasion-recommendation]");
    const callToAction = occasionPicker.querySelector("[data-occasion-cta]");
    const occasions = {
      wedding: {
        recommendation: "Személyes tervezés, hogy a nagy nap minden részlete rólatok szóljon.",
        callToAction: "Esküvői ajánlatot kérek",
      },
      business: {
        recommendation: "Márkádhoz illő céges események átgondolt szervezése az első ötlettől.",
        callToAction: "Céges ajánlatot kérek",
      },
      private: {
        recommendation: "Születésnapok és családi alkalmak, gondosan megtervezve, felszabadultan megélve.",
        callToAction: "Magánrendezvényre kérek ajánlatot",
      },
      venue: {
        recommendation: "Visszatérő tematikus estek és közösségi programok vendéglátóhelyednek.",
        callToAction: "Együttműködést tervezek",
      },
    };

    occasionPicker.querySelectorAll("[data-occasion]").forEach((button) => {
      button.addEventListener("click", () => {
        const occasion = occasions[button.dataset.occasion];
        if (!occasion) return;

        occasionPicker.querySelectorAll("[data-occasion]").forEach((option) => {
          const isSelected = option === button;
          option.classList.toggle("is-selected", isSelected);
          option.setAttribute("aria-pressed", String(isSelected));
        });

        recommendation.textContent = occasion.recommendation;
        callToAction.textContent = occasion.callToAction;
        const arrow = document.createElement("span");
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "→";
        callToAction.append(" ", arrow);
      });
    });
  }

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
