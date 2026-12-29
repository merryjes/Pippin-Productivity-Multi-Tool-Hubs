(() => {
  "use strict";

  const canvas = document.createElement("canvas");
  canvas.id = "pippin-particles";
  canvas.setAttribute("aria-hidden", "true");

  Object.assign(canvas.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    imageRendering: "pixelated",
    zIndex: "5"
  });

  const particles = [];
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  let ctx;
  let running = false;
  let frame = 0;
  let animationId = null;

  const colors = ["#f4cf79", "#e9a0a0", "#c5a7dc", "#fff0d9"];

  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  function createParticle() {
    return {
      x: random(10, 310),
      y: random(20, 160),
      size: random(2, 4),
      speed: random(0.15, 0.45),
      color: colors[Math.floor(random(0, colors.length))],
      phase: random(0, 20)
    };
  }

  function setup() {
    const stage = document.getElementById("stage");
    if (!stage) return;

    if (!stage.contains(canvas)) stage.appendChild(canvas);

    canvas.width = 320;
    canvas.height = 180;
    ctx = canvas.getContext("2d");

    for (let i = 0; i < 15; i++) {
      particles.push(createParticle());
    }

    if (!reducedMotion.matches) start();
    else drawStatic();
  }

  function drawStatic() {
    if (!ctx) return;
    ctx.clearRect(0, 0, 320, 180);
  }

  function draw() {
    if (!ctx || !running) return;

    ctx.clearRect(0, 0, 320, 180);
    frame++;

    const night = document.body.dataset.theme === "night";

    particles.forEach((particle, index) => {
      particle.y -= particle.speed;

      if (particle.y < 15) {
        particle.y = 170;
        particle.x = random(10, 310);
      }

      const visible = Math.floor(frame / 5 + particle.phase) % 4 !== 0;

      if (visible && (night || index % 3 === 0)) {
        ctx.fillStyle = particle.color;
        ctx.fillRect(
          Math.round(particle.x),
          Math.round(particle.y),
          particle.size,
          particle.size
        );
      }
    });

    if (night) {
      for (let i = 0; i < 7; i++) {
        const x = 15 + i * 43;
        const y = 15 + ((i * 19) % 48);

        if (Math.floor(frame / 8 + i) % 3 !== 0) {
          ctx.fillStyle = "#fff0c4";
          ctx.fillRect(x, y, 3, 3);
        }
      }
    }

    animationId = requestAnimationFrame(draw);
  }

  function start() {
    if (running || reducedMotion.matches) return;
    running = true;
    draw();
  }

  function stop() {
    running = false;
    if (animationId !== null) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
    drawStatic();
  }

  function hop() {
    if (reducedMotion.matches) return;

    const bunny = document.getElementById("room-bunny-btn");
    if (!bunny) return;

    bunny.animate(
      [
        { transform: "translateY(0)" },
        { transform: "translateY(-9px)" },
        { transform: "translateY(0)" }
      ],
      {
        duration: 320,
        easing: "steps(4, end)"
      }
    );
  }

  function onMotionChange(event) {
    if (event.matches) stop();
    else start();
  }

  function cleanup() {
    stop();
    canvas.remove();
  }

  window.PippinAnimations = {
    start,
    stop,
    hop,
    cleanup,
    isRunning: () => running
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setup, { once: true });
  } else {
    setup();
  }

  reducedMotion.addEventListener("change", onMotionChange);
  window.addEventListener("pippin:themechange", () => {
    if (!running) drawStatic();
  });
})();
