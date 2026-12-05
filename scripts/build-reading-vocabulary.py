#!/usr/bin/env python3
"""Build the reading vocabulary data, CSV, and browsable GitHub word list.

The curated terms are checked against the repository's IELTS source text.
Run from any directory: python3 scripts/build-reading-vocabulary.py
No external packages or network access are required.
"""
from __future__ import annotations

import csv
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets" / "reading-vocab"
SOURCE = ROOT / "assets" / "ielts" / "content.js"
PDF = "assets/ielts/ielts-study-guide.pdf"

# File-page numbers, not printed footer labels (printed = file page + 1).
# Exclude questions, answer keys, Listening, and Writing.
BOUNDS = {
    1: ("academic-1", 18, 21, "A chronicle of Time Keeping", "Questions 1-4", False),
    2: ("academic-1", 24, 25, "AIR TRAFFIC CONTROL IN THE USA", "Questions 20-26", False),
    3: ("academic-1", 26, 28, "Can human beings communicate by thought alone?", "Questions 27-30", True),
    4: ("academic-2", 41, 43, "Sheet glass manufacture: the float process", "Questions 1-8", False),
    5: ("academic-2", 46, 47, "A. This book will provide", "Questions 18-22", True),
    6: ("academic-2", 49, 51, "The meaning and power of smell", "Questions 33-36", False),
    7: ("academic-3", 63, 65, "Striking Back at Lightning with Lasers", "Questions 7-3", False),
    8: ("academic-3", 67, 69, "The Nature of Genius", "Questions 14-18", False),
    9: ("academic-3", 71, 73, "HOW DOES THE BIOLOGICAL CLOCK TICK?", "Questions 33-36", False),
    10: ("academic-4", 86, 88, "LAND OF THE RISING SUM", "Questions 6-9", False),
    11: ("academic-4", 90, 91, "Biological control of pests", "Questions 14-17", False),
    12: ("academic-4", 94, 95, "Collecting Ant Specimens", "Questions 27-30", False),
}

# Clearly identifiable PDF extraction errors. Original repository text is kept
# unchanged; only study excerpts normalize these joins and glyph substitutions.
REPAIRS = {
    "therestrictions": "the restrictions",
    "goodmeteorological": "good meteorological",
    "academicsSince": "academics. Since",
    "equinoxeswere": "equinoxes were",
    "positiveresults": "positive results",
    "independentschools": "independent schools",
    "United Slates": "United States",
    "continuously Hows": "continuously flows",
    "In tact, infants": "In fact, infants",
    "ants arc": "ants are",
    "Many ants arc": "Many ants are",
    "forthcoming held tests": "forthcoming field tests",
    "making dear, flat glass": "making clear, flat glass",
    "worldwideadoption": "worldwide adoption",
}

# Short contiguous excerpts avoid showing the same answer twice in one prompt.
SHORT_EXCERPTS = {
    "interval": "a system in which each interval of darkness",
    "tinted": "This process allows the manufacture of clear, tinted and coated glass for buildings",
    "stumbling block": "However, there is still a big stumbling block.",
    "outstrip": "This does not minimize the supremacy of their achievements, which outstrip our own",
    "mythology": "In the mythology of giftedness, it is popularly believed",
    "defective": "if people are talented in one area, they must be defective in another",
    "impractical": "that intellectuals are impractical",
    "burn out": "that prodigies burn too brightly too soon and burn out",
    "eccentric": "that gifted people are eccentric",
    "adversity": "that adversity makes men wise",
    "beneficial": "early encouragement and teaching by parents and tutors had beneficial effects on the intellectual, artistic or musical development of the children",
    "adjustment": "but caused great difficulties of adjustment later in their lives",
}


def clean(text: str, paragraphs: bool = False) -> str:
    text = text.replace("\u00ad", "").replace("\uf0b7", " ")
    for old, new in REPAIRS.items():
        text = text.replace(old, new)
    text = re.sub(r"(?<=\w)-\s*\n\s*(?=\w)", "-", text)
    if paragraphs:
        text = re.sub(r"(?m)^\s*[A-H]\.\s+", "", text)
        return "\n\n".join(re.sub(r"\s+", " ", p).strip() for p in re.split(r"\n\s*\n", text) if p.strip())
    return re.sub(r"\s+", " ", text).strip()


def pattern(term: str) -> re.Pattern:
    parts = re.split(r"[\s\-–—]+", term.strip())
    return re.compile(r"(?<![A-Za-z])" + r"[\s\-–—]+".join(re.escape(p) for p in parts) + r"(?![A-Za-z])", re.I)


def load_source() -> dict:
    js = SOURCE.read_text(encoding="utf-8")
    return json.loads(js[js.index("{"):].strip().removesuffix(";"))


