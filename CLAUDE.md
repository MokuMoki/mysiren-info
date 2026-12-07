# MySiren Info: project instructions for Claude Code

An unofficial static site that logs every MySiren cell broadcast alert seen in Malaysia: when it arrived, its exact text, its tier, and where it reached. It's deployed on **Cloudflare Pages** (project `mysiren-info`) at **https://mysiren.mokumoki.dev**, and deployed by GitHub Actions on every push to `main`, only after the checks pass (`.github/workflows/deploy.yml`, Direct Upload; setup in `docs/DEPLOY.md`).

**Read `docs/SPEC.md` before building anything.** It is the full, authoritative spec. `docs/wireframes.png` shows the Live and History layouts. `docs/reference-healthchecks.png` is the visual reference.

## Hard rules

1. **Static only.** Plain HTML + CSS + vanilla JS (ES modules). No framework, no build step, no bundler, no npm runtime dependencies. No Cloudflare build step: the deploy workflow uploads the committed files and adds `version.json` (site commit and last data commit, shown in the footer; gitignored).
2. **No database of our own.** All data lives in `data/alerts.json`, edited by hand and pushed with git. Me too uses the Abacus counter API, and submissions use Tally forms (IDs are in `site.config.json`).
3. **Never alter alert text.** `message.verbatim` and `message.parts[].verbatim` are shown exactly as stored: keep `?` characters, underscore runs and spacing, and never trim, translate or "fix" them. Render them in a monospace `<pre>`-style block with `white-space: pre-wrap`.
4. **Official tier names only**, exactly as in `site.config.json → tiers`. Headers in other languages come from `reports[].header_as_displayed` and are never used as the tier.
5. **`python3 scripts/validate.py` must pass before any commit.** It also checks the i18n catalogues (`scripts/check_locales.py`). So must `python3 scripts/check_js.py` (needs Node.js). CI runs both (`.github/workflows/validate.yml`, and `deploy.yml` before deploying).
6. **Never commit `evidence/raw/`.** It holds uncropped screenshots and is gitignored. **adb logs in `evidence/` must have every cell location replaced with `location=[...]`**: some phones log the network code, area code and cell ID, and the Submit page promises they are never published.
7. **No cookies, analytics or trackers.** `localStorage` only for the Me too "already reported" flag, the theme choice (`theme`: `light` or `dark`; System saves nothing) and the language choice (`lang`: `en`, `ms` or `zh`, saved only when picked in the footer; until then the browser's languages decide, else English).
8. **Times:** stored ISO 8601 with `+08:00`, shown in MYT. Respect `time_precision`: `second` → 10:10:06, `minute` → 10:10, `approx` → ~18:00, `date_only` → date only.
9. Keep `_headers` in sync with every external host the page loads from (CSP).
10. **No hard-coded interface text.** Words on the page come from `locales/<code>/<namespace>.js` through `t()` / `tn()` in `js/i18n.js`, except what is never translated (alert text, tier names, source credits, dump data, product names). See `docs/I18N.md`.

## Launch blockers (must be done before the first production deploy)

- ~~Malay and Chinese Tally forms reviewed~~: done (Dec 2026), Nicholas reviewed and amended them. The guessed phone labels (`// *` in `locales/{ms,zh}/mockup.js`) stay for now and don't block the launch.
- GitHub repo `MokuMoki/mysiren-info` with `main`, connected to Cloudflare Pages, custom domain `mysiren.mokumoki.dev`.
- The one-time setup in `docs/DEPLOY.md`: Direct Upload Pages project, API token and the two GitHub secrets.

## Guide Easter eggs

- **iPhone 11 series and later: done.** MePipe, a made-up video app, on the drawn home screen after Weather (row 4, column 1; not on the SE), in all three languages: Home with ten parody titles of famous videos and a row of five Shorts (nothing opens), a Shorts player with a dancing rickroll and an original 80s-style loop, the Create camera-permission screen (its buttons do nothing) and a signed-out You page; the phone's home bar closes it (see the iPhone Easter egg in `docs/GUIDE-MOCKUPS.md`). Its layout follows the dark-mode video app screenshots Nicholas supplied, and its icon and header logo look like YouTube's play button (white tile, rounded play button, white triangle), both at his request, but blue; the name, other icons and art are original. Keep it so: never YouTube's name, wordmark or red, nor its interface artwork beyond that, never the owner's account (his You page is drawn signed out), never a real song's melody or lyrics (the song name only), and the loop nowhere near the alert tone; the mute choice is never stored.
- **REDMAGIC phone: done.** "Sampai!", a made-up one-tap flying game with original art, on its home screen in all three languages: the player is an alert's signal flying between tower blocks and storm clouds, each gap a phone reached; splash, "Tap to start", play, then "Signal lost" with Retry and Exit, and Web Audio sound effects with a mute button (see the Easter egg in REDMAGIC in `docs/GUIDE-MOCKUPS.md`). Keep it original: the genre's mechanic only, never Flappy Bird's or any real game's name, characters, art or look; its sounds never imitate the alert tone; the best score is never stored.

## Pending from Nicholas (i18n)

- **Guide phones in Malay and Chinese: done** for all five (`phones` in `js/i18n.js`): the iPhone, Samsung, Xiaomi and REDMAGIC from Nicholas's screenshots, and Other Android (with the alert preview's Android phone and its `android_stock_title`) from AOSP's own Malay and Chinese strings, its update screens and Google-only rows best guesses. A new set of screenshots (or a new brand) follows "The drawn phones" in `docs/I18N.md`.
- **Phone form in Malay and Chinese: done** (Dec 2026). Each copy asks for the phone in its own language (Bahasa Melayu, 华语) and names Android menus as the Malay and Chinese mockups do, with the English name in brackets; it still needs the native speaker's review with the other forms.
- **Raw evidence deletion (Tally side pending, Nicholas):** the laptop side is done (`scripts/purge_raw.py`, `evidence/raw/RETENTION.json`, daily Windows task "MySiren raw evidence purge" at 9:00 with catch-up, also run by `validate.py`). Cloud side built: `scripts/upload_raw.py` copies raw files to the private R2 bucket `mysiren-raw` and sets `"in_cloud": true` (laptop copy then goes after 1 day); on `delete_on` `purge_raw.py` deletes the bucket copy too, and the bucket's 29-day lifecycle rule is a backstop. Bucket created 7 Dec 2026 (private, APAC, rule "delete-after-29-days") and the 12 raw files uploaded. Tally submissions reach the bucket by themselves: all 9 forms have a signed webhook to the intake Worker `mysiren-intake` (`workers/intake/`, deployed with `npx wrangler deploy -c workers/intake/wrangler.jsonc`, not by the site's deploy), which saves each submission and its files as `<date>/<formId>-<submissionId>/…`. To work on them run `python3 scripts/fetch_raw.py`: it downloads new ones to `evidence/raw/tally/` and adds them to `RETENTION.json`. The Worker's admin token and Tally signing secret are in `evidence/raw/.intake-token` and `.tally-signing-secret` (gitignored). Evidence from elsewhere (e.g. Reddit): save to `evidence/raw/`, add to `RETENTION.json`, run `python3 scripts/upload_raw.py`. Tally: automatic retention is a paid Business feature and deleted submissions sit in Tally's Trash for 90 days, so on the free plan delete submissions older than 29 days **and empty the Trash** each month. About promises deletion within 30 days.
- Decided (Dec 2026): Nicholas approved the Malay and Chinese catalogues as they are, so they no longer wait on a native speaker ("Translation conventions" in `docs/I18N.md`); only the guessed update-screen strings stay marked `// *` in `locales/{ms,zh}/mockup.js`, and the Tally forms still wait on their review.
- Decided: the Preview voice stays English for everyone; the first message tab is EN (English, Chinese) or BM (Malay, when the alert has it); URLs carry no language.

