import { globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { load } from 'js-yaml';
import { Input, MP4, UrlSource, WEBM } from 'mediabunny';
import { candidate, cdn, rejection } from './video-selection.mjs';
import { fastStart, limits, placementKey } from '../shared/lib/playback.mjs';

const cacheFile = '.cache/video-probes.json';
const outputFile = '.cache/video-metadata.json';
const loops = new Map();
const max = {
    bytes: Number(process.env.LOOP_MAX_BYTES) || limits.bytes,
    seconds: Number(process.env.LOOP_MAX_SECONDS) || limits.seconds,
};

// Parse front matter so quoted, folded and nested CMS fields work alike.
const videos = new Set();
function collect(value, allowLoops) {
    if (!value || typeof value !== 'object') return;
    for (const [key, child] of Object.entries(value)) {
        if (typeof child === 'object') collect(child, allowLoops);
        if (key !== 'file' && key !== 'video') continue;
        if (typeof child !== 'string' || !URL.canParse(child)) continue;
        const url = new URL(child);
        if (url.origin !== cdn || url.username || url.password) continue;
        if (/\.(mpd|mp4|webm)$/i.test(url.pathname)) videos.add(url.href);
        if (
            allowLoops &&
            key === 'file' &&
            /\.mpd$/i.test(url.pathname) &&
            value.playback !== 'stream'
        ) {
            const alternate = candidate(value);
            if (!alternate) {
                console.warn(`No trusted MP4 candidate for ${url.href}`);
                continue;
            }
            videos.add(alternate);
            const mobile = value.mobileMp4
                ? candidate({ alternateMp4: value.mobileMp4 })
                : undefined;
            if (mobile) videos.add(mobile);
            loops.set(placementKey(value), {
                src: url.href,
                alternate,
                mobile,
                preference: value.playback,
            });
        }
    }
}
for (const file of globSync('content/**/*.md')) {
    const frontMatter = readFileSync(file, 'utf8').split(/^---\s*$/m, 3)[1];
    if (frontMatter)
        collect(
            load(frontMatter),
            /^content\/(service-landing-page|home|about)\//.test(file)
        );
}

function dashDuration(xml) {
    const duration = xml.match(
        /\bmediaPresentationDuration\s*=\s*["']([^"']+)["']/
    )?.[1];
    const match = duration?.match(
        /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/
    );
    if (!match) throw new Error('Missing DASH duration');
    const [, hours = 0, minutes = 0, seconds = 0] = match;
    return hours * 3600 + minutes * 60 + Number(seconds);
}

async function fileDuration(url, signal, result) {
    // Read MP4/WebM container metadata via HTTP ranges, without decoding video.
    const input = new Input({
        formats: [MP4, WEBM],
        source: new UrlSource(url, {
            requestInit: { redirect: 'error' },
            getRetryDelay: () => null,
        }),
    });
    const dispose = () => input.dispose();
    signal.addEventListener('abort', dispose, { once: true });
    try {
        if (/\.mp4$/i.test(url)) {
            const tracks = await input.getTracks();
            const codecs = await Promise.all(tracks.map((t) => t.getCodec()));
            result.compatible =
                codecs.includes('avc') &&
                codecs.every((c) => c === 'avc' || c === 'aac');
            const head = await fetch(url, {
                signal,
                redirect: 'error',
                headers: { Range: 'bytes=0-65535' },
            });
            result.range =
                head.status === 206 &&
                head.headers
                    .get('content-range')
                    ?.endsWith(`/${result.bytes}`) &&
                head.headers.get('etag') === result.etag;
            if (result.range)
                result.fastStart = fastStart(await head.arrayBuffer());
            else await head.body?.cancel();
        }
        return await input.getDurationFromMetadata();
    } finally {
        signal.removeEventListener('abort', dispose);
        dispose();
    }
}

let previous = {};
try {
    previous = JSON.parse(readFileSync(cacheFile, 'utf8')) ?? {};
} catch (error) {
    if (error.code !== 'ENOENT')
        console.warn('Ignoring unreadable video cache');
}
const probes = {};
const stale = new Set();
let reused = 0;

async function probe(url, kind) {
    const cached = previous[url]?.version === 2 ? previous[url] : undefined;
    const headers = {};
    if (cached?.etag) headers['If-None-Match'] = cached.etag;
    else if (cached?.modified) headers['If-Modified-Since'] = cached.modified;

    for (let attempt = 0; attempt < 2; attempt++) {
        try {
            const signal = AbortSignal.timeout(10000);
            const response = await fetch(url, {
                method: kind === 'file' ? 'HEAD' : 'GET',
                headers,
                redirect: 'error',
                signal,
            });
            if (response.status === 304 && cached) {
                reused++;
                return cached;
            }
            if (!response.ok) {
                await response.body?.cancel();
                // An explicitly removed file must not remain in the index.
                if ([403, 404, 410].includes(response.status)) {
                    console.warn(`Skipping ${url}: HTTP ${response.status}`);
                    return;
                }
                throw new Error(`HTTP ${response.status}`);
            }
            const result = {
                version: 2,
                etag: response.headers.get('etag'),
                modified: response.headers.get('last-modified'),
            };
            if (kind === 'hls') {
                if (!/^#EXTM3U\s/.test(await response.text())) {
                    console.warn(`Invalid HLS playlist: ${url}`);
                    return;
                }
            } else {
                if (kind === 'file')
                    result.bytes = Number(
                        response.headers.get('content-length')
                    );
                const seconds =
                    kind === 'dash'
                        ? dashDuration(await response.text())
                        : await fileDuration(url, signal, result);
                if (!Number.isFinite(seconds) || seconds <= 0)
                    throw new Error('Invalid video duration');
                result.duration = Math.max(1, Math.round(seconds));
                result.seconds = seconds;
            }
            return result;
        } catch (error) {
            if (!attempt) continue;
            console.warn(
                `${url}: ${error.message}. ${
                    cached ? 'Using cached metadata.' : 'Skipping metadata.'
                }`
            );
            stale.add(url);
            return cached;
        }
    }
}

// Check the companion playlist separately: it may change without the DASH
// manifest changing. Rebuild both files from current CMS references only.
const metadata = {};
const queue = [...videos].sort();
async function worker() {
    while (queue.length) {
        const src = queue.shift();
        const url = new URL(src);
        const dash = /\.mpd$/i.test(url.pathname);
        probes[src] = await probe(src, dash ? 'dash' : 'file');
        const entry = { duration: probes[src]?.duration };
        if (dash && url.pathname.startsWith('/videos/')) {
            url.pathname = url.pathname.replace(/\.mpd$/i, '.m3u8');
            probes[url.href] = await probe(url.href, 'hls');
            if (probes[url.href]) entry.hls = url.href;
        }
        metadata[src] = entry;
    }
}
await Promise.all(Array.from({ length: 6 }, worker));
const choices = {};
for (const [key, { src, alternate, mobile, preference }] of loops) {
    const reason = rejection(
        probes[src],
        probes[alternate],
        preference,
        max,
        stale.has(src) || stale.has(alternate)
    );
    if (reason) console.warn(`Keeping ${src}: ${reason}`);
    else {
        choices[key] = alternate;
        if (
            mobile &&
            !rejection(
                probes[src],
                probes[mobile],
                'auto',
                max,
                stale.has(mobile)
            ) &&
            probes[mobile].bytes < probes[alternate].bytes
        )
            choices[`${key}:mobile`] = mobile;
    }
}
mkdirSync('.cache', { recursive: true });
writeFileSync('.cache/video-choices.json', JSON.stringify(choices));
writeFileSync(cacheFile, JSON.stringify(probes));
writeFileSync(outputFile, JSON.stringify(metadata, null, 2));
const entries = Object.values(metadata);
console.log(
    `Video metadata: ${videos.size} videos, ${
        entries.filter((v) => v.duration).length
    } durations, ${
        entries.filter((v) => v.hls).length
    } HLS playlists, ${reused} unchanged resources.`
);
