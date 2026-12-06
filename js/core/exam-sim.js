// =========================================================================
// Timed Midterm Exam Simulator (Full 120-min & Mini 45-min Presets, +25% option)
// Uses the unified app design system (.top-header, .daily-card, .home-single-strip,
// .index-card, .mcq-options, .solution-box, .answer-sheet, .notes-card).
// =========================================================================
(function () {
  'use strict';

  const { STORAGE_KEYS, StorageAdapter } = window.CalcStorage;
  const { showToast, renderKaTeX, confirmDialog, escapeAttr, truncateSafeMath } = window.CalcUtils;

  const PRESETS = {
    full: {
      id: 'full',
      kicker: '1 · מתכונת מלאה',
      label: 'בוחן אמצע מלא',
      sub: 'סימולציה במתכונת המלאה של הבוחן: 3 שאלות פתוחות (52 נק׳) + 4 אמריקאיות (48 נק׳).',
      durationSec: 120 * 60,
      openPoints: [20, 16, 16],
      mcqPoints: [12, 12, 12, 12]
    },
    mini: {
      id: 'mini',
      kicker: '2 · אימון מרוכז',
      label: 'מיני-בוחן בזק',
      sub: 'אימון קצר וממוקד על זמן: שאלה פתוחה אחת (52 נק׳) + 4 אמריקאיות (48 נק׳).',
      durationSec: 45 * 60,
      openPoints: [52],
      mcqPoints: [12, 12, 12, 12]
    }
  };

  const HISTORY_KEY = 'calc1t_examsim_history_v1';
  const HISTORY_MAX = 30;

  let runExtra25 = false;
  let currentHistoryId = null;

  let active = false;
  let phase = 'setup'; // 'setup' | 'running' | 'results'
  let preset = PRESETS.full;
  let extraTime25 = false;
  let activeDurationSec = PRESETS.full.durationSec;
  let items = []; // [{ index, type: 'open'|'mcq', points, card }]
  let currentIndex = 0;
  let remainingSec = 0;
  let isPaused = false;
  let timerId = null;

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
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function getEffectiveDurationSec(p) {
    const baseMin = Math.round(((p && p.durationSec) || 7200) / 60);
    const finalMin = extraTime25 ? Math.round(baseMin * 1.25) : baseMin;
    return finalMin * 60;
  }

  function getEffectiveDurationLabel(p) {
    const mins = Math.round(getEffectiveDurationSec(p) / 60);
    return extraTime25 ? `${mins} דקות (+25%)` : `${mins} דקות`;
  }

  function pickDiverseCards(sourceCards, masteryMap, count) {
    if (!Array.isArray(sourceCards) || sourceCards.length === 0 || count <= 0) return [];
    const primaryUnmastered = shuffleCopy(sourceCards.filter(c => !c.hwSubmission && masteryMap[c.id] !== 'mastered'));
    const hwUnmastered = shuffleCopy(sourceCards.filter(c => c.hwSubmission && masteryMap[c.id] !== 'mastered'));
    const primaryMastered = shuffleCopy(sourceCards.filter(c => !c.hwSubmission && masteryMap[c.id] === 'mastered'));
    const hwMastered = shuffleCopy(sourceCards.filter(c => c.hwSubmission && masteryMap[c.id] === 'mastered'));
    const ordered = [...primaryUnmastered, ...hwUnmastered, ...primaryMastered, ...hwMastered];

    const picked = [];
    const usedIds = new Set();
    const usedTopics = new Set();

    for (const c of ordered) {
      if (picked.length >= count) break;
      const t = c.topic || '';
      if (!usedIds.has(c.id) && (!t || !usedTopics.has(t))) {
        picked.push(c);
        usedIds.add(c.id);
        if (t) usedTopics.add(t);
      }
    }

    for (const c of ordered) {
      if (picked.length >= count) break;
      if (!usedIds.has(c.id)) {
        picked.push(c);
        usedIds.add(c.id);
      }
    }

    return picked;
  }

  function buildExam(presetId) {
    preset = PRESETS[presetId] || PRESETS.full;
    const dataB = window.CalcData && window.CalcData.modB;
    const dataC = window.CalcData && window.CalcData.modC;
    const masteryB = StorageAdapter.getJSON(STORAGE_KEYS.modB.MASTERY, {});
    const masteryC = StorageAdapter.getJSON(STORAGE_KEYS.modC.MASTERY, {});

    const openCards = pickDiverseCards(dataB ? dataB.MODE1_CARDS : [], masteryB, preset.openPoints.length);
    const mcqCards = pickDiverseCards(dataC ? dataC.MCQ_CARDS : [], masteryC, preset.mcqPoints.length);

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
    currentHistoryId = null;
    remainingSec = activeDurationSec;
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
      if (remainingSec > 0) {
        remainingSec -= 1;
        updateTimerDisplay();
      }
      if (remainingSec <= 0) {
        stopTimer();
        finishExam(true);
      }
    }, 1000);
  }

  function syncMcqMasteryOnSubmit() {
    const masteryC = StorageAdapter.getJSON(STORAGE_KEYS.modC.MASTERY, {});
    const weaknessC = StorageAdapter.getJSON(STORAGE_KEYS.modC.WEAKNESS, {});
    let changed = false;

    items.forEach(it => {
      if (it.type !== 'mcq' || !it.card) return;
      const chosen = mcqAnswers[it.index];
      if (typeof chosen !== 'number') return;

      const ok = chosen === it.card.correctIndex;
      const status = ok ? 'mastered' : 'review';
      masteryC[it.card.id] = status;
      changed = true;

      if (it.card.topic) {
        if (ok) {
          if (weaknessC[it.card.topic] > 0) {
            weaknessC[it.card.topic] = Math.max(0, weaknessC[it.card.topic] - 1);
            if (weaknessC[it.card.topic] === 0) delete weaknessC[it.card.topic];
          }
        } else {
          weaknessC[it.card.topic] = (weaknessC[it.card.topic] || 0) + 1;
        }
      }

      if (window.CalcStudyPlan && window.CalcStudyPlan.recordCardRating) {
        window.CalcStudyPlan.recordCardRating('modC', 'mode2', it.card.id, status);
      }
    });

    if (changed) {
      StorageAdapter.setJSON(STORAGE_KEYS.modC.MASTERY, masteryC);
      StorageAdapter.setJSON(STORAGE_KEYS.modC.WEAKNESS, weaknessC);
      if (window.DeckEngine && typeof window.DeckEngine.clearCachedStates === 'function') {
        window.DeckEngine.clearCachedStates();
      }
    }
  }

  function setOpenMastered(card) {
    if (!card || !card.id) return;
    const masteryB = StorageAdapter.getJSON(STORAGE_KEYS.modB.MASTERY, {});
    const weaknessB = StorageAdapter.getJSON(STORAGE_KEYS.modB.WEAKNESS, {});
    const skills = (card.skills && card.skills.length) ? card.skills : (card.topic ? [card.topic] : []);

    masteryB[card.id] = 'mastered';
    skills.forEach(sk => {
      if (weaknessB[sk] > 0) {
        weaknessB[sk] = Math.max(0, weaknessB[sk] - 1);
        if (weaknessB[sk] === 0) delete weaknessB[sk];
      }
    });

    StorageAdapter.setJSON(STORAGE_KEYS.modB.MASTERY, masteryB);
    StorageAdapter.setJSON(STORAGE_KEYS.modB.WEAKNESS, weaknessB);
    if (window.CalcStudyPlan && window.CalcStudyPlan.recordCardRating) {
      window.CalcStudyPlan.recordCardRating('modB', 'mode1', card.id, 'mastered');
    }
    if (window.DeckEngine && typeof window.DeckEngine.clearCachedStates === 'function') {
      window.DeckEngine.clearCachedStates();
    }
  }

  function saveOpenStuckDiagnosis(card, diagObj, skipAuto) {
    if (!card || !card.id) return;
    const masteryB = StorageAdapter.getJSON(STORAGE_KEYS.modB.MASTERY, {});
    const weaknessB = StorageAdapter.getJSON(STORAGE_KEYS.modB.WEAKNESS, {});
    const diagLog = StorageAdapter.getJSON(STORAGE_KEYS.modB.DIAG_LOG, {});
    const graderMisses = StorageAdapter.getJSON(STORAGE_KEYS.modB.GRADER_MISSES, []);
    const skills = (card.skills && card.skills.length) ? card.skills : (card.topic ? [card.topic] : []);

    masteryB[card.id] = 'stuck';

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
    const bumpWeight = onlyGraderOrAlgebra ? 1 : 2;
    skills.forEach(sk => {
      weaknessB[sk] = (weaknessB[sk] || 0) + bumpWeight;
    });

    StorageAdapter.setJSON(STORAGE_KEYS.modB.MASTERY, masteryB);
    StorageAdapter.setJSON(STORAGE_KEYS.modB.WEAKNESS, weaknessB);
    if (window.CalcStudyPlan && window.CalcStudyPlan.recordCardRating) {
      window.CalcStudyPlan.recordCardRating('modB', 'mode1', card.id, 'review');
    }
    if (window.DeckEngine && typeof window.DeckEngine.clearCachedStates === 'function') {
      window.DeckEngine.clearCachedStates();
    }
  }

  function loadHistory() {
    const list = StorageAdapter.getJSON(HISTORY_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function persistCurrentResult() {
    if (!currentHistoryId) return;
    const entry = {
      id: currentHistoryId,
      ts: parseInt(currentHistoryId.replace('sim_', ''), 10) || Date.now(),
      presetId: preset.id,
      extra25: runExtra25,
      durationSec: activeDurationSec,
      remainingSec,
      items: items.map(it => ({ type: it.type, points: it.points, cardId: it.card.id })),
      mcqAnswers,
      openDone,
      flagged: Array.from(flaggedSet),
      selfScores
    };
    const list = loadHistory().filter(e => e.id !== entry.id);
    list.unshift(entry);
    StorageAdapter.setJSON(HISTORY_KEY, list.slice(0, HISTORY_MAX));
  }

  function openHistoryEntry(id) {
    const entry = loadHistory().find(e => e.id === id);
    if (!entry) return;
    const dataB = (window.CalcData && window.CalcData.modB && window.CalcData.modB.MODE1_CARDS) || [];
    const dataC = (window.CalcData && window.CalcData.modC && window.CalcData.modC.MCQ_CARDS) || [];
    const rebuilt = [];
    (entry.items || []).forEach(src => {
      const pool = src.type === 'open' ? dataB : dataC;
      const card = pool.find(c => c.id === src.cardId);
      if (card) rebuilt.push({ index: rebuilt.length, oldIndex: rebuilt.length, type: src.type, points: src.points, card });
    });
    if (rebuilt.length === 0) {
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
    render();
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
      (e.items || []).forEach((src, i) => {
        if (src.type === 'mcq') {
          const pool = (window.CalcData && window.CalcData.modC && window.CalcData.modC.MCQ_CARDS) || [];
          const card = pool.find(c => c.id === src.cardId);
          if (card && e.mcqAnswers && e.mcqAnswers[i] === card.correctIndex) mcqScore += src.points;
        } else if (e.selfScores && typeof e.selfScores[i] === 'number') {
          openScore += e.selfScores[i];
        }
      });
      const when = new Date(e.ts).toLocaleString('he-IL', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      const mins = Math.round((e.durationSec - e.remainingSec) / 60);
      return `
        <div class="exam-sim-history-row">
          <button type="button" class="daily-set-row" data-history-open="${escapeAttr(e.id)}">
            <span class="daily-set-row-label">${p.label}${e.extra25 ? ' (+25%)' : ''} · ${when}</span>
            <span class="daily-set-row-meta"><span dir="ltr">${mcqScore + openScore}/100</span> · ${mins} דק׳</span>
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
    stopTimer();
    isPaused = false;
    phase = 'results';
    currentHistoryId = 'sim_' + Date.now();
    persistCurrentResult();
    syncMcqMasteryOnSubmit();
    if (byTimeout) {
      showToast('הזמן הסתיים — הבוחן הוגש לבדיקה');
    } else {
      showToast('הבוחן הוגש — האמריקאיות עודכנו במעקב וניתן לסמן את הפתוחות');
    }
    render();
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
    const cardsHtml = Object.values(PRESETS).map(p => {
      const openTotal = p.openPoints.reduce((a, b) => a + b, 0);
      const mcqTotal = p.mcqPoints.reduce((a, b) => a + b, 0);
      const openWord = p.openPoints.length === 1 ? 'שאלה אחת' : `${p.openPoints.length} שאלות`;
      const durLabel = getEffectiveDurationLabel(p);

      return `
        <article class="daily-card ${p.id === 'full' ? 'daily-srs-card' : 'daily-set-card'}">
          <div class="daily-card-head">
            <div class="daily-card-kicker">
              <span>${p.kicker}</span>
            </div>
            <span class="daily-card-badge ${extraTime25 ? 'is-extra-time' : 'is-active'}">
              ${window.CalcIcons.svg('clock', { size: 12 })}
              <span>${durLabel}</span>
            </span>
          </div>

          <div class="daily-card-body">
            <h2 class="daily-card-title">${p.label}</h2>
            <p class="daily-card-desc">${p.sub}</p>
            <div class="exam-sim-spec-list">
              <div class="exam-sim-spec-row">
                <span class="exam-sim-spec-label">חלק א׳ — שאלות פתוחות (על דף)</span>
                <span class="exam-sim-spec-val">${openWord} · ${openTotal} נק׳</span>
              </div>
              <div class="exam-sim-spec-row">
                <span class="exam-sim-spec-label">חלק ב׳ — שאלות אמריקאיות</span>
                <span class="exam-sim-spec-val">${p.mcqPoints.length} שאלות · ${mcqTotal} נק׳</span>
              </div>
            </div>
          </div>

          <div class="daily-card-actions">
            <button type="button" class="daily-primary-btn" data-start-preset="${p.id}">
              ${window.CalcIcons.svg('play', { size: 14, filled: true })}
              <span>התחל ${p.label}</span>
            </button>
          </div>
        </article>
      `;
    }).join('');

    container.innerHTML = `
      <header class="top-header">
        <div class="header-row">
          <div class="brand">
            <h1 class="brand-title">סימולציית בוחן אמצע</h1>
            <div class="brand-sub">תנאי אמת על זמן · ללא רמזים, ללא נושא או מקור, ועם בדיקה מלאה בסיום</div>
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
            ${extraTime25
              ? 'מופעל: 150 דקות לבוחן מלא · 56 דקות למיני-בוחן'
              : 'לזכאים לתוספת זמן — מעדכן ל-150 דקות (מלא) או 56 דקות (בזק)'}
          </span>
        </div>
      </section>

      <section class="daily-hub" aria-label="בחירת מתכונת בוחן">
        ${cardsHtml}
      </section>

      <div class="notes-card exam-sim-rules-card">
        <div class="note-row">
          <span class="note-tag tag-open">תנאי בחינה</span>
          <span class="note-text">המערכת בוחרת שאלות מגוונות (בעדיפות לשאלות שטרם נשלטו), מסתירה רמזים ומקורות במהלך המבחן, ובסיום מחשבת ציון אוטומטי לאמריקאיות ומציגה פתרונות רשמיים לניקוד עצמי של הפתוחות.</span>
        </div>
      </div>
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
        render();
      });
    }

    container.querySelectorAll('[data-start-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-start-preset');
        buildExam(pid);
        if (items.length === 0) {
          showToast('לא נמצאו שאלות לבניית הבוחן');
          return;
        }
        phase = 'running';
        startTimer();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  // =========================================================================
  // 2. RUNNING EXAM SCREEN (Uses .top-header, .index-card, .mcq-options, .nav-row)
  // =========================================================================
  function renderRunning(container) {
    const item = items[currentIndex];
    if (!item) return;

    const isFlagged = flaggedSet.has(item.index);
    const totalCount = items.length;
    const answeredCount = items.filter(isItemAnswered).length;
    const progressPct = Math.round(((currentIndex + 1) / totalCount) * 100);

    const navPillsHtml = items.map(it => {
      const cls = [
        'exam-sim-q-pill',
        it.index === currentIndex ? 'is-current' : '',
        isItemAnswered(it) ? 'is-answered' : '',
        flaggedSet.has(it.index) ? 'is-flagged' : ''
      ].filter(Boolean).join(' ');
      const shortKind = it.type === 'open' ? 'פתוחה' : 'אמריקאית';
      return `
        <button type="button" class="${cls}" data-jump-idx="${it.index}" aria-label="שאלה ${it.index + 1}">
          <span>${it.index + 1}</span>
          <span class="exam-sim-q-pill-kind">${shortKind}</span>
          ${flaggedSet.has(it.index) ? `<span class="exam-sim-pill-flag" aria-hidden="true">${window.CalcIcons.svg('flag', { size: 11, filled: true })}</span>` : ''}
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
          <div class="prompt-kicker">פתור באופן מלא ומנומק על דף (בלי רמזים) — בסיום הבחינה ייפתח הפתרון לבדיקה עצמית:</div>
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
            <button type="button" class="elim-btn ${isElim ? 'active' : ''}" data-elim-opt="${idx}" title="פסול מסיח (אלימינציה)" aria-label="פסול אפשרות ${opt.letter}">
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
    const isLast = currentIndex === totalCount - 1;

    container.innerHTML = `
      <header class="top-header exam-sim-running-header">
        <div class="header-row">
          <div class="brand">
            <h1 class="brand-title">${preset.label}</h1>
            <div class="brand-sub">נענו ${answeredCount} מתוך ${totalCount} שאלות${extraTime25 ? ' · תוספת זמן +25%' : ''}</div>
          </div>
          <div class="exam-sim-timer-controls">
            <div class="exam-sim-timer-pill ${remainingSec > 0 && remainingSec < 600 ? 'is-warning' : ''} ${isPaused ? 'is-paused' : ''}" id="examSimTimerPill" dir="ltr" aria-label="זמן נותר">
              ${window.CalcIcons.svg('clock', { size: 15 })}
              <span id="examSimTimerText">${formatTimer(remainingSec)}</span>
            </div>
            <button type="button" class="icon-btn" id="examSimPauseBtn" title="${isPaused ? 'המשך שעון' : 'השהה שעון'}">
              ${window.CalcIcons.svg(isPaused ? 'play' : 'pause', { size: 14 })}
              <span>${isPaused ? 'המשך' : 'השהה'}</span>
            </button>
            <button type="button" class="daily-primary-btn exam-sim-submit-btn" id="examSimSubmitBtn">הגש בוחן</button>
          </div>
        </div>
        <div class="exam-sim-nav-strip" role="navigation" aria-label="ניווט בין שאלות הבוחן">
          ${navPillsHtml}
        </div>
      </header>

      <article class="index-card">
        <div class="card-header">
          <div class="card-meta-group">
            <span class="card-counter">שאלה ${currentIndex + 1} מתוך ${totalCount}</span>
            <span class="topic-badge">${typeLabel}</span>
          </div>
          <div class="card-header-actions">
            <span class="points-badge">${item.points} נק׳</span>
            <button type="button" class="focus-btn exam-sim-flag-btn ${isFlagged ? 'active' : ''}" id="examSimFlagBtn" aria-pressed="${isFlagged ? 'true' : 'false'}" aria-label="${isFlagged ? 'הסר סימון לבדיקה' : 'סמן לבדיקה'}" title="${isFlagged ? 'הסר סימון לבדיקה' : 'סמן לבדיקה'}">
              <span class="icon-slot">${window.CalcIcons.svg('flag', { size: 14, filled: isFlagged })}</span>
            </button>
          </div>
        </div>

        <div class="deck-progress-line">
          <div class="deck-progress-line-fill" style="transform: scaleX(${progressPct / 100});"></div>
        </div>

        <div class="card-step-viewport">
          <div class="card-step-slide">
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

    container.querySelectorAll('[data-jump-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentIndex = parseInt(btn.getAttribute('data-jump-idx'), 10) || 0;
        render();
      });
    });

    const togglePause = () => {
      isPaused = !isPaused;
      render();
    };
    const pauseBtn = document.getElementById('examSimPauseBtn');
    if (pauseBtn) pauseBtn.addEventListener('click', togglePause);
    const resumeBtn = document.getElementById('examSimResumeOverlayBtn');
    if (resumeBtn) resumeBtn.addEventListener('click', togglePause);

    const requestSubmit = () => {
      const unansweredCount = items.filter(it => !isItemAnswered(it)).length;
      const msg = unansweredCount > 0
        ? `נותרו ${unansweredCount} שאלות שלא סומנו כנענו. להגיש את הבוחן ולעבור לבדיקה וניקוד?`
        : 'להגיש את הבוחן ולעבור לבדיקה וניקוד עצמי?';
      confirmDialog({
        title: 'הגשת בוחן אמצע',
        message: msg,
        confirmLabel: 'הגש בוחן',
        danger: false
      }).then(ok => {
        if (ok) finishExam(false);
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
        render();
      });
    }

    const openDoneBtn = document.getElementById('examSimOpenDoneBtn');
    if (openDoneBtn) {
      openDoneBtn.addEventListener('click', () => {
        openDone[item.index] = !openDone[item.index];
        render();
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
          render();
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
        render();
      });
    });

    const prevBtn = document.getElementById('examSimPrevBtn');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (currentIndex > 0) {
          currentIndex -= 1;
          render();
        }
      });
    }
    const nextBtn = document.getElementById('examSimNextBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (currentIndex < totalCount - 1) {
          currentIndex += 1;
          render();
        }
      });
    }
  }

  function updateSummaryNumbersOnly() {
    const mcq = getMcqStats();
    const open = getOpenStats();
    const totalScore = mcq.score + open.score;
    const totalEl = document.getElementById('examSimTotalScoreVal');
    const openEl = document.getElementById('examSimOpenScoreVal');
    const openSubEl = document.getElementById('examSimOpenGradedSub');
    if (totalEl) totalEl.innerHTML = `${totalScore}<span class="home-metric-den">/100</span>`;
    if (openEl) openEl.innerHTML = `${open.score}<span class="home-metric-den">/${open.maxScore}</span>`;
    if (openSubEl) openSubEl.textContent = `דורגו ${open.gradedCount} מתוך ${open.totalCount}`;
  }

  // =========================================================================
  // 3. RESULTS & SELF-GRADING SCREEN (Uses .home-single-strip, .index-card,
  //    .solution-box, .notes-card, .verdict-banner, .explain-block, .distractors-list)
  // =========================================================================
  function renderResults(container) {
    const mcq = getMcqStats();
    const open = getOpenStats();
    const totalScore = mcq.score + open.score;
    const elapsedSec = Math.max(0, activeDurationSec - remainingSec);
    const totalDurLabel = `${Math.round(activeDurationSec / 60)} דקות${runExtra25 ? ' (+25%)' : ''}`;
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

      const gradeBtnsHtml = [0, 0.25, 0.5, 0.75, 1].map(ratio => {
        const pts = Math.round(it.points * ratio);
        const isSel = curSelf === pts;
        const pctLabel = `${Math.round(ratio * 100)}%`;
        return `
          <button type="button" class="preset-pill ${isSel ? 'active' : ''}" data-self-idx="${it.index}" data-self-pts="${pts}" aria-pressed="${isSel ? 'true' : 'false'}">
            ${pctLabel} (${pts})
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

              <div class="exam-sim-self-grade-bar">
                <span class="exam-sim-self-grade-label">ניקוד עצמי (מתוך ${it.points} נק׳):</span>
                <div class="preset-switcher exam-sim-grade-switcher" role="group" aria-label="בחר ניקוד עצמי">
                  ${gradeBtnsHtml}
                </div>
              </div>

              <div class="reveal-controls exam-sim-sol-controls">
                <button type="button" class="${expanded ? 'hint-step-btn' : 'reveal-main-btn'}" data-toggle-open-sol="${it.index}">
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
              <span class="card-counter">אמריקאית ${qNum + 1}</span>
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
                    <div class="explain-title">פירוט כל האפשרויות (פסילת מסיחים):</div>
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
      <header class="top-header">
        <div class="header-row">
          <div class="brand">
            <h1 class="brand-title">תוצאות הסימולציה — ${preset.label}</h1>
            <div class="brand-sub">בדוק את השאלות הפתוחות מול הפתרון הרשמי והזן ניקוד עצמי</div>
          </div>
          <div class="header-actions">
            <button type="button" class="icon-btn" id="examSimNewBtn">
              ${window.CalcIcons.svg('refreshCw', { size: 14 })}
              <span>בוחן חדש</span>
            </button>
            <button type="button" class="icon-btn daily-back-btn" id="examSimResHomeBtn">
              ${window.CalcIcons.svg('arrowRight', { size: 14 })}
              <span>חזרה לראשי</span>
            </button>
          </div>
        </div>
      </header>

      <div class="home-single-strip exam-sim-score-strip" aria-label="סיכום ציונים">
        <div class="home-strip-col">
          <div class="home-strip-head"><span>ציון כולל</span></div>
          <div class="home-strip-big exam-sim-total-num" id="examSimTotalScoreVal" dir="ltr">${totalScore}<span class="home-metric-den">/100</span></div>
        </div>

        <div class="home-strip-col">
          <div class="home-strip-head"><span>אמריקאיות (${mcq.correctCount}/${mcq.totalCount})</span></div>
          <div class="home-strip-big" dir="ltr">${mcq.score}<span class="home-metric-den">/${mcq.maxScore}</span></div>
        </div>

        <span class="home-strip-sep" aria-hidden="true"></span>

        <div class="home-strip-col">
          <div class="home-strip-head"><span id="examSimOpenGradedSub">פתוחות · דורגו ${open.gradedCount}/${open.totalCount}</span></div>
          <div class="home-strip-big" id="examSimOpenScoreVal" dir="ltr">${open.score}<span class="home-metric-den">/${open.maxScore}</span></div>
        </div>

        <div class="home-strip-col">
          <div class="home-strip-head"><span>מתוך ${totalDurLabel}</span></div>
          <div class="home-strip-big" dir="ltr">${formatTimer(elapsedSec)}</div>
        </div>
      </div>

      <section class="exam-sim-res-section">
        <div class="exam-sim-section-head">
          <h2 class="exam-sim-section-heading">חלק א׳ — בדיקה עצמית לשאלות הפתוחות</h2>
          <span class="points-badge">${open.maxScore} נק׳</span>
        </div>
        ${openItemsHtml}
      </section>

      <section class="exam-sim-res-section">
        <div class="exam-sim-section-head">
          <h2 class="exam-sim-section-heading">חלק ב׳ — פתרון וניתוח השאלות האמריקאיות</h2>
          <span class="points-badge">${mcq.maxScore} נק׳</span>
        </div>
        ${mcqItemsHtml}
      </section>
    `;

    const newBtn = document.getElementById('examSimNewBtn');
    if (newBtn) {
      newBtn.addEventListener('click', () => {
        phase = 'setup';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
    const homeBtn = document.getElementById('examSimResHomeBtn');
    if (homeBtn) {
      homeBtn.addEventListener('click', () => window.CalcApp && window.CalcApp.openHome(true));
    }

    container.querySelectorAll('[data-self-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-self-idx'), 10);
        const pts = parseInt(btn.getAttribute('data-self-pts'), 10);
        if (Number.isNaN(idx) || Number.isNaN(pts)) return;
        selfScores[idx] = pts;
        persistCurrentResult();
        container.querySelectorAll(`[data-self-idx="${idx}"]`).forEach(b => {
          const isMatch = parseInt(b.getAttribute('data-self-pts'), 10) === pts;
          b.classList.toggle('active', isMatch);
          b.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        });
        updateSummaryNumbersOnly();
      });
    });

    container.querySelectorAll('[data-toggle-open-sol]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-toggle-open-sol'), 10);
        if (Number.isNaN(idx)) return;
        openSolutionsExpanded[idx] = !openSolutionsExpanded[idx];
        render();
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
        render();
      });
    });

    container.querySelectorAll('[data-open-mastered-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-open-mastered-idx'), 10);
        const found = items[idx];
        if (!found || !found.card) return;
        if (openDiagState[idx]) openDiagState[idx].open = false;
        setOpenMastered(found.card);
        showToast('מעולה! סומן כשולט במאגר שאלות בוחן');
        render();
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
        render();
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
        render();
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

  function render() {
    const container = document.getElementById('examSimView');
    if (!container || !active) return;

    if (window.CalcAITutor) {
      if (window.CalcAITutor.setCardContext) {
        window.CalcAITutor.setCardContext({ isCardActive: false });
      }
      if (window.CalcAITutor.setExamLocked) {
        window.CalcAITutor.setExamLocked(phase === 'running');
      }
    }

    if (phase === 'setup') renderSetup(container);
    else if (phase === 'running') renderRunning(container);
    else renderResults(container);

    renderKaTeX(container);
    if (window.CalcScreenshot) window.CalcScreenshot.attachCopyButtons(container);
  }

  function open() {
    active = true;
    document.body.setAttribute('data-module', 'examSim');
    document.body.setAttribute('data-mode', 'mode1');
    if (phase !== 'running' && phase !== 'results') {
      phase = 'setup';
    }
    if (phase === 'running' && timerId === null) {
      startTimer();
    }
    render();
  }

  function close() {
    active = false;
    stopTimer();
    if (phase === 'running') {
      isPaused = true;
    }
    if (window.CalcAITutor && window.CalcAITutor.setExamLocked) {
      window.CalcAITutor.setExamLocked(false);
    }
  }

  function isActive() {
    return active;
  }

  function getRouteHash() {
    return '#exam-sim';
  }

  window.CalcExamSim = {
    open,
    close,
    isActive,
    getRouteHash
  };
})();
