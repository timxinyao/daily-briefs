#!/usr/bin/env python3
"""Rebuild every day page from data/YYYY-MM-DD.json and templates/day.html.

Usage, from the repository root:

    python3 scripts/build-days.py

Does not edit index.html. Does not commit or push.
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from daypages import DayPageError, ROOT, build_all


def main() -> int:
    try:
        written = build_all()
    except DayPageError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 1
    for path in written:
        print(f"wrote {path.relative_to(ROOT)}")
    print(f"rebuilt {len(written)} day page(s)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
