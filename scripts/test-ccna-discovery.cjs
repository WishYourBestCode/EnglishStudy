'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Engine = require('../assets/ccna-discovery/engine.js');
let count = 0;

const initial = () => ({
  hostname: 'R5', mode: 'exec', interface: null, cdp: true, lldp: true,
  interfaces: {
    'GigabitEthernet0/1': { description: 'Internet-facing link', cdp: true, tx: true, rx: true },
    'GigabitEthernet0/2': { description: 'Internal router', cdp: true, tx: true, rx: true },
    'GigabitEthernet1/0/1': { description: 'Phone', cdp: false, tx: true, rx: true }
  },
  neighbors: [
    { local: 'GigabitEthernet0/1', name: 'ISP1', port: 'Gi0/1', ip: '192.0.2.1', platform: 'Cisco router', cdp: true, lldp: true },
    { local: 'GigabitEthernet0/2', name: 'R6', port: 'Gi0/2', ip: '192.0.2.6', platform: 'Cisco router', cdp: true, lldp: true },
    { local: 'GigabitEthernet1/0/1', name: 'PHONE1', port: 'LAN', ip: '192.0.2.20', platform: 'Multivendor phone', cdp: false, lldp: true }
  ]
});

function test(name, action) {
  try { action(); count++; process.stdout.write('PASS ' + name + '\n'); }
  catch (error) { process.stderr.write('FAIL ' + name + '\n'); throw error; }
}
function commands(state, ...lines) {
  for (const line of lines.flat()) {
    const result = Engine.execute(state, line);
    assert.equal(result.ok, true, line + '\n' + result.output);
  }
}
function check(state, goals) { return Engine.evaluate(state, goals).every(goal => goal.passed); }
function portGoal(port, field, value) { return { kind: 'interface', interface: port, field, value }; }

test('The module exposes the same API in a plain browser script', () => {
  const context = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../assets/ccna-discovery/engine.js'), 'utf8'), context);
  assert.equal(typeof context.DiscoveryEngine.execute, 'function');
});

test('Each scenario receives an isolated state copy', () => {
  const data = initial();
  const state = Engine.createState(data);
  state.interfaces['GigabitEthernet0/1'].cdp = false;
  state.neighbors[0].name = 'CHANGED';
  assert.equal(data.interfaces['GigabitEthernet0/1'].cdp, true);
  assert.equal(data.neighbors[0].name, 'ISP1');
});

test('Prompt follows enable, configure, interface, exit, end and disable', () => {
  const state = Engine.createState({ ...initial(), mode: 'user' });
  assert.equal(Engine.prompt(state), 'R5>');
  commands(state, 'en'); assert.equal(Engine.prompt(state), 'R5#');
  commands(state, 'conf t'); assert.equal(Engine.prompt(state), 'R5(config)#');
  commands(state, 'int gi0/1'); assert.equal(Engine.prompt(state), 'R5(config-if)#');
  commands(state, 'exit'); assert.equal(Engine.prompt(state), 'R5(config)#');
  commands(state, 'end'); assert.equal(Engine.prompt(state), 'R5#');
  commands(state, 'disable'); assert.equal(Engine.prompt(state), 'R5>');
});

test('Global commands in EXEC do not silently change configuration', () => {
  const state = Engine.createState(initial());
  const before = JSON.stringify(state);
  const result = Engine.execute(state, 'no cdp run');
  assert.equal(result.ok, false);
  assert.match(result.output, /configure terminal/);
  assert.equal(JSON.stringify(state), before);
});

test('Interface commands in global mode require interface selection', () => {
  const state = Engine.createState(initial()); commands(state, 'conf t');
  const result = Engine.execute(state, 'no cdp enable');
  assert.equal(result.ok, false);
  assert.match(result.output, /Select the required interface/);
  assert.equal(state.interfaces['GigabitEthernet0/1'].cdp, true);
});

test('Interface can be specified fully, abbreviated, with spaces or different case', () => {
  const state = Engine.createState(initial()); commands(state, 'conf t');
  for (const line of ['interface GigabitEthernet 0/1', 'int Gi0/1', 'int g0/1', 'INTERFACE GIGABITETHERNET0/1']) {
    commands(state, line);
    assert.equal(state.interface, 'GigabitEthernet0/1');
  }
  commands(state, 'int gi1/0/1'); assert.equal(state.interface, 'GigabitEthernet1/0/1');
});

