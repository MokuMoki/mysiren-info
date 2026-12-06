# Guide mockups: how to build one for a phone brand

The Guide page (`#/guide?brand=<key>`) shows every phone as an interactive drawing; screenshots are never shown on the page. The user moves through it one step at a time. Each step plays a short animation on a drawn phone (tap, scroll, open a page, flip a switch), and the step list beside it (below it on mobile) highlights the current step's caption. Use this document every time a new brand or OS version gets a mockup.

Five phones are finished: iPhone (iOS 27.2), Samsung (One UI 9), Xiaomi / Redmi / POCO (HyperOS 3), REDMAGIC (REDMAGIC OS 11) and Other Android (stock Android 16). All live in `js/guide-mockup.js` and `css/guide-mockup.css`; the iPhone and Xiaomi are the quality reference.

## 1. What the owner supplies

See **`docs/MOCKUP-STANDARD.md`**: how to set the phone up, which screenshots to take (sets A to G, light and dark), the notes to send with them and how to name the files. It also sets the quality bar every mockup must meet, with the iPhone and Xiaomi mockups as the reference. Keep the screenshots out of the repo, in `evidence/raw/` or the scratchpad.

## 2. Privacy rules (always)

The mockup is a drawing, never the screenshot itself. Before drawing anything, remove whatever is personal or specific to the owner's phone:

- **Apps:** draw only apps that ship with the phone (Settings, Phone, Messages, Camera, Gallery, Clock, Calendar, Weather, the store, the browser). Replace third-party apps (banking, chat, games, work) with a generic system app, or a plain coloured tile with a neutral letter.
- **Names and accounts:** no owner name, Apple ID or Mi or Samsung account, email, phone number or avatar. The account row at the top of Settings becomes a grey circle with the words "Your name" and the vendor's account label ("Account", "Samsung account").
- **Device details:** no device name, IMEI, serial number, Wi-Fi network name, Bluetooth device names or SIM labels. Show "Wi-Fi: On" or "Connected", not the network.
- **Wallpaper and widgets:** use a plain gradient wallpaper (the iPhone home screen uses a dark one). Widgets show neutral content, never real calendar events, photos, locations or reminders. Every mockup shows live details, and only ones from the visitor's own browser: see "Live details" below.
- **Status bar:** full signal and Wi-Fi. No real carrier name (the iPhone SE shows the word "Carrier") and no notification icons. Wordmarks such as "Xiaomi HyperOS" are set as text in the system font, never copied as logo artwork.
- **Badges and banners:** no notification counts, no "Software update available" badge unless it is part of the step, and no "Finish setting up" prompts.
- **Brand marks:** draw generic icons (simple SVG glyphs) in the system's style. Don't copy the vendor's icon artwork, logos or wallpapers. The two exceptions, at the owner's request, are the iOS 27 icon on the iPhone update card (`assets/guide/ios-27.png`) and the Apple logo on the iPhone restart screen, because users need to recognise those screens. Row labels and menu names are copied word for word, because users need to match them. iOS labels use English (UK), the default English locale in Malaysia: "Mobile Service", "Control Centre", "Prioritise", "Summarise". Product names such as Game Center keep Apple's spelling.

If you're unsure about something, leave it out. The walkthrough only needs the rows near the path the user takes.

## 3. What to draw

**Keep close to real:**

- the order and wording of Settings rows near the path, including about three rows above and below each target, so the user recognises the area while scrolling;
- section headers, e.g. "GOVERNMENT ALERTS";
- the switches and their default positions;
- the page title behaviour (iOS large title collapsing into the top bar; HyperOS and One UI large headers);
- where the back arrow and search field sit.

**Simplify:**

- Rows far from the path become a few generic rows, or are cut. The scroll distance is shorter than real life, and that's fine.
- No pixel-perfect fonts. Use the system UI font at the phone's proportions.
- The phone frame is generic (rounded rectangle, notch or island, or a punch-hole for Android), not a specific model.

