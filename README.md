<<<<<<< HEAD
# playwright-basic-framework
=======
# Quick Start

## 0. Set the target URL

Edit `config.json` and update the value of the website you want to test:

```json
{
  "url": "https://your-website.com"
}
```

---

## 1. Install dependencies

```bash
yarn
```

## 2. Capture visual baselines

*First run only — creates initial visual snapshots. Check results in the `output` folder.*

```bash
yarn baseline
```

## 3. Run the monitor/agent

*Executes uptime, functional, visual, Lighthouse, and accessibility checks. Results are stored in the `output` folder.*

```bash
npm run monitor
```

---

# What It Checks

* **Uptime / TTFB** — simple HTTP probe validating status code and first byte time.
* **Functional** — Playwright interactions (click/type/wait). Extend with your flows.
* **Visual Regression** — full-page diffs using `pixelmatch`.
* **Lighthouse** — performance, SEO, best practices, accessibility.
* **Accessibility** — WCAG A/AA checks via `axe-core`.
* **AI-ish Drift Detection** — z-score anomaly detection on recent TTFB history.

---

# Extending

* Add login helpers, multi-step user flows, or API-contract checks.
* Push metrics to Datadog / Prometheus (e.g., write `pageRes` to time-series).
* Add **AJV schema validation** for JSON API responses.
* Create multiple configs for locales/devices/environments.

---

# Tips

* Keep baselines stable: fixed viewport, stable network, mock ads/overlays.
* Use `auth.cookie` for preview/staging authenticated checks.
* For multi-locale/device testing, run the same suite with separate configs.

---

# CI/CD

Enable GitHub Actions using `.github/workflows/monitor.yml`.

Configure Slack alerts using either:

* GitHub Secret: **`SLACK_WEBHOOK_URL`**
* Env var: `SLACK_WEBHOOK_URL`
* Or: `config.json → alerts.slackWebhookUrl`

---

If you want, I can also generate a **sample `config.json`**, **folder structure**, or **badges** section for GitHub.
>>>>>>> 9233a76 (Initial commit)
