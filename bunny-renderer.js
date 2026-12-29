(() => {
  "use strict";

  const W = 160;
  const H = 160;

  const C = {
    outline: "#4a3228",
    fur: "#fff0d9",
    furShade: "#e8cdb1",
    innerEar: "#e9a8aa",
    cheek: "#e9a0a0",
    eye: "#4a3228",
    nose: "#d98591",
    highlight: "#ffffff"
  };

  function renderBunny() {
    const canvas = document.getElementById("room-bunny-image");
    if (!canvas) return;

    canvas.width = W;
    canvas.height = H;
    canvas.style.imageRendering = "pixelated";

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const px = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };

    ctx.clearRect(0, 0, W, H);

    // Soft pixel shadow
    px(43, 139, 74, 7, "rgba(74,50,40,.18)");
    px(52, 136, 56, 4, "rgba(74,50,40,.12)");

    // Ears
    px(48, 15, 23, 51, C.outline);
    px(89, 15, 23, 51, C.outline);

    px(52, 19, 15, 43, C.fur);
    px(93, 19, 15, 43, C.fur);

    px(56, 26, 7, 29, C.innerEar);
    px(97, 26, 7, 29, C.innerEar);

    // Body
    px(38, 91, 84, 48, C.outline);
    px(42, 95, 76, 40, C.fur);
    px(49, 119, 62, 16, C.furShade);

    // Feet
    px(37, 124, 39, 21, C.outline);
    px(84, 124, 39, 21, C.outline);
    px(41, 128, 31, 13, C.fur);
    px(88, 128, 31, 13, C.fur);

    // Head
    px(35, 51, 90, 78, C.outline);
    px(39, 55, 82, 70, C.fur);

    // Head highlights
    px(47, 61, 18, 4, C.highlight);
    px(44, 68, 7, 4, C.highlight);

    // Cheeks
    px(47, 99, 16, 7, C.cheek);
    px(97, 99, 16, 7, C.cheek);

    // Eyes
    px(58, 83, 8, 11, C.eye);
    px(94, 83, 8, 11, C.eye);
    px(60, 84, 3, 3, C.highlight);
    px(96, 84, 3, 3, C.highlight);

    // Nose and mouth
    px(76, 96, 8, 6, C.nose);
    px(79, 101, 3, 7, C.outline);
    px(71, 108, 8, 3, C.outline);
    px(82, 108, 8, 3, C.outline);

    // Small paws
    px(28, 104, 14, 22, C.outline);
    px(31, 108, 8, 14, C.fur);
    px(118, 104, 14, 22, C.outline);
    px(121, 108, 8, 14, C.fur);

    // Tiny bow
    px(104, 57, 10, 10, "#d88eaa");
    px(114, 54, 12, 13, "#d88eaa");
    px(114, 64, 12, 10, "#c77998");
    px(110, 61, 7, 6, "#f5c4d2");
  }

  function refresh() {
    renderBunny();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", refresh, { once: true });
  } else {
    refresh();
  }

  window.addEventListener("resize", refresh);

  // Expose a small renderer API for the upcoming pose system.
  window.PippinBunny = {
    render: renderBunny,
    refresh
  };
})();
