/* Original study scenarios; see docs/it-troubleshooting-memory.md for scope and references. */
window.IT_MEMORY_DATA = {
  "version": 1,
  "updated": "2026-12-12",
  "sources": [
    {
      "id": "S1",
      "label": "Cisco: show interfaces field reference",
      "url": "https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-s4.html"
    },
    {
      "id": "S2",
      "label": "Cisco: switch port and interface troubleshooting",
      "url": "https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html"
    },
    {
      "id": "S3",
      "label": "Cisco: Ethernet speed and duplex negotiation",
      "url": "https://www.cisco.com/c/en/us/support/docs/lan-switching/ethernet/10561-3.html"
    },
    {
      "id": "S4",
      "label": "Cisco: CRC troubleshooting concepts (IOS XR examples)",
      "url": "https://www.cisco.com/c/en/us/support/docs/routers/asr-9000-series-aggregation-services-routers/225385-troubleshoot-interface-crc-errors-on.html"
    },
    {
      "id": "S5",
      "label": "Cisco: 10GBASE SFP+ media specifications",
      "url": "https://www.cisco.com/c/en/us/products/collateral/interfaces-modules/transceiver-modules/data_sheet_c78-455693.html"
    },
    {
      "id": "S6",
      "label": "Cisco: bandwidth interface command",
      "url": "https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book/ir-a1.html"
    },
    {
      "id": "S7",
      "label": "Cisco: latency and packet drops on Catalyst 9000",
      "url": "https://www.cisco.com/c/en/us/support/docs/switches/catalyst-9300-series-switches/225617-troubleshooting-network-latency-and.html"
    },
    {
      "id": "M1",
      "label": "Microsoft: interpret dsregcmd device join state",
      "url": "https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-device-dsregcmd"
    },
    {
      "id": "M2",
      "label": "Microsoft: Test-NetConnection",
      "url": "https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection"
    },
    {
      "id": "M3",
      "label": "Microsoft: Windows services and network ports",
      "url": "https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements"
    },
    {
      "id": "M4",
      "label": "Microsoft: account lockout event 4740",
      "url": "https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4740"
    },
    {
      "id": "M5",
      "label": "Microsoft: failed logon event 4625",
      "url": "https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4625"
    },
    {
      "id": "G1",
      "label": "Google: Chrome profiles and profile removal",
      "url": "https://support.google.com/chrome/answer/2364824?hl=en"
    },
    {
      "id": "O1",
      "label": "Oracle: OPERA 5 interface transaction mapping",
      "url": "https://docs.oracle.com/cd/E98457_01/opera_5_6_core_help/understanding_the_web_config_dept_codes_tabbed_area.htm"
    },
    {
      "id": "O2",
      "label": "Oracle: OPERA interface status and monitoring",
      "url": "https://docs.oracle.com/cd/E53533_01/opera_5_05_00_core_help/interface_startup_and_monitoring.htm"
    },
    {
      "id": "L1",
      "label": "Lexmark: example of a model-specific fuser service guide",
      "url": "https://support.lexmark.com/en_us/printers/printer/T654/article/SO4739.html"
    },
    {
      "id": "S8",
      "label": "Cisco: output drops and short traffic bursts",
      "url": "https://www.cisco.com/c/en/us/support/docs/switches/catalyst-9300-series-switches/225791-frequently-asked-questions-output.html"
    }
  ],
  "cases": [
    {
      "id": "wifi-many",
      "category": "Network",
      "symptom": "Many guests cannot connect to Wi-Fi",
      "clue": "Find the stage: join, address, login portal, or internet.",
      "observed": "Several people at the same location reported Wi-Fi failure.",
      "firstChecks": [
        "Ask whether devices cannot join Wi-Fi, cannot receive an address, or can join but cannot reach the internet.",
        "Compare another access point or a known working device, and check whether wired access is also affected.",
        "Check existing network alerts and the site procedure before considering a restart."
      ],
      "avoid": "An access point, authentication service, DHCP service, uplink, or internet outage has not been identified as the cause.",
      "hook": "Many people → shared dependency.",
      "hookKo": "범위부터 확인",
      "ticket": "Multiple users report Wi-Fi connectivity issues. The affected area and failure stage are being investigated.",
      "ccnaLink": "Scope and shared network dependencies.",
      "sourceIds": [
        "M2"
      ]
    },
    {
      "id": "vpn-one",
      "category": "Network",
      "symptom": "One user cannot connect to VPN",
      "clue": "Working internet and working VPN are separate tests.",
      "observed": "A VPN connection failed during access troubleshooting.",
      "firstChecks": [
        "Capture the exact VPN error and confirm ordinary internet access works.",
        "Check whether the account and MFA work for another permitted sign-in.",
        "Compare the same approved VPN configuration with a working device or ask whether other users are affected."
      ],
      "avoid": "The failure could involve the local internet connection, credentials, MFA, device configuration, or the VPN service.",
      "hook": "Internet first; VPN second.",
      "hookKo": "인터넷 먼저, VPN 다음",
      "ticket": "The user cannot establish a VPN connection. Error details and the scope of impact are being checked.",
      "ccnaLink": "Reachability, authentication and service access.",
      "sourceIds": [
        "M2"
      ]
    },
    {
      "id": "app-many-sites",
      "category": "Applications",
      "symptom": "Data Central login fails at several locations",
      "clue": "The same application fails across different sites.",
      "observed": "Users at multiple locations reported the same Data Central login problem.",
      "firstChecks": [
        "Collect the application name, exact error, start time, and affected locations without posting private details publicly.",
        "Check whether other applications and internet access still work.",
        "Check known incidents and contact the application's support owner with the shared symptoms."
      ],
      "avoid": "A central service, identity provider, or vendor issue is possible, but a shared cause is not yet established.",
      "hook": "Many sites → check the common service.",
      "hookKo": "여러 지점이면 공통 서비스",
      "ticket": "The same application login issue has been reported at multiple locations. Next: check the common service with the application support owner.",
      "ccnaLink": "Scope narrows the fault domain.",
      "sourceIds": []
    },
    {
      "id": "device-join",
      "category": "Identity",
      "symptom": "A new PC has a different join type from the required build",
      "clue": "AzureAdJoined and DomainJoined describe different states.",
      "observed": "The new PC was described as Microsoft Entra joined when the expected build was an on-premises domain-joined PC.",
      "firstChecks": [
        "Run dsregcmd /status and read AzureAdJoined and DomainJoined under Device State.",
        "Compare the result with the approved build requirement and a working equivalent PC.",
        "Route any join correction through the device management procedure; preserve the user's access and data."
      ],
      "avoid": "The join type alone does not prove why a particular application failed, and domain joined does not automatically mean hybrid joined.",
      "hook": "Cloud join and domain join answer different questions.",
      "hookKo": "클라우드 가입과 도메인 가입 구분",
      "ticket": "The device appears to be Entra joined. The required domain join configuration is being verified against the approved build.",
      "ccnaLink": "Identity is separate from link connectivity.",
      "sourceIds": [
        "M1"
      ]
    },
    {
      "id": "visionline-missing",
      "category": "Hotel systems",
      "symptom": "A replacement PC cannot run the keycard application",
      "clue": "Software installation is only the first verification step.",
      "observed": "Visionline was reported missing from a replacement workstation; installation was later reported complete.",
      "firstChecks": [
        "Confirm the approved client is installed and matches the supported site version.",
        "Compare its configured server with a working workstation.",
        "Verify startup, sign-in, encoder selection, and a permitted test card as separate checks."
      ],
      "avoid": "Installing the application does not by itself confirm server access or successful keycard encoding.",
      "hook": "Installed → opens → connects → works.",
      "hookKo": "설치 후 실제 작업 확인",
      "ticket": "Visionline installation has been reported complete. Application access and keycard encoding still require verification.",
      "ccnaLink": "An up link does not prove an application works.",
      "sourceIds": []
    },
    {
      "id": "visionline-startup",
      "category": "Hotel systems",
      "symptom": "Visionline displays a startup error",
      "clue": "Compare one affected client with a working client.",
      "observed": "A Visionline startup error was shown while configuring a workstation.",
      "firstChecks": [
        "Record the exact error, time, client version, and whether other workstations work.",
        "Compare the configured server and test the documented client-to-server connection from the affected PC.",
        "Review relevant application and Windows logs with the support owner."
      ],
      "avoid": "The manufacturer's meaning for the specific code and the root cause were not established in the conversation.",
      "hook": "Error code = clue; logs = evidence.",
      "hookKo": "오류 코드는 단서",
      "ticket": "Visionline fails to start on the workstation. The error, server configuration, and affected scope are being reviewed.",
      "ccnaLink": "DNS, TCP reachability and authentication are different checks.",
      "sourceIds": [
        "M2",
        "M3"
      ]
    },
    {
      "id": "encoder-network",
      "category": "Hotel systems",
      "symptom": "The keycard encoder does not work from one PC",
      "clue": "A network encoder is selected by its configured identity.",
      "observed": "The encoder was described as a network device, with a particular encoder assigned to the workstation.",
      "firstChecks": [
        "Confirm whether this encoder is network-connected or directly connected.",
        "Confirm the selected encoder name and approved address against the site's configuration.",
        "Compare a working workstation and test the actual card-writing function after the connection is restored."
      ],
      "avoid": "A missing direct USB connection is not a fault if the approved design uses a network encoder.",
      "hook": "Choose the right encoder before checking its cable.",
      "hookKo": "올바른 인코더 선택",
      "ticket": "The workstation must use the assigned network encoder. Encoder selection and connectivity require verification.",
      "ccnaLink": "IP endpoints do not need a local USB cable.",
      "sourceIds": [
        "M2"
      ]
    },
    {
      "id": "payment-terminal",
      "category": "Hotel systems",
      "symptom": "The PC cannot use its 3C payment terminal",
      "clue": "Power, transport and workstation assignment are separate.",
      "observed": "Staff reported that the workstation was not connected to its payment terminal and could not take payments.",
      "firstChecks": [
        "Check terminal power and the approved physical or network connection.",
        "Identify which workstation and payment application should use this terminal.",
        "Ask the payment support owner to verify the integration and perform the approved test."
      ],
      "avoid": "The connection method, workstation association, and exact failing payment stage were not confirmed.",
      "hook": "Power → connection → assignment.",
      "hookKo": "전원 → 연결 → 할당",
      "ticket": "The workstation cannot communicate with the payment terminal. Connection details and the assigned terminal are being checked.",
      "ccnaLink": "Check the path before application association.",
      "sourceIds": []
    },
    {
      "id": "room-charge-wrong",
      "category": "POS and interfaces",
      "symptom": "A POSitouch room charge posts to the wrong outlet in OPERA",
      "clue": "The transaction arrived, but the destination label is wrong.",
      "observed": "The charge reached the hotel system but appeared under another restaurant's account; users also described the wrong outlet appearing at login.",
      "firstChecks": [
        "Compare the expected outlet with the outlet shown before the charge is submitted.",
        "Test scope: another user on the same terminal, then the same user on another terminal.",
        "Trace one approved example through the POS and hotel interface logs with the application owner."
      ],
      "avoid": "The source of the wrong identifier—user, terminal, POS server, or hotel interface mapping—was not established.",
      "hook": "It arrived, but the label is wrong → trace the mapping.",
      "hookKo": "도착했는데 잘못됨 = 매핑 확인",
      "ticket": "Restaurant room charges are posting under the wrong outlet account. The POS outlet selection and interface mapping require investigation.",
      "ccnaLink": "Application mapping differs from packet delivery.",
      "sourceIds": [
        "O1"
      ]
    },
    {
      "id": "room-charge-missing",
      "category": "POS and interfaces",
      "symptom": "A restaurant room charge never reaches OPERA",
      "clue": "No posting appears: trace the transaction and any rejection.",
      "observed": "Room charging failed in an environment using an Eltima restaurant-to-hotel interface.",
      "firstChecks": [
        "Determine whether one charge or all room charges fail, and capture the time and exact error.",
        "Check the documented interface status at both ends and relevant logs.",
        "Follow the site's approved reconnect procedure, then verify one permitted posting."
      ],
      "avoid": "A connection problem, interface service failure, rejected posting, or application configuration issue may be involved.",
      "hook": "No arrival → trace the path.",
      "hookKo": "도착 안 함 = 경로 확인",
      "ticket": "Restaurant room charges are not reaching the hotel system. Interface connectivity and posting logs are being checked.",
      "ccnaLink": "Check each integration stage.",
      "sourceIds": [
        "O2"
      ]
    },
    {
      "id": "shared-drive",
      "category": "Files and access",
      "symptom": "A shared drive cannot be opened on the new PC",
      "clue": "A server address is not a complete share path.",
      "observed": "A server address was supplied, but the shared drive could not be located from the workstation.",
      "firstChecks": [
        "Get the full approved UNC path from a working PC: \\\\SERVER\\ShareName. Compare the actual mapping with net use.",
        "Compare server reachability and the user's permitted access.",
        "Verify the correct path and account before recreating the drive mapping."
      ],
      "avoid": "A server address alone does not identify the required share, and the failure may involve path, reachability, authentication, or permission.",
      "hook": "Server + share + permission.",
      "hookKo": "서버 + 공유 이름 + 권한",
      "ticket": "The shared drive is unavailable on the workstation. The full share path and access permissions are being verified.",
      "ccnaLink": "Name resolution, TCP reachability and permission.",
      "sourceIds": [
        "M2",
        "M3"
      ]
    },
    {
      "id": "printer-not-found",
      "category": "Printing",
      "symptom": "A network printer cannot be found during setup",
      "clue": "Discovery failure does not prove hardware failure.",
      "observed": "Some network printers could not be located; exact models and addresses were requested.",
      "firstChecks": [
        "Confirm the printer's model, power state, and address from its control panel or a working print queue.",
        "Check whether a working PC can print and whether the new PC can reach the approved printer address.",
        "Verify the correct printer port and supported driver before adding the queue."
      ],
      "avoid": "Failure to discover a printer does not prove that the printer hardware has failed.",
      "hook": "Know the model; verify the address.",
      "hookKo": "모델과 주소 확인",
      "ticket": "The network printer could not be located. Its address, network connection, and existing queue configuration are being verified.",
      "ccnaLink": "Correct endpoint, network and protocol.",
      "sourceIds": [
        "M2"
      ]
    },
    {
      "id": "printer-fuser",
      "category": "Printing",
      "symptom": "The Lexmark printer displays a Service Fuser error",
      "clue": "Hardware readiness and network reachability are different.",
      "observed": "The printer itself displayed a Service Fuser message.",
      "firstChecks": [
        "Record the complete error code, model, and control-panel status.",
        "Check whether the printer is reachable separately from whether it can print.",
        "Use the manufacturer's service procedure or contracted repair route."
      ],
      "avoid": "The message identifies a printer fault to investigate; it does not establish that the network connection is down or identify the exact failed part.",
      "hook": "Reachable and printable are different.",
      "hookKo": "연결됨과 인쇄 가능은 다름",
      "ticket": "The printer displays a Service Fuser error. The documented service procedure and network availability are being checked separately.",
      "ccnaLink": "A reachable host can still have an application/device fault.",
      "sourceIds": [
        "L1"
      ]
    },
    {
      "id": "printer-smear",
      "category": "Printing",
      "symptom": "Colour smears remain after replacing a cartridge",
      "clue": "An internal test page helps isolate the printer itself.",
      "observed": "A colour smear continued after a cartridge replacement.",
      "firstChecks": [
        "Print the printer's internal test page to separate printer output from an application-specific problem.",
        "Record whether the mark repeats, affects one colour, or rubs off; keep a sample.",
        "Check the model's documented print-quality procedure and service route."
      ],
      "avoid": "The fuser, imaging components, media, or another part of the print path has not been confirmed as the cause.",
      "hook": "Test page first; part replacement after evidence.",
      "hookKo": "테스트 페이지부터",
      "ticket": "Print smearing persists after cartridge replacement. A test sample and printer diagnostics are needed for further investigation.",
      "ccnaLink": "Change one variable at a time.",
      "sourceIds": []
    },
    {
      "id": "scanner-destination",
      "category": "Printing",
      "symptom": "Scanning works differently after a PC replacement",
      "clue": "First ask where the scanned file should appear.",
      "observed": "Different devices used USB scanning, scan-to-computer, or a configured destination; staff asked about scan-to-email.",
      "firstChecks": [
        "Ask whether the expected destination is a local application, a network folder, or an email inbox.",
        "Confirm the connection type and the existing working workflow.",
        "Verify the scan application or destination path and permitted credentials for that workflow."
      ],
      "avoid": "These are separate workflows, so a working printer queue does not prove that the required scan destination is configured.",
      "hook": "Where should the scan land?",
      "hookKo": "스캔 파일은 어디로?",
      "ticket": "The scanning workflow needs configuration on the replacement PC. The expected destination and connection method are being confirmed.",
      "ccnaLink": "USB, shared-folder and email workflows use different paths.",
      "sourceIds": []
    },
    {
      "id": "mfa-signin",
      "category": "Identity",
      "symptom": "The user cannot sign in because of Authenticator",
      "clue": "Find whether failure occurs before or during the second factor.",
      "observed": "The user reported an Authenticator error while accessing email.",
      "firstChecks": [
        "Record the exact sign-in error and whether the prompt reaches the user's registered device.",
        "Use the organization's identity verification and account recovery procedure.",
        "Check sign-in evidence and apply an MFA reset only when the authorized procedure calls for it."
      ],
      "avoid": "An MFA registration problem is possible; a password problem or access policy may also be involved.",
      "hook": "Password step or second-factor step?",
      "hookKo": "비밀번호 단계? MFA 단계?",
      "ticket": "The user reports an Authenticator error during sign-in. Next: verify identity and follow the approved account recovery process.",
      "ccnaLink": "Authentication is separate from basic connectivity.",
      "sourceIds": []
    },
    {
      "id": "password-loop",
      "category": "Identity",
      "symptom": "A password reset works, but the user is prompted or locked out again",
      "clue": "Record when the failure repeats and where it originates.",
      "observed": "Repeated password prompts and lockouts were reported, with password-change and expiry flags discussed.",
      "firstChecks": [
        "Check the account's current lockout, expiry, and must-change status.",
        "Record the next failure time and correlate event 4740 (lockout) and relevant 4625 failures with the account support team; check the source and logon type.",
        "Look for applications or devices still using old credentials, then verify after the supported correction."
      ],
      "avoid": "Stale credentials, account flags, connectivity, or synchronization may be involved; the recurring source was not proven.",
      "hook": "A reset changes the password; logs reveal the repeat source.",
      "hookKo": "반복 원인은 로그에서",
      "ticket": "The user is experiencing recurring password prompts or lockouts after a reset. Account status and the source of subsequent failures are being investigated.",
      "ccnaLink": "Correlate time, source and result.",
      "sourceIds": [
        "M4",
        "M5"
      ]
    },
    {
      "id": "email-impersonation",
      "category": "Security",
      "symptom": "A person says they did not send an email bearing their name",
      "clue": "A display name alone does not establish who sent a message.",
      "observed": "The apparent sender denied sending the message.",
      "firstChecks": [
        "Preserve the original message and headers through the approved reporting method.",
        "Record the reported sender denial and any links or attachments opened.",
        "Assign the investigation to the security team and track its outcome."
      ],
      "avoid": "Spoofing, impersonation, or an account compromise cannot be distinguished from the display name alone.",
      "hook": "A displayed name is not proof of origin.",
      "hookKo": "표시 이름만 믿지 않기",
      "ticket": "The apparent sender reported that they did not send the message. Security investigation is required to determine its origin.",
      "ccnaLink": "Evidence and escalation before a cause is confirmed.",
      "sourceIds": []
    },
    {
      "id": "chrome-profile",
      "category": "Files and access",
      "symptom": "Bookmarks, history, or passwords disappear after removing a Chrome profile",
      "clue": "Signing out and deleting a local profile are different actions.",
      "observed": "The user removed a Chrome account/profile and later identified the visible profile folders as new.",
      "firstChecks": [
        "Clarify whether the user signed out or deleted the Chrome profile.",
        "Check the original Google account for saved data and any actual backup available before the deletion.",
        "Preserve remaining profile data before changing or restoring anything."
      ],
      "avoid": "The conversation did not establish whether the old data was synchronized, backed up, or recoverable. Folder dates and cache alone do not prove a backup exists.",
      "hook": "Cache is temporary; profile data is the target.",
      "hookKo": "캐시보다 프로필 데이터",
      "ticket": "Chrome data is missing after profile removal. Account-saved data and available backups are being checked before recovery changes.",
      "ccnaLink": "Preserve evidence before attempting recovery.",
      "sourceIds": [
        "G1"
      ]
    },
    {
      "id": "monitor-line",
      "category": "Hardware",
      "symptom": "A vertical green line remains on a monitor",
      "clue": "Check whether the line follows the display or the source.",
      "observed": "A line persisted after the monitor was power-cycled.",
      "firstChecks": [
        "Check whether the line also appears on the monitor's own menu or self-test screen.",
        "Compare a known good cable, port, or source without changing several things at once.",
        "Record the model and test results for the repair or replacement route."
      ],
      "avoid": "The monitor panel, cable, port, or graphics output has not been isolated as the cause.",
      "hook": "Change one part; see whether the fault follows.",
      "hookKo": "한 번에 하나씩 비교",
      "ticket": "A vertical line persists after power cycling. Display, cable, and source checks are needed to isolate the fault.",
      "ccnaLink": "Known-good comparison isolates a fault.",
      "sourceIds": []
    },
    {
      "id": "windows-restart",
      "category": "Hardware",
      "symptom": "The Windows PC repeatedly restarts or reports a bugcheck",
      "clue": "An event records a crash; it does not identify its cause.",
      "observed": "Unexpected restarts and bugcheck events were discussed.",
      "firstChecks": [
        "Record the stop code, event times, recent changes, and whether a dump was created.",
        "Check the approved hardware diagnostics and relevant system events.",
        "Preserve diagnostic evidence and escalate recurring crashes before declaring a hardware replacement necessary."
      ],
      "avoid": "An event number alone does not identify the faulty driver or hardware component.",
      "hook": "Event = occurrence; evidence = cause.",
      "hookKo": "이벤트는 발생 기록",
      "ticket": "The PC is experiencing recurring unexpected restarts. Bugcheck details and diagnostic evidence are being collected.",
      "ccnaLink": "Logs support hypotheses; they are not a diagnosis alone.",
      "sourceIds": []
    },
    {
      "id": "windows-install-stuck",
      "category": "Operating system",
      "symptom": "Windows reinstallation appears stuck for many hours",
      "clue": "The exact setup stage changes the next step.",
      "observed": "An installation was reported as still running after an unusually long wait.",
      "firstChecks": [
        "Record the exact screen, percentage, elapsed time, and any displayed error.",
        "Check whether the installation has visible progress and whether important data and recovery information are available.",
        "Use the supported recovery procedure for the observed stage and collect the setup error if it repeats."
      ],
      "avoid": "A frozen screen alone does not show whether setup is active, waiting for input, or failing on storage, media, or another dependency.",
      "hook": "Identify the stage before choosing recovery.",
      "hookKo": "복구 전에 단계 확인",
      "ticket": "Windows setup has shown no apparent progress for an extended period. The installation stage and recovery options are being assessed.",
      "ccnaLink": "Collect the symptom before choosing an action.",
      "sourceIds": []
    },
    {
      "id": "interface-errors",
      "category": "Network",
      "symptom": "The link is up, but connections are intermittent",
      "clue": "Low reliability or new CRC errors can matter more than an up/up status.",
      "observed": "CCNA study pattern: one end showed lower reliability while the link was lightly used.",
      "firstChecks": [
        "Read show interfaces for state, speed, duplex, load and error counters.",
        "Compare two timed readings while reproducing the problem; check both endpoints.",
        "Use the supported known-good cable or optic checks, changing one component at a time."
      ],
      "avoid": "One counter snapshot does not prove an active fault or identify the failed component. A low average can hide brief bursts.",
      "hook": "Link up? Still check quality.",
      "hookKo": "연결됨이어도 품질 확인",
      "ticket": "The link is operational, but intermittent connectivity is reported. Interface error trends and both endpoints are being checked.",
      "ccnaLink": "LINK → LOAD → ERRORS → COMPARE.",
      "sourceIds": [
        "S1",
        "S2",
        "S4"
      ]
    },
    {
      "id": "network-congestion",
      "category": "Network",
      "symptom": "Traffic slows when output queues fill",
      "clue": "Output drops rising under load suggest a busy egress path.",
      "observed": "Original practice scenario: output drops grow during busy periods while CRC remains unchanged.",
      "firstChecks": [
        "Compare time-correlated utilization, output drops and error counters.",
        "Check the downstream capacity and traffic pattern, including brief bursts.",
        "Discuss capacity or queue policy with the network owner after the evidence identifies the bottleneck."
      ],
      "avoid": "Queue drops and damaged frames are different evidence. Changing the informational BW value does not upgrade the physical link.",
      "hook": "CRC = damage. Queue drops = a crowded exit.",
      "hookKo": "CRC는 손상, 큐 드롭은 출구 혼잡",
      "ticket": "Output drops increase during the affected period. Egress capacity and queue behaviour are being investigated.",
      "ccnaLink": "Distinguish congestion from corruption.",
      "sourceIds": [
        "S6",
        "S7"
      ]
    }
  ],
  "cues": [
    {
      "id": "scope",
      "label": "Scope",
      "question": "What do you ask before changing settings?",
      "answer": "Is it one user, one device, one location, or many locations? Compare what the affected devices share.",
      "hook": "One or many?",
      "hookKo": "한 명? 한 장비? 여러 지점?",
      "sourceIds": []
    },
    {
      "id": "quality",
      "label": "Link quality",
      "question": "The interface says up/up. Is troubleshooting finished?",
      "answer": "No. The link and protocol are up; error counters and the actual user task still need checking.",
      "hook": "Up is only the start.",
      "hookKo": "연결됨은 시작일 뿐",
      "sourceIds": [
        "S2"
      ]
    },
    {
      "id": "crc",
      "label": "CRC / FCS",
      "question": "What should increasing CRC errors make you investigate?",
      "answer": "Received frames are failing their integrity check. Compare both ends and investigate the physical path and relevant duplex settings.",
      "hook": "CRC: check the connection.",
      "hookKo": "CRC 증가 → 연결 품질",
      "sourceIds": [
        "S2",
        "S4"
      ]
    },
    {
      "id": "load",
      "label": "Reliability and load",
      "question": "Which field means quality, and which means traffic?",
      "answer": "Reliability is a quality indicator; txload and rxload indicate traffic load. Read their names before their numbers.",
      "hook": "Quality ≠ quantity.",
      "hookKo": "품질과 양은 다름",
      "sourceIds": [
        "S1"
      ]
    },
    {
      "id": "history",
      "label": "Counter age",
      "question": "Millions of old errors: is the fault active now?",
      "answer": "Not necessarily. Take two timed samples. An increasing counter during the symptom is stronger evidence.",
      "hook": "Two readings tell a story.",
      "hookKo": "두 번 읽고 차이 확인",
      "sourceIds": [
        "S1",
        "S4"
      ]
    },
    {
      "id": "rate",
      "label": "Utilization",
      "question": "250 Mbps on a 10 Gbps link: how busy is it?",
      "answer": "Convert 10 Gbps to 10,000 Mbps. 250 ÷ 10,000 × 100 = 2.5% in that direction.",
      "hook": "Same units, then divide.",
      "hookKo": "단위 통일 후 나누기",
      "sourceIds": []
    },
    {
      "id": "drops",
      "label": "Output drops",
      "question": "High output drops and no new CRC: where do you look?",
      "answer": "Look at outgoing queue congestion, bursts and the downstream capacity. Do not equate every drop with a bad cable.",
      "hook": "Busy exit, not necessarily damaged frames.",
      "hookKo": "출구 혼잡 확인",
      "sourceIds": [
        "S7"
      ]
    },
    {
      "id": "broadcast",
      "label": "Broadcasts",
      "question": "Does a large multicast total prove a broadcast storm?",
      "answer": "No. Read the actual broadcast counter and its current rate; multicast is a separate traffic category.",
      "hook": "Read the counter name.",
      "hookKo": "숫자보다 항목 이름",
      "sourceIds": [
        "S2"
      ]
    },
    {
      "id": "pos",
      "label": "POS room charge",
      "question": "What changes when a charge arrives under the wrong outlet?",
      "answer": "Investigate outlet selection and transaction mapping. When no charge arrives, trace the interface path and any posting rejection.",
      "hook": "Missing = path. Wrong label = mapping.",
      "hookKo": "누락은 경로, 오분류는 매핑",
      "sourceIds": [
        "O1",
        "O2"
      ]
    },
    {
      "id": "printer",
      "label": "Printer readiness",
      "question": "A printer responds on the network but shows Service Fuser. What does that tell you?",
      "answer": "Reachability and the ability to print are separate. Record the complete model-specific fault and use the service procedure.",
      "hook": "Reachable ≠ printable.",
      "hookKo": "연결 가능 ≠ 인쇄 가능",
      "sourceIds": [
        "L1"
      ]
    },
    {
      "id": "join",
      "label": "Device identity",
      "question": "How do you distinguish Entra, domain and hybrid join?",
      "answer": "dsregcmd /status: AzureAdJoined YES + DomainJoined NO = Entra; NO + YES = domain; YES + YES = hybrid (ordinary Entra/AD deployments).",
      "hook": "Read both join fields.",
      "hookKo": "두 가입 상태 함께 확인",
      "sourceIds": [
        "M1"
      ]
    },
    {
      "id": "port",
      "label": "TCP connection",
      "question": "TCP 135 succeeds. Does that prove a Visionline client works?",
      "answer": "No. A TCP test checks that endpoint only. If the supported version uses RPC, other RPC connections and authentication still matter. Check the configured port and version; 135 is not a generic installer or encoder setting.",
      "hook": "A door opens; the task still needs testing.",
      "hookKo": "포트 연결 후 실제 기능 확인",
      "sourceIds": [
        "M2",
        "M3"
      ]
    },
    {
      "id": "share",
      "label": "Shared folders",
      "question": "Why is a server IP alone not enough to map a shared drive?",
      "answer": "You need the complete share path, such as \\\\SERVER\\ShareName, plus an account that has access. Compare a working mapping.",
      "hook": "Server + share + permission.",
      "hookKo": "서버 + 공유 이름 + 권한",
      "sourceIds": [
        "M2",
        "M3"
      ]
    },
    {
      "id": "encoder",
      "label": "Network encoder",
      "question": "Does a network keycard encoder need USB to this PC?",
      "answer": "Not if the supported design is network based. Check the assigned encoder, its address and the application connection.",
      "hook": "Correct device, correct path.",
      "hookKo": "올바른 장치와 경로",
      "sourceIds": []
    },
    {
      "id": "chrome",
      "label": "Chrome data",
      "question": "What is the first question after browser data disappears?",
      "answer": "Did you sign out, or delete the profile? Check saved account data and actual backups. Cache and recently modified folders do not establish a usable backup.",
      "hook": "Profile before cache.",
      "hookKo": "캐시보다 프로필",
      "sourceIds": [
        "G1"
      ]
    },
    {
      "id": "ticket",
      "label": "Ticket wording",
      "question": "What is the difference between reported, verified, suspected and resolved?",
      "answer": "Reported: someone described it. Verified: you measured or reproduced it. Suspected: a hypothesis. Resolved: the affected workflow passed its check.",
      "hook": "Say what the evidence shows.",
      "hookKo": "확인한 사실을 기록",
      "sourceIds": []
    },
    {
      "id": "fcs-checksum",
      "label": "FCS and CRC",
      "question": "How are FCS and CRC related in Ethernet troubleshooting?",
      "answer": "The frame check sequence (FCS) carries a CRC-based integrity value. A failed check means corruption was detected; it does not prove which component failed.",
      "hook": "FCS / CRC → check frame quality.",
      "hookKo": "FCS / CRC → 프레임 품질 확인",
      "sourceIds": [
        "S2",
        "S4"
      ]
    },
    {
      "id": "latency-throughput",
      "label": "Fast ping, slow transfer",
      "question": "Can ping be quick while file transfers remain unreliable?",
      "answer": "Yes. Ping delay is one measurement. Compare the actual transfer with new FCS/CRC errors and queue drops to distinguish corruption from congestion.",
      "hook": "Quick reply ≠ reliable transfer.",
      "hookKo": "빠른 응답 ≠ 안정적인 전송",
      "sourceIds": [
        "S2",
        "S7"
      ]
    },
    {
      "id": "queue-size-drops",
      "label": "Queue numbers",
      "question": "Output queue 50/300 and total drops 100: what do they mean?",
      "answer": "50 waiting now; 300 maximum; 100 accumulated drops. The queue is not currently full.",
      "hook": "Now / maximum; total drops are separate.",
      "hookKo": "현재 / 최대, 누적 드롭은 별도",
      "sourceIds": [
        "S2",
        "S7"
      ]
    },
    {
      "id": "queue-fifo",
      "label": "Queue and FIFO",
      "question": "Why can FIFO queueing add delay?",
      "answer": "A queue is a waiting line. FIFO sends the first arrival first, so packets behind it wait.",
      "hook": "First in line, first served.",
      "hookKo": "먼저 온 순서대로, 뒤 패킷은 대기",
      "sourceIds": [
        "S2",
        "S7"
      ]
    }
  ],
  "questions": [
    {
      "id": "ccna01",
      "topic": "CCNA",
      "level": "Foundation",
      "prompt": "A working link shows reliability 170/255 and very light traffic. What should you investigate first?",
      "options": [
        "A missing default route",
        "Interface errors and the physical path",
        "Sustained link congestion",
        "Excessive broadcast traffic"
      ],
      "correct": 1,
      "explanation": "Low reliability points toward link quality. Light traffic does not support sustained congestion. Inspect the error counters next.",
      "whyOthers": [
        "No routing evidence is shown.",
        "The lower reliability makes errors the stronger lead.",
        "The traffic is light, so sustained congestion is not supported.",
        "No current broadcast-rate evidence was provided."
      ],
      "hint": "Quality down? Check errors.",
      "hook": "Quality down? Check errors.",
      "sourceIds": [
        "S1",
        "S2"
      ],
      "exhibit": "Practice output\nLink: up/up\nreliability 170/255\ntxload 1/255, rxload 1/255"
    },
    {
      "id": "ccna02",
      "topic": "CCNA",
      "level": "Foundation",
      "prompt": "A copper port has 9,000 new CRC errors in one minute, only 12 new broadcasts, and low utilization. Which area is the best starting point?",
      "options": [
        "Broadcast storm control",
        "Increasing the informational bandwidth value",
        "Cable, connectors and the two ports",
        "Changing the subnet mask"
      ],
      "correct": 2,
      "explanation": "The new CRC errors identify corrupted frames. Isolate the physical path; a cable is a candidate, not the only possible cause.",
      "whyOthers": [
        "Few new broadcasts do not support a storm.",
        "The BW setting does not repair damaged frames.",
        "New CRC errors direct you toward link integrity.",
        "A subnet change does not repair frame corruption."
      ],
      "hint": "CRC: check the connection.",
      "hook": "CRC: check the connection.",
      "sourceIds": [
        "S4"
      ],
      "exhibit": "Over the last minute\nCRC: +9,000\nBroadcasts: +12\nUtilization: low"
    },
    {
      "id": "ccna03",
      "topic": "CCNA",
      "level": "Applied",
      "prompt": "An interface has 500,000 CRC errors, but its counters were last reset months ago. What proves the fault is happening now?",
      "options": [
        "The lifetime total is large",
        "The current reliability is 255/255",
        "The link uses copper",
        "The CRC count increases during a timed test"
      ],
      "correct": 3,
      "explanation": "An accumulated total includes history. New errors during the affected period are much stronger evidence of an active fault.",
      "whyOthers": [
        "A lifetime total includes historical incidents.",
        "Recent good reliability does not date the old errors.",
        "Copper can work correctly; the medium alone proves nothing.",
        "A timed increase connects the evidence to the current interval."
      ],
      "hint": "Two readings tell a story.",
      "hook": "Two readings tell a story.",
      "sourceIds": [
        "S1",
        "S4"
      ],
      "exhibit": "Last clearing: several months ago\n500000 input errors, 500000 CRC"
    },
    {
      "id": "ccna04",
      "topic": "CCNA",
      "level": "Applied",
      "prompt": "A 10 Gbps link receives 250 Mbps. Approximately how much of its capacity is used in that direction?",
      "options": [
        "2.5%",
        "25%",
        "250%",
        "0.025%"
      ],
      "correct": 0,
      "explanation": "10 Gbps is 10,000 Mbps. Calculate 250 ÷ 10,000 × 100 = 2.5%.",
      "whyOthers": [
        "250 / 10,000 = 0.025, or 2.5%.",
        "25% would be 2,500 Mbps.",
        "250% would exceed the line rate.",
        "The percent conversion requires multiplying the ratio by 100."
      ],
      "hint": "Same units, then divide.",
      "hook": "Same units, then divide.",
      "sourceIds": []
    },
    {
      "id": "ccna05",
      "topic": "CCNA",
      "level": "Foundation",
      "prompt": "An interface reports many multicast packets. Which statement is justified?",
      "options": [
        "A broadcast storm is proven",
        "Multicast traffic was counted; broadcast is a separate category",
        "Every packet contains a CRC error",
        "All endpoints receive every packet"
      ],
      "correct": 1,
      "explanation": "Read the counter label. A multicast total is not a broadcast rate or proof of a storm.",
      "whyOthers": [
        "Multicast and broadcast are different categories.",
        "The label establishes the kind of traffic counted.",
        "A traffic count does not establish corruption.",
        "Multicast is group-directed; it is not simply broadcast."
      ],
      "hint": "Read the label before the number.",
      "hook": "Read the label before the number.",
      "sourceIds": [
        "S2"
      ]
    },
    {
      "id": "ccna06",
      "topic": "CCNA",
      "level": "Foundation",
      "prompt": "A new 10GBASE-LR optic is being matched to its normal supported fiber type. Which pairing should you expect?",
      "options": [
        "LR with multimode fiber because all optics use multimode",
        "LR with Category 6 copper",
        "LR with single-mode fiber",
        "LR with any fiber regardless of its specifications"
      ],
      "correct": 2,
      "explanation": "Cisco specifies single-mode fiber for its 10GBASE-LR modules. Verify the actual optic model and link budget for the installation.",
      "whyOthers": [
        "Standard 10GBASE-LR is designed for single-mode fiber.",
        "An optical LR module is not a copper Ethernet port.",
        "Verify the actual model and optical budget as well.",
        "Fiber type, wavelength and optical specifications still matter."
      ],
      "hint": "LR: long reach, single mode.",
      "hook": "LR: long reach, single mode.",
      "sourceIds": [
        "S5"
      ]
    },
    {
      "id": "ccna07",
      "topic": "CCNA",
      "level": "Foundation",
      "prompt": "A link is up/up, but file transfers repeatedly fail. What does up/up establish?",
      "options": [
        "The local link and line protocol are operational, not that all traffic is error-free",
        "Every application is healthy",
        "The firewall permits all ports",
        "The cable cannot be faulty"
      ],
      "correct": 0,
      "explanation": "Keep checking counters and the end-to-end path. An operational link can still deliver damaged frames or have higher-layer problems.",
      "whyOthers": [
        "Up/up describes link/protocol state only.",
        "Application health requires an application test.",
        "Link state does not establish firewall permissions.",
        "A working signal can still carry errors."
      ],
      "hint": "Up is a start, not a health certificate.",
      "hook": "Up is a start, not a health certificate.",
      "sourceIds": [
        "S2"
      ]
    },
    {
      "id": "ccna08",
      "topic": "CCNA",
      "level": "Applied",
      "prompt": "One end is configured for 100 Mbps full duplex; the peer operates at 100 Mbps half duplex. What should be checked?",
      "options": [
        "Only the IP subnet mask",
        "Only the local full-duplex setting",
        "Only the configured BW value",
        "Both endpoints’ speed, duplex and negotiation settings"
      ],
      "correct": 3,
      "explanation": "The duplex modes disagree. Compare both sides and follow the site’s intended negotiation design.",
      "whyOthers": [
        "An IP mask does not explain the duplex disagreement.",
        "Looking at one end misses the mismatch.",
        "BW does not negotiate duplex.",
        "Duplex settings have to agree at the two endpoints."
      ],
      "hint": "Duplex needs a pair.",
      "hook": "Duplex needs a pair.",
      "sourceIds": [
        "S3"
      ]
    },
    {
      "id": "ccna09",
      "topic": "CCNA",
      "level": "Foundation",
      "prompt": "An engineer changes an interface bandwidth value. Does that alone change the Ethernet port’s physical line speed?",
      "options": [
        "Yes; BW always changes the negotiated line speed",
        "No; the interface bandwidth value is informational",
        "Yes; raising it repairs physical errors",
        "Yes; changing one end updates the peer automatically"
      ],
      "correct": 1,
      "explanation": "The interface bandwidth command informs higher-level calculations. It does not replace speed negotiation or repair hardware.",
      "whyOthers": [
        "BW is not the physical speed command.",
        "It is used by higher-level calculations.",
        "It cannot remove physical corruption.",
        "A local metadata change does not configure the peer."
      ],
      "hint": "BW describes; speed operates.",
      "hook": "BW describes; speed operates.",
      "sourceIds": [
        "S6"
      ]
    },
    {
      "id": "ccna10",
      "topic": "CCNA",
      "level": "Applied",
      "prompt": "During busy periods, output queues fill and output drops rise while CRC stays at zero. What is the best first hypothesis?",
      "options": [
        "A broadcast storm is proved by any dropped packet",
        "CRC corruption on the receiving cable",
        "Egress congestion or bursts exceeding the available buffer",
        "An incorrect DNS suffix"
      ],
      "correct": 2,
      "explanation": "The loss occurs in the outgoing queue. Inspect the traffic pattern and available egress capacity before replacing a cable.",
      "whyOthers": [
        "Dropped packets alone do not identify broadcasts.",
        "Output queue loss differs from input CRC corruption.",
        "The observed pattern points toward the egress queue.",
        "DNS is not the queue evidence shown here."
      ],
      "hint": "Queue drops: traffic waiting for the exit.",
      "hook": "Queue drops: traffic waiting for the exit.",
      "sourceIds": [
        "S7"
      ]
    },
    {
      "id": "ccna11",
      "topic": "CCNA",
      "level": "Applied",
      "prompt": "A five-minute utilization average is low. Which claim is too strong?",
      "options": [
        "The link was not continuously saturated throughout that average",
        "Check shorter intervals if the symptom is brief",
        "Inspect queue drops as well as average load",
        "There cannot have been a short traffic burst"
      ],
      "correct": 3,
      "explanation": "An average can hide short peaks. Use finer measurements and queue evidence when the symptom is intermittent.",
      "whyOthers": [
        "A genuinely low average does not show continuous saturation.",
        "A shorter interval can reveal a brief peak.",
        "Queue evidence adds detail the average can hide.",
        "A five-minute average can conceal brief peaks."
      ],
      "hint": "Average can hide a burst.",
      "hook": "Average can hide a burst.",
      "sourceIds": [
        "S1",
        "S7"
      ]
    },
    {
      "id": "ccna12",
      "topic": "CCNA",
      "level": "Applied",
      "prompt": "CRC errors keep increasing on one printer connection. Which test best isolates the problem?",
      "options": [
        "Try a known-good cable, then compare new errors",
        "Raise the informational BW value",
        "Change speed and duplex on one side without checking its peer",
        "Restart every switch before collecting evidence"
      ],
      "correct": 0,
      "explanation": "Changing one suspected component makes the result interpretable. If errors continue, examine the ports and endpoint NIC.",
      "whyOthers": [
        "One controlled change lets you compare the result.",
        "The metadata BW value does not fix CRC errors.",
        "One-sided changes can introduce another mismatch.",
        "A mass restart destroys useful comparison and interrupts other users."
      ],
      "hint": "One change, one comparison.",
      "hook": "One change, one comparison.",
      "sourceIds": [
        "S4"
      ]
    },
    {
      "id": "ccna13",
      "topic": "CCNA",
      "level": "Foundation",
      "prompt": "A study display shows reliability 255/255. What should you remember?",
      "options": [
        "All applications must be healthy",
        "The reliability indicator is at its maximum; other checks still matter",
        "The link is fully saturated",
        "Exactly 255 users are connected"
      ],
      "correct": 1,
      "explanation": "Reliability and utilization are different fields. A maximum reliability value does not prove application access.",
      "whyOthers": [
        "Application access is a separate layer.",
        "This is a quality indicator, not a complete health test.",
        "Load, not reliability, describes utilization.",
        "255 is the scale, not the number of users."
      ],
      "hint": "Reliability is quality; load is traffic.",
      "hook": "Reliability is quality; load is traffic.",
      "sourceIds": [
        "S1"
      ]
    },
    {
      "id": "ccna14",
      "topic": "CCNA",
      "level": "Foundation",
      "prompt": "A connection drops briefly and the lost-carrier count increases. What is a reasonable starting check?",
      "options": [
        "The DNS suffix alone",
        "The routing metric alone",
        "The physical connection at both ends",
        "The total broadcast count alone"
      ],
      "correct": 2,
      "explanation": "Loss of carrier suggests a link-signal problem. Check connections, cable and relevant hardware, then correlate timestamps.",
      "whyOthers": [
        "DNS does not carry the physical signal.",
        "Routing metrics do not establish the signal fault.",
        "Check the link path and correlate the new carrier events.",
        "A broadcast total does not explain signal loss."
      ],
      "hint": "Carrier lost? Follow the wire.",
      "hook": "Carrier lost? Follow the wire.",
      "sourceIds": [
        "S2"
      ]
    },
    {
      "id": "ccna15",
      "topic": "CCNA",
      "level": "Foundation",
      "prompt": "Which observation most directly supports investigating a broadcast storm?",
      "options": [
        "A rapidly rising broadcast rate with widespread disruption",
        "A large historical CRC count",
        "A large multicast total without a time interval",
        "A large lifetime unicast total"
      ],
      "correct": 0,
      "explanation": "A current broadcast rate and matching impact are relevant evidence. One historic total alone cannot establish a current storm.",
      "whyOthers": [
        "Rate and coinciding impact support investigation.",
        "CRC is corruption, not broadcast rate.",
        "A multicast total does not establish a broadcast storm.",
        "A lifetime unicast total does not show current broadcast rate."
      ],
      "hint": "Storm means many broadcasts now.",
      "hook": "Storm means many broadcasts now.",
      "sourceIds": [
        "S2"
      ]
    },
    {
      "id": "ccna16",
      "topic": "CCNA",
      "level": "Foundation",
      "prompt": "A port’s input CRC counter rises. Where was the corruption detected?",
      "options": [
        "Only at the original sender",
        "Only in frames transmitted from this port",
        "Only at a remote application server",
        "In frames received by that port"
      ],
      "correct": 3,
      "explanation": "Input means receiving. Inspect the path from the sender through the medium to this receiver; the receiving counter does not identify the failed part by itself.",
      "whyOthers": [
        "The receiving port detected the checksum mismatch.",
        "Input means received, not transmitted.",
        "This is a link-level counter at the interface.",
        "The location of detection does not by itself identify the failed part."
      ],
      "hint": "Input = into this port.",
      "hook": "Input = into this port.",
      "sourceIds": [
        "S4"
      ]
    },
    {
      "id": "ccna17",
      "topic": "CCNA",
      "level": "Applied",
      "prompt": "A port has old CRC errors. During a new test, traffic passes normally and the CRC total remains unchanged. What should the ticket say?",
      "options": [
        "The cable is definitely broken now",
        "Historic CRC errors observed; no new CRC errors during this test",
        "There were never any errors",
        "A broadcast storm has been fixed"
      ],
      "correct": 1,
      "explanation": "Record what the measurement actually showed, including the test interval. Avoid turning old counters into a current diagnosis.",
      "whyOthers": [
        "No new errors were measured in the test.",
        "This records both history and the current observation.",
        "The historic counter shows errors did occur.",
        "No broadcast diagnosis or repair is established."
      ],
      "hint": "Write the observation, not a guess.",
      "hook": "Write the observation, not a guess.",
      "sourceIds": []
    },
    {
      "id": "ccna18",
      "topic": "CCNA",
      "level": "Applied",
      "prompt": "A practice answer says “broadcast storm,” but the exhibit shows few broadcasts and many CRC errors. What is the best learning approach?",
      "options": [
        "Memorize the green answer automatically",
        "Ignore the counter names",
        "Check the evidence and vendor definitions; flag the answer key",
        "Assume CRC means broadcast"
      ],
      "correct": 2,
      "explanation": "For this pattern, corrupted frames support investigating the physical path. A coloured answer is not stronger evidence than the output.",
      "whyOthers": [
        "A highlighted key can contain a mistake.",
        "The counter name gives the number its meaning.",
        "Verify the definition and explain the conclusion from the evidence.",
        "CRC is an integrity check, not a broadcast counter."
      ],
      "hint": "Evidence before answer colour.",
      "hook": "Evidence before answer colour.",
      "sourceIds": [
        "S2",
        "S4"
      ]
    },
    {
      "id": "ccna19",
      "topic": "CCNA",
      "level": "Foundation",
      "prompt": "At 10:00 the CRC count is 1,200. At 10:01 it is 1,260, with no counter reset. How many new CRC errors occurred?",
      "options": [
        "1,260",
        "2,460",
        "60",
        "None, because the link is up"
      ],
      "correct": 2,
      "explanation": "Subtract the first value from the second: 1,260 − 1,200 = 60 new errors in that minute. Correlate this interval with the reported symptom.",
      "hint": "Compare the difference.",
      "hook": "Current errors = later − earlier.",
      "whyOthers": [
        "1,260 is the accumulated total.",
        "Adding the readings counts history twice.",
        "The increase is 60.",
        "Link state does not erase errors."
      ],
      "sourceIds": [
        "S1"
      ]
    },
    {
      "id": "ccna20",
      "topic": "CCNA",
      "level": "Applied",
      "prompt": "A report says reliability 166/255 proves exactly 34.9% end-to-end packet loss. What should you say?",
      "options": [
        "It is an averaged interface indicator; measure end-to-end loss separately",
        "The missing 89 points must mean 89 lost users",
        "Reliability and utilization are the same measurement",
        "Any reliability below 255 means the interface is down"
      ],
      "correct": 0,
      "explanation": "The indicator shows reduced interface reliability. Its complement is not a direct measurement of end-to-end application packet loss.",
      "hint": "What does this field actually measure?",
      "hook": "Indicator, not an end-to-end loss test.",
      "whyOthers": [
        "Interpret the field within its documented scope.",
        "The scale is not a user count.",
        "Quality and traffic load are different.",
        "The interface can be up while experiencing errors."
      ],
      "sourceIds": [
        "S1"
      ]
    },
    {
      "id": "work01",
      "topic": "Work tickets",
      "level": "Applied",
      "prompt": "A POSitouch room charge reaches OPERA under another restaurant’s outlet. What is the best starting point?",
      "options": [
        "Restart every network switch",
        "Compare outlet selection and trace the transaction mapping",
        "Replace the encoder",
        "Declare the hotel server unreachable"
      ],
      "correct": 1,
      "explanation": "Arrival is established, so trace which outlet identifier was selected, sent and mapped. The symptom alone does not locate the incorrect setting.",
      "hint": "Did the transaction arrive?",
      "hook": "Wrong destination label → mapping.",
      "whyOthers": [
        "A shared restart does not target the evidence.",
        "Trace the identifier through the application path.",
        "Keycard encoding is a different workflow.",
        "The charge arrived, so total unreachability is not supported."
      ],
      "sourceIds": [
        "O1"
      ],
      "relatedCase": "room-charge-wrong"
    },
    {
      "id": "work02",
      "topic": "Work tickets",
      "level": "Applied",
      "prompt": "No room charge appears in the hotel system. What evidence should you collect first?",
      "options": [
        "Only the default printer model",
        "Only a successful internet ping",
        "Assume it is the same wrong-outlet issue",
        "Scope, transaction time, interface status and rejection logs"
      ],
      "correct": 3,
      "explanation": "A missing transaction can fail at transport, integration or validation. Track one example and locate the failing stage before changing configuration.",
      "hint": "Follow the transaction.",
      "hook": "No arrival → trace the path.",
      "whyOthers": [
        "A printer is not the posting path.",
        "Internet access does not verify the integration.",
        "A missing transaction differs from a mislabelled one.",
        "These observations help locate the failure."
      ],
      "sourceIds": [
        "O2"
      ],
      "relatedCase": "room-charge-missing"
    },
    {
      "id": "work03",
      "topic": "Work tickets",
      "level": "Foundation",
      "prompt": "A new PC shows AzureAdJoined: YES and DomainJoined: NO. Which join state does that describe?",
      "options": [
        "On-premises AD domain joined",
        "Microsoft Entra hybrid joined",
        "Microsoft Entra joined",
        "Neither cloud joined nor domain joined"
      ],
      "correct": 2,
      "explanation": "For an ordinary Entra/AD device, these fields indicate Entra join without on-premises AD domain join. Verify the required build before making changes.",
      "hint": "Read both YES/NO fields.",
      "hook": "Cloud YES + domain NO = Entra.",
      "whyOthers": [
        "A domain-joined device would show DomainJoined YES.",
        "Hybrid requires both fields to be YES.",
        "The device is cloud joined without AD domain join.",
        "AzureAdJoined is already YES."
      ],
      "sourceIds": [
        "M1"
      ],
      "relatedCase": "device-join"
    },
    {
      "id": "work04",
      "topic": "Work tickets",
      "level": "Applied",
      "prompt": "A Visionline client can reach TCP 135 on its server, but startup still fails. What is established?",
      "options": [
        "Every required connection and permission is working",
        "The tested TCP endpoint is reachable; other requirements still need checking",
        "The encoder must use 135 as its configured port",
        "The client needs a server restart immediately"
      ],
      "correct": 1,
      "explanation": "A successful TCP connection does not prove application login, service health or all RPC endpoints. Use the supported version’s configuration and logs.",
      "hint": "A port test checks one endpoint.",
      "hook": "Open port ≠ working application.",
      "whyOthers": [
        "One TCP test cannot verify the full workflow.",
        "Continue with the remaining documented requirements.",
        "An RPC port is not a universal encoder or installer setting.",
        "No evidence yet justifies restarting the server."
      ],
      "sourceIds": [
        "M2",
        "M3"
      ],
      "relatedCase": "visionline-startup"
    },
    {
      "id": "work05",
      "topic": "Work tickets",
      "level": "Foundation",
      "prompt": "The assigned keycard encoder is network connected. Someone suggests adding a USB cable because one PC cannot use it. What should you check first?",
      "options": [
        "Selected encoder and its documented network configuration",
        "Whether every encoder can be factory reset",
        "A replacement PC’s screen resolution",
        "The payment terminal receipt font"
      ],
      "correct": 0,
      "explanation": "Confirm the connection method and the correct encoder selection, then test the documented path. Missing USB is not a fault in a network-based design.",
      "hint": "Confirm the design before changing it.",
      "hook": "Correct encoder, correct path.",
      "whyOthers": [
        "This matches the reported connection design.",
        "Resetting all encoders would be disruptive and unsupported.",
        "Display settings do not identify the encoder.",
        "Payment printing is a separate workflow."
      ],
      "sourceIds": [],
      "relatedCase": "encoder-network"
    },
    {
      "id": "work06",
      "topic": "Work tickets",
      "level": "Foundation",
      "prompt": "The Lexmark printer responds on the network and displays Service Fuser. Which statement is best?",
      "options": [
        "A ping response proves it can print",
        "The error proves that the Ethernet cable is broken",
        "The printer must need a new IP address",
        "The printer is reachable, but the printing fault needs model-specific service checks"
      ],
      "correct": 3,
      "explanation": "Treat reachability and print readiness as separate facts. Record the full error and model before selecting the vendor’s service procedure.",
      "hint": "Two different stages are being tested.",
      "hook": "Reachable ≠ printable.",
      "whyOthers": [
        "A ping response is not a print test.",
        "The message does not establish a network cable failure.",
        "Changing the address does not explain the fuser message.",
        "This preserves the distinction between transport and device readiness."
      ],
      "sourceIds": [
        "L1"
      ],
      "relatedCase": "printer-fuser"
    },
    {
      "id": "work07",
      "topic": "Work tickets",
      "level": "Foundation",
      "prompt": "You have only a file-server address. What else is needed to recreate a shared-drive mapping?",
      "options": [
        "A printer driver",
        "An encoder name",
        "The share name and the appropriate account access",
        "A larger browser cache"
      ],
      "correct": 2,
      "explanation": "Compare a working mapping and obtain the full path, such as \\\\SERVER\\ShareName. Then verify access to that share.",
      "hint": "A server can host more than one share.",
      "hook": "Server + share + permission.",
      "whyOthers": [
        "Printing is a separate task.",
        "An encoder is not a file share.",
        "A mapping targets a share, with access controlled separately.",
        "Cache size does not identify a share."
      ],
      "sourceIds": [
        "M2",
        "M3"
      ],
      "relatedCase": "shared-drive"
    },
    {
      "id": "work08",
      "topic": "Work tickets",
      "level": "Applied",
      "prompt": "Data Central login fails at several locations while other websites work. What is the most useful next step?",
      "options": [
        "Check the common application or identity service and collect matching errors",
        "Reinstall every PC immediately",
        "Replace every local router",
        "Assume all users typed the same wrong password"
      ],
      "correct": 0,
      "explanation": "Several locations reporting the same application failure is a reason to check a common dependency and known incident. It is a lead, not proof of a vendor outage.",
      "hint": "What do all affected locations share?",
      "hook": "Many sites → common service.",
      "whyOthers": [
        "This tests the shared dependency suggested by the scope.",
        "Mass reinstallation is not supported by the symptom.",
        "Other websites work; first isolate the application.",
        "Collect evidence rather than assume identical user mistakes."
      ],
      "sourceIds": [],
      "relatedCase": "app-many-sites"
    },
    {
      "id": "work09",
      "topic": "Work tickets",
      "level": "Applied",
      "prompt": "The user is locked out again after a password reset. Which approach best investigates the recurrence?",
      "options": [
        "Keep resetting the password without collecting logs",
        "Correlate the failure time, source device and account status",
        "Delete all user files",
        "Disable the lockout policy"
      ],
      "correct": 1,
      "explanation": "Look for the source of new failures and stale credentials or relevant account flags. Event 4740 and related failed logons can help the support team correlate the activity.",
      "hint": "What is still attempting authentication?",
      "hook": "Reset the password; investigate the repeat source.",
      "whyOthers": [
        "Another reset alone may leave the source unchanged.",
        "Correlated evidence helps locate the recurrence.",
        "User files do not establish the logon source.",
        "Weakening the policy does not fix the source."
      ],
      "sourceIds": [
        "M4",
        "M5"
      ],
      "relatedCase": "password-loop"
    },
    {
      "id": "work10",
      "topic": "Work tickets",
      "level": "Applied",
      "prompt": "A user deleted a Chrome profile. The remaining profile folders are new. What is the best first recovery approach?",
      "options": [
        "Promise that the Cache folder contains all passwords",
        "Overwrite a new profile immediately",
        "Assume Yesterday in File Explorer proves a backup exists",
        "Check account-saved data and actual backups; preserve what remains"
      ],
      "correct": 3,
      "explanation": "Deleting a profile removes its local data. Recovery depends on what was saved elsewhere or actually backed up. A cache directory or date grouping does not establish recoverability.",
      "hint": "Verify the source of recovery before restoring.",
      "hook": "Preserve first; verify a real backup.",
      "whyOthers": [
        "Cache is not a complete profile or password backup.",
        "Overwriting may destroy remaining useful data.",
        "A date grouping is not proof of Previous Versions.",
        "This checks real recovery sources without further deletion."
      ],
      "sourceIds": [
        "G1"
      ],
      "relatedCase": "chrome-profile"
    },
    {
      "id": "ccna21",
      "topic": "CCNA",
      "level": "Foundation",
      "prompt": "On a supported Cisco switch, what does an increasing FCS-Err counter indicate?",
      "options": [
        "Normal-sized received frames failed their checksum check",
        "The output queue is full",
        "The IP routing table is too large",
        "The link is carrying too many broadcasts"
      ],
      "correct": 0,
      "explanation": "FCS-Err counts valid-sized frames with checksum errors. It indicates frame corruption, not queue congestion.",
      "whyOthers": [
        "This is the relevant integrity-check failure.",
        "Queue drops use different counters.",
        "FCS is a frame check, not a routing-table measurement.",
        "A checksum failure does not identify broadcast traffic."
      ],
      "hint": "What is FCS checking?",
      "hook": "FCS / CRC → frame damage.",
      "hookKo": "FCS / CRC → 프레임 손상",
      "sourceIds": [
        "S2"
      ],
      "exhibit": "Practice output\nPort       FCS-Err\nGi1/0/8    increasing",
      "focus": "fcs"
    },
    {
      "id": "ccna22",
      "topic": "CCNA",
      "level": "Applied",
      "prompt": "A directly connected server answers pings quickly, but file transfers are unreliable. New FCS errors appear during each transfer. What is the strongest first lead?",
      "options": [
        "Sustained congestion, even though utilization is low",
        "A problem in the physical connection",
        "An incorrect default route, despite direct connectivity",
        "A speed mismatch proven by the FCS counter"
      ],
      "correct": 1,
      "explanation": "New FCS errors support checking link integrity. The cable is a reasonable first candidate, but the counter does not identify one failed component.",
      "whyOthers": [
        "Low utilization and FCS errors do not establish sustained congestion.",
        "Check cable, connectors, ports and the endpoint NIC.",
        "Direct reachability does not point first to a default-route problem.",
        "FCS alone proves neither a speed mismatch nor a duplex mismatch."
      ],
      "hint": "Fast replies do not rule out damaged frames.",
      "hook": "Fast ping + new FCS → check the connection.",
      "hookKo": "핑이 빨라도 FCS 증가면 연결 품질",
      "sourceIds": [
        "S2",
        "S4"
      ],
      "exhibit": "Practice observations\nPing RTT: low\nFile transfer: unreliable\nFCS errors: increase during transfer\nUtilization: low",
      "focus": "fcs"
    },
    {
      "id": "ccna23",
      "topic": "CCNA",
      "level": "Foundation",
      "prompt": "Pings to a server have low round-trip time. Which statement is justified?",
      "options": [
        "Large transfers must achieve full line speed",
        "There cannot be packet loss during other traffic",
        "The replies received were quick; transfer performance still needs testing",
        "The cable length must meet its specification"
      ],
      "correct": 2,
      "explanation": "Ping timing measures round-trip delay for that test. Throughput and reliability require their own observations.",
      "whyOthers": [
        "Small ping timing does not establish bulk-transfer throughput.",
        "A short ping test does not cover every frame or traffic condition.",
        "This keeps the measured result within its scope.",
        "Low latency is not a cable-length measurement."
      ],
      "hint": "Delay and amount transferred are different measurements.",
      "hook": "Fast response ≠ fast transfer.",
      "hookKo": "빠른 응답 ≠ 빠른 전송",
      "sourceIds": [
        "S7"
      ],
      "focus": "fcs"
    },
    {
      "id": "ccna24",
      "topic": "CCNA",
      "level": "Applied",
      "prompt": "FCS-Err is 8,400 before a five-minute transfer and still 8,400 afterward. No counter reset occurred. What can you record?",
      "options": [
        "Exactly 8,400 new errors occurred in those five minutes",
        "The cable has never had a problem",
        "A current broadcast storm is confirmed",
        "No new FCS errors were measured during this test"
      ],
      "correct": 3,
      "explanation": "An unchanged total shows no increments in this test interval. Historical errors are not erased, and other faults are not excluded.",
      "whyOthers": [
        "8,400 is the accumulated total, not the change.",
        "The stored counter does not support never.",
        "FCS is not a broadcast counter.",
        "The difference between the two readings is zero."
      ],
      "hint": "Compare later minus earlier.",
      "hook": "The change shows what happened now.",
      "hookKo": "지금의 문제는 증가량으로 확인",
      "sourceIds": [
        "S1"
      ],
      "exhibit": "Practice readings\nBefore transfer: FCS-Err 8400\nAfter transfer:  FCS-Err 8400\nNo counter reset",
      "focus": "fcs"
    },
    {
      "id": "ccna25",
      "topic": "CCNA",
      "level": "Applied",
      "prompt": "You replace a suspected patch cable with a known-good cable. What is the best verification?",
      "options": [
        "Repeat a comparable transfer and check whether new FCS errors stop",
        "Confirm only that the link light turns on",
        "Confirm only that one ping reply arrives",
        "Declare success because the new cable is unused"
      ],
      "correct": 0,
      "explanation": "Retest the affected workflow and the new-error count under comparable traffic. A link light alone does not verify transfer quality.",
      "whyOthers": [
        "This checks both the symptom and the relevant counter.",
        "An up link can still carry corrupted frames.",
        "One reply does not verify the original transfer problem.",
        "A replacement needs testing too."
      ],
      "hint": "Test the same problem after the change.",
      "hook": "One change → same test → compare.",
      "hookKo": "하나 변경 → 같은 시험 → 비교",
      "sourceIds": [
        "S4"
      ],
      "relatedCase": "interface-errors",
      "focus": "fcs"
    },
    {
      "id": "ccna26",
      "topic": "CCNA",
      "level": "Foundation",
      "prompt": "On a Cisco IOS Catalyst switch that supports it, which read-only command displays interface error counters such as FCS-Err?",
      "options": [
        "show ip route",
        "show interfaces counters errors",
        "show arp",
        "show interfaces description"
      ],
      "correct": 1,
      "explanation": "This command presents interface error counters. Exact fields and syntax vary by platform and software.",
      "whyOthers": [
        "This displays routes, not frame-error counters.",
        "This is the relevant supported counter display.",
        "This displays IP-to-MAC address mappings.",
        "Descriptions identify interfaces but do not provide this error-counter table."
      ],
      "hint": "Choose the command that names the evidence.",
      "hook": "Errors? Show the error counters.",
      "hookKo": "오류는 오류 카운터로 확인",
      "sourceIds": [
        "S2"
      ],
      "focus": "fcs"
    },
    {
      "id": "ccna27",
      "topic": "CCNA",
      "level": "Applied",
      "prompt": "FCS errors are increasing, but neither cable length nor peer settings have been checked. Which claim goes beyond the evidence?",
      "options": [
        "Inspect the physical connection",
        "Check the peer port as well",
        "The cable definitely exceeds the allowed length",
        "Compare the counters during the symptom"
      ],
      "correct": 2,
      "explanation": "FCS errors do not measure cable length. Excess length remains a possible cause only if further checks support it.",
      "whyOthers": [
        "This is a reasonable investigation, not a confirmed diagnosis.",
        "Both ends belong to the affected path.",
        "No length measurement supports this definite conclusion.",
        "Timed readings help link errors to the complaint."
      ],
      "hint": "Which statement claims more than was measured?",
      "hook": "Bad checksum does not measure length.",
      "hookKo": "체크섬 오류로 길이를 단정하지 않기",
      "sourceIds": [
        "S2",
        "S4"
      ],
      "focus": "fcs"
    },
    {
      "id": "ccna28",
      "topic": "CCNA",
      "level": "Applied",
      "prompt": "During a busy transfer, output drops increase while FCS and CRC counts stay unchanged. What should you investigate first?",
      "options": [
        "A damaged cable proven by the queue drops",
        "A cable that is too long because ping is quick",
        "A speed mismatch proven by the unchanged CRC count",
        "The outgoing queue, traffic bursts and available egress capacity"
      ],
      "correct": 3,
      "explanation": "The new evidence is outgoing queue loss. Investigate congestion and bursts rather than treating every drop as corrupted data.",
      "whyOthers": [
        "Queue drops alone do not prove frame corruption.",
        "Ping timing does not establish cable length.",
        "An unchanged counter does not prove a peer-speed mismatch.",
        "This matches where the new loss was recorded."
      ],
      "hint": "Where did the counter increase?",
      "hook": "FCS = damaged frame. Queue drop = crowded exit.",
      "hookKo": "FCS는 손상, 큐 드롭은 출구 혼잡",
      "sourceIds": [
        "S7"
      ],
      "relatedCase": "network-congestion",
      "focus": "fcs"
    },
    {
      "id": "ccna29",
      "topic": "CCNA",
      "focus": "queue",
      "level": "Foundation",
      "prompt": "Output queue 50/300: what does 50 mean?",
      "options": [
        "50 packets are waiting to be sent",
        "50 packets were dropped",
        "The link runs at 50 Mbps",
        "50 CRC errors occurred"
      ],
      "correct": 0,
      "explanation": "50 is the current queue size. These packets are waiting to leave.",
      "whyOthers": [
        "This is the current number waiting.",
        "Drops have their own counter.",
        "This field is not the link speed.",
        "CRC errors are counted separately."
      ],
      "hint": "Read size/max.",
      "hook": "First number = waiting now.",
      "hookKo": "첫 숫자 = 지금 대기 중",
      "sourceIds": [
        "S2"
      ],
      "exhibit": "Output queue: 50/300 (size/max)"
    },
    {
      "id": "ccna30",
      "topic": "CCNA",
      "focus": "queue",
      "level": "Foundation",
      "prompt": "Output queue 50/300: is this queue full now?",
      "options": [
        "Yes, because 50 packets are waiting",
        "No, 50 are waiting and the maximum is 300",
        "Yes, because 300 packets were dropped",
        "The field does not show a queue size"
      ],
      "correct": 1,
      "explanation": "50 is less than 300. The displayed queue is not full at this moment.",
      "whyOthers": [
        "Some packets waiting does not mean full.",
        "Compare the current size with the maximum.",
        "300 is the maximum size, not a drop count.",
        "The labels say size/max."
      ],
      "hint": "Compare 50 with 300.",
      "hook": "Waiting does not always mean full.",
      "hookKo": "대기 중이라고 꽉 찬 것은 아님",
      "sourceIds": [
        "S2"
      ],
      "exhibit": "Output queue: 50/300 (size/max)"
    },
    {
      "id": "ccna31",
      "topic": "CCNA",
      "focus": "queue",
      "level": "Foundation",
      "prompt": "Total output drops: 100. What does 100 describe?",
      "options": [
        "Packets waiting now",
        "The maximum queue size",
        "Accumulated outgoing drops",
        "The current speed in Mbps"
      ],
      "correct": 2,
      "explanation": "This is a total drop count. It does not mean 100 packets are waiting now.",
      "whyOthers": [
        "Current waiting packets are in the queue-size field.",
        "The maximum is shown after the slash.",
        "It counts drops accumulated over time.",
        "The counter is not a speed measurement."
      ],
      "hint": "Total and current are different.",
      "hook": "Queue = waiting. Drops = lost.",
      "hookKo": "큐는 대기, 드롭은 버림",
      "sourceIds": [
        "S2",
        "S7"
      ]
    },
    {
      "id": "ccna32",
      "topic": "CCNA",
      "focus": "queue",
      "level": "Foundation",
      "prompt": "What does FIFO mean?",
      "options": [
        "Fastest packet leaves first",
        "Newest packet leaves first",
        "Largest packet leaves first",
        "First packet in is the first packet out"
      ],
      "correct": 3,
      "explanation": "FIFO serves packets in arrival order, like a waiting line.",
      "whyOthers": [
        "FIFO does not sort by speed.",
        "That reverses arrival order.",
        "FIFO does not sort by packet size.",
        "The earliest arrival is served first."
      ],
      "hint": "First In, First Out.",
      "hook": "First in line, first served.",
      "hookKo": "먼저 온 패킷이 먼저 나감",
      "sourceIds": [
        "S2"
      ]
    },
    {
      "id": "ccna33",
      "topic": "CCNA",
      "focus": "queue",
      "level": "Foundation",
      "prompt": "Which queue holds packets waiting to leave an interface?",
      "options": [
        "Output queue",
        "Input queue",
        "CRC counter",
        "Collision counter"
      ],
      "correct": 0,
      "explanation": "Output means leaving. Input means arriving.",
      "whyOthers": [
        "Output is the outgoing direction.",
        "Input is the incoming direction.",
        "CRC records integrity errors.",
        "Collisions are errors or events, not a waiting queue."
      ],
      "hint": "Out = leaving.",
      "hook": "Input in; output out.",
      "hookKo": "Input은 들어옴, Output은 나감",
      "sourceIds": [
        "S2"
      ]
    },
    {
      "id": "ccna34",
      "topic": "CCNA",
      "focus": "queue",
      "level": "Applied",
      "prompt": "Output drops rise from 100 to 110. No reset occurred. How many new drops?",
      "options": [
        "110",
        "10",
        "210",
        "0"
      ],
      "correct": 1,
      "explanation": "110 − 100 = 10 new drops during the measured interval.",
      "whyOthers": [
        "110 includes the earlier drops.",
        "Subtract the first reading from the second.",
        "Adding would count earlier drops twice.",
        "The count increased by 10."
      ],
      "hint": "Later minus earlier.",
      "hook": "Two readings show new drops.",
      "hookKo": "두 번 읽고 증가량 확인",
      "sourceIds": [
        "S2"
      ]
    },
    {
      "id": "ccna35",
      "topic": "CCNA",
      "focus": "queue",
      "level": "Applied",
      "prompt": "The average rate is low, but total output drops are 100. What is possible?",
      "options": [
        "The counter must be wrong",
        "The queue must be full now",
        "The drops happened earlier or during a brief burst",
        "There must be a duplex mismatch"
      ],
      "correct": 2,
      "explanation": "A total includes earlier drops. A low average can also hide short bursts.",
      "whyOthers": [
        "The two values can describe different times.",
        "A total does not show current queue fullness.",
        "Check timed readings to learn when drops occur.",
        "This output does not establish a duplex mismatch."
      ],
      "hint": "Average rate and total count differ.",
      "hook": "Low average can hide a short burst.",
      "hookKo": "평균이 낮아도 순간 혼잡 가능",
      "sourceIds": [
        "S8"
      ]
    },
    {
      "id": "ccna36",
      "topic": "CCNA",
      "focus": "queue",
      "level": "Applied",
      "prompt": "Which interface condition is shown?",
      "options": [
        "Duplex mismatch",
        "Queueing",
        "A proven bad NIC",
        "A shut-down interface"
      ],
      "correct": 1,
      "explanation": "Packets are waiting to be sent. The output does not establish a bad NIC or a duplex mismatch.",
      "whyOthers": [
        "No peer settings or mismatch evidence are shown.",
        "The output queue contains 50 packets waiting to leave.",
        "These counters do not identify a faulty NIC.",
        "The interface is up/up."
      ],
      "hint": "Think of a line at a checkout.",
      "hook": "Waiting adds delay; CRC means damage.",
      "hookKo": "대기는 지연, CRC는 손상",
      "sourceIds": [
        "S2",
        "S7"
      ],
      "relatedCase": "network-congestion",
      "exhibit": "Practice output\nInterface: up/up, full duplex\nOutput queue: 50/300 (size/max)\nTotal output drops: 100\n0 CRC, 0 collisions"
    },
    {
      "id": "iface01",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Foundation",
      "prompt": "Read only the first word \"up\" in this interface status. What does it tell you?",
      "exhibit": "Practice output\nFastEthernet0/1 is up, line protocol is down",
      "options": [
        "Every application can communicate",
        "The local physical link is detected",
        "The remote port is definitely full duplex",
        "The interface has no packet errors"
      ],
      "correct": 1,
      "explanation": "The first status describes the physical link. The separate line-protocol status is down, so the local data-link operation is not up.",
      "whyOthers": [
        "Application success requires more than a link.",
        "This is the physical-link status.",
        "No remote duplex setting is shown.",
        "The status line does not report error counters."
      ],
      "hint": "There are two statuses. Read them separately.",
      "hook": "First status = physical link.",
      "sourceIds": [
        "S1",
        "S2"
      ]
    },
    {
      "id": "iface02",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Foundation",
      "prompt": "A user cannot connect. The Ethernet interface is enabled in configuration but shows down/down. What should you check first?",
      "exhibit": "Practice output\nFastEthernet0/2 is down, line protocol is down\nConfiguration check: no shutdown",
      "options": [
        "The browser bookmark list",
        "The DNS search suffix only",
        "The cable, connectors, and whether the peer port is active",
        "The DHCP lease time only"
      ],
      "correct": 2,
      "explanation": "There is no operational physical link. Start with the connection and both ports; the output does not identify one failed component.",
      "whyOthers": [
        "Bookmarks do not restore a physical link.",
        "DNS does not create physical connectivity.",
        "These checks address the missing link.",
        "A lease setting is not the first check for down/down."
      ],
      "hint": "Start below IP addressing.",
      "hook": "Down/down → inspect the physical path.",
      "sourceIds": [
        "S2"
      ]
    },
    {
      "id": "iface03",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Foundation",
      "prompt": "Why is this interface currently disabled?",
      "exhibit": "Practice output\nFastEthernet0/3 is administratively down, line protocol is down\nCurrent interface configuration includes: shutdown",
      "options": [
        "It was disabled by configuration",
        "The cable is proven to be broken",
        "A duplex mismatch is proven",
        "Its traffic load reached 100%"
      ],
      "correct": 0,
      "explanation": "Administratively down and the shutdown command identify an intentional configuration state. Verify that the port should be enabled before changing it.",
      "whyOthers": [
        "The displayed shutdown configuration directly explains this state.",
        "A cable fault has not been demonstrated.",
        "The peer duplex setting is absent.",
        "No traffic load is shown."
      ],
      "hint": "Read the word before \"down\".",
      "hook": "Administratively down → check shutdown.",
      "sourceIds": [
        "S1",
        "S2"
      ]
    },
    {
      "id": "iface04",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Applied",
      "prompt": "Which conclusion is justified by this single status line?",
      "exhibit": "Practice output\nGigabitEthernet0/0/1 is up, line protocol is down",
      "options": [
        "The cable is definitely unplugged",
        "Both ends definitely use different duplex settings",
        "Port security definitely caused the failure",
        "The physical link is detected, but the local line protocol is not operational"
      ],
      "correct": 3,
      "explanation": "Up/down describes two layers. It narrows the investigation, but this line alone does not identify the cause.",
      "whyOthers": [
        "A simple disconnected Ethernet cable normally produces physical down.",
        "Both endpoint duplex settings are needed to confirm a mismatch.",
        "No security violation evidence is shown.",
        "This follows the two displayed statuses without inventing a cause."
      ],
      "hint": "State is evidence; cause needs another clue.",
      "hook": "Up/down is a state, not a complete diagnosis.",
      "sourceIds": [
        "S1",
        "S2"
      ]
    },
    {
      "id": "iface05",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Foundation",
      "prompt": "A port is up/up, but a website still fails. What does the status actually establish?",
      "exhibit": "Practice output\nGigabitEthernet0/1 is up, line protocol is up",
      "options": [
        "The local link and line protocol are operational",
        "The website server is healthy",
        "All ACLs permit the traffic",
        "Every frame on this link is error-free"
      ],
      "correct": 0,
      "explanation": "Up/up confirms the local operational statuses. Counters and the end-to-end path still need checking when traffic fails.",
      "whyOthers": [
        "Both local statuses are up.",
        "This output says nothing about the website service.",
        "ACL permissions are not displayed.",
        "An up link may still have increasing errors."
      ],
      "hint": "A working local link is only one part of the path.",
      "hook": "Up/up does not prove end-to-end success.",
      "sourceIds": [
        "S2"
      ]
    },
    {
      "id": "iface06",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Foundation",
      "prompt": "These are the two ends of the same directly connected 100 Mbps copper link. Which problem is confirmed?",
      "exhibit": "Practice output from both ends\nSW1 FastEthernet0/1: up/up, Half-duplex, 100Mb/s\nSW2 FastEthernet0/1: up/up, Full-duplex, 100Mb/s",
      "options": [
        "A speed mismatch",
        "A disconnected cable",
        "A duplex mismatch",
        "An IP-address conflict"
      ],
      "correct": 2,
      "explanation": "The speeds match, but one end uses half duplex and the other uses full duplex. Those two observations confirm a duplex mismatch.",
      "whyOthers": [
        "Both ends report 100 Mb/s.",
        "Both ends report an operational link.",
        "Half on one end and full on the other is the mismatch.",
        "No IP addresses or duplicate-address evidence are shown."
      ],
      "hint": "Compare the same field on both devices.",
      "hook": "Half + full across one link = duplex mismatch.",
      "sourceIds": [
        "S3"
      ]
    },
    {
      "id": "iface07",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Applied",
      "prompt": "Is this enough to prove that the two ends have a duplex mismatch?",
      "exhibit": "Practice output from one end only\nFastEthernet0/4 is up, line protocol is up\nHalf-duplex, 100Mb/s\n50 collisions, 0 late collisions",
      "options": [
        "Yes; every half-duplex link is mismatched",
        "No; compare the peer duplex setting and current counter changes",
        "Yes; any collision proves a mismatch",
        "No; a mismatch can never occur on an up/up link"
      ],
      "correct": 1,
      "explanation": "Ordinary collisions can occur on a half-duplex link. A mismatch requires different duplex modes across the link, so check the other end.",
      "whyOthers": [
        "Both ends could intentionally use half duplex.",
        "The peer setting and current evidence are missing.",
        "Ordinary half-duplex collisions alone are not proof.",
        "A duplex mismatch can exist while the link remains up."
      ],
      "hint": "Mismatch means two settings disagree.",
      "hook": "Half duplex alone ≠ duplex mismatch.",
      "sourceIds": [
        "S3"
      ]
    },
    {
      "id": "iface08",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Applied",
      "prompt": "Late collisions are increasing on a 100 Mbps half-duplex copper port. What is the best next investigation?",
      "exhibit": "Practice measurements, one minute apart\nLate collisions: 4 → 34\nPeer duplex setting: not yet checked",
      "options": [
        "Change DNS because late means name lookup is slow",
        "Assume the entire network is busy",
        "Declare the cable disconnected without checking it",
        "Compare duplex at both ends and check the physical segment"
      ],
      "correct": 3,
      "explanation": "New late collisions are abnormal. Investigate duplex agreement and physical-segment problems; the counter does not identify one cause by itself.",
      "whyOthers": [
        "Late collisions are Ethernet events, not DNS timing.",
        "No network-wide load evidence is provided.",
        "The counter does not prove a disconnected cable.",
        "This follows the new evidence while checking plausible causes."
      ],
      "hint": "A late collision is different from an ordinary collision.",
      "hook": "Late collisions → compare ends and inspect the segment.",
      "sourceIds": [
        "S2",
        "S3"
      ]
    },
    {
      "id": "iface09",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Applied",
      "prompt": "Which observation gives the strongest evidence of an active frame-integrity problem?",
      "exhibit": "Practice measurements during a failed transfer\nFull-duplex, 100Mb/s\nCRC: 10 at 10:00; 210 at 10:01\nBoth endpoint duplex settings: full",
      "options": [
        "The interface name contains FastEthernet",
        "The link supports 100 Mb/s",
        "The CRC counter increased by 200 during the test",
        "The device has a MAC address"
      ],
      "correct": 2,
      "explanation": "New CRC errors mean damaged received frames were detected during the test. Inspect cable, connectors, ports and NICs; a specific failed part is not yet proven.",
      "whyOthers": [
        "An interface name does not demonstrate a fault.",
        "Link speed is a capacity setting.",
        "The timed increase connects the errors to the affected interval.",
        "Every Ethernet interface normally has a MAC address."
      ],
      "hint": "Use the change, not just the total.",
      "hook": "New CRC errors → investigate frame integrity.",
      "sourceIds": [
        "S4"
      ]
    },
    {
      "id": "iface10",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Applied",
      "prompt": "The collision count is 50 in both readings. What can you conclude about this one-minute interval?",
      "exhibit": "Practice measurements\n10:00 — 50 collisions\n10:01 — 50 collisions\nNo counter clear or restart occurred between readings.",
      "options": [
        "No additional collisions were counted in that interval",
        "Exactly 50 collisions occurred during that minute",
        "The link has never had any collisions",
        "The peer is definitely full duplex"
      ],
      "correct": 0,
      "explanation": "Subtract the earlier reading from the later one: 50 − 50 = 0. The existing total may describe older activity.",
      "whyOthers": [
        "The measured increase is zero.",
        "Fifty is the cumulative total, not this interval’s increase.",
        "The total records previous collisions.",
        "A collision total does not reveal the peer setting."
      ],
      "hint": "Later total minus earlier total.",
      "hook": "A total is history; a change is new activity.",
      "sourceIds": [
        "S1"
      ]
    },
    {
      "id": "iface11",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Foundation",
      "prompt": "How many new CRC errors were counted between these two readings?",
      "exhibit": "Practice measurements\n14:00 — 80 CRC\n14:01 — 125 CRC\nNo counter clear or restart occurred between readings.",
      "options": [
        "125",
        "205",
        "80",
        "45"
      ],
      "correct": 3,
      "explanation": "125 − 80 = 45 new CRC errors. Keep the time interval with the result so later samples can be compared fairly.",
      "whyOthers": [
        "125 is the later cumulative total.",
        "Adding the totals double-counts the earlier errors.",
        "80 is the earlier total.",
        "Subtracting gives the new errors in the interval."
      ],
      "hint": "Subtract the first reading.",
      "hook": "New errors = later − earlier.",
      "sourceIds": []
    },
    {
      "id": "iface12",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Foundation",
      "prompt": "The interface shows txload 1/255. Which interpretation is best?",
      "exhibit": "Practice output\nBW 100000 Kbit/sec\ntxload 1/255, rxload 1/255",
      "options": [
        "The port is transmitting at its maximum rate",
        "The displayed average transmit load is very low, roughly 0.4% of the bandwidth reference",
        "Exactly one packet is sent every 255 seconds",
        "The output proves there have been no short traffic bursts"
      ],
      "correct": 1,
      "explanation": "1 ÷ 255 × 100 is about 0.4%. This load indicator is an average based on the bandwidth reference, so it does not describe every brief burst.",
      "whyOthers": [
        "A small fraction does not indicate saturation.",
        "This is the approximate fraction shown.",
        "The fraction is not a packet timer.",
        "A low average can hide brief peaks."
      ],
      "hint": "Turn the fraction into a percentage.",
      "hook": "1/255 = light average load.",
      "sourceIds": [
        "S1",
        "S8"
      ]
    },
    {
      "id": "iface13",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Foundation",
      "prompt": "A question offers \"high throughput\" as the cause solely because the output says 1000Mbps. Is that supported?",
      "exhibit": "Practice output\nFull-duplex, 1000Mbps\ntxload 1/255, rxload 1/255",
      "options": [
        "Yes; a Gigabit port is always saturated",
        "Yes; 1000Mbps is the measured traffic rate",
        "No; full duplex means traffic is impossible",
        "No; 1000Mbps is link speed, while the load values indicate light average use"
      ],
      "correct": 3,
      "explanation": "Link speed describes capacity. Read traffic rates or load indicators to judge usage; the displayed averages do not support sustained heavy traffic.",
      "whyOthers": [
        "Capacity and utilization are different.",
        "The speed line is not a measured traffic-rate counter.",
        "Full duplex permits simultaneous sending and receiving.",
        "This separates capacity from current measured use."
      ],
      "hint": "A road’s speed limit is not its traffic volume.",
      "hook": "Speed = capacity. Load = use.",
      "sourceIds": [
        "S1"
      ]
    },
    {
      "id": "iface14",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Applied",
      "prompt": "Which cause has direct supporting evidence in this switch output?",
      "exhibit": "Practice output\nFa0/8 status: err-disabled\nLog: psecure-violation error detected on Fa0/8, putting Fa0/8 in err-disable state",
      "options": [
        "A disconnected cable",
        "A port-security violation",
        "A DNS timeout",
        "A duplex mismatch"
      ],
      "correct": 1,
      "explanation": "The log names the port-security violation as the reason for this err-disabled event. Review the security configuration and the attached device before recovery.",
      "whyOthers": [
        "The recorded reason is a security violation.",
        "The event explicitly identifies this cause.",
        "No DNS failure is reported.",
        "No mismatch is reported."
      ],
      "hint": "Read the reason in the log.",
      "hook": "Err-disabled needs its reason; here it is psecure-violation.",
      "sourceIds": [
        "S2"
      ]
    },
    {
      "id": "iface15",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Foundation",
      "prompt": "Which command best shows the detailed operational status and error counters of FastEthernet0/1?",
      "exhibit": "Practice task\nUse a supported Cisco IOS device in privileged EXEC mode.\nInspect FastEthernet0/1 without changing its configuration.",
      "options": [
        "show interfaces FastEthernet0/1",
        "show ip route",
        "show vlan brief",
        "show running-config | include hostname"
      ],
      "correct": 0,
      "explanation": "show interfaces FastEthernet0/1 displays the interface status, speed/duplex information and counters on supported IOS platforms.",
      "whyOthers": [
        "This targets the requested interface and its operational details.",
        "A route table does not provide these error counters.",
        "The VLAN summary is not a detailed interface-counter report.",
        "The hostname is unrelated to interface errors."
      ],
      "hint": "The command name matches what you want to inspect.",
      "hook": "show interfaces → status and counters.",
      "sourceIds": [
        "S1"
      ]
    },
    {
      "id": "iface16",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Foundation",
      "prompt": "You already know the operational duplex. Which command checks the configuration applied to this interface?",
      "exhibit": "Practice task\nCisco IOS supports the interface form of show running-config.\nTarget interface: FastEthernet0/1\nCheck for shutdown or explicit speed/duplex settings.",
      "options": [
        "show arp",
        "show clock",
        "show running-config interface FastEthernet0/1",
        "show ip route"
      ],
      "correct": 2,
      "explanation": "Read the interface configuration, then compare it with the operational output. Defaults may be omitted from the running configuration.",
      "whyOthers": [
        "ARP maps addresses and does not show the interface’s configuration block.",
        "The clock does not list port settings.",
        "This is the interface configuration block.",
        "Routes do not show shutdown or duplex configuration."
      ],
      "hint": "Configured settings and operational results are separate checks.",
      "hook": "show running-config interface → configured settings.",
      "sourceIds": [
        "S2",
        "S3"
      ]
    },
    {
      "id": "iface17",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Foundation",
      "prompt": "Which read-only command helps you look for recent link changes or recorded port-disable reasons?",
      "exhibit": "Practice task\nThe port failed at about 09:15.\nLook for available device log messages around that time.",
      "options": [
        "clear counters",
        "show logging",
        "reload",
        "shutdown"
      ],
      "correct": 1,
      "explanation": "show logging displays available logging information. Correlate timestamps and interface names; useful messages depend on logging settings and retention.",
      "whyOthers": [
        "This resets counters rather than reading the event history.",
        "This reads the available logs.",
        "A reload disrupts the device and is not a log-reading command.",
        "Shutdown changes interface state."
      ],
      "hint": "You want an event record, not a configuration change.",
      "hook": "Logs connect a symptom to a time and reason.",
      "sourceIds": [
        "S2"
      ]
    },
    {
      "id": "iface18",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Foundation",
      "prompt": "On a Cisco IOS switch that supports it, which command gives a compact summary of port status, VLAN, duplex and speed?",
      "exhibit": "Practice task\nCompare several switch ports before opening one detailed interface report.",
      "options": [
        "show ip route",
        "show cdp neighbors detail",
        "show clock",
        "show interfaces status"
      ],
      "correct": 3,
      "explanation": "show interfaces status is a switch-port summary on supported platforms. Use show interfaces for detailed counters.",
      "whyOthers": [
        "The routing table is not a port-status summary.",
        "Neighbor details do not replace the local summary.",
        "The clock does not show port states.",
        "This provides the requested compact port view."
      ],
      "hint": "The summary command includes \"status\".",
      "hook": "Summary: show interfaces status.",
      "sourceIds": [
        "S2"
      ]
    },
    {
      "id": "iface19",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Applied",
      "prompt": "You confirmed half/full mismatch on a 100 Mbps copper link. Both endpoints support auto-negotiation. What is the best coordinated next step?",
      "exhibit": "Practice facts\nBoth devices support auto-negotiation at the required speed.\nThe site permits using auto-negotiation on both ends.\nA maintenance window is available.",
      "options": [
        "Force full duplex on one end and leave the other unchanged",
        "Increase the bandwidth reference to repair the link",
        "Set compatible auto-negotiation on both ends, then verify their operational results and new error counts",
        "Disable error logging and assume the link is fixed"
      ],
      "correct": 2,
      "explanation": "Use an agreed configuration on both endpoints and verify the result. Changing only one side can leave a mismatch or create a new one.",
      "whyOthers": [
        "A one-sided change without checking the peer can retain the problem.",
        "The bandwidth reference does not fix Ethernet duplex.",
        "The coordinated change is followed by evidence of correct operation.",
        "Hiding messages does not repair the link."
      ],
      "hint": "Treat the link as a pair.",
      "hook": "Configure both ends; verify both ends.",
      "sourceIds": [
        "S3"
      ]
    },
    {
      "id": "iface20",
      "topic": "CCNA",
      "focus": "interface",
      "level": "Applied",
      "prompt": "A practice answer key labels this a disconnected cable. What is the most careful interpretation of the evidence?",
      "exhibit": "Study excerpt to evaluate\nGigabitEthernet0/0/1 is up, line protocol is down\nHalf Duplex, 1000Mbps, media type is LX\ntxload 1/255, rxload 1/255\n50 collisions, 0 late collision, 0 CRC\nThe peer output and counter history are not provided.",
      "options": [
        "The key is questionable: physical up conflicts with a simple disconnect; check both ends before confirming a duplex mismatch",
        "Cable disconnect is proven because the line protocol is down",
        "Duplex mismatch is proven because every collision means mismatched settings",
        "High throughput is proven because the link speed is 1000Mbps"
      ],
      "correct": 0,
      "explanation": "The output supports an operational problem, but not one confirmed cause. Half duplex and collisions make a duplex comparison useful; the missing peer output prevents a confirmed mismatch.",
      "whyOthers": [
        "This distinguishes displayed evidence from an unconfirmed diagnosis.",
        "Line-protocol down is different from physical down.",
        "Ordinary collisions can occur with correctly matched half-duplex operation.",
        "The displayed average load is light; speed describes capacity."
      ],
      "hint": "An answer key can be wrong. Ask what each line actually proves.",
      "hook": "Read the evidence before memorizing the answer letter.",
      "sourceIds": [
        "S1",
        "S2",
        "S3"
      ]
    }
  ],
  "screenshots": [
    {
      "id": "fiber-quality",
      "title": "Fiber link: quality fell while traffic stayed light",
      "clues": [
        "Both ends are up/up at 10,000 Mbps with SFP-LR; the scenario states single-mode fiber.",
        "Site A reliability is 166/255; Site B is 255/255. Both show txload/rxload 1/255.",
        "Site A input is 264,797,000 bits/sec and output is 122,464,000 bits/sec: about 2.65% and 1.22% of 10 Gbps."
      ],
      "conclusion": "The best listed answer is A: investigate interface errors. Lower reliability is the main clue; the exhibit does not show sustained high utilization.",
      "caveat": "The claim that errors are increasing needs two timed samples. The exact faulty part is not established. The load fraction and rates are not perfectly consistent; both still suggest light average utilization. Brief bursts remain possible.",
      "hook": "Quality down + light load → check errors.",
      "sourceIds": [
        "S1",
        "S2",
        "S5"
      ]
    },
    {
      "id": "crc-not-broadcast",
      "title": "Copper link: CRC errors are not broadcasts",
      "clues": [
        "3,612,699 input errors and 3,612,699 CRC errors are shown.",
        "Only 67 broadcasts are shown. A separate multicast total must not be read as the broadcast count.",
        "Counters were never cleared; current traffic is low. The output shows zero late collisions, one interface reset and five lost-carrier events."
      ],
      "conclusion": "The green A answer appears incorrect. B, a cable/physical connection problem, is the best offered choice because the evidence points to damaged frames.",
      "caveat": "A specific bad cable is not proven, and the large error total may be historical. Compare current increments and check both ends before declaring the fault active. Recent reliability of 255/255 does not erase old counters.",
      "hook": "CRC = damaged frames. Broadcast = many listeners.",
      "sourceIds": [
        "S1",
        "S2",
        "S4"
      ]
    },
    {
      "id": "fcs-low-latency",
      "title": "Low latency, unreliable transfers: read the FCS counter",
      "clues": [
        "Connections to the directly connected server show little delay, but transfers are slow or unreliable.",
        "The show interfaces counters errors display contains a high FCS-Err count.",
        "The question provides no cable-length measurement or confirmed speed/duplex comparison."
      ],
      "conclusion": "B, a physical cable fault, is the best offered explanation. FCS errors make the physical connection the strongest lead; low latency does not prove reliable transfers.",
      "caveat": "The exact failed component is not proven. A cable, connector, port, NIC or relevant duplex configuration can require investigation. A high historical total alone does not prove an active problem; compare timed readings. Low latency neither rules out excessive cable length nor confirms correct peer settings.",
      "hook": "Count → check connection → retest.",
      "hookKo": "증가량 확인 → 연결 점검 → 재시험",
      "sourceIds": [
        "S2",
        "S4",
        "S7"
      ]
    },
    {
      "id": "queue-waiting-line",
      "title": "Queueing: packets are waiting to leave",
      "clues": [
        "The link is up/up at 100 Mb/s and full duplex.",
        "Input queue 175/300/0/0 means size/max/drops/flushes. Output queue 50/300 means 50 waiting, maximum 300.",
        "Total output drops are 100. CRC, input errors, collisions and late collisions are zero; the 30-second rates show zero."
      ],
      "conclusion": "B, queueing, is the best offered answer. Packets waiting in a queue can experience delay.",
      "caveat": "The output queue is not full now: 50 is less than 300. The 100 drops are cumulative. Zero error counters do not prove all hardware is healthy, and the output does not prove a duplex mismatch. Compare timed readings; low averages do not rule out earlier drops or brief bursts.",
      "hook": "Queue = waiting line. Waiting adds delay.",
      "hookKo": "큐는 대기 줄, 기다리면 지연",
      "sourceIds": [
        "S2",
        "S8"
      ]
    },
    {
      "id": "up-down-questionable-key",
      "title": "Up/down: question the cable-disconnect answer key",
      "clues": [
        "GigabitEthernet0/0/1 is up, line protocol is down: the local physical link is detected, but the line protocol is not operational.",
        "The excerpt reports half duplex and 50 collisions. The peer duplex setting and the time span of these counters are missing.",
        "txload and rxload are 1/255. CRC and late-collision counters are zero in the displayed excerpt."
      ],
      "conclusion": "The highlighted cable-disconnect answer is questionable. A simple disconnected Ethernet cable normally shows physical down. Compare the duplex settings at both ends; this excerpt does not confirm a mismatch.",
      "caveat": "Do not replace one unsupported certainty with another. Ordinary half-duplex collisions alone do not prove a mismatch, and the totals may be historical. Collect fresh output and logs from both endpoints. Verify the reported speed, duplex and medium against the actual platform.",
      "hook": "Status → duplex/speed → errors → load. Compare both ends.",
      "sourceIds": [
        "S1",
        "S2",
        "S3"
      ]
    }
  ],
  "quickNote": {
    "title": "Queueing: remember a waiting line",
    "rows": [
      {
        "clue": "Output queue 50/300",
        "meaning": "50 packets waiting to leave; maximum 300. Not full now."
      },
      {
        "clue": "Total output drops 100",
        "meaning": "100 accumulated drops, not 100 waiting now."
      },
      {
        "clue": "Input queue 175/300/0/0",
        "meaning": "175 waiting in the input queue / 300 maximum / 0 drops / 0 flushes."
      },
      {
        "clue": "FIFO",
        "meaning": "First In, First Out: first arrival goes first."
      },
      {
        "clue": "Queueing vs CRC",
        "meaning": "Queueing adds waiting time. CRC indicates damaged frames."
      },
      {
        "clue": "Low average rate",
        "meaning": "Earlier drops or short bursts are still possible."
      }
    ],
    "hook": "Now / maximum. Drops are separate.",
    "hookKo": "현재 / 최대, 드롭은 별도",
    "check": "Read show interfaces FastEthernet0/0 twice during the problem. Compare the queue size and the increase in total output drops.",
    "sourceIds": [
      "S2",
      "S8"
    ],
    "answer": "B — queueing. Packets are waiting to be sent."
  }
};

