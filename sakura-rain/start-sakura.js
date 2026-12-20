const SakuraClass = typeof SakuraRain === "function" ? SakuraRain : (window.SakuraRain && window.SakuraRain.SakuraRain);
if (SakuraClass) {
  new SakuraClass({
    colors: new Array("#ff4d94", "#ff99cc", "#c084fc", "#ffffff"),
    count: 160,
    speed: 0.9,
    wind: 0.4,
    size: new Array(10, 28),
    opacity: new Array(0.6, 0.98),
    zIndex: 2147483647,
    respectReducedMotion: false
  });
}
