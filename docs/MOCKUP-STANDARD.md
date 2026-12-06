# Phone mockups: capture and quality standard

This is the standard for every new brand or OS version in the Guide. Part A covers the screenshots to capture. Part B covers how closely to draw them. The iPhone (iOS 27), Samsung (One UI 9) and Xiaomi (HyperOS 3) mockups meet it, so compare a new mockup with those. For the code (trees, steps, page builders), see `docs/GUIDE-MOCKUPS.md`.

**The bar:** a visitor who owns the phone should recognise every screen at a glance. Each screen must:

- match the real one in layout, wording and colour, in both light and dark;
- show the visitor's own time, battery and weather;
- move the way the phone moves;
- show nothing about the person who supplied the screenshots.

---

## Part A. Capturing screenshots

### A1. Set the phone up first

- **Language:** the language of the set being captured. For English, pick English (UK) if the phone offers it, since that is the default English in Malaysia; if it only has English (US), say so. For Malay pick Bahasa Melayu, and for Chinese 简体中文 (the phone may call it 中文（简体） or similar). A brand is translated on the Guide only once a set exists in that language (`phones` in `js/i18n.js`), so the Phone form asks each visitor to use their own language: English, Bahasa Melayu or 华语.
- **Display:** default font size, display size and theme. Turn off icon packs, custom fonts and third-party launchers. Use gesture navigation unless the brand ships with buttons by default.
- **Theme:** take the main set in **light mode**, then repeat the key screens in **dark mode** (see A3, set F).
- **Network:** a Malaysian SIM on a Malaysian network. The alerts screen can depend on the SIM's country.
- **Clean up:** clear notifications, so the status bar has no extra icons. Personal data can stay, since it is never drawn, but it is easier to review without it.

### A2. How to take them

- Use the phone's own screenshot button. Save PNG at full resolution, uncropped, unedited and unscaled. Note the width in pixels, for example 900 or 1080.
- Take portrait screenshots only.
- **Every page on a path gets two screenshots:** one at the top, with the large title, and one scrolled, with the small title bar. The change between them is part of the mockup.
- **Long lists:** scroll one screen at a time, overlapping by about a third, until the end.
- **Dialogs, menus and toasts** on the path get their own screenshot, for example a "Restart now?" confirmation.
- **Screen recordings help with motion.** A short recording shows how a page opens, a title collapses or a progress bar fills. Take one wherever something animates, especially the update flow.
- **If the phone can't screenshot a screen** (boot screens, some update screens), take a photo of it as straight-on as you can.

### A3. What to capture

| Set | Screens | Used for |
| --- | --- | --- |
| **A. Home** | The home screen, with the date or weather widget if the phone ships with one. Also the app drawer, if Settings isn't on the home screen. | Home, the Settings icon, the widget layout |
| **B. Settings** | The whole Settings list, from the top (large title and search) to the end, plus one screenshot scrolled so the small title shows. | Row order, grouping, icons, the title collapse |
| **C. Version** | Every screen from Settings to the one that shows the Android or OS version, plus any page under it (for example "Android version" on stock Android). | Check version |
| **D. Update** | Every screen from Settings to the update button. Then, ideally, every state of a real update: **update available**, **downloading** (early and mid), **installing**, **the restart button or prompt**, **the restart or boot screen**, and **the screen after the restart** (no update offered). Also capture the "you're up to date" screen when there is no update. | Update |
| **E. Alerts** | Every screen from Settings to the emergency alert switches, each at the top and scrolled. Include the full switch list with the defaults untouched, the section headers, the alert history entry and the preferences below the switches. | Check alerts |
| **F. Dark mode** | Repeat in dark mode: Home, Settings top, the version screen, the update screen and the alerts screen at the top. | The dark theme |
| **G. Search** | Search Settings for "emergency alerts" and capture the results. | The "Don't see …?" help tip |

**Updates are rare, so plan ahead.** When the phone next offers an update, capture every screen *before* tapping anything. Then record the screen through the download and installation. Until a real capture exists, any update state that is drawn has to be marked as unconfirmed (see B1).

### A4. Notes to send with the screenshots

- The phone model, OS name and version, Android version, build number and security patch date. Example: "Xiaomi 15 Ultra, HyperOS 3.0.305.0, Android 16, patch 2026-10-01".
- The carrier, the region and the date the screenshots were taken.
- The language setting (English UK or US, Bahasa Melayu, or Chinese).
- Anything that moved or animated and isn't obvious from a still screenshot. Example: "the wordmark shrinks to the corner when the download starts".
- Labels that differ from stock Android or iOS. Example: "Test alert" instead of "Test Alert".
- Whether set G found the alerts screen.

