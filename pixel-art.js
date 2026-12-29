
/* PIPPIN — REUSABLE PIXEL ART UTILITIES */
(function (global) {
  "use strict";

  const WIDTH = 320;
  const HEIGHT = 180;

  const palette = Object.freeze({
    ink: "#4a3228",
    cream: "#fff8ee",
    paper: "#f5e8da",
    pink: "#f7b6c8",
    butter: "#ffe58f",
    lavender: "#cbb8f0",
    brown: "#8b6249",
    wood: "#b77b52",
    darkWood: "#704832",
    white: "#ffffff",
    green: "#91a875",
    darkGreen: "#526b4b"
  });

  function prepare(canvas, width = WIDTH, height = HEIGHT) {
    if (!canvas || !canvas.getContext) {
      throw new TypeError("A valid canvas element is required.");
    }

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    return ctx;
  }

  function clear(ctx, color = null) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    if (color) {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }
  }

  function pixel(ctx, x, y, color, size = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), size, size);
  }

  function rect(ctx, x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  function outlinedRect(ctx, x, y, width, height, fill, outline = palette.ink, thickness = 2) {
    rect(ctx, x, y, width, height, outline);
    rect(
      ctx,
      x + thickness,
      y + thickness,
      width - thickness * 2,
      height - thickness * 2,
      fill
    );
  }

  function line(ctx, x1, y1, x2, y2, color, thickness = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.lineCap = "square";
    ctx.beginPath();
    ctx.moveTo(Math.round(x1), Math.round(y1));
    ctx.lineTo(Math.round(x2), Math.round(y2));
    ctx.stroke();
  }

  function ellipse(ctx, x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(
      x + width / 2,
      y + height / 2,
      width / 2,
      height / 2,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  function outlinedEllipse(ctx, x, y, width, height, fill, outline = palette.ink, thickness = 2) {
    ellipse(ctx, x, y, width, height, outline);
    ellipse(
      ctx,
      x + thickness,
      y + thickness,
      width - thickness * 2,
      height - thickness * 2,
      fill
    );
  }

  function drawText(ctx, text, x, y, color = palette.ink, font = "8px monospace") {
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.textBaseline = "top";
    ctx.fillText(String(text), Math.round(x), Math.round(y));
  }

  global.PippinPixel = Object.freeze({
    WIDTH,
    HEIGHT,
    palette,
    prepare,
    clear,
    pixel,
    rect,
    outlinedRect,
    line,
    ellipse,
    outlinedEllipse,
    drawText
  });

})(window);
