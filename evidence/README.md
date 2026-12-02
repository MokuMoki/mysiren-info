# Evidence

`alerts.json` → `reports[].evidence` points at files in this folder. `scripts/validate.py` fails while any are missing.

- `raw/` holds the original, uncropped screenshots. It's gitignored and must never be committed.
- For each file in `raw/`, save a cropped copy here with the **same file name**. The copy should show only the alert dialog or banner: no wallpaper, notifications, other apps' content or status-bar icons beyond the time and network. Strip EXIF metadata. Keep files under 300 KB (WebP is fine, but then update the path in `alerts.json`).

| File | What it shows | Source |
| --- | --- | --- |
| 2026-11-26-sabah-power-en.png | Severe alert, English UI, U Mobile/Digi dual SIM, 14:44 | Confirm owner |
| 2026-11-26-sabah-power-ms.png | Same alert, Malay UI ("Isyarat kecemasan: Teruk"), OK (1/2) | Confirm owner |
| 2026-11-26-test.jpg | Three phones (Android + 2 iPhones), 26 Nov test, 18:40 | Nicholas |
| 2026-11-26-test-xiaomi.png | Xiaomi "Test alert", 18:37 | Nicholas |
| 2026-11-28-test.jpg | iPhone (Maxis) lock-screen banner, 16:47 | Nicholas |
| 2026-11-28-test-xiaomi.png | Xiaomi "Test alert", OK (1/2), 17:14 | Nicholas |
| 2026-11-29-national-android-a.png | Android "National alert", 10:10 | Confirm owner |
| 2026-11-29-national-iphone.png | iPhone "National Alert", 10:11 | Confirm owner |
| 2026-11-29-national-android-b.png | Android "Presidential alert", 10:10 | Confirm owner |
| 2026-12-01-sabah-all-clear-en.png | "Informational – All clear alert", Digi, 14:00 | Confirm owner |
| 2026-12-01-sabah-all-clear-ms.png | "Informasi - Amaran Tamat" | Confirm owner |
| 2026-12-02-android-dumpsys.txt | adb dumpsys of the cell broadcast service (Xiaomi, Android 16) | Nicholas |

Files marked "Confirm owner": if someone else took the screenshot, get their OK before publishing it under CC BY 4.0.