test('Unknown interfaces and extra command words are rejected', () => {
  const state = Engine.createState(initial()); commands(state, 'conf t');
  for (const line of ['int gi9/9', 'int', 'int gi0/1 trailing', 'cdp run please', 'no cdp enabled']) {
    const before = JSON.stringify(state);
    assert.equal(Engine.execute(state, line).ok, false, line);
    assert.equal(JSON.stringify(state), before, line);
  }
});

test('Pasted device prompts, whitespace and common abbreviations work', () => {
  const state = Engine.createState(initial());
  commands(state, 'R5# CONF    T', 'R5(config)# INT G0/1', 'R5(config-if)# NO CDP EN', 'end');
  assert.equal(state.interfaces['GigabitEthernet0/1'].cdp, false);
  assert.equal(Engine.execute(state, 'sh cdp nei det').command, 'show cdp neighbors detail');
});

test('Disabling CDP on one port preserves neighboring ports', () => {
  const state = Engine.createState(initial());
  commands(state, 'conf t', 'int gi0/1', 'no cdp enable');
  assert.equal(check(state, [portGoal('GigabitEthernet0/1', 'cdp', false), portGoal('GigabitEthernet0/2', 'cdp', true)]), true);
  assert.deepEqual(Engine.visibleNeighbors(state, 'cdp').map(n => n.name), ['R6']);
});

test('The wrong port does not satisfy a target-port goal', () => {
  const state = Engine.createState(initial()); commands(state, 'conf t', 'int gi0/2', 'no cdp enable');
  assert.equal(check(state, [portGoal('GigabitEthernet0/1', 'cdp', false)]), false);
});

test('Global CDP off gates all neighbors without overwriting port flags', () => {
  const state = Engine.createState(initial()); commands(state, 'conf t', 'no cdp run');
  assert.equal(Engine.visibleNeighbors(state, 'cdp').length, 0);
  assert.equal(state.interfaces['GigabitEthernet0/2'].cdp, true);
  commands(state, 'cdp run');
  assert.equal(Engine.visibleNeighbors(state, 'cdp').length, 2);
});

test('CDP cannot be enabled on a port while globally off', () => {
  const state = Engine.createState({ ...initial(), cdp: false });
  commands(state, 'conf t', 'int gi1/0/1');
  assert.equal(Engine.execute(state, 'cdp enable').ok, false);
  assert.equal(state.interfaces['GigabitEthernet1/0/1'].cdp, false);
  commands(state, 'exit', 'cdp run', 'int gi1/0/1', 'cdp enable');
  assert.equal(state.interfaces['GigabitEthernet1/0/1'].cdp, true);
});

test('LLDP receive-only still learns advertised neighbors', () => {
  const state = Engine.createState(initial());
  commands(state, 'conf t', 'int gi0/2', 'no lldp transmit');
  assert.equal(state.interfaces['GigabitEthernet0/2'].tx, false);
  assert.equal(state.interfaces['GigabitEthernet0/2'].rx, true);
  assert.ok(Engine.visibleNeighbors(state, 'lldp').some(n => n.name === 'R6'));
});

test('LLDP transmit-only cannot populate the local table on that port', () => {
  const state = Engine.createState(initial());
  commands(state, 'conf t', 'int gi0/2', 'no lldp receive');
  assert.equal(state.interfaces['GigabitEthernet0/2'].tx, true);
  assert.equal(state.interfaces['GigabitEthernet0/2'].rx, false);
  assert.ok(!Engine.visibleNeighbors(state, 'lldp').some(n => n.name === 'R6'));
});

test('LLDP port switches cannot override a global disable', () => {
  const state = Engine.createState({ ...initial(), lldp: false });
  commands(state, 'conf t', 'int gi0/2', 'lldp transmit', 'lldp receive');
  assert.equal(Engine.visibleNeighbors(state, 'lldp').length, 0);
  commands(state, 'exit', 'lldp r');
  assert.ok(Engine.visibleNeighbors(state, 'lldp').some(n => n.name === 'R6'));
});

test('Context resolves lldp r to run globally and receive on the interface', () => {
  const state = Engine.createState({ ...initial(), lldp: false });
  commands(state, 'conf t'); assert.equal(Engine.execute(state, 'lldp r').command, 'lldp run');
  commands(state, 'int gi0/1'); assert.equal(Engine.execute(state, 'no lldp r').command, 'no lldp receive');
  assert.equal(state.lldp, true); assert.equal(state.interfaces['GigabitEthernet0/1'].rx, false);
});

