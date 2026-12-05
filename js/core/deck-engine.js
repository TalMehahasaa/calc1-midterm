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
    closeAllPopovers
  } = window.CalcUtils;

  const moduleStates = {};
  let activeMod = null;
  let activeState = null;
  let returnToContext = null;
  let planContext = null;

  function isReviewStatus(val) {
    return val === 'review' || val === 'stuck';
  }

  function ensureModuleState(mod) {
    if (!moduleStates[mod.id]) {
      const keys = mod.storageKeys;
      const st = {
        mode: 'mode1',
        blindMix: true,
        statusFilter: 'all',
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
      moduleStates[mod.id] = st;
    } else {
      // Refresh storage-backed maps in case of reset or cross-module update
      const keys = mod.storageKeys;
      const st = moduleStates[mod.id];
      st.focusSet = new Set(StorageAdapter.getJSON(keys.FOCUS, []));
      st.masteryMap = StorageAdapter.getJSON(keys.MASTERY, {});
      if (keys.SUBMASTERY) st.subMasteryMap = StorageAdapter.getJSON(keys.SUBMASTERY, {});
      if (keys.WEAKNESS) st.weaknessMap = StorageAdapter.getJSON(keys.WEAKNESS, {});
    }
    return moduleStates[mod.id];
  }

  function saveState() {
    if (!activeMod || !activeState) return;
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

    const sf = activeState.statusFilter;
    const m = activeState.masteryMap[card.id];
    if (sf === 'unmastered') return m !== 'mastered';
    if (sf === 'review') {
      if (activeMod.matchesReviewFilter) {
        return activeMod.matchesReviewFilter(card, activeState);
      }
      return isReviewStatus(m);
    }
    if (sf === 'mastered') return m === 'mastered';
    if (sf === 'focus') return activeState.focusSet.has(card.id);
    return true;
  }

  function syncHeaderAndChrome() {
    const mod = activeMod;
    const st = activeState;

    document.body.setAttribute('data-module', mod.id);
    document.body.setAttribute('data-mode', st.mode);

    document.getElementById('modTitle').textContent = mod.title;
    document.getElementById('modSub').textContent = mod.subtitle;
    document.getElementById('openIndexBtn').textContent = mod.indexBtnLabel || 'כל השאלות';
    document.getElementById('indexModalTitle').textContent = mod.indexModalTitle || 'כל השאלות ומעקב שליטה';
    document.getElementById('indexSearchInput').placeholder = mod.searchPlaceholder || 'חפש לפי נושא, מבחן או מילות מפתח...';

    // Mode tabs
    document.getElementById('tabMode1Label').textContent = mod.modes.mode1.label;
    document.getElementById('mode1Total').textContent = mod.getSourceCards('mode1').length;
    document.getElementById('tabMode2Label').textContent = mod.modes.mode2.label;
    document.getElementById('mode2Total').textContent = mod.getSourceCards('mode2').length;

    const t1 = document.getElementById('tabMode1');
    const t2 = document.getElementById('tabMode2');
    t1.classList.toggle('active', st.mode === 'mode1');
    t1.setAttribute('aria-selected', String(st.mode === 'mode1'));
    t2.classList.toggle('active', st.mode === 'mode2');
    t2.setAttribute('aria-selected', String(st.mode === 'mode2'));

    // Blind toggle
    const blindToggle = document.getElementById('blindMixToggle');
    blindToggle.checked = st.blindMix;
    document.getElementById('blindToggleLabel').textContent = mod.blindLabel || 'מצב עיוור (ללא נושא ומקור)';

    // Exams dropdown visibility (only for modules with exams in current mode)
    const examsWrap = document.getElementById('examsDropdownWrap');
    const modeExams = mod.getExams ? mod.getExams(st.mode) : [];
    examsWrap.classList.toggle('hidden', modeExams.length === 0);
    const examsHead = document.getElementById('examsPopoverTitle');
    if (examsHead) examsHead.textContent = mod.examsLabel || 'סנן לפי מבחן / מקור';

    // Counterexample bank button visibility (Module C)
    const bankBtn = document.getElementById('openBankBtn');
    bankBtn.classList.toggle('hidden', !mod.showBankButton);

    // Status pill labels
    const labels = mod.statusLabels || {};
    document.getElementById('pillLabelAll').textContent = labels.all || 'הכל';
    document.getElementById('pillLabelUnmastered').textContent = labels.unmastered || 'טרם נשלט';
    document.getElementById('pillLabelReview').textContent = labels.review || 'לחיזוק';
    document.getElementById('pillLabelMastered').textContent = labels.mastered || 'שולט ✓';
    document.getElementById('pillLabelFocus').textContent = labels.focus || '★ למיקוד';

    // Keyboard hint
    const kbdEl = document.getElementById('kbdHintBar');
    if (kbdEl && mod.kbdHintHtml) {
      kbdEl.innerHTML = mod.kbdHintHtml;
    }

    syncStatusPills();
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
        return `
          <div class="menu-row ${selected ? 'selected' : ''}" data-exam="${ex}">
            <button type="button" class="menu-check-btn" data-toggle-exam="${ex}">
              <span class="menu-checkbox">${selected ? '✓' : ''}</span>
              <span class="menu-name">${ex}</span>
              <span class="menu-count">${count}</span>
            </button>
            <button type="button" class="only-btn" data-only-exam="${ex}">רק זה</button>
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

      const prefix = mod.examsShortLabel || 'מבחנים';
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
      return `
        <div class="menu-row ${selected ? 'selected' : ''}" data-topic="${t}">
          <button type="button" class="menu-check-btn" data-toggle-topic="${t}">
            <span class="menu-checkbox">${selected ? '✓' : ''}</span>
            <span class="menu-name">${t}</span>
            <span class="menu-count">${count}</span>
          </button>
          <button type="button" class="only-btn" data-only-topic="${t}">רק זה</button>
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
    const mod = activeMod;
    const st = activeState;
    const source = getSourceCards();
    const filteredBase = source.filter(c => matchesFilters(c, true));

    const allCount = filteredBase.length;
    const unmasteredCount = filteredBase.filter(c => st.masteryMap[c.id] !== 'mastered').length;
    const reviewCount = mod.getReviewCount
      ? mod.getReviewCount(filteredBase, st)
      : filteredBase.filter(c => isReviewStatus(st.masteryMap[c.id])).length;
    const masteredCount = filteredBase.filter(c => st.masteryMap[c.id] === 'mastered').length;
    const focusCount = filteredBase.filter(c => st.focusSet.has(c.id)).length;

    document.getElementById('countAll').textContent = allCount;
    document.getElementById('countUnmastered').textContent = unmasteredCount;
    document.getElementById('countReview').textContent = reviewCount;
    document.getElementById('countMastered').textContent = masteredCount;
    document.getElementById('countFocus').textContent = focusCount;

    const totalMastered = source.filter(c => st.masteryMap[c.id] === 'mastered').length;
    const pct = source.length ? Math.round((totalMastered / source.length) * 100) : 0;
    const noun = mod.progressNoun || 'שליטה';
    const unit = mod.itemUnit || 'כרטיסיות';
    document.getElementById('masteryText').textContent = `${noun}: ${totalMastered} מתוך ${source.length} ${unit} (${pct}%)`;
    document.getElementById('masteryFill').style.width = `${pct}%`;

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

    let list;
    if (customFilterFn) {
      list = source.filter(customFilterFn);
    } else if (st.statusFilter === 'review' && mod.buildReviewDeck) {
      list = mod.buildReviewDeck(source.filter(c => matchesFilters(c, true)), st);
    } else {
      list = source.filter(c => matchesFilters(c, false));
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
    renderCard();
  }

  function renderRoundSummary(stage) {
    const mod = activeMod;
    const st = activeState;
    const source = getSourceCards();
    const masteredCount = source.filter(c => st.masteryMap[c.id] === 'mastered').length;
    const reviewCount = mod.getReviewCount
      ? mod.getReviewCount(source, st)
      : source.filter(c => isReviewStatus(st.masteryMap[c.id])).length;
    const focusCount = source.filter(c => st.focusSet.has(c.id)).length;
    const labels = mod.statusLabels || {};
    const otherMode = st.mode === 'mode1' ? 'mode2' : 'mode1';

    stage.innerHTML = `
      <div class="state-card">
        <h2 class="state-title" style="display:inline-flex; align-items:center; justify-content:center; gap:0.45rem;">
          ${window.CalcIcons.svg('target', { size: 22 })}
          <span>סיימת את הסבב!</span>
        </h2>
        <p class="state-desc">
          עברת על כל ${st.deck.length} ה${mod.itemUnit || 'כרטיסיות'} בסינון הנוכחי. אפשר להמשיך לחיזוק, לערבב לסבב חדש או לעבור למצב השני.
        </p>
        <div class="summary-stats">
          <div class="stat-tile">
            <div class="stat-num teal">${masteredCount}</div>
            <div class="stat-label">${labels.mastered || 'שולט ✓'}</div>
          </div>
          <div class="stat-tile">
            <div class="stat-num amber">${reviewCount}</div>
            <div class="stat-label">${labels.review || 'לחיזוק'}</div>
          </div>
          <div class="stat-tile">
            <div class="stat-num crimson">${focusCount}</div>
            <div class="stat-label">★ למיקוד</div>
          </div>
        </div>
        <div class="state-actions">
          ${reviewCount > 0 ? `<button type="button" class="primary-action-btn" id="summaryReviewBtn">תרגל "${labels.review || 'לחיזוק'}" (${reviewCount})</button>` : ''}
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
        desc: 'נסה לשנות את סינון הנושאים, המקורות או הסטטוס כדי להמשיך לתרגל.',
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

  function renderCard() {
    if (!activeMod || !activeState) return;
    const stage = document.getElementById('cardStage');
    const mod = activeMod;
    const st = activeState;

    if (st.roundFinished) {
      renderRoundSummary(stage);
      return;
    }

    if (st.deck.length === 0) {
      renderEmptyState(stage);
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
      masteryBadgeHTML = `<span class="mastery-tag mastered">${mod.badgeMastered || 'שולט ✓'}</span>`;
    } else if (isReviewStatus(mastery)) {
      masteryBadgeHTML = `<span class="mastery-tag review">${mod.badgeReview || 'לחיזוק'}</span>`;
    }

    // Cross-module return banner (e.g., jumped from Module B -> Module A)
    let returnBannerHTML = '';
    if (returnToContext && returnToContext.targetMod === mod.id) {
      returnBannerHTML = `
        <div class="return-banner">
          <span style="display:inline-flex; align-items:center; gap:0.4rem;">
            ${window.CalcIcons.svg('bookOpen', { size: 16 })}
            <span>קפצת לכאן לרענון מתוך ${returnToContext.fromLabel}</span>
          </span>
          <button type="button" class="return-banner-btn" id="returnBackBtn">↩ חזור לשאלה</button>
        </div>
      `;
    }

    const topBannerHTML = mod.renderTopBanner ? mod.renderTopBanner(card, st) : '';
    const bodyHTML = mod.renderBody(card, st);
    const extraFooterHTML = mod.renderExtraFooter ? mod.renderExtraFooter(card, st) : '';
    const canRate = mod.canRate ? mod.canRate(card, st) : isRevealed;

    const rateLabels = mod.ratingLabels || { review: 'לחיזוק', mastered: 'שולט ✓' };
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

    stage.innerHTML = `
      <article class="index-card" id="activeCardEl">
        <div class="deck-progress-line">
          <div class="deck-progress-line-fill" style="width: ${deckPct}%;"></div>
        </div>
        ${returnBannerHTML}
        ${topBannerHTML}
        <div class="card-header">
          <div class="card-meta-group">
            <span class="card-counter">${counterLabel}</span>
            ${!hideMeta && card.exam ? `<span class="exam-badge">${card.exam}${card.examRef ? ` • ${card.examRef}` : ''}</span>` : ''}
            <span class="topic-badge ${hideMeta ? 'blind' : ''}">
              ${hideMeta ? 'מצב עיוור' : (card.topic || '')}
            </span>
            ${!hideMeta && card.points ? `<span class="points-badge">${card.points}</span>` : ''}
            ${masteryBadgeHTML}
          </div>
          <button type="button" class="focus-btn ${isFocused ? 'active' : ''}" id="focusBtn" aria-pressed="${isFocused}" aria-label="${isFocused ? 'הסר מרשימת המיקוד' : 'הוסף לרשימת המיקוד'}">
            <span class="icon-slot">${window.CalcIcons.svg('star', { size: 15, filled: isFocused })}</span>
            <span class="focus-btn-label">למיקוד</span>
          </button>
        </div>

        ${bodyHTML}

        <div class="card-footer">
          ${extraFooterHTML}
          ${ratingRowHTML}
          <div class="nav-row">
            <button type="button" class="nav-btn" id="prevBtn" ${st.currentIndex === 0 ? 'disabled' : ''}>→ הקודם</button>
            <button type="button" class="nav-btn" id="nextBtn">${isLast ? 'סיום סבב ←' : 'הבא ←'}</button>
          </div>
        </div>
      </article>
    `;

    // Bind common chrome events
    const retBtn = document.getElementById('returnBackBtn');
    if (retBtn && returnToContext) {
      retBtn.addEventListener('click', () => {
        const ctx = returnToContext;
        returnToContext = null;
        if (window.CalcApp) {
          window.CalcApp.openModule(ctx.fromMod, { mode: ctx.fromMode, jumpToCardId: ctx.fromCardId });
        }
      });
    }

    document.getElementById('focusBtn').addEventListener('click', toggleFocusCurrent);

    const rateReviewBtn = document.getElementById('rateReviewBtn');
    if (rateReviewBtn) {
      rateReviewBtn.addEventListener('click', () => {
        if (mod.onReviewClick) mod.onReviewClick(card, st);
        else rateCurrent('review');
      });
    }

    const rateMasteredBtn = document.getElementById('rateMasteredBtn');
    if (rateMasteredBtn) {
      rateMasteredBtn.addEventListener('click', () => rateCurrent('mastered'));
    }

    document.getElementById('prevBtn').addEventListener('click', () => navigate(-1));
    document.getElementById('nextBtn').addEventListener('click', () => navigate(1));

    // Bind module-specific body events
    if (mod.bindBodyEvents) {
      mod.bindBodyEvents(stage, card, st);
    }

    // Unified swipe, KaTeX, and mobile sticky bar
    bindSwipe(document.getElementById('activeCardEl'), () => navigate(-1), () => navigate(1));
    renderKaTeX(stage);
    renderMobileStickyBar();
  }

  function renderMobileStickyBar() {
    const bar = document.getElementById('mobileStickyBar');
    if (!bar) return;
    if (!activeMod || !activeState || activeState.roundFinished || activeState.deck.length === 0) {
      bar.innerHTML = '';
      return;
    }

    const mod = activeMod;
    const st = activeState;
    const card = st.deck[st.currentIndex];
    const isPrevDisabled = st.currentIndex === 0 ? 'disabled' : '';
    const isRevealed = mod.isRevealed(card, st);
    const canRate = mod.canRate ? mod.canRate(card, st) : isRevealed;

    let centerHTML = '';
    if (!canRate && mod.renderMobilePrimaryAction) {
      centerHTML = mod.renderMobilePrimaryAction(card, st);
    } else if (canRate) {
      const rateLabels = mod.ratingLabels || { review: 'לחיזוק', mastered: 'שולט ✓' };
      const mastery = st.masteryMap[card.id];
      centerHTML = `
        <button type="button" class="rate-btn rate-review ${isReviewStatus(mastery) ? 'selected' : ''}" id="mobRateReviewBtn">${rateLabels.reviewShort || rateLabels.review}</button>
        <button type="button" class="rate-btn rate-mastered ${mastery === 'mastered' ? 'selected' : ''}" id="mobRateMasteredBtn">${rateLabels.masteredShort || rateLabels.mastered}</button>
      `;
    } else {
      centerHTML = `<span style="font-size:0.82rem; font-weight:700; color:var(--ink-secondary); text-align:center; width:100%;">בחר תשובה בכרטיסייה</span>`;
    }

    bar.innerHTML = `
      <button type="button" class="sticky-nav-btn" id="mobPrevBtn" ${isPrevDisabled} aria-label="הקודם">→</button>
      <div class="sticky-center">${centerHTML}</div>
      <button type="button" class="sticky-nav-btn" id="mobNextBtn" aria-label="הבא">←</button>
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

    const nextIdx = activeState.currentIndex + delta;
    if (nextIdx < 0) return;
    if (nextIdx >= activeState.deck.length) {
      activeState.roundFinished = true;
      renderCard();
      scrollCardIntoViewIfNeeded();
      return;
    }

    activeState.currentIndex = nextIdx;
    resetCardInteractionState(false);
    renderCard();
    scrollCardIntoViewIfNeeded();
  }

  function toggleFocusCurrent() {
    if (!activeState || activeState.deck.length === 0 || activeState.roundFinished) return;
    const card = activeState.deck[activeState.currentIndex];
    if (activeState.focusSet.has(card.id)) {
      activeState.focusSet.delete(card.id);
      showToast('הוסר מרשימת המיקוד');
    } else {
      activeState.focusSet.add(card.id);
      showToast('נוסף ל-★ למיקוד');
    }
    saveState();
    if (window.CalcStudyPlan && window.CalcStudyPlan.recordCardRating) {
      window.CalcStudyPlan.recordCardRating(activeMod.id, activeState.mode, card.id, status);
    }
    updateCounters();

    if (activeState.statusFilter === 'focus' && !activeState.focusSet.has(card.id)) {
      activeState.deck.splice(activeState.currentIndex, 1);
      if (activeState.currentIndex >= activeState.deck.length) {
        activeState.currentIndex = Math.max(0, activeState.deck.length - 1);
      }
      resetCardInteractionState(false);
    }
    renderCard();
  }

  function rateCurrent(status) {
    if (!activeState || activeState.deck.length === 0 || activeState.roundFinished) return;
    const card = activeState.deck[activeState.currentIndex];
    activeState.masteryMap[card.id] = status;

    if (activeMod.onAfterRate) {
      activeMod.onAfterRate(card, status, activeState);
    }

    saveState();
    if (window.CalcStudyPlan && window.CalcStudyPlan.recordCardRating) {
      window.CalcStudyPlan.recordCardRating(activeMod.id, activeState.mode, card.id, status);
    }
    updateCounters();

    const labels = activeMod.ratingToast || {
      mastered: 'סומן כשולט ✓',
      review: 'סומן לחיזוק נוסף'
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
      renderCard();
      return;
    }

    // Advance to next card automatically
    if (activeState.currentIndex < activeState.deck.length - 1) {
      activeState.currentIndex++;
      resetCardInteractionState(false);
      renderCard();
      scrollCardIntoViewIfNeeded();
    } else {
      activeState.roundFinished = true;
      renderCard();
      scrollCardIntoViewIfNeeded();
    }
  }

  function switchMode(newMode) {
    if (!activeMod || !activeState) return;
    if (activeState.mode === newMode) return;
    activeState.mode = newMode;
    activeState.selectedTopics = new Set(activeMod.getTopics(newMode));
    activeState.cardIdsFilter = null;
    planContext = null;
    renderPlanContextBar();
    if (activeMod.getExams) activeState.selectedExams = new Set(activeMod.getExams(newMode));
    activeState.statusFilter = 'all';
    syncHeaderAndChrome();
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
    modal.classList.add('open');
    const input = document.getElementById('indexSearchInput');
    input.value = '';
    renderWeaknessMap();
    renderIndexList('');
    setTimeout(() => input.focus(), 60);
  }

  function closeIndexModal() {
    document.getElementById('indexModal').classList.remove('open');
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
      listEl.innerHTML = `<div style="padding:1.5rem; text-align:center; color:var(--ink-muted); font-weight:700;">לא נמצאו תוצאות עבור "${query}"</div>`;
      return;
    }

    listEl.innerHTML = filtered.map((card, idx) => {
      const m = activeState.masteryMap[card.id];
      const focused = activeState.focusSet.has(card.id);
      const dotCls = m === 'mastered' ? 'mastered' : isReviewStatus(m) ? 'review' : '';
      const displayTitle = activeMod.getIndexTitle ? activeMod.getIndexTitle(card) : (card.title || card.goalTitle || '');
      const displayMeta = activeMod.getIndexMeta ? activeMod.getIndexMeta(card) : (card.topic || '');
      return `
        <button type="button" class="index-item" data-jump-id="${card.id}">
          <span class="status-dot ${dotCls}" title="${m || 'טרם טופל'}"></span>
          <div class="index-item-main">
            <div class="index-item-title">${idx + 1}. ${displayTitle}</div>
            <div class="index-item-topic">${displayMeta}</div>
          </div>
          ${focused ? `<span class="icon-slot" style="color:var(--crimson);" aria-label="מסומן למיקוד">${window.CalcIcons.svg('star', { size: 15, filled: true, label: 'מסומן למיקוד' })}</span>` : ''}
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

  function jumpToCardInCurrentModule(cardId, shouldReveal) {
    const mod = activeMod;
    const st = activeState;
    // Ensure card is in current mode; if not, switch mode
    const inM1 = mod.getSourceCards('mode1').some(c => c.id === cardId);
    const inM2 = mod.getSourceCards('mode2').some(c => c.id === cardId);
    if (inM1 && st.mode !== 'mode1') {
      st.mode = 'mode1';
    } else if (inM2 && st.mode !== 'mode2') {
      st.mode = 'mode2';
    }

    // Clear filters so target card is guaranteed visible
    st.statusFilter = 'all';
    st.selectedTopics = new Set(mod.getTopics(st.mode));
    if (mod.getExams) st.selectedExams = new Set(mod.getExams(st.mode));
    syncHeaderAndChrome();
    renderFilterMenus();
    rebuildDeck(false, cardId);

    if (shouldReveal && mod.forceReveal) {
      mod.forceReveal(st);
      renderCard();
    }
  }

  function renderPlanContextBar() {
    const bar = document.getElementById('planContextBar');
    if (!bar) return;
    if (!planContext) {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }
    const iconName = planContext.kind === 'dailySrs' ? 'repeat' : 'target';
    const title = planContext.title || 'תוכנית היום';
    bar.classList.remove('hidden');
    bar.innerHTML = `
      <div class="plan-context-info">
        <span class="plan-context-icon">${window.CalcIcons.svg(iconName, { size: 15 })}</span>
        <span class="plan-context-text">
          <strong>${title}</strong>
          <span class="summary-dot" aria-hidden="true">•</span>
          <span>${planContext.stepLabel || ''}</span>
        </span>
      </div>
      <button type="button" class="plan-context-back-btn" id="planContextBackBtn">
        <span>חזרה לראשי</span>
        ${window.CalcIcons.svg('arrowLeft', { size: 14 })}
      </button>
    `;
    const backBtn = document.getElementById('planContextBackBtn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        if (window.CalcApp) window.CalcApp.openHome(true);
      });
    }
    renderKaTeX(bar);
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

    planContext = opts.planContext || null;

    let needsRebuild = false;

    if (opts.mode && (opts.mode === 'mode1' || opts.mode === 'mode2') && activeState.mode !== opts.mode) {
      activeState.mode = opts.mode;
      activeState.selectedTopics = new Set(mod.getTopics(opts.mode));
      if (mod.getExams) activeState.selectedExams = new Set(mod.getExams(opts.mode));
      activeState.cardIdsFilter = null;
      activeState.statusFilter = 'all';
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
    } else if (opts.resetTopics || !opts.planContext) {
      if (opts.resetTopics || activeState.cardIdsFilter) {
        activeState.selectedTopics = new Set(mod.getTopics(activeState.mode));
        activeState.cardIdsFilter = null;
        needsRebuild = true;
      }
    }

    if (opts.statusFilter) {
      activeState.statusFilter = opts.statusFilter;
      needsRebuild = true;
    }

    if (typeof opts.blindMix === 'boolean') {
      activeState.blindMix = opts.blindMix;
      needsRebuild = true;
    }

    syncHeaderAndChrome();
    renderPlanContextBar();
    renderFilterMenus();

    if (opts.jumpToCardId) {
      jumpToCardInCurrentModule(opts.jumpToCardId, !!opts.reveal);
    } else if (needsRebuild || activeState.deck.length === 0) {
      rebuildDeck(activeState.blindMix);
    } else {
      updateCounters();
      renderCard();
    }
  }

  function resetCurrentModeProgress() {
    if (!activeMod || !activeState) return;
    const source = getSourceCards();
    if (!confirm(`לאפס את כל סימוני ההתקדמות במצב "${activeMod.modes[activeState.mode].label}"? (סימניות ★ למיקוד יישמרו)`)) {
      return;
    }
    source.forEach(c => {
      delete activeState.masteryMap[c.id];
      if (activeState.subMasteryMap) delete activeState.subMasteryMap[c.id];
    });
    if (activeState.weaknessMap) {
      activeState.weaknessMap = {};
    }
    saveState();
    if (window.CalcStudyPlan && window.CalcStudyPlan.recordCardRating) {
      window.CalcStudyPlan.recordCardRating(activeMod.id, activeState.mode, card.id, status);
    }
    updateCounters();
    renderCard();
    showToast('מעקב ההתקדמות במצב זה אופס');
  }

  function handleKeyDown(e) {
    if (!activeMod || !activeState) return;
    const view = document.getElementById('moduleView');
    if (!view || view.classList.contains('hidden')) return;

    const indexOpen = document.getElementById('indexModal').classList.contains('open');
    const bankOpen = document.getElementById('bankModal').classList.contains('open');

    if (e.key === 'Escape') {
      closeIndexModal();
      document.getElementById('bankModal').classList.remove('open');
      closeAllPopovers();
      return;
    }

    if (indexOpen || bankOpen) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (e.key === '/') {
      e.preventDefault();
      openIndexModal();
      return;
    }

    if (activeState.roundFinished || activeState.deck.length === 0) return;

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      navigate(1);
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
    document.getElementById('tabMode1').addEventListener('click', () => switchMode('mode1'));
    document.getElementById('tabMode2').addEventListener('click', () => switchMode('mode2'));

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
