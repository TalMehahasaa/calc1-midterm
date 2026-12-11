// =========================================================================
// Module B Descriptor: Past-Exam Open Questions (26) + Proof Bug Hunt (6)
// =========================================================================
(function () {
  'use strict';

  const { STORAGE_KEYS, StorageAdapter } = window.CalcStorage;
  const { showToast, scrollCardIntoViewIfNeeded, renderKaTeX, truncateSafeMath, escapeAttr, openModal, closeModal } = window.CalcUtils;
  const mobileLayout = window.matchMedia('(max-width: 640px)');

  function revealOpenSolution(st) {
    st.extra.revealLevel = 3;
    window.DeckEngine.renderCard();
    if (mobileLayout.matches) {
      const heading = document.getElementById('openSolutionHeading');
      if (heading) {
        heading.focus({ preventScroll: true });
        heading.scrollIntoView({ block: 'start' });
      }
    }
  }

  function loadGraderMisses() {
    return StorageAdapter.getJSON(STORAGE_KEYS.modB.GRADER_MISSES, []);
  }

  function saveGraderMisses(arr) {
    StorageAdapter.setJSON(STORAGE_KEYS.modB.GRADER_MISSES, arr);
  }

  function addGraderMiss(cardId) {
    if (!cardId) return;
    const list = loadGraderMisses();
    if (!list.includes(cardId)) {
      list.unshift(cardId);
      saveGraderMisses(list);
    }
  }

  function removeGraderMiss(cardId) {
    if (!cardId) return;
    const list = loadGraderMisses();
    const next = list.filter(id => id !== cardId);
    if (next.length !== list.length) saveGraderMisses(next);
  }

  function loadDiagLog() {
    return StorageAdapter.getJSON(STORAGE_KEYS.modB.DIAG_LOG, {});
  }

  function saveDiagLog(map) {
    StorageAdapter.setJSON(STORAGE_KEYS.modB.DIAG_LOG, map);
  }

  function setCardDiag(cardId, entry) {
    if (!cardId) return;
    const map = loadDiagLog();
    map[cardId] = entry;
    saveDiagLog(map);
  }

  function removeCardDiag(cardId) {
    if (!cardId) return;
    const map = loadDiagLog();
    if (cardId in map) {
      delete map[cardId];
      saveDiagLog(map);
    }
  }

  function getToolboxCardId(card) {
    const hay = `${card.topic || ''} ${card.relatedTheorem || ''} ${getCardSkills(card).join(' ')}`;
    if (hay.includes('סכום') || hay.includes('סכומים') || hay.includes('מחוברים')) return 'm2-7';
    if (hay.includes('רקורס') || hay.includes('נסיגה') || hay.includes('אינדוקצ')) return 'm2-8';
    if (hay.includes('sup') || hay.includes('inf')) return 'm2-9';
    if (hay.includes('1^∞') || hay.includes('אוילר') || hay.includes(' e') || hay.includes('חזק')) return 'm2-6';
    if (hay.includes('אינסוף') || hay.includes('פיצה')) return 'm2-4';
    if (hay.includes('תת-סדר') || hay.includes('תתי-סדר') || hay.includes('לא קיים')) return 'm2-3';
    if (hay.includes('ברנולי') || hay.includes('חסימ')) return 'm2-11';
    if (hay.includes('קושי') || hay.includes('מונוטונ') || hay.includes('בולצאנו')) return 'm2-1';
    return 'm2-2';
  }

  const MIDTERM_EXTRACT = 'docs/sources/midterms-sequences-relevant-extract.pdf';
  const OFFICIAL_PDF_MAP = {
    'pe-tau21w-1': { file: MIDTERM_EXTRACT, page: 7 },
    'pe-tau21w-2a': { file: MIDTERM_EXTRACT, page: 9 },
    'pe-tau21w-2b': { file: MIDTERM_EXTRACT, page: 10 },
    'pe-tau21w-3a': { file: MIDTERM_EXTRACT, page: 11 },
    'pe-tau21w-3b': { file: MIDTERM_EXTRACT, page: 12 },
    'pe-mech22-1a': { file: MIDTERM_EXTRACT, page: 13 },
    'pe-tau25f-3': { file: MIDTERM_EXTRACT, page: 17 },
    'pe-tau25f-3b': { file: MIDTERM_EXTRACT, page: 18 },
    'pe-tau25f-4a': { file: MIDTERM_EXTRACT, page: 19 },
    'pe-tau25f-4b': { file: MIDTERM_EXTRACT, page: 19 },
    'pe-t26w-1b': { file: 'docs/sources/calc-2026_winter_midterm_sol.pdf', page: 3 },
    'pe-t25s-1a': { file: 'docs/sources/calc-2025_spring_midterm_sol.pdf', page: 2 },
    'pe-t25s-1b': { file: 'docs/sources/calc-2025_spring_midterm_sol.pdf', page: 3 },
    'pe-t25s-1c': { file: 'docs/sources/calc-2025_spring_midterm_sol.pdf', page: 4 },
    'pe-t23w-5b': { file: 'docs/sources/calc-2023_winter_midterm_sol.pdf', page: 3 },
    'pe-t23w-6b': { file: 'docs/sources/calc-2023_winter_midterm_sol.pdf', page: 5 },
    'pe-t23w-6c': { file: 'docs/sources/calc-2023_winter_midterm_sol.pdf', page: 6 },
    'pe-t23sim-5a': { file: 'docs/sources/calc-2023_winter_midterm_simulation_sol.pdf', page: 7 },
    'pe-t23sim-5b': { file: 'docs/sources/calc-2023_winter_midterm_simulation_sol.pdf', page: 8 },
    'pe-t23sim-6a': { file: 'docs/sources/calc-2023_winter_midterm_simulation_sol.pdf', page: 9 },
    'pe-t23sim-6b': { file: 'docs/sources/calc-2023_winter_midterm_simulation_sol.pdf', page: 10 },
    'pe-t23s-5a': { file: 'docs/sources/calc-2023_spring_midterm_sol.pdf', page: 5 },
    'pe-t23s-6a': { file: 'docs/sources/calc-2023_spring_midterm_sol.pdf', page: 6 },
    'pe-t23s-6b': { file: 'docs/sources/calc-2023_spring_midterm_sol.pdf', page: 6 },
    'pe-tau26w-3a': { file: 'docs/sources/פתרון - בוחן אמצע חשמל - חורף 2026.pdf', page: 4 },
    'pe-tau26w-3b': { file: 'docs/sources/פתרון - בוחן אמצע חשמל - חורף 2026.pdf', page: 5 },
    'pe-tau26w-4a': { file: 'docs/sources/פתרון - בוחן אמצע חשמל - חורף 2026.pdf', page: 6 },
    'pe-tau26w-4b': { file: 'docs/sources/פתרון - בוחן אמצע חשמל - חורף 2026.pdf', page: 7 },
    'pe-tau23w-1': { file: 'docs/sources/בוחן אמצע - חורף 2023 - חדוא 1 ב.pdf', page: 1 },
    'pe-tau23w-2': { file: 'docs/sources/בוחן אמצע - חורף 2023 - חדוא 1 ב.pdf', page: 2 },
    'pe-tau23w-3': { file: 'docs/sources/בוחן אמצע - חורף 2023 - חדוא 1 ב.pdf', page: 2 },
    'pe-tau23w-4a': { file: 'docs/sources/בוחן אמצע - חורף 2023 - חדוא 1 ב.pdf', page: 4 },
    'pe-tau23w-4b': { file: 'docs/sources/בוחן אמצע - חורף 2023 - חדוא 1 ב.pdf', page: 4 },
    'pe-hw2-2a': { file: 'docs/sources/פתרון שיעורי בית גיליון 2.pdf', page: 1 },
    'pe-hw2-1': { file: 'docs/sources/פתרון שיעורי בית גיליון 2.pdf', page: 1 },
    'pe-hw2-3': { file: 'docs/sources/פתרון שיעורי בית גיליון 2.pdf', page: 2 },
    'pe-hw3-5': { file: 'docs/sources/פתרון שיעורי בית גיליון 3.pdf', page: 6 },
    'pe-hw4-2a': { file: 'docs/sources/פתרון שיעורי בית גיליון 4.pdf', page: 2 },
    'pe-hw4-2b': { file: 'docs/sources/פתרון שיעורי בית גיליון 4.pdf', page: 2 },
    'pe-hw4-5': { file: 'docs/sources/פתרון שיעורי בית גיליון 4.pdf', page: 6 },
    'pe-hw4-6': { file: 'docs/sources/פתרון שיעורי בית גיליון 4.pdf', page: 7 },
    'pe-lec7-cauchy': { file: 'docs/sources/הרצאה 7 - סיכום.pdf', page: 5 }
  };

  let pdfModalBound = false;

  function isSafePdfPath(filePath) {
    return typeof filePath === 'string'
      && /^docs\/sources\/[^\\]+?\.pdf$/i.test(filePath)
      && !filePath.includes('..');
  }

  function closeOfficialPdfModal() {
    closeModal(document.getElementById('pdfSolutionModal'));
  }

  function openOfficialPdfModal(card, pdfInfo) {
    const modal = document.getElementById('pdfSolutionModal');
    const frame = document.getElementById('pdfSolutionFrame');
    const subEl = document.getElementById('pdfSolutionSub');
    const newTabEl = document.getElementById('pdfOpenNewTabBtn');
    if (!modal || !frame || !pdfInfo || !isSafePdfPath(pdfInfo.file)) return;

    if (!pdfModalBound) {
      pdfModalBound = true;
      const closeBtn = document.getElementById('closePdfSolutionBtn');
      if (closeBtn) closeBtn.addEventListener('click', closeOfficialPdfModal);
      modal.addEventListener('click', e => {
        if (e.target.id === 'pdfSolutionModal') closeOfficialPdfModal();
      });
    }

    const pageNum = Math.max(1, parseInt(pdfInfo.page, 10) || 1);
    const encodedUrl = `${encodeURI(pdfInfo.file)}#page=${pageNum}`;
    if (subEl) {
      subEl.textContent = [card.exam, card.examRef, `עמוד ${pageNum}`].filter(Boolean).join(' · ');
    }
    if (newTabEl) {
      newTabEl.href = encodedUrl;
    }
    frame.src = `${encodedUrl}&view=FitH`;
    openModal(modal, {
      onClose: () => {
        frame.src = 'about:blank';
      }
    });
  }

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
      if (str.includes('השורש ה-n-י')) return 'm1-15b';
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

  function jumpToTheoremInModA(theoremCardId, currentCard, st, targetMode) {
    if (!window.CalcApp) return;
    const returnTo = st && st.isDailySession
      ? {
        type: 'daily',
        targetMod: 'modA',
        dailyKind: st.dailyKind || 'practice',
        dailyBucket: st.dailyBucket || 'open',
        fromCardId: currentCard ? currentCard.id : null,
        fromLabel: 'התרגול היומי'
      }
      : {
        targetMod: 'modA',
        fromMod: 'modExam',
        fromMode: st.mode,
        fromCardId: currentCard ? currentCard.id : null,
        fromLabel: 'שאלות בוחן'
      };
    window.CalcApp.openModule('modA', {
      mode: targetMode || 'mode1',
      jumpToCardId: theoremCardId || null,
      reveal: !!theoremCardId,
      returnTo
    });
  }

  function submitStuckDiagnosis(selectedSkill, reasonKey, card, st) {
    const engine = window.DeckEngine;
    st.masteryMap[card.id] = 'stuck';
    st.extra.stuckDiagOpen = false;

    const skillsToBump = selectedSkill ? [selectedSkill] : getCardSkills(card);
    const bumpWeight = (reasonKey === 'grader' || reasonKey === 'algebra') ? 1 : 2;
    skillsToBump.forEach(sk => {
      st.weaknessMap[sk] = (st.weaknessMap[sk] || 0) + bumpWeight;
    });
    if (reasonKey === 'grader') {
      addGraderMiss(card.id);
    }

    engine.saveState();
    if (window.CalcStudyPlan && window.CalcStudyPlan.recordCardRating) {
      window.CalcStudyPlan.recordCardRating('modB', st.mode, card.id, 'review');
    }
    engine.updateCounters();

    const targetSkill = selectedSkill || getCardSkills(card)[0];
    const reinforcingCard = st.isDailySession ? null : findReinforcingCard(card, targetSkill, st);
    const theoremCardId = getTheoremCardId(card);
    const toolboxCardId = getToolboxCardId(card);

    if (st.isDailySession) {
      const dailyMsg = reasonKey === 'grader'
        ? 'דגש הבודק נשמר לרשימת הדגשים שלך'
        : reasonKey === 'algebra'
          ? 'נרשם לליטוש חישוב/אלגברה'
          : `נרשם לחיזוק: "${targetSkill}" (יתועדף בסטים הבאים)`;
      showToast(dailyMsg);
      st.extra.adaptiveBanner = null;
    } else if (reinforcingCard) {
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
        const blindMsg = reasonKey === 'grader'
          ? 'דגש הבודק נשמר לרשימת הדגשים שלך — שולבה שאלה אחרת בהמשך התור'
          : reasonKey === 'algebra'
            ? 'נרשם לליטוש חישוב/אלגברה — שולבה שאלה אחרת בהמשך התור'
            : `זוהה לחיזוק: "${targetSkill}" — שולבה שאלה אחרת בהמשך התור (עיוור)`;
        showToast(blindMsg);
        st.extra.adaptiveBanner = null;
      } else {
        const reasonHint = reasonKey === 'grader'
          ? 'דגש הבודק נשמר לרשימת הדגשים — דגש על הנמקה פורמלית מלאה'
          : reasonKey === 'theorem'
            ? 'דגש על ניסוח המשפט ותנאי הסף'
            : reasonKey === 'trigger'
              ? 'דגש על זיהוי הכלי הפותח'
              : reasonKey === 'algebra'
                ? 'ליטוש אלגברה וביצוע חישובי'
                : `שאלה אחרת לתרגול: ${targetSkill}`;
        st.extra.adaptiveBanner = {
          text: `חיזוק חולשות — ${reasonHint}`,
          theorem: (reasonKey === 'theorem' || reasonKey === 'technique' || reasonKey === 'auto') ? (card.relatedTheorem || '') : '',
          theoremCardId,
          toolboxCardId: reasonKey === 'trigger' ? toolboxCardId : null,
          showBugHuntLink: reasonKey === 'grader' || reasonKey === 'theorem'
        };
        showToast(reasonKey === 'grader' ? 'דגש הבודק נשמר + שולבה שאלה לחיזוק' : `שולבה שאלה אחרת לחיזוק "${targetSkill}"`);
      }
    } else {
      st.extra.adaptiveBanner = {
        text: reasonKey === 'grader'
          ? 'דגש הבודק נשמר לרשימת הדגשים שלך. מומלץ לתרגל "ציד באגים בהוכחות"!'
          : `עברת כבר על כל השאלות ב-"${targetSkill}". מומלץ לרענן את המשפט ב״משפטים וכלים״!`,
        theorem: card.relatedTheorem || targetSkill,
        theoremCardId,
        toolboxCardId: reasonKey === 'trigger' ? toolboxCardId : null,
        showBugHuntLink: true
      };
      showToast(reasonKey === 'grader' ? 'דגש הבודק נשמר — מומלץ לתרגל ציד באגים' : `עברת על כל השאלות ב-"${targetSkill}" — מומלץ לרענן ב״משפטים וכלים״`);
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
    examsShortLabel: 'מקורות',
    progressNoun: 'שליטה',
    itemUnit: 'שאלות',
    itemSingular: 'שאלה',
    badgeMastered: 'שולט',
    badgeReview: 'לחיזוק',
    showBankButton: false,
    storageKeys: STORAGE_KEYS.modB,

    modes: {
      mode1: { label: 'שאלות פתוחות ממבחני עבר' },
      mode2: { label: 'ציד באגים בהוכחות' }
    },

    statusLabels: {
      all: 'הכל',
      unmastered: 'טרם נשלט',
      review: 'לחיזוק',
      mastered: 'שולט',
      focus: 'שמורים'
    },

    ratingLabels: {
      review: 'נתקעתי — לחיזוק',
      reviewShort: 'נתקעתי',
      mastered: 'פתרתי לבד',
      masteredShort: 'פתרתי'
    },

    ratingToast: {
      mastered: 'מעולה! סומן כשולט',
      review: 'סומן לחיזוק'
    },

    getSourceCards(mode) {
      const d = getData();
      return mode === 'mode1' ? d.MODE1_CARDS : d.MODE2_CARDS;
    },

    getTopics(mode) {
      const cards = this.getSourceCards(mode);
      return getData().TOPICS.filter(t => cards.some(c => c.topic === t));
    },

    getExams(mode) {
      const sources = new Set(this.getSourceCards(mode).map(card => card.exam).filter(Boolean));
      const orderedSources = new Set([...getData().EXAMS, ...sources]);
      return [...orderedSources].filter(source => sources.has(source));
    },

    createExtraState() {
      return {
        revealLevel: 0,
        bugSelectedLine: null,
        bugAnswered: false,
        bugCorrect: false,
        bugHintShown: false,
        stuckDiagOpen: false,
        diagSelected: new Set(),
        diagNote: '',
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
      st.extra.diagSelected = new Set();
      st.extra.diagNote = '';
      if (!keepBanner) st.extra.adaptiveBanner = null;
    },

    isRevealed(card, st) {
      return st.mode === 'mode1' ? st.extra.revealLevel >= 3 : st.extra.bugAnswered;
    },

    forceReveal(st) {
      if (st.mode === 'mode1') st.extra.revealLevel = 3;
    },

    canRate(card, st) {
      return st.mode === 'mode1' ? !mobileLayout.matches || st.extra.revealLevel >= 3 : st.extra.bugAnswered;
    },

    isRecommendedForReview(card, st) {
      return getCardWeaknessScore(card, st) > 0;
    },

    getReviewPriority: getCardWeaknessScore,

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
        removeGraderMiss(card.id);
        removeCardDiag(card.id);
        const keysToDecrement = new Set(getCardSkills(card));
        if (card.topic) keysToDecrement.add(card.topic);
        keysToDecrement.forEach(sk => {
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
          desc: 'לא נשארו שאלות שטרם נשלטו. אפשר לעבור ללחיזוק או לסקור הכל.'
        };
      }
      if (st.statusFilter === 'review') {
        const weakSkills = getActiveWeakSkills(st);
        if (weakSkills.length === 0) {
          return {
            title: 'אין שאלות לחיזוק בסינון הנוכחי',
            desc: 'כאן יופיעו שאלות שסומנו לחיזוק ושאלות נוספות בנושאים שזוהו לחיזוק.'
          };
        }
        return {
          title: 'אין שאלות לחיזוק בסינון הנוכחי',
          desc: `נושאים שזוהו לחיזוק: ${weakSkills.slice(0, 3).map(([s]) => s).join(' · ')}. מומלץ לרענן את המשפטים הרלוונטיים ב״משפטים וכלים״ או לתרגל "ציד באגים בהוכחות".`,
          extraActionHtml: `<button type="button" class="secondary-action-btn" id="emptyJumpModABtn">רענן ב״משפטים וכלים״</button>`,
          onMount(stage) {
            const btn = stage.querySelector('#emptyJumpModABtn');
            if (btn) btn.addEventListener('click', () => jumpToTheoremInModA(null, null, st));
          }
        };
      }
      if (st.statusFilter === 'mastered') {
        return {
          title: 'עדיין לא סומנו שאלות כשולט',
          desc: 'פתור שאלה על דף ולחץ "פתרתי לבד" כדי לסמן אותה במעקב.'
        };
      }
      if (st.statusFilter === 'focus') {
        return {
          title: 'אין עדיין שאלות שמורות',
          desc: 'לחץ על "שמור" בראש כל שאלה שתרצה לחזור אליה לפני הבוחן.'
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
            <span class="icon-slot adaptive-banner-icon">${window.CalcIcons.svg('target', { size: 16 })}</span>
            <span>${b.text}</span>
          </div>
          <div class="adaptive-banner-actions">
            ${b.showBugHuntLink && st.mode === 'mode1' ? `<button type="button" class="adaptive-banner-link" id="jumpBugHuntBtn">תרגל ציד באגים</button>` : ''}
            ${b.toolboxCardId ? `<button type="button" class="adaptive-banner-link" id="jumpToolboxModABtn"><span>רענן בארגז הכלים</span>${window.CalcIcons.svg('arrowUpRight', { size: 13 })}</button>` : ''}
            ${b.theorem ? `<button type="button" class="adaptive-banner-link" id="jumpTheoremModABtn"><span>רענן במשפטים וכלים: ${b.theorem}</span>${window.CalcIcons.svg('arrowUpRight', { size: 13 })}</button>` : ''}
          </div>
        </div>
      `;
    },

    renderBody(card, st) {
      if (st.mode === 'mode1') {
        const solutionRevealed = st.extra.revealLevel >= 3;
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
        if (!solutionRevealed) {
          const nextHintLabel = st.extra.revealLevel === 0 ? 'רמז 1 — כיוון' : 'רמז 2 — שלד';
          const hintDisabled = st.extra.revealLevel >= 2;
          const revealButton = '<button type="button" class="reveal-main-btn" id="revealFullBtn">הצג פתרון מלא</button>';
          const hintButton = `<button type="button" class="hint-step-btn" id="nextHintBtn" ${hintDisabled ? 'disabled' : ''}>${hintDisabled ? 'כל הרמזים הוצגו' : nextHintLabel}</button>`;
          controlsHTML = `
            <div class="reveal-controls${mobileLayout.matches ? ' open-question-mobile-controls' : ''}">
              ${mobileLayout.matches ? hintButton + revealButton : revealButton + hintButton}
            </div>
          `;
        } else {
          controlsHTML = `
            <div class="reveal-controls">
              <button type="button" class="hint-step-btn" id="hideAnswerBtn">הסתר תשובה</button>
            </div>
          `;
        }

        let solutionHTML = '';
        if (solutionRevealed) {
          const prevDiag = loadDiagLog()[card.id] || null;
          const prevStepSet = new Set((prevDiag && prevDiag.stepIndices) || []);
          const prevGraderFlag = Boolean(prevDiag && prevDiag.missedGrader);

          const stepsHTML = card.steps.map((s, idx) => {
            const wasStuck = prevStepSet.has(idx);
            return `
              <div class="sol-step ${wasStuck ? 'was-stuck-step' : ''}">
                <div class="sol-step-label">
                  <span>${idx + 1}. ${s.label}</span>
                  ${wasStuck ? `<span class="prev-stuck-pill">נתקעת כאן בעבר</span>` : ''}
                </div>
                <div class="stmt-eq" dir="ltr">$$${s.eq}$$</div>
              </div>
            `;
          }).join('');

          const prevNoteBannerHTML = prevDiag && prevDiag.note
            ? `<div class="prev-diag-note-banner"><strong>הערה ששמרת לעצמך בעבר:</strong> ${escapeAttr(prevDiag.note)}</div>`
            : '';

          const pdfInfo = OFFICIAL_PDF_MAP[card.id] || null;
          const pdfSafe = pdfInfo && isSafePdfPath(pdfInfo.file);
          const pdfPage = pdfSafe ? Math.max(1, parseInt(pdfInfo.page, 10) || 1) : 1;
          const pdfBarHTML = pdfSafe
            ? `
              <div class="official-pdf-bar">
                <button type="button" class="official-pdf-btn" id="openOfficialPdfBtn">
                  <span class="icon-slot">${window.CalcIcons.svg('fileText', { size: 15 })}</span>
                  <span>פתח פתרון פורמלי רשמי (עמ׳ ${pdfPage})</span>
                </button>
                <a href="${encodeURI(pdfInfo.file)}#page=${pdfPage}" target="_blank" rel="noopener noreferrer" class="official-pdf-newtab"><span>פתח PDF בכרטיסייה חדשה</span>${window.CalcIcons.svg('arrowUpRight', { size: 13 })}</a>
              </div>
            `
            : '';

          solutionHTML = `
            <div class="answer-sheet">
              ${prevNoteBannerHTML}
              <div class="solution-box">
                <div class="solution-header">
                  <span class="section-label" id="openSolutionHeading" tabindex="-1">פתרון פורמלי מלא (${card.exam}${card.examRef ? ` · ${card.examRef}` : ''})</span>
                  <span class="final-answer-pill">תשובה: ${card.finalAnswer}</span>
                </div>
                ${mobileLayout.matches ? '<p class="open-question-review-copy">השווה את מה שכתבת לפתרון וסמן איך הלך.</p>' : ''}
                ${stepsHTML}
                ${pdfBarHTML}
              </div>
              <div class="notes-card ${prevGraderFlag ? 'was-stuck-grader' : ''}">
                <div class="note-row">
                  <span class="note-tag tag-open">דגש בודק</span>
                  <span class="note-text">${card.graderNote}${prevGraderFlag ? ' <span class="prev-stuck-pill">נפלת כאן בעבר</span>' : ''}</span>
                </div>
              </div>
            </div>
          `;
        }

        return `
          <div class="card-prompt">
            ${mobileLayout.matches
              ? (solutionRevealed ? '' : '<div class="prompt-kicker">פתור על דף. אם נתקעת, פתח רמז.</div>')
              : '<div class="prompt-kicker">פתור על דף לבד (בלי רמזים) — ורק אחר כך בדוק מול הפתרון:</div>'}
            <div class="question-box">
              <div class="question-text">${card.question}</div>
              ${card.eq ? `<div class="eq-block">$$${card.eq}$$</div>` : ''}
            </div>
          </div>
          ${st.extra.revealLevel < 3 && hintsHTML.length ? `<div class="hints-stack">${hintsHTML.join('')}</div>` : ''}
          ${controlsHTML}
          ${solutionHTML}
        `;
      }

      // Mode 2: Proof Bug Hunt
      let hintBlock = '';
      if (!st.extra.bugAnswered) {
        hintBlock = st.extra.bugHintShown
          ? `<div class="hints-stack"><div class="hint-card"><div class="hint-card-title">רמז</div><div>${card.hint}</div></div></div>`
          : `<div class="hint-strip"><div class="hint-trigger-row"><button type="button" class="hint-btn" id="bugHintBtn">הצג רמז</button></div></div>`;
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
          <div class="reveal-controls">
            <button type="button" class="hint-step-btn" id="hideBugAnswerBtn">הסתר תשובה</button>
          </div>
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
        ${linesHTML}
        ${hintBlock}
        ${feedbackHTML}
      `;
    },

    renderExtraFooter(card, st) {
      if (!st.extra.stuckDiagOpen) return '';
      if (st.mode === 'mode1' && !this.canRate(card, st)) return '';
      const cardSkills = getCardSkills(card);
      const safePrimarySkill = escapeAttr(cardSkills[0]);

      if (st.mode === 'mode2') {
        return `
          <div class="stuck-diagnosis" id="stuckDiagnosisBox">
            <div class="stuck-diag-head">
              <span class="stuck-diag-title">מה בדיוק הפיל אותך בהוכחה?</span>
            </div>
            <div class="stuck-diag-chips">
              <button type="button" class="diag-chip diag-chip-grader" data-diag-skill="${safePrimarySkill}" data-diag-reason="grader">פספסתי תנאי סף / הצדקה חסרה</button>
              <button type="button" class="diag-chip" data-diag-skill="${safePrimarySkill}" data-diag-reason="technique">פספסתי קפיצה לוגית / משפט לא חוקי</button>
              <button type="button" class="diag-chip" data-diag-skill="${safePrimarySkill}" data-diag-reason="theorem">שכחתי את המשפט הרלוונטי</button>
              <button type="button" class="diag-chip diag-skip" data-diag-skill="${safePrimarySkill}" data-diag-reason="auto">דלג (זיהוי אוטומטי)</button>
            </div>
          </div>
        `;
      }

      const sel = st.extra.diagSelected || new Set();
      const solutionRevealed = st.extra.revealLevel >= 3;
      const stepChipsHTML = solutionRevealed
        ? (card.steps || []).map((step, idx) => {
          const key = `step:${idx}`;
          const active = sel.has(key);
          return `
            <button type="button" class="diag-toggle-chip ${active ? 'selected' : ''}" data-diag-key="${key}" aria-pressed="${active}">
              <span class="diag-check-box" aria-hidden="true">${active ? window.CalcIcons.svg('check', { size: 12 }) : ''}</span>
              <span class="diag-chip-text"><strong>שלב ${idx + 1}:</strong> ${truncateSafeMath(step.label, 78)}</span>
            </button>
          `;
        }).join('')
        : '';

      const graderKey = 'grader';
      const graderActive = sel.has(graderKey);
      const graderChipHTML = (solutionRevealed && card.graderNote)
        ? `
          <button type="button" class="diag-toggle-chip diag-chip-grader ${graderActive ? 'selected' : ''}" data-diag-key="${graderKey}" aria-pressed="${graderActive}">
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
        const active = sel.has(r.key);
        return `
          <button type="button" class="diag-toggle-chip is-compact ${active ? 'selected' : ''}" data-diag-key="${r.key}" aria-pressed="${active}">
            <span class="diag-check-box" aria-hidden="true">${active ? window.CalcIcons.svg('check', { size: 12 }) : ''}</span>
            <span>${r.label}</span>
          </button>
        `;
      }).join('');

      return `
        <div class="stuck-diagnosis" id="stuckDiagnosisBox">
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
              id="diagNoteInput"
              class="diag-note-input"
              placeholder="הערה קצרה לעצמי (אופציונלי — למשל: שכחתי להצדיק מכנה חיובי)..."
              value="${escapeAttr(st.extra.diagNote || '')}"
              autocomplete="off"
            />
          </div>
          <div class="diag-footer-actions">
            <button type="button" class="diag-submit-btn" id="submitDiagBtn"><span>שמור אבחון והמשך</span>${window.CalcIcons.svg('arrowLeft', { size: 14 })}</button>
            <button type="button" class="diag-chip diag-skip" id="skipDiagBtn">דלג (זיהוי אוטומטי)</button>
          </div>
        </div>
      `;
    },

    bindBodyEvents(stage, card, st) {
      const jumpBugHuntBtn = stage.querySelector('#jumpBugHuntBtn');
      if (jumpBugHuntBtn) jumpBugHuntBtn.addEventListener('click', () => window.DeckEngine.switchMode('mode2'));

      const jumpTheoremBtn = stage.querySelector('#jumpTheoremModABtn');
      if (jumpTheoremBtn && st.extra.adaptiveBanner) {
        jumpTheoremBtn.addEventListener('click', () => {
          jumpToTheoremInModA(st.extra.adaptiveBanner.theoremCardId, card, st, 'mode1');
        });
      }

      const jumpToolboxBtn = stage.querySelector('#jumpToolboxModABtn');
      if (jumpToolboxBtn && st.extra.adaptiveBanner) {
        jumpToolboxBtn.addEventListener('click', () => {
          jumpToTheoremInModA(st.extra.adaptiveBanner.toolboxCardId, card, st, 'mode2');
        });
      }

      const nextHintBtn = stage.querySelector('#nextHintBtn');
      if (nextHintBtn) {
        nextHintBtn.addEventListener('click', () => {
          if (st.extra.revealLevel < 2) {
            st.extra.revealLevel++;
            window.DeckEngine.renderCard();
          }
        });
      }

      const revealFullBtn = stage.querySelector('#revealFullBtn');
      if (revealFullBtn) {
        revealFullBtn.addEventListener('click', () => revealOpenSolution(st));
      }

      const hideAnswerBtn = stage.querySelector('#hideAnswerBtn');
      if (hideAnswerBtn) {
        hideAnswerBtn.addEventListener('click', () => {
          st.extra.revealLevel = 0;
          st.extra.stuckDiagOpen = false;
          window.DeckEngine.renderCard();
          if (mobileLayout.matches) document.getElementById('revealFullBtn')?.focus();
        });
      }

      const hideBugAnswerBtn = stage.querySelector('#hideBugAnswerBtn');
      if (hideBugAnswerBtn) {
        hideBugAnswerBtn.addEventListener('click', () => {
          st.extra.bugAnswered = false;
          st.extra.bugSelectedLine = null;
          st.extra.bugCorrect = null;
          st.extra.stuckDiagOpen = false;
          window.DeckEngine.renderCard();
        });
      }

      const openPdfBtn = stage.querySelector('#openOfficialPdfBtn');
      if (openPdfBtn && OFFICIAL_PDF_MAP[card.id]) {
        openPdfBtn.addEventListener('click', () => {
          openOfficialPdfModal(card, OFFICIAL_PDF_MAP[card.id]);
        });
      }

      const bugHintBtn = stage.querySelector('#bugHintBtn');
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
          const ok = (idx === card.flawIndex);
          st.extra.bugSelectedLine = idx;
          st.extra.bugAnswered = true;
          st.extra.bugCorrect = ok;
          st.masteryMap[card.id] = ok ? 'mastered' : 'review';
          if (ok) ModuleB.onAfterRate(card, 'mastered', st);
          window.DeckEngine.saveState();
          if (window.CalcStudyPlan && window.CalcStudyPlan.recordCardRating) {
            window.CalcStudyPlan.recordCardRating('modB', st.mode, card.id, ok ? 'mastered' : 'review');
          }
          window.DeckEngine.updateCounters();
          window.DeckEngine.renderCard();
        });
      });

      // Mode 2 single-click diagnosis chips
      stage.querySelectorAll('.diag-chip[data-diag-reason]').forEach(btn => {
        btn.addEventListener('click', () => {
          submitStuckDiagnosis(
            btn.getAttribute('data-diag-skill'),
            btn.getAttribute('data-diag-reason'),
            card,
            st
          );
        });
      });

      // Mode 1 multi-select step-specific diagnosis
      stage.querySelectorAll('.diag-toggle-chip[data-diag-key]').forEach(btn => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-diag-key');
          st.extra.diagSelected = st.extra.diagSelected || new Set();
          if (st.extra.diagSelected.has(key)) st.extra.diagSelected.delete(key);
          else st.extra.diagSelected.add(key);
          const active = st.extra.diagSelected.has(key);
          btn.classList.toggle('selected', active);
          btn.setAttribute('aria-pressed', String(active));
          const box = btn.querySelector('.diag-check-box');
          if (box) box.innerHTML = active ? window.CalcIcons.svg('check', { size: 12 }) : '';
        });
      });

      const diagNoteInput = stage.querySelector('#diagNoteInput');
      if (diagNoteInput) {
        diagNoteInput.addEventListener('input', e => {
          st.extra.diagNote = e.target.value;
        });
        diagNoteInput.addEventListener('keydown', e => {
          if (e.key === 'Enter') {
            e.preventDefault();
            const sub = stage.querySelector('#submitDiagBtn');
            if (sub) sub.click();
          }
        });
      }

      const submitDiagBtn = stage.querySelector('#submitDiagBtn');
      if (submitDiagBtn) {
        submitDiagBtn.addEventListener('click', () => {
          const sel = st.extra.diagSelected || new Set();
          const note = String(st.extra.diagNote || '').trim();
          const primarySkill = getCardSkills(card)[0];

          const stepIndices = [];
          const items = [];
          sel.forEach(k => {
            if (k.startsWith('step:')) {
              const idx = Number(k.slice(5));
              if (!Number.isNaN(idx) && card.steps && card.steps[idx]) {
                stepIndices.push(idx);
                items.push(`שלב ${idx + 1}: ${truncateSafeMath(card.steps[idx].label, 80)}`);
              }
            } else if (k === 'grader') {
              items.push(`דגש בודק: ${truncateSafeMath(card.graderNote || '', 90)}`);
            } else if (k === 'trigger') {
              items.push('זיהוי הכלי הפותח');
            } else if (k === 'theorem') {
              items.push('ניסוח משפט / תנאי סף');
            } else if (k === 'algebra') {
              items.push('טעות אלגברה / חישוב');
            }
          });
          stepIndices.sort((a, b) => a - b);

          if (items.length > 0 || note) {
            setCardDiag(card.id, {
              stepIndices,
              missedGrader: sel.has('grader'),
              items,
              note,
              ts: Date.now()
            });
          }

          // Determine best primary remediation reason from selected items
          let primaryReason = 'auto';
          if (sel.has('grader') && stepIndices.length === 0 && !sel.has('trigger') && !sel.has('theorem')) {
            primaryReason = 'grader';
          } else if (sel.has('trigger')) {
            primaryReason = 'trigger';
          } else if (sel.has('theorem')) {
            primaryReason = 'theorem';
          } else if (stepIndices.length > 0) {
            primaryReason = 'technique';
          } else if (sel.has('algebra')) {
            primaryReason = 'algebra';
          }

          if (sel.has('grader')) addGraderMiss(card.id);
          submitStuckDiagnosis(primarySkill, primaryReason, card, st);
        });
      }

      const skipDiagBtn = stage.querySelector('#skipDiagBtn');
      if (skipDiagBtn) {
        skipDiagBtn.addEventListener('click', () => {
          submitStuckDiagnosis(getCardSkills(card)[0], 'auto', card, st);
        });
      }
    },

    renderMobilePrimaryAction(card, st) {
      if (st.mode === 'mode1') return '<span class="sticky-hint-text">פתרון עצמאי</span>';
      if (st.mode !== 'mode2') return '';
      return `
        <button type="button" class="hint-btn" id="mobBugHintBtn" ${st.extra.bugHintShown ? 'disabled' : ''}>${st.extra.bugHintShown ? 'רמז הוצג' : 'הצג רמז'}</button>
      `;
    },

    bindMobilePrimaryAction(bar, card, st) {
      if (st.mode !== 'mode2') return;
      const h = bar.querySelector('#mobBugHintBtn');
      if (h) {
        h.addEventListener('click', () => {
          st.extra.bugHintShown = true;
          window.DeckEngine.renderCard();
        });
      }
    },

    handleKeyDown(e, card, st) {
      if (st.mode === 'mode1') {
        if (e.code === 'Space' && st.extra.revealLevel < 3) {
          e.preventDefault();
          revealOpenSolution(st);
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
      const allOpenCards = getData().MODE1_CARDS || [];
      const diagLog = loadDiagLog();
      const graderMissIds = loadGraderMisses();

      // Merge per-question diagnosis log + legacy graderMissIds into one unified list
      const loggedCardIds = Array.from(new Set([
        ...Object.keys(diagLog).sort((a, b) => (diagLog[b].ts || 0) - (diagLog[a].ts || 0)),
        ...graderMissIds
      ]));
      const loggedCards = loggedCardIds
        .map(id => {
          const cardObj = allOpenCards.find(c => c.id === id);
          if (!cardObj) return null;
          const diag = diagLog[id] || {
            items: cardObj.graderNote ? [`דגש בודק: ${cardObj.graderNote}`] : [],
            note: ''
          };
          return { card: cardObj, diag };
        })
        .filter(Boolean);

      if (weakSkills.length === 0 && loggedCards.length === 0) {
        container.classList.add('hidden');
        container.innerHTML = '';
        return;
      }

      const source = this.getSourceCards(st.mode);
      container.classList.remove('hidden');

      const skillsHtml = weakSkills.length > 0
        ? `
          <div class="weakness-map-head">
            <span class="weakness-map-head-title">
              ${window.CalcIcons.svg('target', { size: 16 })}
              <span>מפת נקודות התורפה שלך (שאלות אחרות לחיזוק)</span>
            </span>
            <button type="button" class="text-link-btn" id="clearWeaknessBtn">נקה מפה</button>
          </div>
          <div class="weakness-items">
            ${weakSkills.slice(0, 4).map(([skill, score]) => {
              const availCount = source.filter(c => getCardSkills(c).includes(skill) && st.masteryMap[c.id] !== 'mastered' && !isStuckStatus(st.masteryMap[c.id])).length;
              const thId = getTheoremCardId({ relatedTheorem: skill, topic: skill, skills: [skill] });
              const safeSkill = escapeAttr(skill);
              return `
                <div class="weakness-row">
                  <div class="weakness-row-info">
                    <span class="weakness-skill-name">${safeSkill}</span>
                    <span class="weakness-skill-meta">עוצמת חולשה: ${score} · ${availCount > 0 ? `${availCount} שאלות אחרות זמינות לתרגול` : 'עברת על כל השאלות בנושא — רענן ב״משפטים וכלים״'}</span>
                  </div>
                  ${availCount > 0
                    ? `<button type="button" class="weakness-action-btn" data-practice-skill="${safeSkill}">תרגל עכשיו</button>`
                    : `<button type="button" class="weakness-action-btn" data-refresh-th="${escapeAttr(thId || '')}"><span>רענן ב״משפטים וכלים״</span>${window.CalcIcons.svg('arrowUpRight', { size: 12 })}</button>`
                  }
                </div>
              `;
            }).join('')}
          </div>
        `
        : '';

      const graderMissesHtml = loggedCards.length > 0
        ? `
          <div class="grader-misses-box">
            <div class="weakness-map-head">
              <span class="weakness-map-head-title">
                ${window.CalcIcons.svg('alertCircle', { size: 15 })}
                <span>יומן נקודות נפילה ודגשי בודק (${loggedCards.length})</span>
              </span>
              <button type="button" class="text-link-btn" id="clearGraderMissesBtn">נקה יומן</button>
            </div>
            <div class="grader-misses-list">
              ${loggedCards.slice(0, 8).map(({ card: c, diag }) => `
                <div class="grader-miss-row">
                  <div class="grader-miss-body">
                    <div class="grader-miss-title">${c.shortTitle || c.examRef}</div>
                    ${(diag.items || []).map(it => `<div class="grader-miss-note">• ${escapeAttr(it)}</div>`).join('')}
                    ${diag.note ? `<div class="grader-miss-personal">הערה שלך: ${escapeAttr(diag.note)}</div>` : ''}
                  </div>
                  <div class="grader-miss-actions">
                    <button type="button" class="weakness-action-btn" data-jump-miss="${escapeAttr(c.id)}">פתח שאלה</button>
                    <button type="button" class="text-link-btn" data-dismiss-miss="${escapeAttr(c.id)}" title="הפנמתי" aria-label="סמן שהופנם">${window.CalcIcons.svg('check', { size: 14 })}</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        `
        : '';

      container.innerHTML = `${skillsHtml}${graderMissesHtml}`;
      renderKaTeX(container);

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

      const clearGraderBtn = document.getElementById('clearGraderMissesBtn');
      if (clearGraderBtn) {
        clearGraderBtn.addEventListener('click', () => {
          saveGraderMisses([]);
          saveDiagLog({});
          this.renderWeaknessMap(container, st);
          showToast('יומן נקודות הנפילה נוקה');
        });
      }

      container.querySelectorAll('[data-jump-miss]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-jump-miss');
          window.DeckEngine.closeIndexModal();
          window.DeckEngine.jumpToCardInCurrentModule(id, true);
        });
      });

      container.querySelectorAll('[data-dismiss-miss]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-dismiss-miss');
          removeGraderMiss(id);
          removeCardDiag(id);
          this.renderWeaknessMap(container, st);
        });
      });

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
      if (!card.exam) return card.topic || '';
      return card.examRef ? `${card.exam} (${card.examRef}) · ${card.topic}` : `${card.exam} · ${card.topic}`;
    },

    getSearchText(card) {
      return `${card.title || ''} ${card.question || ''} ${card.prompt || ''} ${card.topic || ''} ${card.exam || ''} ${card.examRef || ''} ${(card.skills || []).join(' ')}`;
    },

    hasOfficialPdf(card) {
      return Boolean(card && card.id && OFFICIAL_PDF_MAP[card.id]);
    },

    openOfficialPdf(card) {
      const pdfInfo = card && card.id ? OFFICIAL_PDF_MAP[card.id] : null;
      if (pdfInfo) openOfficialPdfModal(card, pdfInfo);
    }
  };

  window.CalcModules = window.CalcModules || {};
  window.CalcModules.modB = ModuleB;

  mobileLayout.addEventListener('change', () => {
    const { module, mode } = document.body.dataset;
    if (module === 'modB' && mode === 'mode1') window.DeckEngine.renderCard();
  });
})();
