// =========================================================================
// Unified Canonical Syllabus Topics (Shared across Mod A, Mod B, Mod C,
// Exam Simulator, and Diagnostics)
// =========================================================================
(function () {
  'use strict';

  const TOPIC_META = [
    { id: 'bounds', label: 'חסמים ו-sup/inf', shortLabel: 'חסמים ו-sup/inf' },
    { id: 'limits', label: 'גבולות, הגדרה ואריתמטיקה', shortLabel: 'גבולות ואריתמטיקה' },
    { id: 'e_tests', label: 'e, חזקות ומבחני מנה/שורש', shortLabel: 'e ומבחני גבול' },
    { id: 'monotone', label: 'מונוטוניות, רקורסיה וקנטור', shortLabel: 'מונוטוניות ורקורסיה' },
    { id: 'subseq_bw', label: 'תתי-סדרות ובולצאנו-ויירשטראס', shortLabel: 'תתי-סדרות ו-BW' },
    { id: 'limsup_cauchy', label: 'limsup/liminf ותנאי קושי', shortLabel: 'limsup וקושי' }
  ];

  const CANONICAL_TOPICS = TOPIC_META.map(t => t.label);
  const META_BY_LABEL = new Map(TOPIC_META.map(t => [t.label, t]));

  function getTopicMeta(label) {
    return META_BY_LABEL.get(label) || { id: 'other', label: String(label || ''), shortLabel: String(label || '') };
  }

  function orderTopics(topicIterable) {
    const present = new Set(topicIterable || []);
    const ordered = CANONICAL_TOPICS.filter(t => present.has(t));
    present.forEach(t => {
      if (t && !META_BY_LABEL.has(t)) ordered.push(t);
    });
    return ordered;
  }

  window.CalcTopics = {
    TOPIC_META,
    CANONICAL_TOPICS,
    getTopicMeta,
    orderTopics
  };
})();
