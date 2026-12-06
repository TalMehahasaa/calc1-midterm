// =========================================================================
// Dedicated Daily Session View (Focus Mode for Daily SRS & Daily Practice)
// Renders a clean, distraction-free session with separated section tabs,
// single daily progress bar, and zero library filters or nav jumping.
// =========================================================================
(function () {
  'use strict';

  const { STORAGE_KEYS, StorageAdapter } = window.CalcStorage;
  const {
    showToast,
    renderKaTeX,
    scrollCardIntoViewIfNeeded,
    bindSwipe,
    createTabPill,
    isAnyModalOpen
  } = window.CalcUtils;

  const SHORT_BUCKET_LABELS = {
    theorems: 'משפטים והגדרות',
    tools: 'ארגז הכלים',
    counterexamples: 'דוגמאות נגד',
    open: 'פתוחות',
    bugs: 'ציד באגים',
    tf: 'נכון / מלכודת',
    mcq: 'אמריקאי'
  };

  let active = false;
  let sessionKind = null; // 'srs' | 'practice'
  let activeBucketKey = null;
  let activeMod = null;
  let activeState = null;
  let keydownBound = false;
  let dailyTabPill = null;

  function isReviewStatus(val) {
    return val === 'review' || val === 'stuck';
  }

  function getSnapshot(kind) {
    if (!window.CalcStudyPlan) return null;
    return kind === 'srs'
      ? window.CalcStudyPlan.getDailySrsSnapshot()
      : window.CalcStudyPlan.getDailySetSnapshot();
  }

  function getRows(kind) {
    const snap = getSnapshot(kind);
    if (!snap) return [];
    if (kind === 'srs') {
      return snap.rows
        .filter(r => r.total > 0)
        .map(r => Object.assign({}, r, { mod: 'modA' }));
    }
    return snap.rows;
  }

  function loadSubModState(mod, mode, cardIds, blindMix, bucketKey) {
    const keys = mod.storageKeys;
    const source = mod.getSourceCards(mode);
    const idOrder = new Map(cardIds.map((id, i) => [id, i]));
    const deck = source
      .filter(c => idOrder.has(c.id))
      .sort((a, b) => idOrder.get(a.id) - idOrder.get(b.id));

    const st = {
      mode,
      blindMix,
      statusFilter: 'all',
      selectedTopics: new Set(mod.getTopics(mode)),
      selectedExams: new Set(mod.getExams ? mod.getExams(mode) : []),
      cardIdsFilter: new Set(cardIds),
      deck,
      currentIndex: 0,
      roundFinished: false,
      isDailySession: true,
      dailyKind: sessionKind,
      dailyBucket: bucketKey,
      focusSet: new Set(StorageAdapter.getJSON(keys.FOCUS, [])),
      masteryMap: StorageAdapter.getJSON(keys.MASTERY, {}),
      subMasteryMap: keys.SUBMASTERY ? StorageAdapter.getJSON(keys.SUBMASTERY, {}) : {},
      weaknessMap: keys.WEAKNESS ? StorageAdapter.getJSON(keys.WEAKNESS, {}) : {},
      extra: mod.createExtraState ? mod.createExtraState() : {}
    };
    if (mod.loadState) mod.loadState(st);
    return st;
  }

  function saveState() {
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

  function resetCardInteractionState(keepBanner) {
    if (activeMod && activeMod.resetCardState && activeState) {
      activeMod.resetCardState(activeState, !!keepBanner);
    }
  }

  function renderHeader() {
    const headerEl = document.getElementById('dailySessionHeader');
    if (!headerEl || !active) return;

    const snap = getSnapshot(sessionKind);
    const rows = getRows(sessionKind);
    const title = sessionKind === 'srs' ? 'שינון יומי' : 'תרגול יומי';
    const sub = sessionKind === 'srs'
      ? 'משפטים, כלים ודוגמאות נגד לפי תזמון חזרה'
      : 'שאלות פתוחות, באגים, נכון/מלכודת ואמריקאיות';

    const done = snap ? snap.done : 0;
    const total = snap ? snap.total : 0;
    const pct = total > 0 ? Math.round((done / total) * 100) : 100;

    const tabsHtml = rows.map(r => {
      const isCurrent = r.key === activeBucketKey;
      const shortLbl = SHORT_BUCKET_LABELS[r.key] || r.label;
      return `
        <button
          type="button"
          class="mode-tab ${isCurrent ? 'active' : ''} ${r.isDone ? 'is-done-tab' : ''}"
          data-daily-tab="${r.key}"
          role="tab"
          aria-selected="${isCurrent ? 'true' : 'false'}"
        >
          <span>${shortLbl}</span>
          <span class="mode-count">${r.isDone ? window.CalcIcons.svg('check', { size: 11 }) : ''}${r.done}/${r.total}</span>
        </button>
      `;
    }).join('');

    headerEl.innerHTML = `
      <div class="header-row">
        <div class="brand">
          <h1 class="brand-title">${title}</h1>
          <div class="brand-sub">${sub}</div>
        </div>
        <div class="header-actions">
          <button type="button" class="icon-btn daily-back-btn" id="dailySessionBackBtn" title="חזרה לראשי">
            ${window.CalcIcons.svg('arrowRight', { size: 14 })}
            <span>חזרה לראשי</span>
          </button>
        </div>
      </div>

      <div class="daily-session-progress" aria-label="התקדמות יומית">
        <span class="daily-session-progress-text">התקדמות היום: <strong>${done}/${total}</strong> (${pct}%)</span>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="transform: scaleX(${pct / 100});"></div>
        </div>
      </div>

      ${rows.length > 1 ? `
        <div class="mode-switcher daily-plan-switcher" role="tablist" aria-label="חלקי התוכנית היומית" style="grid-template-columns: repeat(${rows.length}, minmax(0, 1fr));">
          ${tabsHtml}
        </div>
      ` : ''}
    `;

    const backBtn = document.getElementById('dailySessionBackBtn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        if (window.CalcApp) window.CalcApp.openHome(true);
      });
    }

    headerEl.querySelectorAll('[data-daily-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-daily-tab');
        if (key && key !== activeBucketKey) {
          switchBucket(key, true);
        }
      });
    });

    const switcherEl = headerEl.querySelector('.daily-plan-switcher');
    if (switcherEl) {
      const hadPill = Boolean(dailyTabPill);
      dailyTabPill = createTabPill(switcherEl, '.mode-tab.active');
      dailyTabPill.update(!hadPill);
    } else if (dailyTabPill) {
      dailyTabPill.destroy();
      dailyTabPill = null;
    }
  }

  function renderSectionSummary(stage) {
    const snap = getSnapshot(sessionKind);
    const rows = getRows(sessionKind);
    const curRow = rows.find(r => r.key === activeBucketKey);
    const nextRow = rows.find(r => !r.isDone && r.key !== activeBucketKey) || rows.find(r => !r.isDone);
    const allDone = snap ? snap.isAllDone : false;

    if (allDone) {
      const doneTitle = sessionKind === 'srs' ? 'סיימת את השינון היומי!' : 'סיימת את הסט היומי!';
      const doneDesc = sessionKind === 'srs'
        ? `עברת על כל ${snap.total} הכרטיסיות שתוזמנו להיום. אפשר לחזור לראשי או להרכיב סבב שינון נוסף להיום.`
        : `סיימת את כל ${snap.total} השאלות בסט היומי העיוור. אפשר לחזור לראשי או להרכיב סט עיוור חדש להיום.`;
      const extraBtnLabel = sessionKind === 'srs' ? 'תרגל סבב שינון נוסף להיום' : 'הרכב סט עיוור נוסף להיום';

      stage.innerHTML = `
        <div class="state-card">
          <h2 class="state-title">${doneTitle}</h2>
          <p class="state-desc">${doneDesc}</p>
          <div class="state-actions">
            <button type="button" class="primary-action-btn" id="dailyDoneHomeBtn">חזרה לראשי — הושלם להיום ✓</button>
            <button type="button" class="secondary-action-btn" id="dailyExtraRoundBtn">${extraBtnLabel}</button>
          </div>
        </div>
      `;

      const homeBtn = document.getElementById('dailyDoneHomeBtn');
      if (homeBtn) homeBtn.addEventListener('click', () => window.CalcApp && window.CalcApp.openHome(true));

      const extraBtn = document.getElementById('dailyExtraRoundBtn');
      if (extraBtn) {
        extraBtn.addEventListener('click', () => {
          if (sessionKind === 'srs') {
            window.CalcStudyPlan.addExtraSrsBatch();
            showToast('הורכב סבב שינון נוסף להיום');
          } else {
            window.CalcStudyPlan.regenerateDailySet(true);
            showToast('הורכב סט עיוור חדש להיום');
          }
          open(sessionKind, null, { updateHash: true });
        });
      }
    } else {
      const curLabel = curRow ? (SHORT_BUCKET_LABELS[curRow.key] || curRow.label) : '';
      const nextLabel = nextRow ? (SHORT_BUCKET_LABELS[nextRow.key] || nextRow.label) : '';
      const nextRem = nextRow ? nextRow.remainingIds.length : 0;

      stage.innerHTML = `
        <div class="state-card">
          <h2 class="state-title">סיימת את חלק "${curLabel}"!</h2>
          <p class="state-desc">
            התקדמות כוללת היום: ${snap ? `${snap.done} מתוך ${snap.total}` : ''}. אפשר להמשיך מיד לחלק הבא או לחזור שוב על החלק הזה.
          </p>
          <div class="state-actions">
            ${nextRow ? `<button type="button" class="primary-action-btn" id="dailyNextBucketBtn"><span>המשך אל ${nextLabel} (${nextRem})</span>${window.CalcIcons.svg('arrowLeft', { size: 15 })}</button>` : ''}
            <button type="button" class="secondary-action-btn" id="dailyRepeatBucketBtn">תרגל שוב "${curLabel}"</button>
            <button type="button" class="secondary-action-btn" id="dailySummaryHomeBtn">חזרה לראשי</button>
          </div>
        </div>
      `;

      const nextBtn = document.getElementById('dailyNextBucketBtn');
      if (nextBtn && nextRow) {
        nextBtn.addEventListener('click', () => switchBucket(nextRow.key, true));
      }
      const repBtn = document.getElementById('dailyRepeatBucketBtn');
      if (repBtn && curRow) {
        repBtn.addEventListener('click', () => loadBucket(curRow.key, { forceAllIds: true }));
      }
      const homeBtn = document.getElementById('dailySummaryHomeBtn');
      if (homeBtn) homeBtn.addEventListener('click', () => window.CalcApp && window.CalcApp.openHome(true));
    }

    renderMobileStickyBar();
    if (window.CalcAITutor && window.CalcAITutor.setCardContext) {
      window.CalcAITutor.setCardContext({ isCardActive: false });
    }
  }

  function renderCard(transitionDir) {
    if (!active || !activeMod || !activeState) return;
    const stage = document.getElementById('dailyCardStage');
    if (!stage) return;

    const mod = activeMod;
    const st = activeState;

    if (st.roundFinished || st.deck.length === 0) {
      renderSectionSummary(stage);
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
      masteryBadgeHTML = `<span class="mastery-tag mastered">${mod.badgeMastered || 'שולט'}</span>`;
    } else if (isReviewStatus(mastery)) {
      masteryBadgeHTML = `<span class="mastery-tag review">${mod.badgeReview || 'לחיזוק'}</span>`;
    }

    const topBannerHTML = mod.renderTopBanner ? mod.renderTopBanner(card, st) : '';
    const bodyHTML = mod.renderBody(card, st);
    const extraFooterHTML = mod.renderExtraFooter ? mod.renderExtraFooter(card, st) : '';
    const canRate = mod.canRate ? mod.canRate(card, st) : isRevealed;

    const rateLabels = mod.ratingLabels || { review: 'לחיזוק', mastered: 'שולט' };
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
            ${window.CalcAITutor && window.CalcAITutor.hasApiKey() ? `
              <button type="button" class="card-ai-btn" id="cardAiAskBtn" aria-label="שאלה לעוזר אישי על הכרטיסייה" title="שאלה לעוזר אישי על הכרטיסייה">
                <span class="icon-slot">${window.CalcIcons.svg('messageCircle', { size: 14 })}</span>
                <span class="card-ai-btn-label">עוזר AI</span>
              </button>
            ` : ''}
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
              <span>${isLast ? 'סיום חלק' : 'הבא'}</span>
              ${window.CalcIcons.svg('arrowLeft', { size: 15 })}
            </button>
          </div>
        </div>
      </article>
    `;

    const focusBtn = stage.querySelector('#focusBtn');
    if (focusBtn) focusBtn.addEventListener('click', toggleFocusCurrent);

    const cardAiBtn = stage.querySelector('#cardAiAskBtn');
    if (cardAiBtn && window.CalcAITutor) {
      cardAiBtn.addEventListener('click', e => {
        e.stopPropagation();
        window.CalcAITutor.openForCurrentCard();
      });
    }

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

    if (mod.bindBodyEvents) {
      mod.bindBodyEvents(stage, card, st);
    }

    bindSwipe(stage.querySelector('#activeCardEl'), () => navigate(-1), () => navigate(1));
    renderKaTeX(stage);
    if (window.CalcScreenshot) window.CalcScreenshot.attachCopyButtons(stage);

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

    if (prevDeckTransform) {
      const fillEl = stage.querySelector('.deck-progress-line-fill');
      if (fillEl) {
        requestAnimationFrame(() => {
          fillEl.style.transform = `scaleX(${deckPct / 100})`;
        });
      }
    }

    renderMobileStickyBar();

    if (window.CalcAITutor && window.CalcAITutor.setCardContext) {
      window.CalcAITutor.setCardContext({
        cardId: card.id,
        moduleId: mod.id,
        mode: st.mode,
        moduleTitle: mod.title,
        modeLabel: mod.modes[st.mode] ? mod.modes[st.mode].label : '',
        title: mod.getIndexTitle ? mod.getIndexTitle(card) : (card.title || card.goalTitle || ''),
        topic: card.topic || '',
        exam: card.exam || '',
        blindMix: st.blindMix,
        isRevealed,
        isCardActive: true,
        card
      });
    }
  }

  function renderMobileStickyBar() {
    const bar = document.getElementById('mobileStickyBar');
    if (!bar) return;
    if (!active || !activeMod || !activeState || activeState.roundFinished || activeState.deck.length === 0) {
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
      const rateLabels = mod.ratingLabels || { review: 'לחיזוק', mastered: 'שולט' };
      const mastery = st.masteryMap[card.id];
      centerHTML = `
        <button type="button" class="rate-btn rate-review ${isReviewStatus(mastery) ? 'selected' : ''}" id="mobRateReviewBtn">${rateLabels.reviewShort || rateLabels.review}</button>
        <button type="button" class="rate-btn rate-mastered ${mastery === 'mastered' ? 'selected' : ''}" id="mobRateMasteredBtn">${rateLabels.masteredShort || rateLabels.mastered}</button>
      `;
    } else {
      centerHTML = `<span class="sticky-hint-text">בחירת תשובה בכרטיסייה</span>`;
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
    if (!activeState || activeState.deck.length === 0 || activeState.roundFinished) return;
    const dir = delta > 0 ? 'next' : 'prev';
    const nextIdx = activeState.currentIndex + delta;
    if (nextIdx < 0) return;
    if (nextIdx >= activeState.deck.length) {
      activeState.roundFinished = true;
      renderHeader();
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
    renderCard(null);
  }

  function rateCurrent(status) {
    if (!activeMod || !activeState || activeState.deck.length === 0 || activeState.roundFinished) return;
    const card = activeState.deck[activeState.currentIndex];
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
    renderHeader();

    const labels = activeMod.ratingToast || {
      mastered: 'סומן כשולט',
      review: 'סומן לחיזוק'
    };
    showToast(status === 'mastered' ? labels.mastered : labels.review);

    if (activeState.currentIndex < activeState.deck.length - 1) {
      activeState.currentIndex++;
      resetCardInteractionState(false);
      renderCard('next');
      scrollCardIntoViewIfNeeded();
    } else {
      activeState.roundFinished = true;
      renderHeader();
      renderCard('next');
      scrollCardIntoViewIfNeeded();
    }
  }

  function loadBucket(bucketKey, opts = {}) {
    const rows = getRows(sessionKind);
    const targetRow = rows.find(r => r.key === bucketKey)
      || rows.find(r => !r.isDone)
      || rows[0];

    if (!targetRow) {
      activeBucketKey = null;
      activeMod = null;
      activeState = null;
      renderHeader();
      const stage = document.getElementById('dailyCardStage');
      if (stage) renderSectionSummary(stage);
      return;
    }

    activeBucketKey = targetRow.key;
    activeMod = window.CalcModules[targetRow.mod];
    const cardIds = (!opts.forceAllIds && targetRow.remainingIds.length > 0)
      ? targetRow.remainingIds
      : targetRow.ids;
    const blindMix = sessionKind === 'practice';

    activeState = loadSubModState(activeMod, targetRow.mode, cardIds, blindMix, activeBucketKey);

    if (opts.jumpToCardId) {
      const idx = activeState.deck.findIndex(c => c.id === opts.jumpToCardId);
      if (idx >= 0) {
        activeState.currentIndex = idx;
        if (opts.preserveExtra) {
          activeState.extra = opts.preserveExtra;
        } else if (opts.reveal && activeMod.forceReveal) {
          activeMod.forceReveal(activeState);
        }
      }
    }

    document.body.setAttribute('data-module', activeMod.id);
    document.body.setAttribute('data-mode', activeState.mode);
    document.body.classList.add('in-daily-session');

    renderHeader();
    renderCard('fade');
  }

  function switchBucket(bucketKey, updateHash = true) {
    loadBucket(bucketKey);
    if (updateHash && window.CalcApp) {
      window.CalcApp.syncUrlHash();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleKeyDown(e) {
    if (!active || !activeMod || !activeState) return;
    const view = document.getElementById('dailyView');
    if (!view || view.classList.contains('hidden')) return;

    const aiDrawer = document.getElementById('aiTutorDrawer');
    if (aiDrawer && aiDrawer.classList.contains('open')) return;

    if (isAnyModalOpen()) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;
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

  const engineDelegate = {
    renderCard: (dir) => renderCard(dir),
    saveState: () => saveState(),
    updateCounters: () => renderHeader(),
    renderMobileStickyBar: () => renderMobileStickyBar(),
    resetCardInteractionState: (keepBanner) => resetCardInteractionState(keepBanner),
    rateCurrent: (status) => rateCurrent(status),
    switchMode: (newMode) => {
      // Handle e.g. ModuleB "תרגל ציד באגים" switching to bugs bucket if present
      if (sessionKind === 'practice' && newMode === 'mode2') {
        const rows = getRows('practice');
        if (rows.some(r => r.key === 'bugs')) {
          switchBucket('bugs', true);
          return;
        }
      }
      if (window.CalcApp) window.CalcApp.openModule('modExam', { mode: newMode }, true);
    }
  };

  function open(kind, bucketKey, options = {}) {
    sessionKind = kind === 'srs' ? 'srs' : 'practice';
    active = true;

    const dailyEl = document.getElementById('dailyView');
    if (dailyEl && !document.getElementById('dailySessionHeader')) {
      dailyEl.innerHTML = `
        <header class="top-header daily-session-header" id="dailySessionHeader"></header>
        <section id="dailyCardStage" aria-live="polite"></section>
      `;
    }

    if (!keydownBound) {
      keydownBound = true;
      document.addEventListener('keydown', handleKeyDown);
    }

    if (window.DeckEngine && window.DeckEngine.setDelegate) {
      window.DeckEngine.setDelegate(engineDelegate);
    }

    loadBucket(bucketKey, options);
    if (options && options.updateHash && window.CalcApp) {
      window.CalcApp.syncUrlHash();
    }
  }

  function close() {
    active = false;
    sessionKind = null;
    activeBucketKey = null;
    activeMod = null;
    activeState = null;
    if (dailyTabPill) {
      dailyTabPill.destroy();
      dailyTabPill = null;
    }
    document.body.classList.remove('in-daily-session');
    const dailyEl = document.getElementById('dailyView');
    if (dailyEl) dailyEl.innerHTML = '';
    if (window.DeckEngine && window.DeckEngine.setDelegate) {
      window.DeckEngine.setDelegate(null);
    }
    if (window.CalcAITutor && window.CalcAITutor.setCardContext) {
      window.CalcAITutor.setCardContext(null);
    }
  }

  function getRouteHash() {
    if (!active || !sessionKind) return '#home';
    return activeBucketKey ? `#daily/${sessionKind}/${activeBucketKey}` : `#daily/${sessionKind}`;
  }

  function refresh(opts = {}) {
    if (!active || !sessionKind) return;
    if (!opts.resetState && activeState && !activeState.roundFinished && activeState.deck.length > 0) {
      const curCard = activeState.deck[activeState.currentIndex];
      if (curCard) {
        loadBucket(activeBucketKey, {
          jumpToCardId: curCard.id,
          preserveExtra: activeState.extra
        });
        return;
      }
    }
    loadBucket(activeBucketKey);
  }

  window.CalcDailySession = {
    open,
    close,
    refresh,
    isActive: () => active,
    getRouteHash
  };
})();
