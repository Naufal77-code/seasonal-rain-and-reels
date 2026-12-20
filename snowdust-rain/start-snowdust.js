function createSnowflakeImage(color) {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 64;
  const ctx = c.getContext("2d");
  ctx.translate(32, 32);
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.shadowColor = color;
  ctx.shadowBlur = 4;

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((Math.PI / 3) * i);
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26); ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-6, -15); ctx.lineTo(0, -21); ctx.lineTo(6, -15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(0, -13); ctx.lineTo(5, -8); ctx.stroke();
    ctx.restore();
  }
  const img = new Image();
  img.src = c.toDataURL();
  return img;
}

const snowCrystals = new Array(
  createSnowflakeImage("#ffffff"),
  createSnowflakeImage("#e0f2fe"),
  createSnowflakeImage("#bae6fd"),
  createSnowflakeImage("#7dd3fc")
);

const SakuraClass = typeof SakuraRain === "function" ? SakuraRain : (window.SakuraRain && window.SakuraRain.SakuraRain);
if (SakuraClass) {
  new SakuraClass({
    images: snowCrystals,
    count: 200,
    speed: 0.65,
    wind: 0.25,
    size: new Array(12, 34),
    opacity: new Array(0.6, 0.98),
    zIndex: 2147483647,
    respectReducedMotion: false
  });
}
