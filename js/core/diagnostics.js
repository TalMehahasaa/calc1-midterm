// =========================================================================
// Personal Diagnostic Brain (Pure, Reusable Analysis Engine)
// Analyzes Mod A (Theorems/Tools/Counterexamples + SRS), Mod B (Open/Bugs +
// DiagLog/GraderMisses), Mod C (TF/MCQ), and Exam Simulator History to
// surface concrete, evidence-backed weaknesses, theory-vs-practice gaps,
// recurring mistakes, leech cards, and exam-sim patterns.
//
// Accepts an optional snapshot object so the exact same engine can analyze
// either localStorage or remote snapshots in an admin view.
// =========================================================================
(function () {
  'use strict';

  const LEGACY_TOPIC_MAP = {
    'יסודות, אי-שוויונות ו-sup/inf': 'חסמים ו-sup/inf',
    'גבול סופי, סדר ואריתמטיקה': 'גבולות, הגדרה ואריתמטיקה',
    'אינסוף, חזקות, מבחנים ו-e': 'e, חזקות ומבחני מנה/שורש',
    'מונוטוניות וקנטור': 'מונוטוניות, רקורסיה וקנטור',
    'הוכחת גבול לפי הגדרה': 'גבולות, הגדרה ואריתמטיקה',
    'סכומים ומכפלות (סנדוויץ׳ / ברנולי)': 'גבולות, הגדרה ואריתמטיקה',
    'המספר e, מבחן מנה/שורש ופיצה': 'e, חזקות ומבחני מנה/שורש',
    'סדרות רקורסיביות ומונוטוניות': 'מונוטוניות, רקורסיה וקנטור',
    'תתי-סדרות, BW והוכח/הפרך': 'תתי-סדרות ובולצאנו-ויירשטראס',
    'גבולות ואריתמטיקה': 'גבולות, הגדרה ואריתמטיקה',
    'חישובי גבול עם פרמטר': 'גבולות, הגדרה ואריתמטיקה',
    'מבחן המנה והשורש': 'e, חזקות ומבחני מנה/שורש',
    'מונוטוניות ורקורסיה': 'מונוטוניות, רקורסיה וקנטור',
    'תתי-סדרות וגבולות חלקיים': 'תתי-סדרות ובולצאנו-ויירשטראס',
    'limsup ו-liminf': 'limsup/liminf ותנאי קושי'
  };

  function normalizeTopic(raw) {
    if (!raw) return '';
    return LEGACY_TOPIC_MAP[raw] || raw;
  }

  function getStorageAdapter() {
    return window.CalcStorage ? window.CalcStorage.StorageAdapter : null;
  }

  function getStorageKeys() {
    return window.CalcStorage ? window.CalcStorage.STORAGE_KEYS : null;
  }

  function collectLocalSnapshot() {
    const adapter = getStorageAdapter();
    const keys = getStorageKeys();
    if (!adapter || !keys) {
      return {
        modA: { mastery: {}, subMastery: {}, focus: [] },
        modB: { mastery: {}, focus: [], weakness: {}, graderMisses: [], diagLog: {} },
        modC: { mastery: {}, focus: [], weakness: {} },
        srs: {},
        daily: null,
        examSimHistory: []
      };
    }

    return {
      modA: {
        mastery: adapter.getJSON(keys.modA.MASTERY, {}),
        subMastery: adapter.getJSON(keys.modA.SUBMASTERY, {}),
        focus: adapter.getJSON(keys.modA.FOCUS, [])
      },
      modB: {
        mastery: adapter.getJSON(keys.modB.MASTERY, {}),
        focus: adapter.getJSON(keys.modB.FOCUS, []),
        weakness: adapter.getJSON(keys.modB.WEAKNESS, {}),
        graderMisses: adapter.getJSON(keys.modB.GRADER_MISSES, []),
        diagLog: adapter.getJSON(keys.modB.DIAG_LOG, {})
      },
      modC: {
        mastery: adapter.getJSON(keys.modC.MASTERY, {}),
        focus: adapter.getJSON(keys.modC.FOCUS, []),
        weakness: adapter.getJSON(keys.modC.WEAKNESS, {})
      },
      srs: adapter.getJSON('calc1t_plan_srs_v1', {}),
      daily: adapter.getJSON('calc1t_plan_daily_v1', null),
      examSimHistory: adapter.getJSON('calc1t_examsim_history_v1', [])
    };
  }

  function isWeakStatus(status) {
    return status === 'review' || status === 'stuck';
  }

  function getCanonicalTopics() {
    if (window.CalcTopics && Array.isArray(window.CalcTopics.CANONICAL_TOPICS)) {
      return window.CalcTopics.CANONICAL_TOPICS.slice();
    }
    return [
      'חסמים ו-sup/inf',
      'גבולות, הגדרה ואריתמטיקה',
      'e, חזקות ומבחני מנה/שורש',
      'מונוטוניות, רקורסיה וקנטור',
      'תתי-סדרות ובולצאנו-ויירשטראס',
      'limsup/liminf ותנאי קושי'
    ];
  }

  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getCardTitle(card) {
    return card.title || card.shortTitle || card.question || card.statement || card.id;
  }

  function analyzeExamSimHistory(rawHistory, cardIndexById) {
    const list = Array.isArray(rawHistory) ? rawHistory : [];
    const topicLosses = new Map();
    const runs = [];
    let fullCount = 0;
    let miniCount = 0;
    let openPctSum = 0;
    let mcqPctSum = 0;
    let totalPctSum = 0;
    let timePressureCount = 0;

    list.forEach(entry => {
      if (!entry || !Array.isArray(entry.items)) return;
      const isMini = entry.presetId === 'mini';
      if (isMini) miniCount++;
      else fullCount++;

      let openEarned = 0;
      let openPossible = 0;
      let mcqEarned = 0;
      let mcqPossible = 0;
      let unansweredCount = 0;

      entry.items.forEach((src, idx) => {
        if (!src || !src.cardId) return;
        const pts = Number(src.points) || 0;
        const cardInfo = cardIndexById.get(src.cardId);
        const topic = cardInfo ? cardInfo.topic : '';

        if (src.type === 'mcq') {
          mcqPossible += pts;
          const chosen = entry.mcqAnswers ? entry.mcqAnswers[idx] : undefined;
          if (chosen === undefined || chosen === null) unansweredCount++;
          const isCorrect = cardInfo && cardInfo.card && chosen === cardInfo.card.correctIndex;
          const earned = isCorrect ? pts : 0;
          mcqEarned += earned;
          if (topic) {
            const prev = topicLosses.get(topic) || { topic, lostPoints: 0, possiblePoints: 0, attempts: 0 };
            prev.possiblePoints += pts;
            prev.lostPoints += Math.max(0, pts - earned);
            prev.attempts += 1;
            topicLosses.set(topic, prev);
          }
        } else {
          openPossible += pts;
          const hasSelf = entry.selfScores && typeof entry.selfScores[idx] === 'number';
          const earned = hasSelf ? Math.max(0, Math.min(pts, entry.selfScores[idx])) : 0;
          if (!hasSelf && !(entry.openDone && entry.openDone[idx])) unansweredCount++;
          openEarned += earned;
          if (topic && hasSelf) {
            const prev = topicLosses.get(topic) || { topic, lostPoints: 0, possiblePoints: 0, attempts: 0 };
            prev.possiblePoints += pts;
            prev.lostPoints += Math.max(0, pts - earned);
            prev.attempts += 1;
            topicLosses.set(topic, prev);
          }
        }
      });

      const totalPossible = openPossible + mcqPossible;
      const openPct = openPossible > 0 ? Math.round((openEarned / openPossible) * 100) : 0;
      const mcqPct = mcqPossible > 0 ? Math.round((mcqEarned / mcqPossible) * 100) : 0;
      const totalPct = totalPossible > 0 ? Math.round(((openEarned + mcqEarned) / totalPossible) * 100) : 0;

      openPctSum += openPct;
      mcqPctSum += mcqPct;
      totalPctSum += totalPct;

      const remainingSec = Number(entry.remainingSec);
      const durationSec = Number(entry.durationSec) || 7200;
      const underTimePressure = (Number.isFinite(remainingSec) && remainingSec <= 300) || unansweredCount > 0;
      if (underTimePressure) timePressureCount++;

      runs.push({
        id: entry.id,
        ts: Number(entry.ts) || 0,
        presetId: isMini ? 'mini' : 'full',
        presetLabel: isMini ? 'מיני-בוחן' : 'בוחן מלא',
        extra25: Boolean(entry.extra25),
        openEarned,
        openPossible,
        openPct,
        mcqEarned,
        mcqPossible,
        mcqPct,
        totalScore: openEarned + mcqEarned,
        totalPossible,
        totalPct,
        elapsedMin: Math.max(0, Math.round((durationSec - (Number.isFinite(remainingSec) ? remainingSec : durationSec)) / 60)),
        unansweredCount,
        underTimePressure
      });
    });

    const count = runs.length;
    const sortedTopicLosses = Array.from(topicLosses.values())
      .filter(t => t.lostPoints > 0)
      .sort((a, b) => b.lostPoints - a.lostPoints);

    return {
      count,
      fullCount,
      miniCount,
      avgOpenPct: count ? Math.round(openPctSum / count) : 0,
      avgMcqPct: count ? Math.round(mcqPctSum / count) : 0,
      avgTotalPct: count ? Math.round(totalPctSum / count) : 0,
      timePressureCount,
      runs,
      topicLosses: sortedTopicLosses
    };
  }

  function analyze(snapshotOverride) {
    const snap = snapshotOverride || collectLocalSnapshot();
    const dataA = (window.CalcData && window.CalcData.modA) || {};
    const dataB = (window.CalcData && window.CalcData.modB) || {};
    const dataC = (window.CalcData && window.CalcData.modC) || {};

    const modAMastery = (snap.modA && snap.modA.mastery) || {};
    const modBMastery = (snap.modB && snap.modB.mastery) || {};
    const modCMastery = (snap.modC && snap.modC.mastery) || {};
    const modBWeakness = (snap.modB && snap.modB.weakness) || {};
    const modCWeakness = (snap.modC && snap.modC.weakness) || {};
    const modBGraderMisses = Array.isArray(snap.modB && snap.modB.graderMisses) ? snap.modB.graderMisses : [];
    const modBDiagLog = (snap.modB && snap.modB.diagLog) || {};
    const srsMap = snap.srs || {};
    const practiceMap = (srsMap._practice && typeof srsMap._practice === 'object' && !Array.isArray(srsMap._practice))
      ? srsMap._practice
      : {};
    const today = getTodayKey();

    // Index all cards across all modules
    const modACards = [
      ...(dataA.MODE1_CARDS || []).map(c => ({ card: c, mode: 'mode1', kindLabel: 'משפט/הגדרה' })),
      ...(dataA.MODE2_CARDS || []).map(c => ({ card: c, mode: 'mode2', kindLabel: 'ארגז כלים' })),
      ...(dataA.MODE3_CARDS || []).map(c => ({ card: c, mode: 'mode3', kindLabel: 'דוגמת נגד' }))
    ];
    const modBCards = [
      ...(dataB.MODE1_CARDS || []).map(c => ({ card: c, mode: 'mode1', kindLabel: 'שאלה פתוחה' })),
      ...(dataB.MODE2_CARDS || []).map(c => ({ card: c, mode: 'mode2', kindLabel: 'ציד באגים' }))
    ];
    const modCCards = [
      ...(dataC.TF_CARDS || []).map(c => ({ card: c, mode: 'mode3', kindLabel: 'נכון / מלכודת' })),
      ...(dataC.MCQ_CARDS || []).map(c => ({ card: c, mode: 'mode4', kindLabel: 'שאלה אמריקאית' }))
    ];

    const cardIndexById = new Map();
    modACards.forEach(({ card, mode, kindLabel }) => {
      cardIndexById.set(card.id, { modId: 'modA', mode, kindLabel, topic: normalizeTopic(card.topic), card });
    });
    modBCards.forEach(({ card, mode, kindLabel }) => {
      cardIndexById.set(card.id, { modId: 'modExam', subMod: 'modB', mode, kindLabel, topic: normalizeTopic(card.topic), card });
    });
    modCCards.forEach(({ card, mode, kindLabel }) => {
      cardIndexById.set(card.id, { modId: 'modExam', subMod: 'modC', mode, kindLabel, topic: normalizeTopic(card.topic), card });
    });

    // Coverage stats
    let modAMastered = 0;
    let modAPracticed = 0;
    let modAWeak = 0;
    let theoremsTotal = 0;
    let theoremsMastered = 0;
    let theoremsPracticed = 0;
    let theoremsWeak = 0;
    let toolsCounterTotal = 0;
    let toolsCounterMastered = 0;
    let toolsCounterPracticed = 0;
    let toolsCounterWeak = 0;
    let srsStrongCount = 0;
    modACards.forEach(({ card, mode }) => {
      const m = modAMastery[card.id];
      const isTheorem = mode === 'mode1';
      if (isTheorem) theoremsTotal++;
      else toolsCounterTotal++;

      if (m) {
        modAPracticed++;
        if (isTheorem) theoremsPracticed++;
        else toolsCounterPracticed++;
      }
      if (m === 'mastered') {
        modAMastered++;
        if (isTheorem) theoremsMastered++;
        else toolsCounterMastered++;
      } else if (isWeakStatus(m)) {
        modAWeak++;
        if (isTheorem) theoremsWeak++;
        else toolsCounterWeak++;
      }
      const s = srsMap[card.id];
      if (s && Number(s.box) >= 2) srsStrongCount++;
    });

    let examMastered = 0;
    let examPracticed = 0;
    let examWeak = 0;
    modBCards.forEach(({ card }) => {
      const m = modBMastery[card.id];
      if (m) examPracticed++;
      if (m === 'mastered') examMastered++;
      else if (isWeakStatus(m)) examWeak++;
    });
    modCCards.forEach(({ card }) => {
      const m = modCMastery[card.id];
      if (m) examPracticed++;
      if (m === 'mastered') examMastered++;
      else if (isWeakStatus(m)) examWeak++;
    });

    const examSim = analyzeExamSimHistory(snap.examSimHistory, cardIndexById);
    const simLossByTopic = new Map(examSim.topicLosses.map(t => [t.topic, t]));

    const coverage = {
      modATotal: modACards.length,
      modAMastered,
      modAPracticed,
      modAWeak,
      theoremsTotal,
      theoremsMastered,
      theoremsPracticed,
      theoremsWeak,
      toolsCounterTotal,
      toolsCounterMastered,
      toolsCounterPracticed,
      toolsCounterWeak,
      srsStrongCount,
      examTotal: modBCards.length + modCCards.length,
      examPracticed,
      examMastered,
      examWeak,
      totalPracticed: modAPracticed + examPracticed,
      totalWeak: modAWeak + examWeak,
      simCount: examSim.count,
      hasEnoughData: (modAPracticed + examPracticed) >= 5 || examSim.count >= 1
    };

    // Per-topic analysis across all 6 canonical topics
    const canonicalTopics = getCanonicalTopics();
    const topicBuckets = new Map();
    canonicalTopics.forEach(t => {
      const meta = window.CalcTopics ? window.CalcTopics.getTopicMeta(t) : { id: t, label: t, shortLabel: t };
      topicBuckets.set(t, {
        id: meta.id,
        topic: t,
        shortLabel: meta.shortLabel,
        modA: { total: 0, mastered: 0, weak: 0, practiced: 0, unseen: 0, totalLapses: 0, dueCount: 0, weakIds: [], unmasteredIds: [] },
        theorems: { total: 0, mastered: 0, weak: 0, practiced: 0, unseen: 0, totalLapses: 0 },
        toolsCounter: { total: 0, mastered: 0, weak: 0, practiced: 0, unseen: 0, totalLapses: 0 },
        modB: { total: 0, mastered: 0, weak: 0, practiced: 0, unseen: 0, failSum: 0, graderMissCount: 0, weakIds: [], unmasteredIds: [] },
        modC: { total: 0, mastered: 0, weak: 0, practiced: 0, unseen: 0, failSum: 0, weakIds: [], unmasteredIds: [] },
        theoremTiles: [],
        questionTiles: []
      });
    });

    modACards.forEach(({ card, mode, kindLabel }) => {
      const b = topicBuckets.get(normalizeTopic(card.topic));
      if (!b) return;
      const subBucket = mode === 'mode1' ? b.theorems : b.toolsCounter;
      b.modA.total++;
      subBucket.total++;
      const m = modAMastery[card.id];
      const s = srsMap[card.id];
      if (s) {
        const lapses = Number(s.lapses) || 0;
        b.modA.totalLapses += lapses;
        subBucket.totalLapses += lapses;
        if (s.nextDue && s.nextDue <= today) b.modA.dueCount++;
      }
      if (m) {
        b.modA.practiced++;
        subBucket.practiced++;
      }
      let tileStatus = 'unseen';
      if (m === 'mastered') {
        b.modA.mastered++;
        subBucket.mastered++;
        tileStatus = 'mastered';
      } else {
        b.modA.unmasteredIds.push(card.id);
        if (isWeakStatus(m)) {
          b.modA.weak++;
          subBucket.weak++;
          b.modA.weakIds.push(card.id);
          tileStatus = 'weak';
        } else {
          b.modA.unseen++;
          subBucket.unseen++;
        }
      }
      if (mode === 'mode1') {
        b.theoremTiles.push({
          cardId: card.id,
          modId: 'modA',
          mode: 'mode1',
          kindLabel,
          title: getCardTitle(card),
          status: tileStatus
        });
      }
    });

    const graderMissSet = new Set(modBGraderMisses);
    modBCards.forEach(({ card, mode, kindLabel }) => {
      const b = topicBuckets.get(normalizeTopic(card.topic));
      if (!b) return;
      b.modB.total++;
      const m = modBMastery[card.id];
      const p = practiceMap[card.id];
      const fails = p ? (Number(p.failCount) || 0) : 0;
      b.modB.failSum += fails;
      const diag = modBDiagLog[card.id];
      if (graderMissSet.has(card.id) || (diag && diag.missedGrader)) {
        b.modB.graderMissCount++;
      }
      if (m) b.modB.practiced++;
      let tileStatus = 'unseen';
      if (m === 'mastered') {
        b.modB.mastered++;
        tileStatus = 'mastered';
      } else {
        b.modB.unmasteredIds.push(card.id);
        if (isWeakStatus(m)) {
          b.modB.weak++;
          b.modB.weakIds.push(card.id);
          tileStatus = 'weak';
        } else {
          b.modB.unseen++;
        }
      }
      b.questionTiles.push({
        cardId: card.id,
        modId: 'modExam',
        mode,
        kindLabel,
        title: getCardTitle(card),
        status: tileStatus
      });
    });

    modCCards.forEach(({ card, mode, kindLabel }) => {
      const b = topicBuckets.get(normalizeTopic(card.topic));
      if (!b) return;
      b.modC.total++;
      const m = modCMastery[card.id];
      const p = practiceMap[card.id];
      const fails = p ? (Number(p.failCount) || 0) : 0;
      b.modC.failSum += fails;
      if (m) b.modC.practiced++;
      let tileStatus = 'unseen';
      if (m === 'mastered') {
        b.modC.mastered++;
        tileStatus = 'mastered';
      } else {
        b.modC.unmasteredIds.push(card.id);
        if (isWeakStatus(m)) {
          b.modC.weak++;
          b.modC.weakIds.push(card.id);
          tileStatus = 'weak';
        } else {
          b.modC.unseen++;
        }
      }
      b.questionTiles.push({
        cardId: card.id,
        modId: 'modExam',
        mode,
        kindLabel,
        title: getCardTitle(card),
        status: tileStatus
      });
    });

    const topics = canonicalTopics.map(t => {
      const b = topicBuckets.get(t);
      const examTotalTopic = b.modB.total + b.modC.total;
      const examPracticedTopic = b.modB.practiced + b.modC.practiced;
      const examMasteredTopic = b.modB.mastered + b.modC.mastered;
      const examWeakTopic = b.modB.weak + b.modC.weak;
      const examFailSum = b.modB.failSum + b.modC.failSum;

      // Also include Mod C weakness map entries for this topic
      let modCWeaknessHits = 0;
      Object.entries(modCWeakness).forEach(([rawTopic, cnt]) => {
        if (normalizeTopic(rawTopic) === t && Number(cnt) > 0) {
          modCWeaknessHits += Number(cnt);
        }
      });

      const simLoss = simLossByTopic.get(t);
      const simLostPoints = simLoss ? simLoss.lostPoints : 0;
      const simPossiblePoints = simLoss ? simLoss.possiblePoints : 0;

      // Internal sort score only (never exposed in UI)
      const frictionScore =
        (examWeakTopic * 4) +
        (examFailSum * 2.5) +
        (b.modB.graderMissCount * 3) +
        (b.modA.weak * 2.5) +
        (b.modA.totalLapses * 1.5) +
        (modCWeaknessHits * 1.5) +
        (simLostPoints * 0.25);

      const modAMasterRate = b.modA.practiced > 0 ? (b.modA.mastered / b.modA.total) : 0;
      const hasExamStruggle = examWeakTopic >= 2 || examFailSum >= 2 || b.modB.graderMissCount >= 1 || simLostPoints >= 20;
      const hasTheoryWeakness = b.theorems.weak >= 2 || b.theorems.totalLapses >= 3 || (b.theorems.practiced > 0 && modAMasterRate < 0.5 && hasExamStruggle);

      let status = 'low';
      let diagnosisLabel = 'שליטה יציבה';
      let recommendedAction = {
        label: 'תרגל שאלות בוחן',
        targetMod: 'modExam',
        mode: b.modB.unmasteredIds.length > 0 ? 'mode1' : 'mode4',
        topics: [t],
        statusFilter: 'unmastered'
      };

      if (b.modA.practiced === 0 && examPracticedTopic === 0 && !simLoss) {
        status = 'untouched';
        diagnosisLabel = 'טרם תורגל';
      } else if (hasExamStruggle && modAMasterRate >= 0.55) {
        status = 'high';
        diagnosisLabel = 'פער יישום — שולט במשפטים, נופל בשאלות בוחן';
        recommendedAction = {
          label: 'חזק יישום בבוחן',
          targetMod: 'modExam',
          mode: b.modB.weakIds.length > 0 || b.modB.failSum >= b.modC.failSum ? 'mode1' : 'mode4',
          topics: [t],
          statusFilter: b.modB.weakIds.length > 0 || b.modC.weakIds.length > 0 ? 'review' : 'unmastered'
        };
      } else if (hasExamStruggle && hasTheoryWeakness) {
        status = 'high';
        diagnosisLabel = 'קושי כפול — גם במשפטים וגם בשאלות בוחן';
        recommendedAction = {
          label: 'חזק משפטים קודם',
          targetMod: 'modA',
          mode: 'mode1',
          topics: [t],
          statusFilter: 'unmastered'
        };
      } else if (frictionScore >= 8 || examWeakTopic >= 2 || b.theorems.weak >= 2) {
        status = 'high';
        diagnosisLabel = b.modB.graderMissCount > 0 ? 'מועד לטעויות כתיבה/בודק' : 'קושי חוזר בנושא';
        recommendedAction = {
          label: examWeakTopic >= b.modA.weak ? 'תרגל נקודות חולשה' : 'חזור על משפטים',
          targetMod: examWeakTopic >= b.modA.weak ? 'modExam' : 'modA',
          mode: 'mode1',
          topics: [t],
          statusFilter: 'review'
        };
      } else if (frictionScore > 0 || (b.modA.practiced > 0 && examPracticedTopic === 0)) {
        status = 'medium';
        if (examPracticedTopic === 0 && b.modA.practiced > 0) {
          diagnosisLabel = 'תורגל רק בתיאוריה — חסר תרגול בוחן';
          recommendedAction = {
            label: 'תרגל שאלות בוחן',
            targetMod: 'modExam',
            mode: 'mode1',
            topics: [t],
            statusFilter: 'all'
          };
        } else {
          diagnosisLabel = 'דורש חיזוק נקודתי';
          recommendedAction = {
            label: 'חיזוק נקודתי',
            targetMod: examWeakTopic > 0 ? 'modExam' : 'modA',
            mode: 'mode1',
            topics: [t],
            statusFilter: 'review'
          };
        }
      }

      const theoremAcc = b.theorems.practiced > 0
        ? Math.round((b.theorems.mastered / b.theorems.practiced) * 100)
        : null;
      const examAcc = examPracticedTopic > 0
        ? Math.round((examMasteredTopic / examPracticedTopic) * 100)
        : null;
      const simAcc = simPossiblePoints > 0
        ? Math.round(((simPossiblePoints - simLostPoints) / simPossiblePoints) * 100)
        : null;

      // Weighted readiness accuracy: exercises (0.50) + simulations (0.30) + theorems (0.20)
      let weightSum = 0;
      let weightedAccSum = 0;
      if (examAcc !== null) {
        weightedAccSum += examAcc * 0.50;
        weightSum += 0.50;
      }
      if (simAcc !== null) {
        weightedAccSum += simAcc * 0.30;
        weightSum += 0.30;
      }
      if (theoremAcc !== null) {
        weightedAccSum += theoremAcc * 0.20;
        weightSum += 0.20;
      }
      const combinedAcc = weightSum > 0 ? Math.round(weightedAccSum / weightSum) : null;

      const practicedCombined = b.theorems.practiced + examPracticedTopic;
      const simAttempts = simLoss ? (Number(simLoss.attempts) || 0) : 0;
      const documentedExercises = examPracticedTopic + simAttempts;
      const minExercisesForGood = Math.min(4, Math.max(3, Math.ceil(examTotalTopic * 0.25)));

      let relativeStatus = { label: 'לא תורגל', cls: 'is-untouched', accuracyPct: null };
      if (practicedCombined === 0 && simAttempts === 0) {
        relativeStatus = { label: 'לא תורגל', cls: 'is-untouched', accuracyPct: null };
      } else if (documentedExercises === 0) {
        // Theorems alone never grant "שליטה טובה"
        relativeStatus = {
          label: (combinedAcc !== null && combinedAcc < 45 && b.theorems.practiced >= 2) ? 'דורש חיזוק' : 'התחלתי',
          cls: (combinedAcc !== null && combinedAcc < 45 && b.theorems.practiced >= 2) ? 'is-high' : 'is-untouched',
          accuracyPct: combinedAcc
        };
      } else if (documentedExercises < 2) {
        relativeStatus = { label: 'התחלתי', cls: 'is-untouched', accuracyPct: combinedAcc };
      } else if (combinedAcc < 45) {
        relativeStatus = { label: 'דורש חיזוק', cls: 'is-high', accuracyPct: combinedAcc };
      } else if (
        documentedExercises >= minExercisesForGood &&
        combinedAcc >= 75 &&
        examWeakTopic <= 1 &&
        (examAcc === null || examAcc >= 70)
      ) {
        relativeStatus = { label: 'שליטה טובה', cls: 'is-low', accuracyPct: combinedAcc };
      } else if (documentedExercises < minExercisesForGood && combinedAcc >= 45 && examWeakTopic <= 1) {
        relativeStatus = { label: 'בתהליך', cls: 'is-medium', accuracyPct: combinedAcc };
      } else if (combinedAcc >= 45 && examWeakTopic <= 2) {
        relativeStatus = { label: 'בתהליך', cls: 'is-medium', accuracyPct: combinedAcc };
      } else {
        relativeStatus = { label: 'דורש חיזוק', cls: 'is-high', accuracyPct: combinedAcc };
      }

      const tileOrder = { mastered: 0, weak: 1, unseen: 2 };
      const sortTiles = (arr) => arr.slice().sort((x, y) => tileOrder[x.status] - tileOrder[y.status]);

      return {
        id: b.id,
        topic: t,
        shortLabel: b.shortLabel,
        modA: b.modA,
        theorems: b.theorems,
        toolsCounter: b.toolsCounter,
        modB: b.modB,
        modC: b.modC,
        theoremTiles: sortTiles(b.theoremTiles),
        questionTiles: sortTiles(b.questionTiles),
        examTotal: examTotalTopic,
        examPracticed: examPracticedTopic,
        examMastered: examMasteredTopic,
        examWeak: examWeakTopic,
        examFailSum,
        modCWeaknessHits,
        simLostPoints,
        simPossiblePoints,
        frictionScore,
        status,
        relativeStatus,
        diagnosisLabel,
        recommendedAction
      };
    });

    // Sort topics: high/medium friction first, then low, then untouched
    topics.sort((a, b) => {
      if (a.status === 'untouched' && b.status !== 'untouched') return 1;
      if (b.status === 'untouched' && a.status !== 'untouched') return -1;
      if (b.frictionScore !== a.frictionScore) return b.frictionScore - a.frictionScore;
      return canonicalTopics.indexOf(a.topic) - canonicalTopics.indexOf(b.topic);
    });

    // Weak skills (Mod B skills from modB.weakness + Mod C topic traps from modC.weakness)
    const weakSkills = [];
    Object.entries(modBWeakness).forEach(([skill, rawCount]) => {
      const count = Number(rawCount) || 0;
      if (count <= 0) return;
      const matchingB = modBCards.filter(({ card }) => Array.isArray(card.skills) && card.skills.includes(skill));
      const mode1Matches = matchingB.filter(m => m.mode === 'mode1');
      const mode2Matches = matchingB.filter(m => m.mode === 'mode2');
      const bestMode = mode1Matches.length >= mode2Matches.length ? 'mode1' : 'mode2';
      const cardIds = (bestMode === 'mode1' ? mode1Matches : mode2Matches).map(m => m.card.id);
      const skillTopics = Array.from(new Set(matchingB.map(m => normalizeTopic(m.card.topic))));
      weakSkills.push({
        skill,
        count,
        sourceLabel: 'שאלות פתוחות ובאגים',
        targetMod: 'modExam',
        mode: bestMode,
        cardIds,
        topics: skillTopics
      });
    });
    weakSkills.sort((a, b) => b.count - a.count);

    // Open-question diagnostic mistakes (diagLog + graderMisses)
    const openMistakeIds = Array.from(new Set([
      ...Object.keys(modBDiagLog).sort((a, b) => ((modBDiagLog[b] && modBDiagLog[b].ts) || 0) - ((modBDiagLog[a] && modBDiagLog[a].ts) || 0)),
      ...modBGraderMisses
    ]));
    const openMistakes = [];
    const mistakePatternCounts = new Map();

    openMistakeIds.forEach(cardId => {
      const info = cardIndexById.get(cardId);
      if (!info || info.subMod !== 'modB') return;
      const diag = modBDiagLog[cardId] || {};
      const items = Array.isArray(diag.items) ? diag.items.slice() : [];
      const missedGrader = Boolean(diag.missedGrader || graderMissSet.has(cardId));
      if (items.length === 0 && missedGrader && info.card.graderNote) {
        items.push(`דגש בודק: ${info.card.graderNote}`);
      }
      items.forEach(it => {
        const clean = String(it || '').trim();
        if (clean) mistakePatternCounts.set(clean, (mistakePatternCounts.get(clean) || 0) + 1);
      });
      openMistakes.push({
        cardId,
        mode: info.mode,
        title: info.card.shortTitle || info.card.question || cardId,
        exam: info.card.exam || '',
        topic: info.topic,
        items,
        note: diag.note || '',
        missedGrader,
        ts: Number(diag.ts) || 0
      });
    });

    const recurringMistakeItems = Array.from(mistakePatternCounts.entries())
      .map(([text, count]) => ({ text, count }))
      .sort((a, b) => b.count - a.count);

    // Stubborn / Leech cards across Mod A and Mod B/C
    const leechCards = [];
    modACards.forEach(({ card, mode, kindLabel }) => {
      const m = modAMastery[card.id];
      const s = srsMap[card.id];
      const lapses = s ? (Number(s.lapses) || 0) : 0;
      if (lapses >= 2 || m === 'stuck' || (m === 'review' && lapses >= 1)) {
        const severity = (m === 'stuck' ? 3 : 0) + (lapses * 2) + (m === 'review' ? 1 : 0);
        const reasons = [];
        if (lapses > 0) reasons.push(`${lapses} מעידות בשינון`);
        if (m === 'stuck') reasons.push('סומן כתקוע');
        else if (m === 'review') reasons.push('מסומן לחזרה');
        leechCards.push({
          cardId: card.id,
          modId: 'modA',
          mode,
          kindLabel,
          title: getCardTitle(card),
          topic: normalizeTopic(card.topic),
          reason: reasons.join(' · '),
          severity
        });
      }
    });

    [...modBCards, ...modCCards].forEach(({ card, mode, kindLabel }) => {
      const info = cardIndexById.get(card.id);
      const m = info.subMod === 'modB' ? modBMastery[card.id] : modCMastery[card.id];
      const p = practiceMap[card.id];
      const fails = p ? (Number(p.failCount) || 0) : 0;
      const hasGraderMiss = graderMissSet.has(card.id) || Boolean(modBDiagLog[card.id] && modBDiagLog[card.id].missedGrader);
      if (fails >= 2 || m === 'stuck' || (isWeakStatus(m) && (fails >= 1 || hasGraderMiss))) {
        const severity = (m === 'stuck' ? 3 : 0) + (fails * 2) + (hasGraderMiss ? 2 : 0) + (m === 'review' ? 1 : 0);
        const reasons = [];
        if (fails > 0) reasons.push(`${fails} נפילות בתרגול`);
        if (hasGraderMiss) reasons.push('דגש בודק פוספס');
        if (m === 'stuck') reasons.push('סומן כתקוע');
        else if (m === 'review') reasons.push('מסומן לחיזוק');
        leechCards.push({
          cardId: card.id,
          modId: 'modExam',
          mode,
          kindLabel,
          title: getCardTitle(card),
          topic: normalizeTopic(card.topic),
          reason: reasons.join(' · '),
          severity
        });
      }
    });
    leechCards.sort((a, b) => b.severity - a.severity);

    // Cross-signal Insights ("The Brain")
    const insights = [];

    // 1. Theory-vs-Practice Gap
    const theoryPracticeGapTopic = topics.find(t => {
      const thRate = t.theorems.total > 0 ? (t.theorems.mastered / t.theorems.total) : 0;
      return t.theorems.practiced > 0 && thRate >= 0.55 && (t.examWeak >= 2 || t.examFailSum >= 2 || t.simLostPoints >= 10);
    });
    if (theoryPracticeGapTopic) {
      const t = theoryPracticeGapTopic;
      insights.push({
        id: `gap-${t.id}`,
        severity: 'high',
        badge: 'פער יישום',
        title: `שולט במשפטים של "${t.shortLabel}", אבל נופל בשאלות`,
        evidence: `${t.theorems.mastered}/${t.theorems.total} משפטים נשלטו, מול ${t.examWeak} שאלות לחיזוק ו-${t.examFailSum} נפילות בתרגול.`,
        action: {
          label: 'תרגל שאלות בנושא',
          targetMod: 'modExam',
          mode: t.modB.weak >= t.modC.weak ? 'mode1' : 'mode4',
          topics: [t.topic],
          statusFilter: t.examWeak > 0 ? 'review' : 'unmastered'
        }
      });
    }

    // 2. Foundation Gap (Weak Theorems hurting Mod B/C)
    const foundationGapTopic = topics.find(t => {
      const thRate = t.theorems.total > 0 ? (t.theorems.mastered / t.theorems.total) : 0;
      const hasExamStruggle = t.examWeak >= 1 || t.examFailSum >= 2;
      return hasExamStruggle && (t.theorems.weak >= 2 || (t.theorems.total > 0 && thRate < 0.45));
    });
    if (foundationGapTopic && (!theoryPracticeGapTopic || foundationGapTopic.id !== theoryPracticeGapTopic.id)) {
      const t = foundationGapTopic;
      insights.push({
        id: `foundation-${t.id}`,
        severity: 'high',
        badge: 'בסיס תיאורטי',
        title: `הקושי ב-"${t.shortLabel}" מתחיל מהמשפטים והגדרות היסוד`,
        evidence: `רק ${t.theorems.mastered}/${t.theorems.total} משפטים נשלטו (${t.theorems.weak} לחיזוק, ${t.theorems.totalLapses} מעידות) — מה שמכביד על פתרון השאלות.`,
        action: {
          label: 'חזק משפטים בנושא',
          targetMod: 'modA',
          mode: 'mode1',
          topics: [t.topic],
          statusFilter: 'unmastered'
        }
      });
    }

    // 3. Grader-Note / Formal Proof Trap
    const graderMissTotal = openMistakes.filter(m => m.missedGrader).length;
    if (graderMissTotal >= 2 || (openMistakes.length >= 2 && recurringMistakeItems.length > 0)) {
      const topMissIds = openMistakes.slice(0, 12).map(m => m.cardId);
      const topPattern = recurringMistakeItems[0];
      insights.push({
        id: 'grader-traps',
        severity: graderMissTotal >= 2 ? 'high' : 'medium',
        badge: 'דגשי בודק',
        title: graderMissTotal >= 2
          ? `איבוד נקודות חוזר על נימוק פורמלי (${graderMissTotal} שאלות פתוחות)`
          : `תועדו ${openMistakes.length} שגיאות ממוקדות בשאלות פתוחות`,
        evidence: topPattern
          ? `הדפוס הבולט: "${topPattern.text}"${topPattern.count > 1 ? ` (חזר ${topPattern.count} פעמים)` : ''}.`
          : 'מומלץ לעבור שוב על דגשי הבודק בשאלות שסימנת.',
        action: {
          label: `חזור על ${topMissIds.length} השאלות`,
          targetMod: 'modExam',
          mode: 'mode1',
          cardIds: topMissIds,
          statusFilter: 'all'
        }
      });
    }

    // 4. Top Recurring Skill Weakness
    if (weakSkills.length > 0 && (weakSkills[0].count >= 2 || insights.length < 2)) {
      const topSkill = weakSkills[0];
      insights.push({
        id: 'top-skill-weakness',
        severity: topSkill.count >= 3 ? 'high' : 'medium',
        badge: 'מיומנות חלשה',
        title: `מיומנות שחוזרת ליפול: ${topSkill.skill}`,
        evidence: `נצברה חולשה של ${topSkill.count} נקודות קושי לאורך התרגולים.`,
        action: topSkill.cardIds.length > 0
          ? {
              label: `תרגל ${topSkill.cardIds.length} שאלות במיומנות`,
              targetMod: topSkill.targetMod,
              mode: topSkill.mode,
              cardIds: topSkill.cardIds,
              statusFilter: 'all'
            }
          : {
              label: 'פתח שאלות פתוחות',
              targetMod: 'modExam',
              mode: 'mode1',
              topics: topSkill.topics,
              statusFilter: 'all'
            }
      });
    }

    // 5. Exam Simulator Patterns (Open vs MCQ gap + Time pressure)
    if (examSim.count >= 1) {
      const gap = Math.abs(examSim.avgOpenPct - examSim.avgMcqPct);
      if (gap >= 15) {
        const openWeaker = examSim.avgOpenPct < examSim.avgMcqPct;
        insights.push({
          id: 'sim-format-gap',
          severity: gap >= 25 ? 'high' : 'medium',
          badge: 'סימולציות בוחן',
          title: openWeaker
            ? `החלק הפתוח מוריד את הציון בסימולציות (${examSim.avgOpenPct}% מול ${examSim.avgMcqPct}% באמריקאי)`
            : `החלק האמריקאי מוריד את הציון בסימולציות (${examSim.avgMcqPct}% מול ${examSim.avgOpenPct}% בפתוח)`,
          evidence: `מבוסס על ${examSim.count} סימולציות שביצעת.`,
          action: {
            label: openWeaker ? 'תרגל שאלות פתוחות' : 'תרגל סימולטור אמריקאי',
            targetMod: 'modExam',
            mode: openWeaker ? 'mode1' : 'mode4',
            statusFilter: 'unmastered'
          }
        });
      }
      if (examSim.timePressureCount > 0) {
        insights.push({
          id: 'sim-time-pressure',
          severity: 'medium',
          badge: 'ניהול זמן',
          title: `לחץ זמן בסימולציות (${examSim.timePressureCount} מתוך ${examSim.count})`,
          evidence: 'הגעת לסיום עם פחות מ-5 דקות על השעון או עם שאלות שלא הושלמו.',
          action: {
            label: 'פתח סימולציית בוחן',
            targetMod: 'examSim'
          }
        });
      }
    }

    // 6. Stubborn / Leech Cards
    if (leechCards.length >= 2) {
      const modALeech = leechCards.filter(c => c.modId === 'modA');
      const examLeech = leechCards.filter(c => c.modId === 'modExam');
      const useExam = examLeech.length >= modALeech.length && examLeech.length > 0;
      const targetList = useExam ? examLeech : modALeech;
      const firstMode = targetList[0].mode;
      const sameModeIds = targetList.filter(c => c.mode === firstMode).map(c => c.cardId);
      insights.push({
        id: 'leech-cards',
        severity: 'medium',
        badge: 'פריטים עקשניים',
        title: `${leechCards.length} פריטים שחוזרים ליפול שוב ושוב`,
        evidence: `הבולט ביותר: "${targetList[0].title}" (${targetList[0].reason}).`,
        action: {
          label: `מקד תרגול (${sameModeIds.length})`,
          targetMod: targetList[0].modId,
          mode: firstMode,
          cardIds: sameModeIds,
          statusFilter: 'all'
        }
      });
    }

    // 7. Untouched Blind Spot (only when user already practiced meaningfully elsewhere)
    if (coverage.totalPracticed >= 10) {
      const untouchedTopics = topics.filter(t => t.examPracticed === 0 && t.examTotal > 0);
      if (untouchedTopics.length > 0 && untouchedTopics.length < canonicalTopics.length) {
        const firstUntouched = untouchedTopics[0];
        insights.push({
          id: 'untouched-blindspot',
          severity: 'info',
          badge: 'שטח מת',
          title: `נושא שעוד לא נגעת בו בשאלות בוחן: "${firstUntouched.shortLabel}"`,
          evidence: untouchedTopics.length > 1
            ? `יש עוד ${untouchedTopics.length - 1} נושאים ללא שאלות בוחן שתורגלו.`
            : `${firstUntouched.examTotal} שאלות בוחן זמינות בנושא הזה.`,
          action: {
            label: 'התחל לתרגל את הנושא',
            targetMod: 'modExam',
            mode: 'mode1',
            topics: [firstUntouched.topic],
            statusFilter: 'all'
          }
        });
      }
    }

    const severityRank = { high: 0, medium: 1, info: 2 };
    insights.sort((a, b) => (severityRank[a.severity] ?? 9) - (severityRank[b.severity] ?? 9));

    return {
      coverage,
      topics,
      insights: insights.slice(0, 6),
      weakSkills: weakSkills.slice(0, 8),
      openMistakes: openMistakes.slice(0, 10),
      recurringMistakeItems: recurringMistakeItems.slice(0, 6),
      leechCards: leechCards.slice(0, 10),
      examSim
    };
  }

  window.CalcDiagnostics = {
    collectLocalSnapshot,
    analyze,
    normalizeTopic
  };
})();
