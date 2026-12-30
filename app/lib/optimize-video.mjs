import { fastStart, limits } from '../../shared/lib/playback.mjs';
import {
    BlobSource,
    BufferTarget,
    Conversion,
    Input,
    MP4,
    Mp4OutputFormat,
    Output,
} from 'mediabunny';

function open(blob) {
    return new Input({ formats: [MP4], source: new BlobSource(blob) });
}

async function inspect(input, blob) {
    const tracks = [];
    for (const track of await input.getTracks()) {
        const codec = await track.getCodec();
        const seconds = await track.computeDuration();
        const properties = track.isVideoTrack()
            ? [await track.getDisplayWidth(), await track.getDisplayHeight()]
            : track.isAudioTrack()
              ? [await track.getNumberOfChannels(), await track.getSampleRate()]
              : [];
        tracks.push({ codec, seconds, properties });
    }
    const video = tracks.find((track) => track.codec === 'avc');
    const seconds = await input.computeDuration();
    const front = fastStart(await blob.arrayBuffer());
    const eligible =
        !!video &&
        tracks.every((track) => ['avc', 'aac'].includes(track.codec)) &&
        seconds > 0 &&
        seconds < limits.seconds &&
        blob.size < limits.bytes;
    const primary = await input.getPrimaryVideoTrack();
    if (!primary) throw new Error('Missing video track');
    const summary = `${seconds.toFixed(
        2
    )} s · ${blob.size.toLocaleString()} bytes · ${await primary.getDisplayWidth()} × ${await primary.getDisplayHeight()} · fast start: ${
        front ? 'yes' : 'no'
    } · ${eligible && front ? 'MP4' : 'streaming'} recommended`;
    return { front, eligible, tracks, seconds, summary };
}

export function validateCopy(before, after) {
    if (
        !after.front ||
        !after.eligible ||
        Math.abs(before.seconds - after.seconds) > 0.05 ||
        before.tracks.length !== after.tracks.length ||
        before.tracks.some((t, i) => {
            const other = after.tracks[i];
            return (
                t.codec !== other.codec ||
                String(t.properties) !== String(other.properties) ||
                !(Math.abs(t.seconds - other.seconds) <= 0.05)
            );
        })
    )
        throw new Error('Track validation failed');
}

export async function optimizeVideo(file, remux = true) {
    const input = open(file);
    let summary = '';
    try {
        const before = await inspect(input, file);
        summary = before.summary;
        if (!remux || before.front || !before.eligible)
            return {
                file,
                summary,
                canOptimize: before.eligible && !before.front,
                warning: !before.eligible
                    ? 'Keeping original; outside compatible loop limits.'
                    : '',
            };
        const target = new BufferTarget();
        const output = new Output({
            format: new Mp4OutputFormat({ fastStart: 'in-memory' }),
            target,
        });
        const conversion = await Conversion.init({
            input,
            output,
            tracks: 'all',
            copy: { mode: 'forced' },
            showWarnings: false,
        });
        if (!conversion.isValid || conversion.discardedTracks.length)
            throw new Error('Cannot copy every track');
        await conversion.execute();
        const copy = new File([target.buffer], file.name, {
            type: 'video/mp4',
        });
        const check = open(copy);
        try {
            const after = await inspect(check, copy);
            validateCopy(before, after);
            return {
                file: copy,
                summary: `Fast start applied. ${after.summary}`,
            };
        } finally {
            check.dispose();
        }
    } catch {
        return {
            file,
            summary,
            warning: 'Could not verify a lossless copy. Keeping the original.',
        };
    } finally {
        input.dispose();
    }
}
