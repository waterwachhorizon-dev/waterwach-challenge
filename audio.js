/**
 * WaterWatch Arcade Sound Engine (Web Audio API)
 * Synthesizes crisp water splashes, chimes, penalties, and fanfare offline.
 */
window.WWAudio = (function () {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function setEnabled(val) {
    enabled = Boolean(val);
  }

  function isEnabled() {
    return enabled;
  }

  function playTone(freq, duration, type = 'sine', gainPeak = 0.16, delay = 0, slideTo = null) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playGood(points = 10) {
    // Bubble pop + bright arcade chime scaled by point value
    if (points >= 20) {
      playTone(523.25, 0.11, 'triangle', 0.18, 0, 660);
      playTone(659.25, 0.12, 'triangle', 0.18, 0.07, 880);
      playTone(1046.5, 0.18, 'sine', 0.16, 0.14);
    } else if (points >= 15) {
      playTone(587.33, 0.1, 'triangle', 0.17, 0, 740);
      playTone(880, 0.15, 'sine', 0.16, 0.07);
    } else if (points >= 10) {
      playTone(493.88, 0.09, 'sine', 0.16, 0, 680);
      playTone(739.99, 0.13, 'sine', 0.14, 0.06);
    } else {
      playTone(440, 0.09, 'sine', 0.14, 0, 587.33);
    }
  }

  function playBad() {
    // Warning buzzer for hitting protected wildlife / sensor
    playTone(190, 0.16, 'sawtooth', 0.14, 0, 115);
    playTone(150, 0.2, 'square', 0.11, 0.09, 95);
  }

  function playCountdownTick() {
    playTone(660, 0.09, 'sine', 0.14, 0);
  }

  function playStart() {
    playTone(523.25, 0.1, 'triangle', 0.16, 0);
    playTone(659.25, 0.1, 'triangle', 0.16, 0.08);
    playTone(783.99, 0.12, 'triangle', 0.16, 0.16);
    playTone(1046.5, 0.25, 'sine', 0.18, 0.24);
  }

  function playUrgentTick() {
    playTone(880, 0.06, 'square', 0.06, 0);
  }

  function playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      playTone(n, idx === notes.length - 1 ? 0.36 : 0.13, 'triangle', 0.17, idx * 0.09);
    });
  }

  function playLose() {
    playTone(392, 0.16, 'sine', 0.14, 0, 349.23);
    playTone(329.63, 0.18, 'sine', 0.14, 0.15, 293.66);
    playTone(261.63, 0.3, 'triangle', 0.14, 0.31, 220);
  }

  return {
    ensureContext,
    setEnabled,
    isEnabled,
    playGood,
    playBad,
    playCountdownTick,
    playStart,
    playUrgentTick,
    playWin,
    playLose
  };
})();
