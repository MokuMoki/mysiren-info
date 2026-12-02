# Prompt to paste into Claude Code (first session)

Open this folder in Claude Code on Desktop, then paste:

---

Build the MySiren Info site in this repo. Read CLAUDE.md first, then docs/SPEC.md in full, and look at docs/wireframes.png and docs/reference-healthchecks.png.

Work in this order, and commit after each step with `python3 scripts/validate.py` passing:

1. **Evidence:** for each image in evidence/raw/, make a cropped copy in evidence/ with the same name, showing only the alert dialog or banner. Strip metadata and keep each under 300 KB. Show me the crops before committing.
2. **Map data:** download the geoBoundaries ADM1 GeoJSON for Malaysia, simplify it to under 500 KB, and save it as assets/my-states.geojson with `shapeISO` (MY-01…MY-16) as the state key. Add the attribution to the footer.
3. **Skeleton:** index.html, style.css, app.js with hash routing, nav bar (LIVE · HISTORY · HELP · SUBMIT · ABOUT), footer, and loading site.config.json + data/alerts.json.
4. **History page and alert detail page,** including EN / BM tabs from message.parts.
5. **Live page** with the always-on map and active-alert logic. Add a temporary test alert locally to check the active state, then remove it.
6. **Submit page:** both Tally embeds, the OS-tabbed adb guide with the exact commands from CLAUDE.md, and the "Check my output" box ported from scripts/parse_cblog.py. Test it with tests/fixtures/.
7. **Help page:** brand detection plus a picker. Use placeholder images until real screenshots arrive.
8. **About page** with the FAQ from the spec.
9. **Me too** (Abacus) and **Preview alert:** warning dialog first, siren, English TTS.
10. Check _headers against every external host the page uses, then run a local preview (`npx wrangler pages dev .` or any static server) and click through every page on a phone-sized viewport.

Ask me before adding any dependency, changing the data schema, or changing any alert text.

---

## Deploy (one time, by hand)

1. Push this repo to GitHub as `mysiren-info`.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → choose the repo. Framework preset: None. Build command: (empty). Output directory: `/`.
3. In the project → Custom domains → add `mysiren.mokumoki.dev`. If mokumoki.dev's DNS is on Cloudflare, the record is created for you. Otherwise add the CNAME `mysiren` → `mysiren-info.pages.dev` at your DNS provider. Do the dashboard step first.
4. In both Tally forms, add hidden fields `alert_id` and `page_url`.