## Pages (hash routes in one `index.html`)

| Route | Page | Key points (details in SPEC.md) |
| --- | --- | --- |
| `#/live` (default) | Live | Leaflet map of Malaysia, **always shown**. Status line: green "No active alert" + last alert link, or red pulsing "N active alerts". Active = `status: active` and now < `expires_at`. Unconfirmed areas get a dashed outline and 15% fill. Re-fetch every 60 s. |
| `#/history` | History | Rows newest first, 20 per page (‹ Newer · Page x of y · Older ›). Columns: icon, tier badge, message (mono, 2 lines, expand on click, Copy), date/time, area chips, ••• menu. Filters: text search, state, tier, all kept in the URL. A nationwide alert matches every state. |
| `#/alert/<id>` | Detail | Full text with EN / BM tabs from `message.parts`, map, reports, channel / serial / message code, related alerts, Me too, Submit evidence, **Preview**. |
| `#/guide` | Guide | Animated phone mockup that asks its questions on screen: Apple / Android → iPhone model or brand → "Do you know your OS version?" → demo (Check version · Update · Check alerts tabs). Alert switches are drawn on (Test off) and the demo has the user check them. Brand detection (UA + `userAgentData.getHighEntropyValues(['model'])`) only prefills answers; "Change phone" restarts. Test Alert is always optional; highlights are a red box. Android brands: Samsung (One UI 9 demo from supplied English, Malay and Chinese screenshots), Xiaomi / Redmi / POCO (HyperOS 3 demo from supplied English, Malay and Chinese screenshots), REDMAGIC (REDMAGIC OS 11 demo from supplied English, Malay and Chinese screenshots), and Other Android (stock Android 16 / AOSP demo, with a "your maker may differ" note); old links to removed brands fold into Other Android. Every mockup follows the site's light or dark theme and shows live time, date and battery, and weather from Open-Meteo for the city of the Cloudflare colo (`/cdn-cgi/trace`), else Kuala Lumpur; never browser location. MCMC minimums: iPhone 11+ on iOS 27.2+, Android 12+, Huawei EMUI 16+. Build guide: `docs/GUIDE-MOCKUPS.md`; screenshot capture and quality bar for new brands: `docs/MOCKUP-STANDARD.md`. "My phone reads alerts aloud" is in the FAQ. |
| `#/submit` | Submit | A choice of two large buttons. `#/submit/screenshot`: Tally form A embed only. `#/submit/raw` ("Submit broadcast data"): adb guide with Windows / macOS / Linux tabs, the MySiren command, a "Check my output" box (client-side parser, port of `scripts/parse_cblog.py`), then Tally form B embed. |
| `#/faq` | FAQ | MySiren explainer, myths, iPhone vs Android, other countries, common problems, site FAQ. One row open at a time, animated. Sources in `docs/MYSIREN-FAQ.md`. |
| `#/about` | About | Intro, factuality, privacy, disclaimers. Licence line: data CC BY 4.0, code MIT. |

