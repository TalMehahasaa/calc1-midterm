// =========================================================================
// Personal Diagnostics & Weakness Insights View ("אבחון")
// Practical, plain-Hebrew single-column summary:
//   1. מצב לפי נושא (Mastery Tile Matrix + smart relative status + direct click)
//   2. הכי דחוף לחזק עכשיו (All urgent insights open immediately)
//   3. טעויות ודפוסים חוזרים (Skills/mistakes, items to review, simulations)
// =========================================================================
(function () {
  'use strict';

  const { escapeAttr, renderKaTeX, formatDuration } = window.CalcUtils;

  let active = false;
  let lastReport = null;
  let activeBottomTab = 'mistakes'; // 'mistakes' | 'leeches' | 'sims'

  function escHtml(str) {
    return escapeAttr(str);
  }

  function tileStatusLabel(status) {
    if (status === 'mastered') return 'שולט';
    if (status === 'weak') return 'לחיזוק';
    return 'לא תורגל';
  }

  function launchAction(action) {
    if (!action || !window.CalcApp) return;
    if (action.targetMod === 'examSim') {
      window.CalcApp.openExamSim(true);
      return;
    }
    const opts = {
      mode: action.mode || 'mode1',
      statusFilter: action.statusFilter || 'all',
      resetExams: true,
      returnTo: { view: 'diagnostics' }
    };
    if (Array.isArray(action.cardIds) && action.cardIds.length > 0) {
      opts.cardIds = action.cardIds.slice();
    } else if (Array.isArray(action.topics) && action.topics.length > 0) {
      opts.topics = action.topics.slice();
    } else {
      opts.resetTopics = true;
    }
    if (action.jumpToCardId) {
      opts.jumpToCardId = action.jumpToCardId;
      opts.reveal = Boolean(action.reveal);
    }
    window.CalcApp.openModule(action.targetMod || 'modExam', opts, true);
  }

  function renderTileGroup(tiles, label) {
    if (!tiles || tiles.length === 0) return '';
    const tilesHtml = tiles.map(tile => {
      const tip = `${tile.kindLabel} · ${tile.title} (${tileStatusLabel(tile.status)})`;
      return `<button type="button"
        class="diag-tile is-${tile.status}"
        title="${escHtml(tip)}"
        aria-label="${escHtml(tip)}"
        data-tile-id="${escHtml(tile.cardId)}"
        data-tile-mod="${escHtml(tile.modId)}"
        data-tile-mode="${escHtml(tile.mode)}"></button>`;
    }).join('');

    return `
      <div class="diag-matrix-group">
        <span class="diag-matrix-label">${label}</span>
        <div class="diag-tile-grid">${tilesHtml}</div>
      </div>
    `;
  }

  function renderTopicsSection(report) {
    const rowsHtml = report.topics.map((t, idx) => {
      const rel = t.relativeStatus || { label: 'לא תורגל', cls: 'is-untouched', accuracyPct: null };
      const relTitle = rel.accuracyPct !== null ? `שיעור הצלחה משוקלל: ${rel.accuracyPct}%` : '';

      return `
        <div class="diag-matrix-row">
          <div class="diag-matrix-main">
            <div class="diag-row-title">${escHtml(t.topic)}</div>
            <div class="diag-matrix-groups">
              ${renderTileGroup(t.theoremTiles, 'משפטים')}
              ${renderTileGroup(t.questionTiles, 'שאלות')}
            </div>
          </div>
          <div class="diag-matrix-side">
            <span class="diag-badge ${rel.cls}" title="${escHtml(relTitle)}">${escHtml(rel.label)}</span>
            <button type="button" class="diag-btn" data-diag-topic-quick="${idx}">
              <span>תרגל</span>
              ${window.CalcIcons.svg('arrowLeft', { size: 13 })}
            </button>
          </div>
        </div>
      `;
    }).join('');

    return `
      <section class="diag-section" aria-label="מצב לפי נושא">
        <div class="diag-section-head">
          <h2 class="diag-section-title">מצב לפי נושא</h2>
          <div class="diag-matrix-legend" aria-hidden="true">
            <span class="diag-legend-item"><span class="diag-tile is-mastered"></span>שולט</span>
            <span class="diag-legend-item"><span class="diag-tile is-weak"></span>לחיזוק</span>
            <span class="diag-legend-item"><span class="diag-tile is-unseen"></span>לא תורגל</span>
          </div>
        </div>
        <div class="diag-card">${rowsHtml}</div>
      </section>
    `;
  }

  function renderUrgentSection(report) {
    const { coverage, insights } = report;

    if (!coverage.hasEnoughData) {
      return `
        <section class="diag-section" aria-label="הכי דחוף לחזק עכשיו">
          <div class="diag-card diag-empty-card">
            <div class="diag-empty-copy">
              <div class="diag-empty-title">עדיין אין מספיק תרגולים כדי לזהות חולשות</div>
              <div class="diag-empty-text">ברגע שתתרגל כמה משפטים או שאלות בוחן, יופיעו כאן הנושאים והטעויות שכדאי להתמקד בהם.</div>
            </div>
            <button type="button" class="diag-btn is-primary" id="diagGoHomeBtn">
              <span>התחל תרגול</span>
              ${window.CalcIcons.svg('arrowLeft', { size: 14 })}
            </button>
          </div>
        </section>
      `;
    }

    if (insights.length === 0) {
      return `
        <section class="diag-section" aria-label="הכי דחוף לחזק עכשיו">
          <h2 class="diag-section-title">הכי דחוף לחזק עכשיו</h2>
          <div class="diag-card diag-empty-card">
            <div class="diag-empty-copy">
              <div class="diag-empty-title">כרגע אין נקודות חולשה בולטות</div>
              <div class="diag-empty-text">השליטה שלך עקבית במה שתורגל עד עכשיו. המשך לשאלות חדשות<span class="exam-sim-entry"> או לסימולציית בוחן</span>.</div>
            </div>
          </div>
        </section>
      `;
    }

    const rowsHtml = insights.map((ins, idx) => `
      <div class="diag-row">
        <div class="diag-row-main">
          <div class="diag-row-headline">
            <span class="diag-dot is-${ins.severity}" aria-hidden="true"></span>
            <span class="diag-row-title">${ins.title}</span>
          </div>
          <div class="diag-row-sub">${ins.evidence}</div>
        </div>
        ${ins.action ? `
          <button type="button" class="diag-btn is-primary${ins.action.targetMod === 'examSim' ? ' exam-sim-entry' : ''}" data-diag-insight="${idx}">
            <span>${escHtml(ins.action.label)}</span>
            ${window.CalcIcons.svg('arrowLeft', { size: 14 })}
          </button>
        ` : ''}
      </div>
    `).join('');

    return `
      <section class="diag-section" aria-label="הכי דחוף לחזק עכשיו">
        <div class="diag-section-head">
          <h2 class="diag-section-title">הכי דחוף לחזק עכשיו</h2>
        </div>
        <div class="diag-card">${rowsHtml}</div>
      </section>
    `;
  }

  function renderMistakesTab(report) {
    const { weakSkills, openMistakes } = report;
    const rows = [];

    weakSkills.forEach((sk, idx) => {
      rows.push(`
        <div class="diag-row">
          <div class="diag-row-main">
            <div class="diag-row-title">${escHtml(sk.skill)}</div>
            <div class="diag-row-sub">נפל ${sk.count} פעמים בשאלות פתוחות / באגים</div>
          </div>
          <button type="button" class="diag-btn" data-diag-skill="${idx}">
            <span>תרגל</span>
            ${window.CalcIcons.svg('arrowLeft', { size: 13 })}
          </button>
        </div>
      `);
    });

    openMistakes.slice(0, 6).forEach((m, idx) => {
      const detail = m.items.length > 0 ? m.items[0] : (m.note || 'סומן לחזרה באבחון');
      rows.push(`
        <div class="diag-row">
          <div class="diag-row-main">
            <div class="diag-row-title">${m.title}</div>
            <div class="diag-row-sub"><bdi dir="rtl">${escHtml(m.topic)}</bdi> · ${escHtml(detail)}</div>
          </div>
          <button type="button" class="diag-btn" data-diag-mistake="${idx}">
            <span>פתח</span>
            ${window.CalcIcons.svg('arrowLeft', { size: 13 })}
          </button>
        </div>
      `);
    });

    return rows.join('');
  }

  function renderLeechesTab(report) {
    return report.leechCards.slice(0, 8).map((item, idx) => `
      <div class="diag-row">
        <div class="diag-row-main">
          <div class="diag-row-title">${item.title}</div>
          <div class="diag-row-sub">${escHtml(item.kindLabel)} · <bdi dir="rtl">${escHtml(item.topic)}</bdi> · ${escHtml(item.reason)}</div>
        </div>
        <button type="button" class="diag-btn" data-diag-leech="${idx}">
          <span>חזור לפריט</span>
          ${window.CalcIcons.svg('arrowLeft', { size: 13 })}
        </button>
      </div>
    `).join('');
  }

  function renderSimsTab(report) {
    const sim = report.examSim;
    const lossesLine = sim.topicLosses.length > 0
      ? `<div class="diag-sim-loss-line">הכי הרבה נקודות ירדו ב: ${sim.topicLosses.slice(0, 3).map(tl => `<bdi dir="rtl">${escHtml(tl.topic)}</bdi> (${tl.lostPoints} נק׳)`).join(' · ')}</div>`
      : '';

    const runsHtml = sim.runs.slice(0, 5).map(r => {
      const dateStr = r.ts ? new Date(r.ts).toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit' }) : '';
      return `
        <div class="diag-row">
          <div class="diag-row-main">
            <div class="diag-row-title">${escHtml(r.presetLabel)}${r.extra25 ? ' (+25%)' : ''}${dateStr ? ` · ${dateStr}` : ''}</div>
            <div class="diag-row-sub">פתוח: ${r.openEarned}/${r.openPossible} · אמריקאי: ${r.mcqEarned}/${r.mcqPossible} · ${formatDuration(r.elapsedMin * 60)}</div>
          </div>
          <span class="diag-sim-score" dir="ltr">${r.totalScore}/${r.totalPossible}</span>
        </div>
      `;
    }).join('');

    return `
      <div class="diag-sim-head">
        <div class="diag-sim-bars">
          <div class="diag-sim-bar-row">
            <span class="diag-sim-bar-label">חלק פתוח</span>
            <div class="diag-bar-track"><div class="diag-bar-fill is-open" style="width:${sim.avgOpenPct}%"></div></div>
            <span class="diag-sim-bar-pct" dir="ltr">${sim.avgOpenPct}%</span>
          </div>
          <div class="diag-sim-bar-row">
            <span class="diag-sim-bar-label">אמריקאי</span>
            <div class="diag-bar-track"><div class="diag-bar-fill" style="width:${sim.avgMcqPct}%"></div></div>
            <span class="diag-sim-bar-pct" dir="ltr">${sim.avgMcqPct}%</span>
          </div>
        </div>
        ${lossesLine}
      </div>
      ${runsHtml}
    `;
  }

  function renderPatternsSection(report) {
    const hasMistakes = report.weakSkills.length > 0 || report.openMistakes.length > 0;
    const hasLeeches = report.leechCards.length > 0;
    const hasSims = window.CalcApp?.canUseExamSim() && report.examSim.count > 0;

    const tabs = [];
    if (hasMistakes) tabs.push({ id: 'mistakes', label: 'מיומנויות ודגשי בודק' });
    if (hasLeeches) tabs.push({ id: 'leeches', label: `שאלות ומשפטים לחזרה (${report.leechCards.length})` });
    if (hasSims) tabs.push({ id: 'sims', label: `סימולציות (${report.examSim.count})` });

    if (tabs.length === 0) return '';

    if (!tabs.some(t => t.id === activeBottomTab)) {
      activeBottomTab = tabs[0].id;
    }

    const tabsHtml = tabs.length > 1
      ? `<div class="diag-tabs" role="tablist">
          ${tabs.map(tab => `
            <button type="button" class="diag-tab-pill ${tab.id === activeBottomTab ? 'active' : ''}" data-diag-tab="${tab.id}" role="tab" aria-selected="${tab.id === activeBottomTab ? 'true' : 'false'}">${escHtml(tab.label)}</button>
          `).join('')}
        </div>`
      : '';

    let bodyHtml = '';
    if (activeBottomTab === 'mistakes') bodyHtml = renderMistakesTab(report);
    else if (activeBottomTab === 'leeches') bodyHtml = renderLeechesTab(report);
    else if (activeBottomTab === 'sims') bodyHtml = renderSimsTab(report);

    return `
      <section class="diag-section" aria-label="טעויות ודפוסים חוזרים">
        <div class="diag-section-head">
          <h2 class="diag-section-title">${tabs.length === 1 ? escHtml(tabs[0].label) : 'טעויות ודפוסים חוזרים'}</h2>
          ${tabsHtml}
        </div>
        <div class="diag-card">${bodyHtml}</div>
      </section>
    `;
  }

  function bindEvents(container, report) {
    const goHomeBtn = container.querySelector('#diagGoHomeBtn');
    if (goHomeBtn && window.CalcApp) {
      goHomeBtn.addEventListener('click', () => window.CalcApp.openHome(true));
    }

    container.querySelectorAll('[data-diag-insight]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-diag-insight'), 10);
        const ins = report.insights[idx];
        if (ins && ins.action) launchAction(ins.action);
      });
    });

    container.querySelectorAll('.diag-tile[data-tile-id]').forEach(el => {
      el.addEventListener('click', () => {
        launchAction({
          targetMod: el.getAttribute('data-tile-mod'),
          mode: el.getAttribute('data-tile-mode'),
          jumpToCardId: el.getAttribute('data-tile-id'),
          reveal: false
        });
      });
    });

    container.querySelectorAll('[data-diag-topic-quick]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-diag-topic-quick'), 10);
        const t = report.topics[idx];
        if (t && t.recommendedAction) launchAction(t.recommendedAction);
      });
    });

    container.querySelectorAll('[data-diag-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeBottomTab = btn.getAttribute('data-diag-tab');
        render();
      });
    });

    container.querySelectorAll('[data-diag-skill]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-diag-skill'), 10);
        const sk = report.weakSkills[idx];
        if (!sk) return;
        launchAction({
          targetMod: sk.targetMod,
          mode: sk.mode,
          cardIds: sk.cardIds,
          topics: sk.topics,
          statusFilter: 'all'
        });
      });
    });

    container.querySelectorAll('[data-diag-mistake]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-diag-mistake'), 10);
        const m = report.openMistakes[idx];
        if (!m) return;
        launchAction({
          targetMod: 'modExam',
          mode: m.mode || 'mode1',
          jumpToCardId: m.cardId,
          reveal: true
        });
      });
    });

    container.querySelectorAll('[data-diag-leech]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-diag-leech'), 10);
        const item = report.leechCards[idx];
        if (!item) return;
        launchAction({
          targetMod: item.modId,
          mode: item.mode,
          jumpToCardId: item.cardId,
          reveal: false
        });
      });
    });
  }

  function render() {
    const container = document.getElementById('diagnosticsView');
    if (!container || !window.CalcDiagnostics) return;

    const report = window.CalcDiagnostics.analyze();
    lastReport = report;

    container.innerHTML = `
      <header class="top-header module-header">
        <div class="header-row">
          <div class="brand">
            <h1 class="brand-title">אבחון</h1>
          </div>
        </div>
      </header>

      <div class="diag-body">
        ${renderTopicsSection(report)}
        ${renderUrgentSection(report)}
        ${renderPatternsSection(report)}
      </div>
    `;

    bindEvents(container, report);
    renderKaTeX(container);
  }

  function open() {
    active = true;
    document.body.setAttribute('data-module', 'diagnostics');
    document.body.setAttribute('data-mode', 'mode1');
    render();
  }

  function close() {
    active = false;
  }

  function refresh() {
    if (active) render();
  }

  function isActive() {
    return active;
  }

  function getRouteHash() {
    return '#diagnostics';
  }

  window.CalcDiagnosticsView = {
    open,
    close,
    refresh,
    isActive,
    getRouteHash,
    getLastReport: () => lastReport
  };
})();
