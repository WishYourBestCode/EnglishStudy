#!/usr/bin/env node
/* Run with: node scripts/test-troubleshooting-interface.cjs
 * Exercises the real lesson handlers in a small DOM harness. This checks data,
 * filtering and persistence behavior; it is not a browser layout test.
 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'it-troubleshooting-memory.html'), 'utf8');
const appCode = fs.readFileSync(path.join(ROOT, 'assets/troubleshooting/app.js'), 'utf8');
const dataCode = fs.readFileSync(path.join(ROOT, 'assets/troubleshooting/data.js'), 'utf8');
const dataContext = {window:{}};
vm.runInNewContext(dataCode, dataContext);
const data = JSON.parse(JSON.stringify(dataContext.window.IT_MEMORY_DATA));
const KEY = 'englishstudy-it-memory-v1';
const SCHEMA = 'englishstudy-it-memory';

function attributes(text) {
  const result = {};
  for (const match of text.matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g)) {
    result[match[1]] = match[2] ?? match[3] ?? '';
  }
  return result;
}

function harness({hash = '', saved, blocked = false} = {}) {
  const elements = new Map();
  const allElements = [];
  const downloads = [];
  const blobs = new Map();
  const errors = [];
  const windowEvents = new Map();
  let storage = new Map(saved ? [[KEY, JSON.stringify(saved)]] : []);
  storage.set('unrelated-study-progress', 'keep this');
  const document = {activeElement:null};

  class Element {
    constructor(tag = 'div', attrs = {}) {
      this.tagName = tag.toUpperCase();
      this.attrs = {...attrs};
      this.id = attrs.id || '';
      this.className = attrs.class || '';
      this.hidden = 'hidden' in attrs;
      this.disabled = 'disabled' in attrs;
      this.open = 'open' in attrs;
      this.checked = 'checked' in attrs;
      this.value = attrs.value || '';
      this.dataset = {};
      for (const [name, value] of Object.entries(attrs)) {
        if (name.startsWith('data-')) this.dataset[name.slice(5).replace(/-([a-z])/g, (_,c) => c.toUpperCase())] = value;
      }
      this.children = [];
      this.events = new Map();
      this.textContent = '';
      this._html = '';
      this.classList = {
        contains: name => this.className.split(/\s+/).includes(name),
        add: name => { if (!this.classList.contains(name)) this.className += ' ' + name; },
        remove: name => { this.className = this.className.split(/\s+/).filter(c => c !== name).join(' '); },
        toggle: (name, force) => { const set = force ?? !this.classList.contains(name); this.classList[set ? 'add' : 'remove'](name); return set; }
      };
    }
    set innerHTML(value) {
      this._html = String(value);
      if (this.id === 'answer-options') {
        this.children = [...this._html.matchAll(/<label\b([^>]*)>([\s\S]*?)<\/label>/g)].map(match => {
          const label = new Element('label', attributes(match[1]));
          const input = match[2].match(/<input\b([^>]*)>/);
          if (input) label.children = [new Element('input', attributes(input[1]))];
          return label;
        });
      }
    }
    get innerHTML() { return this._html; }
    setAttribute(name, value) { this.attrs[name] = String(value); }
    getAttribute(name) { return this.attrs[name] ?? null; }
    addEventListener(name, callback) {
      if (!this.events.has(name)) this.events.set(name, []);
      this.events.get(name).push(callback);
    }
    matches(selector) {
      if (selector === 'input[name=answer]' || selector === 'input[name="answer"]') return this.tagName === 'INPUT' && this.attrs.name === 'answer';
      if (selector === 'input') return this.tagName === 'INPUT';
      if (selector.startsWith('.')) return this.classList.contains(selector.slice(1));
      const attr = selector.match(/^\[([\w-]+)(?:=["']?([^"'\]]+)["']?)?\]$/);
      return !!attr && attr[1] in this.attrs && (attr[2] === undefined || this.attrs[attr[1]] === attr[2]);
    }
    closest(selector) { return this.matches(selector) ? this : null; }
    querySelectorAll(selector) {
      return this.children.flatMap(child => [child, ...child.querySelectorAll('*')]).filter(child => selector === '*' || child.matches(selector));
    }
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
    appendChild(child) { this.children.push(child); child.parentElement = this; return child; }
    remove() { this.removed = true; }
    click() { if (this.tagName === 'A' && this.download) downloads.push({name:this.download, blob:blobs.get(this.href)}); return emit(this, 'click'); }
    focus() { document.activeElement = this; }
    scrollIntoView() { this.scrolled = true; }
    showModal() { this.open = true; }
    close() { this.open = false; }
  }

  for (const match of html.matchAll(/<([a-z][\w-]*)\b([^>]*)>/gi)) {
    const attrs = attributes(match[2]);
    const element = new Element(match[1], attrs);
    allElements.push(element);
    if (element.id) {
      assert(!elements.has(element.id), 'HTML IDs must be unique: ' + element.id);
      elements.set(element.id, element);
    }
  }
  document.getElementById = id => elements.get(id) || null;
  document.querySelectorAll = selector => allElements.filter(element => element.matches(selector));
  document.querySelector = selector => document.querySelectorAll(selector)[0] || null;
  document.createElement = tag => new Element(tag);
  document.body = new Element('body');
  elements.get('quiz-topic').value = 'all';
  elements.get('issue-category').value = 'all';

  const location = {hash};
  const context = {
    window:{IT_MEMORY_DATA:JSON.parse(JSON.stringify(data)), location, console:{error:(...args) => errors.push(args)},
      matchMedia:() => ({matches:true}), confirm:() => false,
      addEventListener:(name, callback) => { if (!windowEvents.has(name)) windowEvents.set(name, []); windowEvents.get(name).push(callback); }},
    document, location, navigator:{}, Blob,
    URL:{createObjectURL:blob => { const url = 'blob:test-' + blobs.size; blobs.set(url,blob); return url; }, revokeObjectURL:() => {}},
    localStorage:{getItem:key => { if (blocked) throw new Error('Storage blocked'); return storage.get(key) ?? null; },
      setItem:(key,value) => { if (blocked) throw new Error('Storage blocked'); storage.set(key,String(value)); }},
    setTimeout:() => 0, clearTimeout:() => {},
    console:{error:(...args) => errors.push(args)},
  };
  context.window.setTimeout = context.setTimeout;
  context.window.history = context.history = {replaceState:(_state,_title,url) => { location.hash = String(url).includes('#') ? '#' + String(url).split('#')[1] : ''; }};
  vm.runInNewContext(appCode, context, {filename:'assets/troubleshooting/app.js'});

  function get(id) { const element = elements.get(id); assert(element, 'Expected real HTML element #' + id); return element; }
  async function emit(target, name, details = {}) {
    if (typeof target === 'string') target = get(target);
    const event = {target, preventDefault(){}, ...details};
    await Promise.all((target.events.get(name) || []).map(callback => callback(event)));
  }
  async function choose(index) {
    const input = get('answer-options').querySelectorAll('input')[index];
    assert(input, 'Rendered answer choice exists');
    for (const sibling of get('answer-options').querySelectorAll('input')) sibling.checked = sibling === input;
    await emit('answer-options', 'change', {target:input});
  }
  function progress() { return JSON.parse(storage.get(KEY)); }
  function currentQuestion() {
    return data.questions.find(question => question.prompt === get('question-prompt').textContent);
  }
  async function selectTopic(topic, mode = 'all') {
    get('quiz-topic').value = topic;
    await emit('quiz-topic', 'change');
    await emit('mode-' + mode, 'click');
  }
  async function importBackup(backup) {
    const text = typeof backup === 'string' ? backup : JSON.stringify(backup);
    get('import-file').files = [{size:Buffer.byteLength(text), text:async () => text}];
    await emit('import-file', 'change');
  }
  assert.deepEqual(errors, [], 'App should initialize without a caught error');
  assert.equal(get('boot-error').hidden, true, 'No initialization warning');
  return {get, emit, choose, progress, currentQuestion, selectTopic, importBackup, downloads, storage, location, windowEvents, document};
}

function wrongRecord(question, attempts = 3) {
  return {firstResult:'wrong', attempts, review:true, selected:(question.correct + 1) % question.options.length, checked:true, assisted:false, revealed:false, correct:false};
}

async function main() {
  const oldIds = [...Array.from({length:36}, (_,i) => 'ccna' + String(i + 1).padStart(2,'0')), ...Array.from({length:10}, (_,i) => 'work' + String(i + 1).padStart(2,'0'))];
  assert.equal(data.questions.length, 66, '46 retained + 20 new questions');
  assert.equal(new Set(data.questions.map(q => q.id)).size, data.questions.length, 'No duplicate progress IDs');
  assert(oldIds.every(id => data.questions.some(q => q.id === id)), 'All old progress IDs remain recognized');
  const newQuestions = data.questions.filter(q => q.focus === 'interface');
  assert.equal(newQuestions.length, 20);
  assert.deepEqual(newQuestions.map(q => q.id).sort(), Array.from({length:20}, (_,i) => 'iface' + String(i+1).padStart(2,'0')));
  assert.equal(data.questions.filter(q => q.topic === 'CCNA').length, 56);
  const sources = new Set(data.sources.map(source => source.id));
  for (const question of data.questions) {
    assert.equal(question.options.length, 4, question.id + ' choices');
    assert(Number.isInteger(question.correct) && question.correct >= 0 && question.correct < question.options.length, question.id + ' answer');
    assert.equal(question.whyOthers.length, question.options.length, question.id + ' reasons');
    for (const field of ['prompt','hint','explanation','hook']) assert.equal(typeof question[field], 'string', question.id + ' ' + field);
    assert(question.sourceIds.every(id => sources.has(id)), question.id + ' source references');
  }
  assert.match(html, /<option\s+value="interface"/);
  assert.match(html, /<details\b[^>]*id="interface-guide"/);
  assert.match(html, /id="practice-interfaces"/);

  const page = harness({hash:'#interfaces'});
  assert.equal(page.get('quiz-topic').value, 'interface', 'Direct link selects the new topic');
  assert.equal(page.get('panel-practice').hidden, false, 'Direct link opens practice');
  assert.equal(page.get('interface-guide').open, true, 'Direct link opens the reading guide');
  assert.equal(page.get('practice-interfaces').hidden, false, 'Interactive practice button becomes available');
  assert.equal(page.get('mode-all').getAttribute('aria-pressed'), 'true');
  assert.match(page.get('question-position').textContent, /\/ 20$/);

  const seen = new Set();
  for (let i = 0; i < 20; i++) {
    const question = page.currentQuestion();
    assert.equal(question.focus, 'interface');
    seen.add(question.id);
    assert.equal(page.get('answer-options').querySelectorAll('input').length, 4);
    await page.emit('next-question', 'click');
  }
  assert.equal(seen.size, 20, 'All 20 questions can be reached without duplicates');
  assert.equal(page.currentQuestion().id, newQuestions[0].id, 'Last next returns to first in all mode');
  for (const [topic, count] of [['fcs',8],['queue',8],['CCNA',56],['Work tickets',10],['all',66]]) {
    await page.selectTopic(topic);
    assert.match(page.get('question-position').textContent, new RegExp('/ ' + String(count).padStart(2,'0') + '$'), topic + ' preserved');
  }
  await page.emit('practice-interfaces', 'click');
  assert.equal(page.get('quiz-topic').value, 'interface');
  assert.equal(page.get('mode-five').getAttribute('aria-pressed'), 'true');
  assert.match(page.get('question-position').textContent, /\/ 05$/);
  assert.equal(page.document.activeElement.id, 'question-prompt', 'Practice action moves focus to the question');
  assert.equal(page.get('interface-guide').open, false, 'Practice action closes the long guide');
  page.location.hash = '#interfaces';
  await Promise.all((page.windowEvents.get('hashchange') || []).map(callback => callback()));
  assert.equal(page.get('mode-all').getAttribute('aria-pressed'), 'true', 'Following the topic link again restores all-question mode');
  assert.equal(page.get('interface-guide').open, true, 'Following the topic link again reopens the guide');
  await page.selectTopic('queue');
  await page.emit('study-tabs', 'click', {target:page.get('tab-start')});
  assert.equal(page.get('panel-practice').hidden, true, 'User can return to Start while the topic hash remains');
  page.get('interface-guide').open = false;
  let prevented = false;
  await page.emit('open-interfaces', 'click', {preventDefault(){ prevented = true; }});
  assert.equal(prevented, true, 'Existing topic hash is handled without relying on another hashchange');
  assert.equal(page.get('panel-practice').hidden, false, 'Same-hash intro link returns to practice');
  assert.equal(page.get('quiz-topic').value, 'interface', 'Same-hash intro link restores the interface topic');
  assert.equal(page.get('mode-all').getAttribute('aria-pressed'), 'true');
  assert.match(page.get('question-position').textContent, /\/ 20$/);
  assert.equal(page.get('interface-guide').open, true, 'Same-hash intro link reopens the reading guide');

  await page.selectTopic('interface');
  const first = page.currentQuestion();
  await page.choose((first.correct + 1) % 4);
  await page.emit('answer-form', 'submit');
  assert.equal(page.progress().answers[first.id].attempts, 1);
  assert.equal(page.progress().answers[first.id].review, true);
  assert.equal(page.progress().answers[first.id].firstResult, 'wrong');
  await page.emit('answer-form', 'submit');
  await page.emit('next-question', 'click');
  await page.emit('previous-question', 'click');
  assert.equal(page.progress().answers[first.id].attempts, 1, 'Repeated check and navigation do not add attempts');
  await page.emit('retry-question', 'click');
  await page.choose(first.correct);
  await page.emit('answer-form', 'submit');
  assert.equal(page.progress().answers[first.id].attempts, 2);
  assert.equal(page.progress().answers[first.id].firstResult, 'wrong', 'Retry preserves the first result');
  assert.equal(page.progress().answers[first.id].review, false, 'Fresh correct retry clears review');

  await page.emit('next-question', 'click');
  const hinted = page.currentQuestion();
  await page.emit('show-hint', 'click');
  await page.choose(hinted.correct);
  await page.emit('answer-form', 'submit');
  assert.equal(page.progress().answers[hinted.id].firstResult, 'assisted');
  assert.equal(page.progress().answers[hinted.id].review, true, 'Hint-assisted answers remain for review');
  await page.emit('mode-review', 'click');
  assert.equal(page.currentQuestion().id, hinted.id, 'New questions participate in mistakes-only practice');

  const oldQuestion = data.questions.find(q => q.id === 'ccna01');
  const oldBackup = {schema:SCHEMA, version:1, answers:{ccna01:wrongRecord(oldQuestion,3)}};
  const restored = harness({saved:oldBackup});
  assert.deepEqual(restored.progress().answers.ccna01, oldBackup.answers.ccna01, 'Existing saved answers survive initialization');
  assert.match(restored.get('stat-attempted').textContent, /^1 \/ 66$/);
  await restored.selectTopic('interface');
  const newQuestion = restored.currentQuestion();
  await restored.choose(newQuestion.correct);
  await restored.emit('answer-form','submit');
  assert.deepEqual(restored.progress().answers.ccna01, oldBackup.answers.ccna01, 'Answering new content preserves old history');
  await restored.emit('export-progress','click');
  assert.equal(restored.downloads.length, 1, 'Export offers a downloadable file');
  assert.match(restored.downloads[0].name, /\.json$/);
  const exported = JSON.parse(await restored.downloads[0].blob.text());
  assert.deepEqual(exported.answers, restored.progress().answers, 'Export includes old and new answers');
  const imported = harness();
  await imported.importBackup(exported);
  assert.deepEqual(imported.progress().answers, exported.answers, 'Backup round-trip retains all answer fields');
  const beforeBadImport = imported.progress();
  await imported.importBackup({...exported, answers:{iface01:{...exported.answers.iface01, selected:99}}});
  assert.deepEqual(imported.progress(), beforeBadImport, 'Invalid choice index leaves saved progress unchanged');
  await imported.importBackup(oldBackup);
  assert.deepEqual(imported.progress().answers.ccna01, oldBackup.answers.ccna01, 'Original version-1 backups still import');
  assert.equal(imported.storage.get('unrelated-study-progress'), 'keep this', 'Other lesson storage is untouched');

  const blockedPage = harness({hash:'#interfaces', blocked:true});
  assert.match(blockedPage.get('storage-note').textContent, /storage is unavailable/i);
  const blockedQuestion = blockedPage.currentQuestion();
  await blockedPage.choose(blockedQuestion.correct);
  await blockedPage.emit('answer-form','submit');
  assert.match(blockedPage.get('quiz-feedback').textContent, /^Correct\./, 'Blocked browser storage does not prevent practice');
  await blockedPage.emit('export-progress','click');
  assert.equal(blockedPage.downloads.length,1, 'File export remains available when browser storage is blocked');

  console.log('PASS: 66-question schema, 20 interface questions, deep link, topic filters, practice navigation, attempt locks, review, old progress, JSON round-trip, invalid import and blocked storage.');
}

main().catch(error => { console.error(error); process.exitCode = 1; });
