(function () {
  'use strict';
  const D = window.SwitchingStudyData;
  const C = window.SwitchingQuizCore;
  const get = id => document.getElementById(id);
  if (!D || !C || !Array.isArray(D.questions) || !D.questions.length) {
    get('boot-error').hidden = false;
    return;
  }
  const key = 'englishstudy-ccna-switching-v1';
  const questions = D.questions;
  const byId = new Map(questions.map(q => [q.id, q]));
  const topics = new Map(D.topics.map(t => [t.id, t]));
  const sources = new Map(D.sources.map(s => [s.id, s]));
  let stored = null;
  let storageOK = true;
  try { stored = localStorage.getItem(key); } catch (_) { storageOK = false; }
  let state = C.restore(stored, questions);
  let queue = [];
  let current = null;

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function storageMessage() {
    get('storage-status').textContent = storageOK
      ? 'Answers and review items save in this browser only. They do not sync across devices.'
      : 'Browser storage is unavailable. You can practise, but this session will not be saved after you leave.';
  }
  function persist() {
    try { localStorage.setItem(key, JSON.stringify(state)); storageOK = true; }
    catch (_) { storageOK = false; }
    storageMessage();
  }
  function summary() {
    const totals = C.summarize(state.records, questions);
    get('stat-completed').textContent = totals.completed + ' / ' + totals.total;
    get('stat-first').textContent = totals.firstCorrect + ' / ' + totals.total;
    get('stat-review').textContent = String(totals.review);
  }
  function questionLabel(q) {
    const number = String(questions.indexOf(q) + 1).padStart(2, '0');
    const record = state.records[q.id];
    const suffix = record.needsReview ? ' · review' : record.solved ? ' · solved' : '';
    return number + ' — ' + q.prompt.slice(0, 82) + (q.prompt.length > 82 ? '…' : '') + suffix;
  }
  function renderSelect() {
    const select = get('question-select');
    select.replaceChildren();
    queue.forEach(q => {
      const option = make('option', '', questionLabel(q));
      option.value = q.id;
      select.append(option);
    });
    if (current) select.value = current.id;
    const index = current ? queue.findIndex(q => q.id === current.id) : -1;
    get('previous').disabled = index <= 0;
    get('next').disabled = index < 0 || index >= queue.length - 1;
    get('view-count').textContent = queue.length + (queue.length === 1 ? ' question' : ' questions');
  }
  function setView(preferred, shuffle) {
    queue = C.filterQuestions(questions, state.records, state.topic, state.scope);
    if (shuffle) {
      for (let i = queue.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [queue[i], queue[j]] = [queue[j], queue[i]];
      }
    }
    get('empty-state').hidden = queue.length > 0;
    get('question-workspace').hidden = queue.length === 0;
    get('empty-message').textContent = state.scope === 'review'
      ? 'No review items match this topic. Wrong or revealed answers will appear here.'
      : 'You have solved every question in this view. Try another topic or practise them again.';
    if (queue.length) {
      current = !shuffle && queue.find(q => q.id === preferred) || queue[0];
      state.lastId = current.id;
      renderQuestion();
    } else {
      current = null;
      renderSelect();
    }
    summary();
    persist();
  }
  function renderExhibit() {
    const area = get('question-exhibit');
    area.replaceChildren();
    area.hidden = !current.exhibit;
    if (!current.exhibit) return;
    const exhibit = current.exhibit;
    if (exhibit.type === 'code') area.append(make('pre', '', exhibit.text));
    else if (exhibit.type === 'table') {
      const wrapper = make('div', 'table-scroll');
      const table = make('table');
      table.append(make('caption', 'sr-only', 'Information for this switching question'));
      const head = make('thead');
      const headerRow = make('tr');
      exhibit.headers.forEach(text => {
        const cell = make('th', '', text);
        cell.setAttribute('scope', 'col');
        headerRow.append(cell);
      });
      head.append(headerRow);
      const body = make('tbody');
      exhibit.rows.forEach(values => {
        const row = make('tr');
        values.forEach(value => row.append(make('td', '', String(value))));
        body.append(row);
      });
      table.append(head, body);
      wrapper.append(table);
      area.append(wrapper);
    }
  }
  function selectedCount() {
    if (!current) return;
    const attempt = state.attempts[current.id];
    get('selection-count').textContent = current.type === 'command'
      ? 'Full commands and selected common abbreviations are accepted.'
      : attempt.answer.length + ' of ' + current.answers.length + ' selected';
  }
  function renderOptions() {
    const attempt = state.attempts[current.id];
    const isCommand = current.type === 'command';
    get('answer-options').hidden = isCommand;
    get('command-answer').hidden = !isCommand;
    const list = get('option-list');
    list.replaceChildren();
    if (isCommand) {
      get('command-input').value = attempt.answer;
      get('command-input').disabled = attempt.locked;
    } else {
      current.options.forEach((option, index) => {
        const selected = attempt.answer.includes(option.id);
        const correct = current.answers.includes(option.id);
        let className = 'choice';
        if (attempt.locked) className += ' locked' + (correct ? ' correct' : selected ? ' incorrect' : '');
        const label = make('label', className);
        const input = make('input');
        input.type = current.type === 'single' ? 'radio' : 'checkbox';
        input.name = 'switching-answer';
        input.value = option.id;
        input.checked = selected;
        input.disabled = attempt.locked;
        input.id = 'choice-' + option.id;
        const letter = make('span', 'choice-letter', String.fromCharCode(65 + index));
        letter.setAttribute('aria-hidden', 'true');
        const text = make('span', 'choice-text', option.text);
        if (attempt.locked && (correct || selected)) {
          text.append(make('span', 'choice-result', correct
            ? selected ? '✓ Your answer is correct' : '✓ Correct answer'
            : '× Your selection'));
        }
        input.addEventListener('change', () => {
          if (state.attempts[current.id].locked) return;
          const answer = state.attempts[current.id].answer;
          state.attempts[current.id].answer = current.type === 'single' ? [option.id]
            : input.checked ? [...answer.filter(id => id !== option.id), option.id]
            : answer.filter(id => id !== option.id);
          get('answer-feedback').hidden = true;
          selectedCount();
          persist();
        });
        label.append(input, letter, text);
        list.append(label);
      });
    }
    selectedCount();
  }
  function feedback(invalidMessage) {
    const area = get('answer-feedback');
    const attempt = state.attempts[current.id];
    area.replaceChildren();
    area.hidden = !attempt.locked && !invalidMessage;
    if (area.hidden) return;
    area.className = 'answer-feedback';
    if (invalidMessage) {
      area.className += ' invalid';
      area.append(make('p', 'feedback-title', invalidMessage), make('p', '', 'This has not been scored.'));
      return;
    }
    const correct = attempt.result === 'correct';
    const revealed = attempt.result === 'revealed';
    if (!correct) area.className += revealed ? ' revealed' : ' wrong';
    area.append(make('p', 'feedback-title', correct ? 'Correct — you applied the rule.'
      : revealed ? 'Answer shown — saved for review.' : 'Not quite — saved for review.'));
    const answers = current.type === 'command' ? [current.accepted[0]]
      : current.options.filter(o => current.answers.includes(o.id)).map(o => o.text);
    area.append(make('p', 'answer-key', 'Answer: ' + answers.join(' + ')));
    area.append(make('p', '', current.explanation));
    area.append(make('p', 'memory-cue', 'Remember: ' + current.memory));
    const links = make('div', 'feedback-sources');
    (current.sourceIds || []).forEach(id => {
      const source = sources.get(id);
      if (!source) return;
      const link = make('a', '', source.title + ' ↗');
      link.href = source.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      links.append(link);
    });
    if (links.children.length) area.append(links);
  }
  function renderQuestion() {
    if (!current) return;
    state.lastId = current.id;
    const attempt = state.attempts[current.id];
    const topic = topics.get(current.topic);
    get('question-topic').textContent = topic ? topic.title : current.topic;
    get('question-kind').textContent = current.type === 'command' ? 'Type a command'
      : current.type === 'multi' ? 'Choose ' + current.answers.length : 'Choose one';
    get('question-number').textContent = String(questions.indexOf(current) + 1).padStart(2, '0') + ' / ' + questions.length;
    get('question-title').textContent = current.prompt;
    get('question-instruction').textContent = current.type === 'command'
      ? 'Enter the verification command. Full spelling is always accepted; selected common abbreviations work too.'
      : current.type === 'multi' ? 'Select exactly ' + current.answers.length + ' answers, then check.'
      : 'Select the best answer, then check.';
    get('study-topic').href = '#topic-' + current.topic;
    get('check-answer').disabled = attempt.locked;
    get('check-answer').textContent = attempt.locked ? 'Answer checked' : 'Check answer';
    get('reveal-answer').disabled = attempt.locked;
    renderExhibit();
    renderOptions();
    renderSelect();
    feedback();
  }
  function recordResult(result) {
    state.records[current.id] = result.record;
    state.attempts[current.id] = result.attempt;
    if (result.feedback.valid) {
      renderQuestion();
      summary();
      persist();
    } else feedback(result.feedback.message);
    get('answer-feedback').setAttribute('tabindex', '-1');
    get('answer-feedback').focus({ preventScroll: true });
  }

  D.topics.forEach(topic => {
    const option = make('option', '', topic.title);
    option.value = topic.id;
    get('topic-filter').append(option);
  });
  get('topic-filter').value = state.topic;
  get('scope-filter').value = state.scope;
  get('answer-form').addEventListener('submit', event => {
    event.preventDefault();
    if (!current) return;
    if (current.type === 'command' && !state.attempts[current.id].locked) state.attempts[current.id].answer = get('command-input').value;
    recordResult(C.check(current, state.records[current.id], state.attempts[current.id]));
  });
  get('command-input').addEventListener('input', () => {
    if (!current || current.type !== 'command' || state.attempts[current.id].locked) return;
    state.attempts[current.id].answer = get('command-input').value;
    get('answer-feedback').hidden = true;
    persist();
  });
  get('reveal-answer').addEventListener('click', () => {
    if (current) recordResult(C.reveal(current, state.records[current.id], state.attempts[current.id]));
  });
  get('retry-question').addEventListener('click', () => {
    if (!current) return;
    state.attempts[current.id] = C.newAttempt(current);
    renderQuestion();
    persist();
    if (current.type === 'command') get('command-input').focus();
  });
  get('question-select').addEventListener('change', event => {
    const found = queue.find(q => q.id === event.target.value);
    if (!found) return;
    current = found;
    renderQuestion();
    persist();
  });
  function move(direction) {
    if (!current) return;
    const index = queue.findIndex(q => q.id === current.id);
    const target = queue[index + direction];
    if (!target) return;
    current = target;
    renderQuestion();
    persist();
  }
  get('previous').addEventListener('click', () => move(-1));
  get('next').addEventListener('click', () => move(1));
  get('topic-filter').addEventListener('change', event => {
    state.topic = event.target.value;
    setView(current && current.id, false);
  });
  get('scope-filter').addEventListener('change', event => {
    state.scope = event.target.value;
    setView(current && current.id, false);
  });
  get('shuffle').addEventListener('click', () => setView(null, true));
  get('show-all').addEventListener('click', () => {
    state.topic = state.scope = 'all';
    get('topic-filter').value = get('scope-filter').value = 'all';
    setView(state.lastId, false);
  });
  document.querySelectorAll('.topic-practice').forEach(button => {
    button.addEventListener('click', () => {
      state.topic = button.getAttribute('data-topic');
      state.scope = 'all';
      get('topic-filter').value = state.topic;
      get('scope-filter').value = 'all';
      setView(null, false);
      get('quiz').scrollIntoView({ behavior: 'auto', block: 'start' });
    });
  });
  get('reset-progress').addEventListener('click', () => get('reset-dialog').showModal());
  get('cancel-reset').addEventListener('click', () => get('reset-dialog').close());
  get('confirm-reset').addEventListener('click', () => {
    state = C.restore(null, questions);
    get('topic-filter').value = get('scope-filter').value = 'all';
    get('reset-dialog').close();
    setView(state.lastId, false);
  });
  get('quiz-workspace').hidden = false;
  setView(state.lastId, false);
})();
