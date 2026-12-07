"""Delete raw submissions in evidence/raw/ once their retention date has come.

About promises submissions are deleted within 30 days. Each file in
evidence/raw/RETENTION.json is deleted on its delete_on date, which is the
submission date + 29 days (one day inside the promise). Files not listed are
never touched (CONSENT.md, the contributor tracker, stays). On delete_on the copy in
the private R2 bucket is deleted too (scripts/upload_raw.py), so a late upload never
outlives the promise; the bucket's own 29-day rule is only a backstop.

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


def delete_cloud(key):
    """Delete the bucket copy (uploaded by scripts/upload_raw.py or the intake Worker). True if gone."""
    from upload_raw import BUCKET, wrangler
    return wrangler("r2", "object", "delete", f"{BUCKET}/{key}", "--remote")


def purge(dry_run=False, today=None):
    if not os.path.exists(MANIFEST):
        return []
    today = today or dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).date()
    with open(MANIFEST, encoding="utf-8") as f:
        data = json.load(f)
    done = []  # log lines
    for item in data["files"]:
        if item.get("deleted_on"):
            continue
        name = item["file"]
        path = os.path.join(RAW, name)
        if dt.date.fromisoformat(item["delete_on"]) <= today:
            # Deadline: every copy goes, the bucket's included.
            if dry_run:
                done.append(f"would delete {name}" + (" (and cloud copy)" if item.get("in_cloud") else ""))
                continue
            if item.get("in_cloud") and not delete_cloud(item.get("key", name)):
                done.append(f"FAILED to delete cloud copy of {name}; will retry")
                continue
            if os.path.exists(path):
                os.remove(path)
            item["deleted_on"] = today.isoformat()
            done.append(f"deleted {name}" + (" (and cloud copy)" if item.get("in_cloud") else ""))
        elif item.get("in_cloud") and os.path.exists(path):
            # Safely in the bucket: the laptop copy is only a working copy, kept 1 day.
            changed = dt.date.fromtimestamp(os.path.getmtime(path))
            if (today - changed).days >= 1:
                if dry_run:
                    done.append(f"would delete laptop copy of {name}")
                    continue
                os.remove(path)
                item["local_deleted_on"] = today.isoformat()
                done.append(f"deleted laptop copy of {name}")
    if done and not dry_run:
        with open(os.path.join(RAW, "purge.log"), "a", encoding="utf-8") as log:
            for line in done:
                log.write(f"{today.isoformat()} {line}\n")
        with open(MANIFEST, "w", encoding="utf-8", newline="\n") as f:
            json.dump(data, f, indent=2)
            f.write("\n")
    return done

if __name__ == "__main__":
    dry = "--dry-run" in sys.argv
    gone = purge(dry_run=dry)
    for g in gone:
        print(g)
    print(f"{len(gone)} raw file action(s) {'due' if dry else 'done'}")
