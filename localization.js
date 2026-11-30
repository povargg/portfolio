const portfolioTranslations = Object.create(null);

const portfolioLocale = (() => {
  const root = document.documentElement;
  const selects = document.querySelectorAll('select[name="language"]');
  const attributes = {
    "data-i18n": null,
    "data-i18n-label": "aria-label",
    "data-i18n-title": "title",
    "data-i18n-alt": "alt",
    "data-i18n-content": "content",
  };
  const originals = new Map();
  const bindings = [];
  const pendingDictionaries = new Map();
  let displayedLanguage = "de";

  function applyLanguage(language, elements) {
    const dictionary = portfolioTranslations[language];
    for (const { element, attribute, key, original } of elements) {
      const value = dictionary?.[key] ?? original;
      if (attribute) element.setAttribute(attribute, value);
      else element.textContent = value;
    }
  }

  function bind(scope) {
    const added = [];
    for (const [dataAttribute, attribute] of Object.entries(attributes)) {
      for (const element of scope.querySelectorAll(`[${dataAttribute}]`)) {
        const key = element.getAttribute(dataAttribute);
        const originalKey = dataAttribute + ":" + key;
        // Intro scenes can be cloned after a translation has already been applied.
        if (!originals.has(originalKey)) {
          originals.set(originalKey, attribute ? element.getAttribute(attribute) : element.textContent);
        }
        added.push({ element, attribute, key, original: originals.get(originalKey) });
      }
    }
    bindings.push(...added);
    if (displayedLanguage !== "de") applyLanguage(displayedLanguage, added);
  }

  function loadDictionary(language) {
    if (pendingDictionaries.has(language)) return pendingDictionaries.get(language);
    const script = document.createElement("script");
    script.src = "translations/" + language + ".js";
    const request = new Promise((resolve, reject) => {
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        reject(new Error("Could not load translation"));
      };
      document.head.append(script);
    }).finally(() => pendingDictionaries.delete(language));
    pendingDictionaries.set(language, request);
    return request;
  }

  function syncSelects(language) {
    for (const select of selects) select.value = language;
  }

  async function updateLanguage() {
    const { language } = portfolioPreferences.read();
    syncSelects(language);
    try {
      if (language !== "de" && !portfolioTranslations[language]) await loadDictionary(language);
      if (portfolioPreferences.read().language !== language || displayedLanguage === language) return;
      applyLanguage(language, bindings);
      displayedLanguage = language;
      root.lang = language;
      document.dispatchEvent(new Event("portfolio:language"));
    } catch {
      if (portfolioPreferences.read().language === language) syncSelects(displayedLanguage);
    } finally {
      if (portfolioPreferences.read().language === language) root.removeAttribute("data-locale-loading");
    }
  }

  bind(document);
  for (const select of selects) {
    select.closest("[data-language-control]")?.removeAttribute("hidden");
    select.addEventListener("change", () => portfolioPreferences.update({ language: select.value }));
  }
  document.addEventListener("portfolio:preferences", updateLanguage);
  void updateLanguage();

  return { bind };
})();
