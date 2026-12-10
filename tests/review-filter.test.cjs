const assert = require('node:assert/strict');
const { test } = require('node:test');

test('review counter and deck include a missed question without weakness data', () => {
  const elements = new Map();
  global.document = {
    body: { setAttribute() {} },
    querySelectorAll: () => [],
    getElementById(id) {
      if (!elements.has(id)) {
        elements.set(id, {
          classList: { toggle() {} },
          style: {},
          setAttribute() {},
          querySelectorAll: () => []
        });
      }
      return elements.get(id);
    }
  };
  global.window = {
    CalcStorage: {
      STORAGE_KEYS: { modB: {} },
      StorageAdapter: { getJSON: (_, fallback) => fallback }
    },
    CalcUtils: { escapeAttr: value => value },
    CalcIcons: { svg: () => '' },
    matchMedia: () => ({ addEventListener() {} })
  };
  require('../js/core/deck-engine.js');
  require('../js/modules/module-b.js');

  const engine = window.DeckEngine;
  const cards = [
    { id: 'missed', topic: 'bounds' },
    { id: 'related', topic: 'bounds' },
    { id: 'mastered', topic: 'bounds' },
    { id: 'older', topic: 'sequences' }
  ];
  const mod = {
    ...window.CalcModules.modB,
    getSourceCards: () => cards,
    getTopics: () => ['bounds', 'sequences'],
    getExams: () => []
  };
  engine.setDelegate({ renderCard() {} });
  engine.mount(mod, { mode: 'mode2', blindMix: false });
  const state = engine.getActiveState();
  const count = () => elements.get('countReview').textContent;
  const deck = () => state.deck.map(card => card.id);
  assert.equal(count(), 0);

  state.masteryMap.missed = 'review';
  engine.updateCounters();
  assert.equal(count(), 1);
  state.statusFilter = 'review';
  engine.rebuildDeck(false);
  assert.deepEqual(deck(), ['missed']);

  state.masteryMap.mastered = 'mastered';
  state.masteryMap.older = 'stuck';
  state.weaknessMap.bounds = 1;
  engine.rebuildDeck(false);
  assert.deepEqual(deck(), ['missed', 'related', 'older']);
  assert.equal(count(), deck().length);

  state.selectedTopics = new Set(['sequences']);
  engine.rebuildDeck(false);
  assert.deepEqual(deck(), ['older']);
  assert.equal(count(), 1);
});
