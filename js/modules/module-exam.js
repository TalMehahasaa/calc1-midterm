// =========================================================================
// Unified Exam Practice Module (Merges Module B + Module C in UX)
// Modes:
//   mode1: שאלות פתוחות ממבחני עבר (Module B mode1)
//   mode2: ציד באגים בהוכחות (Module B mode2)
//   mode3: נכון או מלכודת? (Module C mode1)
//   mode4: סימולטור אמריקאי (Module C mode2)
// Preserves 100% backwards-compatible localStorage & Cloud Sync keys.
// =========================================================================
(function () {
  'use strict';

  const { STORAGE_KEYS, StorageAdapter } = window.CalcStorage;

  const MODE_MAP = {
    mode1: { subMod: 'modB', subMode: 'mode1', label: 'שאלות פתוחות', fullLabel: 'שאלות פתוחות ממבחני עבר' },
    mode2: { subMod: 'modB', subMode: 'mode2', label: 'ציד באגים', fullLabel: 'ציד באגים בהוכחות' },
    mode3: { subMod: 'modC', subMode: 'mode1', label: 'נכון / מלכודת', fullLabel: 'נכון או מלכודת?' },
    mode4: { subMod: 'modC', subMode: 'mode2', label: 'אמריקאיות', fullLabel: 'סימולטור אמריקאי ממבחני עבר' }
  };

  function getSubInfo(mode) {
    return MODE_MAP[mode] || MODE_MAP.mode1;
  }

  function getSubMod(mode) {
    const info = getSubInfo(mode);
    return window.CalcModules[info.subMod];
  }

  function getCardIdSets() {
    const dB = window.CalcData.modB;
    const dC = window.CalcData.modC;
    const bIds = new Set([...(dB.MODE1_CARDS || []), ...(dB.MODE2_CARDS || [])].map(c => c.id));
    const cIds = new Set([...(dC.TF_CARDS || []), ...(dC.MCQ_CARDS || [])].map(c => c.id));
    return { bIds, cIds };
  }

  function createSubStateProxy(st, mode) {
    const info = getSubInfo(mode || st.mode);
    return new Proxy(st, {
      get(target, prop) {
        if (prop === 'mode') return info.subMode;
        if (prop === 'extra') return target.extra[info.subMod];
        if (prop === 'weaknessMap') return info.subMod === 'modC' ? target._weaknessMapC : target._weaknessMapB;
        return target[prop];
      },
      set(target, prop, value) {
        if (prop === 'mode') {
          // Map subMode switch (e.g. jumpBugHuntBtn switching modB mode1 -> mode2) back to modExam mode
          if (info.subMod === 'modB') {
            target.mode = value === 'mode2' ? 'mode2' : 'mode1';
          } else {
            target.mode = value === 'mode2' ? 'mode4' : 'mode3';
          }
          return true;
        }
        if (prop === 'extra') {
          target.extra[info.subMod] = value;
          return true;
        }
        if (prop === 'weaknessMap') {
          if (info.subMod === 'modC') target._weaknessMapC = value || {};
          else target._weaknessMapB = value || {};
          return true;
        }
        target[prop] = value;
        return true;
      }
    });
  }

  function loadUnifiedStorage() {
    const focusB = StorageAdapter.getJSON(STORAGE_KEYS.modB.FOCUS, []);
    const focusC = StorageAdapter.getJSON(STORAGE_KEYS.modC.FOCUS, []);
    const masteryB = StorageAdapter.getJSON(STORAGE_KEYS.modB.MASTERY, {});
    const masteryC = StorageAdapter.getJSON(STORAGE_KEYS.modC.MASTERY, {});
    const weakB = StorageAdapter.getJSON(STORAGE_KEYS.modB.WEAKNESS, {});
    const weakC = StorageAdapter.getJSON(STORAGE_KEYS.modC.WEAKNESS, {});

    return {
      focusSet: new Set([...focusB, ...focusC]),
      masteryMap: Object.assign({}, masteryB, masteryC),
      weaknessMapB: Object.assign({}, weakB),
      weaknessMapC: Object.assign({}, weakC)
    };
  }

  function saveUnifiedStorage(st) {
    const { bIds, cIds } = getCardIdSets();

    const focusB = [];
    const focusC = [];
    st.focusSet.forEach(id => {
      if (cIds.has(id)) focusC.push(id);
      else focusB.push(id);
    });

    const masteryB = {};
    const masteryC = {};
    Object.entries(st.masteryMap || {}).forEach(([id, val]) => {
      if (cIds.has(id)) masteryC[id] = val;
      else if (bIds.has(id)) masteryB[id] = val;
    });

    StorageAdapter.setJSON(STORAGE_KEYS.modB.FOCUS, focusB);
    StorageAdapter.setJSON(STORAGE_KEYS.modC.FOCUS, focusC);
    StorageAdapter.setJSON(STORAGE_KEYS.modB.MASTERY, masteryB);
    StorageAdapter.setJSON(STORAGE_KEYS.modC.MASTERY, masteryC);

    const cleanWeakB = {};
    Object.entries(st._weaknessMapB || {}).forEach(([k, v]) => {
      if (v > 0) cleanWeakB[k] = v;
    });
    const cleanWeakC = {};
    Object.entries(st._weaknessMapC || {}).forEach(([k, v]) => {
      if (v > 0) cleanWeakC[k] = v;
    });
    StorageAdapter.setJSON(STORAGE_KEYS.modB.WEAKNESS, cleanWeakB);
    StorageAdapter.setJSON(STORAGE_KEYS.modC.WEAKNESS, cleanWeakC);
  }

  const ModuleExam = {
    id: 'modExam',
    title: 'שאלות בוחן — חדו״א 1ת',
    subtitle: 'פתוחות (52 נק׳), ציד באגים, נכון/מלכודת ואמריקאיות (48 נק׳)',
    indexBtnLabel: 'כל השאלות',
    indexModalTitle: 'כל השאלות ומעקב שליטה',
    searchPlaceholder: 'חפש לפי מבחן, נושא או מילה בשאלה...',
    blindLabel: 'מצב עיוור (ללא נושא ומקור)',
    examsLabel: 'סנן לפי מקור',
    examsShortLabel: 'מקורות',
    progressNoun: 'שליטה',
    itemUnit: 'שאלות',
    itemSingular: 'שאלה',
    badgeMastered: 'שולט',
    badgeReview: 'לחיזוק',
    showBankButton: true,
    storageKeys: STORAGE_KEYS.modB,

    modes: {
      mode1: { label: MODE_MAP.mode1.label },
      mode2: { label: MODE_MAP.mode2.label },
      mode3: { label: MODE_MAP.mode3.label },
      mode4: { label: MODE_MAP.mode4.label }
    },

    statusLabels: {
      all: 'הכל',
      unmastered: 'טרם נשלט',
      review: 'לחיזוק',
      mastered: 'שולט',
      focus: 'למיקוד'
    },

    getModeConfig(mode) {
      const sub = getSubMod(mode);
      return {
        badgeMastered: sub.badgeMastered,
        badgeReview: sub.badgeReview,
        ratingLabels: sub.ratingLabels,
        ratingToast: sub.ratingToast,
        statusLabels: sub.statusLabels,
        progressNoun: sub.progressNoun,
        examsLabel: sub.examsLabel,
        examsShortLabel: sub.examsShortLabel,
        showBankButton: true
      };
    },

    loadState(st) {
      const loaded = loadUnifiedStorage();
      st.focusSet = loaded.focusSet;
      st.masteryMap = loaded.masteryMap;
      st._weaknessMapB = loaded.weaknessMapB;
      st._weaknessMapC = loaded.weaknessMapC;
      Object.defineProperty(st, 'weaknessMap', {
        configurable: true,
        enumerable: true,
        get() {
          return getSubInfo(st.mode).subMod === 'modC' ? st._weaknessMapC : st._weaknessMapB;
        },
        set(val) {
          if (getSubInfo(st.mode).subMod === 'modC') st._weaknessMapC = val || {};
          else st._weaknessMapB = val || {};
        }
      });
    },

    saveState(st) {
      saveUnifiedStorage(st);
    },

    getSourceCards(mode) {
      const info = getSubInfo(mode);
      return getSubMod(mode).getSourceCards(info.subMode);
    },

    getTopics(mode) {
      const info = getSubInfo(mode);
      return getSubMod(mode).getTopics(info.subMode);
    },

    getExams(mode) {
      const info = getSubInfo(mode);
      const sub = getSubMod(mode);
      return sub.getExams ? sub.getExams(info.subMode) : [];
    },

    createExtraState() {
      return {
        modB: window.CalcModules.modB.createExtraState(),
        modC: window.CalcModules.modC.createExtraState()
      };
    },

    resetCardState(st, keepBanner) {
      window.CalcModules.modB.resetCardState(createSubStateProxy(st, 'mode1'), keepBanner);
      window.CalcModules.modC.resetCardState(createSubStateProxy(st, 'mode3'), keepBanner);
    },

    isRevealed(card, st) {
      return getSubMod(st.mode).isRevealed(card, createSubStateProxy(st));
    },

    forceReveal(st) {
      getSubMod(st.mode).forceReveal(createSubStateProxy(st));
    },

    canRate(card, st) {
      return getSubMod(st.mode).canRate(card, createSubStateProxy(st));
    },

    matchesReviewFilter(card, st) {
      const sub = getSubMod(st.mode);
      if (sub.matchesReviewFilter) return sub.matchesReviewFilter(card, createSubStateProxy(st));
      return window.DeckEngine.isReviewStatus(st.masteryMap[card.id]);
    },

    getReviewCount(filteredBase, st) {
      const sub = getSubMod(st.mode);
      if (sub.getReviewCount) return sub.getReviewCount(filteredBase, createSubStateProxy(st));
      return filteredBase.filter(c => window.DeckEngine.isReviewStatus(st.masteryMap[c.id])).length;
    },

    buildReviewDeck(filteredBase, st) {
      const sub = getSubMod(st.mode);
      if (sub.buildReviewDeck) return sub.buildReviewDeck(filteredBase, createSubStateProxy(st));
      return filteredBase.filter(c => window.DeckEngine.isReviewStatus(st.masteryMap[c.id]));
    },

    onReviewClick(card, st) {
      const sub = getSubMod(st.mode);
      if (sub.onReviewClick) {
        sub.onReviewClick(card, createSubStateProxy(st));
      } else {
        window.DeckEngine.rateCurrent('review');
      }
    },

    onAfterRate(card, status, st) {
      const sub = getSubMod(st.mode);
      if (sub.onAfterRate) sub.onAfterRate(card, status, createSubStateProxy(st));
    },

    getRatingButtonClasses(card, st) {
      const sub = getSubMod(st.mode);
      return sub.getRatingButtonClasses ? sub.getRatingButtonClasses(card, createSubStateProxy(st)) : {};
    },

    getEmptyStateInfo(st) {
      return getSubMod(st.mode).getEmptyStateInfo(createSubStateProxy(st));
    },

    renderTopBanner(card, st) {
      const sub = getSubMod(st.mode);
      return sub.renderTopBanner ? sub.renderTopBanner(card, createSubStateProxy(st)) : '';
    },

    renderBody(card, st) {
      return getSubMod(st.mode).renderBody(card, createSubStateProxy(st));
    },

    renderExtraFooter(card, st) {
      const sub = getSubMod(st.mode);
      return sub.renderExtraFooter ? sub.renderExtraFooter(card, createSubStateProxy(st)) : '';
    },

    bindBodyEvents(stage, card, st) {
      const sub = getSubMod(st.mode);
      if (sub.bindBodyEvents) sub.bindBodyEvents(stage, card, createSubStateProxy(st));
    },

    renderMobilePrimaryAction(card, st) {
      const sub = getSubMod(st.mode);
      return sub.renderMobilePrimaryAction ? sub.renderMobilePrimaryAction(card, createSubStateProxy(st)) : '';
    },

    bindMobilePrimaryAction(bar, card, st) {
      const sub = getSubMod(st.mode);
      if (sub.bindMobilePrimaryAction) sub.bindMobilePrimaryAction(bar, card, createSubStateProxy(st));
    },

    handleKeyDown(e, card, st) {
      const sub = getSubMod(st.mode);
      return sub.handleKeyDown ? sub.handleKeyDown(e, card, createSubStateProxy(st)) : false;
    },

    renderWeaknessMap(container, st) {
      const sub = getSubMod(st.mode);
      if (sub.renderWeaknessMap) {
        sub.renderWeaknessMap(container, createSubStateProxy(st));
      }
    },

    getIndexTitle(card) {
      const sub = getSubMod(window.DeckEngine.getActiveState().mode);
      return sub.getIndexTitle ? sub.getIndexTitle(card) : (card.title || card.question || card.prompt || '');
    },

    getIndexMeta(card) {
      const sub = getSubMod(window.DeckEngine.getActiveState().mode);
      return sub.getIndexMeta ? sub.getIndexMeta(card) : (card.topic || '');
    },

    getSearchText(card) {
      const sub = getSubMod(window.DeckEngine.getActiveState().mode);
      return sub.getSearchText ? sub.getSearchText(card) : `${card.title || ''} ${card.topic || ''}`;
    },

    getPlanRecordMeta(mode) {
      const info = getSubInfo(mode);
      return { modId: info.subMod, mode: info.subMode };
    },

    getBodyStyleMeta(mode) {
      const info = getSubInfo(mode);
      return { dataModule: info.subMod, dataMode: info.subMode };
    }
  };

  window.CalcModules = window.CalcModules || {};
  window.CalcModules.modExam = ModuleExam;
})();
