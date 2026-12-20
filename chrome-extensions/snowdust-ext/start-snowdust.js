(function () {
  const CANVAS_ID = "seasonal-snowdust-canvas";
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
      windVY += mouseVY * 0.025;
    }
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    mouseX = e.clientX;
    mouseY = e.clientY;
  }, { passive: true });

  const dofConfigs = [
    { layer: 0, blur: "blur(4px)", scaleMin: 0.6, scaleMax: 0.85, speedMin: 0.45, speedMax: 0.8, alpha: 0.55, crystalCount: 7, dustCount: 28 },
    { layer: 1, blur: "blur(1.2px)", scaleMin: 0.85, scaleMax: 1.15, speedMin: 0.85, speedMax: 1.35, alpha: 0.82, crystalCount: 9, dustCount: 24 },
    { layer: 2, blur: "none", scaleMin: 1.15, scaleMax: 1.5, speedMin: 1.3, speedMax: 1.9, alpha: 0.96, crystalCount: 8, dustCount: 18 }
  ];

  function createParticle(dof, kind, randomY) {
    const scale = dof.scaleMin + Math.random() * (dof.scaleMax - dof.scaleMin);
    return {
      dof: dof,
      kind: kind,
      x: Math.random() * (width + 160) - 80,
      y: randomY ? Math.random() * height : -25 - Math.random() * 140,
      vx: (Math.random() - 0.5) * 0.6,
      vy: dof.speedMin + Math.random() * (dof.speedMax - dof.speedMin),
      windX: 0,
      windY: 0,
      radius: (kind === "crystal" ? 11 + Math.random() * 9 : 2.2 + Math.random() * 4.5) * scale,
      rotZ: Math.random() * Math.PI * 2,
      rotZSpeed: (Math.random() - 0.5) * 0.022,
      tumble: Math.random() * Math.PI * 2,
      tumbleSpeed: 0.015 + Math.random() * 0.02,
      shimmerPhase: Math.random() * Math.PI * 2,
      shimmerSpeed: 0.03 + Math.random() * 0.04
    };
  }

  const particles = [];
  for (let i = 0; i < dofConfigs.length; i++) {
    const cfg = dofConfigs[i];
    for (let j = 0; j < cfg.crystalCount; j++) {
      particles.push(createParticle(cfg, "crystal", true));
    }
    for (let k = 0; k < cfg.dustCount; k++) {
      particles.push(createParticle(cfg, "dust", true));
    }
  }

  function drawDendriticCrystal(p, shimmer) {
    const r = p.radius;
    const tilt = Math.max(0.45, Math.abs(Math.cos(p.tumble)));

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotZ);
    ctx.scale(1, tilt);
    ctx.globalAlpha = p.dof.alpha * (0.78 + 0.22 * shimmer);

    ctx.strokeStyle = "#eaf6ff";
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(0.9, r * 0.075);

    for (let arm = 0; arm < 6; arm++) {
      ctx.save();
      ctx.rotate((Math.PI / 3) * arm);

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.stroke();

      const branchLevels = [0.38, 0.65, 0.85];
      for (let b = 0; b < branchLevels.length; b++) {
        const t = branchLevels[b];
        const yPos = -r * t;
        const bLen = r * (0.34 - b * 0.07);

        ctx.beginPath();
        ctx.moveTo(0, yPos);
        ctx.lineTo(-bLen * 0.72, yPos - bLen * 0.68);
        ctx.moveTo(0, yPos);
        ctx.lineTo(bLen * 0.72, yPos - bLen * 0.68);
        ctx.stroke();
      }

      ctx.restore();
    }

    if (shimmer > 0.65) {
      const sparkAlpha = (shimmer - 0.65) * 2.2 * p.dof.alpha;
      ctx.fillStyle = "rgba(220, 244, 255, " + Math.min(1, sparkAlpha) + ")";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawSnowDust(p, shimmer) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.globalAlpha = p.dof.alpha * (0.65 + 0.35 * shimmer);

    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.radius);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.55, "rgba(218, 240, 255, 0.8)");
    grad.addColorStop(1, "rgba(180, 220, 255, 0)");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function renderLayer(layerIndex) {
    const cfg = dofConfigs[layerIndex];
    ctx.save();
    ctx.filter = cfg.blur;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.dof.layer !== layerIndex) continue;

      p.rotZ += p.rotZSpeed;
      p.tumble += p.tumbleSpeed;
      p.shimmerPhase += p.shimmerSpeed;
      const shimmer = 0.5 + 0.5 * Math.sin(p.shimmerPhase);

      const dx = p.x - mouseX;
      const dy = p.y - mouseY;
      const distSq = dx * dx + dy * dy;
      const radius = 150;

      if (distSq < radius * radius && distSq > 0.01) {
        const dist = Math.sqrt(distSq);
        const falloff = (1 - dist / radius);
        const push = falloff * falloff * 1.4;
        p.windX += (dx / dist) * push + mouseVX * falloff * 0.13;
        p.windY += (dy / dist) * push + mouseVY * falloff * 0.1;
      }

      p.windX += windVX * 0.03;
      p.windY += windVY * 0.02;

      p.windX *= 0.945;
      p.windY *= 0.945;

      const driftX = Math.sin(p.shimmerPhase * 0.5) * 0.45;
      p.x += p.vx + driftX + p.windX;
      p.y += p.vy + p.windY;

      if (p.y > height + 40 || p.x < -120 || p.x > width + 120) {
        const fresh = createParticle(p.dof, p.kind, false);
        fresh.windX = windVX * 0.35;
        particles[i] = fresh;
      }

      if (p.kind === "crystal") {
        drawDendriticCrystal(p, shimmer);
      } else {
        drawSnowDust(p, shimmer);
      }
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
