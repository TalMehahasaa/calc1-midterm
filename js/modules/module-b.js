// =========================================================================
// Module B Descriptor: Past-Exam Open Questions (26) + Proof Bug Hunt (6)
// =========================================================================
(function () {
  'use strict';

  const { STORAGE_KEYS } = window.CalcStorage;
  const { showToast, scrollCardIntoViewIfNeeded } = window.CalcUtils;

  function getData() {
    return window.CalcData.modB;
  }

  function isStuckStatus(val) {
    return val === 'stuck' || val === 'review';
  }

  function getCardSkills(card) {
    return (card.skills && card.skills.length) ? card.skills : [card.topic];
  }

  function getTheoremCardId(card) {
    const match = (str) => {
      if (!str) return null;
      if (str.includes('קושי')) return 'm1-36';
      if (str.includes('sup') || str.includes('inf')) return 'm1-7';
      if (str.includes('ברנולי')) return 'm1-3';
      if (str.includes('סנדוויץ')) return 'm1-14';
      if (str.includes('מונוטונ') || str.includes('רקורס')) return 'm1-25';
      if (str.includes('הגדרת גבול') || str.includes('הגדרה')) return 'm1-8';
      if (str.includes('הכללת') || str.includes('אוילר') || str.includes('1^∞') || str.includes(' e')) return 'm1-23';
      if (str.includes('מנה')) return 'm1-22';
      if (str.includes('פיצה')) return 'm1-20';
      if (str.includes('לא חסומה')) return 'm1-31';
      if (str.includes('גבול חלקי יחיד') || str.includes('בולצאנו') || str.includes('BW')) return 'm1-33';
      if (str.includes('תתי-סדרות') || str.includes('תת-סדרה')) return 'm1-28';
      if (str.includes('השורש ה-n-י')) return 'm1-15';
      return null;
    };
    return match(card.relatedTheorem || '') || match(getCardSkills(card).join(' ')) || null;
  }

  function getActiveWeakSkills(st) {
    return Object.entries(st.weaknessMap || {})
      .filter(([, score]) => score > 0)
      .sort((a, b) => b[1] - a[1]);
  }

  function getCardWeaknessScore(card, st) {
    let score = 0;
    getCardSkills(card).forEach(sk => { score += (st.weaknessMap[sk] || 0); });
    return score;
  }

  function getWeaknessReinforcementCards(sourceCards, st) {
    return sourceCards
      .filter(c => st.masteryMap[c.id] !== 'mastered' && !isStuckStatus(st.masteryMap[c.id]) && getCardWeaknessScore(c, st) > 0)
      .sort((a, b) => getCardWeaknessScore(b, st) - getCardWeaknessScore(a, st));
  }

  function findReinforcingCard(currentCard, targetSkill, st) {
    const source = ModuleB.getSourceCards(st.mode);
    const notSame = c => c.id !== currentCard.id;
    const hasSkill = c => getCardSkills(c).includes(targetSkill);
    const sameTopic = c => c.topic === currentCard.topic;

    let candidates = source.filter(c => notSame(c) && hasSkill(c) && st.masteryMap[c.id] !== 'mastered' && !isStuckStatus(st.masteryMap[c.id]));
    if (candidates.length) return candidates[Math.floor(Math.random() * candidates.length)];

    candidates = source.filter(c => notSame(c) && sameTopic(c) && st.masteryMap[c.id] !== 'mastered' && !isStuckStatus(st.masteryMap[c.id]));
    if (candidates.length) return candidates[Math.floor(Math.random() * candidates.length)];

    candidates = source.filter(c => notSame(c) && hasSkill(c) && st.masteryMap[c.id] !== 'mastered');
    if (candidates.length) return candidates[Math.floor(Math.random() * candidates.length)];

    return null;
  }

  function jumpToTheoremInModA(theoremCardId, currentCard, st) {
    if (!window.CalcApp) return;
    window.CalcApp.openModule('modA', {
      mode: 'mode1',
      jumpToCardId: theoremCardId || null,
      reveal: !!theoremCardId,
      returnTo: {
        targetMod: 'modA',
        fromMod: 'modB',
        fromMode: st.mode,
        fromCardId: currentCard ? currentCard.id : null,
        fromLabel: 'שאלות פתוחות'
      }
    });
  }

  function submitStuckDiagnosis(selectedSkill, reasonKey, card, st) {
    const engine = window.DeckEngine;
    st.masteryMap[card.id] = 'stuck';
    st.extra.stuckDiagOpen = false;

    const skillsToBump = selectedSkill ? [selectedSkill] : getCardSkills(card);
    skillsToBump.forEach(sk => {
      st.weaknessMap[sk] = (st.weaknessMap[sk] || 0) + 2;
    });
    if (card.topic && !skillsToBump.includes(card.topic)) {
      st.weaknessMap[card.topic] = (st.weaknessMap[card.topic] || 0) + 1;
    }

    engine.saveState();
    engine.updateCounters();

    const targetSkill = selectedSkill || getCardSkills(card)[0];
    const reinforcingCard = findReinforcingCard(card, targetSkill, st);
    const theoremCardId = getTheoremCardId(card);

    if (reinforcingCard) {
      const existingIdx = st.deck.findIndex(c => c.id === reinforcingCard.id);
      if (existingIdx > st.currentIndex) {
        st.deck.splice(existingIdx, 1);
      }

      const insertOffset = (st.blindMix && st.statusFilter !== 'review')
        ? Math.min(st.currentIndex + 3, st.deck.length)
        : Math.min(st.currentIndex + 1, st.deck.length);

      if (existingIdx === -1 || existingIdx > st.currentIndex) {
        st.deck.splice(insertOffset, 0, reinforcingCard);
      }

      if (st.blindMix && st.statusFilter !== 'review') {
        showToast(`זוהה לחיזוק: "${targetSkill}" — שולבה שאלה אחרת בהמשך התור (עיוור)`);
        st.extra.adaptiveBanner = null;
      } else {
        const reasonHint = reasonKey === 'formal'
          ? 'דגש על תנאי סף והצדקה פורמלית'
          : reasonKey === 'trigger'
            ? 'דגש על זיהוי הכלי הפותח'
            : `שאלה אחרת לתרגול: ${targetSkill}`;
        st.extra.adaptiveBanner = {
          text: `חיזוק חולשות — ${reasonHint}`,
          theorem: card.relatedTheorem || '',
          theoremCardId,
          showBugHuntLink: reasonKey === 'formal'
        };
        showToast(`שולבה שאלה אחרת לחיזוק "${targetSkill}"`);
      }
    } else {
      st.extra.adaptiveBanner = {
        text: `עברת כבר על כל השאלות ב-"${targetSkill}". מומלץ לרענן את המשפט במודול א׳!`,
        theorem: card.relatedTheorem || targetSkill,
        theoremCardId,
        showBugHuntLink: true
      };
      showToast(`עברת על כל השאלות ב-"${targetSkill}" — מומלץ לרענן במודול א׳`);
    }

    // Advance cleanly
    if (st.statusFilter === 'unmastered' || st.statusFilter === 'review') {
      st.deck.splice(st.currentIndex, 1);
      if (st.deck.length === 0) {
        st.currentIndex = 0;
      } else if (st.currentIndex >= st.deck.length) {
        st.roundFinished = true;
      }
      engine.resetCardInteractionState(true);
      engine.renderCard();
      return;
    }

    if (st.currentIndex < st.deck.length - 1) {
      st.currentIndex++;
      engine.resetCardInteractionState(true);
      engine.renderCard();
      scrollCardIntoViewIfNeeded();
    } else {
      st.roundFinished = true;
      engine.renderCard();
      scrollCardIntoViewIfNeeded();
    }
  }

  const ModuleB = {
    id: 'modB',
    title: 'שאלות פתוחות ממבחני עבר — חדו״א 1ת',
    subtitle: 'פתרון עצמאי על דף (52 נק׳) + אבחון חולשות חכם וציד באגים',
    indexBtnLabel: 'כל השאלות',
    indexModalTitle: 'כל השאלות ומעקב פתרון',
    searchPlaceholder: 'חפש לפי מבחן (טכניון, 2025, 2026), נושא או מילה בשאלה...',
    blindLabel: 'מצב עיוור (ללא נושא ומקור)',
    examsLabel: 'סנן לפי מבחן עבר',
    examsShortLabel: 'מבחנים',
    progressNoun: 'פתרת',
    itemUnit: 'שאלות',
    itemSingular: 'שאלה',
    badgeMastered: 'פתרתי ✓',
    badgeReview: 'נתקעתי בעבר',
    showBankButton: false,
    storageKeys: STORAGE_KEYS.modB,

    modes: {
      mode1: { label: 'שאלות פתוחות ממבחני עבר' },
      mode2: { label: 'ציד באגים בהוכחות' }
    },

    statusLabels: {
      all: 'הכל',
      unmastered: 'טרם פתרתי',
      review: 'חיזוק חולשות',
      mastered: 'פתרתי ✓',
      focus: '★ למיקוד'
    },

    ratingLabels: {
      review: 'נתקעתי — חזק לי את הנושא',
      reviewShort: 'נתקעתי',
      mastered: 'פתרתי לבד ✓',
      masteredShort: 'פתרתי ✓'
    },

    ratingToast: {
      mastered: 'מעולה! סומן כפתור',
      review: 'סומן לחיזוק'
    },

    kbdHintHtml: `
      קיצורי מקלדת:
      <span class="kbd-key">H</span> רמז הבא
      <span class="kbd-key">רווח</span> פתרון מלא
      <span class="kbd-key">1</span> נתקעתי
      <span class="kbd-key">2</span> פתרתי לבד
      <span class="kbd-key">F</span> ★ מיקוד
      <span class="kbd-key">חיצים</span> ניווט
      <span class="kbd-key">/</span> כל השאלות
    `,

    getSourceCards(mode) {
      const d = getData();
      return mode === 'mode1' ? d.MODE1_CARDS : d.MODE2_CARDS;
    },

    getTopics(mode) {
      const cards = this.getSourceCards(mode);
      return getData().TOPICS.filter(t => cards.some(c => c.topic === t));
    },

    getExams(mode) {
      if (mode === 'mode2') return [];
      return getData().EXAMS;
    },

    createExtraState() {
      return {
        revealLevel: 0,
        bugSelectedLine: null,
        bugAnswered: false,
        bugCorrect: false,
        bugHintShown: false,
        stuckDiagOpen: false,
        adaptiveBanner: null
      };
    },

    resetCardState(st, keepBanner) {
      st.extra.revealLevel = 0;
      st.extra.bugSelectedLine = null;
      st.extra.bugAnswered = false;
      st.extra.bugCorrect = false;
      st.extra.bugHintShown = false;
      st.extra.stuckDiagOpen = false;
      if (!keepBanner) st.extra.adaptiveBanner = null;
    },

    isRevealed(card, st) {
      return st.mode === 'mode1' ? st.extra.revealLevel >= 3 : st.extra.bugAnswered;
    },

    forceReveal(st) {
      if (st.mode === 'mode1') st.extra.revealLevel = 3;
    },

    canRate() {
      return true;
    },

    matchesReviewFilter(card, st) {
      return st.masteryMap[card.id] !== 'mastered' && !isStuckStatus(st.masteryMap[card.id]) && getCardWeaknessScore(card, st) > 0;
    },

    getReviewCount(filteredBase, st) {
      return getWeaknessReinforcementCards(filteredBase, st).length;
    },

    buildReviewDeck(filteredBase, st) {
      return getWeaknessReinforcementCards(filteredBase, st);
    },

    onReviewClick(card, st) {
      st.extra.stuckDiagOpen = !st.extra.stuckDiagOpen;
      window.DeckEngine.renderCard();
      if (st.extra.stuckDiagOpen) {
        const box = document.getElementById('stuckDiagnosisBox');
        if (box) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    },

    onAfterRate(card, status, st) {
      if (status === 'mastered') {
        getCardSkills(card).forEach(sk => {
          if (st.weaknessMap[sk] > 0) {
            st.weaknessMap[sk] = Math.max(0, st.weaknessMap[sk] - 1);
            if (st.weaknessMap[sk] === 0) delete st.weaknessMap[sk];
          }
        });
      }
    },

    getRatingButtonClasses(card, st) {
      return {
        reviewExtra: st.extra.stuckDiagOpen ? 'selected' : ''
      };
    },

    getEmptyStateInfo(st) {
      if (st.statusFilter === 'unmastered') {
        return {
          title: 'עברת על כל השאלות בסינון הזה!',
          desc: 'לא נשארו שאלות שטרם פתרת. אפשר לעבור לחיזוק חולשות או לסקור הכל.'
        };
      }
      if (st.statusFilter === 'review') {
        const weakSkills = getActiveWeakSkills(st);
        if (weakSkills.length === 0) {
          return {
            title: 'אין כרגע נקודות תורפה פתוחות!',
            desc: 'כל פעם שתסמן "נתקעתי" בשאלה, המערכת תזהה את הטכניקה שהקשתה עליך ותאסוף כאן שאלות אחרות לחיזוק אותו נושא.'
          };
        }
        return {
          title: 'סיימת את כל השאלות החדשות בנקודות התורפה שלך!',
          desc: `נושאים שזוהו לחיזוק: ${weakSkills.slice(0, 3).map(([s]) => s).join(' • ')}. מומלץ לרענן את המשפטים הרלוונטיים במודול א׳ או לתרגל "ציד באגים בהוכחות".`,
          extraActionHtml: `<button type="button" class="secondary-action-btn" id="emptyJumpModABtn">רענן משפטים במודול א׳</button>`,
          onMount(stage) {
            const btn = stage.querySelector('#emptyJumpModABtn');
            if (btn) btn.addEventListener('click', () => jumpToTheoremInModA(null, null, st));
          }
        };
      }
      if (st.statusFilter === 'mastered') {
        return {
          title: 'עדיין לא סומנו שאלות כפתורות',
          desc: 'פתור שאלה על דף ולחץ "פתרתי לבד" כדי לסמן אותה במעקב.'
        };
      }
      if (st.statusFilter === 'focus') {
        return {
          title: 'אין עדיין שאלות מסומנות למיקוד',
          desc: 'לחץ על "☆ למיקוד" בראש כל שאלה שתרצה לחזור אליה לפני הבוחן.'
        };
      }
      return {
        title: 'אין שאלות בסינון הנוכחי',
        desc: 'נסה לשנות את סינון המבחנים, הנושאים או הסטטוס.'
      };
    },

    renderTopBanner(card, st) {
      if (!st.extra.adaptiveBanner) return '';
      const b = st.extra.adaptiveBanner;
      return `
        <div class="adaptive-banner">
          <div class="adaptive-banner-main">
            <span class="icon-slot" style="color:var(--amber);">${window.CalcIcons.svg('target', { size: 16 })}</span>
            <span>${b.text}</span>
          </div>
          <div style="display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap;">
            ${b.showBugHuntLink && st.mode === 'mode1' ? `<button type="button" class="adaptive-banner-link" id="jumpBugHuntBtn">תרגל ציד באגים</button>` : ''}
            ${b.theorem ? `<button type="button" class="adaptive-banner-link" id="jumpTheoremModABtn">רענן במודול א׳: ${b.theorem} ↗</button>` : ''}
          </div>
        </div>
      `;
    },

    renderBody(card, st) {
      if (st.mode === 'mode1') {
        const hintsHTML = [];
        if (st.extra.revealLevel >= 1) {
          hintsHTML.push(`
            <div class="hint-card">
              <div class="hint-card-title">רמז 1 — הכיוון / הטריגר</div>
              <div>${card.hint1}</div>
            </div>
          `);
        }
        if (st.extra.revealLevel >= 2) {
          hintsHTML.push(`
            <div class="hint-card skeleton-hint">
              <div class="hint-card-title">רמז 2 — שלד הפתרון (לפני האלגברה)</div>
              <div>${card.hint2}</div>
            </div>
          `);
        }

        let controlsHTML = '';
        if (st.extra.revealLevel < 3) {
          const nextHintLabel = st.extra.revealLevel === 0 ? 'רמז 1 — כיוון' : 'רמז 2 — שלד';
          const hintDisabled = st.extra.revealLevel >= 2;
          controlsHTML = `
            <div class="reveal-controls">
              <button type="button" class="reveal-main-btn" id="revealFullBtn">הצג פתרון מלא</button>
              <button type="button" class="hint-step-btn" id="nextHintBtn" ${hintDisabled ? 'disabled' : ''}>${hintDisabled ? 'כל הרמזים הוצגו' : nextHintLabel}</button>
            </div>
          `;
        }

        let solutionHTML = '';
        if (st.extra.revealLevel >= 3) {
          const stepsHTML = card.steps.map((s, idx) => `
            <div class="sol-step">
              <div class="sol-step-label">${idx + 1}. ${s.label}</div>
              <div class="stmt-eq" dir="ltr">$$${s.eq}$$</div>
            </div>
          `).join('');

          solutionHTML = `
            <div class="answer-sheet">
              <div class="solution-box">
                <div class="solution-header">
                  <span class="section-label">פתרון פורמלי מלא (${card.exam} • ${card.examRef})</span>
                  <span class="final-answer-pill">תשובה: ${card.finalAnswer}</span>
                </div>
                ${stepsHTML}
              </div>
              <div class="notes-card">
                <div class="note-row">
                  <span class="note-tag tag-open">דגש בודק</span>
                  <span class="note-text">${card.graderNote}</span>
                </div>
              </div>
            </div>
          `;
        }

        return `
          <div class="card-prompt">
            <div class="prompt-kicker">פתור על דף לבד (בלי רמזים) — ורק אחר כך בדוק מול הפתרון:</div>
            <div class="question-box">
              <div class="question-text">${card.question}</div>
              ${card.eq ? `<div class="eq-block">$$${card.eq}$$</div>` : ''}
            </div>
          </div>
          ${hintsHTML.length ? `<div class="hints-stack">${hintsHTML.join('')}</div>` : ''}
          ${controlsHTML}
          ${solutionHTML}
        `;
      }

      // Mode 2: Proof Bug Hunt
      let hintBlock = '';
      if (!st.extra.bugAnswered) {
        hintBlock = st.extra.bugHintShown
          ? `<div class="hints-stack"><div class="hint-card"><div class="hint-card-title">רמז</div><div>${card.hint}</div></div></div>`
          : `<div class="reveal-controls" style="padding-bottom:0.75rem;"><button type="button" class="hint-step-btn" id="bugHintBtn" style="min-height:36px;">רמז</button></div>`;
      }

      const linesHTML = `
        <div class="proof-lines">
          ${card.lines.map((line, idx) => {
            let cls = '';
            if (st.extra.bugAnswered) {
              if (idx === card.flawIndex && st.extra.bugSelectedLine === idx) cls = 'flaw-found';
              else if (idx === card.flawIndex) cls = 'flaw-actual';
              else if (idx === st.extra.bugSelectedLine) cls = 'wrong-pick';
            }
            return `
              <button type="button" class="proof-line ${cls}" data-line-idx="${idx}" ${st.extra.bugAnswered ? 'disabled' : ''}>
                <span class="proof-step-num">${idx + 1}</span>
                <span>${line.text}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;

      let feedbackHTML = '';
      if (st.extra.bugAnswered) {
        feedbackHTML = `
          <div class="answer-sheet">
            <div class="verdict-banner ${st.extra.bugCorrect ? 'ok' : 'bad'}">
              ${st.extra.bugCorrect ? `תפסת את הבאג! השגיאה אכן בשורה ${card.flawIndex + 1}.` : `השגיאה הקטלנית היא דווקא בשורה ${card.flawIndex + 1}.`}
            </div>
            <div class="notes-card">
              <div class="note-row">
                <span class="note-tag tag-flaw">למה זה נופל</span>
                <span class="note-text">${card.flawReason}</span>
              </div>
              <div class="note-row">
                <span class="note-tag tag-fix">איך כותבים נכון</span>
                <span class="note-text">${card.fixText}</span>
              </div>
            </div>
          </div>
        `;
      }

      return `
        <div class="card-prompt">
          <div class="prompt-kicker">לחץ על השורה שבה נמצאת השגיאה הלוגית:</div>
          <div class="question-box">
            <div class="question-text">${card.prompt}</div>
          </div>
        </div>
        ${hintBlock}
        ${linesHTML}
        ${feedbackHTML}
      `;
    },

    renderExtraFooter(card, st) {
      if (!st.extra.stuckDiagOpen) return '';
      const cardSkills = getCardSkills(card);
      const primarySkill = cardSkills[0];
      return `
        <div class="stuck-diagnosis" id="stuckDiagnosisBox">
          <div class="stuck-diag-head">
            <span class="stuck-diag-title">מה בדיוק תקע אותך? (נשלב שאלה <strong>אחרת</strong> לחיזוק, לא נחזור על זו)</span>
          </div>
          <div class="stuck-diag-chips">
            ${cardSkills.map(sk => `
              <button type="button" class="diag-chip" data-diag-skill="${sk}" data-diag-reason="technique">הטכניקה: ${sk}</button>
            `).join('')}
            <button type="button" class="diag-chip" data-diag-skill="${primarySkill}" data-diag-reason="trigger">זיהוי הכלי הפותח</button>
            <button type="button" class="diag-chip" data-diag-skill="${primarySkill}" data-diag-reason="formal">תנאי סף / הצדקה פורמלית</button>
            <button type="button" class="diag-chip diag-skip" data-diag-skill="${primarySkill}" data-diag-reason="auto">דלג (זיהוי אוטומטי)</button>
          </div>
        </div>
      `;
    },

    bindBodyEvents(stage, card, st) {
      const jumpBugHuntBtn = document.getElementById('jumpBugHuntBtn');
      if (jumpBugHuntBtn) jumpBugHuntBtn.addEventListener('click', () => window.DeckEngine.switchMode('mode2'));

      const jumpTheoremBtn = document.getElementById('jumpTheoremModABtn');
      if (jumpTheoremBtn && st.extra.adaptiveBanner) {
        jumpTheoremBtn.addEventListener('click', () => {
          jumpToTheoremInModA(st.extra.adaptiveBanner.theoremCardId, card, st);
        });
      }

      const nextHintBtn = document.getElementById('nextHintBtn');
      if (nextHintBtn) {
        nextHintBtn.addEventListener('click', () => {
          if (st.extra.revealLevel < 2) {
            st.extra.revealLevel++;
            window.DeckEngine.renderCard();
          }
        });
      }

      const revealFullBtn = document.getElementById('revealFullBtn');
      if (revealFullBtn) {
        revealFullBtn.addEventListener('click', () => {
          st.extra.revealLevel = 3;
          window.DeckEngine.renderCard();
        });
      }

      const bugHintBtn = document.getElementById('bugHintBtn');
      if (bugHintBtn) {
        bugHintBtn.addEventListener('click', () => {
          st.extra.bugHintShown = true;
          window.DeckEngine.renderCard();
        });
      }

      stage.querySelectorAll('button.proof-line').forEach(btn => {
        btn.addEventListener('click', () => {
          if (st.extra.bugAnswered) return;
          const idx = Number(btn.getAttribute('data-line-idx'));
          st.extra.bugSelectedLine = idx;
          st.extra.bugAnswered = true;
          st.extra.bugCorrect = (idx === card.flawIndex);
          window.DeckEngine.renderCard();
        });
      });

      stage.querySelectorAll('.diag-chip').forEach(btn => {
        btn.addEventListener('click', () => {
          submitStuckDiagnosis(
            btn.getAttribute('data-diag-skill'),
            btn.getAttribute('data-diag-reason'),
            card,
            st
          );
        });
      });
    },

    handleKeyDown(e, card, st) {
      if (st.mode === 'mode1') {
        if (e.code === 'Space' && st.extra.revealLevel < 3) {
          e.preventDefault();
          st.extra.revealLevel = 3;
          window.DeckEngine.renderCard();
          return true;
        }
        if ((e.key === 'h' || e.key === 'H' || e.key === 'י') && st.extra.revealLevel < 2) {
          e.preventDefault();
          st.extra.revealLevel++;
          window.DeckEngine.renderCard();
          return true;
        }
      } else if (st.mode === 'mode2' && !st.extra.bugAnswered) {
        if (e.key === 'h' || e.key === 'H' || e.key === 'י') {
          e.preventDefault();
          st.extra.bugHintShown = true;
          window.DeckEngine.renderCard();
          return true;
        }
      }
      return false;
    },

    renderWeaknessMap(container, st) {
      const weakSkills = getActiveWeakSkills(st);
      if (weakSkills.length === 0) {
        container.classList.add('hidden');
        container.innerHTML = '';
        return;
      }

      const source = this.getSourceCards(st.mode);
      container.classList.remove('hidden');
      container.innerHTML = `
        <div class="weakness-map-head">
          <span style="display:inline-flex; align-items:center; gap:0.4rem;">
            ${window.CalcIcons.svg('target', { size: 16 })}
            <span>מפת נקודות התורפה שלך (שאלות אחרות לחיזוק)</span>
          </span>
          <button type="button" class="text-link-btn" id="clearWeaknessBtn">נקה מפה</button>
        </div>
        <div class="weakness-items">
          ${weakSkills.slice(0, 4).map(([skill, score]) => {
            const availCount = source.filter(c => getCardSkills(c).includes(skill) && st.masteryMap[c.id] !== 'mastered' && !isStuckStatus(st.masteryMap[c.id])).length;
            const thId = getTheoremCardId({ relatedTheorem: skill, topic: skill, skills: [skill] });
            return `
              <div class="weakness-row">
                <div class="weakness-row-info">
                  <span class="weakness-skill-name">${skill}</span>
                  <span class="weakness-skill-meta">עוצמת חולשה: ${score} • ${availCount > 0 ? `${availCount} שאלות אחרות זמינות לתרגול` : 'עברת על כל השאלות בנושא — רענן במודול א׳'}</span>
                </div>
                ${availCount > 0
                  ? `<button type="button" class="weakness-action-btn" data-practice-skill="${skill}">תרגל עכשיו</button>`
                  : `<button type="button" class="weakness-action-btn" data-refresh-th="${thId || ''}">רענן במודול א׳ ↗</button>`
                }
              </div>
            `;
          }).join('')}
        </div>
      `;

      const clearBtn = document.getElementById('clearWeaknessBtn');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          st.weaknessMap = {};
          window.DeckEngine.saveState();
          window.DeckEngine.updateCounters();
          this.renderWeaknessMap(container, st);
          showToast('מפת נקודות התורפה נוקתה');
        });
      }

      container.querySelectorAll('[data-practice-skill]').forEach(btn => {
        btn.addEventListener('click', () => {
          const sk = btn.getAttribute('data-practice-skill');
          window.DeckEngine.closeIndexModal();
          st.statusFilter = 'review';
          window.DeckEngine.syncStatusPills();
          window.DeckEngine.rebuildDeck(false, null, c => getCardSkills(c).includes(sk) && st.masteryMap[c.id] !== 'mastered' && !isStuckStatus(st.masteryMap[c.id]));
          if (st.deck.length > 0) {
            st.extra.adaptiveBanner = {
              text: `תרגול ממוקד לחיזוק: ${sk} (${st.deck.length} שאלות)`,
              theorem: st.deck[0].relatedTheorem || sk,
              theoremCardId: getTheoremCardId(st.deck[0]),
              showBugHuntLink: false
            };
            window.DeckEngine.renderCard();
          }
        });
      });

      container.querySelectorAll('[data-refresh-th]').forEach(btn => {
        btn.addEventListener('click', () => {
          const thId = btn.getAttribute('data-refresh-th');
          window.DeckEngine.closeIndexModal();
          const curCard = st.deck[st.currentIndex] || null;
          jumpToTheoremInModA(thId || null, curCard, st);
        });
      });
    },

    getIndexTitle(card) {
      const raw = card.title || card.question || card.prompt || '';
      return window.CalcUtils.truncateSafeMath(raw, 110);
    },

    getIndexMeta(card) {
      return card.exam ? `${card.exam} (${card.examRef}) • ${card.topic}` : (card.topic || '');
    },

    getSearchText(card) {
      return `${card.title || ''} ${card.question || ''} ${card.prompt || ''} ${card.topic || ''} ${card.exam || ''} ${card.examRef || ''} ${(card.skills || []).join(' ')}`;
    }
  };

  window.CalcModules = window.CalcModules || {};
  window.CalcModules.modB = ModuleB;
})();
