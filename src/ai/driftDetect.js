// Simple z-score drift detection comparing current metric against historical mean/stdev
export function zDrift(current, history = [], zThreshold = 2.5) {
    if (!history.length) return { drift: false, z: 0, mean: current, stdev: 0 };
    const mean = history.reduce((a, b) => a + b, 0) / history.length;
    const variance = history.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / history.length;
    const stdev = Math.sqrt(variance) || 1e-9;
    const z = (current - mean) / stdev;
    return { drift: Math.abs(z) >= zThreshold, z: Number(z.toFixed(2)), mean: Number(mean.toFixed(2)), stdev: Number(stdev.toFixed(2)) };
}