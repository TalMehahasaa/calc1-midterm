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

  const { applyTheme, toggleTheme, escapeAttr } = window.CalcUtils;

  let auth = null;
  let db = null;
  const expandedIds = new Set();
  let cachedSnapshots = [];

  function esc(val) {
    return escapeAttr(val);
  }

  function formatRelativeTime(tsMs) {
    if (!tsMs || !Number.isFinite(tsMs)) return 'לא ידוע';
    const diffMin = Math.max(0, Math.round((Date.now() - tsMs) / 60000));
    if (diffMin < 2) return 'עכשיו';
    if (diffMin < 60) return `לפני ${diffMin} דק׳`;
    const diffHr = Math.round(diffMin / 60);
    if (diffHr < 24) return `לפני ${diffHr} שע׳`;
    const diffDays = Math.round(diffHr / 24);
    if (diffDays === 1) return 'אתמול';
    return `לפני ${diffDays} ימים`;
  }

  function shortUserLabel(docId) {
    const suffix = String(docId || '').slice(-4).toUpperCase() || '0000';
    return `משתמש #${suffix}`;
  }

  function getTimestampMs(snap) {
    if (snap.updatedAt && typeof snap.updatedAt.toMillis === 'function') {
      return snap.updatedAt.toMillis();
    }
    return Number(snap.clientUpdatedAt) || 0;
  }

  function renderLoginView(errMsg) {
    const root = document.getElementById('adminApp');
    if (!root) return;
    root.innerHTML = `
      <div class="diag-card admin-auth-card">
        <div class="admin-auth-copy">
          <h1 class="diag-title">כניסת מנהל</h1>
          <p class="diag-subtitle">התחבר עם חשבון Google המורשה כדי לראות תמונת מצב מרוכזת של המשתמשים.</p>
          ${errMsg ? `<p class="admin-auth-error">${esc(errMsg)}</p>` : ''}
        </div>
        <button type="button" class="diag-btn is-primary" id="adminSignInBtn">
          <span>התחבר עם Google</span>
          ${window.CalcIcons.svg('arrowLeft', { size: 14 })}
        </button>
      </div>
    `;
    const btn = document.getElementById('adminSignInBtn');
    if (btn) {
      btn.addEventListener('click', async () => {
        if (!auth) return;
        try {
          const provider = new window.firebase.auth.GoogleAuthProvider();
          await auth.signInWithPopup(provider);
        } catch (e) {
          const code = e && e.code ? ` (${e.code})` : '';
          renderLoginView(`החיבור בוטל או נכשל${code}, נסה שוב.`);
        }
      });
    }
  }

  function renderDeniedView(email) {
    const root = document.getElementById('adminApp');
    if (!root) return;
    root.innerHTML = `
      <div class="diag-card admin-auth-card">
        <div class="admin-auth-copy">
          <h1 class="diag-title">אין הרשאת גישה</h1>
          <p class="diag-subtitle">מחובר כרגע עם <span dir="ltr">${esc(email || '')}</span>, אך רק חשבון המנהל מורשה לצפות בנתונים.</p>
        </div>
        <button type="button" class="diag-btn" id="adminSignOutBtn">התנתק</button>
      </div>
    `;
    const btn = document.getElementById('adminSignOutBtn');
    if (btn && auth) btn.addEventListener('click', () => auth.signOut());
  }

  function renderLoadingView() {
    const root = document.getElementById('adminApp');
    if (!root) return;
    root.innerHTML = `
      <div class="diag-card admin-auth-card">
        <div class="diag-subtitle">טוען נתוני משתמשים...</div>
      </div>
    `;
  }

  function renderDashboard(user, snapshots) {
    const root = document.getElementById('adminApp');
    if (!root) return;
    cachedSnapshots = snapshots;

    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    const active7d = snapshots.filter(s => (now - getTimestampMs(s)) <= sevenDaysMs).length;

    // Aggregate topics where users struggle ("דורש חיזוק" or "בתהליך")
    const topicStruggles = new Map();
    snapshots.forEach(s => {
      (s.topics || []).forEach(t => {
        if (t.cls === 'is-high') {
          const prev = topicStruggles.get(t.topic) || { topic: t.topic, high: 0 };
          prev.high += 1;
          topicStruggles.set(t.topic, prev);
        }
      });
    });
    const topStruggleTopics = Array.from(topicStruggles.values())
      .sort((a, b) => b.high - a.high)
      .slice(0, 3);

    const groupSummaryLine = topStruggleTopics.length > 0
      ? `נושאים שדורשים חיזוק אצל הכי הרבה משתמשים: ${topStruggleTopics.map(t => `<bdi dir="rtl">${esc(t.topic)}</bdi> (${t.high})`).join(' · ')}`
      : 'אין כרגע נושאים שסומנו כ"דורש חיזוק" אצל המשתמשים.';

    const rowsHtml = snapshots.length === 0
      ? '<div class="diag-row"><div class="diag-row-sub">עדיין לא התקבלו נתונים ממשתמשים.</div></div>'
      : snapshots.map(s => {
          const isOpen = expandedIds.has(s.id);
          const cov = s.coverage || {};
          const tsMs = getTimestampMs(s);
          const dotsHtml = (s.topics || []).map(t =>
            `<span class="admin-topic-dot ${esc(t.cls || 'is-untouched')}" title="${esc(t.topic)}: ${esc(t.label)}"></span>`
          ).join('');

          const drawerHtml = isOpen ? `
            <div class="admin-user-drawer">
              <div class="admin-topic-list">
                ${(s.topics || []).map(t => `
                  <div class="admin-topic-line">
                    <span class="diag-row-title">${esc(t.topic)}</span>
                    <span class="admin-topic-meta">
                      <span dir="ltr">משפטים ${t.theoremsMastered}/${t.theoremsTotal} · שאלות ${t.examMastered}/${t.examTotal}</span>
                      <span class="diag-badge ${esc(t.cls || 'is-untouched')}">${esc(t.label || 'לא תורגל')}</span>
                    </span>
                  </div>
                `).join('')}
              </div>
              ${(s.topWeakSkills && s.topWeakSkills.length > 0) ? `
                <div class="admin-sub-line">מיומנויות חלשות: ${s.topWeakSkills.slice(0, 4).map(sk => `${esc(sk.skill)} (${sk.count})`).join(' · ')}</div>
              ` : ''}
              ${(s.examSim && s.examSim.count > 0) ? `
                <div class="admin-sub-line">סימולציות (${s.examSim.count}): פתוח ${s.examSim.avgOpenPct}% · אמריקאי ${s.examSim.avgMcqPct}%</div>
              ` : ''}
            </div>
          ` : '';

          return `
            <div class="admin-user-item">
              <button type="button" class="diag-row admin-user-row" data-user-id="${esc(s.id)}" aria-expanded="${isOpen ? 'true' : 'false'}">
                <div class="diag-row-main">
                  <div class="diag-row-headline">
                    <span class="diag-row-title">${shortUserLabel(s.id)}</span>
                    ${s.isSynced ? '<span class="diag-badge is-low">מסונכרן</span>' : ''}
                    <span class="admin-time">${esc(formatRelativeTime(tsMs))}</span>
                  </div>
                  <div class="diag-row-sub">
                    <span dir="ltr">משפטים ${cov.theoremsMastered || 0}/${cov.theoremsTotal || 44} · שאלות ${cov.examPracticed || 0}/${cov.examTotal || 99} · סימולציות ${cov.simCount || 0}</span>
                  </div>
                </div>
                <div class="admin-row-end">
                  <div class="admin-dots" aria-hidden="true">${dotsHtml}</div>
                  <span class="admin-chevron">${window.CalcIcons.svg('chevronDown', { size: 15 })}</span>
                </div>
              </button>
              ${drawerHtml}
            </div>
          `;
        }).join('');

    root.innerHTML = `
      <header class="diag-header admin-header-row">
        <div>
          <h1 class="diag-title">מצב מוכנות — משתמשים</h1>
          <p class="diag-subtitle">פעילים ב-7 ימים אחרונים: <strong>${active7d}</strong> מתוך ${snapshots.length} · מחובר כ-<span dir="ltr">${esc(user.email || '')}</span></p>
        </div>
        <div class="admin-header-actions">
          <button type="button" class="diag-btn" id="adminRefreshBtn">רענן</button>
          <button type="button" class="diag-btn" id="adminSignOutBtn">התנתק</button>
        </div>
      </header>

      <div class="diag-body">
        <section class="diag-section" aria-label="סיכום קבוצתי">
          <div class="diag-card admin-summary-card">
            <div class="diag-row-sub">${groupSummaryLine}</div>
          </div>
        </section>

        <section class="diag-section" aria-label="רשימת משתמשים">
          <div class="diag-section-head">
            <h2 class="diag-section-title">משתמשים (${snapshots.length})</h2>
          </div>
          <div class="diag-card">${rowsHtml}</div>
        </section>
      </div>
    `;

    const signOutBtn = document.getElementById('adminSignOutBtn');
    if (signOutBtn && auth) signOutBtn.addEventListener('click', () => auth.signOut());

    const refreshBtn = document.getElementById('adminRefreshBtn');
    if (refreshBtn) refreshBtn.addEventListener('click', () => loadSnapshots(user));

    root.querySelectorAll('[data-user-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-user-id');
        if (expandedIds.has(id)) expandedIds.delete(id);
        else expandedIds.add(id);
        renderDashboard(user, cachedSnapshots);
      });
    });
  }

  async function loadSnapshots(user) {
    if (!db) return;
    renderLoadingView();
    try {
      const snap = await db
        .collection('readiness_snapshots')
        .orderBy('updatedAt', 'desc')
        .limit(100)
        .get();
      const list = snap.docs.map(doc => Object.assign({ id: doc.id }, doc.data()));
      renderDashboard(user, list);
    } catch (e) {
      if (e && e.code === 'permission-denied') {
        renderDeniedView(user.email);
      } else {
        renderLoginView('שגיאה בטעינת הנתונים מ-Firestore.');
      }
    }
  }

  function init() {
    if (window.CalcIcons) window.CalcIcons.hydrateStaticIcons(document);
    applyTheme();
    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

    if (typeof window.firebase === 'undefined' || !window.firebase.auth || !window.firebase.firestore) {
      renderLoginView('שירותי Firebase לא נטענו.');
      return;
    }

    if (!window.firebase.apps.length) {
      window.firebase.initializeApp(FIREBASE_CONFIG);
    }
    auth = window.firebase.auth();
    db = window.firebase.firestore();

    auth.onAuthStateChanged(user => {
      if (!user) {
        renderLoginView();
        return;
      }
      if ((user.email || '').toLowerCase() !== ADMIN_EMAIL) {
        renderDeniedView(user.email);
        return;
      }
      loadSnapshots(user);
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
