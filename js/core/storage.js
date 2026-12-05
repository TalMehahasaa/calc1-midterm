// =========================================================================
// Unified Storage Adapter & Keys (100% compatible with existing localStorage)
// =========================================================================
(function () {
  'use strict';

  const STORAGE_KEYS = {
    FONT: 'calc1t_font_scale',
    THEME: 'calc1t_theme',
    modA: {
      FOCUS: 'calc1t_modA_focus',
      MASTERY: 'calc1t_modA_mastery',
      SUBMASTERY: 'calc1t_modA_submastery'
    },
    modB: {
      FOCUS: 'calc1t_modB_focus',
      MASTERY: 'calc1t_modB_mastery',
      WEAKNESS: 'calc1t_modB_weakness',
      GRADER_MISSES: 'calc1t_modB_grader_misses',
      DIAG_LOG: 'calc1t_modB_diag_log'
    },
    modC: {
      FOCUS: 'calc1t_modC_focus',
      MASTERY: 'calc1t_modC_mastery',
      WEAKNESS: 'calc1t_modC_weakness'
    }
  };

  const StorageAdapter = {
    getJSON(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return fallback;
      }
    },
    setJSON(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        if (window.CalcSync) window.CalcSync.schedulePush();
      } catch (e) { /* ignore quota errors */ }
    },
    getString(key, fallback) {
      try {
        const val = localStorage.getItem(key);
        return val !== null ? val : fallback;
      } catch (e) {
        return fallback;
      }
    },
    setString(key, value) {
      try {
        localStorage.setItem(key, String(value));
        if (window.CalcSync) window.CalcSync.schedulePush();
      } catch (e) { /* ignore */ }
    },
    clearAllModules() {
      try {
        Object.keys(localStorage).forEach(k => {
          if (k.startsWith('calc1t_mod') || k.startsWith('calc1t_plan_')) {
            localStorage.removeItem(k);
          }
        });
        if (window.CalcSync) window.CalcSync.schedulePush();
      } catch (e) { /* ignore */ }
    }
  };

  function getModuleStats(modKey, mode1Cards, mode2Cards, mode3Cards) {
    const keys = STORAGE_KEYS[modKey];
    const masteryMap = StorageAdapter.getJSON(keys.MASTERY, {});
    const focusSet = new Set(StorageAdapter.getJSON(keys.FOCUS, []));
    const weaknessMap = keys.WEAKNESS ? StorageAdapter.getJSON(keys.WEAKNESS, {}) : {};

    const calc = (cards) => {
      const list = cards || [];
      const total = list.length;
      const mastered = list.filter(c => masteryMap[c.id] === 'mastered').length;
      const review = list.filter(c => masteryMap[c.id] === 'review' || masteryMap[c.id] === 'stuck').length;
      const focused = list.filter(c => focusSet.has(c.id)).length;
      return { total, mastered, review, focused };
    };

    const m1 = calc(mode1Cards);
    const m2 = calc(mode2Cards);
    const m3 = calc(mode3Cards);
    const total = m1.total + m2.total + m3.total;
    const mastered = m1.mastered + m2.mastered + m3.mastered;
    const review = m1.review + m2.review + m3.review;
    const focused = m1.focused + m2.focused + m3.focused;
    const activeWeaknesses = Object.values(weaknessMap).filter(v => v > 0).length;

    return {
      m1, m2, m3, total, mastered, review, focused,
      pct: total ? Math.round((mastered / total) * 100) : 0,
      activeWeaknesses
    };
  }

  window.CalcStorage = {
    STORAGE_KEYS,
    StorageAdapter,
    getModuleStats
  };
})();
