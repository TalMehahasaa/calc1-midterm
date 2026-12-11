// =========================================================================
// Timed Midterm Exam Simulator (Full 120-min & Mini 45-min Presets, +25% option)
// Uses the unified app design system (.top-header, .daily-card, .home-single-strip,
// .index-card, .mcq-options, .solution-box, .answer-sheet, .notes-card).
// =========================================================================
(function () {
  'use strict';

  const { STORAGE_KEYS, StorageAdapter } = window.CalcStorage;
  const { showToast, renderKaTeX, confirmDialog, closeModal, escapeAttr, truncateSafeMath, formatDuration, createTabPill, isAnyModalOpen } = window.CalcUtils;

  const PRESETS = {
    full: {
      id: 'full',
      label: 'בוחן אמצע מלא',
      durationSec: 120 * 60,
      openPoints: [20, 16, 16],
      mcqPoints: [12, 12, 12, 12]
    },
    mini: {
      id: 'mini',
      label: 'מיני-בוחן בזק',
      durationSec: 45 * 60,
      openPoints: [52],
      mcqPoints: [12, 12, 12, 12]
    }
  };

  const HISTORY_KEY = 'calc1t_examsim_history_v1';
  const ATTEMPTED_OPEN_KEY = 'calc1t_examsim_attempted_open_v1';
  const DRAFT_KEY = 'calc1t_examsim_draft_v1';
  const HISTORY_MAX = 30;

  let runExtra25 = false;
  let currentHistoryId = null;

  let active = false;
  let questionPill = null;
  let phase = 'setup'; // 'setup' | 'running' | 'results'
  let preset = PRESETS.full;
  let extraTime25 = false;
  let activeDurationSec = PRESETS.full.durationSec;
  let items = []; // [{ index, type: 'open'|'mcq', points, card }]
  let currentIndex = 0;
  let remainingSec = 0;
  let deadline = null;
  let isPaused = false;
  let timerId = null;
  let submitPending = false;

  // Exam response state
  let mcqAnswers = {}; // { [idx]: optIdx }
  let mcqEliminated = {}; // { [idx]: Set<number> }
  let openDone = {}; // { [idx]: boolean }
  let flaggedSet = new Set();
  let selfScores = {}; // { [idx]: number }
  let openSolutionsExpanded = {}; // { [idx]: boolean }
  let openDiagState = {}; // { [idx]: { open: boolean, selected: Set<string>, note: string } }

  function shuffleCopy(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function formatTimer(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const hours = Math.floor(s / 3600);
    const mins = Math.floor(s / 60) % 60;
    const secs = s % 60;
    return `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function getEffectiveDurationSec(p) {
    const baseMin = Math.round(((p && p.durationSec) || 7200) / 60);
    const finalMin = extraTime25 ? Math.round(baseMin * 1.25) : baseMin;
    return finalMin * 60;
  }

  function getEffectiveDurationLabel(p) {
    const duration = formatDuration(getEffectiveDurationSec(p));
    return extraTime25 ? `${duration} (+25%)` : duration;
  }

  function pickDiverseCards(sourceCards, excludedIds, count) {
    const available = shuffleCopy((sourceCards || []).filter(card => !excludedIds.has(card.id)));
    const pastExams = card => !card.hwSubmission && /(?:אביב|חורף) [0-9]{4}$/.test(card.exam || '');
    const picked = new Map();
    const usedTopics = new Set();

    for (const pool of [available.filter(pastExams), available.filter(card => !pastExams(card))]) {
      for (const diversify of [true, false]) {
        for (const card of pool) {
          if (picked.size === count) return [...picked.values()];
          if (picked.has(card.id) || (diversify && card.topic && usedTopics.has(card.topic))) continue;
          picked.set(card.id, card);
          if (card.topic) usedTopics.add(card.topic);
        }
      }
    }
    return [...picked.values()];
  }

  function getAttemptedIds() {
    const attempted = new Set([
      ...Object.keys(StorageAdapter.getJSON(STORAGE_KEYS.modB.MASTERY, {})),
      ...Object.keys(StorageAdapter.getJSON(STORAGE_KEYS.modC.MASTERY, {})),
      ...Object.keys(StorageAdapter.getJSON(STORAGE_KEYS.modB.DIAG_LOG, {})),
      ...StorageAdapter.getJSON(STORAGE_KEYS.modB.GRADER_MISSES, []),
      ...(window.CalcStudyPlan?.getPracticedCardIds() || []),
      ...StorageAdapter.getJSON(ATTEMPTED_OPEN_KEY, [])
    ]);
    loadHistory().forEach(entry => {
      (entry?.items || []).forEach((item, index) => {
        if (!item || !item.cardId) return;
        if (entry.openDone?.[index] || Number.isInteger(entry.mcqAnswers?.[index]) ||
            Number.isInteger(entry.selfScores?.[index])) attempted.add(item.cardId);
      });
    });
    return attempted;
  }

  function getExamCards(preset, attempted) {
    return {
      open: pickDiverseCards(window.CalcData?.modB?.MODE1_CARDS, attempted, preset.openPoints.length),
      mcq: pickDiverseCards(window.CalcData?.modC?.MCQ_CARDS, attempted, preset.mcqPoints.length)
    };
  }

  function buildExam(presetId, { open: openCards, mcq: mcqCards }) {
    preset = PRESETS[presetId];

    items = [];
    openCards.forEach((card, i) => {
      items.push({
        index: items.length,
        type: 'open',
        points: preset.openPoints[i] || 16,
        card
      });
    });
    mcqCards.forEach((card, i) => {
      items.push({
        index: items.length,
        type: 'mcq',
        points: preset.mcqPoints[i] || 12,
        card
      });
    });

    currentIndex = 0;
    activeDurationSec = getEffectiveDurationSec(preset);
    runExtra25 = extraTime25;
    currentHistoryId = 'sim_' + Date.now();
    remainingSec = activeDurationSec;
    deadline = Date.now() + remainingSec * 1000;
    isPaused = false;
    mcqAnswers = {};
    mcqEliminated = {};
    openDone = {};
    flaggedSet = new Set();
    selfScores = {};
    openSolutionsExpanded = {};
    openDiagState = {};
  }

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function updateTimerDisplay() {
    const el = document.getElementById('examSimTimerText');
    const pill = document.getElementById('examSimTimerPill');
    if (el) el.textContent = formatTimer(remainingSec);
    if (pill) {
      pill.classList.toggle('is-warning', remainingSec > 0 && remainingSec < 600);
      pill.classList.toggle('is-paused', isPaused);
    }
  }

  function startTimer() {
    stopTimer();
    timerId = setInterval(() => {
      if (!active || phase !== 'running' || isPaused) return;
      readClock();
      updateTimerDisplay();
      if (remainingSec === 0) finishExam(true);
    }, 1000);
  }

  function readClock() {
    if (deadline !== null) {
      remainingSec = Math.min(activeDurationSec, Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    }
  }

  function recordExamRatings(modKey, mode, ratings) {
    const keys = STORAGE_KEYS[modKey];
    const mastery = StorageAdapter.getJSON(keys.MASTERY, {});
    const weakness = StorageAdapter.getJSON(keys.WEAKNESS, {});
    const changed = ratings.filter(({ card, status }) => mastery[card.id] !== status);
    if (!changed.length) return;

    changed.forEach(({ card, status, weight = 1 }) => {
      mastery[card.id] = status;
      const skills = card.skills?.length ? card.skills : (card.topic ? [card.topic] : []);
      skills.forEach(skill => {
        const next = (weakness[skill] || 0) + (status === 'mastered' ? -1 : weight);
        if (next > 0) weakness[skill] = next;
        else delete weakness[skill];
      });
    });
    StorageAdapter.setJSON(keys.MASTERY, mastery);
    StorageAdapter.setJSON(keys.WEAKNESS, weakness);
    changed.forEach(({ card, status }) => {
      window.CalcStudyPlan?.recordCardRating(modKey, mode, card.id, status === 'mastered' ? status : 'review');
    });
    window.DeckEngine?.clearCachedStates();
  }

  function syncMcqMasteryOnSubmit() {
    const ratings = items
      .filter(it => it.type === 'mcq' && Number.isInteger(mcqAnswers[it.index]))
      .map(({ index, card }) => ({
        card,
        status: mcqAnswers[index] === card.correctIndex ? 'mastered' : 'review'
      }));
    recordExamRatings('modC', 'mode2', ratings);
  }

  function saveOpenStuckDiagnosis(card, diagObj, skipAuto) {
    if (!card || !card.id) return;
    const diagLog = StorageAdapter.getJSON(STORAGE_KEYS.modB.DIAG_LOG, {});
    const graderMisses = StorageAdapter.getJSON(STORAGE_KEYS.modB.GRADER_MISSES, []);
    const sel = (!skipAuto && diagObj && diagObj.selected) ? diagObj.selected : new Set();
    const note = (!skipAuto && diagObj && diagObj.note) ? String(diagObj.note).trim() : '';

    const stepIndices = [];
    const diagItems = [];
    sel.forEach(k => {
      if (k.startsWith('step:')) {
        const sIdx = Number(k.slice(5));
        if (!Number.isNaN(sIdx) && card.steps && card.steps[sIdx]) {
          stepIndices.push(sIdx);
          diagItems.push(`שלב ${sIdx + 1}: ${truncateSafeMath(card.steps[sIdx].label, 80)}`);
        }
      } else if (k === 'grader') {
        diagItems.push(`דגש בודק: ${truncateSafeMath(card.graderNote || '', 90)}`);
      } else if (k === 'trigger') {
        diagItems.push('זיהוי הכלי הפותח');
      } else if (k === 'theorem') {
        diagItems.push('ניסוח משפט / תנאי סף');
      } else if (k === 'algebra') {
        diagItems.push('טעות אלגברה / חישוב');
      }
    });
    stepIndices.sort((a, b) => a - b);

    if (diagItems.length > 0 || note) {
      diagLog[card.id] = {
        stepIndices,
        missedGrader: sel.has('grader'),
        items: diagItems,
        note,
        ts: Date.now()
      };
      StorageAdapter.setJSON(STORAGE_KEYS.modB.DIAG_LOG, diagLog);
    }

    if (sel.has('grader') && !graderMisses.includes(card.id)) {
      graderMisses.unshift(card.id);
      StorageAdapter.setJSON(STORAGE_KEYS.modB.GRADER_MISSES, graderMisses);
    }

    const onlyGraderOrAlgebra = (sel.has('grader') || sel.has('algebra')) && stepIndices.length === 0 && !sel.has('trigger') && !sel.has('theorem');
    recordExamRatings('modB', 'mode1', [{ card, status: 'stuck', weight: onlyGraderOrAlgebra ? 1 : 2 }]);
  }

  function loadHistory() {
    const list = StorageAdapter.getJSON(HISTORY_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function itemRefs() {
    return items.map(it => ({ type: it.type, points: it.points, cardId: it.card.id }));
  }

  function rebuildItems(refs) {
    const data = window.CalcData || {};
    const pools = { open: data.modB?.MODE1_CARDS, mcq: data.modC?.MCQ_CARDS };
    if (!Array.isArray(refs)) return [];
    return refs.flatMap((ref, index) => {
      if (!ref || !ref.type || !ref.cardId) return [];
      const card = pools[ref.type]?.find(c => c.id === ref.cardId);
      return card ? [{ index, type: ref.type, points: ref.points, card }] : [];
    });
  }

  function saveDraft(isNew = false) {
    if (!isNew) {
      const saved = StorageAdapter.getJSON(DRAFT_KEY, null);
      if (saved ? saved.id !== currentHistoryId : loadHistory().some(entry => entry.id === currentHistoryId)) return;
    }
    StorageAdapter.setJSON(DRAFT_KEY, {
      id: currentHistoryId,
      presetId: preset.id,
      extra25: runExtra25,
      durationSec: activeDurationSec,
      items: itemRefs(),
      currentIndex,
      deadline,
      remainingSec,
      mcqAnswers,
      eliminated: Object.fromEntries(Object.entries(mcqEliminated).map(([index, opts]) => [index, [...opts]])),
      openDone,
      flagged: [...flaggedSet]
    });
  }

  function restoreDraft() {
    const draft = StorageAdapter.getJSON(DRAFT_KEY, null);
    if (!draft) return;
    if (loadHistory().some(entry => entry.id === draft.id)) {
      openHistoryEntry(draft.id);
      return;
    }
    const restored = rebuildItems(draft.items);
    if (!restored.length || restored.length !== draft.items.length || !restored[draft.currentIndex]) {
      showToast('לא ניתן להמשיך את הבוחן השמור. אפשר להתחיל בוחן חדש.');
      return;
    }
    preset = PRESETS[draft.presetId] || PRESETS.full;
    currentHistoryId = draft.id;
    runExtra25 = extraTime25 = Boolean(draft.extra25);
    activeDurationSec = draft.durationSec;
    items = restored;
    currentIndex = draft.currentIndex;
    deadline = draft.deadline;
    remainingSec = draft.remainingSec;
    isPaused = deadline === null;
    mcqAnswers = draft.mcqAnswers || {};
    mcqEliminated = Object.fromEntries(Object.entries(draft.eliminated || {}).map(([index, opts]) => [index, new Set(opts)]));
    openDone = draft.openDone || {};
    flaggedSet = new Set(draft.flagged);
    phase = 'running';
  }

  function persistCurrentResult() {
    if (!currentHistoryId) return;
    const history = loadHistory();
    const entry = {
      id: currentHistoryId,
      ts: history.find(result => result.id === currentHistoryId)?.ts || Date.now(),
      presetId: preset.id,
      extra25: runExtra25,
      durationSec: activeDurationSec,
      remainingSec,
      items: itemRefs(),
      mcqAnswers,
      openDone,
      flagged: Array.from(flaggedSet),
      selfScores
    };
    const list = history.filter(e => e.id !== entry.id);
    list.unshift(entry);
    StorageAdapter.setJSON(HISTORY_KEY, list.slice(0, HISTORY_MAX));
  }

  function openHistoryEntry(id) {
    const entry = loadHistory().find(e => e.id === id);
    if (!entry) return;
    const rebuilt = rebuildItems(entry.items);
    if (!rebuilt.length || rebuilt.length !== entry.items.length) {
      showToast('לא ניתן לטעון את הסימולציה (השאלות לא נמצאו)');
      return;
    }
    preset = PRESETS[entry.presetId] || PRESETS.full;
    items = rebuilt;
    activeDurationSec = entry.durationSec || preset.durationSec;
    remainingSec = Math.max(0, entry.remainingSec || 0);
    runExtra25 = Boolean(entry.extra25);
    mcqAnswers = entry.mcqAnswers || {};
    openDone = entry.openDone || {};
    flaggedSet = new Set(entry.flagged || []);
    selfScores = entry.selfScores || {};
    openSolutionsExpanded = {};
    openDiagState = {};
    currentHistoryId = entry.id;
    isPaused = false;
    phase = 'results';
    render('#examSimResultsTitle');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function deleteHistoryEntry(id) {
    StorageAdapter.setJSON(HISTORY_KEY, loadHistory().filter(e => e.id !== id));
  }

  function buildHistoryHtml() {
    const list = loadHistory();
    if (list.length === 0) return '';
    const rows = list.map(e => {
      const p = PRESETS[e.presetId] || PRESETS.full;
      let mcqScore = 0;
      let openScore = 0;
      let openPending = 0;
      let validItems = 0;
      (e.items || []).forEach((src, i) => {
        if (!src || !src.cardId) return;
        validItems += 1;
        if (src.type === 'mcq') {
          const pool = (window.CalcData && window.CalcData.modC && window.CalcData.modC.MCQ_CARDS) || [];
          const card = pool.find(c => c.id === src.cardId);
          if (card && e.mcqAnswers && e.mcqAnswers[i] === card.correctIndex) mcqScore += src.points;
        } else if (e.selfScores && typeof e.selfScores[i] === 'number') {
          openScore += e.selfScores[i];
        } else {
          openPending += 1;
        }
      });
      const when = new Date(e.ts).toLocaleString('he-IL', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      const elapsed = (e.durationSec || p.durationSec) - (e.remainingSec || 0);
      const duration = formatDuration(Math.round(elapsed / 60) * 60);
      const metaText = validItems === 0
        ? 'נתוני שאלות חסרים'
        : (openPending ? 'פתוחות ממתינות לבדיקה' : `<span dir="ltr">${roundScore(mcqScore + openScore)}/100</span>`);
      return `
        <div class="exam-sim-history-row">
          <button type="button" class="daily-set-row" data-history-open="${escapeAttr(e.id)}">
            <span class="daily-set-row-label">${p.label}${e.extra25 ? ' (+25%)' : ''} · ${when}</span>
            <span class="daily-set-row-meta">${metaText} · ${duration}</span>
            <span class="daily-set-row-arrow" aria-hidden="true">${window.CalcIcons.svg('arrowLeft', { size: 14 })}</span>
          </button>
          <button type="button" class="icon-btn exam-sim-history-del" data-history-del="${escapeAttr(e.id)}" aria-label="מחק סימולציה מההיסטוריה" title="מחק מההיסטוריה">
            ${window.CalcIcons.svg('trash2', { size: 14 })}
          </button>
        </div>
      `;
    }).join('');
    return `
      <section class="exam-sim-history" aria-label="סימולציות קודמות">
        <h2 class="exam-sim-section-heading">סימולציות קודמות (${list.length})</h2>
        <div class="daily-set-list">${rows}</div>
      </section>
    `;
  }

  function finishExam(byTimeout) {
    if (phase !== 'running') return;
    if (loadHistory().some(entry => entry.id === currentHistoryId)) {
      stopTimer();
      openHistoryEntry(currentHistoryId);
      return;
    }
    readClock();
    byTimeout ||= remainingSec === 0;
    stopTimer();
    isPaused = false;
    phase = 'results';
    persistCurrentResult();
    if (loadHistory().some(entry => entry.id === currentHistoryId) &&
        StorageAdapter.getJSON(DRAFT_KEY, null)?.id === currentHistoryId) {
      StorageAdapter.setJSON(DRAFT_KEY, null);
    }
    const attemptedOpen = new Set(StorageAdapter.getJSON(ATTEMPTED_OPEN_KEY, []));
    items.forEach(item => {
      if (item.type === 'open' && openDone[item.index]) attemptedOpen.add(item.card.id);
    });
    StorageAdapter.setJSON(ATTEMPTED_OPEN_KEY, [...attemptedOpen]);
    syncMcqMasteryOnSubmit();
    if (submitPending) closeModal(document.getElementById('confirmModal'));
    if (byTimeout) {
      showToast('הזמן הסתיים — הבוחן הוגש לבדיקה');
    } else {
      showToast('הבוחן הוגש — האמריקאיות עודכנו במעקב וניתן לסמן את הפתוחות');
    }
    render('#examSimResultsTitle');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function getMcqStats() {
    let score = 0;
    let maxScore = 0;
    let correctCount = 0;
    let totalCount = 0;
    items.forEach(it => {
      if (it.type !== 'mcq') return;
      totalCount += 1;
      maxScore += it.points;
      if (mcqAnswers[it.index] === it.card.correctIndex) {
        correctCount += 1;
        score += it.points;
      }
    });
    return { score, maxScore, correctCount, totalCount };
  }

  function getOpenStats() {
    let score = 0;
    let maxScore = 0;
    let gradedCount = 0;
    let totalCount = 0;
    items.forEach(it => {
      if (it.type !== 'open') return;
      totalCount += 1;
      maxScore += it.points;
      if (typeof selfScores[it.index] === 'number') {
        gradedCount += 1;
        score += selfScores[it.index];
      }
    });
    return { score, maxScore, gradedCount, totalCount };
  }

  function toggleFocusCard(modKey, cardId) {
    const keys = STORAGE_KEYS[modKey];
    if (!keys || !cardId) return false;
    const arr = StorageAdapter.getJSON(keys.FOCUS, []);
    const set = new Set(arr);
    let added = false;
    if (set.has(cardId)) {
      set.delete(cardId);
    } else {
      set.add(cardId);
      added = true;
    }
    StorageAdapter.setJSON(keys.FOCUS, Array.from(set));
    return added;
  }

  function getFocusSet(modKey) {
    const keys = STORAGE_KEYS[modKey];
    if (!keys) return new Set();
    return new Set(StorageAdapter.getJSON(keys.FOCUS, []));
  }

  function isItemAnswered(item) {
    if (item.type === 'mcq') return typeof mcqAnswers[item.index] === 'number';
    return Boolean(openDone[item.index]);
  }

  // =========================================================================
  // 1. SETUP SCREEN (Uses .top-header, .controls-panel, .daily-hub, .notes-card)
  // =========================================================================
  function renderSetup(container) {
    const attempted = getAttemptedIds();
    const cardsHtml = Object.values(PRESETS).map(p => {
      const cards = getExamCards(p, attempted);
      const missingOpen = p.openPoints.length - cards.open.length;
      const missingMcq = p.mcqPoints.length - cards.mcq.length;
      const unavailable = missingOpen > 0 || missingMcq > 0;
      const missing = [
        missingOpen ? `${missingOpen} פתוחות` : '',
        missingMcq ? `${missingMcq} אמריקאיות` : ''
      ].filter(Boolean).join(' ו־');
      const openTotal = p.openPoints.reduce((a, b) => a + b, 0);
      const mcqTotal = p.mcqPoints.reduce((a, b) => a + b, 0);
      const openWord = p.openPoints.length === 1 ? 'שאלה אחת' : `${p.openPoints.length} שאלות`;
      const durLabel = getEffectiveDurationLabel(p);

      return `
        <article class="daily-card ${p.id === 'full' ? 'daily-srs-card' : 'daily-set-card'}">
          <div class="daily-card-head">
            <h2 class="daily-card-title home-track-title">
              <span class="home-track-icon" aria-hidden="true">${window.CalcIcons.svg(p.id === 'full' ? 'fileText' : 'zap', { size: 19 })}</span>
              ${p.label}
            </h2>
          </div>

          <div class="daily-card-body">
            <p class="exam-sim-duration ${extraTime25 ? 'is-extra-time' : ''}">
              ${window.CalcIcons.svg('clock', { size: 14 })}
              <span>משך הבוחן: ${durLabel}</span>
            </p>
            <div class="exam-sim-spec-list">
              <div class="exam-sim-spec-row">
                <span class="daily-set-row-label">שאלות פתוחות (על דף)</span>
                <span class="daily-set-row-meta">${openWord} · ${openTotal} נק׳</span>
              </div>
              <div class="exam-sim-spec-row">
                <span class="daily-set-row-label">שאלות אמריקאיות</span>
                <span class="daily-set-row-meta">${p.mcqPoints.length} שאלות · ${mcqTotal} נק׳</span>
              </div>
            </div>
          </div>

          <div class="daily-card-actions">
            ${unavailable ? `<p class="daily-card-desc">חסרות שאלות שטרם תורגלו: ${missing}.</p>` : ''}
            <button type="button" class="daily-primary-btn" data-start-preset="${p.id}" ${unavailable ? 'disabled' : ''}>
              ${window.CalcIcons.svg('play', { size: 14, filled: true })}
              <span>התחל ${p.label}</span>
            </button>
          </div>
        </article>
      `;
    }).join('');

    container.innerHTML = `
      <header class="top-header module-header">
        <div class="header-row">
          <div class="brand">
            <h1 class="brand-title" id="examSimSetupTitle" tabindex="-1">סימולציית בוחן אמצע</h1>
          </div>
          <div class="header-actions">
            <button type="button" class="icon-btn daily-back-btn" id="examSimHomeBtn">
              ${window.CalcIcons.svg('arrowRight', { size: 14 })}
              <span>חזרה לראשי</span>
            </button>
          </div>
        </div>
      </header>

      <section class="controls-panel exam-sim-setup-panel" aria-label="התאמת זמן בחינה">
        <div class="controls-bar">
          <label class="blind-toggle" for="examSimExtraTimeToggle">
            <input type="checkbox" id="examSimExtraTimeToggle" ${extraTime25 ? 'checked' : ''} />
            <span class="toggle-track"><span class="toggle-thumb"></span></span>
            <span>תוספת זמן 25%</span>
          </label>
          <span class="exam-sim-extra-hint">
            הזמנים בכרטיסים מתעדכנים בהתאם לבחירה.
          </span>
        </div>
      </section>

      <section class="daily-hub" aria-label="בחירת מתכונת בוחן">
        ${cardsHtml}
      </section>

      <p class="exam-sim-rules">
        ${window.CalcIcons.svg('clock', { size: 16 })}
        <span>השעון ממשיך כשהדף סגור. כדי לעצור אותו לפני היציאה, לחץ על ״השהה״.</span>
      </p>
      ${buildHistoryHtml()}
    `;

    const homeBtn = document.getElementById('examSimHomeBtn');
    if (homeBtn) {
      homeBtn.addEventListener('click', () => window.CalcApp && window.CalcApp.openHome(true));
    }

    container.querySelectorAll('[data-history-open]').forEach(btn => {
      btn.addEventListener('click', () => openHistoryEntry(btn.getAttribute('data-history-open')));
    });
    container.querySelectorAll('[data-history-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        confirmDialog({
          title: 'מחיקת סימולציה',
          message: 'למחוק את הסימולציה מההיסטוריה?',
          confirmLabel: 'מחק',
          danger: true
        }).then(ok => {
          if (!ok) return;
          deleteHistoryEntry(btn.getAttribute('data-history-del'));
          render();
        });
      });
    });

    const extraToggle = document.getElementById('examSimExtraTimeToggle');
    if (extraToggle) {
      extraToggle.addEventListener('change', () => {
        extraTime25 = Boolean(extraToggle.checked);
        render('#examSimExtraTimeToggle');
      });
    }

    container.querySelectorAll('[data-start-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-start-preset');
        const cards = getExamCards(PRESETS[pid], getAttemptedIds());
        if (cards.open.length !== PRESETS[pid].openPoints.length || cards.mcq.length !== PRESETS[pid].mcqPoints.length) {
          render();
          showToast('אין מספיק שאלות שטרם תורגלו למתכונת הזאת.');
          return;
        }
        buildExam(pid, cards);
        phase = 'running';
        saveDraft(true);
        startTimer();
        render('#examSimQuestionTitle', true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  // =========================================================================
  // 2. RUNNING EXAM SCREEN (Uses .top-header, .index-card, .mcq-options, .nav-row)
  // =========================================================================
  function renderExamNav(running) {
    const controls = document.getElementById('examSimNavControls');
    controls.classList.toggle('hidden', !running);
    controls.innerHTML = running ? `
      <div class="exam-sim-timer-pill ${remainingSec > 0 && remainingSec < 600 ? 'is-warning' : ''} ${isPaused ? 'is-paused' : ''}" id="examSimTimerPill" role="timer" aria-label="זמן נותר">
        <span class="exam-sim-timer-label">${isPaused ? 'השעון מושהה' : 'זמן נותר'}</span>
        <bdi dir="ltr" id="examSimTimerText">${formatTimer(remainingSec)}</bdi>
      </div>
      <button type="button" class="icon-btn" id="examSimPauseBtn" title="${isPaused ? 'המשך שעון' : 'השהה שעון'}">
        ${window.CalcIcons.svg(isPaused ? 'play' : 'pause', { size: 14 })}
        <span>${isPaused ? 'המשך' : 'השהה'}</span>
      </button>
      <button type="button" class="daily-primary-btn exam-sim-submit-btn" id="examSimSubmitBtn">הגש בוחן</button>
    ` : '';
  }

  function renderRunning(container, direction) {
    const slideClass = direction ? ` step-enter-${direction}` : '';
    const item = items[currentIndex];
    if (!item) return;

    const isFlagged = flaggedSet.has(item.index);
    const totalCount = items.length;
    const answeredCount = items.filter(isItemAnswered).length;

    const navPillsHtml = items.map(it => {
      const answered = isItemAnswered(it);
      const flagged = flaggedSet.has(it.index);
      const cls = [
        'exam-sim-q-pill',
        it.index === currentIndex ? 'is-current' : '',
        answered ? 'is-answered' : ''
      ].filter(Boolean).join(' ');
      const shortKind = it.type === 'open' ? 'פתוחה' : 'אמריקאית';
      const status = answered ? 'נענתה' : 'טרם נענתה';
      return `
        <button type="button" class="${cls}" data-jump-idx="${it.index}" ${it.index === currentIndex ? 'aria-current="step"' : ''}
                aria-label="שאלה ${it.index + 1}, ${shortKind}, ${status}${flagged ? ', מסומנת לבדיקה' : ''}">
          <span>${it.index + 1}</span>
          <span class="exam-sim-q-pill-kind">${shortKind}</span>
          ${answered ? `<span aria-hidden="true">${window.CalcIcons.svg('check', { size: 11 })}</span>` : ''}
          ${flagged ? `<span class="exam-sim-pill-flag" aria-hidden="true">${window.CalcIcons.svg('flag', { size: 11, filled: true })}</span>` : ''}
        </button>
      `;
    }).join('');

    let cardBodyHtml = '';
    if (isPaused) {
      cardBodyHtml = `
        <div class="exam-sim-paused-overlay">
          <h2 class="state-title">הבוחן מושהה</h2>
          <p class="state-desc">השעון עצור ותוכן השאלה מוסתר. לחץ להמשך כדי לחזור בדיוק למקום שבו עצרת.</p>
          <div class="state-actions">
            <button type="button" class="primary-action-btn" id="examSimResumeOverlayBtn">
              ${window.CalcIcons.svg('play', { size: 15, filled: true })}
              <span>המשך בוחן</span>
            </button>
          </div>
        </div>
      `;
    } else if (item.type === 'open') {
      const card = item.card;
      const done = Boolean(openDone[item.index]);
      cardBodyHtml = `
        <div class="card-prompt">
          <div class="prompt-kicker">פתור באופן מלא ומנומק על דף.</div>
          <div class="question-box">
            <div class="question-text">${card.question || ''}</div>
            ${card.eq ? `<div class="eq-block">$$${card.eq}$$</div>` : ''}
          </div>
        </div>
        <div class="exam-sim-open-paper-bar">
          <span class="exam-sim-paper-note">סיימת לכתוב את ההוכחה על הדף? סמן כדי לעקוב בסרגל השאלות.</span>
          <button type="button" class="ctrl-btn exam-sim-open-done-btn ${done ? 'is-done' : ''}" id="examSimOpenDoneBtn" aria-pressed="${done ? 'true' : 'false'}">
            ${window.CalcIcons.svg('check', { size: 14 })}
            <span>${done ? 'סומן: פתרתי על הדף' : 'סיימתי לפתור על הדף'}</span>
          </button>
        </div>
      `;
    } else {
      const card = item.card;
      const chosen = mcqAnswers[item.index];
      const elimSet = mcqEliminated[item.index] || new Set();
      const optsHtml = (card.options || []).map((opt, idx) => {
        const isSel = chosen === idx;
        const isElim = !isSel && elimSet.has(idx);
        const cls = ['mcq-opt-btn', 'exam-sim-mcq-opt', isSel ? 'is-selected' : '', isElim ? 'eliminated' : ''].filter(Boolean).join(' ');
        return `
          <div class="mcq-option-row">
            <button type="button" class="${cls}" data-mcq-opt="${idx}" aria-pressed="${isSel ? 'true' : 'false'}">
              <span class="mcq-opt-letter">${opt.letter}</span>
              <span class="mcq-opt-text">${opt.text}</span>
            </button>
            <button type="button" class="elim-btn ${isElim ? 'active' : ''}" data-elim-opt="${idx}" title="פסילת אפשרות" aria-label="פסילת אפשרות ${opt.letter}" aria-pressed="${isElim}">
              ${window.CalcIcons.svg('x', { size: 15 })}
            </button>
          </div>
        `;
      }).join('');

      cardBodyHtml = `
        <div class="card-prompt">
          <div class="prompt-kicker">שאלה אמריקאית — בחר תשובה (לחיצה נוספת מבטלת בחירה, × פוסל מסיח):</div>
          <div class="question-box">
            <div class="question-text">${card.prompt || ''}</div>
            ${card.mathBlock ? `<div class="prompt-math-box">${card.mathBlock}</div>` : ''}
            ${card.promptAfter ? `<div class="question-text">${card.promptAfter}</div>` : ''}
          </div>
        </div>
        <div class="mcq-options">${optsHtml}</div>
      `;
    }

    const typeLabel = item.type === 'open' ? 'חלק א׳ · שאלה פתוחה' : 'חלק ב׳ · שאלה אמריקאית';
    const source = [item.card.exam, item.card.examRef?.replace(/\s*\(\d+ נק׳\)$/, '')].filter(Boolean).join(' · ');
    const isLast = currentIndex === totalCount - 1;

    const previousStrip = container.querySelector('.exam-sim-nav-strip');
    container.innerHTML = `
      <header class="top-header module-header exam-sim-running-header">
        <div class="header-row">
          <div class="brand">
            <h1 class="brand-title">${preset.label}</h1>
          </div>
        </div>
        <div class="exam-sim-nav-strip" role="navigation" aria-label="ניווט בין שאלות הבוחן">
          ${navPillsHtml}
          <span class="exam-sim-answered">נענו ${answeredCount} מתוך ${totalCount}${runExtra25 ? ' · תוספת זמן +25%' : ''}</span>
        </div>
      </header>

      <article class="index-card">
        <div class="card-header">
          <div class="card-meta-group">
            <h2 class="card-counter exam-sim-question-title" id="examSimQuestionTitle" tabindex="-1">שאלה ${currentIndex + 1} מתוך ${totalCount}</h2>
            <span class="topic-badge">${typeLabel}</span>
          </div>
          <div class="card-header-actions">
            <span class="points-badge">${item.points} נק׳</span>
            <button type="button" class="focus-btn exam-sim-flag-btn ${isFlagged ? 'active' : ''}" id="examSimFlagBtn" aria-pressed="${isFlagged ? 'true' : 'false'}" aria-label="${isFlagged ? 'הסר סימון לבדיקה' : 'סמן לבדיקה'}" title="${isFlagged ? 'הסר סימון לבדיקה' : 'סמן לבדיקה'}">
              <span class="icon-slot">${window.CalcIcons.svg('flag', { size: 14, filled: isFlagged })}</span>
            </button>
          </div>
        </div>

        <div class="card-step-viewport">
          <div class="card-step-slide${slideClass}">
            ${!isPaused && source ? `<p class="exam-sim-source">מקור: ${escapeAttr(source)}</p>` : ''}
            ${cardBodyHtml}
          </div>
        </div>

        <div class="card-footer">
          <div class="nav-row">
            <button type="button" class="nav-btn" id="examSimPrevBtn" ${currentIndex === 0 ? 'disabled' : ''}>
              ${window.CalcIcons.svg('arrowRight', { size: 15 })}
              <span>שאלה קודמת</span>
            </button>
            ${isLast
              ? `<button type="button" class="nav-btn exam-sim-nav-submit" id="examSimFooterSubmitBtn">
                   <span>הגש בוחן לבדיקה</span>
                   ${window.CalcIcons.svg('check', { size: 15 })}
                 </button>`
              : `<button type="button" class="nav-btn" id="examSimNextBtn">
                   <span>שאלה הבאה</span>
                   ${window.CalcIcons.svg('arrowLeft', { size: 15 })}
                 </button>`}
          </div>
        </div>
      </article>
    `;

    const nextStrip = container.querySelector('.exam-sim-nav-strip');
    if (previousStrip && questionPill) {
      // Keep the same indicator node so its position can transition across renders.
      const indicator = previousStrip.querySelector('.tab-pill-indicator');
      previousStrip.replaceChildren(indicator, ...nextStrip.children);
      nextStrip.replaceWith(previousStrip);
    } else {
      questionPill = createTabPill(nextStrip, '.exam-sim-q-pill.is-current');
    }
    questionPill.update(!direction);

    container.querySelectorAll('[data-jump-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        goToQuestion(Number(btn.dataset.jumpIdx));
      });
    });

    const togglePause = () => {
      readClock();
      if (remainingSec === 0) {
        finishExam(true);
        return;
      }
      isPaused = !isPaused;
      deadline = isPaused ? null : Date.now() + remainingSec * 1000;
      commitRunningChange(isPaused ? '#examSimResumeOverlayBtn' : '#examSimQuestionTitle', true);
    };
    const pauseBtn = document.getElementById('examSimPauseBtn');
    if (pauseBtn) pauseBtn.addEventListener('click', togglePause);
    const resumeBtn = document.getElementById('examSimResumeOverlayBtn');
    if (resumeBtn) resumeBtn.addEventListener('click', togglePause);

    const requestSubmit = () => {
      if (submitPending) return;
      const unansweredCount = items.filter(it => !isItemAnswered(it)).length;
      const msg = [
        unansweredCount ? `שאלות ללא מענה מסומן: ${unansweredCount}.` : '',
        flaggedSet.size ? `שאלות שסומנו לבדיקה: ${flaggedSet.size}.` : '',
        'להגיש את הבוחן ולעבור לבדיקה?'
      ].filter(Boolean).join(' ');
      submitPending = true;
      const submittedId = currentHistoryId;
      confirmDialog({
        title: 'הגשת בוחן אמצע',
        message: msg,
        confirmLabel: 'הגש בוחן',
        danger: false
      }).then(ok => {
        submitPending = false;
        if (ok && submittedId === currentHistoryId) finishExam(false);
      });
    };
    const submitBtn = document.getElementById('examSimSubmitBtn');
    if (submitBtn) submitBtn.addEventListener('click', requestSubmit);
    const footerSubmitBtn = document.getElementById('examSimFooterSubmitBtn');
    if (footerSubmitBtn) footerSubmitBtn.addEventListener('click', requestSubmit);

    const flagBtn = document.getElementById('examSimFlagBtn');
    if (flagBtn) {
      flagBtn.addEventListener('click', () => {
        if (flaggedSet.has(item.index)) flaggedSet.delete(item.index);
        else flaggedSet.add(item.index);
        commitRunningChange('#examSimFlagBtn');
      });
    }

    const openDoneBtn = document.getElementById('examSimOpenDoneBtn');
    if (openDoneBtn) {
      openDoneBtn.addEventListener('click', () => {
        openDone[item.index] = !openDone[item.index];
        commitRunningChange('#examSimOpenDoneBtn');
      });
    }

    container.querySelectorAll('[data-mcq-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const optIdx = parseInt(btn.getAttribute('data-mcq-opt'), 10);
        if (!Number.isNaN(optIdx)) {
          if (mcqAnswers[item.index] === optIdx) {
            delete mcqAnswers[item.index];
          } else {
            mcqAnswers[item.index] = optIdx;
            if (mcqEliminated[item.index]) mcqEliminated[item.index].delete(optIdx);
          }
          commitRunningChange(`[data-mcq-opt="${optIdx}"]`);
        }
      });
    });

    container.querySelectorAll('[data-elim-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const optIdx = parseInt(btn.getAttribute('data-elim-opt'), 10);
        if (Number.isNaN(optIdx)) return;
        if (!mcqEliminated[item.index]) mcqEliminated[item.index] = new Set();
        if (mcqEliminated[item.index].has(optIdx)) {
          mcqEliminated[item.index].delete(optIdx);
        } else {
          mcqEliminated[item.index].add(optIdx);
          if (mcqAnswers[item.index] === optIdx) delete mcqAnswers[item.index];
        }
        commitRunningChange(`[data-elim-opt="${optIdx}"]`);
      });
    });

    const prevBtn = document.getElementById('examSimPrevBtn');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        goToQuestion(currentIndex - 1);
      });
    }
    const nextBtn = document.getElementById('examSimNextBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        goToQuestion(currentIndex + 1);
      });
    }
  }

  function roundScore(score) {
    return Number(score.toFixed(2));
  }

  function scoreValue(score, max) {
    return `<span class="home-strip-big" dir="ltr">${roundScore(score)}<span class="home-metric-den">/${max}</span></span>`;
  }

  function finalScoreValue(mcq, open) {
    return open.gradedCount === open.totalCount
      ? scoreValue(mcq.score + open.score, mcq.maxScore + open.maxScore)
      : 'ממתין להשלמת הבדיקה';
  }

  function openScoreValue(open) {
    const pending = open.totalCount - open.gradedCount;
    if (pending === 0) return scoreValue(open.score, open.maxScore);
    return pending === 1 ? 'שאלה אחת ממתינה לבדיקה' : `${pending} שאלות ממתינות לבדיקה`;
  }

  // =========================================================================
  // 3. RESULTS & SELF-GRADING SCREEN (Uses .home-single-strip, .index-card,
  //    .solution-box, .notes-card, .verdict-banner, .explain-block, .distractors-list)
  // =========================================================================
  function renderResults(container) {
    const mcq = getMcqStats();
    const open = getOpenStats();
    const elapsedLabel = formatDuration(activeDurationSec - remainingSec);
    const focusB = getFocusSet('modB');
    const focusC = getFocusSet('modC');
    const masteryB = StorageAdapter.getJSON(STORAGE_KEYS.modB.MASTERY, {});
    const modB = window.CalcModules && window.CalcModules.modB;

    const openItemsHtml = items.filter(it => it.type === 'open').map((it, qNum) => {
      const card = it.card;
      const inFocus = focusB.has(card.id);
      const curMastery = masteryB[card.id];
      const isMastered = curMastery === 'mastered';
      const isReview = curMastery === 'review' || curMastery === 'stuck';
      const curSelf = selfScores[it.index];
      const expanded = Boolean(openSolutionsExpanded[it.index]);
      const hasPdf = modB && typeof modB.hasOfficialPdf === 'function' && modB.hasOfficialPdf(card);

      const masteryBadge = isMastered
        ? '<span class="mastery-tag mastered">שולט</span>'
        : (isReview ? '<span class="mastery-tag review">לחיזוק</span>' : '');

      const ratios = [0, 0.25, 0.5, 0.75, 1];
      const hasCustomScore = Number.isFinite(curSelf) && !ratios.some(ratio => Math.round(it.points * ratio) === curSelf);
      const gradeBtnsHtml = ratios.map(ratio => {
        const pts = Math.round(it.points * ratio);
        const isSel = curSelf === pts;
        const pctLabel = `${Math.round(ratio * 100)}%`;
        return `
          <button type="button" class="preset-pill ${isSel ? 'active' : ''}" data-self-idx="${it.index}" data-self-pts="${pts}" aria-pressed="${isSel ? 'true' : 'false'}">
            <bdi dir="ltr">${pctLabel} (${pts})</bdi>
          </button>
        `;
      }).join('');

      const stepsHTML = (card.steps || []).map((s, idx) => `
        <div class="sol-step">
          <div class="sol-step-label"><span>${idx + 1}. ${s.label}</span></div>
          ${s.eq ? `<div class="stmt-eq" dir="ltr">$$${s.eq}$$</div>` : ''}
        </div>
      `).join('');

      const diag = openDiagState[it.index] || { open: false, selected: new Set(), note: '' };
      let diagPanelHTML = '';
      if (diag.open) {
        const sel = diag.selected || new Set();
        const stepChipsHTML = (card.steps || []).map((step, sIdx) => {
          const key = `step:${sIdx}`;
          const isAct = sel.has(key);
          return `
            <button type="button" class="diag-toggle-chip ${isAct ? 'selected' : ''}" data-sim-diag-idx="${it.index}" data-diag-key="${key}" aria-pressed="${isAct}">
              <span class="diag-check-box" aria-hidden="true">${isAct ? window.CalcIcons.svg('check', { size: 12 }) : ''}</span>
              <span class="diag-chip-text"><strong>שלב ${sIdx + 1}:</strong> ${truncateSafeMath(step.label, 78)}</span>
            </button>
          `;
        }).join('');

        const graderActive = sel.has('grader');
        const graderChipHTML = card.graderNote
          ? `
            <button type="button" class="diag-toggle-chip diag-chip-grader ${graderActive ? 'selected' : ''}" data-sim-diag-idx="${it.index}" data-diag-key="grader" aria-pressed="${graderActive}">
              <span class="diag-check-box" aria-hidden="true">${graderActive ? window.CalcIcons.svg('check', { size: 12 }) : ''}</span>
              <span class="diag-chip-text"><strong>דגש בודק:</strong> ${truncateSafeMath(card.graderNote, 86)}</span>
            </button>
          `
          : '';

        const generalReasons = [
          { key: 'trigger', label: 'לא זיהיתי איך להתחיל (הכלי הפותח)' },
          { key: 'theorem', label: 'שכחתי ניסוח משפט / תנאי סף' },
          { key: 'algebra', label: 'טעות אלגברה / חישוב' }
        ];
        const generalChipsHTML = generalReasons.map(r => {
          const isAct = sel.has(r.key);
          return `
            <button type="button" class="diag-toggle-chip is-compact ${isAct ? 'selected' : ''}" data-sim-diag-idx="${it.index}" data-diag-key="${r.key}" aria-pressed="${isAct}">
              <span class="diag-check-box" aria-hidden="true">${isAct ? window.CalcIcons.svg('check', { size: 12 }) : ''}</span>
              <span>${r.label}</span>
            </button>
          `;
        }).join('');

        diagPanelHTML = `
          <div class="card-extra-panel">
            <div class="stuck-diagnosis">
              <div class="stuck-diag-head">
                <span class="stuck-diag-title">סמן בדיוק מה תקע אותך או היה חסר (אפשר לבחור כמה):</span>
              </div>
              <div class="diag-section-label">לפי שלבי הפתרון ודגש הבודק של שאלה זו:</div>
              <div class="stuck-diag-steps-list">
                ${stepChipsHTML}
                ${graderChipHTML}
              </div>
              <div class="diag-section-label">גורם כללי (אופציונלי):</div>
              <div class="stuck-diag-chips">
                ${generalChipsHTML}
              </div>
              <div class="diag-note-row">
                <input
                  type="text"
                  class="diag-note-input"
                  data-sim-diag-note="${it.index}"
                  placeholder="הערה קצרה לעצמי (אופציונלי — למשל: שכחתי להצדיק מכנה חיובי)..."
                  value="${escapeAttr(diag.note || '')}"
                  autocomplete="off"
                />
              </div>
              <div class="diag-footer-actions">
                <button type="button" class="diag-submit-btn" data-sim-diag-submit="${it.index}"><span>שמור אבחון לחיזוק</span>${window.CalcIcons.svg('check', { size: 14 })}</button>
                <button type="button" class="diag-chip diag-skip" data-sim-diag-skip="${it.index}">דלג (זיהוי אוטומטי)</button>
              </div>
            </div>
          </div>
        `;
      }

      return `
        <article class="index-card">
          <div class="card-header">
            <div class="card-meta-group">
              <span class="card-counter">פתוחה ${qNum + 1}</span>
              ${card.exam ? `<span class="exam-badge">${escapeAttr(card.exam)}${card.examRef ? ` · ${escapeAttr(card.examRef)}` : ''}</span>` : ''}
              ${card.topic ? `<span class="topic-badge">${escapeAttr(card.topic)}</span>` : ''}
              <span class="points-badge">${it.points} נק׳</span>
              ${masteryBadge}
            </div>
            <div class="card-header-actions">
              <button type="button" class="focus-btn ${inFocus ? 'active' : ''}" data-focus-mod="modB" data-focus-id="${escapeAttr(card.id)}" aria-pressed="${inFocus ? 'true' : 'false'}">
                <span class="icon-slot">${window.CalcIcons.svg('bookmark', { size: 15, filled: inFocus })}</span>
                <span class="focus-btn-label">${inFocus ? 'נשמר' : 'שמור'}</span>
              </button>
            </div>
          </div>

          <div class="card-step-viewport">
            <div class="card-step-slide">
              <div class="card-prompt">
                <div class="question-box">
                  <div class="question-text">${card.question || ''}</div>
                  ${card.eq ? `<div class="eq-block">$$${card.eq}$$</div>` : ''}
                </div>
              </div>

              <div class="reveal-controls exam-sim-sol-controls">
                <button type="button" class="${expanded ? 'hint-step-btn' : 'reveal-main-btn'}" data-toggle-open-sol="${it.index}" aria-expanded="${expanded}">
                  ${expanded ? 'הסתר פתרון מלא' : 'הצג פתרון מלא והערות בודק'}
                </button>
                ${hasPdf ? `
                  <button type="button" class="official-pdf-btn" data-open-pdf-id="${escapeAttr(card.id)}">
                    <span class="icon-slot">${window.CalcIcons.svg('fileText', { size: 15 })}</span>
                    <span>פתרון פורמלי רשמי (PDF)</span>
                  </button>
                ` : ''}
              </div>

              ${expanded ? `
                <div class="answer-sheet">
                  <div class="solution-box">
                    <div class="solution-header">
                      <span class="section-label">פתרון פורמלי מלא (${escapeAttr(card.exam || '')}${card.examRef ? ` · ${escapeAttr(card.examRef)}` : ''})</span>
                      ${card.finalAnswer ? `<span class="final-answer-pill">תשובה: ${card.finalAnswer}</span>` : ''}
                    </div>
                    ${stepsHTML}
                  </div>
                  ${card.graderNote ? `
                    <div class="notes-card">
                      <div class="note-row">
                        <span class="note-tag tag-open">דגש בודק</span>
                        <span class="note-text">${card.graderNote}</span>
                      </div>
                    </div>
                  ` : ''}
                </div>
              ` : ''}
              <div class="exam-sim-self-grade-bar">
                <span class="exam-sim-self-grade-label">ניקוד עצמי (מתוך ${it.points} נק׳):</span>
                <div class="preset-switcher exam-sim-grade-switcher" role="group" aria-label="בחר ניקוד עצמי">
                  ${gradeBtnsHtml}
                  <button type="button" class="preset-pill ${hasCustomScore ? 'active' : ''}" data-custom-score-toggle="${it.index}"
                    aria-controls="examSimCustomForm-${it.index}" aria-expanded="false" dir="rtl">
                    ${hasCustomScore ? `${curSelf} נק׳` : 'ניקוד מדויק'}
                  </button>
                </div>
                <form class="preset-switcher exam-sim-custom-score hidden" id="examSimCustomForm-${it.index}" data-custom-score-idx="${it.index}" dir="rtl" novalidate>
                  <input id="examSimCustomScore-${it.index}" type="number" inputmode="decimal"
                    min="0" max="${it.points}" step="0.01" required dir="ltr"
                    aria-label="ניקוד מדויק לשאלה פתוחה ${qNum + 1}, מתוך ${it.points} נקודות"
                    value="${Number.isFinite(curSelf) ? curSelf : ''}" />
                  <button type="submit" class="preset-pill" aria-label="שמור ניקוד מדויק">שמור</button>
                  <button type="button" class="preset-pill" data-close-custom-score>חזרה לאחוזים</button>
                </form>
              </div>
            </div>
          </div>

          ${diagPanelHTML}

          <div class="card-footer">
            <div class="rating-row">
              <button type="button" class="rate-btn rate-review ${isReview ? 'selected' : ''} ${diag.open ? 'diag-open' : ''}" data-open-stuck-idx="${it.index}" aria-pressed="${isReview ? 'true' : 'false'}">נתקעתי — לחיזוק</button>
              <button type="button" class="rate-btn rate-mastered ${isMastered ? 'selected' : ''}" data-open-mastered-idx="${it.index}" aria-pressed="${isMastered ? 'true' : 'false'}">פתרתי לבד</button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    const mcqItemsHtml = items.filter(it => it.type === 'mcq').map((it, qNum) => {
      const card = it.card;
      const chosen = mcqAnswers[it.index];
      const hasAns = typeof chosen === 'number';
      const isCorrect = hasAns && chosen === card.correctIndex;
      const inFocus = focusC.has(card.id);

      const optionsHtml = (card.options || []).map((opt, idx) => {
        let cls = 'mcq-opt-btn';
        let tagHtml = '';
        if (idx === card.correctIndex) {
          if (hasAns) {
            cls += ' opt-correct';
            tagHtml = `<span class="exam-sim-opt-tag is-correct">${isCorrect ? 'הבחירה שלך ✓' : 'התשובה הנכונה'}</span>`;
          } else {
            cls += ' opt-unanswered-correct';
            tagHtml = '<span class="exam-sim-opt-tag is-unanswered">התשובה הנכונה</span>';
          }
        } else if (hasAns && idx === chosen) {
          cls += ' opt-wrong';
          tagHtml = '<span class="exam-sim-opt-tag is-wrong">הבחירה שלך ✗</span>';
        }
        return `
          <div class="mcq-option-row">
            <button type="button" class="${cls}" disabled>
              <span class="mcq-opt-letter">${opt.letter}</span>
              <span class="mcq-opt-text">${opt.text}</span>
              ${tagHtml}
            </button>
          </div>
        `;
      }).join('');

      const verdictLabel = isCorrect
        ? `מדויק! (+${it.points} נק׳)`
        : `${hasAns ? 'לא מדויק' : 'לא סומנה תשובה'} — התשובה הנכונה היא (${card.options[card.correctIndex].letter})`;

      return `
        <article class="index-card">
          <div class="card-header">
            <div class="card-meta-group">
              <h3 class="exam-sim-result-question">שאלה אמריקאית ${qNum + 1}</h3>
              ${card.exam ? `<span class="exam-badge">${escapeAttr(card.exam)}${card.examRef ? ` · ${escapeAttr(card.examRef)}` : ''}</span>` : ''}
              ${card.topic ? `<span class="topic-badge">${escapeAttr(card.topic)}</span>` : ''}
              <span class="points-badge">${it.points} נק׳</span>
              ${hasAns ? `<span class="mastery-tag ${isCorrect ? 'mastered' : 'review'}">${isCorrect ? 'סומן כשולט' : 'סומן לחיזוק'}</span>` : ''}
            </div>
            <div class="card-header-actions">
              <button type="button" class="focus-btn ${inFocus ? 'active' : ''}" data-focus-mod="modC" data-focus-id="${escapeAttr(card.id)}" aria-pressed="${inFocus ? 'true' : 'false'}">
                <span class="icon-slot">${window.CalcIcons.svg('bookmark', { size: 15, filled: inFocus })}</span>
                <span class="focus-btn-label">${inFocus ? 'נשמר' : 'שמור'}</span>
              </button>
            </div>
          </div>

          <div class="card-step-viewport">
            <div class="card-step-slide">
              <div class="card-prompt">
                <div class="question-box">
                  <div class="question-text">${card.prompt || ''}</div>
                  ${card.mathBlock ? `<div class="prompt-math-box">${card.mathBlock}</div>` : ''}
                  ${card.promptAfter ? `<div class="question-text">${card.promptAfter}</div>` : ''}
                </div>
              </div>

              <div class="mcq-options">${optionsHtml}</div>

              <div class="answer-sheet">
                <div class="verdict-banner ${isCorrect ? 'good' : 'bad'}">
                  <span class="verdict-main">
                    ${window.CalcIcons.svg(isCorrect ? 'check' : 'x', { size: 15 })}
                    <span>${verdictLabel}</span>
                  </span>
                  <span>${isCorrect ? `${it.points}/${it.points} נק׳` : `0/${it.points} נק׳`}</span>
                </div>

                <div class="explain-block proof-block">
                  <div class="explain-title">פתרון ונימוק התשובה הנכונה</div>
                  <div class="explain-body">${card.solution || ''}</div>
                </div>

                ${(card.breakdown && card.breakdown.length) ? `
                  <div class="explain-block">
                    <div class="explain-title">פסילת מסיחים</div>
                    <div class="distractors-list">
                      ${card.breakdown.map(b => `
                        <div class="distractor-item ${b.ok ? 'is-correct' : ''}">
                          <span class="distractor-tag">(${b.letter}) ${b.ok ? '✓' : '✗'}</span>
                          <span>${b.text}</span>
                        </div>
                      `).join('')}
                    </div>
                  </div>
                ` : ''}
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');

    container.innerHTML = `
      <header class="top-header module-header">
        <div class="header-row">
          <div class="brand">
            <h1 class="brand-title" id="examSimResultsTitle" tabindex="-1">תוצאות הסימולציה — ${preset.label}</h1>
          </div>
          <div class="header-actions">
            <button type="button" class="icon-btn daily-back-btn" id="examSimBackToSetupBtn">
              ${window.CalcIcons.svg('arrowRight', { size: 14 })}
              <span>חזרה לבחירת סימולציה</span>
            </button>
            <button type="button" class="icon-btn daily-back-btn" id="examSimResHomeBtn">
              ${window.CalcIcons.svg('arrowRight', { size: 14 })}
              <span>חזרה לראשי</span>
            </button>
          </div>
        </div>
      </header>

      <section class="home-single-strip exam-sim-score-strip" aria-label="סיכום ציונים">
        <div class="home-strip-col">
          <div class="home-strip-head"><span>שאלות אמריקאיות · ${mcq.correctCount} מתוך ${mcq.totalCount} נכונות</span></div>
          ${scoreValue(mcq.score, mcq.maxScore)}
        </div>

        <div class="home-strip-col">
          <div class="home-strip-head"><span>פתוחות</span></div>
          <div id="examSimOpenScoreVal" class="exam-sim-score-state" aria-live="polite">${openScoreValue(open)}</div>
        </div>

        <span class="home-strip-sep" aria-hidden="true"></span>

        <div class="home-strip-col">
          <div class="home-strip-head"><span>ציון סופי</span></div>
          <div id="examSimTotalScoreVal" class="exam-sim-score-state" aria-live="polite">${finalScoreValue(mcq, open)}</div>
        </div>

        <div class="home-strip-col">
          <div class="home-strip-head"><span>משך הפתרון</span></div>
          <div class="home-strip-big exam-sim-elapsed">${elapsedLabel}</div>
        </div>
      </section>

      <nav class="exam-sim-result-links" aria-label="ניווט בתוצאות">
        <button type="button" class="ctrl-btn" data-result-target="examSimOpenResults">בדיקת פתוחות</button>
        <button type="button" class="ctrl-btn" data-result-target="examSimMcqResults">בדיקת אמריקאיות</button>
      </nav>

      <section class="exam-sim-res-section">
        <div class="exam-sim-section-head">
          <h2 class="exam-sim-section-heading" id="examSimOpenResults" tabindex="-1">חלק א׳ — בדיקה עצמית לשאלות הפתוחות</h2>
          <span class="points-badge">${open.maxScore} נק׳</span>
        </div>
        ${openItemsHtml}
      </section>

      <section class="exam-sim-res-section exam-sim-mcq-results">
        <div class="exam-sim-section-head">
          <h2 class="exam-sim-section-heading" id="examSimMcqResults" tabindex="-1">חלק ב׳ — פתרון וניתוח השאלות האמריקאיות</h2>
          <span class="points-badge">${mcq.maxScore} נק׳</span>
        </div>
        ${mcqItemsHtml}
      </section>
    `;

    container.querySelectorAll('[data-result-target]').forEach(btn => {
      btn.addEventListener('click', () => document.getElementById(btn.dataset.resultTarget)?.focus());
    });

    const backToSetupBtn = document.getElementById('examSimBackToSetupBtn');
    if (backToSetupBtn) {
      backToSetupBtn.addEventListener('click', () => {
        phase = 'setup';
        render('#examSimSetupTitle');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
    const homeBtn = document.getElementById('examSimResHomeBtn');
    if (homeBtn) {
      homeBtn.addEventListener('click', () => window.CalcApp && window.CalcApp.openHome(true));
    }

    const saveOpenScore = (idx, points, presetButton = null) => {
      const item = items[idx];
      if (item?.type !== 'open' || !Number.isFinite(points) || points < 0 || points > item.points) return;

      const wasFull = selfScores[idx] === item.points;
      selfScores[idx] = points;
      // Manual scores record points only. Presets keep their existing mastery behavior.
      if (presetButton && points === item.points) {
        recordExamRatings('modB', 'mode1', [{ card: item.card, status: 'mastered' }]);
      } else if (presetButton && wasFull && StorageAdapter.getJSON(STORAGE_KEYS.modB.MASTERY, {})[item.card.id] === 'mastered') {
        recordExamRatings('modB', 'mode1', [{ card: item.card, status: 'review' }]);
      }

      persistCurrentResult();
      if (!presetButton) {
        render(`[data-custom-score-toggle="${idx}"]`);
        return;
      }
      if (points === item.points || wasFull) {
        render(`[data-self-idx="${idx}"][data-self-pts="${points}"]`);
        return;
      }

      container.querySelectorAll(`[data-self-idx="${idx}"]`).forEach(button => {
        const selected = Number(button.dataset.selfPts) === points;
        button.classList.toggle('active', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
      const customToggle = container.querySelector(`[data-custom-score-toggle="${idx}"]`);
      customToggle.textContent = 'ניקוד מדויק';
      customToggle.classList.remove('active');
      customToggle.setAttribute('aria-expanded', 'false');
      document.getElementById(`examSimCustomForm-${idx}`).classList.add('hidden');
      document.getElementById(`examSimCustomScore-${idx}`).value = points;
      const updatedOpen = getOpenStats();
      document.getElementById('examSimOpenScoreVal').innerHTML = openScoreValue(updatedOpen);
      document.getElementById('examSimTotalScoreVal').innerHTML = finalScoreValue(mcq, updatedOpen);
    };

    container.querySelectorAll('[data-self-idx]').forEach(button => {
      button.addEventListener('click', () => {
        saveOpenScore(Number(button.dataset.selfIdx), Number(button.dataset.selfPts), button);
      });
    });

    container.querySelectorAll('[data-custom-score-toggle]').forEach(button => {
      button.addEventListener('click', () => {
        const form = document.getElementById(button.getAttribute('aria-controls'));
        button.setAttribute('aria-expanded', 'true');
        button.closest('.exam-sim-grade-switcher').classList.add('hidden');
        form.classList.remove('hidden');
        const input = form.querySelector('input');
        input.value = selfScores[button.dataset.customScoreToggle] ?? '';
        input.focus();
        input.select();
      });
    });

    container.querySelectorAll('[data-custom-score-idx]').forEach(form => {
      const input = form.querySelector('input');
      const clearError = () => input.removeAttribute('aria-invalid');
      input.addEventListener('input', clearError);

      form.querySelector('[data-close-custom-score]').addEventListener('click', () => {
        const button = container.querySelector(`[data-custom-score-toggle="${form.dataset.customScoreIdx}"]`);
        clearError();
        form.classList.add('hidden');
        button.closest('.exam-sim-grade-switcher').classList.remove('hidden');
        button.setAttribute('aria-expanded', 'false');
        button.focus();
      });
      form.addEventListener('submit', event => {
        event.preventDefault();
        const validity = input.validity;
        if (!validity.valid) {
          let message = 'אפשר להזין עד שתי ספרות אחרי הנקודה.';
          if (validity.badInput) message = 'יש להזין מספר.';
          else if (validity.valueMissing) message = 'יש להזין ניקוד.';
          else if (validity.rangeUnderflow || validity.rangeOverflow) message = `יש להזין ניקוד בין 0 ל־${input.max}.`;
          showToast(message);
          input.setAttribute('aria-invalid', 'true');
          input.focus();
          return;
        }
        saveOpenScore(Number(form.dataset.customScoreIdx), input.valueAsNumber);
      });
    });

    container.querySelectorAll('[data-toggle-open-sol]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-toggle-open-sol'), 10);
        if (Number.isNaN(idx)) return;
        openSolutionsExpanded[idx] = !openSolutionsExpanded[idx];
        render(`[data-toggle-open-sol="${idx}"]`);
      });
    });

    container.querySelectorAll('[data-open-pdf-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cardId = btn.getAttribute('data-open-pdf-id');
        const found = items.find(it => it.card && it.card.id === cardId);
        if (found && modB && typeof modB.openOfficialPdf === 'function') {
          modB.openOfficialPdf(found.card);
        }
      });
    });

    container.querySelectorAll('[data-open-stuck-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-open-stuck-idx'), 10);
        if (Number.isNaN(idx)) return;
        let cur = openDiagState[idx];
        if (!cur) {
          const found = items[idx];
          const savedDiag = found && found.card
            ? (StorageAdapter.getJSON(STORAGE_KEYS.modB.DIAG_LOG, {})[found.card.id] || null)
            : null;
          const sel = new Set();
          if (savedDiag && Array.isArray(savedDiag.stepIndices)) {
            savedDiag.stepIndices.forEach(sIdx => sel.add(`step:${sIdx}`));
          }
          if (savedDiag && savedDiag.missedGrader) {
            sel.add('grader');
          }
          cur = {
            open: false,
            selected: sel,
            note: (savedDiag && typeof savedDiag.note === 'string') ? savedDiag.note : ''
          };
        }
        cur.open = !cur.open;
        if (cur.open) {
          openSolutionsExpanded[idx] = true;
        }
        openDiagState[idx] = cur;
        render(`[data-open-stuck-idx="${idx}"]`);
      });
    });

    container.querySelectorAll('[data-open-mastered-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-open-mastered-idx'), 10);
        const found = items[idx];
        if (!found || !found.card) return;
        if (openDiagState[idx]) openDiagState[idx].open = false;
        recordExamRatings('modB', 'mode1', [{ card: found.card, status: 'mastered' }]);
        showToast('מעולה! סומן כשולט במאגר שאלות בוחן');
        render(`[data-open-mastered-idx="${idx}"]`);
      });
    });

    container.querySelectorAll('[data-sim-diag-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-sim-diag-idx'), 10);
        const key = btn.getAttribute('data-diag-key');
        if (Number.isNaN(idx) || !key) return;
        const cur = openDiagState[idx] || { open: true, selected: new Set(), note: '' };
        if (cur.selected.has(key)) cur.selected.delete(key);
        else cur.selected.add(key);
        openDiagState[idx] = cur;
        const isAct = cur.selected.has(key);
        btn.classList.toggle('selected', isAct);
        btn.setAttribute('aria-pressed', String(isAct));
        const box = btn.querySelector('.diag-check-box');
        if (box) box.innerHTML = isAct ? window.CalcIcons.svg('check', { size: 12 }) : '';
      });
    });

    container.querySelectorAll('[data-sim-diag-note]').forEach(inp => {
      inp.addEventListener('input', e => {
        const idx = parseInt(inp.getAttribute('data-sim-diag-note'), 10);
        if (Number.isNaN(idx)) return;
        const cur = openDiagState[idx] || { open: true, selected: new Set(), note: '' };
        cur.note = e.target.value;
        openDiagState[idx] = cur;
      });
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const idx = inp.getAttribute('data-sim-diag-note');
          const sub = container.querySelector(`[data-sim-diag-submit="${idx}"]`);
          if (sub) sub.click();
        }
      });
    });

    container.querySelectorAll('[data-sim-diag-submit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-sim-diag-submit'), 10);
        const found = items[idx];
        if (!found || !found.card) return;
        const cur = openDiagState[idx] || { open: false, selected: new Set(), note: '' };
        saveOpenStuckDiagnosis(found.card, cur, false);
        delete openDiagState[idx];
        showToast('האבחון נשמר — השאלה סומנה לחיזוק במאגר שאלות בוחן');
        render(`[data-open-stuck-idx="${idx}"]`);
      });
    });

    container.querySelectorAll('[data-sim-diag-skip]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-sim-diag-skip'), 10);
        const found = items[idx];
        if (!found || !found.card) return;
        saveOpenStuckDiagnosis(found.card, null, true);
        delete openDiagState[idx];
        showToast('סומן לחיזוק במאגר שאלות בוחן');
        render(`[data-open-stuck-idx="${idx}"]`);
      });
    });

    container.querySelectorAll('[data-focus-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const modKey = btn.getAttribute('data-focus-mod');
        const cardId = btn.getAttribute('data-focus-id');
        const added = toggleFocusCard(modKey, cardId);
        btn.classList.toggle('active', added);
        btn.setAttribute('aria-pressed', added ? 'true' : 'false');
        btn.innerHTML = `<span class="icon-slot">${window.CalcIcons.svg('bookmark', { size: 15, filled: added })}</span><span class="focus-btn-label">${added ? 'נשמר' : 'שמור'}</span>`;
        showToast(added ? 'נשמר ברשימת השמורים' : 'הוסר מרשימת השמורים');
      });
    });
  }

  function goToQuestion(index) {
    if (!items[index] || index === currentIndex) return;
    const direction = index > currentIndex ? 'next' : 'prev';
    currentIndex = index;
    commitRunningChange('#examSimQuestionTitle', true, direction);
  }

  function commitRunningChange(focusTarget, scroll = false, direction) {
    readClock();
    if (remainingSec === 0) {
      finishExam(true);
      return;
    }
    saveDraft();
    render(focusTarget, scroll, direction);
  }

  function render(focusTarget, scroll = false, direction) {
    const container = document.getElementById('examSimView');
    if (!container || !active) return;

    renderExamNav(phase === 'running');
    if (phase !== 'running') clearQuestionPill();
    if (phase === 'setup') renderSetup(container);
    else if (phase === 'running') renderRunning(container, direction);
    else renderResults(container);

    renderKaTeX(container);
    if (window.CalcScreenshot) window.CalcScreenshot.attachCopyButtons(container);
    if (focusTarget) container.querySelector(focusTarget)?.focus({ preventScroll: !scroll });
  }

  function open() {
    active = true;
    document.body.setAttribute('data-module', 'examSim');
    document.body.setAttribute('data-mode', 'mode1');
    if (phase === 'setup') restoreDraft();
    if (phase === 'running') {
      readClock();
      if (remainingSec === 0) {
        finishExam(true);
        return;
      }
      if (timerId === null) startTimer();
    }
    render();
  }

  function clearQuestionPill() {
    questionPill?.destroy();
    questionPill = null;
  }

  function close() {
    active = false;
    renderExamNav(false);
    clearQuestionPill();
    stopTimer();
    if (phase === 'running') {
      readClock();
      isPaused = true;
      deadline = null;
      saveDraft();
    }
  }

  function isActive() {
    return active;
  }

  function getRouteHash() {
    return '#exam-sim';
  }

  document.addEventListener('keydown', event => {
    if (!active || phase !== 'running' || isPaused || isAnyModalOpen()) return;
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target.matches?.('input, textarea, select') || event.target.isContentEditable) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

    event.preventDefault();
    goToQuestion(currentIndex + (event.key === 'ArrowLeft' ? 1 : -1));
  });

  window.CalcExamSim = {
    open,
    close,
    isActive,
    getRouteHash
  };
})();
