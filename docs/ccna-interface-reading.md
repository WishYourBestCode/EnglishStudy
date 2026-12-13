# Read Cisco interface output in four steps

[Open the guide and 20 questions](https://wishyourbestcode.github.io/EnglishStudy/it-troubleshooting-memory.html#interfaces) · [Complete troubleshooting lesson](it-troubleshooting-memory.md)

Read **status → duplex/speed → errors → load**, then compare both connected devices. You do not need to interpret every line at once.

## The supplied screenshot

These are the relevant lines from the learner's screenshot:

```text
GigabitEthernet0/0/1 is up, line protocol is down
Half Duplex, 1000Mbps, link type is auto, media type is LX
50 collisions, 0 late collision
10 input errors, 0 CRC
txload 1/255, rxload 1/255
```

**The highlighted “Cable disconnect” answer is questionable.** The first status is physical and says `up`. A straightforward disconnected cable normally produces `down/down`. However, seeing half-duplex on only one endpoint does not establish a duplex mismatch either. The exhibit does not supply enough consistent evidence to confirm one of its four proposed causes.

| Read | Meaning | Next thought |
| --- | --- | --- |
| `up, line protocol is down` | Physical status up; data link not operational. | Check both endpoints and logs. |
| `Half Duplex` | One endpoint's duplex mode. | Is the other end half or full? |
| `1000Mbps` | Link speed. | This is capacity, not measured traffic. |
| `50 collisions` | A cumulative collision count. | Ordinary collisions can occur on half-duplex. Are new errors appearing? |
| `0 CRC`, `0 late collision` | Those counters show zero. | This does not prove that every possible fault is absent. |
| `txload 1/255`, `rxload 1/255` | Low displayed average load: about 0.4% of the scale. | High throughput is not established. Short bursts may be hidden by averages. |

[Cisco: interface states and counters](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html) · [Cisco: speed and duplex](https://www.cisco.com/c/en/us/support/docs/lan-switching/ethernet/10561-3.html) · [Cisco: load and interface fields](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html)

## Memorize these four states

| State | Start checking here |
| --- | --- |
| `administratively down / down` | Configuration: look for `shutdown`. |
| `down / down` | Physical path: cable, optics, peer power and port settings. |
| `up / down` | Data-link operation: inspect both endpoints and platform messages. |
| `up / up` | Both statuses are up; still check errors and actual connectivity. |

These are starting points, not one-to-one diagnoses. [Cisco's troubleshooting guide](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html) explains the two status fields and example failures.

## What confirms a duplex mismatch?

On a 100-Mbps Ethernet connection:

| End A | End B | Conclusion |
| --- | --- | --- |
| Half duplex | Full duplex | Duplex mismatch confirmed. |
| Half duplex | Half duplex | Duplex settings match. |
| Half duplex | Not shown | Check the other end before concluding. |

Ordinary collisions alone do not establish a mismatch. A link can also remain `up/up` during a mismatch. [Cisco: duplex negotiation and mismatch examples](https://www.cisco.com/c/en/us/support/docs/lan-switching/ethernet/10561-3.html).

## Commands to memorize

Use each device's actual interface name and compare both ends:

```text
show interfaces GigabitEthernet0/0/1
show running-config interface GigabitEthernet0/0/1
show logging
```

On supporting switch platforms:

```text
show interfaces status
show interfaces counters errors
```

Use operational output for the actual speed and duplex; use configuration to understand how they were requested. Take two timed counter readings to distinguish an old total from new errors. Command availability varies by platform. [Cisco: interface checks](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html).

## Practise

Open **Practise → Topic → Interface status & duplex**. Choose a five-question round, all 20 questions, or mistakes only. Each answer explains the clue and the other choices. Existing saved question results remain attached to their original IDs.

The questions are original learning exercises, not official Cisco exam questions.
