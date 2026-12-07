# MySiren Info — Website Spec

Nov 28, 2026 · @Cheng Wei Lun

## Overview

A static site on Cloudflare Pages that logs every MySiren cell broadcast alert seen in Malaysia: when it arrived, the exact words, the tier, and which states it reached. One file, `data/alerts.json`, holds all the data. The site reads it in the browser, and a `git push` publishes each update.

- **Hosting:** Cloudflare Pages (free plan) at mysiren.mokumoki.dev, project mysiren-info, deployed from the GitHub repo on every push. No server, no build step, no database of our own. Me too and Submit evidence use free third-party services.
- **Data entry:** Nicholas edits `alerts.json` by hand from what his own phones receive, plus news and official posts.
- **Unit of record:** one alert = one broadcast message. A re-broadcast of the same text counts as the same alert. Edited text counts as a new alert, linked to the earlier one.
- **Time zone:** all times are stored in ISO 8601 with `+08:00` (MYT) and shown in MYT.
- **Limit:** the site shows where alerts were *received*, not the exact polygon the government targeted. Cell broadcast does not carry that polygon.

## Visual style

The design follows the Healthchecks.io dashboard: a white page, one thin top bar, plain rows divided by hairlines, and colour used only for status. There are no cards, shadows or gradients, and nothing animates except a live alert.

**Navigation bar** (on every page, 70 px tall, bottom border `#e5e5e5`)

- Left: the wordmark **MySiren Info** in bold, 18 px.
- Next to it: **LIVE · HISTORY · GUIDE · SUBMIT · ABOUT** in uppercase grey, 14 px. The current page gets dark text and a 4 px grey bar under it, like "CHECKS" in the reference.
- **Theme menu** at the right end of the top bar (beside the hamburger on mobile): System (default, follows `prefers-color-scheme`), Light, Dark. `js/theme-init.js` sets `data-theme` on `<html>` before first paint; an explicit choice is saved in `localStorage` key `theme`. The Guide phone mockup follows the theme (iOS dark appearance); the Xiaomi demo is always dark.
- Right: a small grey "Updated 28 Nov, 20:30" taken from `updated_at`. On mobile below 768 px, the four items collapse into a hamburger menu.
- Routing: hash routes `#/live` (default), `#/history`, `#/guide`, `#/submit` (with `#/submit/screenshot` and `#/submit/raw`), `#/about`, plus `#/alert/<id>` for the detail view. Everything is in one `index.html`.

**Tokens**

| Token | Value | Used for |
| --- | --- | --- |
| Font | System UI stack (`-apple-system, Segoe UI, Roboto, sans-serif`), 15 px body | All text |
| Mono font | `ui-monospace, Menlo, Consolas, monospace`, 13 px | Verbatim message text, like the ping URLs in the reference |
| Text | `#333` main, `#777` secondary | Names, then periods and timestamps |
| Hairline | `#e5e5e5`, 1 px | Row dividers, nav border |
| Tag chip | `#eee` background, `#555` text, 12 px, 2 px radius | State chips, like "AirMalaysia" |
| OK green | `#5cb85c` | "No active alert" status, the primary button |
| Alert red | `#d9534f` | Active alert dot and banner |
| Max width | 1170 px, centred, 60 px side padding | Page container |

**Tier badges** are small outlined pills, each in its tier's colour from the Tier naming table: dark red for National, red for Severe, green for All clear, grey for Test, blue for Exercise and amber for AMBER. The words always carry the meaning and the colour only supports it.

**Footer** is one grey line: "Unofficial. Not affiliated with MCMC or NADMA.", then links to GitHub, the JSON data and About. At its right end, after "Updated …", the **language switch**: English · Melayu · 华语 as one pill-shaped button group, each name in its own language. A grey chip slides to the language picked (no animation under `prefers-reduced-motion`), and the page re-renders in place. The first visit follows the browser's languages (`navigator.languages`: any `ms-*` → Melayu, any `zh-*` → 华语), else English. A pick is saved in `localStorage` key `lang`; nothing is saved before that. Text not yet translated shows in English (`docs/I18N.md`).

## Live page (`#/live`, the home page)

The Malaysia map is always shown. When nothing is active, the map stays and a status line under it says so, so the page never looks broken or empty.

**Layout, top to bottom**

1. **Status line**, one row in the same style as a check row in the reference:
   - No active alert: green check icon, then **No active alert**, then grey "Last alert: Test Alert · 28 Nov 2026, 16:47" linking to that alert.
   - Active: a red dot pulsing at 1 s, then **1 active alert**, then grey "since 10:10".
2. **Map**, the full container width, 480 px tall on desktop and 360 px on mobile. Leaflet 1.9 with the light CARTO Positron tiles, so it matches the white page. It starts fitted to all of Malaysia (Peninsular plus Borneo).
   - All 16 states are drawn with a 1 px `#ccc` outline and no fill.
   - States with an active alert are filled `#d9534f` at 30% opacity with a 2 px red outline. For a nationwide alert, all 16 are filled.
   - When an alert has `area.geometry`, that shape is drawn on top. An area marked \`unconfirmed\` gets a dashed outline and a 15% fill, so it isn't mistaken for a known target. `reports[]` pins show as small grey dots.
   - Tapping a filled state opens a popup with the tier badge, the time, and a "View alert" link.
3. **Active alerts list**, shown only when there is one. It uses the same row as the History page, with the full verbatim text expanded.

**Active rule:** `status` is `"active"` and the current time is before `expires_at`. Defaults are 30 minutes for Test and Exercise alerts and 24 hours for the others. While the page is open, it re-fetches `alerts.json` every 60 s with `cache: "no-store"`.

## History page (`#/history`)

Every MySiren alert is listed newest first, one row each, 20 per page. It is laid out like the reference's checks table.

