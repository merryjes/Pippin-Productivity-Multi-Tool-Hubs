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
    highlight: "#ffffff",
    accent: "#d88eaa"
  };

  const poses = [
    "idle",
    "waving",
    "happy",
    "studying",
    "excited",
    "sleeping"
  ];

  let currentPose = "idle";
  let frame = 0;
  let animation = null;


  let equippedAccessory = "bow";

  function drawAccessory(px) {
    if (equippedAccessory === "bow") {
      px(104,57,10,10,C.accent);
      px(114,54,12,13,C.accent);
      px(114,64,12,10,"#c77998");
      px(110,61,7,6,"#f5c4d2");
    } else if (equippedAccessory === "glasses") {
      px(51,79,25,20,C.outline);
      px(84,79,25,20,C.outline);
      px(55,83,17,12,"#b9d6dc");
      px(88,83,17,12,"#b9d6dc");
      px(76,86,8,4,C.outline);
    } else if (equippedAccessory === "flower-crown") {
      px(43,49,74,6,"#739a76");
      for (const [x,y,color] of [
        [48,43,"#e99ba9"],[62,39,"#f4cf79"],
        [77,42,"#b7a5d5"],[92,39,"#e99ba9"],
        [106,44,"#f4cf79"]
      ]) {
        px(x,y,9,9,color);
        px(x+3,y+3,3,3,"#fff0d9");
      }
    } else if (equippedAccessory === "hat") {
      px(44,42,72,12,C.outline);
      px(51,25,58,20,C.outline);
      px(55,29,50,13,"#a78bc5");
      px(44,42,72,6,"#c5a7dc");
      px(76,29,12,7,"#f4cf79");
    }
  }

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
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    };

    ctx.clearRect(0, 0, W, H);

    const sleeping = currentPose === "sleeping";
    const excited = currentPose === "excited";
    const waving = currentPose === "waving";
    const studying = currentPose === "studying";
    const happy = currentPose === "happy";

    const hop = excited ? (frame % 2 ? -7 : 0) : 0;
    const breathing = currentPose === "idle" ? (frame % 2 ? -1 : 0) : 0;

    ctx.save();
    ctx.translate(0, hop + breathing);

    // Ground shadow
    px(43, 139 - hop, 74, 7, "rgba(74,50,40,.18)");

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
    if (sleeping) {
      px(56, 88, 12, 3, C.outline);
      px(92, 88, 12, 3, C.outline);
    } else if (happy) {
      px(56, 87, 12, 4, C.outline);
      px(92, 87, 12, 4, C.outline);
      px(56, 84, 4, 3, C.outline);
      px(100, 84, 4, 3, C.outline);
    } else {
      px(58, 83, 8, 11, C.eye);
      px(94, 83, 8, 11, C.eye);
      px(60, 84, 3, 3, C.highlight);
      px(96, 84, 3, 3, C.highlight);
    }

    // Nose
    px(76, 96, 8, 6, C.nose);

    // Mouth
    if (happy || excited) {
      px(75, 104, 10, 3, C.outline);
      px(77, 107, 6, 5, C.outline);
      px(79, 108, 3, 2, "#e9a0a0");
    } else if (sleeping) {
      px(78, 105, 5, 3, C.outline);
    } else {
      px(79, 101, 3, 7, C.outline);
      px(71, 108, 8, 3, C.outline);
      px(82, 108, 8, 3, C.outline);
    }

    // Paws
    px(28, 104, 14, 22, C.outline);
    px(31, 108, 8, 14, C.fur);
    px(118, 104, 14, 22, C.outline);
    px(121, 108, 8, 14, C.fur);

    // Waving paw
    if (waving) {
      px(116, 81, 19, 24, C.outline);
      px(120, 85, 11, 16, C.fur);
      px(125, 76, 5, 9, C.fur);
    }

    // Studying book
    if (studying) {
      px(52, 116, 56, 22, C.outline);
      px(56, 120, 23, 14, "#d9a16f");
      px(81, 120, 23, 14, "#f1c98f");
      px(79, 119, 3, 16, C.outline);
      px(60, 124, 13, 2, "#fff0d9");
      px(86, 124, 13, 2, "#fff0d9");
    }

    drawAccessory(px);

    ctx.restore();

    // Floating sleep symbols
    if (sleeping) {
      const lift = frame % 3;
      px(112, 38 - lift, 12, 3, "#8c7da9");
      px(119, 38 - lift, 3, 8, "#8c7da9");
      px(112, 46 - lift, 12, 3, "#8c7da9");

      px(128, 25 - lift, 9, 3, "#8c7da9");
      px(134, 25 - lift, 3, 6, "#8c7da9");
      px(128, 31 - lift, 9, 3, "#8c7da9");
    }

    // Excited sparkles
    if (excited) {
      const sparkle = frame % 2 ? "#f4cf79" : "#fff0d9";
      px(22, 51, 5, 5, sparkle);
      px(18, 53, 13, 2, sparkle);
      px(24, 47, 2, 13, sparkle);
      px(132, 60, 5, 5, sparkle);
      px(128, 62, 13, 2, sparkle);
      px(134, 56, 2, 13, sparkle);
    }

    // Happy hearts
    if (happy) {
      const heart = frame % 2 ? "#e99ba9" : "#d98591";
      px(20, 59, 5, 5, heart);
      px(27, 59, 5, 5, heart);
      px(23, 64, 6, 5, heart);
      px(126, 59, 5, 5, heart);
      px(133, 59, 5, 5, heart);
      px(129, 64, 6, 5, heart);
    }
  }

  function setPose(pose) {
    if (!poses.includes(pose)) return false;

    currentPose = pose;
    frame = 0;
    renderBunny();
    return true;
  }

  function startAnimation() {
    if (animation) clearInterval(animation);

    animation = setInterval(() => {
      frame++;
      renderBunny();
    }, 280);
  }

  function refresh() {
    renderBunny();
  }

  function destroy() {
    if (animation) clearInterval(animation);
    animation = null;
  }

  window.PippinBunny = {
    render: renderBunny,
    refresh,
    setPose,
    getPose: () => currentPose,
    setAccessory: (name) => {
      const allowed = ["bow", "glasses", "flower-crown", "hat", "none"];
      if (!allowed.includes(name)) return false;
      equippedAccessory = name === "none" ? null : name;
      renderBunny();
      return true;
    },
    getAccessory: () => equippedAccessory || "none",

    getPoses: () => [...poses],
    destroy
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      refresh();
      startAnimation();
    }, { once: true });
  } else {
    refresh();
    startAnimation();
  }

  window.addEventListener("resize", refresh);
})();
