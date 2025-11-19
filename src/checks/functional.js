import { chromium } from '@playwright/test';


export async function runFunctional(pageCfg, viewport, cookie) {
    const browser = await chromium.launch();
    const ctx = await browser.newContext({ viewport });
    if (cookie) await ctx.addCookies([{ name: cookie.split('=')[0], value: cookie.split('=')[1], url: pageCfg.url }]);
    const page = await ctx.newPage();
    const nav = await page.goto(pageCfg.url, { waitUntil: 'domcontentloaded' });
    if (!nav) throw new Error('Navigation failed');


    // Required selectors exist
    for (const sel of pageCfg.expected?.requiredSelectors || []) {
        await page.waitForSelector(sel, { timeout: 8000 });
    }


    // Execute steps
    for (const step of pageCfg.functionalSteps || []) {
        if (step.action === 'click') {
            await page.click(step.selector);
        } else if (step.action === 'type') {
            await page.fill(step.selector, step.value || '');
        } else if (step.action === 'waitForSelector') {
            await page.waitForSelector(step.selector, { timeout: step.timeout || 5000 });
        }
    }


    const html = await page.content();
    await browser.close();
    return { ok: true, htmlLength: html.length };
}