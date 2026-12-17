/**
 * WaterWatch Sprites & River Scene Renderer
 * Draws crisp, colorful 2D Canvas vector illustrations for river currents,
 * banks, smart WaterWatch buoys, waste items, and protected aquatic life.
 */
window.WWSprites = (function () {
  function drawRiverBackground(ctx, w, h, time, cleanlinessRatio) {
    // Sky / riverbank top strip (18% height)
    const bankH = Math.max(58, h * 0.16);

    const skyGrad = ctx.createLinearGradient(0, 0, 0, bankH);
    skyGrad.addColorStop(0, '#E0F7FA');
    skyGrad.addColorStop(1, '#BAE6FD');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, bankH);

    // Distant lush riverbank hills
    ctx.fillStyle = '#34D399';
    ctx.beginPath();
    ctx.moveTo(0, bankH);
    for (let x = 0; x <= w + 40; x += 60) {
      const hillY = bankH - 18 - Math.sin(x * 0.008) * 12;
      ctx.lineTo(x, hillY);
    }
    ctx.lineTo(w, bankH);
    ctx.closePath();
    ctx.fill();

    // Foreground grassy bank edge
    ctx.fillStyle = '#10B981';
    ctx.fillRect(0, bankH - 12, w, 14);

    // Subtle trees / reeds on upper bank
    for (let x = 45; x < w; x += 150) {
      ctx.fillStyle = '#059669';
      ctx.beginPath();
      ctx.arc(x, bankH - 20, 14, 0, Math.PI * 2);
      ctx.arc(x + 15, bankH - 16, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    // River water gradient (shifts slightly greener/murkier if dirty, crystal cyan when clean!)
    const waterGrad = ctx.createLinearGradient(0, bankH, 0, h);
    if (cleanlinessRatio > 0.65) {
      waterGrad.addColorStop(0, '#0EA5E9');
      waterGrad.addColorStop(0.5, '#06B6D4');
      waterGrad.addColorStop(1, '#0369A1');
    } else {
      waterGrad.addColorStop(0, '#0284C7');
      waterGrad.addColorStop(0.5, '#0891B2');
      waterGrad.addColorStop(1, '#075985');
    }
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, bankH, w, h - bankH);

    // Shore foam edge
    ctx.strokeStyle = 'rgba(224, 247, 250, 0.72)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 24) {
      const y = bankH + Math.sin(x * 0.03 + time * 2.2) * 3;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Flowing animated river current lines
    ctx.lineCap = 'round';
    const laneCount = 7;
    for (let i = 0; i < laneCount; i++) {
      const laneY = bankH + ((h - bankH) * (i + 0.65)) / (laneCount + 0.4);
      const speedOffset = (time * (42 + (i % 3) * 18)) % 220;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(224, 242, 254, 0.24)' : 'rgba(165, 243, 252, 0.18)';
      ctx.lineWidth = 2.5;
      for (let x = -220 + speedOffset; x < w + 220; x += 220) {
        ctx.beginPath();
        ctx.moveTo(x, laneY);
        ctx.bezierCurveTo(x + 35, laneY - 6, x + 75, laneY + 6, x + 115, laneY);
        ctx.stroke();
      }
    }

    // Bottom riverbed pebble border
    ctx.fillStyle = 'rgba(4, 47, 75, 0.28)';
    ctx.fillRect(0, h - 18, w, 18);

    return bankH;
  }

  function drawItemShadow(ctx, radius) {
    ctx.save();
    ctx.fillStyle = 'rgba(2, 44, 73, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, radius * 0.72, radius * 0.85, radius * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawWaterRipple(ctx, radius, time, phase, isDanger) {
    const pulse = (Math.sin(time * 3.5 + phase) + 1) * 0.5;
    ctx.save();
    ctx.strokeStyle = isDanger
      ? `rgba(110, 231, 183, ${0.42 + pulse * 0.25})`
      : `rgba(255, 255, 255, ${0.32 + pulse * 0.25})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, radius * 0.6, radius * (0.95 + pulse * 0.2), radius * (0.34 + pulse * 0.08), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawPlasticBag(ctx, r) {
    // Crinkled white/blue plastic shopping bag
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2.6;

    // Handles
    ctx.beginPath();
    ctx.arc(-r * 0.28, -r * 0.45, r * 0.22, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(r * 0.28, -r * 0.45, r * 0.22, Math.PI, 0);
    ctx.stroke();

    // Bag body
    ctx.beginPath();
    ctx.moveTo(-r * 0.52, -r * 0.42);
    ctx.quadraticCurveTo(-r * 0.68, r * 0.15, -r * 0.45, r * 0.62);
    ctx.quadraticCurveTo(0, r * 0.72, r * 0.48, r * 0.6);
    ctx.quadraticCurveTo(r * 0.66, r * 0.1, r * 0.52, -r * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Recycle-style blue stripe
    ctx.fillStyle = '#0EA5E9';
    ctx.fillRect(-r * 0.28, -r * 0.06, r * 0.56, r * 0.22);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(-r * 0.18, r * 0.24, r * 0.36, r * 0.1);
  }

  function drawPlasticBottle(ctx, r) {
    // Clear cyan PET water bottle
    ctx.save();
    ctx.rotate(-0.35);

    // Bottle body
    ctx.fillStyle = '#E0F7FA';
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-r * 0.32, -r * 0.48, r * 0.64, r * 1.08, r * 0.16);
    ctx.fill();
    ctx.stroke();

    // Neck & blue cap
    ctx.fillStyle = '#BAE6FD';
    ctx.beginPath();
    ctx.roundRect(-r * 0.15, -r * 0.72, r * 0.3, r * 0.26, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0284C7';
    ctx.beginPath();
    ctx.roundRect(-r * 0.18, -r * 0.85, r * 0.36, r * 0.17, 4);
    ctx.fill();

    // Label wrap
    ctx.fillStyle = '#06B6D4';
    ctx.fillRect(-r * 0.31, -r * 0.12, r * 0.62, r * 0.32);

    // Gloss highlight
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-r * 0.16, -r * 0.36);
    ctx.lineTo(-r * 0.16, r * 0.42);
    ctx.stroke();

    ctx.restore();
  }

  function drawBigTrash(ctx, r, variant) {
    if (variant % 2 === 0) {
      // Discarded rubber tire
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.74, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0284C7';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.54, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Large discarded red/orange jerrycan
      ctx.fillStyle = '#F97316';
      ctx.strokeStyle = '#7C2D12';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-r * 0.56, -r * 0.54, r * 1.12, r * 1.16, r * 0.18);
      ctx.fill();
      ctx.stroke();

      // Handle cutout
      ctx.fillStyle = '#0EA5E9';
      ctx.beginPath();
      ctx.roundRect(-r * 0.12, -r * 0.42, r * 0.42, r * 0.18, 5);
      ctx.fill();

      // Cap
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-r * 0.42, -r * 0.7, r * 0.25, r * 0.18);

      // X embossing
      ctx.strokeStyle = '#FED7AA';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-r * 0.28, -r * 0.05);
      ctx.lineTo(r * 0.28, r * 0.42);
      ctx.moveTo(r * 0.28, -r * 0.05);
      ctx.lineTo(-r * 0.28, r * 0.42);
      ctx.stroke();
    }
  }

  function drawOrganicWaste(ctx, r) {
    // Banana peel / organic food waste
    ctx.save();
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#854D0E';
    ctx.lineWidth = 2.2;

    // Left peel
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.52);
    ctx.quadraticCurveTo(-r * 0.65, -r * 0.05, -r * 0.55, r * 0.48);
    ctx.quadraticCurveTo(-r * 0.2, r * 0.2, 0, -r * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right peel
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.52);
    ctx.quadraticCurveTo(r * 0.68, 0, r * 0.52, r * 0.5);
    ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, -r * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Center peel
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.moveTo(-r * 0.12, -r * 0.5);
    ctx.quadraticCurveTo(0, r * 0.2, 0, r * 0.55);
    ctx.quadraticCurveTo(r * 0.2, r * 0.15, r * 0.12, -r * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Stem
    ctx.fillStyle = '#713F12';
    ctx.fillRect(-r * 0.07, -r * 0.68, r * 0.14, r * 0.2);
    ctx.restore();
  }

  function drawFish(ctx, r, time, facing) {
    ctx.save();
    ctx.scale(facing, 1);
    const tailWag = Math.sin(time * 9) * 0.22;

    // Tail fin
    ctx.save();
    ctx.translate(-r * 0.52, 0);
    ctx.rotate(tailWag);
    ctx.fillStyle = '#F97316';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-r * 0.42, -r * 0.34);
    ctx.lineTo(-r * 0.42, r * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Fish body
    ctx.fillStyle = '#FB923C';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.58, r * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // White stripe
    ctx.fillStyle = '#FFF7ED';
    ctx.beginPath();
    ctx.ellipse(-r * 0.05, 0, r * 0.11, r * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(r * 0.28, -r * 0.08, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(r * 0.3, -r * 0.1, r * 0.03, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawLotus(ctx, r) {
    // Green lily pad
    ctx.fillStyle = '#10B981';
    ctx.strokeStyle = '#047857';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, r * 0.1, r * 0.72, 0.25, Math.PI * 2 - 0.25);
    ctx.lineTo(0, r * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pink lotus flower petals
    const petals = [-0.45, 0, 0.45];
    petals.forEach((ang, idx) => {
      ctx.save();
      ctx.rotate(ang);
      ctx.fillStyle = idx === 1 ? '#F472B6' : '#F9A8D4';
      ctx.strokeStyle = '#DB2777';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.18, r * 0.2, r * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawTurtle(ctx, r, facing) {
    ctx.save();
    ctx.scale(facing, 1);

    // Flippers
    ctx.fillStyle = '#4ADE80';
    ctx.strokeStyle = '#166534';
    ctx.lineWidth = 2;
    [
      [-0.3, -0.45],
      [0.25, -0.45],
      [-0.3, 0.45],
      [0.25, 0.45]
    ].forEach(([fx, fy]) => {
      ctx.beginPath();
      ctx.ellipse(r * fx, r * fy, r * 0.2, r * 0.12, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Head
    ctx.beginPath();
    ctx.arc(r * 0.62, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eye
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(r * 0.68, -r * 0.06, r * 0.05, 0, Math.PI * 2);
    ctx.fill();

    // Shell
    ctx.fillStyle = '#16A34A';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.54, r * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#BBF7D0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.28, r * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  function drawSensorBuoy(ctx, r, time) {
    // WaterWatch Horizon smart buoy - DO NOT CLICK!
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-r * 0.52, -r * 0.08, r * 1.04, r * 0.5, r * 0.22);
    ctx.fill();
    ctx.stroke();

    // Mast
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-r * 0.09, -r * 0.64, r * 0.18, r * 0.58);

    // Blinking green status LED
    const blink = Math.sin(time * 6) > 0;
    ctx.fillStyle = blink ? '#22C55E' : '#15803D';
    ctx.beginPath();
    ctx.arc(0, -r * 0.68, r * 0.14, 0, Math.PI * 2);
    ctx.fill();

    if (blink) {
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -r * 0.68, r * 0.28, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawEntity(ctx, entity, time) {
    const bobY = Math.sin(time * 3.2 + entity.phase) * 4;
    const tilt = Math.sin(time * 2.1 + entity.phase) * (entity.isTrash ? 0.08 : 0.03);

    ctx.save();
    ctx.translate(entity.x, entity.y + bobY);

    // Draw subtle water ripple & shadow underneath
    drawItemShadow(ctx, entity.radius);
    drawWaterRipple(ctx, entity.radius, time, entity.phase, !entity.isTrash);

    // Gentle scale pop when spawning
    const spawnScale = Math.min(1, entity.age * 4.5);
    ctx.scale(spawnScale, spawnScale);
    ctx.rotate(tilt);

    const r = entity.radius;
    switch (entity.kind) {
      case 'plastic_bag':
        drawPlasticBag(ctx, r);
        break;
      case 'plastic_bottle':
        drawPlasticBottle(ctx, r);
        break;
      case 'big_trash':
        drawBigTrash(ctx, r, entity.variant || 0);
        break;
      case 'organic_waste':
        drawOrganicWaste(ctx, r);
        break;
      case 'decoy_fish':
        drawFish(ctx, r, time, entity.vx >= 0 ? 1 : -1);
        break;
      case 'decoy_lotus':
        drawLotus(ctx, r);
        break;
      case 'decoy_turtle':
        drawTurtle(ctx, r, entity.vx >= 0 ? 1 : -1);
        break;
      case 'decoy_sensor':
        drawSensorBuoy(ctx, r, time);
        break;
    }

    // Small unobtrusive label/badge for big trash or protected sensor
    if (entity.kind === 'big_trash') {
      ctx.fillStyle = '#FEF08A';
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-18, -r - 12, 36, 17, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#92400E';
      ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('+20', 0, -r - 3);
    } else if (entity.kind === 'decoy_sensor') {
      ctx.fillStyle = '#DCFCE7';
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-24, r * 0.48, 48, 15, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#065F46';
      ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SENSOR', 0, r * 0.48 + 7.5);
    }

    ctx.restore();
  }

  return {
    drawRiverBackground,
    drawEntity
  };
})();
