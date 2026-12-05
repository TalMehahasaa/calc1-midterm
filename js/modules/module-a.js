// =========================================================================
// Module A Descriptor: Theorems & Definitions (36) + Toolbox by Goal (12) + Killer Counterexamples (8)
// =========================================================================
(function () {
  'use strict';

  const { STORAGE_KEYS, StorageAdapter } = window.CalcStorage;

  function getData() {
    return window.CalcData.modA;
  }

  const ModuleA = {
    id: 'modA',
    title: 'תרגול משפטים וכלים — חדו״א 1ת',
    subtitle: 'שליפה אקטיבית של משפטים, תנאי סף וארגז כלים',
    indexBtnLabel: 'כל הכרטיסיות',
    indexModalTitle: 'כל הכרטיסיות — משפטים וכלים',
    searchPlaceholder: 'חפש משפט, הגדרה, נושא או דוגמה (למשל: ברנולי, קושי, e)...',
    blindLabel: 'מיקס עיוור (ללא נושא)',
    progressNoun: 'שליטה',
    itemUnit: 'כרטיסיות',
    itemSingular: 'כרטיסייה',
    badgeMastered: 'שולט ✓',
    badgeReview: 'לחזור שוב',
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
      review: 'לחזור שוב',
      mastered: 'שולט ✓',
      focus: '★ למיקוד'
    },

    ratingLabels: {
      review: 'לחזור שוב',
      reviewShort: 'לחזור שוב',
      mastered: 'שולט ✓',
      masteredShort: 'שולט ✓'
    },

    ratingToast: {
      mastered: 'סומן כשולט ✓',
      review: 'סומן ל"לחזור שוב"'
    },

    kbdHintHtml: `
      קיצורי מקלדת:
      <span class="kbd-key">רווח</span> הצג תשובה
      <span class="kbd-key">H</span> רמז
      <span class="kbd-key">1</span> לחזור שוב
      <span class="kbd-key">2</span> שולט
      <span class="kbd-key">F</span> ★ מיקוד
      <span class="kbd-key">חיצים</span> ניווט
      <span class="kbd-key">/</span> כל הכרטיסיות
    `,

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
        recalledTools: new Set()
      };
    },

    resetCardState(st) {
      st.extra.revealed = false;
      st.extra.hintLevel = 0;
      st.extra.recalledTools = new Set();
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
      if (st.mode === 'mode1' && st.extra.revealed && (card.items || []).length > 1) {
        const total = card.items.length;
        const count = (st.subMasteryMap[card.id] || []).length;
        return {
          masteredExtra: count === total ? 'recommended' : '',
          reviewExtra: count > 0 && count < total ? 'recommended' : ''
        };
      }
      return {};
    },

    onAfterRate(card, status, st) {
      if (status === 'mastered' && st.mode === 'mode1' && (card.items || []).length > 1) {
        st.subMasteryMap[card.id] = card.items.map((_, i) => i);
      }
    },

    getEmptyStateInfo(st) {
      if (st.statusFilter === 'focus') {
        return {
          title: 'אין עדיין כרטיסיות מסומנות למיקוד',
          desc: 'לחץ על "☆ למיקוד" בראש כל כרטיסייה שתרצה לחזור אליה לפני הבוחן, והיא תופיע כאן.'
        };
      }
      if (st.statusFilter === 'review') {
        return {
          title: 'אין כרטיסיות המסומנות "לחזור שוב"',
          desc: 'כרטיסיות שתסמן כ"לחזור שוב" במהלך התרגול ייאספו כאן לסבב חיזוק מהיר.'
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
        promptKicker = 'נסח בראש (או על דף) את המשפט / ההגדרה ואת תנאי הסף:';
        promptTitle = card.title;
      } else if (st.mode === 'mode2') {
        promptKicker = 'שליפה הפוכה — שלוף מהזיכרון את כל הכלים והמשפטים שמשיגים מטרה זו:';
        promptTitle = card.goalTitle;
        promptSub = `<div class="prompt-sub">${card.goalHint}</div>`;
      } else {
        promptKicker = 'שליפת דוגמה נגדית — שלוף את הסדרה או הקבוצה שמפילה את הטענות הבאות:';
        promptTitle = 'איזו דוגמה נגדית קטלנית מפריכה את הטענות הבאות?';
        promptSub = `
          <ul class="ce-claims-list">
            ${(card.claims || []).map(cl => `<li>${cl}</li>`).join('')}
          </ul>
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

      let answerHTML = '';
      const mode1Multi = st.mode === 'mode1' && (card.items || []).length > 1;
      const cardSubSet = new Set(st.subMasteryMap[card.id] || []);

      if (st.extra.revealed) {
        if (st.mode === 'mode1') {
          const itemsHTML = (card.items || []).map((item, idx) => {
            const eqHTML = item.eq
              ? `<div class="stmt-eq" dir="ltr">$$${item.eq}$$</div>`
              : '';
            const noteHTML = item.note ? `<div class="stmt-note">${item.note}</div>` : '';

            const innerBody = `
              ${item.label ? `<span class="stmt-label">${item.label}</span>` : ''}
              ${eqHTML}
              ${noteHTML}
            `;

            if (mode1Multi) {
              const checked = cardSubSet.has(idx);
              return `
                <div class="stmt-row selectable ${checked ? 'checked' : ''}" data-sub-idx="${idx}" role="checkbox" aria-checked="${checked}" tabindex="0">
                  <span class="stmt-check" aria-hidden="true">${checked ? '✓' : ''}</span>
                  <div class="stmt-row-body">${innerBody}</div>
                </div>
              `;
            }
            return `<div class="stmt-row">${innerBody}</div>`;
          }).join('');

          const totalSubs = (card.items || []).length;
          const masteredSubs = cardSubSet.size;
          const allSubsMastered = mode1Multi && masteredSubs === totalSubs;

          const subMasteryHeaderHTML = mode1Multi
            ? `
              <div class="submastery-bar">
                <div class="recall-header-left">
                  <div class="answer-section-label" style="margin:0;">סמן סעיפים שאתה שולט בהם:</div>
                  <span class="recall-counter ${allSubsMastered ? 'all-recalled' : ''}" id="subMasteryCounter">
                    ${masteredSubs} מתוך ${totalSubs} סעיפים
                  </span>
                </div>
                <button type="button" class="check-all-btn" id="checkAllSubBtn">
                  ${allSubsMastered ? 'נקה סימון' : 'שולט בהכל ✓'}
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
                <span class="tool-checkbox" aria-hidden="true">${checked ? '✓' : ''}</span>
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
              <div class="recall-header">
                <div class="recall-header-left">
                  <div class="answer-section-label" style="margin:0;">סמן כל כלי שזכרת לבד:</div>
                  <span class="recall-counter ${allRecalled ? 'all-recalled' : ''}" id="recallCounter">
                    שלפת ${recalledCount} מתוך ${totalTools} כלים
                  </span>
                </div>
                <button type="button" class="check-all-btn" id="checkAllToolsBtn">
                  ${allRecalled ? 'נקה סימון' : 'זכרתי הכל ✓'}
                </button>
              </div>
              <div class="tools-list">${toolsHTML}</div>
              <div class="trap-box">
                <div class="trap-title">שים לב בבוחן</div>
                <div>${card.pitfall}</div>
              </div>
            </div>
          `;
        } else {
          answerHTML = `
            <div class="answer-sheet">
              <div>
                <div class="answer-section-label">הדוגמה הנגדית הקטלנית — ${card.title}</div>
                <div class="bank-formulas">
                  ${(card.formulas || []).map(f => `<div class="bank-formula-box">${f}</div>`).join('')}
                </div>
              </div>
              <div class="notes-card">
                <div class="bank-kills-label" style="margin-top:0;">כל מה שהיא מפילה בבוחן:</div>
                <ul class="bank-kills-list">
                  ${(card.kills || []).map(k => `<li>${k}</li>`).join('')}
                </ul>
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
        ${revealBtnHTML}
        ${answerHTML}
      `;
    },

    bindBodyEvents(stage, card, st) {
      const revealBtn = document.getElementById('revealBtn');
      if (revealBtn) {
        revealBtn.addEventListener('click', () => {
          st.extra.revealed = true;
          window.DeckEngine.renderCard();
        });
      }

      const hintBtn = document.getElementById('hintBtn');
      if (hintBtn) {
        hintBtn.addEventListener('click', () => {
          st.extra.hintLevel++;
          window.DeckEngine.renderCard();
        });
      }

      const mode1Multi = st.mode === 'mode1' && (card.items || []).length > 1;
      if (mode1Multi && st.extra.revealed) {
        const updateSubUI = () => {
          const total = card.items.length;
          const count = (st.subMasteryMap[card.id] || []).length;
          const allDone = count === total;
          const counter = document.getElementById('subMasteryCounter');
          if (counter) {
            counter.textContent = `${count} מתוך ${total} סעיפים`;
            counter.classList.toggle('all-recalled', allDone);
          }
          const checkAllBtn = document.getElementById('checkAllSubBtn');
          if (checkAllBtn) checkAllBtn.textContent = allDone ? 'נקה סימון' : 'שולט בהכל ✓';
          const rMas = document.getElementById('rateMasteredBtn');
          const rRev = document.getElementById('rateReviewBtn');
          if (rMas) rMas.classList.toggle('recommended', allDone);
          if (rRev) rRev.classList.toggle('recommended', count > 0 && !allDone);
          window.DeckEngine.renderMobileStickyBar();
        };

        const toggleSub = (row) => {
          const idx = Number(row.getAttribute('data-sub-idx'));
          const set = new Set(st.subMasteryMap[card.id] || []);
          if (set.has(idx)) set.delete(idx);
          else set.add(idx);
          st.subMasteryMap[card.id] = Array.from(set).sort((a, b) => a - b);
          StorageAdapter.setJSON(STORAGE_KEYS.modA.SUBMASTERY, st.subMasteryMap);
          const checked = set.has(idx);
          row.classList.toggle('checked', checked);
          row.setAttribute('aria-checked', String(checked));
          row.querySelector('.stmt-check').textContent = checked ? '✓' : '';
          updateSubUI();
        };

        stage.querySelectorAll('.stmt-row.selectable').forEach(row => {
          row.addEventListener('click', () => toggleSub(row));
          row.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              toggleSub(row);
            }
          });
        });

        const checkAllSubBtn = document.getElementById('checkAllSubBtn');
        if (checkAllSubBtn) {
          checkAllSubBtn.addEventListener('click', () => {
            const currentArr = st.subMasteryMap[card.id] || [];
            const allDone = currentArr.length === card.items.length;
            const nextArr = allDone ? [] : card.items.map((_, i) => i);
            st.subMasteryMap[card.id] = nextArr;
            StorageAdapter.setJSON(STORAGE_KEYS.modA.SUBMASTERY, st.subMasteryMap);
            const set = new Set(nextArr);
            stage.querySelectorAll('.stmt-row.selectable').forEach(row => {
              const idx = Number(row.getAttribute('data-sub-idx'));
              const checked = set.has(idx);
              row.classList.toggle('checked', checked);
              row.setAttribute('aria-checked', String(checked));
              row.querySelector('.stmt-check').textContent = checked ? '✓' : '';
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
          if (checkAllBtn) checkAllBtn.textContent = allDone ? 'נקה סימון' : 'זכרתי הכל ✓';
          const rMas = document.getElementById('rateMasteredBtn');
          const rRev = document.getElementById('rateReviewBtn');
          if (rMas) rMas.classList.toggle('recommended', allDone);
          if (rRev) rRev.classList.toggle('recommended', count > 0 && !allDone);
          window.DeckEngine.renderMobileStickyBar();
        };

        stage.querySelectorAll('.tool-row').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.getAttribute('data-tool-idx'));
            if (st.extra.recalledTools.has(idx)) {
              st.extra.recalledTools.delete(idx);
              btn.classList.remove('checked');
              btn.setAttribute('aria-pressed', 'false');
              btn.querySelector('.tool-checkbox').textContent = '';
            } else {
              st.extra.recalledTools.add(idx);
              btn.classList.add('checked');
              btn.setAttribute('aria-pressed', 'true');
              btn.querySelector('.tool-checkbox').textContent = '✓';
            }
            updateMode2UI();
          });
        });

        const checkAllBtn = document.getElementById('checkAllToolsBtn');
        if (checkAllBtn) {
          checkAllBtn.addEventListener('click', () => {
            const allDone = st.extra.recalledTools.size === card.tools.length;
            st.extra.recalledTools = new Set();
            if (!allDone) card.tools.forEach((_, idx) => st.extra.recalledTools.add(idx));
            stage.querySelectorAll('.tool-row').forEach(btn => {
              const idx = Number(btn.getAttribute('data-tool-idx'));
              const checked = st.extra.recalledTools.has(idx);
              btn.classList.toggle('checked', checked);
              btn.setAttribute('aria-pressed', String(checked));
              btn.querySelector('.tool-checkbox').textContent = checked ? '✓' : '';
            });
            updateMode2UI();
          });
        }
      }
    },

    renderMobilePrimaryAction(card, st) {
      const hintDisabled = st.extra.hintLevel > 0 && (
        st.mode !== 'mode2' || st.extra.hintLevel >= (card.tools ? card.tools.length : 1)
      );
      const hintLabel = hintDisabled ? 'רמז הוצג' : 'רמז';
      return `
        <button type="button" class="reveal-btn" id="mobRevealBtn" style="flex:1;">הצג תשובה</button>
        <button type="button" class="hint-btn" id="mobHintBtn" style="padding:0 0.75rem;" ${hintDisabled ? 'disabled' : ''}>${hintLabel}</button>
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
        st.extra.hintLevel++;
        window.DeckEngine.renderCard();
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
      const itemsText = (card.items || []).map(i => `${i.label || ''} ${i.note || ''}`).join(' ');
      const toolsText = (card.tools || []).map(t => `${t.name || ''} ${t.when || ''}`).join(' ');
      const ceText = [...(card.claims || []), ...(card.formulas || []), ...(card.kills || [])].join(' ');
      return `${card.title || ''} ${card.goalTitle || ''} ${card.topic || ''} ${card.trigger || ''} ${card.trap || ''} ${itemsText} ${toolsText} ${ceText}`;
    }
  };

  window.CalcModules = window.CalcModules || {};
  window.CalcModules.modA = ModuleA;
})();
