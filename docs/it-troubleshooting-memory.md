# IT troubleshooting: recognize, reason, remember

[Open the interactive lesson](https://wishyourbestcode.github.io/EnglishStudy/it-troubleshooting-memory.html) · [Back to EnglishStudy](../README.md)

Updated 2026-12-12. **24 symptom cards, 20 recall cards, and 66 original practice questions.**

[Read the simple queueing note](ccna-queueing-quick-note.md).
[Read interface output in four steps](ccna-interface-reading.md).

The collection adapts 22 previously discussed support patterns and adds two network study cases. It is a learning reference, not a current incident-status report. Company, location, user, server and private-address details have been removed. Product names remain to help recognition. The CCNA exercises are original study questions, not official exam questions.

## Start with five questions

| Step | Ask yourself | Short cue |
| --- | --- | --- |
| **Scope** | One person, one device, one location, or many? | 범위 |
| **Link** | Is the connection up? Are errors increasing? | 연결 |
| **Address** | Is this the correct endpoint, server, DNS result or share? | 주소 |
| **Access** | Can the user and device authenticate and obtain permission? | 권한 |
| **App** | Are the application settings correct, and does the real task work? | 앱 설정 |

This is a flexible starting order. A clear fuser fault or application error may already point to a particular stage. For a Cisco interface exhibit, read **STATUS → DUPLEX/SPEED → ERRORS → LOAD**, then compare both endpoints.

### A small study routine

1. Read one symptom card and its clue.
2. Hide the explanation. Say: **“I suspect ___ because ___. I will check ___.”**
3. Answer five questions. Explain the clue rather than memorize the answer letter.
4. Write one ticket sentence using your own words.
5. Revisit missed questions tomorrow and several days later. Adjust the pace to your available time.

The interactive page has no timer or automatic next question. Hints and revealed answers enter the review list. A fresh, unassisted correct retry clears an item while preserving the original first-try result. Progress is kept in that browser; use **Export progress** before deleting a Chrome profile or changing computers. Import restores an exported lesson file.

### Evidence wording

| Word | What it means in a ticket |
| --- | --- |
| Reported | Someone described the symptom. |
| Verified | You reproduced or measured it. |
| Suspected | A hypothesis still needs testing. |
| Resolved | The affected user workflow passed verification. |

## Screenshot explanations

### Fiber link: quality fell while traffic stayed light

- Both ends are up/up at 10,000 Mbps with SFP-LR; the scenario states single-mode fiber.
- Site A reliability is 166/255; Site B is 255/255. Both show txload/rxload 1/255.
- Site A input is 264,797,000 bits/sec and output is 122,464,000 bits/sec: about 2.65% and 1.22% of 10 Gbps.

**Interpretation:** The best listed answer is A: investigate interface errors. Lower reliability is the main clue; the exhibit does not show sustained high utilization.

**Limit:** The claim that errors are increasing needs two timed samples. The exact faulty part is not established. The load fraction and rates are not perfectly consistent; both still suggest light average utilization. Brief bursts remain possible.

**Remember:** Quality down + light load → check errors.

[Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html) · [Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html) · [Cisco: 10GBASE SFP+ media specifications](https://www.cisco.com/c/en/us/products/collateral/interfaces-modules/transceiver-modules/data_sheet_c78-455693.html)

### Copper link: CRC errors are not broadcasts

- 3,612,699 input errors and 3,612,699 CRC errors are shown.
- Only 67 broadcasts are shown. A separate multicast total must not be read as the broadcast count.
- Counters were never cleared; current traffic is low. The output shows zero late collisions, one interface reset and five lost-carrier events.

**Interpretation:** The green A answer appears incorrect. B, a cable/physical connection problem, is the best offered choice because the evidence points to damaged frames.

**Limit:** A specific bad cable is not proven, and the large error total may be historical. Compare current increments and check both ends before declaring the fault active. Recent reliability of 255/255 does not erase old counters.

**Remember:** CRC = damaged frames. Broadcast = many listeners.

[Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html) · [Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html) · [Cisco: CRC troubleshooting concepts (IOS XR examples)](https://www.cisco.com/c/en/us/support/docs/routers/asr-9000-series-aggregation-services-routers/225385-troubleshoot-interface-crc-errors-on.html)

### Low latency, unreliable transfers: read the FCS counter

- Connections to the directly connected server show little delay, but transfers are slow or unreliable.
- The show interfaces counters errors display contains a high FCS-Err count.
- The question provides no cable-length measurement or confirmed speed/duplex comparison.

**Interpretation:** B, a physical cable fault, is the best offered explanation. FCS errors make the physical connection the strongest lead; low latency does not prove reliable transfers.

**Limit:** The exact failed component is not proven. A cable, connector, port, NIC or relevant duplex configuration can require investigation. A high historical total alone does not prove an active problem; compare timed readings. Low latency neither rules out excessive cable length nor confirms correct peer settings.

**Remember:** Count → check connection → retest. — 증가량 확인 → 연결 점검 → 재시험

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html) · [Cisco: CRC troubleshooting concepts (IOS XR examples)](https://www.cisco.com/c/en/us/support/docs/routers/asr-9000-series-aggregation-services-routers/225385-troubleshoot-interface-crc-errors-on.html) · [Cisco: latency and packet drops on Catalyst 9000](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-9300-series-switches/225617-troubleshooting-network-latency-and.html)

### Queueing: packets are waiting to leave

- The link is up/up at 100 Mb/s and full duplex.
- Input queue 175/300/0/0 means size/max/drops/flushes. Output queue 50/300 means 50 waiting, maximum 300.
- Total output drops are 100. CRC, input errors, collisions and late collisions are zero; the 30-second rates show zero.

**Interpretation:** B, queueing, is the best offered answer. Packets waiting in a queue can experience delay.

**Limit:** The output queue is not full now: 50 is less than 300. The 100 drops are cumulative. Zero error counters do not prove all hardware is healthy, and the output does not prove a duplex mismatch. Compare timed readings; low averages do not rule out earlier drops or brief bursts.

**Remember:** Queue = waiting line. Waiting adds delay. — 큐는 대기 줄, 기다리면 지연

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html) · [Cisco: output drops and short traffic bursts](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-9300-series-switches/225791-frequently-asked-questions-output.html)

### Up/down: question the cable-disconnect answer key

- GigabitEthernet0/0/1 is up, line protocol is down: the local physical link is detected, but the line protocol is not operational.
- The excerpt reports half duplex and 50 collisions. The peer duplex setting and the time span of these counters are missing.
- txload and rxload are 1/255. CRC and late-collision counters are zero in the displayed excerpt.

**Interpretation:** The highlighted cable-disconnect answer is questionable. A simple disconnected Ethernet cable normally shows physical down. Compare the duplex settings at both ends; this excerpt does not confirm a mismatch.

**Limit:** Do not replace one unsupported certainty with another. Ordinary half-duplex collisions alone do not prove a mismatch, and the totals may be historical. Collect fresh output and logs from both endpoints. Verify the reported speed, duplex and medium against the actual platform.

**Remember:** Status → duplex/speed → errors → load. Compare both ends.

[Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html) · [Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html) · [Cisco: Ethernet speed and duplex negotiation](https://www.cisco.com/c/en/us/support/docs/lan-switching/ethernet/10561-3.html)

## Fast symptom index

| Symptom | First clue | Memory cue |
| --- | --- | --- |
| Many guests cannot connect to Wi-Fi | Find the stage: join, address, login portal, or internet. | Many people → shared dependency. |
| One user cannot connect to VPN | Working internet and working VPN are separate tests. | Internet first; VPN second. |
| Data Central login fails at several locations | The same application fails across different sites. | Many sites → check the common service. |
| A new PC has a different join type from the required build | AzureAdJoined and DomainJoined describe different states. | Cloud join and domain join answer different questions. |
| A replacement PC cannot run the keycard application | Software installation is only the first verification step. | Installed → opens → connects → works. |
| Visionline displays a startup error | Compare one affected client with a working client. | Error code = clue; logs = evidence. |
| The keycard encoder does not work from one PC | A network encoder is selected by its configured identity. | Choose the right encoder before checking its cable. |
| The PC cannot use its 3C payment terminal | Power, transport and workstation assignment are separate. | Power → connection → assignment. |
| A POSitouch room charge posts to the wrong outlet in OPERA | The transaction arrived, but the destination label is wrong. | It arrived, but the label is wrong → trace the mapping. |
| A restaurant room charge never reaches OPERA | No posting appears: trace the transaction and any rejection. | No arrival → trace the path. |
| A shared drive cannot be opened on the new PC | A server address is not a complete share path. | Server + share + permission. |
| A network printer cannot be found during setup | Discovery failure does not prove hardware failure. | Know the model; verify the address. |
| The Lexmark printer displays a Service Fuser error | Hardware readiness and network reachability are different. | Reachable and printable are different. |
| Colour smears remain after replacing a cartridge | An internal test page helps isolate the printer itself. | Test page first; part replacement after evidence. |
| Scanning works differently after a PC replacement | First ask where the scanned file should appear. | Where should the scan land? |
| The user cannot sign in because of Authenticator | Find whether failure occurs before or during the second factor. | Password step or second-factor step? |
| A password reset works, but the user is prompted or locked out again | Record when the failure repeats and where it originates. | A reset changes the password; logs reveal the repeat source. |
| A person says they did not send an email bearing their name | A display name alone does not establish who sent a message. | A displayed name is not proof of origin. |
| Bookmarks, history, or passwords disappear after removing a Chrome profile | Signing out and deleting a local profile are different actions. | Cache is temporary; profile data is the target. |
| A vertical green line remains on a monitor | Check whether the line follows the display or the source. | Change one part; see whether the fault follows. |
| The Windows PC repeatedly restarts or reports a bugcheck | An event records a crash; it does not identify its cause. | Event = occurrence; evidence = cause. |
| Windows reinstallation appears stuck for many hours | The exact setup stage changes the next step. | Identify the stage before choosing recovery. |
| The link is up, but connections are intermittent | Low reliability or new CRC errors can matter more than an up/up status. | Link up? Still check quality. |
| Traffic slows when output queues fill | Output drops rising under load suggest a busy egress path. | CRC = damage. Queue drops = a crowded exit. |

## Case details

The example ticket sentences are templates. Adapt them to the checks you actually performed; do not record an installation, repair or successful test just because it appears in an example.

### 01. Many guests cannot connect to Wi-Fi

**Category:** Network

**Observation from the learning case:** Several people at the same location reported Wi-Fi failure.

**Clue:** Find the stage: join, address, login portal, or internet.

**Check next:**

1. Ask whether devices cannot join Wi-Fi, cannot receive an address, or can join but cannot reach the internet.
2. Compare another access point or a known working device, and check whether wired access is also affected.
3. Check existing network alerts and the site procedure before considering a restart.

**What is not established:** An access point, authentication service, DHCP service, uplink, or internet outage has not been identified as the cause.

**Remember:** Many people → shared dependency. — 범위부터 확인

**Connection to troubleshooting:** Scope and shared network dependencies.

> Multiple users report Wi-Fi connectivity issues. The affected area and failure stage are being investigated.

[Microsoft: Test-NetConnection](https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection)

### 02. One user cannot connect to VPN

**Category:** Network

**Observation from the learning case:** A VPN connection failed during access troubleshooting.

**Clue:** Working internet and working VPN are separate tests.

**Check next:**

1. Capture the exact VPN error and confirm ordinary internet access works.
2. Check whether the account and MFA work for another permitted sign-in.
3. Compare the same approved VPN configuration with a working device or ask whether other users are affected.

**What is not established:** The failure could involve the local internet connection, credentials, MFA, device configuration, or the VPN service.

**Remember:** Internet first; VPN second. — 인터넷 먼저, VPN 다음

**Connection to troubleshooting:** Reachability, authentication and service access.

> The user cannot establish a VPN connection. Error details and the scope of impact are being checked.

[Microsoft: Test-NetConnection](https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection)

### 03. Data Central login fails at several locations

**Category:** Applications

**Observation from the learning case:** Users at multiple locations reported the same Data Central login problem.

**Clue:** The same application fails across different sites.

**Check next:**

1. Collect the application name, exact error, start time, and affected locations without posting private details publicly.
2. Check whether other applications and internet access still work.
3. Check known incidents and contact the application's support owner with the shared symptoms.

**What is not established:** A central service, identity provider, or vendor issue is possible, but a shared cause is not yet established.

**Remember:** Many sites → check the common service. — 여러 지점이면 공통 서비스

**Connection to troubleshooting:** Scope narrows the fault domain.

> The same application login issue has been reported at multiple locations. Next: check the common service with the application support owner.

### 04. A new PC has a different join type from the required build

**Category:** Identity

**Observation from the learning case:** The new PC was described as Microsoft Entra joined when the expected build was an on-premises domain-joined PC.

**Clue:** AzureAdJoined and DomainJoined describe different states.

**Check next:**

1. Run dsregcmd /status and read AzureAdJoined and DomainJoined under Device State.
2. Compare the result with the approved build requirement and a working equivalent PC.
3. Route any join correction through the device management procedure; preserve the user's access and data.

**What is not established:** The join type alone does not prove why a particular application failed, and domain joined does not automatically mean hybrid joined.

**Remember:** Cloud join and domain join answer different questions. — 클라우드 가입과 도메인 가입 구분

**Connection to troubleshooting:** Identity is separate from link connectivity.

> The device appears to be Entra joined. The required domain join configuration is being verified against the approved build.

[Microsoft: interpret dsregcmd device join state](https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-device-dsregcmd)

### 05. A replacement PC cannot run the keycard application

**Category:** Hotel systems

**Observation from the learning case:** Visionline was reported missing from a replacement workstation; installation was later reported complete.

**Clue:** Software installation is only the first verification step.

**Check next:**

1. Confirm the approved client is installed and matches the supported site version.
2. Compare its configured server with a working workstation.
3. Verify startup, sign-in, encoder selection, and a permitted test card as separate checks.

**What is not established:** Installing the application does not by itself confirm server access or successful keycard encoding.

**Remember:** Installed → opens → connects → works. — 설치 후 실제 작업 확인

**Connection to troubleshooting:** An up link does not prove an application works.

> Visionline installation has been reported complete. Application access and keycard encoding still require verification.

### 06. Visionline displays a startup error

**Category:** Hotel systems

**Observation from the learning case:** A Visionline startup error was shown while configuring a workstation.

**Clue:** Compare one affected client with a working client.

**Check next:**

1. Record the exact error, time, client version, and whether other workstations work.
2. Compare the configured server and test the documented client-to-server connection from the affected PC.
3. Review relevant application and Windows logs with the support owner.

**What is not established:** The manufacturer's meaning for the specific code and the root cause were not established in the conversation.

**Remember:** Error code = clue; logs = evidence. — 오류 코드는 단서

**Connection to troubleshooting:** DNS, TCP reachability and authentication are different checks.

> Visionline fails to start on the workstation. The error, server configuration, and affected scope are being reviewed.

[Microsoft: Test-NetConnection](https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection) · [Microsoft: Windows services and network ports](https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements)

### 07. The keycard encoder does not work from one PC

**Category:** Hotel systems

**Observation from the learning case:** The encoder was described as a network device, with a particular encoder assigned to the workstation.

**Clue:** A network encoder is selected by its configured identity.

**Check next:**

1. Confirm whether this encoder is network-connected or directly connected.
2. Confirm the selected encoder name and approved address against the site's configuration.
3. Compare a working workstation and test the actual card-writing function after the connection is restored.

**What is not established:** A missing direct USB connection is not a fault if the approved design uses a network encoder.

**Remember:** Choose the right encoder before checking its cable. — 올바른 인코더 선택

**Connection to troubleshooting:** IP endpoints do not need a local USB cable.

> The workstation must use the assigned network encoder. Encoder selection and connectivity require verification.

[Microsoft: Test-NetConnection](https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection)

### 08. The PC cannot use its 3C payment terminal

**Category:** Hotel systems

**Observation from the learning case:** Staff reported that the workstation was not connected to its payment terminal and could not take payments.

**Clue:** Power, transport and workstation assignment are separate.

**Check next:**

1. Check terminal power and the approved physical or network connection.
2. Identify which workstation and payment application should use this terminal.
3. Ask the payment support owner to verify the integration and perform the approved test.

**What is not established:** The connection method, workstation association, and exact failing payment stage were not confirmed.

**Remember:** Power → connection → assignment. — 전원 → 연결 → 할당

**Connection to troubleshooting:** Check the path before application association.

> The workstation cannot communicate with the payment terminal. Connection details and the assigned terminal are being checked.

### 09. A POSitouch room charge posts to the wrong outlet in OPERA

**Category:** POS and interfaces

**Observation from the learning case:** The charge reached the hotel system but appeared under another restaurant's account; users also described the wrong outlet appearing at login.

**Clue:** The transaction arrived, but the destination label is wrong.

**Check next:**

1. Compare the expected outlet with the outlet shown before the charge is submitted.
2. Test scope: another user on the same terminal, then the same user on another terminal.
3. Trace one approved example through the POS and hotel interface logs with the application owner.

**What is not established:** The source of the wrong identifier—user, terminal, POS server, or hotel interface mapping—was not established.

**Remember:** It arrived, but the label is wrong → trace the mapping. — 도착했는데 잘못됨 = 매핑 확인

**Connection to troubleshooting:** Application mapping differs from packet delivery.

> Restaurant room charges are posting under the wrong outlet account. The POS outlet selection and interface mapping require investigation.

[Oracle: OPERA 5 interface transaction mapping](https://docs.oracle.com/cd/E98457_01/opera_5_6_core_help/understanding_the_web_config_dept_codes_tabbed_area.htm)

### 10. A restaurant room charge never reaches OPERA

**Category:** POS and interfaces

**Observation from the learning case:** Room charging failed in an environment using an Eltima restaurant-to-hotel interface.

**Clue:** No posting appears: trace the transaction and any rejection.

**Check next:**

1. Determine whether one charge or all room charges fail, and capture the time and exact error.
2. Check the documented interface status at both ends and relevant logs.
3. Follow the site's approved reconnect procedure, then verify one permitted posting.

**What is not established:** A connection problem, interface service failure, rejected posting, or application configuration issue may be involved.

**Remember:** No arrival → trace the path. — 도착 안 함 = 경로 확인

**Connection to troubleshooting:** Check each integration stage.

> Restaurant room charges are not reaching the hotel system. Interface connectivity and posting logs are being checked.

[Oracle: OPERA interface status and monitoring](https://docs.oracle.com/cd/E53533_01/opera_5_05_00_core_help/interface_startup_and_monitoring.htm)

### 11. A shared drive cannot be opened on the new PC

**Category:** Files and access

**Observation from the learning case:** A server address was supplied, but the shared drive could not be located from the workstation.

**Clue:** A server address is not a complete share path.

**Check next:**

1. Get the full approved UNC path from a working PC: \\SERVER\ShareName. Compare the actual mapping with net use.
2. Compare server reachability and the user's permitted access.
3. Verify the correct path and account before recreating the drive mapping.

**What is not established:** A server address alone does not identify the required share, and the failure may involve path, reachability, authentication, or permission.

**Remember:** Server + share + permission. — 서버 + 공유 이름 + 권한

**Connection to troubleshooting:** Name resolution, TCP reachability and permission.

> The shared drive is unavailable on the workstation. The full share path and access permissions are being verified.

[Microsoft: Test-NetConnection](https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection) · [Microsoft: Windows services and network ports](https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements)

### 12. A network printer cannot be found during setup

**Category:** Printing

**Observation from the learning case:** Some network printers could not be located; exact models and addresses were requested.

**Clue:** Discovery failure does not prove hardware failure.

**Check next:**

1. Confirm the printer's model, power state, and address from its control panel or a working print queue.
2. Check whether a working PC can print and whether the new PC can reach the approved printer address.
3. Verify the correct printer port and supported driver before adding the queue.

**What is not established:** Failure to discover a printer does not prove that the printer hardware has failed.

**Remember:** Know the model; verify the address. — 모델과 주소 확인

**Connection to troubleshooting:** Correct endpoint, network and protocol.

> The network printer could not be located. Its address, network connection, and existing queue configuration are being verified.

[Microsoft: Test-NetConnection](https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection)

### 13. The Lexmark printer displays a Service Fuser error

**Category:** Printing

**Observation from the learning case:** The printer itself displayed a Service Fuser message.

**Clue:** Hardware readiness and network reachability are different.

**Check next:**

1. Record the complete error code, model, and control-panel status.
2. Check whether the printer is reachable separately from whether it can print.
3. Use the manufacturer's service procedure or contracted repair route.

**What is not established:** The message identifies a printer fault to investigate; it does not establish that the network connection is down or identify the exact failed part.

**Remember:** Reachable and printable are different. — 연결됨과 인쇄 가능은 다름

**Connection to troubleshooting:** A reachable host can still have an application/device fault.

> The printer displays a Service Fuser error. The documented service procedure and network availability are being checked separately.

[Lexmark: example of a model-specific fuser service guide](https://support.lexmark.com/en_us/printers/printer/T654/article/SO4739.html)

### 14. Colour smears remain after replacing a cartridge

**Category:** Printing

**Observation from the learning case:** A colour smear continued after a cartridge replacement.

**Clue:** An internal test page helps isolate the printer itself.

**Check next:**

1. Print the printer's internal test page to separate printer output from an application-specific problem.
2. Record whether the mark repeats, affects one colour, or rubs off; keep a sample.
3. Check the model's documented print-quality procedure and service route.

**What is not established:** The fuser, imaging components, media, or another part of the print path has not been confirmed as the cause.

**Remember:** Test page first; part replacement after evidence. — 테스트 페이지부터

**Connection to troubleshooting:** Change one variable at a time.

> Print smearing persists after cartridge replacement. A test sample and printer diagnostics are needed for further investigation.

### 15. Scanning works differently after a PC replacement

**Category:** Printing

**Observation from the learning case:** Different devices used USB scanning, scan-to-computer, or a configured destination; staff asked about scan-to-email.

**Clue:** First ask where the scanned file should appear.

**Check next:**

1. Ask whether the expected destination is a local application, a network folder, or an email inbox.
2. Confirm the connection type and the existing working workflow.
3. Verify the scan application or destination path and permitted credentials for that workflow.

**What is not established:** These are separate workflows, so a working printer queue does not prove that the required scan destination is configured.

**Remember:** Where should the scan land? — 스캔 파일은 어디로?

**Connection to troubleshooting:** USB, shared-folder and email workflows use different paths.

> The scanning workflow needs configuration on the replacement PC. The expected destination and connection method are being confirmed.

### 16. The user cannot sign in because of Authenticator

**Category:** Identity

**Observation from the learning case:** The user reported an Authenticator error while accessing email.

**Clue:** Find whether failure occurs before or during the second factor.

**Check next:**

1. Record the exact sign-in error and whether the prompt reaches the user's registered device.
2. Use the organization's identity verification and account recovery procedure.
3. Check sign-in evidence and apply an MFA reset only when the authorized procedure calls for it.

**What is not established:** An MFA registration problem is possible; a password problem or access policy may also be involved.

**Remember:** Password step or second-factor step? — 비밀번호 단계? MFA 단계?

**Connection to troubleshooting:** Authentication is separate from basic connectivity.

> The user reports an Authenticator error during sign-in. Next: verify identity and follow the approved account recovery process.

### 17. A password reset works, but the user is prompted or locked out again

**Category:** Identity

**Observation from the learning case:** Repeated password prompts and lockouts were reported, with password-change and expiry flags discussed.

**Clue:** Record when the failure repeats and where it originates.

**Check next:**

1. Check the account's current lockout, expiry, and must-change status.
2. Record the next failure time and correlate event 4740 (lockout) and relevant 4625 failures with the account support team; check the source and logon type.
3. Look for applications or devices still using old credentials, then verify after the supported correction.

**What is not established:** Stale credentials, account flags, connectivity, or synchronization may be involved; the recurring source was not proven.

**Remember:** A reset changes the password; logs reveal the repeat source. — 반복 원인은 로그에서

**Connection to troubleshooting:** Correlate time, source and result.

> The user is experiencing recurring password prompts or lockouts after a reset. Account status and the source of subsequent failures are being investigated.

[Microsoft: account lockout event 4740](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4740) · [Microsoft: failed logon event 4625](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4625)

### 18. A person says they did not send an email bearing their name

**Category:** Security

**Observation from the learning case:** The apparent sender denied sending the message.

**Clue:** A display name alone does not establish who sent a message.

**Check next:**

1. Preserve the original message and headers through the approved reporting method.
2. Record the reported sender denial and any links or attachments opened.
3. Assign the investigation to the security team and track its outcome.

**What is not established:** Spoofing, impersonation, or an account compromise cannot be distinguished from the display name alone.

**Remember:** A displayed name is not proof of origin. — 표시 이름만 믿지 않기

**Connection to troubleshooting:** Evidence and escalation before a cause is confirmed.

> The apparent sender reported that they did not send the message. Security investigation is required to determine its origin.

### 19. Bookmarks, history, or passwords disappear after removing a Chrome profile

**Category:** Files and access

**Observation from the learning case:** The user removed a Chrome account/profile and later identified the visible profile folders as new.

**Clue:** Signing out and deleting a local profile are different actions.

**Check next:**

1. Clarify whether the user signed out or deleted the Chrome profile.
2. Check the original Google account for saved data and any actual backup available before the deletion.
3. Preserve remaining profile data before changing or restoring anything.

**What is not established:** The conversation did not establish whether the old data was synchronized, backed up, or recoverable. Folder dates and cache alone do not prove a backup exists.

**Remember:** Cache is temporary; profile data is the target. — 캐시보다 프로필 데이터

**Connection to troubleshooting:** Preserve evidence before attempting recovery.

> Chrome data is missing after profile removal. Account-saved data and available backups are being checked before recovery changes.

[Google: Chrome profiles and profile removal](https://support.google.com/chrome/answer/2364824?hl=en)

### 20. A vertical green line remains on a monitor

**Category:** Hardware

**Observation from the learning case:** A line persisted after the monitor was power-cycled.

**Clue:** Check whether the line follows the display or the source.

**Check next:**

1. Check whether the line also appears on the monitor's own menu or self-test screen.
2. Compare a known good cable, port, or source without changing several things at once.
3. Record the model and test results for the repair or replacement route.

**What is not established:** The monitor panel, cable, port, or graphics output has not been isolated as the cause.

**Remember:** Change one part; see whether the fault follows. — 한 번에 하나씩 비교

**Connection to troubleshooting:** Known-good comparison isolates a fault.

> A vertical line persists after power cycling. Display, cable, and source checks are needed to isolate the fault.

### 21. The Windows PC repeatedly restarts or reports a bugcheck

**Category:** Hardware

**Observation from the learning case:** Unexpected restarts and bugcheck events were discussed.

**Clue:** An event records a crash; it does not identify its cause.

**Check next:**

1. Record the stop code, event times, recent changes, and whether a dump was created.
2. Check the approved hardware diagnostics and relevant system events.
3. Preserve diagnostic evidence and escalate recurring crashes before declaring a hardware replacement necessary.

**What is not established:** An event number alone does not identify the faulty driver or hardware component.

**Remember:** Event = occurrence; evidence = cause. — 이벤트는 발생 기록

**Connection to troubleshooting:** Logs support hypotheses; they are not a diagnosis alone.

> The PC is experiencing recurring unexpected restarts. Bugcheck details and diagnostic evidence are being collected.

### 22. Windows reinstallation appears stuck for many hours

**Category:** Operating system

**Observation from the learning case:** An installation was reported as still running after an unusually long wait.

**Clue:** The exact setup stage changes the next step.

**Check next:**

1. Record the exact screen, percentage, elapsed time, and any displayed error.
2. Check whether the installation has visible progress and whether important data and recovery information are available.
3. Use the supported recovery procedure for the observed stage and collect the setup error if it repeats.

**What is not established:** A frozen screen alone does not show whether setup is active, waiting for input, or failing on storage, media, or another dependency.

**Remember:** Identify the stage before choosing recovery. — 복구 전에 단계 확인

**Connection to troubleshooting:** Collect the symptom before choosing an action.

> Windows setup has shown no apparent progress for an extended period. The installation stage and recovery options are being assessed.

### 23. The link is up, but connections are intermittent

**Category:** Network

**Observation from the learning case:** CCNA study pattern: one end showed lower reliability while the link was lightly used.

**Clue:** Low reliability or new CRC errors can matter more than an up/up status.

**Check next:**

1. Read show interfaces for state, speed, duplex, load and error counters.
2. Compare two timed readings while reproducing the problem; check both endpoints.
3. Use the supported known-good cable or optic checks, changing one component at a time.

**What is not established:** One counter snapshot does not prove an active fault or identify the failed component. A low average can hide brief bursts.

**Remember:** Link up? Still check quality. — 연결됨이어도 품질 확인

**Connection to troubleshooting:** LINK → LOAD → ERRORS → COMPARE.

> The link is operational, but intermittent connectivity is reported. Interface error trends and both endpoints are being checked.

[Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html) · [Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html) · [Cisco: CRC troubleshooting concepts (IOS XR examples)](https://www.cisco.com/c/en/us/support/docs/routers/asr-9000-series-aggregation-services-routers/225385-troubleshoot-interface-crc-errors-on.html)

### 24. Traffic slows when output queues fill

**Category:** Network

**Observation from the learning case:** Original practice scenario: output drops grow during busy periods while CRC remains unchanged.

**Clue:** Output drops rising under load suggest a busy egress path.

**Check next:**

1. Compare time-correlated utilization, output drops and error counters.
2. Check the downstream capacity and traffic pattern, including brief bursts.
3. Discuss capacity or queue policy with the network owner after the evidence identifies the bottleneck.

**What is not established:** Queue drops and damaged frames are different evidence. Changing the informational BW value does not upgrade the physical link.

**Remember:** CRC = damage. Queue drops = a crowded exit. — CRC는 손상, 큐 드롭은 출구 혼잡

**Connection to troubleshooting:** Distinguish congestion from corruption.

> Output drops increase during the affected period. Egress capacity and queue behaviour are being investigated.

[Cisco: bandwidth interface command](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-a1.html) · [Cisco: latency and packet drops on Catalyst 9000](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-9300-series-switches/225617-troubleshooting-network-latency-and.html)

## Recall cards

Cover the answer column. Say the next check and the reason before looking.

| Prompt | Answer | Cue |
| --- | --- | --- |
| What do you ask before changing settings? | Is it one user, one device, one location, or many locations? Compare what the affected devices share. | One or many? |
| The interface says up/up. Is troubleshooting finished? | No. The link and protocol are up; error counters and the actual user task still need checking. | Up is only the start. |
| What should increasing CRC errors make you investigate? | Received frames are failing their integrity check. Compare both ends and investigate the physical path and relevant duplex settings. | CRC: check the connection. |
| Which field means quality, and which means traffic? | Reliability is a quality indicator; txload and rxload indicate traffic load. Read their names before their numbers. | Quality ≠ quantity. |
| Millions of old errors: is the fault active now? | Not necessarily. Take two timed samples. An increasing counter during the symptom is stronger evidence. | Two readings tell a story. |
| 250 Mbps on a 10 Gbps link: how busy is it? | Convert 10 Gbps to 10,000 Mbps. 250 ÷ 10,000 × 100 = 2.5% in that direction. | Same units, then divide. |
| High output drops and no new CRC: where do you look? | Look at outgoing queue congestion, bursts and the downstream capacity. Do not equate every drop with a bad cable. | Busy exit, not necessarily damaged frames. |
| Does a large multicast total prove a broadcast storm? | No. Read the actual broadcast counter and its current rate; multicast is a separate traffic category. | Read the counter name. |
| What changes when a charge arrives under the wrong outlet? | Investigate outlet selection and transaction mapping. When no charge arrives, trace the interface path and any posting rejection. | Missing = path. Wrong label = mapping. |
| A printer responds on the network but shows Service Fuser. What does that tell you? | Reachability and the ability to print are separate. Record the complete model-specific fault and use the service procedure. | Reachable ≠ printable. |
| How do you distinguish Entra, domain and hybrid join? | dsregcmd /status: AzureAdJoined YES + DomainJoined NO = Entra; NO + YES = domain; YES + YES = hybrid (ordinary Entra/AD deployments). | Read both join fields. |
| TCP 135 succeeds. Does that prove a Visionline client works? | No. A TCP test checks that endpoint only. If the supported version uses RPC, other RPC connections and authentication still matter. Check the configured port and version; 135 is not a generic installer or encoder setting. | A door opens; the task still needs testing. |
| Why is a server IP alone not enough to map a shared drive? | You need the complete share path, such as \\SERVER\ShareName, plus an account that has access. Compare a working mapping. | Server + share + permission. |
| Does a network keycard encoder need USB to this PC? | Not if the supported design is network based. Check the assigned encoder, its address and the application connection. | Correct device, correct path. |
| What is the first question after browser data disappears? | Did you sign out, or delete the profile? Check saved account data and actual backups. Cache and recently modified folders do not establish a usable backup. | Profile before cache. |
| What is the difference between reported, verified, suspected and resolved? | Reported: someone described it. Verified: you measured or reproduced it. Suspected: a hypothesis. Resolved: the affected workflow passed its check. | Say what the evidence shows. |
| How are FCS and CRC related in Ethernet troubleshooting? | The frame check sequence (FCS) carries a CRC-based integrity value. A failed check means corruption was detected; it does not prove which component failed. | FCS / CRC → check frame quality. |
| Can ping be quick while file transfers remain unreliable? | Yes. Ping delay is one measurement. Compare the actual transfer with new FCS/CRC errors and queue drops to distinguish corruption from congestion. | Quick reply ≠ reliable transfer. |
| Output queue 50/300 and total drops 100: what do they mean? | 50 waiting now; 300 maximum; 100 accumulated drops. The queue is not currently full. | Now / maximum; total drops are separate. |
| Why can FIFO queueing add delay? | A queue is a waiting line. FIFO sends the first arrival first, so packets behind it wait. | First in line, first served. |

## Practice questions and answer key

The bank contains 56 CCNA interface questions and 10 applied work-ticket questions. Questions use generic examples. Expand the answer only after choosing.

For the 8 questions about FCS errors, select **Practise → Topic → FCS errors** in the interactive lesson. They also remain part of **CCNA only**. Use **All questions** to work through the entire topic or **5-question round** for a short session.

For the 8 short queueing questions, select **Practise → Topic → Queueing & drops**. Open **Quick note: queues and drops** above the quiz, or [read the separate note](ccna-queueing-quick-note.md).

For the 20 new interface-reading questions, select **Practise → Topic → Interface status & duplex**, or [open the focused lesson](https://wishyourbestcode.github.io/EnglishStudy/it-troubleshooting-memory.html#interfaces). The short guide explains status, duplex, error counters and load without treating one clue as proof of a cause.

### 01. A working link shows reliability 170/255 and very light traffic. What should you investigate first?

CCNA · Foundation

```text
Practice output
Link: up/up
reliability 170/255
txload 1/255, rxload 1/255
```

- **A.** A missing default route
- **B.** Interface errors and the physical path
- **C.** Sustained link congestion
- **D.** Excessive broadcast traffic

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: B. Interface errors and the physical path**

Low reliability points toward link quality. Light traffic does not support sustained congestion. Inspect the error counters next.

**Why the other choices fail:**

- **A:** No routing evidence is shown.
- **C:** The traffic is light, so sustained congestion is not supported.
- **D:** No current broadcast-rate evidence was provided.

**Remember:** Quality down? Check errors.

[Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html) · [Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 02. A copper port has 9,000 new CRC errors in one minute, only 12 new broadcasts, and low utilization. Which area is the best starting point?

CCNA · Foundation

```text
Over the last minute
CRC: +9,000
Broadcasts: +12
Utilization: low
```

- **A.** Broadcast storm control
- **B.** Increasing the informational bandwidth value
- **C.** Cable, connectors and the two ports
- **D.** Changing the subnet mask

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: C. Cable, connectors and the two ports**

The new CRC errors identify corrupted frames. Isolate the physical path; a cable is a candidate, not the only possible cause.

**Why the other choices fail:**

- **A:** Few new broadcasts do not support a storm.
- **B:** The BW setting does not repair damaged frames.
- **D:** A subnet change does not repair frame corruption.

**Remember:** CRC: check the connection.

[Cisco: CRC troubleshooting concepts (IOS XR examples)](https://www.cisco.com/c/en/us/support/docs/routers/asr-9000-series-aggregation-services-routers/225385-troubleshoot-interface-crc-errors-on.html)

</details>

### 03. An interface has 500,000 CRC errors, but its counters were last reset months ago. What proves the fault is happening now?

CCNA · Applied

```text
Last clearing: several months ago
500000 input errors, 500000 CRC
```

- **A.** The lifetime total is large
- **B.** The current reliability is 255/255
- **C.** The link uses copper
- **D.** The CRC count increases during a timed test

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: D. The CRC count increases during a timed test**

An accumulated total includes history. New errors during the affected period are much stronger evidence of an active fault.

**Why the other choices fail:**

- **A:** A lifetime total includes historical incidents.
- **B:** Recent good reliability does not date the old errors.
- **C:** Copper can work correctly; the medium alone proves nothing.

**Remember:** Two readings tell a story.

[Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html) · [Cisco: CRC troubleshooting concepts (IOS XR examples)](https://www.cisco.com/c/en/us/support/docs/routers/asr-9000-series-aggregation-services-routers/225385-troubleshoot-interface-crc-errors-on.html)

</details>

### 04. A 10 Gbps link receives 250 Mbps. Approximately how much of its capacity is used in that direction?

CCNA · Applied

- **A.** 2.5%
- **B.** 25%
- **C.** 250%
- **D.** 0.025%

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: A. 2.5%**

10 Gbps is 10,000 Mbps. Calculate 250 ÷ 10,000 × 100 = 2.5%.

**Why the other choices fail:**

- **B:** 25% would be 2,500 Mbps.
- **C:** 250% would exceed the line rate.
- **D:** The percent conversion requires multiplying the ratio by 100.

**Remember:** Same units, then divide.

</details>

### 05. An interface reports many multicast packets. Which statement is justified?

CCNA · Foundation

- **A.** A broadcast storm is proven
- **B.** Multicast traffic was counted; broadcast is a separate category
- **C.** Every packet contains a CRC error
- **D.** All endpoints receive every packet

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: B. Multicast traffic was counted; broadcast is a separate category**

Read the counter label. A multicast total is not a broadcast rate or proof of a storm.

**Why the other choices fail:**

- **A:** Multicast and broadcast are different categories.
- **C:** A traffic count does not establish corruption.
- **D:** Multicast is group-directed; it is not simply broadcast.

**Remember:** Read the label before the number.

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 06. A new 10GBASE-LR optic is being matched to its normal supported fiber type. Which pairing should you expect?

CCNA · Foundation

- **A.** LR with multimode fiber because all optics use multimode
- **B.** LR with Category 6 copper
- **C.** LR with single-mode fiber
- **D.** LR with any fiber regardless of its specifications

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: C. LR with single-mode fiber**

Cisco specifies single-mode fiber for its 10GBASE-LR modules. Verify the actual optic model and link budget for the installation.

**Why the other choices fail:**

- **A:** Standard 10GBASE-LR is designed for single-mode fiber.
- **B:** An optical LR module is not a copper Ethernet port.
- **D:** Fiber type, wavelength and optical specifications still matter.

**Remember:** LR: long reach, single mode.

[Cisco: 10GBASE SFP+ media specifications](https://www.cisco.com/c/en/us/products/collateral/interfaces-modules/transceiver-modules/data_sheet_c78-455693.html)

</details>

### 07. A link is up/up, but file transfers repeatedly fail. What does up/up establish?

CCNA · Foundation

- **A.** The local link and line protocol are operational, not that all traffic is error-free
- **B.** Every application is healthy
- **C.** The firewall permits all ports
- **D.** The cable cannot be faulty

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: A. The local link and line protocol are operational, not that all traffic is error-free**

Keep checking counters and the end-to-end path. An operational link can still deliver damaged frames or have higher-layer problems.

**Why the other choices fail:**

- **B:** Application health requires an application test.
- **C:** Link state does not establish firewall permissions.
- **D:** A working signal can still carry errors.

**Remember:** Up is a start, not a health certificate.

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 08. One end is configured for 100 Mbps full duplex; the peer operates at 100 Mbps half duplex. What should be checked?

CCNA · Applied

- **A.** Only the IP subnet mask
- **B.** Only the local full-duplex setting
- **C.** Only the configured BW value
- **D.** Both endpoints’ speed, duplex and negotiation settings

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: D. Both endpoints’ speed, duplex and negotiation settings**

The duplex modes disagree. Compare both sides and follow the site’s intended negotiation design.

**Why the other choices fail:**

- **A:** An IP mask does not explain the duplex disagreement.
- **B:** Looking at one end misses the mismatch.
- **C:** BW does not negotiate duplex.

**Remember:** Duplex needs a pair.

[Cisco: Ethernet speed and duplex negotiation](https://www.cisco.com/c/en/us/support/docs/lan-switching/ethernet/10561-3.html)

</details>

### 09. An engineer changes an interface bandwidth value. Does that alone change the Ethernet port’s physical line speed?

CCNA · Foundation

- **A.** Yes; BW always changes the negotiated line speed
- **B.** No; the interface bandwidth value is informational
- **C.** Yes; raising it repairs physical errors
- **D.** Yes; changing one end updates the peer automatically

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: B. No; the interface bandwidth value is informational**

The interface bandwidth command informs higher-level calculations. It does not replace speed negotiation or repair hardware.

**Why the other choices fail:**

- **A:** BW is not the physical speed command.
- **C:** It cannot remove physical corruption.
- **D:** A local metadata change does not configure the peer.

**Remember:** BW describes; speed operates.

[Cisco: bandwidth interface command](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-a1.html)

</details>

### 10. During busy periods, output queues fill and output drops rise while CRC stays at zero. What is the best first hypothesis?

CCNA · Applied

- **A.** A broadcast storm is proved by any dropped packet
- **B.** CRC corruption on the receiving cable
- **C.** Egress congestion or bursts exceeding the available buffer
- **D.** An incorrect DNS suffix

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: C. Egress congestion or bursts exceeding the available buffer**

The loss occurs in the outgoing queue. Inspect the traffic pattern and available egress capacity before replacing a cable.

**Why the other choices fail:**

- **A:** Dropped packets alone do not identify broadcasts.
- **B:** Output queue loss differs from input CRC corruption.
- **D:** DNS is not the queue evidence shown here.

**Remember:** Queue drops: traffic waiting for the exit.

[Cisco: latency and packet drops on Catalyst 9000](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-9300-series-switches/225617-troubleshooting-network-latency-and.html)

</details>

### 11. A five-minute utilization average is low. Which claim is too strong?

CCNA · Applied

- **A.** The link was not continuously saturated throughout that average
- **B.** Check shorter intervals if the symptom is brief
- **C.** Inspect queue drops as well as average load
- **D.** There cannot have been a short traffic burst

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: D. There cannot have been a short traffic burst**

An average can hide short peaks. Use finer measurements and queue evidence when the symptom is intermittent.

**Why the other choices fail:**

- **A:** A genuinely low average does not show continuous saturation.
- **B:** A shorter interval can reveal a brief peak.
- **C:** Queue evidence adds detail the average can hide.

**Remember:** Average can hide a burst.

[Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html) · [Cisco: latency and packet drops on Catalyst 9000](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-9300-series-switches/225617-troubleshooting-network-latency-and.html)

</details>

### 12. CRC errors keep increasing on one printer connection. Which test best isolates the problem?

CCNA · Applied

- **A.** Try a known-good cable, then compare new errors
- **B.** Raise the informational BW value
- **C.** Change speed and duplex on one side without checking its peer
- **D.** Restart every switch before collecting evidence

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: A. Try a known-good cable, then compare new errors**

Changing one suspected component makes the result interpretable. If errors continue, examine the ports and endpoint NIC.

**Why the other choices fail:**

- **B:** The metadata BW value does not fix CRC errors.
- **C:** One-sided changes can introduce another mismatch.
- **D:** A mass restart destroys useful comparison and interrupts other users.

**Remember:** One change, one comparison.

[Cisco: CRC troubleshooting concepts (IOS XR examples)](https://www.cisco.com/c/en/us/support/docs/routers/asr-9000-series-aggregation-services-routers/225385-troubleshoot-interface-crc-errors-on.html)

</details>

### 13. A study display shows reliability 255/255. What should you remember?

CCNA · Foundation

- **A.** All applications must be healthy
- **B.** The reliability indicator is at its maximum; other checks still matter
- **C.** The link is fully saturated
- **D.** Exactly 255 users are connected

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: B. The reliability indicator is at its maximum; other checks still matter**

Reliability and utilization are different fields. A maximum reliability value does not prove application access.

**Why the other choices fail:**

- **A:** Application access is a separate layer.
- **C:** Load, not reliability, describes utilization.
- **D:** 255 is the scale, not the number of users.

**Remember:** Reliability is quality; load is traffic.

[Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html)

</details>

### 14. A connection drops briefly and the lost-carrier count increases. What is a reasonable starting check?

CCNA · Foundation

- **A.** The DNS suffix alone
- **B.** The routing metric alone
- **C.** The physical connection at both ends
- **D.** The total broadcast count alone

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: C. The physical connection at both ends**

Loss of carrier suggests a link-signal problem. Check connections, cable and relevant hardware, then correlate timestamps.

**Why the other choices fail:**

- **A:** DNS does not carry the physical signal.
- **B:** Routing metrics do not establish the signal fault.
- **D:** A broadcast total does not explain signal loss.

**Remember:** Carrier lost? Follow the wire.

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 15. Which observation most directly supports investigating a broadcast storm?

CCNA · Foundation

- **A.** A rapidly rising broadcast rate with widespread disruption
- **B.** A large historical CRC count
- **C.** A large multicast total without a time interval
- **D.** A large lifetime unicast total

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: A. A rapidly rising broadcast rate with widespread disruption**

A current broadcast rate and matching impact are relevant evidence. One historic total alone cannot establish a current storm.

**Why the other choices fail:**

- **B:** CRC is corruption, not broadcast rate.
- **C:** A multicast total does not establish a broadcast storm.
- **D:** A lifetime unicast total does not show current broadcast rate.

**Remember:** Storm means many broadcasts now.

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 16. A port’s input CRC counter rises. Where was the corruption detected?

CCNA · Foundation

- **A.** Only at the original sender
- **B.** Only in frames transmitted from this port
- **C.** Only at a remote application server
- **D.** In frames received by that port

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: D. In frames received by that port**

Input means receiving. Inspect the path from the sender through the medium to this receiver; the receiving counter does not identify the failed part by itself.

**Why the other choices fail:**

- **A:** The receiving port detected the checksum mismatch.
- **B:** Input means received, not transmitted.
- **C:** This is a link-level counter at the interface.

**Remember:** Input = into this port.

[Cisco: CRC troubleshooting concepts (IOS XR examples)](https://www.cisco.com/c/en/us/support/docs/routers/asr-9000-series-aggregation-services-routers/225385-troubleshoot-interface-crc-errors-on.html)

</details>

### 17. A port has old CRC errors. During a new test, traffic passes normally and the CRC total remains unchanged. What should the ticket say?

CCNA · Applied

- **A.** The cable is definitely broken now
- **B.** Historic CRC errors observed; no new CRC errors during this test
- **C.** There were never any errors
- **D.** A broadcast storm has been fixed

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: B. Historic CRC errors observed; no new CRC errors during this test**

Record what the measurement actually showed, including the test interval. Avoid turning old counters into a current diagnosis.

**Why the other choices fail:**

- **A:** No new errors were measured in the test.
- **C:** The historic counter shows errors did occur.
- **D:** No broadcast diagnosis or repair is established.

**Remember:** Write the observation, not a guess.

</details>

### 18. A practice answer says “broadcast storm,” but the exhibit shows few broadcasts and many CRC errors. What is the best learning approach?

CCNA · Applied

- **A.** Memorize the green answer automatically
- **B.** Ignore the counter names
- **C.** Check the evidence and vendor definitions; flag the answer key
- **D.** Assume CRC means broadcast

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: C. Check the evidence and vendor definitions; flag the answer key**

For this pattern, corrupted frames support investigating the physical path. A coloured answer is not stronger evidence than the output.

**Why the other choices fail:**

- **A:** A highlighted key can contain a mistake.
- **B:** The counter name gives the number its meaning.
- **D:** CRC is an integrity check, not a broadcast counter.

**Remember:** Evidence before answer colour.

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html) · [Cisco: CRC troubleshooting concepts (IOS XR examples)](https://www.cisco.com/c/en/us/support/docs/routers/asr-9000-series-aggregation-services-routers/225385-troubleshoot-interface-crc-errors-on.html)

</details>

### 19. At 10:00 the CRC count is 1,200. At 10:01 it is 1,260, with no counter reset. How many new CRC errors occurred?

CCNA · Foundation

- **A.** 1,260
- **B.** 2,460
- **C.** 60
- **D.** None, because the link is up

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: C. 60**

Subtract the first value from the second: 1,260 − 1,200 = 60 new errors in that minute. Correlate this interval with the reported symptom.

**Why the other choices fail:**

- **A:** 1,260 is the accumulated total.
- **B:** Adding the readings counts history twice.
- **D:** Link state does not erase errors.

**Remember:** Current errors = later − earlier.

[Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html)

</details>

### 20. A report says reliability 166/255 proves exactly 34.9% end-to-end packet loss. What should you say?

CCNA · Applied

- **A.** It is an averaged interface indicator; measure end-to-end loss separately
- **B.** The missing 89 points must mean 89 lost users
- **C.** Reliability and utilization are the same measurement
- **D.** Any reliability below 255 means the interface is down

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: A. It is an averaged interface indicator; measure end-to-end loss separately**

The indicator shows reduced interface reliability. Its complement is not a direct measurement of end-to-end application packet loss.

**Why the other choices fail:**

- **B:** The scale is not a user count.
- **C:** Quality and traffic load are different.
- **D:** The interface can be up while experiencing errors.

**Remember:** Indicator, not an end-to-end loss test.

[Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html)

</details>

### 21. A POSitouch room charge reaches OPERA under another restaurant’s outlet. What is the best starting point?

Work tickets · Applied

- **A.** Restart every network switch
- **B.** Compare outlet selection and trace the transaction mapping
- **C.** Replace the encoder
- **D.** Declare the hotel server unreachable

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: B. Compare outlet selection and trace the transaction mapping**

Arrival is established, so trace which outlet identifier was selected, sent and mapped. The symptom alone does not locate the incorrect setting.

**Why the other choices fail:**

- **A:** A shared restart does not target the evidence.
- **C:** Keycard encoding is a different workflow.
- **D:** The charge arrived, so total unreachability is not supported.

**Remember:** Wrong destination label → mapping.

[Oracle: OPERA 5 interface transaction mapping](https://docs.oracle.com/cd/E98457_01/opera_5_6_core_help/understanding_the_web_config_dept_codes_tabbed_area.htm)

</details>

### 22. No room charge appears in the hotel system. What evidence should you collect first?

Work tickets · Applied

- **A.** Only the default printer model
- **B.** Only a successful internet ping
- **C.** Assume it is the same wrong-outlet issue
- **D.** Scope, transaction time, interface status and rejection logs

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: D. Scope, transaction time, interface status and rejection logs**

A missing transaction can fail at transport, integration or validation. Track one example and locate the failing stage before changing configuration.

**Why the other choices fail:**

- **A:** A printer is not the posting path.
- **B:** Internet access does not verify the integration.
- **C:** A missing transaction differs from a mislabelled one.

**Remember:** No arrival → trace the path.

[Oracle: OPERA interface status and monitoring](https://docs.oracle.com/cd/E53533_01/opera_5_05_00_core_help/interface_startup_and_monitoring.htm)

</details>

### 23. A new PC shows AzureAdJoined: YES and DomainJoined: NO. Which join state does that describe?

Work tickets · Foundation

- **A.** On-premises AD domain joined
- **B.** Microsoft Entra hybrid joined
- **C.** Microsoft Entra joined
- **D.** Neither cloud joined nor domain joined

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: C. Microsoft Entra joined**

For an ordinary Entra/AD device, these fields indicate Entra join without on-premises AD domain join. Verify the required build before making changes.

**Why the other choices fail:**

- **A:** A domain-joined device would show DomainJoined YES.
- **B:** Hybrid requires both fields to be YES.
- **D:** AzureAdJoined is already YES.

**Remember:** Cloud YES + domain NO = Entra.

[Microsoft: interpret dsregcmd device join state](https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-device-dsregcmd)

</details>

### 24. A Visionline client can reach TCP 135 on its server, but startup still fails. What is established?

Work tickets · Applied

- **A.** Every required connection and permission is working
- **B.** The tested TCP endpoint is reachable; other requirements still need checking
- **C.** The encoder must use 135 as its configured port
- **D.** The client needs a server restart immediately

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: B. The tested TCP endpoint is reachable; other requirements still need checking**

A successful TCP connection does not prove application login, service health or all RPC endpoints. Use the supported version’s configuration and logs.

**Why the other choices fail:**

- **A:** One TCP test cannot verify the full workflow.
- **C:** An RPC port is not a universal encoder or installer setting.
- **D:** No evidence yet justifies restarting the server.

**Remember:** Open port ≠ working application.

[Microsoft: Test-NetConnection](https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection) · [Microsoft: Windows services and network ports](https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements)

</details>

### 25. The assigned keycard encoder is network connected. Someone suggests adding a USB cable because one PC cannot use it. What should you check first?

Work tickets · Foundation

- **A.** Selected encoder and its documented network configuration
- **B.** Whether every encoder can be factory reset
- **C.** A replacement PC’s screen resolution
- **D.** The payment terminal receipt font

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: A. Selected encoder and its documented network configuration**

Confirm the connection method and the correct encoder selection, then test the documented path. Missing USB is not a fault in a network-based design.

**Why the other choices fail:**

- **B:** Resetting all encoders would be disruptive and unsupported.
- **C:** Display settings do not identify the encoder.
- **D:** Payment printing is a separate workflow.

**Remember:** Correct encoder, correct path.

</details>

### 26. The Lexmark printer responds on the network and displays Service Fuser. Which statement is best?

Work tickets · Foundation

- **A.** A ping response proves it can print
- **B.** The error proves that the Ethernet cable is broken
- **C.** The printer must need a new IP address
- **D.** The printer is reachable, but the printing fault needs model-specific service checks

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: D. The printer is reachable, but the printing fault needs model-specific service checks**

Treat reachability and print readiness as separate facts. Record the full error and model before selecting the vendor’s service procedure.

**Why the other choices fail:**

- **A:** A ping response is not a print test.
- **B:** The message does not establish a network cable failure.
- **C:** Changing the address does not explain the fuser message.

**Remember:** Reachable ≠ printable.

[Lexmark: example of a model-specific fuser service guide](https://support.lexmark.com/en_us/printers/printer/T654/article/SO4739.html)

</details>

### 27. You have only a file-server address. What else is needed to recreate a shared-drive mapping?

Work tickets · Foundation

- **A.** A printer driver
- **B.** An encoder name
- **C.** The share name and the appropriate account access
- **D.** A larger browser cache

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: C. The share name and the appropriate account access**

Compare a working mapping and obtain the full path, such as \\SERVER\ShareName. Then verify access to that share.

**Why the other choices fail:**

- **A:** Printing is a separate task.
- **B:** An encoder is not a file share.
- **D:** Cache size does not identify a share.

**Remember:** Server + share + permission.

[Microsoft: Test-NetConnection](https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection) · [Microsoft: Windows services and network ports](https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements)

</details>

### 28. Data Central login fails at several locations while other websites work. What is the most useful next step?

Work tickets · Applied

- **A.** Check the common application or identity service and collect matching errors
- **B.** Reinstall every PC immediately
- **C.** Replace every local router
- **D.** Assume all users typed the same wrong password

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: A. Check the common application or identity service and collect matching errors**

Several locations reporting the same application failure is a reason to check a common dependency and known incident. It is a lead, not proof of a vendor outage.

**Why the other choices fail:**

- **B:** Mass reinstallation is not supported by the symptom.
- **C:** Other websites work; first isolate the application.
- **D:** Collect evidence rather than assume identical user mistakes.

**Remember:** Many sites → common service.

</details>

### 29. The user is locked out again after a password reset. Which approach best investigates the recurrence?

Work tickets · Applied

- **A.** Keep resetting the password without collecting logs
- **B.** Correlate the failure time, source device and account status
- **C.** Delete all user files
- **D.** Disable the lockout policy

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: B. Correlate the failure time, source device and account status**

Look for the source of new failures and stale credentials or relevant account flags. Event 4740 and related failed logons can help the support team correlate the activity.

**Why the other choices fail:**

- **A:** Another reset alone may leave the source unchanged.
- **C:** User files do not establish the logon source.
- **D:** Weakening the policy does not fix the source.

**Remember:** Reset the password; investigate the repeat source.

[Microsoft: account lockout event 4740](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4740) · [Microsoft: failed logon event 4625](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4625)

</details>

### 30. A user deleted a Chrome profile. The remaining profile folders are new. What is the best first recovery approach?

Work tickets · Applied

- **A.** Promise that the Cache folder contains all passwords
- **B.** Overwrite a new profile immediately
- **C.** Assume Yesterday in File Explorer proves a backup exists
- **D.** Check account-saved data and actual backups; preserve what remains

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: D. Check account-saved data and actual backups; preserve what remains**

Deleting a profile removes its local data. Recovery depends on what was saved elsewhere or actually backed up. A cache directory or date grouping does not establish recoverability.

**Why the other choices fail:**

- **A:** Cache is not a complete profile or password backup.
- **B:** Overwriting may destroy remaining useful data.
- **C:** A date grouping is not proof of Previous Versions.

**Remember:** Preserve first; verify a real backup.

[Google: Chrome profiles and profile removal](https://support.google.com/chrome/answer/2364824?hl=en)

</details>

### 31. On a supported Cisco switch, what does an increasing FCS-Err counter indicate?

CCNA · Foundation

```text
Practice output
Port       FCS-Err
Gi1/0/8    increasing
```

- **A.** Normal-sized received frames failed their checksum check
- **B.** The output queue is full
- **C.** The IP routing table is too large
- **D.** The link is carrying too many broadcasts

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: A. Normal-sized received frames failed their checksum check**

FCS-Err counts valid-sized frames with checksum errors. It indicates frame corruption, not queue congestion.

**Why the other choices fail:**

- **B:** Queue drops use different counters.
- **C:** FCS is a frame check, not a routing-table measurement.
- **D:** A checksum failure does not identify broadcast traffic.

**Remember:** FCS / CRC → frame damage. — FCS / CRC → 프레임 손상

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 32. A directly connected server answers pings quickly, but file transfers are unreliable. New FCS errors appear during each transfer. What is the strongest first lead?

CCNA · Applied

```text
Practice observations
Ping RTT: low
File transfer: unreliable
FCS errors: increase during transfer
Utilization: low
```

- **A.** Sustained congestion, even though utilization is low
- **B.** A problem in the physical connection
- **C.** An incorrect default route, despite direct connectivity
- **D.** A speed mismatch proven by the FCS counter

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: B. A problem in the physical connection**

New FCS errors support checking link integrity. The cable is a reasonable first candidate, but the counter does not identify one failed component.

**Why the other choices fail:**

- **A:** Low utilization and FCS errors do not establish sustained congestion.
- **C:** Direct reachability does not point first to a default-route problem.
- **D:** FCS alone proves neither a speed mismatch nor a duplex mismatch.

**Remember:** Fast ping + new FCS → check the connection. — 핑이 빨라도 FCS 증가면 연결 품질

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html) · [Cisco: CRC troubleshooting concepts (IOS XR examples)](https://www.cisco.com/c/en/us/support/docs/routers/asr-9000-series-aggregation-services-routers/225385-troubleshoot-interface-crc-errors-on.html)

</details>

### 33. Pings to a server have low round-trip time. Which statement is justified?

CCNA · Foundation

- **A.** Large transfers must achieve full line speed
- **B.** There cannot be packet loss during other traffic
- **C.** The replies received were quick; transfer performance still needs testing
- **D.** The cable length must meet its specification

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: C. The replies received were quick; transfer performance still needs testing**

Ping timing measures round-trip delay for that test. Throughput and reliability require their own observations.

**Why the other choices fail:**

- **A:** Small ping timing does not establish bulk-transfer throughput.
- **B:** A short ping test does not cover every frame or traffic condition.
- **D:** Low latency is not a cable-length measurement.

**Remember:** Fast response ≠ fast transfer. — 빠른 응답 ≠ 빠른 전송

[Cisco: latency and packet drops on Catalyst 9000](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-9300-series-switches/225617-troubleshooting-network-latency-and.html)

</details>

### 34. FCS-Err is 8,400 before a five-minute transfer and still 8,400 afterward. No counter reset occurred. What can you record?

CCNA · Applied

```text
Practice readings
Before transfer: FCS-Err 8400
After transfer:  FCS-Err 8400
No counter reset
```

- **A.** Exactly 8,400 new errors occurred in those five minutes
- **B.** The cable has never had a problem
- **C.** A current broadcast storm is confirmed
- **D.** No new FCS errors were measured during this test

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: D. No new FCS errors were measured during this test**

An unchanged total shows no increments in this test interval. Historical errors are not erased, and other faults are not excluded.

**Why the other choices fail:**

- **A:** 8,400 is the accumulated total, not the change.
- **B:** The stored counter does not support never.
- **C:** FCS is not a broadcast counter.

**Remember:** The change shows what happened now. — 지금의 문제는 증가량으로 확인

[Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html)

</details>

### 35. You replace a suspected patch cable with a known-good cable. What is the best verification?

CCNA · Applied

- **A.** Repeat a comparable transfer and check whether new FCS errors stop
- **B.** Confirm only that the link light turns on
- **C.** Confirm only that one ping reply arrives
- **D.** Declare success because the new cable is unused

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: A. Repeat a comparable transfer and check whether new FCS errors stop**

Retest the affected workflow and the new-error count under comparable traffic. A link light alone does not verify transfer quality.

**Why the other choices fail:**

- **B:** An up link can still carry corrupted frames.
- **C:** One reply does not verify the original transfer problem.
- **D:** A replacement needs testing too.

**Remember:** One change → same test → compare. — 하나 변경 → 같은 시험 → 비교

[Cisco: CRC troubleshooting concepts (IOS XR examples)](https://www.cisco.com/c/en/us/support/docs/routers/asr-9000-series-aggregation-services-routers/225385-troubleshoot-interface-crc-errors-on.html)

</details>

### 36. On a Cisco IOS Catalyst switch that supports it, which read-only command displays interface error counters such as FCS-Err?

CCNA · Foundation

- **A.** show ip route
- **B.** show interfaces counters errors
- **C.** show arp
- **D.** show interfaces description

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: B. show interfaces counters errors**

This command presents interface error counters. Exact fields and syntax vary by platform and software.

**Why the other choices fail:**

- **A:** This displays routes, not frame-error counters.
- **C:** This displays IP-to-MAC address mappings.
- **D:** Descriptions identify interfaces but do not provide this error-counter table.

**Remember:** Errors? Show the error counters. — 오류는 오류 카운터로 확인

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 37. FCS errors are increasing, but neither cable length nor peer settings have been checked. Which claim goes beyond the evidence?

CCNA · Applied

- **A.** Inspect the physical connection
- **B.** Check the peer port as well
- **C.** The cable definitely exceeds the allowed length
- **D.** Compare the counters during the symptom

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: C. The cable definitely exceeds the allowed length**

FCS errors do not measure cable length. Excess length remains a possible cause only if further checks support it.

**Why the other choices fail:**

- **A:** This is a reasonable investigation, not a confirmed diagnosis.
- **B:** Both ends belong to the affected path.
- **D:** Timed readings help link errors to the complaint.

**Remember:** Bad checksum does not measure length. — 체크섬 오류로 길이를 단정하지 않기

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html) · [Cisco: CRC troubleshooting concepts (IOS XR examples)](https://www.cisco.com/c/en/us/support/docs/routers/asr-9000-series-aggregation-services-routers/225385-troubleshoot-interface-crc-errors-on.html)

</details>

### 38. During a busy transfer, output drops increase while FCS and CRC counts stay unchanged. What should you investigate first?

CCNA · Applied

- **A.** A damaged cable proven by the queue drops
- **B.** A cable that is too long because ping is quick
- **C.** A speed mismatch proven by the unchanged CRC count
- **D.** The outgoing queue, traffic bursts and available egress capacity

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: D. The outgoing queue, traffic bursts and available egress capacity**

The new evidence is outgoing queue loss. Investigate congestion and bursts rather than treating every drop as corrupted data.

**Why the other choices fail:**

- **A:** Queue drops alone do not prove frame corruption.
- **B:** Ping timing does not establish cable length.
- **C:** An unchanged counter does not prove a peer-speed mismatch.

**Remember:** FCS = damaged frame. Queue drop = crowded exit. — FCS는 손상, 큐 드롭은 출구 혼잡

[Cisco: latency and packet drops on Catalyst 9000](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-9300-series-switches/225617-troubleshooting-network-latency-and.html)

</details>

### 39. Output queue 50/300: what does 50 mean?

CCNA · Foundation

```text
Output queue: 50/300 (size/max)
```

- **A.** 50 packets are waiting to be sent
- **B.** 50 packets were dropped
- **C.** The link runs at 50 Mbps
- **D.** 50 CRC errors occurred

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: A. 50 packets are waiting to be sent**

50 is the current queue size. These packets are waiting to leave.

**Why the other choices fail:**

- **B:** Drops have their own counter.
- **C:** This field is not the link speed.
- **D:** CRC errors are counted separately.

**Remember:** First number = waiting now. — 첫 숫자 = 지금 대기 중

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 40. Output queue 50/300: is this queue full now?

CCNA · Foundation

```text
Output queue: 50/300 (size/max)
```

- **A.** Yes, because 50 packets are waiting
- **B.** No, 50 are waiting and the maximum is 300
- **C.** Yes, because 300 packets were dropped
- **D.** The field does not show a queue size

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: B. No, 50 are waiting and the maximum is 300**

50 is less than 300. The displayed queue is not full at this moment.

**Why the other choices fail:**

- **A:** Some packets waiting does not mean full.
- **C:** 300 is the maximum size, not a drop count.
- **D:** The labels say size/max.

**Remember:** Waiting does not always mean full. — 대기 중이라고 꽉 찬 것은 아님

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 41. Total output drops: 100. What does 100 describe?

CCNA · Foundation

- **A.** Packets waiting now
- **B.** The maximum queue size
- **C.** Accumulated outgoing drops
- **D.** The current speed in Mbps

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: C. Accumulated outgoing drops**

This is a total drop count. It does not mean 100 packets are waiting now.

**Why the other choices fail:**

- **A:** Current waiting packets are in the queue-size field.
- **B:** The maximum is shown after the slash.
- **D:** The counter is not a speed measurement.

**Remember:** Queue = waiting. Drops = lost. — 큐는 대기, 드롭은 버림

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html) · [Cisco: latency and packet drops on Catalyst 9000](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-9300-series-switches/225617-troubleshooting-network-latency-and.html)

</details>

### 42. What does FIFO mean?

CCNA · Foundation

- **A.** Fastest packet leaves first
- **B.** Newest packet leaves first
- **C.** Largest packet leaves first
- **D.** First packet in is the first packet out

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: D. First packet in is the first packet out**

FIFO serves packets in arrival order, like a waiting line.

**Why the other choices fail:**

- **A:** FIFO does not sort by speed.
- **B:** That reverses arrival order.
- **C:** FIFO does not sort by packet size.

**Remember:** First in line, first served. — 먼저 온 패킷이 먼저 나감

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 43. Which queue holds packets waiting to leave an interface?

CCNA · Foundation

- **A.** Output queue
- **B.** Input queue
- **C.** CRC counter
- **D.** Collision counter

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: A. Output queue**

Output means leaving. Input means arriving.

**Why the other choices fail:**

- **B:** Input is the incoming direction.
- **C:** CRC records integrity errors.
- **D:** Collisions are errors or events, not a waiting queue.

**Remember:** Input in; output out. — Input은 들어옴, Output은 나감

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 44. Output drops rise from 100 to 110. No reset occurred. How many new drops?

CCNA · Applied

- **A.** 110
- **B.** 10
- **C.** 210
- **D.** 0

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: B. 10**

110 − 100 = 10 new drops during the measured interval.

**Why the other choices fail:**

- **A:** 110 includes the earlier drops.
- **C:** Adding would count earlier drops twice.
- **D:** The count increased by 10.

**Remember:** Two readings show new drops. — 두 번 읽고 증가량 확인

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 45. The average rate is low, but total output drops are 100. What is possible?

CCNA · Applied

- **A.** The counter must be wrong
- **B.** The queue must be full now
- **C.** The drops happened earlier or during a brief burst
- **D.** There must be a duplex mismatch

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: C. The drops happened earlier or during a brief burst**

A total includes earlier drops. A low average can also hide short bursts.

**Why the other choices fail:**

- **A:** The two values can describe different times.
- **B:** A total does not show current queue fullness.
- **D:** This output does not establish a duplex mismatch.

**Remember:** Low average can hide a short burst. — 평균이 낮아도 순간 혼잡 가능

[Cisco: output drops and short traffic bursts](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-9300-series-switches/225791-frequently-asked-questions-output.html)

</details>

### 46. Which interface condition is shown?

CCNA · Applied

```text
Practice output
Interface: up/up, full duplex
Output queue: 50/300 (size/max)
Total output drops: 100
0 CRC, 0 collisions
```

- **A.** Duplex mismatch
- **B.** Queueing
- **C.** A proven bad NIC
- **D.** A shut-down interface

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: B. Queueing**

Packets are waiting to be sent. The output does not establish a bad NIC or a duplex mismatch.

**Why the other choices fail:**

- **A:** No peer settings or mismatch evidence are shown.
- **C:** These counters do not identify a faulty NIC.
- **D:** The interface is up/up.

**Remember:** Waiting adds delay; CRC means damage. — 대기는 지연, CRC는 손상

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html) · [Cisco: latency and packet drops on Catalyst 9000](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-9300-series-switches/225617-troubleshooting-network-latency-and.html)

</details>

### 47. Read only the first word "up" in this interface status. What does it tell you?

CCNA · Foundation

```text
Practice output
FastEthernet0/1 is up, line protocol is down
```

- **A.** Every application can communicate
- **B.** The local physical link is detected
- **C.** The remote port is definitely full duplex
- **D.** The interface has no packet errors

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: B. The local physical link is detected**

The first status describes the physical link. The separate line-protocol status is down, so the local data-link operation is not up.

**Why the other choices fail:**

- **A:** Application success requires more than a link.
- **C:** No remote duplex setting is shown.
- **D:** The status line does not report error counters.

**Remember:** First status = physical link.

[Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html) · [Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 48. A user cannot connect. The Ethernet interface is enabled in configuration but shows down/down. What should you check first?

CCNA · Foundation

```text
Practice output
FastEthernet0/2 is down, line protocol is down
Configuration check: no shutdown
```

- **A.** The browser bookmark list
- **B.** The DNS search suffix only
- **C.** The cable, connectors, and whether the peer port is active
- **D.** The DHCP lease time only

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: C. The cable, connectors, and whether the peer port is active**

There is no operational physical link. Start with the connection and both ports; the output does not identify one failed component.

**Why the other choices fail:**

- **A:** Bookmarks do not restore a physical link.
- **B:** DNS does not create physical connectivity.
- **D:** A lease setting is not the first check for down/down.

**Remember:** Down/down → inspect the physical path.

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 49. Why is this interface currently disabled?

CCNA · Foundation

```text
Practice output
FastEthernet0/3 is administratively down, line protocol is down
Current interface configuration includes: shutdown
```

- **A.** It was disabled by configuration
- **B.** The cable is proven to be broken
- **C.** A duplex mismatch is proven
- **D.** Its traffic load reached 100%

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: A. It was disabled by configuration**

Administratively down and the shutdown command identify an intentional configuration state. Verify that the port should be enabled before changing it.

**Why the other choices fail:**

- **B:** A cable fault has not been demonstrated.
- **C:** The peer duplex setting is absent.
- **D:** No traffic load is shown.

**Remember:** Administratively down → check shutdown.

[Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html) · [Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 50. Which conclusion is justified by this single status line?

CCNA · Applied

```text
Practice output
GigabitEthernet0/0/1 is up, line protocol is down
```

- **A.** The cable is definitely unplugged
- **B.** Both ends definitely use different duplex settings
- **C.** Port security definitely caused the failure
- **D.** The physical link is detected, but the local line protocol is not operational

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: D. The physical link is detected, but the local line protocol is not operational**

Up/down describes two layers. It narrows the investigation, but this line alone does not identify the cause.

**Why the other choices fail:**

- **A:** A simple disconnected Ethernet cable normally produces physical down.
- **B:** Both endpoint duplex settings are needed to confirm a mismatch.
- **C:** No security violation evidence is shown.

**Remember:** Up/down is a state, not a complete diagnosis.

[Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html) · [Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 51. A port is up/up, but a website still fails. What does the status actually establish?

CCNA · Foundation

```text
Practice output
GigabitEthernet0/1 is up, line protocol is up
```

- **A.** The local link and line protocol are operational
- **B.** The website server is healthy
- **C.** All ACLs permit the traffic
- **D.** Every frame on this link is error-free

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: A. The local link and line protocol are operational**

Up/up confirms the local operational statuses. Counters and the end-to-end path still need checking when traffic fails.

**Why the other choices fail:**

- **B:** This output says nothing about the website service.
- **C:** ACL permissions are not displayed.
- **D:** An up link may still have increasing errors.

**Remember:** Up/up does not prove end-to-end success.

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 52. These are the two ends of the same directly connected 100 Mbps copper link. Which problem is confirmed?

CCNA · Foundation

```text
Practice output from both ends
SW1 FastEthernet0/1: up/up, Half-duplex, 100Mb/s
SW2 FastEthernet0/1: up/up, Full-duplex, 100Mb/s
```

- **A.** A speed mismatch
- **B.** A disconnected cable
- **C.** A duplex mismatch
- **D.** An IP-address conflict

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: C. A duplex mismatch**

The speeds match, but one end uses half duplex and the other uses full duplex. Those two observations confirm a duplex mismatch.

**Why the other choices fail:**

- **A:** Both ends report 100 Mb/s.
- **B:** Both ends report an operational link.
- **D:** No IP addresses or duplicate-address evidence are shown.

**Remember:** Half + full across one link = duplex mismatch.

[Cisco: Ethernet speed and duplex negotiation](https://www.cisco.com/c/en/us/support/docs/lan-switching/ethernet/10561-3.html)

</details>

### 53. Is this enough to prove that the two ends have a duplex mismatch?

CCNA · Applied

```text
Practice output from one end only
FastEthernet0/4 is up, line protocol is up
Half-duplex, 100Mb/s
50 collisions, 0 late collisions
```

- **A.** Yes; every half-duplex link is mismatched
- **B.** No; compare the peer duplex setting and current counter changes
- **C.** Yes; any collision proves a mismatch
- **D.** No; a mismatch can never occur on an up/up link

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: B. No; compare the peer duplex setting and current counter changes**

Ordinary collisions can occur on a half-duplex link. A mismatch requires different duplex modes across the link, so check the other end.

**Why the other choices fail:**

- **A:** Both ends could intentionally use half duplex.
- **C:** Ordinary half-duplex collisions alone are not proof.
- **D:** A duplex mismatch can exist while the link remains up.

**Remember:** Half duplex alone ≠ duplex mismatch.

[Cisco: Ethernet speed and duplex negotiation](https://www.cisco.com/c/en/us/support/docs/lan-switching/ethernet/10561-3.html)

</details>

### 54. Late collisions are increasing on a 100 Mbps half-duplex copper port. What is the best next investigation?

CCNA · Applied

```text
Practice measurements, one minute apart
Late collisions: 4 → 34
Peer duplex setting: not yet checked
```

- **A.** Change DNS because late means name lookup is slow
- **B.** Assume the entire network is busy
- **C.** Declare the cable disconnected without checking it
- **D.** Compare duplex at both ends and check the physical segment

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: D. Compare duplex at both ends and check the physical segment**

New late collisions are abnormal. Investigate duplex agreement and physical-segment problems; the counter does not identify one cause by itself.

**Why the other choices fail:**

- **A:** Late collisions are Ethernet events, not DNS timing.
- **B:** No network-wide load evidence is provided.
- **C:** The counter does not prove a disconnected cable.

**Remember:** Late collisions → compare ends and inspect the segment.

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html) · [Cisco: Ethernet speed and duplex negotiation](https://www.cisco.com/c/en/us/support/docs/lan-switching/ethernet/10561-3.html)

</details>

### 55. Which observation gives the strongest evidence of an active frame-integrity problem?

CCNA · Applied

```text
Practice measurements during a failed transfer
Full-duplex, 100Mb/s
CRC: 10 at 10:00; 210 at 10:01
Both endpoint duplex settings: full
```

- **A.** The interface name contains FastEthernet
- **B.** The link supports 100 Mb/s
- **C.** The CRC counter increased by 200 during the test
- **D.** The device has a MAC address

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: C. The CRC counter increased by 200 during the test**

New CRC errors mean damaged received frames were detected during the test. Inspect cable, connectors, ports and NICs; a specific failed part is not yet proven.

**Why the other choices fail:**

- **A:** An interface name does not demonstrate a fault.
- **B:** Link speed is a capacity setting.
- **D:** Every Ethernet interface normally has a MAC address.

**Remember:** New CRC errors → investigate frame integrity.

[Cisco: CRC troubleshooting concepts (IOS XR examples)](https://www.cisco.com/c/en/us/support/docs/routers/asr-9000-series-aggregation-services-routers/225385-troubleshoot-interface-crc-errors-on.html)

</details>

### 56. The collision count is 50 in both readings. What can you conclude about this one-minute interval?

CCNA · Applied

```text
Practice measurements
10:00 — 50 collisions
10:01 — 50 collisions
No counter clear or restart occurred between readings.
```

- **A.** No additional collisions were counted in that interval
- **B.** Exactly 50 collisions occurred during that minute
- **C.** The link has never had any collisions
- **D.** The peer is definitely full duplex

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: A. No additional collisions were counted in that interval**

Subtract the earlier reading from the later one: 50 − 50 = 0. The existing total may describe older activity.

**Why the other choices fail:**

- **B:** Fifty is the cumulative total, not this interval’s increase.
- **C:** The total records previous collisions.
- **D:** A collision total does not reveal the peer setting.

**Remember:** A total is history; a change is new activity.

[Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html)

</details>

### 57. How many new CRC errors were counted between these two readings?

CCNA · Foundation

```text
Practice measurements
14:00 — 80 CRC
14:01 — 125 CRC
No counter clear or restart occurred between readings.
```

- **A.** 125
- **B.** 205
- **C.** 80
- **D.** 45

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: D. 45**

125 − 80 = 45 new CRC errors. Keep the time interval with the result so later samples can be compared fairly.

**Why the other choices fail:**

- **A:** 125 is the later cumulative total.
- **B:** Adding the totals double-counts the earlier errors.
- **C:** 80 is the earlier total.

**Remember:** New errors = later − earlier.

</details>

### 58. The interface shows txload 1/255. Which interpretation is best?

CCNA · Foundation

```text
Practice output
BW 100000 Kbit/sec
txload 1/255, rxload 1/255
```

- **A.** The port is transmitting at its maximum rate
- **B.** The displayed average transmit load is very low, roughly 0.4% of the bandwidth reference
- **C.** Exactly one packet is sent every 255 seconds
- **D.** The output proves there have been no short traffic bursts

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: B. The displayed average transmit load is very low, roughly 0.4% of the bandwidth reference**

1 ÷ 255 × 100 is about 0.4%. This load indicator is an average based on the bandwidth reference, so it does not describe every brief burst.

**Why the other choices fail:**

- **A:** A small fraction does not indicate saturation.
- **C:** The fraction is not a packet timer.
- **D:** A low average can hide brief peaks.

**Remember:** 1/255 = light average load.

[Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html) · [Cisco: output drops and short traffic bursts](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-9300-series-switches/225791-frequently-asked-questions-output.html)

</details>

### 59. A question offers "high throughput" as the cause solely because the output says 1000Mbps. Is that supported?

CCNA · Foundation

```text
Practice output
Full-duplex, 1000Mbps
txload 1/255, rxload 1/255
```

- **A.** Yes; a Gigabit port is always saturated
- **B.** Yes; 1000Mbps is the measured traffic rate
- **C.** No; full duplex means traffic is impossible
- **D.** No; 1000Mbps is link speed, while the load values indicate light average use

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: D. No; 1000Mbps is link speed, while the load values indicate light average use**

Link speed describes capacity. Read traffic rates or load indicators to judge usage; the displayed averages do not support sustained heavy traffic.

**Why the other choices fail:**

- **A:** Capacity and utilization are different.
- **B:** The speed line is not a measured traffic-rate counter.
- **C:** Full duplex permits simultaneous sending and receiving.

**Remember:** Speed = capacity. Load = use.

[Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html)

</details>

### 60. Which cause has direct supporting evidence in this switch output?

CCNA · Applied

```text
Practice output
Fa0/8 status: err-disabled
Log: psecure-violation error detected on Fa0/8, putting Fa0/8 in err-disable state
```

- **A.** A disconnected cable
- **B.** A port-security violation
- **C.** A DNS timeout
- **D.** A duplex mismatch

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: B. A port-security violation**

The log names the port-security violation as the reason for this err-disabled event. Review the security configuration and the attached device before recovery.

**Why the other choices fail:**

- **A:** The recorded reason is a security violation.
- **C:** No DNS failure is reported.
- **D:** No mismatch is reported.

**Remember:** Err-disabled needs its reason; here it is psecure-violation.

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 61. Which command best shows the detailed operational status and error counters of FastEthernet0/1?

CCNA · Foundation

```text
Practice task
Use a supported Cisco IOS device in privileged EXEC mode.
Inspect FastEthernet0/1 without changing its configuration.
```

- **A.** show interfaces FastEthernet0/1
- **B.** show ip route
- **C.** show vlan brief
- **D.** show running-config | include hostname

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: A. show interfaces FastEthernet0/1**

show interfaces FastEthernet0/1 displays the interface status, speed/duplex information and counters on supported IOS platforms.

**Why the other choices fail:**

- **B:** A route table does not provide these error counters.
- **C:** The VLAN summary is not a detailed interface-counter report.
- **D:** The hostname is unrelated to interface errors.

**Remember:** show interfaces → status and counters.

[Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html)

</details>

### 62. You already know the operational duplex. Which command checks the configuration applied to this interface?

CCNA · Foundation

```text
Practice task
Cisco IOS supports the interface form of show running-config.
Target interface: FastEthernet0/1
Check for shutdown or explicit speed/duplex settings.
```

- **A.** show arp
- **B.** show clock
- **C.** show running-config interface FastEthernet0/1
- **D.** show ip route

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: C. show running-config interface FastEthernet0/1**

Read the interface configuration, then compare it with the operational output. Defaults may be omitted from the running configuration.

**Why the other choices fail:**

- **A:** ARP maps addresses and does not show the interface’s configuration block.
- **B:** The clock does not list port settings.
- **D:** Routes do not show shutdown or duplex configuration.

**Remember:** show running-config interface → configured settings.

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html) · [Cisco: Ethernet speed and duplex negotiation](https://www.cisco.com/c/en/us/support/docs/lan-switching/ethernet/10561-3.html)

</details>

### 63. Which read-only command helps you look for recent link changes or recorded port-disable reasons?

CCNA · Foundation

```text
Practice task
The port failed at about 09:15.
Look for available device log messages around that time.
```

- **A.** clear counters
- **B.** show logging
- **C.** reload
- **D.** shutdown

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: B. show logging**

show logging displays available logging information. Correlate timestamps and interface names; useful messages depend on logging settings and retention.

**Why the other choices fail:**

- **A:** This resets counters rather than reading the event history.
- **C:** A reload disrupts the device and is not a log-reading command.
- **D:** Shutdown changes interface state.

**Remember:** Logs connect a symptom to a time and reason.

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 64. On a Cisco IOS switch that supports it, which command gives a compact summary of port status, VLAN, duplex and speed?

CCNA · Foundation

```text
Practice task
Compare several switch ports before opening one detailed interface report.
```

- **A.** show ip route
- **B.** show cdp neighbors detail
- **C.** show clock
- **D.** show interfaces status

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: D. show interfaces status**

show interfaces status is a switch-port summary on supported platforms. Use show interfaces for detailed counters.

**Why the other choices fail:**

- **A:** The routing table is not a port-status summary.
- **B:** Neighbor details do not replace the local summary.
- **C:** The clock does not show port states.

**Remember:** Summary: show interfaces status.

[Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

</details>

### 65. You confirmed half/full mismatch on a 100 Mbps copper link. Both endpoints support auto-negotiation. What is the best coordinated next step?

CCNA · Applied

```text
Practice facts
Both devices support auto-negotiation at the required speed.
The site permits using auto-negotiation on both ends.
A maintenance window is available.
```

- **A.** Force full duplex on one end and leave the other unchanged
- **B.** Increase the bandwidth reference to repair the link
- **C.** Set compatible auto-negotiation on both ends, then verify their operational results and new error counts
- **D.** Disable error logging and assume the link is fixed

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: C. Set compatible auto-negotiation on both ends, then verify their operational results and new error counts**

Use an agreed configuration on both endpoints and verify the result. Changing only one side can leave a mismatch or create a new one.

**Why the other choices fail:**

- **A:** A one-sided change without checking the peer can retain the problem.
- **B:** The bandwidth reference does not fix Ethernet duplex.
- **D:** Hiding messages does not repair the link.

**Remember:** Configure both ends; verify both ends.

[Cisco: Ethernet speed and duplex negotiation](https://www.cisco.com/c/en/us/support/docs/lan-switching/ethernet/10561-3.html)

</details>

### 66. A practice answer key labels this a disconnected cable. What is the most careful interpretation of the evidence?

CCNA · Applied

```text
Study excerpt to evaluate
GigabitEthernet0/0/1 is up, line protocol is down
Half Duplex, 1000Mbps, media type is LX
txload 1/255, rxload 1/255
50 collisions, 0 late collision, 0 CRC
The peer output and counter history are not provided.
```

- **A.** The key is questionable: physical up conflicts with a simple disconnect; check both ends before confirming a duplex mismatch
- **B.** Cable disconnect is proven because the line protocol is down
- **C.** Duplex mismatch is proven because every collision means mismatched settings
- **D.** High throughput is proven because the link speed is 1000Mbps

<details>
<summary>Answer, reason and memory cue</summary>

**Answer: A. The key is questionable: physical up conflicts with a simple disconnect; check both ends before confirming a duplex mismatch**

The output supports an operational problem, but not one confirmed cause. Half duplex and collisions make a duplex comparison useful; the missing peer output prevents a confirmed mismatch.

**Why the other choices fail:**

- **B:** Line-protocol down is different from physical down.
- **C:** Ordinary collisions can occur with correctly matched half-duplex operation.
- **D:** The displayed average load is light; speed describes capacity.

**Remember:** Read the evidence before memorizing the answer letter.

[Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html) · [Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html) · [Cisco: Ethernet speed and duplex negotiation](https://www.cisco.com/c/en/us/support/docs/lan-switching/ethernet/10561-3.html)

</details>

## Source scope and references

These sources support technical concepts. They do not confirm the cause or current status of a particular workplace incident. Oracle menus differ by release. The Lexmark article is an example for a different model: use the actual printer model’s service guide. IOS XR examples are not interchangeable with IOS/IOS XE commands. Visionline ports and client requirements must come from the supported version’s documentation.

- [Cisco: show interfaces field reference](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html)
- [Cisco: switch port and interface troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)
- [Cisco: Ethernet speed and duplex negotiation](https://www.cisco.com/c/en/us/support/docs/lan-switching/ethernet/10561-3.html)
- [Cisco: CRC troubleshooting concepts (IOS XR examples)](https://www.cisco.com/c/en/us/support/docs/routers/asr-9000-series-aggregation-services-routers/225385-troubleshoot-interface-crc-errors-on.html)
- [Cisco: 10GBASE SFP+ media specifications](https://www.cisco.com/c/en/us/products/collateral/interfaces-modules/transceiver-modules/data_sheet_c78-455693.html)
- [Cisco: bandwidth interface command](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-a1.html)
- [Cisco: latency and packet drops on Catalyst 9000](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-9300-series-switches/225617-troubleshooting-network-latency-and.html)
- [Microsoft: interpret dsregcmd device join state](https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-device-dsregcmd)
- [Microsoft: Test-NetConnection](https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection)
- [Microsoft: Windows services and network ports](https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements)
- [Microsoft: account lockout event 4740](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4740)
- [Microsoft: failed logon event 4625](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4625)
- [Google: Chrome profiles and profile removal](https://support.google.com/chrome/answer/2364824?hl=en)
- [Oracle: OPERA 5 interface transaction mapping](https://docs.oracle.com/cd/E98457_01/opera_5_6_core_help/understanding_the_web_config_dept_codes_tabbed_area.htm)
- [Oracle: OPERA interface status and monitoring](https://docs.oracle.com/cd/E53533_01/opera_5_05_00_core_help/interface_startup_and_monitoring.htm)
- [Lexmark: example of a model-specific fuser service guide](https://support.lexmark.com/en_us/printers/printer/T654/article/SO4739.html)
- [Cisco: output drops and short traffic bursts](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-9300-series-switches/225791-frequently-asked-questions-output.html)

## Maintaining the lesson

The source is `assets/troubleshooting/data.js`. Run `python scripts/build-troubleshooting-guide.py` after a content change to regenerate this guide. The interactive page runs without a build step, login, external scripts or analytics.
