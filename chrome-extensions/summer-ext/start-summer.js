(function () {
  const CANVAS_ID = "seasonal-summer-canvas";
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
      windVX += mouseVX * 0.04;
      windVY += mouseVY * 0.04;
    }
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    mouseX = e.clientX;
    mouseY = e.clientY;
  }, { passive: true });

  const fireflyColors = [
    { core: "#fff7b2", glow: "rgba(255, 214, 64, 0.85)", outer: "rgba(255, 185, 20, 0)" },
    { core: "#eaffb8", glow: "rgba(176, 255, 64, 0.85)", outer: "rgba(120, 235, 30, 0)" }
  ];

  const dofConfigs = [
    { layer: 0, blur: "blur(4.5px)", scaleMin: 0.65, scaleMax: 0.9, alpha: 0.6, count: 14 },
    { layer: 1, blur: "blur(1.4px)", scaleMin: 0.9, scaleMax: 1.2, alpha: 0.85, count: 16 },
    { layer: 2, blur: "none", scaleMin: 1.15, scaleMax: 1.5, alpha: 1.0, count: 12 }
  ];

  function createFirefly(dof) {
    const col = fireflyColors[Math.floor(Math.random() * fireflyColors.length)];
    const scale = dof.scaleMin + Math.random() * (dof.scaleMax - dof.scaleMin);
    const heading = Math.random() * Math.PI * 2;
    const speed = 0.55 + Math.random() * 0.85;
    return {
      dof: dof,
      col: col,
      x: Math.random() * width,
      y: Math.random() * height,
      heading: heading,
      turnRate: (Math.random() - 0.5) * 0.045,
      speed: speed,
      vx: Math.cos(heading) * speed,
      vy: Math.sin(heading) * speed,
      windX: 0,
      windY: 0,
      radius: (4.5 + Math.random() * 4.5) * scale,
      pulsePhase: Math.random() * Math.PI * 2,
      pulseSpeed: 0.018 + Math.random() * 0.022,
      tumbleAngle: heading
    };
  }

  const fireflies = [];
  for (let i = 0; i < dofConfigs.length; i++) {
    const cfg = dofConfigs[i];
    for (let j = 0; j < cfg.count; j++) {
      fireflies.push(createFirefly(cfg));
    }
  }

  function drawFirefly(f, glowLevel) {
    const outerRadius = f.radius * (3.4 + glowLevel * 2.2);

    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.globalAlpha = f.dof.alpha * (0.28 + 0.72 * glowLevel);

    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, outerRadius);
    grad.addColorStop(0, f.col.core);
    grad.addColorStop(0.32, f.col.glow);
    grad.addColorStop(1, f.col.outer);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, outerRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(f.tumbleAngle);
    ctx.fillStyle = f.col.core;
    ctx.beginPath();
    ctx.ellipse(0, 0, f.radius * 0.65, f.radius * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function renderLayer(layerIndex) {
    const cfg = dofConfigs[layerIndex];
    ctx.save();
    ctx.filter = cfg.blur;
    for (let i = 0; i < fireflies.length; i++) {
      const f = fireflies[i];
      if (f.dof.layer !== layerIndex) continue;

      f.pulsePhase += f.pulseSpeed;
      const rawPulse = 0.5 + 0.5 * Math.sin(f.pulsePhase);
      const glowLevel = rawPulse * rawPulse;

      if (Math.random() < 0.025) {
        f.turnRate = (Math.random() - 0.5) * 0.065;
      }
      f.heading += f.turnRate;
      f.tumbleAngle = f.heading + Math.sin(f.pulsePhase * 1.3) * 0.25;

      const baseVX = Math.cos(f.heading) * f.speed;
      const baseVY = Math.sin(f.heading) * f.speed;

      const dx = f.x - mouseX;
      const dy = f.y - mouseY;
      const distSq = dx * dx + dy * dy;
      const radius = 160;

      if (distSq < radius * radius && distSq > 0.01) {
        const dist = Math.sqrt(distSq);
        const falloff = (1 - dist / radius);
        const push = falloff * falloff * 1.5;
        f.windX += (dx / dist) * push + mouseVX * falloff * 0.14;
        f.windY += (dy / dist) * push + mouseVY * falloff * 0.14;
      }

      f.windX += windVX * 0.03;
      f.windY += windVY * 0.03;

      f.windX *= 0.94;
      f.windY *= 0.94;

      f.vx = f.vx * 0.9 + baseVX * 0.1;
      f.vy = f.vy * 0.9 + baseVY * 0.1;

      f.x += f.vx + f.windX;
      f.y += f.vy + f.windY;

      const margin = 45;
      if (f.x < -margin) f.x = width + margin;
      if (f.x > width + margin) f.x = -margin;
      if (f.y < -margin) f.y = height + margin;
      if (f.y > height + margin) f.y = -margin;

      drawFirefly(f, glowLevel);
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
