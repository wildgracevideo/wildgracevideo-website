export const limits = { seconds: 15, bytes: 3_000_000 };

export function placementKey({ file, playback, alternateMp4, mobileMp4 }) {
    const key = [file, playback || 'auto', alternateMp4 || ''];
    if (mobileMp4) key.push(mobileMp4);
    return JSON.stringify(key);
}

// Inspect top-level ISO BMFF boxes only. Text inside media data isn't a box.
export function fastStart(buffer) {
    const view = new DataView(buffer);
    for (let i = 0; i + 8 <= view.byteLength; ) {
        const type = view.getUint32(i + 4);
        if (type === 0x6d6f6f76) return true; // moov
        if (type === 0x6d646174) return false; // mdat
        let size = view.getUint32(i);
        if (size === 1 && i + 16 <= view.byteLength)
            size = Number(view.getBigUint64(i + 8));
        if (size < 8) break;
        i += size;
    }
    return false;
}
