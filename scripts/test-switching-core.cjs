'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Core = require('../assets/switching/core.js');
let tests = 0;

const questions = [
  { id: 'single', topic: 'vlan', type: 'single', options: [{ id: 'a' }, { id: 'b' }, { id: 'c' }], answers: ['b'] },
  { id: 'multi', topic: 'trunk', type: 'multi', options: [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }], answers: ['a', 'c'] },
  { id: 'command', topic: 'vlan', type: 'command', accepted: ['show vlan brief', 'sh vlan br'] }
];
const [single, multi, command] = questions;
function test(name, action) {
  try { action(); tests++; process.stdout.write('PASS ' + name + '\n'); }
  catch (error) { process.stderr.write('FAIL ' + name + '\n'); throw error; }
}
function withAnswer(question, answer) { return { ...Core.newAttempt(question), answer }; }
function savedPair(question, result) {
  return { version: 1, records: { [question.id]: result.record }, attempts: { [question.id]: result.attempt },
    lastId: question.id, topic: question.topic, scope: 'all' };
}

test('The core exports the same API as a plain browser script', () => {
  const context = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../assets/switching/core.js'), 'utf8'), context);
  assert.equal(typeof context.SwitchingQuizCore.check, 'function');
});

test('Command normalization ignores prompt, case and ordinary whitespace', () => {
  assert.equal(Core.normalizeCommand(' SW1(config-if)#   SHOW   VLAN  BRIEF '), 'show vlan brief');
  assert.equal(Core.normalizeCommand('R1> Sh VLAN Br'), 'sh vlan br');
  assert.equal(Core.normalizeCommand(123), '');
});

test('Single choice requires exactly one available choice', () => {
  assert.equal(Core.grade(single, []).valid, false);
  assert.equal(Core.grade(single, ['a', 'b']).valid, false);
  assert.equal(Core.grade(single, ['missing']).valid, false);
  assert.equal(Core.grade(single, 'b').valid, false);
  assert.deepEqual(Core.grade(single, ['b']), { valid: true, correct: true, message: 'Correct.' });
  assert.equal(Core.grade(single, ['a']).correct, false);
});

test('Multiselect requires the exact unordered answer set', () => {
  assert.equal(Core.grade(multi, ['c', 'a']).correct, true);
  assert.equal(Core.grade(multi, ['a', 'c']).correct, true);
  const wrong = Core.grade(multi, ['a', 'b']);
  assert.equal(wrong.valid, true); assert.equal(wrong.correct, false);
});

test('Multiselect incomplete, excessive and duplicate selections are not scored', () => {
  for (const answer of [[], ['a'], ['a', 'b', 'c'], ['a', 'a'], ['a', 'unknown']]) {
    assert.equal(Core.grade(multi, answer).valid, false, JSON.stringify(answer));
  }
});

test('An invalid answer key cannot accidentally mark a response correct', () => {
  for (const answers of [[], ['a', 'a'], ['a', 'missing']]) {
    assert.equal(Core.grade({ ...multi, answers }, ['a', 'b']).valid, false);
  }
  assert.equal(Core.grade({ ...single, answers: ['a', 'b'] }, ['a']).valid, false);
});

test('Only listed full commands and aliases pass command questions', () => {
  for (const answer of ['show vlan brief', 'SH VLAN BR', 'SW1# show vlan brief']) {
    assert.equal(Core.grade(command, answer).correct, true);
  }
  for (const answer of ['show vlan', 'show vl br', 'show vlan brief extra', 'show vlan brief;']) {
    const result = Core.grade(command, answer);
    assert.equal(result.valid, true); assert.equal(result.correct, false);
  }
});

test('Blank and multiline command input is not scored', () => {
  for (const answer of ['', ' ', 'SW1#', [], 'show vlan brief\nshow interfaces trunk', 'x'.repeat(513)]) {
    assert.equal(Core.grade(command, answer).valid, false);
  }
});

