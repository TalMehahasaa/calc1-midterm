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
  const ANON_ID_KEY = 'calc1t_anon_id';
  const SYNC_COLLECTION = 'sync_profiles';
  const SNAPSHOT_COLLECTION = 'readiness_snapshots';
  const TELEMETRY_ORIGIN = 'https://talmehahasaa.github.io';
  const PUSH_DEBOUNCE_MS = 650;
  const TELEMETRY_DEBOUNCE_MS = 3500;
  const MIN_CODE_LEN = 12;
  const MAX_CODE_LEN = 64;
  const MAX_VALUE_CHARS = 100000;
  const MAX_TOTAL_SNAPSHOT_CHARS = 500000;

  const ALLOWED_SYNC_KEYS = {
    calc1t_theme: 'theme',
    calc1t_font_scale: 'font',
    calc1t_plan_preset_v1: 'preset',
    calc1t_modA_focus: 'stringArray',
    calc1t_modB_focus: 'stringArray',
    calc1t_modC_focus: 'stringArray',
    calc1t_modB_grader_misses: 'stringArray',
    calc1t_modA_mastery: 'masteryMap',
    calc1t_modB_mastery: 'masteryMap',
    calc1t_modC_mastery: 'masteryMap',
    calc1t_modA_submastery: 'subMasteryMap',
    calc1t_modB_weakness: 'weaknessMap',
    calc1t_modC_weakness: 'weaknessMap',
    calc1t_modB_diag_log: 'diagLog',
    calc1t_plan_srs_v1: 'plainObject',
    calc1t_plan_daily_v1: 'plainObject',
    calc1t_examsim_history_v1: 'examSimHistory'
  };

  let db = null;
  let unsubscribeSnapshot = null;
  let pushTimer = null;
  let telemetryTimer = null;
  let applyingRemote = false;
  let pendingUrlSyncCode = '';
  const recentClientPushTs = new Set();
  let attachGeneration = 0;
  let syncState = 'idle'; // 'idle' | 'syncing' | 'synced' | 'error'
  let lastSyncedAt = null;
  const statusListeners = new Set();

  function isDangerousKey(k) {
    return k === '__proto__' || k === 'constructor' || k === 'prototype';
  }

  function safeParseJson(raw) {
    return JSON.parse(raw, (k, v) => (isDangerousKey(k) ? undefined : v));
  }

  function sanitizePlainObject(obj, depth = 0) {
    if (depth > 8 || !obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
    const out = {};
    let count = 0;
    for (const [k, v] of Object.entries(obj)) {
      if (isDangerousKey(k) || count >= 500) continue;
      count++;
      if (v === null || typeof v === 'boolean') {
        out[k] = v;
      } else if (typeof v === 'number') {
        if (Number.isFinite(v)) out[k] = v;
      } else if (typeof v === 'string') {
        out[k] = v.slice(0, 2000);
      } else if (Array.isArray(v)) {
        out[k] = v.slice(0, 500).map(item => {
          if (typeof item === 'string') return item.slice(0, 300);
          if (typeof item === 'number' && Number.isFinite(item)) return item;
          if (typeof item === 'boolean' || item === null) return item;
          if (typeof item === 'object' && !Array.isArray(item)) {
            return sanitizePlainObject(item, depth + 1);
          }
          return null;
        }).filter(item => item !== undefined);
      } else if (typeof v === 'object') {
        const nested = sanitizePlainObject(v, depth + 1);
        if (nested) out[k] = nested;
      }
    }
    return out;
  }

  function validateAndNormalizeSyncEntry(key, rawVal) {
    const schema = ALLOWED_SYNC_KEYS[key];
    if (!schema || typeof rawVal !== 'string' || rawVal.length > MAX_VALUE_CHARS) return null;

    if (schema === 'theme') {
      return (rawVal === 'light' || rawVal === 'dark') ? rawVal : null;
    }
    if (schema === 'font') {
      const n = Number(rawVal);
      if (!Number.isFinite(n) || n < 0.85 || n > 1.25) return null;
      return n.toFixed(2);
    }
    if (schema === 'preset') {
      return (rawVal === 'light' || rawVal === 'standard' || rawVal === 'extended') ? rawVal : null;
    }

    let parsed;
    try {
      parsed = safeParseJson(rawVal);
    } catch (e) {
      return null;
    }

    if (schema === 'stringArray') {
      if (!Array.isArray(parsed)) return null;
      const clean = parsed
        .filter(item => typeof item === 'string' && item.length > 0 && item.length <= 120)
        .slice(0, 500);
      return JSON.stringify(clean);
    }

    if (schema === 'masteryMap') {
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
      const clean = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (!isDangerousKey(k) && k.length <= 120 && (v === 'mastered' || v === 'review' || v === 'stuck')) {
          clean[k] = v;
        }
      }
      return JSON.stringify(clean);
    }

    if (schema === 'subMasteryMap') {
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
      const clean = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (isDangerousKey(k) || k.length > 120 || !Array.isArray(v)) continue;
        clean[k] = v.filter(n => Number.isInteger(n) && n >= 0 && n <= 100).slice(0, 100);
      }
      return JSON.stringify(clean);
    }

    if (schema === 'weaknessMap') {
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
      const clean = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (!isDangerousKey(k) && k.length <= 200 && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
          clean[k] = v;
        }
      }
      return JSON.stringify(clean);
    }

    if (schema === 'diagLog') {
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
      const clean = {};
      for (const [k, entry] of Object.entries(parsed)) {
        if (isDangerousKey(k) || k.length > 120 || !entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
        const nextEntry = {};
        if (Array.isArray(entry.items)) {
          nextEntry.items = entry.items
            .filter(it => typeof it === 'string')
            .slice(0, 20)
            .map(it => it.slice(0, 300));
        } else {
          nextEntry.items = [];
        }
        if (typeof entry.note === 'string') nextEntry.note = entry.note.slice(0, 500);
        if (Array.isArray(entry.stepIndices)) {
          nextEntry.stepIndices = entry.stepIndices.filter(n => Number.isInteger(n) && n >= 0 && n <= 50).slice(0, 50);
        }
        if (typeof entry.missedGrader === 'boolean') nextEntry.missedGrader = entry.missedGrader;
        if (typeof entry.ts === 'number' && Number.isFinite(entry.ts)) nextEntry.ts = entry.ts;
        clean[k] = nextEntry;
      }
      return JSON.stringify(clean);
    }

    if (schema === 'plainObject') {
      const clean = sanitizePlainObject(parsed);
      return clean ? JSON.stringify(clean) : null;
    }

    if (schema === 'examSimHistory') {
      if (!Array.isArray(parsed)) return null;
      const clean = parsed
        .slice(0, 30)
        .map(entry => sanitizePlainObject(entry))
        .filter(Boolean);
      return JSON.stringify(clean);
    }

    return null;
  }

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
    let totalChars = 0;
    try {
      Object.keys(ALLOWED_SYNC_KEYS).forEach(k => {
        const raw = localStorage.getItem(k);
        if (raw === null) return;
        const valid = validateAndNormalizeSyncEntry(k, raw);
        if (valid !== null && totalChars + valid.length <= MAX_TOTAL_SNAPSHOT_CHARS) {
          data[k] = valid;
          totalChars += valid.length;
        }
      });
    } catch (e) { /* ignore */ }
    return data;
  }

  function hasExamQuestionRefs(entry) {
    return Array.isArray(entry.items) && entry.items.length > 0 && entry.items.every(ref =>
      ref && (ref.type === 'open' || ref.type === 'mcq') &&
      typeof ref.cardId === 'string' && ref.cardId.trim() &&
      Number.isFinite(ref.points) && ref.points > 0
    );
  }

  function preserveCompleteLocalExams(remoteValue, localValue, key) {
    const normalizedLocal = validateAndNormalizeSyncEntry(key, localValue);
    if (normalizedLocal === null) return remoteValue;
    const completeLocal = new Map(JSON.parse(normalizedLocal)
      .filter(entry => typeof entry.id === 'string' && entry.id && hasExamQuestionRefs(entry))
      .map(entry => [entry.id, entry]));
    return JSON.stringify(JSON.parse(remoteValue).map(entry => {
      const local = completeLocal.get(entry.id);
      // Keep the complete result together because answers and scores use item positions.
      if (local && (!hasExamQuestionRefs(entry) || entry.items.length < local.items.length)) return local;
      return entry;
    }));
  }

  function applyRemoteSnapshot(remoteData) {
    if (!remoteData || typeof remoteData !== 'object' || Array.isArray(remoteData)) return false;
    applyingRemote = true;
    let changed = false;
    try {
      // Remove local allowlisted calc1t_ keys that were cleared remotely
      Object.keys(ALLOWED_SYNC_KEYS).forEach(k => {
        if (!(k in remoteData) && localStorage.getItem(k) !== null) {
          localStorage.removeItem(k);
          changed = true;
        }
      });

      // Validate and apply allowlisted remote values within size limits
      let totalChars = 0;
      Object.keys(remoteData).forEach(k => {
        if (!Object.prototype.hasOwnProperty.call(ALLOWED_SYNC_KEYS, k)) return;
        const rawVal = remoteData[k];
        if (rawVal === null || rawVal === undefined) return;
        let validVal = validateAndNormalizeSyncEntry(k, String(rawVal));
        if (validVal === null) return;
        const localVal = localStorage.getItem(k);
        if (ALLOWED_SYNC_KEYS[k] === 'examSimHistory') {
          validVal = preserveCompleteLocalExams(validVal, localVal, k);
        }
        if (validVal.length > MAX_VALUE_CHARS) return;
        if (totalChars + validVal.length > MAX_TOTAL_SNAPSHOT_CHARS) return;
        totalChars += validVal.length;
        if (localVal !== validVal) {
          localStorage.setItem(k, validVal);
          changed = true;
        }
      });
    } finally {
      applyingRemote = false;
    }

    if (window.CalcStorage && typeof window.CalcStorage.migrateModASplitCards === 'function') {
      if (window.CalcStorage.migrateModASplitCards()) {
        changed = true;
      }
    }

    if (changed) {
      if (window.CalcUtils) {
        window.CalcUtils.applyTheme();
        window.CalcUtils.applyFontScale();
      }
      if (window.CalcApp && window.CalcApp.refreshCurrentView) {
        window.CalcApp.refreshCurrentView({ clearCache: true });
      } else if (window.DeckEngine && window.DeckEngine.clearCachedStates) {
        window.DeckEngine.clearCachedStates();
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
    recentClientPushTs.add(ts);
    if (recentClientPushTs.size > 20) {
      const oldest = recentClientPushTs.values().next().value;
      recentClientPushTs.delete(oldest);
    }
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

  function getOrCreateAnonId() {
    try {
      const existing = sanitizeCode(localStorage.getItem(ANON_ID_KEY)).replace(/[_-]/g, '');
      if (existing.length >= 16 && existing.length <= 48) return existing;
      const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
      const bytes = new Uint8Array(24);
      if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
        window.crypto.getRandomValues(bytes);
      } else {
        for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
      }
      let next = '';
      for (let i = 0; i < bytes.length; i++) next += alphabet[bytes[i] % alphabet.length];
      localStorage.setItem(ANON_ID_KEY, next);
      return next;
    } catch (e) {
      return '';
    }
  }

  async function resolveSnapshotDocId() {
    const code = getSavedCode();
    if (code && window.crypto && window.crypto.subtle && typeof TextEncoder !== 'undefined') {
      try {
        const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
        const hex = Array.from(new Uint8Array(buf))
          .slice(0, 16)
          .map(b => b.toString(16).padStart(2, '0'))
          .join('');
        if (hex.length === 32) return `sync_${hex}`;
      } catch (e) { /* fall back to anonId */ }
    }
    const anonId = getOrCreateAnonId();
    return anonId ? `anon_${anonId}` : '';
  }

  function buildReadinessSnapshot() {
    if (!window.CalcDiagnostics || typeof window.CalcDiagnostics.analyze !== 'function') return null;
    const report = window.CalcDiagnostics.analyze();
    const cov = report.coverage;
    if (!cov || (cov.totalPracticed === 0 && cov.simCount === 0)) return null;

    return {
      schemaVersion: 1,
      isSynced: Boolean(getSavedCode()),
      clientUpdatedAt: Date.now(),
      updatedAt: window.firebase.firestore.FieldValue.serverTimestamp(),
      coverage: {
        theoremsMastered: Number(cov.theoremsMastered) || 0,
        theoremsTotal: Number(cov.theoremsTotal) || 0,
        toolsMastered: Number(cov.toolsCounterMastered) || 0,
        toolsTotal: Number(cov.toolsCounterTotal) || 0,
        examPracticed: Number(cov.examPracticed) || 0,
        examMastered: Number(cov.examMastered) || 0,
        examTotal: Number(cov.examTotal) || 0,
        totalWeak: Number(cov.totalWeak) || 0,
        simCount: Number(cov.simCount) || 0
      },
      topics: (report.topics || []).slice(0, 10).map(t => ({
        id: String(t.id || ''),
        topic: String(t.topic || ''),
        label: String((t.relativeStatus && t.relativeStatus.label) || 'לא תורגל'),
        cls: String((t.relativeStatus && t.relativeStatus.cls) || 'is-untouched'),
        accuracyPct: t.relativeStatus && typeof t.relativeStatus.accuracyPct === 'number'
          ? t.relativeStatus.accuracyPct
          : null,
        theoremsMastered: Number(t.theorems && t.theorems.mastered) || 0,
        theoremsTotal: Number(t.theorems && t.theorems.total) || 0,
        examMastered: Number(t.examMastered) || 0,
        examTotal: Number(t.examTotal) || 0,
        weakCount: Number((t.theorems && t.theorems.weak ? t.theorems.weak : 0) + (t.examWeak || 0)) || 0
      })),
      topWeakSkills: (report.weakSkills || []).slice(0, 8).map(sk => ({
        skill: String(sk.skill || '').slice(0, 160),
        count: Number(sk.count) || 0
      })),
      examSim: {
        count: Number(report.examSim && report.examSim.count) || 0,
        avgOpenPct: Number(report.examSim && report.examSim.avgOpenPct) || 0,
        avgMcqPct: Number(report.examSim && report.examSim.avgMcqPct) || 0
      }
    };
  }

  async function pushTelemetryNow() {
    if (window.location.origin !== TELEMETRY_ORIGIN) return;
    const store = ensureFirestore();
    if (!store) return;
    const docId = await resolveSnapshotDocId();
    if (!docId) return;
    const payload = buildReadinessSnapshot();
    if (!payload) return;
    try {
      await store.collection(SNAPSHOT_COLLECTION).doc(docId).set(payload);
    } catch (e) {
      /* silent telemetry failure — never disrupt user */
    }
  }

  function scheduleTelemetryPush() {
    if (telemetryTimer) clearTimeout(telemetryTimer);
    telemetryTimer = setTimeout(() => {
      telemetryTimer = null;
      pushTelemetryNow();
    }, TELEMETRY_DEBOUNCE_MS);
  }

  function schedulePush() {
    if (applyingRemote) return;
    scheduleTelemetryPush();
    if (!getSavedCode()) return;
    if (pushTimer) clearTimeout(pushTimer);
    setSyncState('syncing');
    pushTimer = setTimeout(() => {
      pushTimer = null;
      pushNow();
    }, PUSH_DEBOUNCE_MS);
  }

  function flushPendingPush() {
    if (pushTimer) {
      clearTimeout(pushTimer);
      pushTimer = null;
      pushNow();
    }
    if (telemetryTimer) {
      clearTimeout(telemetryTimer);
      telemetryTimer = null;
      pushTelemetryNow();
    }
  }

  function detachListener() {
    attachGeneration++;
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
    const gen = attachGeneration;
    const store = ensureFirestore();
    if (!store) {
      setSyncState('error');
      return { ok: false, reason: 'unavailable' };
    }

    setSyncState('syncing');
    const docRef = store.collection(SYNC_COLLECTION).doc(code);

    try {
      const snap = await docRef.get();
      if (gen !== attachGeneration) return { ok: false, reason: 'cancelled' };
      if (snap.exists && snap.data() && snap.data().data) {
        applyRemoteSnapshot(snap.data().data);
        setSyncState('synced', new Date());
      } else {
        // First time this code is used: seed cloud with current local progress
        await pushNow();
      }
      if (gen !== attachGeneration) return { ok: false, reason: 'cancelled' };

      unsubscribeSnapshot = docRef.onSnapshot(
        doc => {
          if (gen !== attachGeneration) return;
          if (!doc.exists) return;
          if (doc.metadata && doc.metadata.hasPendingWrites) return;
          const payload = doc.data();
          if (!payload || !payload.data) return;
          if (payload.clientUpdatedAt && recentClientPushTs.has(payload.clientUpdatedAt)) return;
          applyRemoteSnapshot(payload.data);
          setSyncState('synced', new Date());
        },
        err => {
          if (gen !== attachGeneration) return;
          console.warn('CalcSync snapshot error:', err);
          setSyncState('error');
        }
      );

      return { ok: true, code };
    } catch (e) {
      if (gen !== attachGeneration) return { ok: false, reason: 'cancelled' };
      console.warn('CalcSync connect error:', e);
      setSyncState('error');
      return { ok: false, reason: 'network' };
    }
  }

  async function connect(rawCode) {
    const code = sanitizeCode(rawCode);
    if (code.length < MIN_CODE_LEN || code.length > MAX_CODE_LEN) {
      return { ok: false, reason: 'invalid' };
    }
    saveCode(code);
    return attachSync(code);
  }

  function disconnect() {
    detachListener();
    lastSyncedAt = null;
    saveCode('');
    setSyncState('idle');
  }

  function generateCode() {
    const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
    const bytes = new Uint8Array(16);
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i++) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }
    let out = '';
    for (let i = 0; i < 16; i++) {
      if (i > 0 && i % 4 === 0) out += '-';
      out += alphabet[bytes[i] % alphabet.length];
    }
    return out;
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
    // Parse ?sync=CODE safely: strip from URL and require explicit confirmation before connecting
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.has('sync')) {
        const urlCode = sanitizeCode(params.get('sync'));
        params.delete('sync');
        const cleanQuery = params.toString();
        const cleanUrl = `${window.location.pathname}${cleanQuery ? '?' + cleanQuery : ''}${window.location.hash}`;
        window.history.replaceState({}, '', cleanUrl);
        if (urlCode && urlCode.length >= MIN_CODE_LEN && urlCode.length <= MAX_CODE_LEN) {
          pendingUrlSyncCode = urlCode;
        }
      }
    } catch (e) { /* ignore */ }

    const activeCode = getSavedCode();
    if (activeCode && activeCode.length >= MIN_CODE_LEN && activeCode.length <= MAX_CODE_LEN) {
      attachSync(activeCode);
    } else {
      if (activeCode) saveCode('');
      setSyncState('idle');
    }

    window.addEventListener('pagehide', flushPendingPush);
    setTimeout(() => {
      pushTelemetryNow();
    }, 2500);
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
    getPendingUrlCode: () => pendingUrlSyncCode,
    clearPendingUrlCode: () => { pendingUrlSyncCode = ''; },
    isApplyingRemote: () => applyingRemote
  };
})();