def academic_corpus(source: dict, gid: int) -> tuple[str, list[tuple[int, int, int]]]:
    test_id, start_page, end_page, start_text, end_text, keep = BOUNDS[gid]
    test = next(t for t in source["tests"] if t["id"] == test_id)
    pages = {p["page"]: p["text"] for p in test["reading"]["pages"]}
    spans, result = [], ""
    for page in range(start_page, end_page + 1):
        text = pages[page]
        if page == start_page:
            index = text.lower().index(start_text.lower())
            text = text[index if keep else index + len(start_text):]
        if page == end_page:
            text = text[:text.lower().index(end_text.lower())]
        text = clean(text, paragraphs=True)
        if not text:
            continue
        if result:
            result += " "
        spans.append((len(result), len(result) + len(text), page))
        result += text
    return result, spans


def sentence_spans(text: str):
    # Keep whole paragraphs' sentences, while avoiding splits in decimal numbers,
    # common abbreviations, or initials. Paragraph boundaries also split subtitles.
    boundaries = {0, len(text)}
    for m in re.finditer(r"\n\n+", text):
        boundaries.update([m.start(), m.end()])
    for m in re.finditer(r"[.!?][\"'’”)]*\s+(?=[A-Z'‘\"(])", text):
        previous = text[max(0, m.start() - 10):m.start() + 1]
        if re.search(r"(?:e\.g\.|i\.e\.|Mr\.|Mrs\.|Dr\.|etc\.|U\.S\.)$", previous):
            continue
        boundaries.add(m.end())
    positions = sorted(boundaries)
    return [(a, b) for a, b in zip(positions, positions[1:]) if text[a:b].strip()]


def excerpt_for(term: str, corpus: str, spans: list) -> tuple[str, str, int]:
    regex = pattern(term)
    if term in SHORT_EXCERPTS:
        short = SHORT_EXCERPTS[term]
        start = corpus.index(short)
        match = regex.search(short)
        page = next(p for s, e, p in spans if s <= start + match.start() < e)
        context = short if short.endswith(".") else short + " …"
        if term in {"interval", "defective", "impractical", "burn out", "eccentric", "adversity", "beneficial", "adjustment"}:
            context = "… " + context
        return context, match.group(), page
    sentences = sentence_spans(corpus)
    candidates = []
    for match in regex.finditer(corpus):
        sentence = next(((a, b) for a, b in sentences if a <= match.start() < b), None)
        if sentence is None:
            continue
        a, b = sentence
        context = clean(corpus[a:b])
        found = list(regex.finditer(context))
        if len(found) != 1:
            continue
        # Prefer full, concise source sentences. Longer real sentences are still
        # usable; do not invent an example solely to shorten the quiz.
        score = (0 if context.endswith((".", "?", "!", "'", "’")) else 1,
                 0 if 45 <= len(context) <= 360 else 1,
                 len(context))
        page = next(p for s, e, p in spans if s <= match.start() < e)
        candidates.append((score, context, found[0].group(), page))
    if not candidates:
        raise ValueError(f"No unambiguous source sentence for {term!r}")
    _, context, answer, page = min(candidates, key=lambda x: x[0])
    return context, answer, page


def aliases(answer: str, term: str, extra: list | None = None) -> list[str]:
    values = {answer, term, *(extra or [])}
    pairs = [("labor", "labour"), ("minimizing", "minimising"),
             ("minimize", "minimise"), ("neutralizing", "neutralising"),
             ("homogenizing", "homogenising"), ("standardized", "standardised"),
             ("odor", "odour"), ("favor", "favour"), ("tranquility", "tranquillity"),
             ("skeptical", "sceptical"), ("utilized", "utilised")]
    for a, b in pairs:
        for value in list(values):
            if a in value.lower():
                values.add(re.sub(re.escape(a), b, value, flags=re.I))
            if b in value.lower():
                values.add(re.sub(re.escape(b), a, value, flags=re.I))
    return sorted(values, key=str.casefold)


