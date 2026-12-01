const portfolioPreferences = (() => {
  const key = "portfolio-preferences";
  const palettes = [
    "gruvbox", "tokyo-night", "everforest", "nord", "catppuccin",
    "dracula", "one-dark", "solarized", "rose-pine",
  ];
  const languages = ["de", "en", "ru", "uk"];
  const browserLanguage = navigator.languages
    .map((locale) => locale.split("-")[0].toLowerCase())
    .find((language) => languages.includes(language)) ?? "de";
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;

  function percent(value, maximum) {
    return Number.isFinite(value) ? Math.round(Math.min(maximum, Math.max(0, value))) : 100;
  }

  function normalize(values) {
    return {
      palette: palettes.includes(values?.palette) ? values.palette : "gruvbox",
      mode: ["system", "light", "dark"].includes(values?.mode) ? values.mode : "system",
      language: languages.includes(values?.language) ? values.language : browserLanguage,
      glass: values?.glass !== false,
      sectionIndicator: values?.sectionIndicator === true,
      stickyNavigation: values?.stickyNavigation === true,
      transparency: Number.isFinite(values?.transparency) ? percent(values.transparency, 200) : undefined,
      refraction: percent(values?.refraction, 200),
      distortion: percent(values?.distortion, 200),
      dispersion: percent(values?.dispersion, 200),
      edge: Number.isFinite(values?.edge) ? percent(values.edge, 100) : 30,
    };
  }

  function restore() {
    try {
      return normalize(JSON.parse(window.localStorage.getItem(key)));
    } catch {
      return normalize(null);
    }
  }

  let values = restore();

  function read() {
    const colorMode = values.mode === "system"
      ? (systemDark.matches ? "dark" : "light")
      : values.mode;
    const transparencyMax = colorMode === "dark" ? 200 : 100;

    return {
      ...values,
      colorMode,
      transparencyMax,
      transparency: Math.min(values.transparency ?? transparencyMax, transparencyMax),
    };
  }

  function apply() {
    const { colorMode, transparency } = read();
    root.dataset.theme = values.glass ? "liquid-glass" : values.palette;
    root.dataset.mode = colorMode;
    root.dataset.glass = values.glass ? "on" : "off";
    root.dataset.sectionIndicator = values.sectionIndicator ? "on" : "off";
    root.dataset.stickyNavigation = values.glass && values.stickyNavigation ? "on" : "off";
    root.style.setProperty("--glass-opacity", Math.max(0, 100 - transparency) + "%");
    root.style.setProperty("--glass-clarity", Math.max(0, transparency / 100 - 1));
    root.style.setProperty("--glass-dispersion", values.dispersion / 100);
  }

  function notify() {
    apply();
    document.dispatchEvent(new Event("portfolio:preferences"));
  }

  if (values.language !== "de") {
    root.setAttribute("data-locale-loading", "");
    const dictionary = document.createElement("link");
    dictionary.rel = "preload";
    dictionary.as = "script";
    dictionary.href = "translations/" + values.language + ".js";
    document.head.append(dictionary);
  }
  apply();
  systemDark.addEventListener("change", () => {
    if (values.mode === "system") notify();
  });
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) {
      values = restore();
      notify();
    }
  });

  return {
    read,
    update(changes) {
      values = normalize({ ...values, ...changes });
      try {
        window.localStorage.setItem(key, JSON.stringify(values));
      } catch {
        // The current tab can still use the selection when storage is blocked.
      }
      notify();
    },
  };
})();
