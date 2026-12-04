# Windows, CMD and PowerShell for IT support

Updated 2026-12-04 · 110 commands and tools · 20 to learn first · 30 practice questions · 8 troubleshooting paths.

[Open the interactive guide](https://wishyourbestcode.github.io/EnglishStudy/lessons/it-support/windows-cmd-powershell.html)

## How to use this guide

Use Windows Run (Win+R), Command Prompt, or Windows PowerShell as labelled. PowerShell examples use Windows PowerShell 5.1 as their baseline; optional Windows modules and RSAT requirements are identified. Windows tools and permissions can vary by edition and organization policy.

Replace the fictional domain ad.example.com, server files01.ad.example.com, documentation IPs 192.0.2.x, sample user alex, printer Support-Printer, process/job IDs and C:\Support paths with the correct approved values. Commands are examples, not instructions to run every item as a repair script.

Standard = a normal shell is normally sufficient. Administrator = run the indicated shell elevated. Depends = read the requirements for permissions. Opens a tool describes launching a console; subsequent actions can change settings. Read only commands can still contact servers or produce diagnostic logs. Creates a file and Changes files identify filesystem effects.

For user mappings and sign-in fields, retain the affected user’s context. Local administrator rights do not confer directory privileges. Save work and coordinate interruptions before disruptive commands.

CMD uses %TEMP%; PowerShell uses $env:TEMP. In Windows PowerShell, use sc.exe and where.exe explicitly for the native executables. Pipelines pass objects: Where-Object filters, Select-Object chooses properties, Sort-Object orders results, and $_ represents the current object.

The inventory examples use Get-CimInstance. Microsoft has removed WMIC from current Windows 11 releases; [WMI remains supported](https://learn.microsoft.com/en-us/windows/whats-new/removed-features).

## Learn these 20 first

1. **Identify the computer** (CMD): `hostname`
2. **Identify the current account** (CMD): `whoami`
3. **Read the device serial number** (PowerShell): `(Get-CimInstance Win32_BIOS).SerialNumber`
4. **Check manufacturer and model** (PowerShell): `Get-CimInstance Win32_ComputerSystem | Select-Object Manufacturer, Model, Name, Domain, PartOfDomain`
5. **Check the Windows version** (Windows Run): `winver`
6. **Open Device Manager** (Windows Run): `devmgmt.msc`
7. **View complete IP configuration** (CMD): `ipconfig /all`
8. **Test basic reachability** (CMD): `ping -n 4 192.0.2.1`
9. **Look up a DNS name** (CMD): `nslookup files01.ad.example.com`
10. **Test a TCP service port** (PowerShell): `Test-NetConnection -ComputerName files01.ad.example.com -Port 445`
11. **Check AD and Entra join state** (CMD): `dsregcmd /status`
12. **Locate an AD domain controller** (CMD): `nltest /dsgetdc:ad.example.com`
13. **Check applied user policy** (CMD): `gpresult /scope user /r`
14. **List mapped connections** (CMD): `net use`
15. **Check a Windows service** (PowerShell): `Get-Service -Name Spooler`
16. **List installed printers and drivers** (PowerShell): `Get-Printer | Select-Object Name, DriverName, PortName, PrinterStatus`
17. **Find configured printer addresses** (PowerShell): `Get-PrinterPort | Select-Object Name, PrinterHostAddress, PortNumber`
18. **Open Task Manager** (Windows Run): `taskmgr`
19. **Open Reliability Monitor** (Windows Run): `perfmon /rel`
20. **Read recent critical and error events** (PowerShell): `Get-WinEvent -FilterHashtable @{LogName='System'; Level=1,2; StartTime=(Get-Date).AddDays(-1)} -MaxEvents 30 | Select-Object TimeCreated, Id, ProviderName, Message`

## System

### Check the Windows version

**Windows Run · Standard · Opens a tool**

```text
winver
```

Opens the Windows version and OS build dialog.

- **Use when:** Confirm the version before investigating a Windows-specific issue.
- **Interpretation:** Record both the version and the OS build in the ticket.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows/client-management/client-tools/windows-version-search)

### Open System Information

**Windows Run · Standard · Opens a tool**

```text
msinfo32
```

Shows hardware, BIOS and operating-system details.

- **Use when:** Collect a fuller picture of an unfamiliar PC.
- **Interpretation:** Start with System Summary; compare the reported manufacturer and model.
- **Note:** Reports can contain identifying details. Review them before sharing externally.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/msinfo32)

### Open Task Manager

**Windows Run · Standard · Opens a tool**

```text
taskmgr
```

View running apps and resource use.

- **Use when:** Start here when a PC is slow or an app stops responding.
- **Interpretation:** Compare CPU, memory and disk activity while the problem happens.
- **Note:** Ctrl+Shift+Esc also opens Task Manager. Ending an app can lose unsaved work.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/server-core/server-core-administer#services-processes-and-performance-commands)

### Open Device Manager

**Windows Run · Depends · Opens a tool**

```text
devmgmt.msc
```

Inspect device status and driver details.

- **Use when:** Investigate a camera, dock, display, network adapter or USB device.
- **Interpretation:** Read the device status/error code and driver version before changing anything.
- **Note:** Viewing is different from changing a driver. Driver changes may require administrator rights or a restart.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/usbview)

### Open Programs and Features

**Windows Run · Depends · Opens a tool**

```text
appwiz.cpl
```

Lists traditional installed desktop programs.

- **Use when:** Find the installed edition or version before an app repair.
- **Interpretation:** This list is not a complete inventory of every Store or per-user app.
- **Note:** Uninstalling or repairing an app is a separate change; check its impact first.

[Microsoft documentation](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-R2-and-2012/hh831491(v=ws.11))

### Open System Properties

**Windows Run · Depends · Opens a tool**

```text
sysdm.cpl
```

Opens computer-name and advanced system settings.

- **Use when:** Inspect the computer name or domain/workgroup settings.
- **Interpretation:** Read current values before planning a membership change.
- **Note:** Renaming a PC or changing AD membership is an administrative change and can require a restart.

[Microsoft documentation](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-R2-and-2012/hh831491(v=ws.11))

### Open Resource Monitor

**Windows Run · Depends · Opens a tool**

```text
perfmon /res
```

Opens resource activity views.

- **Use when:** Investigate disk, CPU, memory or network activity in more detail.
- **Interpretation:** Look for the process active during the reported slowdown.
- **Note:** Elevation can expose more system/process information.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/perfmon)

### Open display settings

**Windows Run · Standard · Opens a tool**

```text
ms-settings:display
```

Opens Display settings.

- **Use when:** Check resolution or monitor arrangement.
- **Interpretation:** Choose the affected monitor.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings)

### Open camera permissions

**Windows Run · Standard · Opens a tool**

```text
ms-settings:privacy-webcam
```

Opens camera privacy settings.

- **Use when:** Check an app camera-access issue.
- **Interpretation:** Review permitted access.
- **Note:** Organization policy may control these options.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings)

### Open Computer Management

**Windows Run · Depends · Opens a tool**

```text
compmgmt.msc
```

Opens a console containing common computer administration tools.

- **Use when:** Inspect services, devices, shared folders or disks from one console.
- **Interpretation:** Select the relevant tool and review its current state before making a change.
- **Requirements:** Available tools vary by Windows edition and installed components; administrative operations require suitable permissions.
- **Note:** Opening the console does not change configuration. Actions inside its tools can affect accounts, services and data.

[Microsoft documentation](https://support.microsoft.com/en-us/windows/experience/system-configuration-tools-in-windows)

### Locate an executable

**CMD · Standard · Read only**

```text
where.exe notepad.exe
```

Search the current folder and PATH for matching executable files.

- **Use when:** Check which executable copies are discoverable or investigate command-not-found errors.
- **Interpretation:** Inspect every returned path; no match means this search found none, not that the app is uninstalled.
- **Requirements:** Windows 11; run in CMD.
- **Note:** Use where.exe in PowerShell too; plain where is an alias for Where-Object.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/where)

### Find a process and PID

**CMD · Standard · Read only**

```text
tasklist /FI "IMAGENAME eq notepad.exe"
```

List running processes whose image name is notepad.exe.

- **Use when:** Identify the relevant process before taking action.
- **Interpretation:** Read the PID and session; multiple matches can belong to different instances.
- **Requirements:** Windows 11; run in CMD.
- **Note:** A PID can change or be reused. Recheck it immediately before ending a process.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tasklist)

### Request that one process ends

**CMD · Depends · Disruptive**

```text
taskkill /PID 1234
```

Target one verified process by its process ID.

- **Use when:** An approved application needs to close and normal closing has failed.
- **Interpretation:** Read the result and verify whether the intended process exited.
- **Requirements:** 1234 is a placeholder. Verify the real PID and owner; other users' processes may require elevation.
- **Note:** Save work first: ending a process can lose unsaved data. This example omits /F; do not add force or target system processes casually.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/taskkill)

### Restart the local computer

**CMD · Depends · Disruptive**

```text
shutdown /r /t 0
```

Begin a restart without a countdown or explicit force option.

- **Use when:** An agreed troubleshooting step requires a restart.
- **Interpretation:** The computer restarts and the remote support connection drops.
- **Requirements:** Save work, close apps, coordinate other sessions and confirm reconnect access; shutdown rights are required.
- **Note:** No /f is included. /t 0 provides no cancellation window; changing the timeout to a positive value implicitly enables /f.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/shutdown)

