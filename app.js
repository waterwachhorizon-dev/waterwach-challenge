/**
 * WaterWatch Challenge – Main Application Controller
 */
(function () {
  const screens = {
    home: document.getElementById('homeScreen'),
    game: document.getElementById('gameScreen'),
    result: document.getElementById('resultScreen'),
    leaderboard: document.getElementById('leaderboardScreen'),
    admin: document.getElementById('adminScreen')
  };

  // Global UI Elements
  const topBar = document.getElementById('topBar');
  const brandHomeBtn = document.getElementById('brandHomeBtn');
  const navLeaderboardBtn = document.getElementById('navLeaderboardBtn');
  const boothModeBtn = document.getElementById('boothModeBtn');
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const soundIcon = document.getElementById('soundIcon');
  const navAdminBtn = document.getElementById('navAdminBtn');

  // Home Elements
  const playerNameInput = document.getElementById('playerNameInput');
  const startGameBtn = document.getElementById('startGameBtn');
  const homeDurationInfo = document.getElementById('homeDurationInfo');
  const homeTargetInfo = document.getElementById('homeTargetInfo');
  const homeMiniLeaderboard = document.getElementById('homeMiniLeaderboard');
  const openLbFromHomeBtn = document.getElementById('openLbFromHomeBtn');

  // Game HUD Elements
  const gameCanvas = document.getElementById('gameCanvas');
  const hudPlayerName = document.getElementById('hudPlayerName');
  const hudDifficultyBadge = document.getElementById('hudDifficultyBadge');
  const hudTargetScore = document.getElementById('hudTargetScore');
  const hudScore = document.getElementById('hudScore');
  const hudSnackStatus = document.getElementById('hudSnackStatus');
  const hudProgressBar = document.getElementById('hudProgressBar');
  const hudTimerBox = document.getElementById('hudTimerBox');
  const hudTimer = document.getElementById('hudTimer');
  const hudWqiValue = document.getElementById('hudWqiValue');
  const hudWqiBar = document.getElementById('hudWqiBar');
  const hudComboPill = document.getElementById('hudComboPill');
  const gameSoundBtn = document.getElementById('gameSoundBtn');
  const quitGameBtn = document.getElementById('quitGameBtn');
  const stageOverlay = document.getElementById('stageOverlay');
  const stageOverlayText = document.getElementById('stageOverlayText');
  const stageOverlaySub = document.getElementById('stageOverlaySub');
  const penaltyFlash = document.getElementById('penaltyFlash');

  // Result Elements
  const confettiCanvas = document.getElementById('confettiCanvas');
  const resultCard = document.getElementById('resultCard');
  const resultIconRing = document.getElementById('resultIconRing');
  const resultHeadline = document.getElementById('resultHeadline');
  const resultSubheadline = document.getElementById('resultSubheadline');
  const resultFinalScore = document.getElementById('resultFinalScore');
  const resultTargetScore = document.getElementById('resultTargetScore');
  const resultDeltaCard = document.getElementById('resultDeltaCard');
  const resultDeltaLabel = document.getElementById('resultDeltaLabel');
  const resultDeltaValue = document.getElementById('resultDeltaValue');
  const rewardTicketBox = document.getElementById('rewardTicketBox');
  const rewardCodeDisplay = document.getElementById('rewardCodeDisplay');
  const copyRewardCodeBtn = document.getElementById('copyRewardCodeBtn');
  const retryInfoBox = document.getElementById('retryInfoBox');
  const retryShortfallText = document.getElementById('retryShortfallText');
  const sessionBreakdown = document.getElementById('sessionBreakdown');
  const nextVisitorBtn = document.getElementById('nextVisitorBtn');
  const playAgainSameBtn = document.getElementById('playAgainSameBtn');
  const resultToHomeBtn = document.getElementById('resultToHomeBtn');

  // Leaderboard Elements
  const lbBackHomeBtn = document.getElementById('lbBackHomeBtn');
  const leaderboardBody = document.getElementById('leaderboardBody');
  const lbTabBtns = document.querySelectorAll('[data-lb-tab]');

  // Admin Elements
  const adminGate = document.getElementById('adminGate');
  const adminDashboard = document.getElementById('adminDashboard');
  const adminLoginForm = document.getElementById('adminLoginForm');
  const adminPinInput = document.getElementById('adminPinInput');
  const adminPinError = document.getElementById('adminPinError');
  const adminCancelBtn = document.getElementById('adminCancelBtn');
  const adminLockBtn = document.getElementById('adminLockBtn');
  const adminBackHomeBtn = document.getElementById('adminBackHomeBtn');

  const admTotalPlayers = document.getElementById('admTotalPlayers');
  const admWinCount = document.getElementById('admWinCount');
  const admLoseCount = document.getElementById('admLoseCount');
  const admWinRate = document.getElementById('admWinRate');

  const adminSettingsForm = document.getElementById('adminSettingsForm');
  const settingTargetScore = document.getElementById('settingTargetScore');
  const settingDuration = document.getElementById('settingDuration');
  const settingPin = document.getElementById('settingPin');
  const settingsSavedMsg = document.getElementById('settingsSavedMsg');
  const adminResetDataBtn = document.getElementById('adminResetDataBtn');
  const verifySearchInput = document.getElementById('verifySearchInput');
  const adminVerifyList = document.getElementById('adminVerifyList');
  const adminHistoryBody = document.getElementById('adminHistoryBody');

  // Confirmation Modal
  const confirmModal = document.getElementById('confirmModal');
  const confirmCancelBtn = document.getElementById('confirmCancelBtn');
  const confirmOkBtn = document.getElementById('confirmOkBtn');

  let activeLbTab = 'top';
  let adminUnlocked = false;
  let lastPlayerName = '';
  let confettiAnimId = null;

  /* ==================== AMBIENT BACKGROUND ==================== */
  function startAmbientBackground() {
    const bg = document.getElementById('bgCanvas');
    if (!bg) return;
    const ctx = bg.getContext('2d');
    const bubbles = Array.from({ length: 26 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 4 + Math.random() * 14,
      speed: 14 + Math.random() * 28,
      alpha: 0.08 + Math.random() * 0.18
    }));

    function resize() {
      bg.width = window.innerWidth;
      bg.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    let last = performance.now();
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, bg.width, bg.height);

      for (const b of bubbles) {
        b.y -= b.speed * dt;
        b.x += Math.sin(now * 0.001 + b.y * 0.01) * 8 * dt;
        if (b.y < -30) {
          b.y = bg.height + 30;
          b.x = Math.random() * bg.width;
        }
        ctx.fillStyle = `rgba(255, 255, 255, ${b.alpha})`;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ==================== CONFETTI CELEBRATION ==================== */
  function launchConfetti() {
    stopConfetti();
    const ctx = confettiCanvas.getContext('2d');
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;

    const colors = ['#10B981', '#06B6D4', '#38BDF8', '#FDE047', '#F97316', '#FFFFFF'];
    const pieces = Array.from({ length: 110 }, () => ({
      x: Math.random() * confettiCanvas.width,
      y: -20 - Math.random() * 260,
      w: 7 + Math.random() * 8,
      h: 5 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 140,
      vy: 150 + Math.random() * 220,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 8,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    let last = performance.now();
    let elapsed = 0;

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

      for (const p of pieces) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vRot * dt;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      if (elapsed < 4.2) {
        confettiAnimId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
    }
    confettiAnimId = requestAnimationFrame(frame);
  }

  function stopConfetti() {
    if (confettiAnimId) {
      cancelAnimationFrame(confettiAnimId);
      confettiAnimId = null;
    }
    const ctx = confettiCanvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }

  /* ==================== NAVIGATION & SOUND ==================== */
  function showScreen(name) {
    Object.values(screens).forEach((el) => el.classList.remove('active'));
    screens[name].classList.add('active');
    document.body.classList.toggle('in-game', name === 'game');

    if (name !== 'result') {
      stopConfetti();
    }
    if (name === 'home') {
      refreshHomeView();
    } else if (name === 'leaderboard') {
      renderLeaderboard();
    } else if (name === 'admin') {
      renderAdminView();
    }
  }

  function syncSoundUI() {
    const enabled = window.WWAudio.isEnabled();
    const icon = enabled ? '🔊' : '🔇';
    soundIcon.textContent = icon;
    gameSoundBtn.textContent = icon;
  }

  function toggleSound() {
    const next = !window.WWAudio.isEnabled();
    window.WWAudio.setEnabled(next);
    window.WWStorage.saveSettings({ soundEnabled: next });
    syncSoundUI();
  }

  function formatDateTime(iso) {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ==================== HOME SCREEN ==================== */
  function refreshHomeView() {
    const settings = window.WWStorage.getSettings();
    const nextVisitor = window.WWStorage.formatVisitorLabel(window.WWStorage.getNextVisitorNumber());

    homeDurationInfo.textContent = `${settings.duration} Detik`;
    homeTargetInfo.textContent = `${settings.targetScore} Poin`;
    playerNameInput.placeholder = `Otomatis: ${nextVisitor}`;

    const top3 = window.WWStorage.getLeaderboard(3);
    if (top3.length === 0) {
      homeMiniLeaderboard.innerHTML =
        '<div class="empty-state-msg">Belum ada peserta bermain. Jadilah yang pertama mencetak skor tertinggi!</div>';
      return;
    }

    homeMiniLeaderboard.innerHTML = top3
      .map((item, idx) => {
        const rankClass = idx === 0 ? 'r1' : idx === 1 ? 'r2' : 'r3';
        return `
          <div class="mini-lb-row">
            <div class="mini-lb-left">
              <span class="mini-lb-rank ${rankClass}">${idx + 1}</span>
              <span>${escapeHtml(item.playerName)}</span>
            </div>
            <span class="mini-lb-score">${item.score} poin</span>
          </div>
        `;
      })
      .join('');
  }

  /* ==================== GAMEPLAY FLOW ==================== */
  function beginGameSession(customName) {
    window.WWAudio.ensureContext();
    const settings = window.WWStorage.getSettings();
    const fallbackName = window.WWStorage.formatVisitorLabel(window.WWStorage.getNextVisitorNumber());
    const playerName = (customName !== undefined ? customName : playerNameInput.value).trim() || fallbackName;
    lastPlayerName = playerName;

    hudPlayerName.textContent = playerName;
    hudTargetScore.textContent = settings.targetScore;
    hudTimer.textContent = settings.duration;
    hudTimerBox.classList.remove('urgent');

    showScreen('game');

    window.WWGame.start(
      {
        playerName,
        targetScore: settings.targetScore,
        duration: settings.duration
      },
      {
        onCountdown: (bigText, subText) => {
          if (bigText) {
            stageOverlay.classList.remove('hidden');
            stageOverlayText.textContent = bigText;
            stageOverlaySub.textContent = subText;
          } else {
            stageOverlay.classList.add('hidden');
          }
        },
        onHudUpdate: (data) => {
          hudScore.textContent = data.score;
          hudTimer.textContent = data.remaining;
          hudDifficultyBadge.textContent = data.waveText;
          hudWqiValue.textContent = `${data.wqi}%`;
          hudWqiBar.style.width = `${data.wqi}%`;
          hudComboPill.textContent = `🔥 Combo x${data.combo}`;

          const pct = Math.min(100, Math.round((data.score / data.targetScore) * 100));
          hudProgressBar.style.width = `${pct}%`;

          if (data.score >= data.targetScore) {
            hudSnackStatus.textContent = '🎉 Target Snack Tercapai!';
            hudSnackStatus.classList.add('achieved');
          } else {
            const left = data.targetScore - data.score;
            hudSnackStatus.textContent = `Kurang ${left} poin lagi`;
            hudSnackStatus.classList.remove('achieved');
          }

          hudTimerBox.classList.toggle('urgent', Boolean(data.urgent));
        },
        onPenalty: () => {
          penaltyFlash.classList.add('active');
          setTimeout(() => penaltyFlash.classList.remove('active'), 190);
        },
        onGameEnd: (summary) => {
          stageOverlay.classList.remove('hidden');
          stageOverlayText.textContent = 'WAKTU HABIS!';
          stageOverlaySub.textContent = 'Menghitung skor akhir Anda...';

          setTimeout(() => {
            stageOverlay.classList.add('hidden');
            const savedRecord = window.WWStorage.recordSession(summary);
            showResultScreen(savedRecord);
          }, 950);
        }
      }
    );
  }

  function showResultScreen(record) {
    showScreen('result');

    resultFinalScore.textContent = `${record.score}`;
    resultTargetScore.textContent = `${record.targetScore}`;

    if (record.won) {
      resultCard.classList.remove('lose');
      resultIconRing.textContent = '🏆';
      resultHeadline.textContent = 'SELAMAT!';
      resultSubheadline.textContent = 'ANDA BERHAK MENDAPATKAN SNACK';

      resultDeltaCard.className = 'result-metric win-badge';
      resultDeltaLabel.textContent = 'Status Hadiah';
      resultDeltaValue.textContent = 'BERHASIL ✓';

      rewardTicketBox.classList.remove('hidden');
      retryInfoBox.classList.add('hidden');
      rewardCodeDisplay.textContent = record.rewardCode;

      window.WWAudio.playWin();
      launchConfetti();
    } else {
      resultCard.classList.add('lose');
      resultIconRing.textContent = '💧';
      resultHeadline.textContent = 'COBA LAGI DI KESEMPATAN BERIKUTNYA';
      resultSubheadline.textContent = 'Terima kasih sudah menjaga kebersihan sungai!';

      const shortfall = Math.max(0, record.targetScore - record.score);
      resultDeltaCard.className = 'result-metric lose-badge';
      resultDeltaLabel.textContent = 'Kekurangan Poin';
      resultDeltaValue.textContent = `-${shortfall} Poin`;

      rewardTicketBox.classList.add('hidden');
      retryInfoBox.classList.remove('hidden');
      retryShortfallText.textContent = `Skor Anda ${record.score} poin — kurang ${shortfall} poin dari target ${record.targetScore} poin.`;

      window.WWAudio.playLose();
    }

    const bd = record.breakdown || {};
    sessionBreakdown.innerHTML = `
      <span class="breakdown-chip">🛍️ Plastik: ${bd.plastic_bag || 0}</span>
      <span class="breakdown-chip">🧴 Botol: ${bd.plastic_bottle || 0}</span>
      <span class="breakdown-chip">🛞 Sampah Besar: ${bd.big_trash || 0}</span>
      <span class="breakdown-chip">🍌 Organik: ${bd.organic_waste || 0}</span>
      <span class="breakdown-chip">⚠️ Salah Objek: ${bd.wrong || 0}</span>
    `;
  }

  /* ==================== LEADERBOARD ==================== */
  function renderLeaderboard() {
    const records =
      activeLbTab === 'top'
        ? window.WWStorage.getLeaderboard(50)
        : window.WWStorage.getHistory().slice(0, 50);

    if (records.length === 0) {
      leaderboardBody.innerHTML =
        '<tr><td colspan="7" style="text-align:center; padding:28px; color:#64748b;">Belum ada riwayat permainan tersimpan.</td></tr>';
      return;
    }

    leaderboardBody.innerHTML = records
      .map((item, idx) => {
        const rankDisplay =
          activeLbTab === 'top'
            ? idx === 0
              ? '🥇 #1'
              : idx === 1
                ? '🥈 #2'
                : idx === 2
                  ? '🥉 #3'
                  : `#${idx + 1}`
            : `${idx + 1}`;

        return `
          <tr>
            <td><strong>${rankDisplay}</strong></td>
            <td><strong>${escapeHtml(item.playerName)}</strong></td>
            <td><strong>${item.score}</strong></td>
            <td>${item.targetScore}</td>
            <td>${item.duration} dtk</td>
            <td>${formatDateTime(item.timestamp)}</td>
            <td>
              <span class="status-pill ${item.won ? 'win' : 'lose'}">
                ${item.won ? 'BERHASIL' : 'BELUM BERHASIL'}
              </span>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  /* ==================== ADMIN PANEL ==================== */
  function renderAdminView() {
    if (!adminUnlocked) {
      adminGate.classList.remove('hidden');
      adminDashboard.classList.add('hidden');
      adminPinInput.value = '';
      adminPinError.classList.add('hidden');
      return;
    }

    adminGate.classList.add('hidden');
    adminDashboard.classList.remove('hidden');

    const settings = window.WWStorage.getSettings();
    const stats = window.WWStorage.getStats();
    const history = window.WWStorage.getHistory();

    admTotalPlayers.textContent = stats.total;
    admWinCount.textContent = stats.wins;
    admLoseCount.textContent = stats.losses;
    admWinRate.textContent = `${stats.winRate}%`;

    settingTargetScore.value = settings.targetScore;
    settingDuration.value = settings.duration;
    settingPin.value = '';

    renderVerifyList();
    renderAdminHistory(history);
  }

  function renderVerifyList() {
    const query = (verifySearchInput.value || '').trim().toLowerCase();
    const winners = window.WWStorage.getHistory().filter((h) => h.won && h.rewardCode);
    const filtered = query
      ? winners.filter(
          (w) =>
            w.rewardCode.toLowerCase().includes(query) ||
            w.playerName.toLowerCase().includes(query)
        )
      : winners;

    if (filtered.length === 0) {
      adminVerifyList.innerHTML =
        '<div class="empty-state-msg">Belum ada kode verifikasi hadiah yang cocok.</div>';
      return;
    }

    adminVerifyList.innerHTML = filtered
      .map(
        (w) => `
      <div class="verify-item">
        <div>
          <div class="verify-code">${escapeHtml(w.rewardCode)}</div>
          <div class="verify-meta">${escapeHtml(w.playerName)} • Skor ${w.score} • ${formatDateTime(w.timestamp)}</div>
        </div>
        <button type="button" class="btn-claim-toggle ${w.claimed ? 'claimed' : ''}" data-claim-id="${w.id}">
          ${w.claimed ? '✓ Sudah Diklaim' : 'Tandai Diklaim'}
        </button>
      </div>
    `
      )
      .join('');
  }

  function renderAdminHistory(history) {
    if (history.length === 0) {
      adminHistoryBody.innerHTML =
        '<tr><td colspan="7" style="text-align:center; padding:24px; color:#64748b;">Belum ada data permainan.</td></tr>';
      return;
    }

    adminHistoryBody.innerHTML = history
      .map(
        (h) => `
      <tr>
        <td>${formatDateTime(h.timestamp)}</td>
        <td><strong>${escapeHtml(h.playerName)}</strong></td>
        <td><strong>${h.score}</strong></td>
        <td>${h.targetScore}</td>
        <td>${h.duration} dtk</td>
        <td>
          <span class="status-pill ${h.won ? 'win' : 'lose'}">
            ${h.won ? 'BERHASIL' : 'BELUM BERHASIL'}
          </span>
        </td>
        <td><code>${h.rewardCode || '—'}</code></td>
      </tr>
    `
      )
      .join('');
  }

  /* ==================== BOOTH BIG-SCREEN MODE ==================== */
  function toggleBoothMode() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      document.body.classList.add('booth-mode');
      boothModeBtn.classList.add('active-mode');
    } else {
      document.exitFullscreen?.().catch(() => {});
      document.body.classList.remove('booth-mode');
      boothModeBtn.classList.remove('active-mode');
    }
  }

  document.addEventListener('fullscreenchange', () => {
    const isFs = Boolean(document.fullscreenElement);
    document.body.classList.toggle('booth-mode', isFs);
    boothModeBtn.classList.toggle('active-mode', isFs);
  });

  /* ==================== EVENT BINDINGS ==================== */
  function bindEvents() {
    brandHomeBtn.addEventListener('click', () => showScreen('home'));
    navLeaderboardBtn.addEventListener('click', () => showScreen('leaderboard'));
    openLbFromHomeBtn.addEventListener('click', () => showScreen('leaderboard'));
    lbBackHomeBtn.addEventListener('click', () => showScreen('home'));
    navAdminBtn.addEventListener('click', () => showScreen('admin'));
    adminCancelBtn.addEventListener('click', () => showScreen('home'));
    adminBackHomeBtn.addEventListener('click', () => showScreen('home'));

    boothModeBtn.addEventListener('click', toggleBoothMode);
    soundToggleBtn.addEventListener('click', toggleSound);
    gameSoundBtn.addEventListener('click', toggleSound);

    startGameBtn.addEventListener('click', () => beginGameSession());
    playerNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        beginGameSession();
      }
    });

    quitGameBtn.addEventListener('click', () => {
      window.WWGame.stop();
      showScreen('home');
    });

    nextVisitorBtn.addEventListener('click', () => {
      playerNameInput.value = '';
      showScreen('home');
    });

    resultToHomeBtn.addEventListener('click', () => {
      playerNameInput.value = '';
      showScreen('home');
    });

    playAgainSameBtn.addEventListener('click', () => {
      beginGameSession(lastPlayerName);
    });

    copyRewardCodeBtn.addEventListener('click', () => {
      const code = rewardCodeDisplay.textContent;
      if (navigator.clipboard && code) {
        navigator.clipboard.writeText(code).then(() => {
          copyRewardCodeBtn.textContent = 'Tersalin!';
          setTimeout(() => (copyRewardCodeBtn.textContent = 'Salin'), 1500);
        }).catch(() => {});
      }
    });

    lbTabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeLbTab = btn.dataset.lbTab;
        lbTabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        renderLeaderboard();
      });
    });

    adminLoginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const settings = window.WWStorage.getSettings();
      if (adminPinInput.value.trim() === settings.adminPin) {
        adminUnlocked = true;
        adminPinError.classList.add('hidden');
        renderAdminView();
      } else {
        adminPinError.classList.remove('hidden');
      }
    });

    adminLockBtn.addEventListener('click', () => {
      adminUnlocked = false;
      renderAdminView();
    });

    adminSettingsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nextTarget = Math.max(10, Number(settingTargetScore.value) || 100);
      const nextDuration = Math.max(15, Number(settingDuration.value) || 15);
      const patch = {
        targetScore: nextTarget,
        duration: nextDuration
      };
      const newPin = settingPin.value.trim();
      if (newPin.length >= 4) {
        patch.adminPin = newPin;
      }
      window.WWStorage.saveSettings(patch);
      settingPin.value = '';
      settingsSavedMsg.classList.remove('hidden');
      setTimeout(() => settingsSavedMsg.classList.add('hidden'), 2200);
      refreshHomeView();
    });

    verifySearchInput.addEventListener('input', renderVerifyList);

    adminVerifyList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-claim-id]');
      if (!btn) return;
      window.WWStorage.toggleRewardClaimed(btn.dataset.claimId);
      renderVerifyList();
    });

    adminResetDataBtn.addEventListener('click', () => {
      confirmModal.classList.remove('hidden');
    });

    confirmCancelBtn.addEventListener('click', () => {
      confirmModal.classList.add('hidden');
    });

    confirmOkBtn.addEventListener('click', () => {
      window.WWStorage.resetGameData();
      confirmModal.classList.add('hidden');
      renderAdminView();
      refreshHomeView();
    });
  }

  /* ==================== INIT ==================== */
  function init() {
    const settings = window.WWStorage.getSettings();
    window.WWAudio.setEnabled(settings.soundEnabled);
    syncSoundUI();

    window.WWGame.init(gameCanvas);
    startAmbientBackground();
    bindEvents();
    refreshHomeView();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
