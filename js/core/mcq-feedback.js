(function () {
  'use strict';

  function render(card, chosenIndex, points) {
    const chosen = card.options[chosenIndex];
    const correct = card.options[card.correctIndex];
    const isCorrect = chosenIndex === card.correctIndex;
    const verdict = isCorrect
      ? `ענית נכון · אפשרות ${correct.letter}׳`
      : `${chosen ? `ענית לא נכון · בחרת באפשרות ${chosen.letter}׳` : 'לא סומנה תשובה'} · התשובה הנכונה היא ${correct.letter}׳`;

    const rows = card.options.map((option, index) => {
      const correctOption = index === card.correctIndex;
      const chosenOption = index === chosenIndex;
      const status = correctOption ? 'is-correct' : chosenOption ? 'is-wrong' : '';
      const label = correctOption ? 'תשובה נכונה' : chosenOption ? 'הבחירה שלך · שגויה' : '';
      const explanation = card.breakdown?.find(entry => entry.letter === option.letter);

      return `
        <li class="mcq-feedback-option ${status}">
          <span class="mcq-opt-letter">${option.letter}</span>
          <div class="mcq-feedback-option-body">
            ${label ? `<div class="mcq-feedback-label">${label}</div>` : ''}
            <div class="mcq-feedback-statement">${option.text}</div>
            ${explanation ? `<div class="mcq-feedback-reason">${explanation.text}</div>` : ''}
          </div>
        </li>
      `;
    }).join('');

    return `
      <div class="answer-sheet mcq-feedback">
        <div class="verdict-banner ${isCorrect ? 'good' : chosen ? 'bad' : 'neutral'}">
          <span class="verdict-main mcq-feedback-verdict" tabindex="-1">
            ${window.CalcIcons.svg(isCorrect ? 'check' : chosen ? 'x' : 'alertCircle', { size: 15 })}
            <span>${verdict}</span>
          </span>
          ${points === undefined ? '' : `<span><bdi dir="ltr">${isCorrect ? points : 0}/${points}</bdi> נק׳</span>`}
        </div>
        <ol class="mcq-feedback-options" aria-label="אפשרויות ונימוקים">${rows}</ol>
        <div class="explain-block mcq-feedback-proof">
          <div class="explain-title">פתרון מלא</div>
          <div class="explain-body">${card.solution || ''}</div>
        </div>
      </div>
    `;
  }

  window.CalcMcqFeedback = { render };
})();
