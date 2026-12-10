// =========================================================================
// Shared Flashcard & Practice Deck Engine (Used by Modules A, B, and C)
// =========================================================================
(function () {
  'use strict';

  const { StorageAdapter } = window.CalcStorage;
  const {
    showToast,
    shuffleArray,
    renderKaTeX,
    scrollCardIntoViewIfNeeded,
    bindSwipe,
    closeAllPopovers,
    createTabPill,
    escapeAttr,
    openModal,
    closeModal,
    isAnyModalOpen,
    confirmDialog
  } = window.CalcUtils;

  const moduleStates = {};
  let activeMod = null;
  let activeState = null;
  let returnToContext = null;
  let modePill = null;
  let delegate = null;
  let readingCategory = 'theorems';

  function setDelegate(nextDelegate) {
    delegate = nextDelegate || null;
  }

  function getModeCfg(mod, mode) {
    if (mod && mod.getModeConfig) {
      return Object.assign({}, mod, mod.getModeConfig(mode));
    }
    return mod || {};
  }

  function isReviewStatus(val) {
    return val === 'review' || val === 'stuck';
  }

  function matchesReviewFilter(card, mod, st) {
    const status = st.masteryMap[card.id];
    return isReviewStatus(status) ||
      (status !== 'mastered' && mod.isRecommendedForReview?.(card, st));
  }

  function ensureModuleState(mod) {
    if (!moduleStates[mod.id]) {
      const keys = mod.storageKeys;
      const st = {
        mode: 'mode1',
        blindMix: true,
        statusFilter: mod.id === 'modExam' ? 'unmastered' : 'all',
        selectedTopics: new Set(mod.getTopics('mode1')),
        selectedExams: new Set(mod.getExams ? mod.getExams('mode1') : []),
        cardIdsFilter: null,
        deck: [],
        currentIndex: 0,
        roundFinished: false,
        focusSet: new Set(StorageAdapter.getJSON(keys.FOCUS, [])),
        masteryMap: StorageAdapter.getJSON(keys.MASTERY, {}),
        subMasteryMap: keys.SUBMASTERY ? StorageAdapter.getJSON(keys.SUBMASTERY, {}) : {},
        weaknessMap: keys.WEAKNESS ? StorageAdapter.getJSON(keys.WEAKNESS, {}) : {},
        extra: mod.createExtraState ? mod.createExtraState() : {}
      };
      if (mod.loadState) {
        mod.loadState(st);
      }
      moduleStates[mod.id] = st;
    } else {
      // Refresh storage-backed maps in case of reset or cross-module update
      const keys = mod.storageKeys;
      const st = moduleStates[mod.id];
      if (mod.loadState) {
        mod.loadState(st);
      } else {
        st.focusSet = new Set(StorageAdapter.getJSON(keys.FOCUS, []));
        st.masteryMap = StorageAdapter.getJSON(keys.MASTERY, {});
        if (keys.SUBMASTERY) st.subMasteryMap = StorageAdapter.getJSON(keys.SUBMASTERY, {});
        if (keys.WEAKNESS) st.weaknessMap = StorageAdapter.getJSON(keys.WEAKNESS, {});
      }
    }
    return moduleStates[mod.id];
  }

  function saveState() {
    if (delegate && delegate.saveState) {
      delegate.saveState();
      return;
    }
    if (!activeMod || !activeState) return;
    if (activeMod.saveState) {
      activeMod.saveState(activeState);
      return;
    }
    const keys = activeMod.storageKeys;
    StorageAdapter.setJSON(keys.FOCUS, Array.from(activeState.focusSet));
    StorageAdapter.setJSON(keys.MASTERY, activeState.masteryMap);
    if (keys.SUBMASTERY) StorageAdapter.setJSON(keys.SUBMASTERY, activeState.subMasteryMap);
    if (keys.WEAKNESS) StorageAdapter.setJSON(keys.WEAKNESS, activeState.weaknessMap);
  }

  function getSourceCards() {
    return activeMod.getSourceCards(activeState.mode);
  }

  function resetCardInteractionState(keepBanner) {
    if (delegate && delegate.resetCardInteractionState) {
      delegate.resetCardInteractionState(keepBanner);
      return;
    }
    if (activeMod && activeMod.resetCardState) {
      activeMod.resetCardState(activeState, !!keepBanner);
    }
  }

  function matchesFilters(card, ignoreStatus) {
    if (activeState.cardIdsFilter && !activeState.cardIdsFilter.has(card.id)) {
      return false;
    }
    const modeTopics = activeMod.getTopics(activeState.mode);
    if (modeTopics.length > 0 && card.topic && !activeState.selectedTopics.has(card.topic)) {
      return false;
    }
    if (activeMod.getExams) {
      const modeExams = activeMod.getExams(activeState.mode);
      if (modeExams.length > 0 && card.exam && !activeState.selectedExams.has(card.exam)) {
        return false;
      }
    }
    if (ignoreStatus) return true;

    return matchesStatus(card, activeState.statusFilter, activeMod, activeState);
  }

  function matchesStatus(card, statusFilter, mod, st) {
    const mastery = st.masteryMap[card.id];
    if (statusFilter === 'unmastered') return mastery !== 'mastered';
    if (statusFilter === 'review') return matchesReviewFilter(card, mod, st);
    if (statusFilter === 'mastered') return mastery === 'mastered';
    if (statusFilter === 'focus') return st.focusSet.has(card.id);
    return true;
  }

  function syncHeaderAndChrome(instantPill = false) {
    const mod = activeMod;
    const st = activeState;
    const cfg = getModeCfg(mod, st.mode);

    const styleMeta = mod.getBodyStyleMeta
      ? mod.getBodyStyleMeta(st.mode)
      : { dataModule: mod.id, dataMode: st.mode };
    document.body.setAttribute('data-module', styleMeta.dataModule);
    document.body.setAttribute('data-mode', styleMeta.dataMode);

    document.getElementById('modTitle').textContent = mod.title;
    document.getElementById('openReadingBtn').classList.toggle('hidden', mod.id !== 'modA');
    document.getElementById('openIndexBtn').textContent = mod.indexBtnLabel || 'כל השאלות';
    document.getElementById('indexModalTitle').textContent = mod.indexModalTitle || 'כל השאלות ומעקב שליטה';
    document.getElementById('indexSearchInput').placeholder = mod.searchPlaceholder || 'חפש לפי נושא, מבחן או מילות מפתח...';

    // Mode tabs
    document.getElementById('tabMode1Label').textContent = mod.modes.mode1.label;
    document.getElementById('tabMode2Label').textContent = mod.modes.mode2.label;

    const t1 = document.getElementById('tabMode1');
    const t2 = document.getElementById('tabMode2');
    const t3 = document.getElementById('tabMode3');
    const t4 = document.getElementById('tabMode4');
    const switcher = document.getElementById('modeSwitcher');
    const hasMode3 = Boolean(mod.modes.mode3);
    const hasMode4 = Boolean(mod.modes.mode4);

    t1.classList.toggle('active', st.mode === 'mode1');
    t1.setAttribute('aria-selected', String(st.mode === 'mode1'));
    t2.classList.toggle('active', st.mode === 'mode2');
    t2.setAttribute('aria-selected', String(st.mode === 'mode2'));

    if (t3) {
      t3.classList.toggle('hidden', !hasMode3);
      if (hasMode3) {
        document.getElementById('tabMode3Label').textContent = mod.modes.mode3.label;
        t3.classList.toggle('active', st.mode === 'mode3');
        t3.setAttribute('aria-selected', String(st.mode === 'mode3'));
      }
    }
    if (t4) {
      t4.classList.toggle('hidden', !hasMode4);
      if (hasMode4) {
        document.getElementById('tabMode4Label').textContent = mod.modes.mode4.label;
        t4.classList.toggle('active', st.mode === 'mode4');
        t4.setAttribute('aria-selected', String(st.mode === 'mode4'));
      }
    }
    if (switcher) {
      switcher.classList.toggle('has-three-modes', hasMode3 && !hasMode4);
      switcher.classList.toggle('has-four-modes', hasMode4);
    }
    syncModeTabCounts();
    if (modePill) modePill.update(instantPill);

    // Blind toggle
    const blindToggle = document.getElementById('blindMixToggle');
    blindToggle.checked = st.blindMix;
    document.getElementById('blindToggleLabel').textContent = cfg.blindLabel || 'מצב עיוור (ללא נושא ומקור)';

    // Exams dropdown visibility (only for modules with exams in current mode)
    const examsWrap = document.getElementById('examsDropdownWrap');
    const modeExams = mod.getExams ? mod.getExams(st.mode) : [];
    examsWrap.classList.toggle('hidden', modeExams.length === 0);
    const examsHead = document.getElementById('examsPopoverTitle');
    if (examsHead) examsHead.textContent = cfg.examsLabel || 'סנן לפי מבחן / מקור';

    // Counterexample bank button visibility
    const bankBtn = document.getElementById('openBankBtn');
    bankBtn.classList.toggle('hidden', !cfg.showBankButton);

    // Status pill labels
    const labels = cfg.statusLabels || {};
    document.getElementById('pillLabelAll').textContent = labels.all || 'הכל';
    document.getElementById('pillLabelUnmastered').textContent = labels.unmastered || 'טרם נשלט';
    document.getElementById('pillLabelReview').textContent = labels.review || 'לחיזוק';
    document.getElementById('pillLabelMastered').textContent = labels.mastered || 'שולט';
    document.getElementById('pillLabelFocus').textContent = labels.focus || 'שמורים';

    syncStatusPills();
  }

  function getModeTabCount(mode) {
    const mod = activeMod;
    if (!mod || !mod.modes[mode]) return 0;
    return mod.getSourceCards(mode).length;
  }

  function syncModeTabCounts() {
    if (!activeMod) return;
    document.getElementById('mode1Total').textContent = getModeTabCount('mode1');
    document.getElementById('mode2Total').textContent = getModeTabCount('mode2');
    if (activeMod.modes.mode3) {
      document.getElementById('mode3Total').textContent = getModeTabCount('mode3');
    }
    if (activeMod.modes.mode4) {
      document.getElementById('mode4Total').textContent = getModeTabCount('mode4');
    }
  }

  function syncStatusPills() {
    document.querySelectorAll('#statusPillsRow .pill-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-status') === activeState.statusFilter);
    });
  }

  function renderFilterMenus() {
    const mod = activeMod;
    const st = activeState;
    const source = getSourceCards();

    // 1. Exams / Sources menu
    const examsListEl = document.getElementById('examsMenuList');
    const examsBtnLabel = document.getElementById('examsBtnLabel');
    const modeExams = mod.getExams ? mod.getExams(st.mode) : [];

    if (modeExams.length > 0) {
      examsListEl.innerHTML = modeExams.map(ex => {
        const count = source.filter(c => c.exam === ex).length;
        const selected = st.selectedExams.has(ex);
        const safeEx = escapeAttr(ex);
        return `
          <div class="menu-row ${selected ? 'selected' : ''}" data-exam="${safeEx}">
            <button type="button" class="menu-check-btn" data-toggle-exam="${safeEx}">
              <span class="menu-checkbox">${selected ? window.CalcIcons.svg('check', { size: 12 }) : ''}</span>
              <span class="menu-name">${safeEx}</span>
              <span class="menu-count">${count}</span>
            </button>
            <button type="button" class="only-btn" data-only-exam="${safeEx}">רק זה</button>
          </div>
        `;
      }).join('');

      examsListEl.querySelectorAll('[data-toggle-exam]').forEach(btn => {
        btn.addEventListener('click', () => {
          const ex = btn.getAttribute('data-toggle-exam');
          if (st.selectedExams.has(ex)) {
            if (st.selectedExams.size === 1) {
              showToast('חייב להישאר לפחות מקור אחד פעיל');
              return;
            }
            st.selectedExams.delete(ex);
          } else {
            st.selectedExams.add(ex);
          }
          renderFilterMenus();
          rebuildDeck(st.blindMix);
        });
      });

      examsListEl.querySelectorAll('[data-only-exam]').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation();
          st.selectedExams = new Set([btn.getAttribute('data-only-exam')]);
          renderFilterMenus();
          rebuildDeck(st.blindMix);
          closeAllPopovers();
        });
      });

      const cfg = getModeCfg(mod, st.mode);
      const prefix = cfg.examsShortLabel || 'מבחנים';
      const activeCount = modeExams.filter(ex => st.selectedExams.has(ex)).length;
      examsBtnLabel.textContent = activeCount === modeExams.length
        ? `${prefix}: הכל`
        : `${prefix}: ${activeCount}/${modeExams.length}`;
      document.getElementById('examsToggleBtn').classList.toggle('active', activeCount < modeExams.length);
    }

    // 2. Topics menu
    const topicsListEl = document.getElementById('topicsMenuList');
    const topicsBtnLabel = document.getElementById('topicsBtnLabel');
    const modeTopics = mod.getTopics(st.mode);

    topicsListEl.innerHTML = modeTopics.map(t => {
      const count = source.filter(c => c.topic === t).length;
      const selected = st.selectedTopics.has(t);
      const safeT = escapeAttr(t);
      return `
        <div class="menu-row ${selected ? 'selected' : ''}" data-topic="${safeT}">
          <button type="button" class="menu-check-btn" data-toggle-topic="${safeT}">
            <span class="menu-checkbox">${selected ? window.CalcIcons.svg('check', { size: 12 }) : ''}</span>
            <span class="menu-name">${safeT}</span>
            <span class="menu-count">${count}</span>
          </button>
          <button type="button" class="only-btn" data-only-topic="${safeT}">רק זה</button>
        </div>
      `;
    }).join('');

    topicsListEl.querySelectorAll('[data-toggle-topic]').forEach(btn => {
      btn.addEventListener('click', () => {
        st.cardIdsFilter = null;
        const t = btn.getAttribute('data-toggle-topic');
        if (st.selectedTopics.has(t)) {
          if (st.selectedTopics.size === 1) {
            showToast('חייב להישאר לפחות נושא אחד פעיל');
            return;
          }
          st.selectedTopics.delete(t);
        } else {
          st.selectedTopics.add(t);
        }
        renderFilterMenus();
        rebuildDeck(st.blindMix);
      });
    });

    topicsListEl.querySelectorAll('[data-only-topic]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        st.cardIdsFilter = null;
        st.selectedTopics = new Set([btn.getAttribute('data-only-topic')]);
        renderFilterMenus();
        rebuildDeck(st.blindMix);
        closeAllPopovers();
      });
    });

    const activeTopicsCount = modeTopics.filter(t => st.selectedTopics.has(t)).length;
    topicsBtnLabel.textContent = activeTopicsCount === modeTopics.length
      ? 'נושאים: הכל'
      : `נושאים: ${activeTopicsCount}/${modeTopics.length}`;
    document.getElementById('topicsToggleBtn').classList.toggle('active', activeTopicsCount < modeTopics.length);
  }

  function updateCounters() {
    if (delegate && delegate.updateCounters) {
      delegate.updateCounters();
      return;
    }
    const mod = activeMod;
    const st = activeState;
    const cfg = getModeCfg(mod, st.mode);
    const source = getSourceCards();
    const filteredBase = source.filter(c => matchesFilters(c, true));

    const allCount = filteredBase.length;
    const unmasteredCount = filteredBase.filter(card => matchesStatus(card, 'unmastered', mod, st)).length;
    const reviewCount = filteredBase.filter(card => matchesStatus(card, 'review', mod, st)).length;
    const masteredCount = filteredBase.filter(card => matchesStatus(card, 'mastered', mod, st)).length;
    const focusCount = filteredBase.filter(card => matchesStatus(card, 'focus', mod, st)).length;

    document.getElementById('countAll').textContent = allCount;
    document.getElementById('countUnmastered').textContent = unmasteredCount;
    document.getElementById('countReview').textContent = reviewCount;
    document.getElementById('countMastered').textContent = masteredCount;
    document.getElementById('countFocus').textContent = focusCount;
    syncModeTabCounts();

    const totalMastered = source.filter(c => st.masteryMap[c.id] === 'mastered').length;
    const pct = source.length ? Math.round((totalMastered / source.length) * 100) : 0;
    const noun = cfg.progressNoun || 'שליטה';
    const unit = mod.itemUnit || 'כרטיסיות';
    document.getElementById('masteryText').textContent = `${noun}: ${totalMastered} מתוך ${source.length} ${unit} (${pct}%)`;
    document.getElementById('masteryFill').style.transform = `scaleX(${pct / 100})`;

    const mobToggle = document.getElementById('mobileFiltersToggleBtn');
    if (mobToggle) {
      const allTopics = mod.getTopics ? mod.getTopics(st.mode) : [];
      const allExams = mod.getExams ? mod.getExams(st.mode) : [];
      const hasTopicFilter = allTopics.length > 0 && st.selectedTopics && st.selectedTopics.size < allTopics.length;
      const hasExamFilter = allExams.length > 0 && st.selectedExams && st.selectedExams.size < allExams.length;
      const hasActive = st.statusFilter !== 'all' || hasTopicFilter || hasExamFilter;
      mobToggle.classList.toggle('has-active-filter', hasActive);
    }
  }

  function rebuildDeck(shouldShuffle, jumpToCardId, customFilterFn) {
    const mod = activeMod;
    const st = activeState;
    const source = getSourceCards();

    let list = source.filter(customFilterFn || (card => matchesFilters(card, false)));
    if (!customFilterFn && st.statusFilter === 'review' && mod.getReviewPriority) {
      list.sort((a, b) => mod.getReviewPriority(b, st) - mod.getReviewPriority(a, st));
    }

    if (shouldShuffle) {
      list = shuffleArray(list);
    }

    st.deck = list;
    st.roundFinished = false;
    resetCardInteractionState(false);

    if (jumpToCardId) {
      const idx = st.deck.findIndex(c => c.id === jumpToCardId);
      st.currentIndex = idx >= 0 ? idx : 0;
    } else {
      st.currentIndex = 0;
    }

    updateCounters();
    renderCard('fade');
  }

  function renderRoundSummary(stage) {
    const mod = activeMod;
    const st = activeState;
    const cfg = getModeCfg(mod, st.mode);
    const source = getSourceCards();
    const masteredCount = source.filter(card => matchesStatus(card, 'mastered', mod, st)).length;
    const reviewCount = source.filter(card => matchesStatus(card, 'review', mod, st)).length;
    const focusCount = source.filter(card => matchesStatus(card, 'focus', mod, st)).length;
    const labels = cfg.statusLabels || {};
    const modeKeys = Object.keys(mod.modes);
    const curModeIdx = modeKeys.indexOf(st.mode);
    const otherMode = modeKeys[(curModeIdx + 1) % modeKeys.length] || 'mode1';

    stage.innerHTML = `
      <div class="state-card">
        <h2 class="state-title">סיימת סבב!</h2>
        <p class="state-desc">
          עברת על כל ${st.deck.length} ה${mod.itemUnit || 'כרטיסיות'} בסינון הנוכחי. אפשר להמשיך לחיזוק, לתרגל שמורים, לערבב לסבב חדש או לעבור למצב הבא.
        </p>
        <div class="summary-stats">
          <div class="stat-tile">
            <div class="stat-num teal">${masteredCount}</div>
            <div class="stat-label">${labels.mastered || 'שולט'}</div>
          </div>
          <div class="stat-tile">
            <div class="stat-num amber">${reviewCount}</div>
            <div class="stat-label">${labels.review || 'לחיזוק'}</div>
          </div>
          <div class="stat-tile">
            <div class="stat-num crimson">${focusCount}</div>
            <div class="stat-label">${labels.focus || 'שמורים'}</div>
          </div>
        </div>
        <div class="state-actions">
          ${reviewCount > 0 ? `<button type="button" class="primary-action-btn" id="summaryReviewBtn">תרגל "${labels.review || 'לחיזוק'}" (${reviewCount})</button>` : ''}
          ${focusCount > 0 ? `<button type="button" class="${reviewCount > 0 ? 'secondary-action-btn' : 'primary-action-btn'}" id="summaryFocusBtn">תרגל "${labels.focus || 'שמורים'}" (${focusCount})</button>` : ''}
          <button type="button" class="secondary-action-btn" id="summaryRestartBtn">סבב חדש מעורבב</button>
          <button type="button" class="secondary-action-btn" id="summarySwitchModeBtn">עבור ל${mod.modes[otherMode].label}</button>
        </div>
      </div>
    `;

    const revBtn = document.getElementById('summaryReviewBtn');
    if (revBtn) {
      revBtn.addEventListener('click', () => {
        st.statusFilter = 'review';
        syncStatusPills();
        rebuildDeck(true);
      });
    }
    const focBtn = document.getElementById('summaryFocusBtn');
    if (focBtn) {
      focBtn.addEventListener('click', () => {
        st.statusFilter = 'focus';
        syncStatusPills();
        rebuildDeck(true);
      });
    }
    document.getElementById('summaryRestartBtn').addEventListener('click', () => rebuildDeck(true));
    document.getElementById('summarySwitchModeBtn').addEventListener('click', () => switchMode(otherMode));
    renderMobileStickyBar();
  }

  function renderEmptyState(stage) {
    const mod = activeMod;
    const st = activeState;
    const emptyInfo = mod.getEmptyStateInfo
      ? mod.getEmptyStateInfo(st)
      : {
        title: 'אין פריטים בסינון הנוכחי',
        desc: 'נסה לשנות את סינון הנושאים, המקורות או הסטטוס.',
        extraActionHtml: ''
      };

    stage.innerHTML = `
      <div class="state-card">
        <h2 class="state-title">${emptyInfo.title}</h2>
        <p class="state-desc">${emptyInfo.desc}</p>
        <div class="state-actions">
          <button type="button" class="primary-action-btn" id="resetFilterBtn">הצג הכל</button>
          ${emptyInfo.extraActionHtml || ''}
        </div>
      </div>
    `;

    document.getElementById('resetFilterBtn').addEventListener('click', () => {
      st.statusFilter = 'all';
      st.selectedTopics = new Set(mod.getTopics(st.mode));
      if (mod.getExams) st.selectedExams = new Set(mod.getExams(st.mode));
      renderFilterMenus();
      syncStatusPills();
      rebuildDeck(st.blindMix);
    });

    if (emptyInfo.onMount) emptyInfo.onMount(stage);
    renderMobileStickyBar();
  }

  function renderCard(transitionDir) {
    if (delegate && delegate.renderCard) {
      delegate.renderCard(transitionDir);
      return;
    }
    if (!activeMod || !activeState) return;
    const stage = document.getElementById('cardStage');
    const mod = activeMod;
    const st = activeState;
    const cfg = getModeCfg(mod, st.mode);

    if (st.roundFinished) {
      renderRoundSummary(stage);
      if (transitionDir && stage.firstElementChild) {
        stage.firstElementChild.classList.add('view-enter');
      }
      return;
    }

    if (st.deck.length === 0) {
      renderEmptyState(stage);
      if (transitionDir && stage.firstElementChild) {
        stage.firstElementChild.classList.add('view-enter');
      }
      return;
    }

    const card = st.deck[st.currentIndex];
    const isFocused = st.focusSet.has(card.id);
    const mastery = st.masteryMap[card.id];
    const isRevealed = mod.isRevealed(card, st);
    const hideMeta = st.blindMix && !isRevealed;
    const deckPct = Math.round(((st.currentIndex + 1) / st.deck.length) * 100);

    let masteryBadgeHTML = '';
    if (mastery === 'mastered') {
      masteryBadgeHTML = `<span class="mastery-tag mastered">${cfg.badgeMastered || 'שולט'}</span>`;
    } else if (isReviewStatus(mastery)) {
      masteryBadgeHTML = `<span class="mastery-tag review">${cfg.badgeReview || 'לחיזוק'}</span>`;
    }

    // Cross-module return banner (e.g., jumped from Module B -> Module A)
    let returnBannerHTML = '';
    if (returnToContext && returnToContext.targetMod === mod.id) {
      returnBannerHTML = `
        <div class="return-banner">
          <span class="return-banner-info">
            ${window.CalcIcons.svg('bookOpen', { size: 16 })}
            <span>רענון מתוך ${returnToContext.fromLabel}</span>
          </span>
          <button type="button" class="return-banner-btn" id="returnBackBtn">
            ${window.CalcIcons.svg('cornerDownLeft', { size: 14 })}
            <span>חזרה לשאלה</span>
          </button>
        </div>
      `;
    }

    const topBannerHTML = mod.renderTopBanner ? mod.renderTopBanner(card, st) : '';
    const bodyHTML = mod.renderBody(card, st);
    const extraFooterHTML = mod.renderExtraFooter ? mod.renderExtraFooter(card, st) : '';
    const canRate = mod.canRate ? mod.canRate(card, st) : isRevealed;

    const rateLabels = cfg.ratingLabels || { review: 'לחיזוק', mastered: 'שולט' };
    const rateState = mod.getRatingButtonClasses ? mod.getRatingButtonClasses(card, st) : {};
    const revCls = `rate-btn rate-review ${isReviewStatus(mastery) ? 'selected' : ''} ${rateState.reviewExtra || ''}`;
    const masCls = `rate-btn rate-mastered ${mastery === 'mastered' ? 'selected' : ''} ${rateState.masteredExtra || ''}`;

    const ratingRowHTML = canRate
      ? `
        <div class="rating-row">
          <button type="button" class="${revCls}" id="rateReviewBtn">${rateLabels.review}</button>
          <button type="button" class="${masCls}" id="rateMasteredBtn">${rateLabels.mastered}</button>
        </div>
      `
      : '';

    const isLast = st.currentIndex >= st.deck.length - 1;
    const counterLabel = `${mod.itemSingular || 'כרטיסייה'} ${st.currentIndex + 1} מתוך ${st.deck.length}`;

    // Capture previous inner slide + progress for GPU-only transition (next / prev)
    let exitSlideGhost = null;
    let prevDeckTransform = null;
    if (transitionDir === 'next' || transitionDir === 'prev') {
      const prevViewport = stage.querySelector('.card-step-viewport');
      const prevSlide = stage.querySelector('.card-step-slide:not(.step-ghost)');
      const prevFill = stage.querySelector('.deck-progress-line-fill');
      if (prevFill) prevDeckTransform = prevFill.style.transform;
      if (prevViewport && prevSlide) {
        exitSlideGhost = prevSlide;
        exitSlideGhost.removeAttribute('id');
        exitSlideGhost.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
        exitSlideGhost.setAttribute('aria-hidden', 'true');
        exitSlideGhost.classList.remove('step-enter-next', 'step-enter-prev');
        exitSlideGhost.classList.add('step-ghost', transitionDir === 'next' ? 'step-exit-next' : 'step-exit-prev');
      }
    }

    const cardEnterCls = transitionDir === 'fade' ? ' card-content-enter' : '';
    const slideEnterCls = transitionDir === 'next'
      ? ' step-enter-next'
      : transitionDir === 'prev'
        ? ' step-enter-prev'
        : '';

    stage.innerHTML = `
      <article class="index-card${cardEnterCls}" id="activeCardEl">
        ${returnBannerHTML}
        ${topBannerHTML}
        <div class="card-header">
          <div class="card-meta-group">
            <span class="card-counter">${counterLabel}</span>
            ${card.exam ? `<span class="exam-badge">${card.exam}${card.examRef ? ` · ${card.examRef}` : ''}</span>` : ''}
            <span class="topic-badge ${hideMeta ? 'blind' : ''}">
              ${hideMeta ? 'מצב עיוור' : (card.topic || '')}
            </span>
            ${!hideMeta && card.points ? `<span class="points-badge">${card.points}</span>` : ''}
            ${masteryBadgeHTML}
          </div>
          <div class="card-header-actions">
            <button type="button" class="focus-btn ${isFocused ? 'active' : ''}" id="focusBtn" aria-pressed="${isFocused}" aria-label="${isFocused ? 'הסרה מהשמורים' : 'שמירה ברשימת השמורים'}">
              <span class="icon-slot">${window.CalcIcons.svg('bookmark', { size: 15, filled: isFocused })}</span>
              <span class="focus-btn-label">${isFocused ? 'נשמר' : 'שמור'}</span>
            </button>
          </div>
        </div>
        <div class="deck-progress-line">
          <div class="deck-progress-line-fill" style="transform: ${prevDeckTransform || `scaleX(${deckPct / 100})`};"></div>
        </div>

        <div class="card-step-viewport">
          <div class="card-step-slide${slideEnterCls}">
            ${bodyHTML}
          </div>
        </div>

        ${extraFooterHTML ? `<div class="card-extra-panel">${extraFooterHTML}</div>` : ''}

        <div class="card-footer">
          ${ratingRowHTML}
          <div class="nav-row">
            <button type="button" class="nav-btn" id="prevBtn" ${st.currentIndex === 0 ? 'disabled' : ''}>
              ${window.CalcIcons.svg('arrowRight', { size: 15 })}
              <span>הקודם</span>
            </button>
            <button type="button" class="nav-btn" id="nextBtn">
              <span>${isLast ? 'סיום סבב' : 'הבא'}</span>
              ${window.CalcIcons.svg('arrowLeft', { size: 15 })}
            </button>
          </div>
        </div>
      </article>
    `;

    // Bind common chrome events (scoped to stage to avoid cross-view ID collisions)
    const retBtn = stage.querySelector('#returnBackBtn');
    if (retBtn && returnToContext) {
      retBtn.addEventListener('click', () => {
        const ctx = returnToContext;
        returnToContext = null;
        if (window.CalcApp) {
          if (ctx.type === 'daily') {
            window.CalcApp.openDaily(ctx.dailyKind, ctx.dailyBucket, { jumpToCardId: ctx.fromCardId });
          } else {
            window.CalcApp.openModule(ctx.fromMod, { mode: ctx.fromMode, jumpToCardId: ctx.fromCardId });
          }
        }
      });
    }

    const focusBtn = stage.querySelector('#focusBtn');
    if (focusBtn) focusBtn.addEventListener('click', toggleFocusCurrent);

    const rateReviewBtn = stage.querySelector('#rateReviewBtn');
    if (rateReviewBtn) {
      rateReviewBtn.addEventListener('click', () => {
        if (mod.onReviewClick) mod.onReviewClick(card, st);
        else rateCurrent('review');
      });
    }

    const rateMasteredBtn = stage.querySelector('#rateMasteredBtn');
    if (rateMasteredBtn) {
      rateMasteredBtn.addEventListener('click', () => rateCurrent('mastered'));
    }

    const prevBtn = stage.querySelector('#prevBtn');
    if (prevBtn) prevBtn.addEventListener('click', () => navigate(-1));
    const nextBtn = stage.querySelector('#nextBtn');
    if (nextBtn) nextBtn.addEventListener('click', () => navigate(1));

    // Bind module-specific body events
    if (mod.bindBodyEvents) {
      mod.bindBodyEvents(stage, card, st);
    }

    // Unified swipe, KaTeX, and mobile sticky bar
    bindSwipe(stage.querySelector('#activeCardEl'), () => navigate(-1), () => navigate(1));
    renderKaTeX(stage);
    if (window.CalcScreenshot) window.CalcScreenshot.attachCopyButtons(stage);

    // Run GPU-only inner slide ghost exit AFTER KaTeX renders
    if (exitSlideGhost) {
      const viewport = stage.querySelector('.card-step-viewport');
      const newSlide = stage.querySelector('.card-step-slide');
      if (viewport && newSlide) {
        viewport.appendChild(exitSlideGhost);

        const finishTransition = () => {
          if (exitSlideGhost && exitSlideGhost.parentNode) {
            exitSlideGhost.parentNode.removeChild(exitSlideGhost);
          }
          if (newSlide) newSlide.classList.remove('step-enter-next', 'step-enter-prev');
        };
        exitSlideGhost.addEventListener('animationend', finishTransition, { once: true });
        setTimeout(finishTransition, 360);
      }
    }

    // Smoothly animate deck progress line from previous scaleX to new scaleX
    if (prevDeckTransform) {
      const fillEl = stage.querySelector('.deck-progress-line-fill');
      if (fillEl) {
        requestAnimationFrame(() => {
          fillEl.style.transform = `scaleX(${deckPct / 100})`;
        });
      }
    }

    renderMobileStickyBar();
  }

  function renderMobileStickyBar() {
    if (delegate && delegate.renderMobileStickyBar) {
      delegate.renderMobileStickyBar();
      return;
    }
    const bar = document.getElementById('mobileStickyBar');
    if (!bar) return;
    if (!activeMod || !activeState || activeState.roundFinished || activeState.deck.length === 0) {
      bar.innerHTML = '';
      return;
    }

    const mod = activeMod;
    const st = activeState;
    const cfg = getModeCfg(mod, st.mode);
    const card = st.deck[st.currentIndex];
    const isPrevDisabled = st.currentIndex === 0 ? 'disabled' : '';
    const isRevealed = mod.isRevealed(card, st);
    const canRate = mod.canRate ? mod.canRate(card, st) : isRevealed;

    let centerHTML = '';
    if (!canRate && mod.renderMobilePrimaryAction) {
      centerHTML = mod.renderMobilePrimaryAction(card, st);
    } else if (canRate) {
      const rateLabels = cfg.ratingLabels || { review: 'לחיזוק', mastered: 'שולט' };
      const mastery = st.masteryMap[card.id];
      centerHTML = `
        <button type="button" class="rate-btn rate-review ${isReviewStatus(mastery) ? 'selected' : ''}" id="mobRateReviewBtn">${rateLabels.reviewShort || rateLabels.review}</button>
        <button type="button" class="rate-btn rate-mastered ${mastery === 'mastered' ? 'selected' : ''}" id="mobRateMasteredBtn">${rateLabels.masteredShort || rateLabels.mastered}</button>
      `;
    } else {
      centerHTML = `<span class="sticky-hint-text">בחר תשובה בכרטיסייה</span>`;
    }

    bar.innerHTML = `
      <button type="button" class="sticky-nav-btn" id="mobPrevBtn" ${isPrevDisabled} aria-label="הקודם">${window.CalcIcons.svg('arrowRight', { size: 16 })}</button>
      <div class="sticky-center">${centerHTML}</div>
      <button type="button" class="sticky-nav-btn" id="mobNextBtn" aria-label="הבא">${window.CalcIcons.svg('arrowLeft', { size: 16 })}</button>
    `;

    document.getElementById('mobPrevBtn').addEventListener('click', () => navigate(-1));
    document.getElementById('mobNextBtn').addEventListener('click', () => navigate(1));

    const mobRev = document.getElementById('mobRateReviewBtn');
    const mobMas = document.getElementById('mobRateMasteredBtn');
    if (mobRev) {
      mobRev.addEventListener('click', () => {
        if (mod.onReviewClick) mod.onReviewClick(card, st);
        else rateCurrent('review');
      });
    }
    if (mobMas) mobMas.addEventListener('click', () => rateCurrent('mastered'));

    if (mod.bindMobilePrimaryAction) {
      mod.bindMobilePrimaryAction(bar, card, st);
    }
  }

  function navigate(delta) {
    if (!activeState || activeState.deck.length === 0) return;
    if (activeState.roundFinished) return;

    const dir = delta > 0 ? 'next' : 'prev';
    const nextIdx = activeState.currentIndex + delta;
    if (nextIdx < 0) return;
    if (nextIdx >= activeState.deck.length) {
      activeState.roundFinished = true;
      renderCard(dir);
      scrollCardIntoViewIfNeeded();
      return;
    }

    activeState.currentIndex = nextIdx;
    resetCardInteractionState(false);
    renderCard(dir);
    scrollCardIntoViewIfNeeded();
  }

  function toggleFocusCurrent() {
    if (!activeState || activeState.deck.length === 0 || activeState.roundFinished) return;
    const card = activeState.deck[activeState.currentIndex];
    if (activeState.focusSet.has(card.id)) {
      activeState.focusSet.delete(card.id);
      showToast('הוסר מרשימת השמורים');
    } else {
      activeState.focusSet.add(card.id);
      showToast('נשמר ברשימת השמורים');
    }
    saveState();
    updateCounters();

    let removed = false;
    if (activeState.statusFilter === 'focus' && !activeState.focusSet.has(card.id)) {
      activeState.deck.splice(activeState.currentIndex, 1);
      if (activeState.deck.length === 0) {
        activeState.currentIndex = 0;
      } else if (activeState.currentIndex >= activeState.deck.length) {
        activeState.roundFinished = true;
      }
      resetCardInteractionState(false);
      removed = true;
    }
    renderCard(removed ? 'next' : null);
  }

  function rateCurrent(status) {
    if (delegate && delegate.rateCurrent) {
      delegate.rateCurrent(status);
      return;
    }
    if (!activeState || activeState.deck.length === 0 || activeState.roundFinished) return;
    const card = activeState.deck[activeState.currentIndex];
    const cfg = getModeCfg(activeMod, activeState.mode);
    activeState.masteryMap[card.id] = status;

    if (activeMod.onAfterRate) {
      activeMod.onAfterRate(card, status, activeState);
    }

    saveState();
    if (window.CalcStudyPlan && window.CalcStudyPlan.recordCardRating) {
      const recMeta = activeMod.getPlanRecordMeta
        ? activeMod.getPlanRecordMeta(activeState.mode)
        : { modId: activeMod.id, mode: activeState.mode };
      window.CalcStudyPlan.recordCardRating(recMeta.modId, recMeta.mode, card.id, status);
    }
    updateCounters();

    const labels = cfg.ratingToast || {
      mastered: 'סומן כשולט',
      review: 'סומן לחיזוק'
    };
    showToast(status === 'mastered' ? labels.mastered : labels.review);

    // Check if card leaves current filtered deck
    const stillMatches = matchesFilters(card, false);
    if (!stillMatches) {
      activeState.deck.splice(activeState.currentIndex, 1);
      if (activeState.deck.length === 0) {
        activeState.currentIndex = 0;
      } else if (activeState.currentIndex >= activeState.deck.length) {
        activeState.roundFinished = true;
      }
      resetCardInteractionState(false);
      renderCard('next');
      return;
    }

    // Advance to next card automatically
    if (activeState.currentIndex < activeState.deck.length - 1) {
      activeState.currentIndex++;
      resetCardInteractionState(false);
      renderCard('next');
      scrollCardIntoViewIfNeeded();
    } else {
      activeState.roundFinished = true;
      renderCard('next');
      scrollCardIntoViewIfNeeded();
    }
  }

  function switchMode(newMode) {
    if (delegate && delegate.switchMode) {
      delegate.switchMode(newMode);
      return;
    }
    if (!activeMod || !activeState) return;
    if (activeState.mode === newMode) return;
    activeState.mode = newMode;
    activeState.selectedTopics = new Set(activeMod.getTopics(newMode));
    activeState.cardIdsFilter = null;
    if (activeMod.getExams) activeState.selectedExams = new Set(activeMod.getExams(newMode));
    activeState.statusFilter = activeMod.id === 'modExam' ? 'unmastered' : 'all';
    syncHeaderAndChrome(false);
    renderFilterMenus();
    rebuildDeck(activeState.blindMix);
    if (window.CalcApp) window.CalcApp.syncUrlHash();
  }

  // =========================================================================
  // Index / Search Modal (with optional Weakness Map)
  // =========================================================================
  function openIndexModal() {
    if (!activeMod || !activeState) return;
    const modal = document.getElementById('indexModal');
    const input = document.getElementById('indexSearchInput');
    input.value = '';
    renderWeaknessMap();
    renderIndexList('');
    openModal(modal, { initialFocusEl: input });
  }

  function closeIndexModal() {
    closeModal(document.getElementById('indexModal'));
  }

  function renderWeaknessMap() {
    const container = document.getElementById('weaknessMapContainer');
    if (!container) return;
    if (!activeMod || !activeMod.renderWeaknessMap) {
      container.classList.add('hidden');
      container.innerHTML = '';
      return;
    }
    activeMod.renderWeaknessMap(container, activeState);
  }

  function renderIndexList(query) {
    const listEl = document.getElementById('indexList');
    if (!activeMod || !activeState) return;

    const q = (query || '').trim().toLowerCase();
    const source = getSourceCards();
    const filtered = source.filter(card => {
      if (!q) return true;
      const hay = (activeMod.getSearchText ? activeMod.getSearchText(card) : `${card.title || ''} ${card.topic || ''} ${card.exam || ''}`).toLowerCase();
      return hay.includes(q);
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `<div style="padding:1.5rem; text-align:center; color:var(--ink-muted); font-weight:700;">לא נמצאו תוצאות עבור "${escapeAttr(query)}"</div>`;
      return;
    }

    listEl.innerHTML = filtered.map((card, idx) => {
      const m = activeState.masteryMap[card.id];
      const focused = activeState.focusSet.has(card.id);
      const dotCls = m === 'mastered' ? 'mastered' : isReviewStatus(m) ? 'review' : '';
      const displayTitle = activeMod.getIndexTitle ? activeMod.getIndexTitle(card) : (card.title || card.goalTitle || '');
      const displayMeta = activeMod.getIndexMeta ? activeMod.getIndexMeta(card) : (card.topic || '');
      return `
        <button type="button" class="index-item" data-jump-id="${escapeAttr(card.id)}">
          <span class="status-dot ${dotCls}" title="${escapeAttr(m || 'טרם טופל')}"></span>
          <div class="index-item-main">
            <div class="index-item-title">${idx + 1}. ${displayTitle}</div>
            <div class="index-item-topic">${displayMeta}</div>
          </div>
          ${focused ? `<span class="icon-slot" style="color:var(--crimson);" aria-label="שמור">${window.CalcIcons.svg('bookmark', { size: 15, filled: true, label: 'שמור' })}</span>` : ''}
        </button>
      `;
    }).join('');

    listEl.querySelectorAll('.index-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-jump-id');
        jumpToCardInCurrentModule(id, false);
        closeIndexModal();
      });
    });

    renderKaTeX(listEl);
  }

  function renderReadingContent(query) {
    const content = document.getElementById('readingContent');
    if (!activeMod || !activeMod.renderReadingContent || !content) return;
    content.innerHTML = activeMod.renderReadingContent(readingCategory, query || '');
    document.querySelectorAll('#readingTabs [data-reading-category]').forEach(tab => {
      const selected = tab.getAttribute('data-reading-category') === readingCategory;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-selected', String(selected));
    });
    renderKaTeX(content);
  }

  function openReadingModal() {
    if (!activeMod || !activeMod.renderReadingContent || activeMod.id !== 'modA') return;
    const modal = document.getElementById('readingModal');
    const input = document.getElementById('readingSearchInput');
    input.value = '';
    readingCategory = 'theorems';
    renderReadingContent('');
    openModal(modal, { initialFocusEl: input });
  }

  function closeReadingModal() {
    closeModal(document.getElementById('readingModal'));
  }

  function jumpToCardInCurrentModule(cardId, shouldReveal, preserveExtra) {
    const mod = activeMod;
    const st = activeState;
    // Ensure card is in current mode; if not, switch mode
    const modeKeys = Object.keys(mod.modes);
    for (const mk of modeKeys) {
      if (mod.getSourceCards(mk).some(c => c.id === cardId)) {
        if (st.mode !== mk) st.mode = mk;
        break;
      }
    }

    // Clear filters so target card is guaranteed visible
    st.statusFilter = 'all';
    st.cardIdsFilter = null;
    st.selectedTopics = new Set(mod.getTopics(st.mode));
    if (mod.getExams) st.selectedExams = new Set(mod.getExams(st.mode));
    syncHeaderAndChrome();
    renderFilterMenus();
    rebuildDeck(false, cardId);

    if (preserveExtra && st.deck[st.currentIndex] && st.deck[st.currentIndex].id === cardId) {
      st.extra = preserveExtra;
      renderCard();
    } else if (shouldReveal && mod.forceReveal) {
      mod.forceReveal(st);
      renderCard();
    }
  }

  function mount(mod, options) {
    const opts = options || {};
    activeMod = mod;
    activeState = ensureModuleState(mod);

    if (opts.returnTo) {
      returnToContext = opts.returnTo;
    } else if (!opts.keepReturnTo) {
      returnToContext = null;
    }

    let needsRebuild = false;

    if (opts.mode && mod.modes[opts.mode] && activeState.mode !== opts.mode) {
      activeState.mode = opts.mode;
      activeState.selectedTopics = new Set(mod.getTopics(opts.mode));
      if (mod.getExams) activeState.selectedExams = new Set(mod.getExams(opts.mode));
      activeState.cardIdsFilter = null;
      activeState.statusFilter = mod.id === 'modExam' ? 'unmastered' : 'all';
      activeState.deck = [];
      needsRebuild = true;
    }

    if (opts.resetExams && mod.getExams) {
      activeState.selectedExams = new Set(mod.getExams(activeState.mode));
      needsRebuild = true;
    }

    if (Array.isArray(opts.cardIds) && opts.cardIds.length > 0) {
      activeState.cardIdsFilter = new Set(opts.cardIds);
      activeState.selectedTopics = new Set(mod.getTopics(activeState.mode));
      needsRebuild = true;
    } else if (Array.isArray(opts.topics) && opts.topics.length > 0) {
      const validTopics = mod.getTopics(activeState.mode);
      const matched = opts.topics.filter(t => validTopics.includes(t));
      activeState.selectedTopics = new Set(matched.length > 0 ? matched : validTopics);
      activeState.cardIdsFilter = null;
      needsRebuild = true;
    } else if (opts.resetTopics || activeState.cardIdsFilter) {
      activeState.selectedTopics = new Set(mod.getTopics(activeState.mode));
      activeState.cardIdsFilter = null;
      needsRebuild = true;
    }

    if (opts.statusFilter) {
      activeState.statusFilter = opts.statusFilter;
      needsRebuild = true;
    }

    if (typeof opts.blindMix === 'boolean') {
      activeState.blindMix = opts.blindMix;
      needsRebuild = true;
    }

    syncHeaderAndChrome(!opts.animateModePill);
    renderFilterMenus();

    if (opts.jumpToCardId) {
      jumpToCardInCurrentModule(opts.jumpToCardId, !!opts.reveal, opts.preserveExtra);
    } else if (needsRebuild || activeState.deck.length === 0 || activeState.statusFilter !== 'all') {
      rebuildDeck(activeState.blindMix);
    } else {
      updateCounters();
      renderCard();
    }
  }

  async function resetCurrentModeProgress() {
    if (!activeMod || !activeState) return;
    const source = getSourceCards();
    const ok = await confirmDialog({
      title: 'איפוס מעקב שליטה',
      message: `לאפס את כל סימוני ההתקדמות במצב "${activeMod.modes[activeState.mode].label}"? (פריטים שמורים יישמרו)`,
      confirmLabel: 'איפוס מצב זה',
      danger: true
    });
    if (!ok) return;
    source.forEach(c => {
      delete activeState.masteryMap[c.id];
      if (activeState.subMasteryMap) delete activeState.subMasteryMap[c.id];
    });
    if (activeState.weaknessMap) {
      activeState.weaknessMap = {};
    }
    saveState();
    updateCounters();
    renderCard();
    showToast('מעקב ההתקדמות במצב זה אופס');
  }

  function handleKeyDown(e) {
    if (!activeMod || !activeState) return;
    const view = document.getElementById('moduleView');
    if (!view || view.classList.contains('hidden')) return;

    if (e.key === 'Escape') {
      closeAllPopovers();
      return;
    }

    if (isAnyModalOpen()) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;

    if (e.key === '/') {
      e.preventDefault();
      openIndexModal();
      return;
    }

    if (activeState.roundFinished || activeState.deck.length === 0) return;

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const card = activeState.deck[activeState.currentIndex];
      const canRate = activeMod.canRate ? activeMod.canRate(card, activeState) : activeMod.isRevealed(card, activeState);
      const rateState = canRate && activeMod.getRatingButtonClasses
        ? activeMod.getRatingButtonClasses(card, activeState)
        : {};
      if (canRate && rateState.masteredExtra === 'recommended' && activeState.masteryMap[card.id] !== 'mastered') {
        rateCurrent('mastered');
      } else {
        navigate(1);
      }
      return;
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      navigate(-1);
      return;
    }
    if (e.key === 'f' || e.key === 'F' || e.key === 'כ') {
      e.preventDefault();
      toggleFocusCurrent();
      return;
    }

    const card = activeState.deck[activeState.currentIndex];
    if (activeMod.handleKeyDown && activeMod.handleKeyDown(e, card, activeState)) {
      return;
    }

    // Default rating keys (1 = review, 2 = mastered) when ratable
    const canRate = activeMod.canRate ? activeMod.canRate(card, activeState) : activeMod.isRevealed(card, activeState);
    if (canRate) {
      if (e.key === '1') {
        e.preventDefault();
        if (activeMod.onReviewClick) activeMod.onReviewClick(card, activeState);
        else rateCurrent('review');
      } else if (e.key === '2') {
        e.preventDefault();
        rateCurrent('mastered');
      }
    }
  }

  function bindGlobalControlEvents() {
    modePill = createTabPill(document.getElementById('modeSwitcher'), '.mode-tab.active');
    document.getElementById('tabMode1').addEventListener('click', () => switchMode('mode1'));
    document.getElementById('tabMode2').addEventListener('click', () => switchMode('mode2'));
    const tab3 = document.getElementById('tabMode3');
    if (tab3) tab3.addEventListener('click', () => switchMode('mode3'));
    const tab4 = document.getElementById('tabMode4');
    if (tab4) tab4.addEventListener('click', () => switchMode('mode4'));

    document.getElementById('openReadingBtn').addEventListener('click', openReadingModal);
    document.getElementById('closeReadingBtn').addEventListener('click', closeReadingModal);
    document.getElementById('readingModal').addEventListener('click', e => {
      if (e.target.id === 'readingModal') closeReadingModal();
    });
    document.getElementById('readingSearchInput').addEventListener('input', e => renderReadingContent(e.target.value));
    document.querySelectorAll('#readingTabs [data-reading-category]').forEach(tab => {
      tab.addEventListener('click', () => {
        readingCategory = tab.getAttribute('data-reading-category');
        renderReadingContent(document.getElementById('readingSearchInput').value);
      });
    });

    document.getElementById('blindMixToggle').addEventListener('change', e => {
      if (!activeState) return;
      activeState.blindMix = e.target.checked;
      rebuildDeck(activeState.blindMix);
      showToast(activeState.blindMix ? 'מצב עיוור מופעל' : 'מצב גלוי (נושא ומקור מוצגים)');
    });

    // Exams popover
    const examsBtn = document.getElementById('examsToggleBtn');
    const examsPop = document.getElementById('examsPopover');
    examsBtn.addEventListener('click', e => {
      e.stopPropagation();
      const willOpen = !examsPop.classList.contains('open');
      closeAllPopovers();
      if (willOpen) {
        examsPop.classList.add('open');
        examsBtn.setAttribute('aria-expanded', 'true');
      }
    });

    document.getElementById('selectAllExamsBtn').addEventListener('click', () => {
      if (!activeMod || !activeState || !activeMod.getExams) return;
      activeState.selectedExams = new Set(activeMod.getExams(activeState.mode));
      renderFilterMenus();
      rebuildDeck(activeState.blindMix);
    });

    // Topics popover
    const topicsBtn = document.getElementById('topicsToggleBtn');
    const topicsPop = document.getElementById('topicsPopover');
    topicsBtn.addEventListener('click', e => {
      e.stopPropagation();
      const willOpen = !topicsPop.classList.contains('open');
      closeAllPopovers();
      if (willOpen) {
        topicsPop.classList.add('open');
        topicsBtn.setAttribute('aria-expanded', 'true');
      }
    });

    document.getElementById('selectAllTopicsBtn').addEventListener('click', () => {
      if (!activeMod || !activeState) return;
      activeState.cardIdsFilter = null;
      activeState.selectedTopics = new Set(activeMod.getTopics(activeState.mode));
      renderFilterMenus();
      rebuildDeck(activeState.blindMix);
    });

    document.addEventListener('click', e => {
      if (!e.target.closest('.dropdown-wrap')) closeAllPopovers();
    });

    document.getElementById('shuffleBtn').addEventListener('click', () => {
      if (!activeState) return;
      rebuildDeck(true);
      showToast('החפיסה עורבבה');
    });

    document.querySelectorAll('#statusPillsRow .pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!activeState) return;
        activeState.statusFilter = btn.getAttribute('data-status');
        syncStatusPills();
        rebuildDeck(activeState.blindMix);
      });
    });

    document.getElementById('resetProgressBtn').addEventListener('click', resetCurrentModeProgress);

    const mobFiltersBtn = document.getElementById('mobileFiltersToggleBtn');
    const controlsPanel = document.getElementById('controlsPanel');
    if (mobFiltersBtn && controlsPanel) {
      mobFiltersBtn.addEventListener('click', () => {
        const expanded = controlsPanel.classList.toggle('mobile-expanded');
        mobFiltersBtn.setAttribute('aria-expanded', String(expanded));
      });
    }
    document.getElementById('openIndexBtn').addEventListener('click', openIndexModal);
    document.getElementById('closeIndexBtn').addEventListener('click', closeIndexModal);
    document.getElementById('indexModal').addEventListener('click', e => {
      if (e.target.id === 'indexModal') closeIndexModal();
    });
    document.getElementById('indexSearchInput').addEventListener('input', e => renderIndexList(e.target.value));

    document.addEventListener('keydown', handleKeyDown);
  }

  function clearCachedStates() {
    Object.keys(moduleStates).forEach(k => delete moduleStates[k]);
  }

  window.DeckEngine = {
    mount,
    setDelegate,
    bindGlobalControlEvents,
    renderCard,
    updateCounters,
    saveState,
    rebuildDeck,
    switchMode,
    navigate,
    rateCurrent,
    toggleFocusCurrent,
    openIndexModal,
    closeIndexModal,
    syncStatusPills,
    renderFilterMenus,
    renderMobileStickyBar,
    resetCardInteractionState,
    jumpToCardInCurrentModule,
    clearCachedStates,
    isReviewStatus,
    getActiveMod: () => activeMod,
    getActiveState: () => activeState
  };
})();
