import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';


export async function runA11y(pageCfg, viewport) {
    const browser = await chromium.launch();
    const ctx = await browser.newContext({ viewport });
    const page = await ctx.newPage();
    await page.goto(pageCfg.url, { waitUntil: 'domcontentloaded' });
    const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();
    await browser.close();
    return { violations: results.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })) };
}