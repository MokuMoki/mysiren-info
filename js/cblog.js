// Exact JS port of scripts/parse_cblog.py (the Python file is the reference).
// Keep the regexes in step with it. Quirks are reproduced on purpose, not fixed:
// e.g. the optional messageClass group in MSG_RE never matches, so cmas_message_class is always null.
// Pure functions, no DOM access, so this module also runs under Node for tests.

const MYT_OFFSET_MS = 8 * 60 * 60 * 1000;
const SCOPES = { 0: 'cell_immediate', 1: 'plmn', 2: 'location_area', 3: 'cell_normal' };

// Python "." matches anything except newline. JS "." also excludes CR and two Unicode line separators,
// so a negated newline class is used wherever Python used a dot. Input is normalised like Python text-mode reads.
const HEADER_RE = /^(device|android|network|phone_time):\s*([^\n]*)$/gm;
// One SmsCbMessage{...} per line. body= may contain commas, so stop at ", priority=<n>".
const MSG_RE = new RegExp(
  'SmsCbMessage\\{[^\\n]*?serialNumber=(?<serial>\\d+)[^\\n]*?' +
  'serviceCategory=(?<channel>\\d+), language=(?<lang>[^,]*), ' +
  'body=(?<body>[^\\n]*?), priority=\\d+[^\\n]*?' +
  '(?:messageClass=(?<cls>-?\\d+))?[^\\n]*?received time=(?<ms>\\d+)',
  'g'
);
const SERVICE_RE = /^SERVICE (\S+)/gm;

const pad = (n, w = 2) => String(n).padStart(w, '0');

/** Python: datetime.fromtimestamp(ms/1000, MYT).isoformat(timespec="seconds") */
function mytIso(ms) {
  const sec = Math.floor(ms / 1000); // timespec="seconds" truncates, never rounds
  const d = new Date(sec * 1000 + MYT_OFFSET_MS);
  return `${pad(d.getUTCFullYear(), 4)}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}+08:00`;
}

/**
 * Parse a MYSIREN-LOG v1 paste (or a raw dumpsys dump).
 * Returns the same shape as Python's parse(). Throws RangeError for a serial whose
 * scope is not 0-3, as the Python version raises KeyError there.
 */
export function parse(rawText) {
  const text = String(rawText ?? '').replace(/\r\n?/g, '\n');
  const hasLog = text.includes('MYSIREN-LOG v1');
  const out = {
    format: hasLog ? 'MYSIREN-LOG v1' : 'raw dumpsys',
    complete: (hasLog && text.trimEnd().endsWith('END')) || !text.includes('MYSIREN-LOG'),
    header: {},
    services: [...text.matchAll(SERVICE_RE)].map((m) => m[1]),
    messages: [],
  };

  for (const m of text.matchAll(HEADER_RE)) {
    const key = m[1];
    const val = m[2];
    if (key === 'network') {
      // empty SIM slot leaves a trailing comma: "CMLink," -> ["CMLink"]
      out.header[key] = val.split(',').map((n) => n.trim()).filter((n) => n);
    } else {
      out.header[key] = val.trim();
    }
  }

  for (const m of text.matchAll(MSG_RE)) {
    const g = m.groups;
    const serial = Number(g.serial);
    const scope = Math.floor(serial / 16384); // serial >> 14
    if (!(scope in SCOPES)) throw new RangeError(`serialNumber ${g.serial} has an unknown geographical scope`);
    out.messages.push({
      received_at: mytIso(Number(g.ms)),
      cbs_message_id: Number(g.channel),
      language: g.lang,
      serial_number: serial,
      geographical_scope: SCOPES[scope],
      message_code: Math.floor(serial / 16) % 1024, // (serial >> 4) & 0x3FF
      update_number: serial % 16, // serial & 0xF
      cmas_message_class: g.cls !== undefined ? Number(g.cls) : null,
      verbatim: g.body,
    });
  }
  return out;
}

/**
 * Port of mark_known. Sets msg.known_as to the alert id that has the same message code
 * or the same verbatim text, otherwise null. The code map overwrites (last alert wins),
 * the text map keeps the first (setdefault), as in the Python version.
 */
export function markKnown(parsed, alerts) {
  const byCode = new Map();
  const byText = new Map();
  for (const a of alerts || []) {
    const code = a.channel?.message_code;
    if (code != null) byCode.set(code, a.id);
    for (const p of a.message?.parts ?? []) {
      if (!byText.has(p.verbatim)) byText.set(p.verbatim, a.id);
    }
  }
  for (const msg of parsed.messages) {
    msg.known_as = byCode.get(msg.message_code) || byText.get(msg.verbatim) || null;
  }
  return parsed;
}
