// =========================================================================
// Module C Descriptor: True/Trap (24) + Past-Exam MCQ Simulator (14) + Bank
// =========================================================================
(function () {
  'use strict';

  const { STORAGE_KEYS } = window.CalcStorage;
  const { renderKaTeX } = window.CalcUtils;

  function getData() {
    return window.CalcData.modC;
  }

  function recordWeakness(topic, st) {
    if (!topic) return;
    st.weaknessMap[topic] = (st.weaknessMap[topic] || 0) + 1;
  }

  function handleTrueFalseAnswer(chosenBool, card, st) {
    if (st.extra.answered) return;
    st.extra.answered = true;
    st.extra.chosenValue = chosenBool;
    const ok = chosenBool === card.isTrue;
    if (ok) {
      if (st.masteryMap[card.id] !== 'review') st.masteryMap[card.id] = 'mastered';
    } else {
      st.masteryMap[card.id] = 'review';
      recordWeakness(card.topic, st);
    }
    window.DeckEngine.saveState();
    window.DeckEngine.updateCounters();
    window.DeckEngine.renderCard();
  }

  function handleMcqAnswer(optIdx, card, st) {
    if (st.extra.answered) return;
    st.extra.answered = true;
    st.extra.chosenValue = optIdx;
    const ok = optIdx === card.correctIndex;
    if (ok) {
      if (st.masteryMap[card.id] !== 'review') st.masteryMap[card.id] = 'mastered';
    } else {
      st.masteryMap[card.id] = 'review';
      recordWeakness(card.topic, st);
    }
    window.DeckEngine.saveState();
    window.DeckEngine.updateCounters();
    window.DeckEngine.renderCard();
  }

  function openBankModal() {
    const bank = (window.CalcData && window.CalcData.modA && window.CalcData.modA.MODE3_CARDS)
      || getData().COUNTEREXAMPLE_BANK;
    const list = document.getElementById('bankList');
    list.innerHTML = bank.map(item => {
      const formulasHtml = (item.formulas || []).map(f => {
        if (typeof f === 'string') return `<div class="bank-formula-box">${f}</div>`;
        return `
          <div class="bank-formula-box has-label">
            ${f.label ? `<span class="bank-formula-label">${f.label}</span>` : ''}
            <span class="bank-formula-expr">${f.expr}</span>
          </div>
        `;
      }).join('');

      const refutationsHtml = item.refutations
        ? `
          <div class="ce-refutations-list">
            ${item.refutations.map((r, i) => `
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
            ${(item.kills || []).map(k => `<li>${k}</li>`).join('')}
          </ul>
        `;

      return `
        <div class="bank-card">
          <div class="bank-card-head">
            <span class="bank-num-badge">${item.num}</span>
            <span class="bank-card-title">${item.title}</span>
          </div>
          <div class="bank-formulas">${formulasHtml}</div>
          <div class="bank-kills-label">איך כל טענה נופלת בבוחן?</div>
          ${refutationsHtml}
        </div>
      `;
    }).join('');
    renderKaTeX(list);
    document.getElementById('bankModal').classList.add('open');
  }

  function closeBankModal() {
    document.getElementById('bankModal').classList.remove('open');
  }

  const ModuleC = {
    id: 'modC',
    title: 'שאלות אמריקאיות והפרכות — חדו״א 1ת',
    subtitle: 'הכנה לחלק הסגור (48 נק׳) ממבחני טכניון ות״א + 23 האמריקאיות',
    indexBtnLabel: 'כל השאלות',
    indexModalTitle: 'כל השאלות ומעקב שליטה',
    searchPlaceholder: 'חפש לפי נושא, מבחן או מילות מפתח...',
    blindLabel: 'מצב עיוור (ללא נושא ומקור)',
    examsLabel: 'סנן לפי מבחן / מקור',
    examsShortLabel: 'מקורות',
    progressNoun: 'שליטה',
    itemUnit: 'שאלות',
    itemSingular: 'שאלה',
    badgeMastered: 'שולט ✓',
    badgeReview: 'לחיזוק',
    showBankButton: true,
    storageKeys: STORAGE_KEYS.modC,

    modes: {
      mode1: { label: 'נכון או מלכודת?' },
      mode2: { label: 'סימולטור אמריקאי ממבחני עבר' }
    },

    statusLabels: {
      all: 'הכל',
      unmastered: 'טרם עניתי',
      review: 'לחיזוק',
      mastered: 'שולט ✓',
      focus: '★ למיקוד'
    },

    ratingLabels: {
      review: 'לחיזוק נוסף',
      reviewShort: 'לחיזוק',
      mastered: 'שולט ✓',
      masteredShort: 'שולט ✓'
    },

    ratingToast: {
      mastered: 'סומן כשולט ✓',
      review: 'סומן לחיזוק נוסף'
    },

    kbdHintHtml: `
      קיצורי מקלדת:
      <span class="kbd-key">H</span> רמז
      <span class="kbd-key">1</span> / <span class="kbd-key">2</span> נכון/מלכודת או דירוג
      <span class="kbd-key">F</span> ★ מיקוד
      <span class="kbd-key">חיצים</span> ניווט
      <span class="kbd-key">/</span> כל השאלות
    `,

    getSourceCards(mode) {
      const d = getData();
      return mode === 'mode1' ? d.TF_CARDS : d.MCQ_CARDS;
    },

    getTopics(mode) {
      const cards = this.getSourceCards(mode);
      return Array.from(new Set(cards.map(c => c.topic)));
    },

    getExams(mode) {
      const cards = this.getSourceCards(mode);
      return Array.from(new Set(cards.map(c => c.exam)));
    },

    createExtraState() {
      return {
        answered: false,
        chosenValue: null,
        hintShown: false,
        eliminatedOpts: new Set()
      };
    },

    resetCardState(st) {
      st.extra.answered = false;
      st.extra.chosenValue = null;
      st.extra.hintShown = false;
      st.extra.eliminatedOpts = new Set();
    },

    isRevealed(card, st) {
      return st.extra.answered;
    },

    forceReveal(st) {
      st.extra.answered = true;
    },

    canRate(card, st) {
      return st.extra.answered;
    },

    getEmptyStateInfo(st) {
      if (st.statusFilter === 'focus') {
        return {
          title: 'אין עדיין שאלות מסומנות למיקוד',
          desc: 'לחץ על "☆ למיקוד" בראש כל שאלה שתרצה לחזור אליה לפני הבוחן.'
        };
      }
      if (st.statusFilter === 'review') {
        return {
          title: 'אין שאלות המסומנות "לחיזוק"',
          desc: 'שאלות שתטעה בהן או תסמן לחיזוק ייאספו כאן לסבב תיקון מהיר.'
        };
      }
      if (st.statusFilter === 'unmastered') {
        return {
          title: 'כל הכבוד! שולט בכל השאלות כאן',
          desc: 'ענית נכון ושולט בכל השאלות בסינון זה.'
        };
      }
      return {
        title: 'אין שאלות בסינון הנוכחי',
        desc: 'נסה להחליף לסטטוס "הכל" או לבחור עוד נושאים ומקורות.'
      };
    },

    renderBody(card, st) {
      if (st.mode === 'mode1') {
        let trueCls = 'tf-btn tf-true';
        let falseCls = 'tf-btn tf-false';
        if (st.extra.answered) {
          if (card.isTrue) {
            trueCls += ' chosen-correct';
            falseCls += st.extra.chosenValue === false ? ' chosen-wrong' : ' dimmed';
          } else {
            falseCls += ' chosen-correct';
            trueCls += st.extra.chosenValue === true ? ' chosen-wrong' : ' dimmed';
          }
        }
        const isUserCorrect = st.extra.answered && st.extra.chosenValue === card.isTrue;

        return `
          <div class="card-prompt">
            <div class="prompt-kicker">האם הטענה הבאה נכונה תמיד, או שזו מלכודת (יש דוגמה נגדית)?</div>
            <div class="prompt-body">${card.statement}</div>
          </div>

          <div class="tf-actions">
            <button type="button" class="${trueCls}" id="btnChooseTrue" ${st.extra.answered ? 'disabled' : ''}>
              <span>✓ טענה נכונה</span>
            </button>
            <button type="button" class="${falseCls}" id="btnChooseFalse" ${st.extra.answered ? 'disabled' : ''}>
              <span>✗ מלכודת (לא נכונה)</span>
            </button>
          </div>

          ${!st.extra.answered ? `
            <div class="hint-strip">
              <div class="hint-trigger-row">
                <button type="button" class="hint-pill-btn" id="toggleHintBtn">
                  <span>${st.extra.hintShown ? 'הסתר רמז' : 'צריך כיוון? הצג רמז'}</span>
                </button>
              </div>
              ${st.extra.hintShown ? `
                <div class="hint-box">
                  <div class="hint-label">כיוון לחשיבה:</div>
                  <div>${card.hint}</div>
                </div>
              ` : ''}
            </div>
          ` : `
            <div class="answer-sheet">
              <div class="verdict-banner ${isUserCorrect ? 'good' : 'bad'}">
                <span>${isUserCorrect ? '✓ בול! זיהית נכון' : '✗ נפלת במלכודת — מעולה שזה קרה כאן ולא בבוחן'}</span>
                <span>${card.isTrue ? 'הטענה נכונה' : 'הטענה שגויה (לא נכונה)'}</span>
              </div>

              <div class="explain-block ${card.isTrue ? 'proof-block' : 'counterexample-block'}">
                <div class="explain-title">${card.isTrue ? 'נימוק קצר / משפט מפתח:' : 'דוגמה נגדית מנצחת:'}</div>
                <div class="explain-body">${card.explanation}</div>
              </div>

              <div class="explain-block trap-block">
                <div class="explain-title">מה המלכודת / נקודת המפתח לבוחן?</div>
                <div class="explain-body">${card.trap}</div>
              </div>
            </div>
          `}
        `;
      }

      // Mode 2: MCQ Simulator
      const isUserCorrect = st.extra.answered && st.extra.chosenValue === card.correctIndex;
      const optionsHtml = card.options.map((opt, idx) => {
        let cls = 'mcq-opt-btn';
        if (st.extra.answered) {
          if (idx === card.correctIndex) cls += ' opt-correct';
          else if (idx === st.extra.chosenValue) cls += ' opt-wrong';
        } else if (st.extra.eliminatedOpts.has(idx)) {
          cls += ' eliminated';
        }
        return `
          <div class="mcq-option-row">
            <button type="button" class="${cls}" data-opt-idx="${idx}" ${st.extra.answered ? 'disabled' : ''}>
              <span class="mcq-opt-letter">${opt.letter}</span>
              <span class="mcq-opt-text">${opt.text}</span>
            </button>
            ${!st.extra.answered ? `
              <button type="button" class="elim-btn ${st.extra.eliminatedOpts.has(idx) ? 'active' : ''}" data-elim-idx="${idx}" title="פסול מסיח (אלימינציה)" aria-label="פסול אפשרות ${opt.letter}">${window.CalcIcons.svg('x', { size: 15 })}</button>
            ` : ''}
          </div>
        `;
      }).join('');

      return `
        <div class="card-prompt">
          <div class="prompt-kicker">שאלה אמריקאית אמיתית — לחצו על ✕ בצד כדי לפסול מסיחים</div>
          <div class="prompt-body">${card.prompt}</div>
          ${card.mathBlock ? `<div class="prompt-math-box">${card.mathBlock}</div>` : ''}
          ${card.promptAfter ? `<div class="prompt-body">${card.promptAfter}</div>` : ''}
        </div>

        <div class="mcq-options">${optionsHtml}</div>

        ${!st.extra.answered ? `
          <div class="hint-strip">
            <div class="hint-trigger-row">
              <button type="button" class="hint-pill-btn" id="toggleHintBtn">
                <span>${st.extra.hintShown ? 'הסתר רמז' : 'צריך כיוון? הצג רמז'}</span>
              </button>
            </div>
            ${st.extra.hintShown ? `
              <div class="hint-box">
                <div class="hint-label">כיוון לפתרון:</div>
                <div>${card.hint}</div>
              </div>
            ` : ''}
          </div>
        ` : `
          <div class="answer-sheet">
            <div class="verdict-banner ${isUserCorrect ? 'good' : 'bad'}">
              <span>${isUserCorrect ? '✓ תשובה נכונה!' : `✗ טעית — התשובה הנכונה היא (${card.options[card.correctIndex].letter})`}</span>
              <span>${card.exam} • ${card.examRef}</span>
            </div>

            <div class="explain-block proof-block">
              <div class="explain-title">פתרון ונימוק התשובה הנכונה:</div>
              <div class="explain-body">${card.solution}</div>
            </div>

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
          </div>
        `}
      `;
    },

    bindBodyEvents(stage, card, st) {
      if (st.extra.answered) return;

      const hb = document.getElementById('toggleHintBtn');
      if (hb) {
        hb.addEventListener('click', () => {
          st.extra.hintShown = !st.extra.hintShown;
          window.DeckEngine.renderCard();
        });
      }

      if (st.mode === 'mode1') {
        const tBtn = document.getElementById('btnChooseTrue');
        const fBtn = document.getElementById('btnChooseFalse');
        if (tBtn) tBtn.addEventListener('click', () => handleTrueFalseAnswer(true, card, st));
        if (fBtn) fBtn.addEventListener('click', () => handleTrueFalseAnswer(false, card, st));
      } else {
        stage.querySelectorAll('.mcq-opt-btn').forEach(btn => {
          btn.addEventListener('click', () => handleMcqAnswer(parseInt(btn.getAttribute('data-opt-idx'), 10), card, st));
        });
        stage.querySelectorAll('.elim-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-elim-idx'), 10);
            if (st.extra.eliminatedOpts.has(idx)) st.extra.eliminatedOpts.delete(idx);
            else st.extra.eliminatedOpts.add(idx);
            window.DeckEngine.renderCard();
          });
        });
      }
    },

    handleKeyDown(e, card, st) {
      if (!st.extra.answered) {
        if (e.key === 'h' || e.key === 'H' || e.key === 'י') {
          e.preventDefault();
          st.extra.hintShown = !st.extra.hintShown;
          window.DeckEngine.renderCard();
          return true;
        }
        if (st.mode === 'mode1') {
          if (e.key === '1') {
            e.preventDefault();
            handleTrueFalseAnswer(true, card, st);
            return true;
          }
          if (e.key === '2') {
            e.preventDefault();
            handleTrueFalseAnswer(false, card, st);
            return true;
          }
        }
      }
      return false;
    },

    renderWeaknessMap(container, st) {
      const entries = Object.entries(st.weaknessMap || {})
        .filter(([, count]) => count > 0)
        .sort((a, b) => b[1] - a[1]);

      if (entries.length === 0) {
        container.classList.add('hidden');
        container.innerHTML = '';
        return;
      }

      container.classList.remove('hidden');
      container.innerHTML = `
        <div class="weakness-map-head">
          <span>מוקדי מלכודות לחיזוק (לפי טעויותיך)</span>
        </div>
        <div class="weakness-items">
          ${entries.slice(0, 4).map(([topic, count]) => `
            <div class="weakness-row">
              <div>
                <div class="weakness-skill-name">${topic}</div>
                <div class="weakness-skill-meta">${count} נפילות במלכודות בנושא זה</div>
              </div>
              <button type="button" class="weakness-action-btn" data-weak-topic="${topic}">תרגל נושא זה</button>
            </div>
          `).join('')}
        </div>
      `;

      container.querySelectorAll('[data-weak-topic]').forEach(btn => {
        btn.addEventListener('click', () => {
          const topic = btn.getAttribute('data-weak-topic');
          st.selectedTopics = new Set([topic]);
          st.selectedExams = new Set(ModuleC.getExams(st.mode));
          st.statusFilter = 'all';
          window.DeckEngine.syncStatusPills();
          window.DeckEngine.renderFilterMenus();
          window.DeckEngine.rebuildDeck(st.blindMix);
          window.DeckEngine.closeIndexModal();
        });
      });
    },

    getIndexTitle(card) {
      const raw = card.statement || card.prompt || '';
      return window.CalcUtils.truncateSafeMath(raw, 115);
    },

    getIndexMeta(card) {
      return `${card.topic} • ${card.exam}${card.examRef ? ` (${card.examRef})` : ''}`;
    },

    getSearchText(card) {
      return `${card.statement || ''} ${card.prompt || ''} ${card.topic || ''} ${card.exam || ''} ${card.examRef || ''} ${card.trap || ''}`;
    },

    openBankModal,
    closeBankModal
  };

  window.CalcModules = window.CalcModules || {};
  window.CalcModules.modC = ModuleC;
})();
