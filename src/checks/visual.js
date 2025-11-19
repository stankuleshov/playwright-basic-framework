import { chromium } from '@playwright/test';
import fs from 'fs-extra';
import path from 'path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';


export async function visualDiff(pageCfg, viewport, cookie, outPath, basePath) {
    const browser = await chromium.launch();
    const ctx = await browser.newContext({ viewport });
    if (cookie) await ctx.addCookies([{ name: cookie.split('=')[0], value: cookie.split('=')[1], url: pageCfg.url }]);
    const page = await ctx.newPage();
    await page.goto(pageCfg.url, { waitUntil: 'networkidle' });


    const shotPath = path.join(outPath, `${slug(pageCfg.name)}.png`);
    await page.screenshot({ path: shotPath, fullPage: true });
    await browser.close();


    const baseFile = path.join(basePath, `${slug(pageCfg.name)}.png`);
    if (!fs.existsSync(baseFile)) {
        await fs.copy(shotPath, baseFile);
        return { createdBaseline: true, diffPct: 0 };
    }


    const img1 = PNG.sync.read(await fs.readFile(baseFile));
    const img2 = PNG.sync.read(await fs.readFile(shotPath));
    const { width, height } = img1;
    const diff = new PNG({ width, height });
    const pxDiff = pixelmatch(img1.data, img2.data, diff.data, width, height, { threshold: 0.1 });
    const diffPath = path.join(outPath, `${slug(pageCfg.name)}-diff.png`);
    await fs.writeFile(diffPath, PNG.sync.write(diff));
    const diffPct = (pxDiff / (width * height)) * 100;
    return { diffPct: Number(diffPct.toFixed(2)), diffPath };
}


function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-'); }