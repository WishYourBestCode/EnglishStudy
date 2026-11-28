(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const content = window.IELTS_CONTENT;
  const skill = document.body.dataset.skill;
  const mount = $('practice-content');
  const status = $('storage-status');
  const testSelect = $('test-select');
  const prefix = 'EnglishStudy.ielts.v1.';
  let currentTest;
  let currentTask = 1;
  let viewerCounter = 0;
  let storageFailed = false;
  const sessionValues = new Map();

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(label, className, fn) {
    const node = el('button', className || 'secondary-button', label);
    node.type = 'button';
    if (fn) node.addEventListener('click', fn);
    return node;
  }
  function readSaved(key, fallback) {
    if (sessionValues.has(key)) return sessionValues.get(key);
    try {
      const raw = localStorage.getItem(prefix + key);
      const value = raw === null ? fallback : JSON.parse(raw);
      sessionValues.set(key, value);
      return value;
    } catch {
      warnStorage();
      return fallback;
    }
  }
  function save(key, value) {
    sessionValues.set(key, value);
    try {
      localStorage.setItem(prefix + key, JSON.stringify(value));
      if (!storageFailed) status.textContent = 'Saved in this browser. Your work is kept separately for each test and task.';
    } catch { warnStorage(); }
  }
  function warnStorage() {
    storageFailed = true;
    status.classList.add('error');
    status.textContent = 'Browser storage is unavailable. You can practise here, but your work may be lost when this page closes. Download writing drafts to keep a copy.';
  }
  function norm(value) {
    return String(value ?? '').normalize('NFKC').toLowerCase().trim().replace(/[\u2010-\u2015]/g, '-').replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ');
  }
  function asArray(value) { return Array.isArray(value) ? value : value == null ? [] : [value]; }
  function aliases(value) { return asArray(value).map(norm); }
  function wordCount(value) { return value.trim() ? value.trim().split(/\s+/u).length : 0; }
  function heading(title, subtitle, badge) {
    const head = el('div', 'panel-head');
    const titles = el('div');
    titles.append(el('h2', '', title));
    if (subtitle) titles.append(el('p', '', subtitle));
    head.append(titles);
    if (badge) head.append(el('span', 'panel-tag', badge));
    return head;
  }
  function viewer(pages, label) {
    const items = asArray(pages);
    const wrap = el('div', 'viewer');
    if (!items.length) { wrap.append(el('p', 'empty-note', 'No source pages are available for this section.')); return wrap; }
    const id = 'source-page-' + (++viewerCounter);
    const tools = el('div', 'viewer-tools');
    const pageLabel = el('label', 'page-selector', 'Source page');
    pageLabel.htmlFor = id;
    const select = el('select');
    select.id = id;
    items.forEach((page, index) => select.add(new Option((index + 1) + ' / ' + items.length + ' · ' + (page.label || label), String(index))));
    pageLabel.append(select);
    const actions = el('div', 'viewer-buttons');
    const previous = button('← Previous');
    const next = button('Next →');
    const zoom = button('Zoom in');
    zoom.setAttribute('aria-pressed', 'false');
    actions.append(previous, next, zoom);
    tools.append(pageLabel, actions);
    const figure = el('figure', 'viewer-figure');
    const scroll = el('div', 'scan-scroll');
    scroll.tabIndex = 0;
    scroll.setAttribute('role', 'region');
    scroll.setAttribute('aria-label', label + ' — scrollable source page');
    const scrollHint = el('p', 'scroll-hint', 'Scroll inside the page to see all its content. Zoom in to read larger text.');
    scrollHint.id = id + '-scroll-help';
    scroll.setAttribute('aria-describedby', scrollHint.id);
    const img = el('img', 'page-scan');
    img.decoding = 'async';
    const error = el('p', 'empty-note', 'This page image could not be loaded. Use “Open image” below or open the test PDF.');
    error.hidden = true;
    img.addEventListener('error', () => { error.hidden = false; });
    img.addEventListener('load', () => { error.hidden = true; });
    scroll.append(img, error);
    const caption = el('figcaption', 'viewer-caption');
    const captionText = el('span');
    const openImage = el('a', '', 'Open image in a new tab ↗');
    openImage.target = '_blank';
    openImage.rel = 'noopener';
    caption.append(captionText, openImage);
    figure.append(scroll, caption);
    const text = el('details', 'source-text');
    text.append(el('summary', '', 'Read page as text'));
    text.append(el('p', '', 'Extracted text for easier reading. Refer to the scan for tables, diagrams and exact formatting.'));
    const transcript = el('pre');
    transcript.tabIndex = 0;
    transcript.setAttribute('aria-label', label + ' — scrollable text');
    text.append(transcript);
    function show(index) {
      index = Math.min(Math.max(index, 0), items.length - 1);
      const page = items[index];
      select.value = String(index);
      previous.disabled = index === 0;
      next.disabled = index === items.length - 1;
      img.src = page.src;
      img.alt = page.alt || (page.label || label) + '. Original source page; a text version is available below.';
      openImage.href = page.src;
      captionText.textContent = page.label || label;
      transcript.textContent = page.text || 'No text transcription is available for this image. Use the source scan.';
      scroll.scrollTop = 0;
      scroll.scrollLeft = 0;
    }
    previous.addEventListener('click', () => show(Number(select.value) - 1));
    next.addEventListener('click', () => show(Number(select.value) + 1));
    select.addEventListener('change', () => show(Number(select.value)));
    zoom.addEventListener('click', () => {
      const expanded = wrap.classList.toggle('is-zoomed');
      zoom.textContent = expanded ? 'Fit page' : 'Zoom in';
      zoom.setAttribute('aria-pressed', String(expanded));
    });
    wrap.append(tools, scrollHint, figure, text);
    wrap.showPage = show;
    show(0);
    return wrap;
  }
  function sourceDetails(label, pages, description) {
    const detail = el('details', 'key-details');
    detail.append(el('summary', '', label));
    if (description) detail.append(el('p', 'key-description', description));
    detail.append(viewer(pages, label));
    return detail;
  }
  function wordLimitOK(value, question) {
    if (!question.wordLimit) return true;
    let tokens = value.trim().split(/\s+/).filter(Boolean);
    if (question.allowNumber) {
      let removed = false;
      tokens = tokens.filter(token => {
        if (!removed && /^\d[\d,.%:/-]*$/.test(token)) { removed = true; return false; }
        return true;
      });
    }
    return tokens.length <= question.wordLimit;
  }
  function matches(value, question) {
    if (!norm(value) || !wordLimitOK(value, question)) return false;
    if (aliases(question.accepted).includes(norm(value))) return true;
    if (question.requiredItems && question.requiredItems.length) {
      const parts = norm(value).split(/\s*(?:,|;|\+|&|\band\b)\s*/).filter(Boolean);
      const expected = question.requiredItems.map(aliases);
      if (parts.length !== expected.length) return false;
      const used = new Set();
      return parts.every(part => {
        const index = expected.findIndex((set, i) => !used.has(i) && set.includes(part));
        if (index < 0) return false;
        used.add(index);
        return true;
      });
    }
    return false;
  }
  function renderReading(test) {
    const data = test.reading || {};
    const saved = readSaved('reading.' + test.id, {});
    const answers = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
    const questions = asArray(data.questions);
    const groups = asArray(data.groups);
    const grid = el('div', 'practice-grid reading-grid');
    const sources = el('div');
    const passage = el('section', 'panel');
    const passageViewer = viewer(data.pages, test.label + ' Reading');
    passage.append(heading('Passages & questions', test.label, test.mode || 'Reading'));
    if (asArray(data.sections).some(section => Number.isInteger(section.pageIndex))) {
      const jumps = el('nav', 'section-links');
      jumps.setAttribute('aria-label', 'Jump to a Reading section');
      asArray(data.sections).forEach((section, index) => {
        if (!Number.isInteger(section.pageIndex)) return;
        const jump = button('Section ' + (index + 1) + ' · Q' + section.first + '–' + section.last, 'secondary-button', () => passageViewer.showPage(section.pageIndex));
        jump.title = section.title;
        jump.setAttribute('aria-label', 'Read ' + section.title + ', questions ' + section.first + ' to ' + section.last);
        jumps.append(jump);
      });
      passage.append(jumps);
    }
    passage.append(passageViewer);
    sources.append(passage);
    if (data.keyPages && data.keyPages.length) sources.append(sourceDetails('View the original answer key', data.keyPages, 'The guide’s published answer key is shown here. Check the source if an answer needs review.'));
    const answerPanel = el('section', 'panel answer-panel');
    answerPanel.id = 'answers';
    answerPanel.tabIndex = 0;
    answerPanel.setAttribute('aria-label', 'Reading answers — scroll to see all 40 questions');
    const count = el('p');
    const head = heading('Your answers', '', '40 questions');
    head.firstChild.append(count);
    answerPanel.append(head);
    const form = el('form', 'answer-form');
    form.autocomplete = 'off';
    const fields = new Map();
    const rows = new Map();
    const feedbacks = new Map();
    const result = el('div', 'result-box');
    result.hidden = true;
    result.setAttribute('role', 'status');
    function updateCount() {
      count.textContent = questions.filter(q => norm(answers[q.number])).length + ' of ' + questions.length + ' answered';
    }
    function clearFeedback() {
      result.hidden = true;
      for (const [number, row] of rows) {
        row.classList.remove('correct', 'incorrect');
        feedbacks.get(number).hidden = true;
        fields.get(number).removeAttribute('aria-invalid');
      }
    }
    for (const q of questions) {
      const section = asArray(data.sections).find(s => s.first === q.number);
      if (section) {
        const title = el('h3', 'answer-section', section.title || 'Questions ' + section.first + '–' + section.last);
        title.append(el('small', '', 'Questions ' + section.first + '–' + section.last));
        form.append(title);
      }
      const row = el('div', 'answer-row');
      const field = el('div', 'answer-field');
      const label = el('label', '', String(q.number));
      const input = el('input');
      input.id = 'answer-' + test.id + '-' + q.number;
      input.name = 'q' + q.number;
      input.type = 'text';
      input.autocomplete = 'off';
      input.spellcheck = false;
      input.maxLength = 160;
      input.setAttribute('autocapitalize', 'none');
      input.value = typeof answers[q.number] === 'string' ? answers[q.number] : '';
      input.setAttribute('aria-label', 'Question ' + q.number);
      label.htmlFor = input.id;
      const hint = el('p', 'answer-hint');
      hint.id = input.id + '-hint';
      if (q.kind === 'tfng') { input.placeholder = 'TRUE / FALSE / NOT GIVEN'; hint.textContent = 'True, False or Not Given'; }
      else if (q.kind === 'ynng') { input.placeholder = 'YES / NO / NOT GIVEN'; hint.textContent = 'Yes, No or Not Given'; }
      else if (q.groupId) {
        const group = groups.find(g => g.id === q.groupId);
        hint.textContent = group ? 'Questions ' + group.numbers.join(', ') + ': one choice per box' : 'One choice per box';
      } else if (q.kind === 'multi-letter') { input.placeholder = 'Enter both letters'; hint.textContent = 'Enter all letters for this question'; }
      else if (q.wordLimit) hint.textContent = 'Maximum ' + q.wordLimit + (q.wordLimit === 1 ? ' word' : ' words') + (q.allowNumber ? ' + a number' : '');
      else if (q.kind === 'letter') hint.textContent = q.choices ? 'Choose ' + q.choices.join(', ') : 'Enter the letter';
      else if (q.kind === 'roman') hint.textContent = 'Enter the Roman numeral';
      else hint.textContent = q.instruction || 'Follow the question’s instructions';
      const feedback = el('p', 'answer-feedback');
      feedback.id = input.id + '-feedback';
      feedback.hidden = true;
      input.setAttribute('aria-describedby', hint.id + ' ' + feedback.id);
      input.addEventListener('input', () => {
        answers[q.number] = input.value;
        save('reading.' + test.id, answers);
        updateCount();
        clearFeedback();
      });
      field.append(label, input);
      row.append(field, hint, feedback);
      form.append(row);
      fields.set(q.number, input);
      rows.set(q.number, row);
      feedbacks.set(q.number, feedback);
    }
    function grade() {
      const correct = new Map();
      const grouped = new Set(groups.flatMap(group => group.numbers));
      for (const q of questions) if (!grouped.has(q.number)) correct.set(q.number, matches(answers[q.number], q));
      for (const group of groups) {
        const expected = group.answerSets.map(aliases);
        const used = new Set();
        for (const number of group.numbers) {
          const given = norm(answers[number]);
          const index = expected.findIndex((set, i) => !used.has(i) && set.includes(given));
          const yes = !!given && index >= 0;
          correct.set(number, yes);
          if (yes) used.add(index);
        }
      }
      let score = 0;
      for (const q of questions) {
        const yes = correct.get(q.number) || false;
        if (yes) score++;
        const group = q.groupId && groups.find(g => g.id === q.groupId);
        const answer = group ? group.answerSets.map(set => asArray(set)[0]).join(', ') + ' (any order, no repeats)' : q.displayAnswer || asArray(q.accepted)[0] || 'See original key';
        const feedback = feedbacks.get(q.number);
        const row = rows.get(q.number);
        row.classList.toggle('correct', yes);
        row.classList.toggle('incorrect', !yes);
        fields.get(q.number).setAttribute('aria-invalid', String(!yes));
        feedback.textContent = yes ? '✓ Correct' : (!norm(answers[q.number]) ? 'Unanswered. ' : !wordLimitOK(answers[q.number] || '', q) ? 'Over the word limit. ' : 'Review. ') + 'Answer: ' + answer;
        feedback.hidden = false;
      }
      result.replaceChildren(el('strong', '', score + ' / ' + questions.length + ' correct'), el('span', '', 'Practice result using the source key. Review the answers below; no IELTS band is assigned.'));
      result.hidden = false;
      answerPanel.scrollTop = 0;
    }
    form.addEventListener('submit', event => { event.preventDefault(); grade(); });
    const actions = el('div', 'answer-actions');
    actions.append(button('Check answers', 'primary-button', grade), button('Clear this test', 'secondary-button', () => {
      if (!window.confirm('Clear all saved Reading answers for ' + test.label + '? Other tests will keep their answers.')) return;
      for (const q of questions) { answers[q.number] = ''; fields.get(q.number).value = ''; }
      save('reading.' + test.id, answers);
      clearFeedback();
      updateCount();
    }));
    if (questions.length !== 40) {
      actions.firstChild.disabled = true;
      form.prepend(el('p', 'empty-note', 'The answer sheet is incomplete. Use the original answer key for this test.'));
    }
    answerPanel.append(result, form, actions);
    grid.append(sources, answerPanel);
    mount.replaceChildren(grid);
    updateCount();
  }
  function renderWriting(test) {
    const tasks = asArray(test.writing && test.writing.tasks);
    if (!tasks.length) { mount.replaceChildren(el('p', 'empty-note', 'No writing prompts are available for this test.')); return; }
    const task = tasks.find(item => item.number === currentTask) || tasks[0];
    currentTask = task.number;
    const tabs = el('div', 'task-choices');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', 'Writing task');
    for (const item of tasks) {
      const tab = button('Task ' + item.number + ' · ' + (item.minutes || (item.number === 1 ? 20 : 40)) + ' min', '', () => {
        currentTask = item.number;
        renderWriting(test);
      });
      tab.setAttribute('aria-pressed', String(item.number === task.number));
      tabs.append(tab);
    }
    const grid = el('div', 'practice-grid');
    const prompt = el('section', 'panel');
    prompt.append(heading(task.title || 'Writing Task ' + task.number, test.label, 'Task ' + task.number), viewer(task.pages, test.label + ' Writing Task ' + task.number));
    const writing = el('section', 'panel');
    writing.id = 'writing-answer';
    writing.append(heading('Your response', 'Draft saved separately for this task', 'Task ' + task.number));
    const area = el('div', 'draft-area');
    const label = el('label', '', 'Write your answer');
    const textarea = el('textarea');
    textarea.id = 'writing-draft';
    textarea.name = 'writing-draft';
    textarea.spellcheck = true;
    textarea.placeholder = 'Start your response here…';
    label.htmlFor = textarea.id;
    const key = 'writing.' + test.id + '.' + task.number;
    const saved = readSaved(key, '');
    textarea.value = typeof saved === 'string' ? saved : '';
    const metadata = el('div', 'word-metadata');
    const words = el('span', 'word-count');
    const minimum = task.minWords || (task.number === 1 ? 150 : 250);
    metadata.append(words, el('span', '', 'Minimum ' + minimum + ' words'));
    function updateWords() {
      const count = wordCount(textarea.value);
      words.textContent = count + (count === 1 ? ' word' : ' words');
      words.classList.toggle('met', count >= minimum);
    }
    textarea.addEventListener('input', () => { save(key, textarea.value); updateWords(); });
    const actions = el('div', 'draft-actions');
    actions.append(button('Download draft', 'primary-button', () => {
      const draft = test.label + ' — Writing Task ' + task.number + '\n' + (task.title || '') + '\n\n' + textarea.value + '\n';
      const url = URL.createObjectURL(new Blob([draft], { type: 'text/plain;charset=utf-8' }));
      const link = el('a');
      link.href = url;
      link.download = 'ielts-' + test.id + '-writing-task-' + task.number + '.txt';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }), button('Clear this draft', 'secondary-button', () => {
      if (!window.confirm('Clear the saved draft for ' + test.label + ', Writing Task ' + task.number + '? Other drafts will be kept.')) return;
      textarea.value = '';
      save(key, '');
      updateWords();
      textarea.focus();
    }));
    area.append(label, textarea, metadata, actions, el('p', 'writing-note', 'This writing space does not grade your response. Use the sample and examiner comments to review your structure, ideas and language.'));
    writing.append(area);
    grid.append(prompt, writing);
    mount.replaceChildren(tabs, grid);
    if (task.sample && task.sample.pages && task.sample.pages.length) {
      const sample = sourceDetails('Show response: ' + (task.sample.label || 'Guide sample'), task.sample.pages, task.sample.description || 'Read the response label and any examiner comments. Candidate samples may include mistakes.');
      sample.classList.add('sample-details');
      mount.append(sample);
    }
    updateWords();
  }
  function selectTest(id, setHash) {
    const test = content.tests.find(test => test.id === id) || content.tests[0];
    currentTest = test;
    testSelect.value = test.id;
    if (setHash) history.replaceState(null, '', '#' + test.id);
    save('last.' + skill, test.id);
    $('other-skill').href = 'ielts-' + (skill === 'reading' ? 'writing' : 'reading') + '.html#' + test.id;
    const section = test[skill] || {};
    $('test-pdf').hidden = !section.pdf;
    if (section.pdf) {
      $('test-pdf').href = section.pdf;
      $('test-pdf').target = '_blank';
      $('test-pdf').rel = 'noopener';
    }
    if (skill === 'reading') renderReading(test);
    else renderWriting(test);
  }
  if (!content || !Array.isArray(content.tests) || !content.tests.length) {
    mount.replaceChildren(el('p', 'empty-note', 'The practice collection could not be loaded. Reload the page or open the complete source PDF below.'));
    return;
  }
  testSelect.replaceChildren();
  const optgroups = new Map();
  for (const test of content.tests) {
    const label = /general/i.test(test.mode || test.id) ? 'General Training' : 'Academic';
    if (!optgroups.has(label)) {
      const group = el('optgroup');
      group.label = label;
      optgroups.set(label, group);
      testSelect.append(group);
    }
    optgroups.get(label).append(new Option(test.label, test.id));
  }
  testSelect.disabled = false;
  testSelect.addEventListener('change', () => selectTest(testSelect.value, true));
  window.addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (content.tests.some(test => test.id === id) && currentTest.id !== id) selectTest(id, false);
  });
  if (content.source && content.source.pdf) $('source-pdf').href = content.source.pdf;
  const hashId = location.hash.slice(1);
  selectTest(content.tests.some(test => test.id === hashId) ? hashId : readSaved('last.' + skill, content.tests[0].id), false);
})();
