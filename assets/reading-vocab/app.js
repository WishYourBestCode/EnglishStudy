/* IELTS Reading Vocabulary — a small, dependency-free study page. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const DATA = window.IELTS_READING_VOCAB;
  if (!DATA || !Array.isArray(DATA.entries) || !DATA.entries.length || !Array.isArray(DATA.groups)) {
    $('load-state').innerHTML = 'The vocabulary could not load. Reload the page, or <a href="assets/reading-vocab/word-list.csv">open the downloadable word list</a>.';
    return;
  }
  const entries = DATA.entries;
  const byId = new Map(entries.map(entry => [String(entry.id), entry]));
  const groups = new Map(DATA.groups.map(group => [String(group.id), group]));
  const KEY = 'englishstudy-ielts-reading-vocabulary-v1';
  const PAGE_SIZE = 25;
  const supportedSpeech = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const state = { view: 'list', page: 0, hideMeanings: false, flashIds: [], flashIndex: 0, flashRevealed: false,
    marks: {}, mistakes: {}, storage: true, quiz: null, review: null };
  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[character]));
  const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().trim()
    .replace(/[’‘]/g, "'").replace(/[‐‑–—-]/g, ' ').replace(/\s+/g, ' ').replace(/[.,!?;:]+$/, '').trim();
  const shuffle = list => {
    const result = list.slice();
    for (let index = result.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
  };
  function notice(message) {
    $('app-notice').textContent = message;
    $('app-notice').hidden = !message;
  }
  function storageMessage() {
    $('storage-status').textContent = state.storage
      ? 'Your word marks and mistakes are saved in this browser. They do not sync between devices.'
      : 'Browser storage is unavailable. Your word marks and mistakes will last only while this page stays open.';
    $('storage-status').classList.toggle('storage-warning', !state.storage);
  }
  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && typeof saved === 'object') {
        if (saved.marks && typeof saved.marks === 'object') {
          Object.entries(saved.marks).forEach(([id, mark]) => {
            if (byId.has(id) && ['known', 'review'].includes(mark)) state.marks[id] = mark;
          });
        }
        if (saved.mistakes && typeof saved.mistakes === 'object') {
          Object.entries(saved.mistakes).forEach(([id, mistake]) => {
            if (byId.has(id) && mistake && ['wrong', 'revealed'].includes(mistake.outcome)) {
              state.mistakes[id] = { outcome: mistake.outcome, response: String(mistake.response || ''), kind: mistake.kind === 'meaning' ? 'meaning' : 'typed' };
            }
          });
        }
      }
    } catch (_) {
      // A malformed saved value should not prevent a fresh study session.
    }
    try {
      localStorage.setItem(KEY, JSON.stringify({ version: 1, marks: state.marks, mistakes: state.mistakes }));
    } catch (_) { state.storage = false; }
    storageMessage();
  }
  function persist() {
    if (state.storage) {
      try { localStorage.setItem(KEY, JSON.stringify({ version: 1, marks: state.marks, mistakes: state.mistakes })); }
      catch (_) { state.storage = false; }
    }
    storageMessage();
    updateStats();
  }
  function getGroup(entry) { return groups.get(String(entry.groupId)) || { title: 'Reading passage', testLabel: 'IELTS', mode: 'Academic', passage: '' }; }
  function sourceLabel(entry) {
    const group = getGroup(entry);
    return group.testLabel + ' · ' + (group.mode === 'General Training' ? 'Section ' : 'Passage ') + group.passage;
  }
  function safeUrl(value) {
    const url = String(value || '');
    return /^(?:https?:\/\/|(?:\.\.\/|\.\/)?assets\/|\/(?!\/))/.test(url) ? url : 'assets/ielts/ielts-study-guide.pdf';
  }
  function sourceHtml(entry) {
    const source = entry.source || {};
    const url = source.url || ((DATA.source && DATA.source.pdf) || 'assets/ielts/ielts-study-guide.pdf') + '#page=' + (source.pdfPage || 1);
    return '<details class="source-context"><summary>Reading context</summary><blockquote>' + escape(source.context || '') +
      '</blockquote><a href="' + escape(safeUrl(url)) + '" target="_blank" rel="noopener">Open PDF page ' + escape(source.pdfPage || '') +
      (source.printedPage ? ' · printed page ' + escape(source.printedPage) : '') + ' ↗</a></details>';
  }
  function speechButton(entry, className = '') {
    return '<button type="button" class="speech-button ' + className + '" data-action="speak" data-id="' + escape(entry.id) +
      '" aria-label="Hear ' + escape(entry.term) + '" title="' + (supportedSpeech ? 'Hear pronunciation' : 'Pronunciation is unavailable in this browser') + '"' +
      (supportedSpeech ? '' : ' disabled') + '><span aria-hidden="true">♪</span> Hear</button>';
  }
  function speak(entry) {
    if (!supportedSpeech) { notice('Pronunciation is unavailable in this browser.'); return; }
    try {
      const utterance = new SpeechSynthesisUtterance(entry.term);
      utterance.lang = 'en-GB';
      utterance.rate = 0.86;
      utterance.onerror = event => { if (!['canceled', 'interrupted'].includes(event.error)) notice('This browser could not play the pronunciation. Check that an English voice is available.'); };
      speechSynthesis.cancel();
      speechSynthesis.speak(utterance);
    } catch (_) { notice('Pronunciation could not start in this browser.'); }
  }
  function matchesGroup(entry) {
    const group = getGroup(entry);
    return ($('test-filter').value === 'all' || group.testId === $('test-filter').value) &&
      ($('passage-filter').value === 'all' || String(entry.groupId) === $('passage-filter').value);
  }
  function filtered() {
    const search = $('word-search').value.trim().toLowerCase();
    const priority = $('priority-filter').value;
    const progress = $('progress-filter').value;
    return entries.filter(entry => matchesGroup(entry) && (priority === 'all' || entry.priority === priority) &&
      (progress === 'all' || (progress === 'new' ? !state.marks[entry.id] : state.marks[entry.id] === progress)) &&
      (!search || [entry.term, entry.meaning, entry.korean, getGroup(entry).title].some(value => String(value || '').toLowerCase().includes(search))));
  }
  function populateFilters() {
    const tests = new Map();
    DATA.groups.forEach(group => tests.set(group.testId, group.testLabel));
    $('test-filter').innerHTML = '<option value="all">All reading tests</option>' + [...tests].map(([id, label]) => '<option value="' + escape(id) + '">' + escape(label) + '</option>').join('');
    populatePassages();
  }
  function populatePassages() {
    const current = $('passage-filter').value;
    const available = DATA.groups.filter(group => $('test-filter').value === 'all' || group.testId === $('test-filter').value);
    $('passage-filter').innerHTML = '<option value="all">All passages and sections</option>' + available.map(group =>
      '<option value="' + escape(group.id) + '">' + ($('test-filter').value === 'all' ? escape(group.testLabel) + ' · ' : '') +
      (group.mode === 'General Training' ? 'S' : 'P') + escape(group.passage) + ' — ' + escape(group.title) + '</option>').join('');
    if (available.some(group => String(group.id) === current)) $('passage-filter').value = current;
  }
  function updateStats() {
    $('total-count').textContent = entries.length.toLocaleString();
    $('core-count').textContent = entries.filter(entry => entry.priority === 'core').length.toLocaleString();
    $('known-count').textContent = Object.values(state.marks).filter(mark => mark === 'known').length.toLocaleString();
    const mistakes = Object.keys(state.mistakes).length;
    $('mistake-count').textContent = mistakes.toLocaleString();
    $('mistakes-badge').textContent = mistakes;
    $('start-review').disabled = !mistakes;
    const count = filtered().length;
    $('filtered-count').textContent = count.toLocaleString() + ' matching ' + (count === 1 ? 'entry' : 'entries');
    $('start-quiz').disabled = !count;
  }
  function resetFlash() {
    state.flashIds = filtered().map(entry => String(entry.id));
    state.flashIndex = 0;
    state.flashRevealed = false;
  }
  function filtersChanged() {
    state.page = 0;
    resetFlash();
    updateStats();
    renderCurrent();
    if (state.quiz && state.view === 'quiz') notice('Filters changed. Your current quiz keeps its original words; the new filters apply when you start a new quiz.');
    else notice('');
  }
  function switchView(view, updateHash = true) {
    if (!['list', 'flash', 'quiz', 'mistakes'].includes(view)) return;
    state.view = view;
    document.querySelectorAll('[data-tab]').forEach(tab => {
      const active = tab.dataset.tab === view;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      $('panel-' + tab.dataset.tab).hidden = !active;
    });
    if (view === 'flash' && !state.flashIds.length) resetFlash();
    notice('');
    renderCurrent();
    if (updateHash && history.replaceState) {
      try { history.replaceState(null, '', '#' + (view === 'list' ? 'words' : view)); } catch (_) {}
    }
  }
  function renderCurrent() {
    if (state.view === 'list') renderList();
    if (state.view === 'flash') renderFlash();
    if (state.view === 'quiz') renderQuiz();
    if (state.view === 'mistakes') renderReview();
  }
  function marksHtml(entry) {
    const mark = state.marks[entry.id];
    return '<div class="word-actions"><button type="button" class="vocab-button compact" data-action="mark-known" data-id="' + escape(entry.id) +
      '" aria-pressed="' + (mark === 'known') + '">✓ Know</button><button type="button" class="vocab-button compact" data-action="mark-review" data-id="' + escape(entry.id) +
      '" aria-pressed="' + (mark === 'review') + '">↻ Review</button>' + (state.mistakes[entry.id] ? '<span class="review-flag">Also in saved mistakes</span>' : '') + '</div>';
  }
  function renderList() {
    const list = filtered();
    const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    state.page = Math.min(state.page, totalPages - 1);
    const visible = list.slice(state.page * PAGE_SIZE, (state.page + 1) * PAGE_SIZE);
    $('word-list').innerHTML = visible.length ? visible.map(entry => '<article class="word-entry" data-entry="' + escape(entry.id) + '">' +
      '<div><div class="word-term"><h3>' + escape(entry.term) + '</h3>' + speechButton(entry) + '</div><p class="word-meta">' + escape(sourceLabel(entry)) +
      '</p><span class="word-priority ' + (entry.priority === 'extra' ? 'extra' : '') + '">' + (entry.priority === 'core' ? 'High priority' : 'Extra vocabulary') + '</span></div>' +
      '<div>' + (state.hideMeanings ? '<p class="word-meaning small-copy">Meaning hidden. Can you recall it?</p><button class="vocab-button compact" type="button" data-action="reveal-word" data-id="' + escape(entry.id) + '">Reveal meaning</button>' :
        '<p class="word-meaning">' + escape(entry.meaning) + '</p><p class="word-korean" lang="ko">' + escape(entry.korean) + '</p>') + sourceHtml(entry) + '</div>' + marksHtml(entry) + '</article>').join('') :
      '<div class="vocab-empty">No words match these filters. Try another passage or clear the search.</div>';
    $('list-pagination').hidden = !list.length;
    $('list-pagination').innerHTML = '<button type="button" class="vocab-button" data-action="list-prev"' + (state.page === 0 ? ' disabled' : '') + '>← Previous</button>' +
      '<span>' + (state.page * PAGE_SIZE + 1) + '–' + Math.min((state.page + 1) * PAGE_SIZE, list.length) + ' of ' + list.length + '</span>' +
      '<button type="button" class="vocab-button" data-action="list-next"' + (state.page === totalPages - 1 ? ' disabled' : '') + '>Next →</button>';
  }
  function mark(entry, markValue) {
    state.marks[entry.id] = markValue;
    persist();
    if (state.view === 'flash') {
      // The visible flashcard deck is kept stable until filters change.
      if (state.flashIndex < state.flashIds.length - 1) state.flashIndex++;
      state.flashRevealed = false;
      renderFlash();
    } else renderCurrent();
  }
  function renderFlash() {
    const entry = byId.get(state.flashIds[state.flashIndex]);
    $('shuffle-flash').disabled = !entry;
    if (!entry) { $('flash-content').innerHTML = '<div class="vocab-empty">Choose another passage or clear your filters to see flashcards.</div>'; return; }
    $('flash-content').innerHTML = '<div class="flash-top"><span class="source-chip">' + escape(sourceLabel(entry)) + '</span><span class="small-copy">' +
      (state.flashIndex + 1) + ' / ' + state.flashIds.length + '</span></div><button type="button" class="flash-surface" data-action="flip" aria-label="' +
      (state.flashRevealed ? 'Hide the meaning of ' : 'Reveal the meaning of ') + escape(entry.term) + '" aria-expanded="' + state.flashRevealed + '">' +
      '<span class="word-priority ' + (entry.priority === 'extra' ? 'extra' : '') + '">' + (entry.priority === 'core' ? 'High priority' : 'Extra vocabulary') + '</span><span class="flash-term">' +
      escape(entry.term) + '</span>' + (state.flashRevealed ? '<span class="flash-definition">' + escape(entry.meaning) + '</span><span class="flash-ko" lang="ko">' + escape(entry.korean) + '</span>' :
      '<span class="small-copy">Think of the meaning or a synonym. Tap to reveal.</span>') + '</button>' +
      '<div class="flash-actions"><button type="button" class="vocab-button" data-action="flash-prev"' + (state.flashIndex === 0 ? ' disabled' : '') + '>← Previous</button>' +
      '<button type="button" class="vocab-button primary" data-action="flip">' + (state.flashRevealed ? 'Hide meaning' : 'Reveal meaning') + '</button>' +
      '<button type="button" class="vocab-button" data-action="flash-next"' + (state.flashIndex === state.flashIds.length - 1 ? ' disabled' : '') + '>Next →</button></div>' +
      '<div class="flash-actions">' + speechButton(entry) + '<button type="button" class="vocab-button" data-action="mark-review" data-id="' + escape(entry.id) + '">↻ Study again</button>' +
      '<button type="button" class="vocab-button" data-action="mark-known" data-id="' + escape(entry.id) + '">✓ I know this</button></div>' +
      '<p class="flash-note small-copy">' + (state.marks[entry.id] === 'known' ? 'Marked known' : state.marks[entry.id] === 'review' ? 'Marked for review' : 'Not marked yet') +
      (state.mistakes[entry.id] ? ' · Also saved in Mistakes' : '') + '</p>' + (state.flashRevealed ? sourceHtml(entry) : '') +
      '<p class="flash-note keyboard-note">Use the arrow keys to move. Focus the card and press Space or Enter to flip.</p>';
  }
  function validTyped(entry, response) {
    return [entry.answer, ...(Array.isArray(entry.accepts) ? entry.accepts : [])].some(answer => normalize(answer) === normalize(response));
  }
  // Prefer clearly different meanings: do not make close synonyms compete as answers.
  // The exclusions are deliberately broad because the collection offers many alternatives.
  const MEANING_STOP_WORDS = new Set('a an the and or of to for from by in on at with as is are be been being have has having which that this those these it its ones one something someone somebody person people thing things other another relating related used use using able can could may without than such very more most much'.split(' '));
  const MEANING_FAMILIES = [
    'create produce generate develop cause lead result trigger bring make prompt induce engender',
    'almost nearly virtually approximately roughly close approximate',
    'require need necessary essential indispensable vital crucial important integral compulsory mandatory',
    'exact accurate precise correct precision accuracy reliable',
    'begin start commence arrival advent appear emerge emergence originate origin source derive',
    'finish end stop cease conclude final complete completion',
    'whole all complete entire every comprehensive exhaustive total',
    'different difference variation change transform adjust adapt alter adaptation',
    'main primary primarily chief chiefly central basic fundamental principal',
    'real genuine authentic true actual truth',
    'rise increase grow boost expand soar growth greater large huge vast extensive',
    'reduce decrease diminish minimise minimize lower reduction less smaller',
    'small slight little low minimal faint few weak feeble marginal marginally',
    'explain show indicate represent express signal denote reveal demonstrate mean meaning',
    'observe find discover notice detect perceive recognise recognize identify uncover see distinguish',
    'rule regulation control limit restrict restriction supervise manage oversee monitor',
    'continuous continuously constant steady consistent uniform unchanging regular routinely',
    'random chance accidental coincidence lucky fortuitous',
    'unusual exceptional rare unprecedented novel new unique extraordinary',
    'convincing believable plausible compelling reasonable',
    'strength power strong potent force powerful intense intensive',
    'improve better successful good help benefit beneficial support encourage nurture foster',
    'damage harm spoil destroy destruction fault flaw weakness defect fail failure',
    'include contain cover encompass comprise consist',
    'near close nearby vicinity surrounding around',
    'measure estimate calculate determine determination',
    'join connect combine relate associate link relationship connection',
    'idea concept theory belief opinion thought view perspective',
    'data information evidence proof record records',
    'study research investigate examine examination analyse analyze inspect inspection',
    'biological organism animal plant living biology',
    'allow permit permission approval authorise authorize authorised authorized permitted',
    'provide offer give supply afford',
    'individual particular specific distinct',
    'remove eliminate exclude exclude eradicate eradicating wipe clear',
    'follow obey adhere comply observe',
    'protect safety safe prevent protection secure',
    'time duration period interval length span',
    'money cost price financial fund expense expenditure',
    'move movement travel transport transfer migrate migration',
    'ability skill capable capability capacity competence talent talented gifted',
    'memory remember recall memorise memorize',
    'easily easy simple basic rudimentary uncomplicated',
    'difficult difficulty hard complex complicated obstacle problem challenge',
    'form shape structure arrangement design pattern',
    'smell odour odor scent aroma fragrance olfactory olfaction',
    'opposition contrast unlike opposite reverse inverted',
    'agree agreement concur consent',
    'test experiment trial check',
    'replace replacement substitute supersede',
    'depend dependence dependency rely reliance',
    'clear explicit obvious apparent conspicuous noticeable',
    'spread distribute disseminate widespread scattered',
    'emotion feeling sensation emotional perception',
    'calm quiet peaceful tranquillity tranquility equable',
    'strict thorough rigorous careful detailed',
    'rapid sudden quick fast abruptly abrupt',
    'city urban metropolitan municipal',
    'native indigenous naturally original local',
    'together shared mutual communal common collective',
    'certain inevitable unavoidable inexorable guaranteed inevitable'
  ].map(family => new Set(family.split(' ')));
  function meaningWords(value) {
    const words = normalize(value).match(/[a-z]+/g) || [];
    const result = new Set();
    words.filter(word => !MEANING_STOP_WORDS.has(word)).forEach(word => {
      result.add(word);
      if (word.endsWith('ies')) result.add(word.slice(0, -3) + 'y');
      if (word.length > 4 && word.endsWith('s')) result.add(word.slice(0, -1));
      if (word.length > 5 && word.endsWith('ing')) { result.add(word.slice(0, -3)); result.add(word.slice(0, -3) + 'e'); }
      if (word.length > 4 && word.endsWith('ed')) { result.add(word.slice(0, -2)); result.add(word.slice(0, -1)); }
      if (word.length > 5 && word.endsWith('ly')) result.add(word.slice(0, -2));
    });
    return result;
  }
  const meaningSignatures = new Map(entries.map(entry => {
    const words = meaningWords(entry.meaning + ' ' + entry.term);
    const families = new Set();
    MEANING_FAMILIES.forEach((family, index) => { if ([...words].some(word => family.has(word))) families.add(index); });
    return [String(entry.id), { words, families }];
  }));
  function meaningsOverlap(first, second) {
    const a = meaningSignatures.get(String(first.id));
    const b = meaningSignatures.get(String(second.id));
    return [...a.words].some(word => b.words.has(word)) || [...a.families].some(family => b.families.has(family));
  }
  function createQuestion(entry, kind) {
    let options = [];
    if (kind === 'meaning') {
      const seen = new Set([normalize(entry.meaning)]);
      const distractors = [];
      for (const other of shuffle(entries)) {
        const value = normalize(other.meaning);
        if (normalize(other.term) !== normalize(entry.term) && !seen.has(value) && !meaningsOverlap(entry, other)) {
          distractors.push(other.meaning);
          seen.add(value);
        }
        if (distractors.length === 3) break;
      }
      options = shuffle([entry.meaning, ...distractors]);
    }
    return { id: String(entry.id), response: '', selected: null, outcome: null, hint: false, options };
  }
  function makeSession(list, kind, help, review = false) {
    const batches = [];
    if (kind === 'meaning' || review) list.forEach(entry => batches.push([createQuestion(entry, kind)]));
    else {
      const buckets = new Map();
      list.forEach(entry => {
        const key = String(entry.groupId);
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push(createQuestion(entry, kind));
      });
      for (const questions of buckets.values()) for (let index = 0; index < questions.length; index += 5) batches.push(questions.slice(index, index + 5));
    }
    const questions = batches.flat();
    return { kind, help, review, batches, questions, index: 0, finished: false, mastered: new Set(), round: 1,
      banks: batches.map(batch => shuffle(batch.map(question => byId.get(question.id).answer))) };
  }
  function startQuiz() {
    let list = filtered();
    if (!list.length) { notice('No words match your filters. Choose another passage or clear the search.'); return; }
    if ($('quiz-order').value === 'random') list = shuffle(list);
    const length = $('quiz-length').value;
    if (length !== 'all') list = list.slice(0, Number(length));
    state.quiz = makeSession(list, $('quiz-kind').value, $('quiz-help').value);
    notice('');
    renderQuiz();
    focusSession('quiz');
  }
  function startReview(ids) {
    const candidates = ids || Object.keys(state.mistakes);
    const list = candidates.filter(id => state.mistakes[id]).map(id => byId.get(id)).filter(Boolean);
    if (!list.length) { state.review = null; renderReview(); notice('No saved mistakes remain.'); return; }
    state.review = makeSession(list, 'typed', 'challenge', true);
    switchView('mistakes');
    focusSession('review');
  }
  function sessionFor(scope) { return scope === 'review' ? state.review : state.quiz; }
  function focusSession(scope) {
    const content = $(scope === 'review' ? 'review-content' : 'quiz-content');
    const target = content.querySelector('.cloze-input:not(:disabled), .session-heading, .result-card h3');
    if (target) { target.focus({ preventScroll: true }); }
    content.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }
  function recordResult(session, question, outcome) {
    if (question.outcome) return; // Only the first checked/revealed response receives a result.
    question.outcome = outcome;
    if (outcome === 'wrong' || outcome === 'revealed') {
      state.mistakes[question.id] = { outcome, response: question.response, kind: session.kind };
      state.marks[question.id] = 'review';
    } else {
      state.marks[question.id] = 'known';
      if (session.review) {
        delete state.mistakes[question.id];
        session.mastered.add(question.id);
      }
    }
  }
  function hintText(entry) {
    const answer = String(entry.answer);
    const words = answer.split(/\s+/);
    return words.map(word => (word[0] || '') + '·'.repeat(Math.max(0, word.length - 1))).join(' ') + ' · ' +
      (words.length > 1 ? words.length + ' words' : answer.length + ' letters');
  }
  function feedbackHtml(question, session) {
    if (!question.outcome) return '';
    const entry = byId.get(question.id);
    const answer = session.kind === 'meaning' ? entry.meaning : entry.answer;
    const text = question.outcome === 'correct' ? (session.review ? 'Correct — removed from saved mistakes.' : 'Correct.') :
      question.outcome === 'wrong' ? 'Not quite. Correct answer: ' + answer + '.' : 'Answer revealed: ' + answer + '. No point awarded.';
    return '<p class="question-feedback ' + question.outcome + '" role="status">' + escape(text) + '</p>' +
      '<p class="question-clue">' + escape(entry.meaning) + ' · <span lang="ko">' + escape(entry.korean) + '</span></p>' +
      (session.review && question.outcome !== 'correct' ? '<p class="small-copy">This word stays in your saved mistakes. Try it again in a new review round.</p>' : '') + sourceHtml(entry);
  }
  function typedQuestionHtml(question, index, session, scope) {
    const entry = byId.get(question.id);
    const parts = String(entry.cloze || '{{blank}}').split('{{blank}}');
    const width = Math.min(270, Math.max(95, String(entry.answer).length * 10 + 35));
    return '<article class="question-card"><h3>' + (session.review ? 'Recall the word from its context' : 'Context ' + (index + 1)) + '</h3><p class="cloze-line">' +
      escape(parts[0]) + '<input class="cloze-input ' + (question.outcome || '') + '" style="width:' + width + 'px" data-question="' + escape(question.id) +
      '" data-scope="' + scope + '" aria-label="Missing word for context ' + (index + 1) + '" autocomplete="off" autocapitalize="none" spellcheck="false" value="' +
      escape(question.response) + '"' + (question.outcome ? ' disabled' : '') + '>' + escape(parts[1] || '') + '</p>' +
      (question.outcome ? feedbackHtml(question, session) : '<p class="question-clue">Meaning: ' + escape(entry.meaning) + '</p>' +
        ((session.help === 'recall' || question.hint) ? '<p class="hint-line">Hint: ' + escape(hintText(entry)) + '</p>' : '')) + '</article>';
  }
  function meaningQuestionHtml(question, session, scope) {
    const entry = byId.get(question.id);
    return '<div class="meaning-word">' + escape(entry.term) + (question.outcome ? speechButton(entry) : '') + '</div><p class="small-copy">Choose the closest meaning in this reading context.</p>' +
      '<blockquote class="meaning-context">' + escape((entry.source || {}).context || '') + '</blockquote>' +
      '<div class="meaning-options">' + question.options.map((option, index) => {
        const isCorrect = option === entry.meaning;
        const status = question.outcome ? (isCorrect ? ' correct' : question.selected === index ? ' wrong' : '') : '';
        return '<button type="button" class="meaning-option' + status + '" data-action="choose-meaning" data-scope="' + scope + '" data-option="' + index + '"' +
          (question.outcome ? ' disabled' : '') + '><span aria-hidden="true">' + String.fromCharCode(65 + index) + '</span><span>' + escape(option) + '</span></button>';
      }).join('') + '</div>' + feedbackHtml(question, session);
  }
  function resultHtml(session, scope) {
    const correct = session.questions.filter(question => question.outcome === 'correct').length;
    const wrong = session.questions.filter(question => question.outcome === 'wrong').length;
    const revealed = session.questions.filter(question => question.outcome === 'revealed').length;
    const remaining = Object.keys(state.mistakes).length;
    return '<div class="result-card"><p class="section-kicker">' + (session.review ? 'Review round complete' : 'Practice complete') + '</p><h3 tabindex="-1">' +
      (session.review ? 'A little more familiar now.' : 'Here is how this round went.') + '</h3><div class="result-score">' + correct + ' / ' + session.questions.length + '</div>' +
      '<div class="result-breakdown"><span>' + correct + ' correct</span><span>' + wrong + ' incorrect</span><span>' + revealed + ' revealed</span></div><p class="small-copy">' +
      (session.review ? correct + ' word' + (correct === 1 ? ' was' : 's were') + ' cleared in this round. ' : 'Incorrect and revealed words are saved for review. ') +
      remaining + ' saved mistake' + (remaining === 1 ? '' : 's') + ' remain.</p><div class="quiz-actions">' +
      '<button type="button" class="vocab-button primary" data-action="retry-mistakes"' + (remaining ? '' : ' disabled') + '>Practise saved mistakes</button>' +
      '<button type="button" class="vocab-button" data-action="return-session" data-scope="' + scope + '">See my answers</button>' +
      '<button type="button" class="vocab-button" data-action="' + (session.review ? 'review-list' : 'new-quiz') + '">' + (session.review ? 'Back to review list' : 'Set up another quiz') + '</button></div></div>';
  }
  function renderSession(session, scope) {
    if (session.finished) return resultHtml(session, scope);
    const batch = session.batches[session.index];
    const first = byId.get(batch[0].id);
    const answered = session.questions.filter(question => question.outcome).length;
    const correct = session.questions.filter(question => question.outcome === 'correct').length;
    const hasOpen = batch.some(question => !question.outcome);
    const help = session.kind === 'typed' && session.help === 'guided' ? '<div class="word-bank"><p class="bank-label">Words for these contexts · use each answer once</p><div class="bank-words">' +
      session.banks[session.index].map(answer => '<span>' + escape(answer) + '</span>').join('') + '</div></div>' : '';
    return '<div class="session-top"><div><h3 class="session-heading" tabindex="-1">' + (session.review ? 'Review word ' : session.kind === 'meaning' ? 'Question ' : 'Reading contexts ') +
      (session.index + 1) + ' of ' + session.batches.length + '</h3><div class="session-meta">' + escape(sourceLabel(first)) + ' · ' + escape(getGroup(first).title) + '</div></div><span class="source-chip">' +
      correct + ' / ' + session.questions.length + ' correct</span></div><div class="vocab-progress-track" role="progressbar" aria-label="Questions checked" aria-valuenow="' + answered +
      '" aria-valuemin="0" aria-valuemax="' + session.questions.length + '"><span style="width:' + Math.round(answered / session.questions.length * 100) + '%"></span></div>' + help +
      (session.kind === 'typed' ? batch.map((question, index) => typedQuestionHtml(question, index, session, scope)).join('') : meaningQuestionHtml(batch[0], session, scope)) +
      '<div class="quiz-actions">' + (session.kind === 'typed' ? '<button type="button" class="vocab-button primary" data-action="check-batch" data-scope="' + scope + '"' +
        (hasOpen ? '' : ' disabled') + '>Check answers</button><button type="button" class="vocab-button" data-action="hint-batch" data-scope="' + scope + '"' + (hasOpen ? '' : ' disabled') + '>First-letter hints</button>' : '') +
      '<button type="button" class="vocab-button" data-action="reveal-batch" data-scope="' + scope + '"' + (hasOpen ? '' : ' disabled') + '>Reveal ' + (batch.length > 1 ? 'answers' : 'answer') + '</button></div>' +
      '<div class="quiz-nav"><button type="button" class="vocab-button" data-action="session-prev" data-scope="' + scope + '"' + (session.index === 0 ? ' disabled' : '') + '>← Previous</button>' +
      '<span class="small-copy">' + answered + ' / ' + session.questions.length + ' checked · answers stay saved as you move</span><button type="button" class="vocab-button" data-action="session-next" data-scope="' + scope + '">' +
      (session.index === session.batches.length - 1 ? 'Finish round' : 'Next →') + '</button></div><div class="quiz-actions"><button type="button" class="text-button" data-action="' +
      (session.review ? 'review-list' : 'new-quiz') + '">' + (session.review ? 'Back to saved mistakes' : 'Set up a new quiz') + '</button></div>';
  }
  function renderQuiz() {
    $('quiz-settings').hidden = !!state.quiz;
    $('quiz-content').innerHTML = state.quiz ? renderSession(state.quiz, 'quiz') : '<div class="quiz-welcome"><strong>Study first, then try a short quiz.</strong><p>Use the filters above to focus on a reading passage or your high-priority words.</p></div>';
  }
  function renderReview() {
    if (state.review) { $('review-content').innerHTML = renderSession(state.review, 'review'); return; }
    const list = entries.filter(entry => state.mistakes[entry.id]);
    if (!list.length) {
      $('review-content').innerHTML = '<div class="vocab-empty"><strong>No saved mistakes yet.</strong><p>Incorrect or revealed quiz answers appear here automatically. You can keep a separate study selection with the Review buttons in the word list.</p></div>';
      return;
    }
    $('review-content').innerHTML = '<div class="review-summary"><span class="small-copy">' + list.length + ' word' + (list.length === 1 ? '' : 's') + ' to practise again</span></div>' + list.map(entry => {
      const mistake = state.mistakes[entry.id];
      return '<article class="review-item"><div><h3>' + escape(entry.term) + '</h3><p>' + escape(entry.meaning) + ' · <span lang="ko">' + escape(entry.korean) + '</span></p><p class="word-meta">' +
        escape(sourceLabel(entry)) + ' · ' + (mistake.outcome === 'revealed' ? 'Answer was revealed' : 'Previous answer: ' + (mistake.response ? '“' + escape(mistake.response) + '”' : 'No answer')) + '</p>' + sourceHtml(entry) +
        '</div><button type="button" class="vocab-button compact" data-action="review-one" data-id="' + escape(entry.id) + '">Practise this word</button></article>';
    }).join('');
  }
  function saveInput(input) {
    const session = sessionFor(input.dataset.scope);
    if (!session) return;
    const question = session.questions.find(item => item.id === input.dataset.question);
    if (question && !question.outcome) question.response = input.value;
  }
  function checkBatch(scope) {
    const session = sessionFor(scope);
    if (!session || session.finished) return;
    const batch = session.batches[session.index];
    const missing = batch.find(question => !question.outcome && !question.response.trim());
    if (missing) {
      notice('Fill each gap before checking, or choose Reveal answers.');
      const input = [...$(scope === 'review' ? 'review-content' : 'quiz-content').querySelectorAll('.cloze-input')].find(element => element.dataset.question === missing.id);
      if (input) input.focus();
      return;
    }
    batch.forEach(question => { if (!question.outcome) recordResult(session, question, validTyped(byId.get(question.id), question.response) ? 'correct' : 'wrong'); });
    persist();
    notice('Answers checked. Move on when you are ready.');
    scope === 'review' ? renderReview() : renderQuiz();
  }
  function revealBatch(scope) {
    const session = sessionFor(scope);
    if (!session || session.finished) return;
    session.batches[session.index].forEach(question => { if (!question.outcome) recordResult(session, question, 'revealed'); });
    persist();
    notice('Revealed answers earn no points and stay in your saved mistakes.');
    scope === 'review' ? renderReview() : renderQuiz();
  }
  function moveSession(scope, delta) {
    const session = sessionFor(scope);
    if (!session) return;
    const next = session.index + delta;
    notice('');
    if (next >= session.batches.length) {
      const incomplete = session.batches.findIndex(batch => batch.some(question => !question.outcome));
      if (incomplete !== -1) {
        session.index = incomplete;
        notice('Check or reveal every answer before finishing. Here is the first unfinished set.');
      } else session.finished = true;
    } else session.index = Math.max(0, next);
    scope === 'review' ? renderReview() : renderQuiz();
    focusSession(scope);
  }
  function chooseMeaning(scope, index) {
    const session = sessionFor(scope);
    if (!session || session.finished) return;
    const question = session.batches[session.index][0];
    if (question.outcome || !Number.isInteger(index) || index < 0 || index >= question.options.length) return;
    question.selected = index;
    question.response = question.options[index];
    recordResult(session, question, question.response === byId.get(question.id).meaning ? 'correct' : 'wrong');
    persist();
    scope === 'review' ? renderReview() : renderQuiz();
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button || button.disabled) return;
    const action = button.dataset.action;
    const entry = byId.get(button.dataset.id);
    const scope = button.dataset.scope || 'quiz';
    if (action === 'speak' && entry) speak(entry);
    else if (action === 'mark-known' && entry) mark(entry, 'known');
    else if (action === 'mark-review' && entry) mark(entry, 'review');
    else if (action === 'reveal-word' && entry) {
      const placeholder = button.previousElementSibling;
      if (placeholder && placeholder.classList.contains('word-meaning')) placeholder.remove();
      button.outerHTML = '<p class="word-meaning">' + escape(entry.meaning) + '</p><p class="word-korean" lang="ko">' + escape(entry.korean) + '</p>';
    } else if (action === 'list-prev' || action === 'list-next') {
      state.page += action === 'list-prev' ? -1 : 1;
      renderList();
      $('panel-list').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (action === 'flip') {
      state.flashRevealed = !state.flashRevealed; renderFlash();
      const card = $('flash-content').querySelector('.flash-surface');
      if (card) card.focus({ preventScroll: true });
    }
    else if (action === 'flash-prev' || action === 'flash-next') {
      state.flashIndex = Math.max(0, Math.min(state.flashIds.length - 1, state.flashIndex + (action === 'flash-prev' ? -1 : 1)));
      state.flashRevealed = false; renderFlash();
    } else if (action === 'check-batch') checkBatch(scope);
    else if (action === 'reveal-batch') revealBatch(scope);
    else if (action === 'hint-batch') {
      const session = sessionFor(scope);
      session.batches[session.index].forEach(question => { if (!question.outcome) question.hint = true; });
      scope === 'review' ? renderReview() : renderQuiz();
    } else if (action === 'choose-meaning') chooseMeaning(scope, Number(button.dataset.option));
    else if (action === 'session-prev' || action === 'session-next') moveSession(scope, action === 'session-prev' ? -1 : 1);
    else if (action === 'return-session') {
      const session = sessionFor(scope); session.finished = false; session.index = 0;
      scope === 'review' ? renderReview() : renderQuiz();
    } else if (action === 'retry-mistakes') startReview();
    else if (action === 'review-one' && entry) startReview([String(entry.id)]);
    else if (action === 'review-list') { state.review = null; renderReview(); }
    else if (action === 'new-quiz') { state.quiz = null; notice(''); renderQuiz(); }
  });
  document.addEventListener('input', event => { if (event.target.matches('.cloze-input')) saveInput(event.target); });
  document.addEventListener('keydown', event => {
    if (event.target.matches('.cloze-input') && event.key === 'Enter') {
      event.preventDefault(); saveInput(event.target); checkBatch(event.target.dataset.scope);
    } else if (state.view === 'flash' && !event.target.matches('input, select, textarea') && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      if (event.target.closest('[role="tablist"]')) return;
      event.preventDefault();
      state.flashIndex = Math.max(0, Math.min(state.flashIds.length - 1, state.flashIndex + (event.key === 'ArrowLeft' ? -1 : 1)));
      state.flashRevealed = false; renderFlash();
    }
  });
  document.querySelectorAll('[data-tab]').forEach(tab => {
    tab.addEventListener('click', () => switchView(tab.dataset.tab));
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      const tabs = [...document.querySelectorAll('[data-tab]')];
      const current = tabs.indexOf(tab);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      event.preventDefault(); switchView(tabs[next].dataset.tab); tabs[next].focus();
    });
  });
  $('test-filter').addEventListener('change', () => { populatePassages(); filtersChanged(); });
  ['passage-filter', 'priority-filter', 'progress-filter'].forEach(id => $(id).addEventListener('change', filtersChanged));
  $('word-search').addEventListener('input', filtersChanged);
  $('clear-filters').addEventListener('click', () => {
    $('test-filter').value = 'all'; populatePassages(); $('passage-filter').value = 'all';
    $('priority-filter').value = 'all'; $('progress-filter').value = 'all'; $('word-search').value = ''; filtersChanged();
  });
  $('toggle-meanings').addEventListener('click', () => {
    state.hideMeanings = !state.hideMeanings;
    $('toggle-meanings').textContent = state.hideMeanings ? 'Show meanings' : 'Hide meanings';
    $('toggle-meanings').setAttribute('aria-pressed', String(state.hideMeanings)); renderList();
  });
  $('shuffle-flash').addEventListener('click', () => { state.flashIds = shuffle(state.flashIds); state.flashIndex = 0; state.flashRevealed = false; renderFlash(); });
  $('quiz-kind').addEventListener('change', () => { $('quiz-help').disabled = $('quiz-kind').value === 'meaning'; });
  $('start-quiz').addEventListener('click', startQuiz);
  $('start-review').addEventListener('click', () => startReview());
  $('reset-progress').addEventListener('click', () => {
    if (!confirm('Reset word marks and saved mistakes for IELTS Reading Vocabulary? Your other EnglishStudy pages will keep their progress.')) return;
    state.marks = {}; state.mistakes = {}; state.quiz = null; state.review = null;
    persist(); resetFlash(); renderCurrent(); notice('Vocabulary progress has been reset.');
  });
  window.addEventListener('hashchange', () => switchView(location.hash.slice(1) === 'words' ? 'list' : location.hash.slice(1), false));
  populateFilters();
  loadProgress();
  updateStats();
  resetFlash();
  $('load-state').hidden = true;
  $('vocab-app').hidden = false;
  switchView(['flash', 'quiz', 'mistakes'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'list', false);
})();