test('Plain show from config fails, while do show preserves mode and port', () => {
  const state = Engine.createState(initial()); commands(state, 'conf t', 'int gi0/2');
  assert.equal(Engine.execute(state, 'show cdp neighbors').ok, false);
  commands(state, 'do sh cdp nei det');
  assert.equal(state.mode, 'interface'); assert.equal(state.interface, 'GigabitEthernet0/2');
  assert.equal(check(state, [{ kind: 'show', command: 'show cdp neighbors detail' }]), true);
});

test('do cannot execute mutations or be used in EXEC', () => {
  const state = Engine.createState(initial());
  assert.equal(Engine.execute(state, 'do show cdp').ok, false);
  commands(state, 'conf t');
  const before = JSON.stringify(state);
  assert.equal(Engine.execute(state, 'do no cdp run').ok, false);
  assert.equal(JSON.stringify(state), before);
});

test('Detail output includes advertised addresses; summary does not', () => {
  const state = Engine.createState(initial());
  for (const protocol of ['cdp', 'lldp']) {
    const summary = Engine.execute(state, 'show ' + protocol + ' neighbors');
    const detail = Engine.execute(state, 'show ' + protocol + ' neighbors detail');
    assert.ok(summary.output.includes('R6')); assert.ok(!summary.output.includes('192.0.2.6'));
    assert.ok(detail.output.includes('192.0.2.6'));
  }
});

test('Neighbor detail satisfies a summary goal but summary cannot satisfy detail', () => {
  const state = Engine.createState(initial());
  for (const protocol of ['cdp', 'lldp']) {
    const summary = 'show ' + protocol + ' neighbors';
    commands(state, summary);
    assert.equal(check(state, [{ kind: 'show', command: summary + ' detail' }]), false);
    delete state.observations[summary];
    commands(state, summary + ' detail');
    assert.equal(check(state, [{ kind: 'show', command: summary }]), true);
  }
});

test('An exact show goal does not accept richer output', () => {
  const state = Engine.createState(initial());
  commands(state, 'show cdp neighbors detail');
  assert.equal(check(state, [{ kind: 'show', command: 'show cdp neighbors', exact: true }]), false);
  commands(state, 'show cdp neighbors');
  assert.equal(check(state, [{ kind: 'show', command: 'show cdp neighbors', exact: true }]), true);
});

test('Inspecting all interfaces satisfies a single-interface check, never the reverse', () => {
  const state = Engine.createState(initial());
  for (const protocol of ['cdp', 'lldp']) {
    const all = 'show ' + protocol + ' interface';
    const single = all + ' GigabitEthernet0/2';
    commands(state, single);
    assert.equal(check(state, [{ kind: 'show', command: all }]), false);
    delete state.observations[single.toLowerCase()];
    commands(state, all);
    assert.equal(check(state, [{ kind: 'show', command: single }]), true);
    assert.equal(check(state, [{ kind: 'show', command: single, exact: true }]), false);
    assert.equal(check(state, [{ kind: 'show', command: all + ' GigabitEthernet9/9' }]), false);
  }
});

test('Richer verification also expires after any configuration change', () => {
  const state = Engine.createState(initial());
  commands(state, 'show cdp neighbors detail', 'show lldp interface', 'conf t', 'no lldp run');
  assert.equal(check(state, [{ kind: 'show', command: 'show cdp neighbors' }]), false);
  assert.equal(check(state, [{ kind: 'show', command: 'show lldp interface GigabitEthernet0/2' }]), false);
});

test('Cisco-only and multivendor neighbors are separate', () => {
  const state = Engine.createState(initial());
  assert.ok(!Engine.execute(state, 'show cdp neighbors').output.includes('PHONE1'));
  assert.ok(Engine.execute(state, 'show lldp neighbors').output.includes('PHONE1'));
});

test('Disabled protocol neighbor queries do not count as verification', () => {
  const state = Engine.createState({ ...initial(), cdp: false, lldp: false });
  for (const protocol of ['cdp', 'lldp']) {
    const command = 'show ' + protocol + ' neighbors';
    assert.equal(Engine.execute(state, command).ok, false);
    assert.equal(check(state, [{ kind: 'show', command }]), false);
    commands(state, 'show ' + protocol);
    assert.equal(check(state, [{ kind: 'show', command: 'show ' + protocol }]), true);
  }
});

test('An empty table on an enabled protocol is a valid observation', () => {
  const state = Engine.createState({ ...initial(), neighbors: [] });
  assert.match(Engine.execute(state, 'show cdp neighbors').output, /Total entries displayed: 0/);
  assert.equal(check(state, [{ kind: 'show', command: 'show cdp neighbors' }]), true);
});

