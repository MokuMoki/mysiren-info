"""Download new Tally submissions from the private R2 bucket into evidence/raw/tally/.

The intake Worker (workers/intake/) saves every Tally submission and its uploaded files to the bucket
as <YYYY-MM-DD>/<formId>-<submissionId>/... . This script lists the bucket through the Worker, downloads
what isn't here yet, and adds each file to evidence/raw/RETENTION.json with its submission date,
delete_on = that date + 29 days, "in_cloud": true and its bucket "key". scripts/purge_raw.py then deletes
the laptop copy 1 day after it was last changed, and every copy on delete_on.

Needs the Worker's admin token in evidence/raw/.intake-token (gitignored) or MYSIREN_INTAKE_TOKEN.
Usage: python3 scripts/fetch_raw.py [--dry-run]
"""
import datetime as dt
import json
import os
import sys
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "evidence", "raw")
MANIFEST = os.path.join(RAW, "RETENTION.json")
TOKEN_FILE = os.path.join(RAW, ".intake-token")
WORKER = os.environ.get("MYSIREN_INTAKE_URL", "https://mysiren-intake.withered-shape-6eee.workers.dev")
KEEP_DAYS = 29


def token():
    t = os.environ.get("MYSIREN_INTAKE_TOKEN")
    if not t and os.path.exists(TOKEN_FILE):
        with open(TOKEN_FILE, encoding="utf-8") as f:
            t = f.read().strip()
    if not t:
        sys.exit("No admin token: put it in evidence/raw/.intake-token or MYSIREN_INTAKE_TOKEN")
    return t


def call(path, tok):
    req = urllib.request.Request(WORKER + path, headers={"Authorization": "Bearer " + tok, "User-Agent": "mysiren-fetch"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def main(dry_run=False):
    tok = token()
    keys = json.loads(call("/list", tok))["keys"]
    data = {"files": []}
    if os.path.exists(MANIFEST):
        with open(MANIFEST, encoding="utf-8") as f:
            data = json.load(f)
    # Files uploaded by hand (scripts/upload_raw.py) have their file name as the key.
    known = {i.get("key") or i["file"] for i in data["files"]}
    new = 0
    for o in keys:
        key = o["key"]
        if key in known or "/" not in key:  # Worker keys are <date>/<form>-<submission>/<file>
            continue
        submitted = dt.date.fromisoformat(key[:10])
        local = os.path.join("tally", *key.split("/"))
        if dry_run:
            print("would fetch " + key)
            continue
        path = os.path.join(RAW, local)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "wb") as f:
            f.write(call("/file?key=" + urllib.parse.quote(key, safe=""), tok))
        data["files"].append({
            "file": local.replace(os.sep, "/"), "key": key,
            "submitted_on": submitted.isoformat(),
            "delete_on": (submitted + dt.timedelta(days=KEEP_DAYS)).isoformat(),
            "in_cloud": True,
        })
        new += 1
        print("fetched " + key)
    if new:
        with open(MANIFEST, "w", encoding="utf-8", newline="\n") as f:
            json.dump(data, f, indent=2)
            f.write("\n")
    print(f"{new} new file(s)")


if __name__ == "__main__":
    main(dry_run="--dry-run" in sys.argv)
