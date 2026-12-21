// Percadyn Studio — 60fps Audio-Reactive & PCA-Coupled Video Synthesizer
// Supports 5 generative engines (ReactionLattice, KaleidoScope, OscilloLissajous,
// SpectralTerrain, CyberFeedback), Fullscreen VJ mode, and live WebM Audio+Video capture.

import { audioEngine } from './audioEngine.js';

function hsl(h, s, l, a = 1) {
  const hh = ((h % 360) + 360) % 360;
  return `hsla(${hh.toFixed(1)}, ${s.toFixed(0)}%, ${l.toFixed(0)}%, ${a.toFixed(3)})`;
}

class VideoSynthController {
  constructor() {
    this.recorder = null;
    this.recordedChunks = [];
    this.isRecording = false;
    this.activeCanvas = null;
  }

  mount(canvas, stateRef) {
    if (!canvas) return () => {};
    this.activeCanvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    const fbCanvas = document.createElement('canvas');
    const fbCtx = fbCanvas.getContext('2d', { alpha: false });

    let width = 640;
    let height = 360;
    let rafId = 0;
    let t = 0;
    let lastTs = performance.now();
    let ripples = [];
    let lastGenKey = '';
    const terrainHistory = [];
    const maxTerrainRows = 26;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, Math.floor((rect.width || 640) * dpr));
      const h = Math.max(200, Math.floor((rect.height || 360) * dpr));
      if (w !== width || h !== height) {
        width = w;
        height = h;
        canvas.width = width;
        canvas.height = height;
        fbCanvas.width = width;
        fbCanvas.height = height;
        ctx.fillStyle = '#0B0C0E';
        ctx.fillRect(0, 0, width, height);
        fbCtx.fillStyle = '#0B0C0E';
        fbCtx.fillRect(0, 0, width, height);
      }
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(canvas);

