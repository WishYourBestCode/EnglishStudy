(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DiscoveryEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // A deliberately small IOS/IOS XE learning model. No command is sent to a device.
  const modes = ['user', 'exec', 'config', 'interface'];
  const minimum = {
    enable: 2, disable: 3, configure: 4, terminal: 1, interface: 3,
    exit: 2, end: 3, cdp: 3, lldp: 4, run: 1, no: 2,
    transmit: 1, receive: 1, show: 2, neighbors: 3, detail: 3,
    'running-config': 3, 'startup-config': 3, copy: 2, write: 2, memory: 3, do: 2
  };
  const clone = value => JSON.parse(JSON.stringify(value));
  const keyword = (input, word) => input.length >= (minimum[word] || word.length)
    && word.startsWith(input);
  const match = (tokens, words) => tokens.length === words.length
    && tokens.every((token, i) => keyword(token, words[i]));

  function createState(initial) {
    if (!initial || typeof initial !== 'object') throw new Error('A scenario needs an initial state.');
    const state = {
      hostname: initial.hostname || 'R1',
      mode: modes.includes(initial.mode) ? initial.mode : 'exec',
      interface: initial.interface || null,
      cdp: initial.cdp === true,
      lldp: initial.lldp === true,
      interfaces: clone(initial.interfaces || {}),
      neighbors: clone(initial.neighbors || []),
      revision: 0,
      observations: {},
      savedRevision: -1
    };
    if (state.mode === 'interface' && !state.interfaces[state.interface]) {
      throw new Error('The starting interface must exist in the scenario.');
    }
    return state;
  }

  function prompt(state) {
    const ending = { user: '>', exec: '#', config: '(config)#', interface: '(config-if)#' };
    return state.hostname + ending[state.mode];
  }

  function clean(raw) {
    return String(raw == null ? '' : raw).trim()
      .replace(/^[a-z0-9_.:-]+(?:\([a-z0-9-]+\))?[#>]\s*/i, '')
      .replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function resolveInterface(state, text) {
    const compact = text.toLowerCase().replace(/\s+/g, '');
    const parts = compact.match(/^([a-z-]+)(\d+(?:\/\d+)*(?:\.\d+)?)$/);
    if (!parts) return null;
    const found = Object.keys(state.interfaces).filter(name => {
      const candidate = name.toLowerCase().match(/^([a-z-]+)(\d+(?:\/\d+)*(?:\.\d+)?)$/);
      return candidate && candidate[1].startsWith(parts[1]) && candidate[2] === parts[2];
    });
    return found.length === 1 ? found[0] : null;
  }

  const descriptors = [
    { words: ['enable'], modes: ['user', 'exec'], kind: 'enable' },
    { words: ['disable'], modes: ['exec'], kind: 'disable' },
    { words: ['configure', 'terminal'], modes: ['exec'], kind: 'configure' },
    { words: ['exit'], modes: ['config', 'interface'], kind: 'exit' },
    { words: ['end'], modes: ['config', 'interface'], kind: 'end' },
    { words: ['cdp', 'run'], modes: ['config'], kind: 'global', protocol: 'cdp', value: true },
    { words: ['no', 'cdp', 'run'], modes: ['config'], kind: 'global', protocol: 'cdp', value: false },
    { words: ['lldp', 'run'], modes: ['config'], kind: 'global', protocol: 'lldp', value: true },
    { words: ['no', 'lldp', 'run'], modes: ['config'], kind: 'global', protocol: 'lldp', value: false },
    { words: ['cdp', 'enable'], modes: ['interface'], kind: 'port', field: 'cdp', value: true },
    { words: ['no', 'cdp', 'enable'], modes: ['interface'], kind: 'port', field: 'cdp', value: false },
    { words: ['lldp', 'transmit'], modes: ['interface'], kind: 'port', field: 'tx', value: true },
    { words: ['no', 'lldp', 'transmit'], modes: ['interface'], kind: 'port', field: 'tx', value: false },
    { words: ['lldp', 'receive'], modes: ['interface'], kind: 'port', field: 'rx', value: true },
    { words: ['no', 'lldp', 'receive'], modes: ['interface'], kind: 'port', field: 'rx', value: false },
    { words: ['show', 'cdp'], modes: ['exec'], kind: 'show', protocol: 'cdp', view: 'global' },
    { words: ['show', 'lldp'], modes: ['exec'], kind: 'show', protocol: 'lldp', view: 'global' },
    { words: ['show', 'cdp', 'neighbors'], modes: ['exec'], kind: 'show', protocol: 'cdp', view: 'neighbors' },
    { words: ['show', 'lldp', 'neighbors'], modes: ['exec'], kind: 'show', protocol: 'lldp', view: 'neighbors' },
    { words: ['show', 'cdp', 'neighbors', 'detail'], modes: ['exec'], kind: 'show', protocol: 'cdp', view: 'detail' },
    { words: ['show', 'lldp', 'neighbors', 'detail'], modes: ['exec'], kind: 'show', protocol: 'lldp', view: 'detail' },
    { words: ['show', 'cdp', 'interface'], modes: ['exec'], kind: 'show', protocol: 'cdp', view: 'interface' },
    { words: ['show', 'lldp', 'interface'], modes: ['exec'], kind: 'show', protocol: 'lldp', view: 'interface' },
    { words: ['show', 'running-config'], modes: ['exec'], kind: 'show', view: 'config' },
    { words: ['copy', 'running-config', 'startup-config'], modes: ['exec'], kind: 'save' },
    { words: ['write', 'memory'], modes: ['exec'], kind: 'save' },
    { words: ['write'], modes: ['exec'], kind: 'save' }
  ];

  function modeName(mode) {
    return { user: 'user EXEC (>)', exec: 'privileged EXEC (#)', config: 'global configuration (config)#',
      interface: 'interface configuration (config-if)#' }[mode];
  }

  function wrongMode(state, descriptor, canonical) {
    const target = descriptor.modes[0];
    let guidance = 'Read the prompt before entering the command.';
    if (target === 'exec') {
      guidance = state.mode === 'user' ? 'Enter enable first.'
        : descriptor.kind === 'show'
          ? 'Enter end to return to #, or prefix a show command with do.'
          : 'Enter end to return to # first.';
    } else if (target === 'config') {
      guidance = state.mode === 'interface' ? 'Enter exit to return to (config)# first.'
        : state.mode === 'user' ? 'Enter enable, then configure terminal.' : 'Enter configure terminal first.';
    } else if (target === 'interface') {
      guidance = state.mode === 'config' ? 'Select the required interface first: interface <name>.'
        : 'Enter configure terminal, then interface <name>.';
      if (state.mode === 'user') guidance = 'Enter enable, configure terminal, then interface <name>.';
    }
    return { ok: false, command: canonical, type: 'error',
      output: '% Command not available in this mode.\nUse ' + canonical + ' in '
        + descriptor.modes.map(modeName).join(' or ') + '.\n' + guidance };
  }

  function failure(command, message) {
    return { ok: false, output: message, command, type: 'error' };
  }

  function visibleNeighbors(state, protocol) {
    if (!state[protocol]) return [];
    return state.neighbors.filter(neighbor => {
      const port = state.interfaces[neighbor.local];
      if (!port) return false;
      return protocol === 'cdp'
        ? port.cdp === true && neighbor.cdp === true
        : port.rx === true && neighbor.lldp === true;
    });
  }

  function shorten(name) {
    return name.replace(/^GigabitEthernet/i, 'Gi').replace(/^FastEthernet/i, 'Fa')
      .replace(/^TenGigabitEthernet/i, 'Te').replace(/^Ethernet/i, 'Eth');
  }

  function configText(state) {
    const lines = ['Building configuration...', '', 'hostname ' + state.hostname,
      (state.cdp ? '' : 'no ') + 'cdp run', (state.lldp ? '' : 'no ') + 'lldp run', '!'];
    for (const [name, port] of Object.entries(state.interfaces)) {
      lines.push('interface ' + name);
      if (port.description) lines.push(' description ' + port.description);
      lines.push(' ' + (port.cdp ? '' : 'no ') + 'cdp enable',
        ' ' + (port.tx ? '' : 'no ') + 'lldp transmit',
        ' ' + (port.rx ? '' : 'no ') + 'lldp receive', '!');
    }
    lines.push('end', '', '[Lab view: default discovery settings are shown explicitly.]');
    return lines.join('\n');
  }

  function show(state, descriptor, canonical) {
    const protocol = descriptor.protocol;
    if (descriptor.view !== 'global' && descriptor.view !== 'config' && !state[protocol]) {
      return failure(canonical, '% ' + protocol.toUpperCase() + ' is not enabled globally.\n'
        + 'A disabled protocol cannot provide a current neighbor or interface table. Use show '
        + protocol + ' to inspect its global status.');
    }
    let output = '';
    if (descriptor.view === 'config') output = configText(state);
    if (descriptor.view === 'global') {
      output = protocol.toUpperCase() + ' is ' + (state[protocol] ? 'enabled' : 'disabled') + ' globally.';
      if (state[protocol]) {
        output += protocol === 'cdp'
          ? '\nSending CDP advertisements every 60 seconds\nHoldtime: 180 seconds'
          : '\nStatus: ACTIVE\nTransmit interval: 30 seconds\nHoldtime: 120 seconds';
      }
    }
    if (descriptor.view === 'interface') {
      const names = descriptor.interface ? [descriptor.interface] : Object.keys(state.interfaces);
      output = names.map(name => {
        const port = state.interfaces[name];
        return protocol === 'cdp'
          ? name + '\n  CDP is ' + (port.cdp ? 'enabled' : 'disabled') + ' on this interface.'
          : name + '\n  Tx: ' + (port.tx ? 'enabled' : 'disabled')
            + '\n  Rx: ' + (port.rx ? 'enabled' : 'disabled');
      }).join('\n\n');
    }
    if (descriptor.view === 'neighbors' || descriptor.view === 'detail') {
      const neighbors = visibleNeighbors(state, protocol);
      if (descriptor.view === 'neighbors') {
        const header = protocol === 'cdp'
          ? 'Device ID          Local Intrfce     Holdtme  Platform             Port ID'
          : 'Device ID          Local Intf        Hold-time  Port ID';
        const rows = neighbors.map(neighbor => {
          const prefix = neighbor.name.padEnd(19) + shorten(neighbor.local).padEnd(18);
          return protocol === 'cdp'
            ? prefix + '120      ' + (neighbor.platform || 'Cisco device').padEnd(21) + shorten(neighbor.port)
            : prefix + '120        ' + neighbor.port;
        });
        output = [header, ...rows, '', 'Total entries displayed: ' + neighbors.length].join('\n');
      } else {
        const rows = neighbors.map(neighbor => protocol === 'cdp'
          ? 'Device ID: ' + neighbor.name + '\nEntry address(es):\n  IP address: ' + (neighbor.ip || 'Not advertised')
            + '\nPlatform: ' + (neighbor.platform || 'Cisco device')
            + '\nInterface: ' + neighbor.local + ', Port ID (outgoing port): ' + neighbor.port
            + '\nHoldtime: 120 sec'
          : 'Local Intf: ' + neighbor.local + '\nSystem Name: ' + neighbor.name
            + '\nPort id: ' + neighbor.port + '\nSystem Description: ' + (neighbor.platform || 'LLDP device')
            + '\nManagement Addresses:\n  IP: ' + (neighbor.ip || 'Not advertised') + '\nTime remaining: 120 seconds');
        output = rows.length ? rows.join('\n-------------------------\n') : 'No neighbors found.';
        output += '\n\nTotal entries displayed: ' + neighbors.length;
      }
    }
    state.observations[clean(canonical)] = state.revision;
    return { ok: true, output, command: canonical, type: 'show' };
  }

  function help(state, prefix) {
    const configuration = state.mode === 'config' || state.mode === 'interface';
    const lines = descriptors.filter(descriptor => descriptor.modes.includes(state.mode))
      .map(descriptor => descriptor.words.join(' '));
    if (configuration) {
      lines.push('interface <name>', 'do show cdp neighbors [detail]', 'do show lldp neighbors [detail]',
        'do show running-config');
    }
    if (state.mode === 'exec') {
      lines.push('show cdp interface <name>', 'show lldp interface <name>');
    }
    const selected = prefix ? lines.filter(line => line.startsWith(prefix)) : lines;
    return { ok: true, command: prefix ? prefix + ' ?' : '?', type: 'help',
      output: 'Supported commands in ' + modeName(state.mode) + ':\n'
        + (selected.length ? selected.map(line => '  ' + line).join('\n') : '  No matching commands in this mode.')
        + '\n\nInterfaces in this lab: ' + Object.keys(state.interfaces).join(', ')
        + '\nCommon abbreviations: conf t, int gi0/1, sh cdp nei det, wr mem.' };
  }

  function execute(state, raw) {
    const input = clean(raw);
    if (!input) return { ok: true, output: '', command: '', type: 'empty' };
    if (input.length > 500) return failure(input, '% Command too long. Enter one command at a time.');
    if (input === '?' || input.endsWith(' ?')) return help(state, input === '?' ? '' : input.slice(0, -2));
    const words = input.split(' ');

    if (words[0] === 'do') {
      if (state.mode !== 'config' && state.mode !== 'interface') {
        return failure(input, '% do is used in configuration modes.\nAt #, enter the show command directly.');
      }
      const rest = words.slice(1);
      if (!rest.length || !keyword(rest[0], 'show')) {
        return failure(input, '% This lab supports do show commands.\nExample: do show cdp neighbors detail');
      }
      // Validate against privileged EXEC while preserving the user's configuration context.
      const previousMode = state.mode;
      const previousInterface = state.interface;
      state.mode = 'exec';
      const result = execute(state, rest.join(' '));
      state.mode = previousMode;
      state.interface = previousInterface;
      return result;
    }

    if (keyword(words[0], 'interface')) {
      const descriptor = { modes: ['config', 'interface'], kind: 'interface' };
      const resolved = resolveInterface(state, words.slice(1).join(' '));
      if (!descriptor.modes.includes(state.mode)) return wrongMode(state, descriptor, 'interface <name>');
      if (!resolved) {
        return failure(input, '% Unknown or missing interface.\nAvailable: ' + Object.keys(state.interfaces).join(', '));
      }
      state.mode = 'interface';
      state.interface = resolved;
      return { ok: true, output: '', command: 'interface ' + resolved, type: 'mode' };
    }

    // Optional interface argument for the two discovery interface inspection commands.
    if (words.length > 3 && keyword(words[0], 'show')
      && ['cdp', 'lldp'].includes(words[1]) && keyword(words[2], 'interface')) {
      const resolved = resolveInterface(state, words.slice(3).join(' '));
      const descriptor = { modes: ['exec'], kind: 'show', protocol: words[1], view: 'interface', interface: resolved };
      const canonical = 'show ' + words[1] + ' interface ' + (resolved || words.slice(3).join(' '));
      if (state.mode !== 'exec') return wrongMode(state, descriptor, canonical);
      if (!resolved) return failure(canonical, '% Unknown interface.\nAvailable: ' + Object.keys(state.interfaces).join(', '));
      return show(state, descriptor, canonical);
    }

    const matches = descriptors.filter(descriptor => match(words, descriptor.words));
    const available = matches.filter(descriptor => descriptor.modes.includes(state.mode));
    if (!available.length && matches.length) {
      return wrongMode(state, matches[0], matches[0].words.join(' '));
    }
    if (available.length > 1) return failure(input, '% Ambiguous command. Type more of the command.');
    if (!available.length) {
      return failure(input, '% Invalid or unsupported command.\nType ? to see the commands supported in this mode.');
    }
    const descriptor = available[0];
    const canonical = descriptor.words.join(' ');
    let changed = false;
    let output = '';
    switch (descriptor.kind) {
      case 'enable': state.mode = 'exec'; state.interface = null; break;
      case 'disable': state.mode = 'user'; state.interface = null; break;
      case 'configure': state.mode = 'config'; state.interface = null;
        output = 'Enter configuration commands, one per line. End with CNTL/Z.'; break;
      case 'exit':
        state.mode = state.mode === 'interface' ? 'config' : 'exec';
        state.interface = null;
        break;
      case 'end': state.mode = 'exec'; state.interface = null; break;
      case 'global':
        changed = state[descriptor.protocol] !== descriptor.value;
        state[descriptor.protocol] = descriptor.value;
        break;
      case 'port': {
        const port = state.interfaces[state.interface];
        if (!port) return failure(canonical, '% Select an existing interface first.');
        if (descriptor.field === 'cdp' && descriptor.value && !state.cdp) {
          return failure(canonical, '% Cannot enable CDP on this interface while CDP is disabled globally.\n'
            + 'Enter exit, then cdp run in global configuration mode. Return to the interface to enable CDP.');
        }
        changed = port[descriptor.field] !== descriptor.value;
        port[descriptor.field] = descriptor.value;
        break;
      }
      case 'show': return show(state, descriptor, canonical);
      case 'save': state.savedRevision = state.revision; output = 'Building configuration...\n[OK]'; break;
      default: return failure(canonical, '% Unsupported command.');
    }
    if (changed) state.revision += 1;
    return { ok: true, output, command: canonical, type: descriptor.kind, changed };
  }

  function evaluate(state, goals) {
    return goals.map(goal => {
      let passed = false;
      switch (goal.kind) {
        case 'global': passed = state[goal.protocol] === goal.value; break;
        case 'interface': {
          const port = state.interfaces[goal.interface];
          passed = Boolean(port) && port[goal.field] === goal.value;
          break;
        }
        case 'show': {
          // All goal commands are canonical; normalize case and ordinary whitespace only.
          const required = clean(goal.command);
          const observedNow = command => Object.prototype.hasOwnProperty.call(state.observations, command)
            && state.observations[command] === state.revision;
          passed = observedNow(required);
          if (!passed && goal.exact !== true) {
            // Richer output satisfies the same inspection, unless wording explicitly requires a command.
            if (/^show (?:cdp|lldp) neighbors$/.test(required)) {
              passed = observedNow(required + ' detail');
            }
            const perPort = required.match(/^show (cdp|lldp) interface (.+)$/);
            if (perPort && resolveInterface(state, perPort[2])) {
              passed = observedNow('show ' + perPort[1] + ' interface');
            }
          }
          break;
        }
        case 'mode': passed = state.mode === goal.value
          && (!goal.interface || state.interface === goal.interface); break;
        case 'saved': passed = state.savedRevision === state.revision; break;
        default: passed = false;
      }
      return { label: goal.label || goal.kind, passed };
    });
  }

  return { createState, prompt, execute, evaluate, visibleNeighbors, resolveInterface };
});
