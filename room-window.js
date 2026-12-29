(() => {
  "use strict";

  const W = 100;
  const H = 100;

  function drawWindow() {
    const room = document.querySelector(".prop.window");
    if (!room) return;

    let canvas = room.querySelector("canvas[data-pippin-window]");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.dataset.pippinWindow = "true";
      room.appendChild(canvas);
    }

    canvas.width = W;
    canvas.height = H;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.imageRendering = "pixelated";

    const ctx = canvas.getContext("2d");
    const night = document.body.classList.contains("night") ||
      document.body.dataset.theme === "night" ||
      document.documentElement.dataset.theme === "night";

    const pixel = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };

    ctx.clearRect(0, 0, W, H);

    // Outer wooden frame
    pixel(5, 5, 90, 90, "#4a3228");
    pixel(9, 9, 82, 82, "#f2c98e");

    // Sky
    pixel(13, 13, 74, 74, night ? "#29294f" : "#91c9dc");

    // Clouds
    if (!night) {
      pixel(19, 25, 17, 5, "#fff0d4");
      pixel(25, 20, 9, 5, "#fff0d4");
      pixel(60, 38, 19, 5, "#fff0d4");
      pixel(66, 33, 9, 5, "#fff0d4");
    }

    // Sun or moon
    if (night) {
      pixel(61, 22, 18, 18, "#f6e5ad");
      pixel(67, 18, 12, 5, "#f6e5ad");
      pixel(68, 26, 10, 12, "#29294f");
      pixel(20, 20, 3, 3, "#fff0c4");
      pixel(43, 31, 3, 3, "#fff0c4");
      pixel(82, 48, 3, 3, "#fff0c4");
      pixel(28, 46, 3, 3, "#fff0c4");
    } else {
      pixel(65, 19, 15, 15, "#ffe18a");
      pixel(69, 15, 7, 4, "#ffe18a");
    }

    // Distant hills
    pixel(13, 65, 74, 22, night ? "#45466d" : "#8aaf86");
    pixel(13, 73, 74, 14, night ? "#353956" : "#739a76");
    pixel(13, 80, 74, 7, night ? "#292d49" : "#5f8668");

    // Tiny houses
    pixel(25, 61, 12, 13, night ? "#55506a" : "#d89c78");
    pixel(23, 57, 16, 5, night ? "#39334f" : "#9e6958");
    pixel(29, 67, 4, 7, "#f5d9a5");

    pixel(57, 67, 13, 10, night ? "#55506a" : "#d9ad83");
    pixel(55, 63, 17, 5, night ? "#39334f" : "#9e6958");

    // Window crossbars
    pixel(47, 9, 6, 82, "#4a3228");
    pixel(9, 47, 82, 6, "#4a3228");

    // Frame highlights
    pixel(9, 9, 82, 3, "#fff0d4");
    pixel(9, 9, 3, 82, "#fff0d4");
    pixel(88, 12, 3, 76, "#a87556");
    pixel(12, 88, 76, 3, "#a87556");
  }

  function refresh() {
    drawWindow();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", refresh, { once: true });
  } else {
    refresh();
  }

  const observer = new MutationObserver(refresh);
  observer.observe(document.body, {
    attributes: true,
    attributeFilter: ["class", "data-theme"]
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "data-theme"]
  });

  window.addEventListener("resize", refresh);
})();
