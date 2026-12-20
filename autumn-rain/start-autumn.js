function createLeafImage(color) {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = color;
  ctx.translate(32, 32);
  ctx.beginPath();
  ctx.moveTo(0, -26); ctx.lineTo(7, -12); ctx.lineTo(22, -16); ctx.lineTo(15, -2);
  ctx.lineTo(26, 6); ctx.lineTo(11, 12); ctx.lineTo(14, 22); ctx.lineTo(2, 16);
  ctx.lineTo(2, 28); ctx.lineTo(-2, 28); ctx.lineTo(-2, 16); ctx.lineTo(-14, 22);
  ctx.lineTo(-11, 12); ctx.lineTo(-26, 6); ctx.lineTo(-15, -2); ctx.lineTo(-22, -16);
  ctx.lineTo(-7, -12); ctx.closePath();
  ctx.fill();
  const img = new Image();
  img.src = c.toDataURL();
  return img;
}

const autumnLeaves = new Array(
  createLeafImage("#ff5400"),
  createLeafImage("#ff9e00"),
  createLeafImage("#d00000"),
  createLeafImage("#e85d04"),
  createLeafImage("#9d0208")
);

const SakuraClass = typeof SakuraRain === "function" ? SakuraRain : (window.SakuraRain && window.SakuraRain.SakuraRain);
if (SakuraClass) {
  new SakuraClass({
    images: autumnLeaves,
    count: 200,
    speed: 0.75,
    wind: 0.45,
    size: new Array(14, 36),
    opacity: new Array(0.65, 1.0),
    zIndex: 2147483647,
    respectReducedMotion: false
  });
}