test('Defaults and invalid checks preserve an unanswered record', () => {
  const record = Core.createRecord();
  const attempt = Core.newAttempt(multi);
  const result = Core.check(multi, record, attempt);
  assert.equal(result.feedback.valid, false);
  assert.deepEqual(result.record, record);
  assert.deepEqual(result.attempt, attempt);
  assert.equal(Core.newAttempt(command).answer, '');
});

test('A correct first answer locks the attempt and records independent success', () => {
  const record = Core.createRecord(); const attempt = withAnswer(single, ['b']);
  const result = Core.check(single, record, attempt);
  assert.deepEqual(result.record, { firstCorrect: true, solved: true, needsReview: false, checks: 1 });
  assert.equal(result.attempt.locked, true); assert.equal(result.attempt.result, 'correct');
  assert.deepEqual(record, Core.createRecord()); assert.equal(attempt.locked, false);
  result.attempt.answer.push('a'); assert.deepEqual(attempt.answer, ['b']);
});

test('A wrong answer enters review and fixes the original first result', () => {
  const first = Core.check(single, Core.createRecord(), withAnswer(single, ['a']));
  assert.deepEqual(first.record, { firstCorrect: false, solved: false, needsReview: true, checks: 1 });
  const second = Core.check(single, first.record, withAnswer(single, ['b']));
  assert.deepEqual(second.record, { firstCorrect: false, solved: true, needsReview: false, checks: 2 });
});

test('Repeated Check on a locked attempt is idempotent', () => {
  for (const answer of [['a'], ['b']]) {
    const first = Core.check(single, Core.createRecord(), withAnswer(single, answer));
    const second = Core.check(single, first.record, first.attempt);
    assert.deepEqual(second, first);
  }
});

test('A later wrong retry marks review but does not erase past completion or first score', () => {
  const first = Core.check(single, Core.createRecord(), withAnswer(single, ['b']));
  const second = Core.check(single, first.record, withAnswer(single, ['a']));
  assert.deepEqual(second.record, { firstCorrect: true, solved: true, needsReview: true, checks: 2 });
});

test('Reveal records assistance without inventing a checked correct answer', () => {
  const result = Core.reveal(single, Core.createRecord(), Core.newAttempt(single));
  assert.deepEqual(result.record, { firstCorrect: false, solved: false, needsReview: true, checks: 0 });
  assert.equal(result.attempt.result, 'revealed'); assert.equal(result.attempt.revealed, true);
  assert.equal(result.attempt.locked, true); assert.deepEqual(result.attempt.answer, []);
  assert.equal(result.feedback.correct, false);
});

test('Checking or revealing an already revealed attempt does not change its result', () => {
  const result = Core.reveal(single, Core.createRecord(), Core.newAttempt(single));
  assert.deepEqual(Core.check(single, result.record, result.attempt), result);
  assert.deepEqual(Core.reveal(single, result.record, result.attempt), result);
});

test('A clean retry after reveal clears review while retaining the assisted first score', () => {
  const revealed = Core.reveal(command, Core.createRecord(), Core.newAttempt(command));
  const correct = Core.check(command, revealed.record, withAnswer(command, 'sh vlan br'));
  assert.deepEqual(correct.record, { firstCorrect: false, solved: true, needsReview: false, checks: 1 });
});

test('Reveal is a no-op after an already checked correct or wrong answer', () => {
  for (const answer of [['a'], ['b']]) {
    const checked = Core.check(single, Core.createRecord(), withAnswer(single, answer));
    assert.deepEqual(Core.reveal(single, checked.record, checked.attempt), checked);
  }
});

test('Summary distinguishes mastered completion, first score and review', () => {
  const wrong = Core.check(single, Core.createRecord(), withAnswer(single, ['a']));
  const fixed = Core.check(single, wrong.record, withAnswer(single, ['b']));
  const assisted = Core.reveal(multi, Core.createRecord(), Core.newAttempt(multi));
  const first = Core.check(command, Core.createRecord(), withAnswer(command, 'show vlan brief'));
  const records = { single: fixed.record, multi: assisted.record, command: first.record, unrelated: first.record };
  assert.deepEqual(Core.summarize(records, questions), { total: 3, completed: 2, firstCorrect: 1, review: 1 });
});

