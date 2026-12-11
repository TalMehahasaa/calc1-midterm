const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const historyKey = 'calc1t_examsim_history_v1';
const source = readFileSync(join(__dirname, '../js/core/sync.js'), 'utf8');
const exam = {
  id: 'sim_123',
  presetId: 'mini',
  items: [
    { type: 'open', cardId: 'open-1', points: 52 },
    ...Array.from({ length: 4 }, (_, i) => ({ type: 'mcq', cardId: 'mcq-' + i, points: 12 }))
  ],
  mcqAnswers: { 1: 3, 2: 0, 3: 2, 4: 0 },
  selfScores: { 0: 52 }
};

function receiveHistory(local, remote) {
  const storage = new Map([[historyKey, JSON.stringify(local)]]);
  const applySnapshot = runInNewContext(source.replace(/\}\)\(\);\s*$/, 'return applyRemoteSnapshot; })();'), {
    window: {},
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key)
    }
  });
  applySnapshot({ [historyKey]: JSON.stringify(remote) });
  return JSON.parse(storage.get(historyKey));
}

test('damaged remote exam keeps the complete local result while other results sync', () => {
  const other = { ...exam, id: 'sim_456' };
  for (const items of [undefined, [null, null, null, null, null], exam.items.slice(0, 4)]) {
    const damaged = { ...exam, items, selfScores: {} };
    assert.deepEqual(receiveHistory([exam], [other, damaged]), [other, exam]);
  }
});

test('valid remote updates repair damaged local exams and preserve deletion semantics', () => {
  const updated = { ...exam, selfScores: { 0: 40 } };
  assert.deepEqual(receiveHistory([exam], [updated]), [updated]);
  assert.deepEqual(receiveHistory([{ ...exam, items: [null] }], [exam]), [exam]);
  assert.deepEqual(receiveHistory([exam], []), []);
});
