import fs from 'fs-extra';
import path from 'path';
import dayjs from 'dayjs';
import fetch from 'node-fetch';


export const ensureDir = async (p) => fs.mkdirp(p);
export const nowStamp = () => dayjs().format('YYYYMMDD-HHmmss');
export const outDir = (stamp) => path.join('output', stamp);
export const baselineDir = () => 'baselines';


export async function notifySlack(webhookUrl, message) {
    if (!webhookUrl) return;
    await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: message })
    });
}


export function pct(n, d) { return d === 0 ? 0 : Number(((n / d) * 100).toFixed(2)); }