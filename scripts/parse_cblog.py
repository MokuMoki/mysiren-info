#!/usr/bin/env python3
"""Parse a MYSIREN-LOG v1 paste (or a raw `dumpsys` dump) into alert records.

Reference implementation for the site's in-browser "Check my output" box
(port the same regexes to JS) and for processing Tally form B submissions.

Usage:
    python3 scripts/parse_cblog.py <file>            # human-readable table
    python3 scripts/parse_cblog.py <file> --json     # JSON for editing alerts.json
    python3 scripts/parse_cblog.py <file> --diff data/alerts.json   # mark known/new

Python 3.9+, standard library only.
"""
import json
import re
import sys
from datetime import datetime, timedelta, timezone

MYT = timezone(timedelta(hours=8))
SCOPES = {0: "cell_immediate", 1: "plmn", 2: "location_area", 3: "cell_normal"}

HEADER_RE = re.compile(r"^(device|android|network|phone_time):\s*(.*)$", re.M)
# One SmsCbMessage{...} per line. body= may contain commas, so stop at ", priority=<n>".
MSG_RE = re.compile(
    r"SmsCbMessage\{.*?serialNumber=(?P<serial>\d+).*?"
    r"serviceCategory=(?P<channel>\d+), language=(?P<lang>[^,]*), "
    r"body=(?P<body>.*?), priority=\d+.*?"
    r"(?:messageClass=(?P<cls>-?\d+))?.*?received time=(?P<ms>\d+)"
)


def parse(text: str) -> dict:
    out = {
        "format": "MYSIREN-LOG v1" if "MYSIREN-LOG v1" in text else "raw dumpsys",
        "complete": ("MYSIREN-LOG v1" in text and text.rstrip().endswith("END"))
        or "MYSIREN-LOG" not in text,
        "header": {},
        "services": re.findall(r"^SERVICE (\S+)", text, re.M),
        "messages": [],
    }
    for key, val in HEADER_RE.findall(text):
        if key == "network":
            # empty SIM slot leaves a trailing comma: "CMLink," -> ["CMLink"]
            out["header"][key] = [n.strip() for n in val.split(",") if n.strip()]
        else:
            out["header"][key] = val.strip()
    for m in MSG_RE.finditer(text):
        serial = int(m["serial"])
        out["messages"].append({
            "received_at": datetime.fromtimestamp(int(m["ms"]) / 1000, MYT).isoformat(timespec="seconds"),
            "cbs_message_id": int(m["channel"]),
            "language": m["lang"],
            "serial_number": serial,
            "geographical_scope": SCOPES[serial >> 14],
            "message_code": (serial >> 4) & 0x3FF,
            "update_number": serial & 0xF,
            "cmas_message_class": int(m["cls"]) if m["cls"] is not None else None,
            "verbatim": m["body"],
        })
    return out


def mark_known(parsed: dict, alerts_path: str) -> None:
    alerts = json.load(open(alerts_path, encoding="utf-8"))["alerts"]
    known = {}
    for a in alerts:
        ch = a.get("channel", {})
        if ch.get("message_code") is not None:
            known[ch["message_code"]] = a["id"]
        for p in a.get("message", {}).get("parts", []):
            known.setdefault(("text", p["verbatim"]), a["id"])
    for msg in parsed["messages"]:
        msg["known_as"] = known.get(msg["message_code"]) or known.get(("text", msg["verbatim"]))


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 1
    text = open(argv[1], encoding="utf-8", errors="replace").read()
    parsed = parse(text)
    if "--diff" in argv:
        mark_known(parsed, argv[argv.index("--diff") + 1])
    if "--json" in argv:
        print(json.dumps(parsed, indent=2, ensure_ascii=False))
        return 0
    h = parsed["header"]
    print(f"format: {parsed['format']}  complete: {parsed['complete']}")
    print(f"device: {h.get('device', '?')}  android: {h.get('android', '?')}  network: {', '.join(h.get('network', [])) or '?'}")
    if not parsed["messages"]:
        print("No alert lines found (phone restarted since the alert, or a different service).")
    for m in parsed["messages"]:
        status = ("known: " + m["known_as"]) if m.get("known_as") else ("NEW" if "known_as" in m else "")
        print(f"{m['received_at']}  ch {m['cbs_message_id']}  {m['language']:2}  code {m['message_code']:4}  "
              f"upd {m['update_number']}  {m['geographical_scope']:9}  {status}  {m['verbatim'][:50]}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
