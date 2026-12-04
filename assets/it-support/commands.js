(() => {
  'use strict';

  const data = window.IT_SUPPORT_DATA;
  if (!data || !Array.isArray(data.commands) || !Array.isArray(data.quizzes)) return;
  const byId = new Map(data.commands.map(command => [command.id, command]));
  const questions = data.quizzes.filter(question => question && typeof question.id === 'string'
    && typeof question.question === 'string' && Array.isArray(question.options)
    && question.options.length > 1 && Number.isInteger(question.answer)
    && question.answer >= 0 && question.answer < question.options.length);
  const questionIds = new Set(questions.map(question => question.id));
  const get = id => document.getElementById(id);
  const rows = Array.from(document.querySelectorAll('.command-row'));
  const rowById = new Map(rows.map(row => [row.dataset.id, row]));
  if (!rows.length || !get('command-search') || !get('quiz-form')) return;

  const storageKey = 'englishstudy-it-support-v1';
  const state = { saved: new Set(), mistakes: new Set() };
  let storageAvailable = true;
  let topOnly = false;
  let savedOnly = false;
  let expandAll = false;
  let toastTimer;
  let round = [];
  let answers = new Map();
  let position = 0;
  let printState = null;

  function storageMessage() {
    get('storage-note').textContent = storageAvailable
      ? 'Saved commands and mistakes stay in this browser. They do not sync between devices.'
      : 'Browser storage is unavailable. You can still study, but saved commands and mistakes will last only for this page session.';
  }

  function loadSaved() {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const stored = JSON.parse(raw);
        if (stored && typeof stored === 'object') {
          state.saved = new Set((Array.isArray(stored.saved) ? stored.saved : []).filter(id => byId.has(id)));
          state.mistakes = new Set((Array.isArray(stored.mistakes) ? stored.mistakes : []).filter(id => questionIds.has(id)));
        }
      }
    } catch (_) {
      storageAvailable = false;
    }
    storageMessage();
  }

  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ saved: Array.from(state.saved), mistakes: Array.from(state.mistakes) }));
      storageAvailable = true;
    } catch (_) {
      storageAvailable = false;
    }
    storageMessage();
  }

  function announce(message) {
    clearTimeout(toastTimer);
    get('toast').textContent = message;
    toastTimer = setTimeout(() => { get('toast').textContent = ''; }, 4500);
  }

  function updateSavedControls() {
    get('saved-count').textContent = state.saved.size;
    get('review-count').textContent = state.mistakes.size + ' to review';
    document.querySelectorAll('[data-save]').forEach(button => {
      const id = button.dataset.save;
      const saved = state.saved.has(id);
      button.setAttribute('aria-pressed', String(saved));
      button.textContent = saved ? 'Saved' : 'Save';
      button.setAttribute('aria-label', (saved ? 'Remove saved command: ' : 'Save command: ') + (byId.get(id)?.title || id));
    });
  }

  function applyFilters() {
    const terms = get('command-search').value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const category = get('category-filter').value;
    const shell = get('shell-filter').value;
    let shown = 0;
    rows.forEach(row => {
      const command = byId.get(row.dataset.id);
      const haystack = command
        ? [command.title, command.purpose, command.category, command.shell, command.command,
          command.when, command.interpret, command.note, command.prerequisite, command.admin, command.impact].join(' ').toLowerCase()
        : row.textContent.toLowerCase();
      const matches = (!category || row.dataset.category === category)
        && (!shell || row.dataset.shell === shell)
        && (!topOnly || (command ? command.top === true : row.dataset.top === 'true'))
        && (!savedOnly || state.saved.has(row.dataset.id))
        && terms.every(term => haystack.includes(term));
      row.hidden = !matches;
      if (matches) shown++;
    });
    get('top-filter').setAttribute('aria-pressed', String(topOnly));
    get('saved-filter').setAttribute('aria-pressed', String(savedOnly));
    get('result-count').textContent = shown + ' of ' + rows.length + ' commands shown';
    get('empty-state').hidden = shown !== 0;
  }

  function clearFilters(focusSearch = false) {
    get('command-search').value = '';
    get('category-filter').value = '';
    get('shell-filter').value = '';
    topOnly = false;
    savedOnly = false;
    applyFilters();
    if (focusSearch) get('command-search').focus();
  }

  function openCommand(id, focus = false) {
    const row = rowById.get(id);
    if (!row) return;
    clearFilters();
    const details = row.querySelector('details');
    if (details) details.open = true;
    if (focus) {
      const heading = row.querySelector('h3') || row;
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  }

  async function copyCommand(button) {
    const id = button.dataset.copy;
    const code = get('code-' + id);
    if (!code) return;
    const text = code.textContent;
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (_) { /* Try the selection-based clipboard fallback. */ }
    if (!copied) {
      const temporary = document.createElement('textarea');
      temporary.value = text;
      temporary.setAttribute('readonly', '');
      temporary.style.cssText = 'position:fixed;top:0;left:-9999px;';
      document.body.appendChild(temporary);
      temporary.select();
      try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
      temporary.remove();
      button.focus({ preventScroll: true });
    }
    if (copied) {
      button.textContent = 'Copied';
      announce('Command copied. Check the window, example values and notes before running it.');
      setTimeout(() => { button.textContent = 'Copy'; }, 2000);
    } else {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      announce('Automatic copy is unavailable. The command is selected; use Ctrl+C or Cmd+C.');
    }
  }

  function shuffled(items) {
    const copy = items.slice();
    for (let index = copy.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [copy[index], copy[other]] = [copy[other], copy[index]];
    }
    return copy;
  }

  function startRound(mode) {
    const pool = questions.filter(question => mode !== 'mistakes' || state.mistakes.has(question.id));
    get('quiz-mode').value = mode;
    get('quiz-notice').textContent = '';
    if (!pool.length) {
      get('quiz-notice').textContent = mode === 'mistakes'
        ? 'No mistakes to review yet. Choose All questions to practise the full set.'
        : 'No practice questions are available in this guide yet.';
      return;
    }
    round = get('shuffle-quiz').checked ? shuffled(pool) : pool;
    answers = new Map();
    position = 0;
    get('quiz-summary').hidden = true;
    get('quiz-idle').hidden = true;
    get('quiz-active').hidden = false;
    get('start-quiz').textContent = 'Start a new round';
    renderQuestion(true);
  }

  function renderQuestion(focus = false) {
    const question = round[position];
    if (!question) return;
    const answer = answers.get(question.id);
    get('question-position').textContent = 'Question ' + (position + 1) + ' of ' + round.length;
    const correct = Array.from(answers.values()).filter(item => item.correct).length;
    get('round-score').textContent = correct + ' correct · ' + answers.size + ' checked';
    get('question-text').textContent = question.question;
    get('quiz-options').replaceChildren();
    question.options.forEach((option, index) => {
      const label = document.createElement('label');
      label.className = 'quiz-option';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'command-answer';
      input.value = index;
      input.checked = !!answer && answer.selected === index;
      input.disabled = !!answer;
      const text = document.createElement('code');
      text.textContent = option;
      label.append(input, text);
      if (answer && index === question.answer) {
        label.classList.add('correct');
        const badge = document.createElement('span');
        badge.className = 'answer-label';
        badge.textContent = 'Correct answer';
        label.appendChild(badge);
      } else if (answer && index === answer.selected) {
        label.classList.add('wrong');
        const badge = document.createElement('span');
        badge.className = 'answer-label';
        badge.textContent = 'Your answer';
        label.appendChild(badge);
      }
      get('quiz-options').appendChild(label);
    });
    get('check-answer').disabled = !!answer;
    get('answer-message').classList.toggle('incorrect', !!answer && !answer.correct);
    get('answer-message').textContent = answer ? (answer.correct ? 'Correct.' : 'Added to your review set.') : '';
    get('answer-explanation').hidden = !answer;
    get('explanation-title').textContent = answer?.correct ? 'Why this works' : 'What to remember';
    get('explanation-text').textContent = question.explanation || '';
    const command = byId.get(question.commandId);
    get('question-command').hidden = !command;
    if (command) {
      get('question-command').href = '#cmd-' + command.id;
      get('question-command').textContent = 'Review: ' + command.title + ' →';
    }
    get('previous-question').disabled = position === 0;
    get('next-question').disabled = !answer;
    get('next-question').textContent = position === round.length - 1 ? 'Finish round →' : 'Next →';
    if (focus) {
      get('question-text').focus({ preventScroll: true });
      get('quiz-active').scrollIntoView({ block: 'start' });
    }
  }

  function finishRound() {
    const correct = Array.from(answers.values()).filter(item => item.correct).length;
    get('quiz-active').hidden = true;
    get('quiz-summary').hidden = false;
    get('summary-score').textContent = correct + ' / ' + round.length + ' correct';
    get('summary-detail').textContent = state.mistakes.size
      ? state.mistakes.size + ' question' + (state.mistakes.size === 1 ? ' is' : 's are') + ' saved for review. Start a fresh review round to practise them again.'
      : 'Your review set is clear. Return to the command list or start a fresh round.';
    get('review-mistakes').disabled = state.mistakes.size === 0;
    get('summary-score').setAttribute('tabindex', '-1');
    get('summary-score').focus({ preventScroll: true });
    get('quiz-summary').scrollIntoView({ block: 'nearest' });
  }

  const categories = Array.from(new Set(rows.map(row => row.dataset.category).filter(Boolean))).sort();
  categories.forEach(category => get('category-filter').add(new Option(category, category)));
  loadSaved();
  updateSavedControls();
  applyFilters();

  get('command-search').addEventListener('input', applyFilters);
  get('category-filter').addEventListener('change', applyFilters);
  get('shell-filter').addEventListener('change', applyFilters);
  get('top-filter').addEventListener('click', () => { topOnly = !topOnly; applyFilters(); });
  get('saved-filter').addEventListener('click', () => { savedOnly = !savedOnly; applyFilters(); });
  get('clear-filters').addEventListener('click', () => clearFilters(true));
  get('empty-reset').addEventListener('click', () => clearFilters(true));
  get('learn-first-button').addEventListener('click', () => {
    clearFilters();
    topOnly = true;
    applyFilters();
    get('reference-title').focus({ preventScroll: true });
    get('reference').scrollIntoView({ block: 'start' });
  });
  get('expand-details').addEventListener('click', () => {
    expandAll = !expandAll;
    rows.filter(row => !row.hidden).forEach(row => {
      const details = row.querySelector('details');
      if (details) details.open = expandAll;
    });
    get('expand-details').textContent = expandAll ? 'Collapse details' : 'Expand details';
  });
  get('command-list').addEventListener('click', event => {
    const copy = event.target.closest('[data-copy]');
    if (copy) { copyCommand(copy); return; }
    const save = event.target.closest('[data-save]');
    if (!save) return;
    const id = save.dataset.save;
    if (!byId.has(id)) return;
    if (state.saved.has(id)) state.saved.delete(id);
    else state.saved.add(id);
    persist();
    updateSavedControls();
    applyFilters();
    announce(state.saved.has(id) ? 'Command saved to your collection.' : 'Command removed from your saved collection.');
    if (savedOnly && !state.saved.has(id)) get('saved-filter').focus({ preventScroll: true });
  });
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#cmd-"]');
    if (link) openCommand(link.getAttribute('href').slice(5), true);
  });
  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#cmd-')) openCommand(location.hash.slice(5));
  });
  if (location.hash.startsWith('#cmd-')) openCommand(location.hash.slice(5));

  get('start-quiz').addEventListener('click', () => startRound(get('quiz-mode').value));
  get('restart-quiz').addEventListener('click', () => startRound('all'));
  get('review-mistakes').addEventListener('click', () => startRound('mistakes'));
  get('quiz-form').addEventListener('submit', event => {
    event.preventDefault();
    const question = round[position];
    if (!question || answers.has(question.id)) return;
    const chosen = get('quiz-options').querySelector('input:checked');
    if (!chosen) {
      get('answer-message').classList.add('incorrect');
      get('answer-message').textContent = 'Choose an answer first.';
      get('quiz-options').querySelector('input')?.focus();
      return;
    }
    const selected = Number(chosen.value);
    const correct = selected === question.answer;
    answers.set(question.id, { selected, correct });
    if (correct) state.mistakes.delete(question.id);
    else state.mistakes.add(question.id);
    persist();
    updateSavedControls();
    renderQuestion();
    get('next-question').focus({ preventScroll: true });
  });
  get('previous-question').addEventListener('click', () => {
    if (position > 0) { position--; renderQuestion(true); }
  });
  get('next-question').addEventListener('click', () => {
    if (!round[position] || !answers.has(round[position].id)) return;
    if (position < round.length - 1) { position++; renderQuestion(true); }
    else finishRound();
  });
  get('print-guide').addEventListener('click', () => window.print());
  window.addEventListener('beforeprint', () => {
    if (printState) return;
    printState = Array.from(document.querySelectorAll('.command-details')).map(details => [details, details.open]);
    printState.forEach(([details]) => { details.open = true; });
  });
  window.addEventListener('afterprint', () => {
    if (!printState) return;
    printState.forEach(([details, open]) => { details.open = open; });
    printState = null;
  });
  document.documentElement.classList.add('js');
})();
