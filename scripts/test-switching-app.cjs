/* Real application event handlers in a small DOM harness.
 * This checks behavior and state persistence, not visual browser layout.
 * Run: node scripts/test-switching-app.cjs
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const Data = require(root + '/assets/switching/data.js');
const Core = require(root + '/assets/switching/core.js');
const html = fs.readFileSync(root + '/ccna-switching.html', 'utf8');
const app = fs.readFileSync(root + '/assets/switching/app.js', 'utf8');
const key = 'englishstudy-ccna-switching-v1';

class Node {
  constructor(tag = 'div') {
    this.tagName = tag.toUpperCase(); this.children = []; this.listeners = {}; this.attributes = {};
    this.hidden = false; this.disabled = false; this.checked = false; this.value = ''; this.className = '';
    this._text = ''; this.focused = false; this.scrolled = false; this.open = false;
    this.classList = {
      add: (...names) => { this.className = [...new Set([...this.className.split(/\s+/).filter(Boolean), ...names])].join(' '); },
      remove: (...names) => { this.className = this.className.split(/\s+/).filter(n => !names.includes(n)).join(' '); },
      contains: name => this.className.split(/\s+/).includes(name)
    };
  }
  get textContent() { return this._text + this.children.map(n => typeof n === 'string' ? n : n.textContent).join(''); }
  set textContent(value) { this._text = String(value); this.children = []; }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = []; this._text = ''; this.append(...nodes); }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name] ?? null; }
  addEventListener(name, fn) { (this.listeners[name] ||= []).push(fn); }
  emit(name, extra = {}) {
    const event = { target: this, preventDefault() {}, ...extra };
    for (const listener of this.listeners[name] || []) listener(event);
  }
  focus() { this.focused = true; }
  scrollIntoView() { this.scrolled = true; }
  showModal() { this.open = true; }
  close() { this.open = false; }
}

function boot({ storage = new Map(), blocked = false, missingData = false } = {}) {
  const nodes = Object.create(null);
  for (const match of html.matchAll(/<([a-z][a-z0-9]*)\b([^>]*\bid="([^"]+)"[^>]*)>/gi)) {
    const node = new Node(match[1]);
    node.id = match[3]; node.hidden = /\bhidden\b/.test(match[2]);
    nodes[node.id] = node;
  }
  const noteButtons = Array.from(html.matchAll(/<button\b[^>]*class="[^"]*topic-practice[^"]*"[^>]*data-topic="([^"]+)"[^>]*>/g), match => {
    const node = new Node('button'); node.setAttribute('data-topic', match[1]); return node;
  });
  const window = { SwitchingQuizCore: Core, SwitchingStudyData: missingData ? null : Data };
  const document = {
    getElementById: id => nodes[id],
    createElement: tag => new Node(tag),
    querySelectorAll: selector => {
      assert.equal(selector, '.topic-practice', 'Harness needs to model selector ' + selector);
      return noteButtons;
    }
  };
  const localStorage = {
    getItem: name => { if (blocked) throw Error('Storage blocked'); return storage.get(name) ?? null; },
    setItem: (name, value) => { if (blocked) throw Error('Storage blocked'); storage.set(name, value); }
  };
  vm.runInNewContext(app, { window, document, localStorage, console });
  const $ = id => { assert.ok(nodes[id], 'Missing HTML ID: ' + id); return nodes[id]; };
  const click = id => $(id).emit('click');
  const select = id => { $('question-select').value = id; $('question-select').emit('change'); };
  const filter = (name, value) => { $(name + '-filter').value = value; $(name + '-filter').emit('change'); };
  const inputs = () => $('option-list').children.map(label => label.children.find(child => child.tagName === 'INPUT'));
  const choose = (id, checked = true) => {
    const options = inputs(); const input = options.find(option => option.value === id);
    assert.ok(input, 'Missing option: ' + id); assert.equal(input.disabled, false, 'Option is locked: ' + id);
    if (input.type === 'radio' && checked) options.forEach(option => { option.checked = false; });
    input.checked = checked; input.emit('change');
  };
  const type = text => { $('command-input').value = text; $('command-input').emit('input'); };
  const submit = () => $('answer-form').emit('submit');
  const saved = () => JSON.parse(storage.get(key));
  const solve = question => {
    if (question.type === 'command') type(question.accepted.at(-1));
    else question.answers.forEach(id => choose(id));
    submit();
  };
  return { $, click, select, filter, choose, type, submit, saved, solve, inputs, storage, noteButtons };
}

let tests = 0;
function test(name, action) {
  try { action(); tests++; process.stdout.write('PASS ' + name + '\n'); }
  catch (error) { process.stderr.write('FAIL ' + name + '\n'); throw error; }
}
const first = Data.questions[0];
const single = Data.questions.find(q => q.type === 'single');
const multi = Data.questions.find(q => q.type === 'multi' && q.answers.length === 2);
const command = Data.questions.find(q => q.type === 'command');

test('Actual app boots with all 32 questions, topic buttons and starting question', () => {
  const a = boot();
  assert.equal(a.$('quiz-workspace').hidden, false);
  assert.equal(a.$('question-select').children.length, 32);
  assert.equal(a.$('question-title').textContent, first.prompt);
  assert.equal(a.noteButtons.length, Data.topics.length);
  assert.equal(a.$('previous').disabled, true);
  assert.equal(a.$('stat-completed').textContent, '0 / 32');
});

test('Exactly-two checkbox question does not score zero, one or three selections', () => {
  const a = boot(); a.select(multi.id);
  assert.ok(a.inputs().every(input => input.type === 'checkbox'));
  a.submit(); assert.match(a.$('answer-feedback').textContent, /not been scored/);
  a.choose(multi.answers[0]); a.submit();
  assert.match(a.$('selection-count').textContent, /1 of 2/);
  assert.equal(a.saved().records[multi.id].firstCorrect, null);
  assert.equal(a.saved().attempts[multi.id].locked, false);
  a.choose(multi.answers[1]);
  const extra = multi.options.find(option => !multi.answers.includes(option.id)).id;
  a.choose(extra); a.submit();
  assert.equal(a.saved().records[multi.id].checks, 0);
  assert.equal(a.$('check-answer').disabled, false);
  a.choose(extra, false); a.submit();
  assert.equal(a.saved().records[multi.id].firstCorrect, true);
  assert.equal(a.saved().records[multi.id].checks, 1);
});

test('Checked answers lock controls and duplicate submit cannot score twice', () => {
  const a = boot(); a.select(single.id); a.solve(single);
  const original = a.saved();
  assert.equal(a.$('check-answer').disabled, true);
  assert.equal(a.$('reveal-answer').disabled, true);
  assert.ok(a.inputs().every(input => input.disabled));
  a.submit(); a.click('reveal-answer');
  assert.deepEqual(a.saved().records[single.id], original.records[single.id]);
  assert.deepEqual(a.saved().attempts[single.id], original.attempts[single.id]);
  assert.ok(a.$('answer-feedback').focused);
});

test('Wrong answer, retry and correct answer retain the fixed first score', () => {
  const a = boot(); a.select(single.id);
  a.choose(single.options.find(option => !single.answers.includes(option.id)).id); a.submit();
  assert.match(a.$('answer-feedback').className, /wrong/);
  assert.equal(a.saved().records[single.id].needsReview, true);
  a.click('retry-question'); assert.equal(a.$('check-answer').disabled, false);
  assert.equal(a.saved().records[single.id].needsReview, true);
  a.solve(single);
  assert.deepEqual(a.saved().records[single.id], { firstCorrect: false, solved: true, needsReview: false, checks: 2 });
  assert.equal(a.$('stat-first').textContent, '0 / 32');
});

test('Reveal and clean retry update review without manufacturing first-try credit', () => {
  const a = boot(); a.select(multi.id); a.click('reveal-answer');
  assert.equal(a.saved().records[multi.id].firstCorrect, false);
  assert.equal(a.saved().records[multi.id].solved, false);
  assert.equal(a.saved().records[multi.id].checks, 0);
  assert.equal(a.$('stat-review').textContent, '1');
  assert.match(a.$('answer-feedback').textContent, /Answer shown/);
  a.click('retry-question'); a.solve(multi);
  assert.equal(a.saved().records[multi.id].needsReview, false);
  assert.equal(a.$('stat-completed').textContent, '1 / 32');
  assert.equal(a.$('stat-first').textContent, '0 / 32');
});

test('Typed commands accept common aliases, case, spacing and an IOS prompt', () => {
  const a = boot(); a.select(command.id);
  assert.equal(a.$('answer-options').hidden, true);
  assert.equal(a.$('command-answer').hidden, false);
  a.type(''); a.submit(); assert.equal(a.saved().records[command.id].checks, 0);
  const alias = command.accepted.at(-1).toUpperCase().replace(/ /g, '  ');
  a.type('SW1#   ' + alias); a.submit();
  assert.equal(a.saved().records[command.id].firstCorrect, true);
  assert.equal(a.$('command-input').disabled, true);
});

test('In-progress checkbox selection survives a reload', () => {
  let a = boot(); a.select(multi.id); a.choose(multi.answers[0]);
  a = boot({ storage: a.storage });
  assert.equal(a.$('question-title').textContent, multi.prompt);
  assert.equal(a.inputs().find(input => input.value === multi.answers[0]).checked, true);
  assert.equal(a.$('check-answer').disabled, false);
  assert.equal(a.saved().records[multi.id].checks, 0);
  a.choose(multi.answers[1]); a.submit();
  assert.equal(a.saved().records[multi.id].solved, true);
});

test('Draft command and checked explanation survive reload', () => {
  let a = boot(); a.select(command.id); a.type(command.accepted[0]);
  a = boot({ storage: a.storage });
  assert.equal(a.$('command-input').value, command.accepted[0]);
  assert.equal(a.$('command-input').disabled, false);
  a.submit(); a = boot({ storage: a.storage });
  assert.equal(a.$('command-input').disabled, true);
  assert.ok(a.$('answer-feedback').textContent.includes(command.explanation));
  assert.equal(a.saved().records[command.id].checks, 1);
});

test('Revealed state persists until a clean retry', () => {
  let a = boot(); a.select(single.id); a.click('reveal-answer');
  a = boot({ storage: a.storage });
  assert.equal(a.saved().attempts[single.id].result, 'revealed');
  assert.match(a.$('answer-feedback').textContent, /Answer shown/);
  a.click('retry-question'); a.solve(single);
  assert.equal(a.saved().records[single.id].firstCorrect, false);
  assert.equal(a.saved().records[single.id].needsReview, false);
});

test('Topic, review and unfinished filters produce the expected options and empty state', () => {
  const a = boot();
  for (const topic of Data.topics) {
    a.filter('topic', topic.id);
    assert.equal(a.$('question-select').children.length, Data.questions.filter(q => q.topic === topic.id).length);
  }
  a.filter('topic', 'all'); a.filter('scope', 'review');
  assert.equal(a.$('empty-state').hidden, false);
  assert.equal(a.$('question-workspace').hidden, true);
  assert.equal(a.$('next').disabled, true);
  a.click('show-all'); a.select(single.id); a.click('reveal-answer');
  a.filter('scope', 'review'); assert.equal(a.$('question-select').children.length, 1);
  a.click('retry-question'); a.solve(single);
  a.filter('scope', 'review'); assert.equal(a.$('empty-state').hidden, false);
  a.click('show-all'); a.filter('scope', 'unfinished');
  assert.equal(a.$('question-select').children.length, 31);
  assert.ok(!a.$('question-select').children.some(option => option.value === single.id));
});

test('Practise-this-topic buttons set topic scope and move to quiz', () => {
  const a = boot();
  for (const button of a.noteButtons) {
    button.emit('click');
    const topic = button.getAttribute('data-topic');
    assert.equal(a.$('topic-filter').value, topic);
    assert.equal(a.$('scope-filter').value, 'all');
    assert.ok(a.$('quiz').scrolled);
    assert.equal(a.$('question-select').children.length, Data.questions.filter(q => q.topic === topic).length);
  }
});

test('Manual navigation and shuffle keep unique valid questions', () => {
  const a = boot(); a.click('next');
  assert.equal(a.$('question-title').textContent, Data.questions[1].prompt);
  a.click('previous'); assert.equal(a.$('question-title').textContent, first.prompt);
  a.select(Data.questions.at(-1).id); assert.equal(a.$('next').disabled, true);
  a.click('shuffle');
  assert.equal(new Set(a.$('question-select').children.map(option => option.value)).size, Data.questions.length);
  assert.equal(a.$('previous').disabled, true);
});

test('All 32 model answers pass through real UI event handlers', () => {
  const a = boot();
  for (const question of Data.questions) {
    a.select(question.id); a.solve(question);
    assert.equal(a.saved().records[question.id].solved, true, question.id);
    assert.equal(a.saved().records[question.id].firstCorrect, true, question.id);
    assert.equal(a.saved().attempts[question.id].result, 'correct', question.id);
    assert.ok(a.$('answer-feedback').textContent.includes(question.explanation), question.id);
    assert.ok(a.$('answer-feedback').textContent.includes(question.memory), question.id);
  }
  assert.equal(a.$('stat-completed').textContent, '32 / 32');
  assert.equal(a.$('stat-first').textContent, '32 / 32');
  assert.equal(a.$('stat-review').textContent, '0');
  a.filter('scope', 'unfinished'); assert.equal(a.$('empty-state').hidden, false);
});

test('Reset cancellation retains progress; confirmed reset affects only this lesson', () => {
  const a = boot(); a.solve(first);
  a.storage.set('another-study-page', 'keep this');
  a.storage.set('englishstudy-ccna-discovery-v1', 'existing CDP progress');
  a.click('reset-progress'); assert.equal(a.$('reset-dialog').open, true);
  a.click('cancel-reset'); assert.equal(a.$('reset-dialog').open, false);
  assert.equal(a.$('stat-completed').textContent, '1 / 32');
  a.click('reset-progress'); a.click('confirm-reset');
  assert.equal(a.$('reset-dialog').open, false);
  assert.equal(a.$('stat-completed').textContent, '0 / 32');
  assert.equal(a.$('stat-first').textContent, '0 / 32');
  assert.equal(a.storage.get('another-study-page'), 'keep this');
  assert.equal(a.storage.get('englishstudy-ccna-discovery-v1'), 'existing CDP progress');
  assert.equal(a.saved().attempts[first.id].locked, false);
});

test('Blocked browser storage still permits answering and review', () => {
  const a = boot({ blocked: true });
  assert.match(a.$('storage-status').textContent, /unavailable/);
  a.select(single.id); a.click('reveal-answer');
  assert.equal(a.$('stat-review').textContent, '1');
  a.click('retry-question'); a.solve(single);
  assert.equal(a.$('stat-completed').textContent, '1 / 32');
  assert.equal(a.$('stat-review').textContent, '0');
  assert.equal(a.storage.size, 0);
});

test('Corrupt saved data falls back to a working unanswered quiz', () => {
  for (const raw of ['{not json', JSON.stringify({ version: 1, records: { [first.id]: { firstCorrect: 'true' } }, attempts: [] })]) {
    const storage = new Map([[key, raw]]); const a = boot({ storage });
    assert.equal(a.$('stat-first').textContent, '0 / 32');
    a.solve(first); assert.equal(a.$('stat-completed').textContent, '1 / 32');
  }
});

test('Missing question data displays the load error without showing a broken quiz', () => {
  const a = boot({ missingData: true });
  assert.equal(a.$('boot-error').hidden, false);
  assert.equal(a.$('quiz-workspace').hidden, true);
});

process.stdout.write('\n' + tests + ' app event integration checks passed. These do not test visual browser rendering.\n');
