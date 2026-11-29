# EnglishStudy

Open `index.html` for the study library. The homepage highlights ten study resources, including separate IELTS Reading and Writing practice, chart sentence quizzes, workplace English, vocabulary, essay typing, and IT support commands. Additional subject lessons remain in `lessons/`. The included pages work when opened from an extracted folder with their companion assets.

## IELTS chart sentences and 500-question quiz

- `ielts-chart-sentences.html`: a visual guide to common Task 1 sentence patterns, including ten starter patterns and examples for ten skills.
- `assets/chart-sentences/`: styles, a static bank of exactly 500 original multiple-choice questions (50 per topic), and the quiz engine. Keep these files with the HTML page when downloading it.
- Topics: introductions, overviews, proportions, comparisons, trends, stability/peaks/lows, prepositions, grammar, precise figures, and sentence correction. Practice figures are invented except for the existing land-degradation example.
- Choose 10, 25, 50, 100, or all available questions, filter by topic and untried questions or saved mistakes, and choose random or numbered order. Each question has four choices, a hint, and an explanation. Chart questions include an accessible data table.
- Previous/Next controls and a question selector allow navigation. A checked answer is locked for the round. Revealed answers count as checked but earn no credit. A new correct attempt clears a question from saved mistakes.
- The active round, answer order, progress and mistakes save in this browser under `englishstudy-chart-sentences-v1`. Progress does not sync across browsers or devices. Reset clears only this lesson's saved state. Quiz percentages are practice results, not IELTS band scores.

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
