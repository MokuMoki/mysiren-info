"""Syntax-check every JavaScript file the site serves (needs Node.js).

A single broken file, such as a locale catalogue with a raw line break in a string,
blanks the whole site, and validate.py can't see it. CI runs this before deploying.
Usage: python3 scripts/check_js.py
"""
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP = {".git", "node_modules", ".wrangler", "_site", "docs", "tests"}  # workers/ is checked too

bad = 0
count = 0
for base, dirs, files in os.walk(ROOT):
    dirs[:] = [d for d in dirs if d not in SKIP and not d.startswith(".")]
    for name in files:
        if not name.endswith(".js"):
            continue
        path = os.path.join(base, name)
        count += 1
        with open(path, "rb") as f:
            r = subprocess.run(["node", "--input-type=module", "--check"], stdin=f, capture_output=True, text=True)
        if r.returncode:
            bad += 1
            print("ERROR", os.path.relpath(path, ROOT).replace(os.sep, "/"))
            print(r.stderr.strip())
print(f"{count} JS files, {bad} with syntax errors")
sys.exit(1 if bad else 0)