### A5. Files

Name them `<brand>-<os>-<set>-<n>-<light|dark>.png`, for example `xiaomi-hyperos3-E-2-light.png`. Keep them in `evidence/raw/`, which is gitignored, or in the scratchpad. **Never commit them:** they show personal apps, accounts and networks.

---

## Part B. Drawing the mockup

### B1. Sources, in order of trust

1. The supplied screenshots and recordings.
2. The vendor's own help pages and manuals.
3. Platform sources: the AOSP Settings and CellBroadcastReceiver code, and Google's or Apple's help pages, in en-GB.
4. Carrier manuals.
5. Unofficial guides and videos.

Anything drawn from sources 2 to 5 instead of a screenshot must be marked in three places:

- a code comment above the page builder;
- the brand's paragraph in `docs/GUIDE-MOCKUPS.md`;
- the report to the owner, which should also ask for a real capture.

Xiaomi's "Installing N%" and "Restart now" are an example: they come only from one SoftBank carrier manual and unofficial guides.

### B2. Geometry

The screen is **280 px wide** (the phone is 300 px with a 10 px frame). Measure everything from the screenshots and multiply by **280 ÷ the screenshot's width**. For example, a 900 px screenshot gives 0.311. Write the factor in the comment that opens the skin's CSS section.

Measure and match:

- the large title's size and top position;
- the search field's height and radius;
- the side margins and the gaps between cards;
- the card radius;
- row heights for one-line and two-line rows;
- icon size and radius;
- where labels start;
- the size and position of the switches;
- the back arrow and menu (⋮) positions;
- the height of the scrolled title bar.

**Readability floor:** row labels at least 12 px, secondary text at least 9.5 px, even where the exact scale gives less. Keep the ratios between text sizes.

These are the values the existing mockups use:

| Element | iPhone (iOS 27) | Samsung (One UI 9) | Xiaomi (HyperOS 3) | REDMAGIC (REDMAGIC OS 11) | Other Android (Material 3) |
| --- | --- | --- | --- | --- | --- |
| Scale | iOS points × 0.71 | screenshot px × 0.35 (286 px screen) | screenshot px × 0.311 | screenshot px × 0.309 | by eye, from Material 3 specs (no screenshots) |
| Large title | 24 px bold, left | 22 px bold, navy, centred in a 205 px header (Settings) | 22 px medium, left | none: 15 px bold title fixed in the bar | 25 px regular, left |
| Scrolled title | 12.5 px semibold, centred, fading bar | short pages: 14 px semibold navy in the bar, beside the arrow | 13.5 px medium, centred, solid bar | the same fixed bar, after the chevron | 15 px regular, after the back button, solid bar |
| Back | round button | thin navy chevron | plain arrow | thin chevron | arrow in a round tile |
| Groups | inset group, radius 15, dividers | card per group, radius 17, 14 px apart, inset dividers | one card per group, radius 15, 9 px apart, no dividers | card per group, radius 12, 9 px apart, no dividers | separate tiles 2 px apart, ends radius 18 |
| Row height | 32 px | 38 px | 40 px | 42 px | 46 px |
| Settings icon | 21 px, radius 6, coloured | 20 px coloured circle | 20 px, radius 6.5, coloured | 18 px two-tone glyph, no tile | 30 px tonal circle |
| Switch | 38 × 22, green | 38 × 24, blue with a tick; off: outlined with a cross | Material (alerts page only) | Material (alerts page only) | Material, 36 × 20 |
| Battery | filled, number inside | filled, number inside | outlined, % beside it | outlined, % beside it | filled, number inside |

### B3. Colour and theme

- Sample the colours from the screenshots into CSS variables for the skin: `--x-*` for Xiaomi, `--a-*` for Material. Write them as **one set for light and one for dark**: `.gm--<skin> { … }` and `:root[data-theme="dark"] .gm--<skin> { … }`.
- **Every mockup follows the site's theme.** If set F is missing, take the dark colours from the vendor's dark mode elsewhere or from the platform (Material 3 dark tokens). Say this in the code comment.
- Screens drawn from Google's alert module (Wireless emergency alerts) use the Material `--a-*` colours, even inside another vendor's skin. That's how they look on the phone.
- Home wallpapers are plain gradients in the vendor's mood, with a darker variant for dark mode. Never copy the owner's wallpaper.

### B4. Type

