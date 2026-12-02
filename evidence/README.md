# Evidence

`alerts.json` → `reports[].evidence` points at files in this folder. `scripts/validate.py` fails while any are missing.

- `raw/` holds the original, uncropped screenshots. It's gitignored and must never be committed.
- For each file in `raw/`, save a cropped copy here with the **same file name**. The copy should show only the alert dialog or banner: no wallpaper, notifications, other apps' content or status-bar icons beyond the time and network. Strip EXIF metadata. Keep files under 300 KB (WebP is fine, but then update the path in `alerts.json`).

| File | What it shows | Source |
| --- | --- | --- |
| 2026-11-26-test-xiaomi.jpg | Xiaomi "Test Alert" dialog, 26 Nov test | Nicholas |
| 2026-11-28-test-xiaomi.jpg | Xiaomi "Test Alert" dialog, 28 Nov test | Nicholas |
| 2026-11-28-test-iphone.jpg | iPhone (Maxis) Notification Center, "Test Alert", 16:46 | Nicholas |
| 2026-11-29-national-xiaomi.jpg | Xiaomi "National Alert" dialog | Nicholas |
| 2026-11-29-national-iphone.jpg | iPhone (Maxis) Notification Center, "National Alert" | Nicholas |
| 2026-12-02-android-dumpsys.txt | adb dumpsys of the cell broadcast service (Xiaomi, Android 16) | Nicholas |

Only screenshots from Nicholas's own phones are published. Earlier sightings from other people's phones stay in `reports[]` with `evidence: null`.

If a screenshot from someone else is ever added, get their OK before publishing it under CC BY 4.0.
