(function () {
  'use strict';
  const STORAGE_KEY = 'englishstudy-chart-patterns-v2';
  const CATEGORIES = [
    ['introductions', 'Introductions — saying what the chart shows'],
    ['overviews', 'Overview — describing the main features'],
    ['proportions', 'Proportions — describing shares'],
    ['comparisons', 'Comparisons — comparing figures'],
    ['increases', 'Increases — describing growth'],
    ['decreases', 'Decreases — describing falls'],
    ['stability', 'Stability and fluctuations'],
    ['extremes', 'Peaks and lowest points'],
    ['numbers', 'Numbers, fractions and differences'],
    ['linking', 'Linking and grouping information'],
    ['degree', 'Degree and speed of change'],
    ['time', 'Time periods and projections'],
    ['measures', 'Data words and measurements'],
    ['causes', 'Causes and effects shown in a chart']
  ];
  const TITLES = Object.fromEntries(CATEGORIES);
  const MODES = { phrase: 'Fill the phrase', sentence: 'Write the sentence' };
  const DEFAULTS = { category: 'overviews', pattern: 'all', mode: 'phrase', size: '10', order: 'inorder' };
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fullSentence = e => e.before + e.answer + e.after;
  const template = p => p.templateBefore + p.key + p.templateAfter;
  const itemKey = (mode, id) => `${mode}:${id}`;
  const splitKey = key => ({ mode: key.split(':')[0], id: key.split(':')[1] });
  const count = v => Number.isInteger(v) && v >= 0 ? Math.min(v, 1000000) : 0;

  function normalize(value) {
    return String(value || '').normalize('NFKC').toLowerCase()
      .replace(/[’‘]/g, "'").replace(/(\d),(?=\d{3}(?:\D|$))/g, '$1')
      .replace(/%/g, ' percent ').replace(/[-‐‑–—]/g, ' ')
      .replace(/\bleveled\b/g, 'levelled')
      .replace(/\b(three|four|five)\s+times\b/g, (_, n) => ({ three: '3', four: '4', five: '5' }[n]) + ' times')
      .replace(/["“”'!?;:()[\]{}]/g, '').replace(/,(?!\d)/g, '')
      .replace(/(?<!\d)\.|\.(?!\d)/g, '').replace(/\s+/g, ' ').trim();
  }
  function matches(example, mode, value) {
    const typed = normalize(value);
    return typed.length > 0 && (typed === normalize(mode === 'phrase' ? example.answer : fullSentence(example)) ||
      (mode === 'phrase' && typed === normalize(fullSentence(example))));
  }
  function flatten(patterns) {
    return patterns.flatMap(p => p.examples.map((e, i) => ({ ...e, patternId: p.id, category: p.category, exampleNumber: i + 1 })));
  }
  function freshState() {
    return { version: 2, settings: { ...DEFAULTS }, filters: { category: 'all', search: '', hideExamples: false }, records: {}, session: null };
  }
  function cleanSettings(value, patterns) {
    value = value && typeof value === 'object' ? value : {};
    const category = value.category === 'all' || Object.hasOwn(TITLES, value.category) ? value.category : 'overviews';
    const available = patterns.filter(p => category === 'all' || p.category === category);
    return { category, pattern: available.some(p => p.id === value.pattern) ? value.pattern : 'all',
      mode: Object.hasOwn(MODES, value.mode) ? value.mode : 'phrase', size: ['5', '10', '25', '50', 'all'].includes(String(value.size)) ? String(value.size) : '10',
      order: value.order === 'random' ? 'random' : 'inorder' };
  }
  function restoreState(raw, patterns) {
    const state = freshState();
    if (!raw || raw.version !== 2) return state;
    const validKeys = new Set(flatten(patterns).flatMap(e => Object.keys(MODES).map(mode => itemKey(mode, e.id))));
    state.settings = cleanSettings(raw.settings, patterns);
    const f = raw.filters || {};
    state.filters = { category: f.category === 'all' || Object.hasOwn(TITLES, f.category) ? f.category : 'all', search: typeof f.search === 'string' ? f.search.slice(0, 200) : '', hideExamples: Boolean(f.hideExamples) };
    for (const [key, r] of Object.entries(raw.records || {})) {
      if (!validKeys.has(key) || !r || typeof r !== 'object') continue;
      const correct = count(r.correct), wrong = count(r.wrong), shown = count(r.shown);
      if (correct || wrong || shown) state.records[key] = { attempts: correct + wrong + shown, correct, wrong, shown, needsReview: Boolean(r.needsReview) };
    }
    const s = raw.session;
    if (!s || !Array.isArray(s.keys) || s.keys.length > validKeys.size) return state;
    const keys = [...new Set(s.keys.filter(key => validKeys.has(key)))];
    if (!keys.length) return state;
    const answers = {};
    for (const key of keys) {
      const a = (s.answers && s.answers[key]) || {};
      answers[key] = { value: typeof a.value === 'string' ? a.value.slice(0, 2000) : '',
        first: ['correct', 'wrong', 'shown'].includes(a.first) ? a.first : null,
        matched: Boolean(a.matched), model: Boolean(a.model), hint: Boolean(a.hint),
        feedback: ['correct', 'retry', 'shown'].includes(a.feedback) ? a.feedback : null };
    }
    state.session = { keys, answers, index: Math.min(count(s.index), keys.length - 1), complete: Boolean(s.complete), label: typeof s.label === 'string' ? s.label.slice(0, 150) : 'Pattern practice' };
    return state;
  }
  function shuffled(values, random = Math.random) {
    const out = values.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  function pool(patterns, settings, scope) {
    const selected = patterns.filter(p => scope ? scope.includes(p.id) :
      (settings.category === 'all' || p.category === settings.category) && (settings.pattern === 'all' || p.id === settings.pattern));
    const keys = [];
    for (let i = 0; i < 10; i++) for (const p of selected) keys.push(itemKey(settings.mode, p.examples[i].id));
    return keys;
  }
  function newSession(keys, settings, label, random = Math.random) {
    let selected = [...new Set(keys)];
    if (settings.order === 'random') selected = shuffled(selected, random);
    if (settings.size !== 'all') selected = selected.slice(0, Number(settings.size));
    if (!selected.length) return null;
    const answers = Object.fromEntries(selected.map(key => [key, { value: '', first: null, matched: false, model: false, hint: false, feedback: null }]));
    return { keys: selected, answers, index: 0, complete: false, label };
  }
  function recordFirst(state, key, result) {
    const answer = state.session && state.session.answers[key];
    if (!answer || answer.first) return false;
    answer.first = result;
    const record = state.records[key] || { attempts: 0, correct: 0, wrong: 0, shown: 0, needsReview: false };
    record.attempts++; record[result]++; record.needsReview = result !== 'correct'; state.records[key] = record;
    return true;
  }
  function checkAnswer(state, key, example) {
    const answer = state.session && state.session.answers[key];
    if (!answer || !answer.value.trim() || answer.matched) return false;
    const correct = matches(example, splitKey(key).mode, answer.value);
    recordFirst(state, key, correct ? 'correct' : 'wrong');
    answer.matched = correct; answer.model = true; answer.feedback = correct ? 'correct' : 'retry';
    return true;
  }
  function showModel(state, key) {
    const answer = state.session && state.session.answers[key];
    if (!answer) return;
    recordFirst(state, key, 'shown'); answer.model = true;
    if (!answer.matched) answer.feedback = 'shown';
  }
  function score(session) {
    const out = { total: session ? session.keys.length : 0, checked: 0, firstTry: 0, matched: 0, review: 0, unanswered: 0 };
    if (session) for (const key of session.keys) {
      const a = session.answers[key];
      if (a.first) out.checked++;
      if (a.first === 'correct') out.firstTry++;
      if (a.matched) out.matched++;
      if (a.first === 'wrong' || a.first === 'shown') out.review++;
    }
    out.unanswered = out.total - out.checked; return out;
  }
  function patternStats(pattern, records) {
    let tried = 0, review = 0;
    for (const e of pattern.examples) {
      const rows = Object.keys(MODES).map(mode => records[itemKey(mode, e.id)]).filter(Boolean);
      if (rows.length) tried++;
      review += rows.filter(r => r.needsReview).length;
    }
    return { tried, review };
  }
  function visiblePatterns(patterns, filters) {
    const query = (filters.search || '').toLocaleLowerCase().trim();
    return patterns.filter(p => (filters.category === 'all' || p.category === filters.category) &&
      (!query || `${p.title} ${template(p)} ${fullSentence(p.examples[0])} ${p.note} ${TITLES[p.category]}`.toLocaleLowerCase().includes(query)));
  }
  function modelHTML(e) { return `${esc(e.before)}<strong class="key-phrase">${esc(e.answer)}</strong>${esc(e.after)}`; }
  function listHTML(patterns, records = {}, hideExamples = false, revealed = new Set()) {
    if (!patterns.length) return '<div class="empty-state"><h2>No matching patterns</h2><p>Try a shorter search or choose all topics.</p></div>';
    return CATEGORIES.map(([category, title], index) => {
      const group = patterns.filter(p => p.category === category);
      if (!group.length) return '';
      return `<section class="pattern-group" id="${category}" aria-labelledby="heading-${category}"><div class="pattern-group-heading"><h2 id="heading-${category}">${index + 1}. ${esc(title)}</h2><button type="button" class="button button-secondary" data-action="practice-category" data-category-id="${category}">Practise this section</button></div><table class="pattern-table"><thead><tr><th scope="col">Sentence pattern</th><th scope="col">Example</th><th scope="col">Practice</th></tr></thead><tbody>${group.map(p => {
        const stats = patternStats(p, records), hide = hideExamples && !revealed.has(p.id);
        return `<tr class="pattern-row" id="pattern-${p.id}"><td class="pattern-cell" data-label="Sentence pattern"><span class="pattern-number">${esc(p.id.slice(1))} · ${esc(p.title)}</span><p>${esc(p.templateBefore)}<strong class="key-phrase">${esc(p.key)}</strong>${esc(p.templateAfter)}</p><p class="pattern-note">${esc(p.note)}</p></td><td class="example-cell" data-label="Example">${hide ? `<button type="button" class="button button-secondary" data-action="show-example" data-pattern-id="${p.id}">Show example</button>` : `<p>${modelHTML(p.examples[0])}</p>`}</td><td class="action-cell" data-label="Practice"><button type="button" class="button button-primary" data-action="practice-pattern" data-pattern-id="${p.id}" aria-label="Practise pattern ${p.id.slice(1)}: ${esc(p.title)}">Practise</button><span class="pattern-progress">${stats.tried}/10 sentences practised${stats.review ? ` · ${stats.review} to review` : ''}</span></td></tr>`;
      }).join('')}</tbody></table></section>`;
    }).join('');
  }
  const core = { STORAGE_KEY, CATEGORIES, MODES, normalize, matches, flatten, freshState, cleanSettings, restoreState, pool, newSession, checkAnswer, showModel, score, patternStats, visiblePatterns, listHTML, fullSentence, template, itemKey, splitKey };
  if (typeof module !== 'undefined' && module.exports) module.exports = core;
  if (typeof document === 'undefined') return;

  const bank = window.CHART_PATTERNS_DATA;
  if (!bank || !Array.isArray(bank.patterns) || !bank.patterns.length ||
      bank.patterns.some(p => !Array.isArray(p.examples) || p.examples.length !== 10 || !Object.hasOwn(TITLES, p.category))) {
    const warning = document.getElementById('storage-notice');
    if (warning) { warning.hidden = false; warning.textContent = 'The practice exercises could not load. You can still read the sentence list. Please refresh to try the exercises.'; }
    return;
  }
  const patterns = bank.patterns, examples = flatten(patterns);
  const exampleMap = new Map(examples.map(e => [e.id, e])), patternMap = new Map(patterns.map(p => [p.id, p]));
  let state = freshState(), notice = '', resetPending = false;
  const revealedExamples = new Set();
  function storageNotice(message) { const el = document.getElementById('storage-notice'); el.textContent = message; el.hidden = !message; }
  try { const saved = localStorage.getItem(STORAGE_KEY); if (saved) state = restoreState(JSON.parse(saved), patterns); }
  catch (_) { storageNotice('Saved progress could not be read. You can still practise during this visit.'); }
  function reviewKeys() { return Object.keys(state.records).filter(key => state.records[key].needsReview); }
  function updateHeader() {
    const tried = patterns.filter(p => patternStats(p, state.records).tried > 0).length;
    document.getElementById('header-progress').textContent = `${tried}/${patterns.length} patterns practised`;
    const el = document.querySelector('[data-view="review"]'); if (el) el.textContent = `Review (${reviewKeys().length})`;
    const resume = document.querySelector('.resume-button');
    if (resume) { resume.hidden = !state.session || state.session.complete; if (state.session) resume.textContent = `Continue saved round (${state.session.index + 1}/${state.session.keys.length})`; }
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); storageNotice(''); }
    catch (_) { storageNotice('Your browser could not save progress. You can keep practising, but this visit may not be restored.'); }
    updateHeader();
  }
  function focus(selector, scroll = false) {
    const el = document.querySelector(selector); if (!el) return;
    el.focus({ preventScroll: true });
    if (scroll) (el.matches('#practice-answer, #question-title') ? el.closest('.quiz-card') || el : el.closest('.pattern-row') || el).scrollIntoView({ block: 'start', behavior: 'auto' });
  }
  function switchView(view, moveFocus = false) {
    if (!['list', 'practice', 'review'].includes(view)) return;
    for (const name of ['list', 'practice', 'review']) document.getElementById(`view-${name}`).hidden = name !== view;
    document.querySelectorAll('[data-view]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.view === view)));
    if (view === 'list') renderList(); if (view === 'practice') renderPractice(); if (view === 'review') renderReview();
    if (moveFocus) { document.getElementById(`view-${view}`).tabIndex = -1; focus(`#view-${view}`, true); }
    updateHeader();
  }
  function renderList() {
    const visible = visiblePatterns(patterns, state.filters);
    document.getElementById('pattern-list').innerHTML = listHTML(visible, state.records, state.filters.hideExamples, revealedExamples);
    document.getElementById('list-count').textContent = `${visible.length} of ${patterns.length} patterns · ${visible.reduce((total, p) => total + p.examples.length, 0)} practice sentences`;
    document.querySelectorAll('[data-category]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.category === state.filters.category)));
    const el = document.querySelector('[data-action="practice-visible"]'); if (el) el.disabled = !visible.length;
  }
  function button(text, action, attrs = '', primary = false) { return `<button type="button" class="button ${primary ? 'button-primary' : 'button-secondary'}" data-action="${action}" ${attrs}>${text}</button>`; }
  function options(pairs, value) { return pairs.map(([id, label]) => `<option value="${esc(id)}"${String(id) === String(value) ? ' selected' : ''}>${esc(label)}</option>`).join(''); }
  function settingsHTML() {
    const s = state.settings, choices = patterns.filter(p => s.category === 'all' || p.category === s.category);
    return `<section class="panel practice-setup" aria-labelledby="practice-heading"><div class="section-heading"><div><p class="eyebrow">Practise the wording in your list</p><h2 id="practice-heading">Choose what to remember</h2></div></div><form id="practice-settings"><div class="practice-controls">
      <label for="practice-category">Section<select id="practice-category" name="category">${options([['all', 'All sections'], ...CATEGORIES.map(([id, title]) => [id, title.split(' — ')[0]])], s.category)}</select></label>
      <label for="practice-pattern">Pattern<select id="practice-pattern" name="pattern">${options([['all', 'All patterns in this section'], ...choices.map(p => [p.id, `${p.id.slice(1)} · ${p.title}`])], s.pattern)}</select></label>
      <label for="practice-mode">Exercise<select id="practice-mode" name="mode">${options(Object.entries(MODES), s.mode)}</select></label>
      <label for="practice-size">Round size<select id="practice-size" name="size">${options([['5', '5 sentences'], ['10', '10 sentences'], ['25', '25 sentences'], ['50', '50 sentences'], ['all', 'All available']], s.size)}</select></label></div>
      <div class="button-row"><button type="submit" class="button button-primary">${state.session ? 'Start a new round' : 'Start practice'}</button><label class="order-toggle"><input type="checkbox" id="practice-shuffle"${s.order === 'random' ? ' checked' : ''}> Shuffle the sentences</label><span class="muted">${pool(patterns, s).length} sentences available</span></div></form>
      <p class="settings-note">Fill the phrase tests the highlighted words. Write the sentence asks you to recall the full model from a cue. Capitals, punctuation and extra spaces do not affect the check.</p>
      ${state.session ? '<p class="settings-note">These choices apply when you start a new round. Your current round stays saved until then.</p>' : ''}${notice ? `<p class="quiz-status" role="status">${esc(notice)}</p>` : ''}</section>`;
  }
  function statsHTML(session) {
    const s = score(session);
    return `<div class="round-stats" aria-label="Round progress"><div class="stat"><span>Checked</span><strong>${s.checked}/${s.total}</strong></div><div class="stat"><span>Matched first try</span><strong>${s.firstTry}</strong></div><div class="stat"><span>Matched after practice</span><strong>${s.matched - s.firstTry}</strong></div><div class="stat"><span>To revisit</span><strong>${s.review}</strong></div></div>`;
  }
  function navigationHTML(position) {
    const s = state.session;
    return `<div class="quiz-navigation" aria-label="${position} sentence navigation">${button('← Previous', 'previous', s.index === 0 ? 'disabled' : '')}<span>${s.index + 1} of ${s.keys.length}</span>${button(s.index === s.keys.length - 1 ? 'See results →' : 'Next →', 'next', '', true)}</div>`;
  }
  function feedbackHTML(example, pattern, answer, mode) {
    if (!answer.feedback) return '';
    const good = answer.feedback === 'correct', title = good ? 'Pattern matched.' : answer.feedback === 'shown' ? 'Here is the model.' : 'Try this pattern again.';
    const message = good ? (answer.first === 'correct' ? 'You recalled the pattern on your first try.' : 'You matched it after practice. It stays in Review for a fresh try later.') : 'Compare your wording with the model, then try typing it again. This exercise checks the listed pattern.';
    return `<section id="answer-feedback" class="feedback ${good ? 'feedback-good' : answer.feedback === 'shown' ? 'feedback-shown' : 'feedback-retry'}" tabindex="-1" aria-live="polite" aria-labelledby="feedback-heading"><h3 id="feedback-heading">${title}</h3><p>${message}</p>${answer.model ? `<p class="model-answer">${modelHTML(example)}</p>${mode === 'phrase' ? `<p><strong>Key phrase:</strong> ${esc(example.answer)}</p>` : ''}<p class="pattern-note">${esc(pattern.note)}</p>` : ''}${!good ? button('Hide model and try again', 'retry-hidden') : ''}</section>`;
  }
  function questionHTML() {
    const s = state.session, key = s.keys[s.index], { mode, id } = splitKey(key);
    const e = exampleMap.get(id), p = patternMap.get(e.patternId), a = s.answers[key];
    const cue = `<div class="cue-box"><strong>${mode === 'phrase' ? 'Context' : 'Your sentence cue'} · ${esc(p.title)}</strong><p>${esc(e.cue)}</p></div>`;
    const task = mode === 'phrase' ? `${cue}<p class="cloze-sentence">${esc(e.before)}<span class="blank" aria-label="missing phrase">${'_'.repeat(Math.max(8, Math.min(28, e.answer.length)))}</span>${esc(e.after)}</p>` : cue;
    return `${statsHTML(s)}<section class="quiz-card" aria-labelledby="question-title"><div class="quiz-meta"><span>${esc(TITLES[p.category].split(' — ')[0])} · Pattern ${p.id.slice(1)}</span><span>${esc(MODES[mode])}</span></div><p class="round-label">${esc(s.label)} · Example ${e.exampleNumber}/10 for this pattern</p>${navigationHTML('Top')}
      <div class="question-jump"><label for="question-jump">Go to sentence<select id="question-jump">${s.keys.map((k, i) => `<option value="${i}"${i === s.index ? ' selected' : ''}>${i + 1}${s.answers[k].first ? s.answers[k].first === 'correct' ? ' · matched' : ' · review' : ''}</option>`).join('')}</select></label></div>
      <h3 class="question-title" id="question-title" tabindex="-1">${mode === 'phrase' ? 'Type the missing key phrase.' : 'Write the sentence from memory.'}</h3>${task}
      <form id="answer-form"><label for="practice-answer">${mode === 'phrase' ? 'Missing phrase' : 'Complete sentence'}</label>${mode === 'phrase' ? `<input class="answer-input" id="practice-answer" name="answer" type="text" value="${esc(a.value)}" placeholder="Type the highlighted wording from the list" autocomplete="off" spellcheck="false" maxlength="2000"${a.matched ? ' readonly' : ''}>` : `<textarea class="answer-input" id="practice-answer" name="answer" rows="3" placeholder="Use the model pattern you studied" autocomplete="off" spellcheck="false" maxlength="2000"${a.matched ? ' readonly' : ''}>${esc(a.value)}</textarea>`}
      <p class="input-note">${mode === 'phrase' ? 'Press Enter to check. Type the missing part, not the underscores.' : 'Press Ctrl + Enter to check. Practise the wording from the sentence list.'} Use ← at the start of your answer or → at the end to change sentences.</p><div class="button-row"><button class="button button-primary" type="submit"${a.matched ? ' disabled' : ''}>Check pattern</button>${button(a.hint ? 'Hide hint' : 'Hint', 'hint', a.matched ? 'disabled' : '')}${button('Show model', 'show-model', a.matched ? 'disabled' : '')}</div><p class="input-message" id="input-message" role="status"></p></form>
      ${a.hint ? `<p class="hint-box"><strong>Hint:</strong> ${esc(e.hint)}</p>` : ''}${feedbackHTML(e, p, a, mode)}${navigationHTML('Bottom')}<div class="button-row secondary-actions">${button('Return to this pattern', 'return-pattern', `data-pattern-id="${p.id}"`)}${button('Finish this round', 'finish')}</div></section>`;
  }
  function resultsHTML() {
    const s = score(state.session);
    return `<section class="result-summary panel" aria-labelledby="results-heading"><p class="eyebrow">Your round</p><h2 id="results-heading" tabindex="-1">${s.firstTry} of ${s.checked} matched on the first try.</h2>${statsHTML(state.session)}<p>${s.review ? `${s.review} exercise${s.review === 1 ? '' : 's'} saved for a fresh try. ` : ''}${s.unanswered ? `${s.unanswered} sentence${s.unanswered === 1 ? ' is' : 's are'} still untried. ` : ''}Typing again after seeing the model helps you practise, while the first-try result stays the same.</p><div class="button-row">${s.review ? button(`Retry these ${s.review} exercises`, 'retry-round', '', true) : ''}${s.unanswered ? button(`Continue untried (${s.unanswered})`, 'continue-round') : ''}${button('Review this round', 'review-round')}${button('Back to the sentence list', 'back-list')}</div></section>`;
  }
  function renderPractice() {
    document.getElementById('quiz-root').innerHTML = settingsHTML() + (state.session ? state.session.complete ? resultsHTML() : questionHTML() : `<section class="empty-state"><h2>Start with a pattern you want to remember.</h2><p>Choose “Practise” beside a sentence in the list, or choose a section above. You will type the key phrase or recall the whole sentence.</p>${button('Open the sentence list', 'back-list')}</section>`);
  }
  function renderReview() {
    const keys = reviewKeys(), grouped = patterns.filter(p => keys.some(key => exampleMap.get(splitKey(key).id).patternId === p.id));
    document.getElementById('review-root').innerHTML = `<section class="panel"><p class="eyebrow">Practise the phrases you missed</p><h2>Your patterns to revisit</h2><p>Unmatched answers and shown models are saved here. Recall the answer correctly on your first check in a fresh round to clear that exercise. Phrase practice and whole-sentence practice are tracked separately.</p><div class="button-row">${button(`Practise my review list (${keys.length})`, 'review-all', keys.length ? '' : 'disabled', true)}<span class="muted">${grouped.length} pattern${grouped.length === 1 ? '' : 's'} · ${keys.length} exercises</span></div></section>${grouped.length ? `<div class="review-list">${grouped.map(p => {
      const selected = keys.filter(key => exampleMap.get(splitKey(key).id).patternId === p.id), phrases = selected.filter(key => splitKey(key).mode === 'phrase').length, sentences = selected.length - phrases;
      return `<article class="review-item"><span class="pattern-number">Pattern ${p.id.slice(1)} · ${esc(p.title)}</span><h3>${esc(p.templateBefore)}<strong class="key-phrase">${esc(p.key)}</strong>${esc(p.templateAfter)}</h3><p>${phrases} phrase exercise${phrases === 1 ? '' : 's'} · ${sentences} whole-sentence exercise${sentences === 1 ? '' : 's'}</p><div class="button-row">${button('Practise this pattern again', 'review-pattern', `data-pattern-id="${p.id}"`, true)}${button('See the example', 'return-pattern', `data-pattern-id="${p.id}"`)}</div></article>`;
    }).join('')}</div>` : '<section class="empty-state"><h3>No exercises to revisit yet.</h3><p>Start with the sentence list. Any phrases you miss or reveal will appear here.</p></section>'}<section class="panel reset-panel"><h3>Practice history</h3><p class="settings-note">Your progress stays in this browser on this device.</p>${resetPending ? `<p>Reset the saved typing practice for this pattern lesson?</p><div class="button-row">${button('Yes, reset this lesson', 'confirm-reset')}${button('Keep my progress', 'cancel-reset')}</div>` : button('Reset this lesson’s progress', 'request-reset')}</section>`;
  }
  function startRound(keys, settings, label) {
    const session = newSession(keys, settings, label);
    if (!session) { notice = 'No exercises match this selection. Choose another pattern.'; switchView('practice', true); return; }
    state.settings = cleanSettings(settings, patterns); state.session = session; notice = ''; save(); switchView('practice'); focus('#practice-answer', true);
  }
  function startFromSettings() {
    const s = state.settings, label = s.pattern !== 'all' ? `Pattern ${s.pattern.slice(1)} · ${patternMap.get(s.pattern).title}` : s.category === 'all' ? 'All core patterns' : TITLES[s.category].split(' — ')[0];
    startRound(pool(patterns, s), s, label);
  }
  function startPattern(id) {
    const p = patternMap.get(id); if (!p) return;
    const s = { ...state.settings, category: p.category, pattern: p.id, size: '10', order: 'inorder' };
    startRound(pool(patterns, s), s, `Pattern ${id.slice(1)} · ${p.title}`);
  }
  function startReview(keys) { startRound(keys, { ...state.settings, size: 'all', order: 'inorder' }, 'Your saved review exercises'); }
  function navigate(index) {
    const s = state.session; if (!s) return;
    if (index >= s.keys.length) { s.complete = true; save(); renderPractice(); focus('#results-heading', true); return; }
    s.index = Math.max(0, index); s.complete = false; save(); renderPractice();
    // Keep both arrows available when browsing saved drafts. Tab moves into the answer to edit it.
    const answer = s.answers[s.keys[s.index]];
    focus(answer.value && !answer.matched ? '#question-title' : '#practice-answer', true);
  }
  function submitAnswer() {
    const s = state.session; if (!s || s.complete) return;
    const key = s.keys[s.index], e = exampleMap.get(splitKey(key).id), a = s.answers[key];
    if (!a.value.trim()) { document.getElementById('input-message').textContent = 'Type your answer first.'; focus('#practice-answer'); return; }
    if (checkAnswer(state, key, e)) { save(); renderPractice(); focus('#answer-feedback', true); }
  }
  document.addEventListener('input', event => {
    const el = event.target;
    if (el.id === 'practice-answer' && state.session) { state.session.answers[state.session.keys[state.session.index]].value = el.value; save(); }
    if (el.id === 'pattern-search') { state.filters.search = el.value.slice(0, 200); save(); renderList(); }
  });
  document.addEventListener('change', event => {
    const el = event.target;
    if (el.id === 'category-filter') { state.filters.category = el.value; save(); renderList(); return; }
    if (el.id === 'hide-examples') { state.filters.hideExamples = el.checked; revealedExamples.clear(); save(); renderList(); return; }
    if (el.id === 'question-jump') { navigate(Number(el.value)); return; }
    if (el.id === 'practice-shuffle') { state.settings.order = el.checked ? 'random' : 'inorder'; save(); return; }
    if (['practice-category', 'practice-pattern', 'practice-mode', 'practice-size'].includes(el.id)) {
      state.settings = cleanSettings({ ...state.settings, [el.name]: el.value, ...(el.name === 'category' ? { pattern: 'all' } : {}) }, patterns);
      notice = ''; save(); renderPractice(); focus(`#${el.id}`);
    }
  });
  document.addEventListener('submit', event => {
    if (event.target.id === 'answer-form') { event.preventDefault(); submitAnswer(); }
    if (event.target.id === 'practice-settings') { event.preventDefault(); startFromSettings(); }
  });
  document.addEventListener('keydown', event => {
    if (event.target.id === 'practice-answer' && event.target.tagName === 'TEXTAREA' && event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); submitAnswer(); }
  });
  document.addEventListener('click', event => {
    const el = event.target.closest('button'); if (!el || el.disabled) return;
    if (el.dataset.view) { switchView(el.dataset.view, true); return; }
    if (el.dataset.category) { state.filters.category = el.dataset.category; state.filters.search = ''; document.getElementById('category-filter').value = state.filters.category; document.getElementById('pattern-search').value = ''; save(); renderList(); return; }
    const action = el.dataset.action, s = state.session, key = s ? s.keys[s.index] : null, answer = key ? s.answers[key] : null;
    if (action === 'practice-pattern') startPattern(el.dataset.patternId);
    else if (action === 'practice-category' || action === 'practice-visible') {
      const selected = action === 'practice-category' ? patterns.filter(p => p.category === el.dataset.categoryId) : visiblePatterns(patterns, state.filters);
      const settings = { ...state.settings, pattern: 'all', category: action === 'practice-category' ? el.dataset.categoryId : state.filters.category, size: '10', order: 'inorder' };
      startRound(pool(patterns, settings, selected.map(p => p.id)), settings, `${selected.length} selected core patterns`);
    } else if (action === 'show-example') { revealedExamples.add(el.dataset.patternId); renderList(); focus(`#pattern-${el.dataset.patternId} [data-action="practice-pattern"]`); }
    else if (action === 'next' && s) navigate(s.index + 1);
    else if (action === 'previous' && s) navigate(s.index - 1);
    else if (action === 'finish' && s) navigate(s.keys.length);
    else if (action === 'hint' && answer && !answer.matched) { answer.hint = !answer.hint; save(); renderPractice(); focus('[data-action="hint"]'); }
    else if (action === 'show-model' && answer) { showModel(state, key); save(); renderPractice(); focus('#answer-feedback', true); }
    else if (action === 'retry-hidden' && answer) { answer.value = ''; answer.model = false; answer.feedback = null; save(); renderPractice(); focus('#practice-answer', true); }
    else if (action === 'review-round' && s) navigate(0);
    else if (action === 'continue-round' && s) navigate(s.keys.findIndex(k => !s.answers[k].first));
    else if (action === 'retry-round' && s) startReview(s.keys.filter(k => ['wrong', 'shown'].includes(s.answers[k].first)));
    else if (action === 'review-all') startReview(reviewKeys());
    else if (action === 'review-pattern') startReview(reviewKeys().filter(k => exampleMap.get(splitKey(k).id).patternId === el.dataset.patternId));
    else if (action === 'back-list') switchView('list', true);
    else if (action === 'return-pattern') {
      const p = patternMap.get(el.dataset.patternId); state.filters.category = p.category; state.filters.search = ''; revealedExamples.add(p.id);
      document.getElementById('category-filter').value = p.category; document.getElementById('pattern-search').value = ''; save(); switchView('list'); focus(`#pattern-${p.id} [data-action="practice-pattern"]`, true);
    } else if (action === 'request-reset') { resetPending = true; renderReview(); focus('[data-action="cancel-reset"]'); }
    else if (action === 'cancel-reset') { resetPending = false; renderReview(); focus('[data-action="request-reset"]'); }
    else if (action === 'confirm-reset') {
      state = freshState(); resetPending = false; revealedExamples.clear();
      document.getElementById('category-filter').value = 'all'; document.getElementById('pattern-search').value = ''; document.getElementById('hide-examples').checked = false;
      save(); renderReview();
    }
  });
  document.getElementById('category-filter').value = state.filters.category;
  document.getElementById('pattern-search').value = state.filters.search;
  document.getElementById('hide-examples').checked = state.filters.hideExamples;
  const resume = document.createElement('button'); resume.type = 'button'; resume.className = 'button button-secondary resume-button'; resume.dataset.view = 'practice';
  resume.hidden = true; document.querySelector('#view-list .list-actions')?.append(resume);
  renderList(); updateHeader();
}());
