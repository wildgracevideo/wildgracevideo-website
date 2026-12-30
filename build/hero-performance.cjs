// Serve two prerendered builds, then run with Playwright installed:
// node build/hero-performance.cjs http://localhost:4371 http://localhost:4372
const { chromium } = require('playwright');

async function measure(browser, url, mobile) {
    const page = await browser.newPage({
        viewport: mobile
            ? { width: 390, height: 844 }
            : { width: 1440, height: 900 },
    });
    try {
        if (mobile) {
            const session = await page.context().newCDPSession(page);
            await session.send('Network.enable');
            await session.send('Network.emulateNetworkConditions', {
                offline: false,
                latency: 100,
                downloadThroughput: 600000,
                uploadThroughput: 200000,
            });
        }
        await page.addInitScript(() => {
            window.hero = {};
            new PerformanceObserver((list) => {
                const entry = list.getEntries().at(-1);
                window.hero.lcp = Math.round(entry.startTime);
                window.hero.element = entry.element?.tagName;
            }).observe({ type: 'largest-contentful-paint', buffered: true });
            new MutationObserver((_, observer) => {
                const video = document.querySelector('video');
                if (!video) return;
                observer.disconnect();
                video.requestVideoFrameCallback(() => {
                    video.requestVideoFrameCallback((time) => {
                        window.hero.motion = Math.round(time);
                    });
                });
            }).observe(document, { subtree: true, childList: true });
        });
        await page.goto(url, { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(
            () => window.hero.motion && window.hero.lcp,
            null,
            { timeout: 16000 }
        );
        // Allow queued LCP entries to arrive after the video starts.
        await page.waitForTimeout(700);
        return await page.evaluate(() => window.hero);
    } finally {
        await page.close();
    }
}

async function run() {
    const origins = process.argv.slice(2);
    if (!origins.length) throw new Error('Provide a URL for each build');
    const browsers = [];
    try {
        // Use the CDN's allowed local origin for fonts and streaming requests.
        for (const origin of origins) {
            const { hostname, port } = new URL(origin);
            if (!['localhost', '127.0.0.1'].includes(hostname) || !port)
                throw new Error('Expected a local server with a port');
            browsers.push(
                await chromium.launch({
                    executablePath: process.env.CHROMIUM_PATH,
                    args: [
                        `--host-resolver-rules=MAP localhost:3000 127.0.0.1:${port}`,
                    ],
                })
            );
        }
        for (const mobile of [false, true]) {
            for (const slug of [
                'outdoor-product',
                'adventure-tour',
                'hotels',
            ]) {
                const results = origins.map(() => []);
                for (let round = 0; round < 3; round++) {
                    for (let i = 0; i < origins.length; i++) {
                        const index = (i + round) % origins.length;
                        const url = new URL(
                            `/service-overview/${slug}/`,
                            'http://localhost:3000'
                        );
                        results[index].push(
                            await measure(browsers[index], url.href, mobile)
                        );
                    }
                }
                results.forEach((runs, i) => {
                    const median = (key) =>
                        runs.map((run) => run[key]).sort((a, b) => a - b)[1];
                    console.log(
                        mobile ? 'mobile' : 'desktop',
                        slug,
                        origins[i],
                        `LCP ${median('lcp')}ms, motion ${median('motion')}ms`,
                        JSON.stringify(runs)
                    );
                });
            }
        }
    } finally {
        await Promise.all(browsers.map((browser) => browser.close()));
    }
}

run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
