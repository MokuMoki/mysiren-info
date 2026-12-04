# Evidence

`alerts.json` → `reports[].evidence` points at files in this folder. `scripts/validate.py` fails while any are missing.

- `raw/` holds the original, uncropped screenshots. It's gitignored and must never be committed.
- adb logs: replace every cell location with `location=[...]` before saving here (`sed -E 's/location=\[[^]]*\]/location=[...]/g'`). Some phones log the network code, area code and cell ID, which place the phone within one mast's coverage. The Submit page promises this.
- For each file in `raw/`, save a cropped copy here with the **same file name**. The copy should show only the alert dialog or banner: no wallpaper, notifications, other apps' content or status-bar icons beyond the time and network. Strip EXIF metadata. Keep files under 300 KB (WebP is fine, but then update the path in `alerts.json`).

| File | What it shows | Source |
| --- | --- | --- |
| 2026-11-26-test-xiaomi.jpg | Xiaomi "Test Alert" dialog, 26 Nov test | MokuMoki (site owner) |
| 2026-11-28-test-xiaomi.jpg | Xiaomi "Test Alert" dialog, 28 Nov test | MokuMoki (site owner) |
| 2026-11-28-test-iphone.jpg | iPhone (Maxis) Notification Center, "Test Alert", 16:46 | MokuMoki (site owner) |
| 2026-11-29-national-xiaomi.jpg | Xiaomi "National Alert" dialog | MokuMoki (site owner) |
| 2026-11-29-national-iphone.jpg | iPhone (Maxis) Notification Center, "National Alert" | MokuMoki (site owner) |
| 2026-11-26-sabah-power-c01-android-en.jpg | Android (U Mobile / Digi) "Severe alert" dialog, 26 Nov Sabah power alert | u/AoiSekai01 on Reddit (c01) |
| 2026-11-26-sabah-power-c02-iphone-en.jpg | iPhone Notification Centre, "Severe Alert", 26 Nov Sabah power alert | u/sirloindenial on Reddit (c02) |
| 2026-11-26-sabah-power-c03-android-ms.jpg | Android "Emergency alert: Severe" dialog with the Malay message, 26 Nov Sabah power alert | u/Ninjaking312 on Reddit (c03) |
| 2026-12-01-sabah-power-all-clear-c04-android.jpg | Android (Digi) "Informational – All clear alert" dialog, 1 Dec Sabah all-clear | Lai Kok Fook on Facebook (c04) |
| 2026-12-01-sabah-power-all-clear-c05-android.jpg | Android (Malay UI) "Informasi - Amaran Tamat" dialog, 1 Dec Sabah all-clear | Nurul Aina Abbas on Facebook (c05) |
| 2026-12-02-android-dumpsys.txt | adb dumpsys of the cell broadcast service (Xiaomi, Android 16) | MokuMoki (site owner) |
| 2026-12-04-c06-sony-dumpsys.txt | MYSIREN-LOG v1 from the Submit page (Sony XQ-EC72, Android 16, Maxis), cell locations redacted | NRockhouse, Tally form B, 4 Dec (c06) |

Third-party screenshots (`c01`, `c02`… in the file name) are credited in the table above and in the alert's `sources`. They are not covered by the site's CC BY 4.0 licence. See `docs/ATTRIBUTION.md` for naming, the notification message and removal steps.
