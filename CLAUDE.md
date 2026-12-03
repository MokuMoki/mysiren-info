# MySiren Info: project instructions for Claude Code

An unofficial static site that logs every MySiren cell broadcast alert seen in Malaysia: when it arrived, its exact text, its tier, and where it reached. It's deployed on **Cloudflare Pages** (project `mysiren-info`) at **https://mysiren.mokumoki.dev**, and auto-deployed on every push to `main`.

**Read `docs/SPEC.md` before building anything.** It is the full, authoritative spec. `docs/wireframes.png` shows the Live and History layouts. `docs/reference-healthchecks.png` is the visual reference.

## Hard rules

1. **Static only.** Plain HTML + CSS + vanilla JS (ES modules). No framework, no build step, no bundler, no npm runtime dependencies. Cloudflare Pages build command: none. Output directory: `/`.
2. **No database of our own.** All data lives in `data/alerts.json`, edited by hand and pushed with git. Me too uses the Abacus counter API, and submissions use Tally forms (IDs are in `site.config.json`).
3. **Never alter alert text.** `message.verbatim` and `message.parts[].verbatim` are shown exactly as stored: keep `?` characters, underscore runs and spacing, and never trim, translate or "fix" them. Render them in a monospace `<pre>`-style block with `white-space: pre-wrap`.
4. **Official tier names only**, exactly as in `site.config.json → tiers`. Headers in other languages come from `reports[].header_as_displayed` and are never used as the tier.
5. **`python3 scripts/validate.py` must pass before any commit.** CI runs it too (`.github/workflows/validate.yml`).
6. **Never commit `evidence/raw/`.** It holds uncropped screenshots and is gitignored.
7. **No cookies, analytics or trackers.** `localStorage` only for the Me too "already reported" flag and the theme choice (`theme`: `light` or `dark`; System saves nothing).
8. **Times:** stored ISO 8601 with `+08:00`, shown in MYT. Respect `time_precision`: `second` → 10:10:06, `minute` → 10:10, `approx` → ~18:00, `date_only` → date only.
9. Keep `_headers` in sync with every external host the page loads from (CSP).

## Pages (hash routes in one `index.html`)

| Route | Page | Key points (details in SPEC.md) |
| --- | --- | --- |
| `#/live` (default) | Live | Leaflet map of Malaysia, **always shown**. Status line: green "No active alert" + last alert link, or red pulsing "N active alerts". Active = `status: active` and now < `expires_at`. Unconfirmed areas get a dashed outline and 15% fill. Re-fetch every 60 s. |
| `#/history` | History | Rows newest first, 20 per page (‹ Newer · Page x of y · Older ›). Columns: icon, tier badge, message (mono, 2 lines, expand on click, Copy), date/time, area chips, ••• menu. Filters: text search, state, tier, all kept in the URL. A nationwide alert matches every state. |
| `#/alert/<id>` | Detail | Full text with EN / BM tabs from `message.parts`, map, reports, channel / serial / message code, related alerts, Me too, Submit evidence, **Preview**. |
| `#/guide` | Guide | Animated phone mockup that asks its questions on screen: Apple / Android → iPhone model or brand → "Do you know your OS version?" → demo (Check version · Update · Check alerts tabs). Alert switches are drawn on (Test off) and the demo has the user check them. Brand detection (UA + `userAgentData.getHighEntropyValues(['model'])`) only prefills answers; "Change phone" restarts. Test Alert is always optional; highlights are a red box. Android brands: Samsung (One UI 9 demo from supplied screenshots), Xiaomi / Redmi / POCO (HyperOS 3 demo from supplied screenshots), and Other Android (stock Android 16 / AOSP demo, with a "your maker may differ" note); old links to removed brands fold into Other Android. Every mockup follows the site's light or dark theme and shows live time, date and battery, and weather from Open-Meteo for the city of the Cloudflare colo (`/cdn-cgi/trace`), else Kuala Lumpur; never browser location. MCMC minimums: iPhone 11+ on iOS 27.2+, Android 12+, Huawei EMUI 16+. Build guide: `docs/GUIDE-MOCKUPS.md`; screenshot capture and quality bar for new brands: `docs/MOCKUP-STANDARD.md`. "My phone reads alerts aloud" is in the FAQ. |
| `#/submit` | Submit | A choice of two large buttons. `#/submit/screenshot`: Tally form A embed only. `#/submit/raw` ("Submit broadcast data"): adb guide with Windows / macOS / Linux tabs, the MySiren command, a "Check my output" box (client-side parser, port of `scripts/parse_cblog.py`), then Tally form B embed. |
| `#/faq` | FAQ | MySiren explainer, myths, iPhone vs Android, other countries, common problems, site FAQ. One row open at a time, animated. Sources in `docs/MYSIREN-FAQ.md`. |
| `#/about` | About | Intro, factuality, privacy, disclaimers. Licence line: data CC BY 4.0, code MIT. |

Nav order: **Live · History · Guide · Submit · FAQ · About** (sentence case, FAQ stays capitalised). Every page starts with a title and one grey line under it (`pageHead()` in `js/util.js`). Wordmark: **MySiren Info**.

## Visual style (Healthchecks.io-like)

White page, 70 px top bar with a bottom border `#e5e5e5`, grey sentence-case nav items, and a 4 px underline on the current page. System UI font at 15 px, monospace at 13 px. Text `#333` / `#777`. Tag chips `#eee` background, `#555` text. OK green `#5cb85c`, alert red `#d9534f`. Max width 1170 px. No cards, shadows or gradients. Tier badges are outlined pills in the tier colour from `site.config.json`, and the words always carry the meaning, not the colour alone.

## Features with traps