Nav order: **Live · History · Guide · Submit · FAQ · About** (sentence case, FAQ stays capitalised). The footer has the language switch: **English · Melayu · 华语**, each name in its own language, with a chip that slides to the one in use. Every page starts with a title and one grey line under it (`pageHead()` in `js/util.js`). Wordmark: **MySiren Info**.

## Visual style (Healthchecks.io-like)

White page, 70 px top bar with a bottom border `#e5e5e5`, grey sentence-case nav items, and a 4 px underline on the current page. System UI font at 15 px, monospace at 13 px. Text `#333` / `#777`. Tag chips `#eee` background, `#555` text. OK green `#5cb85c`, alert red `#d9534f`. Max width 1170 px. No cards, shadows or gradients. Tier badges are outlined pills in the tier colour from `site.config.json`, and the words always carry the meaning, not the colour alone.

## Features with traps

- **Preview alert** (on detail page and the History ••• menu): a mock phone (iPhone / Android stock / Samsung / Xiaomi) shows the title for that platform and the verbatim text with a "PREVIEW, NOT A REAL ALERT" ribbon.
  - **Play must first open a warning dialog** ("will sound like a real emergency alert… don't play in public"). The Play button stays disabled until "I'm not in a public place" is ticked. The tick is never remembered.
  - Also offer **Silent preview** and a big **Stop** button. Esc, Back or leaving the page stops playback.
  - Siren: Web Audio, 853 Hz + 960 Hz sine waves, cadence = AOSP vibration pattern `[0,2000,500,1000,500,1000,500,2000,500,1000,500,1000]` ms. `navigator.vibrate` with the same pattern where supported.
  - Voice: **English only.** `speechSynthesis` first. Fallback is eSpeak-NG WASM with English data only (GPL-3.0: serve as a separate unmodified file with its licence and source link), loaded only after the warning is accepted.
