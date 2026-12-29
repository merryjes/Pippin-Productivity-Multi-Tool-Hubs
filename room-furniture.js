/* PIPPIN — PIXEL FURNITURE RENDERER */
(function () {
  "use strict";

  const P = window.PippinPixel;
  if (!P) return;

  const c = P.palette;

  function draw(canvas, type) {
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));

    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    ctx.save();
    ctx.scale(w / 100, h / 100);

    const box = (x, y, width, height, fill, outline = c.ink) => {
      P.rect(ctx, x, y, width, height, outline);
      P.rect(ctx, x + 2, y + 2, width - 4, height - 4, fill);
    };

    const shadow = (x, y, width, height) =>
      P.rect(ctx, x + 4, y + 5, width, height, "#704832");

    if (type === "bed") {
      shadow(5, 43, 90, 45);
      box(5, 40, 90, 43, "#a97958");
      box(9, 44, 82, 34, "#f7b6c8");
      box(13, 47, 25, 17, "#fff8ee");
      box(42, 47, 45, 27, "#d89ab5");
      P.rect(ctx, 42, 57, 45, 3, "#bd789a");
      P.rect(ctx, 15, 82, 8, 12, c.ink);
      P.rect(ctx, 78, 82, 8, 12, c.ink);
    }

    if (type === "bookshelf") {
      shadow(12, 8, 76, 85);
      box(10, 5, 80, 87, "#a97958");
      P.rect(ctx, 14, 34, 72, 4, c.ink);
      P.rect(ctx, 14, 62, 72, 4, c.ink);

      const colors = ["#e8839f", "#ffe58f", "#91a875", "#cbb8f0", "#d69b70"];
      [0, 1, 2].forEach(row => {
        for (let i = 0; i < 5; i++) {
          const x = 17 + i * 13;
          const y = 11 + row * 28;
          box(x, y, 10, 20, colors[(i + row) % colors.length]);
          P.rect(ctx, x + 3, y + 5, 4, 2, "#fff8ee");
        }
      });
    }

    if (type === "desk") {
      shadow(5, 35, 90, 12);
      box(5, 30, 90, 14, "#b77b52");
      P.rect(ctx, 12, 44, 7, 47, c.ink);
      P.rect(ctx, 81, 44, 7, 47, c.ink);
      P.rect(ctx, 19, 47, 62, 3, "#d69b70");
    }

    if (type === "chair") {
      shadow(20, 16, 60, 75);
      box(23, 10, 54, 43, "#d89ab5");
      box(18, 45, 64, 14, "#a97958");
      P.rect(ctx, 25, 59, 7, 32, c.ink);
      P.rect(ctx, 68, 59, 7, 32, c.ink);
    }

    if (type === "wardrobe") {
      shadow(8, 5, 84, 88);
      box(7, 4, 86, 89, "#a97958");
      P.rect(ctx, 49, 7, 3, 82, c.ink);
      P.rect(ctx, 41, 43, 4, 4, "#ffe58f");
      P.rect(ctx, 56, 43, 4, 4, "#ffe58f");
      P.rect(ctx, 12, 10, 32, 3, "#d69b70");
      P.rect(ctx, 56, 10, 32, 3, "#d69b70");
    }

    if (type === "plant") {
      P.rect(ctx, 34, 67, 32, 25, c.ink);
      P.rect(ctx, 37, 70, 26, 19, "#c58b62");
      P.rect(ctx, 45, 48, 10, 22, "#526b4b");
      P.rect(ctx, 28, 37, 19, 17, "#91a875");
      P.rect(ctx, 52, 28, 20, 19, "#91a875");
      P.rect(ctx, 38, 19, 15, 18, "#a8bd87");
      P.rect(ctx, 44, 26, 5, 5, "#d9e6b8");
    }

    if (type === "rug") {
      P.rect(ctx, 5, 20, 90, 65, c.ink);
      P.rect(ctx, 8, 23, 84, 59, "#d89ab5");
      P.rect(ctx, 13, 28, 74, 49, "#f7b6c8");
      P.rect(ctx, 19, 34, 62, 37, "#e8839f");
      P.rect(ctx, 25, 40, 50, 25, "#f7b6c8");
      P.rect(ctx, 45, 48, 10, 10, "#ffe58f");
    }

    if (type === "lamp") {
      P.rect(ctx, 44, 40, 12, 43, c.ink);
      P.rect(ctx, 35, 80, 30, 7, c.ink);
      P.rect(ctx, 25, 15, 50, 30, c.ink);
      P.rect(ctx, 30, 19, 40, 22, "#ffe58f");
      P.rect(ctx, 39, 24, 22, 3, "#fff8ee");
    }

    if (type === "laptop") {
      box(18, 18, 64, 48, "#704832");
      P.rect(ctx, 23, 23, 54, 37, "#8dadd0");
      P.rect(ctx, 28, 28, 44, 27, "#cbb8f0");
      P.rect(ctx, 5, 68, 90, 7, c.ink);
      P.rect(ctx, 10, 70, 80, 3, "#d69b70");
    }

    if (type === "notebook") {
      box(12, 18, 76, 65, "#e8839f");
      P.rect(ctx, 20, 24, 60, 53, "#fff8ee");
      for (let y = 34; y < 70; y += 10) {
        P.rect(ctx, 25, y, 48, 2, "#cbb8f0");
      }
      P.rect(ctx, 18, 24, 3, 53, "#704832");
    }

    if (type === "books") {
      box(10, 35, 80, 18, "#e8839f");
      box(17, 17, 65, 18, "#91a875");
      box(25, 0, 52, 17, "#cbb8f0");
      P.rect(ctx, 16, 41, 68, 3, "#fff8ee");
      P.rect(ctx, 23, 23, 53, 3, "#fff8ee");
    }

    ctx.restore();
  }

  function renderAll() {
    document.querySelectorAll(".prop canvas").forEach(canvas => {
      const parent = canvas.parentElement;
      if (!parent) return;

      const type = [...parent.classList].find(name =>
        ["bed", "bookshelf", "desk", "chair", "wardrobe",
         "plant", "rug", "lamp", "laptop", "notebook", "books"].includes(name)
      );

      if (type) draw(canvas, type);
    });
  }

  window.PippinFurniture = Object.freeze({
    draw,
    renderAll
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderAll);
  } else {
    renderAll();
  }

  window.addEventListener("resize", renderAll);
})();
