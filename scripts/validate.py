#!/usr/bin/env python3
"""Validate data/alerts.json against schema/alerts.schema.json, plus checks the schema can't express.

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

for e in errors:
    print("ERROR", e)
print(f"{len(alerts)} alerts, {len(errors)} errors")
sys.exit(1 if errors else 0)
