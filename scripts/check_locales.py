#!/usr/bin/env python3
"""Check the i18n catalogues in locales/<code>/<namespace>.js (see docs/I18N.md).

Usage: python3 scripts/check_locales.py      (no dependencies; scripts/validate.py also runs it)
Exit code 1 on any error.

Checks:
- every locale folder is in LOCALES in js/i18n.js, and each locale's `ns` list matches its files
  (a file not listed is never loaded; a listed file that is missing would fail to load);
- every catalogue parses as one flat object of keys to strings or plural objects, with no key twice;
- a translation has no key that English lacks (a typo, or a key renamed in English);
- a translation keeps English's {placeholders} and <tag>…</tag> names (a plural may leave out {count});
- plural objects use CLDR forms (zero, one, two, few, many, other) or "=N", and always have `other`;
- every key the code and index.html name literally (t('…'), tn('…'), data-i18n="…") exists in English;
- each of the Guide's drawn phones is translated whole or not at all: a phone in the locale's `phones` list has
  every English key of its screens and narration, and a phone not listed has none (it shows in English);
- translatable fields in data/alerts.json, and the tier titles and Tally form IDs in site.config.json, have
  English and use only offered languages.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOC_DIR = os.path.join(ROOT, "locales")
FORMS = {"zero", "one", "two", "few", "many", "other"}
# The Guide's drawn phones and the mockup keys each one shows. Keys several phones share belong to each of them.
PHONE_KEYS = {
    "ios": ("ui.ios.", "demo.ios.", "ui.city."),
    "samsung": ("ui.samsung.", "demo.samsung.", "ui.date.samsung", "ui.wea.", "ui.city."),
    "xiaomi": ("ui.xiaomi.", "demo.xiaomi.", "ui.date.xiaomi", "ui.wea."),
    "redmagic": ("ui.redmagic.", "demo.redmagic.", "ui.date.redmagic", "ui.wea.", "ui.city."),
    "aosp": ("ui.aosp.", "demo.aosp.", "ui.date.aosp", "ui.wea."),
}
PLACEHOLDER = re.compile(r"\{(\w+)\}")
TAG = re.compile(r"<(\w+)>[\s\S]*?</\1>")


class ParseError(Exception):
    pass


def tokens(src):
    """Tokens of a catalogue file: strings, identifiers and punctuation, with comments skipped."""
    i, n = 0, len(src)
    while i < n:
        c = src[i]
        if c.isspace():
            i += 1
        elif src.startswith("//", i):
            i = src.find("\n", i)
            i = n if i < 0 else i
        elif src.startswith("/*", i):
            j = src.find("*/", i + 2)
            if j < 0:
                raise ParseError("unclosed comment")
            i = j + 2
        elif c in "'\"`":
            j, out = i + 1, []
            while True:
                if j >= n:
                    raise ParseError("unclosed string")
                ch = src[j]
                if ch == "\\":
                    nxt = src[j + 1]
                    out.append({"n": "\n", "t": "\t"}.get(nxt, nxt))
                    j += 2
                    continue
                if ch == c:
                    break
                if c == "`" and src.startswith("${", j):
                    raise ParseError("template literal with ${…} is not allowed")
                out.append(ch)
                j += 1
            yield ("str", "".join(out), src.count("\n", 0, i) + 1)
            i = j + 1
        elif c.isalnum() or c in "_$":
            j = i
            while j < n and (src[j].isalnum() or src[j] in "_$"):
                j += 1
            yield ("id", src[i:j], src.count("\n", 0, i) + 1)
            i = j
        elif c in "{}:,;":
            yield ("p", c, src.count("\n", 0, i) + 1)
            i += 1
        else:
            raise ParseError(f"unexpected {c!r} on line {src.count(chr(10), 0, i) + 1}")


def parse_catalogue(path):
    """{key: value} from `export default { … };`. Values: str, or {form: str}. Raises ParseError."""
    src = open(path, encoding="utf-8").read()
    toks = list(tokens(src))
    pos = 0

    def take(kind=None, value=None):
        nonlocal pos
        if pos >= len(toks):
            raise ParseError("unexpected end of file")
        t = toks[pos]
        if (kind and t[0] != kind) or (value is not None and t[1] != value):
            raise ParseError(f"line {t[2]}: expected {kind}, found {t[1]!r}" if value is None else f"line {t[2]}: expected {value!r}, found {t[1]!r}")
        pos += 1
        return t

    def peek(value):
        return pos < len(toks) and toks[pos][0] == "p" and toks[pos][1] == value

    def obj(nested):
        out, dupes = {}, []
        take("p", "{")
        while not peek("}"):
            k = toks[pos]
            if k[0] not in ("str", "id"):
                raise ParseError(f"line {k[2]}: expected a key, found {k[1]!r}")
            pos_key = k[1]
            take()
            take("p", ":")
            if peek("{"):
                if nested:
                    raise ParseError(f"line {k[2]}: {pos_key}: plural forms can't nest")
                val, _ = obj(True)
            else:
                val = take("str")[1]
            if pos_key in out:
                dupes.append(pos_key)
            out[pos_key] = val
            if not peek("}"):
                take("p", ",")
        take("p", "}")
        return out, dupes

    take("id", "export")
    take("id", "default")
    result, dupes = obj(False)
    if peek(";"):
        take()
    if pos != len(toks):
        raise ParseError(f"line {toks[pos][2]}: unexpected text after the object")
    return result, dupes


def names(value):
    """({placeholders}, {tags}) used anywhere in a value (all plural forms together)."""
    texts = value.values() if isinstance(value, dict) else [value]
    ph, tags = set(), set()
    for s in texts:
        tags |= set(TAG.findall(s))
        ph |= set(PLACEHOLDER.findall(s))
    return ph, tags


def read_locales():
    """({code: [namespaces]}, {code: [phones]}, all namespaces, all phones) from js/i18n.js."""
    src = open(os.path.join(ROOT, "js/i18n.js"), encoding="utf-8").read()

    def const_list(name):
        m = re.search(r"const " + name + r" = \[([^\]]*)\]", src)
        return re.findall(r"'(\w+)'", m.group(1)) if m else []

    def field(line, name, const, all_values):
        m = re.search(r"\b" + name + r": (\[[^\]]*\]|" + const + r")", line)
        if not m:
            return []
        return all_values if m.group(1) == const else re.findall(r"'(\w+)'", m.group(1))

    all_ns, all_phones = const_list("NAMESPACES"), const_list("PHONES")
    block = re.search(r"export const LOCALES = \{(.*?)\n\};", src, re.S)
    locales, phones = {}, {}
    for line in (block.group(1) if block else "").splitlines():
        m = re.match(r"\s*(\w+): \{", line)
        if m:
            locales[m.group(1)] = field(line, "ns", "NAMESPACES", all_ns)
            phones[m.group(1)] = field(line, "phones", "PHONES", all_phones)
    return locales, phones, all_ns, all_phones


def code_keys():
    """Keys named literally in the code and index.html: [(key, where)]. Comment lines are skipped."""
    found = []
    call = re.compile(r"(?<![\w.$])tn?\(\s*'([\w.\-]+)'(?!\s*\+)")  # 'x.' + key builds a key: skipped
    files = ["app.js", "index.html"]
    for d in ("js", "js/pages"):
        files += [os.path.join(d, f) for f in sorted(os.listdir(os.path.join(ROOT, d))) if f.endswith(".js")]
    for rel in files:
        for n, line in enumerate(open(os.path.join(ROOT, rel), encoding="utf-8"), 1):
            if line.lstrip().startswith(("//", "*", "/*")):
                continue
            for k in call.findall(line):
                found.append((k, f"{rel}:{n}"))
            if rel == "index.html":
                found += [(k, f"{rel}:{n}") for k in re.findall(r'data-i18n(?:-[\w-]+)?="([^"]+)"', line)]
    return found


def localized_values(alerts, config):
    """(where, value) for every field that may be written as {lang: text}."""
    for a in alerts:
        aid = a.get("id", "?")
        for f in ("reason", "issuer", "notes"):
            yield f"{aid}.{f}", a.get(f)
        yield f"{aid}.channel.ios_setting", (a.get("channel") or {}).get("ios_setting")
        area = a.get("area") or {}
        yield f"{aid}.area.description", area.get("description")
        for i, d in enumerate(area.get("districts") or []):
            yield f"{aid}.area.districts[{i}]", d
        for i, r in enumerate(a.get("reports") or []):
            yield f"{aid}.reports[{i}].device", r.get("device")
            yield f"{aid}.reports[{i}].location.label", (r.get("location") or {}).get("label")
    for tier, t in (config.get("tiers") or {}).items():
        for f in ("ios_title", "android_stock_title"):
            yield f"site.config.json tiers.{tier}.{f}", t.get(f)
    for f in ("screenshot_form_id", "adb_form_id", "phone_form_id"):
        yield f"site.config.json tally.{f}", (config.get("tally") or {}).get(f)


def check_phones(cats, locales, phones, all_phones):
    """Each drawn phone is translated whole or not at all, as the locale's phones list says."""
    errors = []
    en_mock = cats.get(("en", "mockup"), {})
    for code in locales:
        errors += [f"js/i18n.js: {code} lists unknown phone '{p}'" for p in phones.get(code, []) if p not in all_phones]
        if code == "en":
            continue
        listed = set(phones.get(code, []))
        cat = cats.get((code, "mockup"), {})
        if listed and (code, "mockup") not in cats:
            errors.append(f"js/i18n.js: {code} lists phones {sorted(listed)} but mockup is not in its ns")
            continue
        rel = f"locales/{code}/mockup.js"
        for phone in sorted(listed & set(PHONE_KEYS)):
            missing = [k for k in en_mock if k.startswith(PHONE_KEYS[phone]) and k not in cat]
            if missing:
                errors.append(f"{rel}: {phone} is in LOCALES.{code}.phones but lacks {len(missing)} of its keys, e.g. '{missing[0]}'")
        shown = tuple(pre for p in listed if p in PHONE_KEYS for pre in PHONE_KEYS[p])
        for k in cat:
            if not (shown and k.startswith(shown)):
                owners = [p for p, pre in PHONE_KEYS.items() if k.startswith(pre)]
                errors.append(f"{rel}: '{k}' is never shown: add {' or '.join(owners) or 'its phone'} to LOCALES.{code}.phones once that phone is fully translated")
    return errors