test('Filters combine topic with review and unfinished status', () => {
  const wrong = Core.check(single, Core.createRecord(), withAnswer(single, ['a']));
  const first = Core.check(command, Core.createRecord(), withAnswer(command, 'show vlan brief'));
  const records = { single: wrong.record, command: first.record };
  assert.deepEqual(Core.filterQuestions(questions, records, 'all', 'unfinished').map(q => q.id), ['single', 'multi']);
  assert.deepEqual(Core.filterQuestions(questions, records, 'vlan', 'review').map(q => q.id), ['single']);
  assert.deepEqual(Core.filterQuestions(questions, records, 'trunk', 'review'), []);
});

test('restore(null) creates a complete safe store', () => {
  const state = Core.restore(null, questions);
  assert.equal(state.version, 1); assert.equal(state.lastId, 'single');
  assert.equal(state.topic, 'all'); assert.equal(state.scope, 'all');
  assert.deepEqual(Object.keys(state.records), ['single', 'multi', 'command']);
  assert.deepEqual(state.records.single, Core.createRecord());
  assert.deepEqual(state.attempts.command, Core.newAttempt(command));
});

test('Malformed JSON, excessive input and unsupported versions restore safely', () => {
  const defaults = Core.restore(null, questions);
  for (const raw of ['{bad', 'x'.repeat(1024 * 1024 + 1), [], 123, { version: 2 }, 'null']) {
    assert.deepEqual(Core.restore(raw, questions), defaults);
  }
});

test('Checked correct, wrong and revealed attempts roundtrip through JSON', () => {
  const cases = [
    Core.check(single, Core.createRecord(), withAnswer(single, ['b'])),
    Core.check(single, Core.createRecord(), withAnswer(single, ['a'])),
    Core.reveal(single, Core.createRecord(), Core.newAttempt(single))
  ];
  for (const result of cases) {
    const restored = Core.restore(JSON.stringify(savedPair(single, result)), questions);
    assert.deepEqual(restored.records.single, result.record);
    assert.deepEqual(restored.attempts.single, result.attempt);
  }
});

test('Retry drafts retain previous history and partial multiselect answers', () => {
  const previous = Core.check(multi, Core.createRecord(), withAnswer(multi, ['a', 'b']));
  const raw = savedPair(multi, { record: previous.record, attempt: withAnswer(multi, ['c']) });
  const state = Core.restore(raw, questions);
  assert.deepEqual(state.records.multi, previous.record);
  assert.deepEqual(state.attempts.multi.answer, ['c']);
  assert.equal(state.attempts.multi.locked, false);
});

test('Solved then wrong, and revealed then corrected histories survive reload', () => {
  const first = Core.check(single, Core.createRecord(), withAnswer(single, ['b']));
  const wrong = Core.check(single, first.record, withAnswer(single, ['a']));
  const revealed = Core.reveal(command, Core.createRecord(), Core.newAttempt(command));
  const fixed = Core.check(command, revealed.record, withAnswer(command, 'show vlan brief'));
  for (const [q, result] of [[single, wrong], [command, fixed]]) {
    const state = Core.restore(savedPair(q, result), questions);
    assert.deepEqual(state.records[q.id], result.record);
    assert.deepEqual(state.attempts[q.id], result.attempt);
  }
});

test('Restore drops unknown IDs, properties, topics and scope values', () => {
  const raw = { version: 1, records: { fake: { firstCorrect: true } }, attempts: { fake: {} },
    topic: 'not-a-topic', scope: 'invalid', lastId: 'not-a-question', extra: true };
  const state = Core.restore(raw, questions);
  assert.deepEqual(state, Core.restore(null, questions));
  assert.equal(Object.hasOwn(state.records, 'fake'), false);
});

