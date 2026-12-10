// =========================================================================
// Minimal Admin Insights View (Google Sign-In -> readiness_snapshots)
// =========================================================================
(function () {
  'use strict';

  const ADMIN_EMAIL = 'talmehahasaa@gmail.com';
  const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyDMBElLwJ0KwDILlpOrPh6-go8vhkY7Tgk',
    authDomain: 'calc-midterm.firebaseapp.com',
    projectId: 'calc-midterm',
    storageBucket: 'calc-midterm.firebasestorage.app',
    messagingSenderId: '1055340017313',
    appId: '1:1055340017313:web:c9d55cde11d87de523a2e0'
  };

  const { applyTheme, toggleTheme, escapeAttr: esc } = window.CalcUtils;
  const root = document.getElementById('adminApp');
  const reportLimit = 100;
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const dateTime = new Intl.DateTimeFormat('he-IL', { dateStyle: 'short', timeStyle: 'short' });

  let auth;
  let db;
  let session = 0;
  let selectedTopic = '';

  function icon(name) {
    return window.CalcIcons.svg(name, { size: 16 });
  }

  function getTimestampMs(report) {
    return report.updatedAt?.toMillis?.() || Number(report.clientUpdatedAt) || 0;
  }

  function timeLabel(ms) {
    return ms > 0 && Number.isFinite(ms) && ms <= 8.64e15 ? `<bdi>${dateTime.format(ms)}</bdi>` : 'מועד לא ידוע';
  }

  function ratio(count, total) {
    return total > 0 ? `<bdi dir="ltr">${Number(count) || 0}/${Number(total)}</bdi>` : '—';
  }

  function renderAccess(title, description, action, onAction) {
    root.innerHTML = `
      <section class="admin-access">
        <h1>${title}</h1>
        <p>${description}</p>
        <p class="admin-error" role="alert" id="adminAccessError"></p>
        ${action ? `<button type="button" class="diag-btn is-primary" id="adminAccessAction">${action}</button>` : ''}
      </section>
    `;
    const button = document.getElementById('adminAccessAction');
    if (button) {
      button.onclick = async () => {
        button.disabled = true;
        const error = document.getElementById('adminAccessError');
        error.textContent = '';
        try {
          error.textContent = (await onAction()) || '';
        } finally {
          button.disabled = false;
          if (error.textContent && button.isConnected) button.focus();
        }
      };
    }
  }

  function renderLogin() {
    renderAccess('כניסת מנהל', 'התחבר עם חשבון Google המורשה כדי לפתוח את הדוח הקבוצתי.',
      'התחבר עם Google', async () => {
        try {
          await auth.signInWithPopup(new window.firebase.auth.GoogleAuthProvider());
        } catch (error) {
          if (error.code === 'auth/popup-closed-by-user') return '';
          return error.code === 'auth/popup-blocked'
            ? 'הדפדפן חסם את חלון ההתחברות. אפשר חלונות קופצים ונסה שוב.'
            : 'ההתחברות לא הצליחה. בדוק את החיבור ונסה שוב.';
        }
      });
  }

  async function signOut() {
    try {
      await auth.signOut();
    } catch {
      return 'ההתנתקות לא הצליחה. נסה שוב.';
    }
  }

  function renderDenied(user) {
    renderAccess('אין הרשאת גישה', `החשבון <bdi>${esc(user.email || '')}</bdi> אינו מורשה לצפות בדוח. כדי לבחור חשבון אחר, התנתק והתחבר מחדש.`,
      'התנתק', signOut);
  }

  function rankTopics(reports) {
    const topics = new Map();
    for (const report of reports) {
      for (const topic of report.topics || []) {
        if (!topic.topic) continue;
        const key = topic.id || topic.topic;
        if (!topics.has(key)) topics.set(key, { key, name: topic.topic, assessed: 0, needsHelp: 0 });
        const entry = topics.get(key);
        if (['is-high', 'is-medium', 'is-low'].includes(topic.cls) || topic.label === 'התחלתי') entry.assessed++;
        if (topic.cls === 'is-high') entry.needsHelp++;
      }
    }
    return [...topics.values()].filter(topic => topic.needsHelp > 0)
      .sort((a, b) => b.needsHelp - a.needsHelp || a.name.localeCompare(b.name, 'he'));
  }

  function renderReport(report, open) {
    const coverage = report.coverage || {};
    const topics = report.topics || [];
    const weakTopics = topics.filter(topic => topic.cls === 'is-high');
    const sim = report.examSim;
    let syncLabel = 'מצב סנכרון לא ידוע';
    if (report.isSynced === true) syncLabel = 'סנכרון מופעל';
    if (report.isSynced === false) syncLabel = 'ללא סנכרון';
    return `
      <details class="admin-report" ${open ? 'open' : ''}>
        <summary class="admin-report-row">
          <span class="admin-report-identity">
            <strong>דיווח <bdi dir="ltr">#${esc(String(report.id).slice(-4).toUpperCase())}</bdi></strong>
            <span>${syncLabel}</span>
            <span>עודכן ${timeLabel(getTimestampMs(report))}</span>
          </span>
          <span class="admin-report-metrics">
            <span><span class="admin-metric-label">שליטה במשפטים</span> <strong>${ratio(coverage.theoremsMastered, coverage.theoremsTotal)}</strong></span>
            <span><span class="admin-metric-label">שאלות שתורגלו</span> <strong>${ratio(coverage.examPracticed, coverage.examTotal)}</strong></span>
            <span><span class="admin-metric-label">סימולציות</span> <strong>${Number(coverage.simCount) || 0}</strong></span>
          </span>
          <span class="admin-report-end">
            ${weakTopics.length ? `<span class="diag-badge is-high">${weakTopics.length === 1 ? 'נושא אחד לחיזוק' : `<bdi>${weakTopics.length}</bdi> נושאים לחיזוק`}</span>` : ''}
            <span class="admin-chevron">${icon('chevronDown')}</span>
          </span>
        </summary>
        <div class="admin-report-details">
          ${topics.length ? topics.map(topic => `
            <div class="admin-topic-detail">
              <strong>${esc(topic.topic || '')}</strong>
              <span>שליטה במשפטים ${ratio(topic.theoremsMastered, topic.theoremsTotal)}</span>
              <span>שליטה בשאלות ${ratio(topic.examMastered, topic.examTotal)}</span>
              <span class="diag-badge ${esc(topic.cls || '')}">${esc(topic.label || 'אין נתון')}</span>
            </div>
          `).join('') : '<p>אין פירוט לפי נושא בדיווח הזה.</p>'}
          ${report.topWeakSkills?.length ? `<p>מיומנויות לחיזוק · ${report.topWeakSkills.slice(0, 4).map(skill => `${esc(skill.skill)} (${Number(skill.count) || 0})`).join(' · ')}</p>` : ''}
          ${sim?.count > 0 ? `<p>ממוצע ב־${Number(sim.count)} סימולציות · חלק פתוח <bdi>${Number(sim.avgOpenPct) || 0}%</bdi> · שאלות אמריקאיות <bdi>${Number(sim.avgMcqPct) || 0}%</bdi></p>` : ''}
        </div>
      </details>
    `;
  }

  function renderDashboard(user, reports, loadedAt) {
    const previouslyOpen = new Set([...root.querySelectorAll('.admin-report[open]')].map(row => row.dataset.reportId));
    const topics = rankTopics(reports);
    const recent = reports.filter(report => getTimestampMs(report) >= loadedAt - weekMs).length;
    if (!topics.some(topic => topic.key === selectedTopic)) selectedTopic = '';

    root.innerHTML = `
      <header class="admin-heading">
        <h1>תמונת מצב קבוצתית</h1>
        <div class="admin-toolbar">
          <p><strong>${reports.length} דיווחים</strong><span>${recent} עודכנו ב־7 הימים האחרונים</span><span>נטען ${timeLabel(loadedAt)}</span></p>
          <div class="admin-actions">
            <button type="button" class="diag-btn" id="adminRefreshBtn">${icon('refreshCw')} רענן דוח</button>
            <button type="button" class="diag-btn" id="adminSignOutBtn">התנתק</button>
          </div>
        </div>
      </header>

      <p class="admin-error admin-feedback" id="adminLoadError" role="alert"></p>
      <div id="adminLoadStatus" class="admin-status" role="status"></div>

      <section class="diag-section admin-topic-section" aria-labelledby="adminTopicsTitle">
        <div class="diag-section-head">
          <h2 class="diag-section-title" id="adminTopicsTitle">הכי דחוף לחזק עכשיו</h2>
        </div>
        <div class="diag-card">
          ${topics.length ? topics.map(topic => `
            <div class="diag-row admin-topic-row">
              <div class="diag-row-main">
                <div class="diag-row-headline">
                  <span class="diag-dot is-high" aria-hidden="true"></span>
                  <span class="diag-row-title">${esc(topic.name)}</span>
                </div>
                <div class="diag-row-sub"><strong>${topic.needsHelp} מתוך ${topic.assessed}</strong> דיווחים עם תרגול בנושא סומנו לחיזוק</div>
              </div>
              <button type="button" class="diag-btn is-primary admin-topic-action" data-topic-filter="${esc(topic.key)}" aria-pressed="false" aria-controls="adminReports"
                aria-label="הצג דיווחים בנושא ${esc(topic.name)}">
                <span>הצג דיווחים</span>
                ${window.CalcIcons.svg('arrowLeft', { size: 14 })}
              </button>
            </div>
          `).join('') : `
            <div class="diag-row"><div class="diag-row-main">
              <div class="diag-row-title">${reports.length ? 'אין נושאים שסומנו לחיזוק' : 'עדיין אין דיווחי תרגול'}</div>
              <div class="diag-row-sub">${reports.length ? 'האבחון יסמן נושאים לחיזוק לפי התרגול שיתועד בדיווחים.' : 'כאן יופיעו נושאים לחיזוק כשיתקבלו דיווחי תרגול מהאפליקציה.'}</div>
            </div></div>
          `}
        </div>
      </section>

      <section class="admin-reports" aria-labelledby="adminReportsTitle">
        <div class="admin-reports-heading">
          <div>
            <h2 id="adminReportsTitle" tabindex="-1">דיווחי משתמשים</h2>
            <p id="adminFilterSummary" role="status"></p>
          </div>
          <button type="button" class="diag-btn" id="adminClearFilter" hidden>נקה סינון</button>
        </div>
        <div id="adminReports" class="admin-report-list">
          ${reports.length ? `
            <div class="admin-report-columns" aria-hidden="true">
              <span>דיווח ועדכון אחרון</span>
              <span>שליטה במשפטים</span>
              <span>שאלות שתורגלו</span>
              <span>סימולציות</span>
              <span>נושאים לחיזוק</span>
            </div>
          ` : ''}
          ${reports.length ? reports.map(report => renderReport(report, previouslyOpen.has(report.id))).join('') : '<p class="admin-empty">דיווחים יופיעו כאן לאחר קבלתם.</p>'}
        </div>
      </section>
    `;

    const filterButtons = [...root.querySelectorAll('[data-topic-filter]')];
    const reportRows = [...root.querySelectorAll('.admin-report')];
    const clearButton = document.getElementById('adminClearFilter');
    function applyFilter() {
      const topicName = topics.find(topic => topic.key === selectedTopic)?.name;
      filterButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.topicFilter === selectedTopic)));
      let visible = 0;
      reportRows.forEach((row, index) => {
        row.hidden = Boolean(selectedTopic) && !(reports[index].topics || []).some(topic =>
          topic.cls === 'is-high' && (topic.id || topic.topic) === selectedTopic);
        if (!row.hidden) visible++;
      });
      clearButton.hidden = !selectedTopic;
      document.getElementById('adminFilterSummary').textContent = topicName
        ? `${visible} מתוך ${reports.length} דיווחים · לחיזוק בנושא ${topicName}`
        : `הדיווחים האחרונים לפי מועד העדכון · עד ${reportLimit} דיווחים`;
    }

    reportRows.forEach((row, index) => { row.dataset.reportId = reports[index].id; });
    filterButtons.forEach(button => {
      button.onclick = () => {
        selectedTopic = selectedTopic === button.dataset.topicFilter ? '' : button.dataset.topicFilter;
        applyFilter();
        if (selectedTopic) document.getElementById('adminReportsTitle').focus();
      };
    });
    clearButton.onclick = () => {
      const selectedButton = filterButtons.find(button => button.dataset.topicFilter === selectedTopic);
      selectedTopic = '';
      applyFilter();
      selectedButton?.focus();
    };
    applyFilter();

    document.getElementById('adminRefreshBtn').onclick = () => loadReports(user, true);
    document.getElementById('adminSignOutBtn').onclick = async event => {
      const button = event.currentTarget;
      button.disabled = true;
      const error = await signOut();
      if (error && button.isConnected) {
        document.getElementById('adminLoadError').textContent = error;
        button.disabled = false;
        button.focus();
      }
    };
  }

  async function loadReports(user, refresh = false) {
    const currentSession = session;
    const refreshButton = document.getElementById('adminRefreshBtn');
    if (refreshButton?.disabled) return;
    if (refresh) {
      refreshButton.disabled = true;
      document.getElementById('adminLoadError').textContent = '';
      document.getElementById('adminLoadStatus').textContent = 'מרענן את הדוח…';
    } else {
      renderAccess('טוען את הדוח הקבוצתי', '<span role="status">מקבל את דיווחי התרגול…</span>');
    }

    try {
      const result = await db.collection('readiness_snapshots')
        .orderBy('updatedAt', 'desc').limit(reportLimit).get({ source: 'server' });
      if (currentSession !== session) return;
      const restoreRefreshFocus = refresh && document.activeElement === document.body;
      renderDashboard(user, result.docs.map(doc => ({ ...doc.data(), id: doc.id })), Date.now());
      if (refresh) {
        document.getElementById('adminLoadStatus').textContent = 'הדוח עודכן.';
        if (restoreRefreshFocus) document.getElementById('adminRefreshBtn').focus();
      }
    } catch (error) {
      if (currentSession !== session) return;
      if (error.code === 'permission-denied') {
        renderDenied(user);
      } else if (refresh) {
        document.getElementById('adminLoadStatus').textContent = '';
        document.getElementById('adminLoadError').textContent = 'הרענון נכשל. מוצג הדוח האחרון שנטען. בדוק את החיבור ונסה לרענן שוב.';
        refreshButton.disabled = false;
        if (document.activeElement === document.body) refreshButton.focus();
      } else {
        renderAccess('טעינת הדוח נכשלה', 'בדוק את החיבור ונסה לטעון את הדוח שוב.',
          'נסה שוב', () => loadReports(user));
      }
    }
  }

  function init() {
    window.CalcIcons.hydrateStaticIcons(document);
    applyTheme();
    document.getElementById('themeToggleBtn').onclick = toggleTheme;

    if (!window.firebase?.auth || !window.firebase?.firestore) {
      renderAccess('שירות הדוח אינו זמין', 'בדוק את החיבור ורענן את הדף כדי לנסות שוב.',
        'טען מחדש', () => window.location.reload());
      return;
    }

    if (!window.firebase.apps.length) window.firebase.initializeApp(FIREBASE_CONFIG);
    auth = window.firebase.auth();
    db = window.firebase.firestore();
    auth.onAuthStateChanged(user => {
      session++;
      selectedTopic = '';
      if (!user) renderLogin();
      else if ((user.email || '').toLowerCase() !== ADMIN_EMAIL) renderDenied(user);
      else loadReports(user);
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
