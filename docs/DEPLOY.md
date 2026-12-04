# Deploying MySiren Info

The site is plain files with no build step. GitHub Actions checks every push to `main` and, only if the checks pass, uploads the site to Cloudflare Pages (Direct Upload). It also writes `version.json`, so the footer can show:

> Updated 2 Dec 2026, 11:30 · Version 0.9.0 · site abc1234 · data 9f8e7d6

- **Version** is the UI version, `version` in `site.config.json`. Bump it by hand for a release that changes the site, and tag the commit `v<version>` (the footer links to that GitHub release).
- **site** is the commit that was deployed.
- **data** is the last commit that changed `data/alerts.json`.

Both commits are links to GitHub. Locally there is no `version.json` (it is gitignored), so only the version shows.

## Workflows

| File | When | What |
| --- | --- | --- |
| `.github/workflows/deploy.yml` | push to `main`, or run by hand | `validate.py`, `check_js.py`, the parser test, then stage, write `version.json`, deploy |
| `.github/workflows/validate.yml` | pull requests, pushes to other branches | the same three checks, no deploy |

The staged copy (`_site/`) holds only committed files, without `.github/`, `docs/`, `scripts/`, `tests/`, `CLAUDE.md` and `README.md`. `evidence/raw/` is never committed, and the workflow fails if it somehow appears.

## One-time setup

1. **GitHub:** create `MokuMoki/mysiren-info`, add it as the `origin` remote and push the `main` branch.
2. **Cloudflare Pages project:** create `mysiren-info` as a **Direct Upload** project (Workers & Pages → Create → Pages → Upload assets; upload any folder once, the workflow replaces it). Don't connect it to Git: a Git-connected project would deploy on its own, without the checks or `version.json`. An existing Git-connected project can't be switched; delete and recreate it.
3. **Custom domain:** in the project, add `mysiren.mokumoki.dev`.
4. **API token:** Cloudflare dashboard → My Profile → API Tokens → Create token → "Edit Cloudflare Workers" template, or a custom token with **Account › Cloudflare Pages › Edit** only.
5. **GitHub secrets** (repo → Settings → Secrets and variables → Actions):
   - `CLOUDFLARE_API_TOKEN`: the token from step 4.
   - `CLOUDFLARE_ACCOUNT_ID`: from the Cloudflare dashboard's account home (right-hand side).
6. Push to `main`, or run **Deploy** from the Actions tab. The first run takes about a minute.

## Adding an alert by hand

Edit `data/alerts.json` (in an editor, or GitHub's web editor on a phone), then commit to `main`. The checks run and the site updates about a minute later. If a check fails, nothing is deployed and the Actions tab says why; the live site stays as it was.

## Local checks before pushing

```
python3 scripts/validate.py
python3 scripts/check_js.py
```

`check_js.py` needs Node.js.

## Planned: Tally submissions to draft pull requests

Not built yet. A small Cloudflare Worker would receive Tally's webhook and open a draft pull request with a pre-filled alert entry (or a new report on an existing alert), and upload the original screenshot to the private R2 bucket so its 29-day deletion starts at once. Nicholas reviews, crops and merges; the merge deploys. Needs a GitHub token and the Tally webhook secret, stored only in Cloudflare.
