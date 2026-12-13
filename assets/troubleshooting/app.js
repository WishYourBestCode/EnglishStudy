/* EnglishStudy: symptom recognition and short recall practice. No network requests. */
(() => {
  'use strict';

  const KEY = 'englishstudy-it-memory-v1';
  const SCHEMA = 'englishstudy-it-memory';
  const $ = id => document.getElementById(id);
  const data = window.IT_MEMORY_DATA;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const plainObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const blankProgress = () => ({schema:SCHEMA, version:1, answers:{}});

  if (!data || !Array.isArray(data.cases) || !Array.isArray(data.questions) || !Array.isArray(data.cues) || !data.questions.length || !data.cues.length) {
    $('boot-error').hidden = false;
    return;
  }

  const questionById = new Map(data.questions.map(q => [q.id, q]));
  const sourceById = new Map((data.sources || []).map(s => [s.id, s]));
  let progress = blankProgress();
  let storageAvailable = true;
  let mode = 'five';
  let pool = [];
  let position = 0;
  let cardPosition = 0;
  let currentTab = 'start';

  function sourceLinks(ids) {
    const links = (ids || []).map(id => sourceById.get(id)).filter(Boolean).filter(s => /^https:\/\//.test(s.url));
    return links.length ? '<div class="source-links">' + links.map(s => '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.label) + ' ↗</a>').join('') + '</div>' : '';
  }

  function hookHtml(hook, ko) {
    return '<p class="hook"><strong>' + esc(hook) + '</strong>' + (ko ? '<span class="ko" lang="ko">' + esc(ko) + '</span>' : '') + '</p>';
  }

  function defaultAnswer() {
    return {firstResult:null, attempts:0, review:false, selected:null, checked:false, assisted:false, revealed:false, correct:false};
  }

  function answerFor(id) {
    if (!progress.answers[id]) progress.answers[id] = defaultAnswer();
    return progress.answers[id];
  }

  function validateProgress(raw) {
    if (!plainObject(raw) || raw.schema !== SCHEMA || raw.version !== 1 || !plainObject(raw.answers)) {
      throw new Error('Choose a progress file exported from this IT troubleshooting lesson.');
    }
    const clean = blankProgress();
    let recognized = 0;
    for (const [id, value] of Object.entries(raw.answers)) {
      const q = questionById.get(id);
      if (!q) continue;
      recognized++;
      if (!plainObject(value) || ![null,'correct','wrong','assisted'].includes(value.firstResult) || !Number.isInteger(value.attempts) || value.attempts < 0 || value.attempts > 1000000) {
        throw new Error('This progress file contains invalid answer data. Nothing was changed.');
      }
      for (const field of ['review','checked','assisted','revealed','correct']) {
        if (typeof value[field] !== 'boolean') throw new Error('This progress file contains invalid answer flags. Nothing was changed.');
      }
      if (!(value.selected === null || (Number.isInteger(value.selected) && value.selected >= 0 && value.selected < q.options.length))) {
        throw new Error('This progress file contains an invalid selected answer. Nothing was changed.');
      }
      if ((value.firstResult === null && value.attempts !== 0) || (value.firstResult !== null && value.attempts === 0) || (value.checked && value.attempts === 0) || (value.revealed && (!value.checked || !value.assisted)) || (value.checked && !value.revealed && value.selected === null) || (value.correct && (!value.checked || value.revealed || value.selected !== q.correct))) {
        throw new Error('This progress file has inconsistent answer records. Nothing was changed.');
      }
      clean.answers[id] = {
        firstResult:value.firstResult,
        attempts:value.attempts,
        review:value.review || value.assisted || value.revealed || (value.checked && !value.correct),
        selected:value.selected,
        checked:value.checked,
        assisted:value.assisted,
        revealed:value.revealed,
        correct:value.correct
      };
    }
    if (Object.keys(raw.answers).length && !recognized) throw new Error('This file has no question IDs from this lesson. Nothing was changed.');
    return clean;
  }

  function showStatus(message, error = false) {
    $('page-status').textContent = message;
    $('page-status').classList.toggle('error', error);
  }

  function updateStorageNote() {
    $('storage-note').textContent = storageAvailable
      ? 'Progress saves in this browser only. Export it before removing a Chrome profile or changing computers.'
      : 'Browser storage is unavailable. Progress lasts only while this page stays open. Export a file to keep it.';
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(progress)); storageAvailable = true; }
    catch (_) { storageAvailable = false; }
    updateStorageNote();
    renderStats();
  }

  function load() {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) {
        try { progress = validateProgress(JSON.parse(saved)); }
        catch (_) { showStatus('Saved progress could not be read. This session starts fresh; you can import a valid backup.', true); }
      }
      // A read may succeed while writes are blocked or quota is exhausted.
      localStorage.setItem(KEY, saved || JSON.stringify(progress));
    } catch (_) { storageAvailable = false; }
    updateStorageNote();
  }

  function renderStats() {
    const values = Object.values(progress.answers);
    $('stat-attempted').textContent = values.filter(v => v.firstResult !== null).length + ' / ' + data.questions.length;
    $('stat-first').textContent = values.filter(v => v.firstResult === 'correct').length;
    $('stat-review').textContent = values.filter(v => v.review).length;
  }

  function showTab(name, focus = false) {
    if (!['start','issues','practice','cards'].includes(name)) return;
    currentTab = name;
    document.querySelectorAll('[data-tab]').forEach(button => {
      const active = button.dataset.tab === name;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
      $('panel-' + button.dataset.tab).hidden = !active;
    });
    if (focus) $('tab-' + name).focus();
  }

  function renderCases() {
    const needle = $('issue-search').value.trim().toLocaleLowerCase();
    const category = $('issue-category').value;
    const matches = data.cases.filter(c => {
      const words = [c.category,c.symptom,c.clue,c.observed,c.hook,c.hookKo,c.ticket,c.ccnaLink,...(c.firstChecks || [])].join(' ').toLocaleLowerCase();
      return (category === 'all' || c.category === category) && (!needle || words.includes(needle));
    });
    $('issue-count').textContent = matches.length + ' of ' + data.cases.length + ' cases';
    $('issue-empty').hidden = matches.length > 0;
    $('issue-list').innerHTML = matches.map(c => {
      const number = String(data.cases.indexOf(c) + 1).padStart(2,'0');
      return '<article class="issue-card" id="case-' + esc(c.id) + '"><div class="case-top"><span class="tag">' + esc(c.category) + '</span><span class="case-number">CASE ' + number + '</span></div><h3>' + esc(c.symptom) + '</h3><p class="case-clue"><strong>Look for:</strong> ' + esc(c.clue) + '</p>' + hookHtml(c.hook,c.hookKo) + '<details><summary>First checks &amp; a useful ticket sentence</summary><div class="case-detail"><h4>What is known</h4><p>' + esc(c.observed) + '</p><h4>Check next</h4><ol>' + (c.firstChecks || []).map(s => '<li>' + esc(s) + '</li>').join('') + '</ol>' + (c.avoid ? '<p class="case-avoid"><strong>Keep the distinction:</strong> ' + esc(c.avoid) + '</p>' : '') + (c.ccnaLink ? '<p><strong>CCNA connection:</strong> ' + esc(c.ccnaLink) + '</p>' : '') + '<h4>Example ticket note</h4><p class="ticket-example">' + esc(c.ticket) + '</p><button type="button" class="button quiet copy-note" data-copy-case="' + esc(c.id) + '">Copy example note</button><p class="small muted">Adapt this wording to the checks you actually performed.</p>' + sourceLinks(c.sourceIds) + '</div></details></article>';
    }).join('');
  }

  function renderQuickNote() {
    const note = data.quickNote;
    const available = plainObject(note) && Array.isArray(note.rows) && note.rows.length > 0;
    $('queue-quick-note').hidden = !available;
    if (!available) return;
    $('queue-quick-note-body').innerHTML = '<h3>' + esc(note.title || 'Queues and drops') + '</h3>' + (note.answer ? '<p>' + esc(note.answer) + '</p>' : '') + '<table class="quick-note-table"><caption class="sr-only">Queue counter clues and their meanings</caption><thead><tr><th scope="col">Clue</th><th scope="col">What it means</th></tr></thead><tbody>' + note.rows.map(row => '<tr><th scope="row">' + esc(row.clue) + '</th><td>' + esc(row.meaning) + '</td></tr>').join('') + '</tbody></table>' + hookHtml(note.hook,note.hookKo) + (note.check ? '<p><strong>Check next:</strong> ' + esc(note.check) + '</p>' : '') + '<p><a href="https://github.com/WishYourBestCode/EnglishStudy/blob/main/docs/ccna-queueing-quick-note.md">Read or copy the short queueing note →</a></p>' + sourceLinks(note.sourceIds);
  }

  function renderExamples() {
    $('screenshot-examples').innerHTML = (data.screenshots || []).map((s,i) => '<article class="example"><p class="eyebrow">Example ' + String(i + 1).padStart(2,'0') + '</p><h3>' + esc(s.title) + '</h3><ul>' + (s.clues || []).map(c => '<li>' + esc(c) + '</li>').join('') + '</ul><p><strong>Best-supported conclusion:</strong> ' + esc(s.conclusion) + '</p><p class="caveat">' + esc(s.caveat) + '</p>' + hookHtml(s.hook,s.hookKo) + sourceLinks(s.sourceIds) + '</article>').join('');
  }

  function shuffled(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function buildRound(nextMode = mode) {
    mode = nextMode;
    const topic = $('quiz-topic').value;
    const candidates = data.questions.filter(q => topic === 'all' || (['fcs','queue','interface'].includes(topic) ? q.focus === topic : q.topic === topic));
    if (mode === 'review') {
      pool = candidates.filter(q => progress.answers[q.id]?.review);
    } else if (mode === 'five') {
      // Bring mistakes and unseen questions forward, while preserving a small set.
      const review = shuffled(candidates.filter(q => progress.answers[q.id]?.review));
      const unseen = shuffled(candidates.filter(q => !progress.answers[q.id]?.review && !progress.answers[q.id]?.firstResult));
      const rest = shuffled(candidates.filter(q => !progress.answers[q.id]?.review && progress.answers[q.id]?.firstResult));
      pool = [...review.slice(0,2), ...unseen, ...review.slice(2), ...rest].slice(0,5);
    } else pool = candidates;
    position = 0;
    for (const item of ['five','all','review']) $('mode-' + item).setAttribute('aria-pressed', String(mode === item));
    $('round-note').textContent = mode === 'five'
      ? 'A small round of ' + pool.length + '. Previously checked questions need Retry before you answer again.'
      : mode === 'review'
        ? 'Wrong, hinted, or revealed answers. Choose Retry, then solve without help. This list stays in place until you refresh it.'
        : 'All questions for this topic. Move at your own pace; the next question never opens automatically.';
    renderQuestion();
  }

  function currentQuestion() { return pool[position]; }

  function openInterfacePractice(nextMode = 'all', focusQuestion = false) {
    $('quiz-topic').value = 'interface';
    showTab('practice');
    buildRound(nextMode);
    $('interface-guide').open = !focusQuestion;
    if (focusQuestion) {
      $('quiz-card').scrollIntoView({block:'start'});
      $('question-prompt').focus({preventScroll:true});
    } else $('interface-guide').scrollIntoView({block:'start'});
  }

  function openLinkedTopic() {
    if (window.location.hash === '#interfaces') openInterfacePractice('all');
  }

  function renderQuestion() {
    const q = currentQuestion();
    $('quiz-card').hidden = !q;
    $('quiz-empty').hidden = !!q;
    if (!q) {
      $('quiz-empty-message').textContent = mode === 'review' ? 'Nothing needs review for this topic. Try a new round or choose a different topic.' : 'Try a different topic.';
      return;
    }
    const a = answerFor(q.id);
    $('question-topic').textContent = q.topic;
    $('question-level').textContent = q.level || '';
    $('question-position').textContent = String(position + 1).padStart(2,'0') + ' / ' + String(pool.length).padStart(2,'0');
    $('question-prompt').textContent = q.prompt;
    $('question-exhibit').hidden = !q.exhibit;
    $('question-exhibit').textContent = q.exhibit || '';
    $('answer-options').innerHTML = '<legend class="sr-only">Choose the best answer</legend>' + q.options.map((option,i) => {
      const chosen = a.selected === i;
      let className = 'answer-option' + (chosen ? ' selected' : '');
      let result = '';
      if (a.checked && i === q.correct) { className += ' correct'; result = 'Correct answer'; }
      else if (a.checked && chosen) { className += ' incorrect'; result = 'Your choice'; }
      return '<label class="' + className + '"><input type="radio" name="answer" value="' + i + '"' + (chosen ? ' checked' : '') + (a.checked ? ' disabled' : '') + '><span class="option-letter" aria-hidden="true">' + String.fromCharCode(65 + i) + '</span><span class="option-copy">' + esc(option) + '</span>' + (result ? '<span class="option-result">' + result + '</span>' : '') + '</label>';
    }).join('');
    $('check-answer').hidden = a.checked;
    $('show-hint').disabled = a.checked;
    $('show-answer').disabled = a.checked;
    $('retry-question').hidden = !a.checked;
    $('show-hint').setAttribute('aria-expanded', String(a.assisted && !a.revealed));
    $('hint-panel').hidden = !a.assisted || a.revealed;
    $('hint-panel').innerHTML = '<strong>Look at one clue.</strong><p>' + esc(q.hint || 'Compare the symptom with the actual evidence in the question.') + '</p><p class="small">This assisted attempt will stay in your review list.</p>';
    $('previous-question').disabled = position === 0;
    $('next-question').textContent = position < pool.length - 1 ? 'Next question →' : mode === 'five' ? 'New 5-question round →' : mode === 'review' ? 'Refresh review list →' : 'Back to first →';
    $('attempt-note').textContent = a.checked ? 'Checked. Use Retry to practise without the answer.' : a.attempts > 0 ? 'Fresh retry · earlier first-try result is kept.' : 'Choose an answer, then check it.';
    renderFeedback(q,a);
  }

  function renderFeedback(q,a) {
    const feedback = $('quiz-feedback');
    feedback.className = 'feedback';
    $('answer-explanation').hidden = !a.checked;
    $('answer-explanation').innerHTML = '';
    if (!a.checked) {
      feedback.textContent = a.assisted ? 'Hint used. Try to explain the answer before checking.' : 'Which clue supports your choice?';
      return;
    }
    if (a.revealed) {
      feedback.classList.add('assisted');
      feedback.textContent = 'Answer revealed. Read the reason, then retry without help.';
    } else if (a.correct && !a.assisted) {
      feedback.classList.add('pass');
      feedback.textContent = 'Correct. This question is clear of your review list.';
    } else if (a.correct) {
      feedback.classList.add('assisted');
      feedback.textContent = 'Correct with a hint. Keep this one for an unassisted retry.';
    } else {
      feedback.classList.add('fail');
      feedback.textContent = 'Not quite. Compare your choice with the strongest clue below.';
    }
    const selectedReason = a.selected !== null && a.selected !== q.correct && q.whyOthers?.[a.selected];
    const alternatives = (q.whyOthers || []).map((reason,i) => i !== q.correct && reason ? '<li><strong>' + String.fromCharCode(65 + i) + '.</strong> ' + esc(reason) + '</li>' : '').join('');
    $('answer-explanation').innerHTML = '<h4>Why this answer fits</h4><p>' + esc(q.explanation) + '</p>' + (selectedReason ? '<p class="selected-reason"><strong>Why your choice does not fit:</strong> ' + esc(selectedReason) + '</p>' : '') + hookHtml(q.hook,q.hookKo) + (alternatives ? '<details><summary>Compare the other choices</summary><ul>' + alternatives + '</ul></details>' : '') + (q.relatedCase && data.cases.some(c => c.id === q.relatedCase) ? '<button class="button quiet" type="button" data-open-case="' + esc(q.relatedCase) + '">Open the related support case →</button>' : '') + sourceLinks(q.sourceIds);
  }

  function recordCheck(revealed = false) {
    const q = currentQuestion();
    if (!q) return;
    const a = answerFor(q.id);
    if (a.checked) return;
    if (!revealed && a.selected === null) {
      $('quiz-feedback').textContent = 'Choose an answer first, or use a small hint.';
      return;
    }
    a.checked = true;
    a.revealed = revealed;
    a.assisted = a.assisted || revealed;
    a.correct = !revealed && a.selected === q.correct;
    a.attempts += 1;
    const result = a.assisted ? 'assisted' : a.correct ? 'correct' : 'wrong';
    if (a.firstResult === null) a.firstResult = result;
    a.review = !a.correct || a.assisted;
    save();
    renderQuestion();
  }

  function retry() {
    const q = currentQuestion();
    if (!q) return;
    const a = answerFor(q.id);
    if (!a.checked) return;
    a.selected = null;
    a.checked = false;
    a.assisted = false;
    a.revealed = false;
    a.correct = false;
    save();
    renderQuestion();
    $('answer-options').querySelector('input')?.focus();
  }

  function renderCard() {
    const card = data.cues[cardPosition];
    $('card-position').textContent = 'Card ' + (cardPosition + 1) + ' of ' + data.cues.length;
    $('recall-label').textContent = card.label;
    $('recall-question').textContent = card.question;
    $('recall-answer').innerHTML = '<p>' + esc(card.answer) + '</p>' + hookHtml(card.hook,card.hookKo) + sourceLinks(card.sourceIds);
    $('recall-answer').hidden = true;
    $('reveal-card').hidden = false;
    $('reveal-card').setAttribute('aria-expanded','false');
    $('previous-card').disabled = cardPosition === 0;
    $('next-card').textContent = cardPosition === data.cues.length - 1 ? 'Back to first card →' : 'Next card →';
  }

  function openCase(id) {
    const c = data.cases.find(item => item.id === id);
    if (!c) return;
    $('issue-search').value = '';
    $('issue-category').value = 'all';
    renderCases();
    showTab('issues');
    const article = $('case-' + id);
    const details = article?.querySelector('details');
    if (details) details.open = true;
    article?.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
    details?.querySelector('summary')?.focus({preventScroll:true});
  }

  function exportProgress() {
    const backup = {...progress, exportedAt:new Date().toISOString()};
    const blob = new Blob([JSON.stringify(backup,null,2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'englishstudy-it-memory-progress-' + new Date().toISOString().slice(0,10) + '.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url),1000);
    showStatus('Progress export prepared. Keep the downloaded JSON file to restore your practice later.');
  }

  async function importProgress(file) {
    if (!file) return;
    if (file.size > 1000000) { showStatus('This file is too large for a lesson progress backup. Nothing was changed.',true); return; }
    try {
      const incoming = validateProgress(JSON.parse(await file.text()));
      progress = incoming;
      save();
      buildRound(mode);
      showStatus('Progress imported. This lesson’s saved results now match your backup.');
    } catch (error) {
      showStatus(error instanceof SyntaxError ? 'This is not a valid JSON progress file. Nothing was changed.' : error.message || 'The backup could not be read. Nothing was changed.',true);
    } finally { $('import-file').value = ''; }
  }

  function resetProgress() {
    progress = blankProgress();
    save();
    buildRound('five');
    showStatus('This lesson has been reset. Your other lessons are unchanged.');
    if ($('reset-dialog').open) $('reset-dialog').close();
    $('reset-progress').focus();
  }

  async function copyCase(id,button) {
    const c = data.cases.find(item => item.id === id);
    if (!c) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(c.ticket);
      button.textContent = 'Copied';
      showStatus('Example ticket note copied. Adapt it to the checks you performed.');
      setTimeout(() => { button.textContent = 'Copy example note'; },1800);
    } catch (_) {
      const target = button.parentElement.querySelector('.ticket-example');
      const range = document.createRange();
      range.selectNodeContents(target);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      showStatus('Clipboard access is unavailable. The note is selected; use your device’s Copy command.');
    }
  }

  try {
    load();
    $('collection-count').textContent = data.cases.length + ' support cases · ' + data.questions.length + ' questions · ' + data.cues.length + ' recall cards';
    const categories = [...new Set(data.cases.map(c => c.category))].sort();
    $('issue-category').innerHTML += categories.map(category => '<option value="' + esc(category) + '">' + esc(category) + '</option>').join('');
    $('source-list').innerHTML = (data.sources || []).filter(s => /^https:\/\//.test(s.url)).map(s => '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.label) + ' ↗</a></li>').join('');
    renderCases();
    renderQuickNote();
    renderExamples();
    renderCard();
    buildRound();
    renderStats();
    $('study-tabs').hidden = false;
    $('start-five').hidden = false;
    $('practice-interfaces').hidden = false;
    $('save-section').hidden = false;

    $('study-tabs').addEventListener('click',event => {
      const button = event.target.closest('[data-tab]');
      if (button) showTab(button.dataset.tab);
    });
    $('study-tabs').addEventListener('keydown',event => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const tabs = ['start','issues','practice','cards'];
      let index = tabs.indexOf(currentTab);
      if (event.key === 'Home') index = 0;
      else if (event.key === 'End') index = tabs.length - 1;
      else index = (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      showTab(tabs[index],true);
    });
    $('start-five').addEventListener('click',() => { buildRound('five'); showTab('practice'); $('panel-practice').scrollIntoView({block:'start'}); });
    $('practice-interfaces').addEventListener('click',() => openInterfacePractice('five',true));
    $('open-interfaces').addEventListener('click',event => {
      if (window.location.hash === '#interfaces') { event.preventDefault(); openLinkedTopic(); }
    });
    window.addEventListener('hashchange',openLinkedTopic);
    $('issue-search').addEventListener('input',renderCases);
    $('issue-category').addEventListener('change',renderCases);
    $('clear-search').addEventListener('click',() => { $('issue-search').value = ''; $('issue-category').value = 'all'; renderCases(); $('issue-search').focus(); });
    $('issue-list').addEventListener('click',event => { const button = event.target.closest('[data-copy-case]'); if (button) copyCase(button.dataset.copyCase,button); });
    $('quiz-topic').addEventListener('change',() => buildRound(mode));
    ['five','all','review'].forEach(item => $('mode-' + item).addEventListener('click',() => buildRound(item)));
    $('empty-new-round').addEventListener('click',() => buildRound('five'));
    $('answer-options').addEventListener('change',event => {
      if (!event.target.matches('input[name=answer]')) return;
      const q = currentQuestion();
      const a = answerFor(q.id);
      if (a.checked) return;
      a.selected = Number(event.target.value);
      save();
      $('answer-options').querySelectorAll('.answer-option').forEach(label => label.classList.toggle('selected',label.querySelector('input').checked));
    });
    $('answer-form').addEventListener('submit',event => { event.preventDefault(); recordCheck(false); });
    $('show-answer').addEventListener('click',() => recordCheck(true));
    $('show-hint').addEventListener('click',() => {
      const a = answerFor(currentQuestion().id);
      if (a.checked) return;
      a.assisted = true;
      a.review = true;
      save();
      renderQuestion();
    });
    $('retry-question').addEventListener('click',retry);
    $('previous-question').addEventListener('click',() => { if (position > 0) { position--; renderQuestion(); $('question-prompt').focus(); } });
    $('next-question').addEventListener('click',() => {
      if (position < pool.length - 1) { position++; renderQuestion(); }
      else if (mode === 'all') { position = 0; renderQuestion(); }
      else buildRound(mode);
      if (!$('quiz-card').hidden) $('question-prompt').focus();
    });
    $('answer-explanation').addEventListener('click',event => { const button = event.target.closest('[data-open-case]'); if (button) openCase(button.dataset.openCase); });
    $('reveal-card').addEventListener('click',() => { $('recall-answer').hidden = false; $('reveal-card').setAttribute('aria-expanded','true'); $('reveal-card').hidden = true; $('recall-answer').focus(); });
    $('previous-card').addEventListener('click',() => { if (cardPosition > 0) { cardPosition--; renderCard(); } });
    $('next-card').addEventListener('click',() => { cardPosition = (cardPosition + 1) % data.cues.length; renderCard(); });
    $('export-progress').addEventListener('click',exportProgress);
    $('import-progress').addEventListener('click',() => $('import-file').click());
    $('import-file').addEventListener('change',() => importProgress($('import-file').files[0]));
    $('reset-progress').addEventListener('click',() => {
      if (typeof $('reset-dialog').showModal === 'function') $('reset-dialog').showModal();
      else if (window.confirm('Reset only this lesson’s saved quiz progress?')) resetProgress();
    });
    $('cancel-reset').addEventListener('click',() => $('reset-dialog').close());
    $('confirm-reset').addEventListener('click',resetProgress);
    openLinkedTopic();
  } catch (error) {
    $('boot-error').hidden = false;
    $('study-tabs').hidden = true;
    $('save-section').hidden = true;
    showStatus('The practice page could not initialize. Your existing progress is not intentionally cleared.',true);
    if (window.console) console.error('IT troubleshooting lesson failed to initialize:',error);
  }
})();