- **Me too:** `GET {abacus}/hit/{namespace}/{alert_id}__{state}` after the user picks a state. Read totals with `/get/`. Set the `localStorage` key `metoo:<alert_id>`. If Abacus fails, hide the feature silently. Map dots sized by count, with a "Self-reported, not verified" legend.
- **Tally embeds:** `https://tally.so/embed/<id>?<embed_params>&alert_id=<id>&page_url=<url>`, using Tally's embed script for dynamic height. Each form has English, Malay and Chinese versions; its ID in `site.config.json` is `{ "en": …, "ms": …, "zh": … }` and the page picks the visitor's language, else English. Anyone touching the Tally forms: read "Tally forms" in `docs/I18N.md` first (same hidden fields in every language; don't create forms).
- **Check my output parser:** regexes must match `scripts/parse_cblog.py`, since `body=` contains commas and ends at `, priority=<n>`. Test against `tests/fixtures/mysiren-log-xiaomi-2026-12-02.txt`: expect 4 messages, codes 148/148/153/154, and channels 4380/4393/4380/4370. Network `CMLink,` must parse to `["CMLink"]`.

## The MySiren command (show verbatim on the Submit page)

Windows (PowerShell; install with `winget install -e --id Google.PlatformTools`, then reopen PowerShell). This exact command was tested on 2 Dec 2026, and both the green and the red results showed correctly:

```
$o = adb shell 'echo MYSIREN-LOG v1; echo device: $(getprop ro.product.manufacturer) $(getprop ro.product.model); echo android: $(getprop ro.build.version.release); echo network: $(getprop gsm.operator.alpha); echo phone_time: $(date +%Y-%m-%dT%H:%M:%S%z); dumpsys activity service cellbroadcast | grep -e SERVICE -e SmsCbMessage | sed ''s/location=.*, serviceCategory=/location=[...], serviceCategory=/''; echo END' | Out-String; Set-Clipboard -Value $o; if ($o -match 'SmsCbMessage') { Write-Host 'Copied! Paste it into the MySiren form to submit.' -ForegroundColor Green } elseif ($o -match 'MYSIREN-LOG') { Write-Host 'Copied, but no alerts found. Has the phone restarted since the alert?' -ForegroundColor Yellow } else { Write-Host 'Could not read the phone. Run adb devices and accept the USB debugging prompt.' -ForegroundColor Red }
```

macOS (`brew install android-platform-tools`). For Linux, swap `pbcopy` for `xclip -selection clipboard` or `wl-copy`:

```
o=$(adb shell 'echo MYSIREN-LOG v1; echo device: $(getprop ro.product.manufacturer) $(getprop ro.product.model); echo android: $(getprop ro.build.version.release); echo network: $(getprop gsm.operator.alpha); echo phone_time: $(date +%Y-%m-%dT%H:%M:%S%z); dumpsys activity service cellbroadcast | grep -e SERVICE -e SmsCbMessage | sed '\''s/location=.*, serviceCategory=/location=[...], serviceCategory=/'\''; echo END'); printf '%s\n' "$o" | pbcopy; if printf '%s' "$o" | grep -q SmsCbMessage; then printf '\033[32mCopied! Paste it into the MySiren form to submit.\033[0m\n'; elif printf '%s' "$o" | grep -q MYSIREN-LOG; then printf '\033[33mCopied, but no alerts found. Has the phone restarted since the alert?\033[0m\n'; else printf '\033[31mCould not read the phone. Run adb devices and accept the USB debugging prompt.\033[0m\n'; fi
```

The phone-side script must stay free of double quotes, because Windows PowerShell 5.1 mangles them when passing arguments to native programs; its one quoted part, the `sed` that replaces every cell location with `location=[...]` on the phone, uses single quotes (`''` inside the PowerShell string, `'''` inside the macOS one). Tested before the `sed` was added (7 Dec 2026): Nicholas's Xiaomi in Windows PowerShell, and a Sony on macOS (NRockhouse). The `sed` version was checked on the laptop (PowerShell 5.1 passes the script intact; both location forms are replaced; the parser still reads the output) but still needs one run on a real phone. Samsung phones are not tested yet.

## Files

```
index.html  app.js  style.css          ← to build
site.config.json                       ← constants (domain, Tally IDs, Abacus, tiers, states)
data/alerts.json                       ← the only file edited per alert
schema/alerts.schema.json
assets/my-states.geojson               ← to fetch: geoBoundaries MYS ADM1 (simplified, <500 KB), credit it in the footer
assets/guide/ios-27.png                ← iOS 27 icon for the iPhone update demo
evidence/                              ← cropped screenshots + logs (raw/ is gitignored)
scripts/validate.py  scripts/check_locales.py  scripts/check_js.py  scripts/parse_cblog.py  scripts/purge_raw.py  scripts/upload_raw.py  scripts/fetch_raw.py
workers/intake/                        ← Tally webhook → private R2 bucket (own deploy)
tests/fixtures/
_headers  .github/workflows/validate.yml  .github/workflows/deploy.yml  LICENSE
docs/DEPLOY.md                                   ← deploy pipeline and one-time setup
docs/SPEC.md  docs/wireframes.png  docs/reference-healthchecks.png
docs/GUIDE-MOCKUPS.md  docs/MOCKUP-STANDARD.md   ← Guide phone mockups: code, and capture + quality standard
js/i18n.js  locales/en/*.js  docs/I18N.md          ← i18n: lookup, English catalogues, how to translate
```

## Adding an alert (Nicholas's workflow, keep working)

1. Add the entry to the **top** of `alerts[]` (newest first). While it's live, set `status: "active"` and `expires_at`.
2. Crop the screenshots from `evidence/raw/` into `evidence/` with the same name.
3. `python3 scripts/validate.py`, then `git push`. GitHub Actions checks and deploys in about 1 minute; if a check fails nothing is deployed.
4. When it's over: set `status: "ended"` and `ended_at`, then push.
