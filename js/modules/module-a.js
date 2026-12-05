// =========================================================================
// Module A Descriptor: Theorems & Definitions (36) + Toolbox by Goal (12) + Killer Counterexamples (8)
// Supports: Dual/Mirror Pairs with independent checkboxes, 100% Local Progressive Recall, 1-to-1 Counterexamples
// =========================================================================
(function () {
  'use strict';

  const { STORAGE_KEYS, StorageAdapter } = window.CalcStorage;
  const { showToast } = window.CalcUtils;

  function getData() {
    return window.CalcData.modA;
  }

  // Flatten card.items into checkable units (normal item = 1 unit, dual mirror item = 2 independent units)
  function getCheckableUnits(card) {
    const units = [];
    let idx = 0;
    (card.items || []).forEach((item, itemIdx) => {
      if (item.dual) {
        units.push({
          unitIdx: idx++,
          itemIdx,
          side: 'right',
          data: item.right
        });
        units.push({
          unitIdx: idx++,
          itemIdx,
          side: 'left',
          data: item.left
        });
      } else {
        units.push({
          unitIdx: idx++,
          itemIdx,
          side: null,
          data: item
        });
      }
    });
    return units;
  }

  function renderUnitInner(u) {
    const labelHTML = u.label ? `<span class="stmt-label">${u.label}</span>` : '';
    const textHTML = u.text ? `<div class="stmt-text">${u.text}</div>` : '';
    const eqHTML = u.eq ? `<div class="stmt-eq" dir="ltr">$$${u.eq}$$</div>` : '';
    const noteHTML = u.note ? `<div class="stmt-note">${u.note}</div>` : '';
    return `${labelHTML}${textHTML}${eqHTML}${noteHTML}`;
  }

  function renderUserNotesStrip(st) {
    const unmatched = (st.extra.userRecallLog || []).filter(e => !e.matched);
    if (unmatched.length === 0) return '';
    const pills = unmatched.map(e => `<span class="recall-note-pill">${escapeHtml(e.text)}</span>`).join('');
    return `
      <div class="recall-selfcheck-strip">
        <span class="recall-selfcheck-label">מה שכתבת (להשוואה וסימון עצמי ✓):</span>
        <div class="recall-selfcheck-pills">${pills}</div>
      </div>
    `;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getRecallSlotsForCard(card, mode) {
    if (mode === 'mode1') {
      return getCheckableUnits(card).map(u => ({
        id: u.unitIdx,
        label: u.data.label || '',
        text: u.data.text || '',
        eq: u.data.eq || '',
        keywords: u.data.keywords || []
      }));
    }
    if (mode === 'mode2') {
      return (card.tools || []).map((t, idx) => ({
        id: idx,
        label: t.name || '',
        text: `${t.formula || ''} ${t.when || ''}`,
        keywords: t.keywords || []
      }));
    }
    // mode3
    return [{
      id: 0,
      label: card.title || '',
      text: (card.formulas || []).map(f => typeof f === 'string' ? f : `${f.expr} ${f.label || ''}`).join(' '),
      keywords: card.recallKeys || []
    }];
  }

  function renderRecallPanel(card, st) {
    if (st.extra.revealed || !window.CalcRecallMatcher) return '';

    let heading = '';
    let placeholder = '';
    let progressText = '';
    let unlockedHTML = '';
    let lockedCount = 0;

    if (st.mode === 'mode1') {
      const units = getCheckableUnits(card);
      const total = units.length;
      const unlockedSet = st.extra.unlockedUnits;
      const unlocked = unlockedSet.size;
      lockedCount = Math.max(0, total - unlocked);
      heading = 'שליפה אקטיבית (אופציונלי)';
      placeholder = total > 1
        ? 'הקלד שם תנאי, תכונה או מילת מפתח ולחץ Enter (אפשר כמה בפסיקים)...'
        : 'הקלד רעיון מרכזי או נוסחה ולחץ Enter...';
      progressText = `נפתחו ${unlocked} מתוך ${total}`;

      if (unlocked > 0) {
        unlockedHTML = `
          <div class="recall-unlocked-list">
            ${units.filter(u => unlockedSet.has(u.unitIdx)).map(u => `
              <div class="stmt-row selectable checked recall-unlocked-item">
                <span class="stmt-check" aria-hidden="true">${window.CalcIcons.svg('check', { size: 13 })}</span>
                <div class="stmt-row-body">${renderUnitInner(u.data)}</div>
              </div>
            `).join('')}
          </div>
        `;
      }
    } else if (st.mode === 'mode2') {
      const total = (card.tools || []).length;
      const unlocked = st.extra.recalledTools.size;
      lockedCount = Math.max(0, total - unlocked);
      heading = 'שלוף כלים מהזיכרון';
      placeholder = 'הקלד שם כלי / משפט (למשל: קושי, סנדוויץ׳, מונוטונית) ולחץ Enter...';
      progressText = `נשלפו ${unlocked} מתוך ${total} כלים`;

      if (unlocked > 0) {
        unlockedHTML = `
          <div class="recall-unlocked-list">
            ${card.tools.map((tool, idx) => {
              if (!st.extra.recalledTools.has(idx)) return '';
              return `
                <div class="tool-row checked recall-unlocked-item" aria-label="כלי שנשלף">
                  <span class="tool-checkbox" aria-hidden="true">${window.CalcIcons.svg('check', { size: 13 })}</span>
                  <div class="tool-content">
                    <div class="tool-name">${tool.name}</div>
                    <div class="tool-formula">${tool.formula}</div>
                    <div class="tool-when">${tool.when}</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;
      }
    } else {
      heading = 'שלוף את הדוגמה הנגדית';
      placeholder = 'הקלד נוסחה או רעיון (למשל: (-1)^n, 1/n, 1+1/n, קטע פתוח)...';
      progressText = 'ממתין לדוגמה';
      lockedCount = 1;
    }

    const feedbackHTML = (() => {
      const fb = st.extra.lastFeedback;
      if (!fb) return '';
      if (fb.type === 'matched') {
        return `<div class="recall-feedback is-matched">${fb.text}</div>`;
      }
      if (fb.type === 'already') {
        return `<div class="recall-feedback is-already">${fb.text}</div>`;
      }
      if (fb.type === 'unmatched') {
        return `
          <div class="recall-feedback is-unmatched">
            <span>${fb.text}</span>
            <button type="button" class="recall-selfcheck-btn" id="recallRevealSelfCheckBtn">הצג תשובה וסמן ✓ שידעת</button>
          </div>
        `;
      }
      return '';
    })();

    return `
      <div class="recall-box">
        <div class="recall-box-head">
          <span class="recall-box-title">${heading}</span>
          <span class="recall-box-progress">${progressText}</span>
        </div>
        <form class="recall-form" id="recallForm" autocomplete="off">
          <input
            type="text"
            id="recallInput"
            class="recall-input"
            placeholder="${placeholder}"
            value=""
            aria-label="${heading}"
          />
          <button type="submit" class="recall-submit-btn" id="recallSubmitBtn">בדוק</button>
        </form>
        ${feedbackHTML}
        ${unlockedHTML}
      </div>
    `;
  }

  function handleRecallSubmit(rawInput, card, st) {
    const trimmed = String(rawInput || '').trim();
    if (!trimmed || !window.CalcRecallMatcher) return;

    const slots = getRecallSlotsForCard(card, st.mode);
    const alreadySet = st.mode === 'mode1'
      ? st.extra.unlockedUnits
      : st.mode === 'mode2'
        ? st.extra.recalledTools
        : (st.extra.unlockedCounterexample ? new Set([0]) : new Set());

    const result = window.CalcRecallMatcher.matchRecallInput(trimmed, slots, alreadySet);

    if (result.matchedIds.length > 0) {
      st.extra.userRecallLog.push({ text: trimmed, matched: true });

      if (st.mode === 'mode1') {
        const subSet = new Set(st.subMasteryMap[card.id] || []);
        result.matchedIds.forEach(id => {
          st.extra.unlockedUnits.add(id);
          subSet.add(id);
        });
        st.subMasteryMap[card.id] = Array.from(subSet).sort((a, b) => a - b);
        StorageAdapter.setJSON(STORAGE_KEYS.modA.SUBMASTERY, st.subMasteryMap);

        const total = slots.length;
        if (st.extra.unlockedUnits.size >= total) {
          st.extra.revealed = true;
          st.extra.lastFeedback = null;
          showToast('מעולה! שלפת את כל הסעיפים לבד ✓');
        } else {
          const count = result.matchedIds.length;
          st.extra.lastFeedback = {
            type: 'matched',
            text: count === 1 ? 'בול! נפתח סעיף חדש וסומן ✓' : `בול! נפתחו ${count} סעיפים חדשים וסומנו ✓`
          };
        }
      } else if (st.mode === 'mode2') {
        result.matchedIds.forEach(id => st.extra.recalledTools.add(id));
        const total = slots.length;
        if (st.extra.recalledTools.size >= total) {
          st.extra.revealed = true;
          st.extra.lastFeedback = null;
          showToast('אלוף! שלפת את כל הכלים לבד ✓');
        } else {
          const count = result.matchedIds.length;
          st.extra.lastFeedback = {
            type: 'matched',
            text: count === 1 ? 'בול! נפתח כלי חדש וסומן ✓' : `בול! נפתחו ${count} כלים חדשים וסומנו ✓`
          };
        }
      } else {
        st.extra.unlockedCounterexample = true;
        st.extra.revealed = true;
        st.extra.lastFeedback = null;
        showToast('בול! זיהית את הדוגמה הנגדית לבד ✓');
      }
    } else if (result.alreadyMatchedIds.length > 0) {
      st.extra.lastFeedback = {
        type: 'already',
        text: 'כבר פתחת את זה! נסה לשלוף עוד פריט או לחץ "הצג תשובה".'
      };
    } else {
      st.extra.userRecallLog.push({ text: trimmed, matched: false });
      st.extra.lastFeedback = {
        type: 'unmatched',
        text: 'הניסוח לא זוהה אוטומטית במילות המפתח — שמרנו מה שכתבת:'
      };
    }

    window.DeckEngine.renderCard();
    if (!st.extra.revealed) {
      const inp = document.getElementById('recallInput');
      if (inp) inp.focus();
    }
  }

  const ModuleA = {
    id: 'modA',
    title: 'תרגול משפטים וכלים — חדו״א 1ת',
    subtitle: 'שליפה אקטיבית של משפטים, תנאי סף וארגז כלים',
    indexBtnLabel: 'כל הכרטיסיות',
    indexModalTitle: 'כל הכרטיסיות — משפטים וכלים',
    searchPlaceholder: 'חפש משפט, הגדרה, נושא או דוגמה (למשל: ברנולי, קושי, e)...',
    blindLabel: 'מצב עיוור (ללא נושא)',
    progressNoun: 'שליטה',
    itemUnit: 'כרטיסיות',
    itemSingular: 'כרטיסייה',
    badgeMastered: 'שולט',
    badgeReview: 'לחיזוק',
    showBankButton: false,
    storageKeys: STORAGE_KEYS.modA,

    modes: {
      mode1: { label: 'שליפת משפטים והגדרות' },
      mode2: { label: 'ארגז הכלים לפי מטרה' },
      mode3: { label: 'דוגמאות נגד קטלניות' }
    },

    statusLabels: {
      all: 'הכל',
      unmastered: 'טרם נשלט',
      review: 'לחיזוק',
      mastered: 'שולט',
      focus: 'למיקוד'
    },

    ratingLabels: {
      review: 'לחיזוק',
      reviewShort: 'לחיזוק',
      mastered: 'שולט',
      masteredShort: 'שולט'
    },

    ratingToast: {
      mastered: 'סומן כשולט',
      review: 'סומן לחיזוק'
    },

    getSourceCards(mode) {
      const d = getData();
      if (mode === 'mode1') return d.MODE1_CARDS;
      if (mode === 'mode2') return d.MODE2_CARDS;
      return d.MODE3_CARDS || [];
    },

    getTopics(mode) {
      const d = getData();
      if (mode === 'mode3') {
        const present = new Set((d.MODE3_CARDS || []).map(c => c.topic));
        return d.TOPICS.filter(t => present.has(t));
      }
      return d.TOPICS;
    },

    createExtraState() {
      return {
        revealed: false,
        hintLevel: 0,
        recalledTools: new Set(),
        unlockedUnits: new Set(),
        unlockedCounterexample: false,
        userRecallLog: [],
        lastFeedback: null,
        dualSides: {}
      };
    },

    resetCardState(st) {
      st.extra.revealed = false;
      st.extra.hintLevel = 0;
      st.extra.recalledTools = new Set();
      st.extra.unlockedUnits = new Set();
      st.extra.unlockedCounterexample = false;
      st.extra.userRecallLog = [];
      st.extra.lastFeedback = null;
      st.extra.dualSides = {};
    },

    isRevealed(card, st) {
      return st.extra.revealed;
    },

    forceReveal(st) {
      st.extra.revealed = true;
    },

    canRate(card, st) {
      return st.extra.revealed;
    },

    getRatingButtonClasses(card, st) {
      if (st.mode === 'mode2' && st.extra.revealed) {
        const total = card.tools.length;
        const count = st.extra.recalledTools.size;
        return {
          masteredExtra: count === total ? 'recommended' : '',
          reviewExtra: count > 0 && count < total ? 'recommended' : ''
        };
      }
      if (st.mode === 'mode1' && st.extra.revealed) {
        const total = getCheckableUnits(card).length;
        if (total > 1) {
          const validSet = new Set((st.subMasteryMap[card.id] || []).filter(i => i >= 0 && i < total));
          const count = validSet.size;
          return {
            masteredExtra: count === total ? 'recommended' : '',
            reviewExtra: count > 0 && count < total ? 'recommended' : ''
          };
        }
      }
      if (st.mode === 'mode3' && st.extra.revealed && st.extra.unlockedCounterexample) {
        return { masteredExtra: 'recommended', reviewExtra: '' };
      }
      return {};
    },

    onAfterRate(card, status, st) {
      if (status === 'mastered' && st.mode === 'mode1') {
        const units = getCheckableUnits(card);
        if (units.length > 1) {
          st.subMasteryMap[card.id] = units.map(u => u.unitIdx);
        }
      }
    },

    getEmptyStateInfo(st) {
      if (st.statusFilter === 'focus') {
        return {
          title: 'אין עדיין כרטיסיות מסומנות למיקוד',
          desc: 'לחץ על "למיקוד" בראש כל כרטיסייה שתרצה לחזור אליה לפני הבוחן, והיא תופיע כאן.'
        };
      }
      if (st.statusFilter === 'review') {
        return {
          title: 'אין כרטיסיות המסומנות "לחיזוק"',
          desc: 'כרטיסיות שתסמן כ"לחיזוק" במהלך התרגול ייאספו כאן לסבב חיזוק מהיר.'
        };
      }
      if (st.statusFilter === 'unmastered') {
        return {
          title: 'כל הכבוד! שולט בכל הכרטיסיות כאן',
          desc: 'סימנת "שולט" על כל הכרטיסיות בסינון זה. אפשר לעבור לכל הכרטיסיות או למצב השני.'
        };
      }
      if (st.statusFilter === 'mastered') {
        return {
          title: 'עדיין לא סומנו כרטיסיות כשולט',
          desc: 'תרגל כרטיסייה ולחץ "שולט" כדי לצבור התקדמות.'
        };
      }
      return {
        title: 'אין כרטיסיות בסינון הנוכחי',
        desc: 'נסה לשנות את סינון הנושא או הסטטוס כדי להמשיך לתרגל.'
      };
    },

    renderBody(card, st) {
      let promptKicker;
      let promptTitle;
      let promptSub = '';

      if (st.mode === 'mode1') {
        promptKicker = 'נסח בראש (או הקלד למטה) את המשפט / ההגדרה ואת תנאי הסף:';
        promptTitle = card.title;
      } else if (st.mode === 'mode2') {
        promptKicker = 'שליפה הפוכה — שלוף מהזיכרון את כל הכלים והמשפטים שמשיגים מטרה זו:';
        promptTitle = card.goalTitle;
        promptSub = `<div class="prompt-sub">${card.goalHint}</div>`;
      } else {
        promptKicker = 'שליפת דוגמה נגדית — שלוף את הסדרה או הקבוצה שמפילה את הטענות הבאות:';
        promptTitle = 'איזו דוגמה נגדית קטלנית מפריכה את הטענות הבאות?';
        const claimsList = card.refutations
          ? card.refutations.map(r => r.claim)
          : (card.claims || []);
        promptSub = `
          <ol class="ce-claims-list">
            ${claimsList.map(cl => `<li>${cl}</li>`).join('')}
          </ol>
        `;
      }

      let hintHTML = '';
      let hintBtnDisabled = false;
      let hintBtnLabel = 'רמז';

      if (!st.extra.revealed && st.extra.hintLevel > 0) {
        if (st.mode === 'mode1') {
          hintHTML = `
            <div class="hint-box">
              <div class="hint-label">רמז — מתי שולפים?</div>
              <div>${card.trigger}</div>
            </div>
          `;
          hintBtnDisabled = true;
          hintBtnLabel = 'רמז הוצג';
        } else if (st.mode === 'mode2') {
          const maxHints = Math.min(st.extra.hintLevel, card.tools.length);
          const peekedNames = card.tools.slice(0, maxHints).map((t, i) => `${i + 1}. ${t.name}`).join('<br>');
          hintHTML = `
            <div class="hint-box">
              <div class="hint-label">רמז (${maxHints} מתוך ${card.tools.length} כלים):</div>
              <div>${peekedNames}</div>
            </div>
          `;
          hintBtnDisabled = maxHints >= card.tools.length;
          hintBtnLabel = hintBtnDisabled ? 'כל הרמזים הוצגו' : `עוד רמז (${maxHints}/${card.tools.length})`;
        } else {
          hintHTML = `
            <div class="hint-box">
              <div class="hint-label">רמז — סוג הדוגמה הנגדית:</div>
              <div>${card.title}</div>
            </div>
          `;
          hintBtnDisabled = true;
          hintBtnLabel = 'רמז הוצג';
        }
      }

      const recallPanelHTML = renderRecallPanel(card, st);

      let answerHTML = '';
      const mode1Units = st.mode === 'mode1' ? getCheckableUnits(card) : [];
      const mode1Multi = st.mode === 'mode1' && mode1Units.length > 1;
      const totalSubs = mode1Units.length;
      const cardSubSet = new Set((st.subMasteryMap[card.id] || []).filter(i => i >= 0 && i < totalSubs));

      if (st.extra.revealed) {
        const selfCheckNotesHTML = renderUserNotesStrip(st);

        if (st.mode === 'mode1') {
          let runningUnitIdx = 0;
          const itemsHTML = (card.items || []).map((item, itemIdx) => {
            if (item.dual) {
              const rIdx = runningUnitIdx++;
              const lIdx = runningUnitIdx++;
              const rChecked = cardSubSet.has(rIdx);
              const lChecked = cardSubSet.has(lIdx);
              const activeSide = (st.extra.dualSides && st.extra.dualSides[itemIdx]) || 'right';
              const activeData = activeSide === 'left' ? item.left : item.right;
              const otherData = activeSide === 'left' ? item.right : item.left;
              const bothChecked = rChecked && lChecked;

              return `
                <div class="stmt-row stmt-dual-card ${bothChecked ? 'checked' : ''}" data-dual-item="${itemIdx}">
                  <div class="stmt-dual-bar">
                    <button type="button" class="dual-flip-btn" data-flip-item="${itemIdx}" title="החלף בין שתי הגרסאות">
                      <span class="dual-flip-icon" aria-hidden="true">${window.CalcIcons.svg('arrowLeftRight', { size: 13 })}</span>
                      <span>החלף ל: ${otherData.label}</span>
                    </button>
                    <div class="dual-checks-group" role="group" aria-label="סימון שליטה בשתי הגרסאות">
                      <button type="button" class="dual-check-pill ${rChecked ? 'checked' : ''}" data-sub-idx="${rIdx}" role="checkbox" aria-checked="${rChecked}">
                        <span class="stmt-check" aria-hidden="true">${rChecked ? window.CalcIcons.svg('check', { size: 12 }) : ''}</span>
                        <span class="dual-check-label">${item.right.label}</span>
                      </button>
                      <button type="button" class="dual-check-pill ${lChecked ? 'checked' : ''}" data-sub-idx="${lIdx}" role="checkbox" aria-checked="${lChecked}">
                        <span class="stmt-check" aria-hidden="true">${lChecked ? window.CalcIcons.svg('check', { size: 12 }) : ''}</span>
                        <span class="dual-check-label">${item.left.label}</span>
                      </button>
                    </div>
                  </div>
                  <div class="stmt-row-body dual-active-body">${renderUnitInner(activeData)}</div>
                </div>
              `;
            }

            const idx = runningUnitIdx++;
            const innerBody = renderUnitInner(item);
            if (mode1Multi) {
              const checked = cardSubSet.has(idx);
              return `
                <div class="stmt-row selectable ${checked ? 'checked' : ''}" data-sub-idx="${idx}" role="checkbox" aria-checked="${checked}" tabindex="0">
                  <span class="stmt-check" aria-hidden="true">${checked ? window.CalcIcons.svg('check', { size: 13 }) : ''}</span>
                  <div class="stmt-row-body">${innerBody}</div>
                </div>
              `;
            }
            return `<div class="stmt-row">${innerBody}</div>`;
          }).join('');

          const masteredSubs = cardSubSet.size;
          const allSubsMastered = mode1Multi && masteredSubs === totalSubs;

          const subMasteryHeaderHTML = mode1Multi
            ? `
              <div class="submastery-bar">
                <div class="recall-header-left">
                  <div class="answer-section-label">סמן סעיפים שאתה שולט בהם (כל גרסה בנפרד):</div>
                  <span class="recall-counter ${allSubsMastered ? 'all-recalled' : ''}" id="subMasteryCounter">
                    ${masteredSubs} מתוך ${totalSubs} סעיפים
                  </span>
                </div>
                <button type="button" class="check-all-btn" id="checkAllSubBtn">
                  ${allSubsMastered ? 'נקה סימון' : 'שולט בהכל'}
                </button>
              </div>
            `
            : `<div class="answer-section-label">ניסוח מדויק</div>`;

          const noteRows = [];
          if (card.openReq) {
            noteRows.push(`<div class="note-row"><span class="note-tag tag-open">תנאי סף</span><span class="note-text">${card.openReq}</span></div>`);
          }
          if (card.trap) {
            noteRows.push(`<div class="note-row"><span class="note-tag tag-trap">מלכודת</span><span class="note-text">${card.trap}</span></div>`);
          }
          if (card.trigger) {
            noteRows.push(`<div class="note-row"><span class="note-tag tag-trigger">מתי שולפים</span><span class="note-text">${card.trigger}</span></div>`);
          }

          answerHTML = `
            <div class="answer-sheet">
              ${selfCheckNotesHTML}
              <div>
                ${subMasteryHeaderHTML}
                <div class="formula-box">
                  ${card.lead ? `<div class="stmt-lead">${card.lead}</div>` : ''}
                  <div class="stmt-list">${itemsHTML}</div>
                </div>
              </div>
              ${noteRows.length ? `<div class="notes-card">${noteRows.join('')}</div>` : ''}
            </div>
          `;
        } else if (st.mode === 'mode2') {
          const totalTools = card.tools.length;
          const recalledCount = st.extra.recalledTools.size;
          const allRecalled = recalledCount === totalTools;

          const toolsHTML = card.tools.map((tool, idx) => {
            const checked = st.extra.recalledTools.has(idx);
            return `
              <button type="button" class="tool-row ${checked ? 'checked' : ''}" data-tool-idx="${idx}" aria-pressed="${checked}">
                <span class="tool-checkbox" aria-hidden="true">${checked ? window.CalcIcons.svg('check', { size: 13 }) : ''}</span>
                <div class="tool-content">
                  <div class="tool-name">${tool.name}</div>
                  <div class="tool-formula">${tool.formula}</div>
                  <div class="tool-when">${tool.when}</div>
                </div>
              </button>
            `;
          }).join('');

          answerHTML = `
            <div class="answer-sheet">
              ${selfCheckNotesHTML}
              <div class="recall-header">
                <div class="recall-header-left">
                  <div class="answer-section-label">סמן כל כלי שזכרת לבד:</div>
                  <span class="recall-counter ${allRecalled ? 'all-recalled' : ''}" id="recallCounter">
                    שלפת ${recalledCount} מתוך ${totalTools} כלים
                  </span>
                </div>
                <button type="button" class="check-all-btn" id="checkAllToolsBtn">
                  ${allRecalled ? 'נקה סימון' : 'זכרתי הכל'}
                </button>
              </div>
              <div class="tools-list">${toolsHTML}</div>
              <div class="notes-card">
                <div class="note-row">
                  <span class="note-tag tag-trap">שים לב בבוחן</span>
                  <span class="note-text">${card.pitfall}</span>
                </div>
              </div>
            </div>
          `;
        } else {
          const formulasHTML = (card.formulas || []).map(f => {
            if (typeof f === 'string') return `<div class="bank-formula-box">${f}</div>`;
            return `
              <div class="bank-formula-box has-label">
                ${f.label ? `<span class="bank-formula-label">${f.label}</span>` : ''}
                <span class="bank-formula-expr">${f.expr}</span>
              </div>
            `;
          }).join('');

          const refutationsHTML = card.refutations
            ? `
              <div class="ce-refutations-list">
                ${card.refutations.map((r, i) => `
                  <div class="ce-refutation-item">
                    <div class="ce-ref-claim"><span class="ce-ref-num">${i + 1}</span><span>${r.claim}</span></div>
                    <div class="ce-ref-example"><span class="ce-ref-tag">דוגמה</span><span>${r.example}</span></div>
                    <div class="ce-ref-why"><span class="ce-ref-tag is-why">למה נופל</span><span>${r.why}</span></div>
                  </div>
                `).join('')}
              </div>
            `
            : `
              <ul class="bank-kills-list">
                ${(card.kills || []).map(k => `<li>${k}</li>`).join('')}
              </ul>
            `;

          const unlockedBannerHTML = st.extra.unlockedCounterexample
            ? `<div class="recall-ce-win">בול! שלפת את הדוגמה הנגדית לבד ✓</div>`
            : '';

          answerHTML = `
            <div class="answer-sheet">
              ${unlockedBannerHTML}
              ${selfCheckNotesHTML}
              <div>
                <div class="answer-section-label">הדוגמה הנגדית הקטלנית — ${card.title}</div>
                <div class="bank-formulas">${formulasHTML}</div>
              </div>
              <div class="notes-card">
                <div class="bank-kills-label">איך כל טענה נופלת בבוחן (1 ל-1):</div>
                ${refutationsHTML}
              </div>
            </div>
          `;
        }
      }

      const revealBtnHTML = !st.extra.revealed
        ? `
          <div class="reveal-wrap">
            <button type="button" class="reveal-btn" id="revealBtn">הצג תשובה</button>
            <button type="button" class="hint-btn" id="hintBtn" ${hintBtnDisabled ? 'disabled' : ''}>${hintBtnLabel}</button>
          </div>
        `
        : '';

      return `
        <div class="card-prompt">
          <div class="prompt-kicker">${promptKicker}</div>
          <h2 class="prompt-title">${promptTitle}</h2>
          ${promptSub}
          ${hintHTML}
        </div>
        ${recallPanelHTML}
        ${revealBtnHTML}
        ${answerHTML}
      `;
    },

    bindBodyEvents(stage, card, st) {
      const revealBtn = stage.querySelector('#revealBtn');
      if (revealBtn) {
        revealBtn.addEventListener('click', () => {
          st.extra.revealed = true;
          window.DeckEngine.renderCard();
        });
      }

      const hintBtn = stage.querySelector('#hintBtn');
      if (hintBtn) {
        hintBtn.addEventListener('click', () => {
          st.extra.hintLevel++;
          window.DeckEngine.renderCard();
        });
      }

      // Progressive local recall form
      const recallForm = stage.querySelector('#recallForm');
      const recallInput = stage.querySelector('#recallInput');
      if (recallForm && recallInput) {
        recallForm.addEventListener('submit', e => {
          e.preventDefault();
          handleRecallSubmit(recallInput.value, card, st);
        });
      }

      const selfCheckRevealBtn = stage.querySelector('#recallRevealSelfCheckBtn');
      if (selfCheckRevealBtn) {
        selfCheckRevealBtn.addEventListener('click', () => {
          st.extra.revealed = true;
          window.DeckEngine.renderCard();
        });
      }

      const mode1Units = st.mode === 'mode1' ? getCheckableUnits(card) : [];
      const mode1Multi = st.mode === 'mode1' && mode1Units.length > 1;
      if (mode1Multi && st.extra.revealed) {
        const total = mode1Units.length;
        const updateSubUI = () => {
          const valid = (st.subMasteryMap[card.id] || []).filter(i => i >= 0 && i < total);
          const count = valid.length;
          const allDone = count === total;
          const counter = document.getElementById('subMasteryCounter');
          if (counter) {
            counter.textContent = `${count} מתוך ${total} סעיפים`;
            counter.classList.toggle('all-recalled', allDone);
          }
          const checkAllBtn = document.getElementById('checkAllSubBtn');
          if (checkAllBtn) checkAllBtn.textContent = allDone ? 'נקה סימון' : 'שולט בהכל';
          const rMas = document.getElementById('rateMasteredBtn');
          const rRev = document.getElementById('rateReviewBtn');
          if (rMas) rMas.classList.toggle('recommended', allDone);
          if (rRev) rRev.classList.toggle('recommended', count > 0 && !allDone);
          window.DeckEngine.renderMobileStickyBar();
        };

        const toggleSub = (el) => {
          const idx = Number(el.getAttribute('data-sub-idx'));
          const set = new Set((st.subMasteryMap[card.id] || []).filter(i => i >= 0 && i < total));
          if (set.has(idx)) set.delete(idx);
          else set.add(idx);
          st.subMasteryMap[card.id] = Array.from(set).sort((a, b) => a - b);
          StorageAdapter.setJSON(STORAGE_KEYS.modA.SUBMASTERY, st.subMasteryMap);
          const checked = set.has(idx);
          el.classList.toggle('checked', checked);
          el.setAttribute('aria-checked', String(checked));
          const chk = el.querySelector('.stmt-check');
          if (chk) chk.innerHTML = checked ? window.CalcIcons.svg('check', { size: 12 }) : '';

          // If inside a dual card, update its outer .stmt-dual-card.checked state when both halves are checked
          const dualCard = el.closest('.stmt-dual-card');
          if (dualCard) {
            const pills = dualCard.querySelectorAll('.dual-check-pill');
            const allPillsChecked = pills.length > 0 && Array.from(pills).every(p => p.classList.contains('checked'));
            dualCard.classList.toggle('checked', allPillsChecked);
          }

          updateSubUI();
        };

        stage.querySelectorAll('.stmt-row.selectable[data-sub-idx], .dual-check-pill[data-sub-idx]').forEach(el => {
          el.addEventListener('click', () => {
            // Avoid toggling checkbox if the user is highlighting text to ask AI
            const sel = window.getSelection ? window.getSelection().toString().trim() : '';
            if (sel.length >= 2) return;
            toggleSub(el);
          });
          if (el.classList.contains('stmt-row')) {
            el.addEventListener('keydown', e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleSub(el);
              }
            });
          }
        });

        stage.querySelectorAll('.dual-flip-btn[data-flip-item]').forEach(btn => {
          btn.addEventListener('click', () => {
            const itemIdx = Number(btn.getAttribute('data-flip-item'));
            const item = card.items && card.items[itemIdx];
            if (!item || !item.dual) return;
            st.extra.dualSides = st.extra.dualSides || {};
            const cur = st.extra.dualSides[itemIdx] || 'right';
            const next = cur === 'right' ? 'left' : 'right';
            st.extra.dualSides[itemIdx] = next;

            const dualCard = btn.closest('.stmt-dual-card');
            if (dualCard) {
              const activeData = next === 'left' ? item.left : item.right;
              const otherData = next === 'left' ? item.right : item.left;
              const bodyEl = dualCard.querySelector('.dual-active-body');
              if (bodyEl) {
                bodyEl.innerHTML = renderUnitInner(activeData);
                window.CalcUtils.renderKaTeX(bodyEl);
              }
              btn.innerHTML = `<span class="dual-flip-icon" aria-hidden="true">${window.CalcIcons.svg('arrowLeftRight', { size: 13 })}</span><span>החלף ל: ${otherData.label}</span>`;
              window.CalcUtils.renderKaTeX(btn);
            }
          });
        });

        const checkAllSubBtn = stage.querySelector('#checkAllSubBtn');
        if (checkAllSubBtn) {
          checkAllSubBtn.addEventListener('click', () => {
            const currentArr = (st.subMasteryMap[card.id] || []).filter(i => i >= 0 && i < total);
            const allDone = currentArr.length === total;
            const nextArr = allDone ? [] : mode1Units.map(u => u.unitIdx);
            st.subMasteryMap[card.id] = nextArr;
            StorageAdapter.setJSON(STORAGE_KEYS.modA.SUBMASTERY, st.subMasteryMap);
            const set = new Set(nextArr);
            stage.querySelectorAll('.stmt-row.selectable[data-sub-idx], .dual-check-pill[data-sub-idx]').forEach(el => {
              const idx = Number(el.getAttribute('data-sub-idx'));
              const checked = set.has(idx);
              el.classList.toggle('checked', checked);
              el.setAttribute('aria-checked', String(checked));
              const chk = el.querySelector('.stmt-check');
              if (chk) chk.innerHTML = checked ? window.CalcIcons.svg('check', { size: 12 }) : '';
            });
            stage.querySelectorAll('.stmt-dual-card').forEach(dc => {
              dc.classList.toggle('checked', !allDone);
            });
            updateSubUI();
          });
        }
      }

      if (st.mode === 'mode2' && st.extra.revealed) {
        const updateMode2UI = () => {
          const total = card.tools.length;
          const count = st.extra.recalledTools.size;
          const allDone = count === total;
          const counter = document.getElementById('recallCounter');
          if (counter) {
            counter.textContent = `שלפת ${count} מתוך ${total} כלים`;
            counter.classList.toggle('all-recalled', allDone);
          }
          const checkAllBtn = document.getElementById('checkAllToolsBtn');
          if (checkAllBtn) checkAllBtn.textContent = allDone ? 'נקה סימון' : 'זכרתי הכל';
          const rMas = document.getElementById('rateMasteredBtn');
          const rRev = document.getElementById('rateReviewBtn');
          if (rMas) rMas.classList.toggle('recommended', allDone);
          if (rRev) rRev.classList.toggle('recommended', count > 0 && !allDone);
          window.DeckEngine.renderMobileStickyBar();
        };

        stage.querySelectorAll('.tool-row[data-tool-idx]').forEach(btn => {
          btn.addEventListener('click', () => {
            const sel = window.getSelection ? window.getSelection().toString().trim() : '';
            if (sel.length >= 2) return;
            const idx = Number(btn.getAttribute('data-tool-idx'));
            if (st.extra.recalledTools.has(idx)) {
              st.extra.recalledTools.delete(idx);
              btn.classList.remove('checked');
              btn.setAttribute('aria-pressed', 'false');
              btn.querySelector('.tool-checkbox').innerHTML = '';
            } else {
              st.extra.recalledTools.add(idx);
              btn.classList.add('checked');
              btn.setAttribute('aria-pressed', 'true');
              btn.querySelector('.tool-checkbox').innerHTML = window.CalcIcons.svg('check', { size: 13 });
            }
            updateMode2UI();
          });
        });

        const checkAllBtn = stage.querySelector('#checkAllToolsBtn');
        if (checkAllBtn) {
          checkAllBtn.addEventListener('click', () => {
            const allDone = st.extra.recalledTools.size === card.tools.length;
            st.extra.recalledTools = new Set();
            if (!allDone) card.tools.forEach((_, idx) => st.extra.recalledTools.add(idx));
            stage.querySelectorAll('.tool-row[data-tool-idx]').forEach(btn => {
              const idx = Number(btn.getAttribute('data-tool-idx'));
              const checked = st.extra.recalledTools.has(idx);
              btn.classList.toggle('checked', checked);
              btn.setAttribute('aria-pressed', String(checked));
              btn.querySelector('.tool-checkbox').innerHTML = checked ? window.CalcIcons.svg('check', { size: 13 }) : '';
            });
            updateMode2UI();
          });
        }
      }
    },

    renderMobilePrimaryAction(card, st) {
      const totalTools = card.tools ? card.tools.length : 1;
      const hintDisabled = st.extra.hintLevel > 0 && (
        st.mode !== 'mode2' || st.extra.hintLevel >= totalTools
      );
      let hintLabel = 'רמז';
      if (hintDisabled) {
        hintLabel = 'רמז הוצג';
      } else if (st.mode === 'mode2' && st.extra.hintLevel > 0) {
        hintLabel = `עוד רמז (${st.extra.hintLevel}/${totalTools})`;
      }
      return `
        <button type="button" class="reveal-btn" id="mobRevealBtn">הצג תשובה</button>
        <button type="button" class="hint-btn" id="mobHintBtn" ${hintDisabled ? 'disabled' : ''}>${hintLabel}</button>
      `;
    },

    bindMobilePrimaryAction(bar, card, st) {
      const r = bar.querySelector('#mobRevealBtn');
      const h = bar.querySelector('#mobHintBtn');
      if (r) r.addEventListener('click', () => { st.extra.revealed = true; window.DeckEngine.renderCard(); });
      if (h) h.addEventListener('click', () => { st.extra.hintLevel++; window.DeckEngine.renderCard(); });
    },

    handleKeyDown(e, card, st) {
      if (e.code === 'Space' && !st.extra.revealed) {
        e.preventDefault();
        st.extra.revealed = true;
        window.DeckEngine.renderCard();
        return true;
      }
      if ((e.key === 'h' || e.key === 'H' || e.key === 'י') && !st.extra.revealed) {
        e.preventDefault();
        const maxHints = st.mode === 'mode2' ? (card.tools ? card.tools.length : 1) : 1;
        if (st.extra.hintLevel < maxHints) {
          st.extra.hintLevel++;
          window.DeckEngine.renderCard();
        }
        return true;
      }
      return false;
    },

    getIndexTitle(card) {
      return card.title || card.goalTitle || '';
    },

    getIndexMeta(card) {
      return card.topic || '';
    },

    getSearchText(card) {
      const itemsText = getCheckableUnits(card)
        .map(u => `${u.data.label || ''} ${u.data.text || ''} ${u.data.note || ''}`)
        .join(' ');
      const toolsText = (card.tools || []).map(t => `${t.name || ''} ${t.when || ''}`).join(' ');
      const ceText = [
        ...(card.claims || []),
        ...(card.formulas || []).map(f => typeof f === 'string' ? f : `${f.expr} ${f.label || ''}`),
        ...(card.refutations || []).map(r => `${r.claim} ${r.example} ${r.why}`),
        ...(card.kills || [])
      ].join(' ');
      return `${card.title || ''} ${card.goalTitle || ''} ${card.topic || ''} ${card.trigger || ''} ${card.trap || ''} ${itemsText} ${toolsText} ${ceText}`;
    }
  };

  window.CalcModules = window.CalcModules || {};
  window.CalcModules.modA = ModuleA;
})();
