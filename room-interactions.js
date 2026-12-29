(() => {
  "use strict";

  const actions = {
    desk: () => openView("notes"),
    clock: () => openView("timer"),
    bookshelf: () => openView("flashcards"),
    wardrobe: () => openView("inventory"),
    window: toggleDayNight,
    bed: () => window.PippinBunny?.setPose("sleeping"),
    laptop: () => openView("study")
  };

  function openView(view) {
    const button = document.querySelector(
      `[data-view="${view}"], [data-screen="${view}"], #nav-${view}`
    );

    if (button) {
      button.click();
      return;
    }

    const panel = document.getElementById(view);
    if (panel) {
      document.querySelectorAll(".panel.active").forEach(el => {
        el.classList.remove("active");
      });
      panel.classList.add("active");
    }
  }

  function toggleDayNight() {
    const toggle = document.querySelector(
      "#day-night-toggle, [data-action='toggle-light'], [data-theme-toggle]"
    );

    if (toggle) {
      toggle.click();
      return;
    }

    const body = document.body;
    const night = body.dataset.theme !== "night";
    body.dataset.theme = night ? "night" : "day";
    body.classList.toggle("night", night);
  }

  function setup() {
    Object.entries(actions).forEach(([name, action]) => {
      const prop = document.querySelector(`.prop.${name}`);
      if (!prop) return;

      prop.classList.add("interactive-prop");
      prop.setAttribute("role", "button");
      prop.setAttribute("tabindex", "0");
      prop.setAttribute("aria-label", `Open ${name}`);

      prop.addEventListener("click", action);
      prop.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          action();
        }
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setup, { once: true });
  } else {
    setup();
  }
})();