### Cancel a pending shutdown timer

**CMD · Depends · Changes settings**

```text
shutdown /a
```

Abort a shutdown or restart that is still waiting in its timeout period.

- **Use when:** A timed shutdown was scheduled and should be cancelled before its countdown ends.
- **Interpretation:** Check for success or an error reporting that no shutdown is pending.
- **Requirements:** A pending shutdown timeout and sufficient local rights.
- **Note:** Run separately during the countdown. This cannot reliably stop a restart already underway or cancel every update/restart mechanism.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/shutdown)

### Read the device serial number

**PowerShell · Standard · Read only**

```powershell
(Get-CimInstance Win32_BIOS).SerialNumber
```

A warranty request, asset record, or remote support ticket needs the serial number.

- **Use when:** A warranty request, asset record, or remote support ticket needs the serial number.
- **Interpretation:** Returns the serial string reported by the manufacturer.
- **Requirements:** Windows PowerShell 5.1 on Windows 11.
- **Note:** A blank or generic value can mean the firmware has not supplied a useful serial number. Prefer this to WMIC.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows/win32/cimwin32prov/win32-bios)

### Check manufacturer and model

**PowerShell · Standard · Read only**

```powershell
Get-CimInstance Win32_ComputerSystem | Select-Object Manufacturer, Model, Name, Domain, PartOfDomain
```

Identify the correct driver, support article, or domain membership.

- **Use when:** Identify the correct driver, support article, or domain membership.
- **Interpretation:** Model identifies the hardware; PartOfDomain indicates AD DS membership.
- **Requirements:** Windows PowerShell 5.1 on Windows 11.
- **Note:** Domain can show a workgroup name. These properties do not establish Microsoft Entra join status; use dsregcmd /status for that.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows/win32/cimwin32prov/win32-computersystem)

### Identify the processor

**PowerShell · Standard · Read only**

```powershell
Get-CimInstance Win32_Processor | Select-Object Name, NumberOfCores, NumberOfLogicalProcessors
```

Document specifications or check a software requirement.

- **Use when:** Document specifications or check a software requirement.
- **Interpretation:** Name gives the CPU model; cores and logical processors describe the CPU resources.
- **Requirements:** Windows PowerShell 5.1 on Windows 11.
- **Note:** Use the model with the manufacturer's specification page; this output alone does not tell you the PC's purchase date.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows/win32/cimwin32prov/win32-processor)

### Inspect installed RAM modules

**PowerShell · Standard · Read only**

```powershell
Get-CimInstance Win32_PhysicalMemory | Select-Object DeviceLocator, Manufacturer, PartNumber, @{Name='GB';Expression={[math]::Round($_.Capacity / 1GB, 1)}}, ConfiguredClockSpeed
```

Investigate low memory or prepare a compatible RAM replacement.

- **Use when:** Investigate low memory or prepare a compatible RAM replacement.
- **Interpretation:** Each row is a memory device reported by firmware; GB converts capacity from bytes.
- **Requirements:** Windows PowerShell 5.1 on Windows 11.
- **Note:** Firmware may omit part numbers or slot information. Confirm hardware serviceability before ordering.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows/win32/cimwin32prov/win32-physicalmemory)

### Read OS build and last boot time

**PowerShell · Standard · Read only**

```powershell
Get-CimInstance Win32_OperatingSystem | Select-Object Caption, Version, BuildNumber, LastBootUpTime
```

Record the Windows version and determine whether the system actually restarted.

- **Use when:** Record the Windows version and determine whether the system actually restarted.
- **Interpretation:** LastBootUpTime is the current Windows kernel's start time.
- **Requirements:** Windows PowerShell 5.1 on Windows 11.
- **Note:** Fast Startup can preserve the kernel across shutdown and power-on. A Restart creates a fresh boot.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows/win32/cimwin32prov/win32-operatingsystem)

### Check disk space

**PowerShell · Depends · Read only**

```powershell
Get-Volume | Where-Object DriveLetter | Select-Object DriveLetter, FileSystemLabel, HealthStatus, @{Name='FreeGB';Expression={[math]::Round($_.SizeRemaining / 1GB, 1)}}, @{Name='SizeGB';Expression={[math]::Round($_.Size / 1GB, 1)}}
```

A device is slow, an update fails, or an application cannot save files.

- **Use when:** A device is slow, an update fails, or an application cannot save files.
- **Interpretation:** Compare FreeGB with SizeGB for each mounted volume.
- **Requirements:** Windows Storage module; provider or endpoint policy may require elevation.
- **Note:** HealthStatus is a storage status indicator; a healthy value does not rule out every hardware fault.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/storage/get-volume?view=windowsserver2025-ps)

### List reported Windows hotfixes

**PowerShell · Standard · Read only**

```powershell
Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 10 HotFixID, Description, InstalledOn
```

Check whether a particular Windows servicing update is reported.

- **Use when:** Check whether a particular Windows servicing update is reported.
- **Interpretation:** Returns updates exposed by Win32_QuickFixEngineering.
- **Requirements:** Windows PowerShell 5.1 on Windows 11.
- **Note:** This is not a complete update, driver, Microsoft Store, or application inventory. Cross-check Windows Update history when an update is absent.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-hotfix?view=powershell-5.1)

### Check BitLocker protection status

**PowerShell · Administrator · Read only**

```powershell
Get-BitLockerVolume -MountPoint 'C:' | Select-Object MountPoint, VolumeStatus, ProtectionStatus, EncryptionPercentage
```

Verify drive encryption status before maintenance or escalation.

- **Use when:** Verify drive encryption status before maintenance or escalation.
- **Interpretation:** VolumeStatus describes encryption; ProtectionStatus shows whether protection is active.
- **Requirements:** Windows BitLocker module and a supported edition/configuration; run elevated.
- **Note:** A fully encrypted volume can have protection suspended. This selected output does not display recovery passwords.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/bitlocker/get-bitlockervolume?view=windowsserver2025-ps)


## Network

### Open network adapters

**Windows Run · Depends · Opens a tool**

```text
ncpa.cpl
```

Opens Network Connections.

- **Use when:** Inspect the active Ethernet, Wi-Fi or VPN adapter.
- **Interpretation:** Check the adapter status and configured IP/DNS details.
- **Note:** Disabling or changing the active adapter can disconnect your remote support session.

[Microsoft documentation](https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/disconnect-incoming-vpn-connection)

### Open Remote Desktop Connection

**Windows Run · Standard · Opens a tool**

```text
mstsc
```

Opens the Remote Desktop client.

- **Use when:** Connect to a computer you are authorized to support.
- **Interpretation:** Enter its approved host name; verify you selected the correct target.
- **Requirements:** The target must support and allow RDP, be reachable, and grant your account access.
- **Note:** Opening the client does not enable Remote Desktop on the target.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/mstsc)

### View complete IP configuration

**CMD · Standard · Read only**

```text
ipconfig /all
```

See addresses, gateway, DNS servers and DHCP details.

- **Use when:** Start here for connectivity problems.
- **Interpretation:** Check the active adapter, subnet, gateway and DNS.
- **Requirements:** Windows 11; run in CMD.
- **Note:** PowerShell alternative: Get-NetIPConfiguration.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig)

### Test basic reachability

**CMD · Standard · Read only**

```text
ping -n 4 192.0.2.1
```

Send four ICMP echo requests.

- **Use when:** Test the actual gateway or a known host.
- **Interpretation:** Replies show ICMP reachability; failure can mean ICMP is filtered, not that the service is down.
- **Requirements:** Windows 11; run in CMD.
- **Note:** Replace 192.0.2.1 with the real gateway. For an application, also test its TCP port using Test-NetConnection.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ping)

### Trace the network path

**CMD · Standard · Read only**

```text
tracert -d 192.0.2.10
```

Show responding routers toward a destination.

- **Use when:** Investigate where routed connectivity may be failing.
- **Interpretation:** Asterisks mean no reply to that probe. A router can still forward traffic without replying.
- **Requirements:** Windows 11; run in CMD.
- **Note:** Replace the documentation IP. -d skips reverse-DNS lookups. Traceroute alone does not prove which router is faulty.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tracert)

### List ports and process IDs

**CMD · Standard · Read only**

```text
netstat -ano
```

Show local connections, listeners and owning process IDs.

- **Use when:** Find which process owns a port or whether an application is listening.
- **Interpretation:** LISTENING is a local listener; ESTABLISHED is an existing TCP connection. Match the PID in Task Manager.
- **Requirements:** Windows 11; run in CMD.
- **Note:** PowerShell: Get-NetTCPConnection. A local listener does not prove remote clients can reach it.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netstat)

### Inspect routing

**CMD · Standard · Read only**

```text
route print
```

Display IPv4/IPv6 routes and interface indexes.

- **Use when:** Check VPN routing or the selected default gateway.
- **Interpretation:** Find the route matching the destination; a more specific prefix normally beats a less specific route.
- **Requirements:** Windows 11; run in CMD.
- **Note:** This command only displays routes. Do not add or delete routes without understanding the affected traffic.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/route_ws2008)

### Inspect the IPv4 neighbour cache

**CMD · Standard · Read only**

```text
arp -a
```

Show learned IP-to-MAC mappings.

- **Use when:** Check an on-link neighbour or gateway after contacting it.
- **Interpretation:** Entries are per interface. For an off-subnet destination, ARP normally learns the next-hop gateway IP/MAC, not the remote host MAC.
- **Requirements:** Windows 11; run in CMD.
- **Note:** This is a cache, not a complete device inventory. PowerShell: Get-NetNeighbor.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/arp)

