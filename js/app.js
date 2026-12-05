// =========================================================================
// Main Application Controller: Router, Home Dashboard, Navigation & Init
// =========================================================================
(function () {
  'use strict';

  const { StorageAdapter, getModuleStats } = window.CalcStorage;
  const { applyFontScale, changeFontScale, applyTheme, toggleTheme, showToast, renderKaTeX } = window.CalcUtils;

  let currentView = 'home'; // 'home' | 'modA' | 'modB' | 'modC'
  let suppressHashEvent = false;

  function setNavActive(viewId) {
    document.querySelectorAll('.global-nav-btn[data-nav]').forEach(btn => {
      const isAct = btn.getAttribute('data-nav') === viewId;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-current', isAct ? 'page' : 'false');
    });
  }

  function syncUrlHash() {
    let targetHash = '#home';
    if (currentView !== 'home') {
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

    const totalItems = statsA.total + statsB.total + statsC.total;
    const totalMastered = statsA.mastered + statsB.mastered + statsC.mastered;
    const totalReview = statsA.review + statsB.review + statsC.review;
    const totalFocused = statsA.focused + statsB.focused + statsC.focused;
    const totalWeaknesses = statsB.activeWeaknesses + statsC.activeWeaknesses;
    const overallPct = totalItems ? Math.round((totalMastered / totalItems) * 100) : 0;

    const srs = window.CalcStudyPlan.getDailySrsSnapshot();
    const dailySet = window.CalcStudyPlan.getDailySetSnapshot();

    const srsHasBatch = srs.dailyBatchIds.length > 0;
    const srsPrimaryLabel = srsHasBatch
      ? (srs.reviewedToday > 0 ? `המשך שינון יומי (${srs.dailyBatchIds.length})` : `התחל שינון יומי (${srs.dailyBatchIds.length} משפטים)`)
      : 'עוד 10 משפטים להיום';
    const srsBadge = srs.reviewedToday > 0
      ? `היום: ${srs.reviewedToday} • זכרת ${srs.recallPct}%`
      : `ממתינים היום: ${srs.dailyBatchIds.length}`;

    const presetButtonsHtml = dailySet.presets.map(p => `
      <button type="button" class="preset-pill ${p.id === dailySet.presetId ? 'active' : ''}" data-set-preset="${p.id}" aria-pressed="${p.id === dailySet.presetId ? 'true' : 'false'}">${p.label}</button>
    `).join('');

    const setRowsHtml = dailySet.rows.map(r => {
      const metaHtml = r.isDone
        ? `${window.CalcIcons.svg('check', { size: 13 })} <span>${r.done}/${r.total}</span>`
        : `<span>${r.done}/${r.total}</span>`;
      return `
        <button type="button" class="daily-set-row ${r.isDone ? 'is-done' : ''}" data-set-bucket="${r.key}">
          <span class="daily-set-row-label">${r.label}</span>
          <span class="daily-set-row-meta ${r.isDone ? 'is-done' : ''}">${metaHtml}</span>
          <span class="daily-set-row-arrow" aria-hidden="true">${window.CalcIcons.svg('arrowLeft', { size: 14 })}</span>
        </button>
      `;
    }).join('');

    const setPrimaryLabel = dailySet.isAllDone
      ? 'הרכב סט נוסף להיום'
      : (dailySet.done > 0 ? `המשך בסט היומי (${dailySet.total - dailySet.done} נשארו)` : 'התחל את הסט היומי');

    const homeEl = document.getElementById('homeView');
    homeEl.innerHTML = `
      <section class="home-hero">
        <div class="home-hero-top">
          <div>
            <h1 class="home-hero-title">חדו״א 1ת (104012) — הכנה לבוחן אמצע</h1>
          </div>
          <span class="readiness-pct">${overallPct}%</span>
        </div>

        <div class="readiness-bar-wrap">
          <div class="readiness-track">
            <div class="readiness-fill" style="width: ${overallPct}%;"></div>
          </div>
          <div class="readiness-summary-row">
            <span><strong>${totalMastered}</strong>/${totalItems} נשלטו</span>
            <span class="summary-dot" aria-hidden="true">•</span>
            <span class="amber-txt"><strong>${totalReview}</strong> לחיזוק</span>
            <span class="summary-dot" aria-hidden="true">•</span>
            <span class="crimson-txt"><strong>${totalFocused}</strong> ★ למיקוד</span>
            <span class="summary-dot" aria-hidden="true">•</span>
            <span class="accent-txt"><strong>${totalWeaknesses}</strong> נק׳ תורפה</span>
          </div>
        </div>
      </section>

      <!-- Daily Study Hub: 2 Distinct Tracks -->
      <section class="daily-hub" aria-label="תוכנית היום">
        <!-- Track 1: Daily Theorem & Tool Recall (SRS) -->
        <article class="daily-card daily-srs-card">
          <div class="daily-card-head">
            <div class="daily-card-kicker">
              ${window.CalcIcons.svg('repeat', { size: 15 })}
              <span>חלק 1 • שינון יומי</span>
            </div>
            <span class="daily-card-badge ${srs.reviewedToday > 0 ? 'is-active' : ''}">${srsBadge}</span>
          </div>
          <h2 class="daily-card-title">שינון משפטים וכלים</h2>
          <p class="daily-card-desc">עבור בכל יום על משפטים והגדרות ובדוק כמה אתה זוכר בלי להציץ. מה שלא זכרת חוזר מיד לחיזוק.</p>

          <div class="daily-metrics-row">
            <div class="daily-metric-box">
              <span class="daily-metric-val">${srs.reviewedToday}</span>
              <span class="daily-metric-lbl">נבדקו היום</span>
            </div>
            <div class="daily-metric-box">
              <span class="daily-metric-val">${srs.recallPct !== null ? `${srs.recallPct}%` : '—'}</span>
              <span class="daily-metric-lbl">זכרת היום</span>
            </div>
            <div class="daily-metric-box">
              <span class="daily-metric-val">${srs.strongCount}/${srs.totalModA}</span>
              <span class="daily-metric-lbl">שמורים בזיכרון</span>
            </div>
          </div>

          <div class="daily-card-actions">
            <button type="button" class="daily-primary-btn" id="startDailySrsBtn">
              ${window.CalcIcons.svg('play', { size: 14, filled: true })}
              <span>${srsPrimaryLabel}</span>
            </button>
            <button type="button" class="ctrl-btn daily-secondary-btn" id="startDailyToolsBtn">
              <span>ארגז הכלים (${srs.dueToolsIds.length}/${srs.toolsTotal})</span>
            </button>
          </div>
        </article>

        <!-- Track 2: Daily Blind Practice Set (Topic-Free) -->
        <article class="daily-card daily-set-card ${dailySet.isAllDone ? 'is-done' : ''}">
          <div class="daily-card-head">
            <div class="daily-card-kicker">
              ${window.CalcIcons.svg('target', { size: 15 })}
              <span>חלק 2 • תרגול עיוור</span>
            </div>
            <div class="preset-switcher" role="group" aria-label="גודל הסט היומי">
              ${presetButtonsHtml}
            </div>
          </div>
          <h2 class="daily-card-title">הסט היומי שלך (ללא הגבלת נושאים)</h2>
          <p class="daily-card-desc">שאלות ממבחני עבר במצב עיוור מלא, בקצב שלך וללא הגבלת זמן. ההתקדמות נשמרת לאורך היום.</p>

          <div class="daily-set-progress">
            <div class="daily-set-progress-top">
              <span>התקדמות בסט: <strong>${dailySet.done}/${dailySet.total}</strong>${dailySet.done > 0 ? ` (${dailySet.solved} פתרת לבד)` : ''}</span>
              ${dailySet.setsCompletedToday > 0 ? `<span class="daily-sets-done-tag">הושלמו היום: ${dailySet.setsCompletedToday}</span>` : ''}
            </div>
            <div class="daily-set-bar">
              <div class="daily-set-fill" style="width:${dailySet.pct}%;"></div>
            </div>
          </div>

          <div class="daily-set-list">
            ${setRowsHtml}
          </div>

          <div class="daily-card-actions">
            <button type="button" class="daily-primary-btn ${dailySet.isAllDone ? 'is-teal' : ''}" id="startDailySetBtn">
              ${window.CalcIcons.svg(dailySet.isAllDone ? 'refreshCw' : 'play', { size: 14, filled: !dailySet.isAllDone })}
              <span>${setPrimaryLabel}</span>
            </button>
            ${!dailySet.isAllDone ? `
              <button type="button" class="ctrl-btn daily-secondary-btn" id="refreshDailySetBtn" title="הרכב סט עיוור חדש">
                ${window.CalcIcons.svg('refreshCw', { size: 13 })}
                <span>החלף סט</span>
              </button>
            ` : ''}
          </div>
        </article>
      </section>

      <!-- Existing Free-Access Modules -->
      <section class="free-access-section" aria-label="גישה חופשית לפי מודול">
        <div class="section-heading-row">
          <h2 class="section-heading">גישה חופשית לפי מודול</h2>
          <span class="section-heading-meta">תרגול חופשי מכל המאגר</span>
        </div>

        <div class="modules-grid">
          <!-- Module A Card -->
          <article class="module-card">
            <div class="module-card-head">
              <div class="module-card-title-group">
                <div class="module-card-kicker">
                  ${window.CalcIcons.svg('bookOpen', { size: 14 })}
                  <span>בסיס תיאורטי</span>
                </div>
                <h3 class="module-card-title">משפטים וכלים</h3>
                <p class="module-card-desc">שליפת ניסוחים פורמליים, תנאי סף וארגז כלים לפי מטרה.</p>
              </div>
              <span class="module-weight-pill">${statsA.mastered}/${statsA.total} (${statsA.pct}%)</span>
            </div>
            <div class="module-card-actions">
              <button type="button" class="module-mode-btn" data-open-mod="modA" data-open-mode="mode1">
                <span>שליפת משפטים והגדרות</span>
                <span class="module-mode-meta">${statsA.m1.mastered}/${statsA.m1.total}</span>
              </button>
              <button type="button" class="module-mode-btn mode2-btn" data-open-mod="modA" data-open-mode="mode2">
                <span>ארגז הכלים לפי מטרה</span>
                <span class="module-mode-meta">${statsA.m2.mastered}/${statsA.m2.total}</span>
              </button>
            </div>
          </article>

          <!-- Module B Card -->
          <article class="module-card">
            <div class="module-card-head">
              <div class="module-card-title-group">
                <div class="module-card-kicker">
                  ${window.CalcIcons.svg('fileText', { size: 14 })}
                  <span>חלק פתוח • 52 נק׳</span>
                </div>
                <h3 class="module-card-title">שאלות פתוחות וציד באגים</h3>
                <p class="module-card-desc">שאלות ממבחני עבר עם חשיפה מדורגת ואיתור טעויות בהוכחות.</p>
              </div>
              <span class="module-weight-pill">${statsB.mastered}/${statsB.total} (${statsB.pct}%)</span>
            </div>
            <div class="module-card-actions">
              <button type="button" class="module-mode-btn" data-open-mod="modB" data-open-mode="mode1">
                <span>שאלות פתוחות ממבחני עבר</span>
                <span class="module-mode-meta">${statsB.m1.mastered}/${statsB.m1.total}</span>
              </button>
              <button type="button" class="module-mode-btn mode2-btn" data-open-mod="modB" data-open-mode="mode2">
                <span>ציד באגים בהוכחות</span>
                <span class="module-mode-meta">${statsB.m2.mastered}/${statsB.m2.total}</span>
              </button>
            </div>
          </article>

          <!-- Module C Card -->
          <article class="module-card">
            <div class="module-card-head">
              <div class="module-card-title-group">
                <div class="module-card-kicker">
                  ${window.CalcIcons.svg('listChecks', { size: 14 })}
                  <span>חלק סגור • 48 נק׳</span>
                </div>
                <h3 class="module-card-title">שאלות אמריקאיות והפרכות</h3>
                <p class="module-card-desc">זיהוי טענות אמת מול מלכודות, סימולטור אמריקאי ופסילת מסיחים.</p>
              </div>
              <span class="module-weight-pill">${statsC.mastered}/${statsC.total} (${statsC.pct}%)</span>
            </div>
            <div class="module-card-actions">
              <button type="button" class="module-mode-btn" data-open-mod="modC" data-open-mode="mode1">
                <span>נכון או מלכודת?</span>
                <span class="module-mode-meta">${statsC.m1.mastered}/${statsC.m1.total}</span>
              </button>
              <button type="button" class="module-mode-btn mode2-btn" data-open-mod="modC" data-open-mode="mode2">
                <span>סימולטור אמריקאי</span>
                <span class="module-mode-meta">${statsC.m2.mastered}/${statsC.m2.total}</span>
              </button>
            </div>
          </article>
        </div>
      </section>

      <section class="home-quick-tools">
        <button type="button" class="ctrl-btn" id="homeOpenBankBtn">בנק 8 הדוגמאות הנגדיות הקטלניות</button>
      </section>
    `;

    // Bind Daily SRS buttons
    const srsBtn = document.getElementById('startDailySrsBtn');
    if (srsBtn) {
      srsBtn.addEventListener('click', () => {
        const ids = srsHasBatch ? srs.dailyBatchIds : srs.extraBatchIds;
        const label = srsHasBatch ? 'משפטים והגדרות' : 'סבב משפטים נוסף';
        openModule('modA', window.CalcStudyPlan.getSrsLaunchOptions('mode1', ids, label));
      });
    }

    const toolsBtn = document.getElementById('startDailyToolsBtn');
    if (toolsBtn) {
      toolsBtn.addEventListener('click', () => {
        const ids = srs.dueToolsIds.length > 0 ? srs.dueToolsIds : null;
        openModule('modA', window.CalcStudyPlan.getSrsLaunchOptions('mode2', ids, 'ארגז הכלים לפי מטרה'));
      });
    }

    // Bind Daily Set preset switcher
    homeEl.querySelectorAll('[data-set-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-set-preset');
        window.CalcStudyPlan.setDailyPreset(pid);
        renderHomeDashboard();
      });
    });

    // Bind Daily Set row clicks
    homeEl.querySelectorAll('[data-set-bucket]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-set-bucket');
        const row = dailySet.rows.find(r => r.key === key);
        if (row) openModule(row.mod, row.launchOptions);
      });
    });

    // Bind Daily Set primary CTA & refresh
    const setBtn = document.getElementById('startDailySetBtn');
    if (setBtn) {
      setBtn.addEventListener('click', () => {
        if (dailySet.isAllDone) {
          window.CalcStudyPlan.regenerateDailySet(true);
          renderHomeDashboard();
          showToast('הורכב סט עיוור חדש להיום');
        } else if (dailySet.nextRow) {
          openModule(dailySet.nextRow.mod, dailySet.nextRow.launchOptions);
        }
      });
    }

    const refreshSetBtn = document.getElementById('refreshDailySetBtn');
    if (refreshSetBtn) {
      refreshSetBtn.addEventListener('click', () => {
        window.CalcStudyPlan.regenerateDailySet(false);
        renderHomeDashboard();
        showToast('הסט היומי רוענן בשאלות חדשות');
      });
    }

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

    const bankBtn = document.getElementById('homeOpenBankBtn');
    if (bankBtn) {
      bankBtn.addEventListener('click', () => window.CalcModules.modC.openBankModal());
    }

    renderKaTeX(homeEl);
  }

  function openHome(updateHash = true) {
    currentView = 'home';
    document.body.setAttribute('data-module', 'home');
    document.body.setAttribute('data-mode', 'mode1');
    document.getElementById('homeView').classList.remove('hidden');
    document.getElementById('moduleView').classList.add('hidden');
    document.getElementById('mobileStickyBar').innerHTML = '';
    setNavActive('home');
    renderHomeDashboard();
    if (updateHash) syncUrlHash();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openModule(modId, options = {}, updateHash = true) {
    const mod = window.CalcModules[modId];
    if (!mod) {
      openHome(updateHash);
      return;
    }
    currentView = modId;
    document.getElementById('homeView').classList.add('hidden');
    document.getElementById('moduleView').classList.remove('hidden');
    setNavActive(modId);
    window.DeckEngine.mount(mod, options);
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
    const [modId, modePart] = pathPart.split('/');
    const params = new URLSearchParams(queryPart || '');
    const cardId = params.get('card');
    const reveal = params.get('reveal') === '1';

    if (window.CalcModules[modId]) {
      openModule(modId, {
        mode: (modePart === 'mode1' || modePart === 'mode2') ? modePart : undefined,
        jumpToCardId: cardId || undefined,
        reveal
      }, false);
    } else {
      openHome(false);
    }
  }

  function refreshCurrentView() {
    if (currentView === 'home') {
      renderHomeDashboard();
    } else {
      openModule(currentView, {}, false);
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
      renderSyncStatus(window.CalcSync.getStatus());
      syncModal.classList.add('open');
    };
    const closeSync = () => syncModal.classList.remove('open');

    if (openBtn) openBtn.addEventListener('click', openSync);
    if (closeBtn) closeBtn.addEventListener('click', closeSync);
    syncModal.addEventListener('click', e => {
      if (e.target.id === 'syncModal') closeSync();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && syncModal.classList.contains('open')) closeSync();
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
          showToast('יש להזין קוד באורך 3 תווים לפחות (אותיות באנגלית/מספרים)');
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
          showToast('הקישור המהיר הועתק! פתח אותו באייפד או בטלפון');
        } catch (e) {
          prompt('העתק את הקישור המהיר:', url);
        }
      });
    }

    if (disconnectBtn) {
      disconnectBtn.addEventListener('click', () => {
        window.CalcSync.disconnect();
        showToast('הסנכרון נותק במכשיר זה (הנתונים בענן נשמרו)');
      });
    }
  }

  function init() {
    // Support ?reset=1 URL param
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('reset') === '1') {
      StorageAdapter.clearAllModules();
    }

    if (window.CalcIcons) window.CalcIcons.hydrateStaticIcons(document);
    applyTheme();
    applyFontScale();

    // Global nav buttons
    document.querySelectorAll('.global-nav-btn[data-nav]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-nav');
        if (target === 'home') openHome(true);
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
    const openShortcutsModal = () => shortcutsModal && shortcutsModal.classList.add('open');
    const closeShortcutsModal = () => shortcutsModal && shortcutsModal.classList.remove('open');
    document.getElementById('openShortcutsBtn').addEventListener('click', openShortcutsModal);
    document.getElementById('closeShortcutsBtn').addEventListener('click', closeShortcutsModal);
    shortcutsModal.addEventListener('click', e => {
      if (e.target.id === 'shortcutsModal') closeShortcutsModal();
    });
    document.addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'Escape' && shortcutsModal.classList.contains('open')) {
        closeShortcutsModal();
      } else if (e.key === '?') {
        e.preventDefault();
        if (shortcutsModal.classList.contains('open')) closeShortcutsModal();
        else openShortcutsModal();
      }
    });

    // Floating testing reset button (kept until app development finishes)
    const tempResetBtn = document.getElementById('tempResetAllBtn');
    if (tempResetBtn) {
      tempResetBtn.addEventListener('click', () => {
        if (!confirm('לאפס את כל ההתקדמות, הסימניות ונקודות התורפה בכל המודולים (טסטינג)?')) return;
        StorageAdapter.clearAllModules();
        window.DeckEngine.clearCachedStates();
        if (currentView === 'home') {
          renderHomeDashboard();
        } else {
          openModule(currentView, {}, false);
        }
        showToast('כל נתוני הטסטינג אופסו');
      });
    }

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

    // Ensure KaTeX re-renders once deferred auto-render script finishes loading
    window.addEventListener('load', () => {
      if (currentView === 'home') {
        renderKaTeX(document.getElementById('homeView'));
      } else {
        window.DeckEngine.renderCard();
      }
    });
  }

  window.CalcApp = {
    openHome,
    openModule,
    syncUrlHash,
    refreshCurrentView
  };

  document.addEventListener('DOMContentLoaded', init);
})();
