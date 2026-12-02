"""
# =============================================================================
# Copyright (c) ORCA - Open Robotic Club Ansbach. All rights reserved.
#
# This source code and all related materials are the property of ORCA - Open Robotic Club Ansbach (ORCA).
# They are made available under the PolyForm Noncommercial License 1.0.0
# (see LICENSE in the repository root). Members of ORCA and Hochschule Ansbach
# may use them for non-commercial purposes. Commercial use, and any use that
# goes beyond the license, requires prior written permission from ORCA.
#
# Written on behalf of ORCA. For questions about the origin, history or rights
# of this code, contact the author named below via GitHub.
#
# Author:         Krinxy
# Last modified:  2026-12-02
# =============================================================================
"""

import subprocess
import sys
from datetime import date
from pathlib import Path

AUTHOR = subprocess.run(["git", "config", "github.user"], capture_output=True, text=True, check=False).stdout.strip() or "UNSET-github.user"
OWNER = "ORCA - Open Robotic Club Ansbach"
LEGAL = [
    "=============================================================================",
    f"Copyright (c) {OWNER}. All rights reserved.",
    "",
    f"This source code and all related materials are the property of {OWNER} (ORCA).",
    "They are made available under the PolyForm Noncommercial License 1.0.0",
    "(see LICENSE in the repository root). Members of ORCA and Hochschule Ansbach",
    "may use them for non-commercial purposes. Commercial use, and any use that",
    "goes beyond the license, requires prior written permission from ORCA.",
    "",
    "Written on behalf of ORCA. For questions about the origin, history or rights",
    "of this code, contact the author named below via GitHub.",
    "",
]
PREFIXES = {
    ".py": "#",
    ".cs": "//",
    ".js": "//",
    ".ts": "//",
    ".tsx": "//",
    ".java": "//",
    ".rs": "//",
    ".go": "//",
    ".c": "//",
    ".cpp": "//",
}


def header(prefix: str, today: str) -> str:
    lines = [*LEGAL, f"Author:         {AUTHOR}", f"Last modified:  {today}", LEGAL[0]]
    body = "\n".join(prefix + (" " + line if line else "") for line in lines) + "\n"
    return f'"""\n{body}"""\n\n' if prefix == "#" else body


def git_paths(check: bool) -> list[str]:
    args = ["ls-files", "-z"] if check else ["diff", "--cached", "--name-only", "--diff-filter=ACM", "-z"]
    result = subprocess.run(["git", *args], capture_output=True, check=True)
    return [p.decode("utf-8") for p in result.stdout.split(b"\0") if p]


def split_header(text: str, prefix: str) -> tuple[str, str | None]:
    lines = text.splitlines(keepends=True)
    offset = 1 if prefix == "#" and lines and lines[0].strip() == '"""' else 0
    if len(lines) > offset + 1 and lines[offset].strip() == prefix + " " + LEGAL[0] and f"Copyright (c) {OWNER}" in lines[offset + 1]:
        end = next((i for i in range(offset + 1, min(len(lines), 25)) if lines[i].strip() == prefix + " " + LEGAL[0]), None)
        if end is not None:
            old_author = next((line.split("Author:", 1)[1].strip() for line in lines[offset:end] if "Author:" in line), None)
            remainder = end + 1
            if offset and len(lines) > remainder and lines[remainder].strip() == '"""':
                remainder += 1
            return "".join(lines[remainder:]).lstrip("\r\n"), old_author
    return text, None


def main(check: bool) -> int:
    if not Path("config/source-headers").is_file():
        print("source header stamping requires an authorized config/source-headers marker")
        return 1
    errors = []
    for name in git_paths(check):
        path = Path(name)
        prefix = PREFIXES.get(path.suffix)
        if not prefix or not path.is_file():
            continue
        text = path.read_text(encoding="utf-8")
        body, old_author = split_header(text, prefix)
        if check:
            if old_author is None or "Last modified:" not in text[:900]:
                errors.append(name)
            continue
        # Existing other headers must be reviewed, never silently overwritten.
        if old_author is None and "Copyright" in text[:900]:
            errors.append(name)
            continue
        stamped = header(prefix, date.today().isoformat())
        if old_author:
            stamped = stamped.replace(f"Author:         {AUTHOR}", f"Author:         {old_author}")
        new = stamped + body
        if new != text:
            path.write_text(new, encoding="utf-8")
            subprocess.run(["git", "add", "--", name], check=True)
    for name in errors:
        print(f"{name}: missing source header or conflicting copyright; review manually")
    return int(bool(errors))


if __name__ == "__main__":
    sys.exit(main("--check" in sys.argv))