### Inspect the Wi-Fi connection

**CMD · Depends · Read only**

```text
netsh wlan show interfaces
```

Show wireless interface and connection details.

- **Use when:** Investigate wireless disconnects, signal or wrong SSID.
- **Interpretation:** Check connection state, SSID, channel and signal where reported. Link rate is not an internet speed test.
- **Requirements:** A wireless adapter and WLAN AutoConfig; some Windows builds/policies restrict location-related details.
- **Note:** If access is denied, follow the device privacy/policy settings; do not disable organizational protections.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netsh-wlan)

### Inspect the WinHTTP proxy

**CMD · Standard · Read only**

```text
netsh winhttp show proxy
```

Display the WinHTTP proxy configuration.

- **Use when:** An application or Windows service cannot connect while a browser works.
- **Interpretation:** Compare the configured proxy and bypass list with the approved network setup.
- **Requirements:** Windows 11; run in CMD.
- **Note:** WinHTTP settings are not a complete view of every browser or user proxy configuration.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netsh-winhttp)

### Renew one DHCP adapter

**CMD · Administrator · Disruptive**

```text
ipconfig /renew "Ethernet"
```

Request a renewed DHCP configuration for the named adapter.

- **Use when:** Refresh a DHCP lease.
- **Interpretation:** Recheck the IP configuration afterward.
- **Requirements:** DHCP-enabled adapter named Ethernet; substitute its actual name.
- **Note:** May interrupt remote connectivity. Avoid /release during unattended remote support.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig)

### Inspect network configuration

**PowerShell · Standard · Read only**

```powershell
Get-NetIPConfiguration -All
```

Identify the active interface, IP address, gateway, and DNS servers.

- **Use when:** Identify the active interface, IP address, gateway, and DNS servers.
- **Interpretation:** -All includes virtual and disconnected interfaces, useful when a VPN is involved.
- **Requirements:** Windows PowerShell 5.1 on Windows 11.
- **Note:** Compare the interface and gateway with the expected network. Merely having an IP address does not prove connectivity.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-netipconfiguration?view=windowsserver2025-ps)

### Test a TCP service port

**PowerShell · Standard · Read only**

```powershell
Test-NetConnection -ComputerName files01.ad.example.com -Port 445
```

Check network reachability to an SMB file server.

- **Use when:** Check network reachability to an SMB file server.
- **Interpretation:** TcpTestSucceeded: True means a TCP connection to port 445 succeeded.
- **Requirements:** Replace the fictional hostname. Use the relevant TCP port, such as 443 for HTTPS or 3389 for RDP.
- **Note:** It does not prove the share exists, credentials work, or permissions are correct. This command tests TCP, not UDP.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection?view=windowsserver2025-ps)

### Check network adapter status

**PowerShell · Standard · Read only**

```powershell
Get-NetAdapter | Select-Object Name, InterfaceDescription, Status, LinkSpeed, MacAddress
```

An Ethernet, Wi-Fi, or VPN adapter is not behaving as expected.

- **Use when:** An Ethernet, Wi-Fi, or VPN adapter is not behaving as expected.
- **Interpretation:** Status shows the reported link state and LinkSpeed shows the negotiated connection rate.
- **Requirements:** Windows PowerShell 5.1 on Windows 11.
- **Note:** LinkSpeed is not an internet speed test. -IncludeHidden can reveal additional adapters.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/netadapter/get-netadapter?view=windowsserver2025-ps)

### Find listening TCP ports and owners

**PowerShell · Standard · Read only**

```powershell
Get-NetTCPConnection -State Listen | Select-Object LocalAddress, LocalPort, OwningProcess
```

Determine whether a local service is listening on its expected port.

- **Use when:** Determine whether a local service is listening on its expected port.
- **Interpretation:** OwningProcess is the PID; inspect it with Get-Process -Id followed by that number.
- **Requirements:** Windows PowerShell 5.1 on Windows 11.
- **Note:** A listener does not establish firewall reachability or application health.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-nettcpconnection?view=windowsserver2025-ps)


## DNS

### Look up a DNS name

**CMD · Standard · Read only**

```text
nslookup files01.ad.example.com
```

Query the configured DNS server.

- **Use when:** A server works by IP but fails by name, or you suspect a wrong DNS record.
- **Interpretation:** Check both the responding DNS server and returned address. NXDOMAIN means that server reports the name does not exist.
- **Requirements:** Windows 11; run in CMD.
- **Note:** Replace the fictional name. A successful DNS lookup does not prove the application is reachable.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/nslookup)

### Compare a specific DNS server

**CMD · Standard · Read only**

```text
nslookup files01.ad.example.com 192.0.2.53
```

Send the lookup to a chosen DNS server.

- **Use when:** Compare DNS answers or test an approved internal DNS server directly.
- **Interpretation:** Different answers can point to split DNS, stale records or different server configurations.
- **Requirements:** Replace both the fictional hostname and documentation DNS-server IP.
- **Note:** Use the organization's internal DNS for AD names. Public DNS normally cannot resolve private AD records.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/nslookup)

### Look up AD controller records

**CMD · Standard · Read only**

```text
nslookup -type=SRV _ldap._tcp.dc._msdcs.ad.example.com
```

Query the SRV records used for AD DS controller discovery.

- **Use when:** The workstation cannot locate a domain controller.
- **Interpretation:** Expect SRV targets and ports for domain controllers; then verify those target names resolve and are reachable.
- **Requirements:** AD DS domain DNS name and access to its internal DNS.
- **Note:** Replace ad.example.com. This applies to AD DS, not Entra-only device join.

[Microsoft documentation](https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/verify-srv-dns-records-have-been-created)

### Inspect cached DNS results

**CMD · Standard · Read only**

```text
ipconfig /displaydns
```

Display the local resolver cache.

- **Use when:** Suspect stale local DNS results.
- **Interpretation:** Compare cached entries with a fresh query.
- **Requirements:** Windows 11; run in CMD.
- **Note:** Local cache only.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig)

### Clear the local DNS cache

**CMD · Administrator · Changes settings**

```text
ipconfig /flushdns
```

Discard cached resolver entries.

- **Use when:** After confirming stale local cache entries.
- **Interpretation:** Repeat the lookup and application test.
- **Requirements:** Windows 11; run in CMD.
- **Note:** Does not repair DNS server records or change configured DNS servers.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig)

### Request DNS registration

**CMD · Administrator · Changes settings**

```text
ipconfig /registerdns
```

Request dynamic registration of this computer's DNS names/addresses.

- **Use when:** Investigate missing dynamic registration.
- **Interpretation:** Check registration events and query DNS afterward.
- **Requirements:** Dynamic DNS registration must be supported and permitted.
- **Note:** Different from /flushdns; this requests a server-side record update.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig)

### Query a DNS record

**PowerShell · Standard · Read only**

```powershell
Resolve-DnsName -Name files01.ad.example.com -Type A -DnsOnly
```

Check whether a server name resolves through DNS.

- **Use when:** Check whether a server name resolves through DNS.
- **Interpretation:** Returns the IPv4 addresses from the DNS query or a diagnostic error.
- **Requirements:** Windows DnsClient module; use the real approved hostname and expected DNS/VPN connection.
- **Note:** Replace the fictional hostname. A correct DNS answer does not prove the service is reachable.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/dnsclient/resolve-dnsname?view=windowsserver2025-ps)


## Identity

### Open work or school accounts

**Windows Run · Standard · Opens a tool**

```text
ms-settings:workplace
```

Opens Access work or school.

- **Use when:** Inspect organization connections.
- **Interpretation:** Read the connection details.
- **Note:** Disconnecting an account is a separate administrative decision.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings)

### Identify the computer

**CMD · Standard · Read only**

```text
hostname
```

Display the computer's host name.

- **Use when:** Record the device name in a ticket or locate its management record.
- **Interpretation:** Compare with the intended endpoint before making changes.
- **Requirements:** Windows 11; run in CMD.
- **Note:** This identifies the current computer; it does not show its serial number or prove domain membership.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/hostname)

### Identify the current account

**CMD · Standard · Read only**

```text
whoami
```

Show the security context running this shell.

- **Use when:** Check whether the session is running as the user, an admin or another account.
- **Interpretation:** DOMAIN\user, COMPUTER\user or another account prefix identifies this process's account.
- **Requirements:** Windows 11; run in CMD.
- **Note:** An elevated shell opened with different credentials reports that administrator, not the desktop user.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/whoami)

### Inspect the current access token

**CMD · Standard · Read only**

```text
whoami /groups
```

List groups present in this sign-in token.

- **Use when:** Investigate why a user is or is not receiving access.
- **Interpretation:** Read group attributes too: membership marked deny-only does not grant access in this token.
- **Requirements:** Windows 11; run in CMD.
- **Note:** Recent directory membership changes may require a new sign-in token. This is not a live query of every AD group.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/whoami)

### Read the user DNS domain variable

**CMD · Standard · Read only**

```text
echo %USERDNSDOMAIN%
```

Display the DNS domain recorded for this sign-in environment.

- **Use when:** Quickly identify the user's AD DNS domain while collecting context.
- **Interpretation:** An unset variable or a local sign-in is not proof that the computer is unjoined.
- **Requirements:** CMD; this variable is normally populated for AD domain sign-in.
- **Note:** PowerShell syntax: $env:USERDNSDOMAIN. Verify device membership with dsregcmd /status or Get-CimInstance Win32_ComputerSystem.

