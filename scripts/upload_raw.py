"""Copy raw submissions in evidence/raw/ to the private R2 bucket, then mark them "in_cloud".

The bucket (mysiren-raw) has a lifecycle rule that deletes every object 29 days after upload, as a
backstop. The real deadline is each file's delete_on date in RETENTION.json (submission + 29 days):
scripts/purge_raw.py deletes the cloud copy on that date too, so a file uploaded late never outlives
the About page's 30-day promise. Once a file is in the cloud, purge_raw.py removes the laptop copy
1 day after it was last changed.

Needs wrangler signed in to the mokumoki.dev account (npx wrangler login).
Usage: python3 scripts/upload_raw.py [--dry-run]
"""
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "evidence", "raw")
MANIFEST = os.path.join(RAW, "RETENTION.json")
BUCKET = "mysiren-raw"


def wrangler(*args):
    """Run wrangler; True if it succeeded."""
    cmd = ["npx", "--yes", "wrangler", *args]
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, shell=os.name == "nt")
    if r.returncode != 0:
        sys.stderr.write(r.stdout[-2000:] + r.stderr[-2000:])
    return r.returncode == 0


def main(dry_run=False):
    if not os.path.exists(MANIFEST):
        print("no evidence/raw/RETENTION.json")
        return
    with open(MANIFEST, encoding="utf-8") as f:
        data = json.load(f)
    done = 0
    for item in data["files"]:
        if item.get("deleted_on") or item.get("in_cloud"):
            continue
        path = os.path.join(RAW, item["file"])
        if not os.path.exists(path):
            print("missing, skipped: " + item["file"])
            continue
        if dry_run:
            print("would upload " + item["file"])
            continue
        if wrangler("r2", "object", "put", f"{BUCKET}/{item['file']}", "--file", path, "--remote"):
            item["in_cloud"] = True
            done += 1
            print("uploaded " + item["file"])
        else:
            print("FAILED " + item["file"])
    if done:
        with open(MANIFEST, "w", encoding="utf-8", newline="\n") as f:
            json.dump(data, f, indent=2)
            f.write("\n")
    print(f"{done} file(s) uploaded")


if __name__ == "__main__":
    main(dry_run="--dry-run" in sys.argv)
