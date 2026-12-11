(() => {
  const forms = document.querySelectorAll("form[data-form-handler]");

  forms.forEach((form) => {
    const status = form.querySelector(".form-status");
    const submitButton = form.querySelector('button[type="submit"]');

    if (!status || !submitButton || !form.dataset.ajaxEndpoint) {
      throw new Error("Az űrlap beküldéséhez hiányzik a státuszmező, a gomb vagy az AJAX-végpont.");
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!form.reportValidity()) {
        return;
      }

      status.className = "form-status is-pending";
      status.textContent = "Üzenet küldése folyamatban…";
      submitButton.disabled = true;
      form.setAttribute("aria-busy", "true");

      try {
        const payload = Object.fromEntries(new FormData(form).entries());
        const response = await fetch(form.dataset.ajaxEndpoint, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        let result;
        try {
          result = await response.json();
        } catch {
          throw new Error("Az űrlapkezelő nem értelmezhető választ adott.");
        }

        if (!response.ok || !result || ![true, "true"].includes(result.success)) {
          throw new Error(result?.message || `Az űrlapkezelő hibát jelzett (${response.status}).`);
        }

        form.reset();
        status.className = "form-status is-success";
        status.textContent = form.dataset.successMessage;
      } catch (error) {
        console.error("FormSubmit submission failed:", error);
        status.className = "form-status is-error";
        status.textContent =
          "Nem sikerült elküldeni az üzenetet. Kérjük, próbáld újra később, vagy írj a tera.eventstudio@gmail.com címre.";
      } finally {
        submitButton.disabled = false;
        form.removeAttribute("aria-busy");
      }
    });
  });
})();
