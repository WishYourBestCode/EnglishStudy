# EnglishStudy

Open `index.html` for the study library. The homepage highlights eleven study resources, including separate IELTS Reading and Writing practice, chart sentence patterns, workplace English, vocabulary, essay typing, and IT support commands. Additional subject lessons remain in `lessons/`. The included pages work when opened from an extracted folder with their companion assets.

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

