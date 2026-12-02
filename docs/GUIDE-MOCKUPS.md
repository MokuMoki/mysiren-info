# Guide mockups: how to build one for a phone brand

The Guide page (`#/guide?brand=<key>`) can show an interactive phone instead of static screenshots. The user moves through it one step at a time. Each step plays a short animation on a drawn phone (tap, scroll, open a page, flip a switch) with a caption under it. Use this document every time a new brand or OS version gets a mockup.

The first finished example is the iPhone (iOS 27.2) in `js/guide-mockup.js` and `css/guide-mockup.css`.

## 1. What the owner supplies

Send portrait screenshots from one phone with the system language set to English. Light mode is preferred.

| Set | Screens | Used for |
| --- | --- | --- |
| **A. Home** | The home screen. Also the app drawer or App Library, if Settings isn't on the home screen. | The first step: find and tap Settings |
| **B. Settings, top to bottom** | The whole Settings list, scrolled a screen at a time with some overlap, until the end. | The scrolling list and its row order |
| **C. System update path** | Every screen from Settings to the "check for updates" button, plus the "About phone" or "Software version" screen showing the OS version. | The "Update your phone" step |
| **D. Emergency alerts path** | Every screen from Settings to the Wireless emergency alerts switches. Scroll it fully, and add one screenshot with every switch on. | The main walkthrough |

Name the files `<brand>-<set>-<n>` (for example `xiaomi-D-3.png`). Keep them out of the repo: put them in `evidence/raw/` or the scratchpad, since they contain personal apps and data.

Note with them:

- the phone model, OS and version, e.g. "Xiaomi 14T, HyperOS 3, Android 16";
- the carrier;
- the exact label of each switch, especially ones that differ from other brands (e.g. "Extreme threats", "Presidential alerts", "Test alerts");
- whether the Settings search can find "emergency alerts". This can become a tip in the caption.

## 2. Privacy rules (always)

The mockup is a drawing, never the screenshot itself. Before drawing anything, remove whatever is personal or specific to the owner's phone:

- **Apps:** draw only apps that ship with the phone (Settings, Phone, Messages, Camera, Gallery, Clock, Calendar, Weather, the store, the browser). Replace third-party apps (banking, chat, games, work) with a generic system app, or a plain coloured tile with a neutral letter.
- **Names and accounts:** no owner name, Apple ID or Mi or Samsung account, email, phone number or avatar. The account row at the top of Settings becomes a grey circle with the words "Your name" and "Account".
- **Device details:** no device name, IMEI, serial number, Wi-Fi network name, Bluetooth device names or SIM labels. Show "Wi-Fi: On" or "Connected", not the network.
- **Wallpaper and widgets:** use a plain gradient wallpaper. Widgets show neutral content (a clock at 9:41, a "Sunny 31°" weather widget), never real calendar events, photos, locations or reminders.
- **Status bar:** fixed at 9:41, full signal, Wi-Fi and battery. No carrier name, no notification icons.
- **Badges and banners:** no notification counts, no "Software update available" badge unless it is part of the step, and no "Finish setting up" prompts.
- **Brand marks:** draw generic icons (simple SVG glyphs) in the system's style. Don't copy the vendor's icon artwork, logos or wallpapers. Row labels and menu names are copied word for word, because users need to match them.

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

## 4. The decision tree

The Guide page first asks **Apple or Android**; Android then asks **which manufacturer**. Each brand's guide is a tree of three demos:

```
[Apple only] Which iPhone?  → iPhone 11 series and later / iPhone SE (2020) and later → next
                            → Older devices → "can't receive MySiren alerts" + Start over
Do you know your OS version?
  ├─ No, show me how to check → Demo 1: Check version ─┬─ "27.2 or newer" → Demo 3
  │                                                     └─ "Older / update offered" → Demo 2 (starts at its Software Update step)
  ├─ Yes, minimum or newer → Demo 3: Emergency alerts
  └─ Yes, older            → Demo 2: Update (full path) → "Next: check Emergency Alerts" → Demo 3
Demo 3 ends with "You're set" + link to History. Every screen has Start over.
```

- **Demo 1, check version:** Home → Settings → path to the screen that shows the version → highlight the version.
- **Demo 2, update:** the same path → the update screen with an update offered → tap Update → progress. Ends with a note for phones that are too old to get the update.
- **Demo 3, alerts:** Home → Settings → alert settings → scroll to the switches → turn on whatever is off by default.
- Draw switches in their **factory defaults**, then animate only the ones the user must change. iOS: AMBER, Emergency and Exercise are on by default; Test is off.
- Captions: one or two short sentences, with the exact menu labels.

## 5. Code layout

Everything lives in `js/guide-mockup.js` and `css/guide-mockup.css`. These are loaded lazily by `js/pages/guide.js` only for brands in `MOCKUP_BRANDS`.

To add a brand:

1. In `js/guide-mockup.js`, add the brand's tree next to `IPHONE` (`model`, `start`, `demos.check/update/alerts`, each step `{ page, scroll?, tap?, mark?, action?, say }`), its page builders in `PAGES`, and register it in `TREES`. (The notes below describe the older scene API: follow the iPhone code instead.)
1. In `js/guide-mockup.js`, add a scene list for the brand. Each scene is a function `sceneN(ctx)` that returns `{ el, play }`:
   - `el` is the scene's DOM, built with `h()`. No `innerHTML`; static SVG glyphs go through the existing `glyph()` helper.
   - `play()` runs the animation. It uses `ctx.later(fn, ms)` for timing, so timers are cleared when the user moves on, and `scrollTo(el, y, ms)` for scrolling.
   - Mark the tappable target with class `gm-target` (pulsing ring), with an `onclick` that calls `ctx.next()`.
   - Reuse `row()`, `card()`, `toggle()`, `statusBar()` and `appTile()`. Add brand variants (e.g. `row` styles for One UI rounded groups) as classes such as `gm--samsung`, not as new copies.
2. Add the brand's `CAPTIONS` and step count next to its scenes, and register the brand in `phoneWalkthrough(brand)`.
3. Brand styles go in `css/guide-mockup.css`, scoped under `.gm--<brand>`. Use real colours where they help recognition: the HyperOS blue, the One UI blue, the iOS switch green.
4. In `js/pages/guide.js`, add the key to `MOCKUP_BRANDS`.
5. Respect `prefers-reduced-motion`: skip the scrolls and fades and jump to the end state. The existing CSS and `scrollTo()` handle this when you use them.
6. Accessibility: the phone is `aria-hidden`, and the caption (`aria-live`) plus the Back and Next buttons carry the meaning. Every caption must make sense without seeing the phone.

## 6. Checklist before showing it

- [ ] Nothing personal from section 2 is drawn (check each scene at full size).
- [ ] Menu labels match the screenshots word for word.
- [ ] Each step lands on the right row; the target isn't hidden under the top bar or search field.
- [ ] Next, Back, tapping the target, and "Start again" all work; switching brands mid-walkthrough stops the timers.
- [ ] Reduced motion shows the final state of each step.
- [ ] Mobile width (375 px) and desktop both fit.
- [ ] `node --input-type=module --check < js/guide-mockup.js` passes, and the console is clean.
- [ ] `python3 scripts/validate.py` passes.
- [ ] The OS version in the guide text matches the screenshots (set C).
