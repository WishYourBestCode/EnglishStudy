#!/usr/bin/env node
// Dependency-free checks for data contracts and important quiz state transitions.
// These exercise the actual app in an isolated DOM stub; live browser checks
// cover rendering separately. Run: node scripts/test-reading-vocabulary.cjs
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const dataCode = fs.readFileSync(path.join(root, 'assets/reading-vocab/data.js'), 'utf8');
const appCode = fs.readFileSync(path.join(root, 'assets/reading-vocab/app.js'), 'utf8');

function boot(store = new Map(), blocked = false) {
  const elements = new Map();
  const defaults = { 'test-filter':'all', 'passage-filter':'all', 'priority-filter':'all', 'progress-filter':'all',
    'word-search':'', 'quiz-kind':'typed', 'quiz-length':'5', 'quiz-help':'challenge', 'quiz-order':'passage' };
  function element(id) {
    if (!elements.has(id)) elements.set(id, { id, value:defaults[id] || '', innerHTML:'', textContent:'', hidden:false, disabled:false,
      dataset:{}, classList:{toggle() {}, add() {}, remove() {}}, addEventListener() {}, setAttribute() {},
      querySelector() { return null; }, querySelectorAll() { return []; }, focus() {}, scrollIntoView() {} });
    return elements.get(id);
  }
  const tabs = ['list','flash','quiz','mistakes'].map(view => Object.assign(element('tab-' + view), { dataset:{tab:view} }));
  const context = { console, Map, Set, Array, Object, String, Number, Math, JSON,
    document:{ getElementById:element, querySelectorAll:query => query === '[data-tab]' ? tabs : [], addEventListener() {} },
    localStorage:{ getItem(key) { if (blocked) throw Error('blocked'); return store.get(key) || null; },
      setItem(key, value) { if (blocked) throw Error('blocked'); store.set(key, value); } },
    location:{hash:''}, history:{replaceState() {}}, confirm:() => true };
  context.window = context;
  context.addEventListener = () => {};
  context.matchMedia = () => ({matches:true});
  vm.createContext(context);
  vm.runInContext(dataCode, context);
  const hooks = `window.__test = {state, filtered, filtersChanged, startQuiz, startReview, checkBatch, revealBatch,
    chooseMeaning, moveSession, mark, saveInput, validTyped, createQuestion, makeSession, recordResult, persist};`;
  vm.runInContext(appCode.replace(/\}\)\(\);\s*$/, hooks + '\n})();'), context);
  return { context, api:context.__test, element, store, data:context.IELTS_READING_VOCAB };
}

const run = boot();
const { data, api, element } = run;
assert.ok(data.entries.length >= 600);
assert.equal(data.groups.length, 18);
assert.equal(new Set(data.entries.map(e => e.id)).size, data.entries.length);
assert.equal(element('total-count').textContent, String(data.entries.length));
assert.match(element('word-list').innerHTML, /conception/);
assert.match(element('word-list').innerHTML, /개념/);
assert.equal(api.state.view, 'list');
for (const e of data.entries) {
  assert.equal((e.cloze.match(/\{\{blank\}\}/g) || []).length, 1, e.id);
  assert.equal(e.cloze.replace('{{blank}}', e.answer), e.source.context, e.id);
  assert.ok(e.accepts.includes(e.answer), e.id);
  assert.equal(e.source.printedPage, e.source.pdfPage + 1, e.id);
  assert.equal(e.source.url, `assets/ielts/ielts-study-guide.pdf#page=${e.source.pdfPage}`);
  assert.ok(data.groups.some(g => g.id === e.groupId));
}

element('test-filter').value = 'general-a';
api.filtersChanged();
assert.equal(api.filtered().length, 60);
element('passage-filter').value = '14';
api.filtersChanged();
assert.equal(api.filtered().length, 20);
element('word-search').value = '권리';
api.filtersChanged();
assert.ok(api.filtered().length > 0 && api.filtered().length < 20);
element('word-search').value = 'zz-no-such-word';
api.filtersChanged();
assert.equal(api.filtered().length, 0);
assert.equal(element('start-quiz').disabled, true);

