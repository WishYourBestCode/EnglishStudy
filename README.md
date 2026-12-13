# EnglishStudy

Open `index.html` for the study library. The homepage highlights seventeen study resources, including firewall and ACL command practice, short CCNA switching notes and quizzes, CDP/LLDP command labs, IELTS Reading vocabulary and quizzes, separate Reading and Writing practice, chart sentence patterns, workplace English, vocabulary, essay typing, and IT support commands. Additional subject lessons remain in `lessons/`. The included pages work when opened from an extracted folder with their companion assets.

## CCNA firewall and ACL command practice

- [Open the 20-scenario command lesson](https://wishyourbestcode.github.io/EnglishStudy/ccna-firewall-acl.html), linked from the homepage.
- One standalone HTML contains 20 original Cisco IOS IPv4 ACL scenarios, 29 command-reference entries, ten short memory notes, the command checker, source links, sidebar navigation, notes, mistake review, and Excel backup/restore. No build service or external runtime is required to use it.
- Type the requested commands in order from the stated starting prompt. Topics include numbered and named standard/extended ACLs, wildcard masks, hosts, TCP/UDP/ICMP, destination ports, interface direction, inspection, removal, VTY SSH restrictions, and configuration saving. The screenshot example is corrected to `ip access-group 10 in` under `interface Serial0`.
- The checker accepts documented equivalent forms supported by the lesson, whitespace, pasted prompts and common abbreviations. ACL identifiers retain their scenario spelling. Extra effective commands, wrong rule order, wrong masks, wrong direction and source/destination swaps are rejected. This is a focused answer checker, not a full Cisco emulator; no command reaches a device.
- Wrong submissions accumulate per question and topic. Double-checking a locked attempt does not add another mistake; a correct retry preserves earlier counts. Review the most missed questions or practise a topic. New attempts and session history remain available in backups.
- Browser storage is separate under `englishstudy-ccna-firewall-acl-v1-*`. Excel file backups default to session end and hourly when there is changed work. Browser download permissions apply; a selected backup file can be updated directly where supported. The page must stay open for hourly checks. Next saves position without triggering a file download.
- Import Excel / JSON restores the saved workspace. Readable Excel sheets are for review; restoration uses the full embedded snapshot. Keep the HTML question bank alongside progress backups. The public page contains no questions or images from the user's uploaded private source bank.
- Run `node scripts/test-ccna-firewall.cjs` for the standalone page's command solutions, counts, session, backup and restore checks. These tests use a DOM harness; they do not assert native browser download permissions or visual rendering.


## CCNA switching essentials

- [Open the short notes and interactive quiz](https://wishyourbestcode.github.io/EnglishStudy/ccna-switching.html), linked from the homepage. Eight topic groups cover MAC learning and forwarding, flooding, VLANs and trunks, STP and guards, EtherChannel, Layer 2 security, Ethernet and PoE, and discovery protocols.
- **32 original questions:** 28 single-choice or multiple-answer questions and four typed verification commands. MAC tables, port roles and configuration exhibits support applied reasoning. Questions are inspired by the supplied study screenshots rather than copied from a test bank.
- A short explanation addresses the flooding screenshot: STP topology changes and forwarding-table overflow are the intended causes, while normal MAC aging can also cause unknown-unicast flooding after a destination entry is removed. The notes distinguish this from the screenshot's misleading claim about excessive updates.
- Filter by topic, needs review or not yet solved; shuffle questions; navigate manually. Checked answers lock until Retry. First-try scores remain fixed, revealed answers receive no correct-answer credit, and a correct fresh retry clears review. Saved progress is local to `englishstudy-ccna-switching-v1` only; blocked storage leaves practice available.
- The notes, command list and Cisco sources are present in the HTML for reading and printing without JavaScript. Edit `assets/switching/data.js`, then run `node scripts/build-switching-notes.cjs` to refresh the static notes and source links.
- Run `node scripts/test-switching-core.cjs` and `node scripts/test-switching-app.cjs` for grading, question-bank and application-event checks. The app event harness does not test visual rendering. HTML and assets require no external runtime, service or build step when deployed.

## IT troubleshooting: recognize, reason, remember

- [Open the interactive lesson](https://wishyourbestcode.github.io/EnglishStudy/it-troubleshooting-memory.html) from the homepage, or [read the complete case list and answer key](docs/it-troubleshooting-memory.md).
- **24 symptom cards:** 22 recurring support patterns adapted from earlier discussions, plus two network study cases. Search by symptom or category; open a card for observed evidence, three starting checks, a memory cue, and a copyable example ticket note. Real people, site names, private addresses and account codes are omitted.
- **66 original questions:** 56 CCNA interface questions and 10 applied work-ticket questions. Use five-question rounds, the complete bank, or the review list. The **FCS errors** and **Queueing & drops** topic filters each offer eight focused questions. Each answer has a reason and an explanation of the other choices. No timer or automatic advancement.
- **20 new interface questions:** [Open Interface status & duplex](https://wishyourbestcode.github.io/EnglishStudy/it-troubleshooting-memory.html#interfaces) for the four-step reading guide and all 20 questions, or choose **Practise 5 similar questions**. Learn interface states, two-end duplex comparisons, changing error counters, speed versus traffic, and verification commands. The supplied up/down example is explained as an uncertain diagnosis: its highlighted cable-disconnect answer is not established by the output. [Read the short note](docs/ccna-interface-reading.md).
- Existing question IDs, answer choices and the progress storage key are preserved. New questions start unanswered; older backups remain importable. Run `node scripts/test-troubleshooting-interface.cjs` for the focused question, navigation and progress checks.
- **20 recall cards** and short English/Korean cues focus on reasoning: Scope → Link → Address → Access → App. The new interface guide reads Status → Duplex/Speed → Errors → Load, then compares both endpoints.
- [Simple queueing note](docs/ccna-queueing-quick-note.md): **50 = waiting now; 300 = maximum; 100 = accumulated drops.** The same note appears above the quiz. Learn FIFO, input versus output queues, and why two readings reveal new drops.
- Five worked examples explain the supplied CCNA screenshots: reduced reliability, CRC errors, FCS errors with low latency, queueing, and the questionable up/down answer key. The queueing example distinguishes packets currently waiting from maximum capacity and cumulative drops; 50/300 is not currently full.
- Checked answers lock until Retry. First-try history stays fixed; wrong, hinted and revealed answers enter review. A clean first check in a fresh retry clears review. Scores are study feedback, not a predicted exam result.
- Progress uses only `englishstudy-it-memory-v1` in this browser. Export/import provides a portable JSON backup. Storage failures show a visible fallback; reset affects only this lesson. Imported data is validated against known questions, fixed types and allowed values.
- Implementation: `it-troubleshooting-memory.html` and `assets/troubleshooting/{styles.css,data.js,app.js}`. No build step, third-party runtime or network API is needed. The full written guide is available when JavaScript is unavailable.
- Edit `data.js`, then run `python scripts/build-troubleshooting-guide.py` to regenerate the Markdown guide. Official Cisco, Microsoft, Oracle, Google and Lexmark references support concepts; real site procedures and product versions must still be verified.

## CCNA CDP and LLDP command lab

- [Open the interactive command lab](https://wishyourbestcode.github.io/EnglishStudy/ccna-cdp-lldp.html), also linked from the homepage.
- **30 original scenarios:** 9 CDP, 11 LLDP and 10 mixed labs, across Foundation, Applied and Challenge levels. Type the commands rather than choosing multiple-choice answers.
- The focused IOS/IOS XE simulator changes between user EXEC, privileged EXEC, global configuration and interface configuration prompts. It accepts full commands, common unambiguous abbreviations, extra whitespace and pasted Cisco prompts. Enter runs a command; arrow keys recall command history; multiline paste runs commands in order; `?` lists commands supported in the current mode.
- Exercises cover global activation, interface restrictions, LLDP transmit versus receive, multivendor neighbors, advertised management addresses, `do show`, preserving internal discovery while securing external ports, and saving the final configuration. Initial settings are explicit; no universal platform defaults are assumed.
- Grading checks the final configuration, protected port settings, requested prompt and verification commands. Verification must follow the last configuration change. Detailed neighbor output can satisfy a summary request, but summary output cannot satisfy a request for IP details. A show command from configuration mode can use `do`.
- Hints and worked command solutions include explanations. First-try results are fixed on the first check, with no command errors or assistance. Failed and assisted attempts enter Needs review; a clean first check in a fresh retry clears review without rewriting the original first-try score. Repeated checks of unchanged work do not change scores.
- Command sessions, progress and review flags save under `englishstudy-ccna-discovery-v1` in this browser, with a visible fallback if browser storage is blocked. They do not sync between devices. Reset only affects this lesson. Session storage is limited to 500 commands per scenario; start a fresh retry when that limit is reached.
- This is a browser-only training model: no commands reach a real device. Neighbor output represents steady state after advertisements/cache aging, and configuration saves complete immediately. It is not a complete IOS emulator. The page contains the command reference and official Cisco source links; the questions are original practice material, not official exam questions.
- Implementation: `ccna-cdp-lldp.html` and `assets/ccna-discovery/{styles.css,engine.js,scenarios.js,app.js}`. No build step or third-party runtime is required. Keep these companion assets with the HTML when opening locally.
- Run `node scripts/test-ccna-discovery.cjs` for the dependency-free engine and scenario checks, and `node scripts/test-ccna-discovery-app.cjs` for app event, scoring and persistence checks using a lightweight DOM harness. Optional full browser tests require Playwright and its Chromium browser: `node scripts/test-ccna-discovery-browser.cjs` starts its own local server. The DOM harness does not test visual rendering.

## IELTS Reading vocabulary — new word list and quizzes

- [Open the interactive study page](https://wishyourbestcode.github.io/EnglishStudy/ielts-reading-vocabulary.html), [browse the full word list on GitHub](docs/ielts-reading-vocabulary.md), or [download the English/Korean CSV](assets/reading-vocab/word-list.csv).
- **661 study entries**: 541 Academic entries and 120 General Training entries across 18 passage/section groups. The collection includes 448 high-priority entries and 213 extra entries; three repeated terms keep their separate context-specific senses.
- Vocabulary is collected from the repository's four Academic Reading tests and two General Training Reading tests. Each entry has a simple English meaning, a Korean equivalent, a priority level, an original source example and a link to its PDF page. Core/extra labels are study priorities, not official IELTS frequency levels.
- The word list is the starting view. Filter by test or passage, search in English or Korean, listen to pronunciation when the browser supports it, and mark words for study.
- Typed sentence blanks follow the existing 500-phrase page's practice style, with guided support, hints, answer checking and manual Previous/Next controls. Definition quizzes and flashcards provide other ways to practise.
- Wrong and revealed answers go into a separate persistent mistake bank. Starting another quiz does not clear it. First-attempt scores stay fixed; correct answers in dedicated mistake practice clear those items.
- Source page links use the PDF's file-page numbering, one lower than the printed footer labels. Study excerpts repair a few obvious extraction errors; the existing PDF and Reading tests are unchanged.
- Curated definitions live in `assets/reading-vocab/terms.json`. Run `python3 scripts/build-reading-vocabulary.py` to verify source matches and regenerate `data.js`, the CSV and the Markdown list. The page loads its companion scripts and styles from `assets/reading-vocab/` without a build service.
- Word marks and mistakes save under `englishstudy-ielts-reading-vocabulary-v1` in this browser. They do not sync between devices. If storage is blocked, the page reports that progress will last only while it remains open. Existing pages keep their separate progress.
- Run `node scripts/test-reading-vocabulary.cjs` for dependency-free checks of the data contracts, filtering, first-attempt scoring, answer reveal, navigation, mistake clearing, persistence and blocked-storage fallback.

## Windows, CMD and PowerShell for IT support

- [Interactive guide](https://wishyourbestcode.github.io/EnglishStudy/lessons/it-support/windows-cmd-powershell.html): 110 commands and Windows tools, with 20 priority commands, 30 practice questions and 8 troubleshooting paths. Linked from the homepage and existing domain/DNS page.
- [Full Markdown reference](docs/it-support-commands.md): complete explanations, examples, permissions, interpretation, troubleshooting paths, answer key and official Microsoft documentation links.
- The entire command list is present in the HTML for reading without JavaScript. Search by task or output, filter by topic/window, save commands, copy individual examples, expand details, and print the full guide.
- Quiz questions test the listed commands and their meaning. First checked answers are fixed within a round; incorrect questions remain in review until answered correctly in a new round. Navigation is manual; rounds can be shuffled.
- Saved commands and mistakes use the browser key `englishstudy-it-support-v1`. They do not sync across devices. Storage failure leaves the reference and session practice usable.
- Examples target Windows 11 with Windows PowerShell 5.1 as the baseline. Optional modules and directory rights are marked. Fictional domains, addresses and accounts must be replaced. The page copies text only; it does not execute commands.
- Content lives in `assets/it-support/commands-data.js`; presentation uses `page-template.html`, `commands.css` and `commands.js` in that folder. After editing content or the template, run `python3 scripts/build-it-support.py` to regenerate both the static HTML and Markdown reference. No package installation or build service is required.
- Commands were reviewed against Microsoft documentation. The web interactions are distinct from executing the commands on a Windows endpoint; validate environment-specific actions in an authorized lab or support session.

## IELTS chart sentence patterns and typing practice

- `ielts-chart-sentences.html`: an expanded list of 50 core Task 1 sentence patterns, each beside a complete example and a Practise button. The highlighted wording is the exact target of its exercises. The five requested overview patterns and models are included verbatim.
- `assets/chart-sentences/`: styles, the 50-pattern data bank with 10 practice sentences per pattern (500 total), and the typing engine. The HTML also contains the complete initial list for reading without JavaScript. Keep the assets beside it for interactive practice.
- Sections: introductions, overviews, proportions, comparisons, increases, decreases, stability, extremes, numbers, and linking. Illustrative figures are practice data except for the supplied land-degradation example.
- Two modes: **Fill the phrase** hides the key wording inside a sentence; **Write the sentence** asks the learner to recall the complete model from a cue. These are memory exercises for the listed wording, not free-form writing assessment. Case, ordinary punctuation and extra spaces are ignored.
- Search or filter the sentence list, hide examples, practise one pattern or a section, and choose 5, 10, 25, 50, or all available sentences. Rounds follow the list order unless shuffled. Previous/Next controls and a sentence selector allow navigation.
- Corrections remain possible after a mismatch. The first result stays fixed for that round, and a correct first check in a fresh round clears the review exercise. Revealing a model adds it to review. Phrase and full-sentence mistakes are tracked separately.
- Drafts, rounds and progress save in this browser under `englishstudy-chart-patterns-v2` and do not sync between devices. The previous multiple-choice lesson's browser data uses a different key and is not reinterpreted as typing progress. Reset affects this typing lesson only.

## IELTS Reading and Writing study guide

- `land-degradation-typing.html`: simplified, pie-chart-only Task 1 report with paragraph navigation, full-answer typing, live accuracy and speed feedback. The full test also contains a regional table.

- `ielts-reading.html`: six complete Reading tests (four Academic and two General Training), 240 answer fields, browser-saved progress, and answer checking against the uploaded guide's keys.
- `ielts-writing.html`: twelve Writing tasks with original prompts and charts, word counts, separately saved drafts, and source model/candidate answers. Writing is not automatically graded.
- The two practice pages are linked separately from the homepage. Each test has its own source PDF download; Reading downloads include the answer key and Writing downloads include the supplied responses.
- The complete uploaded source is preserved as `assets/ielts/ielts-study-guide.pdf`. Original diagrams and mixed Reading/Writing page boundaries are retained through source images. `assets/ielts/source-map.json` records the physical source pages and crop coordinates, and `reading-answers.json` records accepted answers and source-specific checking rules.
- Drafts and Reading answers stay in the browser where they were entered. Use the Writing download control to keep a separate copy. The source material is a study guide, and a raw Reading practice score is not an official IELTS band score.

## Publish on GitHub Pages

1. Create the public repository `WishYourBestCode/EnglishStudy` and use `main` as the default branch.
2. Upload the contents of the extracted folder. The repository's top level should contain `index.html`, `catalog.json`, the other site files, and the `lessons` folder.
3. Under **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, and save.
4. After GitHub finishes building, use **Visit site**. The expected address is `https://wishyourbestcode.github.io/EnglishStudy/`.

## Add another subject or lesson

To make a lesson available on every device, upload a standalone HTML file under `lessons/<subject>/`. For example, `lessons/grammar/past-perfect.html` appears as “Past perfect” under “Grammar” after GitHub Pages rebuilds. The catalog uses standard GitHub Pages branch publishing with Jekyll. Keep the HTML file free of YAML front matter and use hyphens between words in folder and file names.

For personal study, use **Add a lesson** on the homepage. Files and links you save there stay in the browser and browser profile where you added them.



