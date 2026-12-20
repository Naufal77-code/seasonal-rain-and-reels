(function () {
  const CANVAS_ID = "seasonal-autumn-canvas";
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
      windVY += mouseVY * 0.025;
    }
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    mouseX = e.clientX;
    mouseY = e.clientY;
  }, { passive: true });

  const leafPalettes = [
    { start: "#ffd13b", end: "#e07a12", vein: "#8f3d06", stem: "#5c2808" },
    { start: "#ff8c24", end: "#c93b14", vein: "#731d07", stem: "#4d1b06" },
    { start: "#b8293d", end: "#5c0f1d", vein: "#360710", stem: "#2b090d" }
  ];

  const dofConfigs = [
    { layer: 0, blur: "blur(3.8px)", scaleMin: 0.55, scaleMax: 0.78, speedMin: 0.65, speedMax: 1.05, alpha: 0.58, count: 11 },
    { layer: 1, blur: "blur(1.2px)", scaleMin: 0.85, scaleMax: 1.15, speedMin: 1.1, speedMax: 1.65, alpha: 0.85, count: 13 },
    { layer: 2, blur: "none", scaleMin: 1.2, scaleMax: 1.55, speedMin: 1.65, speedMax: 2.35, alpha: 0.97, count: 10 }
  ];

  function createLeaf(dof, randomY) {
    const species = Math.random() < 0.5 ? "maple" : "oak";
    const pal = leafPalettes[Math.floor(Math.random() * leafPalettes.length)];
    const size = (15 + Math.random() * 11) * (dof.scaleMin + Math.random() * (dof.scaleMax - dof.scaleMin));
    return {
      dof: dof,
      species: species,
      pal: pal,
      x: Math.random() * (width + 180) - 90,
      y: randomY ? Math.random() * height : -40 - Math.random() * 150,
      vx: (Math.random() - 0.5) * 0.85,
      vy: dof.speedMin + Math.random() * (dof.speedMax - dof.speedMin),
      windX: 0,
      windY: 0,
      size: size,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.014 + Math.random() * 0.018,
      rotZ: Math.random() * Math.PI * 2,
      rotZSpeed: (Math.random() - 0.5) * 0.032,
      tumbleX: Math.random() * Math.PI * 2,
      tumbleY: Math.random() * Math.PI * 2,
      tumbleXSpeed: 0.02 + Math.random() * 0.03,
      tumbleYSpeed: 0.02 + Math.random() * 0.032
    };
  }

  const leaves = [];
  for (let i = 0; i < dofConfigs.length; i++) {
    const cfg = dofConfigs[i];
    for (let j = 0; j < cfg.count; j++) {
      leaves.push(createLeaf(cfg, true));
    }
  }

  function drawMapleLeaf(s, pal) {
    const grad = ctx.createLinearGradient(0, -s, 0, s * 0.9);
    grad.addColorStop(0, pal.start);
    grad.addColorStop(1, pal.end);

    ctx.beginPath();
    ctx.moveTo(0, -s * 0.95);
    ctx.lineTo(s * 0.22, -s * 0.48);
    ctx.lineTo(s * 0.52, -s * 0.62);
    ctx.lineTo(s * 0.42, -s * 0.18);
    ctx.lineTo(s * 0.95, -s * 0.24);
    ctx.lineTo(s * 0.62, s * 0.14);
    ctx.lineTo(s * 0.78, s * 0.42);
    ctx.lineTo(s * 0.24, s * 0.34);
    ctx.lineTo(s * 0.14, s * 0.62);
    ctx.lineTo(-s * 0.14, s * 0.62);
    ctx.lineTo(-s * 0.24, s * 0.34);
    ctx.lineTo(-s * 0.78, s * 0.42);
    ctx.lineTo(-s * 0.62, s * 0.14);
    ctx.lineTo(-s * 0.95, -s * 0.24);
    ctx.lineTo(-s * 0.42, -s * 0.18);
    ctx.lineTo(-s * 0.52, -s * 0.62);
    ctx.lineTo(-s * 0.22, -s * 0.48);
    ctx.closePath();

    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = pal.vein;
    ctx.lineWidth = Math.max(0.7, s * 0.035);
    ctx.beginPath();
    ctx.moveTo(0, s * 0.62);
    ctx.lineTo(0, -s * 0.85);
    ctx.moveTo(0, s * 0.12);
    ctx.lineTo(-s * 0.72, -s * 0.18);
    ctx.moveTo(0, s * 0.12);
    ctx.lineTo(s * 0.72, -s * 0.18);
    ctx.moveTo(0, s * 0.32);
    ctx.lineTo(-s * 0.52, s * 0.28);
    ctx.moveTo(0, s * 0.32);
    ctx.lineTo(s * 0.52, s * 0.28);
    ctx.stroke();

    ctx.strokeStyle = pal.stem;
    ctx.lineWidth = Math.max(1.2, s * 0.06);
    ctx.beginPath();
    ctx.moveTo(0, s * 0.62);
    ctx.quadraticCurveTo(s * 0.05, s * 0.95, -s * 0.04, s * 1.15);
    ctx.stroke();
  }

  function drawOakLeaf(s, pal) {
    const grad = ctx.createLinearGradient(-s * 0.5, -s * 0.85, s * 0.5, s * 0.85);
    grad.addColorStop(0, pal.start);
    grad.addColorStop(1, pal.end);

    ctx.beginPath();
    ctx.moveTo(0, -s * 0.9);
    ctx.bezierCurveTo(s * 0.42, -s * 0.82, s * 0.32, -s * 0.52, s * 0.66, -s * 0.45);
    ctx.bezierCurveTo(s * 0.85, -s * 0.35, s * 0.78, -s * 0.08, s * 0.48, -s * 0.05);
    ctx.bezierCurveTo(s * 0.88, s * 0.05, s * 0.82, s * 0.42, s * 0.44, s * 0.46);
    ctx.bezierCurveTo(s * 0.52, s * 0.72, s * 0.22, s * 0.86, 0, s * 0.78);
    ctx.bezierCurveTo(-s * 0.22, s * 0.86, -s * 0.52, s * 0.72, -s * 0.44, s * 0.46);
    ctx.bezierCurveTo(-s * 0.82, s * 0.42, -s * 0.88, s * 0.05, -s * 0.48, -s * 0.05);
    ctx.bezierCurveTo(-s * 0.78, -s * 0.08, -s * 0.85, -s * 0.35, -s * 0.66, -s * 0.45);
    ctx.bezierCurveTo(-s * 0.32, -s * 0.52, -s * 0.42, -s * 0.82, 0, -s * 0.9);
    ctx.closePath();

    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = pal.vein;
    ctx.lineWidth = Math.max(0.7, s * 0.035);
    ctx.beginPath();
    ctx.moveTo(0, s * 0.75);
    ctx.lineTo(0, -s * 0.82);
    ctx.moveTo(0, -s * 0.35);
    ctx.quadraticCurveTo(-s * 0.28, -s * 0.4, -s * 0.54, -s * 0.36);
    ctx.moveTo(0, -s * 0.35);
    ctx.quadraticCurveTo(s * 0.28, -s * 0.4, s * 0.54, -s * 0.36);
    ctx.moveTo(0, s * 0.12);
    ctx.quadraticCurveTo(-s * 0.3, s * 0.14, -s * 0.56, s * 0.2);
    ctx.moveTo(0, s * 0.12);
    ctx.quadraticCurveTo(s * 0.3, s * 0.14, s * 0.56, s * 0.2);
    ctx.stroke();

    ctx.strokeStyle = pal.stem;
    ctx.lineWidth = Math.max(1.2, s * 0.06);
    ctx.beginPath();
    ctx.moveTo(0, s * 0.75);
    ctx.quadraticCurveTo(-s * 0.05, s * 0.98, s * 0.05, s * 1.12);
    ctx.stroke();
  }

  function drawLeaf(p) {
    const scaleX = Math.max(0.24, Math.abs(Math.cos(p.tumbleX)));
    const scaleY = Math.max(0.36, Math.abs(Math.cos(p.tumbleY)));

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotZ);
    ctx.scale(scaleX, scaleY);
    ctx.globalAlpha = p.dof.alpha;

    if (p.species === "maple") {
      drawMapleLeaf(p.size, p.pal);
    } else {
      drawOakLeaf(p.size, p.pal);
    }

    ctx.restore();
  }

  function renderLayer(layerIndex) {
    const cfg = dofConfigs[layerIndex];
    ctx.save();
    ctx.filter = cfg.blur;
    for (let i = 0; i < leaves.length; i++) {
      const p = leaves[i];
      if (p.dof.layer !== layerIndex) continue;

      p.swayPhase += p.swaySpeed;
      p.rotZ += p.rotZSpeed;
      p.tumbleX += p.tumbleXSpeed;
      p.tumbleY += p.tumbleYSpeed;

      const dx = p.x - mouseX;
      const dy = p.y - mouseY;
      const distSq = dx * dx + dy * dy;
      const radius = 165;

      if (distSq < radius * radius && distSq > 0.01) {
        const dist = Math.sqrt(distSq);
        const falloff = (1 - dist / radius);
        const push = falloff * falloff * 1.55;
        p.windX += (dx / dist) * push + mouseVX * falloff * 0.15;
        p.windY += (dy / dist) * push + mouseVY * falloff * 0.1;
      }

      p.windX += windVX * 0.032;
      p.windY += windVY * 0.02;

      p.windX *= 0.94;
      p.windY *= 0.94;

      const swayX = Math.sin(p.swayPhase) * 0.85;
      p.x += p.vx + swayX + p.windX;
      p.y += p.vy + p.windY;

      if (p.y > height + 50 || p.x < -130 || p.x > width + 130) {
        const fresh = createLeaf(p.dof, false);
        fresh.windX = windVX * 0.35;
        leaves[i] = fresh;
      }

      drawLeaf(p);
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