test('Wrong value types and impossible scoring cannot create success', () => {
  const samples = [
    { firstCorrect: 'true', solved: true, needsReview: false, checks: 1 },
    { firstCorrect: true, solved: true, needsReview: false, checks: 0 },
    { firstCorrect: null, solved: true, needsReview: false, checks: 1 },
    { firstCorrect: true, solved: false, needsReview: false, checks: 1 },
    { firstCorrect: false, solved: false, needsReview: false, checks: 0 },
    { firstCorrect: true, solved: true, needsReview: false, checks: Infinity },
    { firstCorrect: true, solved: true, needsReview: false, checks: 10001 }
  ];
  for (const record of samples) {
    const state = Core.restore({ version: 1, records: { single: record } }, questions);
    assert.deepEqual(state.records.single, Core.createRecord());
    assert.equal(Core.summarize(state.records, questions).firstCorrect, 0);
  }
});

test('A forged correct locked result is regraded and discarded when answers are wrong', () => {
  const legitimate = Core.check(single, Core.createRecord(), withAnswer(single, ['b']));
  const raw = savedPair(single, legitimate);
  raw.attempts.single.answer = ['a'];
  const state = Core.restore(raw, questions);
  assert.deepEqual(state.records.single, Core.createRecord());
  assert.deepEqual(state.attempts.single, Core.newAttempt(single));
});

test('Invalid option IDs and oversized drafts cannot return through storage', () => {
  const raw = { version: 1, attempts: {
    single: withAnswer(single, ['not-an-option']), multi: withAnswer(multi, ['a', 'a']),
    command: withAnswer(command, 'x'.repeat(513))
  } };
  const state = Core.restore(raw, questions);
  for (const question of questions) assert.deepEqual(state.attempts[question.id], Core.newAttempt(question));
});

test('A missing record does not manufacture a score from a claimed correct attempt', () => {
  const raw = { version: 1, attempts: { single: { answer: ['b'], locked: true, revealed: false, result: 'correct' } } };
  const state = Core.restore(raw, questions);
  assert.equal(Core.summarize(state.records, questions).firstCorrect, 0);
  assert.equal(state.attempts.single.locked, false);
});

test('Question IDs cannot pollute prototypes or inflate totals through duplicates', () => {
  const list = [...questions, questions[0], { ...single, id: '__proto__' }, { ...single, id: 'constructor' }];
  const state = Core.restore(JSON.parse('{"version":1,"records":{"__proto__":{"polluted":true}}}'), list);
  assert.equal(Object.prototype.polluted, undefined);
  assert.equal(Object.hasOwn(state.records, '__proto__'), false);
  assert.equal(Core.summarize(state.records, list).total, 3);
});

test('Valid filters and selected question survive reload', () => {
  const state = Core.restore({ version: 1, records: {}, attempts: {}, topic: 'trunk', scope: 'unfinished', lastId: 'multi' }, questions);
  assert.equal(state.topic, 'trunk'); assert.equal(state.scope, 'unfinished'); assert.equal(state.lastId, 'multi');
});

const dataPath = path.join(__dirname, '../assets/switching/data.js');
if (fs.existsSync(dataPath)) {
  const data = require(dataPath);
  test('Question bank has unique IDs and valid topic membership', () => {
    const topics = new Set(data.topics.map(topic => topic.id));
    assert.equal(new Set(data.questions.map(q => q.id)).size, data.questions.length);
    for (const question of data.questions) assert.ok(topics.has(question.topic), question.id);
  });
  for (const question of data.questions) {
    test('Model answer: ' + question.id, () => {
      if (question.type === 'command') {
        assert.ok(question.accepted.length > 0);
        for (const command of question.accepted) {
          assert.equal(Core.grade(question, command).correct, true, question.id + ': ' + command);
        }
      } else {
        assert.equal(Core.grade(question, question.answers).correct, true, question.id);
        assert.equal(Core.grade(question, question.answers.slice().reverse()).correct, true, question.id);
      }
      assert.ok(question.explanation && question.memory, question.id);
    });
  }
} else process.stdout.write('Data integration checks run automatically when assets/switching/data.js is available.\n');

process.stdout.write('\n' + tests + ' tests passed.\n');
