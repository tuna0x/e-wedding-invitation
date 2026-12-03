/**
 * Refined Atmospheric Canvas & Soft Champagne Bokeh Engine
 * Replaces harsh stick particles with soft radial light bokeh & subtle silk ribbons.
 */
class AtmosphericFX {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.mode = 'gold-ember';
    this.time = 0;
    this.mouseX = 0.5;
    this.mouseY = 0.5;
    this.scrollBoost = 0;
    this.stars = [];
    this.embers = [];
    this.rafId = null;

    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => {
      this.mouseX += (e.clientX / Math.max(1, window.innerWidth) - this.mouseX) * 0.08;
      this.mouseY += (e.clientY / Math.max(1, window.innerHeight) - this.mouseY) * 0.08;
    });
    window.addEventListener('scroll', () => {
      this.scrollBoost = Math.min(10, this.scrollBoost + 1.8);
    }, { passive: true });
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = this.w * dpr;
    this.canvas.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.initPools();
  }

  setMode(mode) {
    this.mode = mode || 'gold-ember';
    this.initPools();
  }

  initPools() {
    this.stars = Array.from({ length: 95 }, () => ({
      x: (Math.random() - 0.5) * 1600,
      y: (Math.random() - 0.5) * 1600,
      z: Math.random() * 1000 + 60,
      pz: 1000,
      r: 0.7 + Math.random() * 1.5,
    }));

    this.embers = Array.from({ length: 34 }, () => ({
      x: Math.random() * (this.w || 1000),
      y: Math.random() * (this.h || 800),
      size: 2 + Math.random() * 4.5,
      speed: 0.16 + Math.random() * 0.42,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.14 + Math.random() * 0.34,
    }));
  }

  start() {
    if (this.rafId) return;
    const loop = () => {
      this.time += 0.01;
      this.scrollBoost *= 0.93;
      this.draw();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);

    if (this.mode === 'silk-waves') {
      this.drawSilkWaves(ctx);
    } else if (this.mode === 'star-warp') {
      this.drawStarWarp(ctx);
    } else {
      this.drawGoldEmber(ctx);
    }
  }

  drawSilkWaves(ctx) {
    const isDark = document.documentElement.getAttribute('data-theme') === 'obsidian-cinema';
    const strokeMain = isDark ? 'rgba(230, 197, 131, 0.16)' : 'rgba(166, 108, 62, 0.11)';
    const mx = (this.mouseX - 0.5) * 55;
    const my = (this.mouseY - 0.5) * 45;

    for (let l = 0; l < 5; l++) {
      ctx.beginPath();
      ctx.strokeStyle = strokeMain;
      ctx.lineWidth = l % 2 === 0 ? 1.1 : 0.7;
      const baseY = this.h * (0.22 + l * 0.14) + my * (0.25 + l * 0.08);

      for (let x = 0; x <= this.w; x += 28) {
        const wave = Math.sin(x * 0.0035 + this.time + l * 0.7) * 38 + Math.cos(x * 0.007 - this.time * 0.6 + l) * 14;
        const y = baseY + wave + Math.sin((x - this.w * this.mouseX) * 0.003) * mx * 0.2;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  drawStarWarp(ctx) {
    const cx = this.w * 0.5 + (this.mouseX - 0.5) * 32;
    const cy = this.h * 0.5 + (this.mouseY - 0.5) * 32;
    const speed = 0.85 + this.scrollBoost * 0.7;

    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      s.pz = s.z;
      s.z -= speed;
      if (s.z <= 1) {
        s.x = (Math.random() - 0.5) * 1600;
        s.y = (Math.random() - 0.5) * 1600;
        s.z = 1000;
        s.pz = 1000;
      }

      const sx = cx + (s.x / s.z) * 340;
      const sy = cy + (s.y / s.z) * 340;
      const alpha = Math.min(0.85, (1000 - s.z) / 620);
      const radius = Math.max(0.6, s.r * (1 - s.z / 1100) * 1.9);

      const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, radius * 2.4);
      grad.addColorStop(0, `rgba(236, 212, 160, ${alpha})`);
      grad.addColorStop(1, 'rgba(236, 212, 160, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, radius * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawGoldEmber(ctx) {
    for (let i = 0; i < this.embers.length; i++) {
      const e = this.embers[i];
      e.phase += 0.022;
      e.y -= e.speed + this.scrollBoost * 0.05;
      e.x += Math.sin(e.phase) * 0.3;
      if (e.y < -25) {
        e.y = this.h + 25;
        e.x = Math.random() * this.w;
      }

      const pulse = 0.45 + 0.55 * Math.sin(e.phase);
      const grad = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.size * 3.8);
      grad.addColorStop(0, `rgba(222, 184, 118, ${e.alpha * pulse})`);
      grad.addColorStop(1, 'rgba(222, 184, 118, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size * 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/* Soft Rising Champagne Bokeh Orbs (Gentle, non-jarring celebration) */
class CelebrationBurst {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.orbs = [];
    this.rafId = null;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = this.w * dpr;
    this.canvas.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  fire() {
    const tints = ['235, 204, 142', '246, 224, 188', '219, 165, 148', '255, 248, 236'];
    const cx = this.w * 0.5;
    const cy = this.h * 0.55;
    for (let i = 0; i < 42; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 1.6 + Math.random() * 4.2;
      this.orbs.push({
        x: cx + (Math.random() - 0.5) * 80,
        y: cy + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 4 + Math.random() * 11,
        tint: tints[i % tints.length],
        life: 1,
        decay: 0.009 + Math.random() * 0.008,
        wobble: Math.random() * Math.PI * 2,
      });
    }
    if (!this.rafId) this.animate();
  }

  animate() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const o = this.orbs[i];
      o.wobble += 0.05;
      o.vx *= 0.985;
      o.vy = o.vy * 0.985 - 0.025; // float upward softly
      o.x += o.vx + Math.sin(o.wobble) * 0.35;
      o.y += o.vy;
      o.life -= o.decay;
      if (o.life <= 0) {
        this.orbs.splice(i, 1);
        continue;
      }

      const grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
      grad.addColorStop(0, `rgba(${o.tint}, ${o.life * 0.72})`);
      grad.addColorStop(0.65, `rgba(${o.tint}, ${o.life * 0.28})`);
      grad.addColorStop(1, `rgba(${o.tint}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (this.orbs.length > 0) {
      this.rafId = requestAnimationFrame(() => this.animate());
    } else {
      ctx.clearRect(0, 0, this.w, this.h);
      this.rafId = null;
    }
  }
}

window.AtmosphericFX = AtmosphericFX;
window.CelebrationBurst = CelebrationBurst;
