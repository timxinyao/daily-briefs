# Daily News (每日资讯站)

[English](README.md) | [中文](README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Daily News (每日资讯站) is a public, mobile-first site for a daily AI morning briefing, in-depth reads, and Grok Bot updates. Each issue covers the previous calendar day in the Asia/Shanghai time zone. The wording on every page is the original delivered text; it is not rewritten for the site.

**Live site:** [https://timxinyao.github.io/daily-briefs/](https://timxinyao.github.io/daily-briefs/)

## Features

- A home page catalog organized by coverage date
- Opening the site takes you to today's issue in the Asia/Shanghai time zone, or to the latest published day if today's page is not up yet
- One page per day, with three sections: the morning briefing, in-depth reads, and Grok Bot updates
- Items collapsed by default, so you can scan titles and a one-line summary, then open only what you need
- The morning collection note is kept on the day page, collapsed under **采集说明** until you open it
- A date drawer from the catalog icon in the top-left corner, so you can switch days without opening a separate catalog page
- Icon-only controls in the top bar: a catalog button, an expand/collapse toggle on day pages, and a refresh button
- A fixed bottom bar on day pages to jump between the three sections without leaving the page
- Add to Home Screen on iPhone to use it as a standalone web app
- Day pages are generated from one shared template and a JSON data file. GitHub Pages still serves plain static HTML; there is no bundler, and no external fonts, scripts, or analytics

## Using the site

Open the [live site](https://timxinyao.github.io/daily-briefs/) in a browser.

On iPhone, open the site in Safari, tap Share, then Add to Home Screen. The home screen name is 每日资讯站.

The site root opens today's page, or the latest published day if today has not been published yet. Tap the catalog icon in the top-left corner to open the date list. On a day page, use **早报**, **深读**, and **Grok Bot** at the bottom to scroll to that section. Use the expand/collapse button in the top bar to open or close every item. Use the refresh button to reload the page.

## Running locally

```bash
git clone https://github.com/timxinyao/daily-briefs.git
cd daily-briefs
```

You can open `index.html` directly in a browser to browse the catalog (the automatic redirect is skipped on the `file:` protocol), or serve the folder:

```bash
python3 -m http.server 8080
```

Then visit [http://127.0.0.1:8080/](http://127.0.0.1:8080/). A local server follows the same rule as the live site: the root opens today's page, or the latest published day if today is missing.

## Daily publish

A daily run should only author content for that coverage date. Do not hand-edit the template, stylesheet, or day-page chrome.

1. Write `data/YYYY-MM-DD.json` for the coverage date in Asia/Shanghai (not the date the issue is published). Follow `data/day.schema.json`. A short filled-in example is in `data/day.example.json`; save it as `data/YYYY-MM-DD.json` before publishing, because the command requires the file name to match the coverage date. Put the morning collection note in `morning.coverage_note` as HTML; it lands in the closed **采集说明** disclosure. Keep item titles and blurbs as plain text, and item bodies as HTML so the final copy and links can be placed without a second rewrite.
2. From the repository root, run:

```bash
python3 scripts/publish-day.py data/YYYY-MM-DD.json
```

This validates the file, writes `days/YYYY-MM-DD.html` from `templates/day.html`, and inserts or updates the matching row in `index.html` (the date and the real counts are derived from the data). The catalog stays newest-first. The script does not commit or push.
3. Commit `data/YYYY-MM-DD.json`, `days/YYYY-MM-DD.html`, and `index.html`, then push to `main`.

If you change the shared template or styles, regenerate every day page and commit the result:

```bash
python3 scripts/build-days.py
```

### Data fields

| Field | Role |
| --- | --- |
| `date` | Coverage date, `YYYY-MM-DD`. Must match the file name. |
| `morning.coverage_note` | Collection/process note, HTML, collapsed under **采集说明**. |
| `morning.items` | Morning briefing items. |
| `depth.lede` | Short HTML lede under 深读. |
| `depth.items` | In-depth items. |
| `grokbot.lede` | Coverage-time HTML lede. |
| `grokbot.groups` | Named groups, each with `title` and `items`. |

Each item has `title`, optional `blurb`, and `body` (HTML). Set `"numbered": false` on a source-note or statistics row so it is not numbered and is omitted from the catalog counts. Section headings are optional and default from the date (`AI 早报｜Y 年 M 月 D 日`, `深读`, `每日 Grok Bot 动态｜YYYY-MM-DD`).

## Repository layout

```
index.html              Home page catalog (source of truth for published dates)
days/                   Generated HTML, one page per coverage date
data/                   Day content (YYYY-MM-DD.json) and the JSON schema
templates/day.html      Shared day-page layout
scripts/publish-day.py  Daily publish: validate, generate one page, update the catalog
scripts/build-days.py   Rebuild every day page after a template change
assets/                 Shared CSS, icons, and scripts
manifest.webmanifest    Web app manifest
LICENSE                 MIT License
README.md               English readme
README.zh-CN.md         Chinese readme
.nojekyll               Tells GitHub Pages to serve the files as they are
```

## Contributing

Issues and pull requests are welcome. Please do not add tracking, external fonts, or a bundler unless there is a clear need. Public attribution is `timxinyao` only.

## License

This project is released under the [MIT License](LICENSE). Copyright (c) 2026 [timxinyao](https://github.com/timxinyao).
