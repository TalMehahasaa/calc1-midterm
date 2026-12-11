const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { createContext, runInContext } = require('node:vm');

function setup() {
  const window = {
    CalcStorage: { STORAGE_KEYS: { modB: {}, modC: {} }, StorageAdapter: { getJSON: (_, fallback) => fallback } },
    CalcUtils: { escapeAttr: value => value, formatDuration: () => '' },
    CalcIcons: { svg: () => '' }
  };
  const context = createContext({ window, document: { addEventListener() {} } });
  const sources = new Map();
  for (const [, path] of readFileSync(join(__dirname, '../index.html'), 'utf8').matchAll(/src="(js\/[^"?]+)\?v=\d+"/g)) {
    sources.set(path, readFileSync(join(__dirname, '..', path), 'utf8'));
  }
  for (const [path, source] of sources) {
    if (/\/(data-c|module-c|mcq-feedback)\.js$/.test(path)) runInContext(source, context);
  }
  const sim = sources.get('js/core/exam-sim.js').replace(/\}\)\(\);\s*$/, `
    return (card, chosen, running) => {
      items = [{ type: 'mcq', index: 0, points: 12, card }];
      mcqAnswers = chosen === undefined ? {} : { 0: chosen };
      const rendered = {};
      const stop = {};
      const container = {
        querySelector() { return null; },
        set innerHTML(value) {
          rendered.html = value;
          throw stop;
        }
      };
      try {
        if (running) renderRunning(container);
        else renderResults(container);
      } catch (error) {
        if (error !== stop) throw error;
      }
      return rendered.html;
    };
  })();`);
  return {
    module: window.CalcModules.modC,
    cards: window.CalcData.modC.MCQ_CARDS,
    simulator: runInContext(sim, context)
  };
}

function assertFeedback(html, card) {
  const statements = [...html.matchAll(/class="mcq-feedback-statement">([\s\S]*?)<\/div>/g)]
    .map(match => match[1]);
  assert.deepEqual(statements, Array.from(card.options, option => option.text));
  for (const content of [card.solution, ...card.breakdown.map(entry => entry.text)]) {
    assert.ok(html.includes(content), 'The solution and every explanation keep their original wording');
  }
}

test('practice reveals the full feedback in source order after answering', () => {
  const { module, cards } = setup();
  for (const card of cards) {
    const state = { mode: 'mode2', extra: { answered: false, eliminatedOpts: new Set() } };
    assert.ok(!module.renderBody(card, state).includes(card.solution));
    const chosenValue = card.correctIndex === 0 ? 1 : 0;
    state.extra = { ...state.extra, answered: true, chosenValue };
    const html = module.renderBody(card, state);
    assertFeedback(html, card);
    assert.match(html, /ענית לא נכון/);
    assert.match(html, /הבחירה שלך · שגויה/);
  }
});

test('during simulation either selection is neutral and only results reveal feedback and points', () => {
  const { cards, simulator } = setup();
  const card = cards[1];
  for (const chosen of [0, card.correctIndex, undefined]) {
    const running = simulator(card, chosen, true);
    assert.equal((running.match(/exam-sim-mcq-opt is-selected/g) || []).length, chosen === undefined ? 0 : 1);
    for (const fragment of [card.solution, ...card.breakdown.map(entry => entry.text), 'התשובה הנכונה', 'ענית לא נכון']) {
      assert.ok(!running.includes(fragment));
    }
    const results = simulator(card, chosen, false);
    assertFeedback(results, card);
    assert.match(results, chosen === undefined ? /לא סומנה תשובה/ : chosen === card.correctIndex ? /ענית נכון/ : /ענית לא נכון/);
    assert.ok(results.includes(chosen === card.correctIndex ? '12/12' : '0/12'));
  }
});
