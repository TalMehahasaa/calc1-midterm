// =========================================================================
// Cloud Sync Adapter (Firebase Firestore — Zero-Login Sync Code)
// =========================================================================
(function () {
  'use strict';

  const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyDMBElLwJ0KwDILlpOrPh6-go8vhkY7Tgk',
    authDomain: 'calc-midterm.firebaseapp.com',
    projectId: 'calc-midterm',
    storageBucket: 'calc-midterm.firebasestorage.app',
    messagingSenderId: '1055340017313',
    appId: '1:1055340017313:web:c9d55cde11d87de523a2e0'
  };

  const SYNC_CODE_KEY = 'calc1t_sync_code';
  const SYNC_COLLECTION = 'sync_profiles';
  const PUSH_DEBOUNCE_MS = 650;

  let db = null;
  let unsubscribeSnapshot = null;
  let pushTimer = null;
  let applyingRemote = false;
  let lastClientPushTs = 0;
  let syncState = 'idle'; // 'idle' | 'syncing' | 'synced' | 'error'
  let lastSyncedAt = null;
  const statusListeners = new Set();

  function sanitizeCode(raw) {
    return String(raw || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '');
  }

  function getSavedCode() {
    try {
      return sanitizeCode(localStorage.getItem(SYNC_CODE_KEY));
    } catch (e) {
      return '';
    }
  }

  function saveCode(code) {
    try {
      if (code) localStorage.setItem(SYNC_CODE_KEY, code);
      else localStorage.removeItem(SYNC_CODE_KEY);
    } catch (e) { /* ignore */ }
  }

  function notifyStatus() {
    const status = getStatus();
    statusListeners.forEach(cb => {
      try { cb(status); } catch (e) { /* ignore */ }
    });
  }

  function setSyncState(nextState, syncedDate) {
    syncState = nextState;
    if (syncedDate) lastSyncedAt = syncedDate;
    notifyStatus();
  }

  function ensureFirestore() {
    if (db) return db;
    if (typeof window.firebase === 'undefined' || !window.firebase.firestore) {
      return null;
    }
    try {
      if (!window.firebase.apps.length) {
        window.firebase.initializeApp(FIREBASE_CONFIG);
      }
      db = window.firebase.firestore();
      return db;
    } catch (e) {
      console.warn('CalcSync init error:', e);
      return null;
    }
  }

  function collectLocalSnapshot() {
    const data = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('calc1t_') && k !== SYNC_CODE_KEY) {
          data[k] = localStorage.getItem(k);
        }
      }
    } catch (e) { /* ignore */ }
    return data;
  }

  function applyRemoteSnapshot(remoteData) {
    if (!remoteData || typeof remoteData !== 'object') return false;
    applyingRemote = true;
    let changed = false;
    try {
      const existingKeys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('calc1t_') && k !== SYNC_CODE_KEY) {
          existingKeys.push(k);
        }
      }

      // Remove local calc1t_ keys that were cleared remotely
      existingKeys.forEach(k => {
        if (!(k in remoteData)) {
          localStorage.removeItem(k);
          changed = true;
        }
      });

      // Apply remote values
      Object.keys(remoteData).forEach(k => {
        if (!k.startsWith('calc1t_') || k === SYNC_CODE_KEY) return;
        const nextVal = String(remoteData[k]);
        if (localStorage.getItem(k) !== nextVal) {
          localStorage.setItem(k, nextVal);
          changed = true;
        }
      });
    } finally {
      applyingRemote = false;
    }

    if (changed) {
      if (window.CalcUtils) {
        window.CalcUtils.applyTheme();
        window.CalcUtils.applyFontScale();
      }
      if (window.DeckEngine && window.DeckEngine.clearCachedStates) {
        window.DeckEngine.clearCachedStates();
      }
      if (window.CalcApp && window.CalcApp.refreshCurrentView) {
        window.CalcApp.refreshCurrentView();
      }
    }
    return changed;
  }

  async function pushNow() {
    const code = getSavedCode();
    if (!code) return;
    const store = ensureFirestore();
    if (!store) {
      setSyncState('error');
      return;
    }

    setSyncState('syncing');
    const ts = Date.now();
    lastClientPushTs = ts;
    try {
      const payload = {
        data: collectLocalSnapshot(),
        clientUpdatedAt: ts,
        updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
      };
      await store.collection(SYNC_COLLECTION).doc(code).set(payload);
      setSyncState('synced', new Date());
    } catch (e) {
      console.warn('CalcSync push error:', e);
      setSyncState('error');
    }
  }

  function schedulePush() {
    if (applyingRemote) return;
    if (!getSavedCode()) return;
    if (pushTimer) clearTimeout(pushTimer);
    setSyncState('syncing');
    pushTimer = setTimeout(() => {
      pushTimer = null;
      pushNow();
    }, PUSH_DEBOUNCE_MS);
  }

  function detachListener() {
    if (unsubscribeSnapshot) {
      unsubscribeSnapshot();
      unsubscribeSnapshot = null;
    }
    if (pushTimer) {
      clearTimeout(pushTimer);
      pushTimer = null;
    }
  }

  async function attachSync(code) {
    detachListener();
    const store = ensureFirestore();
    if (!store) {
      setSyncState('error');
      return { ok: false, reason: 'unavailable' };
    }

    setSyncState('syncing');
    const docRef = store.collection(SYNC_COLLECTION).doc(code);

    try {
      const snap = await docRef.get();
      if (snap.exists && snap.data() && snap.data().data) {
        applyRemoteSnapshot(snap.data().data);
        setSyncState('synced', new Date());
      } else {
        // First time this code is used: seed cloud with current local progress
        await pushNow();
      }

      unsubscribeSnapshot = docRef.onSnapshot(
        doc => {
          if (!doc.exists) return;
          if (doc.metadata && doc.metadata.hasPendingWrites) return;
          const payload = doc.data();
          if (!payload || !payload.data) return;
          if (payload.clientUpdatedAt && payload.clientUpdatedAt === lastClientPushTs) return;
          applyRemoteSnapshot(payload.data);
          setSyncState('synced', new Date());
        },
        err => {
          console.warn('CalcSync snapshot error:', err);
          setSyncState('error');
        }
      );

      return { ok: true, code };
    } catch (e) {
      console.warn('CalcSync connect error:', e);
      setSyncState('error');
      return { ok: false, reason: 'network' };
    }
  }

  async function connect(rawCode) {
    const code = sanitizeCode(rawCode);
    if (code.length < 3) {
      return { ok: false, reason: 'invalid' };
    }
    saveCode(code);
    return attachSync(code);
  }

  function disconnect() {
    detachListener();
    saveCode('');
    setSyncState('idle');
  }

  function generateCode() {
    const words = ['lim', 'sum', 'int', 'der', 'sup', 'seq', 'eps', 'cauchy'];
    const word = words[Math.floor(Math.random() * words.length)];
    const num = Math.floor(1000 + Math.random() * 9000);
    return `${word}-${num}`;
  }

  function getShareUrl() {
    const code = getSavedCode();
    if (!code) return '';
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}?sync=${encodeURIComponent(code)}`;
  }

  function getStatus() {
    const code = getSavedCode();
    return {
      connected: Boolean(code),
      code,
      state: code ? syncState : 'idle',
      lastSyncedAt
    };
  }

  function onStatusChange(cb) {
    statusListeners.add(cb);
    return () => statusListeners.delete(cb);
  }

  function init() {
    // Support ?sync=CODE in URL for instant 1-tap setup on iPad/Phone
    try {
      const params = new URLSearchParams(window.location.search);
      const urlCode = sanitizeCode(params.get('sync'));
      if (urlCode && urlCode.length >= 3) {
        saveCode(urlCode);
        params.delete('sync');
        const cleanQuery = params.toString();
        const cleanUrl = `${window.location.pathname}${cleanQuery ? '?' + cleanQuery : ''}${window.location.hash}`;
        window.history.replaceState({}, '', cleanUrl);
      }
    } catch (e) { /* ignore */ }

    const activeCode = getSavedCode();
    if (activeCode) {
      attachSync(activeCode);
    } else {
      setSyncState('idle');
    }
  }

  window.CalcSync = {
    init,
    schedulePush,
    connect,
    disconnect,
    generateCode,
    getShareUrl,
    getStatus,
    onStatusChange,
    isApplyingRemote: () => applyingRemote
  };
})();