- Use a font stack with the vendor's font first: SF Pro, MiSans, One UI Sans, then Roboto, then the system UI font.
- Match the weights from the screenshots. HyperOS large titles are medium, Material titles are regular, iOS titles are bold.
- Copy labels **word for word**, keeping capitalisation and punctuation. Use "&" where the phone does, a non-breaking hyphen in "Wi‑Fi" and curly apostrophes. iOS uses UK spelling. Android labels follow the screenshot, even US spelling ("Personalization").

### B5. Every skin draws these screens

1. **Status bar:**
   - the live time (12 or 24 hour, from the visitor's device);
   - full signal and Wi-Fi;
   - the battery in the vendor's style, with the visitor's real level where the browser shares it.
2. **Home:**
   - the vendor's date or weather widget, showing the live date (in the vendor's date format) and live weather;
   - a generic search bar;
   - one row of apps including Settings;
   - the dock;
   - the gesture bar.
3. **Settings:** the large title, the search field and the full grouped list as captured. Rows far from the path may be trimmed, but keep at least three rows above and below each target.
4. **The version path**, ending on the version row. Build numbers and patch dates from the screenshots may stay, since they aren't personal.
5. **The update flow, in every state the vendor has:**
   - offered;
   - downloading, with a percentage that counts up;
   - installing;
   - the restart button;
   - the restart screen, on black;
   - after the restart, up to date.

   Leave out a state only when the vendor has none, and record the source. For example, Samsung installs during the restart, and its help pages say the download starts by itself once an update is found, so it has no offered or in-app installing screen. Use the vendor's own layout, for example Apple's card with its icon, or HyperOS's blue card with the shrinking wordmark. Invent the new version number and size, and record that they're invented.
6. **The alerts path:**
   - the main switch;
   - section headers;
   - every alert type with its subtitle;
   - the history entry;
   - the preferences below.

   Every type is on except Test Alert.
7. **The restart screen:** the vendor's name as **text** on black (for example "Xiaomi HyperOS", or "ANDROID" on stock Android). The only logo artwork allowed is the Apple logo, which the owner approved.

### B6. Motion

Use the player's transitions; don't invent new ones.

- **Zoom:** an app opens from its own icon.
- **Push:** moving between pages.
- **Fade:** into and out of the restart screen.
- **Scroll:** eased; the scrolled title bar turns solid and the large title fades as it goes under.
- **Progress:** realistic pacing, about 4 s to download and 2 s to install. Set the step's `ms` to cover its own animation.
- **State changes on the same screen** (download done → Restart now) use `setState`, not a new page. Back and jumps land on a clean end state.
- Under reduced motion, every step shows its end state at once.

### B7. Privacy

Follow `docs/GUIDE-MOCKUPS.md` §2 in full. In short, never draw:

- names, accounts, numbers, Wi-Fi or Bluetooth names, contacts or counts;
- third-party app icons or logos (draw generic tiles), the owner's wallpaper, or real device names or storage.

If you're unsure, leave it out.

### B8. Highlights and captions

- **`data-k` goes on a tight element**, never on a full-bleed banner or a padded block. Wrap the target in its own element if you need to, as `.gm-xmark` does for the HyperOS banner. The red box must frame exactly the thing to tap or read.
- After each step's scroll, the target must sit fully inside the screen, clear of the status bar, the scrolled title bar and the gesture bar.
- Captions are one or two short sentences that use the exact labels: "Tap About phone, at the top."
- The three tabs are the same for every brand: Check version, Update, Check alerts.
- The end blocks are worded the same for every brand: "You're set." with the same note, and "Your phone is up to date. Now check …".
- The Check alerts end has a "Don't see …?" help list. It includes the search tip and a link to the version check.

---

## Part C. Acceptance

A mockup is ready when all of these hold:

- [ ] **Side by side:** every scene matches its screenshot in layout, wording and colour, in light **and** dark.
- [ ] **Both themes:** you've switched the site theme on every page of all three demos.
- [ ] **Played through:** each demo runs unpaused from start to end with the browser pane visible. A hidden pane slows the page's timers, and the red box then lags a step behind.
- [ ] **Next, Back and jumps:** Next during the download lands on the ready state, and Back lands on a clean start. The end options jump to the right step.
- [ ] **Red box:** for each step it matches its target's position and size, within the 3 px padding.
- [ ] **Mobile:** at 375 px wide, nothing overflows.
- [ ] **Reduced motion:** every step shows its end state.
- [ ] **Clean console**, and `python3 scripts/validate.py` and `node --input-type=module --check < js/guide-mockup.js` pass.
- [ ] **Brand paragraph:** `docs/GUIDE-MOCKUPS.md` has one for the brand, recording:
  - the device, OS and date of the screenshots;
  - the paths;
  - what was invented;
  - what came from a source other than a screenshot;
  - what was left out for privacy.
