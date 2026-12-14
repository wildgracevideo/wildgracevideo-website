import { globSync, readFileSync } from 'node:fs';

// Warm only priority photos and posters, not every gallery or private portfolio.
const urls = new Set();
for (const file of globSync(`${process.argv[2]}/**/index.html`)) {
    if (file.includes('/portfolio/') && !file.endsWith('/portfolio/index.html'))
        continue;
    const html = readFileSync(file, 'utf8');
    for (const [tag] of html.matchAll(
        /<img\b[^>]*fetchpriority="high"[^>]*>|<video\b[^>]*poster="[^"]+"[^>]*>/g
    )) {
        const candidates = tag.match(/srcset="([^"]+)"/)?.[1].split(', ') ?? [];
        // Match Nuxt Image's ordered max-width/vw sizes for mobile and desktop.
        const sizes = tag.match(/sizes="([^"]+)"/)?.[1] ?? '100vw';
        for (const [viewport, density] of [
            [412, 2],
            [1440, 1],
            [1440, 2],
        ]) {
            const slot = sizes
                .split(', ')
                .find(
                    (size) =>
                        Number(
                            size.match(/max-width: (\d+)px/)?.[1] ?? Infinity
                        ) >= viewport
                );
            const vw = Number(slot?.match(/(\d+)vw$/)?.[1] ?? 100);
            const width = Math.round((viewport * vw) / 100) * density;
            const candidate =
                candidates.find(
                    (item) => parseInt(item.split(' ').at(-1)) >= width
                ) ?? candidates.at(-1);
            const src =
                candidate?.split(' ')[0] ??
                tag.match(/(?:src|poster)="([^"]+)"/)?.[1];
            if (!src?.startsWith('https://content.wildgracevideo.com/images/'))
                continue;
            const url = new URL(src.replaceAll('&amp;', '&'));
            if (url.searchParams.get('format') === 'auto') urls.add(url.href);
        }
    }
}

const queue = Array.from(urls, (url) => ({ url, retry: false }));
async function warm() {
    while (queue.length) {
        const { url, retry } = queue.shift();
        try {
            const response = await fetch(url, {
                headers: { Accept: 'image/avif,image/webp,*/*' },
                redirect: 'error',
                signal: AbortSignal.timeout(25000),
            });
            await response.arrayBuffer();
            if (
                !response.ok ||
                response.headers.get('content-type') !== 'image/avif'
            )
                throw new Error(
                    `Unexpected response: ${
                        response.status
                    } ${response.headers.get('content-type')}`
                );
        } catch (error) {
            // A transient CDN failure should not prevent a deployment.
            if (!retry) queue.push({ url, retry: true });
            else console.warn(`Could not warm ${url}: ${error.message}`);
        }
    }
}
console.log(`Warming ${urls.size} critical AVIF variants`);
await Promise.all([warm(), warm(), warm()]);