[Microsoft documentation](https://learn.microsoft.com/en-us/exchange/disjoint-namespace-scenarios-exchange-2013-help)

### Locate an AD domain controller

**CMD · Administrator · Read only**

```text
nltest /dsgetdc:ad.example.com
```

Ask the domain controller locator for a controller.

- **Use when:** Troubleshoot domain discovery, sign-in or Group Policy.
- **Interpretation:** Check the returned DC, address, site and flags. Discovery failure can involve DNS or network access.
- **Requirements:** AD DS connectivity; nltest must be available (RSAT AD DS tools if needed).
- **Note:** Use the real AD DNS name. This is not an Entra join command.

[Microsoft documentation](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/cc731935(v=ws.11))

### Read the last secure-channel status

**CMD · Administrator · Read only**

```text
nltest /sc_query:ad.example.com
```

Query the Netlogon channel's most recently used status.

- **Use when:** Collect evidence about an AD member's trust problem.
- **Interpretation:** NERR_Success describes the reported status; this is not a fresh full authentication test.
- **Requirements:** AD DS domain member; nltest available; internal domain reachable.
- **Note:** For a current member-workstation test use PowerShell Test-ComputerSecureChannel. Do not treat /sc_verify as read only: it may rebuild a failed channel.

[Microsoft documentation](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/cc731935(v=ws.11))

### Check AD and Entra join state

**CMD · Standard · Read only**

```text
dsregcmd /status
```

Display device registration and user SSO status.

- **Use when:** Investigate wrong join type, Microsoft 365 sign-in or SSO.
- **Interpretation:** AzureAdJoined YES + DomainJoined YES means hybrid; YES + NO means Entra joined. WorkplaceJoined is user registration.
- **Requirements:** Run as the affected signed-in user for user/SSO fields.
- **Note:** Elevating can distort user-context results. AzureAdPrt describes that user's PRT; MDM URLs alone do not prove Intune enrollment.

[Microsoft documentation](https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-device-dsregcmd)

### Inspect an AD user account

**CMD · Depends · Read only**

```text
net user alex /domain
```

Read basic account information from the domain.

- **Use when:** Check account status, expiry information or listed group memberships.
- **Interpretation:** Read Account active and expiry fields; capture the exact error if the query fails.
- **Requirements:** AD DS connectivity and permission to read the account; replace alex.
- **Note:** Without /domain it queries the local account database. This does not query Entra-only users and is not a complete lockout investigation.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/net-user)

### Inspect cached Kerberos tickets

**CMD · Standard · Read only**

```text
klist
```

Show tickets cached in the current sign-in session.

- **Use when:** Investigate AD SSO or access using stale credentials.
- **Interpretation:** Check client/server principals and ticket expiry. No tickets alone does not prove a broken account.
- **Requirements:** Run as the affected user; Kerberos is relevant to the service being tested.
- **Note:** Displaying your own tickets is read only. Purging tickets changes authentication state and is not included here.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/klist)

### Inspect an AD DS user account

**PowerShell · Depends · Read only**

```powershell
Get-ADUser -Identity 'alex' -Properties LockedOut, PasswordLastSet, PasswordExpired | Select-Object SamAccountName, Enabled, LockedOut, PasswordLastSet, PasswordExpired
```

Investigate an on-premises domain account login issue.

- **Use when:** Investigate an on-premises domain account login issue.
- **Interpretation:** Shows account state and password-related properties for one user.
- **Requirements:** Optional: RSAT ActiveDirectory module, access to a domain controller, and directory read permissions. Local elevation alone does not grant AD rights.
- **Note:** Replace the fictional account. AD DS state is not the same as Microsoft Entra sign-in or smart lockout state.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/activedirectory/get-aduser?view=windowsserver2025-ps)

### Find locked AD DS user accounts

**PowerShell · Depends · Read only**

```powershell
Search-ADAccount -LockedOut -UsersOnly | Select-Object SamAccountName, DistinguishedName
```

Check which on-premises user accounts are currently reported locked.

- **Use when:** Check which on-premises user accounts are currently reported locked.
- **Interpretation:** Returns locked user accounts visible within the selected domain context.
- **Requirements:** Optional: RSAT ActiveDirectory module, domain connectivity, and directory read permissions.
- **Note:** Use -SearchBase to narrow to your delegated OU when appropriate. Investigate repeated lockouts rather than repeatedly unlocking.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/activedirectory/search-adaccount?view=windowsserver2025-ps)

### Unlock one verified AD DS account

**PowerShell · Depends · Changes settings**

```powershell
Unlock-ADAccount -Identity 'alex' -Confirm
```

An authorized, identity-verified support request requires unlocking a specific domain account.

- **Use when:** An authorized, identity-verified support request requires unlocking a specific domain account.
- **Interpretation:** Clears the AD DS lockout for that account; confirm its state afterward.
- **Requirements:** Optional: RSAT ActiveDirectory module, domain connectivity, and delegated unlock rights for the target account.
- **Note:** Replace the fictional user. This does not reset the password or resolve the source of repeated failed sign-ins.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/activedirectory/unlock-adaccount?view=windowsserver2025-ps)


## Policy

### Check applied user policy

**CMD · Standard · Read only**

```text
gpresult /scope user /r
```

Show the current user's Group Policy summary.

- **Use when:** A user setting, drive mapping or policy is missing.
- **Interpretation:** Look for applied and denied GPOs plus filtering reasons.
- **Requirements:** Windows 11; run in CMD.
- **Note:** Run as the affected user. This reports Group Policy, not all Intune configuration.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/gpresult)

### Check applied computer policy

**CMD · Administrator · Read only**

```text
gpresult /scope computer /r
```

Show the computer's Group Policy summary.

- **Use when:** A device setting is missing or differs from other computers.
- **Interpretation:** Check applied/denied GPOs and the reported policy processing context.
- **Requirements:** Windows 11; run in CMD.
- **Note:** A user-scope result and computer-scope result answer different questions.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/gpresult)

### Save a policy report

**CMD · Administrator · Creates a file**

```text
gpresult /h "%TEMP%\gpresult.html"
```

Write Group Policy results as an HTML report.

- **Use when:** Attach detailed policy evidence to a support ticket.
- **Interpretation:** Open the generated report and inspect the relevant setting.
- **Requirements:** Windows 11; run in CMD.
- **Note:** Creates a report; choose a new filename if it already exists. Add /user EXAMPLE\alex when targeting that user. On ARM64, /h needs the SysWOW64 executable.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/gpresult)

### Refresh Group Policy

**CMD · Depends · Changes settings**

```text
gpupdate /force
```

Reapply Group Policy settings.

- **Use when:** An approved GPO change needs to be processed again.
- **Interpretation:** Read whether user/computer processing succeeded; investigate errors before repeating.
- **Requirements:** AD policies require DC connectivity; run in the intended user context.
- **Note:** Some settings need logoff/restart. This does not force an Intune sync.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/gpupdate)


## Files

### Open Disk Management

**Windows Run · Administrator · Opens a tool**

```text
diskmgmt.msc
```

Inspect disks, volumes and partitions.

- **Use when:** Investigate a drive that is missing from File Explorer.
- **Interpretation:** Look at online/offline status, drive letters and allocated space.
- **Note:** Do not initialize, format or delete a volume just to make a missing drive appear; those actions can destroy data.

[Microsoft documentation](https://support.microsoft.com/en-us/windows/experience/storage-filemanagement/disk-management-in-windows)

### List mapped connections

**CMD · Standard · Read only**

```text
net use
```

Show network mappings for this sign-in context.

- **Use when:** A mapped drive is missing or connected to the wrong share.
- **Interpretation:** Compare local drive letters, remote UNC paths and status.
- **Requirements:** Windows 11; run in CMD.
- **Note:** Use the affected user's normal shell. Elevated and standard sessions can have different mappings.

[Microsoft documentation](https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/mapped-drives-not-available-from-elevated-command)

### Map one network share

**CMD · Standard · Changes settings**

```text
net use Z: "\\files01.ad.example.com\Shared" /persistent:no
```

Connect an unused drive letter using the current account.

- **Use when:** The approved share works by UNC and the user needs a temporary mapping.
- **Interpretation:** Open Z: and verify access. A successful TCP 445 test alone does not prove share or NTFS permissions.
- **Requirements:** Replace the fictional UNC; Z: must be unused; user needs access.
- **Note:** Run as the affected user. /persistent:no avoids restoring this mapping next sign-in. Never embed a password in a saved command.

[Microsoft documentation](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/gg651155(v=ws.11))

### Remove one drive mapping

**CMD · Standard · Disruptive**

```text
net use Z: /delete
```

Disconnect the specified mapped drive.

- **Use when:** Remove a confirmed stale mapping before recreating it.
- **Interpretation:** Verify Z: is the affected mapping first; check net use afterward.
- **Requirements:** Close files and applications using Z:; run as the affected user.
- **Note:** This disconnects access and can interrupt open files. Avoid net use * /delete as a routine fix.

[Microsoft documentation](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/gg651155(v=ws.11))

### List stored credential targets

**CMD · Standard · Read only**

```text
cmdkey /list
```

List stored credential targets and account names.

- **Use when:** Investigate a share or remote connection using an unexpected saved account.
- **Interpretation:** Match the exact target and username. Stored passwords are not displayed.
- **Requirements:** Windows 11; run in CMD.
- **Note:** Run as the affected user. Inspect first; deleting an unrelated credential can break another connection.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cmdkey)

