"""Rebuild the static reference and Markdown guide using only Python's stdlib."""
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'assets' / 'it-support'
raw = (ASSETS / 'commands-data.js').read_text(encoding='utf-8')
prefix = 'window.IT_SUPPORT_DATA = '
if not raw.startswith(prefix):
    raise ValueError('Unexpected command-data format')
data = json.loads(raw[len(prefix):].rstrip().removesuffix(';'))
commands = data['commands']
by_id = {c['id']: c for c in commands}
if len(by_id) != len(commands):
    raise ValueError('Duplicate command IDs')
esc = html.escape

def command_row(c):
    id = esc(c['id'], quote=True)
    tags = [c['category'], c['shell'], c['admin'], c['impact']]
    if c['top']:
        tags.append('Learn first')
    badges = []
    for tag in tags:
        extra = ' caution' if tag in ['Changes settings', 'Changes files', 'Disruptive'] else ''
        badges.append(f'<span class="badge{extra}">{esc(tag)}</span>')
    fields = []
    for key, title in [('when','Use when'), ('interpret','What the result means'), ('prerequisite','Requirements'), ('note','Keep in mind')]:
        if c.get(key):
            fields.append(f'<div><h4>{title}</h4><p>{esc(c[key])}</p></div>')
    fields.append(f'<p class="source"><a href="{esc(c["source"], quote=True)}">Microsoft documentation ↗</a></p>')
    return f'''<article class="command-row" id="cmd-{id}" data-id="{id}" data-category="{esc(c['category'], quote=True)}" data-shell="{esc(c['shell'], quote=True)}" data-top="{str(c['top']).lower()}">
  <div class="command-main"><div class="command-label"><h3>{esc(c['title'])}</h3><p class="command-purpose">{esc(c['purpose'])}</p><div class="command-tags">{''.join(badges)}</div></div>
  <div class="command-code"><pre><code id="code-{id}">{esc(c['command'])}</code></pre><div class="command-actions"><button class="copy-command js-only" data-copy="{id}" type="button" aria-label="Copy command: {esc(c['title'], quote=True)}">Copy</button><button class="save-command js-only" data-save="{id}" aria-pressed="false" type="button" aria-label="Save command: {esc(c['title'], quote=True)}">Save</button></div></div></div>
  <details class="command-details"><summary>When to use &amp; what to check</summary><div class="detail-grid">{''.join(fields)}</div></details>
</article>'''

quick = '<ol class="quick-list">' + ''.join(
    f'<li><a href="#cmd-{esc(id)}"><code>{esc(by_id[id]["command"])}</code><small>{esc(by_id[id]["title"])} · {esc(by_id[id]["shell"])}</small></a></li>'
    for id in data['topIds']) + '</ol>'

def workflow(w):
    steps = []
    for step in w['steps']:
        links = ' '.join(f'<a href="#cmd-{esc(id)}">{esc(by_id[id]["title"])} →</a>' for id in step['commandIds'])
        steps.append(f'<li><p>{esc(step["text"])}</p><div class="step-commands">{links}</div></li>')
    return f'<article class="workflow-card" id="flow-{esc(w["id"])}"><h3>{esc(w["title"])}</h3><p>{esc(w["summary"])}</p><ol>{"".join(steps)}</ol></article>'

shell_notes = '''<details class="setup"><summary>Examples, shell differences &amp; learning tips</summary><div class="setup-inner">
<p><strong>Example targets:</strong> <code>ad.example.com</code>, <code>files01.ad.example.com</code>, <code>192.0.2.x</code>, user <code>alex</code>, printer <code>Support-Printer</code> and the <code>C:\\Support</code> paths are illustrative. Substitute the actual approved values; those IPs are documentation addresses.</p>
<p><strong>Context matters:</strong> “Standard” means a normal shell is normally enough. “Depends” means the target, account or module can require extra rights; read Requirements. Checking mapped drives and user sign-in details should use the affected user’s context. Local administrator rights do not grant AD permissions.</p>
<p><strong>Impact labels:</strong> “Read only” means the shown command does not request configuration changes. It can still contact a server or create diagnostic logs. “Opens a tool” describes opening it; actions inside may change the computer. “Creates a file” identifies a report; review its contents before sharing.</p>
<p><strong>CMD versus PowerShell:</strong> CMD expands <code>%TEMP%</code>; PowerShell uses <code>$env:TEMP</code>. Use <code>sc.exe</code> and <code>where.exe</code> explicitly for native tools in PowerShell, where short names can be aliases. <a href="https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/set-content?view=powershell-5.1">About the sc alias</a>.</p>
<p><strong>PowerShell pipelines:</strong> <code>|</code> passes objects to the next command. <code>Where-Object</code> filters, <code>Select-Object</code> chooses properties, <code>Sort-Object</code> orders results, and <code>$_</code> is the current object. <a href="#cmd-ps-pipeline">Study the pipeline example →</a></p>
<p><strong>Modern inventory:</strong> This guide uses <code>Get-CimInstance</code> for device details. WMIC has been removed from current Windows 11 releases; WMI remains available. <a href="https://learn.microsoft.com/en-us/windows/whats-new/removed-features">Microsoft’s removal notice</a>.</p>
<p><strong>A useful habit:</strong> learn five priority commands at a time. For each, say what question it answers, run it in an authorized lab, and explain one output field. Use the practice section to check your recall.</p>
<p><a href="../../docs/it-support-commands.md">Read the full Markdown reference</a> · <a href="https://github.com/WishYourBestCode/EnglishStudy/blob/main/docs/it-support-commands.md">View it on GitHub</a></p>
</div></details>'''

