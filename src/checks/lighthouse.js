import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';


export async function runLighthouse(url) {
    const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new'] });
    const opts = { logLevel: 'error', output: 'json', onlyCategories: ['performance', 'best-practices', 'seo', 'accessibility'], port: chrome.port };
    const runnerResult = await lighthouse(url, opts);
    const scores = Object.fromEntries(Object.entries(runnerResult.lhr.categories).map(([k, v]) => [k, Number((v.score || 0).toFixed(2))]));
    await chrome.kill();
    return { scores, lhr: runnerResult.lhr };
}