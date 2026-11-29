"""Shared helpers for building day pages and updating the catalog."""

from __future__ import annotations

import json
import re
from datetime import date
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
DAYS_DIR = ROOT / "days"
TEMPLATE_PATH = ROOT / "templates" / "day.html"
INDEX_PATH = ROOT / "index.html"
SCHEMA_PATH = DATA_DIR / "day.schema.json"

DATE_RE = re.compile(r"^[0-9]{4}-[0-9]{2}-[0-9]{2}$")
DAY_FILE_RE = re.compile(r"^[0-9]{4}-[0-9]{2}-[0-9]{2}\.json$")
FORBIDDEN_BODY = re.compile(r"<(script|style|iframe|object|embed)\b", re.I)

ARCHIVE_LIST_RE = re.compile(
    r'(<ul class="archive-list" id="archive">)(.*?)(</ul>)',
    re.S,
)
ARCHIVE_ROW_RE = re.compile(
    r'<a class="archive-row" href="([^"]+)"[^>]*>.*?'
    r'<time class="archive-date" datetime="([^"]+)">([^<]*)</time>\s*'
    r'<span class="archive-counts">([^<]*)</span>',
    re.S,
)


class DayPageError(ValueError):
    pass


def load_json(path: Path) -> dict:
    try:
        text = path.read_text(encoding="utf-8")
    except OSError as exc:
        raise DayPageError(f"Cannot read {path}: {exc}") from exc
    try:
        data = json.loads(text)
    except json.JSONDecodeError as exc:
        raise DayPageError(f"Invalid JSON in {path}: {exc}") from exc
    if not isinstance(data, dict):
        raise DayPageError(f"{path} must contain a JSON object")
    return data


def _expect_dict(value, path: str) -> dict:
    if not isinstance(value, dict):
        raise DayPageError(f"{path} must be an object")
    return value


def _expect_str(value, path: str, *, allow_empty: bool = True) -> str:
    if not isinstance(value, str):
        raise DayPageError(f"{path} must be a string")
    if not allow_empty and not value.strip():
        raise DayPageError(f"{path} must not be empty")
    return value


def _expect_list(value, path: str) -> list:
    if not isinstance(value, list):
        raise DayPageError(f"{path} must be an array")
    return value


def _unexpected(obj: dict, allowed: set[str], path: str) -> None:
    extra = sorted(set(obj) - allowed)
    if extra:
        raise DayPageError(f"{path} has unexpected field(s): {', '.join(extra)}")


def _validate_item(item, path: str) -> None:
    item = _expect_dict(item, path)
    _unexpected(item, {"title", "blurb", "body", "numbered"}, path)
    _expect_str(item.get("title"), f"{path}.title", allow_empty=False)
    if "blurb" in item:
        _expect_str(item.get("blurb"), f"{path}.blurb", allow_empty=True)
    body = _expect_str(item.get("body"), f"{path}.body", allow_empty=False)
    if FORBIDDEN_BODY.search(body):
        raise DayPageError(f"{path}.body contains a forbidden HTML tag")
    if "numbered" in item and not isinstance(item["numbered"], bool):
        raise DayPageError(f"{path}.numbered must be a boolean")


def _validate_html_field(value, path: str, *, allow_empty: bool) -> None:
    text = _expect_str(value, path, allow_empty=allow_empty)
    if FORBIDDEN_BODY.search(text or ""):
        raise DayPageError(f"{path} contains a forbidden HTML tag")


def validate_day(data: dict, *, source: Path | None = None) -> None:
    _unexpected(data, {"date", "morning", "depth", "grokbot"}, "day")
    date_str = _expect_str(data.get("date"), "date", allow_empty=False)
    if not DATE_RE.match(date_str):
        raise DayPageError("date must be YYYY-MM-DD")
    try:
        date.fromisoformat(date_str)
    except ValueError as exc:
        raise DayPageError(f"date is not a valid calendar date: {date_str}") from exc
    if source is not None:
        if not DAY_FILE_RE.match(source.name):
            raise DayPageError(
                f"{source.name} must be named YYYY-MM-DD.json to match the publish date (date field)"
            )
        if source.stem != date_str:
            raise DayPageError(f"Publish date (date field) {date_str} does not match file name {source.name}")

    morning = _expect_dict(data.get("morning"), "morning")
    _unexpected(morning, {"heading", "coverage_note", "items"}, "morning")
    if "heading" in morning:
        _expect_str(morning["heading"], "morning.heading", allow_empty=False)
    _validate_html_field(morning.get("coverage_note"), "morning.coverage_note", allow_empty=True)
    items = _expect_list(morning.get("items"), "morning.items")
    for i, item in enumerate(items):
        _validate_item(item, f"morning.items[{i}]")

    depth = _expect_dict(data.get("depth"), "depth")
    _unexpected(depth, {"heading", "lede", "items"}, "depth")
    if "heading" in depth:
        _expect_str(depth["heading"], "depth.heading", allow_empty=False)
    _validate_html_field(depth.get("lede"), "depth.lede", allow_empty=True)
    items = _expect_list(depth.get("items"), "depth.items")
    for i, item in enumerate(items):
        _validate_item(item, f"depth.items[{i}]")

    grokbot = _expect_dict(data.get("grokbot"), "grokbot")
    _unexpected(grokbot, {"heading", "lede", "groups"}, "grokbot")
    if "heading" in grokbot:
        _expect_str(grokbot["heading"], "grokbot.heading", allow_empty=False)
    _validate_html_field(grokbot.get("lede"), "grokbot.lede", allow_empty=True)
    groups = _expect_list(grokbot.get("groups"), "grokbot.groups")
    for g, group in enumerate(groups):
        group = _expect_dict(group, f"grokbot.groups[{g}]")
        _unexpected(group, {"title", "items"}, f"grokbot.groups[{g}]")
        _expect_str(group.get("title"), f"grokbot.groups[{g}].title", allow_empty=False)
        items = _expect_list(group.get("items"), f"grokbot.groups[{g}].items")
        for i, item in enumerate(items):
            _validate_item(item, f"grokbot.groups[{g}].items[{i}]")


