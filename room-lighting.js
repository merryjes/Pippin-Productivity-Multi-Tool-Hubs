(() => {
  "use strict";

  const KEY = "pippin-lamp-enabled";
  let lampEnabled = true;
  let canvas;
  let ctx;
  let width = 320;
  let height = 180;

  try {
    lampEnabled = localStorage.getItem(KEY) !== "false";
  } catch {}

  function prepare() {
    canvas = document.getElementById("lamp-glow");

    if (!canvas) {
      const stage = document.getElementById("stage");
      if (!stage) return false;

      canvas = document.createElement("canvas");
      canvas.id = "lamp-glow";
      stage.appendChild(canvas);
    }

    width = 320;
    height = 180;
    canvas.width = width;
    canvas.height = height;

    canvas.style.position = "absolute";
    canvas.style.inset = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.pointerEvents = "none";
    canvas.style.imageRendering = "pixelated";
    canvas.style.zIndex = "4";

    ctx = canvas.getContext("2d");
    return !!ctx;
  }

  function pixelGlow(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function draw() {
    if (!ctx && !prepare()) return;

    ctx.clearRect(0, 0, width, height);

    const night = document.body.dataset.theme === "night";

    if (night) {
      pixelGlow(0, 0, width, height, "rgba(32, 27, 61, .23)");
    }

    if (!lampEnabled) return;

    // Warm lamp glow, built in stepped pixel layers.
    const layers = [
      [105, 50, 110, 105, "rgba(255, 195, 111, .035)"],
      [119, 59, 82, 80, "rgba(255, 195, 111, .045)"],
      [133, 69, 55, 56, "rgba(255, 195, 111, .055)"],
      [145, 79, 30, 30, "rgba(255, 215, 145, .075)"]
    ];

    for (const [x, y, w, h, color] of layers) {
      pixelGlow(x, y, w, h, color);
    }

    // Small lamp core.
    pixelGlow(151, 83, 14, 10, "rgba(255, 226, 166, .11)");
  }

  function setLamp(enabled) {
    lampEnabled = Boolean(enabled);

    try {
      localStorage.setItem(KEY, String(lampEnabled));
    } catch {}

    document.body.dataset.lamp = lampEnabled ? "on" : "off";

    document.querySelectorAll("[data-lamp-toggle]").forEach(button => {
      button.setAttribute("aria-pressed", String(lampEnabled));
    });

    draw();
  }

  function toggleLamp() {
    setLamp(!lampEnabled);
  }

  function setup() {
    prepare();
    setLamp(lampEnabled);

    document.querySelectorAll("[data-lamp-toggle]").forEach(button => {
      button.addEventListener("click", toggleLamp);
    });

    window.addEventListener("pippin:themechange", draw);
    window.addEventListener("resize", draw);
    draw();
  }

  window.PippinLighting = {
    draw,
    setLamp,
    toggleLamp,
    isLampOn: () => lampEnabled
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setup, { once: true });
  } else {
    setup();
  }
})();