**Live details (every mockup):** one shared 1 s ticker (`startLive(root)` in `js/guide-mockup.js`) paints every `[data-live]` element: the status-bar clock, the Calendar icon and widget (weekday and date), the Android At a Glance date (`glance`), the HyperOS home-screen date (`xdate`, "Thursday, Dec 3"), and the battery (`bat`, plus `batpct` for Android's percentage; HyperOS shows the percentage beside an outlined icon, `v.pct`). The Clock icon's hands rotate to the current time and keep turning with a CSS animation (static under reduced motion). The battery uses `navigator.getBattery()` where the browser has it (Chromium); elsewhere it shows a full icon with no number. The weather widget asks `/cdn-cgi/trace` for the Cloudflare data centre (`colo`), maps a Malaysian one to its city (`MY_COLOS`), and falls back to Kuala Lumpur; then it fetches Open-Meteo (keyless, listed in the `_headers` CSP and credited on the About page). Browser geolocation is never used. If anything fails, the widget keeps its neutral fallback text.

**iPhone SE differences:** the `se` frame changes more than the body. Its status bar has signal, "Carrier" and Wi-Fi on the left, the time in the middle and the battery with the percentage outside the icon on the right. The dock is a full-width square glass strip. Settings has the Home-button rows (Touch ID & Passcode, no Action Button). Notifications has the SE's own Display As picture and only the Suggestion Notifications row. In the dark theme its pages are near-black (#0c0c0d, groups #1c1c1e) instead of pure OLED black.

## 4. The decision tree

The questions are asked **on the phone mockup itself**, as iOS-style list screens. The answers so far are listed beside the phone ("Your phone"), and tapping one goes back to that question. A detected brand prefills the answers, marked "(guessed)".

```
Which phone do you have?   → Apple (iPhone) / Android (Samsung, Xiaomi and others)
[Apple]   Which iPhone?    → iPhone 11 series or later / iPhone SE (2020) or later → OS question
                           → iPhone XS or older → "This iPhone can't receive MySiren alerts" + Start over
[Android] Which brand?     → Samsung, Xiaomi / Redmi / POCO, REDMAGIC, Other Android → OS question
Do you know your {OS} version?   (sub: "MySiren alerts need {min} or later.")
  ├─ Yes, {min} or later   (Show me how to check alerts)   → Demo: Check alerts
  ├─ Yes, older than {min} (Show me how to update)         → Demo: Update
  └─ No, I'm not sure      (Show me how to check)          → Demo: Check version ─┬─ "{min} or newer" → Check alerts
                                                                                  └─ "Older / update offered" → Update (from its update step)
Update ends with "Next: check Emergency Alerts" → Check alerts.
Check alerts ends with "Keep these alerts on…" + "View past alerts" (History), shown only after the last step has played. The demo then stops; it does not replay.
```

The phone's body changes with the answers (`data-frame` on `.gm-phone`, set by `frameFor(path)` in `js/pages/guide.js`), and the browser morphs one shape into the next:

| Answers so far | Frame |
| --- | --- |
| None yet, or iPhone XS or older | `none`: a plain rectangle with slightly rounded corners, no clock, camera or home bar |
| Apple, or iPhone 11 series or later | `iphone`: Dynamic Island |
| iPhone SE (2020) or later | `se`: thick top and bottom bezels, earpiece, Home button, no island |
| Android, or Other Android | `android`: generic, centred punch-hole camera |
| A brand | `samsung`, `xiaomi`, `redmagic`: that brand's shape, camera cut-out (none on REDMAGIC, which has an under-display camera) and rail colour |

The demo keeps the frame the questions ended on.

The three demos are also tabs above the phone, in setup order (Check version · Update · Check alerts), and "Change phone" starts the questions again. The URL becomes `#/guide?brand=<key>` once a demo opens, and that link skips straight to the OS question.

- **Check version:** Home → Settings → path to the screen that shows the version → box the version.
- **Update:** the same path → the update screen with an update offered → tap Update → progress. Ends with a note for phones that are too old to get the update. On the iPhone this follows Apple's flow: the card with the iOS 27 icon (`assets/guide/ios-27.png`), Update Now and Update Tonight → a progress bar under the version with "About N minutes remaining" counting down, then Preparing and Verifying → a black restart screen with the Apple logo and its own bar → "Software Update Complete" → Continue.
- **Check alerts:** Home → Settings → alert settings → scroll to the switches → check each required switch is on.
- **Every alert type is drawn on, except Test Alert** (the default on iPhone and Android). The goal is for the visitor to check they are still on, not to switch them on: the red box walks down them one at a time, then frames them all, with a caption like "Check that … are on. They are on by default; turn on any that is off." No finger taps. Use `check`, not `flip`, for new brands.
- **Test Alert is always optional**: it stays off and gets a dashed "Optional" tag.
- The highlight is always a **red box** (`.g-box`) around the target row or icon, never a glow on the element. A finger dot shows each tap and each switch press.
- Captions: one or two short sentences, with the exact menu labels.

## 5. Code layout

The phone lives in `js/guide-mockup.js` and `css/guide-mockup.css`. The questions, step list, controls and overlays (red box, finger dot, Optional tag) live in `js/pages/guide.js` and `css/guide.css`. Every brand in `BRANDS` must have a demo: a key in `TREES` in `js/guide-mockup.js` and in `CHAPTERS` in `js/pages/guide.js`. A phone with no demo of its own goes to Other Android (`FOLDED`).

`createPhone(brand, demoKey, { frame })` returns `{ el, screen, start(key, at), go(n, animate), advance(), stop(), destroy(), i, demo }`, or `null` if the brand has no tree. `frame` sets `data-frame` (and the iPhone SE variant of each page). `destroy()` stops the demo and the live ticker; call it when the view goes away. The page drives the phone; it never advances by itself.

Page builders take `(v, step)`: `v` (`{ se, pct }`) lets one tree serve both iPhone frames. Screens change with a push, a zoom (from Home, growing out of the tapped icon) or a fade (into and out of the restart screen). A step with `state` on the same page as the step before calls that page's `setState(state)` instead of rebuilding it (both Android update screens use `'ready'` for "Restart now"). On Android pages the large title fades as the page scrolls under the small one.

**Other Android (`AOSP` tree, skin `aosp`, frame `android`).** Stock Android 16 in Material 3 (the baseline blue tokens as `--a-*` variables on `.gm--aosp`, light and dark). It stands for every Android phone that has no mockup of its own, so the Guide shows "Shown on stock Android. Your phone maker may name or place these menus differently. Huawei phones need EMUI 16 or later." (`DEMO_NOTE` in `js/pages/guide.js`). Old links to the removed brands (`?brand=pixel`, `oppo`, `realme`, `vivo`, `honor`, `huawei`) fold into it (`FOLDED`).
- Menu paths follow AOSP Settings (`top_level_settings_v2.xml`, `my_device_info.xml`, `firmware_version.xml`, `system_dashboard_fragment.xml`, `emergency_settings.xml`) and Google's Android Help (en-GB): Settings → About phone → Android version; Settings → System → Software updates → System update; Settings → Safety & emergency → Wireless emergency alerts.
- The system update screen is a generic design: AOSP leaves it to each phone maker. Its boot screen shows the word "ANDROID", not a logo.
- The alerts screen is `weaContent()`, shared with Xiaomi: both run Google's Wireless emergency alerts module, and it is drawn from the supplied Malaysian Xiaomi screens (Allow alerts, the alert types, Emergency alert history, then Vibration, Alert reminder: Never, Always alert at full volume). AOSP has no Malaysia (`mcc502`) override in its source, so check it against a real Malaysian stock-Android phone when one is available.
- App icons on Home are plain themed (monochrome) shapes, no third-party artwork.

**Xiaomi / Redmi / POCO (`XIAOMI` tree, skin `xiaomi`, frame `xiaomi`).** HyperOS 3, drawn from screenshots of a Xiaomi phone (HyperOS 3, Android 16, Malaysia, December 2026) and of the HyperOS 1 update screen. `--x-*` variables on `.gm--xiaomi` hold the HyperOS colours for light and dark; the alerts page uses the same `--a-*` Material colours as stock Android.
- Paths: Settings → About phone → Android version; About phone → tap the Xiaomi HyperOS banner → "An update is available" → Download update; Settings → Safety & emergency → Wireless emergency alerts.
- Update flow: the blue card and Download update are from the screenshots; on download the wordmark shrinks into the card's corner and the button fills ("Downloading N%"). "Installing N%" and "Restart now" are not from a screenshot. The only source found is one Japanese carrier manual (SoftBank: download and install, then restart now) plus unofficial guides; the English labels and the in-button "Installing N%" are unconfirmed. Replace them with a real capture. The restart shows "Xiaomi HyperOS" as text on black; afterwards the banner shows the new version's notes, with no update offered.
- Not drawn: the account name, Wi-Fi name, contact count, storage and model (a made-up "Xiaomi phone" and 98.4GB/256GB), the Google services row, and the Google search logo. Folder and app icons are generic.
- **Chinese** (`locales/zh/mockup.js`), from a Xiaomi 15 Ultra in Chinese (HyperOS 3.0.305.0, Android 16, December 2026), light mode: the home date ("12月6日星期日"), Settings, About phone, the up-to-date notes (system note, 注意事项 and its first two items, 进入社区讨论), Safety & emergency and the alerts page, word for word, keeping the phone's 您. The Safety rows are sorted by name, so 地震警报 comes before 灾害警报 (`xSafety`, as on REDMAGIC). Not from a Chinese screenshot, best guesses: the update-available screen (发现新版本, 应用更新, 了解更新内容, 下载更新), the download, install and restart words, the 工具 folder (the phone's folder is named Google) and 添加联系人 (the phone counts the owner's contacts). The phone's "正在检查更新..." moment before the notes is not drawn, as in English.
- **Malay** (`locales/ms/mockup.js`), from the same phone in Malay, light mode: the home date ("Ahad, 6 Dis"), Settings, About phone, the "Memeriksa..." page with its "Xiaomi Community" button (left in English), Safety & emergency and the alerts page, word for word. The phone mixes languages on the status words: "Hidup" under Emergency SOS and "Mati" for Bluetooth, but "On" and "Off" (English) on the other rows, so those two have their own keys (`ui.xiaomi.sos_on`, `ui.xiaomi.bluetooth_off`). Amaran gempa bumi comes before Makluman Krisis, as in Chinese. Not from a Malay screenshot, best guesses: the update-available screen and its download, install and restart words, the notes after updating (Sistem, Perhatian and its two items), the Alatan folder and Tambah kenalan.

**Samsung (`SAMSUNG` tree, skin `samsung`, frame `samsung`).** One UI 9.0, drawn from screenshots of a Galaxy Z Flip (One UI 9.0, Android 17, Malaysia, December 2026), in English (light mode), and Malay and Chinese (dark mode). The Flip's screen is taller than most, so sizes are the 818 px-wide screenshots × 0.35 (the 286 px Samsung screen) and each layout keeps its top and bottom anchors instead of the Flip's height. `--s-*` variables on `.gm--samsung` hold the One UI colours; the alerts page uses `--a-*` in Samsung's colours (`weaContent({ samsung: true })`: the Allow alerts subtitle, rows in cards, One UI switches, and Speak alert message).
- Paths: Settings → Software update (shows "One UI 9.0") → ⋮ → Software information (a sheet: Android version); Settings → Software update → Check for updates; Settings → Safety and emergency → Wireless emergency alerts.
- Update flow: Downloading update... (bar, time left, %, Pause) and Update ready to install (Caution notes, Schedule install, Install now) are from the screenshots, and so is "Your software is up to date." afterwards. No update-offered screen is drawn: Samsung's help pages say the download starts by itself once an update is found ("you may need to tap Download now on some devices"), and the caption says so. The boot screen is not from a screenshot: "Samsung Galaxy" as text on black.
- Dark mode is from the Malay and Chinese screenshots: Settings, Safety and emergency, Software update with its ⋮ menu and Software information sheet, and the alerts page, which in dark is grey (#2a2a2c) with lighter cards (#46454a), a blue Allow alerts card, and pale-blue switches with a navy thumb. Not from a screenshot in dark: the download and install screens, the home screen and the press colours.
- Malay (`locales/ms/mockup.js`): Settings is "Aturan" (on the home screen too); the alerts page's own title, "Makluman kecemasan wayarles" (`ui.samsung.wea_page_title`), differs from its row on Safety and emergency, "Amaran kecemasan wayarles"; Accessibility is "Pencapaian"; "Samsung account" stays in English. The alerts page words match REDMAGIC's Malay, so they share `ui.wea.*`. Not from a Malay screenshot (`// *` in the catalogue): the home-screen date, Contacts ("Kenalan"; the supplied screen is the app drawer, which has no Contacts), and the download, install and Caution screens.
- Chinese (`locales/zh/mockup.js`): verbatim, with Samsung's 您 ("您的软件已为最新。"); the narration keeps the site's 你. The alerts page title and its Safety and emergency row are both "无线紧急警报"; Crisis Alerts is "灾害警报" and Galaxy AI "盖乐世 AI". The alerts page words match REDMAGIC's Chinese. The home date is "12月6日 周日": `sDate` passes the short month in Chinese, whose long form is "十二月". Not from a Chinese screenshot (`// *`): the home date order, Contacts ("联系人"), and the download, install and Caution screens.
- Not drawn: the account name and photo, the wallpaper, third-party apps (Facebook, Messenger, YouTube, Chrome) and the Google logo (search bar and the Google services row), the Flip-only Cover screen row, Developer options, the model-specific build numbers ("Version: F741B…") and the model in the support link. The One UI 9 artwork on the update screen is drawn as plain colour shapes, not the "9".

**REDMAGIC (`REDMAGIC` tree, skin `redmagic`, frame `redmagic`).** REDMAGIC OS 11, drawn from screenshots of a REDMAGIC 11 Pro (REDMAGICOS11.5.9_GB, Android 16, Malaysia, December 2026), supplied in **English, Malay and Chinese, in dark mode**, plus a light Settings page and a light alerts page. Sizes are the 905 px-wide screenshots × 0.309. `--r-*` variables on `.gm--redmagic` hold the REDMAGIC OS colours; the alerts page uses `--a-*` Material colours, sampled from the supplied screens in both themes. In light mode only the alerts page has its own palette (blue-grey, Material); every other Settings page shares the light grey one. The glyphs' second tone is a pale tint in light mode and a deep shade in dark mode (`--r-*d`). Settings icons are two-tone glyphs with no tile, as REDMAGIC draws them. The frame has no camera hole: the phone has an under-display camera.
- Paths: Settings → About phone (last row) → the top card shows "Android version 16"; Settings → System and update → System update; Settings → Safety & emergency (SOS 和急救信息) → Wireless emergency alerts. Settings and the other pages keep their title in a fixed bar (Settings also keeps the search field there); the cards scroll under it.
- From the screenshots: the English, Malay and Chinese labels (`locales/<code>/mockup.js`, so the phone is in the visitor's language), the home screen (English, Malay and Chinese), the Settings rows and icons, System and update, About phone, System update while checking ("Checking for updates...", "Menyemak kemas kini ...", "正在检查更新"; the page opens in this state) and when up to date ("Your software is up to date."), Safety & emergency, and the alerts page (Google's module, `weaContent()`, as on Xiaomi), the dark colours, and the light colours of Settings and the alerts page. The Malay phone keeps the English it leaves untranslated ("Countries and Regions", "Liquid cooling circulation"). The phone seems to sort some rows by name, so their order follows the language: the light strip comes before the cooling fan in Malay only (`rSettings`), and Crisis Alerts before Earthquake alerts in English only (`rSos`).
- **Not from a screenshot, unconfirmed:** in light mode, the About phone hero, the chips, the switch track and press colours, and the alerts page's top bar (`--a-bar`); the update offered ("New version available · 1.2 GB", Download now), the download and install progress in the button, "Restart to finish the update" and Restart now; the boot screen ("REDMAGIC" as text on black); the "Tools" folder (工具, Alatan), which stands in for the Google folder; the Malay home-screen date (the Malay screenshot's widget still showed a Chinese date, so the order is a guess); and Add contacts / Tambah kenalan / 添加联系人 (the screens show the owner's contact count). The new version (REDMAGICOS11.6.0_GB) and its size are invented.
- Not drawn: the wallpaper (the owner's), the Google folder, search logo and Google services row, the Chrome and Google Messages icons (generic browser and bubble instead), the Wi-Fi name, the contact count, the home widget's real place (the visitor's own city instead), the device name and storage (a made-up "REDMAGIC phone", 12 GB + 8 GB and 98.4 GB/256 GB), the model code, processor, screen and battery specs, and the IMEIs. The "11" and REDMAGIC logo artwork is not copied: "REDMAGIC" is set as text in a pink-to-violet gradient.
- **Easter egg: Sampai!** The home screen has an extra icon, "Sampai!" ("Arrived!"), a made-up one-tap flying game with original art (the genre's mechanic only; no real game's name, characters, art or look): the player is an alert's signal, sent from a cell mast across a night city, flying between tower blocks and storm clouds, and every gap passed is one more phone reached ("+1" and a small phone). Tapping the icon (any demo, any language, whenever Home is shown) pauses autoplay and opens it in the phone: a white splash, the title with "Tap to start", "Tap to fly", then the game; when the signal is lost a panel shows the phones reached, the best this visit (never stored) and Retry or Exit. Exit goes back to Home, and autoplay resumes if it was playing; Next, Back, a step or a tab closes it at once. Sound effects are short Web Audio blips (start, flap, point, hit, signal lost), made only after the player's own tap and nothing like the alert tone; the speaker button mutes them for the visit. Built by `gameScreen()`, `gEmblem()` and `gamePlay()` (a canvas) and opened by `openGame()` in `createPhone`; its words are `ui.redmagic.game_*`. It is drawn portrait.

To add a brand:

1. In `js/guide-mockup.js`, add the brand's tree next to `IPHONE`, `SAMSUNG`, `XIAOMI` and `AOSP`: `skin`, `pages` (page builders, built with `h()`, no `innerHTML`), and `demos.check / update / alerts`. Each demo has `title`, `steps` and `end`.
   - A step is `{ page, scroll?, tap?, mark?, action?, flip?, check?, optional?, ms?, say }`. `ms` adds the step's own animation time to how long autoplay waits on it (the iPhone `download` and `restart` actions). `tap` and `mark` name a `data-k` on the page; `action: 'switches'` with `check: [...]` walks the red box down switches that are already on (draw them on). `flip: [...]` still exists and turns switches on one by one (draw them off), but no demo uses it: alerts are on by default. `optional` names the switch that gets the "Optional" tag.
   - Words go in `locales/en/mockup.js`, never in the code (see `docs/I18N.md`): screen labels as `ui.<skin>.*`, and titles, captions and end text as `demo.<skin>.*`, read with `t()`. `demos` is a getter (`get demos() { return {…}; }`) so its `t()` calls run after the catalogue has loaded. Switches get an ID apart from their label (`gov('amber', label, on)`, `r('severe', label, sub)`), and `check`, `optional` and `scroll` name those IDs, so a translated label can't break a demo. Dates on the home screens take their names from `Intl` (`dname(d, opt, skin)`) and their order from a `ui.date.<skin>` template. The `t()` in this file is the mockup's own: it shows a phone in the visitor's language only when that phone is in the locale's `phones` list, else in English (see "The drawn phones" in `docs/I18N.md`). Name keys by their phone (`ui.<skin>.*`, `demo.<skin>.*`); a key several phones share passes the phone as the third argument, `t(key, params, skin)`.
   - `end` is `{ q, note?, link?, options: [{ label, go, at? }], help? }`. `help` is `{ q, items }`: a troubleshooting list under the end, headed by an orange question-mark circle. Each item is text, or `[text, { label, go }]`, where `go` opens that demo. The iPhone's Check alerts demo uses it for "Don't see Government Alerts?".
   - Register the tree in `TREES`.
2. Brand styles go in `css/guide-mockup.css`, scoped under `.gm--<skin>`. The phone's body (corners, bezels, camera, rail colour) is a frame: add `.gm-phone[data-frame="<brand>"]` rules in the Frames section, and the key to `ANDROID_FRAMES` in `js/pages/guide.js`. Use real colours where they help recognition: the HyperOS blue, the One UI blue, the iOS switch green.
3. In `js/pages/guide.js`, add the brand to `BRANDS`, its name as `guide.brand.<key>` in `locales/en/guide.js` (and in each other language that has its own name for it, such as 三星 in `locales/zh/guide.js`), `CHAPTERS` (tab labels: `guide.tab.*`) and, if its model codes are known, `MODEL_RULES`; and to `osName` / `osMin` if its OS minimum differs. Remove it from `FOLDED`.
4. Respect `prefers-reduced-motion`: autoplay is off and the finger dot is hidden. The existing CSS handles the rest.
5. Accessibility: the phone is `aria-hidden` during demos, and the caption (a screen-reader-only `aria-live` line), step list and Back / Next buttons carry the meaning. Every caption must make sense without seeing the phone. The question screens are real buttons and are keyboard-reachable.

## 6. Checklist before showing it

- [ ] Nothing personal from section 2 is drawn (check each page, light and dark, at full size).
- [ ] Menu labels match the screenshots word for word.
- [ ] Each step lands on the right row, and the red box frames it; the target isn't hidden under the top bar or search field.
- [ ] Next, Back, tapping the target, the tabs and "Change phone" all work; changing phone mid-demo stops the timers.
- [ ] Reduced motion shows the final state of each step.
- [ ] Mobile width (375 px) and desktop both fit.
- [ ] `node --input-type=module --check < js/guide-mockup.js` passes, and the console is clean.
- [ ] `python3 scripts/validate.py` passes.
- [ ] The OS version in the guide text matches the screenshots (set C).
- [ ] Every new word is a key in `locales/en/mockup.js`, and `python3 scripts/check_locales.py` passes.
- [ ] The acceptance list in `docs/MOCKUP-STANDARD.md` Part C is met.