def load_day(path: Path) -> dict:
    data = load_json(path)
    validate_day(data, source=path)
    return data


def parse_iso_date(date_str: str) -> date:
    return date.fromisoformat(date_str)


def title_date(date_str: str) -> str:
    d = parse_iso_date(date_str)
    return f"{d.year}年{d.month}月{d.day}日"


def is_numbered(item: dict) -> bool:
    return item.get("numbered", True)


def count_numbered(items: list) -> int:
    return sum(1 for item in items if is_numbered(item))


def counts_label(data: dict) -> str:
    morning = count_numbered(data["morning"]["items"])
    depth = count_numbered(data["depth"]["items"])
    grok = sum(count_numbered(group["items"]) for group in data["grokbot"]["groups"])
    return f"早报 {morning} 条 · 深读 {depth} 篇 · Grok Bot {grok} 条"


def counts_html(data: dict) -> str:
    morning = count_numbered(data["morning"]["items"])
    depth = count_numbered(data["depth"]["items"])
    grok = sum(count_numbered(group["items"]) for group in data["grokbot"]["groups"])
    return (
        f'<span class="count"><span class="count-num">{morning}</span> 条</span>'
        '<span class="count-sep" aria-hidden="true">·</span>'
        f'<span class="count"><span class="count-num">{depth}</span> 篇</span>'
        '<span class="count-sep" aria-hidden="true">·</span>'
        f'<span class="count"><span class="count-num">{grok}</span> 条</span>'
    )


def iter_data_files(data_dir: Path = DATA_DIR) -> list[Path]:
    return sorted(
        path for path in data_dir.glob("*.json") if DAY_FILE_RE.match(path.name)
    )


def _indent_block(text: str, spaces: int) -> str:
    pad = " " * spaces
    lines = text.replace("\r\n", "\n").split("\n")
    return "\n".join(pad + line if line else "" for line in lines)


def _render_item(item: dict, number: int | None) -> str:
    classes = "item has-num" if number is not None else "item"
    parts = ["          <details class=\"%s\">" % classes, "            <summary>"]
    if number is not None:
        parts.append(f'              <span class="num">{number:02d}</span>')
    blurb = item.get("blurb") or ""
    blurb_html = f'<span class="blurb">{escape(blurb)}</span>' if blurb else ""
    parts.append(
        "              <span class=\"summary-text\">"
        f'<span class="item-title">{escape(item["title"])}</span>'
        f"{blurb_html}</span>"
    )
    parts.append('              <span class="chevron" aria-hidden="true"></span>')
    parts.append("            </summary>")
    parts.append('            <div class="entry-body">')
    parts.append(_indent_block(item["body"].strip(), 14))
    parts.append("            </div>")
    parts.append("          </details>")
    return "\n".join(parts)


def _render_item_list(items: list, start_number: int = 1) -> tuple[str, int]:
    blocks = ['        <div class="item-list">']
    next_number = start_number
    for item in items:
        if is_numbered(item):
            blocks.append(_render_item(item, next_number))
            next_number += 1
        else:
            blocks.append(_render_item(item, None))
    blocks.append("        </div>")
    return "\n".join(blocks), next_number


def render_content(data: dict) -> str:
    morning = data["morning"]
    depth = data["depth"]
    grokbot = data["grokbot"]

    chunks = ['      <section id="morning">', '        <h2>早报</h2>']
    list_html, _ = _render_item_list(morning["items"])
    chunks.append(list_html)
    if morning["coverage_note"].strip():
        chunks.extend([
            '        <details class="coverage-note">',
            '          <summary>采集说明<span class="chevron" aria-hidden="true"></span></summary>',
            f'          <p class="lede">{morning["coverage_note"]}</p>',
            '        </details>',
        ])
    chunks.append("      </section>")
    chunks.append("")
    chunks.append('      <section id="depth">')
    chunks.append('        <h2>深读</h2>')
    if depth["lede"].strip():
        chunks.append(f'        <p class="lede">{depth["lede"]}</p>')
    list_html, _ = _render_item_list(depth["items"])
    chunks.append(list_html)
    chunks.append("      </section>")
    chunks.append("")
    chunks.append('      <section id="grokbot">')
    chunks.append('        <h2>Grok Bot</h2>')
    if grokbot["lede"].strip():
        chunks.append(f'        <p class="lede">{grokbot["lede"]}</p>')
    next_number = 1
    for group in grokbot["groups"]:
        chunks.append(f'        <p class="group-title">{escape(group["title"])}</p>')
        list_html, next_number = _render_item_list(group["items"], start_number=next_number)
        chunks.append(list_html)
    chunks.append("      </section>")
    return "\n".join(chunks)


