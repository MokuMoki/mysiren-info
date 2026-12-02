# mySiren Info

An unofficial log of MySiren cell broadcast alerts in Malaysia: when each alert arrived, its exact wording, its tier, and where it reached.

**Site:** https://mysiren.mokumoki.dev
**Data:** [`data/alerts.json`](data/alerts.json) ([schema](schema/alerts.schema.json)), CC BY 4.0
**Code:** MIT

Not affiliated with MCMC or NADMA. For official information, rely on the alert on your phone and official channels.

## Contributing an alert

- **Screenshot:** https://tally.so/r/gbMMEP
- **Raw Android log (advanced):** see the Submit page, or https://tally.so/r/Kpl6Q8

## Development

Static site with no build step. Validate data before pushing:

```
pip install jsonschema
python3 scripts/validate.py
python3 scripts/parse_cblog.py tests/fixtures/mysiren-log-xiaomi-2026-12-02.txt --diff data/alerts.json
```

See `CLAUDE.md` for project rules and `docs/SPEC.md` for the full spec.
