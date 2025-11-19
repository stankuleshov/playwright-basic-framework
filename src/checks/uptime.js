import fetch from 'node-fetch';


export async function checkUptime(pageCfg) {
    const started = Date.now();
    const res = await fetch(pageCfg.url, { redirect: 'manual' });
    const ttfb = Date.now() - started;
    if (pageCfg.expected?.httpStatus && res.status !== pageCfg.expected.httpStatus) {
        throw new Error(`HTTP ${res.status} (expected ${pageCfg.expected.httpStatus})`);
    }
    if (pageCfg.expected?.maxFirstByteMs && ttfb > pageCfg.expected.maxFirstByteMs) {
        throw new Error(`TTFB ${ttfb}ms exceeds ${pageCfg.expected.maxFirstByteMs}ms`);
    }
    return { status: res.status, ttfb };
}