    const drawScanlines = (amount) => {
      if (amount <= 0.02) return;
      ctx.save();
      ctx.fillStyle = `rgba(0, 0, 0, ${(amount * 0.42).toFixed(3)})`;
      const step = Math.max(2, Math.round(height / 140));
      for (let y = 0; y < height; y += step * 2) {
        ctx.fillRect(0, y, width, step);
      }
      // Subtle CRT vignette
      const grad = ctx.createRadialGradient(
        width * 0.5, height * 0.5, Math.min(width, height) * 0.28,
        width * 0.5, height * 0.5, Math.max(width, height) * 0.72
      );
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, `rgba(0,0,0,${(amount * 0.55).toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    };

    const drawReactionLattice = (cfg, vis, cells, stepCol, time) => {
      const fade = 1 - Math.min(0.95, cfg.feedback * 0.94);
      ctx.fillStyle = `rgba(11, 12, 14, ${Math.max(0.04, fade).toFixed(3)})`;
      ctx.fillRect(0, 0, width, height);

      const gw = cfg.gridWidth || 16;
      const gh = cfg.gridHeight || 12;
      const padX = width * 0.07;
      const padY = height * 0.08;
      const cellW = (width - padX * 2) / gw;
      const cellH = (height - padY * 2) / gh;
      const hueBase = cfg.hueShift;
      const react = cfg.audioReactivity;
      const coupling = cfg.pcaCoupling;

      // Subtle architectural coordinate lines
      ctx.strokeStyle = 'rgba(255,255,255,0.045)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= gw; gx += 2) {
        const x = padX + gx * cellW;
        ctx.beginPath();
        ctx.moveTo(x, padY);
        ctx.lineTo(x, height - padY);
        ctx.stroke();
      }
      for (let gy = 0; gy <= gh; gy += 2) {
        const y = padY + gy * cellH;
        ctx.beginPath();
        ctx.moveTo(padX, y);
        ctx.lineTo(width - padX, y);
        ctx.stroke();
      }

      // Sweep playhead beam
      if (stepCol >= 0 && gw > 0) {
        const sx = padX + ((stepCol % gw) + 0.5) * cellW;
        const beamGrad = ctx.createLinearGradient(sx - cellW, 0, sx + cellW, 0);
        beamGrad.addColorStop(0, 'rgba(232, 155, 60, 0)');
        beamGrad.addColorStop(0.5, hsl(hueBase + 10, 78, 58, 0.14 + vis.master * 0.25 * react));
        beamGrad.addColorStop(1, 'rgba(232, 155, 60, 0)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(sx - cellW, padY, cellW * 2, height - padY * 2);
      }

      // Spawn interference ripples when generation advances or on strong bass transient
      const genKey = `${cfg.generation}:${stepCol}`;
      if (genKey !== lastGenKey) {
        lastGenKey = genKey;
        for (let i = 0; i < cells.length; i++) {
          const c = cells[i];
          if (c.isWall) continue;
          if (c.x === (stepCol % gw) || Math.random() < 0.14 * coupling) {
            ripples.push({
              x: padX + (c.x + 0.5) * cellW,
              y: padY + (c.y + 0.5) * cellH,
              r: Math.min(cellW, cellH) * 0.3,
              maxR: Math.max(width, height) * (0.22 + (c.vel / 9) * 0.26 * coupling + vis.bass * 0.25 * react),
              hue: hueBase + (c.y / gh) * 95 + (c.trackIdx || 0) * 42,
              alpha: 0.72
            });
          }
        }
        if (ripples.length > 72) ripples = ripples.slice(-72);
      }

      ctx.save();
      if (cfg.bloom > 0.05) {
        ctx.globalCompositeOperation = 'lighter';
      }

      // Update & draw ripples
      const nextRipples = [];
      for (let i = 0; i < ripples.length; i++) {
        const rp = ripples[i];
        rp.r += (1.9 + vis.master * 4.5 * react) * cfg.speed;
        rp.alpha *= 0.962;
        if (rp.r < rp.maxR && rp.alpha > 0.025) {
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.strokeStyle = hsl(rp.hue, 76, 56, rp.alpha * (0.55 + cfg.bloom * 0.45));
          ctx.lineWidth = 1.5 + vis.bass * 2.5 * react;
          ctx.stroke();
          nextRipples.push(rp);
        }
      }
      ripples = nextRipples;

      // Connect nearby active PCA cells into harmonic constellations
      if (cells.length > 1 && coupling > 0.1) {
        const maxDist = Math.hypot(cellW * 3.4, cellH * 3.4);
        ctx.lineWidth = 1.1;
        for (let i = 0; i < Math.min(cells.length, 48); i++) {
          const a = cells[i];
          if (a.isWall) continue;
          const ax = padX + (a.x + 0.5) * cellW;
          const ay = padY + (a.y + 0.5) * cellH;
          for (let j = i + 1; j < Math.min(cells.length, 48); j++) {
            const b = cells[j];
            if (b.isWall) continue;
            const bx = padX + (b.x + 0.5) * cellW;
            const by = padY + (b.y + 0.5) * cellH;
            const d = Math.hypot(bx - ax, by - ay);
            if (d < maxDist) {
              const strength = (1 - d / maxDist) * 0.34 * coupling * (0.6 + vis.mid * react);
              ctx.strokeStyle = hsl(hueBase + 150, 58, 62, strength);
              ctx.beginPath();
              ctx.moveTo(ax, ay);
              ctx.lineTo(bx, by);
              ctx.stroke();
            }
          }
        }
      }

      // Draw active cells & walls
      const pulse = 1 + Math.sin(time * 3.2) * 0.08 + vis.bass * 0.55 * react;
      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        const cx = padX + (c.x + 0.5) * cellW;
        const cy = padY + (c.y + 0.5) * cellH;
        if (c.isWall) {
          ctx.fillStyle = 'rgba(122, 134, 150, 0.45)';
          ctx.strokeStyle = 'rgba(180, 194, 210, 0.7)';
          ctx.lineWidth = 1.5;
          const rw = cellW * 0.55;
          const rh = cellH * 0.55;
          ctx.fillRect(cx - rw * 0.5, cy - rh * 0.5, rw, rh);
          ctx.strokeRect(cx - rw * 0.5, cy - rh * 0.5, rw, rh);
        } else {
          const radius = Math.min(cellW, cellH) * (0.22 + (c.vel / 9) * 0.24) * pulse * Math.max(0.3, coupling);
          const cellHue = hueBase + (c.y / gh) * 85 + (c.trackIdx || 0) * 55;
          if (cfg.bloom > 0.1) {
            const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * (2.4 + cfg.bloom * 1.8));
            glow.addColorStop(0, hsl(cellHue, 85, 65, 0.85));
            glow.addColorStop(0.4, hsl(cellHue, 80, 55, 0.28 * cfg.bloom));
            glow.addColorStop(1, hsl(cellHue, 80, 50, 0));
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(cx, cy, radius * (2.4 + cfg.bloom * 1.8), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = hsl(cellHue, 88, 72, 0.95);
          ctx.beginPath();
          ctx.arc(cx, cy, Math.max(2, radius), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    };

    const drawKaleidoScope = (cfg, vis, cells, _stepCol, time) => {
      const fade = 1 - Math.min(0.95, cfg.feedback * 0.93);
      ctx.fillStyle = `rgba(10, 11, 13, ${Math.max(0.05, fade).toFixed(3)})`;
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const maxR = Math.min(width, height) * 0.44;
      const folds = Math.max(1, Math.min(16, Math.round(cfg.symmetry || 6)));
      const hueBase = cfg.hueShift;
      const react = cfg.audioReactivity;
      const coupling = cfg.pcaCoupling;
      const gw = cfg.gridWidth || 16;
      const gh = cfg.gridHeight || 12;

      ctx.save();
      ctx.translate(cx, cy);
      if (cfg.bloom > 0.08) ctx.globalCompositeOperation = 'lighter';

      // Harmonic spectrum rings
      for (let f = 0; f < folds; f++) {
        ctx.save();
        const angle = (f / folds) * Math.PI * 2 + time * 0.35 * cfg.speed;
        ctx.rotate(angle);
        if (f % 2 === 1) ctx.scale(1, -1);

        // Audio spectrum petals
        ctx.beginPath();
        const bins = 24;
        for (let i = 0; i < bins; i++) {
          const v = vis.spectrum[i * 2] || 0;
          const r = maxR * (0.14 + (i / bins) * 0.78) + v * maxR * 0.32 * react;
          const a = (i / bins) * (Math.PI / folds) + Math.sin(time * cfg.speed + i * 0.25) * 0.09;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = hsl(hueBase + f * (120 / folds), 78, 60, 0.42 + vis.master * 0.45 * react);
        ctx.lineWidth = 1.6 + vis.bass * 3.0 * react;
        ctx.stroke();

        // PCA cell projections inside the mirror wedge
        for (let i = 0; i < Math.min(cells.length, 32); i++) {
          const c = cells[i];
          if (c.isWall) continue;
          const r = maxR * (0.12 + (c.x / gw) * 0.82) * (0.85 + vis.bass * 0.35 * react);
          const a = (c.y / gh) * (Math.PI / Math.max(2, folds)) + time * 0.15 * cfg.speed;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          const dotR = (2.4 + (c.vel / 9) * 5.0 * coupling) * (0.8 + vis.mid * 0.8 * react);
          ctx.fillStyle = hsl(hueBase + (c.y / gh) * 140 + (c.trackIdx || 0) * 50, 84, 65, 0.78);
          ctx.beginPath();
          ctx.arc(x, y, dotR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Center resonant core
      const coreR = maxR * (0.07 + vis.bass * 0.18 * react);
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, coreR * 2.8);
      grad.addColorStop(0, hsl(hueBase, 90, 78, 0.9));
      grad.addColorStop(0.5, hsl(hueBase + 35, 76, 56, 0.35 * (0.5 + cfg.bloom)));
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, coreR * 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawOscilloLissajous = (cfg, vis, cells, _stepCol, time) => {
      const fade = 1 - Math.min(0.95, cfg.feedback * 0.94);
      ctx.fillStyle = `rgba(9, 11, 10, ${Math.max(0.05, fade).toFixed(3)})`;
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const scale = Math.min(width, height) * 0.38;
      const hueBase = (cfg.hueShift + 115) % 360; // leans phosphor sage/amber
      const react = cfg.audioReactivity;
      const coupling = cfg.pcaCoupling;

      // Analog oscilloscope graticule
      ctx.strokeStyle = 'rgba(130, 175, 155, 0.08)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 8; i++) {
        const x = (width / 8) * i;
        const y = (height / 8) * i;
        ctx.beginPath();
        ctx.moveTo(x, 0); ctx.lineTo(x, height);
        ctx.moveTo(0, y); ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Compute harmonic ratio from active PCA cell distribution
      let sumX = 1;
      let sumY = 1;
      for (let i = 0; i < cells.length; i++) {
        if (!cells[i].isWall) {
          sumX += cells[i].x + 1;
          sumY += cells[i].y + 1;
        }
      }
      const freqA = Math.max(1, (cfg.symmetry || 3) * 0.5);
      const freqB = freqA + 1 + ((sumX % 5) * 0.25 * coupling);
      const phase = time * 1.15 * cfg.speed + (sumY * 0.04 * coupling);

      ctx.save();
      if (cfg.bloom > 0.08) ctx.globalCompositeOperation = 'lighter';

      // Primary Lissajous vector trace modulated by live audio waveform
      const wf = vis.waveform;
      const points = 240;
      const drawTrace = (lw, alpha, hueOffset) => {
        ctx.beginPath();
        for (let i = 0; i <= points; i++) {
          const p = (i / points) * Math.PI * 2;
          const wfSample = wf[i % wf.length] || 0;
          const amp = scale * (0.72 + wfSample * 0.55 * react + vis.bass * 0.28 * react);
          const x = cx + Math.sin(freqA * p + phase) * amp;
          const y = cy + Math.sin(freqB * p) * amp * (0.88 + Math.cos(time * 0.7) * 0.12);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = hsl(hueBase + hueOffset, 82, 64, alpha);
        ctx.lineWidth = lw;
        ctx.stroke();
      };

      if (cfg.bloom > 0.1) {
        drawTrace(6 + cfg.bloom * 6, 0.16 * cfg.bloom, 0);
      }
      drawTrace(2.0 + vis.master * 2.0 * react, 0.92, 0);

      // Horizontal live waveform beam across center
      ctx.beginPath();
      for (let i = 0; i < wf.length; i++) {
        const x = (i / (wf.length - 1)) * width;
        const y = cy + wf[i] * height * 0.34 * Math.max(0.25, react);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = hsl(hueBase + 165, 78, 62, 0.55 + vis.master * 0.35);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    };

    const drawSpectralTerrain = (cfg, vis, cells, _stepCol, time) => {
      ctx.fillStyle = '#0A0B0E';
      ctx.fillRect(0, 0, width, height);

      const hueBase = cfg.hueShift;
      const react = cfg.audioReactivity;
      const coupling = cfg.pcaCoupling;
      const horizonY = height * 0.32;

      // Horizon atmospheric glow
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + height * 0.18);
      skyGrad.addColorStop(0, '#090A0D');
      skyGrad.addColorStop(0.7, hsl(hueBase + 185, 38, 14, 0.8));
      skyGrad.addColorStop(1, hsl(hueBase, 64, 24, 0.35 + vis.bass * 0.3 * react));
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, horizonY + height * 0.18);

      // Push current spectrum slice into history ring
      const slice = new Array(32);
      for (let i = 0; i < 32; i++) {
        const spec = vis.spectrum[i * 2] || 0;
        const synthWave = (Math.sin(i * 0.35 + time * 2.2 * cfg.speed) * 0.5 + 0.5) * 0.12;
        slice[i] = spec * react + synthWave;
      }
      // Inject PCA cell energy peaks along X columns
      const gw = cfg.gridWidth || 16;
      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        if (!c.isWall) {
          const idx = Math.min(31, Math.floor((c.x / gw) * 32));
          slice[idx] = Math.min(1.6, slice[idx] + (c.vel / 9) * 0.38 * coupling);
        }
      }
      if (Math.floor(time * 24 * cfg.speed) !== Math.floor((time - 0.016) * 24 * cfg.speed) || terrainHistory.length < maxTerrainRows) {
        terrainHistory.unshift(slice);
        if (terrainHistory.length > maxTerrainRows) terrainHistory.pop();
      }

      // Draw PCA starfield beacons above the horizon
      ctx.save();
      if (cfg.bloom > 0.1) ctx.globalCompositeOperation = 'lighter';
      const gh = cfg.gridHeight || 12;
      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        if (c.isWall) continue;
        const sx = (c.x + 0.5) / gw * width;
        const sy = (c.y + 0.5) / gh * (horizonY * 0.92);
        const r = (2 + (c.vel / 9) * 3.5 * coupling) * (0.8 + vis.high * 0.9 * react);
        ctx.fillStyle = hsl(hueBase + 15 + (c.trackIdx || 0) * 60, 82, 70, 0.85);
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Render 3D perspective wireframe ridges from back to front
      const rows = terrainHistory.length;
      for (let r = rows - 1; r >= 0; r--) {
        const depth = 1 - r / Math.max(1, maxTerrainRows - 1); // 0 = far, 1 = near
        const persp = Math.pow(depth, 1.85);
        const yBase = horizonY + persp * (height - horizonY) * 0.98;
        const rowSpan = width * (0.42 + persp * 1.15);
        const xStart = (width - rowSpan) * 0.5;
        const row = terrainHistory[r];

        ctx.beginPath();
        for (let i = 0; i < row.length; i++) {
          const u = i / (row.length - 1);
          const x = xStart + u * rowSpan;
          const elev = row[i] * (height * 0.24) * (0.25 + persp * 0.95);
          const y = yBase - elev;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = hsl(hueBase + depth * 75, 76, 48 + depth * 18, 0.22 + depth * 0.72);
        ctx.lineWidth = 1.0 + depth * 1.6;
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawCyberFeedback = (cfg, vis, cells, _stepCol, time) => {
      // Copy previous frame into offscreen feedback canvas, then re-blit with zoom + rotation!
      fbCtx.drawImage(canvas, 0, 0);

      const zoom = 1.012 + vis.bass * 0.042 * cfg.audioReactivity;
      const rot = (0.008 + vis.mid * 0.025 * cfg.audioReactivity) * cfg.speed * Math.sin(time * 0.45);
      const fbAlpha = Math.max(0.25, Math.min(0.96, cfg.feedback));

      ctx.fillStyle = '#0A0B0D';
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.globalAlpha = fbAlpha;
      ctx.translate(width * 0.5, height * 0.5);
      ctx.rotate(rot);
      ctx.scale(zoom, zoom);
      ctx.drawImage(fbCanvas, -width * 0.5, -height * 0.5);
      ctx.restore();

      const cx = width * 0.5;
      const cy = height * 0.5;
      const hueBase = (cfg.hueShift + time * 18 * cfg.speed) % 360;
      const react = cfg.audioReactivity;
      const coupling = cfg.pcaCoupling;
      const sides = Math.max(3, Math.min(12, Math.round(cfg.symmetry || 6)));
      const rad = Math.min(width, height) * (0.14 + vis.bass * 0.22 * react);

      ctx.save();
      if (cfg.bloom > 0.08) ctx.globalCompositeOperation = 'lighter';

      // Central geometric feedback aperture
      ctx.translate(cx, cy);
      ctx.rotate(time * 0.65 * cfg.speed);
      ctx.beginPath();
      for (let i = 0; i <= sides; i++) {
        const a = (i / sides) * Math.PI * 2;
        const wobble = 1 + (vis.spectrum[(i * 4) % 64] || 0) * 0.35 * react;
        const x = Math.cos(a) * rad * wobble;
        const y = Math.sin(a) * rad * wobble;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = hsl(hueBase, 84, 62, 0.85);
      ctx.lineWidth = 2.4 + vis.master * 3.5 * react;
      ctx.stroke();

      // Inject PCA particles along orbital ring
      const gw = cfg.gridWidth || 16;
      const gh = cfg.gridHeight || 12;
      for (let i = 0; i < Math.min(cells.length, 36); i++) {
        const c = cells[i];
        if (c.isWall) continue;
        const a = (c.x / gw) * Math.PI * 2 + time * 0.4 * cfg.speed;
        const r = Math.min(width, height) * (0.10 + (c.y / gh) * 0.28) * Math.max(0.35, coupling);
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        ctx.fillStyle = hsl(hueBase + 120 + (c.y / gh) * 70, 86, 66, 0.9);
        ctx.beginPath();
        ctx.arc(x, y, 2.5 + (c.vel / 9) * 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const frame = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const st = stateRef.current;
      if (st) {
        t += dt * (st.isPlaying ? (st.bpm / 118.0) : 0.45);
        const vis = audioEngine.getVisualData();
        const cells = st.cells || [];
        const stepCol = st.stepCol ?? -1;

        switch (st.engine) {
          case 'KaleidoScope':
            drawKaleidoScope(st, vis, cells, stepCol, t);
            break;
          case 'OscilloLissajous':
            drawOscilloLissajous(st, vis, cells, stepCol, t);
            break;
          case 'SpectralTerrain':
            drawSpectralTerrain(st, vis, cells, stepCol, t);
            break;
          case 'CyberFeedback':
            drawCyberFeedback(st, vis, cells, stepCol, t);
            break;
          default:
            drawReactionLattice(st, vis, cells, stepCol, t);
            break;
        }
        drawScanlines(st.scanlines || 0);
      }
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      if (this.activeCanvas === canvas) this.activeCanvas = null;
    };
  }

  startRecording() {
    if (this.isRecording) return { ok: true, message: 'Already recording video.' };
    if (!this.activeCanvas || typeof this.activeCanvas.captureStream !== 'function') {
      return { ok: false, message: 'Video canvas captureStream is unavailable in this browser.' };
    }
    if (typeof MediaRecorder === 'undefined') {
      return { ok: false, message: 'MediaRecorder API is unavailable in this browser.' };
    }

    try {
      audioEngine.ensureContext();
      const videoStream = this.activeCanvas.captureStream(60);
      const tracks = [...videoStream.getVideoTracks()];
      const audioStream = audioEngine.getMasterAudioStream();
      if (audioStream) {
        tracks.push(...audioStream.getAudioTracks());
      }
      const combined = new MediaStream(tracks);

      const candidates = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
        'video/mp4'
      ];
      let mimeType = '';
      for (const c of candidates) {
        if (MediaRecorder.isTypeSupported(c)) {
          mimeType = c;
          break;
        }
      }

      this.recordedChunks = [];
      this.recorder = mimeType
        ? new MediaRecorder(combined, { mimeType, videoBitsPerSecond: 6000000 })
        : new MediaRecorder(combined);

      this.recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) this.recordedChunks.push(ev.data);
      };
      this.recorder.onstop = () => {
        const blobType = mimeType || 'video/webm';
        const ext = blobType.includes('mp4') ? 'mp4' : 'webm';
        const blob = new Blob(this.recordedChunks, { type: blobType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `percadyn-visual-${Date.now()}.${ext}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        this.recordedChunks = [];
      };

      this.recorder.start(250);
      this.isRecording = true;
      return {
        ok: true,
        message: audioStream
          ? 'Recording 60fps Video + Master Audio (.webm)...'
          : 'Recording 60fps Video (.webm)...'
      };
    } catch (err) {
      return { ok: false, message: `Video capture failed: ${err.message || err}` };
    }
  }

  stopRecording() {
    if (!this.isRecording || !this.recorder) return false;
    this.isRecording = false;
    try {
      this.recorder.stop();
    } catch {}
    this.recorder = null;
    return true;
  }

  toggleFullscreen(containerEl) {
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else if (containerEl && containerEl.requestFullscreen) {
        containerEl.requestFullscreen().catch(() => {});
      }
    } catch {}
  }
}

export const videoSynth = new VideoSynthController();
