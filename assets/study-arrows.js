// Use the lesson's own navigation so scoring and saved answers follow button behaviour.
(() => {
  const pairs = [
    ['[onclick^="previousReviewMistake"]', '#nextReviewButton'],
    ['#previousParagraphButton', '#nextParagraphButton'],
    ['#previous-question', '#next-question'],
    ['#previous-card', '#next-card'],
    ['#previous', '#next'],
    ['.quiz-navigation [data-action="previous"]', '.quiz-navigation [data-action="next"]'],
    ['[data-action="session-prev"]', '[data-action="session-next"]'],
    ['[data-action="list-prev"]', '[data-action="list-next"]'],
    ['.viewer-buttons button:first-child', '.viewer-buttons button:nth-child(2)']
  ];
  function visible(el) {
    return el && el.getClientRects().length && getComputedStyle(el).visibility === 'visible';
  }
  document.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key) || event.defaultPrevented ||
        event.isComposing || event.keyCode === 229 || event.repeat ||
        event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const target = event.target;
    if (target.isContentEditable || target.closest('select,[role="tablist"],[role="slider"],[role="radiogroup"],[role="menu"],.scan-scroll') ||
        Array.from(document.querySelectorAll('dialog[open], [aria-modal="true"]')).some(visible)) return;
    const right = event.key === 'ArrowRight';
    if (target.matches('input, textarea')) {
      if (!target.matches('input.inline-blank, input.cloze-input, input#practice-answer, .chart-patterns textarea#practice-answer') ||
          target.selectionStart == null || target.selectionStart !== target.selectionEnd) return;
      if (!target.readOnly && target.selectionStart !== (right ? target.value.length : 0)) return;
    }
    const guide = document.querySelector('#prepositions[open]');
    let button;
    if (guide && (guide.contains(target) || (target === document.body && guide.getBoundingClientRect().bottom > innerHeight / 2))) {
      const question = guide.querySelector('.pp-question');
      button = guide.querySelector(visible(question) ? (right ? '[data-pp-forward]' : '[data-pp-back]') : (right ? '#pp-next' : '#pp-prev'));
    } else {
      for (const pair of pairs) {
        button = Array.from(document.querySelectorAll(pair[Number(right)])).find(visible);
        if (button) break;
      }
    }
    if (!visible(button) || button.disabled || button.getAttribute('aria-disabled') === 'true' ||
        /^(finish|see results|new |refresh |submit|end )/i.test(button.textContent.trim())) return;
    event.preventDefault();
    button.click();
  });
})();
