#!/usr/bin/env python3
"""Validate data/alerts.json against schema/alerts.schema.json, plus checks the schema can't express,
then the i18n catalogues in locales/ (scripts/check_locales.py).

Usage: python3 scripts/validate.py      (needs: pip install jsonschema)
Exit code 1 on any error, so CI blocks a bad push.
"""
import json
import os
import sys

from jsonschema import Draft202012Validator, FormatChecker

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
schema = json.load(open(os.path.join(ROOT, "schema/alerts.schema.json"), encoding="utf-8"))
data = json.load(open(os.path.join(ROOT, "data/alerts.json"), encoding="utf-8"))

errors = [f"{'/'.join(map(str, e.path))}: {e.message}"
          for e in Draft202012Validator(schema, format_checker=FormatChecker()).iter_errors(data)]

alerts = data.get("alerts", [])
ids = [a["id"] for a in alerts]
if len(ids) != len(set(ids)):
    errors.append("duplicate alert ids")
if [a["issued_at"] for a in alerts] != sorted((a["issued_at"] for a in alerts), reverse=True):
    errors.append("alerts must be sorted newest first by issued_at")
for a in alerts:
    for r in a.get("related", []):
        if r["id"] not in ids:
            errors.append(f"{a['id']}: related id {r['id']} not found")
    for r in a.get("reports", []):
        ev = r.get("evidence")
        if ev and not os.path.exists(os.path.join(ROOT, ev)):
            errors.append(f"{a['id']}: evidence file missing: {ev}")
    # Proof that the broadcast happened: at least one report with a screenshot or a phone log.
    if not any(r.get("evidence") for r in a.get("reports", [])):
        errors.append(f"{a['id']}: needs at least one screenshot or log in reports[].evidence")

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from check_locales import check as check_locales  # noqa: E402
from purge_raw import purge  # noqa: E402

# Keep the 30-day promise: delete raw submissions that are due (local only; CI has no evidence/raw/).
for gone in purge():
    print('deleted raw', gone)

loc_errors = check_locales()
for e in errors + loc_errors:
    print("ERROR", e)
print(f"{len(alerts)} alerts, {len(errors)} errors; locales: {len(loc_errors)} errors")
sys.exit(1 if errors or loc_errors else 0)