### Change the working folder

**CMD · Standard · Read only**

```text
cd /d "%USERPROFILE%"
```

Move this CMD session to the current account's profile.

- **Use when:** Navigate before running commands with relative paths.
- **Interpretation:** The prompt changes to the profile folder; /d switches drive as well as directory.
- **Requirements:** Windows 11; run in CMD.
- **Note:** CMD syntax. In PowerShell use Set-Location $env:USERPROFILE; cd /d is not equivalent there.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cd)

### List all folder entries

**CMD · Standard · Read only**

```text
dir /a
```

Show files and directories, including hidden and system items.

- **Use when:** Check whether an expected file exists in the current folder.
- **Interpretation:** Read names, sizes and timestamps; /a does not search subfolders.
- **Requirements:** CMD and permission to list the current directory.
- **Note:** PowerShell equivalent: Get-ChildItem -Force. Listing a protected folder may still be denied.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/dir)

### Create a support working folder

**CMD · Standard · Changes files**

```text
mkdir "%TEMP%\IT-Support"
```

Create a folder inside the current account's temporary directory.

- **Use when:** Prepare a destination for temporary diagnostic files.
- **Interpretation:** Verify the folder exists; an already-existing-directory message does not mean its contents were deleted.
- **Requirements:** Windows 11; run in CMD.
- **Note:** Creates a directory. Temporary storage can be cleaned automatically; move needed evidence to the approved ticket location.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/mkdir)

### Copy one file with an overwrite prompt

**CMD · Standard · Changes files**

```text
copy /-Y "C:\Support\sample.txt" "%TEMP%\IT-Support\sample.txt"
```

Copy a sample file while prompting before replacing an existing destination.

- **Use when:** Copy a known, approved file for troubleshooting.
- **Interpretation:** Check the copied-file count and any prompt; /-Y asks only when the destination file already exists.
- **Requirements:** Create IT-Support first. Replace the fictional source with an existing permitted file.
- **Note:** CMD syntax. Confirm both paths before answering an overwrite prompt; PowerShell uses Copy-Item with different options.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/copy)

### Preview a folder copy

**CMD · Standard · Read only**

```text
robocopy "C:\Support\Sample" "%TEMP%\IT-Support\CopyPreview" /E /L /R:1 /W:1
```

List what Robocopy would process without copying or deleting files.

- **Use when:** Review source, destination and differences before a real folder copy.
- **Interpretation:** /L is a dry run; /E includes empty subfolders. Exit codes 0–7 are nonfailure combinations; 8 or higher indicates a failure.
- **Requirements:** Replace the fictional source with an existing permitted folder; verify both paths.
- **Note:** /R:1 /W:1 limits retries to one with a one-second wait. Removing /L makes changes. Avoid /MIR: in a real run it can delete destination-only files.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy)

### Find matching log lines

**CMD · Standard · Read only**

```text
findstr /I /C:"error" "C:\Support\app.log"
```

Search a log for error, ignoring letter case.

- **Use when:** Locate relevant messages before examining nearby context.
- **Interpretation:** Matching lines print to the console; no match does not prove the application is healthy.
- **Requirements:** Replace the fictional log path with an existing readable text log.
- **Note:** /I ignores case and /C searches the specified phrase. PowerShell Select-String is useful for richer log searches.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/findstr)

### Test whether a shared path is reachable

**PowerShell · Standard · Read only**

```powershell
Test-Path -LiteralPath '\\files01.ad.example.com\Shared'
```

A mapped drive or shared folder is missing.

- **Use when:** A mapped drive or shared folder is missing.
- **Interpretation:** True means the path exists and is visible to the current session.
- **Requirements:** Replace the fictional server/share with the authorized path. Network/VPN access and permissions are required.
- **Note:** False is not a complete diagnosis. Also check name resolution, TCP 445, credentials, share name, and NTFS/share permissions.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/test-path?view=powershell-5.1)

### List files in a folder

**PowerShell · Standard · Read only**

```powershell
Get-ChildItem -LiteralPath "$env:TEMP" -File | Select-Object Name, Length, LastWriteTime
```

Find a recent log or check files before deciding what to clean up.

- **Use when:** Find a recent log or check files before deciding what to clean up.
- **Interpretation:** Lists files in the current user's temporary folder, with sizes in bytes.
- **Requirements:** Windows PowerShell 5.1 on Windows 11.
- **Note:** This does not delete files. Use a specific folder when investigating a ticket.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-childitem?view=powershell-5.1)

### Verify a downloaded file's hash

**PowerShell · Standard · Read only**

```powershell
Get-FileHash -LiteralPath 'C:\Support\installer.exe' -Algorithm SHA256
```

Check that an installer matches a trusted published checksum.

- **Use when:** Check that an installer matches a trusted published checksum.
- **Interpretation:** Compare the Hash value with the publisher's SHA256 value.
- **Requirements:** Replace the example path; obtain the expected hash from the trusted publisher.
- **Note:** A matching hash establishes matching content, not whether an unknown publisher or program is trustworthy.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash?view=powershell-5.1)


## Services

### Open the Services console

**Windows Run · Depends · Opens a tool**

```text
services.msc
```

View service status and startup type.

- **Use when:** Inspect a background service such as Print Spooler.
- **Interpretation:** Compare its current status with the application requirements.
- **Note:** Opening the console is observational. Starting, stopping or reconfiguring a service requires suitable permissions and can affect users.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows/application-management/per-user-services-in-windows)

### Query the print spooler service

**CMD · Standard · Read only**

```text
sc.exe query Spooler
```

Display the Spooler service state and status codes.

- **Use when:** Collect evidence when printing is unavailable.
- **Interpretation:** RUNNING means the service runs; it does not prove the printer or print queue is healthy.
- **Requirements:** Permission to query the local Spooler service; normally available to standard users.
- **Note:** Use sc.exe explicitly. In Windows PowerShell, sc is an alias for Set-Content and can write a file instead.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/sc-query)

### Check a Windows service

**PowerShell · Standard · Read only**

```powershell
Get-Service -Name Spooler
```

Printing is unavailable and you need to check the spooler.

- **Use when:** Printing is unavailable and you need to check the spooler.
- **Interpretation:** Status shows Running or Stopped; Name is the service name used in commands.
- **Requirements:** Windows PowerShell 5.1 on Windows 11.
- **Note:** Check dependencies and the reason for a stopped service before changing it. Not every stopped service is faulty.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-service?view=powershell-5.1)

### Find processes using memory

**PowerShell · Standard · Read only**

```powershell
Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 10 Id, ProcessName, @{Name='WorkingSetMB';Expression={[math]::Round($_.WorkingSet64 / 1MB, 1)}}
```

Investigate a slow device or identify the PID of an application.

- **Use when:** Investigate a slow device or identify the PID of an application.
- **Interpretation:** Shows the ten largest current working sets.
- **Requirements:** Windows PowerShell 5.1 on Windows 11.
- **Note:** This is a snapshot. If you display the CPU property separately, it is accumulated CPU seconds, not current CPU percentage.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-process?view=powershell-5.1)

### Stop one confirmed stuck process

**PowerShell · Depends · Disruptive**

```powershell
Stop-Process -Id 1234 -Confirm
```

An application is unresponsive and normal closure has failed.

- **Use when:** An application is unresponsive and normal closure has failed.
- **Interpretation:** Terminates the process with the specified PID after confirmation.
- **Requirements:** Confirm the app and PID using Get-Process. Stopping another user's process normally requires elevation.
- **Note:** Replace 1234 with the verified current PID. Unsaved work can be lost; do not target system or security processes.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/stop-process?view=powershell-5.1)


## Printers

### Open printer settings

**Windows Run · Standard · Opens a tool**

```text
ms-settings:printers
```

Opens Printers & scanners.

- **Use when:** Inspect installed queues.
- **Interpretation:** Select the affected printer.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings)

### Restart the Print Spooler

**PowerShell · Administrator · Disruptive**

```powershell
Restart-Service -Name Spooler -Confirm
```

A diagnosed spooler issue requires a service restart.

- **Use when:** A diagnosed spooler issue requires a service restart.
- **Interpretation:** Stops and starts the local spooler. Recheck with Get-Service -Name Spooler.
- **Requirements:** Run Windows PowerShell as administrator; coordinate the printing interruption.
- **Note:** Interrupts printing for everyone using this computer or print server. It does not guarantee that stuck queued jobs are removed.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/restart-service?view=powershell-5.1)

### List installed printers and drivers

**PowerShell · Standard · Read only**

```powershell
Get-Printer | Select-Object Name, DriverName, PortName, PrinterStatus
```

Identify the exact printer queue, driver, and port.

- **Use when:** Identify the exact printer queue, driver, and port.
- **Interpretation:** Matches a printer's friendly name to its configured driver and port.
- **Requirements:** Windows PrintManagement module.
- **Note:** PrinterStatus can be incomplete or delayed; verify the queue and device as well.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/printmanagement/get-printer?view=windowsserver2025-ps)

### Find configured printer addresses

**PowerShell · Standard · Read only**

```powershell
Get-PrinterPort | Select-Object Name, PrinterHostAddress, PortNumber
```

Find the address configured for a Standard TCP/IP printer port.

