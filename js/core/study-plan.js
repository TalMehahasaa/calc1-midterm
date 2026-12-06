// =========================================================================
// Daily Study Plan Engine:
//   1. Daily Theorem & Tool Recall (Light Spaced Repetition for modA)
//   2. Daily Blind Practice Set (Topic-free, Weakness-aware for modB & modC)
// =========================================================================
(function () {
  'use strict';

  const { STORAGE_KEYS, StorageAdapter } = window.CalcStorage;

  const PLAN_KEYS = {
    SRS: 'calc1t_plan_srs_v1',
    DAILY: 'calc1t_plan_daily_v1',
    PRESET: 'calc1t_plan_preset_v1'
  };

  // Leitner-style intervals in days after remembering a card
  const SRS_INTERVALS = [1, 2, 4, 7, 10];

  const SRS_BUCKETS = [
    { key: 'theorems', mode: 'mode1', label: 'משפטים והגדרות', newQuota: 8, busyQuota: 5, busyThreshold: 8 },
    { key: 'tools', mode: 'mode2', label: 'ארגז הכלים לפי מטרה', newQuota: 3, busyQuota: 2, busyThreshold: 4 },
    { key: 'counterexamples', mode: 'mode3', label: 'דוגמאות נגד קטלניות', newQuota: 2, busyQuota: 1, busyThreshold: 3 }
  ];

  const SET_PRESETS = {
    light: {
      id: 'light',
      label: 'קל',
      counts: { open: 1, bugs: 0, tf: 2, mcq: 1 }
    },
    standard: {
      id: 'standard',
      label: 'רגיל',
      counts: { open: 2, bugs: 1, tf: 3, mcq: 1 }
    },
    extended: {
      id: 'extended',
      label: 'מורחב',
      counts: { open: 3, bugs: 1, tf: 4, mcq: 2 }
    }
  };

  const SET_BUCKETS = [
    { key: 'open', mod: 'modB', mode: 'mode1', label: 'שאלות פתוחות ממבחני עבר' },
    { key: 'bugs', mod: 'modB', mode: 'mode2', label: 'ציד באגים בהוכחות' },
    { key: 'tf', mod: 'modC', mode: 'mode1', label: 'נכון או מלכודת?' },
    { key: 'mcq', mod: 'modC', mode: 'mode2', label: 'סימולטור אמריקאי' }
  ];

  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function addDays(dateKey, days) {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + days);
    const ny = dt.getFullYear();
    const nm = String(dt.getMonth() + 1).padStart(2, '0');
    const nd = String(dt.getDate()).padStart(2, '0');
    return `${ny}-${nm}-${nd}`;
  }

  function shuffleCopy(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getCardsForMode(mod, mode) {
    const data = window.CalcData && window.CalcData[mod];
    if (!data) return [];
    if (mod === 'modC') {
      return mode === 'mode1' ? (data.TF_CARDS || []) : (data.MCQ_CARDS || []);
    }
    if (mode === 'mode1') return data.MODE1_CARDS || [];
    if (mode === 'mode2') return data.MODE2_CARDS || [];
    return data.MODE3_CARDS || [];
  }

  function getModStorage(mod) {
    const keys = STORAGE_KEYS[mod];
    let weakness = keys.WEAKNESS ? StorageAdapter.getJSON(keys.WEAKNESS, {}) : {};
    if (mod === 'modB' || mod === 'modC') {
      const wB = StorageAdapter.getJSON(STORAGE_KEYS.modB.WEAKNESS, {});
      const wC = StorageAdapter.getJSON(STORAGE_KEYS.modC.WEAKNESS, {});
      weakness = Object.assign({}, wB);
      Object.entries(wC).forEach(([k, v]) => {
        weakness[k] = (weakness[k] || 0) + (Number(v) || 0);
      });
    }
    return {
      mastery: StorageAdapter.getJSON(keys.MASTERY, {}),
      focus: new Set(StorageAdapter.getJSON(keys.FOCUS, [])),
      weakness
    };
  }

  function loadSrsMap() {
    return StorageAdapter.getJSON(PLAN_KEYS.SRS, {});
  }

  function saveSrsMap(map) {
    StorageAdapter.setJSON(PLAN_KEYS.SRS, map);
  }

  function getSavedPreset() {
    const p = StorageAdapter.getString(PLAN_KEYS.PRESET, 'standard');
    return SET_PRESETS[p] ? p : 'standard';
  }

  function pickBlindCards(mod, mode, count, excludeIds, strictExclude) {
    if (count <= 0) return [];
    const cards = getCardsForMode(mod, mode);
    if (cards.length === 0) return [];

    const st = getModStorage(mod);
    const activeWeakSkills = new Set(
      Object.entries(st.weakness || {})
        .filter(([, v]) => v > 0)
        .map(([k]) => k)
    );
    const excludeSet = new Set(excludeIds || []);

    const matchesWeakness = (card) => {
      if (activeWeakSkills.size === 0) return false;
      if (card.topic && activeWeakSkills.has(card.topic)) return true;
      if (Array.isArray(card.skills) && card.skills.some(s => activeWeakSkills.has(s))) return true;
      return false;
    };

    const isReview = (card) => st.mastery[card.id] === 'review' || st.mastery[card.id] === 'stuck';
    const isHwSub = (card) => Boolean(card.hwSubmission);

    const sortByTier = (list) => {
      // Primary pool (past exams & extra worksheet practice) takes priority over
      // homework submission questions already solved and submitted.
      // Tier 1: Primary unmastered cards matching active weaknesses (blind reinforcement)
      const tier1 = shuffleCopy(list.filter(c => !isHwSub(c) && st.mastery[c.id] !== 'mastered' && matchesWeakness(c)));
      // Tier 2: Other primary unmastered cards
      const tier2 = shuffleCopy(list.filter(c => !isHwSub(c) && st.mastery[c.id] !== 'mastered' && !matchesWeakness(c)));
      // Tier 3: Primary mastered cards marked for focus
      const tier3 = shuffleCopy(list.filter(c => !isHwSub(c) && st.mastery[c.id] === 'mastered' && st.focus.has(c.id)));
      // Tier 4: Unmastered homework submission cards explicitly flagged for review or focus
      const tier4 = shuffleCopy(list.filter(c => isHwSub(c) && st.mastery[c.id] !== 'mastered' && (isReview(c) || st.focus.has(c.id))));
      // Tier 5: Other unmastered homework submission cards (fallback once primary unmastered are exhausted)
      const tier5 = shuffleCopy(list.filter(c => isHwSub(c) && st.mastery[c.id] !== 'mastered' && !isReview(c) && !st.focus.has(c.id)));
      // Tier 6: Remaining primary mastered cards
      const tier6 = shuffleCopy(list.filter(c => !isHwSub(c) && st.mastery[c.id] === 'mastered' && !st.focus.has(c.id)));
      // Tier 7: Mastered homework submission cards (lowest priority)
      const tier7 = shuffleCopy(list.filter(c => isHwSub(c) && st.mastery[c.id] === 'mastered'));
      return [...tier1, ...tier2, ...tier3, ...tier4, ...tier5, ...tier6, ...tier7];
    };

    const pool = cards.filter(c => !excludeSet.has(c.id));
    const fallbackPool = strictExclude ? [] : cards.filter(c => excludeSet.has(c.id));
    const combined = [...sortByTier(pool), ...sortByTier(fallbackPool)];
    const picked = [];
    const seen = new Set();
    for (const c of combined) {
      if (picked.length >= count) break;
      if (!seen.has(c.id)) {
        seen.add(c.id);
        picked.push(c.id);
      }
    }
    return picked;
  }

  function buildSetForPreset(presetId, excludeIds) {
    const preset = SET_PRESETS[presetId] || SET_PRESETS.standard;
    const set = {
      open: pickBlindCards('modB', 'mode1', preset.counts.open, excludeIds),
      bugs: pickBlindCards('modB', 'mode2', preset.counts.bugs, excludeIds),
      tf: pickBlindCards('modC', 'mode1', preset.counts.tf, excludeIds),
      mcq: pickBlindCards('modC', 'mode2', preset.counts.mcq, excludeIds),
      completedIds: []
    };
    return set;
  }

  function buildSrsBatch(today, srs, excludeIds) {
    const excludeSet = new Set(excludeIds || []);
    const batch = {};
    SRS_BUCKETS.forEach(b => {
      const cards = getCardsForMode('modA', b.mode);
      const due = [];
      const fresh = [];
      cards.forEach(c => {
        if (excludeSet.has(c.id)) return;
        const entry = srs[c.id];
        if (!entry) {
          fresh.push(c.id);
        } else if (entry.nextDue <= today) {
          due.push({ id: c.id, box: entry.box });
        }
      });
      due.sort((a, b2) => a.box - b2.box);
      const quota = due.length >= b.busyThreshold ? b.busyQuota : b.newQuota;
      batch[b.key] = [
        ...due.map(x => x.id),
        ...fresh.slice(0, quota)
      ];
    });
    return batch;
  }

  function ensureDailyState() {
    const today = getTodayKey();
    const saved = StorageAdapter.getJSON(PLAN_KEYS.DAILY, null);
    if (saved && saved.date === today && saved.set) {
      if (!saved.srsBatch) {
        saved.srsBatch = buildSrsBatch(today, loadSrsMap(), saved.srsRememberedIds || []);
        StorageAdapter.setJSON(PLAN_KEYS.DAILY, saved);
      }
      return saved;
    }
    const presetId = getSavedPreset();
    const fresh = {
      date: today,
      srsReviewedIds: [],
      srsRememberedIds: [],
      srsForgottenIds: [],
      srsBatch: buildSrsBatch(today, loadSrsMap(), []),
      setPreset: presetId,
      set: buildSetForPreset(presetId, []),
      practicedTodayIds: [],
      setsCompletedToday: 0
    };
    StorageAdapter.setJSON(PLAN_KEYS.DAILY, fresh);
    return fresh;
  }

  function saveDailyState(state) {
    StorageAdapter.setJSON(PLAN_KEYS.DAILY, state);
  }

  // Called automatically by DeckEngine whenever a card is rated
  function recordCardRating(modId, mode, cardId, status) {
    const today = getTodayKey();
    const daily = ensureDailyState();
    const isMastered = status === 'mastered';

    if (modId === 'modA') {
      const srs = loadSrsMap();
      const prev = srs[cardId] || { box: 0, nextDue: today, lastReviewed: null };

      if (isMastered) {
        const alreadyAdvancedToday = prev.lastReviewed === today && prev.box > 0;
        const nextBox = alreadyAdvancedToday
          ? prev.box
          : Math.min(prev.box + 1, SRS_INTERVALS.length - 1);
        const days = SRS_INTERVALS[nextBox] || 1;
        srs[cardId] = {
          box: nextBox,
          nextDue: addDays(today, days),
          lastReviewed: today
        };
      } else {
        srs[cardId] = {
          box: 0,
          nextDue: today,
          lastReviewed: today
        };
      }
      saveSrsMap(srs);

      if (!daily.srsReviewedIds.includes(cardId)) {
        daily.srsReviewedIds.push(cardId);
      }
      if (isMastered) {
        if (!daily.srsRememberedIds.includes(cardId)) daily.srsRememberedIds.push(cardId);
        daily.srsForgottenIds = daily.srsForgottenIds.filter(id => id !== cardId);
      } else {
        if (!daily.srsForgottenIds.includes(cardId)) daily.srsForgottenIds.push(cardId);
        daily.srsRememberedIds = daily.srsRememberedIds.filter(id => id !== cardId);
        if (window.CalcDailySession && window.CalcDailySession.isActive()) {
          const bucket = SRS_BUCKETS.find(b => b.mode === mode);
          if (bucket && daily.srsBatch && Array.isArray(daily.srsBatch[bucket.key])) {
            if (!daily.srsBatch[bucket.key].includes(cardId)) {
              daily.srsBatch[bucket.key].push(cardId);
            }
          }
        }
      }
      saveDailyState(daily);
      return;
    }

    if (modId === 'modB' || modId === 'modC') {
      daily.practicedTodayIds = Array.isArray(daily.practicedTodayIds) ? daily.practicedTodayIds : [];
      daily.set.completedIds = Array.isArray(daily.set.completedIds) ? daily.set.completedIds : [];
      let dirty = false;
      if (!daily.practicedTodayIds.includes(cardId)) {
        daily.practicedTodayIds.push(cardId);
        dirty = true;
      }
      const allSetIds = [
        ...(daily.set.open || []),
        ...(daily.set.bugs || []),
        ...(daily.set.tf || []),
        ...(daily.set.mcq || [])
      ];
      if (allSetIds.includes(cardId) && !daily.set.completedIds.includes(cardId)) {
        daily.set.completedIds.push(cardId);
        dirty = true;
      }
      if (dirty) saveDailyState(daily);
    }
  }

  function getDailySrsSnapshot() {
    const daily = ensureDailyState();
    const srs = loadSrsMap();

    const m1Cards = getCardsForMode('modA', 'mode1');
    const m2Cards = getCardsForMode('modA', 'mode2');
    const m3Cards = getCardsForMode('modA', 'mode3');
    const allModA = [...m1Cards, ...m2Cards, ...m3Cards];

    const rememberedTodaySet = new Set(daily.srsRememberedIds || []);
    const reviewedTodaySet = new Set(daily.srsReviewedIds || []);

    const rows = SRS_BUCKETS.map(b => {
      const validIds = new Set(getCardsForMode('modA', b.mode).map(c => c.id));
      const ids = (daily.srsBatch && daily.srsBatch[b.key] ? daily.srsBatch[b.key] : []).filter(id => validIds.has(id));
      const doneIds = ids.filter(id => rememberedTodaySet.has(id));
      const remainingIds = ids.filter(id => !rememberedTodaySet.has(id));

      return {
        key: b.key,
        mode: b.mode,
        label: b.label,
        ids,
        total: ids.length,
        done: doneIds.length,
        remainingIds,
        isDone: remainingIds.length === 0,
        launchOptions: getSrsLaunchOptions(b.mode, remainingIds.length > 0 ? remainingIds : ids, b.label)
      };
    });

    const total = rows.reduce((acc, r) => acc + r.total, 0);
    const done = rows.reduce((acc, r) => acc + r.done, 0);
    const remaining = Math.max(0, total - done);
    const pct = total > 0 ? Math.round((done / total) * 100) : 100;
    const isAllDone = remaining === 0;
    const nextRow = rows.find(r => !r.isDone) || rows[0] || null;

    const reviewedToday = reviewedTodaySet.size;
    const rememberedToday = rememberedTodaySet.size;
    const recallPct = reviewedToday > 0 ? Math.round((rememberedToday / reviewedToday) * 100) : null;
    const strongCount = allModA.filter(c => srs[c.id] && srs[c.id].box >= 2).length;

    return {
      totalModA: allModA.length,
      rows,
      total,
      done,
      remaining,
      pct,
      isAllDone,
      nextRow,
      reviewedToday,
      rememberedToday,
      recallPct,
      strongCount
    };
  }

  function addExtraSrsBatch() {
    const daily = ensureDailyState();
    const srs = loadSrsMap();
    const rememberedSet = new Set(daily.srsRememberedIds || []);
    const nextBatch = {};
    const recycledIds = new Set();

    SRS_BUCKETS.forEach(b => {
      const cards = getCardsForMode('modA', b.mode);
      const unseen = cards.filter(c => !srs[c.id] && !rememberedSet.has(c.id)).map(c => c.id);
      const unremembered = shuffleCopy(cards.filter(c => srs[c.id] && !rememberedSet.has(c.id)).map(c => c.id));
      const fallback = shuffleCopy(cards.filter(c => rememberedSet.has(c.id)).map(c => c.id));

      const picked = [...unseen, ...unremembered, ...fallback].slice(0, b.newQuota);
      nextBatch[b.key] = picked;
      picked.forEach(id => {
        if (rememberedSet.has(id)) recycledIds.add(id);
      });
    });

    daily.srsBatch = nextBatch;
    if (recycledIds.size > 0) {
      daily.srsRememberedIds = (daily.srsRememberedIds || []).filter(id => !recycledIds.has(id));
    }
    saveDailyState(daily);
  }

  function getDailySetSnapshot() {
    const daily = ensureDailyState();
    const presetId = daily.setPreset || getSavedPreset();
    const completedSet = new Set(daily.set.completedIds || []);

    const rows = SET_BUCKETS
      .map(b => {
        const validIds = new Set(getCardsForMode(b.mod, b.mode).map(c => c.id));
        const ids = (daily.set[b.key] || []).filter(id => validIds.has(id));
        if (ids.length === 0) return null;
        const modSt = getModStorage(b.mod);
        const doneIds = ids.filter(id => completedSet.has(id));
        const remainingIds = ids.filter(id => !completedSet.has(id));
        const solvedCount = doneIds.filter(id => modSt.mastery[id] === 'mastered').length;

        return {
          ...b,
          ids,
          total: ids.length,
          done: doneIds.length,
          solved: solvedCount,
          remainingIds,
          isDone: remainingIds.length === 0,
          launchOptions: {
            mode: b.mode,
            blindMix: true,
            statusFilter: 'all',
            resetExams: true,
            cardIds: remainingIds.length > 0 ? remainingIds : ids,
            planContext: {
              kind: 'dailySet',
              title: 'הסט היומי העיוור',
              stepLabel: b.label
            }
          }
        };
      })
      .filter(Boolean);

    const total = rows.reduce((acc, r) => acc + r.total, 0);
    const done = rows.reduce((acc, r) => acc + r.done, 0);
    const solved = rows.reduce((acc, r) => acc + r.solved, 0);
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    const isAllDone = total > 0 && done >= total;
    const nextRow = rows.find(r => !r.isDone) || rows[0] || null;

    return {
      presetId,
      presets: Object.values(SET_PRESETS),
      rows,
      total,
      done,
      solved,
      pct,
      isAllDone,
      nextRow,
      practicedToday: Array.isArray(daily.practicedTodayIds)
        ? daily.practicedTodayIds.length
        : completedSet.size,
      setsCompletedToday: daily.setsCompletedToday || 0
    };
  }

  function resizeSetForPreset(existingSet, presetId) {
    const preset = SET_PRESETS[presetId] || SET_PRESETS.standard;
    const prev = existingSet || {};
    const completedIds = Array.isArray(prev.completedIds) ? prev.completedIds.slice() : [];
    const completedSet = new Set(completedIds);

    const resizeBucket = (key, mod, mode, targetCount) => {
      const current = Array.isArray(prev[key]) ? prev[key] : [];
      const doneInBucket = current.filter(id => completedSet.has(id));
      const todoInBucket = current.filter(id => !completedSet.has(id));

      // Never discard cards already completed today
      const keepCount = Math.max(targetCount, doneInBucket.length);
      if (doneInBucket.length + todoInBucket.length >= keepCount) {
        return [...doneInBucket, ...todoInBucket.slice(0, keepCount - doneInBucket.length)];
      }
      const need = keepCount - (doneInBucket.length + todoInBucket.length);
      const exclude = [...doneInBucket, ...todoInBucket, ...completedIds];
      const extra = pickBlindCards(mod, mode, need, exclude, true);
      const existingSet = new Set([...doneInBucket, ...todoInBucket]);
      const uniqueExtra = extra.filter(id => !existingSet.has(id));
      return [...doneInBucket, ...todoInBucket, ...uniqueExtra];
    };

    return {
      open: resizeBucket('open', 'modB', 'mode1', preset.counts.open),
      bugs: resizeBucket('bugs', 'modB', 'mode2', preset.counts.bugs),
      tf: resizeBucket('tf', 'modC', 'mode1', preset.counts.tf),
      mcq: resizeBucket('mcq', 'modC', 'mode2', preset.counts.mcq),
      completedIds
    };
  }

  function setDailyPreset(presetId) {
    if (!SET_PRESETS[presetId]) return;
    StorageAdapter.setString(PLAN_KEYS.PRESET, presetId);
    const daily = ensureDailyState();
    if (daily.setPreset === presetId) return;
    daily.setPreset = presetId;
    daily.set = resizeSetForPreset(daily.set, presetId);
    saveDailyState(daily);
  }

  function regenerateDailySet(markPreviousCompleted) {
    const daily = ensureDailyState();
    const prevAllIds = [
      ...(daily.set.open || []),
      ...(daily.set.bugs || []),
      ...(daily.set.tf || []),
      ...(daily.set.mcq || [])
    ];
    if (markPreviousCompleted) {
      daily.setsCompletedToday = (daily.setsCompletedToday || 0) + 1;
    }
    daily.set = buildSetForPreset(daily.setPreset || getSavedPreset(), prevAllIds);
    saveDailyState(daily);
  }

  function getSrsLaunchOptions(mode, cardIds, stepLabel) {
    const bucket = SRS_BUCKETS.find(b => b.mode === mode);
    return {
      mode,
      blindMix: false,
      statusFilter: 'all',
      resetExams: true,
      cardIds: cardIds && cardIds.length > 0 ? cardIds : undefined,
      resetTopics: !(cardIds && cardIds.length > 0),
      planContext: {
        kind: 'dailySrs',
        title: 'שינון יומי',
        stepLabel: stepLabel || (bucket ? bucket.label : 'משפטים והגדרות')
      }
    };
  }

  window.CalcStudyPlan = {
    getDailySrsSnapshot,
    getDailySetSnapshot,
    getSrsLaunchOptions,
    addExtraSrsBatch,
    setDailyPreset,
    regenerateDailySet,
    recordCardRating
  };
})();
