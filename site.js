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

  const miniTera = document.createElement("div");
  miniTera.className = "mini-tera-widget";
  miniTera.innerHTML = `
    <button class="mini-tera-launcher" type="button" aria-expanded="false" aria-controls="mini-tera-panel" aria-label="Mini TERA megnyitása">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-5.5a7.5 7.5 0 1 1 17-4Z"></path><path d="m12 6 .8 2.2L15 9l-2.2.8L12 12l-.8-2.2L9 9l2.2-.8L12 6Z"></path></svg>
      <span>Mini TERA</span>
    </button>
    <section class="mini-tera-panel" id="mini-tera-panel" role="dialog" aria-modal="false" aria-labelledby="mini-tera-title" hidden>
      <div class="mini-tera-header">
        <span class="mini-tera-avatar" aria-hidden="true">✦</span>
        <span class="mini-tera-heading">
          <strong id="mini-tera-title">Mini TERA</strong>
          <span>TERA Event Studio · Online segítő</span>
        </span>
        <button class="mini-tera-close" type="button" aria-label="Mini TERA bezárása">×</button>
      </div>
      <div class="mini-tera-messages" role="log" aria-label="Beszélgetés" aria-live="polite" aria-relevant="additions text">
        <div class="mini-tera-message mini-tera-message--assistant">
          <p>Szia! 👋 Mini TERA vagyok, a TERA Event Studio digitális segítője. Miben segíthetek a rendezvényed tervezésében?</p>
        </div>
      </div>
      <div class="mini-tera-quick-replies" role="group" aria-label="Gyors kérdések"></div>
    </section>
  `;
  document.body.append(miniTera);

  const assistantLauncher = miniTera.querySelector(".mini-tera-launcher");
  const assistantPanel = miniTera.querySelector(".mini-tera-panel");
  const assistantClose = miniTera.querySelector(".mini-tera-close");
  const assistantMessages = miniTera.querySelector(".mini-tera-messages");
  const quickReplies = miniTera.querySelector(".mini-tera-quick-replies");

  const assistantAnswers = [
    {
      question: "Milyen eseményeket vállaltok?",
      answer: "Esküvők, céges rendezvények, privát/családi események szervezését, rendezvénytanácsadást és vendéglátóhelyi együttműködéseket vállalunk.",
      action: { label: "Szolgáltatások megtekintése", href: "szolgaltatasok.html" },
    },
    {
      question: "Hogyan kérhetek árajánlatot?",
      answer: "Minden esemény egyedi, ezért személyre szabott ajánlatot készítünk! Töltsd ki az ajánlatkérő űrlapot az Árlista oldalon, és hamarosan jelentkezünk.",
      action: { label: "Irány az Árlista", href: "arlista.html" },
    },
    {
      question: "Hol érlek el benneteket?",
      answer: "Írj nekünk a tera.eventstudio@gmail.com címre, hívj a +36 70 539 7080 számon, vagy keress minket Instagramon (@tera.eventstudio) és Facebookon!",
      action: { label: "Kapcsolat oldal", href: "kapcsolat.html" },
    },
    {
      question: "Vannak már referenciafotók?",
      answer: "A hitelesség jegyében nem használunk stock fotókat a portfóliónkban, az elkészült eseményeink saját képei hamarosan felkerülnek!",
    },
  ];

  const addAssistantMessage = (className, text, action) => {
    const message = document.createElement("div");
    message.className = `mini-tera-message ${className}`;
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    message.append(paragraph);

    if (action) {
      const link = document.createElement("a");
      link.className = "mini-tera-action";
      link.href = action.href;
      link.textContent = action.label;
      message.append(link);
    }

    assistantMessages.append(message);
    assistantMessages.scrollTop = assistantMessages.scrollHeight;
  };

  assistantAnswers.forEach((item) => {
    const button = document.createElement("button");
    button.className = "mini-tera-quick-reply";
    button.type = "button";
    button.textContent = item.question;
    button.addEventListener("click", () => {
      addAssistantMessage("mini-tera-message--visitor", item.question);
      addAssistantMessage("mini-tera-message--assistant", item.answer, item.action);
    });
    quickReplies.append(button);
  });

  const setAssistantOpen = (isOpen, restoreFocus = false) => {
    assistantPanel.hidden = !isOpen;
    assistantLauncher.setAttribute("aria-expanded", String(isOpen));
    assistantLauncher.setAttribute(
      "aria-label",
      isOpen ? "Mini TERA megnyitva" : "Mini TERA megnyitása",
    );

    if (isOpen) {
      assistantClose.focus();
    } else if (restoreFocus) {
      assistantLauncher.focus();
    }
  };

  assistantLauncher.addEventListener("click", () => {
    setAssistantOpen(assistantPanel.hidden);
  });
  assistantClose.addEventListener("click", () => setAssistantOpen(false, true));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !assistantPanel.hidden) {
      setAssistantOpen(false, true);
    }
  });

  const pageFooter = document.querySelector("footer");
  if (pageFooter && "IntersectionObserver" in window) {
    let footerVisible = false;
    let footerPositionFrame = 0;
    const updateAssistantPosition = () => {
      if (!footerVisible) {
        miniTera.style.bottom = "";
        return;
      }

      if (footerPositionFrame) return;
      footerPositionFrame = window.requestAnimationFrame(() => {
        const footerTop = pageFooter.getBoundingClientRect().top;
        const canShowAboveFooter = footerTop > 330;
        miniTera.classList.toggle("is-footer-visible", canShowAboveFooter);
        miniTera.classList.toggle("is-over-footer", !canShowAboveFooter);

        if (canShowAboveFooter) {
          const offset = Math.max(16, window.innerHeight - footerTop + 12);
          miniTera.style.setProperty("--mini-tera-footer-top", `${footerTop}px`);
          miniTera.style.bottom = `${offset}px`;
        } else {
          miniTera.style.bottom = "";
          miniTera.style.removeProperty("--mini-tera-footer-top");
        }

        footerPositionFrame = 0;
      });
    };

    const footerObserver = new IntersectionObserver(([entry]) => {
      footerVisible = entry.isIntersecting;
      updateAssistantPosition();
      if (footerVisible) {
        if (!assistantPanel.hidden) {
          if (assistantPanel.contains(document.activeElement)) {
            document.activeElement.blur();
          }
          setAssistantOpen(false);
        }
      }
    }, { threshold: 0 });

    footerObserver.observe(pageFooter);
    window.addEventListener("scroll", updateAssistantPosition, { passive: true });
    window.addEventListener("resize", updateAssistantPosition);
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