- **Use when:** Find the address configured for a Standard TCP/IP printer port.
- **Interpretation:** PrinterHostAddress is the configured address for supported port types.
- **Requirements:** Windows PrintManagement module.
- **Note:** WSD, USB, and shared printer ports may not show a usable IP address here. Match Name to the queue's PortName.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/printmanagement/get-printerport?view=windowsserver2025-ps)

### Inspect a printer queue

**PowerShell · Standard · Read only**

```powershell
Get-PrintJob -PrinterName 'Support-Printer'
```

A document is stuck or jobs are backing up.

- **Use when:** A document is stuck or jobs are backing up.
- **Interpretation:** Shows job IDs and status for the named queue.
- **Requirements:** Windows PrintManagement module; access to the specified printer queue.
- **Note:** Replace Support-Printer with the exact name from Get-Printer. Check ownership before cancelling a job.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/printmanagement/get-printjob?view=windowsserver2025-ps)

### Cancel one confirmed print job

**PowerShell · Depends · Disruptive**

```powershell
Remove-PrintJob -PrinterName 'Support-Printer' -ID 7 -Confirm
```

One identified stuck job should be removed without clearing every queue.

- **Use when:** One identified stuck job should be removed without clearing every queue.
- **Interpretation:** Removes the selected job; the user may need to resubmit it.
- **Requirements:** Windows PrintManagement module; ownership or printer administration permission for the target job.
- **Note:** Replace the printer name and job ID after checking Get-PrintJob. Cancelling a job cannot restore its place in the queue.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/printmanagement/remove-printjob?view=windowsserver2025-ps)


## Logs

### Open Event Viewer

**Windows Run · Depends · Opens a tool**

```text
eventvwr.msc
```

Browse Windows event logs.

- **Use when:** Find events around the exact time a problem occurred.
- **Interpretation:** Check the log, provider, Event ID and message together.
- **Note:** Some logs require elevation. A single error entry does not establish the cause.

[Microsoft documentation](https://support.microsoft.com/en-us/windows/experience/system-configuration-tools-in-windows)

### Open Reliability Monitor

**Windows Run · Standard · Opens a tool**

```text
perfmon /rel
```

Shows a timeline of recorded failures and changes.

- **Use when:** Correlate a recurring crash with recent app or Windows changes.
- **Interpretation:** Open a failure entry and record its technical details.
- **Note:** A nearby installation or update is a clue, not proof of the cause.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/perfmon)

### Read the end of a text log

**PowerShell · Depends · Read only**

```powershell
Get-Content -LiteralPath 'C:\Support\app.log' -Tail 50
```

Review the latest events without opening a large log.

- **Use when:** Review the latest events without opening a large log.
- **Interpretation:** Returns the final 50 lines.
- **Requirements:** The example log must exist and the current account needs read access.
- **Note:** Replace the example path. Add -Wait to follow new lines and press Ctrl+C to stop watching.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-content?view=powershell-5.1)

### Find errors inside a log

**PowerShell · Depends · Read only**

```powershell
Select-String -Path 'C:\Support\app.log' -Pattern 'error','failed' -SimpleMatch
```

Locate relevant messages in a text log.

- **Use when:** Locate relevant messages in a text log.
- **Interpretation:** Returns matching lines with filenames and line numbers.
- **Requirements:** Replace the example path with a readable log.
- **Note:** -SimpleMatch treats the search strings as plain text. A matching word is a clue; read the surrounding event and time.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/select-string?view=powershell-5.1)

### Read recent critical and error events

**PowerShell · Depends · Read only**

```powershell
Get-WinEvent -FilterHashtable @{LogName='System'; Level=1,2; StartTime=(Get-Date).AddDays(-1)} -MaxEvents 30 | Select-Object TimeCreated, Id, ProviderName, Message
```

Investigate a failure using events near the reported time.

- **Use when:** Investigate a failure using events near the reported time.
- **Interpretation:** Returns up to 30 Critical or Error events from the past day, newest first.
- **Requirements:** Access to the System log; elevation or Event Log Readers permissions may be needed.
- **Note:** Check provider, timestamp, and message together. An event ID alone does not identify the cause. No matching events may produce a no-events-found message.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent?view=powershell-5.1)


## Repair

### Open Windows Update

**Windows Run · Standard · Opens a tool**

```text
ms-settings:windowsupdate
```

Opens Windows Update.

- **Use when:** Inspect update status.
- **Interpretation:** Read any reported errors.
- **Note:** Installing updates can require a restart.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings)

### Check the component store's recorded health

**CMD · Administrator · Read only**

```text
DISM.exe /Online /Cleanup-Image /CheckHealth
```

Quickly check whether Windows has already flagged component-store corruption.

- **Use when:** Quickly check whether Windows has already flagged component-store corruption.
- **Interpretation:** Reports the recorded healthy, repairable, or non-repairable state.
- **Requirements:** An elevated Command Prompt; the native command also works in PowerShell.
- **Note:** This is a quick flag check, not a new full scan. /Online targets the currently running Windows installation.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/repair-a-windows-image?view=windows-11)

### Scan the Windows component store

**CMD · Administrator · Read only**

```text
DISM.exe /Online /Cleanup-Image /ScanHealth
```

Investigate suspected Windows component-store corruption.

- **Use when:** Investigate suspected Windows component-store corruption.
- **Interpretation:** Performs a deeper corruption scan and reports its result.
- **Requirements:** An elevated Command Prompt; the native command also works in PowerShell.
- **Note:** May take several minutes. This scan does not request component repair.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/repair-a-windows-image?view=windows-11)

### Repair the Windows component store

**CMD · Administrator · Changes settings**

```text
DISM.exe /Online /Cleanup-Image /RestoreHealth
```

A component-store issue needs repair, often before an SFC repair.

- **Use when:** A component-store issue needs repair, often before an SFC repair.
- **Interpretation:** Repairs the component store using available repair sources.
- **Requirements:** Elevated Command Prompt; allow time to finish and follow organizational repair procedures.
- **Note:** Windows Update access or an approved compatible repair source may be needed. Record the result before continuing.

[Microsoft documentation](https://support.microsoft.com/en-us/windows/experience/backup-recovery/using-system-file-checker-in-windows)

### Check protected system files without repair

**CMD · Administrator · Read only**

```text
sfc /verifyonly
```

Inspect protected Windows files before deciding whether repair is needed.

- **Use when:** Inspect protected Windows files before deciding whether repair is needed.
- **Interpretation:** Reports integrity violations without repairing the protected files.
- **Requirements:** An elevated Command Prompt; the native command also works in PowerShell.
- **Note:** This checks protected system files; it does not test RAM, repair personal files, or diagnose every crash.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/sfc)

### Repair protected Windows system files

**CMD · Administrator · Changes settings**

```text
sfc /scannow
```

Windows components malfunction and file corruption is suspected.

- **Use when:** Windows components malfunction and file corruption is suspected.
- **Interpretation:** Scans and attempts to repair protected system files; read the final result.
- **Requirements:** An elevated Command Prompt; let the scan finish.
- **Note:** Microsoft's repair sequence runs DISM /RestoreHealth first, then SFC after successful DISM completion. Review CBS.log if issues remain.

[Microsoft documentation](https://support.microsoft.com/en-us/windows/experience/backup-recovery/use-the-system-file-checker-tool-to-repair-missing-or-corrupted-system-files)

### Run an online NTFS file-system scan

**CMD · Administrator · Changes settings**

```text
chkdsk C: /scan
```

Investigate file-system errors on the Windows volume.

- **Use when:** Investigate file-system errors on the Windows volume.
- **Interpretation:** Scans the local NTFS volume while Windows is running and reports any required follow-up.
- **Requirements:** Elevated Command Prompt; /scan requires a local NTFS volume.
- **Note:** Online repair may occur. This is not a complete physical-drive test. /f and /r are separate repair options with possible downtime; do not add them blindly.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/chkdsk)


## Time

### Open date and time settings

**Windows Run · Standard · Opens a tool**

```text
ms-settings:dateandtime
```

Opens Date & time.

- **Use when:** Check an incorrect clock.
- **Interpretation:** Compare time zone and time.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings)

### Check the Windows time zone

**CMD · Standard · Read only**

```text
tzutil /g
```

Display the current Windows time-zone ID.

- **Use when:** The clock is consistently offset or meeting times look wrong.
- **Interpretation:** Compare the ID with the device's intended location and current organizational standard.
- **Requirements:** Windows 11; run in CMD.
- **Note:** A correct clock source and a correct time zone are separate checks. Outlook may also have its own calendar time-zone settings.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tzutil)

### List available time-zone IDs

**CMD · Standard · Read only**

```text
tzutil /l
```

Show time-zone names and IDs installed on this device.

- **Use when:** Find an exact supported ID before an authorized time-zone change.
- **Interpretation:** Choose from the current device list rather than assuming an offset from the label.
- **Requirements:** Windows 11; run in CMD.
- **Note:** Time-zone and daylight-saving rules depend on Windows updates. A name containing Standard Time does not by itself mean daylight saving is disabled.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tzutil)

### Inspect Windows time sync

**CMD · Administrator · Read only**

```text
w32tm /query /status
```

Show synchronization status and the current time source.

- **Use when:** Investigate incorrect clock time or time-related sign-in failures.
- **Interpretation:** Check Source and Last Successful Sync Time; confirm they match the intended time design.
- **Requirements:** Windows Time service available.
- **Note:** On an AD member, preserve the organization's domain time hierarchy rather than choosing an arbitrary public source.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/networking/windows-time-service/windows-time-service-tools-and-settings)

