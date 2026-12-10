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
    { key: 'theorems', mode: 'mode1', label: 'משפטים והגדרות', newQuota: 8, busyQuota: 5, busyThreshold: 8, maxDaily: 12 },
    { key: 'tools', mode: 'mode2', label: 'ארגז הכלים לפי מטרה', newQuota: 3, busyQuota: 2, busyThreshold: 4, maxDaily: 5 }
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

  function daysBetween(fromDateKey, toDateKey) {
    if (!fromDateKey || !toDateKey || typeof fromDateKey !== 'string' || typeof toDateKey !== 'string') {
      return null;
    }
    const fParts = fromDateKey.split('-').map(Number);
    const tParts = toDateKey.split('-').map(Number);
    if (fParts.length !== 3 || tParts.length !== 3) return null;
    const [fy, fm, fd] = fParts;
    const [ty, tm, td] = tParts;
    if (![fy, fm, fd, ty, tm, td].every(Number.isFinite)) return null;
    const fromMs = Date.UTC(fy, fm - 1, fd);
    const toMs = Date.UTC(ty, tm - 1, td);
    return Math.round((toMs - fromMs) / 86400000);
  }

  function getPracticeMap(srs) {
    return (srs && srs._practice && typeof srs._practice === 'object' && !Array.isArray(srs._practice))
      ? srs._practice
      : {};
  }

  function getCombinedExamWeakness() {
    const wB = StorageAdapter.getJSON(STORAGE_KEYS.modB.WEAKNESS, {});
    const wC = StorageAdapter.getJSON(STORAGE_KEYS.modC.WEAKNESS, {});
    const weakness = Object.assign({}, wB);
    Object.entries(wC).forEach(([k, v]) => {
      weakness[k] = (weakness[k] || 0) + (Number(v) || 0);
    });
    return weakness;
  }

  function getCardsForMode(mod, mode) {
    const data = window.CalcData && window.CalcData[mod];
    if (!data) return [];
    if (mod === 'modC') {
      return mode === 'mode1' ? (data.TF_CARDS || []) : (data.MCQ_CARDS || []);
    }
    if (mode === 'mode1') return data.MODE1_CARDS || [];
    if (mode === 'mode2') return data.MODE2_CARDS || [];
    return [];
  }

  function getModStorage(mod) {
    const keys = STORAGE_KEYS[mod];
    const weakness = (mod === 'modB' || mod === 'modC')
      ? getCombinedExamWeakness()
      : (keys.WEAKNESS ? StorageAdapter.getJSON(keys.WEAKNESS, {}) : {});
    return {
      mastery: StorageAdapter.getJSON(keys.MASTERY, {}),
      focus: new Set(StorageAdapter.getJSON(keys.FOCUS, [])),
      weakness,
      graderMisses: mod === 'modB'
        ? new Set(StorageAdapter.getJSON(STORAGE_KEYS.modB.GRADER_MISSES, []))
        : new Set(),
      diagLog: mod === 'modB'
        ? StorageAdapter.getJSON(STORAGE_KEYS.modB.DIAG_LOG, {})
        : {},
      subMastery: mod === 'modA'
        ? StorageAdapter.getJSON(STORAGE_KEYS.modA.SUBMASTERY, {})
        : {}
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
    const practiceMap = getPracticeMap(loadSrsMap());
    const today = getTodayKey();
    const excludeSet = new Set(excludeIds || []);

    const scoreCard = (card) => {
      const isHwSub = Boolean(card.hwSubmission);
      const m = st.mastery[card.id];
      const isMastered = m === 'mastered';
      const isReview = m === 'review' || m === 'stuck';
      const isUnseen = !m;
      const isFocused = st.focus.has(card.id);
      const isGraderMiss = st.graderMisses.has(card.id);
      const hasDiag = Boolean(st.diagLog && st.diagLog[card.id]);

      const skillKeys = new Set();
      if (card.topic) skillKeys.add(card.topic);
      if (Array.isArray(card.skills)) {
        card.skills.forEach(s => { if (s) skillKeys.add(s); });
      }
      let weaknessScore = 0;
      skillKeys.forEach(k => {
        const val = Number(st.weakness[k]) || 0;
        if (val > 0) weaknessScore += val;
      });

      const pInfo = practiceMap[card.id] || null;
      const daysSince = pInfo && pInfo.lastPracticed ? daysBetween(pInfo.lastPracticed, today) : null;
      const failCount = pInfo ? (Number(pInfo.failCount) || 0) : 0;

      let score = 0;
      if (!isHwSub) {
        if (isReview) {
          score += 55;
          if (daysSince === 0) score -= 35;
          else if (daysSince === 1) score -= 10;
          else if (daysSince !== null && daysSince >= 5) score += 18;
          else if (daysSince !== null && daysSince >= 2) score += 12;
        } else if (isUnseen) {
          score += 50;
        } else if (isMastered) {
          score += 10;
          if (daysSince !== null && daysSince >= 14) score += 22;
          else if (daysSince !== null && daysSince >= 7) score += 14;
          else if (daysSince !== null && daysSince <= 1) score -= 15;
        }
      } else {
        if (isReview) {
          score += 28;
          if (daysSince === 0) score -= 25;
          else if (daysSince !== null && daysSince >= 2) score += 8;
        } else if (isUnseen) {
          score += 16;
        } else if (isMastered) {
          score += 2;
          if (daysSince !== null && daysSince <= 3) score -= 10;
        }
      }

      if (isFocused) {
        if (!isMastered) {
          score += 32;
        } else {
          score += 24;
          if (daysSince === null || daysSince >= 3) score += 8;
          else if (daysSince <= 1) score -= 15;
        }
      }

      if (isGraderMiss && !isMastered) score += 18;
      if (hasDiag && !isMastered) score += 6;
      if (failCount > 0 && !isMastered) score += Math.min(failCount, 3) * 6;
      if (weaknessScore > 0) {
        score += !isMastered
          ? Math.min(weaknessScore, 6) * 6
          : Math.min(weaknessScore, 4) * 2;
      }

      score += Math.random() * 6;

      return {
        card,
        score,
        isHwSub,
        isMastered,
        isUnseen,
        isFocused
      };
    };

    const selectFromPool = (rawPool, needed, usedIds, usedTopics, pickedOut) => {
      if (needed <= 0 || rawPool.length === 0) return;
      const scored = rawPool.map(scoreCard).sort((a, b) => b.score - a.score);

      const pickNext = (requireUnusedTopic, extraPred) => {
        for (const item of scored) {
          if (usedIds.has(item.card.id)) continue;
          if (extraPred && !extraPred(item)) continue;
          if (requireUnusedTopic && item.card.topic && usedTopics.has(item.card.topic)) continue;
          return item;
        }
        return null;
      };

      let hasPrimaryUnseen = pickedOut.some(x => !x.isHwSub && x.isUnseen && !x.isFocused);
      const isPrimaryUnseen = (x) => !x.isHwSub && x.isUnseen && !x.isFocused;
      const isPrimaryUnmastered = (x) => !x.isHwSub && !x.isMastered;

      for (let slot = 0; slot < needed; slot++) {
        let chosen = null;
        const isLastSlot = pickedOut.length === count - 1;

        if (isLastSlot && count >= 2 && !hasPrimaryUnseen) {
          chosen = pickNext(true, isPrimaryUnseen) || pickNext(false, isPrimaryUnseen);
        }

        if (!chosen) {
          const topOverall = pickNext(false);
          if (!topOverall) break;

          const unusedPrimaryUnmastered = pickNext(true, isPrimaryUnmastered);
          if (unusedPrimaryUnmastered && unusedPrimaryUnmastered.score >= 35 && (topOverall.score - unusedPrimaryUnmastered.score) <= 45) {
            chosen = unusedPrimaryUnmastered;
          } else {
            const unusedAnyTopic = pickNext(true);
            if (unusedAnyTopic && (topOverall.score - unusedAnyTopic.score) <= 25) {
              chosen = unusedAnyTopic;
            } else {
              chosen = topOverall;
            }
          }
        }

        if (!chosen) break;
        usedIds.add(chosen.card.id);
        if (chosen.card.topic) usedTopics.add(chosen.card.topic);
        if (isPrimaryUnseen(chosen)) hasPrimaryUnseen = true;
        pickedOut.push(chosen);
      }
    };

    const usedIds = new Set();
    const usedTopics = new Set();
    const pickedItems = [];

    const pool = cards.filter(c => !excludeSet.has(c.id));
    selectFromPool(pool, count, usedIds, usedTopics, pickedItems);

    if (!strictExclude && pickedItems.length < count) {
      const fallbackPool = cards.filter(c => excludeSet.has(c.id));
      selectFromPool(fallbackPool, count - pickedItems.length, usedIds, usedTopics, pickedItems);
    }

    return pickedItems.map(item => item.card.id);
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

  const MOD_A_TOPIC_KEYWORDS = [
    { topicMatch: 'יסודות', keys: ['sup', 'inf', 'חסמים', 'אי-שוויונ', 'משולש', 'ארכימדס'] },
    { topicMatch: 'גבול סופי', keys: ['גבול', 'אריתמטיק', 'סנדוויץ', 'הגדרה', 'צמוד'] },
    { topicMatch: 'אינסוף', keys: ['אינסוף', 'מנה', 'שורש', 'אוילר', ' e', 'פיצה', 'פרמטר', '1^∞'] },
    { topicMatch: 'מונוטוניות', keys: ['מונוטונ', 'רקורס', 'נסיגה', 'קנטור', 'ברנולי'] },
    { topicMatch: 'תתי-סדרות', keys: ['תתי-סדר', 'תת-סדר', 'bw', 'בולצאנו', 'גבולות חלקיים'] },
    { topicMatch: 'limsup', keys: ['limsup', 'liminf', 'קושי'] }
  ];

  function containsKeyword(text, key) {
    if (!text || !key) return false;
    if (key === 'inf') return /(?:^|[^a-z])inf(?![a-z])/i.test(text);
    if (key === 'sup') return /(?:^|[^a-z])sup(?![a-z])/i.test(text);
    return text.includes(key);
  }

  function getModAWeaknessScore(card, examWeakness) {
    const entries = Object.entries(examWeakness || {}).filter(([, v]) => (Number(v) || 0) > 0);
    if (entries.length === 0) return 0;

    const cardText = `${card.topic || ''} ${card.title || ''} ${card.goalTitle || ''} ${card.trigger || ''}`.toLowerCase();
    let total = 0;

    entries.forEach(([weakKey, rawWeight]) => {
      const w = Number(rawWeight) || 0;
      const lowerWeak = weakKey.toLowerCase();
      let matched = false;

      for (const grp of MOD_A_TOPIC_KEYWORDS) {
        const weakInGroup = grp.keys.some(k => containsKeyword(lowerWeak, k));
        if (weakInGroup && cardText.includes(grp.topicMatch)) {
          matched = true;
          break;
        }
      }

      if (!matched) {
        for (const grp of MOD_A_TOPIC_KEYWORDS) {
          if (grp.keys.some(k => containsKeyword(lowerWeak, k) && containsKeyword(cardText, k))) {
            matched = true;
            break;
          }
        }
      }

      if (matched) total += w;
    });

    return total;
  }

  function buildSrsBatch(today, srs, excludeIds) {
    const excludeSet = new Set(excludeIds || []);
    const modASt = getModStorage('modA');
    const examWeakness = getCombinedExamWeakness();
    const tomorrow = addDays(today, 1);
    const batch = {};

    SRS_BUCKETS.forEach(b => {
      const cards = getCardsForMode('modA', b.mode);
      const due = [];
      const fresh = [];
      cards.forEach((c, idx) => {
        if (excludeSet.has(c.id)) return;
        const entry = srs[c.id];
        const isFocused = modASt.focus.has(c.id);
        const m = modASt.mastery[c.id];
        const isReview = m === 'review' || m === 'stuck';
        const subArr = modASt.subMastery[c.id];
        const hasPartial = Array.isArray(subArr) && subArr.length > 0 && m !== 'mastered';

        if (!entry) {
          let priority = 0;
          if (isFocused) priority += 100;
          if (isReview) priority += 80;
          if (hasPartial) priority += 60;
          const weakScore = getModAWeaknessScore(c, examWeakness);
          if (weakScore > 0) priority += Math.min(weakScore, 5) * 10;
          fresh.push({ id: c.id, priority, idx });
        } else {
          const isDueToday = entry.nextDue <= today;
          const isFocusedSoon = isFocused && entry.nextDue <= tomorrow && entry.lastReviewed !== today;
          if (isDueToday || isFocusedSoon) {
            const overdue = daysBetween(entry.nextDue, today);
            due.push({
              id: c.id,
              box: entry.box || 0,
              isFocused: isFocused ? 1 : 0,
              lapses: Number(entry.lapses) || 0,
              overdue: overdue !== null ? overdue : 0
            });
          }
        }
      });

      due.sort((a, b2) => {
        if (a.box !== b2.box) return a.box - b2.box;
        if (a.isFocused !== b2.isFocused) return b2.isFocused - a.isFocused;
        if (a.lapses !== b2.lapses) return b2.lapses - a.lapses;
        return b2.overdue - a.overdue;
      });

      fresh.sort((a, b2) => {
        if (a.priority !== b2.priority) return b2.priority - a.priority;
        return a.idx - b2.idx;
      });

      const maxDaily = b.maxDaily || b.newQuota;
      const cappedDue = due.slice(0, maxDaily);
      const remainingSlots = Math.max(0, maxDaily - cappedDue.length);
      const quota = Math.min(
        remainingSlots,
        due.length >= b.busyThreshold ? b.busyQuota : b.newQuota
      );
      batch[b.key] = [
        ...cappedDue.map(x => x.id),
        ...fresh.slice(0, quota).map(x => x.id)
      ];
    });
    return batch;
  }

  function creditSrsBatchSlot(daily, mode, cardId, srs, today) {
    const bucket = SRS_BUCKETS.find(b => b.mode === mode);
    if (!bucket || !daily.srsBatch || !Array.isArray(daily.srsBatch[bucket.key])) return false;

    const batchIds = daily.srsBatch[bucket.key];
    if (batchIds.includes(cardId)) return false;

    const rememberedSet = new Set(daily.srsRememberedIds || []);
    const findSlot = (pred) => {
      for (let i = batchIds.length - 1; i >= 0; i--) {
        const id = batchIds[i];
        if (rememberedSet.has(id)) continue;
        if (pred(id)) return i;
      }
      return -1;
    };

    let replaceIdx = findSlot(id => !srs[id]);
    if (replaceIdx === -1) {
      replaceIdx = findSlot(id => srs[id] && srs[id].nextDue > today);
    }
    if (replaceIdx === -1) {
      replaceIdx = findSlot(() => true);
    }

    if (replaceIdx === -1) return false;
    batchIds[replaceIdx] = cardId;
    return true;
  }

  function creditDailySetSlot(daily, modId, mode, cardId) {
    const bucket = SET_BUCKETS.find(b => b.mod === modId && b.mode === mode);
    if (!bucket || !daily.set || !Array.isArray(daily.set[bucket.key])) return false;

    daily.set.completedIds = Array.isArray(daily.set.completedIds) ? daily.set.completedIds : [];
    const bucketIds = daily.set[bucket.key];

    if (bucketIds.includes(cardId)) {
      if (!daily.set.completedIds.includes(cardId)) {
        daily.set.completedIds.push(cardId);
        return true;
      }
      return false;
    }

    const completedSet = new Set(daily.set.completedIds);
    let replaceIdx = -1;
    for (let i = bucketIds.length - 1; i >= 0; i--) {
      if (!completedSet.has(bucketIds[i])) {
        replaceIdx = i;
        break;
      }
    }

    if (replaceIdx === -1) return false;
    bucketIds[replaceIdx] = cardId;
    if (!completedSet.has(cardId)) {
      daily.set.completedIds.push(cardId);
    }
    return true;
  }

  function reconcileLegacyDailyCredits(daily, today) {
    daily.creditReconciled = true;

    if ((daily.srsBatchesCompletedToday || 0) === 0) {
      const srsModeById = new Map();
      SRS_BUCKETS.forEach(b => {
        getCardsForMode('modA', b.mode).forEach(c => srsModeById.set(c.id, b.mode));
      });
      const srs = loadSrsMap();
      (daily.srsRememberedIds || []).forEach(id => {
        const mode = srsModeById.get(id);
        if (mode) creditSrsBatchSlot(daily, mode, id, srs, today);
      });
    }

    if ((daily.setsCompletedToday || 0) === 0) {
      const setInfoById = new Map();
      SET_BUCKETS.forEach(b => {
        getCardsForMode(b.mod, b.mode).forEach(c => setInfoById.set(c.id, { mod: b.mod, mode: b.mode }));
      });
      (daily.practicedTodayIds || []).forEach(id => {
        const info = setInfoById.get(id);
        if (info) creditDailySetSlot(daily, info.mod, info.mode, id);
      });
    }
  }

  function trimOversizedSrsBatch(daily) {
    if (!daily || !daily.srsBatch) return false;
    const rememberedSet = new Set(daily.srsRememberedIds || []);
    let trimmed = false;

    SRS_BUCKETS.forEach(b => {
      const ids = daily.srsBatch[b.key];
      if (!Array.isArray(ids) || ids.length <= b.maxDaily) return;

      const doneIds = ids.filter(id => rememberedSet.has(id));
      const todoIds = ids.filter(id => !rememberedSet.has(id));
      const keepTotal = Math.max(b.maxDaily, doneIds.length);
      const keepTodo = Math.max(0, keepTotal - doneIds.length);
      const keptSet = new Set([...doneIds, ...todoIds.slice(0, keepTodo)]);

      daily.srsBatch[b.key] = ids.filter(id => keptSet.has(id));
      trimmed = true;
    });

    return trimmed;
  }

  function ensureDailyState() {
    const today = getTodayKey();
    const saved = StorageAdapter.getJSON(PLAN_KEYS.DAILY, null);
    if (saved && saved.date === today && saved.set) {
      let changed = false;
      if (!saved.srsBatch) {
        saved.srsBatch = buildSrsBatch(today, loadSrsMap(), saved.srsRememberedIds || []);
        changed = true;
      }
      if (!saved.creditReconciled) {
        reconcileLegacyDailyCredits(saved, today);
        changed = true;
      }
      if (trimOversizedSrsBatch(saved)) {
        changed = true;
      }
      if (changed) StorageAdapter.setJSON(PLAN_KEYS.DAILY, saved);
      return saved;
    }
    const presetId = getSavedPreset();
    const fresh = {
      date: today,
      srsReviewedIds: [],
      srsRememberedIds: [],
      srsForgottenIds: [],
      srsBatch: buildSrsBatch(today, loadSrsMap(), []),
      srsBatchesCompletedToday: 0,
      setPreset: presetId,
      set: buildSetForPreset(presetId, []),
      practicedTodayIds: [],
      setsCompletedToday: 0,
      creditReconciled: true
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
      const prev = srs[cardId] || { box: 0, nextDue: today, lastReviewed: null, lapses: 0 };
      const prevLapses = Number(prev.lapses) || 0;

      if (isMastered) {
        const alreadyAdvancedToday = prev.lastReviewed === today && prev.box > 0;
        const nextBox = alreadyAdvancedToday
          ? prev.box
          : Math.min(prev.box + 1, SRS_INTERVALS.length - 1);
        const baseDays = SRS_INTERVALS[nextBox] || 1;
        const days = (prevLapses >= 3 && nextBox >= 2)
          ? Math.max(1, Math.round(baseDays * 0.7))
          : baseDays;
        srs[cardId] = {
          box: nextBox,
          nextDue: addDays(today, days),
          lastReviewed: today,
          lapses: prevLapses
        };
      } else {
        const alreadyForgottenToday = prev.lastReviewed === today && prev.box === 0 && prevLapses > 0;
        srs[cardId] = {
          box: 0,
          nextDue: today,
          lastReviewed: today,
          lapses: alreadyForgottenToday ? prevLapses : prevLapses + 1
        };
      }
      saveSrsMap(srs);

      if (!daily.srsReviewedIds.includes(cardId)) {
        daily.srsReviewedIds.push(cardId);
      }
      if (isMastered) {
        if (!daily.srsRememberedIds.includes(cardId)) daily.srsRememberedIds.push(cardId);
        daily.srsForgottenIds = daily.srsForgottenIds.filter(id => id !== cardId);
        creditSrsBatchSlot(daily, mode, cardId, srs, today);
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
      const srs = loadSrsMap();
      if (!srs._practice || typeof srs._practice !== 'object' || Array.isArray(srs._practice)) {
        srs._practice = {};
      }
      const prevP = srs._practice[cardId] || {};
      const prevFails = Number(prevP.failCount) || 0;
      const alreadyFailedToday = prevP.lastPracticed === today && prevP.lastStatus === 'review';
      srs._practice[cardId] = {
        lastPracticed: today,
        failCount: isMastered ? prevFails : (alreadyFailedToday ? prevFails : prevFails + 1),
        lastStatus: isMastered ? 'mastered' : 'review'
      };
      saveSrsMap(srs);

      daily.practicedTodayIds = Array.isArray(daily.practicedTodayIds) ? daily.practicedTodayIds : [];
      daily.set.completedIds = Array.isArray(daily.set.completedIds) ? daily.set.completedIds : [];
      let dirty = false;
      if (!daily.practicedTodayIds.includes(cardId)) {
        daily.practicedTodayIds.push(cardId);
        dirty = true;
      }
      if (daily.setsCompletedToday > 0) {
        const roundIds = daily.set.roundPracticeIds || [...daily.set.completedIds];
        if (!roundIds.includes(cardId)) {
          roundIds.push(cardId);
          daily.set.roundPracticeIds = roundIds;
          dirty = true;
        }
      }
      if (creditDailySetSlot(daily, modId, mode, cardId)) {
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
    const allModA = [...m1Cards, ...m2Cards];
    const activeIds = new Set(allModA.map(card => card.id));

    const rememberedTodaySet = new Set((daily.srsRememberedIds || []).filter(id => activeIds.has(id)));
    const reviewedTodaySet = new Set((daily.srsReviewedIds || []).filter(id => activeIds.has(id)));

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
    const modASt = getModStorage('modA');
    const examWeakness = getCombinedExamWeakness();
    const rememberedSet = new Set(daily.srsRememberedIds || []);
    const nextBatch = {};
    const recycledIds = new Set();

    SRS_BUCKETS.forEach(b => {
      const cards = getCardsForMode('modA', b.mode);

      const priorityList = [];
      const unseenList = [];
      const seenOtherList = [];
      const fallbackList = [];

      cards.forEach((c, idx) => {
        const entry = srs[c.id];
        const isFocused = modASt.focus.has(c.id);
        const m = modASt.mastery[c.id];
        const isReview = m === 'review' || m === 'stuck';
        const subArr = modASt.subMastery[c.id];
        const hasPartial = Array.isArray(subArr) && subArr.length > 0 && m !== 'mastered';
        const lapses = entry ? (Number(entry.lapses) || 0) : 0;
        const nextDue = entry ? (entry.nextDue || '9999-12-31') : '9999-12-31';

        if (rememberedSet.has(c.id)) {
          fallbackList.push({
            id: c.id,
            isFocused: isFocused ? 1 : 0,
            lapses,
            rand: Math.random()
          });
        } else if (isFocused || isReview || hasPartial) {
          priorityList.push({
            id: c.id,
            isFocused: isFocused ? 1 : 0,
            isReview: isReview ? 1 : 0,
            lapses,
            nextDue,
            idx
          });
        } else if (!entry) {
          unseenList.push({
            id: c.id,
            weak: getModAWeaknessScore(c, examWeakness),
            idx
          });
        } else {
          seenOtherList.push({
            id: c.id,
            nextDue,
            rand: Math.random()
          });
        }
      });

      priorityList.sort((a, b2) => {
        if (a.isFocused !== b2.isFocused) return b2.isFocused - a.isFocused;
        if (a.isReview !== b2.isReview) return b2.isReview - a.isReview;
        if (a.lapses !== b2.lapses) return b2.lapses - a.lapses;
        if (a.nextDue !== b2.nextDue) return a.nextDue < b2.nextDue ? -1 : 1;
        return a.idx - b2.idx;
      });

      unseenList.sort((a, b2) => {
        if (a.weak !== b2.weak) return b2.weak - a.weak;
        return a.idx - b2.idx;
      });

      seenOtherList.sort((a, b2) => {
        if (a.nextDue !== b2.nextDue) return a.nextDue < b2.nextDue ? -1 : 1;
        return a.rand - b2.rand;
      });

      fallbackList.sort((a, b2) => {
        if (a.isFocused !== b2.isFocused) return b2.isFocused - a.isFocused;
        if (a.lapses !== b2.lapses) return b2.lapses - a.lapses;
        return a.rand - b2.rand;
      });

      const picked = [
        ...priorityList.map(x => x.id),
        ...unseenList.map(x => x.id),
        ...seenOtherList.map(x => x.id),
        ...fallbackList.map(x => x.id)
      ].slice(0, b.newQuota);

      nextBatch[b.key] = picked;
      picked.forEach(id => {
        if (rememberedSet.has(id)) recycledIds.add(id);
      });
    });

    daily.srsBatchesCompletedToday = (daily.srsBatchesCompletedToday || 0) + 1;
    daily.srsBatch = nextBatch;
    if (recycledIds.size > 0) {
      daily.srsRememberedIds = (daily.srsRememberedIds || []).filter(id => !recycledIds.has(id));
    }
    saveDailyState(daily);
  }

  function getDailySetSnapshot() {
    const daily = ensureDailyState();
    const presetId = daily.setPreset || getSavedPreset();
    const roundIds = daily.setsCompletedToday > 0 ? daily.set.roundPracticeIds : daily.practicedTodayIds;
    const completedSet = new Set(daily.set.completedIds || []);
    const uncredited = new Set((roundIds || []).filter(id => !completedSet.has(id)));
    let credited = false;

    const rows = SET_BUCKETS
      .map(b => {
        const validIds = new Set(getCardsForMode(b.mod, b.mode).map(c => c.id));
        for (const id of uncredited) {
          if (validIds.has(id) && creditDailySetSlot(daily, b.mod, b.mode, id)) {
            completedSet.add(id);
            credited = true;
          }
        }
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

    if (credited) saveDailyState(daily);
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
      ...prev,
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
    const excludeIds = Array.from(new Set([
      ...(daily.set.open || []),
      ...(daily.set.bugs || []),
      ...(daily.set.tf || []),
      ...(daily.set.mcq || []),
      ...(Array.isArray(daily.practicedTodayIds) ? daily.practicedTodayIds : [])
    ]));
    if (markPreviousCompleted) {
      daily.setsCompletedToday = (daily.setsCompletedToday || 0) + 1;
    }
    daily.set = buildSetForPreset(daily.setPreset || getSavedPreset(), excludeIds);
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
    getPracticedCardIds: () => Object.keys(getPracticeMap(loadSrsMap())),
    getSrsLaunchOptions,
    addExtraSrsBatch,
    setDailyPreset,
    regenerateDailySet,
    recordCardRating
  };
})();
