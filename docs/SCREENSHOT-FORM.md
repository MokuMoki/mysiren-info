# Phone screenshot form (Tally form C): draft

The screenshots people send here are used to build the Guide mockups (`docs/GUIDE-MOCKUPS.md`). They are deleted once the mockup is done. iPhone is not included, because Nicholas already has the iPhone models and iOS versions needed.

`[BLUR-EXAMPLE-n]` marks where Nicholas's blur example images go.

---

## 1. Screens needed

Light mode, English, default display and font size. Take every screenshot on the phone itself with the normal screenshot keys. Use a **scrolling screenshot** (often called "Scroll" or "Capture more") for any page that scrolls, or take several screenshots with some overlap.

| # | Screen | Required? | What it must show |
| --- | --- | --- | --- |
| S1 | Home screen | Required | A home page with the Settings icon on it. Use a spare page and the default wallpaper. |
| S2 | App drawer | Required | The app drawer with the Settings icon showing. If your phone has no app drawer, skip this. |
| S3 | Settings main page | Required | The whole page from top to bottom. |
| S4 | Settings search | Required | Results for "emergency", then for "wireless emergency alerts". |
| S5 | About phone | Required | The page you open to see your Android version. |
| S6 | Android / OS version page | Required | Every subpage you tap through until the Android version and your skin version (One UI, HyperOS and so on) show. One screenshot per subpage. |
| S7 | Software update page | Required | The page where you check for updates, after pressing "Check for updates". |
| S8 | Software update page, other state | Optional | If you see it: "Update available", downloading, or "Up to date". |
| S9 | Safety & emergency page | Required | The page that holds the emergency settings, from top to bottom. |
| S10 | Wireless emergency alerts page | Required | The whole page with **every** alert toggle, from top to bottom. Don't change any toggle first. |
| S11 | Alert preferences | Required if your phone has them | Sound, vibration, reminder and "Speak alert message", from top to bottom. Some phones put these in a "More" or ⋮ menu or an "Alert preferences" subpage. |
| S12 | Emergency alert history | Optional | The history page. An empty list is fine. |
| S13 | Screen recording | Optional, very helpful | One video going Home → Settings → Wireless emergency alerts, plus the Android version path, done slowly. It lets us copy the animations. |

---

## 2. Form questions (in Tally order)

### Page 1: Before you start

**Text block (intro):**

> **Help us show your phone in the MySiren guide**
>
> The MySiren Info guide shows a moving mockup of your phone's own screens, so people can follow along. To make it look like the real thing, we need screenshots of a few Settings pages.
>
> - It takes about 10 minutes.
> - **Android only.** We already have the iPhone screens.
> - Your screenshots are used only to draw the mockup. **We delete them once the mockup is done**, and we never publish them.
> - They must not show anything personal. Page 2 shows you exactly what to hide.

**Text block (before you take any screenshot):**

> **Set up your phone first**
>
> 1. Switch to **light mode** (Settings › Display).
> 2. Set the phone language to **English**.
> 3. Leave **display size** and **font size** at their default.
> 4. **Clear your notifications**, so the status bar shows no app icons.
> 5. Don't change any emergency alert toggle. We need to see how they look on your phone now.

---

### Page 2: Keep it private

**Text block:**

> **Hide these before you upload**
>
> Use your phone's built-in editor (open the screenshot › Edit › Draw or Blur) and cover these completely. A solid black box is safest.
>
> **Top of the Settings page:** your account name, email and photo (Samsung account, Xiaomi account, Google account).
> `[BLUR-EXAMPLE-1: Settings page with the account banner covered]`
>
> **About phone and Status pages:** phone number, IMEI, serial number, Wi-Fi and Bluetooth MAC address, IP address, and the device name if it contains your name.
> `[BLUR-EXAMPLE-2: About phone with phone number, IMEI and serial covered]`
>
> **Home screen:** use a spare home page with only the Settings icon on it and the default wallpaper. If you can't, cover every other app icon, widget and the wallpaper.
> `[BLUR-EXAMPLE-3: Home screen with other icons covered]`
>
> **App drawer:** cover every app icon except Settings and the phone's own apps (Phone, Messages, Camera and so on).
> `[BLUR-EXAMPLE-4: App drawer with third-party apps covered]`
>
> Leave the **status bar time, battery and signal**, and the **carrier name**, as they are. Those help us.

**Checkbox (required):**
> ☐ I have hidden everything listed above.

