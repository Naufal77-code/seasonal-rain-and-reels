(function () {
  const CANVAS_ID = "seasonal-sakura-canvas";
  if (document.getElementById(CANVAS_ID)) return;

  const canvas = document.createElement("canvas");
  canvas.id = CANVAS_ID;
  const ctx = canvas.getContext("2d");

  canvas.style.position = "fixed";
  canvas.style.top = "0";
  canvas.style.left = "0";
  canvas.style.width = "100vw";
  canvas.style.height = "100vh";
  canvas.style.pointerEvents = "none";
  canvas.style.zIndex = "2147483647";
  canvas.style.background = "transparent";

  function attachCanvas() {
    if (document.body && !document.getElementById(CANVAS_ID)) {
      document.body.appendChild(canvas);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attachCanvas);
  } else {
    attachCanvas();
  }

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    width = window.innerWidth || document.documentElement.clientWidth || 1280;
    height = window.innerHeight || document.documentElement.clientHeight || 720;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener("resize", resize);

  let mouseX = -9999;
  let mouseY = -9999;
  let lastMouseX = null;
  let lastMouseY = null;
  let mouseVX = 0;
  let mouseVY = 0;
  let windVX = 0;
  let windVY = 0;

  window.addEventListener("mousemove", function (e) {
    if (lastMouseX !== null && lastMouseY !== null) {
      const rawVX = e.clientX - lastMouseX;
      const rawVY = e.clientY - lastMouseY;
      mouseVX = mouseVX * 0.65 + rawVX * 0.35;
      mouseVY = mouseVY * 0.65 + rawVY * 0.35;
      windVX += mouseVX * 0.045;
      windVY += mouseVY * 0.03;
    }
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    mouseX = e.clientX;
    mouseY = e.clientY;
  }, { passive: true });

  const palettes = [
    { base: "#ff4fa3", mid: "#ff85c2", edge: "#ffe6f2" },
    { base: "#ff9ec4", mid: "#ffc2d9", edge: "#fff0f6" },
    { base: "#b84dff", mid: "#d48cff", edge: "#f5e6ff" },
    { base: "#ffffff", mid: "#ffeef6", edge: "#ffffff" }
  ];

  const dofConfigs = [
    { layer: 0, blur: "blur(3.6px)", scaleMin: 0.55, scaleMax: 0.78, speedMin: 0.55, speedMax: 0.95, alpha: 0.55, count: 14 },
    { layer: 1, blur: "blur(1.1px)", scaleMin: 0.85, scaleMax: 1.15, speedMin: 1.0, speedMax: 1.55, alpha: 0.82, count: 16 },
    { layer: 2, blur: "none", scaleMin: 1.2, scaleMax: 1.55, speedMin: 1.55, speedMax: 2.25, alpha: 0.96, count: 12 }
  ];

  function createPetal(dof, randomY) {
    const pal = palettes[Math.floor(Math.random() * palettes.length)];
    const size = (11 + Math.random() * 9) * (dof.scaleMin + Math.random() * (dof.scaleMax - dof.scaleMin));
    return {
      dof: dof,
      pal: pal,
      x: Math.random() * (width + 160) - 80,
      y: randomY ? Math.random() * height : -30 - Math.random() * 140,
      vx: (Math.random() - 0.5) * 0.8,
      vy: dof.speedMin + Math.random() * (dof.speedMax - dof.speedMin),
      windX: 0,
      windY: 0,
      size: size,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.012 + Math.random() * 0.018,
      rotZ: Math.random() * Math.PI * 2,
      rotZSpeed: (Math.random() - 0.5) * 0.03,
      tumbleX: Math.random() * Math.PI * 2,
      tumbleY: Math.random() * Math.PI * 2,
      tumbleXSpeed: 0.02 + Math.random() * 0.035,
      tumbleYSpeed: 0.018 + Math.random() * 0.03
    };
  }

  const petals = [];
  for (let i = 0; i < dofConfigs.length; i++) {
    const cfg = dofConfigs[i];
    for (let j = 0; j < cfg.count; j++) {
      petals.push(createPetal(cfg, true));
    }
  }

  function drawSakuraPetal(p) {
    const s = p.size;
    const cosX = Math.cos(p.tumbleX);
    const cosY = Math.cos(p.tumbleY);
    const scaleX = Math.max(0.22, Math.abs(cosX));
    const scaleY = Math.max(0.35, Math.abs(cosY));

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotZ);
    ctx.scale(scaleX, scaleY);
    ctx.globalAlpha = p.dof.alpha;

    const grad = ctx.createRadialGradient(0, -s * 0.15, s * 0.08, 0, 0, s * 1.15);
    grad.addColorStop(0, p.pal.edge);
    grad.addColorStop(0.45, p.pal.mid);
    grad.addColorStop(1, p.pal.base);

    ctx.beginPath();
    ctx.moveTo(0, s * 0.85);
    ctx.bezierCurveTo(-s * 0.85, s * 0.45, -s * 0.95, -s * 0.55, -s * 0.16, -s * 0.85);
    ctx.lineTo(0, -s * 0.52);
    ctx.lineTo(s * 0.16, -s * 0.85);
    ctx.bezierCurveTo(s * 0.95, -s * 0.55, s * 0.85, s * 0.45, 0, s * 0.85);
    ctx.closePath();

    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = Math.max(0.6, s * 0.035);
    ctx.beginPath();
    ctx.moveTo(0, s * 0.72);
    ctx.quadraticCurveTo(0, 0, 0, -s * 0.48);
    ctx.moveTo(0, s * 0.25);
    ctx.quadraticCurveTo(-s * 0.25, -s * 0.05, -s * 0.42, -s * 0.28);
    ctx.moveTo(0, s * 0.25);
    ctx.quadraticCurveTo(s * 0.25, -s * 0.05, s * 0.42, -s * 0.28);
    ctx.stroke();

    ctx.restore();
  }

  function renderLayer(layerIndex) {
    const cfg = dofConfigs[layerIndex];
    ctx.save();
    ctx.filter = cfg.blur;
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      if (p.dof.layer !== layerIndex) continue;

      p.swayPhase += p.swaySpeed;
      p.rotZ += p.rotZSpeed;
      p.tumbleX += p.tumbleXSpeed;
      p.tumbleY += p.tumbleYSpeed;

      const dx = p.x - mouseX;
      const dy = p.y - mouseY;
      const distSq = dx * dx + dy * dy;
      const radius = 155;

      if (distSq < radius * radius && distSq > 0.01) {
        const dist = Math.sqrt(distSq);
        const falloff = (1 - dist / radius);
        const push = falloff * falloff * 1.45;
        p.windX += (dx / dist) * push + mouseVX * falloff * 0.14;
        p.windY += (dy / dist) * push + mouseVY * falloff * 0.1;
      }

      p.windX += windVX * 0.03;
      p.windY += windVY * 0.02;

      p.windX *= 0.94;
      p.windY *= 0.94;

      const swayX = Math.cos(p.swayPhase) * 0.75;
      p.x += p.vx + swayX + p.windX;
      p.y += p.vy + p.windY;

      if (p.y > height + 40 || p.x < -120 || p.x > width + 120) {
        const fresh = createPetal(p.dof, false);
        fresh.windX = windVX * 0.35;
        petals[i] = fresh;
      }

      drawSakuraPetal(p);
    }
    ctx.restore();
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);
    mouseVX *= 0.85;
    mouseVY *= 0.85;
    windVX *= 0.95;
    windVY *= 0.95;

    renderLayer(0);
    renderLayer(1);
    renderLayer(2);

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
})();