test('Verification becomes stale after a configuration change', () => {
  const state = Engine.createState(initial());
  const goals = [{ kind: 'show', command: 'show cdp neighbors detail' }];
  commands(state, 'show cdp neighbors detail'); assert.equal(check(state, goals), true);
  commands(state, 'conf t', 'int gi0/1', 'no cdp enable'); assert.equal(check(state, goals), false);
  commands(state, 'do show cdp neighbors detail'); assert.equal(check(state, goals), true);
});

test('A no-op or navigation command does not invalidate verification', () => {
  const state = Engine.createState(initial());
  const goals = [{ kind: 'show', command: 'show cdp neighbors detail' }];
  commands(state, 'show cdp neighbors detail', 'conf t', 'cdp run', 'int gi0/2', 'cdp enable', 'end');
  assert.equal(state.revision, 0); assert.equal(check(state, goals), true);
});

test('Saving follows the current configuration revision', () => {
  const state = Engine.createState(initial());
  const goals = [{ kind: 'saved' }]; assert.equal(check(state, goals), false);
  commands(state, 'copy run start'); assert.equal(check(state, goals), true);
  commands(state, 'conf t', 'no lldp run', 'end'); assert.equal(check(state, goals), false);
  commands(state, 'wr mem'); assert.equal(check(state, goals), true);
});

test('Requested final prompt and interface are graded', () => {
  const state = Engine.createState(initial());
  const goals = [{ kind: 'mode', value: 'interface', interface: 'GigabitEthernet0/2' }];
  commands(state, 'conf t', 'int gi0/1'); assert.equal(check(state, goals), false);
  commands(state, 'int gi0/2'); assert.equal(check(state, goals), true);
});

test('Interface-specific show supports abbreviations and canonical goal matching', () => {
  const state = Engine.createState(initial());
  const response = Engine.execute(state, 'sh lldp int Gi0/2');
  assert.equal(response.ok, true); assert.match(response.output, /GigabitEthernet0\/2/);
  assert.equal(check(state, [{ kind: 'show', command: 'show lldp interface GigabitEthernet0/2' }]), true);
});

test('Running config reports all current protocol and port states', () => {
  const state = Engine.createState(initial());
  commands(state, 'conf t', 'int gi0/1', 'no cdp enable', 'no lldp transmit', 'end');
  const response = Engine.execute(state, 'show run');
  assert.equal(response.ok, true);
  assert.match(response.output, /interface GigabitEthernet0\/1\n description Internet-facing link\n no cdp enable\n no lldp transmit\n lldp receive/);
});

test('Mode help is available without changing configuration', () => {
  const state = Engine.createState(initial()); commands(state, 'conf t', 'int gi0/1');
  const before = JSON.stringify(state);
  assert.match(Engine.execute(state, '?').output, /lldp transmit/);
  assert.equal(JSON.stringify(state), before);
});

test('Malformed and unsupported commands cannot mutate state', () => {
  const state = Engine.createState(initial()); commands(state, 'conf t');
  for (const command of ['lldp enable', 'cdp runs', 'cdp run ; no lldp run', 'window.alert(1)', 'show ip route']) {
    const before = JSON.stringify(state);
    assert.equal(Engine.execute(state, command).ok, false, command);
    assert.equal(JSON.stringify(state), before, command);
  }
});

const scenarioPath = path.join(__dirname, '../assets/ccna-discovery/scenarios.js');
if (fs.existsSync(scenarioPath)) {
  const scenarios = require(scenarioPath);
  test('Every scenario has unique IDs, explicit initial state, goals and solutions', () => {
    assert.ok(Array.isArray(scenarios) && scenarios.length >= 20);
    assert.equal(new Set(scenarios.map(scenario => scenario.id)).size, scenarios.length);
    for (const scenario of scenarios) {
      assert.ok(scenario.title && scenario.summary && scenario.initial && scenario.goals.length && scenario.solution.length, scenario.id);
      assert.equal(typeof scenario.initial.cdp, 'boolean', scenario.id);
      assert.equal(typeof scenario.initial.lldp, 'boolean', scenario.id);
    }
  });
  for (const scenario of scenarios) {
    test('Model solution: ' + scenario.id, () => {
      const state = Engine.createState(scenario.initial);
      commands(state, scenario.solution);
      const results = Engine.evaluate(state, scenario.goals);
      assert.equal(results.every(result => result.passed), true,
        JSON.stringify(results.filter(result => !result.passed)));
    });
  }
} else process.stdout.write('Scenario integration tests will run when scenarios.js is present.\n');

process.stdout.write('\n' + count + ' tests passed.\n');
