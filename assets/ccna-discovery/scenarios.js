(function (root, factory) {
  'use strict';
  var scenarios = factory();
  if (typeof module === 'object' && module.exports) module.exports = scenarios;
  if (root) root.DiscoveryScenarios = scenarios;
}(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var R1 = 'GigabitEthernet0/1';
  var R2 = 'GigabitEthernet0/2';
  var R3 = 'GigabitEthernet0/3';
  var S1 = 'GigabitEthernet1/0/1';
  var S2 = 'GigabitEthernet1/0/2';
  var S3 = 'GigabitEthernet1/0/3';

  function port(description, cdp, tx, rx) {
    return { description: description, cdp: cdp, tx: tx, rx: rx };
  }
  function neighbor(local, name, remotePort, ip, platform, cdp, lldp) {
    return { local: local, name: name, port: remotePort, ip: ip, platform: platform, cdp: cdp, lldp: lldp };
  }
  function router(hostname, overrides) {
    var state = {
      hostname: hostname, mode: 'exec', interface: null, cdp: true, lldp: false,
      interfaces: {
        'GigabitEthernet0/1': port('External provider handoff', true, true, true),
        'GigabitEthernet0/2': port('Internal Cisco router uplink', true, true, true),
        'GigabitEthernet0/3': port('Multivendor access switch', true, true, true)
      },
      neighbors: [
        neighbor(R1, 'ISP-EDGE', 'GigabitEthernet0/0', '192.0.2.1', 'Provider router', true, true),
        neighbor(R2, 'CORE-R2', 'GigabitEthernet0/1', '192.0.2.22', 'Cisco router', true, true),
        neighbor(R3, 'ACCESS-SW', 'Ethernet1/1', '198.51.100.30', 'LLDP-only switch', false, true)
      ]
    };
    return applyOverrides(state, overrides);
  }
  function sw(hostname, overrides) {
    var state = {
      hostname: hostname, mode: 'exec', interface: null, cdp: true, lldp: true,
      interfaces: {
        'GigabitEthernet1/0/1': port('External contractor connection', true, true, true),
        'GigabitEthernet1/0/2': port('Internal Cisco distribution uplink', true, true, true),
        'GigabitEthernet1/0/3': port('Third-party IP phone', true, true, true)
      },
      neighbors: [
        neighbor(S1, 'EDGE-FW', 'Ethernet1', '203.0.113.10', 'LLDP-only firewall', false, true),
        neighbor(S2, 'DIST-SW', 'GigabitEthernet1/0/24', '192.0.2.24', 'Cisco switch', true, true),
        neighbor(S3, 'DESK-PHONE', 'LAN', '198.51.100.45', 'LLDP-only IP phone', false, true)
      ]
    };
    return applyOverrides(state, overrides);
  }
  function applyOverrides(state, overrides) {
    Object.keys(overrides || {}).forEach(function (key) {
      if (key === 'ports') {
        Object.keys(overrides.ports).forEach(function (name) {
          Object.assign(state.interfaces[name], overrides.ports[name]);
        });
      } else state[key] = overrides[key];
    });
    return state;
  }
  function globalGoal(protocol, value, label) {
    return { kind: 'global', protocol: protocol, value: value,
      label: label || (protocol.toUpperCase() + ' globally ' + (value ? 'enabled' : 'disabled')) };
  }
  function interfaceGoal(name, field, value, label) {
    var feature = { cdp: 'CDP', tx: 'LLDP transmission', rx: 'LLDP reception' }[field];
    return { kind: 'interface', interface: name, field: field, value: value,
      label: label || (feature + ' ' + (value ? 'enabled' : 'disabled') + ' on ' + name) };
  }
  function showGoal(command, label) {
    if (!label) {
      var words = command.split(/\s+/);
      var protocol = words[1].toUpperCase();
      if (words[2] === 'neighbors') {
        label = words[3] === 'detail'
          ? 'Display advertised ' + protocol + ' management addresses'
          : 'List learned ' + protocol + ' devices';
      } else if (words[2] === 'interface') {
        var scope = words[3] ? 'on ' + words[3].replace('GigabitEthernet', 'Gi') : 'on all ports';
        label = protocol === 'LLDP' ? 'Inspect LLDP transmit and receive ' + scope : 'Inspect CDP ' + scope;
      } else label = 'Inspect global ' + protocol + ' status';
    }
    return { kind: 'show', command: command, label: label };
  }
  function modeGoal(value, name) {
    var goal = { kind: 'mode', value: value, label: 'Finish in ' +
      ({ exec: 'privileged EXEC mode', config: 'global configuration mode', interface: 'interface configuration mode' }[value]) };
    if (name) { goal.interface = name; goal.label += ' on ' + name; }
    return goal;
  }
  function savedGoal() { return { kind: 'saved', label: 'Save the final running configuration to startup-config' }; }
  function unchanged(protocol, value) {
    return globalGoal(protocol, value, 'Keep global ' + protocol.toUpperCase() + ' ' + (value ? 'enabled' : 'disabled'));
  }

  var scenarios = [
    {
      id: 'cdp-neighbor-roster', title: 'Who is connected?', topic: 'CDP', level: 'Foundation',
      summary: 'List the Cisco devices directly connected to an office switch.',
      brief: 'You are documenting the office network. Display the CDP neighbor summary, including local and remote ports. This is an inspection task; keep CDP and LLDP globally enabled.',
      initial: sw('OFFICE-SW'),
      goals: [showGoal('show cdp neighbors', 'Display the CDP neighbor summary'), unchanged('cdp', true), unchanged('lldp', true)],
      hint: 'Use an EXEC command that starts with show and names the discovery protocol.',
      explanation: 'show cdp neighbors lists learned neighbors and the local/remote port mapping. CDP is a Layer 2 discovery protocol; this is not a routing-table lookup. This phone and firewall advertise LLDP only, so they do not appear in the CDP table.',
      solution: ['show cdp neighbors']
    },
    {
      id: 'cdp-management-address', title: 'Find the router’s address', topic: 'CDP', level: 'Foundation',
      summary: 'Choose the command that includes an advertised management address.',
      brief: 'The branch team knows CORE-R2 is connected to GigabitEthernet0/2 but needs its advertised IP address. Display detailed CDP information for the neighbors. Keep the current global discovery settings.',
      initial: router('BRANCH-R1'),
      goals: [showGoal('show cdp neighbors detail', 'Display neighbors with advertised IP addresses'), unchanged('cdp', true), unchanged('lldp', false)],
      hint: 'The basic neighbor summary omits IP addresses. Add the keyword for additional information.',
      explanation: 'show cdp neighbors detail includes advertised network addresses. The advertised address can belong to a management or another interface; it is not guaranteed to be the IP of the directly connected interface.',
      solution: ['show cdp neighbors detail']
    },
    {
      id: 'cdp-global-enable', title: 'Start CDP on the router', topic: 'CDP', level: 'Foundation',
      summary: 'Enable the global service before checking for neighbors.',
      brief: 'CDP was disabled globally during maintenance. Its interface settings are already enabled. Restore CDP globally, return to privileged EXEC, and display the CDP neighbor summary. Leave LLDP globally disabled.',
      initial: router('R1', { mode: 'config', cdp: false }),
      goals: [globalGoal('cdp', true), unchanged('lldp', false), showGoal('show cdp neighbors'), modeGoal('exec')],
      hint: 'The global CDP command uses run. The interface command uses enable.',
      explanation: 'cdp run enables CDP at the device level. Interface permission alone cannot make CDP operate while the global service is disabled. end returns you to privileged EXEC for verification.',
      solution: ['cdp run', 'end', 'show cdp neighbors']
    },
    {
      id: 'cdp-global-disable', title: 'Retire CDP device-wide', topic: 'CDP', level: 'Foundation',
      summary: 'Disable CDP everywhere while preserving LLDP.',
      brief: 'This switch is moving to an LLDP-only discovery policy. Turn CDP off globally, keep LLDP globally enabled, and check the global CDP status. Do not use a neighbor command to verify a service that is disabled.',
      initial: sw('MIGRATION-SW', { mode: 'config' }),
      goals: [globalGoal('cdp', false), unchanged('lldp', true), showGoal('show cdp', 'Check the disabled global CDP service')],
      hint: 'Use the no form of the global CDP command, then inspect show cdp from EXEC.',
      explanation: 'no cdp run disables the CDP service across the device. It does not disable LLDP. show cdp verifies the global status; an empty neighbor list by itself would not prove that CDP is disabled.',
      solution: ['no cdp run', 'end', 'show cdp']
    },
    {
      id: 'cdp-interface-enable', title: 'Restore one uplink', topic: 'CDP', level: 'Foundation',
      summary: 'Enable CDP on an interface that was individually disabled.',
      brief: 'You are already configuring the internal uplink, GigabitEthernet1/0/2. CDP is globally enabled, but it is disabled on this interface. Enable it here and display the CDP neighbor summary. Keep both global discovery services enabled.',
      initial: sw('ACCESS-SW', { mode: 'interface', interface: S2, ports: { 'GigabitEthernet1/0/2': { cdp: false } } }),
      goals: [interfaceGoal(S2, 'cdp', true), unchanged('cdp', true), unchanged('lldp', true), showGoal('show cdp neighbors')],
      hint: 'You are at (config-if)#, so use the CDP interface command.',
      explanation: 'cdp enable applies to the selected interface. The global service is already running, so enabling this port allows it to participate in CDP.',
      solution: ['cdp enable', 'end', 'show cdp neighbors']
    },
    {
      id: 'cdp-wan-port-disable', title: 'Hide CDP from the provider', topic: 'CDP', level: 'Applied',
      summary: 'Stop CDP on the external port without breaking internal discovery.',
      brief: 'You are on GigabitEthernet0/1, the provider-facing port. Disable CDP only on this port. Keep global CDP and CDP on the internal GigabitEthernet0/2 enabled. Leave LLDP globally disabled. Verify the enabled CDP interfaces and the remaining neighbors.',
      initial: router('EDGE-R5', { mode: 'interface', interface: R1 }),
      goals: [interfaceGoal(R1, 'cdp', false), globalGoal('cdp', true), interfaceGoal(R2, 'cdp', true, 'Preserve CDP on the internal uplink'), interfaceGoal(R3, 'cdp', true, 'Keep the other port’s CDP setting unchanged'), unchanged('lldp', false), showGoal('show cdp interface'), showGoal('show cdp neighbors')],
      hint: 'Disabling the global service would also affect the internal uplink. Use the interface no command.',
      explanation: 'no cdp enable stops CDP on the selected port. no cdp run would fail this task because internal CDP must continue. Verify interface settings as well as the neighbor table.',
      solution: ['no cdp enable', 'end', 'show cdp interface', 'show cdp neighbors']
    },
    {
      id: 'cdp-start-user-exec', title: 'Start from the user prompt', topic: 'CDP', level: 'Applied',
      summary: 'Navigate from R3> to the correct interface configuration mode.',
      brief: 'Your console opens at R3>. Enable CDP on the internal GigabitEthernet0/2 and display detailed CDP neighbors. CDP is already running globally. Keep the provider port GigabitEthernet0/1 disabled for CDP and leave LLDP globally disabled.',
      initial: router('R3', { mode: 'user', ports: { 'GigabitEthernet0/1': { cdp: false }, 'GigabitEthernet0/2': { cdp: false } } }),
      goals: [interfaceGoal(R2, 'cdp', true), interfaceGoal(R1, 'cdp', false, 'Keep the external port protected from CDP'), unchanged('cdp', true), unchanged('lldp', false), showGoal('show cdp neighbors detail')],
      hint: 'First enter privileged EXEC. Then enter global configuration and select the internal interface.',
      explanation: 'enable moves from user EXEC to privileged EXEC. configure terminal opens global configuration, and interface selects the port. Each command has a scope; the prompt tells you where you are.',
      solution: ['enable', 'configure terminal', 'interface GigabitEthernet0/2', 'cdp enable', 'end', 'show cdp neighbors detail']
    },
    {
      id: 'cdp-do-show', title: 'Inspect without leaving config', topic: 'CDP', level: 'Applied',
      summary: 'Run an EXEC verification command from global configuration.',
      brief: 'You are in global configuration mode and need the neighbors’ advertised management addresses. Display detailed CDP neighbors and finish in the same global configuration mode. Keep both global discovery settings unchanged.',
      initial: router('R4', { mode: 'config' }),
      goals: [showGoal('show cdp neighbors detail'), modeGoal('config'), unchanged('cdp', true), unchanged('lldp', false)],
      hint: 'Prefix an EXEC command with do to run it from configuration mode.',
      explanation: 'do show cdp neighbors detail runs the verification command without leaving configuration mode. do is useful when you want to check a result while continuing a configuration task.',
      solution: ['do show cdp neighbors detail']
    },
    {
      id: 'cdp-two-gates', title: 'Two switches must be on', topic: 'CDP', level: 'Challenge',
      summary: 'Repair both the global and interface CDP settings.',
      brief: 'A branch router has no CDP neighbors. CDP is globally disabled and also disabled on the internal GigabitEthernet0/2. Restore both settings, keep CDP off the provider-facing GigabitEthernet0/1, keep LLDP globally disabled, and display detailed CDP neighbors after the repair.',
      initial: router('BRANCH-R7', { cdp: false, ports: { 'GigabitEthernet0/1': { cdp: false }, 'GigabitEthernet0/2': { cdp: false } } }),
      goals: [globalGoal('cdp', true), interfaceGoal(R2, 'cdp', true), interfaceGoal(R1, 'cdp', false, 'Preserve the external CDP restriction'), unchanged('lldp', false), showGoal('show cdp neighbors detail')],
      hint: 'Enable CDP globally before trying to enable the interface. Then verify after the last change.',
      explanation: 'CDP needs both global activation and interface permission. Enabling only one does not fix this case. A show command before the repair is useful for diagnosis, but the task also requires verification after the final change.',
      solution: ['show cdp', 'configure terminal', 'cdp run', 'interface GigabitEthernet0/2', 'cdp enable', 'end', 'show cdp neighbors detail']
    },
    {
      id: 'lldp-neighbor-roster', title: 'Discover mixed-vendor equipment', topic: 'LLDP', level: 'Foundation',
      summary: 'List LLDP neighbors on a switch with a third-party phone.',
      brief: 'The office contains a Cisco uplink, an LLDP-only firewall, and an LLDP-only phone. Display the LLDP neighbor summary without changing the globally enabled discovery services.',
      initial: sw('OFFICE-SW2'),
      goals: [showGoal('show lldp neighbors', 'Display the LLDP neighbor summary'), unchanged('cdp', true), unchanged('lldp', true)],
      hint: 'Use the standards-based Layer 2 protocol that all the listed neighbors advertise.',
      explanation: 'LLDP is the IEEE 802.1AB discovery protocol used across vendors. show lldp neighbors lists the neighbors learned through LLDP, including devices in this scenario that do not advertise CDP.',
      solution: ['show lldp neighbors']
    },
    {
      id: 'lldp-management-address', title: 'Find the phone’s management IP', topic: 'LLDP', level: 'Foundation',
      summary: 'Request LLDP detail instead of the compact neighbor table.',
      brief: 'The service desk needs the management address advertised by DESK-PHONE. Display detailed LLDP neighbor information. Keep both global discovery services enabled.',
      initial: sw('LOBBY-SW'),
      goals: [showGoal('show lldp neighbors detail', 'Display advertised LLDP management addresses'), unchanged('cdp', true), unchanged('lldp', true)],
      hint: 'Use the detailed form of the LLDP neighbor command.',
      explanation: 'show lldp neighbors detail displays advertised TLVs, including a management address when the neighbor supplies one. Discovery does not guarantee the advertised address is reachable by IP.',
      solution: ['show lldp neighbors detail']
    },
    {
      id: 'lldp-global-enable', title: 'Turn on the LLDP service', topic: 'LLDP', level: 'Foundation',
      summary: 'Activate LLDP when interface transmit and receive are already allowed.',
      brief: 'All three ports already permit LLDP transmission and reception, but LLDP is globally disabled. Activate it globally and display the LLDP neighbor summary. Keep global CDP enabled.',
      initial: sw('FLOOR-SW', { mode: 'config', lldp: false }),
      goals: [globalGoal('lldp', true), unchanged('cdp', true), showGoal('show lldp neighbors')],
      hint: 'The device-wide LLDP command uses run.',
      explanation: 'lldp run activates LLDP globally. In this explicitly stated configuration, the port controls are already enabled, so no interface changes are needed.',
      solution: ['lldp run', 'end', 'show lldp neighbors']
    },
    {
      id: 'lldp-global-disable', title: 'Stop LLDP everywhere', topic: 'LLDP', level: 'Foundation',
      summary: 'Disable LLDP device-wide while keeping CDP running.',
      brief: 'This lab device must run CDP only. Disable LLDP globally, keep global CDP enabled, and verify the global LLDP status. Interface transmit and receive settings do not need to be changed.',
      initial: sw('LAB-SW', { mode: 'config' }),
      goals: [globalGoal('lldp', false), unchanged('cdp', true), showGoal('show lldp', 'Verify the disabled LLDP service')],
      hint: 'Use no before the global LLDP activation command. Verify with show lldp.',
      explanation: 'no lldp run disables LLDP globally. Interface flags can remain configured, but LLDP does not operate while the global service is off.',
      solution: ['no lldp run', 'end', 'show lldp']
    },
    {
      id: 'lldp-enable-transmission', title: 'Let the phone discover us', topic: 'LLDP', level: 'Foundation',
      summary: 'Restore LLDP transmission on the phone-facing interface.',
      brief: 'You can learn the phone’s LLDP information, but local LLDP transmission is disabled. You are already on GigabitEthernet1/0/3. Enable transmission, keep reception enabled, and inspect that interface’s LLDP status without leaving interface configuration mode.',
      initial: sw('VOICE-SW', { mode: 'interface', interface: S3, ports: { 'GigabitEthernet1/0/3': { tx: false } } }),
      goals: [interfaceGoal(S3, 'tx', true), interfaceGoal(S3, 'rx', true), unchanged('lldp', true), unchanged('cdp', true), showGoal('show lldp interface GigabitEthernet1/0/3'), modeGoal('interface', S3)],
      hint: 'Transmission means advertisements leave this switch. Use do for verification from (config-if)#.',
      explanation: 'lldp transmit controls outgoing LLDP advertisements on this port. Local learning already worked because reception was enabled. Sending and receiving are separate controls.',
      solution: ['lldp transmit', 'do show lldp interface GigabitEthernet1/0/3']
    },
    {
      id: 'lldp-enable-reception', title: 'Learn the missing neighbor', topic: 'LLDP', level: 'Foundation',
      summary: 'Restore LLDP reception when the peer is already advertising.',
      brief: 'The connected phone advertises LLDP, but local reception is disabled on GigabitEthernet1/0/3. You are already configuring that port. Enable reception, preserve transmission and the global settings, and display the LLDP neighbor summary.',
      initial: sw('PHONE-SW', { mode: 'interface', interface: S3, ports: { 'GigabitEthernet1/0/3': { rx: false } } }),
      goals: [interfaceGoal(S3, 'rx', true), interfaceGoal(S3, 'tx', true), unchanged('lldp', true), unchanged('cdp', true), showGoal('show lldp neighbors')],
      hint: 'The missing direction is incoming LLDP. Enabling transmit alone would not fix local learning.',
      explanation: 'lldp receive allows this interface to accept LLDP advertisements. The peer is advertising in this scenario, so local neighbor information can now be learned.',
      solution: ['lldp receive', 'end', 'show lldp neighbors']
    },
    {
      id: 'lldp-receive-only', title: 'Listen without advertising', topic: 'LLDP', level: 'Applied',
      summary: 'Make an LLDP interface receive-only.',
      brief: 'The connected firewall on GigabitEthernet1/0/1 advertises LLDP. Configure this port to receive those advertisements but send no LLDP advertisements of its own. Keep global LLDP and CDP enabled, and keep the internal uplink’s LLDP transmission and reception enabled. Verify the modified interface.',
      initial: sw('AUDIT-SW', { mode: 'interface', interface: S1 }),
      goals: [interfaceGoal(S1, 'tx', false), interfaceGoal(S1, 'rx', true), interfaceGoal(S2, 'tx', true, 'Preserve LLDP transmission on the internal uplink'), interfaceGoal(S2, 'rx', true, 'Preserve LLDP reception on the internal uplink'), unchanged('lldp', true), unchanged('cdp', true), showGoal('show lldp interface GigabitEthernet1/0/1')],
      hint: 'Disable only transmit. Receiving advertisements is still required.',
      explanation: 'no lldp transmit stops outgoing advertisements without disabling reception. The switch may still learn the peer. This task changes only LLDP; it does not claim that CDP advertisements are blocked.',
      solution: ['no lldp transmit', 'end', 'show lldp interface GigabitEthernet1/0/1']
    },
    {
      id: 'lldp-transmit-only', title: 'Advertise without learning', topic: 'LLDP', level: 'Applied',
      summary: 'Make an LLDP interface transmit-only.',
      brief: 'A monitoring neighbor needs to receive the switch’s LLDP advertisements. On GigabitEthernet1/0/1, keep LLDP transmission enabled but stop accepting incoming LLDP information. Preserve both global discovery settings and LLDP in both directions on the internal uplink. Verify the modified interface.',
      initial: sw('MONITOR-SW', { mode: 'interface', interface: S1 }),
      goals: [interfaceGoal(S1, 'tx', true), interfaceGoal(S1, 'rx', false), interfaceGoal(S2, 'tx', true), interfaceGoal(S2, 'rx', true), unchanged('lldp', true), unchanged('cdp', true), showGoal('show lldp interface GigabitEthernet1/0/1')],
      hint: 'Disable receive while leaving transmit enabled.',
      explanation: 'no lldp receive stops local learning on the selected interface. It does not stop that interface advertising to a peer. The two directions are independent.',
      solution: ['no lldp receive', 'end', 'show lldp interface GigabitEthernet1/0/1']
    },
    {
      id: 'lldp-disable-both-directions', title: 'Silence one LLDP port', topic: 'LLDP', level: 'Applied',
      summary: 'Stop both LLDP directions on one external connection.',
      brief: 'Disable LLDP transmission and reception on the external GigabitEthernet0/1. Keep LLDP running globally and operating in both directions on the internal GigabitEthernet0/2. Keep global CDP enabled. Verify LLDP status on the external interface.',
      initial: router('EDGE-R8', { mode: 'interface', interface: R1, lldp: true }),
      goals: [interfaceGoal(R1, 'tx', false), interfaceGoal(R1, 'rx', false), interfaceGoal(R2, 'tx', true), interfaceGoal(R2, 'rx', true), unchanged('lldp', true), unchanged('cdp', true), showGoal('show lldp interface GigabitEthernet0/1')],
      hint: 'There is no lldp enable interface switch in this IOS practice environment. Control both directions separately.',
      explanation: 'To disable LLDP completely on one interface, use both no lldp transmit and no lldp receive. Disabling the global service would also stop the internal link and fail the requirement.',
      solution: ['no lldp transmit', 'no lldp receive', 'end', 'show lldp interface GigabitEthernet0/1']
    },
    {
      id: 'lldp-full-port-restore', title: 'Bring a phone port back', topic: 'LLDP', level: 'Applied',
      summary: 'Restore both LLDP directions from a user EXEC prompt.',
      brief: 'You start at RECEPTION-SW>. LLDP is globally enabled, but both directions are disabled on GigabitEthernet1/0/3. Restore full LLDP operation on this phone port and show detailed LLDP neighbors. Keep global CDP enabled.',
      initial: sw('RECEPTION-SW', { mode: 'user', ports: { 'GigabitEthernet1/0/3': { tx: false, rx: false } } }),
      goals: [interfaceGoal(S3, 'tx', true), interfaceGoal(S3, 'rx', true), unchanged('lldp', true), unchanged('cdp', true), showGoal('show lldp neighbors detail')],
      hint: 'Enter privileged EXEC, global configuration, then the phone interface. Restore both LLDP directions.',
      explanation: 'lldp transmit and lldp receive restore the two interface controls. Global LLDP was already enabled, so no global toggle was necessary.',
      solution: ['enable', 'configure terminal', 'interface GigabitEthernet1/0/3', 'lldp transmit', 'lldp receive', 'end', 'show lldp neighbors detail']
    },
    {
      id: 'lldp-global-and-port-repair', title: 'Three LLDP settings to repair', topic: 'LLDP', level: 'Challenge',
      summary: 'Repair global LLDP plus both interface directions.',
      brief: 'You are on the phone port GigabitEthernet1/0/3. LLDP is globally disabled and both local directions are disabled. Restore global LLDP plus transmission and reception on this port. Keep global CDP enabled. Show detailed LLDP neighbors and finish on the same interface configuration prompt.',
      initial: sw('HOTEL-SW', { mode: 'interface', interface: S3, lldp: false, ports: { 'GigabitEthernet1/0/3': { tx: false, rx: false } } }),
      goals: [globalGoal('lldp', true), interfaceGoal(S3, 'tx', true), interfaceGoal(S3, 'rx', true), unchanged('cdp', true), showGoal('show lldp neighbors detail'), modeGoal('interface', S3)],
      hint: 'Exit to global configuration for lldp run, select the port again, restore both directions, then use do show.',
      explanation: 'The global LLDP service and the selected port’s two controls all matter. Returning to the interface and using do show lets you verify without leaving that interface prompt.',
      solution: ['exit', 'lldp run', 'interface GigabitEthernet1/0/3', 'lldp transmit', 'lldp receive', 'do show lldp neighbors detail']
    },
    {
      id: 'mixed-new-firewall', title: 'A new vendor on the network', topic: 'Mixed', level: 'Applied',
      summary: 'Add standards-based discovery while preserving existing CDP.',
      brief: 'A new firewall on GigabitEthernet1/0/1 advertises LLDP only. Existing Cisco discovery on GigabitEthernet1/0/2 must continue. Enable the protocol needed to learn the firewall and display detailed LLDP neighbors. All interface LLDP controls are already enabled.',
      initial: sw('BORDER-SW', { lldp: false }),
      goals: [globalGoal('lldp', true), unchanged('cdp', true), interfaceGoal(S1, 'tx', true), interfaceGoal(S1, 'rx', true), interfaceGoal(S2, 'cdp', true, 'Keep existing CDP on the Cisco uplink'), showGoal('show lldp neighbors detail')],
      hint: 'CDP cannot learn a neighbor that advertises LLDP only. Activate LLDP globally without turning CDP off.',
      explanation: 'CDP and LLDP can coexist. Enabling LLDP adds discovery for this LLDP-only neighbor while preserving the existing Cisco neighbor relationship.',
      solution: ['configure terminal', 'lldp run', 'end', 'show lldp neighbors detail']
    },
    {
      id: 'mixed-protect-internet-edge', title: 'Protect the Internet-facing port', topic: 'Mixed', level: 'Challenge',
      summary: 'Disable both protocols externally and preserve them internally.',
      brief: 'Stop all CDP and LLDP exchange on the external GigabitEthernet0/1. Both protocols must continue on the internal GigabitEthernet0/2, so keep both global services enabled. After all changes, display both neighbor summaries.',
      initial: router('PERIMETER-R1', { mode: 'config', lldp: true }),
      goals: [interfaceGoal(R1, 'cdp', false), interfaceGoal(R1, 'tx', false), interfaceGoal(R1, 'rx', false), interfaceGoal(R2, 'cdp', true), interfaceGoal(R2, 'tx', true), interfaceGoal(R2, 'rx', true), unchanged('cdp', true), unchanged('lldp', true), showGoal('show cdp neighbors'), showGoal('show lldp neighbors')],
      hint: 'Use one CDP interface command and two LLDP interface commands. Global disable commands would break the internal requirement.',
      explanation: 'no cdp enable disables CDP on this port. LLDP requires both no lldp transmit and no lldp receive. Preserving the global services allows the internal interfaces to keep operating.',
      solution: ['interface GigabitEthernet0/1', 'no cdp enable', 'no lldp transmit', 'no lldp receive', 'end', 'show cdp neighbors', 'show lldp neighbors']
    },
    {
      id: 'mixed-devicewide-migration', title: 'Migrate the whole lab to LLDP', topic: 'Mixed', level: 'Applied',
      summary: 'Turn CDP off globally and LLDP on globally.',
      brief: 'The entire lab switch is moving from CDP to LLDP; no interface needs to retain CDP. Disable CDP globally and enable LLDP globally. Interface LLDP transmission and reception are already enabled. Verify the disabled CDP service, then display detailed LLDP neighbors.',
      initial: sw('LAB-MIGRATE', { lldp: false }),
      goals: [globalGoal('cdp', false), globalGoal('lldp', true), showGoal('show cdp'), showGoal('show lldp neighbors detail')],
      hint: 'This task explicitly applies to the whole device, so global commands are appropriate.',
      explanation: 'no cdp run and lldp run implement a device-wide protocol change. This differs from an external-port-only task, where global disable commands would affect too much.',
      solution: ['configure terminal', 'no cdp run', 'lldp run', 'end', 'show cdp', 'show lldp neighbors detail']
    },
    {
      id: 'mixed-cisco-only-internal', title: 'CDP inside, discovery off outside', topic: 'Mixed', level: 'Challenge',
      summary: 'Restore internal CDP while globally retiring unnecessary LLDP.',
      brief: 'This router needs CDP only on internal GigabitEthernet0/2. No interface needs LLDP. CDP is currently globally disabled. Enable it globally and on the internal port, keep CDP disabled on external GigabitEthernet0/1 and unused GigabitEthernet0/3, and disable LLDP globally. Display detailed CDP neighbors and verify LLDP is disabled.',
      initial: router('R5', { cdp: false, lldp: true, ports: { 'GigabitEthernet0/1': { cdp: false }, 'GigabitEthernet0/2': { cdp: false }, 'GigabitEthernet0/3': { cdp: false } } }),
      goals: [globalGoal('cdp', true), globalGoal('lldp', false), interfaceGoal(R2, 'cdp', true), interfaceGoal(R1, 'cdp', false), interfaceGoal(R3, 'cdp', false), showGoal('show cdp neighbors detail'), showGoal('show lldp')],
      hint: 'Enable CDP globally before the internal interface. This scenario explicitly permits LLDP to be disabled globally.',
      explanation: 'Because no link needs LLDP here, no lldp run is appropriate. CDP still needs a global service plus the intended internal interface, while the external and unused CDP ports remain disabled.',
      solution: ['configure terminal', 'cdp run', 'no lldp run', 'interface GigabitEthernet0/2', 'cdp enable', 'end', 'show cdp neighbors detail', 'show lldp']
    },
    {
      id: 'mixed-three-port-policy', title: 'Three ports, three requirements', topic: 'Mixed', level: 'Challenge',
      summary: 'Apply a different discovery policy to the external port, uplink, and phone.',
      brief: 'On this hotel switch: disable CDP and both LLDP directions on external GigabitEthernet1/0/1; enable CDP and both LLDP directions on internal GigabitEthernet1/0/2; disable CDP but enable both LLDP directions on phone port GigabitEthernet1/0/3. Keep both global services enabled. Verify with detailed neighbor output for both protocols.',
      initial: sw('HOTEL-ACCESS', { ports: { 'GigabitEthernet1/0/2': { cdp: false }, 'GigabitEthernet1/0/3': { tx: false, rx: false } } }),
      goals: [unchanged('cdp', true), unchanged('lldp', true), interfaceGoal(S1, 'cdp', false), interfaceGoal(S1, 'tx', false), interfaceGoal(S1, 'rx', false), interfaceGoal(S2, 'cdp', true), interfaceGoal(S2, 'tx', true), interfaceGoal(S2, 'rx', true), interfaceGoal(S3, 'cdp', false), interfaceGoal(S3, 'tx', true), interfaceGoal(S3, 'rx', true), showGoal('show cdp neighbors detail'), showGoal('show lldp neighbors detail')],
      hint: 'Work one interface at a time. Keep global services running and apply each exception locally.',
      explanation: 'A global setting cannot express three different port policies. Interface CDP and LLDP controls let the external connection stay quiet while the internal switch and phone advertise the appropriate information.',
      solution: ['configure terminal', 'interface GigabitEthernet1/0/1', 'no cdp enable', 'no lldp transmit', 'no lldp receive', 'interface GigabitEthernet1/0/2', 'cdp enable', 'interface GigabitEthernet1/0/3', 'no cdp enable', 'lldp transmit', 'lldp receive', 'end', 'show cdp neighbors detail', 'show lldp neighbors detail']
    },
    {
      id: 'mixed-passive-observer', title: 'Receive LLDP, advertise nothing', topic: 'Mixed', level: 'Applied',
      summary: 'Combine CDP disable with receive-only LLDP on one connection.',
      brief: 'On GigabitEthernet1/0/1, learn the connected firewall’s LLDP information but send no CDP or LLDP advertisements. Keep LLDP reception enabled here. Preserve both protocols and both LLDP directions on the internal GigabitEthernet1/0/2. Keep both global services enabled. Verify CDP interfaces and the external port’s LLDP directions.',
      initial: sw('OBSERVE-SW', { mode: 'interface', interface: S1 }),
      goals: [interfaceGoal(S1, 'cdp', false), interfaceGoal(S1, 'tx', false), interfaceGoal(S1, 'rx', true), interfaceGoal(S2, 'cdp', true), interfaceGoal(S2, 'tx', true), interfaceGoal(S2, 'rx', true), unchanged('cdp', true), unchanged('lldp', true), showGoal('show cdp interface'), showGoal('show lldp interface GigabitEthernet1/0/1')],
      hint: 'Stopping LLDP transmission alone would still leave CDP advertising. Address both protocols on this port.',
      explanation: 'no cdp enable plus no lldp transmit removes both kinds of outgoing discovery here while lldp receive remains enabled. That still allows the switch to learn the LLDP-only firewall.',
      solution: ['no cdp enable', 'no lldp transmit', 'end', 'show cdp interface', 'show lldp interface GigabitEthernet1/0/1']
    },
    {
      id: 'mixed-maintenance-recovery', title: 'Recover after maintenance', topic: 'Mixed', level: 'Challenge',
      summary: 'Restore two global services and one internal port from user EXEC.',
      brief: 'Both discovery protocols were disabled globally, and all discovery controls on internal GigabitEthernet0/2 are off. Starting at the user EXEC prompt, restore CDP and LLDP globally and on that internal interface. Preserve the disabled CDP and LLDP controls on external GigabitEthernet0/1. Verify detailed neighbors for both protocols after the repair.',
      initial: router('RECOVERY-R1', { mode: 'user', cdp: false, lldp: false, ports: { 'GigabitEthernet0/1': { cdp: false, tx: false, rx: false }, 'GigabitEthernet0/2': { cdp: false, tx: false, rx: false } } }),
      goals: [globalGoal('cdp', true), globalGoal('lldp', true), interfaceGoal(R2, 'cdp', true), interfaceGoal(R2, 'tx', true), interfaceGoal(R2, 'rx', true), interfaceGoal(R1, 'cdp', false), interfaceGoal(R1, 'tx', false), interfaceGoal(R1, 'rx', false), showGoal('show cdp neighbors detail'), showGoal('show lldp neighbors detail')],
      hint: 'Navigate through enable and configure terminal. Restore both global gates before the internal port controls.',
      explanation: 'Global restoration does not override explicitly disabled interface controls. Both levels need repair, while the external port’s exceptions must remain intact.',
      solution: ['enable', 'configure terminal', 'cdp run', 'lldp run', 'interface GigabitEthernet0/2', 'cdp enable', 'lldp transmit', 'lldp receive', 'end', 'show cdp neighbors detail', 'show lldp neighbors detail']
    },
    {
      id: 'mixed-inspect-from-interface', title: 'Verify both from the port prompt', topic: 'Mixed', level: 'Applied',
      summary: 'Use two EXEC inspection commands while keeping your selected interface.',
      brief: 'You are configuring internal GigabitEthernet1/0/2. Display detailed CDP and LLDP neighbor information, then finish at the same interface prompt. Keep both global protocols and all discovery controls on this internal port enabled.',
      initial: sw('VERIFY-SW', { mode: 'interface', interface: S2 }),
      goals: [showGoal('show cdp neighbors detail'), showGoal('show lldp neighbors detail'), modeGoal('interface', S2), unchanged('cdp', true), unchanged('lldp', true), interfaceGoal(S2, 'cdp', true), interfaceGoal(S2, 'tx', true), interfaceGoal(S2, 'rx', true)],
      hint: 'do runs an EXEC command without changing your current configuration mode.',
      explanation: 'do show works from interface configuration as well as global configuration. Both detailed outputs can be checked while your selected interface remains the same.',
      solution: ['do show cdp neighbors detail', 'do show lldp neighbors detail']
    },
    {
      id: 'mixed-persist-branch-policy', title: 'Save the branch policy', topic: 'Mixed', level: 'Challenge',
      summary: 'Configure discovery, verify it, and save the finished configuration.',
      brief: 'Enable LLDP globally on the branch router. On external GigabitEthernet0/1, disable CDP and both LLDP directions. Preserve CDP and full LLDP on internal GigabitEthernet0/2, and keep global CDP running. Display both neighbor summaries, then save the finished running configuration so it persists after a restart.',
      initial: router('BRANCH-SAVE'),
      goals: [globalGoal('lldp', true), unchanged('cdp', true), interfaceGoal(R1, 'cdp', false), interfaceGoal(R1, 'tx', false), interfaceGoal(R1, 'rx', false), interfaceGoal(R2, 'cdp', true), interfaceGoal(R2, 'tx', true), interfaceGoal(R2, 'rx', true), showGoal('show cdp neighbors'), showGoal('show lldp neighbors'), savedGoal()],
      hint: 'After the interface changes, verify from EXEC and use copy running-config startup-config.',
      explanation: 'Configuration commands change the running configuration. Saving after the final changes makes the startup configuration match the finished policy. A save before the final edit is not enough.',
      solution: ['configure terminal', 'lldp run', 'interface GigabitEthernet0/1', 'no cdp enable', 'no lldp transmit', 'no lldp receive', 'end', 'show cdp neighbors', 'show lldp neighbors', 'copy running-config startup-config']
    },
    {
      id: 'mixed-capstone-deployment', title: 'Build the complete discovery policy', topic: 'Mixed', level: 'Challenge',
      summary: 'Finish a three-port deployment, verify both protocols, and save it.',
      brief: 'Starting from HOTEL-CORE>, enable CDP and LLDP globally. External GigabitEthernet1/0/1 must exchange neither protocol. Internal GigabitEthernet1/0/2 must use CDP only, with both LLDP directions disabled. The third-party phone on GigabitEthernet1/0/3 must use LLDP in both directions and have CDP disabled. Display detailed neighbors for both protocols after all changes, finish in privileged EXEC, and save the final configuration.',
      initial: sw('HOTEL-CORE', { mode: 'user', cdp: false, lldp: false }),
      goals: [globalGoal('cdp', true), globalGoal('lldp', true), interfaceGoal(S1, 'cdp', false), interfaceGoal(S1, 'tx', false), interfaceGoal(S1, 'rx', false), interfaceGoal(S2, 'cdp', true), interfaceGoal(S2, 'tx', false), interfaceGoal(S2, 'rx', false), interfaceGoal(S3, 'cdp', false), interfaceGoal(S3, 'tx', true), interfaceGoal(S3, 'rx', true), showGoal('show cdp neighbors detail'), showGoal('show lldp neighbors detail'), modeGoal('exec'), savedGoal()],
      hint: 'Set both global services first. Then apply the external, internal, and phone policies one port at a time. Verify only after the last change, and save.',
      explanation: 'This combines global prerequisites, protocol selection, interface scope, LLDP directionality, detailed verification, and persistence. A correct solution preserves CDP internally and LLDP for the phone while keeping discovery off the external link.',
      solution: ['enable', 'configure terminal', 'cdp run', 'lldp run', 'interface GigabitEthernet1/0/1', 'no cdp enable', 'no lldp transmit', 'no lldp receive', 'interface GigabitEthernet1/0/2', 'no lldp transmit', 'no lldp receive', 'interface GigabitEthernet1/0/3', 'no cdp enable', 'end', 'show cdp neighbors detail', 'show lldp neighbors detail', 'copy running-config startup-config']
    }
  ];

  scenarios.forEach(function (scenario) {
    scenario.startNotes = [
      'All listed links are up. Neighboring devices already advertise their supported discovery protocols.',
      'Neighbor tables update immediately here. Real devices can take time to receive advertisements or age out old entries.'
    ];
  });

  return scenarios;
}));
