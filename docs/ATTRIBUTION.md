# Third-party screenshots: attribution

How to credit and notify people whose screenshots are used as evidence, and how to name and add their files.

## Message to send

Send this after their screenshot is on the site. Replace:

- `<SITE_LINK>`: the alert's page, e.g. `https://mysiren.mokumoki.dev/#/alert/2026-11-26-sabah-power`
- `<POST_LINK>`: the link to their own post with the image

### English

> Hi! I run MySiren Info (https://mysiren.mokumoki.dev), an unofficial log of MySiren emergency alerts received in Malaysia.
>
> I've used your screenshot from <POST_LINK> as evidence that this alert was broadcast: <SITE_LINK>
>
> It's cropped to show only the alert, and you're credited as the source. If you'd like it credited differently, or removed, just let me know and I'll do it right away.
>
> Thank you for sharing it!

### Bahasa Melayu

> Hai! Saya mengendalikan MySiren Info (https://mysiren.mokumoki.dev), sebuah rekod tidak rasmi bagi amaran kecemasan MySiren yang diterima di Malaysia.
>
> Saya telah menggunakan tangkapan skrin anda daripada <POST_LINK> sebagai bukti bahawa amaran ini telah disiarkan: <SITE_LINK>
>
> Gambar itu telah dipotong supaya hanya menunjukkan amaran tersebut, dan anda dikreditkan sebagai sumbernya. Jika anda mahu kredit ditulis dengan cara lain, atau mahu gambar itu dibuang, beritahu saya dan saya akan melakukannya dengan segera.
>
> Terima kasih kerana berkongsi!

### 中文

> 你好！我是 MySiren Info（https://mysiren.mokumoki.dev）的负责人，这是一个非官方网站，记录马来西亚收到的 MySiren 紧急警报。
>
> 我使用了你在 <POST_LINK> 分享的截图，作为这则警报确实已发送的证据：<SITE_LINK>
>
> 截图已裁剪，只显示警报内容，并注明你为来源。如果你希望更改署名方式，或希望删除这张截图，请告诉我，我会立即处理。
>
> 谢谢你的分享！

## File names

```
<alert-id>-<who>-<device>[-<lang>][-<n>].<ext>
```

| Part | Values |
| --- | --- |
| `alert-id` | The id in `data/alerts.json`, e.g. `2026-11-26-sabah-power` |
| `who` | `c01`, `c02`… for each third-party contributor. Left out for the owner's own phones. |
| `device` | `iphone`, `xiaomi`, `samsung`, … or `android` when the brand is unknown |
| `lang` | `en` or `ms`, only when the alert came as separate English and Malay messages |
| `n` | `2`, `3`… only when one person sent several images of the same thing |
| `ext` | `.png` for originals in `evidence/raw/`, `.jpg` for crops in `evidence/` |

- Lowercase and hyphens only. Never put a username in a file name: names in `evidence/` are public.
- A contributor keeps the same number across all alerts.
- The number-to-person mapping lives only in `evidence/raw/CONSENT.md`, which is gitignored.

## Sources line format

Every entry in an alert's `sources` uses one of these titles:

| Format | Use for | Example |
| --- | --- | --- |
| `<evidence type> by <user>` or `<evidence type> by anonymous` | Submissions through the site's forms | `Screenshot by anonymous` |
| `<evidence type> by <user> on <platform>` | Screenshots found on social media | `Screenshot by u/AoiSekai01 on Reddit` |
| `<evidence type> by MokuMoki (site owner)` | The site owner's own phones and logs | `Broadcast dump (adb) by MokuMoki (site owner)` |

`<evidence type>` is only `Screenshot`, `Screenshots` or `Broadcast dump (adb)`, with no extra detail. Social media sources link to the post in `url`.

## Pipeline for each screenshot

1. **Original:** save it as `evidence/raw/<name>.png`.
2. **Tracker:** add a row to `evidence/raw/CONSENT.md` with the contributor number, username, platform, post link, the date found and the date notified, and the status.
3. **Crop:** crop to the alert only, removing other notifications, names, wallpaper and anything personal. Save as `evidence/<name>.jpg`.
4. **Data:** in `data/alerts.json`, add a report with `evidence: "evidence/<name>.jpg"`, the device, carrier, header as displayed and time if shown. Add the credit to the alert's `sources` in the format above, e.g. "Screenshot by u/user on Reddit", with the post link as `url`.
5. **Evidence README:** add the file to the table in `evidence/README.md` with its credit.
6. **Check and publish:** run `python3 scripts/validate.py`, then commit and push.
7. **Notify:** send the message above, then update the status in `CONSENT.md`.

## If someone asks for removal

1. Delete `evidence/<name>.jpg` and the original in `evidence/raw/`.
2. Set that report's `evidence` to `null`, and remove their entry from `sources` and `evidence/README.md`.
3. Validate, commit and push.
4. The image is still in git history. Rewrite the history to remove it fully, then force-push.
5. Mark it "removed" in `CONSENT.md` and reply to confirm.
