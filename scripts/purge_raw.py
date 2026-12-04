"""Delete raw submissions in evidence/raw/ once their retention date has come.

About promises submissions are deleted within 30 days. Each file in
evidence/raw/RETENTION.json is deleted on its delete_on date, which is the
submission date + 29 days (one day inside the promise). Files not listed are
never touched (CONSENT.md, the contributor tracker, stays).

Once the original is safely in the private cloud bucket (which deletes it by
itself after 29 days), set "in_cloud": true on its entry: the laptop copy is
then only a working copy and is deleted 1 day after it was last changed.

Runs on its own (python3 scripts/purge_raw.py [--dry-run]) and from
scripts/validate.py. Does nothing where evidence/raw/ doesn't exist (CI).
"""
import datetime as dt
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "evidence", "raw")
MANIFEST = os.path.join(RAW, "RETENTION.json")
KEEP_DAYS = 29


def purge(dry_run=False, today=None):
    if not os.path.exists(MANIFEST):
        return []
    today = today or dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).date()
    with open(MANIFEST, encoding="utf-8") as f:
        data = json.load(f)
    done = []
    for item in data["files"]:
        if item.get("deleted_on"):
            continue
        path = os.path.join(RAW, item["file"])
        due = dt.date.fromisoformat(item["delete_on"]) <= today
        if not due and item.get("in_cloud") and os.path.exists(path):
            changed = dt.date.fromtimestamp(os.path.getmtime(path))
            due = (today - changed).days >= 1
        if not due:
            continue
        if not dry_run:
            if os.path.exists(path):
                os.remove(path)
            item["deleted_on"] = today.isoformat()
        done.append(item["file"])
    if done and not dry_run:
        with open(os.path.join(RAW, "purge.log"), "a", encoding="utf-8") as log:
            for name in done:
                log.write(f"{today.isoformat()} deleted {name}\n")
        with open(MANIFEST, "w", encoding="utf-8", newline="\n") as f:
            json.dump(data, f, indent=2)
            f.write("\n")
    return done


if __name__ == "__main__":
    dry = "--dry-run" in sys.argv
    gone = purge(dry_run=dry)
    for g in gone:
        print(("would delete " if dry else "deleted ") + g)
    print(f"{len(gone)} raw file(s) {'due' if dry else 'deleted'}")