template = (ASSETS / 'page-template.html').read_text(encoding='utf-8')
replacements = {
    '{{COMMAND_COUNT}}': str(len(commands)),
    '{{TOP_COUNT}}': str(len(data['topIds'])),
    '{{QUICK_START}}': quick,
    '{{SHELL_NOTES}}': shell_notes,
    '{{COMMAND_LIST}}': '\n'.join(command_row(c) for c in commands),
    '{{WORKFLOWS}}': '\n'.join(workflow(w) for w in data['workflows']),
}
for key, value in replacements.items():
    template = template.replace(key, value)
if '{{' in template:
    raise ValueError('Unfilled template placeholder')
destination = ROOT / 'lessons/it-support/windows-cmd-powershell.html'
destination.parent.mkdir(parents=True, exist_ok=True)
destination.write_text(template, encoding='utf-8')

md = ['# Windows, CMD and PowerShell for IT support', '',
      f'Updated {data["updated"]} · {len(commands)} commands and tools · {len(data["topIds"])} to learn first · {len(data["quizzes"])} practice questions · {len(data["workflows"])} troubleshooting paths.', '',
      '[Open the interactive guide](https://wishyourbestcode.github.io/EnglishStudy/lessons/it-support/windows-cmd-powershell.html)', '',
      '## How to use this guide', '',
      'Use Windows Run (Win+R), Command Prompt, or Windows PowerShell as labelled. PowerShell examples use Windows PowerShell 5.1 as their baseline; optional Windows modules and RSAT requirements are identified. Windows tools and permissions can vary by edition and organization policy.', '',
      'Replace the fictional domain ad.example.com, server files01.ad.example.com, documentation IPs 192.0.2.x, sample user alex, printer Support-Printer, process/job IDs and C:\\Support paths with the correct approved values. Commands are examples, not instructions to run every item as a repair script.', '',
      'Standard = a normal shell is normally sufficient. Administrator = run the indicated shell elevated. Depends = read the requirements for permissions. Opens a tool describes launching a console; subsequent actions can change settings. Read only commands can still contact servers or produce diagnostic logs. Creates a file and Changes files identify filesystem effects.', '',
      'For user mappings and sign-in fields, retain the affected user’s context. Local administrator rights do not confer directory privileges. Save work and coordinate interruptions before disruptive commands.', '',
      'CMD uses %TEMP%; PowerShell uses $env:TEMP. In Windows PowerShell, use sc.exe and where.exe explicitly for the native executables. Pipelines pass objects: Where-Object filters, Select-Object chooses properties, Sort-Object orders results, and $_ represents the current object.', '',
      'The inventory examples use Get-CimInstance. Microsoft has removed WMIC from current Windows 11 releases; [WMI remains supported](https://learn.microsoft.com/en-us/windows/whats-new/removed-features).', '',
      '## Learn these 20 first', '']
for number, id in enumerate(data['topIds'], 1):
    c = by_id[id]
    md.extend([f'{number}. **{c["title"]}** ({c["shell"]}): `{c["command"]}`'])
for category in data['categories']:
    md.extend(['', '## ' + category, ''])
    for c in commands:
        if c['category'] != category:
            continue
        language = 'powershell' if c['shell'] == 'PowerShell' else 'text'
        md.extend(['### ' + c['title'], '', f'**{c["shell"]} · {c["admin"]} · {c["impact"]}**', '', '```' + language, c['command'], '```', '', c['purpose'], ''])
        for key, label in [('when','Use when'), ('interpret','Interpretation'), ('prerequisite','Requirements'), ('note','Note')]:
            if c.get(key):
                md.append(f'- **{label}:** {c[key]}')
        md.extend(['', f'[Microsoft documentation]({c["source"]})', ''])
md.extend(['## Troubleshooting paths', ''])
for w in data['workflows']:
    md.extend(['### ' + w['title'], '', w['summary'], ''])
    for number, step in enumerate(w['steps'], 1):
        names = '; '.join(by_id[id]['title'] for id in step['commandIds'])
        md.append(f'{number}. {step["text"]} Commands: {names}.')
    md.append('')
md.extend(['## Practice questions and answers', '', 'The interactive page checks your first answer, explains the result, and keeps mistakes for a later round. Saved commands and mistakes stay in the current browser.', ''])
for number, q in enumerate(data['quizzes'], 1):
    md.extend([f'### {number}. {q["question"]}', '', f'**Answer:** `{q["options"][q["answer"]]}`', '', q['explanation'], '', f'[Source for the related command]({by_id[q["commandId"]]["source"]})', ''])
docs = ROOT / 'docs'
docs.mkdir(exist_ok=True)
(docs / 'it-support-commands.md').write_text('\n'.join(md), encoding='utf-8')
print(f'Built {destination.relative_to(ROOT)} and docs/it-support-commands.md')