### Request clock synchronization

**CMD · Administrator · Changes settings**

```text
w32tm /resync
```

Ask Windows Time to synchronize with its configured source.

- **Use when:** The configured source is correct but the device clock needs resynchronizing.
- **Interpretation:** Recheck status; a failure needs service/network/source investigation.
- **Requirements:** Windows Time service running and approved source reachable.
- **Note:** This can adjust the clock. It does not change the time zone or configure a different time server.

[Microsoft documentation](https://learn.microsoft.com/en-us/windows-server/networking/windows-time-service/windows-time-service-tools-and-settings)


## PowerShell

### Identify your PowerShell version

**PowerShell · Standard · Read only**

```powershell
$PSVersionTable
```

A command works on another computer but fails on this one.

- **Use when:** A command works on another computer but fails on this one.
- **Interpretation:** PSVersion shows the version; PSEdition distinguishes Desktop and Core.
- **Requirements:** Windows PowerShell 5.1 on Windows 11.
- **Note:** Windows PowerShell 5.1 uses powershell.exe. PowerShell 7 uses pwsh.exe and is installed separately.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_automatic_variables?view=powershell-5.1)

### Find an available command

**PowerShell · Standard · Read only**

```powershell
Get-Command *Printer*
```

Find commands without memorizing every cmdlet.

- **Use when:** Find commands without memorizing every cmdlet.
- **Interpretation:** Lists matching commands and their source modules.
- **Requirements:** Windows PowerShell 5.1 on Windows 11.
- **Note:** Get-Command shows commands available in the current session or discoverable modules. An unavailable module needs a separate approved installation.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/get-command?view=powershell-5.1)

### Read command examples

**PowerShell · Standard · Read only**

```powershell
Get-Help Get-Service -Examples
```

Check syntax before running an unfamiliar command.

- **Use when:** Check syntax before running an unfamiliar command.
- **Interpretation:** Displays examples if local help content is installed.
- **Requirements:** Windows PowerShell 5.1 on Windows 11.
- **Note:** For full syntax use Get-Help Get-Service -Full. If local help is incomplete, use the Microsoft documentation link.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/get-help?view=powershell-5.1)

### Discover object properties

**PowerShell · Standard · Read only**

```powershell
Get-Service | Get-Member
```

Learn which properties can be filtered or selected.

- **Use when:** Learn which properties can be filtered or selected.
- **Interpretation:** Shows properties and methods of service objects.
- **Requirements:** Windows PowerShell 5.1 on Windows 11.
- **Note:** PowerShell pipes objects. Get-Member explains what is available beyond the columns shown on screen.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-member?view=powershell-5.1)

### Filter, sort, and select results

**PowerShell · Standard · Read only**

```powershell
Get-Service | Where-Object Status -eq 'Running' | Sort-Object DisplayName | Select-Object Name, DisplayName
```

Build a readable list containing only relevant results.

- **Use when:** Build a readable list containing only relevant results.
- **Interpretation:** Where-Object filters rows, Sort-Object orders them, and Select-Object chooses columns.
- **Requirements:** Windows PowerShell 5.1 on Windows 11.
- **Note:** Keep objects until the end of the pipeline. Format-Table is for display, not input to Export-Csv.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/where-object?view=powershell-5.1)

### Export a support inventory

**PowerShell · Standard · Creates a file**

```powershell
Get-Service | Select-Object Name, DisplayName, Status | Export-Csv -Path "$env:TEMP\services.csv" -NoTypeInformation -Encoding UTF8 -NoClobber
```

Attach a service inventory to an internal ticket.

- **Use when:** Attach a service inventory to an internal ticket.
- **Interpretation:** Creates services.csv in the current user's temporary folder.
- **Requirements:** Windows PowerShell 5.1 on Windows 11.
- **Note:** This writes a report without changing service configuration. -NoClobber prevents overwriting an existing report; choose another filename when needed.

[Microsoft documentation](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/export-csv?view=powershell-5.1)

## Troubleshooting paths

### Identify the device before changing it

A short intake sequence for a new ticket.

1. Confirm the endpoint name and the account running the shell. Commands: Identify the computer; Identify the current account.
2. Record the serial number, model and Windows version/build. Commands: Read the device serial number; Check manufacturer and model; Check the Windows version.
3. Capture the exact symptom, error text, start time and affected users. Compare last boot time when a restart is relevant. Commands: Read OS build and last boot time.

### A network resource will not open

Separate configuration, name resolution and service reachability.

1. Check cable/Wi-Fi/VPN state and the active adapter’s address, gateway and DNS settings. Commands: View complete IP configuration; Check network adapter status.
2. Test the real gateway or an approved reachable host. ICMP can be filtered, so interpret a failed ping carefully. Commands: Test basic reachability.
3. Resolve the actual service hostname, then test its TCP port. Change 445 to the service port only when appropriate. Commands: Look up a DNS name; Test a TCP service port.
4. If the path or VPN is suspect, inspect routing. If only a WinHTTP client fails, inspect its proxy. Escalate with the failing target and results. Commands: Inspect routing; Trace the network path; Inspect the WinHTTP proxy.

### A shared drive is missing or denied

Keep the affected user’s context throughout the access test.

1. Resolve the file server and test TCP 445. A successful connection does not grant folder access. Commands: Look up a DNS name; Test a TCP service port.
2. Check the approved UNC path using the affected account, then inspect that session’s mappings. Commands: Test whether a shared path is reachable; Identify the current account; List mapped connections.
3. For access denied, collect the exact path/account and have share plus NTFS permissions checked. Inspect stored credential targets only when a wrong account is suspected. Commands: Inspect the current access token; List stored credential targets.
4. If UNC access already works, create a temporary mapping on an unused letter. Remove only a verified stale mapping after closing its open files. Commands: Map one network share; Remove one drive mapping.

### Sign-in, domain or policy issue

Establish join type before following an AD DS path.

1. Read the current user and device join state. Entra-only join does not mean the device belongs to an on-premises AD domain. Commands: Identify the current account; Check AD and Entra join state; Check manufacturer and model.
2. For an AD member, confirm internal DNS/VPN and domain controller discovery. A channel status query is supporting evidence, not a fresh complete authentication test. Commands: Look up AD controller records; Locate an AD domain controller; Read the last secure-channel status.
3. Inspect the relevant user or computer Group Policy result. Save a report when escalation needs it. Commands: Check applied user policy; Check applied computer policy; Save a policy report.
4. Refresh Group Policy only for a relevant approved change. If an AD account is locked, verify identity and use the delegated account process. Commands: Refresh Group Policy; Inspect an AD DS user account; Unlock one verified AD DS account.

### A printer or queue is stuck

Match the user-facing queue to the actual driver, port and device.

1. Identify the queue, driver and port. Match PortName to the configured port address; some port types do not expose an IP here. Commands: List installed printers and drivers; Find configured printer addresses.
2. Inspect the queue and check paper, consumables, device errors and connectivity. A Windows queue alone cannot diagnose a hardware print-quality fault. Commands: Open printer settings; Inspect a printer queue.
3. Cancel only a verified problem job with suitable permissions when cancellation is appropriate. Commands: Cancel one confirmed print job.
4. Check spooler status before considering a restart. Coordinate interruption for all affected queues, then verify a test print. Commands: Check a Windows service; Restart the Print Spooler.

### A PC is slow, freezing or restarting

Observe the failure and correlate evidence before choosing a repair.

1. Observe resource use during the symptom and check available disk space. Commands: Open Task Manager; Open Resource Monitor; Check disk space.
2. Compare the incident time with Reliability Monitor and relevant System/Application events. Commands: Open Reliability Monitor; Read recent critical and error events; Open Event Viewer.
3. For an identified device or driver problem, record model and driver details. A crash or error code alone does not establish a hardware diagnosis. Commands: Check manufacturer and model; Open Device Manager.
4. If an app must be ended, verify the current PID and save work first. Coordinate any restart and retain the diagnostic evidence. Commands: Find a process and PID; Stop one confirmed stuck process; Restart the local computer.

### Suspected Windows file corruption

Choose a repair based on evidence and record each result.

1. Use an elevated shell. Check recorded component health or request a deeper scan when needed. Commands: Check the component store's recorded health; Scan the Windows component store.
2. When repair is warranted, run DISM RestoreHealth. It may need Windows Update access or an approved compatible repair source. Commands: Repair the Windows component store.
3. After DISM succeeds, run SFC and read the final result. These commands do not diagnose every crash or repair user documents. Commands: Repair protected Windows system files.
4. Investigate persistent failures with logs. CHKDSK targets the file system; its online scan may perform repairs and is a separate decision. Commands: Run an online NTFS file-system scan.

### The clock or meeting time is wrong

Time zone, clock synchronization and app settings are separate layers.

1. Check the Windows time-zone ID and Date & time settings against the intended location. Commands: Check the Windows time zone; Open date and time settings.
2. Inspect the synchronization source and status. A time-zone error is not fixed merely by resynchronizing the clock. Commands: Inspect Windows time sync.
3. Request synchronization only when that is the diagnosed issue. If just one app or meeting is wrong, also inspect that item’s time-zone/organizer settings. Commands: Request clock synchronization.

## Practice questions and answers

The interactive page checks your first answer, explains the result, and keeps mistakes for a later round. Saved commands and mistakes stay in the current browser.

