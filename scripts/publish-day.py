#!/usr/bin/env python3
"""Validate one day's data, generate its page, and update the catalog.

Usage, from the repository root:

    python3 scripts/publish-day.py data/YYYY-MM-DD.json

This script does not commit or push.
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from daypages import DayPageError, ROOT, publish_day


def main(argv: list[str]) -> int:
    if len(argv) != 2 or argv[1] in {"-h", "--help"}:
        print(__doc__.strip(), file=sys.stderr if len(argv) != 2 else sys.stdout)
        return 0 if len(argv) == 2 else 2

    path = Path(argv[1])
    if not path.is_absolute():
        path = (Path.cwd() / path).resolve()
    try:
        result = publish_day(path)
    except DayPageError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 1

    rel_html = result["html"].relative_to(ROOT)
    print(f"wrote {rel_html}")
    print(f"counts {result['counts']}")
    if result["index_changed"]:
        print("updated index.html catalog row")
    else:
        print("index.html catalog row already up to date")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
