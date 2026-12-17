/**
 * WaterWatch Challenge – Core 2D Canvas Arcade Engine
 */
window.WWGame = (function () {
  const ITEM_CATALOG = [
    { kind: 'plastic_bag', label: 'Sampah Plastik', points: 10, isTrash: true, radius: 30, weight: 30 },
    { kind: 'plastic_bottle', label: 'Botol Plastik', points: 15, isTrash: true, radius: 30, weight: 25 },
    { kind: 'big_trash', label: 'Sampah Besar', points: 20, isTrash: true, radius: 36, weight: 15 },
    { kind: 'organic_waste', label: 'Sampah Organik', points: 5, isTrash: true, radius: 28, weight: 22 },
    { kind: 'decoy_fish', label: 'Ikan Sungai', points: -10, isTrash: false, radius: 30, weight: 14 },
    { kind: 'decoy_lotus', label: 'Tanaman Teratai', points: -10, isTrash: false, radius: 30, weight: 10 },
    { kind: 'decoy_turtle', label: 'Penyu Sungai', points: -10, isTrash: false, radius: 31, weight: 8 },
    { kind: 'decoy_sensor', label: 'Sensor WaterWatch', points: -10, isTrash: false, radius: 30, weight: 7 }
  ];

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let running = false;
  let inCountdown = false;

  let state = null;
  let callbacks = {};
  let resizeObserver = null;
  let lastFrameTime = 0;

  function pickWeightedKind(difficultyRatio) {
    // Slightly increase decoy and big_trash frequency as difficulty rises
    const pool = ITEM_CATALOG.map((item) => {
      let w = item.weight;
      if (!item.isTrash) {
        w = item.weight * (0.85 + difficultyRatio * 0.7);
      } else if (item.kind === 'big_trash') {
        w = item.weight * (0.9 + difficultyRatio * 0.45);
      }
      return { item, w };
    });

    const totalWeight = pool.reduce((sum, p) => sum + p.w, 0);
    let r = Math.random() * totalWeight;
    for (const entry of pool) {
      r -= entry.w;
      if (r <= 0) return entry.item;
    }
    return pool[0].item;
  }

  function resizeCanvas() {
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(300, Math.floor(rect.height));

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state.width = w;
    state.height = h;
    state.bankH = Math.max(58, h * 0.16);
  }

  function spawnEntity(initialBurst = false) {
    if (!state || state.width <= 0) return;

    const elapsedRatio = Math.min(1, state.elapsed / state.duration);
    const spec = pickWeightedKind(elapsedRatio);
    const marginY = spec.radius + 14;
    const minY = state.bankH + marginY;
    const maxY = Math.max(minY + 20, state.height - marginY - 14);
    const y = minY + Math.random() * (maxY - minY);

    // Objects enter from left or right (or inside on initial burst)
    const fromLeft = Math.random() < 0.72;
    const baseSpeed = 68 + elapsedRatio * 115 + Math.random() * 48;
    const speedFactor = spec.kind === 'big_trash' ? 0.85 : spec.kind === 'decoy_fish' ? 1.15 : 1;
    const vx = (fromLeft ? 1 : -1) * baseSpeed * speedFactor;

    let x;
    if (initialBurst) {
      x = 70 + Math.random() * Math.max(120, state.width - 140);
    } else {
      x = fromLeft ? -spec.radius - 10 : state.width + spec.radius + 10;
    }

    state.entities.push({
      id: Math.random().toString(36).slice(2),
      kind: spec.kind,
      label: spec.label,
      points: spec.points,
      isTrash: spec.isTrash,
      radius: spec.radius,
      variant: Math.floor(Math.random() * 4),
      x,
      y,
      vx,
      vy: (Math.random() - 0.5) * 16,
      phase: Math.random() * Math.PI * 2,
      age: 0
    });
  }

  function spawnParticles(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 65 + Math.random() * 145;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 30,
        size: 3 + Math.random() * 4.5,
        color,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7
      });
    }
    state.ripples.push({
      x,
      y,
      radius: 10,
      maxRadius: 56,
      color,
      life: 0.42,
      maxLife: 0.42
    });
  }

  function spawnFloatingText(x, y, text, color) {
    state.popups.push({
      x,
      y,
      text,
      color,
      life: 0.9,
      maxLife: 0.9
    });
  }

  function handlePointerDown(ev) {
    if (!running || inCountdown || !state) return;
    const rect = canvas.getBoundingClientRect();
    const px = ev.clientX - rect.left;
    const py = ev.clientY - rect.top;

    // Check top-most entity first (reverse draw order)
    let hitIndex = -1;
    let bestDist = Infinity;
    for (let i = state.entities.length - 1; i >= 0; i--) {
      const ent = state.entities[i];
      const bobY = Math.sin(state.totalTime * 3.2 + ent.phase) * 4;
      const dx = px - ent.x;
      const dy = py - (ent.y + bobY);
      const dist = Math.hypot(dx, dy);
      const hitRadius = ent.radius * 1.32;
      if (dist <= hitRadius && dist < bestDist) {
        bestDist = dist;
        hitIndex = i;
      }
    }

    if (hitIndex === -1) {
      // Gentle water tap ripple even on miss
      state.ripples.push({
        x: px,
        y: py,
        radius: 6,
        maxRadius: 34,
        color: 'rgba(255,255,255,0.65)',
        life: 0.35,
        maxLife: 0.35
      });
      return;
    }

    const hit = state.entities[hitIndex];
    state.entities.splice(hitIndex, 1);

    if (hit.isTrash) {
      state.score += hit.points;
      state.combo += 1;
      state.wqi = Math.min(100, state.wqi + (hit.points >= 20 ? 5 : 3));
      state.breakdown[hit.kind] = (state.breakdown[hit.kind] || 0) + 1;

      window.WWAudio.playGood(hit.points);
      const burstColor = hit.points >= 20 ? '#FDE047' : hit.points >= 15 ? '#6EE7B7' : '#FFFFFF';
      spawnParticles(hit.x, hit.y, burstColor, hit.points >= 20 ? 20 : 14);
      spawnFloatingText(hit.x, hit.y - 12, `+${hit.points}`, '#ECFDF5');
    } else {
      state.score = Math.max(0, state.score + hit.points);
      state.combo = 1;
      state.wqi = Math.max(20, state.wqi - 4);
      state.breakdown.wrong = (state.breakdown.wrong || 0) + 1;

      window.WWAudio.playBad();
      spawnParticles(hit.x, hit.y, '#F87171', 16);
      spawnFloatingText(hit.x, hit.y - 12, `${hit.points} Salah!`, '#FEE2E2');
      if (callbacks.onPenalty) callbacks.onPenalty();
    }

    emitHudUpdate();
  }

  function getWaveInfo(elapsedRatio) {
    if (elapsedRatio < 0.25) return 'Gelombang 1 • Arus Tenang';
    if (elapsedRatio < 0.55) return 'Gelombang 2 • Arus Sedang';
    if (elapsedRatio < 0.82) return 'Gelombang 3 • Arus Deras';
    return 'Gelombang 4 • Banjir Sampah!';
  }

  function getUrgentThreshold(duration) {
    return Math.min(10, Math.max(5, Math.floor(duration / 3)));
  }

  function emitHudUpdate() {
    if (!state || !callbacks.onHudUpdate) return;
    const remaining = Math.max(0, Math.ceil(state.duration - state.elapsed));
    const ratio = Math.min(1, state.elapsed / state.duration);
    const urgentThreshold = getUrgentThreshold(state.duration);
    callbacks.onHudUpdate({
      score: state.score,
      targetScore: state.targetScore,
      remaining,
      urgent: remaining <= urgentThreshold && remaining > 0,
      wqi: Math.round(state.wqi),
      combo: state.combo,
      waveText: getWaveInfo(ratio)
    });
  }

  function update(dt) {
    state.totalTime += dt;

    if (inCountdown) return;

    state.elapsed += dt;
    const remainingCeil = Math.max(0, Math.ceil(state.duration - state.elapsed));
    const urgentThreshold = getUrgentThreshold(state.duration);

    // Urgent tick sound during final seconds
    if (remainingCeil <= urgentThreshold && remainingCeil > 0 && remainingCeil !== state.lastTickSecond) {
      state.lastTickSecond = remainingCeil;
      window.WWAudio.playUrgentTick();
      emitHudUpdate();
    } else if (remainingCeil !== state.lastTickSecond) {
      state.lastTickSecond = remainingCeil;
      emitHudUpdate();
    }

    // Spawning with progressive difficulty
    const elapsedRatio = Math.min(1, state.elapsed / state.duration);
    const spawnInterval = Math.max(0.32, 0.92 - elapsedRatio * 0.52);
    state.spawnTimer += dt;
    if (state.spawnTimer >= spawnInterval && state.entities.length < 22) {
      state.spawnTimer = 0;
      spawnEntity(false);
    }

    // Update entities
    for (let i = state.entities.length - 1; i >= 0; i--) {
      const e = state.entities[i];
      e.age += dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;

      const minY = state.bankH + e.radius + 10;
      const maxY = state.height - e.radius - 22;
      if (e.y < minY) {
        e.y = minY;
        e.vy = Math.abs(e.vy);
      } else if (e.y > maxY) {
        e.y = maxY;
        e.vy = -Math.abs(e.vy);
      }

      if (e.x < -e.radius - 60 || e.x > state.width + e.radius + 60) {
        state.entities.splice(i, 1);
      }
    }

    // Update particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 220 * dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    // Update ripples
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const r = state.ripples[i];
      r.life -= dt;
      const progress = 1 - r.life / r.maxLife;
      r.radius = 8 + progress * (r.maxRadius - 8);
      if (r.life <= 0) state.ripples.splice(i, 1);
    }

    // Update floating score popups
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.life -= dt;
      pop.y -= 48 * dt;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    // End match when time runs out
    if (state.elapsed >= state.duration) {
      finishMatch(false);
    }
  }

  function render() {
    if (!ctx || !state) return;
    const w = state.width;
    const h = state.height;

    ctx.clearRect(0, 0, w, h);
    state.bankH = window.WWSprites.drawRiverBackground(ctx, w, h, state.totalTime, state.wqi / 100);

    // Draw expanding water ripples
    for (const r of state.ripples) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, r.life / r.maxLife);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw river entities
    for (const ent of state.entities) {
      window.WWSprites.drawEntity(ctx, ent, state.totalTime);
    }

    // Draw splash particles
    for (const p of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Draw floating score popups
    for (const pop of state.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (pop.life / pop.maxLife) * 1.4);
      ctx.font = '800 22px "Fredoka", "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }
  }

  function loop(timestamp) {
    if (!running) return;
    const dt = Math.min(0.05, Math.max(0.001, (timestamp - lastFrameTime) / 1000));
    lastFrameTime = timestamp;

    update(dt);
    render();

    if (running) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function finishMatch(aborted = false) {
    if (!running) return;
    running = false;
    if (rafId) cancelAnimationFrame(rafId);

    const summary = {
      playerName: state.playerName,
      score: state.score,
      targetScore: state.targetScore,
      duration: state.duration,
      breakdown: { ...state.breakdown },
      aborted
    };

    if (!aborted && callbacks.onGameEnd) {
      callbacks.onGameEnd(summary);
    }
  }

  function init(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    canvas.addEventListener('pointerdown', handlePointerDown);

    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      resizeObserver = new ResizeObserver(() => {
        if (state) resizeCanvas();
      });
      resizeObserver.observe(canvas.parentElement);
    }
  }

  function start(options, cbs) {
    callbacks = cbs || {};
    state = {
      playerName: options.playerName,
      targetScore: Number(options.targetScore) || 100,
      duration: Number(options.duration) || 15,
      score: 0,
      elapsed: 0,
      totalTime: 0,
      spawnTimer: 0,
      lastTickSecond: Number(options.duration) || 15,
      combo: 1,
      wqi: 55,
      width: 800,
      height: 500,
      bankH: 80,
      entities: [],
      particles: [],
      ripples: [],
      popups: [],
      breakdown: {
        plastic_bag: 0,
        plastic_bottle: 0,
        big_trash: 0,
        organic_waste: 0,
        wrong: 0
      }
    };

    resizeCanvas();

    // Seed initial items so river looks alive immediately
    for (let i = 0; i < 6; i++) {
      spawnEntity(true);
    }

    running = true;
    inCountdown = true;
    lastFrameTime = performance.now();
    emitHudUpdate();
    rafId = requestAnimationFrame(loop);

    // 3 - 2 - 1 - MULAI! countdown
    const steps = ['3', '2', '1', 'MULAI!'];
    let idx = 0;
    if (callbacks.onCountdown) callbacks.onCountdown(steps[0], 'Bersiap bersihkan sungai!');
    window.WWAudio.playCountdownTick();

    const timer = setInterval(() => {
      if (!running) {
        clearInterval(timer);
        return;
      }
      idx += 1;
      if (idx < steps.length - 1) {
        if (callbacks.onCountdown) callbacks.onCountdown(steps[idx], 'Bersiap bersihkan sungai!');
        window.WWAudio.playCountdownTick();
      } else if (idx === steps.length - 1) {
        if (callbacks.onCountdown) callbacks.onCountdown(steps[idx], 'Ketuk sampah sebanyak-banyaknya!');
        window.WWAudio.playStart();
      } else {
        clearInterval(timer);
        inCountdown = false;
        if (callbacks.onCountdown) callbacks.onCountdown(null, '');
      }
    }, 680);
  }

  function stop() {
    finishMatch(true);
  }

  return {
    init,
    start,
    stop
  };
})();
