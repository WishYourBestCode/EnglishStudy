window.IT_SUPPORT_DATA = {
  "updated": "2026-12-04",
  "topIds": [
    "hostname",
    "whoami",
    "ps-serial",
    "ps-model",
    "run-winver",
    "run-devmgmt",
    "ipconfig-all",
    "ping",
    "dns-lookup",
    "ps-port",
    "device-join",
    "domain-controller",
    "user-policy",
    "mapped-drives",
    "ps-service",
    "ps-printers",
    "ps-printerports",
    "run-taskmgr",
    "run-reliability",
    "ps-event-errors"
  ],
  "categories": [
    "System",
    "Network",
    "DNS",
    "Identity",
    "Policy",
    "Files",
    "Services",
    "Printers",
    "Logs",
    "Repair",
    "Time",
    "PowerShell"
  ],
  "commands": [
    {
      "id": "run-winver",
      "title": "Check the Windows version",
      "command": "winver",
      "category": "System",
      "purpose": "Opens the Windows version and OS build dialog.",
      "when": "Confirm the version before investigating a Windows-specific issue.",
      "interpret": "Record both the version and the OS build in the ticket.",
      "source": "https://learn.microsoft.com/en-us/windows/client-management/client-tools/windows-version-search",
      "admin": "Standard",
      "note": "",
      "prerequisite": "",
      "top": true,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "run-msinfo32",
      "title": "Open System Information",
      "command": "msinfo32",
      "category": "System",
      "purpose": "Shows hardware, BIOS and operating-system details.",
      "when": "Collect a fuller picture of an unfamiliar PC.",
      "interpret": "Start with System Summary; compare the reported manufacturer and model.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/msinfo32",
      "admin": "Standard",
      "note": "Reports can contain identifying details. Review them before sharing externally.",
      "prerequisite": "",
      "top": false,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "run-taskmgr",
      "title": "Open Task Manager",
      "command": "taskmgr",
      "category": "System",
      "purpose": "View running apps and resource use.",
      "when": "Start here when a PC is slow or an app stops responding.",
      "interpret": "Compare CPU, memory and disk activity while the problem happens.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/server-core/server-core-administer#services-processes-and-performance-commands",
      "admin": "Standard",
      "note": "Ctrl+Shift+Esc also opens Task Manager. Ending an app can lose unsaved work.",
      "prerequisite": "",
      "top": true,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "run-devmgmt",
      "title": "Open Device Manager",
      "command": "devmgmt.msc",
      "category": "System",
      "purpose": "Inspect device status and driver details.",
      "when": "Investigate a camera, dock, display, network adapter or USB device.",
      "interpret": "Read the device status/error code and driver version before changing anything.",
      "source": "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/usbview",
      "admin": "Depends",
      "note": "Viewing is different from changing a driver. Driver changes may require administrator rights or a restart.",
      "prerequisite": "",
      "top": true,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "run-appwiz",
      "title": "Open Programs and Features",
      "command": "appwiz.cpl",
      "category": "System",
      "purpose": "Lists traditional installed desktop programs.",
      "when": "Find the installed edition or version before an app repair.",
      "interpret": "This list is not a complete inventory of every Store or per-user app.",
      "source": "https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-R2-and-2012/hh831491(v=ws.11)",
      "admin": "Depends",
      "note": "Uninstalling or repairing an app is a separate change; check its impact first.",
      "prerequisite": "",
      "top": false,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "run-sysdm",
      "title": "Open System Properties",
      "command": "sysdm.cpl",
      "category": "System",
      "purpose": "Opens computer-name and advanced system settings.",
      "when": "Inspect the computer name or domain/workgroup settings.",
      "interpret": "Read current values before planning a membership change.",
      "source": "https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-R2-and-2012/hh831491(v=ws.11)",
      "admin": "Depends",
      "note": "Renaming a PC or changing AD membership is an administrative change and can require a restart.",
      "prerequisite": "",
      "top": false,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "run-resources",
      "title": "Open Resource Monitor",
      "command": "perfmon /res",
      "category": "System",
      "purpose": "Opens resource activity views.",
      "when": "Investigate disk, CPU, memory or network activity in more detail.",
      "interpret": "Look for the process active during the reported slowdown.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/perfmon",
      "admin": "Depends",
      "note": "Elevation can expose more system/process information.",
      "prerequisite": "",
      "top": false,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "run-display",
      "title": "Open display settings",
      "command": "ms-settings:display",
      "category": "System",
      "purpose": "Opens Display settings.",
      "when": "Check resolution or monitor arrangement.",
      "interpret": "Choose the affected monitor.",
      "source": "https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings",
      "admin": "Standard",
      "note": "",
      "prerequisite": "",
      "top": false,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "run-camera",
      "title": "Open camera permissions",
      "command": "ms-settings:privacy-webcam",
      "category": "System",
      "purpose": "Opens camera privacy settings.",
      "when": "Check an app camera-access issue.",
      "interpret": "Review permitted access.",
      "source": "https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings",
      "admin": "Standard",
      "note": "Organization policy may control these options.",
      "prerequisite": "",
      "top": false,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "run-compmgmt",
      "title": "Open Computer Management",
      "command": "compmgmt.msc",
      "category": "System",
      "purpose": "Opens a console containing common computer administration tools.",
      "when": "Inspect services, devices, shared folders or disks from one console.",
      "interpret": "Select the relevant tool and review its current state before making a change.",
      "source": "https://support.microsoft.com/en-us/windows/experience/system-configuration-tools-in-windows",
      "admin": "Depends",
      "note": "Opening the console does not change configuration. Actions inside its tools can affect accounts, services and data.",
      "prerequisite": "Available tools vary by Windows edition and installed components; administrative operations require suitable permissions.",
      "top": false,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "cmd-find-executable",
      "title": "Locate an executable",
      "purpose": "Search the current folder and PATH for matching executable files.",
      "category": "System",
      "shell": "CMD",
      "command": "where.exe notepad.exe",
      "when": "Check which executable copies are discoverable or investigate command-not-found errors.",
      "interpret": "Inspect every returned path; no match means this search found none, not that the app is uninstalled.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "Use where.exe in PowerShell too; plain where is an alias for Where-Object.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/where",
      "top": false
    },
    {
      "id": "cmd-find-process",
      "title": "Find a process and PID",
      "purpose": "List running processes whose image name is notepad.exe.",
      "category": "System",
      "shell": "CMD",
      "command": "tasklist /FI \"IMAGENAME eq notepad.exe\"",
      "when": "Identify the relevant process before taking action.",
      "interpret": "Read the PID and session; multiple matches can belong to different instances.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "A PID can change or be reused. Recheck it immediately before ending a process.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tasklist",
      "top": false
    },
    {
      "id": "cmd-end-process",
      "title": "Request that one process ends",
      "purpose": "Target one verified process by its process ID.",
      "category": "System",
      "shell": "CMD",
      "command": "taskkill /PID 1234",
      "when": "An approved application needs to close and normal closing has failed.",
      "interpret": "Read the result and verify whether the intended process exited.",
      "admin": "Depends",
      "impact": "Disruptive",
      "prerequisite": "1234 is a placeholder. Verify the real PID and owner; other users' processes may require elevation.",
      "note": "Save work first: ending a process can lose unsaved data. This example omits /F; do not add force or target system processes casually.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/taskkill",
      "top": false
    },
    {
      "id": "cmd-restart-now",
      "title": "Restart the local computer",
      "purpose": "Begin a restart without a countdown or explicit force option.",
      "category": "System",
      "shell": "CMD",
      "command": "shutdown /r /t 0",
      "when": "An agreed troubleshooting step requires a restart.",
      "interpret": "The computer restarts and the remote support connection drops.",
      "admin": "Depends",
      "impact": "Disruptive",
      "prerequisite": "Save work, close apps, coordinate other sessions and confirm reconnect access; shutdown rights are required.",
      "note": "No /f is included. /t 0 provides no cancellation window; changing the timeout to a positive value implicitly enables /f.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/shutdown",
      "top": false
    },
    {
      "id": "cmd-cancel-shutdown",
      "title": "Cancel a pending shutdown timer",
      "purpose": "Abort a shutdown or restart that is still waiting in its timeout period.",
      "category": "System",
      "shell": "CMD",
      "command": "shutdown /a",
      "when": "A timed shutdown was scheduled and should be cancelled before its countdown ends.",
      "interpret": "Check for success or an error reporting that no shutdown is pending.",
      "admin": "Depends",
      "impact": "Changes settings",
      "prerequisite": "A pending shutdown timeout and sufficient local rights.",
      "note": "Run separately during the countdown. This cannot reliably stop a restart already underway or cancel every update/restart mechanism.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/shutdown",
      "top": false
    },
    {
      "id": "ps-serial",
      "title": "Read the device serial number",
      "purpose": "A warranty request, asset record, or remote support ticket needs the serial number.",
      "category": "System",
      "shell": "PowerShell",
      "command": "(Get-CimInstance Win32_BIOS).SerialNumber",
      "when": "A warranty request, asset record, or remote support ticket needs the serial number.",
      "interpret": "Returns the serial string reported by the manufacturer.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PowerShell 5.1 on Windows 11.",
      "note": "A blank or generic value can mean the firmware has not supplied a useful serial number. Prefer this to WMIC.",
      "source": "https://learn.microsoft.com/en-us/windows/win32/cimwin32prov/win32-bios",
      "top": true
    },
    {
      "id": "ps-model",
      "title": "Check manufacturer and model",
      "purpose": "Identify the correct driver, support article, or domain membership.",
      "category": "System",
      "shell": "PowerShell",
      "command": "Get-CimInstance Win32_ComputerSystem | Select-Object Manufacturer, Model, Name, Domain, PartOfDomain",
      "when": "Identify the correct driver, support article, or domain membership.",
      "interpret": "Model identifies the hardware; PartOfDomain indicates AD DS membership.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PowerShell 5.1 on Windows 11.",
      "note": "Domain can show a workgroup name. These properties do not establish Microsoft Entra join status; use dsregcmd /status for that.",
      "source": "https://learn.microsoft.com/en-us/windows/win32/cimwin32prov/win32-computersystem",
      "top": true
    },
    {
      "id": "ps-cpu",
      "title": "Identify the processor",
      "purpose": "Document specifications or check a software requirement.",
      "category": "System",
      "shell": "PowerShell",
      "command": "Get-CimInstance Win32_Processor | Select-Object Name, NumberOfCores, NumberOfLogicalProcessors",
      "when": "Document specifications or check a software requirement.",
      "interpret": "Name gives the CPU model; cores and logical processors describe the CPU resources.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PowerShell 5.1 on Windows 11.",
      "note": "Use the model with the manufacturer's specification page; this output alone does not tell you the PC's purchase date.",
      "source": "https://learn.microsoft.com/en-us/windows/win32/cimwin32prov/win32-processor",
      "top": false
    },
    {
      "id": "ps-memory",
      "title": "Inspect installed RAM modules",
      "purpose": "Investigate low memory or prepare a compatible RAM replacement.",
      "category": "System",
      "shell": "PowerShell",
      "command": "Get-CimInstance Win32_PhysicalMemory | Select-Object DeviceLocator, Manufacturer, PartNumber, @{Name='GB';Expression={[math]::Round($_.Capacity / 1GB, 1)}}, ConfiguredClockSpeed",
      "when": "Investigate low memory or prepare a compatible RAM replacement.",
      "interpret": "Each row is a memory device reported by firmware; GB converts capacity from bytes.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PowerShell 5.1 on Windows 11.",
      "note": "Firmware may omit part numbers or slot information. Confirm hardware serviceability before ordering.",
      "source": "https://learn.microsoft.com/en-us/windows/win32/cimwin32prov/win32-physicalmemory",
      "top": false
    },
    {
      "id": "ps-os",
      "title": "Read OS build and last boot time",
      "purpose": "Record the Windows version and determine whether the system actually restarted.",
      "category": "System",
      "shell": "PowerShell",
      "command": "Get-CimInstance Win32_OperatingSystem | Select-Object Caption, Version, BuildNumber, LastBootUpTime",
      "when": "Record the Windows version and determine whether the system actually restarted.",
      "interpret": "LastBootUpTime is the current Windows kernel's start time.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PowerShell 5.1 on Windows 11.",
      "note": "Fast Startup can preserve the kernel across shutdown and power-on. A Restart creates a fresh boot.",
      "source": "https://learn.microsoft.com/en-us/windows/win32/cimwin32prov/win32-operatingsystem",
      "top": false
    },
    {
      "id": "ps-volume",
      "title": "Check disk space",
      "purpose": "A device is slow, an update fails, or an application cannot save files.",
      "category": "System",
      "shell": "PowerShell",
      "command": "Get-Volume | Where-Object DriveLetter | Select-Object DriveLetter, FileSystemLabel, HealthStatus, @{Name='FreeGB';Expression={[math]::Round($_.SizeRemaining / 1GB, 1)}}, @{Name='SizeGB';Expression={[math]::Round($_.Size / 1GB, 1)}}",
      "when": "A device is slow, an update fails, or an application cannot save files.",
      "interpret": "Compare FreeGB with SizeGB for each mounted volume.",
      "admin": "Depends",
      "impact": "Read only",
      "prerequisite": "Windows Storage module; provider or endpoint policy may require elevation.",
      "note": "HealthStatus is a storage status indicator; a healthy value does not rule out every hardware fault.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/storage/get-volume?view=windowsserver2025-ps",
      "top": false
    },
    {
      "id": "ps-hotfix",
      "title": "List reported Windows hotfixes",
      "purpose": "Check whether a particular Windows servicing update is reported.",
      "category": "System",
      "shell": "PowerShell",
      "command": "Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 10 HotFixID, Description, InstalledOn",
      "when": "Check whether a particular Windows servicing update is reported.",
      "interpret": "Returns updates exposed by Win32_QuickFixEngineering.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PowerShell 5.1 on Windows 11.",
      "note": "This is not a complete update, driver, Microsoft Store, or application inventory. Cross-check Windows Update history when an update is absent.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-hotfix?view=powershell-5.1",
      "top": false
    },
    {
      "id": "ps-bitlocker",
      "title": "Check BitLocker protection status",
      "purpose": "Verify drive encryption status before maintenance or escalation.",
      "category": "System",
      "shell": "PowerShell",
      "command": "Get-BitLockerVolume -MountPoint 'C:' | Select-Object MountPoint, VolumeStatus, ProtectionStatus, EncryptionPercentage",
      "when": "Verify drive encryption status before maintenance or escalation.",
      "interpret": "VolumeStatus describes encryption; ProtectionStatus shows whether protection is active.",
      "admin": "Administrator",
      "impact": "Read only",
      "prerequisite": "Windows BitLocker module and a supported edition/configuration; run elevated.",
      "note": "A fully encrypted volume can have protection suspended. This selected output does not display recovery passwords.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/bitlocker/get-bitlockervolume?view=windowsserver2025-ps",
      "top": false
    },
    {
      "id": "run-ncpa",
      "title": "Open network adapters",
      "command": "ncpa.cpl",
      "category": "Network",
      "purpose": "Opens Network Connections.",
      "when": "Inspect the active Ethernet, Wi-Fi or VPN adapter.",
      "interpret": "Check the adapter status and configured IP/DNS details.",
      "source": "https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/disconnect-incoming-vpn-connection",
      "admin": "Depends",
      "note": "Disabling or changing the active adapter can disconnect your remote support session.",
      "prerequisite": "",
      "top": false,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "run-rdp",
      "title": "Open Remote Desktop Connection",
      "command": "mstsc",
      "category": "Network",
      "purpose": "Opens the Remote Desktop client.",
      "when": "Connect to a computer you are authorized to support.",
      "interpret": "Enter its approved host name; verify you selected the correct target.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/mstsc",
      "admin": "Standard",
      "note": "Opening the client does not enable Remote Desktop on the target.",
      "prerequisite": "The target must support and allow RDP, be reachable, and grant your account access.",
      "top": false,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "ipconfig-all",
      "title": "View complete IP configuration",
      "purpose": "See addresses, gateway, DNS servers and DHCP details.",
      "category": "Network",
      "shell": "CMD",
      "command": "ipconfig /all",
      "when": "Start here for connectivity problems.",
      "interpret": "Check the active adapter, subnet, gateway and DNS.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "PowerShell alternative: Get-NetIPConfiguration.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig",
      "top": true
    },
    {
      "id": "ping",
      "title": "Test basic reachability",
      "purpose": "Send four ICMP echo requests.",
      "category": "Network",
      "shell": "CMD",
      "command": "ping -n 4 192.0.2.1",
      "when": "Test the actual gateway or a known host.",
      "interpret": "Replies show ICMP reachability; failure can mean ICMP is filtered, not that the service is down.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "Replace 192.0.2.1 with the real gateway. For an application, also test its TCP port using Test-NetConnection.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ping",
      "top": true
    },
    {
      "id": "tracert",
      "title": "Trace the network path",
      "purpose": "Show responding routers toward a destination.",
      "category": "Network",
      "shell": "CMD",
      "command": "tracert -d 192.0.2.10",
      "when": "Investigate where routed connectivity may be failing.",
      "interpret": "Asterisks mean no reply to that probe. A router can still forward traffic without replying.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "Replace the documentation IP. -d skips reverse-DNS lookups. Traceroute alone does not prove which router is faulty.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tracert",
      "top": false
    },
    {
      "id": "netstat-ano",
      "title": "List ports and process IDs",
      "purpose": "Show local connections, listeners and owning process IDs.",
      "category": "Network",
      "shell": "CMD",
      "command": "netstat -ano",
      "when": "Find which process owns a port or whether an application is listening.",
      "interpret": "LISTENING is a local listener; ESTABLISHED is an existing TCP connection. Match the PID in Task Manager.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "PowerShell: Get-NetTCPConnection. A local listener does not prove remote clients can reach it.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netstat",
      "top": false
    },
    {
      "id": "route-print",
      "title": "Inspect routing",
      "purpose": "Display IPv4/IPv6 routes and interface indexes.",
      "category": "Network",
      "shell": "CMD",
      "command": "route print",
      "when": "Check VPN routing or the selected default gateway.",
      "interpret": "Find the route matching the destination; a more specific prefix normally beats a less specific route.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "This command only displays routes. Do not add or delete routes without understanding the affected traffic.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/route_ws2008",
      "top": false
    },
    {
      "id": "arp-cache",
      "title": "Inspect the IPv4 neighbour cache",
      "purpose": "Show learned IP-to-MAC mappings.",
      "category": "Network",
      "shell": "CMD",
      "command": "arp -a",
      "when": "Check an on-link neighbour or gateway after contacting it.",
      "interpret": "Entries are per interface. For an off-subnet destination, ARP normally learns the next-hop gateway IP/MAC, not the remote host MAC.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "This is a cache, not a complete device inventory. PowerShell: Get-NetNeighbor.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/arp",
      "top": false
    },
    {
      "id": "wifi-interface",
      "title": "Inspect the Wi-Fi connection",
      "purpose": "Show wireless interface and connection details.",
      "category": "Network",
      "shell": "CMD",
      "command": "netsh wlan show interfaces",
      "when": "Investigate wireless disconnects, signal or wrong SSID.",
      "interpret": "Check connection state, SSID, channel and signal where reported. Link rate is not an internet speed test.",
      "admin": "Depends",
      "impact": "Read only",
      "prerequisite": "A wireless adapter and WLAN AutoConfig; some Windows builds/policies restrict location-related details.",
      "note": "If access is denied, follow the device privacy/policy settings; do not disable organizational protections.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netsh-wlan",
      "top": false
    },
    {
      "id": "winhttp-proxy",
      "title": "Inspect the WinHTTP proxy",
      "purpose": "Display the WinHTTP proxy configuration.",
      "category": "Network",
      "shell": "CMD",
      "command": "netsh winhttp show proxy",
      "when": "An application or Windows service cannot connect while a browser works.",
      "interpret": "Compare the configured proxy and bypass list with the approved network setup.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "WinHTTP settings are not a complete view of every browser or user proxy configuration.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netsh-winhttp",
      "top": false
    },
    {
      "id": "dhcp-renew",
      "title": "Renew one DHCP adapter",
      "purpose": "Request a renewed DHCP configuration for the named adapter.",
      "category": "Network",
      "shell": "CMD",
      "command": "ipconfig /renew \"Ethernet\"",
      "when": "Refresh a DHCP lease.",
      "interpret": "Recheck the IP configuration afterward.",
      "admin": "Administrator",
      "impact": "Disruptive",
      "prerequisite": "DHCP-enabled adapter named Ethernet; substitute its actual name.",
      "note": "May interrupt remote connectivity. Avoid /release during unattended remote support.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig",
      "top": false
    },
    {
      "id": "ps-ipconfig",
      "title": "Inspect network configuration",
      "purpose": "Identify the active interface, IP address, gateway, and DNS servers.",
      "category": "Network",
      "shell": "PowerShell",
      "command": "Get-NetIPConfiguration -All",
      "when": "Identify the active interface, IP address, gateway, and DNS servers.",
      "interpret": "-All includes virtual and disconnected interfaces, useful when a VPN is involved.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PowerShell 5.1 on Windows 11.",
      "note": "Compare the interface and gateway with the expected network. Merely having an IP address does not prove connectivity.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-netipconfiguration?view=windowsserver2025-ps",
      "top": false
    },
    {
      "id": "ps-port",
      "title": "Test a TCP service port",
      "purpose": "Check network reachability to an SMB file server.",
      "category": "Network",
      "shell": "PowerShell",
      "command": "Test-NetConnection -ComputerName files01.ad.example.com -Port 445",
      "when": "Check network reachability to an SMB file server.",
      "interpret": "TcpTestSucceeded: True means a TCP connection to port 445 succeeded.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Replace the fictional hostname. Use the relevant TCP port, such as 443 for HTTPS or 3389 for RDP.",
      "note": "It does not prove the share exists, credentials work, or permissions are correct. This command tests TCP, not UDP.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection?view=windowsserver2025-ps",
      "top": true
    },
    {
      "id": "ps-adapters",
      "title": "Check network adapter status",
      "purpose": "An Ethernet, Wi-Fi, or VPN adapter is not behaving as expected.",
      "category": "Network",
      "shell": "PowerShell",
      "command": "Get-NetAdapter | Select-Object Name, InterfaceDescription, Status, LinkSpeed, MacAddress",
      "when": "An Ethernet, Wi-Fi, or VPN adapter is not behaving as expected.",
      "interpret": "Status shows the reported link state and LinkSpeed shows the negotiated connection rate.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PowerShell 5.1 on Windows 11.",
      "note": "LinkSpeed is not an internet speed test. -IncludeHidden can reveal additional adapters.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/netadapter/get-netadapter?view=windowsserver2025-ps",
      "top": false
    },
    {
      "id": "ps-listeners",
      "title": "Find listening TCP ports and owners",
      "purpose": "Determine whether a local service is listening on its expected port.",
      "category": "Network",
      "shell": "PowerShell",
      "command": "Get-NetTCPConnection -State Listen | Select-Object LocalAddress, LocalPort, OwningProcess",
      "when": "Determine whether a local service is listening on its expected port.",
      "interpret": "OwningProcess is the PID; inspect it with Get-Process -Id followed by that number.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PowerShell 5.1 on Windows 11.",
      "note": "A listener does not establish firewall reachability or application health.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-nettcpconnection?view=windowsserver2025-ps",
      "top": false
    },
    {
      "id": "dns-lookup",
      "title": "Look up a DNS name",
      "purpose": "Query the configured DNS server.",
      "category": "DNS",
      "shell": "CMD",
      "command": "nslookup files01.ad.example.com",
      "when": "A server works by IP but fails by name, or you suspect a wrong DNS record.",
      "interpret": "Check both the responding DNS server and returned address. NXDOMAIN means that server reports the name does not exist.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "Replace the fictional name. A successful DNS lookup does not prove the application is reachable.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/nslookup",
      "top": true
    },
    {
      "id": "dns-specific-server",
      "title": "Compare a specific DNS server",
      "purpose": "Send the lookup to a chosen DNS server.",
      "category": "DNS",
      "shell": "CMD",
      "command": "nslookup files01.ad.example.com 192.0.2.53",
      "when": "Compare DNS answers or test an approved internal DNS server directly.",
      "interpret": "Different answers can point to split DNS, stale records or different server configurations.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Replace both the fictional hostname and documentation DNS-server IP.",
      "note": "Use the organization's internal DNS for AD names. Public DNS normally cannot resolve private AD records.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/nslookup",
      "top": false
    },
    {
      "id": "dns-ad-srv",
      "title": "Look up AD controller records",
      "purpose": "Query the SRV records used for AD DS controller discovery.",
      "category": "DNS",
      "shell": "CMD",
      "command": "nslookup -type=SRV _ldap._tcp.dc._msdcs.ad.example.com",
      "when": "The workstation cannot locate a domain controller.",
      "interpret": "Expect SRV targets and ports for domain controllers; then verify those target names resolve and are reachable.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "AD DS domain DNS name and access to its internal DNS.",
      "note": "Replace ad.example.com. This applies to AD DS, not Entra-only device join.",
      "source": "https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/verify-srv-dns-records-have-been-created",
      "top": false
    },
    {
      "id": "dns-cache",
      "title": "Inspect cached DNS results",
      "purpose": "Display the local resolver cache.",
      "category": "DNS",
      "shell": "CMD",
      "command": "ipconfig /displaydns",
      "when": "Suspect stale local DNS results.",
      "interpret": "Compare cached entries with a fresh query.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "Local cache only.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig",
      "top": false
    },
    {
      "id": "dns-flush",
      "title": "Clear the local DNS cache",
      "purpose": "Discard cached resolver entries.",
      "category": "DNS",
      "shell": "CMD",
      "command": "ipconfig /flushdns",
      "when": "After confirming stale local cache entries.",
      "interpret": "Repeat the lookup and application test.",
      "admin": "Administrator",
      "impact": "Changes settings",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "Does not repair DNS server records or change configured DNS servers.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig",
      "top": false
    },
    {
      "id": "dns-register",
      "title": "Request DNS registration",
      "purpose": "Request dynamic registration of this computer's DNS names/addresses.",
      "category": "DNS",
      "shell": "CMD",
      "command": "ipconfig /registerdns",
      "when": "Investigate missing dynamic registration.",
      "interpret": "Check registration events and query DNS afterward.",
      "admin": "Administrator",
      "impact": "Changes settings",
      "prerequisite": "Dynamic DNS registration must be supported and permitted.",
      "note": "Different from /flushdns; this requests a server-side record update.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig",
      "top": false
    },
    {
      "id": "ps-dns",
      "title": "Query a DNS record",
      "purpose": "Check whether a server name resolves through DNS.",
      "category": "DNS",
      "shell": "PowerShell",
      "command": "Resolve-DnsName -Name files01.ad.example.com -Type A -DnsOnly",
      "when": "Check whether a server name resolves through DNS.",
      "interpret": "Returns the IPv4 addresses from the DNS query or a diagnostic error.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows DnsClient module; use the real approved hostname and expected DNS/VPN connection.",
      "note": "Replace the fictional hostname. A correct DNS answer does not prove the service is reachable.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/dnsclient/resolve-dnsname?view=windowsserver2025-ps",
      "top": false
    },
    {
      "id": "run-workplace",
      "title": "Open work or school accounts",
      "command": "ms-settings:workplace",
      "category": "Identity",
      "purpose": "Opens Access work or school.",
      "when": "Inspect organization connections.",
      "interpret": "Read the connection details.",
      "source": "https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings",
      "admin": "Standard",
      "note": "Disconnecting an account is a separate administrative decision.",
      "prerequisite": "",
      "top": false,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "hostname",
      "title": "Identify the computer",
      "purpose": "Display the computer's host name.",
      "category": "Identity",
      "shell": "CMD",
      "command": "hostname",
      "when": "Record the device name in a ticket or locate its management record.",
      "interpret": "Compare with the intended endpoint before making changes.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "This identifies the current computer; it does not show its serial number or prove domain membership.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/hostname",
      "top": true
    },
    {
      "id": "whoami",
      "title": "Identify the current account",
      "purpose": "Show the security context running this shell.",
      "category": "Identity",
      "shell": "CMD",
      "command": "whoami",
      "when": "Check whether the session is running as the user, an admin or another account.",
      "interpret": "DOMAIN\\user, COMPUTER\\user or another account prefix identifies this process's account.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "An elevated shell opened with different credentials reports that administrator, not the desktop user.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/whoami",
      "top": true
    },
    {
      "id": "whoami-groups",
      "title": "Inspect the current access token",
      "purpose": "List groups present in this sign-in token.",
      "category": "Identity",
      "shell": "CMD",
      "command": "whoami /groups",
      "when": "Investigate why a user is or is not receiving access.",
      "interpret": "Read group attributes too: membership marked deny-only does not grant access in this token.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "Recent directory membership changes may require a new sign-in token. This is not a live query of every AD group.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/whoami",
      "top": false
    },
    {
      "id": "user-dns-domain",
      "title": "Read the user DNS domain variable",
      "purpose": "Display the DNS domain recorded for this sign-in environment.",
      "category": "Identity",
      "shell": "CMD",
      "command": "echo %USERDNSDOMAIN%",
      "when": "Quickly identify the user's AD DNS domain while collecting context.",
      "interpret": "An unset variable or a local sign-in is not proof that the computer is unjoined.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "CMD; this variable is normally populated for AD domain sign-in.",
      "note": "PowerShell syntax: $env:USERDNSDOMAIN. Verify device membership with dsregcmd /status or Get-CimInstance Win32_ComputerSystem.",
      "source": "https://learn.microsoft.com/en-us/exchange/disjoint-namespace-scenarios-exchange-2013-help",
      "top": false
    },
    {
      "id": "domain-controller",
      "title": "Locate an AD domain controller",
      "purpose": "Ask the domain controller locator for a controller.",
      "category": "Identity",
      "shell": "CMD",
      "command": "nltest /dsgetdc:ad.example.com",
      "when": "Troubleshoot domain discovery, sign-in or Group Policy.",
      "interpret": "Check the returned DC, address, site and flags. Discovery failure can involve DNS or network access.",
      "admin": "Administrator",
      "impact": "Read only",
      "prerequisite": "AD DS connectivity; nltest must be available (RSAT AD DS tools if needed).",
      "note": "Use the real AD DNS name. This is not an Entra join command.",
      "source": "https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/cc731935(v=ws.11)",
      "top": true
    },
    {
      "id": "secure-channel-query",
      "title": "Read the last secure-channel status",
      "purpose": "Query the Netlogon channel's most recently used status.",
      "category": "Identity",
      "shell": "CMD",
      "command": "nltest /sc_query:ad.example.com",
      "when": "Collect evidence about an AD member's trust problem.",
      "interpret": "NERR_Success describes the reported status; this is not a fresh full authentication test.",
      "admin": "Administrator",
      "impact": "Read only",
      "prerequisite": "AD DS domain member; nltest available; internal domain reachable.",
      "note": "For a current member-workstation test use PowerShell Test-ComputerSecureChannel. Do not treat /sc_verify as read only: it may rebuild a failed channel.",
      "source": "https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/cc731935(v=ws.11)",
      "top": false
    },
    {
      "id": "device-join",
      "title": "Check AD and Entra join state",
      "purpose": "Display device registration and user SSO status.",
      "category": "Identity",
      "shell": "CMD",
      "command": "dsregcmd /status",
      "when": "Investigate wrong join type, Microsoft 365 sign-in or SSO.",
      "interpret": "AzureAdJoined YES + DomainJoined YES means hybrid; YES + NO means Entra joined. WorkplaceJoined is user registration.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Run as the affected signed-in user for user/SSO fields.",
      "note": "Elevating can distort user-context results. AzureAdPrt describes that user's PRT; MDM URLs alone do not prove Intune enrollment.",
      "source": "https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-device-dsregcmd",
      "top": true
    },
    {
      "id": "domain-user-info",
      "title": "Inspect an AD user account",
      "purpose": "Read basic account information from the domain.",
      "category": "Identity",
      "shell": "CMD",
      "command": "net user alex /domain",
      "when": "Check account status, expiry information or listed group memberships.",
      "interpret": "Read Account active and expiry fields; capture the exact error if the query fails.",
      "admin": "Depends",
      "impact": "Read only",
      "prerequisite": "AD DS connectivity and permission to read the account; replace alex.",
      "note": "Without /domain it queries the local account database. This does not query Entra-only users and is not a complete lockout investigation.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/net-user",
      "top": false
    },
    {
      "id": "kerberos-tickets",
      "title": "Inspect cached Kerberos tickets",
      "purpose": "Show tickets cached in the current sign-in session.",
      "category": "Identity",
      "shell": "CMD",
      "command": "klist",
      "when": "Investigate AD SSO or access using stale credentials.",
      "interpret": "Check client/server principals and ticket expiry. No tickets alone does not prove a broken account.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Run as the affected user; Kerberos is relevant to the service being tested.",
      "note": "Displaying your own tickets is read only. Purging tickets changes authentication state and is not included here.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/klist",
      "top": false
    },
    {
      "id": "ps-ad-user",
      "title": "Inspect an AD DS user account",
      "purpose": "Investigate an on-premises domain account login issue.",
      "category": "Identity",
      "shell": "PowerShell",
      "command": "Get-ADUser -Identity 'alex' -Properties LockedOut, PasswordLastSet, PasswordExpired | Select-Object SamAccountName, Enabled, LockedOut, PasswordLastSet, PasswordExpired",
      "when": "Investigate an on-premises domain account login issue.",
      "interpret": "Shows account state and password-related properties for one user.",
      "admin": "Depends",
      "impact": "Read only",
      "prerequisite": "Optional: RSAT ActiveDirectory module, access to a domain controller, and directory read permissions. Local elevation alone does not grant AD rights.",
      "note": "Replace the fictional account. AD DS state is not the same as Microsoft Entra sign-in or smart lockout state.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/activedirectory/get-aduser?view=windowsserver2025-ps",
      "top": false
    },
    {
      "id": "ps-ad-locked",
      "title": "Find locked AD DS user accounts",
      "purpose": "Check which on-premises user accounts are currently reported locked.",
      "category": "Identity",
      "shell": "PowerShell",
      "command": "Search-ADAccount -LockedOut -UsersOnly | Select-Object SamAccountName, DistinguishedName",
      "when": "Check which on-premises user accounts are currently reported locked.",
      "interpret": "Returns locked user accounts visible within the selected domain context.",
      "admin": "Depends",
      "impact": "Read only",
      "prerequisite": "Optional: RSAT ActiveDirectory module, domain connectivity, and directory read permissions.",
      "note": "Use -SearchBase to narrow to your delegated OU when appropriate. Investigate repeated lockouts rather than repeatedly unlocking.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/activedirectory/search-adaccount?view=windowsserver2025-ps",
      "top": false
    },
    {
      "id": "ps-ad-unlock",
      "title": "Unlock one verified AD DS account",
      "purpose": "An authorized, identity-verified support request requires unlocking a specific domain account.",
      "category": "Identity",
      "shell": "PowerShell",
      "command": "Unlock-ADAccount -Identity 'alex' -Confirm",
      "when": "An authorized, identity-verified support request requires unlocking a specific domain account.",
      "interpret": "Clears the AD DS lockout for that account; confirm its state afterward.",
      "admin": "Depends",
      "impact": "Changes settings",
      "prerequisite": "Optional: RSAT ActiveDirectory module, domain connectivity, and delegated unlock rights for the target account.",
      "note": "Replace the fictional user. This does not reset the password or resolve the source of repeated failed sign-ins.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/activedirectory/unlock-adaccount?view=windowsserver2025-ps",
      "top": false
    },
    {
      "id": "user-policy",
      "title": "Check applied user policy",
      "purpose": "Show the current user's Group Policy summary.",
      "category": "Policy",
      "shell": "CMD",
      "command": "gpresult /scope user /r",
      "when": "A user setting, drive mapping or policy is missing.",
      "interpret": "Look for applied and denied GPOs plus filtering reasons.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "Run as the affected user. This reports Group Policy, not all Intune configuration.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/gpresult",
      "top": true
    },
    {
      "id": "computer-policy",
      "title": "Check applied computer policy",
      "purpose": "Show the computer's Group Policy summary.",
      "category": "Policy",
      "shell": "CMD",
      "command": "gpresult /scope computer /r",
      "when": "A device setting is missing or differs from other computers.",
      "interpret": "Check applied/denied GPOs and the reported policy processing context.",
      "admin": "Administrator",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "A user-scope result and computer-scope result answer different questions.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/gpresult",
      "top": false
    },
    {
      "id": "policy-report",
      "title": "Save a policy report",
      "purpose": "Write Group Policy results as an HTML report.",
      "category": "Policy",
      "shell": "CMD",
      "command": "gpresult /h \"%TEMP%\\gpresult.html\"",
      "when": "Attach detailed policy evidence to a support ticket.",
      "interpret": "Open the generated report and inspect the relevant setting.",
      "admin": "Administrator",
      "impact": "Creates a file",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "Creates a report; choose a new filename if it already exists. Add /user EXAMPLE\\alex when targeting that user. On ARM64, /h needs the SysWOW64 executable.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/gpresult",
      "top": false
    },
    {
      "id": "policy-refresh",
      "title": "Refresh Group Policy",
      "purpose": "Reapply Group Policy settings.",
      "category": "Policy",
      "shell": "CMD",
      "command": "gpupdate /force",
      "when": "An approved GPO change needs to be processed again.",
      "interpret": "Read whether user/computer processing succeeded; investigate errors before repeating.",
      "admin": "Depends",
      "impact": "Changes settings",
      "prerequisite": "AD policies require DC connectivity; run in the intended user context.",
      "note": "Some settings need logoff/restart. This does not force an Intune sync.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/gpupdate",
      "top": false
    },
    {
      "id": "run-diskmgmt",
      "title": "Open Disk Management",
      "command": "diskmgmt.msc",
      "category": "Files",
      "purpose": "Inspect disks, volumes and partitions.",
      "when": "Investigate a drive that is missing from File Explorer.",
      "interpret": "Look at online/offline status, drive letters and allocated space.",
      "source": "https://support.microsoft.com/en-us/windows/experience/storage-filemanagement/disk-management-in-windows",
      "admin": "Administrator",
      "note": "Do not initialize, format or delete a volume just to make a missing drive appear; those actions can destroy data.",
      "prerequisite": "",
      "top": false,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "mapped-drives",
      "title": "List mapped connections",
      "purpose": "Show network mappings for this sign-in context.",
      "category": "Files",
      "shell": "CMD",
      "command": "net use",
      "when": "A mapped drive is missing or connected to the wrong share.",
      "interpret": "Compare local drive letters, remote UNC paths and status.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "Use the affected user's normal shell. Elevated and standard sessions can have different mappings.",
      "source": "https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/mapped-drives-not-available-from-elevated-command",
      "top": true
    },
    {
      "id": "map-one-drive",
      "title": "Map one network share",
      "purpose": "Connect an unused drive letter using the current account.",
      "category": "Files",
      "shell": "CMD",
      "command": "net use Z: \"\\\\files01.ad.example.com\\Shared\" /persistent:no",
      "when": "The approved share works by UNC and the user needs a temporary mapping.",
      "interpret": "Open Z: and verify access. A successful TCP 445 test alone does not prove share or NTFS permissions.",
      "admin": "Standard",
      "impact": "Changes settings",
      "prerequisite": "Replace the fictional UNC; Z: must be unused; user needs access.",
      "note": "Run as the affected user. /persistent:no avoids restoring this mapping next sign-in. Never embed a password in a saved command.",
      "source": "https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/gg651155(v=ws.11)",
      "top": false
    },
    {
      "id": "remove-one-mapping",
      "title": "Remove one drive mapping",
      "purpose": "Disconnect the specified mapped drive.",
      "category": "Files",
      "shell": "CMD",
      "command": "net use Z: /delete",
      "when": "Remove a confirmed stale mapping before recreating it.",
      "interpret": "Verify Z: is the affected mapping first; check net use afterward.",
      "admin": "Standard",
      "impact": "Disruptive",
      "prerequisite": "Close files and applications using Z:; run as the affected user.",
      "note": "This disconnects access and can interrupt open files. Avoid net use * /delete as a routine fix.",
      "source": "https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/gg651155(v=ws.11)",
      "top": false
    },
    {
      "id": "stored-credential-list",
      "title": "List stored credential targets",
      "purpose": "List stored credential targets and account names.",
      "category": "Files",
      "shell": "CMD",
      "command": "cmdkey /list",
      "when": "Investigate a share or remote connection using an unexpected saved account.",
      "interpret": "Match the exact target and username. Stored passwords are not displayed.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "Run as the affected user. Inspect first; deleting an unrelated credential can break another connection.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cmdkey",
      "top": false
    },
    {
      "id": "cmd-change-folder",
      "title": "Change the working folder",
      "purpose": "Move this CMD session to the current account's profile.",
      "category": "Files",
      "shell": "CMD",
      "command": "cd /d \"%USERPROFILE%\"",
      "when": "Navigate before running commands with relative paths.",
      "interpret": "The prompt changes to the profile folder; /d switches drive as well as directory.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "CMD syntax. In PowerShell use Set-Location $env:USERPROFILE; cd /d is not equivalent there.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cd",
      "top": false
    },
    {
      "id": "cmd-list-files",
      "title": "List all folder entries",
      "purpose": "Show files and directories, including hidden and system items.",
      "category": "Files",
      "shell": "CMD",
      "command": "dir /a",
      "when": "Check whether an expected file exists in the current folder.",
      "interpret": "Read names, sizes and timestamps; /a does not search subfolders.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "CMD and permission to list the current directory.",
      "note": "PowerShell equivalent: Get-ChildItem -Force. Listing a protected folder may still be denied.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/dir",
      "top": false
    },
    {
      "id": "cmd-create-folder",
      "title": "Create a support working folder",
      "purpose": "Create a folder inside the current account's temporary directory.",
      "category": "Files",
      "shell": "CMD",
      "command": "mkdir \"%TEMP%\\IT-Support\"",
      "when": "Prepare a destination for temporary diagnostic files.",
      "interpret": "Verify the folder exists; an already-existing-directory message does not mean its contents were deleted.",
      "admin": "Standard",
      "impact": "Changes files",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "Creates a directory. Temporary storage can be cleaned automatically; move needed evidence to the approved ticket location.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/mkdir",
      "top": false
    },
    {
      "id": "cmd-copy-file",
      "title": "Copy one file with an overwrite prompt",
      "purpose": "Copy a sample file while prompting before replacing an existing destination.",
      "category": "Files",
      "shell": "CMD",
      "command": "copy /-Y \"C:\\Support\\sample.txt\" \"%TEMP%\\IT-Support\\sample.txt\"",
      "when": "Copy a known, approved file for troubleshooting.",
      "interpret": "Check the copied-file count and any prompt; /-Y asks only when the destination file already exists.",
      "admin": "Standard",
      "impact": "Changes files",
      "prerequisite": "Create IT-Support first. Replace the fictional source with an existing permitted file.",
      "note": "CMD syntax. Confirm both paths before answering an overwrite prompt; PowerShell uses Copy-Item with different options.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/copy",
      "top": false
    },
    {
      "id": "cmd-robocopy-preview",
      "title": "Preview a folder copy",
      "purpose": "List what Robocopy would process without copying or deleting files.",
      "category": "Files",
      "shell": "CMD",
      "command": "robocopy \"C:\\Support\\Sample\" \"%TEMP%\\IT-Support\\CopyPreview\" /E /L /R:1 /W:1",
      "when": "Review source, destination and differences before a real folder copy.",
      "interpret": "/L is a dry run; /E includes empty subfolders. Exit codes 0–7 are nonfailure combinations; 8 or higher indicates a failure.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Replace the fictional source with an existing permitted folder; verify both paths.",
      "note": "/R:1 /W:1 limits retries to one with a one-second wait. Removing /L makes changes. Avoid /MIR: in a real run it can delete destination-only files.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy",
      "top": false
    },
    {
      "id": "cmd-search-log",
      "title": "Find matching log lines",
      "purpose": "Search a log for error, ignoring letter case.",
      "category": "Files",
      "shell": "CMD",
      "command": "findstr /I /C:\"error\" \"C:\\Support\\app.log\"",
      "when": "Locate relevant messages before examining nearby context.",
      "interpret": "Matching lines print to the console; no match does not prove the application is healthy.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Replace the fictional log path with an existing readable text log.",
      "note": "/I ignores case and /C searches the specified phrase. PowerShell Select-String is useful for richer log searches.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/findstr",
      "top": false
    },
    {
      "id": "ps-path",
      "title": "Test whether a shared path is reachable",
      "purpose": "A mapped drive or shared folder is missing.",
      "category": "Files",
      "shell": "PowerShell",
      "command": "Test-Path -LiteralPath '\\\\files01.ad.example.com\\Shared'",
      "when": "A mapped drive or shared folder is missing.",
      "interpret": "True means the path exists and is visible to the current session.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Replace the fictional server/share with the authorized path. Network/VPN access and permissions are required.",
      "note": "False is not a complete diagnosis. Also check name resolution, TCP 445, credentials, share name, and NTFS/share permissions.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/test-path?view=powershell-5.1",
      "top": false
    },
    {
      "id": "ps-files",
      "title": "List files in a folder",
      "purpose": "Find a recent log or check files before deciding what to clean up.",
      "category": "Files",
      "shell": "PowerShell",
      "command": "Get-ChildItem -LiteralPath \"$env:TEMP\" -File | Select-Object Name, Length, LastWriteTime",
      "when": "Find a recent log or check files before deciding what to clean up.",
      "interpret": "Lists files in the current user's temporary folder, with sizes in bytes.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PowerShell 5.1 on Windows 11.",
      "note": "This does not delete files. Use a specific folder when investigating a ticket.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-childitem?view=powershell-5.1",
      "top": false
    },
    {
      "id": "ps-filehash",
      "title": "Verify a downloaded file's hash",
      "purpose": "Check that an installer matches a trusted published checksum.",
      "category": "Files",
      "shell": "PowerShell",
      "command": "Get-FileHash -LiteralPath 'C:\\Support\\installer.exe' -Algorithm SHA256",
      "when": "Check that an installer matches a trusted published checksum.",
      "interpret": "Compare the Hash value with the publisher's SHA256 value.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Replace the example path; obtain the expected hash from the trusted publisher.",
      "note": "A matching hash establishes matching content, not whether an unknown publisher or program is trustworthy.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash?view=powershell-5.1",
      "top": false
    },
    {
      "id": "run-services",
      "title": "Open the Services console",
      "command": "services.msc",
      "category": "Services",
      "purpose": "View service status and startup type.",
      "when": "Inspect a background service such as Print Spooler.",
      "interpret": "Compare its current status with the application requirements.",
      "source": "https://learn.microsoft.com/en-us/windows/application-management/per-user-services-in-windows",
      "admin": "Depends",
      "note": "Opening the console is observational. Starting, stopping or reconfiguring a service requires suitable permissions and can affect users.",
      "prerequisite": "",
      "top": false,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "cmd-query-spooler",
      "title": "Query the print spooler service",
      "purpose": "Display the Spooler service state and status codes.",
      "category": "Services",
      "shell": "CMD",
      "command": "sc.exe query Spooler",
      "when": "Collect evidence when printing is unavailable.",
      "interpret": "RUNNING means the service runs; it does not prove the printer or print queue is healthy.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Permission to query the local Spooler service; normally available to standard users.",
      "note": "Use sc.exe explicitly. In Windows PowerShell, sc is an alias for Set-Content and can write a file instead.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/sc-query",
      "top": false
    },
    {
      "id": "ps-service",
      "title": "Check a Windows service",
      "purpose": "Printing is unavailable and you need to check the spooler.",
      "category": "Services",
      "shell": "PowerShell",
      "command": "Get-Service -Name Spooler",
      "when": "Printing is unavailable and you need to check the spooler.",
      "interpret": "Status shows Running or Stopped; Name is the service name used in commands.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PowerShell 5.1 on Windows 11.",
      "note": "Check dependencies and the reason for a stopped service before changing it. Not every stopped service is faulty.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-service?view=powershell-5.1",
      "top": true
    },
    {
      "id": "ps-processes",
      "title": "Find processes using memory",
      "purpose": "Investigate a slow device or identify the PID of an application.",
      "category": "Services",
      "shell": "PowerShell",
      "command": "Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 10 Id, ProcessName, @{Name='WorkingSetMB';Expression={[math]::Round($_.WorkingSet64 / 1MB, 1)}}",
      "when": "Investigate a slow device or identify the PID of an application.",
      "interpret": "Shows the ten largest current working sets.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PowerShell 5.1 on Windows 11.",
      "note": "This is a snapshot. If you display the CPU property separately, it is accumulated CPU seconds, not current CPU percentage.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-process?view=powershell-5.1",
      "top": false
    },
    {
      "id": "ps-stop-process",
      "title": "Stop one confirmed stuck process",
      "purpose": "An application is unresponsive and normal closure has failed.",
      "category": "Services",
      "shell": "PowerShell",
      "command": "Stop-Process -Id 1234 -Confirm",
      "when": "An application is unresponsive and normal closure has failed.",
      "interpret": "Terminates the process with the specified PID after confirmation.",
      "admin": "Depends",
      "impact": "Disruptive",
      "prerequisite": "Confirm the app and PID using Get-Process. Stopping another user's process normally requires elevation.",
      "note": "Replace 1234 with the verified current PID. Unsaved work can be lost; do not target system or security processes.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/stop-process?view=powershell-5.1",
      "top": false
    },
    {
      "id": "run-printers",
      "title": "Open printer settings",
      "command": "ms-settings:printers",
      "category": "Printers",
      "purpose": "Opens Printers & scanners.",
      "when": "Inspect installed queues.",
      "interpret": "Select the affected printer.",
      "source": "https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings",
      "admin": "Standard",
      "note": "",
      "prerequisite": "",
      "top": false,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "ps-restart-spooler",
      "title": "Restart the Print Spooler",
      "purpose": "A diagnosed spooler issue requires a service restart.",
      "category": "Printers",
      "shell": "PowerShell",
      "command": "Restart-Service -Name Spooler -Confirm",
      "when": "A diagnosed spooler issue requires a service restart.",
      "interpret": "Stops and starts the local spooler. Recheck with Get-Service -Name Spooler.",
      "admin": "Administrator",
      "impact": "Disruptive",
      "prerequisite": "Run Windows PowerShell as administrator; coordinate the printing interruption.",
      "note": "Interrupts printing for everyone using this computer or print server. It does not guarantee that stuck queued jobs are removed.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/restart-service?view=powershell-5.1",
      "top": false
    },
    {
      "id": "ps-printers",
      "title": "List installed printers and drivers",
      "purpose": "Identify the exact printer queue, driver, and port.",
      "category": "Printers",
      "shell": "PowerShell",
      "command": "Get-Printer | Select-Object Name, DriverName, PortName, PrinterStatus",
      "when": "Identify the exact printer queue, driver, and port.",
      "interpret": "Matches a printer's friendly name to its configured driver and port.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PrintManagement module.",
      "note": "PrinterStatus can be incomplete or delayed; verify the queue and device as well.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/printmanagement/get-printer?view=windowsserver2025-ps",
      "top": true
    },
    {
      "id": "ps-printerports",
      "title": "Find configured printer addresses",
      "purpose": "Find the address configured for a Standard TCP/IP printer port.",
      "category": "Printers",
      "shell": "PowerShell",
      "command": "Get-PrinterPort | Select-Object Name, PrinterHostAddress, PortNumber",
      "when": "Find the address configured for a Standard TCP/IP printer port.",
      "interpret": "PrinterHostAddress is the configured address for supported port types.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PrintManagement module.",
      "note": "WSD, USB, and shared printer ports may not show a usable IP address here. Match Name to the queue's PortName.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/printmanagement/get-printerport?view=windowsserver2025-ps",
      "top": true
    },
    {
      "id": "ps-printjobs",
      "title": "Inspect a printer queue",
      "purpose": "A document is stuck or jobs are backing up.",
      "category": "Printers",
      "shell": "PowerShell",
      "command": "Get-PrintJob -PrinterName 'Support-Printer'",
      "when": "A document is stuck or jobs are backing up.",
      "interpret": "Shows job IDs and status for the named queue.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PrintManagement module; access to the specified printer queue.",
      "note": "Replace Support-Printer with the exact name from Get-Printer. Check ownership before cancelling a job.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/printmanagement/get-printjob?view=windowsserver2025-ps",
      "top": false
    },
    {
      "id": "ps-remove-printjob",
      "title": "Cancel one confirmed print job",
      "purpose": "One identified stuck job should be removed without clearing every queue.",
      "category": "Printers",
      "shell": "PowerShell",
      "command": "Remove-PrintJob -PrinterName 'Support-Printer' -ID 7 -Confirm",
      "when": "One identified stuck job should be removed without clearing every queue.",
      "interpret": "Removes the selected job; the user may need to resubmit it.",
      "admin": "Depends",
      "impact": "Disruptive",
      "prerequisite": "Windows PrintManagement module; ownership or printer administration permission for the target job.",
      "note": "Replace the printer name and job ID after checking Get-PrintJob. Cancelling a job cannot restore its place in the queue.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/printmanagement/remove-printjob?view=windowsserver2025-ps",
      "top": false
    },
    {
      "id": "run-eventvwr",
      "title": "Open Event Viewer",
      "command": "eventvwr.msc",
      "category": "Logs",
      "purpose": "Browse Windows event logs.",
      "when": "Find events around the exact time a problem occurred.",
      "interpret": "Check the log, provider, Event ID and message together.",
      "source": "https://support.microsoft.com/en-us/windows/experience/system-configuration-tools-in-windows",
      "admin": "Depends",
      "note": "Some logs require elevation. A single error entry does not establish the cause.",
      "prerequisite": "",
      "top": false,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "run-reliability",
      "title": "Open Reliability Monitor",
      "command": "perfmon /rel",
      "category": "Logs",
      "purpose": "Shows a timeline of recorded failures and changes.",
      "when": "Correlate a recurring crash with recent app or Windows changes.",
      "interpret": "Open a failure entry and record its technical details.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/perfmon",
      "admin": "Standard",
      "note": "A nearby installation or update is a clue, not proof of the cause.",
      "prerequisite": "",
      "top": true,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "ps-log-tail",
      "title": "Read the end of a text log",
      "purpose": "Review the latest events without opening a large log.",
      "category": "Logs",
      "shell": "PowerShell",
      "command": "Get-Content -LiteralPath 'C:\\Support\\app.log' -Tail 50",
      "when": "Review the latest events without opening a large log.",
      "interpret": "Returns the final 50 lines.",
      "admin": "Depends",
      "impact": "Read only",
      "prerequisite": "The example log must exist and the current account needs read access.",
      "note": "Replace the example path. Add -Wait to follow new lines and press Ctrl+C to stop watching.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-content?view=powershell-5.1",
      "top": false
    },
    {
      "id": "ps-log-search",
      "title": "Find errors inside a log",
      "purpose": "Locate relevant messages in a text log.",
      "category": "Logs",
      "shell": "PowerShell",
      "command": "Select-String -Path 'C:\\Support\\app.log' -Pattern 'error','failed' -SimpleMatch",
      "when": "Locate relevant messages in a text log.",
      "interpret": "Returns matching lines with filenames and line numbers.",
      "admin": "Depends",
      "impact": "Read only",
      "prerequisite": "Replace the example path with a readable log.",
      "note": "-SimpleMatch treats the search strings as plain text. A matching word is a clue; read the surrounding event and time.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/select-string?view=powershell-5.1",
      "top": false
    },
    {
      "id": "ps-event-errors",
      "title": "Read recent critical and error events",
      "purpose": "Investigate a failure using events near the reported time.",
      "category": "Logs",
      "shell": "PowerShell",
      "command": "Get-WinEvent -FilterHashtable @{LogName='System'; Level=1,2; StartTime=(Get-Date).AddDays(-1)} -MaxEvents 30 | Select-Object TimeCreated, Id, ProviderName, Message",
      "when": "Investigate a failure using events near the reported time.",
      "interpret": "Returns up to 30 Critical or Error events from the past day, newest first.",
      "admin": "Depends",
      "impact": "Read only",
      "prerequisite": "Access to the System log; elevation or Event Log Readers permissions may be needed.",
      "note": "Check provider, timestamp, and message together. An event ID alone does not identify the cause. No matching events may produce a no-events-found message.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent?view=powershell-5.1",
      "top": true
    },
    {
      "id": "run-update",
      "title": "Open Windows Update",
      "command": "ms-settings:windowsupdate",
      "category": "Repair",
      "purpose": "Opens Windows Update.",
      "when": "Inspect update status.",
      "interpret": "Read any reported errors.",
      "source": "https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings",
      "admin": "Standard",
      "note": "Installing updates can require a restart.",
      "prerequisite": "",
      "top": false,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "cmd-dism-check",
      "title": "Check the component store's recorded health",
      "purpose": "Quickly check whether Windows has already flagged component-store corruption.",
      "category": "Repair",
      "shell": "CMD",
      "command": "DISM.exe /Online /Cleanup-Image /CheckHealth",
      "when": "Quickly check whether Windows has already flagged component-store corruption.",
      "interpret": "Reports the recorded healthy, repairable, or non-repairable state.",
      "admin": "Administrator",
      "impact": "Read only",
      "prerequisite": "An elevated Command Prompt; the native command also works in PowerShell.",
      "note": "This is a quick flag check, not a new full scan. /Online targets the currently running Windows installation.",
      "source": "https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/repair-a-windows-image?view=windows-11",
      "top": false
    },
    {
      "id": "cmd-dism-scan",
      "title": "Scan the Windows component store",
      "purpose": "Investigate suspected Windows component-store corruption.",
      "category": "Repair",
      "shell": "CMD",
      "command": "DISM.exe /Online /Cleanup-Image /ScanHealth",
      "when": "Investigate suspected Windows component-store corruption.",
      "interpret": "Performs a deeper corruption scan and reports its result.",
      "admin": "Administrator",
      "impact": "Read only",
      "prerequisite": "An elevated Command Prompt; the native command also works in PowerShell.",
      "note": "May take several minutes. This scan does not request component repair.",
      "source": "https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/repair-a-windows-image?view=windows-11",
      "top": false
    },
    {
      "id": "cmd-dism-restore",
      "title": "Repair the Windows component store",
      "purpose": "A component-store issue needs repair, often before an SFC repair.",
      "category": "Repair",
      "shell": "CMD",
      "command": "DISM.exe /Online /Cleanup-Image /RestoreHealth",
      "when": "A component-store issue needs repair, often before an SFC repair.",
      "interpret": "Repairs the component store using available repair sources.",
      "admin": "Administrator",
      "impact": "Changes settings",
      "prerequisite": "Elevated Command Prompt; allow time to finish and follow organizational repair procedures.",
      "note": "Windows Update access or an approved compatible repair source may be needed. Record the result before continuing.",
      "source": "https://support.microsoft.com/en-us/windows/experience/backup-recovery/using-system-file-checker-in-windows",
      "top": false
    },
    {
      "id": "cmd-sfc-verify",
      "title": "Check protected system files without repair",
      "purpose": "Inspect protected Windows files before deciding whether repair is needed.",
      "category": "Repair",
      "shell": "CMD",
      "command": "sfc /verifyonly",
      "when": "Inspect protected Windows files before deciding whether repair is needed.",
      "interpret": "Reports integrity violations without repairing the protected files.",
      "admin": "Administrator",
      "impact": "Read only",
      "prerequisite": "An elevated Command Prompt; the native command also works in PowerShell.",
      "note": "This checks protected system files; it does not test RAM, repair personal files, or diagnose every crash.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/sfc",
      "top": false
    },
    {
      "id": "cmd-sfc-scan",
      "title": "Repair protected Windows system files",
      "purpose": "Windows components malfunction and file corruption is suspected.",
      "category": "Repair",
      "shell": "CMD",
      "command": "sfc /scannow",
      "when": "Windows components malfunction and file corruption is suspected.",
      "interpret": "Scans and attempts to repair protected system files; read the final result.",
      "admin": "Administrator",
      "impact": "Changes settings",
      "prerequisite": "An elevated Command Prompt; let the scan finish.",
      "note": "Microsoft's repair sequence runs DISM /RestoreHealth first, then SFC after successful DISM completion. Review CBS.log if issues remain.",
      "source": "https://support.microsoft.com/en-us/windows/experience/backup-recovery/use-the-system-file-checker-tool-to-repair-missing-or-corrupted-system-files",
      "top": false
    },
    {
      "id": "cmd-chkdsk-scan",
      "title": "Run an online NTFS file-system scan",
      "purpose": "Investigate file-system errors on the Windows volume.",
      "category": "Repair",
      "shell": "CMD",
      "command": "chkdsk C: /scan",
      "when": "Investigate file-system errors on the Windows volume.",
      "interpret": "Scans the local NTFS volume while Windows is running and reports any required follow-up.",
      "admin": "Administrator",
      "impact": "Changes settings",
      "prerequisite": "Elevated Command Prompt; /scan requires a local NTFS volume.",
      "note": "Online repair may occur. This is not a complete physical-drive test. /f and /r are separate repair options with possible downtime; do not add them blindly.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/chkdsk",
      "top": false
    },
    {
      "id": "run-datetime",
      "title": "Open date and time settings",
      "command": "ms-settings:dateandtime",
      "category": "Time",
      "purpose": "Opens Date & time.",
      "when": "Check an incorrect clock.",
      "interpret": "Compare time zone and time.",
      "source": "https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings",
      "admin": "Standard",
      "note": "",
      "prerequisite": "",
      "top": false,
      "shell": "Windows Run",
      "impact": "Opens a tool"
    },
    {
      "id": "time-zone",
      "title": "Check the Windows time zone",
      "purpose": "Display the current Windows time-zone ID.",
      "category": "Time",
      "shell": "CMD",
      "command": "tzutil /g",
      "when": "The clock is consistently offset or meeting times look wrong.",
      "interpret": "Compare the ID with the device's intended location and current organizational standard.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "A correct clock source and a correct time zone are separate checks. Outlook may also have its own calendar time-zone settings.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tzutil",
      "top": false
    },
    {
      "id": "time-zone-list",
      "title": "List available time-zone IDs",
      "purpose": "Show time-zone names and IDs installed on this device.",
      "category": "Time",
      "shell": "CMD",
      "command": "tzutil /l",
      "when": "Find an exact supported ID before an authorized time-zone change.",
      "interpret": "Choose from the current device list rather than assuming an offset from the label.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows 11; run in CMD.",
      "note": "Time-zone and daylight-saving rules depend on Windows updates. A name containing Standard Time does not by itself mean daylight saving is disabled.",
      "source": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tzutil",
      "top": false
    },
    {
      "id": "time-status",
      "title": "Inspect Windows time sync",
      "purpose": "Show synchronization status and the current time source.",
      "category": "Time",
      "shell": "CMD",
      "command": "w32tm /query /status",
      "when": "Investigate incorrect clock time or time-related sign-in failures.",
      "interpret": "Check Source and Last Successful Sync Time; confirm they match the intended time design.",
      "admin": "Administrator",
      "impact": "Read only",
      "prerequisite": "Windows Time service available.",
      "note": "On an AD member, preserve the organization's domain time hierarchy rather than choosing an arbitrary public source.",
      "source": "https://learn.microsoft.com/en-us/windows-server/networking/windows-time-service/windows-time-service-tools-and-settings",
      "top": false
    },
    {
      "id": "time-resync",
      "title": "Request clock synchronization",
      "purpose": "Ask Windows Time to synchronize with its configured source.",
      "category": "Time",
      "shell": "CMD",
      "command": "w32tm /resync",
      "when": "The configured source is correct but the device clock needs resynchronizing.",
      "interpret": "Recheck status; a failure needs service/network/source investigation.",
      "admin": "Administrator",
      "impact": "Changes settings",
      "prerequisite": "Windows Time service running and approved source reachable.",
      "note": "This can adjust the clock. It does not change the time zone or configure a different time server.",
      "source": "https://learn.microsoft.com/en-us/windows-server/networking/windows-time-service/windows-time-service-tools-and-settings",
      "top": false
    },
    {
      "id": "ps-version",
      "title": "Identify your PowerShell version",
      "purpose": "A command works on another computer but fails on this one.",
      "category": "PowerShell",
      "shell": "PowerShell",
      "command": "$PSVersionTable",
      "when": "A command works on another computer but fails on this one.",
      "interpret": "PSVersion shows the version; PSEdition distinguishes Desktop and Core.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PowerShell 5.1 on Windows 11.",
      "note": "Windows PowerShell 5.1 uses powershell.exe. PowerShell 7 uses pwsh.exe and is installed separately.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_automatic_variables?view=powershell-5.1",
      "top": false
    },
    {
      "id": "ps-find-command",
      "title": "Find an available command",
      "purpose": "Find commands without memorizing every cmdlet.",
      "category": "PowerShell",
      "shell": "PowerShell",
      "command": "Get-Command *Printer*",
      "when": "Find commands without memorizing every cmdlet.",
      "interpret": "Lists matching commands and their source modules.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PowerShell 5.1 on Windows 11.",
      "note": "Get-Command shows commands available in the current session or discoverable modules. An unavailable module needs a separate approved installation.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/get-command?view=powershell-5.1",
      "top": false
    },
    {
      "id": "ps-help",
      "title": "Read command examples",
      "purpose": "Check syntax before running an unfamiliar command.",
      "category": "PowerShell",
      "shell": "PowerShell",
      "command": "Get-Help Get-Service -Examples",
      "when": "Check syntax before running an unfamiliar command.",
      "interpret": "Displays examples if local help content is installed.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PowerShell 5.1 on Windows 11.",
      "note": "For full syntax use Get-Help Get-Service -Full. If local help is incomplete, use the Microsoft documentation link.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/get-help?view=powershell-5.1",
      "top": false
    },
    {
      "id": "ps-members",
      "title": "Discover object properties",
      "purpose": "Learn which properties can be filtered or selected.",
      "category": "PowerShell",
      "shell": "PowerShell",
      "command": "Get-Service | Get-Member",
      "when": "Learn which properties can be filtered or selected.",
      "interpret": "Shows properties and methods of service objects.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PowerShell 5.1 on Windows 11.",
      "note": "PowerShell pipes objects. Get-Member explains what is available beyond the columns shown on screen.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-member?view=powershell-5.1",
      "top": false
    },
    {
      "id": "ps-pipeline",
      "title": "Filter, sort, and select results",
      "purpose": "Build a readable list containing only relevant results.",
      "category": "PowerShell",
      "shell": "PowerShell",
      "command": "Get-Service | Where-Object Status -eq 'Running' | Sort-Object DisplayName | Select-Object Name, DisplayName",
      "when": "Build a readable list containing only relevant results.",
      "interpret": "Where-Object filters rows, Sort-Object orders them, and Select-Object chooses columns.",
      "admin": "Standard",
      "impact": "Read only",
      "prerequisite": "Windows PowerShell 5.1 on Windows 11.",
      "note": "Keep objects until the end of the pipeline. Format-Table is for display, not input to Export-Csv.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/where-object?view=powershell-5.1",
      "top": false
    },
    {
      "id": "ps-export",
      "title": "Export a support inventory",
      "purpose": "Attach a service inventory to an internal ticket.",
      "category": "PowerShell",
      "shell": "PowerShell",
      "command": "Get-Service | Select-Object Name, DisplayName, Status | Export-Csv -Path \"$env:TEMP\\services.csv\" -NoTypeInformation -Encoding UTF8 -NoClobber",
      "when": "Attach a service inventory to an internal ticket.",
      "interpret": "Creates services.csv in the current user's temporary folder.",
      "admin": "Standard",
      "impact": "Creates a file",
      "prerequisite": "Windows PowerShell 5.1 on Windows 11.",
      "note": "This writes a report without changing service configuration. -NoClobber prevents overwriting an existing report; choose another filename when needed.",
      "source": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/export-csv?view=powershell-5.1",
      "top": false
    }
  ],
  "quizzes": [
    {
      "id": "q-hostname",
      "question": "Which CMD command prints the name of the computer you are currently supporting?",
      "options": [
        "hostname",
        "whoami",
        "tzutil /g",
        "net use"
      ],
      "answer": 0,
      "explanation": "hostname identifies the current endpoint. Record it before making changes.",
      "commandId": "hostname"
    },
    {
      "id": "q-whoami",
      "question": "Which command tells you which account is running this shell?",
      "options": [
        "hostname",
        "dsregcmd /status",
        "nltest /dsgetdc:ad.example.com",
        "whoami"
      ],
      "answer": 3,
      "explanation": "whoami reports this process’s security context. An administrator shell opened with different credentials can report a different account from the desktop user.",
      "commandId": "whoami"
    },
    {
      "id": "q-serial",
      "question": "Using PowerShell, which command returns just the firmware-reported serial number?",
      "options": [
        "Get-CimInstance Win32_OperatingSystem | Select-Object Caption, Version, BuildNumber, LastBootUpTime",
        "Get-CimInstance Win32_Processor | Select-Object Name, NumberOfCores, NumberOfLogicalProcessors",
        "(Get-CimInstance Win32_BIOS).SerialNumber",
        "Get-CimInstance Win32_ComputerSystem | Select-Object Manufacturer, Model, Name, Domain, PartOfDomain"
      ],
      "answer": 2,
      "explanation": "Get-CimInstance reads the BIOS instance; .SerialNumber selects its serial property. Firmware can sometimes return a blank or generic value.",
      "commandId": "ps-serial"
    },
    {
      "id": "q-model",
      "question": "Which PowerShell command shows the manufacturer, model and AD domain membership flag?",
      "options": [
        "Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 10 HotFixID, Description, InstalledOn",
        "Get-CimInstance Win32_ComputerSystem | Select-Object Manufacturer, Model, Name, Domain, PartOfDomain",
        "(Get-CimInstance Win32_BIOS).SerialNumber",
        "Get-CimInstance Win32_Processor | Select-Object Name, NumberOfCores, NumberOfLogicalProcessors"
      ],
      "answer": 1,
      "explanation": "Win32_ComputerSystem supplies Manufacturer, Model and PartOfDomain. Use dsregcmd for Entra join details.",
      "commandId": "ps-model"
    },
    {
      "id": "q-winver",
      "question": "What should you enter in Windows Run to open the Windows version and build dialog?",
      "options": [
        "winver",
        "msinfo32",
        "sysdm.cpl",
        "ms-settings:windowsupdate"
      ],
      "answer": 0,
      "explanation": "winver opens the About Windows dialog. Record the version and OS build together.",
      "commandId": "run-winver"
    },
    {
      "id": "q-devices",
      "question": "Which Run command opens Device Manager to inspect a webcam driver or device error code?",
      "options": [
        "services.msc",
        "eventvwr.msc",
        "ms-settings:printers",
        "devmgmt.msc"
      ],
      "answer": 3,
      "explanation": "devmgmt.msc opens Device Manager. Read status and driver details before choosing a driver change.",
      "commandId": "run-devmgmt"
    },
    {
      "id": "q-ipconfig",
      "question": "Which CMD command shows detailed IP, gateway, DHCP and DNS settings for the adapters?",
      "options": [
        "arp -a",
        "netstat -ano",
        "ipconfig /all",
        "route print"
      ],
      "answer": 2,
      "explanation": "ipconfig /all shows configuration. Identify the active adapter; a valid-looking address alone does not prove connectivity.",
      "commandId": "ipconfig-all"
    },
    {
      "id": "q-ping",
      "question": "After replacing the example address with the actual gateway, which command sends four ICMP echo requests?",
      "options": [
        "netstat -ano",
        "ping -n 4 192.0.2.1",
        "tracert -d 192.0.2.10",
        "ipconfig /displaydns"
      ],
      "answer": 1,
      "explanation": "ping -n 4 sends four echo requests. A missing reply can reflect filtering; test the application port too.",
      "commandId": "ping"
    },
    {
      "id": "q-dns",
      "question": "Which CMD command asks the configured DNS server for the example file server’s address?",
      "options": [
        "nslookup files01.ad.example.com",
        "ipconfig /flushdns",
        "ipconfig /registerdns",
        "nltest /dsgetdc:ad.example.com"
      ],
      "answer": 0,
      "explanation": "nslookup queries DNS. Clearing a cache or requesting dynamic registration performs a different task.",
      "commandId": "dns-lookup"
    },
    {
      "id": "q-port",
      "question": "Which PowerShell command checks TCP reachability to an SMB file server on port 445?",
      "options": [
        "Resolve-DnsName -Name files01.ad.example.com -Type A -DnsOnly",
        "Test-Path -LiteralPath '\\\\files01.ad.example.com\\Shared'",
        "Get-NetAdapter | Select-Object Name, InterfaceDescription, Status, LinkSpeed, MacAddress",
        "Test-NetConnection -ComputerName files01.ad.example.com -Port 445"
      ],
      "answer": 3,
      "explanation": "Test-NetConnection -Port 445 tests TCP connectivity. It does not validate the share, credentials or permissions.",
      "commandId": "ps-port"
    },
    {
      "id": "q-join",
      "question": "Which command shows AzureAdJoined, DomainJoined and user SSO information?",
      "options": [
        "whoami /groups",
        "nltest /dsgetdc:ad.example.com",
        "dsregcmd /status",
        "echo %USERDNSDOMAIN%"
      ],
      "answer": 2,
      "explanation": "Run dsregcmd /status as the affected signed-in user when examining user and SSO fields.",
      "commandId": "device-join"
    },
    {
      "id": "q-dc",
      "question": "Which command asks Windows to locate an AD DS domain controller for the example domain?",
      "options": [
        "gpresult /scope computer /r",
        "nltest /dsgetdc:ad.example.com",
        "ipconfig /registerdns",
        "net user alex /domain"
      ],
      "answer": 1,
      "explanation": "nltest /dsgetdc: uses the AD domain’s DNS name. It requires the appropriate tooling and AD connectivity.",
      "commandId": "domain-controller"
    },
    {
      "id": "q-user-policy",
      "question": "Which command displays Group Policy results specifically for the current user?",
      "options": [
        "gpresult /scope user /r",
        "gpresult /scope computer /r",
        "gpupdate /force",
        "dsregcmd /status"
      ],
      "answer": 0,
      "explanation": "gpresult /scope user /r reports user policy. Run it in the affected user’s context.",
      "commandId": "user-policy"
    },
    {
      "id": "q-mapped-drives",
      "question": "Which CMD command lists the current sign-in context’s network drive mappings?",
      "options": [
        "dir /a",
        "cmdkey /list",
        "route print",
        "net use"
      ],
      "answer": 3,
      "explanation": "net use lists mappings. An elevated shell can show a different mapping set from the user’s standard session.",
      "commandId": "mapped-drives"
    },
    {
      "id": "q-service",
      "question": "Which PowerShell command checks whether the local Print Spooler is running?",
      "options": [
        "Restart-Service -Name Spooler -Confirm",
        "Get-PrintJob -PrinterName 'Support-Printer'",
        "Get-Service -Name Spooler",
        "Get-Printer | Select-Object Name, DriverName, PortName, PrinterStatus"
      ],
      "answer": 2,
      "explanation": "Get-Service -Name Spooler reads the service status. Restart-Service is a separate, disruptive action.",
      "commandId": "ps-service"
    },
    {
      "id": "q-printers",
      "question": "Which PowerShell command lists printer queues with their configured driver and port names?",
      "options": [
        "Get-Service -Name Spooler",
        "Get-Printer | Select-Object Name, DriverName, PortName, PrinterStatus",
        "Get-PrinterPort | Select-Object Name, PrinterHostAddress, PortNumber",
        "Get-PrintJob -PrinterName 'Support-Printer'"
      ],
      "answer": 1,
      "explanation": "Get-Printer connects the queue name to its driver and PortName. The port name can then be matched to Get-PrinterPort.",
      "commandId": "ps-printers"
    },
    {
      "id": "q-printer-ip",
      "question": "Which PowerShell command can show PrinterHostAddress for a Standard TCP/IP printer port?",
      "options": [
        "Get-PrinterPort | Select-Object Name, PrinterHostAddress, PortNumber",
        "Get-Printer | Select-Object Name, DriverName, PortName, PrinterStatus",
        "Get-Service -Name Spooler",
        "Get-NetIPConfiguration -All"
      ],
      "answer": 0,
      "explanation": "Get-PrinterPort shows port configuration. WSD, USB and shared queues may not provide a usable IP address in this field.",
      "commandId": "ps-printerports"
    },
    {
      "id": "q-taskmanager",
      "question": "Which Run command opens Task Manager to watch CPU, memory and disk activity?",
      "options": [
        "services.msc",
        "msinfo32",
        "eventvwr.msc",
        "taskmgr"
      ],
      "answer": 3,
      "explanation": "taskmgr opens Task Manager. Ctrl+Shift+Esc is another quick route.",
      "commandId": "run-taskmgr"
    },
    {
      "id": "q-reliability",
      "question": "Which Run command opens Reliability Monitor’s history of failures and changes?",
      "options": [
        "eventvwr.msc",
        "msinfo32",
        "perfmon /rel",
        "perfmon /res"
      ],
      "answer": 2,
      "explanation": "perfmon /rel opens Reliability Monitor. Correlating a crash and an update provides a lead, not proof of causation.",
      "commandId": "run-reliability"
    },
    {
      "id": "q-events",
      "question": "Which PowerShell command reads up to 30 Critical or Error events from the System log in the past day?",
      "options": [
        "Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 10 Id, ProcessName, @{Name='WorkingSetMB';Expression={[math]::Round($_.WorkingSet64 / 1MB, 1)}}",
        "Get-WinEvent -FilterHashtable @{LogName='System'; Level=1,2; StartTime=(Get-Date).AddDays(-1)} -MaxEvents 30 | Select-Object TimeCreated, Id, ProviderName, Message",
        "Get-Content -LiteralPath 'C:\\Support\\app.log' -Tail 50",
        "Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 10 HotFixID, Description, InstalledOn"
      ],
      "answer": 1,
      "explanation": "Get-WinEvent filters the actual event log. Read the provider, timestamp and message together with the Event ID.",
      "commandId": "ps-event-errors"
    },
    {
      "id": "q-445-meaning",
      "question": "TcpTestSucceeded is True on port 445, but the user still sees “Access denied.” What does the successful test establish?",
      "options": [
        "The user has NTFS write permission",
        "The password is correct",
        "A TCP connection to the target port succeeded",
        "The requested shared folder exists"
      ],
      "answer": 2,
      "explanation": "Continue with the exact UNC path, current account and share/NTFS permissions. TCP success establishes transport reachability only.",
      "commandId": "ps-port"
    },
    {
      "id": "q-hybrid-meaning",
      "question": "dsregcmd /status shows AzureAdJoined: YES and DomainJoined: YES. Which state does this describe?",
      "options": [
        "Microsoft Entra hybrid joined",
        "A local workgroup only",
        "Microsoft Entra joined with no AD domain membership",
        "The NetBIOS Hybrid node type"
      ],
      "answer": 0,
      "explanation": "These device flags indicate Entra hybrid join. The Hybrid node type in ipconfig concerns legacy NetBIOS resolution.",
      "commandId": "device-join"
    },
    {
      "id": "q-gpupdate-meaning",
      "question": "What does gpupdate /force reapply?",
      "options": [
        "All Windows updates",
        "Microsoft Intune configuration on demand",
        "DNS records on every server",
        "Group Policy settings"
      ],
      "answer": 3,
      "explanation": "Group Policy processing is separate from Intune sync and Windows Update. Some policy changes need a sign-out or restart.",
      "commandId": "policy-refresh"
    },
    {
      "id": "q-env-syntax",
      "question": "Which expression reads the TEMP environment variable in PowerShell?",
      "options": [
        "%TEMP%",
        "$env:TEMP",
        "$TEMP%",
        "env.TEMP"
      ],
      "answer": 1,
      "explanation": "PowerShell accesses environment variables with $env:NAME. CMD uses %NAME%. Keep the shell-specific syntax.",
      "commandId": "ps-export"
    },
    {
      "id": "q-sc-alias",
      "question": "In Windows PowerShell 5.1, why does the guide write sc.exe query Spooler instead of sc query Spooler?",
      "options": [
        "sc.exe restarts the service automatically",
        "sc requires a network connection",
        "sc can resolve to the Set-Content alias",
        "sc.exe hides error messages"
      ],
      "answer": 2,
      "explanation": "Using sc.exe explicitly selects the native Service Control executable. The sc alias in Windows PowerShell 5.1 belongs to Set-Content.",
      "commandId": "cmd-query-spooler"
    },
    {
      "id": "q-repair-order",
      "question": "For Microsoft’s standard Windows component/system-file repair sequence, which order should you follow?",
      "options": [
        "DISM /Online /Cleanup-Image /RestoreHealth, then sfc /scannow after DISM succeeds",
        "sfc /scannow, then format the system drive",
        "ipconfig /flushdns, then restart the spooler",
        "Always run chkdsk /r before reading any logs"
      ],
      "answer": 0,
      "explanation": "Repair the component store with DISM first, then check and repair protected system files with SFC. Record results and investigate errors.",
      "commandId": "cmd-dism-restore"
    },
    {
      "id": "q-dism-check",
      "question": "What is the key limitation of DISM /Online /Cleanup-Image /CheckHealth?",
      "options": [
        "It deletes damaged user files",
        "It always repairs the component store",
        "It tests the physical RAM",
        "It reads recorded corruption status rather than performing a fresh full scan"
      ],
      "answer": 3,
      "explanation": "CheckHealth is a quick recorded-state check. ScanHealth requests a corruption scan; RestoreHealth requests repair.",
      "commandId": "cmd-dism-check"
    },
    {
      "id": "q-robocopy-preview",
      "question": "Which Robocopy switch makes the example a preview that does not copy, delete or timestamp files?",
      "options": [
        "/E",
        "/L",
        "/MIR",
        "/R:1"
      ],
      "answer": 1,
      "explanation": "/L lists the planned work. Removing it allows a real copy; /MIR can delete destination-only files in a real run.",
      "commandId": "cmd-robocopy-preview"
    },
    {
      "id": "q-spooler-impact",
      "question": "What should you consider before restarting the Print Spooler on a shared print server?",
      "options": [
        "It can interrupt every queue served by that spooler",
        "It affects only the currently selected document",
        "It automatically repairs a damaged fuser",
        "It guarantees every queued job is removed"
      ],
      "answer": 0,
      "explanation": "Coordinate the interruption. A service restart affects the spooler’s queues and does not necessarily clear stuck jobs.",
      "commandId": "ps-restart-spooler"
    },
    {
      "id": "q-ad-rights",
      "question": "What permits Unlock-ADAccount to unlock a specific AD DS user?",
      "options": [
        "Being a local administrator on any PC is sufficient",
        "Having the Microsoft Entra app installed is sufficient",
        "The ActiveDirectory module, domain connectivity and suitable delegated directory rights",
        "Running gpupdate twice"
      ],
      "answer": 2,
      "explanation": "Local elevation alone does not grant AD permissions. Verify the requester and target, use delegated rights, and investigate repeated lockouts.",
      "commandId": "ps-ad-unlock"
    }
  ],
  "workflows": [
    {
      "id": "inventory",
      "title": "Identify the device before changing it",
      "summary": "A short intake sequence for a new ticket.",
      "steps": [
        {
          "text": "Confirm the endpoint name and the account running the shell.",
          "commandIds": [
            "hostname",
            "whoami"
          ]
        },
        {
          "text": "Record the serial number, model and Windows version/build.",
          "commandIds": [
            "ps-serial",
            "ps-model",
            "run-winver"
          ]
        },
        {
          "text": "Capture the exact symptom, error text, start time and affected users. Compare last boot time when a restart is relevant.",
          "commandIds": [
            "ps-os"
          ]
        }
      ]
    },
    {
      "id": "network",
      "title": "A network resource will not open",
      "summary": "Separate configuration, name resolution and service reachability.",
      "steps": [
        {
          "text": "Check cable/Wi-Fi/VPN state and the active adapter’s address, gateway and DNS settings.",
          "commandIds": [
            "ipconfig-all",
            "ps-adapters"
          ]
        },
        {
          "text": "Test the real gateway or an approved reachable host. ICMP can be filtered, so interpret a failed ping carefully.",
          "commandIds": [
            "ping"
          ]
        },
        {
          "text": "Resolve the actual service hostname, then test its TCP port. Change 445 to the service port only when appropriate.",
          "commandIds": [
            "dns-lookup",
            "ps-port"
          ]
        },
        {
          "text": "If the path or VPN is suspect, inspect routing. If only a WinHTTP client fails, inspect its proxy. Escalate with the failing target and results.",
          "commandIds": [
            "route-print",
            "tracert",
            "winhttp-proxy"
          ]
        }
      ]
    },
    {
      "id": "shared-drive",
      "title": "A shared drive is missing or denied",
      "summary": "Keep the affected user’s context throughout the access test.",
      "steps": [
        {
          "text": "Resolve the file server and test TCP 445. A successful connection does not grant folder access.",
          "commandIds": [
            "dns-lookup",
            "ps-port"
          ]
        },
        {
          "text": "Check the approved UNC path using the affected account, then inspect that session’s mappings.",
          "commandIds": [
            "ps-path",
            "whoami",
            "mapped-drives"
          ]
        },
        {
          "text": "For access denied, collect the exact path/account and have share plus NTFS permissions checked. Inspect stored credential targets only when a wrong account is suspected.",
          "commandIds": [
            "whoami-groups",
            "stored-credential-list"
          ]
        },
        {
          "text": "If UNC access already works, create a temporary mapping on an unused letter. Remove only a verified stale mapping after closing its open files.",
          "commandIds": [
            "map-one-drive",
            "remove-one-mapping"
          ]
        }
      ]
    },
    {
      "id": "identity",
      "title": "Sign-in, domain or policy issue",
      "summary": "Establish join type before following an AD DS path.",
      "steps": [
        {
          "text": "Read the current user and device join state. Entra-only join does not mean the device belongs to an on-premises AD domain.",
          "commandIds": [
            "whoami",
            "device-join",
            "ps-model"
          ]
        },
        {
          "text": "For an AD member, confirm internal DNS/VPN and domain controller discovery. A channel status query is supporting evidence, not a fresh complete authentication test.",
          "commandIds": [
            "dns-ad-srv",
            "domain-controller",
            "secure-channel-query"
          ]
        },
        {
          "text": "Inspect the relevant user or computer Group Policy result. Save a report when escalation needs it.",
          "commandIds": [
            "user-policy",
            "computer-policy",
            "policy-report"
          ]
        },
        {
          "text": "Refresh Group Policy only for a relevant approved change. If an AD account is locked, verify identity and use the delegated account process.",
          "commandIds": [
            "policy-refresh",
            "ps-ad-user",
            "ps-ad-unlock"
          ]
        }
      ]
    },
    {
      "id": "printing",
      "title": "A printer or queue is stuck",
      "summary": "Match the user-facing queue to the actual driver, port and device.",
      "steps": [
        {
          "text": "Identify the queue, driver and port. Match PortName to the configured port address; some port types do not expose an IP here.",
          "commandIds": [
            "ps-printers",
            "ps-printerports"
          ]
        },
        {
          "text": "Inspect the queue and check paper, consumables, device errors and connectivity. A Windows queue alone cannot diagnose a hardware print-quality fault.",
          "commandIds": [
            "run-printers",
            "ps-printjobs"
          ]
        },
        {
          "text": "Cancel only a verified problem job with suitable permissions when cancellation is appropriate.",
          "commandIds": [
            "ps-remove-printjob"
          ]
        },
        {
          "text": "Check spooler status before considering a restart. Coordinate interruption for all affected queues, then verify a test print.",
          "commandIds": [
            "ps-service",
            "ps-restart-spooler"
          ]
        }
      ]
    },
    {
      "id": "performance",
      "title": "A PC is slow, freezing or restarting",
      "summary": "Observe the failure and correlate evidence before choosing a repair.",
      "steps": [
        {
          "text": "Observe resource use during the symptom and check available disk space.",
          "commandIds": [
            "run-taskmgr",
            "run-resources",
            "ps-volume"
          ]
        },
        {
          "text": "Compare the incident time with Reliability Monitor and relevant System/Application events.",
          "commandIds": [
            "run-reliability",
            "ps-event-errors",
            "run-eventvwr"
          ]
        },
        {
          "text": "For an identified device or driver problem, record model and driver details. A crash or error code alone does not establish a hardware diagnosis.",
          "commandIds": [
            "ps-model",
            "run-devmgmt"
          ]
        },
        {
          "text": "If an app must be ended, verify the current PID and save work first. Coordinate any restart and retain the diagnostic evidence.",
          "commandIds": [
            "cmd-find-process",
            "ps-stop-process",
            "cmd-restart-now"
          ]
        }
      ]
    },
    {
      "id": "windows-repair",
      "title": "Suspected Windows file corruption",
      "summary": "Choose a repair based on evidence and record each result.",
      "steps": [
        {
          "text": "Use an elevated shell. Check recorded component health or request a deeper scan when needed.",
          "commandIds": [
            "cmd-dism-check",
            "cmd-dism-scan"
          ]
        },
        {
          "text": "When repair is warranted, run DISM RestoreHealth. It may need Windows Update access or an approved compatible repair source.",
          "commandIds": [
            "cmd-dism-restore"
          ]
        },
        {
          "text": "After DISM succeeds, run SFC and read the final result. These commands do not diagnose every crash or repair user documents.",
          "commandIds": [
            "cmd-sfc-scan"
          ]
        },
        {
          "text": "Investigate persistent failures with logs. CHKDSK targets the file system; its online scan may perform repairs and is a separate decision.",
          "commandIds": [
            "cmd-chkdsk-scan"
          ]
        }
      ]
    },
    {
      "id": "time",
      "title": "The clock or meeting time is wrong",
      "summary": "Time zone, clock synchronization and app settings are separate layers.",
      "steps": [
        {
          "text": "Check the Windows time-zone ID and Date & time settings against the intended location.",
          "commandIds": [
            "time-zone",
            "run-datetime"
          ]
        },
        {
          "text": "Inspect the synchronization source and status. A time-zone error is not fixed merely by resynchronizing the clock.",
          "commandIds": [
            "time-status"
          ]
        },
        {
          "text": "Request synchronization only when that is the diagnosed issue. If just one app or meeting is wrong, also inspect that item’s time-zone/organizer settings.",
          "commandIds": [
            "time-resync"
          ]
        }
      ]
    }
  ]
};
