const portfolioStorage = (() => {
  const key = "portfolio-storage-choices";
  const flagKeys = {
    intro: "portfolio-intro-seen",
    skills: "portfolio-skill-details-seen",
  };
  const seen = new Set();
  const controls = document.querySelectorAll("[data-storage-choice]");

  function restore() {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? {};
    } catch {
      return {};
    }
  }

  let choices = restore();
  const allows = (option) => choices[option] === true;

  async function clearImageCaches() {
    try {
      for (const name of await window.caches?.keys() ?? []) {
        if (name.startsWith("portfolio-media-") && !allows("images")) await caches.delete(name);
      }
    } catch {
      // Image loading works independently of Cache Storage.
    }
  }

  function apply() {
    for (const control of controls) control.checked = allows(control.dataset.storageChoice);
    if (!allows("tutorial")) {
      try {
        for (const flagKey of Object.values(flagKeys)) localStorage.removeItem(flagKey);
      } catch {}
    }
    if (!allows("images")) void clearImageCaches();
    document.dispatchEvent(new Event("portfolio:storage"));
  }

  for (const control of controls) {
    control.closest("fieldset").hidden = false;
    control.addEventListener("change", () => {
      const nextChoices = { ...choices, [control.dataset.storageChoice]: control.checked };
      try {
        if (Object.values(nextChoices).some((value) => value === true)) {
          localStorage.setItem(key, JSON.stringify(nextChoices));
        } else localStorage.removeItem(key);
        choices = nextChoices;
      } catch {}
      apply();
    });
  }
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) {
      choices = restore();
      apply();
    }
  });
  apply();

  return {
    allows,
    hasSeen(section) {
      if (seen.has(section)) return true;
      try {
        return allows("tutorial") && localStorage.getItem(flagKeys[section]) === "1";
      } catch {
        return false;
      }
    },
    markSeen(section) {
      seen.add(section);
      if (!allows("tutorial")) return;
      try {
        localStorage.setItem(flagKeys[section], "1");
      } catch {}
    },
  };
})();
