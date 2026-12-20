function createFirefly(coreColor, glowColor) {
  const c = document.createElement("canvas");
  c.width = 48; c.height = 48;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(24, 24, 1, 24, 24, 22);
  grad.addColorStop(0, coreColor);
  grad.addColorStop(0.35, glowColor);
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(24, 24, 22, 0, Math.PI * 2); ctx.fill();
  const img = new Image(); img.src = c.toDataURL(); return img;
}

function createDandelion() {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 64;
  const ctx = c.getContext("2d");
  ctx.translate(32, 32);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(0, 22); ctx.lineTo(0, -4); ctx.stroke();
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.25;
    ctx.beginPath(); ctx.moveTo(0, -4);
    ctx.lineTo(Math.sin(a) * 20, -4 - Math.cos(a) * 18);
    ctx.stroke();
  }
  const img = new Image(); img.src = c.toDataURL(); return img;
}

const summerItems = new Array(
  createFirefly("#ffffff", "rgba(255, 214, 10, 0.85)"),
  createFirefly("#f0fff0", "rgba(173, 255, 47, 0.8)"),
  createDandelion(),
  createDandelion()
);

const SakuraClass = typeof SakuraRain === "function" ? SakuraRain : (window.SakuraRain && window.SakuraRain.SakuraRain);
if (SakuraClass) {
  new SakuraClass({
    images: summerItems,
    count: 200,
    speed: 0.5,
    wind: 0.35,
    size: new Array(12, 32),
    opacity: new Array(0.65, 1.0),
    zIndex: 2147483647,
    respectReducedMotion: false
  });
}
