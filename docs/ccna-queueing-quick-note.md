# Queueing — simple CCNA note

[Open the practice lesson](https://wishyourbestcode.github.io/EnglishStudy/it-troubleshooting-memory.html) · [Complete guide](it-troubleshooting-memory.md)

**Screenshot answer: B — queueing. Packets are waiting to be sent.**

| What you see | Simple meaning |
| --- | --- |
| Output queue 50/300 | 50 packets waiting to leave; maximum 300. Not full now. |
| Total output drops 100 | 100 accumulated drops, not 100 waiting now. |
| Input queue 175/300/0/0 | 175 waiting in the input queue / 300 maximum / 0 drops / 0 flushes. |
| FIFO | First In, First Out: first arrival goes first. |
| Queueing vs CRC | Queueing adds waiting time. CRC indicates damaged frames. |
| Low average rate | Earlier drops or short bursts are still possible. |

**Remember:** Now / maximum. Drops are separate.

현재 / 최대, 드롭은 별도

**Next check:** Read show interfaces FastEthernet0/0 twice during the problem. Compare the queue size and the increase in total output drops.

**Practise:** Select **Practise → Topic → Queueing & drops**. Start with five questions.

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html) · [Cisco: output drops and short traffic bursts](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-9300-series-switches/225791-frequently-asked-questions-output.html)
