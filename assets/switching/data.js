(function (root, factory) {
  'use strict';
  var data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  if (root) root.SwitchingStudyData = data;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  return {
    version: 1,
    topics: [
      {
        id: 'forwarding', title: 'How a switch forwards', cue: 'Learn source. Look up destination.',
        notes: [
          {title: 'Learn', rule: 'Learn the source MAC, ingress port, and VLAN. Forward using the destination MAC within that VLAN.'},
          {title: 'Forward or filter', rule: 'Known destination: send to its port. If destination and ingress port match, filter the frame.'},
          {title: 'MAC versus ARP', rule: 'MAC table: MAC + VLAN → port. ARP: IPv4 → MAC. These tables answer different questions.'},
          {title: 'Domains', rule: 'Each switch port separates collision domains; full duplex avoids collisions. Each VLAN creates a broadcast domain.'}
        ],
        sourceIds: ['mac-learning', 'mac-arp', 'vlan', 'interfaces']
      },
      {
        id: 'flooding', title: 'Flooding and aging', cue: 'Unknown destination? Same VLAN, except ingress.',
        notes: [
          {title: 'Flood scope', rule: 'Unknown unicast and broadcasts leave eligible same-VLAN forwarding ports, except ingress. They do not automatically cross VLANs.'},
          {title: 'Aging', rule: 'Dynamic entries expire. Later traffic to an aged-out destination can flood until that MAC is relearned.'},
          {title: 'Extra flooding', rule: 'STP changes may age or flush entries; table exhaustion can prevent learning. Both can increase unknown-unicast flooding.'},
          {title: 'Multicast', rule: 'Multicast can flood. IGMP snooping learns receiver membership to limit supported IPv4 multicast delivery, while retaining required router ports.'}
        ],
        sourceIds: ['flooding', 'latency', 'rstp', 'igmp']
      },
      {
        id: 'vlans', title: 'VLANs and trunks', cue: 'Access: one data VLAN. Trunk: several VLANs.',
        notes: [
          {title: 'Access and voice', rule: 'An access port normally carries untagged data; a configured phone voice VLAN can carry tagged voice alongside it.'},
          {title: '802.1Q trunk', rule: 'A trunk carries multiple VLANs. VLANs must be allowed and active; native-VLAN traffic is untagged by default.'},
          {title: 'Default and native', rule: 'VLAN 1 commonly starts as access/native VLAN. Native VLANs should match; defaults and native tagging are configurable.'},
          {title: 'Between VLANs', rule: 'Inter-VLAN traffic needs Layer 3 routing. SVIs provide VLAN IP interfaces, including management on a Layer 2 switch.'}
        ],
        sourceIds: ['vlan', 'trunks', 'voice', 'svi']
      },
      {
        id: 'stp', title: 'STP and loop protection', cue: 'Lowest bridge ID wins; lowest root cost wins.',
        notes: [
          {title: 'Root and path', rule: 'STP prevents loops. Rapid PVST+ runs per VLAN. Lowest bridge ID wins: priority, then MAC. Root ports minimize total root cost.'},
          {title: 'Roles and states', rule: 'Designated ports forward for their segment; alternates back up root paths. Discarding: no data/learning. Learning: MAC learning only. Forwarding: both.'},
          {title: 'Edge protection', rule: 'PortFast starts edge forwarding quickly; STP remains active. BPDU Guard error-disables a protected port when a BPDU arrives.'},
          {title: 'Other guards', rule: 'Root Guard blocks superior BPDUs from changing the root path. Loop Guard blocks when expected BPDUs disappear. Interface BPDU filtering can create loops.'}
        ],
        sourceIds: ['stp', 'rstp', 'stp-guards', 'loop-guard']
      },
      {
        id: 'etherchannel', title: 'EtherChannel and LACP', cue: 'Several links, one logical port-channel.',
        notes: [
          {title: 'Layer 2 or Layer 3', rule: 'A Layer 2 bundle carries access/trunk traffic; a routed bundle puts its IP address on the logical port-channel.'},
          {title: 'LACP modes', rule: 'Active initiates; passive responds. Active–active and active–passive work; passive–passive does not negotiate. Static on does not use LACP.'},
          {title: 'Consistency', rule: 'Members need compatible speed, duplex, Layer 2/3 mode, and VLAN settings. STP sees an operational Layer 2 bundle as one link.'},
          {title: 'Load sharing', rule: 'A flow normally hashes onto one member. Aggregate capacity increases across flows; one flow does not gain every member’s bandwidth.'}
        ],
        sourceIds: ['etherchannel', 'etherchannel-hash']
      },
      {
        id: 'security', title: 'Protect switch ports', cue: 'Validate sources and limit unwanted traffic.',
        notes: [
          {title: 'Port security', rule: 'Limit permitted source MACs. Protect drops violations; restrict also records them; shutdown error-disables. Sticky learning still needs saved configuration to persist.'},
          {title: 'DHCP snooping', rule: 'Reject server replies on untrusted ingress ports; trust the legitimate server path. Snooping builds address bindings.'},
          {title: 'DAI', rule: 'Dynamic ARP Inspection validates ARP bindings. Static hosts may need ARP ACLs because DHCP bindings can be absent.'},
          {title: 'Storm control', rule: 'Limit configured broadcast, multicast, or unknown-unicast rates where supported. This limits storms; it does not replace STP.'}
        ],
        sourceIds: ['port-security', 'dhcp-dai', 'dai-static']
      },
      {
        id: 'links', title: 'Links, errors, and PoE', cue: 'Read counters as clues, then confirm.',
        notes: [
          {title: 'Port state', rule: 'Administratively down means shutdown is configured. A disconnected link needs cable, peer, optic, and port checks.'},
          {title: 'CRC and duplex', rule: 'Rising CRC/FCS errors suggest corruption. Check cabling, optics, interference, and duplex; a counter alone cannot identify the cause.'},
          {title: 'Drops', rule: 'Output drops often indicate congestion or queue pressure. Compare new counter increments and traffic load, not historical totals alone.'},
          {title: 'Power over Ethernet', rule: 'PoE needs compatible switch/device capabilities, enough power budget, and suitable cabling. Data connectivity does not guarantee sufficient power.'}
        ],
        sourceIds: ['interfaces', 'latency', 'poe']
      },
      {
        id: 'discovery', title: 'Discovery and Cisco extras', cue: 'CDP/LLDP discover; DTP negotiates; VTP distributes.',
        notes: [
          {title: 'CDP and LLDP', rule: 'Both discover Layer 2 neighbors. CDP is Cisco proprietary; LLDP is an open standard suited to mixed vendors.'},
          {title: 'Scope and direction', rule: 'Enable the protocol globally and on the port. LLDP transmit advertises; receive learns. Disabling transmit does not disable receive.'},
          {title: 'DTP', rule: 'DTP negotiates trunks: auto–auto does not form one; desirable–auto can. Static trunk plus nonegotiate avoids DTP negotiation.'},
          {title: 'VTP', rule: 'VTP distributes VLAN database changes according to version and mode. It does not assign access ports or route between VLANs.'}
        ],
        sourceIds: ['cdp', 'lldp', 'trunks', 'vtp']
      }
    ],
    questions: [
      {
        id: 'forwarding-01', topic: 'forwarding', type: 'single',
        prompt: 'A frame enters Gi0/3 in VLAN 20. Its source is 0200.0000.0031 and its destination is 0200.0000.0099. With normal MAC learning enabled, which entry does the switch learn from this frame?',
        options: [
          {id: 'a', text: 'VLAN 20, 0200.0000.0099 → Gi0/3'},
          {id: 'b', text: 'VLAN 20, 0200.0000.0031 → Gi0/3'},
          {id: 'c', text: 'VLAN 1, both addresses → Gi0/3'},
          {id: 'd', text: 'The destination IPv4 address → Gi0/3'}
        ], answers: ['b'], accepted: [],
        explanation: 'The arriving frame proves where its source can be reached. The switch records the source MAC with the ingress port and VLAN; receiving a frame does not prove where its destination lives.',
        memory: 'Learn SOURCE; look up DESTINATION.', sourceIds: ['mac-learning']
      },
      {
        id: 'forwarding-02', topic: 'forwarding', type: 'single',
        prompt: 'This MAC table is current. A unicast frame enters Gi0/1 in VLAN 10 for 0200.0000.0020. All listed ports are forwarding. Where does the switch send it?',
        exhibit: {type: 'table', headers: ['VLAN', 'MAC address', 'Port'], rows: [['10', '0200.0000.0010', 'Gi0/1'], ['10', '0200.0000.0020', 'Gi0/4'], ['20', '0200.0000.0020', 'Gi0/7']]},
        options: [
          {id: 'a', text: 'Gi0/4 only'},
          {id: 'b', text: 'Gi0/4 and Gi0/7'},
          {id: 'c', text: 'Every port in VLAN 10 except Gi0/1'},
          {id: 'd', text: 'Back out Gi0/1'}
        ], answers: ['a'], accepted: [],
        explanation: 'The lookup uses both VLAN 10 and the destination MAC. That entry points to Gi0/4. The identical address in VLAN 20 belongs to a different forwarding context.',
        memory: 'Destination MAC + VLAN selects the egress port.', sourceIds: ['mac-learning', 'flooding']
      },
      {
        id: 'forwarding-03', topic: 'forwarding', type: 'multi',
        prompt: 'During a switch review, which TWO statements correctly describe ordinary Layer 2 forwarding and address tables?',
        options: [
          {id: 'a', text: 'If the destination is learned on the ingress port, the switch filters that frame instead of sending it back.'},
          {id: 'b', text: 'The ARP table maps a destination MAC directly to an Ethernet switch port.'},
          {id: 'c', text: 'The MAC table maps a MAC address and VLAN to a port; ARP resolves an IPv4 address to a MAC address.'},
          {id: 'd', text: 'Every received frame must be flooded before it can be forwarded.'},
          {id: 'e', text: 'A Layer 2 switch must learn the destination IP route before forwarding a known unicast frame.'}
        ], answers: ['a', 'c'], accepted: [],
        explanation: 'Filtering avoids transmitting a frame back onto the segment that already supplied it. MAC forwarding entries locate Layer 2 destinations; ARP entries resolve IPv4 neighbors. An ordinary Layer 2 forwarding decision does not require an IP routing lookup.',
        memory: 'MAC table = where; ARP = which MAC.', sourceIds: ['mac-learning', 'mac-arp']
      },
      {
        id: 'forwarding-04', topic: 'forwarding', type: 'single',
        prompt: 'Four PCs connect directly to four full-duplex switch ports. Two ports belong to VLAN 10 and two to VLAN 20. There are no other links. Using normal CCNA domain counting, how many collision domains and broadcast domains are present?',
        options: [
          {id: 'a', text: '1 collision domain and 1 broadcast domain'},
          {id: 'b', text: '2 collision domains and 4 broadcast domains'},
          {id: 'c', text: '4 collision domains and 1 broadcast domain'},
          {id: 'd', text: '4 collision domains and 2 broadcast domains'}
        ], answers: ['d'], accepted: [],
        explanation: 'Each dedicated switch link is counted separately, and the two VLANs separate broadcasts. Full-duplex links do not actually experience Ethernet collisions; “collision domain” is the traditional exam counting term here.',
        memory: 'Count switch links for collision domains; count VLANs for broadcast domains.', sourceIds: ['vlan', 'interfaces']
      },
      {
        id: 'flooding-01', topic: 'flooding', type: 'multi',
        prompt: 'An unknown-unicast frame enters Gi0/1 in VLAN 10. The destination is absent from the MAC table. Based on these port conditions, which TWO ports carry the flooded copy? Assume no additional filtering.',
        exhibit: {type: 'table', headers: ['Port', 'VLAN participation', 'STP state for VLAN 10'], rows: [['Gi0/1', 'Access VLAN 10; ingress', 'Forwarding'], ['Gi0/2', 'Access VLAN 10', 'Forwarding'], ['Gi0/3', 'Access VLAN 20', 'Not participating'], ['Gi0/4', 'Trunk; VLAN 10 allowed and active', 'Forwarding'], ['Gi0/5', 'Access VLAN 10', 'Discarding']]},
        options: [
          {id: 'a', text: 'Gi0/1'}, {id: 'b', text: 'Gi0/2'}, {id: 'c', text: 'Gi0/3'}, {id: 'd', text: 'Gi0/4'}, {id: 'e', text: 'Gi0/5'}
        ], answers: ['b', 'd'], accepted: [],
        explanation: 'Only Gi0/2 and Gi0/4 can forward this VLAN’s traffic. Exclude the ingress port, the other VLAN, and the STP-discarding port. An eligible trunk participates in the flood just as an eligible access port does.',
        memory: 'Same VLAN + forwarding + not ingress.', sourceIds: ['flooding', 'trunks', 'rstp']
      },
      {
        id: 'flooding-02', topic: 'flooding', type: 'multi',
        prompt: 'A network normally forwards most unicast traffic to one port. After a disruption, many unicast frames are copied across their VLAN. Which TWO observations could directly explain this increase?',
        options: [
          {id: 'a', text: 'A stable, complete MAC table still contains every destination on the correct port.'},
          {id: 'b', text: 'A spanning-tree topology change caused relevant dynamic MAC entries to be flushed or aged more quickly.'},
          {id: 'c', text: 'The configured interface descriptions were shortened.'},
          {id: 'd', text: 'A valid destination MAC was successfully relearned on its current port.'},
          {id: 'e', text: 'The forwarding table reached capacity and could not learn some destination locations.'}
        ], answers: ['b', 'e'], accepted: [],
        explanation: 'Both events can leave a destination absent from the forwarding table. Flooding then follows the normal unknown-unicast rule. Ordinary aging can also remove an entry; it is not accurate to say that aging never causes flooding or that an aged entry inherently creates excessive updates.',
        memory: 'Missing destination entry is the common mechanism.', sourceIds: ['flooding', 'rstp', 'latency']
      },
      {
        id: 'flooding-03', topic: 'flooding', type: 'single',
        prompt: 'A quiet printer’s dynamic MAC entry expires. A PC still has the printer’s IP-to-MAC mapping in its ARP cache and sends it a frame. What does the switch normally do with that first frame?',
        options: [
          {id: 'a', text: 'Flood it to eligible ports in the same VLAN, excluding ingress.'},
          {id: 'b', text: 'Use the PC’s ARP cache to identify the printer’s physical switch port.'},
          {id: 'c', text: 'Drop it because ordinary aging makes a MAC address invalid.'},
          {id: 'd', text: 'Send it into every VLAN on the switch.'}
        ], answers: ['a'], accepted: [],
        explanation: 'ARP knowledge at the PC does not restore the switch’s missing port mapping. The frame is unknown unicast to this switch. When the printer sends a frame back, the switch can learn its source MAC again.',
        memory: 'A host can remember the MAC while the switch forgets its port.', sourceIds: ['latency', 'mac-learning', 'mac-arp']
      },
      {
        id: 'flooding-04', topic: 'flooding', type: 'single',
        prompt: 'A training video uses IPv4 multicast. Only two user ports have receivers for this group, but many unrelated PCs receive copies. Which feature can use receiver membership to limit unnecessary multicast delivery?',
        options: [
          {id: 'a', text: 'PortFast'},
          {id: 'b', text: 'VTP client mode'},
          {id: 'c', text: 'IGMP snooping'},
          {id: 'd', text: 'LACP passive mode'}
        ], answers: ['c'], accepted: [],
        explanation: 'IGMP snooping watches membership messages and builds multicast forwarding state. Supported multicast streams can then reach member ports and required multicast-router ports instead of every user port. Special groups and platform settings can have different flooding behavior.',
        memory: 'IGMP snooping tracks who wants the multicast group.', sourceIds: ['igmp']
      },
      {
        id: 'vlans-01', topic: 'vlans', type: 'single',
        prompt: 'Both ends of an 802.1Q trunk use native VLAN 99. Native-VLAN tagging is disabled. An ordinary untagged data frame arrives on that trunk. Which VLAN receives it?',
        options: [
          {id: 'a', text: 'VLAN 1, because all untagged frames always belong to VLAN 1'},
          {id: 'b', text: 'VLAN 99'},
          {id: 'c', text: 'Every VLAN allowed on the trunk'},
          {id: 'd', text: 'No VLAN; trunks always reject untagged data'}
        ], answers: ['b'], accepted: [],
        explanation: 'Under the stated configuration, untagged trunk data is classified into the native VLAN: 99. VLAN 1 is a common default, not a permanent rule. Native tagging can be enabled on platforms that support it.',
        memory: 'Untagged trunk data follows the configured native VLAN.', sourceIds: ['trunks']
      },
      {
        id: 'vlans-02', topic: 'vlans', type: 'single',
        prompt: 'Two switches have working trunks and active VLANs 10, 20, and 30. VLANs 10 and 20 work across the link, but VLAN 30 does not. This output is from one end. What is the immediate configuration problem?',
        exhibit: {type: 'code', text: 'Port        Status       Native vlan\nGi0/24      trunking     99\n\nPort        Vlans allowed on trunk\nGi0/24      10,20'},
        options: [
          {id: 'a', text: 'The link must become an access port for VLAN 30.'},
          {id: 'b', text: 'VLAN 30 must equal the native VLAN to cross a trunk.'},
          {id: 'c', text: 'LLDP must learn a neighbor before VLAN 30 can cross.'},
          {id: 'd', text: 'VLAN 30 is missing from the trunk’s allowed VLAN list.'}
        ], answers: ['d'], accepted: [],
        explanation: 'A VLAN can exist locally yet be excluded from a trunk. Add VLAN 30 to the required allowed lists and verify it is active and forwarding. Making it native is not required.',
        memory: 'Exists locally does not mean allowed on the trunk.', sourceIds: ['trunks', 'vlan']
      },
      {
        id: 'vlans-03', topic: 'vlans', type: 'single',
        prompt: 'Staff in VLAN 10 and printers in VLAN 20 can communicate within their own VLANs. The trunk is correct. What additional capability is needed for controlled communication between these VLANs?',
        options: [
          {id: 'a', text: 'Layer 3 routing, such as correctly configured SVIs with routing enabled on a capable switch, plus correct host gateways'},
          {id: 'b', text: 'CDP on every access port'},
          {id: 'c', text: 'A single management SVI on a Layer 2-only switch; no routing is needed'},
          {id: 'd', text: 'The same port-security maximum on all ports'}
        ], answers: ['a'], accepted: [],
        explanation: 'A trunk transports VLANs but does not route between them. A router or capable Layer 3 switch supplies the routing function. An SVI used only for Layer 2 switch management does not by itself enable inter-VLAN routing.',
        memory: 'Trunk carries VLANs; routing connects their IP subnets.', sourceIds: ['vlan', 'svi']
      },
      {
        id: 'vlans-04', topic: 'vlans', type: 'single',
        prompt: 'An IP phone and its attached PC share one switch access port. The port uses access VLAN 10 and voice VLAN 20. The phone is instructed to tag voice traffic with VLAN 20; the PC sends untagged frames. Which mapping is correct?',
        options: [
          {id: 'a', text: 'PC → VLAN 20; phone voice → VLAN 10'},
          {id: 'b', text: 'Both must use VLAN 10 because the port is an access port'},
          {id: 'c', text: 'PC data → VLAN 10; tagged phone voice → VLAN 20'},
          {id: 'd', text: 'Both must use whichever VLAN is native on the uplink'}
        ], answers: ['c'], accepted: [],
        explanation: 'Voice VLAN support lets an access port carry ordinary untagged PC data and separately tagged voice traffic. The uplink can carry both VLANs if they are permitted there.',
        memory: 'One phone port can carry data access VLAN + tagged voice VLAN.', sourceIds: ['voice']
      },
      {
        id: 'stp-01', topic: 'stp', type: 'single',
        prompt: 'These are all bridges participating in the same VLAN 20 STP instance. The table shows configured base priorities; the same VLAN ID is added to each. Which switch becomes root?',
        exhibit: {type: 'table', headers: ['Switch', 'Base priority', 'Bridge MAC'], rows: [['CORE-A', '32768', '0200.0000.0001'], ['CORE-B', '24576', '0200.0000.00f0'], ['CORE-C', '24576', '0200.0000.0010']]},
        options: [
          {id: 'a', text: 'CORE-A, because its MAC is lowest overall'},
          {id: 'b', text: 'CORE-C, because it ties for lowest priority and has the lower MAC in that tie'},
          {id: 'c', text: 'CORE-B, because the highest MAC wins a priority tie'},
          {id: 'd', text: 'All three share the root role'}
        ], answers: ['b'], accepted: [],
        explanation: 'Compare bridge IDs in order. CORE-B and CORE-C beat CORE-A on priority. CORE-C then wins the MAC tie-breaker. A lower MAC does not override a worse priority.',
        memory: 'Priority first; MAC second. Lowest wins.', sourceIds: ['stp']
      },
      {
        id: 'stp-02', topic: 'stp', type: 'single',
        prompt: 'A non-root switch receives BPDUs for the same root through two candidate ports. Use the shown costs; there is no tie. Which port becomes its root port?',
        exhibit: {type: 'table', headers: ['Local port', 'Neighbor advertised root cost', 'Local port cost'], rows: [['Gi0/1', '4', '19'], ['Gi0/2', '8', '4']]},
        options: [
          {id: 'a', text: 'Gi0/1, because its neighbor advertises the lower cost'},
          {id: 'b', text: 'Gi0/1, because its interface number is lower'},
          {id: 'c', text: 'Neither; every non-root switch blocks all uplinks'},
          {id: 'd', text: 'Gi0/2, because its total root path cost is 12 instead of 23'}
        ], answers: ['d'], accepted: [],
        explanation: 'Add the local port cost to the root cost in the received BPDU. Gi0/1 totals 4 + 19 = 23; Gi0/2 totals 8 + 4 = 12. The lower total wins before later tie-breakers are needed.',
        memory: 'Root cost = received cost + local port cost.', sourceIds: ['stp']
      },
      {
        id: 'stp-03', topic: 'stp', type: 'single',
        prompt: 'An RSTP port is in the learning state. What can it do with ordinary user frames?',
        options: [
          {id: 'a', text: 'Learn source MAC addresses without forwarding user frames'},
          {id: 'b', text: 'Forward user frames without learning any MAC addresses'},
          {id: 'c', text: 'Forward and learn exactly as a forwarding port does'},
          {id: 'd', text: 'Disable the physical interface permanently'}
        ], answers: ['a'], accepted: [],
        explanation: 'RSTP uses discarding, learning, and forwarding states. Learning allows the MAC table to build while user traffic is still held back. STP control processing is separate from forwarding user data.',
        memory: 'Learning learns; forwarding learns and forwards.', sourceIds: ['rstp']
      },
      {
        id: 'stp-04', topic: 'stp', type: 'single',
        prompt: 'A port should connect only to one office PC. You want quick startup and want the port disabled if someone plugs in a switch that sends BPDUs. Which combination fits?',
        options: [
          {id: 'a', text: 'PortFast plus interface BPDU filtering'},
          {id: 'b', text: 'Disable STP globally'},
          {id: 'c', text: 'PortFast plus BPDU Guard'},
          {id: 'd', text: 'LACP passive plus VTP client'}
        ], answers: ['c'], accepted: [],
        explanation: 'PortFast accelerates an end-station port’s transition to forwarding. BPDU Guard reacts to an unexpected BPDU by error-disabling the protected port. PortFast does not turn off STP; BPDU filtering does not supply the requested shutdown behavior.',
        memory: 'Fast for the PC; guard against a switch.', sourceIds: ['stp-guards']
      },
      {
        id: 'stp-05', topic: 'stp', type: 'multi',
        prompt: 'Which TWO protection statements are correct when reviewing a redundant switched network?',
        options: [
          {id: 'a', text: 'Root Guard can block a port that receives a superior BPDU and would otherwise change the intended root path.'},
          {id: 'b', text: 'Interface-level BPDU filtering is a safe replacement for STP on every switch-to-switch link.'},
          {id: 'c', text: 'Loop Guard makes a port forward immediately when expected BPDUs stop arriving.'},
          {id: 'd', text: 'Loop Guard can keep a root or alternate port from becoming forwarding incorrectly after expected BPDUs disappear.'},
          {id: 'e', text: 'BPDU Guard is the feature that elects the lowest-priority root switch.'}
        ], answers: ['a', 'd'], accepted: [],
        explanation: 'Root Guard protects the intended root placement; Loop Guard protects against missing BPDUs on ports that should receive them. Interface BPDU filtering suppresses BPDU exchange and can create loops. Global PortFast BPDU filtering has different behavior and must not be confused with the interface command.',
        memory: 'Root Guard: superior BPDU. Loop Guard: missing expected BPDU.', sourceIds: ['stp-guards', 'loop-guard']
      },
      {
        id: 'etherchannel-01', topic: 'etherchannel', type: 'multi',
        prompt: 'All other member settings match. Which TWO mode pairs can negotiate an LACP EtherChannel?',
        options: [
          {id: 'a', text: 'Passive ↔ passive'},
          {id: 'b', text: 'Active ↔ passive'},
          {id: 'c', text: 'Static on ↔ active, as a negotiated LACP bundle'},
          {id: 'd', text: 'Desirable ↔ auto, as an LACP bundle'},
          {id: 'e', text: 'Active ↔ active'}
        ], answers: ['b', 'e'], accepted: [],
        explanation: 'At least one LACP side must actively initiate negotiation. Passive only responds. Desirable and auto are PAgP terms in EtherChannel configuration; static on does not negotiate LACP.',
        memory: 'LACP needs at least one ACTIVE side.', sourceIds: ['etherchannel']
      },
      {
        id: 'etherchannel-02', topic: 'etherchannel', type: 'single',
        prompt: 'You are adding Gi0/2 to an existing Layer 2 trunk EtherChannel. Speed, duplex, and allowed VLANs match, but Gi0/1 has native VLAN 99 and Gi0/2 has native VLAN 1. What should you correct first?',
        options: [
          {id: 'a', text: 'Give each member a separate routed IP address.'},
          {id: 'b', text: 'Turn one member into an access port.'},
          {id: 'c', text: 'Make the native VLAN and other required member settings consistent.'},
          {id: 'd', text: 'Give the two members identical text descriptions; VLAN differences do not matter.'}
        ], answers: ['c'], accepted: [],
        explanation: 'A logical bundle needs compatible member configurations, including trunk VLAN settings. A Layer 3 bundle instead places its routed IP on the port-channel interface, not separate IP addresses on each member.',
        memory: 'One logical interface needs compatible physical members.', sourceIds: ['etherchannel']
      },
      {
        id: 'etherchannel-03', topic: 'etherchannel', type: 'single',
        prompt: 'Two 1-Gb/s links form an operational EtherChannel using normal hash-based load distribution. One long-lived flow remains near 1 Gb/s while several independent flows can use more total bandwidth. Is this expected?',
        options: [
          {id: 'a', text: 'Yes. One flow normally uses one member; different flows can use different members.'},
          {id: 'b', text: 'No. Every flow must be split packet-by-packet equally across both links.'},
          {id: 'c', text: 'No. STP must disable one member inside every operational bundle.'},
          {id: 'd', text: 'Yes, but only because LACP always halves each member’s speed.'}
        ], answers: ['a'], accepted: [],
        explanation: 'A stable hash usually keeps a flow on one member to avoid packet reordering. The bundle adds aggregate capacity and redundancy, but it does not guarantee that one flow can use the sum of all member link speeds.',
        memory: 'More flows can share more links; one flow usually stays on one.', sourceIds: ['etherchannel-hash']
      },
      {
        id: 'security-01', topic: 'security', type: 'single',
        prompt: 'DHCP snooping is enabled for VLAN 10. The legitimate DHCP server is reached through a trusted uplink. A user connects a small router to an untrusted access port, and it sends DHCP offers. What should the switch do with those offers?',
        options: [
          {id: 'a', text: 'Accept them because offers are broadcasts.'},
          {id: 'b', text: 'Change the port automatically to trusted.'},
          {id: 'c', text: 'Elect the small router as the STP root.'},
          {id: 'd', text: 'Drop the server messages received on the untrusted port.'}
        ], answers: ['d'], accepted: [],
        explanation: 'DHCP snooping prevents untrusted host-facing ports from supplying unauthorized DHCP server replies. Trust is assigned to the legitimate server path, not granted automatically to a device because it offers addresses.',
        memory: 'Trust the authorized DHCP-server path, not the client ports.', sourceIds: ['dhcp-dai']
      },
      {
        id: 'security-02', topic: 'security', type: 'single',
        prompt: 'DAI is enabled. A legitimate printer uses a manually configured IP address, so it has no DHCP snooping binding. Its ARP traffic is rejected. Which targeted remedy is appropriate after verifying the printer’s IP and MAC?',
        options: [
          {id: 'a', text: 'Disable ARP inspection throughout the network.'},
          {id: 'b', text: 'Configure an appropriate ARP ACL for the verified static binding and apply it to DAI for the VLAN.'},
          {id: 'c', text: 'Enable LACP on the printer port.'},
          {id: 'd', text: 'Raise the STP bridge priority.'}
        ], answers: ['b'], accepted: [],
        explanation: 'DAI commonly validates against DHCP snooping information, but a static host may have no such entry. Cisco supports ARP ACLs for verified static mappings, allowing a targeted solution while retaining inspection.',
        memory: 'No DHCP lease can mean no binding; provide the verified static mapping.', sourceIds: ['dhcp-dai', 'dai-static']
      },
      {
        id: 'security-03', topic: 'security', type: 'single',
        prompt: 'A secure access port has reached its allowed MAC limit. You want frames from additional unauthorized MACs dropped, violations recorded, and the port kept operational for the permitted device. Which violation mode matches?',
        options: [
          {id: 'a', text: 'Protect'}, {id: 'b', text: 'Shutdown'}, {id: 'c', text: 'Restrict'}, {id: 'd', text: 'PortFast'}
        ], answers: ['c'], accepted: [],
        explanation: 'Restrict drops violating traffic and increments the violation counter, with notification/logging behavior. Protect drops without the same reporting; shutdown error-disables the port. PortFast is unrelated to port-security violation handling.',
        memory: 'Protect = drop. Restrict = drop + record. Shutdown = disable.', sourceIds: ['port-security']
      },
      {
        id: 'links-01', topic: 'links', type: 'single',
        prompt: 'During a fresh five-minute observation, an Ethernet port’s CRC/FCS error counter keeps increasing. What is the best next conclusion and action?',
        options: [
          {id: 'a', text: 'Suspect frame corruption; inspect cabling, optics, interference, and duplex information, then test the likely cause.'},
          {id: 'b', text: 'Declare the cable faulty with certainty; no other cause is possible.'},
          {id: 'c', text: 'Change the native VLAN because CRC errors prove a VLAN mismatch.'},
          {id: 'd', text: 'Increase the MAC aging timer because CRC errors mean the table is full.'}
        ], answers: ['a'], accepted: [],
        explanation: 'CRC/FCS failures indicate damaged frames, not one unique fault. Physical problems are common suspects; duplex mismatches and other faults can also produce relevant errors. Use current increments and corroborating evidence before deciding on a fix.',
        memory: 'CRC is a clue to corruption, not a diagnosis of one component.', sourceIds: ['interfaces']
      },
      {
        id: 'links-02', topic: 'links', type: 'single',
        prompt: 'An uplink has no new CRC errors, but its output-drop counter rises during large simultaneous backups. What should you investigate first?',
        options: [
          {id: 'a', text: 'A native-VLAN mismatch, because every output drop is a tagging error'},
          {id: 'b', text: 'A disconnected cable, because output drops prove there is no physical link'},
          {id: 'c', text: 'A changed LLDP chassis ID'},
          {id: 'd', text: 'Egress congestion, bursts, queue limits, and oversubscription'}
        ], answers: ['d'], accepted: [],
        explanation: 'Traffic can reach the output queue faster than the uplink can transmit it, especially during bursts. Correlate drop increments with utilization and queue information. A clean CRC counter makes a corruption explanation less compelling here, but does not prove every component is healthy.',
        memory: 'Input corruption and output queue pressure are different clues.', sourceIds: ['latency', 'interfaces']
      },
      {
        id: 'links-03', topic: 'links', type: 'single',
        prompt: 'An access point can pass data when powered by its own adapter, but it will not start from the PoE switch. The switch already powers many phones. Which check is most relevant?',
        options: [
          {id: 'a', text: 'Whether the access point has the lowest STP bridge MAC'},
          {id: 'b', text: 'Remaining PoE budget, the port/device power standard and power requirement, and cable condition'},
          {id: 'c', text: 'Whether VTP has renamed the access-point VLAN'},
          {id: 'd', text: 'Whether the switch learned the access point’s destination MAC before supplying power'}
        ], answers: ['b'], accepted: [],
        explanation: 'A working data path does not guarantee power availability or sufficient wattage. Check the overall budget and per-port capability against the powered device’s requirements, along with PoE status and cabling.',
        memory: 'Data link and electrical power have separate requirements.', sourceIds: ['poe']
      },
      {
        id: 'discovery-01', topic: 'discovery', type: 'single',
        prompt: 'A Cisco switch connects directly to a non-Cisco switch. Both support an open-standard Layer 2 discovery protocol. Which protocol is the best common choice for exchanging neighbor identity?',
        options: [
          {id: 'a', text: 'VTP'}, {id: 'b', text: 'DTP'}, {id: 'c', text: 'LLDP'}, {id: 'd', text: 'LACP'}
        ], answers: ['c'], accepted: [],
        explanation: 'LLDP is the standard neighbor-discovery choice across vendors. For one side to learn the other, the local protocol and receive function must be enabled and the peer must advertise. CDP is Cisco proprietary, although some other vendors also implement it.',
        memory: 'LLDP discovers mixed-vendor neighbors.', sourceIds: ['lldp', 'cdp']
      },
      {
        id: 'discovery-02', topic: 'discovery', type: 'multi',
        prompt: 'A teammate confuses discovery, trunk negotiation, and VLAN distribution. Which TWO statements correctly separate these jobs?',
        options: [
          {id: 'a', text: 'VTP can distribute VLAN database changes; access-port VLAN assignments still need the appropriate local configuration.'},
          {id: 'b', text: 'LLDP routes packets between VLANs after learning a neighbor.'},
          {id: 'c', text: 'DTP dynamic auto at both ends will actively negotiate a trunk without any other change.'},
          {id: 'd', text: 'DTP desirable at one end and auto at the other can form a trunk when the other requirements match.'},
          {id: 'e', text: 'Disabling LLDP transmit automatically disables LLDP receive.'}
        ], answers: ['a', 'd'], accepted: [],
        explanation: 'VTP concerns VLAN database distribution; DTP concerns trunk negotiation. Two auto ports wait for an initiating partner. LLDP only exchanges discovery information, and its transmit and receive controls are independent.',
        memory: 'Discover = CDP/LLDP. Negotiate trunk = DTP. Distribute VLANs = VTP.', sourceIds: ['vtp', 'trunks', 'lldp']
      },
      {
        id: 'command-01', topic: 'forwarding', type: 'command',
        prompt: 'You are at BRANCH-SW#. Display only the dynamically learned MAC-table entries, across all VLANs. Type one show command without the prompt.',
        options: [], answers: [],
        accepted: ['show mac address-table dynamic', 'sh mac address-table dynamic', 'show mac address-table dyn', 'sh mac address-table dyn', 'show mac-address-table dynamic', 'sh mac-address-table dynamic'],
        explanation: 'show mac address-table dynamic displays learned dynamic entries and their VLAN/port mappings. The dynamic keyword excludes static entries. Some older IOS platforms use the hyphenated mac-address-table spelling, which this exercise also accepts.',
        memory: 'show + mac address-table + dynamic', sourceIds: ['show-commands', 'legacy-mac-command']
      },
      {
        id: 'command-02', topic: 'vlans', type: 'command',
        prompt: 'You are at ACCESS-SW#. Display operational trunk ports with their native VLAN and allowed VLAN information. Type one show command without the prompt.',
        options: [], answers: [],
        accepted: ['show interfaces trunk', 'sh interfaces trunk', 'show int trunk', 'sh int trunk'],
        explanation: 'show interfaces trunk summarizes trunk status, native VLANs, and allowed/active/forwarding VLAN information. A configured port that is not operationally trunking might not appear as an active trunk, so further interface checks may still be needed.',
        memory: 'show interfaces trunk', sourceIds: ['show-commands', 'trunks']
      },
      {
        id: 'command-03', topic: 'stp', type: 'command',
        prompt: 'You are at DIST-SW#. Inspect the root bridge and local port roles/states for VLAN 20 only. Type one show command without the prompt.',
        options: [], answers: [],
        accepted: ['show spanning-tree vlan 20', 'sh spanning-tree vlan 20', 'show spanning-tree vl 20', 'sh spanning-tree vl 20', 'show span vlan 20', 'sh span vlan 20'],
        explanation: 'show spanning-tree vlan 20 limits the spanning-tree display to VLAN 20, including root information and participating ports. Check the correct VLAN or instance rather than assuming every VLAN has the same root and blocked port.',
        memory: 'show spanning-tree vlan <number>', sourceIds: ['stp', 'show-commands']
      },
      {
        id: 'command-04', topic: 'etherchannel', type: 'command',
        prompt: 'You are at CORE-SW#. Display a compact overview of port-channels, their protocol, and member-port flags. Type one show command without the prompt.',
        options: [], answers: [],
        accepted: ['show etherchannel summary', 'sh etherchannel summary', 'show etherchannel sum', 'sh etherchannel sum'],
        explanation: 'show etherchannel summary lists groups, port-channel state, negotiation protocol, and member flags. Read the output legend: a configured member is not necessarily bundled and forwarding.',
        memory: 'show etherchannel summary', sourceIds: ['etherchannel', 'show-commands']
      }
    ],
    sources: [
      {id: 'mac-learning', title: 'Cisco: Administering the System — MAC Address Table', url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst3750x_3560x/software/release/15-2_3_e/consolidated_guide/b_1523e_consolidated_3750x_3560X_cg/b_1522e_consolidated_3750x_3560X_cg_chapter_0101.html'},
      {id: 'mac-arp', title: 'Cisco: ARP or CAM Table Issues Troubleshooting', url: 'https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/71079-arp-cam-tableissues.html'},
      {id: 'flooding', title: 'Cisco: Unicast Flooding in Switched Campus Networks', url: 'https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6000-series-switches/23563-143.html'},
      {id: 'latency', title: 'Cisco: Troubleshooting Network Latency and Packet Drops on Catalyst 9000 Switches', url: 'https://www.cisco.com/c/en/us/support/docs/switches/catalyst-9300-series-switches/225617-troubleshooting-network-latency-and.html'},
      {id: 'igmp', title: 'Cisco: Configuring IGMP Snooping and Multicast VLAN Registration', url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst2960cx_3650cx/software/release/15-2_3_e/configuration/guide/b_1523e_consolidated_2960cx_3560cx_cg/b_consolidated_152ex_2960-X_cg_chapter_011111.html'},
      {id: 'vlan', title: 'Cisco: Configure VLAN', url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr2-fwd/vlan/vlan-configuration-guide/configure-vlan.html'},
      {id: 'trunks', title: 'Cisco: Configure VLAN Trunking', url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr2-fwd/vlan/vlan-configuration-guide/configure-vlan-trunks.html'},
      {id: 'voice', title: 'Cisco: Configure Voice VLAN', url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr2-fwd/vlan/vlan-configuration-guide/configure-voice-vlan.html'},
      {id: 'svi', title: 'Cisco: Configuring Interface Characteristics — SVIs', url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst2960x/software/15-2_3_e/consolidated_guide/b_1523e_consolidated_2960x_cg/m_int_inter_cg.html'},
      {id: 'stp', title: 'Cisco: Spanning Tree Protocol', url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr2-fwd/stp/stp-configuration-guide/m-stp.html'},
      {id: 'rstp', title: 'Cisco: Understand Rapid Spanning Tree Protocol (802.1w)', url: 'https://www.cisco.com/c/en/us/support/docs/lan-switching/spanning-tree-protocol/24062-146.html'},
      {id: 'stp-guards', title: 'Cisco: Configuring Optional Spanning-Tree Features', url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst2960/software/release/15-0_2_se/configuration/guide/scg2960/swstpopt.html'},
      {id: 'loop-guard', title: 'Cisco: Understand STP Loop Guard and UDLD Features', url: 'https://www.cisco.com/c/en/us/support/docs/lan-switching/spanning-tree-protocol-stp-8021d/218321-configure-stp-with-loop-guard-and-bpdu-s.html'},
      {id: 'etherchannel', title: 'Cisco: Etherchannels', url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr2-fwd/etherchannel/etherchannel-configuration-guide/etherchannels.html'},
      {id: 'etherchannel-hash', title: 'Cisco: Understand EtherChannel Load Balance and Redundancy', url: 'https://www.cisco.com/c/en/us/support/docs/lan-switching/etherchannel/12023-4.html'},
      {id: 'port-security', title: 'Cisco: Configuring Port-Based Traffic Control', url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst2960x/software/15-2_3_e/consolidated_guide/b_1523e_consolidated_2960x_cg/m_sec_storm_cg.html'},
      {id: 'dhcp-dai', title: 'Cisco: Troubleshoot Dynamic ARP Inspection and IP Source Guard', url: 'https://www.cisco.com/c/en/us/support/docs/switches/lan-switch-software/222274-troubleshoot-dynamic-arp-inspection-dai.html'},
      {id: 'dai-static', title: 'Cisco: Configuring Dynamic ARP Inspection', url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst2960/software/release/15-0_2_se/configuration/guide/scg2960/swdynarp.html'},
      {id: 'interfaces', title: 'Cisco: Troubleshoot Switch Port and Interface Problems', url: 'https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html'},
      {id: 'poe', title: 'Cisco: Catalyst 1000 Hardware Troubleshooting', url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst1000/hardware/installation/24_48_port_hig/b_c1000_24_48_hig/troubleshooting.html'},
      {id: 'cdp', title: 'Cisco: CDP Commands', url: 'https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/cdp/command/cdp-cr-book/cdp-cr-a1.html'},
      {id: 'lldp', title: 'Cisco: LLDP — Link Layer Discovery Protocol', url: 'https://www.cisco.com/c/en/us/td/docs/routers/ios/config/17-x/application-services/b-application-services/m_ce-lldp-multivend.html'},
      {id: 'vtp', title: 'Cisco: Configure VTP', url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr2-fwd/vlan/vlan-configuration-guide/configure-vtp.html'},
      {id: 'show-commands', title: 'Cisco: Catalyst Switch Show Command Reference', url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst2960/software/release/12-2_53_se/command/reference/2960ComRef/cli2.html'},
      {id: 'legacy-mac-command', title: 'Cisco: IOS LAN Switching Command Reference', url: 'https://www.cisco.com/c/en/us/td/docs/ios/lanswitch/command/reference/lsw_book/lsw_s1.html'}
    ]
  };
}));
