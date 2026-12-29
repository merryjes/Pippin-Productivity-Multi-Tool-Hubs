(() => {
  "use strict";

  const STORAGE_KEY = "pippin-room-theme";

  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === "night" || saved === "day" ? saved : "day";
    } catch {
      return "day";
    }
  }

  let currentTheme = getSavedTheme();

  function applyTheme(theme) {
    if (!["day", "night"].includes(theme)) return false;

    currentTheme = theme;

    document.documentElement.dataset.theme = theme;
    document.body.dataset.theme = theme;
    document.body.classList.toggle("night", theme === "night");
    document.body.classList.toggle("day", theme === "day");

    document.querySelectorAll(
      "[data-theme-toggle], #day-night-toggle"
    ).forEach(button => {
      button.setAttribute("aria-pressed", String(theme === "night"));
      button.setAttribute(
        "aria-label",
        theme === "night" ? "Switch to daytime" : "Switch to nighttime"
      );
    });

    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // The theme still works for this session if storage is unavailable.
    }

    window.dispatchEvent(new CustomEvent("pippin:themechange", {
      detail: { theme }
    }));

    return true;
  }

  function toggleTheme() {
    applyTheme(currentTheme === "day" ? "night" : "day");
  }

  function setup() {
    applyTheme(currentTheme);

    document.querySelectorAll(
      "[data-theme-toggle], #day-night-toggle"
    ).forEach(button => {
      button.addEventListener("click", toggleTheme);
    });
  }

  window.PippinTheme = {
    set: applyTheme,
    toggle: toggleTheme,
    get: () => currentTheme
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setup, { once: true });
  } else {
    setup();
  }
})();