element('test-filter').value = 'academic-1';
element('passage-filter').value = '1';
element('word-search').value = '';
api.filtersChanged();
api.startQuiz();
assert.equal(api.state.quiz.questions.length, 5);
api.checkBatch('quiz');
assert.equal(api.state.quiz.questions.filter(q => q.outcome).length, 0, 'Empty answers must not be graded');
function fillSession(scope, wrongFirst = false) {
  const session = scope === 'review' ? api.state.review : api.state.quiz;
  session.batches[session.index].forEach((q, i) => {
    const e = data.entries.find(e => e.id === q.id);
    api.saveInput({ dataset:{scope, question:q.id}, value:wrongFirst && i === 0 ? 'incorrect-example' : '  ' + e.answer.toUpperCase() + '  ' });
  });
}
fillSession('quiz', true);
api.checkBatch('quiz');
assert.equal(api.state.quiz.questions.filter(q => q.outcome === 'correct').length, 4);
assert.equal(Object.keys(api.state.mistakes).length, 1);
const missed = api.state.quiz.questions[0].id;
fillSession('quiz');
api.checkBatch('quiz');
api.revealBatch('quiz');
assert.equal(api.state.quiz.questions.filter(q => q.outcome === 'correct').length, 4, 'Rechecks cannot change first score');
api.mark(data.entries.find(e => e.id === missed), 'known');
assert.ok(api.state.mistakes[missed], 'Marking known cannot clear a quiz mistake');

api.startQuiz();
assert.ok(api.state.mistakes[missed], 'Starting a quiz must preserve the mistake bank');
fillSession('quiz');
api.checkBatch('quiz');
assert.ok(api.state.mistakes[missed], 'Only dedicated review clears a saved mistake');
api.startReview();
fillSession('review');
api.checkBatch('review');
assert.equal(Object.keys(api.state.mistakes).length, 0);

element('quiz-length').value = '10';
api.startQuiz();
const q = api.state.quiz.questions[0];
api.saveInput({dataset:{scope:'quiz', question:q.id}, value:'remember this response'});
api.moveSession('quiz', 1);
api.moveSession('quiz', -1);
assert.equal(api.state.quiz.questions[0].response, 'remember this response', 'Navigation retains drafts');
api.revealBatch('quiz');
assert.equal(api.state.quiz.questions.filter(q => q.outcome === 'correct').length, 0);
assert.equal(Object.keys(api.state.mistakes).length, 5, 'Revealed answers are saved without credit');
api.moveSession('quiz', 1);
api.moveSession('quiz', 1);
assert.equal(api.state.quiz.finished, false, 'An unchecked round cannot finish');

element('quiz-kind').value = 'meaning';
element('quiz-length').value = '5';
api.startQuiz();
const mq = api.state.quiz.questions[0];
const me = data.entries.find(e => e.id === mq.id);
assert.equal(new Set(mq.options).size, 4);
api.chooseMeaning('quiz', mq.options.indexOf(me.meaning));
api.chooseMeaning('quiz', (mq.options.indexOf(me.meaning) + 1) % 4);
assert.equal(mq.outcome, 'correct', 'A second click cannot replace the first answer');
assert.equal(api.state.quiz.questions.filter(q => q.outcome === 'correct').length, 1);

const reloaded = boot(run.store);
assert.equal(Object.keys(reloaded.api.state.mistakes).length, Object.keys(api.state.mistakes).length);
const unavailable = boot(new Map(), true);
assert.equal(unavailable.api.state.storage, false);
assert.match(unavailable.element('storage-status').textContent, /unavailable/);
assert.ok(unavailable.element('word-list').innerHTML.length > 100);
const corrupted = boot(new Map([['englishstudy-ielts-reading-vocabulary-v1', '{invalid']]));
assert.equal(corrupted.api.state.view, 'list');
console.log(`PASS: ${data.entries.length} source-linked entries, filters, typed/choice scoring, reveal, navigation, review, persistence and blocked storage.`);