def build() -> dict:
    curated = json.loads((ASSETS / "terms.json").read_text(encoding="utf-8"))
    source = load_source()
    corpora = {gid: academic_corpus(source, gid) for gid in BOUNDS}
    groups = curated["groups"]
    entries = []
    seen = set()
    all_pages = {t["id"]: {p["page"]: p["text"] for p in t["reading"]["pages"]} for t in source["tests"]}
    by_group = {g["id"]: g for g in groups}
    for row in curated["entries"]:
        gid, term = row["groupId"], row["term"]
        if gid in BOUNDS:
            context, answer, page = excerpt_for(term, *corpora[gid])
        else:
            context, answer, page = clean(row["context"]), row["answer"], row["pdfPage"]
            pages = all_pages[by_group[gid]["testId"]]
            source_window = clean(" ".join(pages.get(n, "") for n in (page - 1, page, page + 1)))
            if context not in source_window:
                raise ValueError(f"Source excerpt mismatch: {term}, PDF page {page}")
            if not pattern(answer).search(clean(pages.get(page, ""))):
                raise ValueError(f"Answer missing from assigned source page: {term}, PDF page {page}")
        matches = list(pattern(answer).finditer(context))
        if len(matches) != 1:
            raise ValueError(f"Expected one occurrence in context for {term}, found {len(matches)}")
        match = matches[0]
        answer = match.group()
        cloze = context[:match.start()] + "{{blank}}" + context[match.end():]
        eid = row.get("id") or f"{gid}:{term.lower()}"
        if eid in seen:
            raise ValueError(f"Duplicate ID {eid}")
        seen.add(eid)
        entries.append({
            "id": eid, "groupId": gid, "term": term,
            "meaning": row["meaning"], "korean": row["korean"],
            "priority": row["priority"],
            "source": {"context": context, "pdfPage": page, "printedPage": page + 1,
                       "url": f"{PDF}#page={page}"},
            "cloze": cloze, "answer": answer,
            "accepts": aliases(answer, term, row.get("accepts")),
        })
    data = {"version": 1, "title": "IELTS Reading Vocabulary",
            "source": {"label": "IELTS study guide in EnglishStudy",
                       "pdf": PDF, "repositoryCommit": curated["sourceCommit"],
                       "note": "Vocabulary and study definitions from this repository's reading texts. Source excerpts have minor PDF extraction repairs. File-page links differ from printed footers by one."},
            "groups": groups, "entries": entries}
    (ASSETS / "data.js").write_text("window.IELTS_READING_VOCAB = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    write_csv(data)
    write_markdown(data)
    counts = Counter(e["groupId"] for e in entries)
    print(json.dumps({"entries": len(entries), "uniqueTerms": len({e["term"].lower() for e in entries}),
                      "core": sum(e["priority"] == "core" for e in entries),
                      "groups": len(groups), "byGroup": dict(counts)}, ensure_ascii=False))
    return data


def write_csv(data: dict) -> None:
    groups = {g["id"]: g for g in data["groups"]}
    with (ASSETS / "word-list.csv").open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["Test", "Passage/section", "Topic", "Word or phrase", "English meaning", "Korean meaning", "Priority", "Source PDF page", "Printed page", "Source example"])
        for e in data["entries"]:
            g = groups[e["groupId"]]
            writer.writerow([g["testLabel"], g["passage"], g["title"], e["term"], e["meaning"], e["korean"], e["priority"], e["source"]["pdfPage"], e["source"]["printedPage"], e["source"]["context"]])


def write_markdown(data: dict) -> None:
    entries = data["entries"]
    def cell(s):
        return str(s).replace("|", "\\|").replace("\n", " ")
    out = ["# IELTS Reading Vocabulary", "",
           "[Open the interactive word list and quizzes](https://wishyourbestcode.github.io/EnglishStudy/ielts-reading-vocabulary.html) · [Download the CSV](../assets/reading-vocab/word-list.csv)", "",
           f"{len(entries)} study entries across four Academic tests (12 passages) and two General Training tests (six sections). Repeated words with a different source or sense remain separate study entries.", "",
           "The list below is drawn from the reading texts already in this repository. English definitions and Korean equivalents explain the word in its passage context. The interactive page adds source sentences, typed blanks, definition quizzes, flashcards and a dedicated mistake review.", "",
           "Start with **Core** entries. **Extra** entries are useful specialized or less common vocabulary. These are study priorities, not official IELTS frequency rankings.", "",
           "Page links open the original full PDF at the **file page**. The printed footer is one higher. Study examples normalize a small number of clear extraction errors; the source PDF is unchanged.", "",
           "## Coverage", "", "| Test | Passage / section | Topic | Entries |", "| --- | --- | --- | ---: |"]
    for g in data["groups"]:
        n = sum(e["groupId"] == g["id"] for e in entries)
        out.append(f"| {cell(g['testLabel'])} | {g['passage']} | {cell(g['title'])} | {n} |")
    for g in data["groups"]:
        out += ["", f"## {g['testLabel']} · {g['passage']}. {g['title']}", "",
                "| Word / phrase | English meaning | Korean | Priority | Source PDF page |",
                "| --- | --- | --- | --- | ---: |"]
        for e in entries:
            if e["groupId"] != g["id"]:
                continue
            p = e["source"]["pdfPage"]
            out.append(f"| {cell(e['term'])} | {cell(e['meaning'])} | {cell(e['korean'])} | {e['priority'].title()} | [{p}](../{PDF}#page={p}) |")
    out += ["", "## Updating the list", "",
            "Edit `assets/reading-vocab/terms.json`, then run `python3 scripts/build-reading-vocabulary.py`. The builder checks each term and source sentence, and regenerates `data.js`, the CSV and this Markdown list. The interactive page uses the same generated data for its list and quizzes.", ""]
    (ROOT / "docs" / "ielts-reading-vocabulary.md").write_text("\n".join(out), encoding="utf-8")


if __name__ == "__main__":
    build()
