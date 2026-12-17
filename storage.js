/**
 * WaterWatch Storage Module
 * Handles LocalStorage persistence for settings, game history,
 * participant numbering, and snack reward verification codes.
 */
window.WWStorage = (function () {
  const KEYS = {
    SETTINGS: 'ww_challenge_settings_v1',
    HISTORY: 'ww_challenge_history_v1',
    VISITOR_SEQ: 'ww_challenge_visitor_seq_v1'
  };

  const DEFAULT_SETTINGS = {
    targetScore: 100,
    duration: 15,
    adminPin: '1234',
    soundEnabled: true
  };

  function safeParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function getSettings() {
    const saved = safeParse(localStorage.getItem(KEYS.SETTINGS), {});
    return {
      targetScore: Number(saved.targetScore) >= 10 ? Number(saved.targetScore) : DEFAULT_SETTINGS.targetScore,
      duration: Number(saved.duration) >= 15 ? Number(saved.duration) : DEFAULT_SETTINGS.duration,
      adminPin: typeof saved.adminPin === 'string' && saved.adminPin.length >= 4 ? saved.adminPin : DEFAULT_SETTINGS.adminPin,
      soundEnabled: typeof saved.soundEnabled === 'boolean' ? saved.soundEnabled : DEFAULT_SETTINGS.soundEnabled
    };
  }

  function saveSettings(partial) {
    const next = { ...getSettings(), ...partial };
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(next));
    return next;
  }

  function getHistory() {
    const list = safeParse(localStorage.getItem(KEYS.HISTORY), []);
    return Array.isArray(list) ? list : [];
  }

  function saveHistory(list) {
    localStorage.setItem(KEYS.HISTORY, JSON.stringify(list));
  }

  function getNextVisitorNumber() {
    const current = Number(localStorage.getItem(KEYS.VISITOR_SEQ) || '1');
    return Number.isFinite(current) && current >= 1 ? current : 1;
  }

  function incrementVisitorNumber() {
    const next = getNextVisitorNumber() + 1;
    localStorage.setItem(KEYS.VISITOR_SEQ, String(next));
    return next;
  }

  function formatVisitorLabel(num) {
    return `Pengunjung #${String(num).padStart(3, '0')}`;
  }

  function generateRewardCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const block = (len) => {
      let out = '';
      for (let i = 0; i < len; i++) {
        out += chars[Math.floor(Math.random() * chars.length)];
      }
      return out;
    };
    const existing = new Set(getHistory().map((h) => h.rewardCode).filter(Boolean));
    let code = `WWH-${block(4)}-${block(4)}`;
    while (existing.has(code)) {
      code = `WWH-${block(4)}-${block(4)}`;
    }
    return code;
  }

  function recordSession(session) {
    const settings = getSettings();
    const targetScore = Number(session.targetScore ?? settings.targetScore);
    const score = Number(session.score ?? 0);
    const won = score >= targetScore;
    const rewardCode = won ? generateRewardCode() : null;

    const entry = {
      id: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      playerName: (session.playerName || '').trim() || formatVisitorLabel(getNextVisitorNumber()),
      score,
      targetScore,
      duration: Number(session.duration ?? settings.duration),
      won,
      rewardCode,
      claimed: false,
      timestamp: new Date().toISOString(),
      breakdown: session.breakdown || {}
    };

    const history = getHistory();
    history.unshift(entry);
    saveHistory(history);
    incrementVisitorNumber();
    return entry;
  }

  function toggleRewardClaimed(sessionId) {
    const history = getHistory();
    const idx = history.findIndex((item) => item.id === sessionId);
    if (idx === -1) return null;
    history[idx].claimed = !history[idx].claimed;
    saveHistory(history);
    return history[idx];
  }

  function getStats() {
    const history = getHistory();
    const total = history.length;
    const wins = history.filter((h) => h.won).length;
    const losses = total - wins;
    const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;
    return { total, wins, losses, winRate };
  }

  function getLeaderboard(limit = 50) {
    return [...getHistory()]
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      })
      .slice(0, limit);
  }

  function resetGameData() {
    localStorage.removeItem(KEYS.HISTORY);
    localStorage.setItem(KEYS.VISITOR_SEQ, '1');
  }

  return {
    DEFAULT_SETTINGS,
    getSettings,
    saveSettings,
    getHistory,
    getNextVisitorNumber,
    formatVisitorLabel,
    recordSession,
    toggleRewardClaimed,
    getStats,
    getLeaderboard,
    resetGameData
  };
})();
