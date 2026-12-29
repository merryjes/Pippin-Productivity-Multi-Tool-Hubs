/* PIPPIN — PIXEL BEDROOM BACKGROUND */
(function () {
  "use strict";

  function drawBedroom() {
    const canvas = document.getElementById("room-background");
    const P = window.PippinPixel;

    if (!canvas || !P) return;

    const ctx = P.prepare(canvas, 320, 180);
    const c = P.palette;

    // Upper bedroom wall
    P.clear(ctx, "#ead9d0");
    P.rect(ctx, 0, 0, 320, 112, "#ead9d0");

    // Subtle wall color variation
    P.rect(ctx, 0, 0, 320, 5, "#f5e8da");
    P.rect(ctx, 0, 5, 320, 2, "#e5d0c4");
    P.rect(ctx, 0, 104, 320, 4, "#d5b9aa");

    // Small decorative wall pixels
    const wallPixels = [
      [18, 18, "#f5e8da"], [25, 18, "#f5e8da"],
      [290, 25, "#f5e8da"], [297, 25, "#f5e8da"],
      [44, 72, "#dfc9bd"], [51, 72, "#dfc9bd"],
      [270, 82, "#dfc9bd"], [277, 82, "#dfc9bd"]
    ];

    wallPixels.forEach(([x, y, color]) => P.rect(ctx, x, y, 3, 3, color));

    // Baseboard separating wall and floor
    P.rect(ctx, 0, 108, 320, 5, "#704832");
    P.rect(ctx, 0, 108, 320, 2, "#a97958");
    P.rect(ctx, 0, 111, 320, 2, "#4a3228");

    // Wooden floor
    P.rect(ctx, 0, 113, 320, 67, "#b77b52");

    // Floorboard rows
    for (let y = 117; y < 180; y += 12) {
      P.rect(ctx, 0, y, 320, 1, "#704832");
      P.rect(ctx, 0, y + 1, 320, 1, "#c58b62");
    }

    // Alternating board divisions
    for (let y = 113, row = 0; y < 180; y += 12, row++) {
      const offset = row % 2 === 0 ? 38 : 190;
      P.rect(ctx, offset, y, 1, 12, "#80543b");
      P.rect(ctx, offset + 1, y, 1, 12, "#c58b62");
    }

    // Soft highlights on the wood
    for (let x = 8; x < 320; x += 48) {
      P.rect(ctx, x, 122, 12, 1, "#d69b70");
      P.rect(ctx, x + 20, 146, 8, 1, "#d69b70");
      P.rect(ctx, x + 8, 169, 10, 1, "#d69b70");
    }

    // Dark lower edge
    P.rect(ctx, 0, 178, 320, 2, "#704832");
  }

  window.PippinRoomBackground = Object.freeze({
    draw: drawBedroom
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", drawBedroom);
  } else {
    drawBedroom();
  }

  window.addEventListener("resize", drawBedroom);
})();