**Filter bar** (top right, like the reference's search box): a text search over the message text, plus a dropdown with "All states" and the 16 states, and a second dropdown for "All tiers" and the five tiers. A nationwide alert matches every state. Filters live in the URL, for example `#/history?state=MY-12&tier=Emergency+Alert&page=2`.

**Columns**

| Column | Width | Content |
| --- | --- | --- |
| (icon) | 40 px | A red pulsing dot if active, otherwise a grey check |
| Alert | 160 px | Tier badge, with the grey `id` below it |
| Message | flexible | Verbatim text in mono 13 px, cut to 2 lines with "…". Clicking the row expands it to the full text in place, with a Copy button. |
| Date and time | 170 px | "28 Nov 2026" on top, "16:47 MYT" in grey below. Approximate times show "\~18:00". |
| Area | 180 px | State chips such as "Sabah", or one "Nationwide" chip. "Not stated" in grey when the scope is unknown. |
| (menu) | 40 px | A "•••" menu with Open, Copy link and View JSON |

Rows are 70 px with a hairline between them, as in the reference. On mobile, each row stacks into badge and date on line one, the message on line two, and chips on line three.

**Pagination:** 20 rows per page, cut from the already-loaded JSON in the browser. Below the list: **‹ Newer · Page 1 of 1 · Older ›**, with a button greyed out when there is no page in that direction. An empty filter result shows "No alerts match these filters" and a Clear filters link. One JSON file is fine up to a few thousand alerts. After that, split it into `alerts-2026.json`, `alerts-2027.json` and so on, with a small index file.

## Guide page (`#/guide`)

The Guide page walks the visitor through setup on an animated phone mockup. It asks its questions on the phone itself: **Apple or Android**, then **which iPhone** (iPhone 11 series or later / iPhone SE (2020) or later / iPhone XS or older, which can't receive alerts) or **which brand**, then **"Do you know your iOS / Android version?"** (Yes, at the minimum or later → check alerts; Yes, older → update; No → check the version). The answers show beside the phone and each can be changed. Every brand has a mockup (iPhone, Samsung, Xiaomi / Redmi / POCO, and Other Android, drawn as stock Android 16 with a note that each maker may differ) with three demos, shown as tabs in setup order: Check version, Update, Check alerts. Every alert type is drawn on except Test Alert, as on a new phone, and the demo has the visitor check they are still on. The phone's body morphs with the answers (no phone, iPhone, iPhone SE, Android, brand). Every mockup follows the site's light or dark theme and shows the visitor's real time, date and (in Chromium) battery level, and a weather widget for the Malaysian city nearest the Cloudflare data centre serving them (from `/cdn-cgi/trace`, else Kuala Lumpur), fetched from Open-Meteo. No browser location is used. Build details are in `docs/GUIDE-MOCKUPS.md`.

Detection only prefills the answers, marked "(guessed)". "Change phone" starts the questions again, so a wrong guess costs one tap.

**Detection, in order:**

1. `navigator.userAgent` contains `iPhone` → iPhone.
2. Android on a Chromium browser: `navigator.userAgentData.getHighEntropyValues(["model"])` returns the model, such as `SM-S928B` or `Pixel 8`. A prefix table maps it to a brand: `SM-` Samsung, Xiaomi, Redmi and POCO codes to Xiaomi. Any other model is Other Android.
3. Android where step 2 returns nothing (Firefox, some in-app browsers): Chrome now cuts the model from the user-agent string, so look for the model in the old UA string. If that fails, prefill Android and ask "Which brand?".
4. Desktop → no guess; the phone starts at "Which phone do you have?".

Nothing is stored or sent anywhere.

**Brands** (Android list): Samsung, Xiaomi / Redmi / POCO, and Other Android. Old `?brand=` links to Google Pixel, OPPO, realme, vivo, Honor and Huawei open Other Android.

**Each guide follows the same template:**

1. **Check your software is up to date.** MCMC asks for the latest OS update, then a restart. Its preliminary minimums are iPhone 11 or newer on iOS 27.2+, Android 12+, and Huawei EMUI 16+. Huawei is no longer listed on its own: Huawei owners use Other Android, whose note says Huawei phones need EMUI 16 or later.
2. **Open the alert settings.** The menu path, with a screenshot of each screen.
3. **Check the alert types are on.** Every type except Test Alert, which is optional. They are on by default, so the step is to check they are still on and turn on any that is off.
4. **Confirm it worked.** Link to the latest test on History. Android users can also check the phone's alert history screen.

| Brand | Menu path | Status |
| --- | --- | --- |
| iPhone | Settings → Notifications → scroll to the bottom → Government Alerts | Matches your screenshot. Toggles: AMBER, Emergency, Exercise and Test Alert. |
| Samsung (One UI 9) | Settings → Safety and emergency → Wireless emergency alerts | Mockup drawn from supplied screenshots (light; dark derived). Version: Software update → ⋮ → Software information. Update: Software update → Check for updates |
| Xiaomi (HyperOS 3) | Settings → Safety & emergency → Wireless emergency alerts | Mockup drawn from supplied screenshots (light and dark). Update: About phone → Xiaomi HyperOS banner |
| Other Android (stock Android 16) | Settings → Safety & emergency → Wireless emergency alerts (some phones: Settings → Notifications → Wireless emergency alerts) | Mockup drawn from AOSP sources; makers may differ |

Troubleshooting and "My phone reads alerts aloud" live in the FAQ, not on the Guide page.

**Screenshots** supplied for a brand are the source for its drawn mockup (see `docs/GUIDE-MOCKUPS.md`); they are not shown on the page. They stay out of the repo (`evidence/raw/` or elsewhere).

## Submit page (`#/submit`)

A choice of two large buttons, each opening its own view so only one form loads: `#/submit/screenshot` and `#/submit/raw`. The screenshot form is for everyone. The raw data form is for people who can run a command on a computer, and gives the exact channel, serial number and timestamp that screenshots can't. The Submit evidence buttons on alerts link here as `#/submit?alert=<id>`, which carries through to both views and pre-fills the alert in the form.

The page is a single 720 px column with two sections divided by a hairline, in the same style as About.

**Forms (built 2 Dec):**

| Form | Tally title | Link | Embed URL |
| --- | --- | --- | --- |
| A: screenshot | Screenshot Submission Form | [tally.so/r/gbMMEP](https://tally.so/r/gbMMEP) | `https://tally.so/embed/gbMMEP?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1` |
| B: adb output | ADB Output Submission Form | [tally.so/r/Kpl6Q8](https://tally.so/r/Kpl6Q8) | `https://tally.so/embed/Kpl6Q8?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1` |

For the alert pre-fill, append `&alert_id=<id>&page_url=<url>` to the embed URL. Both forms have Tally hidden fields with exactly those names (checked 4 Dec through the Tally connector).

As built, form A always asks for the title shown on the phone and the message text, with a tip to press and hold the alert to copy it on Android. That replaces the planned show-only-for-new-alerts logic and gives an exact-text source for every submission. Form B has the three fields: raw output, email and attribution.

### 1. Submit a screenshot

A short intro, then an embedded Tally form (form A), using the fields in the Tally list under "Submit evidence". Under it, one grey line: "Uploads and emails are deleted within 30 days."

### 2. Provide raw data (advanced)

**Intro:** "Android phones keep a log of every alert received since the last restart. With a computer and a USB cable you can copy it. It shows the exact channel and time, which helps confirm where and how an alert was sent. Android only: iPhones don't expose this."

**Before you start** (a short checklist):

- Don't restart your phone after the alert. The log is cleared on restart.
- Turn on Developer options: Settings → About phone → tap **Build number** (Xiaomi: **OS version**) 7 times.
- Turn on **USB debugging** under Settings → Developer options (Samsung and Pixel: Settings → System → Developer options). Turn it off again when you're done.
- Connect the phone by USB, and tap **Allow** on the "Allow USB debugging?" prompt.

**Step 1: install `adb`.** Shown as three tabs, with the visitor's OS selected automatically from the browser. After installing, every OS uses plain `adb`.

|  | Windows | macOS | Linux |
| --- | --- | --- | --- |
| Install | Open PowerShell, then run `winget install -e --id Google.PlatformTools` | `brew install android-platform-tools` | Debian/Ubuntu: `sudo apt install adb`. Fedora: `sudo dnf install android-tools`. Arch: `sudo pacman -S android-tools` |
| Then | Close PowerShell and open a new one, so it picks up `adb`. Check with `adb version`. | Check with `adb version` | Check with `adb version` |
| If the phone isn't found | Install your brand's USB driver (Samsung USB Driver, Google USB Driver for Pixel) | Try another cable or port | Add the Android udev rules package (e.g. `android-sdk-platform-tools-common`), then reconnect |

**Step 2: check the connection.** `adb devices` should list one device marked `device`. If it says `unauthorized`, accept the prompt on the phone.

**Step 3: run the MySiren command.** It collects everything the submission needs in one block of text, copies it to the clipboard, and then prints a coloured result line:

- Green "Copied! Paste it into the MySiren form to submit." when alerts were found.
- Yellow "Copied, but no alerts found" when the phone answered but its log is empty, usually after a restart.
- Red "Could not read the phone" when `adb` couldn't reach it.

The output is stored in a variable before copying. That way a failed run can't leave an old clipboard in place and still show green. The script on the phone uses no double quotes, because Windows PowerShell 5.1 mangles them when passing arguments to `adb`. Tested on Windows with a Xiaomi on Android 16 (2 Dec): the red result (no phone connected) and the green result both work.

Windows (PowerShell):

```
$o = adb shell 'echo MYSIREN-LOG v1; echo device: $(getprop ro.product.manufacturer) $(getprop ro.product.model); echo android: $(getprop ro.build.version.release); echo network: $(getprop gsm.operator.alpha); echo phone_time: $(date +%Y-%m-%dT%H:%M:%S%z); dumpsys activity service cellbroadcast | grep -e SERVICE -e SmsCbMessage | sed ''s/location=.*, serviceCategory=/location=[...], serviceCategory=/''; echo END' | Out-String; Set-Clipboard -Value $o; if ($o -match 'SmsCbMessage') { Write-Host 'Copied! Paste it into the MySiren form to submit.' -ForegroundColor Green } elseif ($o -match 'MYSIREN-LOG') { Write-Host 'Copied, but no alerts found. Has the phone restarted since the alert?' -ForegroundColor Yellow } else { Write-Host 'Could not read the phone. Run adb devices and accept the USB debugging prompt.' -ForegroundColor Red }
```

macOS (zsh or bash):

```
o=$(adb shell 'echo MYSIREN-LOG v1; echo device: $(getprop ro.product.manufacturer) $(getprop ro.product.model); echo android: $(getprop ro.build.version.release); echo network: $(getprop gsm.operator.alpha); echo phone_time: $(date +%Y-%m-%dT%H:%M:%S%z); dumpsys activity service cellbroadcast | grep -e SERVICE -e SmsCbMessage | sed '\''s/location=.*, serviceCategory=/location=[...], serviceCategory=/'\''; echo END'); printf '%s\n' "$o" | pbcopy; if printf '%s' "$o" | grep -q SmsCbMessage; then printf '\033[32mCopied! Paste it into the MySiren form to submit.\033[0m\n'; elif printf '%s' "$o" | grep -q MYSIREN-LOG; then printf '\033[33mCopied, but no alerts found. Has the phone restarted since the alert?\033[0m\n'; else printf '\033[31mCould not read the phone. Run adb devices and accept the USB debugging prompt.\033[0m\n'; fi
```

Linux: the macOS command with `pbcopy` replaced by `xclip -selection clipboard` (X11) or `wl-copy` (Wayland).

What it outputs:

```
MYSIREN-LOG v1
device: Xiaomi 2201117TG
android: 14
network: CelcomDigi,U Mobile
phone_time: 2026-12-02T11:30:05+0800
SERVICE com.google.android.cellbroadcastservice/... pid=8414 user=0
    2026-11-29T10:10:06.476507 - Dispatching emergency SMS CB, SmsCbMessage is: SmsCbMessage{geographicalScope=1, serialNumber=18848, ..., serviceCategory=4370, language=en, body=MySiren UJIAN. ..., received time=1795918206472, ...}
END
```

(Example only: the device, Android version and network lines are made up. The alert line is from the 2 Dec log.)

- `MYSIREN-LOG v1` and `END` mark the start and end, so a paste that got cut short is easy to spot.
- `device`, `android` and `network` replace the form questions about phone, OS version and carrier. `network` lists every SIM's operator name, comma-separated. An empty SIM slot leaves a trailing comma ("CMLink,"), which the parser drops.
- `phone_time` shows the phone's clock and time zone when the command ran, to check the log's times against.
- `dumpsys activity service cellbroadcast` matches any cell broadcast service by partial name, so it also works where a maker renamed the package. `grep` keeps only the service header and the alert lines. IMEI, phone number and SIM IDs are never read.

**If no SmsCbMessage line appears:** the phone was restarted after the alert (the log is empty), or the maker keeps alerts in its own app. Submit the output anyway: the `SERVICE` lines show which service the phone uses, which helps the guide.

**No cable?** On Android 11 or newer, use **Wireless debugging** in Developer options. Tap **Pair device with pairing code**, then run `adb pair <ip>:<port>` and `adb connect <ip>:<port>` with the numbers the phone shows. Steps 2 and 3 are then the same.

**Step 4: check it (optional).** A **Check my output** box on the page: paste into it and the browser parses the text locally, sending nothing. It shows the phone line, then one row per alert with time, channel, serial, language and the start of the text, each marked as already on the site or new. It warns if `MYSIREN-LOG v1` or `END` is missing, or if there are no alert lines.

**Step 5: send it.** Tally form B has three fields:

| # | Field | Type | Required |
| --- | --- | --- | --- |
| 1 | Script output: "Paste everything from MYSIREN-LOG v1 to END" | Long answer, no character limit | Yes |
| 2 | Email: "Only if you're happy to be contacted. Leave blank to stay anonymous." | Email | No |
| 3 | "I agree the alert details in this output, and the output itself with the cell location removed, may be published under CC BY 4.0" (as in Tally since 4 Dec) | Checkbox | Yes |

All three are visible. Two hidden fields, `alert_id` and `page_url`, can ride along to show which alert page sent the visitor. They're optional and the submitter never sees them.

**Privacy note on the page:** the output holds the phone model, Android version, network name and the emergency alerts. Some phones also log a cell location on each alert line: the network code, the location area code and the cell ID (`location=[<network code>,<area code>,<cell ID>]`, first seen in a Sony XQ-EC72 log, 4 Dec), which places the phone within one mast's coverage. Others, such as the Xiaomi, hide it themselves (`location=SmsCbLocation:[...]`). Since 7 Dec 2026 the command removes it on the phone, before the output is copied: `sed 's/location=.*, serviceCategory=/location=[...], serviceCategory=/'` turns every location form into `location=[...]` (the pattern needs no brackets or backslashes, and its single quotes pass intact through PowerShell 5.1 as `''`). Logs are still checked for `location=` before they go into `evidence/`, since older outputs carry it, and the page says so. Submissions are anonymous unless you add an email. The raw paste stays in Tally and is deleted within 30 days. Only the extracted alert details and the redacted log are published, credited under Sources as "Broadcast dump (adb)".

**Processing:** Nicholas pastes the submission into the same parser, then saves it to `evidence/` with the cell locations redacted (`sed -E 's/location=\[[^]]*\]/location=[...]/g'`). Each new serial or channel goes into `channel.*` and `message.parts`, and the `device` and `network` lines become a `reports[]` entry. A message code not yet on the site starts a new alert.

## About page (`#/about`)

A single text column, 720 px max width, with a short intro and then an FAQ as expandable rows separated by hairlines. Each row shows the question in bold and opens to show the answer.

**Intro (3 sentences):** what the site is, that it is unofficial and run by one person from alerts received on real phones, and that the data is open in `alerts.json` on GitHub.

**FAQ:**

- **Is this an official government site?** No. MySiren is run by MCMC with NADMA. This site only records what phones received.
- **How do you know where an alert was sent?** The phone doesn't receive the target area. Areas come from the message wording, official statements and where it was received. When none of these name an area, it says "Not stated".
- **How fast is it updated?** By hand, usually within an hour. It is not a warning service, so rely on your phone's alert.
- **Why didn't my phone get the alert?** Links to Help.
- **What do the alert types mean?** A short line per tier, using only the official names.
- **Is the message text exact?** Yes, copied as displayed, including odd characters. Rows marked unverified haven't yet been checked character by character.
- **Can I send in an alert I received?** Yes, by GitHub issue or email, with a screenshot and your rough location.
- **Can I use the data?** Yes, through the JSON link and the licence: the alert log is CC BY 4.0 and the site code is MIT. Alert texts are reproduced from official MySiren broadcasts, and their wording belongs to the issuing agency.
- **Does this site track me?** No cookies or analytics. Phone detection on Help happens only in your browser.

**Footer of About:** contact address, the GitHub link, and "last updated".

## Wireframes

![Wireframes: Live and History pages](wireframes.png)

Both pages share the nav bar, with the current item underlined. Live keeps the map when nothing is active. History reads like the reference's checks table: icon, badge, mono text, time, area chips.

## Preview alert

Every alert has a **Preview** button, both in its History row menu and on its detail page. It opens a full-screen mock phone that replays the alert: the pop-up, the siren, the vibration and the spoken text. It answers "what will I see and hear?" before a real alert arrives.

**Controls** above the mock phone are a row of tag chips:

- **Phone:** iPhone, Android (stock), Samsung or Xiaomi. It defaults to the brand detected on Help.
- **Siren:** on or off. **Voice:** on or off, **English voice only (no Malay voice), since phones were reported reading the Malay text with an English v**oice.
- **Play** button. Browsers only allow sound after a tap, so nothing plays by itself. Tapping Play opens a warning first (below).

**What the mock shows**

| Part | iPhone mock | Android mock |
| --- | --- | --- |
| Look | Banner card at the top, with a warning icon and bold title | Centred dark dialog with the title, body text and an OK button, like your screenshots |
| Title | iOS name for the tier: National Alert, Emergency Alert, Test Alert and so on | The header seen on that brand, taken from `reports[].header_as_displayed`. If none was recorded, the stock Android title from the channel table is used. |
| Body | `message.verbatim`, exactly as stored, including any `?` | Same |
| Caption under the phone | "Title on your phone may differ by OS version." | Same |

**Siren:** generated in the browser with the Web Audio API, with no audio file to host. It plays the standard alert attention tone, which combines 853 Hz and 960 Hz sine waves, as prescribed by both WEA (CMAS) and EU-Alert. The rhythm follows stock Android's vibration pattern, 0, 2000, 500, 1000, 500, 1000, 500, 2000, 500, 1000, 500, 1000 milliseconds, which is about 10 s. Android Chrome also vibrates with `navigator.vibrate()` using the same pattern. iOS Safari has no vibration API, so the iPhone mock shakes on screen instead.

**Read-aloud (the "robotic voice").** This is a real Android behaviour, not a MySiren feature:

- Stock Android's alert app turns speech on by default. Its config sets `enable_alert_speech_default` to true. The user-facing switch is hidden by default: `show_alert_speech_setting` is false. ([AOSP config](https://android.googlesource.com/platform/packages/apps/CellBroadcastReceiver/+/refs/heads/master/res/values/config.xml)) So many Android phones read the alert aloud, and some don't show a setting to stop it.
- A local report of the 29 Nov test describes exactly this. "While it showed on screen, a female voice read it aloud. On this phone, the Malay text came out with an English accent." The Malay words are read by an English text-to-speech voice.
- The phone maker controls this, not the alert sender. Canada's Alert Ready says the same: "The text to speech (TTS) functionality on mobile devices is not managed by Alert Ready, but via the device manufacturer."
- Some Pixel owners can't find the switch at all. One user reports that some phones have a "Speak Alert Message" setting, but "that setting is missing on this phone."
- No iPhone reports of read-aloud so far, so the iPhone mock has the voice off by default.

**Warning before playing.** Play never starts sound straight away. It opens a centred dialog with a red outline:

> **This will sound like a real emergency alert.** A loud siren plays for about 10 seconds, the phone may vibrate, and a voice reads the message aloud. People nearby may think it is a real alert. Don't play it in public, on public transport, or near anyone who could be alarmed. Lower your volume first.
>
> ☐ I'm not in a public place and I understand this is only a preview.
>
> &#91;Cancel\]  \[Play preview\]

- **Play preview** stays greyed out until the box is ticked. **Cancel** is the default button.
- Next to Play there is a **Silent preview** option. It shows the dialog and captions with no sound or vibration, so a preview can still be watched on a train.
- While the preview plays, a large **Stop** button sits over the mock phone. Leaving the page, or pressing Esc or Back, also stops it.
- Every mock pop-up carries a "PREVIEW, NOT A REAL ALERT" ribbon, so a screenshot of it can't pass as a real alert.
- The tick is not remembered. The warning shows on every Play.

**Voice engine (read-aloud).** All the options run in the browser and none need a server:

| Engine | Download | Malay | Sound | Use |
| --- | --- | --- | --- | --- |
| Browser Web Speech API (`speechSynthesis`) | 0 MB, uses the phone's own voice | If the phone has an `ms-MY` voice | Same engine family that reads the real alert on that phone | **Default** |
| eSpeak-NG compiled to WASM | About 3.2 MB with all voices (the [espeakng.js port](https://chromium.googlesource.com/chromiumos/third_party/espeak-ng/+/refs/heads/master/emscripten/)). Trimmed to `en` and `ms`, it should be smaller. | Yes, eSpeak-NG includes Malay | Formant synthesis: robotic but clear | **Fallback** when the browser has no usable voice. Loaded only after the user ticks the warning and presses Play. |
| Kitten TTS (tiny neural) | About 8 MB model plus 2 MB runtime | No, English (US) only | More natural | Optional "English voice" mode only |
| Piper (neural) | 15–60 MB per voice | No standard Malay voice | Very natural | Not used: too big for a preview button |

**Decision:** English voice only, whatever language the site is shown in. The browser's own English voice is the default. The fallback is eSpeak-NG with only its `en` data bundled (under 3.2 MB), loaded after the warning is accepted. Reading the Malay text with an English voice matches what users reported. eSpeak-NG is GPL-3.0, so serve it as a separate, unmodified file with its licence and a source link. Cloudflare Pages serves static files free, and the file is well under the 25 MiB per-file cap.

**FAQ entry:** "My phone reads alerts aloud". Android: Settings → Safety & emergency → Wireless emergency alerts → **Speak alert message**, if your phone shows it. If not, the phone maker has hidden it.

## Me too and Submit evidence

Two free third-party services cover both features: a public counter API for **Me too**, and a hosted form with file uploads for **Submit evidence**. The site stays fully static on Cloudflare Pages, and Nicholas runs no database. Every submission still reaches the site through the usual `alerts.json` edit and `git push`, so nothing unreviewed is ever published.

### Me too

On every alert row and detail page: **"I got this too"**, then a state picker (16 chips plus "Outside Malaysia"), then a thank-you line with the count, such as "214 people reported receiving this".

- **Service:** [Abacus](https://v2.jasoncameron.dev/abacus/), a free counting API with no account or key. One call adds one to a counter: `GET https://abacus.jasoncameron.dev/hit/<namespace>/<key>` returns `{ "value": n }`, and a matching get call reads it without adding.
- **Keys:** namespace `mysiren.mokumoki.dev`, key `<alert-id>__<state-code>`, for example `2026-11-29-national-test__MY-12`. One counter per alert per state turns "Me too" into a crowd map of where each alert was received, which is the question the site started from.
- **Display:** the total is the sum of the 16 state counters. On the Live and detail maps, states get a grey dot sized by their count, kept apart from the red "targeted" fill. The legend says "Self-reported, not verified".
- **One tap per browser:** after a tap, `localStorage` saves `metoo:<alert-id>` and the button shows "You reported this". It is a courtesy, not a lock: anyone can clear it or call the API directly. The page says so.
- **If Abacus is down or gone:** hide the count and button and keep the rest of the page. This is a free service run by one person, so treat the numbers as a bonus.
- **Upgrade path, if spam appears:** move the counter behind a Pages Function with Cloudflare Turnstile, storing counts in Workers KV. Requests to static assets are free and unlimited on both plans, and Functions share the Workers free quota of 100,000 requests a day. KV's free tier allows 1,000 writes a day, so this stays at zero cost, though it is technically Cloudflare storage rather than none at all.

### Submit evidence

A **Submit evidence** button on each alert, plus a general "Report a new alert" button on History. Both open a [Tally](https://tally.so) form in a popup, with the alert pre-filled.

- **Why Tally:** the free plan covers unlimited forms and submissions within fair use, and it accepts file uploads up to 10 MB per file, enough for screenshots. Respondents need no account. Google Forms needs a Google sign-in for uploads, and GitHub issue forms need a GitHub account, so both put most of the public off.
- **Embed:** Tally's popup script. The button calls `Tally.openPopup('<form-id>', { hiddenFields: { alert_id, page_url } })` so the submission knows which alert it belongs to. For a new alert, `alert_id` is empty.
- **Form fields:** screenshot(s), required, images only, up to 10 MB each. Also date and time received; state, required; town or area, optional; phone brand and model; network or carrier; the alert title as shown, optional; and email, optional, "only if you're happy to be contacted". A required consent tick: "I agree my cropped screenshot may be published. I've removed personal info."
- **What happens next:**
  1. Tally emails the submission to Nicholas.
  2. He checks it, crops the screenshot, and adds a `reports[]` entry. Location is rounded to the state and town, never the exact spot.
  3. `git push`, and Cloudflare Pages redeploys.
  4. Optionally the detail page shows "Evidence from 3 people", counted from `reports[]`.
- **Privacy:** contact details and uncropped screenshots stay in Tally and are never committed. Delete them from Tally within 30 days of submission. The About FAQ "Does this site track me?" gets one more line about what the form collects and how long it is kept, which fits Malaysia's PDPA notice-and-consent principle.

### Cloudflare Pages setup

- Connect the GitHub repo in the Cloudflare dashboard (Workers & Pages → Create → Pages → Connect to Git). Use no build command and set the output directory to `/`. Every push deploys, and the free plan allows 500 builds a month.
- Add a `_headers` file so the live map never shows stale data:

```
/data/*
  Cache-Control: no-cache
  Access-Control-Allow-Origin: *
```

- Content Security Policy in `_headers` must allow `abacus.jasoncameron.dev` and `api.open-meteo.com` (connect), `tally.so` (script and frame), and the map tile host (img).

## Tier naming

The tier is the English header an Android phone displays, the first time it appears in an official broadcast. Android's headers are more specific than iOS's: iOS shows one "Emergency Alert" category, while Android separates Severe from All clear. No published MySiren tier list exists, so add a name only when it appears officially.

| Tier (stored and shown exactly) | Other headers seen | First seen | Badge |
| --- | --- | --- | --- |
| National Alert | Android: "National alert" or "Presidential alert"; iOS: "National Alert" | 29 Nov 2026, nationwide test | Dark red `#a94442` |
| Severe alert | Malay: "Isyarat kecemasan: Teruk" | 26 Nov 2026, Sabah power | Red `#d9534f` |
| Informational – All clear alert | Malay: "Informasi - Amaran Tamat" | 1 Dec 2026, Sabah all clear | Green `#5cb85c` |
| Test Alert | Chinese: "测试警报"; iOS: "Test Alert" | 26 Nov 2026 | Grey `#999` |
| Exercise Alert | Only as an iOS toggle so far | Not yet | Blue `#337ab7` |
| AMBER Alert | Only as an iOS toggle so far | Not yet | Amber `#f0ad4e` |

- Keep headers in other languages in `reports[].header_as_displayed`. They are never the tier.
- The dash in "Informational – All clear alert" is copied from a screenshot. Confirm on a device whether it is an en dash or a hyphen.
- An all-clear points back to the alert it ends with `related: [{relation: "all_clear_for"}]`. On History, the two are linked both ways.

### How phones name alerts

The broadcast carries no title. The network sends only a channel number (the 3GPP Message Identifier) and the text. Each phone maps the number to a title from its own built-in table, which depends on the OS, its version, the phone maker and the country settings. That is why one alert can show up under different headers.

| Channel (other language) | 3GPP class | Stock Android title (AOSP) | Other Android titles seen | iOS setting | Seen in Malaysia |
| --- | --- | --- | --- | --- | --- |
| 4370 (4383) | Presidential level | Presidential alert | National alert | National Alert, can't be turned off | 29 Nov 2026 |
| 4371–4372 (4384–4385) | Extreme, immediate | Emergency alert: Extreme | Extreme alert | Emergency Alerts | No |
| 4373–4378 (4386–4391) | Severe and Extreme-expected | Emergency alert: Severe | Severe alert, Isyarat kecemasan: Teruk | Emergency Alerts | 26 Nov 2026, Sabah |
| 4379 (4392) | Child abduction | Child abduction (Amber alert) | — | AMBER Alerts | No |
| 4380 (4393) | Required monthly test | Required Monthly Test | Test alert (Xiaomi) | Test Alerts | 26 and 28 Nov tests, plus the 26 Nov Malay copy on 4393 (confirmed by adb) |
| 4381 (4394) | Exercise | Emergency alert (exercise) | — | Exercise Alert | No |
| 4382 (4395) | Operator defined | Emergency alert (operator) | — | — | No |
| 4396–4397 | Public safety | Public safety message | Informational – All clear alert (channel not confirmed) | Public Safety Alerts, where offered | Possibly 1 Dec 2026 |
| 4398–4399 | State/local test | State/Local test | — | — | No |

Channels 4370, 4380 and 4393 are confirmed from an Android adb log (2 Dec). The rest of the Malaysia column is still matched by title. Only an Android phone with a cell broadcast logger, or an SDR, can read the actual channel number into `channel.cbs_message_id`.

**Capturing channel numbers (Android, no root).** Android's cell broadcast service logs each alert as `msg=(<channel>,<serial>)`. The log lives in memory until the phone restarts, so read it any time after an alert and before a reboot.

1. One-time setup: turn on Developer options (Settings → About phone → tap the build or OS version 7 times), then **USB debugging** or **Wireless debugging**. Install Android platform-tools (`adb`) on the Mac Mini.
2. Find the service's package name: `adb shell pm list packages | grep -i cellbroadcast`
3. After an alert, dump its log: `adb shell dumpsys activity service <package> | grep -E "msg=\("` and save the output to `evidence/<alert-id>-dumpsys.txt`.
4. As a backup, if the phone is connected while an alert arrives: `adb logcat -b all | grep -iE "cellbroadcast|msg=\("`
5. Put the first number into `channel.cbs_message_id`, and keep the serial in `notes`.

Confirmed on 2 Dec on a phone with Google's cell broadcast module: \`adb shell dumpsys activity service com.android.cellbroadcastservice\` printed every alert since the last reboot, with channel, serial, language and time. Its output is saved as evidence/2026-12-02-android-dumpsys.txt. Not yet tried on the Xiaomi or Samsung, whose builds may rename the package. If nothing shows up, the fallback is Settings → Wireless emergency alerts → Emergency alert history → long-press → View details, which some builds show with the channel. iPhones expose none of this.

**Why "Presidential" and "National":** channel 4370 was defined for the US as the "Presidential" class, and stock Android still uses "Presidential alert" as its default title. In 2021 the US FCC renamed the class to National Alert, and since June 2022 phones there must show the new name. Apple and many Android makers adopted it. Phones still showing the old default say "Presidential alert". Both are the same channel and the same tier.

**Why "?" appears in the text** ("MySiren?s", "MYSIREN ?"): most likely the sender used a character the phone couldn't render, such as a curly apostrophe or a long dash, and it was shown as "?". The verbatim text keeps the "?".

## Data model

`data/alerts.json` is one object with `schema_version`, `updated_at` and an `alerts` array. It is checked against `schema/alerts.schema.json` (JSON Schema 2020-12, delivered alongside this doc). Each alert has these fields:

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | string | yes | `YYYY-MM-DD-slug`, for example `2026-11-28-test`. Used in the URL. |
| `tier` | enum | yes | One of the official names in Tier naming (6 so far). |
| `issued_at` | date-time | yes | Earliest known receipt time, with `+08:00`. |
| `time_precision` | enum | yes | `exact`, `minute`, `approx` or `date_only` |
| `message.verbatim` | string | yes | Exact text, `\n` for line breaks. Never corrected. |
| `message.languages` | array | no | `ms`, `en`, `zh`, `ta` |
| `message.verified` | bool | no | Set to true after checking it character by character against a device. |
| `area.scope` | enum | yes | `nationwide`, `states`, `districts`, `local` or `unknown` |
| `area.states` | array | yes | ISO 3166-2:MY codes, MY-01 to MY-16. At least one when scope is `states`. |
| `area.districts` | array | no | Free text, as officially named. Each name is translatable text. |
| `area.description` | text | yes | The words shown on the page. Translatable. |
| `area.geometry` | GeoJSON | no | Only when an official target area is known. |
| `status` | enum | yes | `active` or `ended` |
| `expires_at` | date-time | when active | The live map hides after this time. |
| `ended_at` | date-time | no | When it was officially cancelled or closed. |
| `reason`, `issuer` | text | no | For example "Electricity supply disruption", "NADMA". Translatable. |
| `channel.cbs_message_id` | int | no | 3GPP Message Identifier, readable only from Android or an SDR. |
| `channel.ios_setting` | text | no | The iOS toggle that controls it. Translatable. |
| `related[]` | array | no | `update_of`, `cancels`, `announces` or `test_for`, plus an id. |
| `reports[]` | array | no | One per device sighting: time, device, carrier, header as displayed, coarse location, screenshot path. These give the map pins. |
| `sources[]` | array | no | `device`, `official`, `news` or `social`, plus a URL. |
| `notes` | text | no | Free notes, one per line. Translatable. |

**Translatable** fields (`reason`, `issuer`, `notes`, `channel.ios_setting`, `area.description`, `area.districts[]`, and each report's `device` and `location.label`) take a plain string, shown in every language, or an object such as `{"en": "Electricity supply disruption", "ms": "Gangguan bekalan elektrik"}`, with English required. Message text never does: it has its own `parts`. See `docs/I18N.md`.

The schema applies two conditional rules. An `active` alert must have `expires_at`, and scope `states` needs at least one state. Report coordinates are rounded to 2 decimals (about 1 km) before commit, so the repo doesn't publish anyone's exact location.

**`area.confidence`** says how sure the area is: `stated` (named in the message), `official` (from an official source or a linked alert), `observed` (from where it was received) or `unconfirmed` (a guess).

**From the cell broadcast log** (added 2 Dec, all optional):

- `channel.serial_number` is the 16-bit serial. It splits into `geographical_scope` (2 bits: `cell_immediate`, `plmn` for network-wide, `location_area`, `cell_normal`), `message_code` (10 bits) and `update_number` (4 bits). The same serial with a higher update number means an edited re-send of the same alert, so it stays one alert. A new message code means a new alert.
- `message.parts[]` lists one entry per broadcast that carried the alert: `cbs_message_id`, `language`, `verbatim`, `received_at`. Some alerts arrive as an English broadcast plus a Malay copy on the matching additional-language channel (channel + 13, e.g. 4380 → 4393), with the same serial. The detail page shows each part under an EN / BM tab. The tab opened first follows the site language: BM for Malay visitors when the alert has a Malay part, EN otherwise (Chinese included), and an alert with one part shows that part.
- `time_precision: "second"` is for times taken from the log.

So far the message codes are 148 (26 Nov test), 153 (28 Nov) and 154 (29 Nov), all network-wide. The numbering looks sequential, so codes 149–152 were probably other broadcasts this phone didn't receive, such as the Sabah alerts. A gap in the codes is a hint to look for a missed alert.

## Seed data

Five alerts are known as of 2 Dec 2026, and all five are in `alerts.json` and pass the schema.

| Issued (MYT) | Tier | Area | Verbatim message | Status |
| --- | --- | --- | --- | --- |
| 1 Dec 2026, 14:00 | Informational – All clear alert | East coast of Sabah, all affected districts | MySiren. MAKLUMAN PENTING. Sabah Electricity mengesahkan bekalan elektrik di daerah yang terjejas di pantai timur Sabah telah pulih sepenuhnya. Perkhidmatan telekomunikasi dijangka stabil secara berperingkat. Jika gangguan berterusan, hubungi penyedia perkhidmatan anda.\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_MySiren. IMPORTANT NOTICE. Sabah Electricity confirms that power supply in all affected districts on the east coast of Sabah has been fully restored. Telecommunications services are expected to gradually stabilise. If disruptions persist, contact your service provider. | Ended |
| 29 Nov 2026, 10:10 | National Alert | Nationwide | MySiren UJIAN. Ini adalah Ujian Sistem Amaran MySiren di seluruh negara pada 29 November 2026. Sila abaikan mesej ini kerana tiada tindakan diperlukan\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ MySiren TEST. This is MySiren?s National Alert Test, conducted on 29 November 2026. Please ignore this message as no action is required. | Ended |
| 28 Nov 2026, 16:47 | Test Alert | Not stated | UJIAN TEKNIKAL MYSIREN ? Ini merupakan ujian sistem amaran. Ujian amaran di seluruh negara pada 29 November 2026, jam 10.10 pagi, kekal seperti yang dijadualkan. Anda menerima mesej ini kerana telah mengaktifkan tetapan Test Alerts. \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_MYSIREN TECHNICAL TEST ? This is a system Test Alert. The National Alert on 29 November 2026 at 10.10 am remains as scheduled. You have received this message because you have enabled Test Alerts. | Ended |
| 26 Nov 2026, 18:35:36 | Test Alert | Nationwide (reported) | This is a test simulation to verify the MySiren system in a specific area. Please ignore this message. No action is required. Malay copy on channel 4393: Ini adalah ujian simulasi sistem MySiren di kawasan tertentu. Sila abaikan mesej ini. Tiada tindakan perlu diambil. | Ended |
| 26 Nov 2026, 14:44 | Severe alert | Sabah: Tawau, Semporna, Lahad Datu, Kota Kinabatangan, Kunak, Beluran, Telupid | Following a power disruption caused by an incident affecting the power transmission system in East Coast Sabah, the public in Tawau, Semporna, Lahad Datu, Kota Kinabatangan, Kunak, Beluran and Telupid is advised to prioritise personal safety and follow instructions issued by local authorities. The power disruption may also affect telecommunication services in some areas, including phone calls, messaging and internet access. As prolonged power outages may limit the ability to recharge communication devices, the public is advised to conserve mobile phone usage and prioritise it for essential communications and emergencies only. Please follow official channels for the latest updates. Alert message from MCMC, 26 Nov 2026. | Ended 1 Dec, 14:00 |

- **26 Nov Severe alert:** received on a dual-SIM Android phone (U Mobile and Digi), and on a Malay-language phone as "Isyarat kecemasan: Teruk". The `telecommunic-ation` breaks in the screenshot are line wrapping, so they're not in the stored text. The Malay phone showed **OK (1/2)**, which suggests a second message, possibly a Malay version, was queued.
- **1 Dec all clear:** the text names no districts, so its area is taken from the 26 Nov alert it ends. The 19-underscore separator is copied from the screenshot.
- **28 Nov test:** `verified from Android alert history, with a 21-underscore separator after "Test Alerts. " and real "?" characters.` A Xiaomi phone showed it as "Test alert" with OK (1/2).
- **26 Nov test:** received on two iPhones and one Chinese-language Android phone. A Xiaomi phone showed it as "Test alert" at 18:37, the earliest sighting, so it arrived at or before 18:37. The message says "a specific area", but it was reported received nationwide, so the area is stored as nationwide with \`confidence: observed\`.
- Every text is `verified: false` until it has been checked character by character on a device.

* **29 Nov National Alert:** the same text arrived as "National alert" on one Android phone, "National Alert" on an iPhone (10:11) and "Presidential alert" on another Android phone. One tier, three headers, all recorded in `reports[]`. Verified from Android alert history: a 33-underscore separator, then a space before "MySiren TEST".

## Repo layout and update workflow

The site is plain HTML, CSS and vanilla JS. It loads Leaflet from a CDN and fetches `alerts.json` at page load, so no build tool is needed.

```
mysiren-info/
├─ index.html            # banner + live map, timeline, detail view
├─ app.js                # fetch, filter, render, hash routing
├─ style.css
├─ data/alerts.json      # the only file edited per alert
├─ schema/alerts.schema.json
├─ assets/my-states.geojson   # 16 state boundaries; assets/guide/ios-27.png is the iOS 27 icon
├─ evidence/             # redacted screenshots
└─ .github/workflows/validate.yml
```

**Adding an alert:**

1. Screenshot the alert on every phone that got it. Note the time and rough location.
2. Add an entry to the top of `alerts[]`. While it is live, use `status: "active"` and an `expires_at`.
3. Crop the screenshot before committing it to `evidence/`: remove the wallpaper, notifications and anything personal.
4. Run `git push`. The GitHub Action validates the file against the schema and fails the push check if anything is invalid. Cloudflare Pages redeploys in about a minute.
5. When the alert is cancelled or over, set `status: "ended"` and `ended_at`, then push again.

**Caching:** fetch `alerts.json?v=<timestamp>` with `cache: "no-store"`. The \`\_headers\` file sets \`Cache-Control: no-cache\` on \`/data/\*\`, so Cloudflare never serves an old copy to the live map. The page re-fetches every 60 seconds while the live banner is showing.

## Prior art

I found no tracker of MySiren cell broadcast alerts, official or unofficial, as of 28 Nov 2026. Where similar sites exist abroad, they are mostly run by the government that issues the alerts. Malaysia's system is so new that none of its alerts have been logged yet.

| Site | Country | Who runs it | Covers cell broadcast? | What to borrow |
| --- | --- | --- | --- | --- |
| [EMA map](https://getready.govt.nz/prepared/ema/ema-map) | New Zealand | Government (NEMA) | Yes: current alerts on a map with full text, up to 15 min delay | Live map plus verbatim text, the closest match to this spec |
| [IPAWS archive](https://catalog.data.gov/dataset/ipaws-archived-alerts) | United States | Government (FEMA) | Yes: CAP source of WEA alerts since 2012 | Published 24 h late so archive copies aren't mistaken for live alerts |
| National Disaster Safety Portal (10wontips.blogspot.com describes its alert archive) | South Korea | Government | Yes: archive of emergency alert texts | Timeline with the sending office named |
| [Central Alert Repository](https://apps.apple.com/us/app/central-alert-repository/id6741344515) | United States | Hobbyist society | No: broadcast EAS, not phone alerts | Searchable archive run by volunteers |
| BanjirInfo / public-infobanjir | Malaysia | Government | No: web-hosted flood data | Out of scope, as you said |

Two things carry over. First, the NZ map shows that full text plus a map is the right core. Second, the US archive's delay is a reason to show a clear "ENDED" label on old alerts, so no one mistakes them for live ones.

## Open questions

- [ ] Sabah alerts (26 Nov, 1 Dec): no access to their exact text, so they stay `verified: false`. The two tests and the National Alert were verified on 2 Dec from Android alert history.
- [ ] Test the Submit page's MySiren command (tested before the 7 Dec `sed`: Xiaomi in Windows PowerShell, Sony on macOS; Samsung not yet; the `sed` version needs one real-phone run), and log channel numbers from the next alert (see "Capturing channel numbers").
- [ ] Help screenshots from iPhone, Xiaomi and Samsung. Other brands use the Other Android demo until someone submits screenshots.
- [x] Malay and Chinese screenshots from Nicholas's iPhone: the Guide's iPhone shows in Malay and Chinese.
- [x] Malay and Chinese screenshots from Nicholas's Samsung, Xiaomi and REDMAGIC: those Guide phones show in Malay and Chinese (`docs/I18N.md`, "The drawn phones").
- [x] Other Android in Malay and Chinese, from AOSP's own translations (no screenshots); the alert preview's Android phone follows it.
- [x] Malay and Chinese catalogues: approved by Nicholas in December 2026 (`docs/I18N.md`, "Translation conventions").
- [x] Malay and Chinese Tally forms: built, wired and reviewed by Nicholas (Dec 2026) (`docs/I18N.md`, "Tally forms").
- [x] Decided (7 Dec 2026): a phone-side `sed` in the MySiren command that removes the cell location before the output is copied. The script must stay free of double quotes (PowerShell 5.1), and the command would need testing again on a phone.
- [x] Custom domain `mysiren.mokumoki.dev` connected to the Pages project `mysiren-info` (live 7 Dec 2026).
- [ ] Reopened: the 26 Nov Sabah alert's "OK (1/2)". The 26 Nov test showed MySiren sends a Malay copy on the additional-language channel with the same serial, so the Sabah Severe alert most likely had one too, on 4386–4391. It may not be online, but anyone who was in the 7 districts may still have it in their phone's alert history. Ask for it through Submit evidence.

**Closed:** Malay TTS voice (not needed). Channel numbers for the 3 tests (from adb). Data licence (CC BY 4.0). Tally retention (30 days). Tally hidden fields alert\_id and page\_url on forms A and B (checked 4 Dec; the IDs are in `site.config.json`). Abacus namespace (`mysiren.mokumoki.dev`).
