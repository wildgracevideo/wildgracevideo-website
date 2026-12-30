import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { candidate, cdn, rejection } from './video-selection.mjs';
import { optimizeVideo, validateCopy } from '../app/lib/optimize-video.mjs';
import { prepareUploads } from '../app/lib/upload-video.mjs';

test('derive only matching CDN uploads, preserving literal plus signs', () => {
    const file = `${cdn}/videos/Hotel/A+B%2BC/A B%2BC.mpd`;
    assert.equal(candidate({ file }), `${cdn}/videos/Hotel/A%20B%2BC.mp4`);
    assert.equal(candidate({ file: file.replace('A B', 'Other') }), undefined);
    assert.equal(
        candidate({ file, alternateMp4: `${cdn}/A B.mp4` }),
        `${cdn}/A%20B.mp4`
    );
    for (const alternateMp4 of [
        'https://example.org/a.mp4',
        `${cdn}@example.org/a.mp4`,
        `${cdn}/x.mpd`,
        'bad url',
    ])
        assert.equal(candidate({ file, alternateMp4 }), undefined);
});

test('strict unrounded limits, overrides and verification failures', () => {
    const good = {
        seconds: 14.999,
        bytes: 2999999,
        compatible: true,
        fastStart: true,
        range: true,
    };
    assert.equal(rejection(good, good), undefined);
    for (const limit of [{ seconds: 15 }, { bytes: 3000000 }]) {
        assert.ok(rejection(good, { ...good, ...limit }));
        assert.equal(rejection(good, { ...good, ...limit }, 'mp4'), undefined);
    }
    assert.ok(rejection(good, good, 'stream'));
    assert.ok(rejection(good, good, 'mp4', undefined, true));
    assert.ok(rejection(good, undefined));
    for (const change of [
        { compatible: false },
        { seconds: 12 },
        { fastStart: false },
        { range: false },
        { bytes: 0 },
    ])
        assert.ok(rejection(good, { ...good, ...change }, 'mp4'));
});

test('cancellation during preprocessing never restores a removed file', async () => {
    let file = { name: 'test.mp4', size: 4, data: new Blob(['test']) };
    let writes = 0;
    const uppy = {
        getFile: () => file,
        setFileState: () => writes++,
        info: () => writes++,
    };
    await prepareUploads(uppy, ['id'], {}, async () => ({
        optimizeVideo: async () => {
            file = undefined;
            return { file: new File(['copy'], 'test.mp4') };
        },
    }));
    assert.equal(writes, 0);
});

test('invalid input retains original; lost tracks fail validation', async () => {
    const file = new File(['broken'], 'broken.mp4');
    const result = await optimizeVideo(file);
    assert.equal(result.file, file);
    assert.ok(result.warning);
    assert.throws(() =>
        validateCopy(
            { tracks: [{}, {}], seconds: 1 },
            { tracks: [{}], seconds: 1, front: true, eligible: true }
        )
    );
});

test('lossless fast start preserves audio and video and skips a second pass', async (t) => {
    try {
        execFileSync('ffmpeg', ['-version']);
    } catch {
        return t.skip('ffmpeg is needed to make the fixture');
    }
    const dir = mkdtempSync(join(tmpdir(), 'wgv-'));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const path = join(dir, 'tail.mp4');
    execFileSync('ffmpeg', [
        '-loglevel',
        'error',
        '-f',
        'lavfi',
        '-i',
        'color=size=160x90:duration=1',
        '-f',
        'lavfi',
        '-i',
        'anullsrc=d=1',
        '-c:v',
        'libx264',
        '-c:a',
        'aac',
        path,
    ]);
    const file = new File([readFileSync(path)], 'tail.mp4', {
        type: 'video/mp4',
    });
    const result = await optimizeVideo(file);
    assert.notEqual(result.file, file);
    assert.match(result.summary, /160 × 90/);
    assert.equal((await optimizeVideo(result.file)).file, result.file);
});
