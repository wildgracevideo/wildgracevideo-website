import { limits } from '../shared/lib/playback.mjs';

export const cdn = 'https://content.wildgracevideo.com';

export function candidate({ file, alternateMp4 }) {
    try {
        const url = new URL(alternateMp4 || file);
        if (
            url.origin !== cdn ||
            url.username ||
            url.password ||
            url.search ||
            url.hash
        )
            return;
        if (alternateMp4)
            return /\.mp4$/i.test(url.pathname) ? url.href : undefined;
        const parts = url.pathname.split('/');
        if (parts[1] !== 'videos' || parts.length < 4) return;
        const name = decodeURIComponent(parts.pop()).replace(/\.mpd$/i, '');
        const folder = decodeURIComponent(parts.pop());
        if (folder !== name && folder !== name.replaceAll(' ', '+')) return;
        if (/[\\/]/.test(name)) return;
        url.pathname = [...parts, encodeURIComponent(name) + '.mp4'].join('/');
        return url.href;
    } catch {
        return;
    }
}

export function rejection(
    stream,
    file,
    preference,
    max = limits,
    stale = false
) {
    if (preference === 'stream') return 'streaming requested';
    if (stale) return 'stale metadata';
    if (!stream?.seconds || !file?.seconds || !file.bytes)
        return 'missing or unverified media';
    if (Math.abs(stream.seconds - file.seconds) > 0.25)
        return 'different clip duration';
    if (!file.compatible) return 'incompatible tracks';
    if (!file.range) return 'HTTP ranges unavailable';
    if (!file.fastStart) return 'metadata follows media';
    if (
        preference !== 'mp4' &&
        (file.seconds >= max.seconds || file.bytes >= max.bytes)
    )
        return 'exceeds automatic loop limits';
}
