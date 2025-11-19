
import fs from 'fs-extra';
import path from 'path';
import { ensureDir, nowStamp, outDir, baselineDir, notifySlack } from './utils.js';
import { checkUptime } from './checks/uptime.js';
import { runFunctional } from './checks/functional.js';
import { visualDiff } from './checks/visual.js';
import { runLighthouse } from './checks/lighthouse.js';
import { runA11y } from './checks/accessibility.js';
import { zDrift } from './ai/driftDetect.js';

const CONFIG_PATH = process.env.CONFIG || 'config.json';
const STAMP = nowStamp();
const BASELINE_MODE = !!process.env.BASELINE;

(async () => {
    if (!fs.existsSync(CONFIG_PATH)) {
        console.error(`Missing ${CONFIG_PATH}. Copy config.example.json -> config.json and edit.`);
        process.exit(1);
    }
    const cfg = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf-8'));
    const out = outDir(STAMP);
    await ensureDir(out);
    await ensureDir(baselineDir());

    const report = { startedAt: STAMP, pages: [], summary: { errors: 0 } };

    for (const pageCfg of cfg.pages) {
        const pageRes = { name: pageCfg.name, url: pageCfg.url, checks: {}, errors: [] };

        try {
            pageRes.checks.uptime = await checkUptime(pageCfg);
        } catch (e) { pageRes.errors.push(`Uptime: ${e.message}`); }

        try {
            pageRes.checks.functional = await runFunctional(pageCfg, cfg.viewport, cfg.auth?.cookie);
        } catch (e) { pageRes.errors.push(`Functional: ${e.message}`); }

        try {
            const vis = await visualDiff(pageCfg, cfg.viewport, cfg.auth?.cookie, out, baselineDir());
            pageRes.checks.visual = vis;
            if (!BASELINE_MODE && pageCfg.thresholds?.visualDiffMaxPct != null && vis.diffPct > pageCfg.thresholds.visualDiffMaxPct) {
                pageRes.errors.push(`Visual diff ${vis.diffPct}% exceeds ${pageCfg.thresholds.visualDiffMaxPct}%`);
            }
        } catch (e) { pageRes.errors.push(`Visual: ${e.message}`); }

        try {
            const lh = await runLighthouse(pageCfg.url);
            pageRes.checks.lighthouse = lh.scores;
            if (pageCfg.thresholds?.lighthousePerfMin && lh.scores.performance < pageCfg.thresholds.lighthousePerfMin) {
                pageRes.errors.push(`Lighthouse performance ${lh.scores.performance} < ${pageCfg.thresholds.lighthousePerfMin}`);
            }
        } catch (e) { pageRes.errors.push(`Lighthouse: ${e.message}`); }

        try {
            const a11y = await runA11y(pageCfg, cfg.viewport);
            pageRes.checks.accessibility = a11y;
        } catch (e) { pageRes.errors.push(`A11y: ${e.message}`); }

        try {
            const histPath = path.join('output', 'history.json');
            const history = fs.existsSync(histPath) ? JSON.parse(await fs.readFile(histPath, 'utf-8')) : {};
            const ttfbHistory = history[pageCfg.url]?.ttfb || [];
            const ttfb = pageRes.checks.uptime?.ttfb || 0;
            const drift = zDrift(ttfb, ttfbHistory, 2.5);
            pageRes.checks.drift = { metric: 'ttfb', ...drift };
            const newHist = { ...history, [pageCfg.url]: { ttfb: [...ttfbHistory.slice(-49), ttfb] } };
            await fs.writeFile(histPath, JSON.stringify(newHist, null, 2));
            if (drift.drift) pageRes.errors.push(`Drift detected on TTFB z=${drift.z} (mean ${drift.mean}ms)`);
        } catch (e) { pageRes.errors.push(`Drift: ${e.message}`); }

        report.pages.push(pageRes);
        report.summary.errors += pageRes.errors.length;
    }

    const reportPath = path.join(out, 'report.json');
    await fs.writeFile(reportPath, JSON.stringify(report, null, 2));

    const lines = [];
    for (const p of report.pages) {
        const perf = p.checks?.lighthouse?.performance ?? 'n/a';
        const diff = p.checks?.visual?.diffPct ?? 0;
        lines.push(`• ${p.name} — errors: ${p.errors.length}, perf: ${perf}, visual diff: ${diff}%`);
    }

    const slackMsg = BASELINE_MODE
        ? `🧱 Baselines captured for ${report.pages.length} page(s). Commit images in /baselines.`
        : `🧪 E‑commerce Monitor Run ${STAMP}\n${lines.join('\n')}`;

    await notifySlack(process.env.SLACK_WEBHOOK_URL || cfg.alerts?.slackWebhookUrl, slackMsg);

    const exitCode = report.summary.errors > 0 ? 2 : 0;
    console.log(`Report saved to ${reportPath}`);
    if (BASELINE_MODE) console.log('Baseline mode: no thresholds enforced.');
    process.exit(exitCode);
})();