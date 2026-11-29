(function () {
  'use strict';

  const STORAGE_KEY = 'englishstudy-chart-sentences-v1';
  const TOPICS = [
    ['introductions', 'Introductions'], ['overviews', 'Overviews'],
    ['proportions', 'Proportions'], ['comparisons', 'Comparisons'],
    ['trends', 'Rises and falls'], ['stability', 'Stability, peaks and lows'],
    ['prepositions', 'Prepositions'], ['grammar', 'Grammar'],
    ['precision', 'Precise numbers'], ['editing', 'Correct the sentence']
  ];
  const LABELS = Object.fromEntries(TOPICS);
  const SOURCES = { all: 'All questions', unseen: 'Not tried yet', mistakes: 'Saved mistakes' };
  const DEFAULT_SETTINGS = { topic: 'all', source: 'all', size: '10', order: 'random' };
  const RESULTS = ['correct', 'wrong', 'revealed'];
  const clone = value => JSON.parse(JSON.stringify(value));
  const integer = value => Number.isInteger(value) && value >= 0 ? Math.min(value, 1000000) : 0;

  function shuffled(values, random = Math.random) {
    const result = values.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function cleanSettings(value = {}) {
    if (!value || typeof value !== 'object') value = {};
    return {
      topic: value.topic === 'all' || LABELS[value.topic] ? value.topic : 'all',
      source: SOURCES[value.source] ? value.source : 'all',
      size: ['10', '25', '50', '100', 'all'].includes(String(value.size)) ? String(value.size) : '10',
      order: value.order === 'numbered' ? 'numbered' : 'random'
    };
  }

  function freshState() {
    return { version: 1, settings: { ...DEFAULT_SETTINGS }, records: {}, session: null };
  }

  function restoreState(raw, questions) {
    const state = freshState();
    if (!raw || raw.version !== 1) return state;
    const byId = new Map(questions.map(q => [q.id, q]));
    state.settings = cleanSettings(raw.settings);
    for (const q of questions) {
      const r = raw.records && raw.records[q.id];
      if (!r || typeof r !== 'object') continue;
      const correct = integer(r.correct), wrong = integer(r.wrong), revealed = integer(r.revealed);
      if (!correct && !wrong && !revealed) continue;
      state.records[q.id] = {
        attempts: correct + wrong + revealed, correct, wrong, revealed,
        needsReview: Boolean(r.needsReview),
        lastResult: RESULTS.includes(r.lastResult) ? r.lastResult : 'wrong',
        lastChoice: Number.isInteger(r.lastChoice) && r.lastChoice >= 0 && r.lastChoice < 4 ? r.lastChoice : null
      };
    }
    const s = raw.session;
    if (!s || !Array.isArray(s.ids) || !s.ids.length || s.ids.length > questions.length) return state;
    const ids = [...new Set(s.ids.filter(id => typeof id === 'string' && byId.has(id)))];
    if (!ids.length) return state;
    const answers = {}, orders = {};
    for (const id of ids) {
      const a = (s.answers && s.answers[id]) || {};
      const choice = Number.isInteger(a.choice) && a.choice >= 0 && a.choice < 4 ? a.choice : null;
      let result = RESULTS.includes(a.result) ? a.result : null;
      if (result && result !== 'revealed') result = choice === null ? null : (choice === byId.get(id).correct ? 'correct' : 'wrong');
      answers[id] = { choice, result, hint: Boolean(a.hint), tableOpen: Boolean(a.tableOpen) };
      const order = s.orders && s.orders[id];
      orders[id] = Array.isArray(order) && order.length === 4 && [0, 1, 2, 3].every(i => order.includes(i)) ? order.slice() : [0, 1, 2, 3];
    }
    state.session = {
      ids, answers, orders, index: Math.min(integer(s.index), ids.length - 1),
      settings: cleanSettings(s.settings), complete: Boolean(s.complete)
    };
    return state;
  }

  function questionPool(questions, state, settings) {
    return questions.filter(q => {
      if (settings.topic !== 'all' && q.topic !== settings.topic) return false;
      const r = state.records[q.id];
      return settings.source === 'unseen' ? !r : settings.source === 'mistakes' ? Boolean(r && r.needsReview) : true;
    });
  }

  function newSession(questions, state, settings, explicitIds, random = Math.random) {
    const selected = explicitIds
      ? questions.filter(q => explicitIds.includes(q.id))
      : questionPool(questions, state, settings);
    let ids = selected.map(q => q.id);
    if (settings.order === 'random') ids = shuffled(ids, random);
    if (!explicitIds && settings.size !== 'all') ids = ids.slice(0, Number(settings.size));
    if (!ids.length) return null;
    const answers = {}, orders = {};
    for (const id of ids) {
      answers[id] = { choice: null, result: null, hint: false, tableOpen: false };
      orders[id] = shuffled([0, 1, 2, 3], random);
    }
    return { ids, answers, orders, index: 0, settings: clone(settings), complete: false };
  }

  function gradeAnswer(state, question, reveal = false) {
    const answer = state.session && state.session.answers[question.id];
    if (!answer || answer.result || (!reveal && answer.choice === null)) return false;
    const result = reveal ? 'revealed' : answer.choice === question.correct ? 'correct' : 'wrong';
    answer.result = result;
    const record = state.records[question.id] || { attempts: 0, correct: 0, wrong: 0, revealed: 0 };
    record.attempts++;
    record[result]++;
    record.lastResult = result;
    record.lastChoice = answer.choice;
    record.needsReview = result !== 'correct';
    state.records[question.id] = record;
    return true;
  }

  function sessionScore(session) {
    const score = { correct: 0, wrong: 0, revealed: 0, answered: 0, total: session ? session.ids.length : 0, unanswered: 0, percent: null };
    if (session) for (const id of session.ids) {
      const result = session.answers[id].result;
      if (result) { score[result]++; score.answered++; }
    }
    score.unanswered = score.total - score.answered;
    if (score.answered) score.percent = Math.round(100 * score.correct / score.answered);
    return score;
  }

  function progressStats(questions, state) {
    const result = { total: questions.length, tried: 0, correct: 0, mistakes: 0, attempts: 0 };
    for (const q of questions) {
      const r = state.records[q.id];
      if (!r) continue;
      result.tried++;
      result.attempts += r.attempts;
      if (r.needsReview) result.mistakes++;
      else if (r.lastResult === 'correct') result.correct++;
    }
    return result;
  }

  const core = { TOPICS, STORAGE_KEY, freshState, restoreState, cleanSettings, questionPool, newSession, gradeAnswer, sessionScore, progressStats, shuffled };
  if (typeof module !== 'undefined' && module.exports) module.exports = core;
  if (typeof document === 'undefined') return;

  const bank = window.CHART_SENTENCES_DATA;
  const quizRoot = document.getElementById('quiz-root');
  if (!bank || !Array.isArray(bank.questions) || bank.questions.length !== 500) {
    if (quizRoot) quizRoot.innerHTML = '<div class="empty-state"><h2>The questions could not be loaded</h2><p>Please refresh this page. If you downloaded it, keep the assets folder beside the HTML file.</p></div>';
    const warning = document.getElementById('storage-notice');
    if (warning) { warning.hidden = false; warning.textContent = 'The quiz questions could not be loaded. Please refresh the page. You can still read the guide below.'; }
    document.querySelectorAll('[data-open-quiz]').forEach(button => { button.disabled = true; });
    return;
  }
  const questions = bank.questions;
  const byId = new Map(questions.map((q, index) => [q.id, { ...q, number: index + 1 }]));
  let state = freshState();
  let view = 'guide';
  let reviewLimit = 20;
  let resetPending = false;
  let notice = '';
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const number = value => new Intl.NumberFormat('en', { maximumFractionDigits: 2 }).format(value);

  function storageNotice(message) {
    const el = document.getElementById('storage-notice');
    if (!el) return;
    el.textContent = message;
    el.hidden = !message;
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) state = restoreState(JSON.parse(saved), questions);
  } catch (_) {
    storageNotice('Saved progress could not be read. You can still practise during this visit.');
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      storageNotice('');
    } catch (_) {
      storageNotice('Your browser could not save progress. You can continue, but this visit may not be restored after you leave.');
    }
    updateHeader();
  }

  function updateHeader() {
    const p = progressStats(questions, state);
    const el = document.getElementById('header-progress');
    if (el) el.textContent = `${p.tried} / 500 practised`;
    document.querySelectorAll('[data-view="mistakes"]').forEach(button => {
      button.textContent = `Mistakes (${p.mistakes})`;
    });
  }

  function focusElement(selector, scroll = false) {
    const element = document.querySelector(selector);
    if (!element) return;
    element.focus({ preventScroll: true });
    if (scroll) {
      const target = selector === '#question-title' ? element.closest('.quiz-card') || element : element;
      target.scrollIntoView({ block: 'start', behavior: 'auto' });
    }
  }

  function switchView(next, focus = false) {
    if (!['guide', 'practice', 'mistakes', 'progress'].includes(next)) return;
    view = next;
    for (const name of ['guide', 'practice', 'mistakes', 'progress']) {
      document.getElementById(`view-${name}`).hidden = name !== next;
    }
    document.querySelectorAll('[data-view]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === next)));
    if (next === 'practice') renderPractice();
    if (next === 'mistakes') renderMistakes();
    if (next === 'progress') renderProgress();
    if (focus) {
      const panel = document.getElementById(`view-${next}`);
      panel.setAttribute('tabindex', '-1');
      panel.focus({ preventScroll: true });
      panel.scrollIntoView({ block: 'start', behavior: 'auto' });
    }
    updateHeader();
  }

  function button(text, action, extra = '', classes = 'button button-secondary') {
    return `<button type="button" class="${classes}" data-action="${action}" ${extra}>${text}</button>`;
  }

  function selectOptions(pairs, selected) {
    return pairs.map(([value, label]) => `<option value="${esc(value)}"${String(selected) === String(value) ? ' selected' : ''}>${esc(label)}</option>`).join('');
  }

  function statsMarkup(score) {
    return `<div class="stat-grid" aria-label="Current round results">
      <div class="stat"><span>Checked</span><strong>${score.answered} / ${score.total}</strong></div>
      <div class="stat"><span>Correct first try</span><strong>${score.correct}</strong></div>
      <div class="stat"><span>Incorrect</span><strong>${score.wrong}</strong></div>
      <div class="stat"><span>Answers shown</span><strong>${score.revealed}</strong></div>
      <div class="stat"><span>First-try score</span><strong>${score.percent === null ? '—' : `${score.percent}%`}</strong></div>
    </div>`;
  }

  function settingsMarkup() {
    const settings = state.settings;
    const available = questionPool(questions, state, settings).length;
    return `<section class="panel" aria-labelledby="practice-heading">
      <div class="section-heading"><div><p class="eyebrow">Make it a small habit</p><h2 id="practice-heading">Your practice round</h2></div><span class="muted">500 questions · 10 topics</span></div>
      <form id="quiz-settings">
        <div class="quiz-controls">
          <label for="quiz-topic">Topic<select id="quiz-topic" name="topic">${selectOptions([['all', 'All topics'], ...TOPICS.map(([id, title]) => [id, `${title} · 50`])], settings.topic)}</select></label>
          <label for="quiz-source">Practise<select id="quiz-source" name="source">${selectOptions(Object.entries(SOURCES), settings.source)}</select></label>
          <label for="quiz-size">Round size<select id="quiz-size" name="size">${selectOptions([['10', '10 questions'], ['25', '25 questions'], ['50', '50 questions'], ['100', '100 questions'], ['all', 'All available']], settings.size)}</select></label>
          <label for="quiz-order">Question order<select id="quiz-order" name="order">${selectOptions([['random', 'Random'], ['numbered', 'In order']], settings.order)}</select></label>
        </div>
        <div class="button-row"><button class="button button-primary" type="submit"${available ? '' : ' disabled'}>${state.session ? 'Start a new round' : 'Start quiz'}</button><span class="muted">${available} question${available === 1 ? '' : 's'} available</span></div>
      </form>
      <p class="settings-note">Your round and progress save in this browser. Starting another round keeps your learning history. A shown answer counts as checked, but does not earn a correct answer.</p>
      ${available ? '' : `<p class="quiz-status" role="status">${settings.source === 'mistakes' ? 'No saved mistakes match these filters. Try all questions or another topic.' : 'No untried questions match these filters. Try all questions or another topic.'}</p>`}
      ${notice ? `<p class="quiz-status" role="status">${esc(notice)}</p>` : ''}
    </section>`;
  }

  function navigationMarkup(session, position) {
    return `<div class="quiz-navigation" aria-label="${position} question navigation">
      ${button('← Previous', 'previous', session.index === 0 ? 'disabled' : '')}
      <span class="muted">${session.index + 1} of ${session.ids.length}</span>
      ${button(session.index === session.ids.length - 1 ? 'See results →' : 'Next →', 'next', '', 'button button-primary')}
    </div>`;
  }

  function visualMarkup(question, tableOpen = false) {
    const visual = question.visual;
    if (!visual || !Array.isArray(visual.points) || visual.points.length < (visual.type === 'bar' ? 1 : 2)) return '';
    const points = visual.points;
    const width = 560;
    const max = Math.max(1, ...points.map(p => p.value));
    const min = Math.min(0, ...points.map(p => p.value));
    const span = max - min;
    let height, marks;
    if (visual.type === 'bar') {
      height = points.length * 42 + 48;
      marks = points.map((p, index) => {
        const y = 18 + index * 42;
        const label = p.label.length > 22 ? `${p.label.slice(0, 20)}…` : p.label;
        const barWidth = Math.max(0, (p.value / max) * 290);
        return `<text x="4" y="${y + 17}" fill="currentColor" font-size="13">${esc(label)}</text><rect x="174" y="${y}" width="${barWidth}" height="24" rx="3" fill="#27675b"/><text x="${182 + barWidth}" y="${y + 17}" fill="currentColor" font-size="13" font-weight="600">${esc(number(p.value))}</text>`;
      }).join('');
    } else {
      height = 260;
      const coords = points.map((p, i) => [52 + i * 450 / (points.length - 1), 205 - (p.value - min) / span * 155]);
      marks = `<path d="M52 36V205H510" fill="none" stroke="#88998f" stroke-width="1.5"/><text x="40" y="209" text-anchor="end" font-size="12" fill="currentColor">${esc(number(min))}</text><text x="40" y="54" text-anchor="end" font-size="12" fill="currentColor">${esc(number(max))}</text><polyline points="${coords.map(p => p.join(',')).join(' ')}" fill="none" stroke="#27675b" stroke-width="3"/>`;
      marks += coords.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4" fill="#27675b"/><text x="${x}" y="${y - 11}" text-anchor="middle" font-size="12" fill="currentColor">${esc(number(points[i].value))}</text><text x="${x}" y="229" text-anchor="middle" font-size="12" fill="currentColor">${esc(points[i].label.length > 13 ? `${points[i].label.slice(0, 11)}…` : points[i].label)}</text>`).join('');
    }
    return `<figure class="data-visual"><figcaption>${esc(visual.title)} <span class="muted">(${esc(visual.unit)})</span></figcaption>
      <svg viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="chart-title-${question.id} chart-desc-${question.id}"><title id="chart-title-${question.id}">${esc(visual.title)}</title><desc id="chart-desc-${question.id}">${esc(points.map(p => `${p.label}: ${number(p.value)} ${visual.unit}`).join('; '))}</desc>${marks}</svg>
      <details data-chart-table="${esc(question.id)}"${tableOpen ? ' open' : ''}><summary>Read the chart as a table</summary><div class="data-table-wrap" tabindex="0" role="region" aria-label="${esc(visual.title)} data"><table class="data-table"><caption>${esc(visual.title)}</caption><thead><tr><th scope="col">Category / time</th><th scope="col">${esc(visual.unit)}</th></tr></thead><tbody>${points.map(p => `<tr><th scope="row">${esc(p.label)}</th><td>${esc(number(p.value))}</td></tr>`).join('')}</tbody></table></div></details>
    </figure>`;
  }

  function renderQuestion() {
    const session = state.session;
    const q = byId.get(session.ids[session.index]);
    const answer = session.answers[q.id];
    const order = session.orders[q.id];
    const score = sessionScore(session);
    const options = order.map((optionIndex, position) => {
      const selected = answer.choice === optionIndex;
      const correct = Boolean(answer.result) && optionIndex === q.correct;
      const wrong = Boolean(answer.result) && selected && optionIndex !== q.correct;
      return `<li><button type="button" class="answer-option${selected ? ' is-selected' : ''}${correct ? ' is-correct' : ''}${wrong ? ' is-wrong' : ''}" data-action="choose" data-choice="${optionIndex}" aria-pressed="${selected}"${answer.result ? ' disabled' : ''}>
        <span class="letter" aria-hidden="true">${String.fromCharCode(65 + position)}</span><span class="answer-text">${esc(q.options[optionIndex])}${correct ? ' <strong>✓ Correct answer</strong>' : wrong ? ' <strong>✕ Your answer</strong>' : ''}</span>
      </button></li>`;
    }).join('');
    const feedback = answer.result ? `<section id="answer-feedback" class="feedback ${answer.result === 'correct' ? 'feedback-good' : answer.result === 'wrong' ? 'feedback-wrong' : 'feedback-revealed'}" tabindex="-1" aria-live="polite" aria-labelledby="feedback-heading">
      <h3 id="feedback-heading">${answer.result === 'correct' ? 'Correct — well done.' : answer.result === 'wrong' ? 'Not quite. Let’s look at why.' : 'Answer shown'}</h3>
      <p><strong>${esc(q.options[q.correct])}</strong></p><p>${esc(q.explanation)}</p><p class="muted">${esc(q.focus)} · ${answer.result === 'correct' ? 'This question is clear from your mistake list.' : 'Saved to your mistakes. Answer it correctly in another round to clear it.'}</p>
    </section>` : '';
    return `${statsMarkup(score)}
      <section class="quiz-card" aria-labelledby="question-title">
        <div class="quiz-meta"><span class="eyebrow">${esc(LABELS[q.topic])}</span><span class="muted">Bank question ${q.number} / 500</span></div>
        <label class="quiz-progress">Round progress<progress value="${score.answered}" max="${score.total}">${score.answered} of ${score.total} checked</progress></label>
        ${navigationMarkup(session, 'Top')}
        <div class="quiz-controls question-jump"><label for="question-jump">Go to question<select id="question-jump">${session.ids.map((id, index) => `<option value="${index}"${index === session.index ? ' selected' : ''}>${index + 1}${session.answers[id].result ? ` · ${session.answers[id].result === 'correct' ? 'correct' : session.answers[id].result === 'wrong' ? 'review' : 'shown'}` : ''}</option>`).join('')}</select></label></div>
        <p class="context-box">${esc(q.context)}</p>${visualMarkup(q, answer.tableOpen)}
        <h3 class="question-title" id="question-title" tabindex="-1">${esc(q.prompt)}</h3>
        <p class="muted">Choose one answer.</p><ol class="option-list" aria-label="Answer options">${options}</ol>
        <div class="button-row">
          ${button('Check answer', 'check', answer.result || answer.choice === null ? 'disabled' : '', 'button button-primary')}
          ${button(answer.hint ? 'Hide hint' : 'Show hint', 'hint', answer.result ? 'disabled' : '')}
          ${button('Show answer', 'reveal', answer.result ? 'disabled' : '')}
        </div>
        ${answer.hint ? `<p class="hint-box" role="status"><strong>Hint:</strong> ${esc(q.hint)}</p>` : ''}
        ${feedback}
        ${navigationMarkup(session, 'Bottom')}
        <p class="settings-note">You can move past an unanswered question and return to it. Checked answers stay locked for this round, so the first-try score stays accurate.</p>
        ${button('Finish this round', 'finish')}
      </section>`;
  }

  function renderResults() {
    const session = state.session;
    const score = sessionScore(session);
    const retry = session.ids.filter(id => ['wrong', 'revealed'].includes(session.answers[id].result));
    return `<section class="panel result-summary" aria-labelledby="results-heading">
      <p class="eyebrow">Round complete</p><h2 id="results-heading" tabindex="-1">${score.correct} correct out of ${score.answered} checked</h2>
      ${statsMarkup(score)}
      <p>${score.unanswered ? `${score.unanswered} question${score.unanswered === 1 ? ' was' : 's were'} left unanswered. ` : ''}The score uses checked questions, including shown answers. It is a practice score, not an IELTS band score.</p>
      <div class="button-row">
        ${retry.length ? button(`Retry this round’s mistakes (${retry.length})`, 'retry-round', '', 'button button-primary') : ''}
        ${score.unanswered ? button(`Continue unanswered (${score.unanswered})`, 'continue-unanswered') : ''}
        ${button('Review this round', 'review-round')}
        ${button('Start another round', 'start', '', retry.length ? 'button button-secondary' : 'button button-primary')}
      </div>
      ${retry.length ? `<p class="settings-note">Your next attempt gets a fresh score. Previous answers remain in your learning history.</p>` : '<p class="settings-note">Try a different topic or choose “Not tried yet” to keep expanding your practice.</p>'}
    </section>`;
  }

  function renderPractice() {
    quizRoot.innerHTML = settingsMarkup() + (state.session ? (state.session.complete ? renderResults() : renderQuestion()) : `<section class="empty-state"><h2>One pattern at a time.</h2><p>Choose your topic and start a round. Every question has a hint and an explanation. Wrong and shown answers are saved for later practice.</p><p class="muted">The questions use practice data, including your land-degradation example. They are original exercises, not official exam questions.</p></section>`);
  }

  function renderMistakes() {
    const missed = questions.filter(q => state.records[q.id] && state.records[q.id].needsReview);
    document.getElementById('mistakes-root').innerHTML = `<section class="panel"><p class="eyebrow">A little more practice</p><h2>Learn from your mistakes</h2><p>Wrong and shown answers stay here until you answer them correctly in a new round. Open a card to read the explanation, or start a quiz to try again.</p>
      <div class="button-row">${button(`Practise saved mistakes (${missed.length})`, 'practice-mistakes', missed.length ? '' : 'disabled', 'button button-primary')}<span class="muted">${missed.length} of 500 questions to review</span></div>
    </section>${missed.length ? `<div class="review-list">${missed.slice(0, reviewLimit).map(q => {
      const r = state.records[q.id];
      return `<article class="review-item"><span class="eyebrow">${esc(LABELS[q.topic])}</span><h3>${esc(q.prompt)}</h3><p class="muted">${esc(q.context)}</p><details><summary>Read your answer and the explanation</summary>
        <p><strong>Last result:</strong> ${r.lastResult === 'revealed' ? 'Answer shown' : r.lastChoice === null ? 'Incorrect' : esc(q.options[r.lastChoice])}</p>
        <p><strong>Correct answer:</strong> ${esc(q.options[q.correct])}</p><p>${esc(q.explanation)}</p></details>
        ${button('Practise this question', 'practice-one', `data-id="${esc(q.id)}"`)}
      </article>`;
    }).join('')}</div>${missed.length > reviewLimit ? button(`Show more (${missed.length - reviewLimit} remaining)`, 'more-mistakes') : ''}` : '<section class="empty-state"><h3>No saved mistakes yet</h3><p>Questions you answer incorrectly or reveal will appear here automatically.</p></section>'}`;
  }

  function renderProgress() {
    const p = progressStats(questions, state);
    document.getElementById('progress-root').innerHTML = `<section class="panel"><p class="eyebrow">Your learning history</p><h2>Small rounds add up</h2>
      <div class="stat-grid"><div class="stat"><span>Questions practised</span><strong>${p.tried} / 500</strong></div><div class="stat"><span>Correct last time</span><strong>${p.correct}</strong></div><div class="stat"><span>To review</span><strong>${p.mistakes}</strong></div><div class="stat"><span>Total attempts</span><strong>${p.attempts}</strong></div></div>
      <p class="settings-note">Each checked or shown answer is an attempt. “Correct last time” means your latest attempt was correct. Progress stays in this browser and does not sync between devices.</p>
    </section><div class="topic-progress">${TOPICS.map(([topic, title]) => {
      const stats = progressStats(questions.filter(q => q.topic === topic), state);
      return `<article class="panel"><h3>${esc(title)}</h3><p>${stats.tried} / 50 practised · ${stats.correct} correct last time · ${stats.mistakes} to review</p><label class="progress-track"><span class="muted">Questions practised</span><progress value="${stats.tried}" max="50">${stats.tried} of 50</progress></label>${button('Practise this topic', 'practice-topic', `data-topic="${topic}"`)}</article>`;
    }).join('')}</div><section class="panel"><h3>Start fresh</h3><p class="muted">Reset this chart-sentence lesson’s rounds, history and saved mistakes.</p>${resetPending ? `<div class="feedback feedback-wrong"><p>Delete all saved progress for these 500 chart questions?</p><div class="button-row">${button('Yes, reset chart progress', 'confirm-reset', '', 'button button-danger')}${button('Keep my progress', 'cancel-reset')}</div></div>` : button('Reset chart progress', 'request-reset', '', 'button button-danger')}</section>`;
  }

  function start(settings = state.settings, explicitIds) {
    const session = newSession(questions, state, settings, explicitIds);
    if (!session) {
      notice = 'There are no questions for these filters. Choose another topic or question source.';
      switchView('practice', true);
      return;
    }
    state.settings = cleanSettings(settings);
    state.session = session;
    notice = '';
    save();
    switchView('practice');
    focusElement('#question-title', true);
  }

  function navigate(index) {
    const session = state.session;
    if (!session) return;
    if (index >= session.ids.length) {
      session.complete = true;
      save(); renderPractice(); focusElement('#results-heading', true);
      return;
    }
    session.index = Math.max(0, index);
    session.complete = false;
    save(); renderPractice(); focusElement('#question-title', true);
  }

  document.addEventListener('submit', event => {
    if (event.target.id !== 'quiz-settings') return;
    event.preventDefault();
    start();
  });

  document.addEventListener('change', event => {
    const el = event.target;
    if (el.id === 'question-jump') { navigate(Number(el.value)); return; }
    if (!['quiz-topic', 'quiz-source', 'quiz-size', 'quiz-order'].includes(el.id)) return;
    state.settings = cleanSettings({ ...state.settings, [el.name]: el.value });
    notice = ''; save(); renderPractice(); focusElement(`#${el.id}`);
  });

  document.addEventListener('toggle', event => {
    const id = event.target.dataset && event.target.dataset.chartTable;
    if (!id || !state.session || !state.session.answers[id]) return;
    state.session.answers[id].tableOpen = event.target.open;
    save();
  }, true);

  document.addEventListener('click', event => {
    const el = event.target.closest('button');
    if (!el || el.disabled) return;
    if (el.dataset.view) { switchView(el.dataset.view, true); return; }
    if (el.dataset.openQuiz) {
      start({ ...state.settings, topic: el.dataset.openQuiz, source: 'all', size: '10' });
      return;
    }
    const action = el.dataset.action;
    if (!action) return;
    const session = state.session;
    const q = session ? byId.get(session.ids[session.index]) : null;
    const answer = q ? session.answers[q.id] : null;
    if (action === 'choose' && answer && !answer.result) {
      answer.choice = Number(el.dataset.choice); save(); renderPractice();
      focusElement(`[data-action="choose"][data-choice="${answer.choice}"]`);
    } else if ((action === 'check' || action === 'reveal') && q) {
      if (gradeAnswer(state, q, action === 'reveal')) {
        save(); renderPractice(); focusElement('#answer-feedback', true);
      }
    } else if (action === 'hint' && answer && !answer.result) {
      answer.hint = !answer.hint; save(); renderPractice(); focusElement('[data-action="hint"]');
    } else if (action === 'next' && session) navigate(session.index + 1);
    else if (action === 'previous' && session) navigate(session.index - 1);
    else if (action === 'finish' && session) navigate(session.ids.length);
    else if (action === 'start') start();
    else if (action === 'retry-round' && session) start({ ...session.settings, source: 'mistakes' }, session.ids.filter(id => ['wrong', 'revealed'].includes(session.answers[id].result)));
    else if (action === 'continue-unanswered' && session) navigate(session.ids.findIndex(id => !session.answers[id].result));
    else if (action === 'review-round' && session) navigate(0);
    else if (action === 'practice-mistakes') start({ ...state.settings, source: 'mistakes', topic: 'all' });
    else if (action === 'practice-one') start({ ...state.settings, source: 'mistakes', topic: 'all' }, [el.dataset.id]);
    else if (action === 'practice-topic') start({ ...state.settings, source: 'all', topic: el.dataset.topic, size: '10' });
    else if (action === 'more-mistakes') { reviewLimit += 20; renderMistakes(); }
    else if (action === 'request-reset') { resetPending = true; renderProgress(); focusElement('[data-action="cancel-reset"]'); }
    else if (action === 'cancel-reset') { resetPending = false; renderProgress(); focusElement('[data-action="request-reset"]'); }
    else if (action === 'confirm-reset') {
      state = freshState(); resetPending = false; reviewLimit = 20; save(); renderProgress();
      focusElement('[data-action="request-reset"]');
    }
  });

  renderPractice();
  updateHeader();
  if (state.session && !state.session.complete) {
    notice = 'Your saved round has been restored. Continue from where you left off.';
    switchView('practice');
  }
}());
