// Run with Playwright installed and the site served at http://localhost:3000:
// node build/video-navigation.cjs
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

async function checkBanner(browser, mode) {
    const page = await browser.newPage({
        viewport: { width: mode === 'desktop' ? 1440 : 390, height: 844 },
        reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference',
    });
    const requests = [];
    page.on('request', (request) => {
        const name = new URL(request.url()).pathname.split('/').pop();
        if (/\.(mp4|mpd)$/.test(name)) requests.push(name);
    });
    if (mode === 'save')
        await page.addInitScript(() =>
            Object.defineProperty(navigator.connection, 'saveData', {
                value: true,
            })
        );
    if (mode === 'fallback')
        await page.route('**/*.mp4', (route) => route.abort());
    await page.goto('http://localhost:3000/service-overview/adventure-tour/', {
        waitUntil: 'domcontentloaded',
    });
    if (mode === 'reduced' || mode === 'save') {
        await page.waitForFunction(
            () => document.querySelector('video').controls
        );
        assert.deepEqual(requests, []);
        await page.locator('video[data-banner]').evaluate((v) => v.play());
    }
    await page.waitForFunction(
        () => document.querySelector('video').currentTime > 0.1
    );
    await page.waitForFunction(
        () =>
            !document
                .querySelector('video[data-banner]')
                .parentElement.querySelector('img')
    );
    const mobile = await page
        .locator('video[data-banner] source[media]')
        .evaluateAll((sources) => sources[0]?.src.split('/').pop());
    const expected =
        mobile && mode !== 'desktop'
            ? [mobile]
            : ['AdventureBrandsThumbnailV2.mp4'];
    if (mode === 'fallback') expected.push('AdventureBrandsThumbnailV2.mpd');
    for (const name of expected) assert.ok(requests.includes(name), mode);
    await page.close();
}

async function checkReelStartup(browser) {
    const page = await browser.newPage({
        viewport: { width: 390, height: 844 },
    });
    const session = await page.context().newCDPSession(page);
    await session.send('Network.enable');
    await session.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 100,
        downloadThroughput: 600000,
        uploadThroughput: 200000,
    });
    await page.addInitScript(() => {
        document.addEventListener(
            'play',
            (event) => {
                const video = event.target;
                if (video.id !== 'reel-video' || window.reelStartup) return;
                const cover = video.parentElement.querySelector('img');
                const result = (window.reelStartup = {});
                result.matchingPoster = cover?.src === video.poster;
                video.requestVideoFrameCallback((_, frame) => {
                    result.coveredAtFirstFrame =
                        cover?.isConnected && cover.naturalWidth > 0;
                    result.firstTime = frame.mediaTime;
                });
            },
            true
        );
    });
    await page.goto('http://localhost:3000/', {
        waitUntil: 'domcontentloaded',
    });
    await page.waitForFunction(() => {
        const video = document.querySelector('#reel-video');
        return (
            video?.currentTime > window.reelStartup?.firstTime &&
            !video.parentElement.querySelector('img')
        );
    });
    const result = await page.evaluate(() => window.reelStartup);
    assert.ok(result.matchingPoster, 'Reel cover must match the poster');
    assert.ok(result.coveredAtFirstFrame, 'Reel cover disappeared too early');
    await page.close();
}

async function checkManualStartup(browser, path, selector, fullscreen = false) {
    const page = await browser.newPage();
    await page.goto(`http://localhost:3000/${path}/`, {
        waitUntil: 'networkidle',
    });
    const video = page.locator(selector).first();
    await video.locator('..').scrollIntoViewIfNeeded();
    await video.evaluate((v) => {
        v.requestVideoFrameCallback(() => {
            window.covered = !!v.parentElement
                .querySelector('img')
                ?.checkVisibility();
        });
    });
    if (selector === '#overview-video') {
        await video.evaluate((v) => v.play());
    } else {
        await video.locator('..').locator('button[aria-label^="Play"]').click();
    }
    await page.waitForFunction((selector) => {
        const v = document.querySelector(selector);
        return (
            v.controls &&
            v.currentTime > 0.1 &&
            !v.parentElement.querySelector('img')
        );
    }, selector);
    assert.ok(await page.evaluate(() => window.covered), path);
    if (fullscreen) {
        await page
            .getByRole('button', { name: 'Exit fullscreen' })
            .click({ timeout: 5000 });
        await page.waitForFunction(() => !document.fullscreenElement);
    }
    await page.close();
}

async function checkPlayback(page, selector) {
    const video = page.locator(selector).first();
    await video.evaluate((v) =>
        v.scrollIntoView({ block: 'center', behavior: 'instant' })
    );
    await page.waitForFunction((selector) => {
        const v = document.querySelector(selector);
        return (
            v &&
            v.checkVisibility({ opacityProperty: true }) &&
            v.offsetHeight > 0 &&
            !v.paused &&
            v.currentTime > 0.1
        );
    }, selector);
    await video.evaluate(async (v) => {
        // Model a browser suspending media during a history cache visit.
        window.dispatchEvent(
            new PageTransitionEvent('pagehide', { persisted: true })
        );
        v.pause();
        await new Promise((resolve) => requestAnimationFrame(resolve));
        window.dispatchEvent(
            new PageTransitionEvent('pageshow', { persisted: true })
        );
    });
    await page.waitForFunction((selector) => {
        const v = document.querySelector(selector);
        return !v.paused && v.readyState >= 3;
    }, selector);
    const time = await video.evaluate((v) => v.currentTime);
    await page.waitForFunction(
        ([selector, time]) =>
            document.querySelector(selector).currentTime !== time,
        [selector, time]
    );
}

async function run() {
    const browser = await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH,
        args: process.env.LOCAL_PORT
            ? [
                  `--host-resolver-rules=MAP localhost:3000 127.0.0.1:${process.env.LOCAL_PORT}`,
              ]
            : [],
    });
    try {
        await checkReelStartup(browser);
        await checkManualStartup(
            browser,
            'portfolio',
            'video:has(+ button)',
            true
        );
        await checkManualStartup(
            browser,
            'case-studies/van-essential',
            '#overview-video'
        );
        await checkManualStartup(browser, 'case-study/hotel-teatro', 'video');
        for (const mode of ['mobile', 'desktop', 'fallback', 'reduced', 'save'])
            await checkBanner(browser, mode);
        const page = await browser.newPage();
        await page.goto('http://localhost:3000/', {
            waitUntil: 'domcontentloaded',
        });
        for (let visit = 0; visit < 2; visit++) {
            await checkPlayback(page, '#reel-video');
            const card = '.home-scroll-observable video';
            await checkPlayback(page, card);
            await page.locator(card).first().click();
            await page.waitForURL('**/service-overview/**');
            await checkPlayback(page, 'video[data-banner]');
            await page.goBack();
            await page.waitForURL('http://localhost:3000/');
            await checkPlayback(page, card);
        }
        const reel = page.locator('#reel-video');
        await checkPlayback(page, '#reel-video');
        await reel.evaluate(async (v) => {
            const paused = new Promise((resolve) =>
                v.addEventListener('pause', resolve, { once: true })
            );
            v.pause();
            await paused;
            window.dispatchEvent(new PageTransitionEvent('pagehide'));
            window.dispatchEvent(new PageTransitionEvent('pageshow'));
        });
        assert(await reel.evaluate((v) => v.paused));
    } finally {
        await browser.close();
    }
}

run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
