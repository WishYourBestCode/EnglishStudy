"""Regenerate the readable guide from the static lesson data. No dependencies."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
text = (ROOT / 'assets/troubleshooting/data.js').read_text(encoding='utf-8')
data = json.loads(text.split('window.IT_MEMORY_DATA = ', 1)[1].strip().removesuffix(';'))
sources = {s['id']: s for s in data['sources']}

def refs(ids):
    return ' · '.join(f"[{sources[i]['label']}]({sources[i]['url']})" for i in ids)

def cell(value):
    return str(value).replace('|', '\\|').replace('\n', ' ')

out = [
    '# IT troubleshooting: recognize, reason, remember',
    '',
    '[Open the interactive lesson](https://wishyourbestcode.github.io/EnglishStudy/it-troubleshooting-memory.html) · [Back to EnglishStudy](../README.md)',
    '',
    f"Updated {data['updated']}. **{len(data['cases'])} symptom cards, {len(data['cues'])} recall cards, and {len(data['questions'])} original practice questions.**",
    '',
    '[Read the simple queueing note](ccna-queueing-quick-note.md).' if data.get('quickNote') else '',
    '[Read interface output in four steps](ccna-interface-reading.md).',
    '',
    'The collection adapts 22 previously discussed support patterns and adds two network study cases. It is a learning reference, not a current incident-status report. Company, location, user, server and private-address details have been removed. Product names remain to help recognition. The CCNA exercises are original study questions, not official exam questions.',
    '',
    '## Start with five questions',
    '',
    '| Step | Ask yourself | Short cue |',
    '| --- | --- | --- |',
    '| **Scope** | One person, one device, one location, or many? | 범위 |',
    '| **Link** | Is the connection up? Are errors increasing? | 연결 |',
    '| **Address** | Is this the correct endpoint, server, DNS result or share? | 주소 |',
    '| **Access** | Can the user and device authenticate and obtain permission? | 권한 |',
    '| **App** | Are the application settings correct, and does the real task work? | 앱 설정 |',
    '',
    'This is a flexible starting order. A clear fuser fault or application error may already point to a particular stage. For a Cisco interface exhibit, read **STATUS → DUPLEX/SPEED → ERRORS → LOAD**, then compare both endpoints.',
    '',
    '### A small study routine',
    '',
    '1. Read one symptom card and its clue.',
    '2. Hide the explanation. Say: **“I suspect ___ because ___. I will check ___.”**',
    '3. Answer five questions. Explain the clue rather than memorize the answer letter.',
    '4. Write one ticket sentence using your own words.',
    '5. Revisit missed questions tomorrow and several days later. Adjust the pace to your available time.',
    '',
    'The interactive page has no timer or automatic next question. Hints and revealed answers enter the review list. A fresh, unassisted correct retry clears an item while preserving the original first-try result. Progress is kept in that browser; use **Export progress** before deleting a Chrome profile or changing computers. Import restores an exported lesson file.',
    '',
    '### Evidence wording',
    '',
    '| Word | What it means in a ticket |',
    '| --- | --- |',
    '| Reported | Someone described the symptom. |',
    '| Verified | You reproduced or measured it. |',
    '| Suspected | A hypothesis still needs testing. |',
    '| Resolved | The affected user workflow passed verification. |',
    '',
    '## Screenshot explanations',
    ''
]
for s in data['screenshots']:
    out.extend(['### '+s['title'],''] + ['- '+x for x in s['clues']] + ['', '**Interpretation:** '+s['conclusion'],'','**Limit:** '+s['caveat'],'','**Remember:** '+s['hook']+(' — '+s['hookKo'] if s.get('hookKo') else ''),'',refs(s['sourceIds']), ''])
out.extend([
    '## Fast symptom index', '',
    '| Symptom | First clue | Memory cue |',
    '| --- | --- | --- |'
])
for c in data['cases']:
    out.append('| '+ ' | '.join(cell(c[k]) for k in ('symptom','clue','hook')) +' |')
out.extend(['', '## Case details', '', 'The example ticket sentences are templates. Adapt them to the checks you actually performed; do not record an installation, repair or successful test just because it appears in an example.', ''])
for n,c in enumerate(data['cases'],1):
    out.extend([f"### {n:02}. {c['symptom']}", '', '**Category:** '+c['category'], '', '**Observation from the learning case:** '+c['observed'], '', '**Clue:** '+c['clue'], '', '**Check next:**', ''])
    out.extend(f'{i}. {s}' for i,s in enumerate(c['firstChecks'],1))
    out.extend(['', '**What is not established:** '+c['avoid'], '', '**Remember:** '+c['hook']+' — '+c['hookKo'], '', '**Connection to troubleshooting:** '+c['ccnaLink'], '', '> '+c['ticket'], ''])
    if c['sourceIds']:out.extend([refs(c['sourceIds']), ''])
out.extend(['## Recall cards', '', 'Cover the answer column. Say the next check and the reason before looking.', '', '| Prompt | Answer | Cue |', '| --- | --- | --- |'])
for c in data['cues']:
    out.append('| '+ ' | '.join(cell(c[k]) for k in ('question','answer','hook'))+' |')
ccna_count = sum(q['topic'] == 'CCNA' for q in data['questions'])
work_count = sum(q['topic'] == 'Work tickets' for q in data['questions'])
fcs_count = sum(q.get('focus') == 'fcs' for q in data['questions'])
queue_count = sum(q.get('focus') == 'queue' for q in data['questions'])
interface_count = sum(q.get('focus') == 'interface' for q in data['questions'])
out.extend(['','## Practice questions and answer key','',f'The bank contains {ccna_count} CCNA interface questions and {work_count} applied work-ticket questions. Questions use generic examples. Expand the answer only after choosing.',''])
if fcs_count:
    out.extend([f'For the {fcs_count} questions about FCS errors, select **Practise → Topic → FCS errors** in the interactive lesson. They also remain part of **CCNA only**. Use **All questions** to work through the entire topic or **5-question round** for a short session.',''])
if queue_count:
    out.extend([f'For the {queue_count} short queueing questions, select **Practise → Topic → Queueing & drops**. Open **Quick note: queues and drops** above the quiz, or [read the separate note](ccna-queueing-quick-note.md).',''])
if interface_count:
    out.extend([f'For the {interface_count} new interface-reading questions, select **Practise → Topic → Interface status & duplex**, or [open the focused lesson](https://wishyourbestcode.github.io/EnglishStudy/it-troubleshooting-memory.html#interfaces). The short guide explains status, duplex, error counters and load without treating one clue as proof of a cause.',''])
for n,q in enumerate(data['questions'],1):
    out.extend([f"### {n:02}. {q['prompt']}", '', q['topic']+' · '+q['level'], ''])
    if q.get('exhibit'):out.extend(['```text',q['exhibit'],'```',''])
    out.extend(f'- **{chr(65+i)}.** {s}' for i,s in enumerate(q['options']))
    out.extend(['','<details>','<summary>Answer, reason and memory cue</summary>','',f"**Answer: {chr(65+q['correct'])}. {q['options'][q['correct']]}**",'',q['explanation'],'','**Why the other choices fail:**',''])
    out.extend(f"- **{chr(65+i)}:** {why}" for i,why in enumerate(q['whyOthers']) if i!=q['correct'])
    out.extend(['','**Remember:** '+q['hook']+(' — '+q['hookKo'] if q.get('hookKo') else ''),''])
    if q['sourceIds']:out.extend([refs(q['sourceIds']),''])
    out.extend(['</details>',''])
out.extend(['## Source scope and references','','These sources support technical concepts. They do not confirm the cause or current status of a particular workplace incident. Oracle menus differ by release. The Lexmark article is an example for a different model: use the actual printer model’s service guide. IOS XR examples are not interchangeable with IOS/IOS XE commands. Visionline ports and client requirements must come from the supported version’s documentation.',''])
out.extend('- '+refs([s['id']]) for s in data['sources'])
out.extend(['','## Maintaining the lesson','','The source is `assets/troubleshooting/data.js`. Run `python scripts/build-troubleshooting-guide.py` after a content change to regenerate this guide. The interactive page runs without a build step, login, external scripts or analytics.',''])
target = ROOT/'docs/it-troubleshooting-memory.md'
target.write_text('\n'.join(out), encoding='utf-8')
print(f'Wrote {target.relative_to(ROOT)}')

note = data.get('quickNote')
if note:
    lines = [
        '# Queueing — simple CCNA note', '',
        '[Open the practice lesson](https://wishyourbestcode.github.io/EnglishStudy/it-troubleshooting-memory.html) · [Complete guide](it-troubleshooting-memory.md)', '',
        '**Screenshot answer: '+note['answer']+'**', '',
        '| What you see | Simple meaning |', '| --- | --- |',
    ]
    lines.extend('| '+cell(row['clue'])+' | '+cell(row['meaning'])+' |' for row in note['rows'])
    lines.extend([
        '', '**Remember:** '+note['hook'], '', note['hookKo'], '',
        '**Next check:** '+note['check'], '',
        '**Practise:** Select **Practise → Topic → Queueing & drops**. Start with five questions.', '',
        refs(note['sourceIds']), '',
    ])
    note_target = ROOT/'docs/ccna-queueing-quick-note.md'
    note_target.write_text('\n'.join(lines), encoding='utf-8')
    print(f'Wrote {note_target.relative_to(ROOT)}')