---

### Page 3: Your phone

| Question | Type | Required | Notes |
| --- | --- | --- | --- |
| Phone brand | Dropdown | Yes | Samsung, Xiaomi, Redmi, POCO, OPPO, realme, vivo, Honor, Huawei, Google Pixel, Motorola, Nokia, Nothing, OnePlus, Infinix, Tecno, Other |
| Phone model | Short text | Yes | Hint: "For example Galaxy A55 or Redmi Note 13. It's in Settings › About phone." |
| Android version | Dropdown | Yes | 10 or older, 11, 12, 13, 14, 15, 16, 17, I don't know |
| Skin and version | Short text | Yes | Hint: "For example One UI 8.0, HyperOS 3.0.2, ColorOS 15, Funtouch OS 15, EMUI 16. It's on the same page as the Android version." |
| Security patch date | Short text | No | Hint: "On the Android version page, for example 1 November 2026." |
| Mobile network | Dropdown | No | CelcomDigi, Maxis, U Mobile, Unifi Mobile, Yes, Tune Talk, XOX, redONE, Other, No SIM |
| Navigation style | Multiple choice | Yes | Gestures (swipe), 3 buttons, I don't know |
| Did you change display size or font size? | Multiple choice | Yes | No, they're default · Yes · I don't know |

---

### Page 4: Getting to the alerts page

| Question | Type | Required | Notes |
| --- | --- | --- | --- |
| How did you reach the Wireless emergency alerts page? | Long text | Yes | Hint: "Write each tap in order, for example Settings › Safety and emergency › Wireless emergency alerts. If you used search, say so." |
| Which name does your phone use? | Multiple choice | Yes | Wireless emergency alerts · Emergency alerts · Cell broadcast · Emergency broadcasts · Other (text) |
| Is there an alert toggle you could not switch? | Long text | No | Hint: "Some phones lock the Presidential or Extreme alerts on. Tell us which." |

---

### Page 5: Upload

One file-upload field per row in section 1. Every field accepts several files (Tally's limit is 10 MB per file).

**Text block above the uploads:**

> Upload the **original** screenshots, straight from your phone's gallery. **Don't send them through WhatsApp or Telegram first**, because those apps shrink the image and the mockup comes out blurry.
>
> Several screenshots for one page are fine. Upload them in order from top to bottom.

| Field | Label shown | Required | Hint |
| --- | --- | --- | --- |
| S1 | Home screen with the Settings icon | Yes | |
| S2 | App drawer with the Settings icon | No | "Skip if your phone has no app drawer." |
| S3 | Settings main page, top to bottom | Yes | |
| S4 | Settings search for "emergency" and "wireless emergency alerts" | Yes | |
| S5 | About phone | Yes | "Hide your phone number, IMEI and serial number." |
| S6 | Every page until the Android version shows | Yes | "One screenshot per page, in the order you tapped." |
| S7 | Software update, after pressing Check for updates | Yes | |
| S8 | Software update in another state | No | "Update available, downloading, or up to date." |
| S9 | Safety & emergency page, top to bottom | Yes | |
| S10 | Wireless emergency alerts, top to bottom, every toggle | Yes | |
| S11 | Alert preferences (sound, vibration, reminder, speak message) | No | "Upload it if your phone has this page." |
| S12 | Emergency alert history | No | |
| S13 | Screen recording link | No | URL field, not an upload. Hint: "Optional. Upload the video to Google Drive set to 'Anyone with the link', and paste the link. Make sure it shows nothing personal." |

---

### Page 6: Finish

| Question | Type | Required | Notes |
| --- | --- | --- | --- |
| Anything else we should know? | Long text | No | Hint: "For example a menu that looked different, or a page you couldn't find." |
| Name or nickname for the credits | Short text | No | Hint: "Leave blank to stay anonymous." |

**Checkbox (required):**
> ☐ This is my phone. My screenshots show nothing personal and no third-party apps. MySiren Info may use them to draw the guide mockups, and will delete them once that's done.

**Thank-you page:**

> **Thank you!**
>
> We'll use your screenshots to build the mockup for your phone, then delete them. Your phone will show up in the Guide once it's ready.

---

## 3. Hidden fields

| Field | Value |
| --- | --- |
| `page_url` | Filled by the embed, like forms A and B. |
| `ua_brand` | Optional: the brand the Guide's detection guessed, so it can be checked against the brand they choose. |
