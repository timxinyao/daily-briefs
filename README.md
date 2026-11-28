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
- The morning collection note is kept on the day page, collapsed until you open it
- A fixed bottom bar on day pages to jump between the three sections without leaving the page
- A date drawer from the catalog button in the top-left corner, so you can switch days without opening a separate catalog page
- Add to Home Screen on iPhone to use it as a standalone web app
- Plain static HTML, CSS, and a little JavaScript: no build step, no bundler, and no external fonts, scripts, or analytics

## Using the site

Open the [live site](https://timxinyao.github.io/daily-briefs/) in a browser.

On iPhone, open the site in Safari, tap Share, then Add to Home Screen. The home screen name is 每日资讯站.

The site root opens today's page, or the latest published day if today has not been published yet. Tap **目录** in the top-left corner to open the date list. On a day page, use **早报**, **深读**, and **Grok Bot** at the bottom to scroll to that section. Use **全部展开** / **全部收起** in the top bar to expand or collapse every item.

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

## Adding a day

1. Copy an existing file in `days/` to `days/YYYY-MM-DD.html`. Use the coverage date in Asia/Shanghai, not the date the issue was published.
2. Keep the original briefing text, keep every item collapsed by default, and keep relative links to the stylesheet, manifest, icons, and home page. Store the morning collection note in a closed `details.coverage-note` block rather than as a visible lede.
3. Put morning items in `#morning`, in-depth reads in `#depth`, and Grok Bot updates in `#grokbot`.
4. Add a new row at the top of the date list in `index.html`, with the real item counts. The date drawer reads this list, so the home page is the source of truth.

## Repository layout

```
index.html              Home page catalog
days/                   One HTML page per coverage date
assets/                 Shared CSS, icons, and small scripts
manifest.webmanifest    Web app manifest
LICENSE                 MIT License
README.md               English readme
README.zh-CN.md         Chinese readme
.nojekyll               Tells GitHub Pages to serve the files as they are
```

## Contributing

Issues and pull requests are welcome. Please do not add tracking, external fonts, or a build step unless there is a clear need. Public attribution is `timxinyao` only.

## License

This project is released under the [MIT License](LICENSE). Copyright (c) 2026 [timxinyao](https://github.com/timxinyao).