### 1. Which CMD command prints the name of the computer you are currently supporting?

**Answer:** `hostname`

hostname identifies the current endpoint. Record it before making changes.

[Source for the related command](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/hostname)

### 2. Which command tells you which account is running this shell?

**Answer:** `whoami`

whoami reports this process’s security context. An administrator shell opened with different credentials can report a different account from the desktop user.

[Source for the related command](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/whoami)

### 3. Using PowerShell, which command returns just the firmware-reported serial number?

**Answer:** `(Get-CimInstance Win32_BIOS).SerialNumber`

Get-CimInstance reads the BIOS instance; .SerialNumber selects its serial property. Firmware can sometimes return a blank or generic value.

[Source for the related command](https://learn.microsoft.com/en-us/windows/win32/cimwin32prov/win32-bios)

### 4. Which PowerShell command shows the manufacturer, model and AD domain membership flag?

**Answer:** `Get-CimInstance Win32_ComputerSystem | Select-Object Manufacturer, Model, Name, Domain, PartOfDomain`

Win32_ComputerSystem supplies Manufacturer, Model and PartOfDomain. Use dsregcmd for Entra join details.

[Source for the related command](https://learn.microsoft.com/en-us/windows/win32/cimwin32prov/win32-computersystem)

### 5. What should you enter in Windows Run to open the Windows version and build dialog?

**Answer:** `winver`

winver opens the About Windows dialog. Record the version and OS build together.

[Source for the related command](https://learn.microsoft.com/en-us/windows/client-management/client-tools/windows-version-search)

### 6. Which Run command opens Device Manager to inspect a webcam driver or device error code?

**Answer:** `devmgmt.msc`

devmgmt.msc opens Device Manager. Read status and driver details before choosing a driver change.

[Source for the related command](https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/usbview)

### 7. Which CMD command shows detailed IP, gateway, DHCP and DNS settings for the adapters?

**Answer:** `ipconfig /all`

ipconfig /all shows configuration. Identify the active adapter; a valid-looking address alone does not prove connectivity.

[Source for the related command](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig)

### 8. After replacing the example address with the actual gateway, which command sends four ICMP echo requests?

**Answer:** `ping -n 4 192.0.2.1`

ping -n 4 sends four echo requests. A missing reply can reflect filtering; test the application port too.

[Source for the related command](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ping)

### 9. Which CMD command asks the configured DNS server for the example file server’s address?

**Answer:** `nslookup files01.ad.example.com`

nslookup queries DNS. Clearing a cache or requesting dynamic registration performs a different task.

[Source for the related command](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/nslookup)

### 10. Which PowerShell command checks TCP reachability to an SMB file server on port 445?

**Answer:** `Test-NetConnection -ComputerName files01.ad.example.com -Port 445`

Test-NetConnection -Port 445 tests TCP connectivity. It does not validate the share, credentials or permissions.

[Source for the related command](https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection?view=windowsserver2025-ps)

### 11. Which command shows AzureAdJoined, DomainJoined and user SSO information?

**Answer:** `dsregcmd /status`

Run dsregcmd /status as the affected signed-in user when examining user and SSO fields.

[Source for the related command](https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-device-dsregcmd)

### 12. Which command asks Windows to locate an AD DS domain controller for the example domain?

**Answer:** `nltest /dsgetdc:ad.example.com`

nltest /dsgetdc: uses the AD domain’s DNS name. It requires the appropriate tooling and AD connectivity.

[Source for the related command](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/cc731935(v=ws.11))

### 13. Which command displays Group Policy results specifically for the current user?

**Answer:** `gpresult /scope user /r`

gpresult /scope user /r reports user policy. Run it in the affected user’s context.

[Source for the related command](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/gpresult)

### 14. Which CMD command lists the current sign-in context’s network drive mappings?

**Answer:** `net use`

net use lists mappings. An elevated shell can show a different mapping set from the user’s standard session.

[Source for the related command](https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/mapped-drives-not-available-from-elevated-command)

### 15. Which PowerShell command checks whether the local Print Spooler is running?

**Answer:** `Get-Service -Name Spooler`

Get-Service -Name Spooler reads the service status. Restart-Service is a separate, disruptive action.

[Source for the related command](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-service?view=powershell-5.1)

### 16. Which PowerShell command lists printer queues with their configured driver and port names?

**Answer:** `Get-Printer | Select-Object Name, DriverName, PortName, PrinterStatus`

Get-Printer connects the queue name to its driver and PortName. The port name can then be matched to Get-PrinterPort.

[Source for the related command](https://learn.microsoft.com/en-us/powershell/module/printmanagement/get-printer?view=windowsserver2025-ps)

### 17. Which PowerShell command can show PrinterHostAddress for a Standard TCP/IP printer port?

**Answer:** `Get-PrinterPort | Select-Object Name, PrinterHostAddress, PortNumber`

Get-PrinterPort shows port configuration. WSD, USB and shared queues may not provide a usable IP address in this field.

[Source for the related command](https://learn.microsoft.com/en-us/powershell/module/printmanagement/get-printerport?view=windowsserver2025-ps)

### 18. Which Run command opens Task Manager to watch CPU, memory and disk activity?

**Answer:** `taskmgr`

taskmgr opens Task Manager. Ctrl+Shift+Esc is another quick route.

[Source for the related command](https://learn.microsoft.com/en-us/windows-server/administration/server-core/server-core-administer#services-processes-and-performance-commands)

### 19. Which Run command opens Reliability Monitor’s history of failures and changes?

**Answer:** `perfmon /rel`

perfmon /rel opens Reliability Monitor. Correlating a crash and an update provides a lead, not proof of causation.

[Source for the related command](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/perfmon)

### 20. Which PowerShell command reads up to 30 Critical or Error events from the System log in the past day?

**Answer:** `Get-WinEvent -FilterHashtable @{LogName='System'; Level=1,2; StartTime=(Get-Date).AddDays(-1)} -MaxEvents 30 | Select-Object TimeCreated, Id, ProviderName, Message`

Get-WinEvent filters the actual event log. Read the provider, timestamp and message together with the Event ID.

[Source for the related command](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent?view=powershell-5.1)

### 21. TcpTestSucceeded is True on port 445, but the user still sees “Access denied.” What does the successful test establish?

**Answer:** `A TCP connection to the target port succeeded`

Continue with the exact UNC path, current account and share/NTFS permissions. TCP success establishes transport reachability only.

[Source for the related command](https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection?view=windowsserver2025-ps)

### 22. dsregcmd /status shows AzureAdJoined: YES and DomainJoined: YES. Which state does this describe?

**Answer:** `Microsoft Entra hybrid joined`

These device flags indicate Entra hybrid join. The Hybrid node type in ipconfig concerns legacy NetBIOS resolution.

[Source for the related command](https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-device-dsregcmd)

### 23. What does gpupdate /force reapply?

**Answer:** `Group Policy settings`

Group Policy processing is separate from Intune sync and Windows Update. Some policy changes need a sign-out or restart.

[Source for the related command](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/gpupdate)

### 24. Which expression reads the TEMP environment variable in PowerShell?

**Answer:** `$env:TEMP`

PowerShell accesses environment variables with $env:NAME. CMD uses %NAME%. Keep the shell-specific syntax.

[Source for the related command](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/export-csv?view=powershell-5.1)

### 25. In Windows PowerShell 5.1, why does the guide write sc.exe query Spooler instead of sc query Spooler?

**Answer:** `sc can resolve to the Set-Content alias`

Using sc.exe explicitly selects the native Service Control executable. The sc alias in Windows PowerShell 5.1 belongs to Set-Content.

[Source for the related command](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/sc-query)

### 26. For Microsoft’s standard Windows component/system-file repair sequence, which order should you follow?

**Answer:** `DISM /Online /Cleanup-Image /RestoreHealth, then sfc /scannow after DISM succeeds`

Repair the component store with DISM first, then check and repair protected system files with SFC. Record results and investigate errors.

[Source for the related command](https://support.microsoft.com/en-us/windows/experience/backup-recovery/using-system-file-checker-in-windows)

### 27. What is the key limitation of DISM /Online /Cleanup-Image /CheckHealth?

**Answer:** `It reads recorded corruption status rather than performing a fresh full scan`

CheckHealth is a quick recorded-state check. ScanHealth requests a corruption scan; RestoreHealth requests repair.

[Source for the related command](https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/repair-a-windows-image?view=windows-11)

### 28. Which Robocopy switch makes the example a preview that does not copy, delete or timestamp files?

**Answer:** `/L`

/L lists the planned work. Removing it allows a real copy; /MIR can delete destination-only files in a real run.

[Source for the related command](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy)

### 29. What should you consider before restarting the Print Spooler on a shared print server?

**Answer:** `It can interrupt every queue served by that spooler`

Coordinate the interruption. A service restart affects the spooler’s queues and does not necessarily clear stuck jobs.

[Source for the related command](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/restart-service?view=powershell-5.1)

### 30. What permits Unlock-ADAccount to unlock a specific AD DS user?

**Answer:** `The ActiveDirectory module, domain connectivity and suitable delegated directory rights`

Local elevation alone does not grant AD permissions. Verify the requester and target, use delegated rights, and investigate repeated lockouts.

[Source for the related command](https://learn.microsoft.com/en-us/powershell/module/activedirectory/unlock-adaccount?view=windowsserver2025-ps)
