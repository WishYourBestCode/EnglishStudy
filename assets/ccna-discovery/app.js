(function () {
  'use strict';
  const E = window.DiscoveryEngine;
  const scenarios = window.DiscoveryScenarios;
  const get = id => document.getElementById(id);
  if (!E || !Array.isArray(scenarios) || !scenarios.length) {
    get('boot-error').hidden = false;
    get('lab').hidden = true;
    return;
  }
  const key = 'englishstudy-ccna-discovery-v1';
  const byId = new Map(scenarios.map(s => [s.id, s]));
  const progress = Object.create(null);
  const sessions = Object.create(null);
  const modeNames = { user: 'User EXEC', exec: 'Privileged EXEC', config: 'Global configuration', interface: 'Interface configuration' };
  let current;
  let state;
  let session;
  let visible = [];
  let historyIndex = 0;
  let historyDraft = '';
  let storageOK = true;
  let lastId = scenarios[0].id;
  let filters = { topic: 'all', level: 'all', scope: 'all' };

  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const shortPort = text => text.replace('GigabitEthernet', 'Gi').replace('FastEthernet', 'Fa').replace('TenGigabitEthernet', 'Te');
  const newSession = () => ({ commands: [], checks: 0, firstPassed: null, hinted: false, revealed: false, errors: 0, lastChecked: false });
  function record(id) {
    if (!progress[id]) progress[id] = { completed: false, firstCheck: null, needsReview: false, checks: 0 };
    return progress[id];
  }
  function storageNotice() {
    get('storage-note').textContent = storageOK
      ? 'Progress and command sessions save in this browser only. They do not sync across devices.'
      : 'Browser storage is unavailable. You can still practise, but progress will last only while this page stays open.';
  }
  function load() {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const stored = JSON.parse(raw);
      if (!stored || typeof stored !== 'object' || stored.version !== 1) return;
      for (const s of scenarios) {
        const p = stored.progress && stored.progress[s.id];
        if (p && typeof p === 'object') progress[s.id] = {
          completed: p.completed === true,
          firstCheck: typeof p.firstCheck === 'boolean' ? p.firstCheck : null,
          needsReview: p.needsReview === true,
          checks: Number.isInteger(p.checks) && p.checks >= 0 ? Math.min(p.checks, 100000) : 0
        };
        const t = stored.sessions && stored.sessions[s.id];
        if (t && typeof t === 'object' && Array.isArray(t.commands)) sessions[s.id] = {
          commands: t.commands.filter(c => typeof c === 'string' && c.length <= 512 && !/[\r\n]/.test(c)).slice(0, 500),
          checks: Number.isInteger(t.checks) && t.checks >= 0 ? Math.min(t.checks, 100000) : 0,
          firstPassed: typeof t.firstPassed === 'boolean' ? t.firstPassed : null,
          hinted: t.hinted === true, revealed: t.revealed === true, errors: 0, lastChecked: t.lastChecked === true
        };
      }
      if (byId.has(stored.lastId)) lastId = stored.lastId;
      if (stored.filters && typeof stored.filters === 'object') {
        for (const [field, allowed] of Object.entries({topic:['all','CDP','LLDP','Mixed'],level:['all','Foundation','Applied','Challenge'],scope:['all','review','unfinished']})) {
          if (allowed.includes(stored.filters[field])) filters[field] = stored.filters[field];
        }
      }
    } catch (_) { storageOK = false; }
  }
  function persist() {
    try {
      localStorage.setItem(key, JSON.stringify({ version: 1, progress, sessions, lastId, filters }));
      storageOK = true;
    } catch (_) { storageOK = false; }
    storageNotice();
  }
  function renderStats() {
    const rows = scenarios.map(s => record(s.id));
    get('stat-completed').replaceChildren(document.createTextNode(String(rows.filter(p => p.completed).length)), make('span', '', ' / ' + scenarios.length));
    get('stat-first').replaceChildren(document.createTextNode(String(rows.filter(p => p.firstCheck === true).length)), make('span', '', ' / ' + scenarios.length));
    get('stat-review').textContent = rows.filter(p => p.needsReview).length;
  }
  function renderSelect() {
    get('scenario-select').replaceChildren();
    visible.forEach(id => {
      const s = byId.get(id);
      const p = record(id);
      const number = scenarios.indexOf(s) + 1;
      const marker = p.needsReview ? ' · review' : p.completed ? ' · completed' : '';
      const option = make('option', '', String(number).padStart(2, '0') + ' — ' + s.title + marker);
      option.value = id;
      get('scenario-select').append(option);
    });
    if (current && visible.includes(current.id)) get('scenario-select').value = current.id;
    const position = current ? visible.indexOf(current.id) : -1;
    get('previous').disabled = position <= 0;
    get('next').disabled = position < 0 || position >= visible.length - 1;
    get('filter-count').textContent = visible.length + (visible.length === 1 ? ' scenario' : ' scenarios');
    get('scenario-select').disabled = !visible.length;
  }
  function matchFilter(s) {
    const p = record(s.id);
    return (filters.topic === 'all' || s.topic === filters.topic)
      && (filters.level === 'all' || s.level === filters.level)
      && (filters.scope === 'all' || (filters.scope === 'review' ? p.needsReview : !p.completed));
  }
  function applyFilters(preferredId, shuffled) {
    visible = scenarios.filter(matchFilter).map(s => s.id);
    if (shuffled) {
      for (let i = visible.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [visible[i], visible[j]] = [visible[j], visible[i]];
      }
    }
    const empty = !visible.length;
    get('empty-state').hidden = !empty;
    get('workspace').hidden = empty;
    if (empty) {
      get('empty-message').textContent = filters.scope === 'review'
        ? 'No review items match these filters. Missed or assisted attempts will appear here.'
        : 'Try another filter or return to the full question bank.';
      renderSelect();
      persist();
      return;
    }
    openScenario(visible.includes(preferredId) && !shuffled ? preferredId : visible[0]);
  }
  function appendCommand(prompt, command, result) {
    const block = make('div', 'log-entry');
    block.append(make('pre', 'log-command', prompt + ' ' + command));
    if (result.output) block.append(make('pre', 'log-output' + (result.ok ? '' : ' error-output'), result.output));
    get('terminal-log').append(block);
  }
  function scrollTerminal() {
    const log = get('terminal-log');
    log.scrollTop = log.scrollHeight;
    log.scrollLeft = 0;
  }
  function renderPrompt() {
    get('prompt').textContent = E.prompt(state);
    get('terminal-host').textContent = state.hostname;
    get('mode-label').textContent = modeNames[state.mode];
    get('command-input').setAttribute('aria-label', 'Command at ' + E.prompt(state) + ', ' + modeNames[state.mode]);
  }
  function renderInitial() {
    get('start-notes').replaceChildren();
    for (const note of ['Starting prompt: ' + E.prompt(E.createState(current.initial)), ...current.startNotes]) get('start-notes').append(make('li', '', note));
    get('initial-global').replaceChildren();
    for (const protocol of ['cdp', 'lldp']) get('initial-global').append(make('span', 'global-chip', protocol.toUpperCase() + ' globally ' + (current.initial[protocol] ? 'on' : 'off')));
    get('initial-ports').replaceChildren();
    for (const [name, port] of Object.entries(current.initial.interfaces)) {
      const row = make('tr');
      const first = make('td');
      first.append(make('code', '', shortPort(name)), make('small', '', port.description));
      const cdp = make('td', port.cdp ? 'on' : 'off', port.cdp ? 'On' : 'Off');
      const lldp = make('td');
      lldp.append(make('span', port.tx ? 'on' : 'off', port.tx ? 'On' : 'Off'), document.createTextNode(' / '), make('span', port.rx ? 'on' : 'off', port.rx ? 'On' : 'Off'));
      row.append(first, cdp, lldp);
      get('initial-ports').append(row);
    }
  }
  function renderGoals(results) {
    get('goals').replaceChildren();
    current.goals.forEach((g, i) => {
      const status = results ? (results[i].passed ? 'passed' : 'missing') : '';
      const li = make('li', status ? 'goal-' + status : '');
      const icon = make('span', 'goal-icon', status === 'passed' ? '✓' : status === 'missing' ? '·' : '');
      icon.setAttribute('aria-hidden', 'true');
      li.append(icon, make('span', '', g.label));
      if (status) li.append(make('span', 'sr-only', results[i].passed ? 'Met.' : 'Not yet met.'));
      get('goals').append(li);
    });
  }
  function feedback(title, description, style) {
    const panel = get('feedback');
    panel.className = 'feedback' + (style ? ' ' + style : '');
    panel.replaceChildren(make('strong', '', title), make('p', '', description));
  }
  function displayAssessment(results) {
    const passed = results.every(r => r.passed);
    renderGoals(results);
    if (passed) {
      const assisted = session.hinted || session.revealed;
      const revisit = record(current.id).needsReview;
      feedback(assisted ? 'Scenario completed with help.' : 'Scenario completed.', current.explanation + (revisit ? ' Retry this lab and solve it cleanly to clear it from review.' : ' Continue with Next when you are ready.'), 'pass');
    } else {
      const missing = results.filter(r => !r.passed);
      feedback(results.filter(r => r.passed).length + ' of ' + results.length + ' requirements met.', 'Next: ' + missing[0].label + ' You can keep working in this session and check again.', 'incomplete');
    }
  }
  function renderSolution() {
    get('hint-panel').hidden = !session.hinted;
    get('hint-text').textContent = current.hint;
    get('solution-panel').hidden = !session.revealed;
    get('reveal').setAttribute('aria-expanded', String(session.revealed));
    get('reveal').textContent = session.revealed ? 'Solution shown' : 'Show solution';
    get('reveal').disabled = session.revealed;
    get('hint').disabled = session.hinted;
    const demo = E.createState(current.initial);
    const lines = [];
    for (const command of current.solution) {
      lines.push(E.prompt(demo) + ' ' + command);
      E.execute(demo, command);
    }
    get('solution-code').textContent = lines.join('\n');
    get('solution-explanation').textContent = current.explanation;
  }
  function openScenario(id) {
    current = byId.get(id);
    if (!current) return;
    lastId = current.id;
    session = sessions[id] || (sessions[id] = newSession());
    state = E.createState(current.initial);
    get('scenario-title').textContent = current.title;
    get('scenario-topic').textContent = current.topic;
    get('scenario-topic').dataset.topic = current.topic;
    get('scenario-level').textContent = current.level;
    get('question-number').textContent = String(scenarios.indexOf(current) + 1).padStart(2, '0') + ' / ' + scenarios.length;
    get('scenario-brief').textContent = current.brief;
    get('terminal-log').replaceChildren(make('p', 'welcome', 'CDP / LLDP training session\nType commands without the prompt. Use ? for supported commands.\nAll links are up. Output updates to the simulated steady state.'));
    session.errors = 0;
    for (const command of session.commands) {
      const before = E.prompt(state);
      const result = E.execute(state, command);
      appendCommand(before, command, result);
      if (!result.ok) session.errors++;
    }
    historyIndex = session.commands.length;
    historyDraft = '';
    get('command-input').value = '';
    get('command-announcement').textContent = '';
    renderInitial();
    renderPrompt();
    renderSelect();
    renderStats();
    renderSolution();
    if (session.lastChecked) displayAssessment(E.evaluate(state, current.goals));
    else {
      renderGoals();
      feedback(session.commands.length ? 'Your command session is restored.' : 'Ready when you are.', 'Type commands above, then check whether you have met every requirement.');
    }
    try { history.replaceState(null, '', '#' + encodeURIComponent(id)); } catch (_) { /* file URLs may restrict history */ }
    persist();
    scrollTerminal();
  }
  function runCommand(raw) {
    const command = String(raw).trim();
    if (!command) return;
    if (command.length > 512 || session.commands.length >= 500) {
      feedback('Command limit reached.', command.length > 512 ? 'Enter one command of 512 characters or fewer.' : 'Use Retry lab to start a fresh session.', 'incomplete');
      return;
    }
    const before = E.prompt(state);
    const result = E.execute(state, command);
    session.commands.push(command);
    session.lastChecked = false;
    if (!result.ok) { session.errors++; record(current.id).needsReview = true; }
    appendCommand(before, command, result);
    renderPrompt();
    renderGoals();
    historyIndex = session.commands.length;
    historyDraft = '';
    renderStats();
    renderSelect();
    get('command-announcement').textContent = result.ok ? (result.output || 'Command accepted.') + ' Current prompt: ' + E.prompt(state) : result.output;
    feedback(result.ok ? 'Keep going, or check your work.' : 'Check the command feedback above.', result.ok ? 'Your commands have been applied to this simulated session. Select Check my work when ready.' : 'The terminal explains the error. Correct it and continue; this scenario has been added to review.', result.ok ? '' : 'incomplete');
    persist();
    scrollTerminal();
  }
  function checkWork() {
    const results = E.evaluate(state, current.goals);
    if (session.lastChecked) { displayAssessment(results); return; }
    const passed = results.every(r => r.passed);
    const p = record(current.id);
    const clean = passed && session.checks === 0 && session.errors === 0 && !session.hinted && !session.revealed;
    if (session.firstPassed === null) session.firstPassed = clean;
    if (p.firstCheck === null) p.firstCheck = clean;
    p.checks++;
    session.checks++;
    session.lastChecked = true;
    if (passed) p.completed = true;
    p.needsReview = !(passed && session.firstPassed && session.errors === 0 && !session.hinted && !session.revealed);
    displayAssessment(results);
    renderStats();
    renderSelect();
    persist();
  }
  get('command-form').addEventListener('submit', event => {
    event.preventDefault();
    if (!current) return;
    runCommand(get('command-input').value);
    get('command-input').value = '';
    get('command-input').focus({ preventScroll: true });
  });
  get('command-input').addEventListener('keydown', event => {
    if (!session || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
    event.preventDefault();
    if (historyIndex === session.commands.length) historyDraft = event.target.value;
    historyIndex = event.key === 'ArrowUp' ? Math.max(0, historyIndex - 1) : Math.min(session.commands.length, historyIndex + 1);
    event.target.value = historyIndex === session.commands.length ? historyDraft : session.commands[historyIndex];
    requestAnimationFrame(() => event.target.setSelectionRange(event.target.value.length, event.target.value.length));
  });
  get('command-input').addEventListener('paste', event => {
    const raw = event.clipboardData && event.clipboardData.getData('text');
    if (!raw || !/[\r\n]/.test(raw)) return;
    event.preventDefault();
    const lines = raw.split(/\r?\n|\r/).map(s => s.trim()).filter(Boolean);
    if (lines.length > 100) { feedback('Paste up to 100 commands at once.', 'Use smaller groups of commands.', 'incomplete'); return; }
    if (lines.some(line => line.length > 512)) { feedback('A pasted line is too long.', 'Paste commands only, up to 512 characters per line.', 'incomplete'); return; }
    for (const line of lines) runCommand(line);
    event.target.value = '';
  });
  get('check').addEventListener('click', checkWork);
  get('hint').addEventListener('click', () => {
    session.hinted = true;
    record(current.id).needsReview = true;
    renderSolution(); renderStats(); renderSelect(); persist();
    get('command-announcement').textContent = 'Hint: ' + current.hint;
  });
  get('reveal').addEventListener('click', () => {
    session.revealed = true;
    record(current.id).needsReview = true;
    renderSolution(); renderStats(); renderSelect(); persist();
    get('command-announcement').textContent = 'Worked solution shown below. This attempt is now assisted.';
  });
  get('reset-lab').addEventListener('click', () => {
    sessions[current.id] = newSession();
    openScenario(current.id);
    get('command-input').focus({ preventScroll: true });
  });
  get('scenario-select').addEventListener('change', event => openScenario(event.target.value));
  for (const [id, delta] of [['previous', -1], ['next', 1]]) get(id).addEventListener('click', () => {
    const nextId = visible[visible.indexOf(current.id) + delta];
    if (nextId) openScenario(nextId);
  });
  for (const field of ['topic', 'level', 'scope']) {
    get('filter-' + field).addEventListener('change', event => { filters[field] = event.target.value; applyFilters(current && current.id, false); });
  }
  get('shuffle').addEventListener('click', () => applyFilters(null, true));
  get('clear-filters').addEventListener('click', () => {
    filters = { topic: 'all', level: 'all', scope: 'all' };
    for (const field of Object.keys(filters)) get('filter-' + field).value = filters[field];
    applyFilters(current && current.id, false);
  });
  get('reset-progress').addEventListener('click', () => get('reset-dialog').showModal());
  get('cancel-reset').addEventListener('click', () => get('reset-dialog').close());
  get('confirm-reset').addEventListener('click', () => {
    for (const id of Object.keys(progress)) delete progress[id];
    for (const id of Object.keys(sessions)) delete sessions[id];
    filters = { topic: 'all', level: 'all', scope: 'all' };
    for (const field of Object.keys(filters)) get('filter-' + field).value = filters[field];
    get('reset-dialog').close();
    applyFilters(scenarios[0].id, false);
  });
  window.addEventListener('hashchange', () => {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (_) { return; }
    if (!byId.has(id)) return;
    if (!visible.includes(id)) {
      filters = { topic: 'all', level: 'all', scope: 'all' };
      for (const field of Object.keys(filters)) get('filter-' + field).value = filters[field];
      applyFilters(id, false);
    } else openScenario(id);
  });
  load();
  let linkedId;
  try { linkedId = decodeURIComponent(location.hash.slice(1)); } catch (_) { linkedId = ''; }
  if (byId.has(linkedId)) { lastId = linkedId; filters = { topic: 'all', level: 'all', scope: 'all' }; }
  for (const field of Object.keys(filters)) get('filter-' + field).value = filters[field];
  renderStats();
  applyFilters(lastId, false);
  storageNotice();
})();
