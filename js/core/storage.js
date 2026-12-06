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

  function safeJsonReviver(key, value) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      return undefined;
    }
    return value;
  }

  const StorageAdapter = {
    getJSON(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw, safeJsonReviver);
        return parsed !== null && parsed !== undefined ? parsed : fallback;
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
    if (!keys) {
      const empty = { total: 0, mastered: 0, review: 0, focused: 0 };
      return { m1: empty, m2: empty, m3: empty, total: 0, mastered: 0, review: 0, focused: 0, pct: 0, activeWeaknesses: 0 };
    }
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

  // Split map for Module A theorems that were divided into separate cards.
  // Preserves user progress (mastery, submastery, SRS, daily recall, focus)
  // both locally and across cloud sync snapshots.
  const MOD_A_CARD_SPLITS = [
    { parentId: 'm1-1', parentUnits: 4, children: [{ id: 'm1-1b', oldUnits: [4, 5] }] },
    { parentId: 'm1-2', parentUnits: 1, children: [{ id: 'm1-2b', oldUnits: [1] }, { id: 'm1-2c', oldUnits: [2] }] },
    { parentId: 'm1-5', parentUnits: 2, children: [{ id: 'm1-5b', oldUnits: [2, 3, 4] }] },
    { parentId: 'm1-7', parentUnits: 2, children: [{ id: 'm1-7b', oldUnits: [2, 3] }] },
    { parentId: 'm1-8', parentUnits: 2, children: [{ id: 'm1-8b', oldUnits: [2] }] },
    { parentId: 'm1-14', parentUnits: 1, children: [{ id: 'm1-14b', oldUnits: [1] }] },
    { parentId: 'm1-15', parentUnits: 1, children: [{ id: 'm1-15b', oldUnits: [1, 2] }] }
  ];

  function migrateModASplitCards() {
    const keys = STORAGE_KEYS.modA;
    const masteryMap = StorageAdapter.getJSON(keys.MASTERY, {});
    const subMasteryMap = StorageAdapter.getJSON(keys.SUBMASTERY, {});
    const focusList = StorageAdapter.getJSON(keys.FOCUS, []);
    const srsMap = StorageAdapter.getJSON('calc1t_plan_srs_v1', {});
    const daily = StorageAdapter.getJSON('calc1t_plan_daily_v1', null);

    let masteryChanged = false;
    let subChanged = false;
    let focusChanged = false;
    let srsChanged = false;
    let dailyChanged = false;

    const focusSet = new Set(Array.isArray(focusList) ? focusList : []);

    MOD_A_CARD_SPLITS.forEach(({ parentId, parentUnits, children }) => {
      const parentStatus = masteryMap[parentId];
      const oldSub = Array.isArray(subMasteryMap[parentId]) ? subMasteryMap[parentId] : null;
      const hasOutOfRangeSub = Boolean(oldSub && oldSub.some(idx => idx >= parentUnits));

      if (parentStatus === 'mastered') {
        children.forEach(child => {
          const isNewChild = !Object.prototype.hasOwnProperty.call(masteryMap, child.id);
          if (isNewChild) {
            masteryMap[child.id] = 'mastered';
            masteryChanged = true;
            if (focusSet.has(parentId) && !focusSet.has(child.id)) {
              focusSet.add(child.id);
              focusChanged = true;
            }
          }
          if (masteryMap[child.id] === 'mastered') {
            if (srsMap[parentId] && !Object.prototype.hasOwnProperty.call(srsMap, child.id)) {
              srsMap[child.id] = Object.assign({}, srsMap[parentId]);
              srsChanged = true;
            }
            if (daily && Array.isArray(daily.srsRememberedIds) && daily.srsRememberedIds.includes(parentId)) {
              if (!daily.srsRememberedIds.includes(child.id)) {
                daily.srsRememberedIds.push(child.id);
                dailyChanged = true;
              }
              if (Array.isArray(daily.srsReviewedIds) && !daily.srsReviewedIds.includes(child.id)) {
                daily.srsReviewedIds.push(child.id);
                dailyChanged = true;
              }
            }
          }
        });
      }

      if (hasOutOfRangeSub) {
        const keptParent = oldSub.filter(idx => idx >= 0 && idx < parentUnits);
        if (keptParent.length >= parentUnits) {
          delete subMasteryMap[parentId];
          if (parentStatus !== 'mastered') {
            masteryMap[parentId] = 'mastered';
            masteryChanged = true;
          }
        } else if (keptParent.length > 0) {
          subMasteryMap[parentId] = keptParent;
        } else {
          delete subMasteryMap[parentId];
        }
        subChanged = true;

        children.forEach(child => {
          const mapped = child.oldUnits
            .map((oldIdx, newIdx) => (oldSub.includes(oldIdx) ? newIdx : -1))
            .filter(idx => idx >= 0);

          if (!Object.prototype.hasOwnProperty.call(masteryMap, child.id)) {
            if (mapped.length === child.oldUnits.length) {
              masteryMap[child.id] = 'mastered';
              masteryChanged = true;
            } else if (mapped.length > 0) {
              masteryMap[child.id] = parentStatus || 'review';
              masteryChanged = true;
              subMasteryMap[child.id] = mapped;
              subChanged = true;
            }
          }
        });
      }
    });

    if (masteryChanged) StorageAdapter.setJSON(keys.MASTERY, masteryMap);
    if (subChanged) StorageAdapter.setJSON(keys.SUBMASTERY, subMasteryMap);
    if (focusChanged) StorageAdapter.setJSON(keys.FOCUS, Array.from(focusSet));
    if (srsChanged) StorageAdapter.setJSON('calc1t_plan_srs_v1', srsMap);
    if (dailyChanged && daily) StorageAdapter.setJSON('calc1t_plan_daily_v1', daily);

    return masteryChanged || subChanged || focusChanged || srsChanged || dailyChanged;
  }

  // Run migration immediately on script load so all modules see migrated state
  migrateModASplitCards();

  window.CalcStorage = {
    STORAGE_KEYS,
    StorageAdapter,
    getModuleStats,
    migrateModASplitCards
  };
})();
