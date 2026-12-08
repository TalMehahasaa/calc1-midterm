// =========================================================================
// Module C Descriptor: True/Trap (24) + Past-Exam MCQ Simulator (14) + Bank
// =========================================================================
(function () {
  'use strict';

  const { STORAGE_KEYS } = window.CalcStorage;
  const { renderKaTeX, escapeAttr, openModal, closeModal } = window.CalcUtils;

  function getData() {
    return window.CalcData.modC;
  }

  function recordWeakness(topic, st) {
    if (!topic) return;
    st.weaknessMap[topic] = (st.weaknessMap[topic] || 0) + 1;
  }

  function decrementWeakness(topic, st) {
    if (!topic || !st.weaknessMap || !(st.weaknessMap[topic] > 0)) return;
    st.weaknessMap[topic] = Math.max(0, st.weaknessMap[topic] - 1);
    if (st.weaknessMap[topic] === 0) delete st.weaknessMap[topic];
  }

  function handleTrueFalseAnswer(chosenBool, card, st) {
    if (st.extra.answered) return;
    st.extra.answered = true;
    st.extra.chosenValue = chosenBool;
    const ok = chosenBool === card.isTrue;
    if (ok) {
      st.masteryMap[card.id] = 'mastered';
      decrementWeakness(card.topic, st);
    } else {
      st.masteryMap[card.id] = 'review';
      recordWeakness(card.topic, st);
    }
    window.DeckEngine.saveState();
    if (window.CalcStudyPlan && window.CalcStudyPlan.recordCardRating) {
      window.CalcStudyPlan.recordCardRating('modC', st.mode, card.id, ok ? 'mastered' : 'review');
    }
    window.DeckEngine.updateCounters();
    window.DeckEngine.renderCard();
  }

  function handleMcqAnswer(optIdx, card, st) {
    if (st.extra.answered) return;
    st.extra.answered = true;
    st.extra.chosenValue = optIdx;
    const ok = optIdx === card.correctIndex;
    if (ok) {
      st.masteryMap[card.id] = 'mastered';
      decrementWeakness(card.topic, st);
    } else {
      st.masteryMap[card.id] = 'review';
      recordWeakness(card.topic, st);
    }
    window.DeckEngine.saveState();
    if (window.CalcStudyPlan && window.CalcStudyPlan.recordCardRating) {
      window.CalcStudyPlan.recordCardRating('modC', st.mode, card.id, ok ? 'mastered' : 'review');
    }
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
          <div class="bank-kills-label">פירוט ההפרכה לכל טענה</div>
          ${refutationsHtml}
        </div>
      `;
    }).join('');
    renderKaTeX(list);
    openModal(document.getElementById('bankModal'));
  }

  function closeBankModal() {
    closeModal(document.getElementById('bankModal'));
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
    badgeMastered: 'שולט',
    badgeReview: 'לחיזוק',
    showBankButton: true,
    storageKeys: STORAGE_KEYS.modC,

    modes: {
      mode1: { label: 'נכון או מלכודת?' },
      mode2: { label: 'סימולטור אמריקאי ממבחני עבר' }
    },

    statusLabels: {
      all: 'הכל',
      unmastered: 'טרם נשלט',
      review: 'לחיזוק',
      mastered: 'שולט',
      focus: 'שמורים'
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
          title: 'אין שאלות שמורות',
          desc: 'ניתן לשמור שאלה מהכפתור בראש הכרטיסייה לחזרה מהירה לפני הבוחן'
        };
      }
      if (st.statusFilter === 'review') {
        return {
          title: 'אין שאלות המסומנות לחיזוק',
          desc: 'שאלות שתסומנה לחיזוק ייאספו כאן לסבב חזרה ממוקד'
        };
      }
      if (st.statusFilter === 'unmastered') {
        return {
          title: 'שליטה מלאה בסינון הנוכחי',
          desc: 'כל השאלות בסינון זה סומנו כשולט'
        };
      }
      return {
        title: 'אין שאלות בסינון הנוכחי',
        desc: 'ניתן להחליף לסטטוס "הכל" או לבחור עוד נושאים ומקורות'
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
            <div class="prompt-kicker">האם הטענה נכונה תמיד, או שקיימת דוגמה נגדית?</div>
            <div class="question-box">
              <div class="question-text">${card.statement}</div>
            </div>
          </div>

          <div class="tf-actions">
            <button type="button" class="${trueCls}" id="btnChooseTrue" ${st.extra.answered ? 'disabled' : ''}>
              ${window.CalcIcons.svg('check', { size: 16 })}
              <span>טענה נכונה</span>
            </button>
            <button type="button" class="${falseCls}" id="btnChooseFalse" ${st.extra.answered ? 'disabled' : ''}>
              ${window.CalcIcons.svg('x', { size: 16 })}
              <span>מלכודת (לא נכונה)</span>
            </button>
          </div>

          ${!st.extra.answered ? `
            <div class="hint-strip">
              <div class="hint-trigger-row">
                <button type="button" class="hint-btn" id="toggleHintBtn">
                  <span>${st.extra.hintShown ? 'הסתר רמז' : 'רמז (בלי ספוילר)'}</span>
                </button>
              </div>
              ${st.extra.hintShown ? `
                <div class="hint-box">
                  <div class="hint-label">כיוון לחשיבה</div>
                  <div>${card.hint}</div>
                </div>
              ` : ''}
            </div>
          ` : `
            <div class="hint-strip">
              <div class="hint-trigger-row">
                <button type="button" class="hint-btn" id="hideAnswerBtn">הסתר תשובה</button>
              </div>
            </div>
            <div class="answer-sheet">
              <div class="verdict-banner ${isUserCorrect ? 'good' : 'bad'}">
                <span class="verdict-main">${window.CalcIcons.svg(isUserCorrect ? 'check' : 'x', { size: 15 })}<span>${isUserCorrect ? 'בול! זיהית נכון' : 'נפלת במלכודת — בדוק את הדוגמה הנגדית'}</span></span>
                <span>${card.isTrue ? 'הטענה נכונה' : 'הטענה שגויה (לא נכונה)'}</span>
              </div>

              <div class="explain-block ${card.isTrue ? 'proof-block' : 'counterexample-block'}">
                <div class="explain-title">${card.isTrue ? 'נימוק קצר / משפט מפתח' : 'דוגמה נגדית קטלנית'}</div>
                <div class="explain-body">${card.explanation}</div>
              </div>

              <div class="explain-block trap-block">
                <div class="explain-title">מה ללמוד למבחן?</div>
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
          <div class="prompt-kicker">שאלה אמריקאית ממבחן עבר — ניתן לפסול מסיחים בעזרת כפתור × בצד</div>
          <div class="question-box">
            <div class="question-text">${card.prompt}</div>
            ${card.mathBlock ? `<div class="prompt-math-box">${card.mathBlock}</div>` : ''}
            ${card.promptAfter ? `<div class="question-text">${card.promptAfter}</div>` : ''}
          </div>
        </div>

        <div class="mcq-options">${optionsHtml}</div>

        ${!st.extra.answered ? `
          <div class="hint-strip">
            <div class="hint-trigger-row">
              <button type="button" class="hint-btn" id="toggleHintBtn">
                <span>${st.extra.hintShown ? 'הסתר רמז' : 'רמז (בלי ספוילר)'}</span>
              </button>
            </div>
            ${st.extra.hintShown ? `
              <div class="hint-box">
                <div class="hint-label">כיוון לפתרון</div>
                <div>${card.hint}</div>
              </div>
            ` : ''}
          </div>
        ` : `
          <div class="hint-strip">
            <div class="hint-trigger-row">
              <button type="button" class="hint-btn" id="hideAnswerBtn">הסתר תשובה</button>
            </div>
          </div>
          <div class="answer-sheet">
            <div class="verdict-banner ${isUserCorrect ? 'good' : 'bad'}">
              <span class="verdict-main">${window.CalcIcons.svg(isUserCorrect ? 'check' : 'x', { size: 15 })}<span>${isUserCorrect ? 'מדויק! תשובה נכונה' : `לא מדויק — התשובה הנכונה היא (${card.options[card.correctIndex].letter})`}</span></span>
              <span>${card.exam}${card.examRef ? ` · ${card.examRef}` : ''}</span>
            </div>

            <div class="explain-block proof-block">
              <div class="explain-title">פתרון ונימוק התשובה הנכונה</div>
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
      const hideBtn = stage.querySelector('#hideAnswerBtn');
      if (hideBtn) {
        hideBtn.addEventListener('click', () => {
          st.extra.answered = false;
          st.extra.chosenValue = null;
          window.DeckEngine.renderCard();
        });
      }

      if (st.extra.answered) return;

      const hb = stage.querySelector('#toggleHintBtn');
      if (hb) {
        hb.addEventListener('click', () => {
          st.extra.hintShown = !st.extra.hintShown;
          window.DeckEngine.renderCard();
        });
      }

      if (st.mode === 'mode1') {
        const tBtn = stage.querySelector('#btnChooseTrue');
        const fBtn = stage.querySelector('#btnChooseFalse');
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

    renderMobilePrimaryAction(card, st) {
      if (st.extra.answered) return '';
      return `
        <button type="button" class="hint-btn" id="mobHintToggleBtn">${st.extra.hintShown ? 'הסתר רמז' : 'רמז'}</button>
      `;
    },

    bindMobilePrimaryAction(bar, card, st) {
      const h = bar.querySelector('#mobHintToggleBtn');
      if (h) {
        h.addEventListener('click', () => {
          st.extra.hintShown = !st.extra.hintShown;
          window.DeckEngine.renderCard();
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
      const validTopics = new Set(ModuleC.getTopics(st.mode));
      const entries = Object.entries(st.weaknessMap || {})
        .filter(([topic, count]) => count > 0 && validTopics.has(topic))
        .sort((a, b) => b[1] - a[1]);

      if (entries.length === 0) {
        container.classList.add('hidden');
        container.innerHTML = '';
        return;
      }

      container.classList.remove('hidden');
      container.innerHTML = `
        <div class="weakness-map-head">
          <span>מוקדי מלכודות לחיזוק</span>
          <button type="button" class="text-link-btn" id="clearWeaknessCBtn">ניקוי מפה</button>
        </div>
        <div class="weakness-items">
          ${entries.slice(0, 4).map(([topic, count]) => {
            const safeTopic = escapeAttr(topic);
            return `
            <div class="weakness-row">
              <div>
                <div class="weakness-skill-name">${safeTopic}</div>
                <div class="weakness-skill-meta">${count} נפילות בנושא זה</div>
              </div>
              <button type="button" class="weakness-action-btn" data-weak-topic="${safeTopic}">תרגול נושא זה</button>
            </div>
          `;
          }).join('')}
        </div>
      `;

      const clearBtn = container.querySelector('#clearWeaknessCBtn');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          st.weaknessMap = {};
          window.DeckEngine.saveState();
          ModuleC.renderWeaknessMap(container, st);
          window.CalcUtils.showToast('מפת מוקדי המלכודות נוקתה');
        });
      }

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
      return `${card.topic} · ${card.exam}${card.examRef ? ` (${card.examRef})` : ''}`;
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
