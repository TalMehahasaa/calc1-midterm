// =========================================================================
// Main Application Controller: Router, Home Dashboard, Navigation & Init
// =========================================================================
(function () {
  'use strict';

  const { StorageAdapter, getModuleStats } = window.CalcStorage;
  const {
    applyFontScale,
    changeFontScale,
    applyTheme,
    toggleTheme,
    showToast,
    renderKaTeX,
    createTabPill,
    triggerEnterAnimation,
    openModal,
    closeModal,
    isAnyModalOpen,
    confirmDialog
  } = window.CalcUtils;

  let currentView = 'home'; // 'home' | 'daily' | 'modA' | 'modExam' | 'examSim' | 'diagnostics'
  let suppressHashEvent = false;
  let hasInitialRoute = false;
  let navPill = null;

  function setNavActive(viewId, instant = false) {
    document.querySelectorAll('.global-nav-btn[data-nav]').forEach(btn => {
      const isAct = btn.getAttribute('data-nav') === viewId;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-current', isAct ? 'page' : 'false');
    });
    if (navPill) navPill.update(instant);
  }

  function syncUrlHash() {
    let targetHash = '#home';
    if (currentView === 'daily' && window.CalcDailySession) {
      targetHash = window.CalcDailySession.getRouteHash();
    } else if (currentView === 'examSim' && window.CalcExamSim) {
      targetHash = window.CalcExamSim.getRouteHash();
    } else if (currentView === 'diagnostics' && window.CalcDiagnosticsView) {
      targetHash = window.CalcDiagnosticsView.getRouteHash();
    } else if (currentView !== 'home') {
      const st = window.DeckEngine.getActiveState();
      const mode = st ? st.mode : 'mode1';
      targetHash = `#${currentView}/${mode}`;
    }
    if (window.location.hash !== targetHash) {
      suppressHashEvent = true;
      window.location.hash = targetHash;
      setTimeout(() => { suppressHashEvent = false; }, 0);
    }
  }

  function renderHomeDashboard() {
    const dataA = window.CalcData.modA;
    const dataB = window.CalcData.modB;
    const dataC = window.CalcData.modC;

    const statsA = getModuleStats('modA', dataA.MODE1_CARDS, dataA.MODE2_CARDS);
    const statsB = getModuleStats('modB', dataB.MODE1_CARDS, dataB.MODE2_CARDS);
    const statsC = getModuleStats('modC', dataC.TF_CARDS, dataC.MCQ_CARDS);

    const totalExamPracticed = statsB.mastered + statsB.review + statsC.mastered + statsC.review;

    const srs = window.CalcStudyPlan.getDailySrsSnapshot();
    const dailySet = window.CalcStudyPlan.getDailySetSnapshot();
    const strongPct = srs.totalModA ? Math.round((srs.strongCount / srs.totalModA) * 100) : 0;
    const srsRecallSub = srs.reviewedToday > 0
      ? `זכרת ${srs.rememberedToday} מתוך ${srs.reviewedToday} (${srs.recallPct}%)`
      : 'טרם תורגלו היום';
    const setTodaySub = dailySet.setsCompletedToday > 0
      ? `הושלמו ${dailySet.setsCompletedToday} סטים היום`
      : 'פתוחות, באגים ואמריקאיות';

    const srsRowsHtml = srs.rows
      .filter(r => r.total > 0)
      .map(r => {
        const metaHtml = r.isDone
          ? `${window.CalcIcons.svg('check', { size: 13 })} <span>${r.done}/${r.total}</span>`
          : `<span>${r.done}/${r.total}</span>`;
        return `
          <button type="button" class="daily-set-row ${r.isDone ? 'is-done' : ''}" data-srs-bucket="${r.key}">
            <span class="daily-set-row-label">${r.label}</span>
            <span class="daily-set-row-meta ${r.isDone ? 'is-done' : ''}">${metaHtml}</span>
            <span class="daily-set-row-arrow" aria-hidden="true">${window.CalcIcons.svg('arrowLeft', { size: 14 })}</span>
          </button>
        `;
      }).join('');

    const srsPrimaryLabel = srs.isAllDone
      ? 'סבב שינון נוסף להיום'
      : (srs.done > 0 ? `המשך שינון יומי (${srs.remaining} נשארו)` : `התחל שינון יומי (${srs.remaining} כרטיסיות)`);
    const srsBadge = srs.isAllDone
      ? `<span class="daily-card-badge is-active">הושלם להיום</span>`
      : '';

    const presetButtonsHtml = dailySet.presets.map(p => `
      <button type="button" class="preset-pill ${p.id === dailySet.presetId ? 'active' : ''}" data-set-preset="${p.id}" aria-pressed="${p.id === dailySet.presetId ? 'true' : 'false'}">${p.label}</button>
    `).join('');

    const practiceLabels = {
      open: 'שאלות פתוחות',
      bugs: 'ציד באגים',
      mcq: 'אמריקאיות'
    };
    const setRowsHtml = dailySet.rows.map(r => {
      const metaHtml = r.isDone
        ? `${window.CalcIcons.svg('check', { size: 13 })} <span>${r.done}/${r.total}</span>`
        : `<span>${r.done}/${r.total}</span>`;
      return `
        <button type="button" class="daily-set-row ${r.isDone ? 'is-done' : ''}" data-set-bucket="${r.key}">
          <span class="daily-set-row-label">${practiceLabels[r.key] || r.label}</span>
          <span class="daily-set-row-meta ${r.isDone ? 'is-done' : ''}">${metaHtml}</span>
          <span class="daily-set-row-arrow" aria-hidden="true">${window.CalcIcons.svg('arrowLeft', { size: 14 })}</span>
        </button>
      `;
    }).join('');

    const setPrimaryLabel = dailySet.isAllDone
      ? 'הרכב סט נוסף להיום'
      : (dailySet.done > 0 ? `המשך תרגול יומי (${dailySet.total - dailySet.done} נשארו)` : 'התחל תרגול יומי');

    const homeEl = document.getElementById('homeView');
    homeEl.innerHTML = `
      <section class="home-hero home-hero-minimal">
        <h1 class="home-hero-title">חדו״א 1ת — הכנה לבוחן אמצע</h1>
        <div class="home-mobile-study-actions">
          <button type="button" class="daily-primary-btn ${srs.isAllDone ? 'is-teal' : ''}" data-start-daily="srs">
            ${window.CalcIcons.svg(srs.isAllDone ? 'refreshCw' : 'play', { size: 14, filled: !srs.isAllDone })}
            <span>${srsPrimaryLabel}</span>
          </button>
          <button type="button" class="ctrl-btn daily-secondary-btn" data-start-daily="practice">
            ${setPrimaryLabel}
          </button>
        </div>
      </section>

      <section class="home-single-strip" aria-label="סיכום התקדמות">
        <div class="home-strip-col">
          <div class="home-strip-head">
            <span>משפטים היום</span>
          </div>
          <div class="home-strip-big">${srs.reviewedToday}</div>
        </div>

        <div class="home-strip-col">
          <div class="home-strip-head">
            <span>שאלות היום</span>
          </div>
          <div class="home-strip-big">${dailySet.practicedToday || 0}</div>
        </div>

        <span class="home-strip-sep" aria-hidden="true"></span>

        <div class="home-strip-col">
          <div class="home-strip-head">
            <span>לטווח ארוך</span>
          </div>
          <div class="home-strip-big" dir="ltr">${srs.strongCount}<span class="home-metric-den">/${srs.totalModA}</span></div>
        </div>

        <div class="home-strip-col">
          <div class="home-strip-head">
            <span>סה״כ שאלות בוחן</span>
          </div>
          <div class="home-strip-big">${totalExamPracticed}</div>
        </div>
      </section>

      <!-- Daily Study Hub: 2 Focused Tracks -->
      <section class="daily-hub" aria-label="תוכנית היום">
        <!-- Track 1: Daily Theorem & Tool Recall (SRS) -->
        <article class="daily-card daily-srs-card ${srs.isAllDone ? 'is-done' : ''}">
          <div class="daily-card-head">
            <h2 class="daily-card-title home-track-title">
              <span class="home-track-icon">${window.CalcIcons.svg('bookOpen', { size: 19 })}</span>
              שינון יומי
            </h2>
            ${srsBadge}
          </div>

          <div class="daily-card-body">
            <div class="home-track-progress" role="group" aria-label="התקדמות בשינון היומי">
              <div class="daily-set-bar" aria-hidden="true">
                <div class="daily-set-fill" style="transform:scaleX(${(srs.pct || 0) / 100});"></div>
              </div>
              <span class="daily-set-counter" dir="ltr">${srs.done}/${srs.total}</span>
            </div>
            <div class="daily-set-list">
              ${srsRowsHtml}
            </div>
          </div>

          <div class="daily-card-actions">
            <button type="button" class="daily-primary-btn ${srs.isAllDone ? 'is-teal' : ''}" data-start-daily="srs">
              ${window.CalcIcons.svg(srs.isAllDone ? 'refreshCw' : 'play', { size: 14, filled: !srs.isAllDone })}
              <span>${srsPrimaryLabel}</span>
            </button>
          </div>
        </article>

        <!-- Track 2: Daily Practice Set -->
        <article class="daily-card daily-set-card ${dailySet.isAllDone ? 'is-done' : ''}">
          <div class="daily-card-head">
            <h2 class="daily-card-title home-track-title">
              <span class="home-track-icon">${window.CalcIcons.svg('listChecks', { size: 19 })}</span>
              תרגול יומי
            </h2>
            <div class="preset-switcher" role="group" aria-label="גודל הסט היומי">
              ${presetButtonsHtml}
            </div>
          </div>

          <div class="daily-card-body">
            <div class="home-track-progress" role="group" aria-label="התקדמות בתרגול היומי">
              <div class="daily-set-bar" aria-hidden="true">
                <div class="daily-set-fill" style="transform:scaleX(${(dailySet.pct || 0) / 100});"></div>
              </div>
              <span class="daily-set-counter" dir="ltr">${dailySet.done}/${dailySet.total}</span>
            </div>
            <div class="daily-set-list">
              ${setRowsHtml}
            </div>
          </div>

          <div class="daily-card-actions">
            <button type="button" class="daily-primary-btn ${dailySet.isAllDone ? 'is-teal' : ''}" data-start-daily="practice">
              ${window.CalcIcons.svg(dailySet.isAllDone ? 'refreshCw' : 'play', { size: 14, filled: !dailySet.isAllDone })}
              <span>${setPrimaryLabel}</span>
            </button>
          </div>
        </article>
      </section>

      <!-- Quiet Free-Access Bar -->
      <section class="home-quick-bar" aria-label="גישה חופשית">
        <span class="home-quick-label">גישה חופשית</span>
        <div class="home-quick-links">
          <button type="button" class="ctrl-btn" data-open-mod="modA" data-open-mode="mode1">משפטים וכלים</button>
          <button type="button" class="ctrl-btn" data-open-mod="modExam" data-open-mode="mode1">שאלות בוחן</button>
          <button type="button" class="ctrl-btn" id="homeOpenExamSimBtn">סימולציית בוחן</button>
          <button type="button" class="ctrl-btn" id="homeOpenBankBtn">דוגמאות נגדיות</button>
        </div>
      </section>
    `;

    // Bind Daily SRS rows & primary CTA -> dedicated Daily Session View
    homeEl.querySelectorAll('[data-srs-bucket]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-srs-bucket');
        openDaily('srs', key, {}, true);
      });
    });

    homeEl.querySelectorAll('[data-start-daily="srs"]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (srs.isAllDone) {
          window.CalcStudyPlan.addExtraSrsBatch();
          renderHomeDashboard();
          showToast('הורכב סבב שינון נוסף להיום');
        } else {
          openDaily('srs', srs.nextRow ? srs.nextRow.key : null, {}, true);
        }
      });
    });

    // Bind Daily Set preset switcher
    homeEl.querySelectorAll('[data-set-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-set-preset');
        window.CalcStudyPlan.setDailyPreset(pid);
        renderHomeDashboard();
      });
    });

    // Bind Daily Set row clicks -> dedicated Daily Session View
    homeEl.querySelectorAll('[data-set-bucket]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-set-bucket');
        openDaily('practice', key, {}, true);
      });
    });

    // Bind Daily Set primary CTA
    homeEl.querySelectorAll('[data-start-daily="practice"]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (dailySet.isAllDone) {
          window.CalcStudyPlan.regenerateDailySet(true);
          renderHomeDashboard();
          showToast('הורכב סט חדש להיום');
        } else {
          openDaily('practice', dailySet.nextRow ? dailySet.nextRow.key : null, {}, true);
        }
      });
    });

    // Bind Free-Access module cards
    homeEl.querySelectorAll('[data-open-mod]').forEach(btn => {
      btn.addEventListener('click', () => {
        openModule(btn.getAttribute('data-open-mod'), {
          mode: btn.getAttribute('data-open-mode'),
          resetTopics: true,
          resetExams: true,
          statusFilter: 'all'
        });
      });
    });

    const examSimBtn = document.getElementById('homeOpenExamSimBtn');
    if (examSimBtn) {
      examSimBtn.addEventListener('click', () => openExamSim(true));
    }

    const bankBtn = document.getElementById('homeOpenBankBtn');
    if (bankBtn) {
      bankBtn.addEventListener('click', () => window.CalcModules.modC.openBankModal());
    }

    renderKaTeX(homeEl);
  }

  function openHome(updateHash = true) {
    const viewChanged = hasInitialRoute && currentView !== 'home';
    if (window.CalcDailySession && window.CalcDailySession.isActive()) {
      window.CalcDailySession.close();
    }
    if (window.CalcExamSim && window.CalcExamSim.isActive()) {
      window.CalcExamSim.close();
    }
    if (window.CalcDiagnosticsView && window.CalcDiagnosticsView.isActive()) {
      window.CalcDiagnosticsView.close();
    }
    currentView = 'home';
    document.body.setAttribute('data-module', 'home');
    document.body.setAttribute('data-mode', 'mode1');
    const homeEl = document.getElementById('homeView');
    homeEl.classList.remove('hidden');
    document.getElementById('dailyView').classList.add('hidden');
    document.getElementById('examSimView').classList.add('hidden');
    document.getElementById('diagnosticsView').classList.add('hidden');
    document.getElementById('moduleView').classList.add('hidden');
    document.getElementById('mobileStickyBar').innerHTML = '';
    setNavActive('home', !hasInitialRoute);
    renderHomeDashboard();
    if (viewChanged) triggerEnterAnimation(homeEl, 'view-enter');
    hasInitialRoute = true;
    if (updateHash) syncUrlHash();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openDaily(kind, bucketKey, options = {}, updateHash = true) {
    if (!window.CalcDailySession) {
      openHome(updateHash);
      return;
    }
    if (window.CalcExamSim && window.CalcExamSim.isActive()) {
      window.CalcExamSim.close();
    }
    if (window.CalcDiagnosticsView && window.CalcDiagnosticsView.isActive()) {
      window.CalcDiagnosticsView.close();
    }
    const viewChanged = hasInitialRoute && currentView !== 'daily';
    currentView = 'daily';
    document.getElementById('homeView').classList.add('hidden');
    document.getElementById('examSimView').classList.add('hidden');
    document.getElementById('diagnosticsView').classList.add('hidden');
    document.getElementById('moduleView').classList.add('hidden');
    const dailyEl = document.getElementById('dailyView');
    dailyEl.classList.remove('hidden');
    setNavActive(null, !hasInitialRoute);
    window.CalcDailySession.open(kind, bucketKey || null, options);
    if (viewChanged) triggerEnterAnimation(dailyEl, 'view-enter');
    hasInitialRoute = true;
    if (updateHash) syncUrlHash();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openExamSim(updateHash = true) {
    if (!window.CalcExamSim) {
      openHome(updateHash);
      return;
    }
    if (window.CalcDailySession && window.CalcDailySession.isActive()) {
      window.CalcDailySession.close();
    }
    if (window.CalcDiagnosticsView && window.CalcDiagnosticsView.isActive()) {
      window.CalcDiagnosticsView.close();
    }
    const viewChanged = hasInitialRoute && currentView !== 'examSim';
    currentView = 'examSim';
    document.getElementById('homeView').classList.add('hidden');
    document.getElementById('dailyView').classList.add('hidden');
    document.getElementById('diagnosticsView').classList.add('hidden');
    document.getElementById('moduleView').classList.add('hidden');
    document.getElementById('mobileStickyBar').innerHTML = '';
    const examEl = document.getElementById('examSimView');
    examEl.classList.remove('hidden');
    setNavActive('examSim', !hasInitialRoute);
    window.CalcExamSim.open();
    if (viewChanged) triggerEnterAnimation(examEl, 'view-enter');
    hasInitialRoute = true;
    if (updateHash) syncUrlHash();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openDiagnostics(updateHash = true) {
    if (!window.CalcDiagnosticsView) {
      openHome(updateHash);
      return;
    }
    if (window.CalcDailySession && window.CalcDailySession.isActive()) {
      window.CalcDailySession.close();
    }
    if (window.CalcExamSim && window.CalcExamSim.isActive()) {
      window.CalcExamSim.close();
    }
    const viewChanged = hasInitialRoute && currentView !== 'diagnostics';
    currentView = 'diagnostics';
    document.getElementById('homeView').classList.add('hidden');
    document.getElementById('dailyView').classList.add('hidden');
    document.getElementById('examSimView').classList.add('hidden');
    document.getElementById('moduleView').classList.add('hidden');
    document.getElementById('mobileStickyBar').innerHTML = '';
    const diagEl = document.getElementById('diagnosticsView');
    diagEl.classList.remove('hidden');
    setNavActive('diagnostics', !hasInitialRoute);
    window.CalcDiagnosticsView.open();
    if (viewChanged) triggerEnterAnimation(diagEl, 'view-enter');
    hasInitialRoute = true;
    if (updateHash) syncUrlHash();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openModule(modId, options = {}, updateHash = true) {
    // Map legacy modB / modC ids to merged modExam cleanly
    let resolvedModId = modId;
    const resolvedOpts = Object.assign({}, options);
    if (modId === 'modB') {
      resolvedModId = 'modExam';
      if (!resolvedOpts.mode || resolvedOpts.mode === 'mode1') resolvedOpts.mode = 'mode1';
      else if (resolvedOpts.mode === 'mode2') resolvedOpts.mode = 'mode2';
    } else if (modId === 'modC') {
      resolvedModId = 'modExam';
      if (resolvedOpts.mode === 'mode2') resolvedOpts.mode = 'mode4';
      else resolvedOpts.mode = 'mode3';
    }

    const mod = window.CalcModules[resolvedModId];
    if (!mod) {
      openHome(updateHash);
      return;
    }
    if (window.CalcDailySession && window.CalcDailySession.isActive()) {
      window.CalcDailySession.close();
    }
    if (window.CalcExamSim && window.CalcExamSim.isActive()) {
      window.CalcExamSim.close();
    }
    if (window.CalcDiagnosticsView && window.CalcDiagnosticsView.isActive()) {
      window.CalcDiagnosticsView.close();
    }
    const viewChanged = hasInitialRoute && currentView !== resolvedModId;
    currentView = resolvedModId;
    document.getElementById('homeView').classList.add('hidden');
    document.getElementById('dailyView').classList.add('hidden');
    document.getElementById('examSimView').classList.add('hidden');
    document.getElementById('diagnosticsView').classList.add('hidden');
    const modEl = document.getElementById('moduleView');
    modEl.classList.remove('hidden');
    setNavActive(resolvedModId, !hasInitialRoute);
    window.DeckEngine.mount(mod, resolvedOpts);
    if (viewChanged) triggerEnterAnimation(modEl, 'view-enter');
    hasInitialRoute = true;
    if (updateHash) syncUrlHash();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function routeFromHash() {
    if (suppressHashEvent) return;
    const raw = (window.location.hash || '').replace(/^#/, '');
    if (!raw || raw === 'home') {
      openHome(false);
      return;
    }

    const [pathPart, queryPart] = raw.split('?');
    const parts = pathPart.split('/');
    const [head, seg1, seg2] = parts;
    const params = new URLSearchParams(queryPart || '');
    const cardId = params.get('card');
    const reveal = params.get('reveal') === '1';

    if (head === 'daily') {
      const kind = seg1 === 'srs' ? 'srs' : 'practice';
      openDaily(kind, seg2 || null, { jumpToCardId: cardId || undefined, reveal }, false);
      return;
    }

    if (head === 'exam-sim') {
      openExamSim(false);
      return;
    }

    if (head === 'diagnostics') {
      openDiagnostics(false);
      return;
    }

    if (head === 'modA' && seg1 === 'mode3') {
      openModule('modA', { mode: 'mode1' }, false);
      window.history.replaceState(window.history.state, '', '#modA/mode1');
      return;
    }

    const validMode = (seg1 === 'mode1' || seg1 === 'mode2' || seg1 === 'mode3' || seg1 === 'mode4') ? seg1 : undefined;
    if (head === 'modA' || head === 'modExam' || head === 'modB' || head === 'modC') {
      openModule(head, {
        mode: validMode,
        jumpToCardId: cardId || undefined,
        reveal
      }, false);
    } else {
      openHome(false);
    }
  }

  function refreshCurrentView(opts = {}) {
    if (currentView === 'home') {
      if (opts.clearCache && window.DeckEngine && window.DeckEngine.clearCachedStates) {
        window.DeckEngine.clearCachedStates();
      }
      renderHomeDashboard();
    } else if (currentView === 'daily' && window.CalcDailySession) {
      if (opts.clearCache && window.DeckEngine && window.DeckEngine.clearCachedStates) {
        window.DeckEngine.clearCachedStates();
      }
      window.CalcDailySession.refresh(opts);
    } else if (currentView === 'examSim' && window.CalcExamSim) {
      if (opts.clearCache && window.DeckEngine && window.DeckEngine.clearCachedStates) {
        window.DeckEngine.clearCachedStates();
      }
      window.CalcExamSim.open();
    } else if (currentView === 'diagnostics' && window.CalcDiagnosticsView) {
      if (opts.clearCache && window.DeckEngine && window.DeckEngine.clearCachedStates) {
        window.DeckEngine.clearCachedStates();
      }
      window.CalcDiagnosticsView.refresh();
    } else {
      let prevCard = null;
      let prevMode = null;
      let prevExtra = null;
      if (!opts.resetState && window.DeckEngine) {
        const prevSt = window.DeckEngine.getActiveState();
        if (prevSt && !prevSt.roundFinished && Array.isArray(prevSt.deck)) {
          prevCard = prevSt.deck[prevSt.currentIndex] || null;
          prevMode = prevSt.mode || null;
          prevExtra = prevSt.extra || null;
        }
      }
      if (opts.clearCache && window.DeckEngine && window.DeckEngine.clearCachedStates) {
        window.DeckEngine.clearCachedStates();
      }
      openModule(currentView, prevCard ? {
        mode: prevMode,
        jumpToCardId: prevCard.id,
        preserveExtra: prevExtra,
        keepReturnTo: true
      } : {}, false);
    }
  }

  function bindSyncUI() {
    const syncModal = document.getElementById('syncModal');
    const openBtn = document.getElementById('openSyncBtn');
    const closeBtn = document.getElementById('closeSyncBtn');
    const dotEl = document.getElementById('syncStatusDot');
    const bannerEl = document.getElementById('syncStatusBanner');
    const connectBox = document.getElementById('syncConnectBox');
    const connectedBox = document.getElementById('syncConnectedBox');
    const codeInput = document.getElementById('syncCodeInput');
    const genBtn = document.getElementById('genSyncCodeBtn');
    const connectBtn = document.getElementById('connectSyncBtn');
    const activeCodeEl = document.getElementById('syncActiveCodeText');
    const copyLinkBtn = document.getElementById('copySyncLinkBtn');
    const disconnectBtn = document.getElementById('disconnectSyncBtn');

    if (!syncModal || !window.CalcSync) return;

    const renderSyncStatus = (st) => {
      if (dotEl) {
        dotEl.className = 'sync-dot';
        if (st.connected) dotEl.classList.add(`is-${st.state}`);
      }
      if (bannerEl) {
        bannerEl.className = 'sync-status-banner';
        if (!st.connected) {
          bannerEl.textContent = 'מצב מקומי בלבד (לא מסונכרן)';
        } else if (st.state === 'syncing') {
          bannerEl.textContent = 'מסנכרן מול הענן...';
          bannerEl.classList.add('is-syncing');
        } else if (st.state === 'error') {
          bannerEl.textContent = 'שגיאת חיבור לענן — נשמר מקומית בינתיים';
          bannerEl.classList.add('is-error');
        } else {
          bannerEl.textContent = 'מסונכרן לענן בזמן אמת';
          bannerEl.classList.add('is-synced');
        }
      }
      if (connectBox && connectedBox) {
        connectBox.classList.toggle('hidden', st.connected);
        connectedBox.classList.toggle('hidden', !st.connected);
      }
      if (activeCodeEl && st.code) {
        activeCodeEl.textContent = st.code;
      }
    };

    window.CalcSync.onStatusChange(renderSyncStatus);
    renderSyncStatus(window.CalcSync.getStatus());

    const openSync = () => {
      const st = window.CalcSync.getStatus();
      renderSyncStatus(st);
      openModal(syncModal, { initialFocusEl: st.connected ? copyLinkBtn : codeInput });
    };
    const closeSync = () => closeModal(syncModal);

    if (openBtn) openBtn.addEventListener('click', openSync);
    if (closeBtn) closeBtn.addEventListener('click', closeSync);
    syncModal.addEventListener('click', e => {
      if (e.target.id === 'syncModal') closeSync();
    });

    if (genBtn && codeInput) {
      genBtn.addEventListener('click', () => {
        codeInput.value = window.CalcSync.generateCode();
        codeInput.focus();
      });
    }

    const doConnect = async () => {
      if (!codeInput) return;
      const res = await window.CalcSync.connect(codeInput.value);
      if (!res.ok) {
        if (res.reason === 'invalid') {
          showToast('יש להזין קוד באורך 12 תווים לפחות (אותיות באנגלית/מספרים, או צור קוד אקראי)');
        } else {
          showToast('לא ניתן להתחבר כרגע לענן, נסה שוב');
        }
        return;
      }
      showToast(`מחובר ומסונכרן עם הקוד: ${res.code}`);
    };

    if (connectBtn) connectBtn.addEventListener('click', doConnect);
    if (codeInput) {
      codeInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') doConnect();
      });
    }

    if (copyLinkBtn) {
      copyLinkBtn.addEventListener('click', async () => {
        const url = window.CalcSync.getShareUrl();
        if (!url) return;
        try {
          await navigator.clipboard.writeText(url);
          showToast('הקישור המהיר הועתק — ניתן לפתוח אותו במכשיר נוסף');
        } catch (e) {
          showToast('לא ניתן להעתיק אוטומטית — ניתן להעתיק את הקוד למעלה');
        }
      });
    }

    if (disconnectBtn) {
      disconnectBtn.addEventListener('click', () => {
        window.CalcSync.disconnect();
        showToast('הסנכרון נותק במכשיר זה (הנתונים בענן נשמרו)');
      });
    }

    const pendingCode = window.CalcSync.getPendingUrlCode ? window.CalcSync.getPendingUrlCode() : '';
    if (pendingCode) {
      window.CalcSync.clearPendingUrlCode();
      if (codeInput) codeInput.value = pendingCode;
      if (connectBox && connectedBox) {
        connectBox.classList.remove('hidden');
        connectedBox.classList.add('hidden');
      }
      if (bannerEl) {
        bannerEl.className = 'sync-status-banner is-syncing';
        bannerEl.textContent = 'קוד סנכרון התקבל מהקישור — אשר התחברות כדי להחיל ולסנכרן את הנתונים.';
      }
      openModal(syncModal, { initialFocusEl: connectBtn || codeInput });
    }
  }

  function init() {
    // Support ?reset=1 URL param only after explicit user confirmation
    let shouldPromptReset = false;
    try {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('reset') === '1') {
        urlParams.delete('reset');
        const cleanQuery = urlParams.toString();
        const cleanUrl = `${window.location.pathname}${cleanQuery ? '?' + cleanQuery : ''}${window.location.hash}`;
        window.history.replaceState({}, '', cleanUrl);
        shouldPromptReset = true;
      }
    } catch (e) { /* ignore */ }

    if (window.CalcIcons) window.CalcIcons.hydrateStaticIcons(document);
    applyTheme();
    applyFontScale();
    navPill = createTabPill(document.querySelector('.global-nav-tabs'), '.global-nav-btn.active');

    // Global nav buttons
    document.querySelectorAll('.global-nav-btn[data-nav]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-nav');
        if (target === 'home') openHome(true);
        else if (target === 'examSim') openExamSim(true);
        else if (target === 'diagnostics') openDiagnostics(true);
        else openModule(target, {}, true);
      });
    });

    // Global font & theme buttons
    document.getElementById('fontDecBtn').addEventListener('click', () => changeFontScale(-0.08));
    document.getElementById('fontIncBtn').addEventListener('click', () => changeFontScale(0.08));
    document.getElementById('themeToggleBtn').addEventListener('click', toggleTheme);

    // Counterexample bank modal events
    document.getElementById('openBankBtn').addEventListener('click', () => window.CalcModules.modC.openBankModal());
    document.getElementById('closeBankBtn').addEventListener('click', () => window.CalcModules.modC.closeBankModal());
    document.getElementById('bankModal').addEventListener('click', e => {
      if (e.target.id === 'bankModal') window.CalcModules.modC.closeBankModal();
    });

    // Keyboard shortcuts legend modal events
    const shortcutsModal = document.getElementById('shortcutsModal');
    const openShortcutsModal = () => shortcutsModal && openModal(shortcutsModal);
    const closeShortcutsModal = () => shortcutsModal && closeModal(shortcutsModal);
    document.getElementById('openShortcutsBtn').addEventListener('click', openShortcutsModal);
    document.getElementById('closeShortcutsBtn').addEventListener('click', closeShortcutsModal);
    shortcutsModal.addEventListener('click', e => {
      if (e.target.id === 'shortcutsModal') closeShortcutsModal();
    });
    document.addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;
      if (e.key === '?') {
        if (shortcutsModal.classList.contains('open')) {
          e.preventDefault();
          closeShortcutsModal();
        } else if (!isAnyModalOpen()) {
          e.preventDefault();
          openShortcutsModal();
        }
      }
    });

    // Bind DeckEngine controls once
    window.DeckEngine.bindGlobalControlEvents();

    // Initialize Cloud Sync & bind Sync Modal
    if (window.CalcSync) {
      window.CalcSync.init();
      bindSyncUI();
    }

    // Route initial view from hash
    window.addEventListener('hashchange', routeFromHash);
    routeFromHash();

    if (shouldPromptReset) {
      confirmDialog({
        title: 'איפוס נתוני התקדמות',
        message: 'לאפס את כל נתוני ההתקדמות המקומיים?',
        confirmLabel: 'איפוס מלא',
        danger: true
      }).then(ok => {
        if (!ok) return;
        StorageAdapter.clearAllModules();
        window.DeckEngine.clearCachedStates();
        refreshCurrentView({ resetState: true });
        showToast('נתוני ההתקדמות המקומיים אופסו');
      });
    }

    // Ensure KaTeX re-renders once deferred auto-render script finishes loading
    window.addEventListener('load', () => {
      if (currentView === 'home') {
        renderKaTeX(document.getElementById('homeView'));
      } else if (currentView === 'daily') {
        renderKaTeX(document.getElementById('dailyView'));
      } else if (currentView === 'examSim') {
        renderKaTeX(document.getElementById('examSimView'));
      } else if (currentView === 'diagnostics') {
        renderKaTeX(document.getElementById('diagnosticsView'));
      } else {
        window.DeckEngine.renderCard();
      }
    });
  }

  window.CalcApp = {
    openHome,
    openDaily,
    openExamSim,
    openDiagnostics,
    openModule,
    syncUrlHash,
    refreshCurrentView
  };

  document.addEventListener('DOMContentLoaded', init);
})();