def render_day(data: dict, template: str) -> str:
    day = parse_iso_date(data["date"])
    html = template
    month_day = f"{day.month}月{day.day}日"
    html = html.replace("{{title_date}}", escape(title_date(data["date"])))
    html = html.replace("{{title_year}}", f"{day.year}年")
    html = html.replace("{{title_md}}", month_day)
    html = html.replace("{{nav_date}}", month_day)
    html = html.replace("{{counts_label}}", escape(counts_label(data)))
    html = html.replace("{{counts}}", counts_html(data))
    content = render_content(data)
    if "{{content}}" not in html:
        raise DayPageError("templates/day.html is missing {{content}}")
    html = html.replace("{{content}}", content)
    if not html.endswith("\n"):
        html += "\n"
    return html


def write_day_html(data: dict, *, template_path: Path = TEMPLATE_PATH, dest: Path | None = None) -> Path:
    template = template_path.read_text(encoding="utf-8")
    dest = dest or (DAYS_DIR / f"{data['date']}.html")
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(render_day(data, template), encoding="utf-8")
    return dest


def _archive_row(date_str: str, counts: str) -> str:
    label = title_date(date_str)
    return (
        "        <li>\n"
        f'          <a class="archive-row" href="days/{date_str}.html">\n'
        '            <span class="summary-text">\n'
        f'              <time class="archive-date" datetime="{escape(date_str)}">{escape(label)}</time>\n'
        f'              <span class="archive-counts">{escape(counts)}</span>\n'
        "            </span>\n"
        '            <span class="chevron" aria-hidden="true"></span>\n'
        "          </a>\n"
        "        </li>"
    )


def _parse_archive_rows(list_html: str) -> list[dict]:
    rows = []
    for match in ARCHIVE_ROW_RE.finditer(list_html):
        href, datetime_value, _label, counts = match.groups()
        if not DATE_RE.match(datetime_value):
            raise DayPageError(f"Catalog row has an invalid datetime: {datetime_value}")
        expected = f"days/{datetime_value}.html"
        if href != expected:
            raise DayPageError(f"Catalog row href {href} does not match datetime {datetime_value}")
        rows.append({"date": datetime_value, "counts": counts})
    return rows


def _read_archive(index_path: Path) -> tuple[str, re.Match[str]]:
    html = index_path.read_text(encoding="utf-8")
    match = ARCHIVE_LIST_RE.search(html)
    if not match:
        raise DayPageError(f"{index_path} is missing ul.archive-list#archive")
    return html, match


def upsert_index(data: dict, *, index_path: Path = INDEX_PATH) -> bool:
    html, match = _read_archive(index_path)
    rows = _parse_archive_rows(match.group(2))
    date_str = data["date"]
    counts = counts_label(data)
    found = False
    for row in rows:
        if row["date"] == date_str:
            row["counts"] = counts
            found = True
            break
    if not found:
        rows.append({"date": date_str, "counts": counts})
    return _write_archive(index_path, html, match, rows)


def _write_archive(index_path: Path, html: str, match: re.Match[str], rows: list[dict]) -> bool:
    rows = sorted(rows, key=lambda row: row["date"], reverse=True)
    inner = "\n" + "\n".join(_archive_row(row["date"], row["counts"]) for row in rows) + "\n      "
    new_list = match.group(1) + inner + match.group(3)
    new_html = html[: match.start()] + new_list + html[match.end() :]
    if new_html == html:
        return False
    index_path.write_text(new_html, encoding="utf-8")
    return True


def rebuild_index(*, data_dir: Path = DATA_DIR, index_path: Path = INDEX_PATH) -> bool:
    """Regenerate the catalog from dated data files, dropping stale rows."""
    html, match = _read_archive(index_path)
    rows = []
    for path in iter_data_files(data_dir):
        data = load_day(path)
        rows.append({"date": data["date"], "counts": counts_label(data)})
    return _write_archive(index_path, html, match, rows)


def publish_day(path: Path) -> dict:
    data = load_day(path)
    dest = write_day_html(data)
    index_changed = upsert_index(data)
    return {
        "date": data["date"],
        "html": dest,
        "counts": counts_label(data),
        "index_changed": index_changed,
    }


def build_all() -> list[Path]:
    files = iter_data_files()
    if not files:
        raise DayPageError(f"No YYYY-MM-DD.json files found in {DATA_DIR}")
    written = []
    for path in files:
        data = load_day(path)
        written.append(write_day_html(data))
    return written