- **Preview alert** (on detail page and the History ••• menu): a mock phone (iPhone / Android stock / Samsung / Xiaomi) shows the title for that platform and the verbatim text with a "PREVIEW, NOT A REAL ALERT" ribbon.
  - **Play must first open a warning dialog** ("will sound like a real emergency alert… don't play in public"). The Play button stays disabled until "I'm not in a public place" is ticked. The tick is never remembered.
  - Also offer **Silent preview** and a big **Stop** button. Esc, Back or leaving the page stops playback.
  - Siren: Web Audio, 853 Hz + 960 Hz sine waves, cadence = AOSP vibration pattern `[0,2000,500,1000,500,1000,500,2000,500,1000,500,1000]` ms. `navigator.vibrate` with the same pattern where supported.
  - Voice: **English only.** `speechSynthesis` first. Fallback is eSpeak-NG WASM with English data only (GPL-3.0: serve as a separate unmodified file with its licence and source link), loaded only after the warning is accepted.
- **Me too:** `GET {abacus}/hit/{namespace}/{alert_id}__{state}` after the user picks a state. Read totals with `/get/`. Set the `localStorage` key `metoo:<alert_id>`. If Abacus fails, hide the feature silently. Map dots sized by count, with a "Self-reported, not verified" legend.
- **Tally embeds:** `https://tally.so/embed/<id>?<embed_params>&alert_id=<id>&page_url=<url>`, using Tally's embed script for dynamic height.
- **Check my output parser:** regexes must match `scripts/parse_cblog.py`, since `body=` contains commas and ends at `, priority=<n>`. Test against `tests/fixtures/mysiren-log-xiaomi-2026-12-02.txt`: expect 4 messages, codes 148/148/153/154, and channels 4380/4393/4380/4370. Network `CMLink,` must parse to `["CMLink"]`.

## The MySiren command (show verbatim on the Submit page)

Windows (PowerShell; install with `winget install -e --id Google.PlatformTools`, then reopen PowerShell). This exact command was tested on 2 Dec 2026, and both the green and the red results showed correctly:

```
$o = adb shell 'echo MYSIREN-LOG v1; echo device: $(getprop ro.product.manufacturer) $(getprop ro.product.model); echo android: $(getprop ro.build.version.release); echo network: $(getprop gsm.operator.alpha); echo phone_time: $(date +%Y-%m-%dT%H:%M:%S%z); dumpsys activity service cellbroadcast | grep -e SERVICE -e SmsCbMessage; echo END' | Out-String; Set-Clipboard -Value $o; if ($o -match 'SmsCbMessage') { Write-Host 'Copied! Paste it into the MySiren form to submit.' -ForegroundColor Green } elseif ($o -match 'MYSIREN-LOG') { Write-Host 'Copied, but no alerts found. Has the phone restarted since the alert?' -ForegroundColor Yellow } else { Write-Host 'Could not read the phone. Run adb devices and accept the USB debugging prompt.' -ForegroundColor Red }
```

macOS (`brew install android-platform-tools`). For Linux, swap `pbcopy` for `xclip -selection clipboard` or `wl-copy`:

```
o=$(adb shell 'echo MYSIREN-LOG v1; echo device: $(getprop ro.product.manufacturer) $(getprop ro.product.model); echo android: $(getprop ro.build.version.release); echo network: $(getprop gsm.operator.alpha); echo phone_time: $(date +%Y-%m-%dT%H:%M:%S%z); dumpsys activity service cellbroadcast | grep -e SERVICE -e SmsCbMessage; echo END'); printf '%s\n' "$o" | pbcopy; if printf '%s' "$o" | grep -q SmsCbMessage; then printf '\033[32mCopied! Paste it into the MySiren form to submit.\033[0m\n'; elif printf '%s' "$o" | grep -q MYSIREN-LOG; then printf '\033[33mCopied, but no alerts found. Has the phone restarted since the alert?\033[0m\n'; else printf '\033[31mCould not read the phone. Run adb devices and accept the USB debugging prompt.\033[0m\n'; fi
```

The phone-side script must stay free of double quotes, because Windows PowerShell 5.1 mangles them when passing arguments to native programs. Neither the macOS command nor Samsung phones are tested yet.

## Files

```
index.html  app.js  style.css          ← to build
site.config.json                       ← constants (domain, Tally IDs, Abacus, tiers, states)
data/alerts.json                       ← the only file edited per alert
schema/alerts.schema.json
assets/my-states.geojson               ← to fetch: geoBoundaries MYS ADM1 (simplified, <500 KB), credit it in the footer
assets/guide/ios-27.png                ← iOS 27 icon for the iPhone update demo
assets/guide/<brand>/step-<n>.webp     ← to add when Nicholas supplies screenshots (iPhone, Xiaomi, Samsung)
evidence/                              ← cropped screenshots + logs (raw/ is gitignored)
scripts/validate.py  scripts/parse_cblog.py
tests/fixtures/
_headers  .github/workflows/validate.yml  LICENSE
docs/SPEC.md  docs/wireframes.png  docs/reference-healthchecks.png
docs/GUIDE-MOCKUPS.md  docs/MOCKUP-STANDARD.md   ← Guide phone mockups: code, and capture + quality standard
```

## Adding an alert (Nicholas's workflow, keep working)

1. Add the entry to the **top** of `alerts[]` (newest first). While it's live, set `status: "active"` and `expires_at`.
2. Crop the screenshots from `evidence/raw/` into `evidence/` with the same name.
3. `python3 scripts/validate.py`, then `git push`. Cloudflare Pages redeploys in about 1 minute.
4. When it's over: set `status: "ended"` and `ended_at`, then push.