def check():
    errors = []
    locales, phones, all_ns, all_phones = read_locales()
    if "en" not in locales:
        return ["js/i18n.js: could not read LOCALES (or it has no en)"]

    folders = sorted(d for d in os.listdir(LOC_DIR) if os.path.isdir(os.path.join(LOC_DIR, d)))
    for code in folders:
        if code not in locales:
            errors.append(f"locales/{code}/: not in LOCALES in js/i18n.js")
    cats = {}  # (code, ns) → dict
    for code, ns_list in locales.items():
        files = {f[:-3] for f in os.listdir(os.path.join(LOC_DIR, code)) if f.endswith(".js")} if code in folders else set()
        for ns in ns_list:
            if ns not in all_ns:
                errors.append(f"js/i18n.js: {code} lists unknown namespace '{ns}'")
            elif ns not in files:
                errors.append(f"locales/{code}/{ns}.js: listed in LOCALES.{code}.ns but missing")
        for ns in sorted(files - set(ns_list)):
            errors.append(f"locales/{code}/{ns}.js: not in LOCALES.{code}.ns in js/i18n.js, so it is never loaded")
        for ns in sorted(files & set(ns_list)):
            rel = f"locales/{code}/{ns}.js"
            try:
                cat, dupes = parse_catalogue(os.path.join(ROOT, rel))
            except ParseError as e:
                errors.append(f"{rel}: {e}")
                continue
            errors += [f"{rel}: '{k}' appears twice" for k in dupes]
            for k, v in cat.items():
                if isinstance(v, dict):
                    bad = [f for f in v if f not in FORMS and not re.fullmatch(r"=\d+", f)]
                    if bad:
                        errors.append(f"{rel}: '{k}': unknown plural form(s) {', '.join(bad)}")
                    if "other" not in v:
                        errors.append(f"{rel}: '{k}': plural forms need 'other'")
            cats[(code, ns)] = cat

    errors += check_phones(cats, locales, phones, all_phones)

    config = json.load(open(os.path.join(ROOT, "site.config.json"), encoding="utf-8"))
    # State names: English uses site.config.json's, so state.<code> keys exist only in other languages' core.js.
    state_keys = {f"state.{c}" for c in (config.get("states") or {})}

    en_all = {}
    for ns in all_ns:
        en_all.update(cats.get(("en", ns), {}))
    for (code, ns), cat in cats.items():
        if code == "en":
            continue
        en = cats.get(("en", ns), {})
        rel = f"locales/{code}/{ns}.js"
        for k, v in cat.items():
            if ns == "core" and k in state_keys:
                continue
            if k not in en:
                errors.append(f"{rel}: '{k}' is not in locales/en/{ns}.js")
                continue
            ph_en, tags_en = names(en[k])
            ph, tags = names(v)
            if isinstance(v, dict) or isinstance(en[k], dict):
                ph_en.discard("count")
                ph.discard("count")
            if ph != ph_en:
                errors.append(f"{rel}: '{k}': placeholders {sorted(ph)} differ from English {sorted(ph_en)}")
            if tags != tags_en:
                errors.append(f"{rel}: '{k}': tags {sorted(tags)} differ from English {sorted(tags_en)}")

    for k, where in code_keys():
        if k not in en_all:
            errors.append(f"{where}: key '{k}' is not in any English catalogue")

    data = json.load(open(os.path.join(ROOT, "data/alerts.json"), encoding="utf-8"))
    for where, v in localized_values(data.get("alerts", []), config):
        if isinstance(v, dict):
            if "en" not in v:
                errors.append(f"{where}: a translated field needs 'en'")
            for lang in v:
                if lang not in locales:
                    errors.append(f"{where}: '{lang}' is not a language the site offers ({', '.join(locales)})")
    return errors


if __name__ == "__main__":
    errs = check()
    for e in errs:
        print("ERROR", e)
    print(f"locales: {len(errs)} errors")
    sys.exit(1 if errs else 0)
