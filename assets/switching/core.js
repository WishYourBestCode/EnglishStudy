(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SwitchingQuizCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const maxCommandLength = 512;
  const copyAnswer = answer => Array.isArray(answer) ? answer.slice() : answer;
  const copyRecord = record => ({ ...createRecord(), ...(record || {}) });
  const copyAttempt = (question, attempt) => ({ ...newAttempt(question), ...(attempt || {}),
    answer: copyAnswer(attempt ? attempt.answer : newAttempt(question).answer) });

  function normalizeCommand(value) {
    if (typeof value !== 'string') return '';
    return value.trim()
      .replace(/^[a-z0-9_.:-]+(?:\([a-z0-9-]+\))?[#>]\s*/i, '')
      .replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function grade(question, answer) {
    if (!question || !['single', 'multi', 'command'].includes(question.type)) {
      return { valid: false, correct: false, message: 'This question is unavailable.' };
    }
    if (question.type === 'command') {
      if (typeof answer !== 'string' || !normalizeCommand(answer)) {
        return { valid: false, correct: false, message: 'Type a command before checking your answer.' };
      }
      if (answer.length > maxCommandLength || /[\r\n]/.test(answer.trim())) {
        return { valid: false, correct: false, message: 'Enter one command, up to 512 characters.' };
      }
      const accepted = Array.isArray(question.accepted) ? question.accepted : [];
      const correct = accepted.some(command => typeof command === 'string'
        && normalizeCommand(command) === normalizeCommand(answer));
      return { valid: true, correct, message: correct ? 'Correct.' : 'Not quite. Review the explanation, then try again.' };
    }
    const optionList = Array.isArray(question.options) ? question.options : [];
    const options = new Set(optionList.map(option => option.id));
    const expected = Array.isArray(question.answers) ? question.answers : [];
    if (!expected.length || new Set(expected).size !== expected.length || options.size !== optionList.length
      || expected.some(id => typeof id !== 'string' || !options.has(id))
      || (question.type === 'single' && expected.length !== 1)) {
      return { valid: false, correct: false, message: 'This question is unavailable.' };
    }
    const required = question.type === 'single' ? 1 : expected.length;
    if (!Array.isArray(answer) || answer.some(id => typeof id !== 'string' || !options.has(id))) {
      return { valid: false, correct: false, message: 'Choose from the available answers.' };
    }
    if (new Set(answer).size !== answer.length) {
      return { valid: false, correct: false, message: 'Select each answer only once.' };
    }
    if (answer.length !== required) {
      return { valid: false, correct: false, message: required === 1
        ? 'Choose one answer before checking.' : 'Select exactly ' + required + ' answers before checking.' };
    }
    const correct = expected.length === answer.length && expected.every(id => answer.includes(id));
    return { valid: true, correct, message: correct ? 'Correct.' : 'Not quite. Review the explanation, then try again.' };
  }

  function createRecord() {
    return { firstCorrect: null, solved: false, needsReview: false, checks: 0 };
  }

  function newAttempt(question) {
    return { answer: question && question.type === 'command' ? '' : [],
      locked: false, revealed: false, result: null };
  }

  function lockedFeedback(attempt) {
    return { valid: true, correct: attempt.result === 'correct', message: attempt.result === 'revealed'
      ? 'Answer revealed. Retry to test your memory.'
      : attempt.result === 'correct' ? 'Correct.' : 'Not quite. Review the explanation, then try again.' };
  }

  function check(question, record, attempt) {
    const nextRecord = copyRecord(record);
    const nextAttempt = copyAttempt(question, attempt);
    if (nextAttempt.locked) return { record: nextRecord, attempt: nextAttempt, feedback: lockedFeedback(nextAttempt) };
    const feedback = grade(question, nextAttempt.answer);
    if (!feedback.valid) return { record: nextRecord, attempt: nextAttempt, feedback };
    if (nextRecord.firstCorrect === null) nextRecord.firstCorrect = feedback.correct;
    nextRecord.checks += 1;
    nextRecord.solved = nextRecord.solved || feedback.correct;
    nextRecord.needsReview = !feedback.correct;
    nextAttempt.locked = true;
    nextAttempt.result = feedback.correct ? 'correct' : 'incorrect';
    return { record: nextRecord, attempt: nextAttempt, feedback };
  }

  function reveal(question, record, attempt) {
    const nextRecord = copyRecord(record);
    const nextAttempt = copyAttempt(question, attempt);
    // Once checked, changing the display must not rewrite the attempt or its score.
    if (nextAttempt.locked) return { record: nextRecord, attempt: nextAttempt, feedback: lockedFeedback(nextAttempt) };
    if (nextRecord.firstCorrect === null) nextRecord.firstCorrect = false;
    nextRecord.needsReview = true;
    nextAttempt.locked = true;
    nextAttempt.revealed = true;
    nextAttempt.result = 'revealed';
    return { record: nextRecord, attempt: nextAttempt, feedback: lockedFeedback(nextAttempt) };
  }

  function safeQuestions(questions) {
    const used = new Set();
    return (Array.isArray(questions) ? questions : []).slice(0, 1000).filter(question => {
      if (!question || typeof question.id !== 'string' || !question.id || question.id.length > 128
        || ['__proto__', 'prototype', 'constructor'].includes(question.id) || used.has(question.id)) return false;
      used.add(question.id);
      return true;
    });
  }

  function validRecord(value) {
    if (!isObject(value) || ![null, true, false].includes(value.firstCorrect)
      || typeof value.solved !== 'boolean' || typeof value.needsReview !== 'boolean'
      || !Number.isInteger(value.checks) || value.checks < 0 || value.checks > 10000) return false;
    if (value.firstCorrect === null) {
      return value.checks === 0 && !value.solved && !value.needsReview;
    }
    if (value.firstCorrect === true && (!value.solved || value.checks === 0)) return false;
    if (value.solved && value.checks === 0) return false;
    if (!value.solved && !value.needsReview) return false;
    return true;
  }

  function validDraft(question, answer) {
    if (question.type === 'command') return typeof answer === 'string' && answer.length <= maxCommandLength;
    if (!Array.isArray(answer)) return false;
    const allowed = new Set((question.options || []).map(option => option.id));
    return answer.length <= (question.type === 'single' ? 1 : allowed.size)
      && new Set(answer).size === answer.length
      && answer.every(id => typeof id === 'string' && allowed.has(id));
  }

  function validAttempt(question, record, value) {
    if (!isObject(value) || typeof value.locked !== 'boolean' || typeof value.revealed !== 'boolean'
      || ![null, 'correct', 'incorrect', 'revealed'].includes(value.result)
      || !validDraft(question, value.answer)) return false;
    if (!value.locked) return !value.revealed && value.result === null;
    if (record.firstCorrect === null) return false;
    if (value.revealed) return value.result === 'revealed' && record.needsReview;
    if (!['correct', 'incorrect'].includes(value.result) || record.checks === 0) return false;
    const result = grade(question, value.answer);
    if (!result.valid) return false;
    if (value.result === 'correct') return result.correct && record.solved && !record.needsReview;
    return !result.correct && record.needsReview && !(record.firstCorrect === true && record.checks < 2);
  }

  function restore(raw, questions) {
    const list = safeQuestions(questions);
    const state = { version: 1, records: {}, attempts: {}, lastId: list[0] ? list[0].id : '', topic: 'all', scope: 'all' };
    let saved = raw;
    if (typeof saved === 'string') {
      if (saved.length > 1024 * 1024) saved = null;
      else { try { saved = JSON.parse(saved); } catch (_) { saved = null; } }
    }
    const trustedShape = isObject(saved) && saved.version === 1;
    for (const question of list) {
      const id = question.id;
      let record = createRecord();
      let attempt = newAttempt(question);
      const storedRecord = trustedShape && isObject(saved.records) && own(saved.records, id) ? saved.records[id] : null;
      const storedAttempt = trustedShape && isObject(saved.attempts) && own(saved.attempts, id) ? saved.attempts[id] : null;
      if (validRecord(storedRecord)) {
        record = { firstCorrect: storedRecord.firstCorrect, solved: storedRecord.solved,
          needsReview: storedRecord.needsReview, checks: storedRecord.checks };
      }
      if (storedAttempt !== null) {
        if (validAttempt(question, record, storedAttempt)) {
          attempt = { answer: copyAnswer(storedAttempt.answer), locked: storedAttempt.locked,
            revealed: storedAttempt.revealed, result: storedAttempt.result };
        } else if (isObject(storedAttempt) && (storedAttempt.locked === true || storedAttempt.result !== null)) {
          // Contradictory saved scoring is discarded instead of inventing credit.
          record = createRecord();
        }
      }
      state.records[id] = record;
      state.attempts[id] = attempt;
    }
    if (trustedShape) {
      if (list.some(question => question.id === saved.lastId)) state.lastId = saved.lastId;
      const topics = new Set(list.map(question => question.topic));
      if (typeof saved.topic === 'string' && (saved.topic === 'all' || topics.has(saved.topic))) state.topic = saved.topic;
      if (['all', 'review', 'unfinished'].includes(saved.scope)) state.scope = saved.scope;
    }
    return state;
  }

  function summarize(records, questions) {
    const list = safeQuestions(questions);
    const summary = { total: list.length, completed: 0, firstCorrect: 0, review: 0 };
    for (const question of list) {
      const record = records && records[question.id];
      if (!record) continue;
      if (record.solved === true) summary.completed += 1;
      if (record.firstCorrect === true) summary.firstCorrect += 1;
      if (record.needsReview === true) summary.review += 1;
    }
    return summary;
  }

  function filterQuestions(questions, records, topic, scope) {
    return safeQuestions(questions).filter(question => {
      const record = records && records[question.id];
      if (topic && topic !== 'all' && question.topic !== topic) return false;
      if (scope === 'review') return Boolean(record && record.needsReview === true);
      if (scope === 'unfinished') return !record || record.solved !== true;
      return true;
    });
  }

  return { normalizeCommand, grade, createRecord, newAttempt, check, reveal, restore, summarize, filterQuestions };
});
