import { limits } from '../../shared/lib/playback.mjs';

export async function prepareUploads(
    uppy,
    ids,
    reports,
    load = () => import('./optimize-video.mjs')
) {
    for (const id of ids) {
        const file = uppy.getFile(id);
        if (
            !file?.name ||
            !/\.mp4$/i.test(file.name) ||
            !file.size ||
            file.size >= limits.bytes ||
            !(file.data instanceof Blob)
        )
            continue;
        try {
            const { optimizeVideo } = await load();
            const source =
                file.data instanceof File
                    ? file.data
                    : new File([file.data], file.name, { type: file.type });
            const result = await optimizeVideo(source);
            // A canceled upload can be replaced with another file under the same ID.
            if (uppy.getFile(id)?.data !== file.data) continue;
            if (result.file !== source)
                uppy.setFileState(id, {
                    data: result.file,
                    size: result.file.size,
                    progress: {
                        ...file.progress,
                        bytesTotal: result.file.size,
                    },
                });
            reports[file.name] = [result.summary, result.warning].join(' ');
            uppy.info(
                reports[file.name],
                result.warning ? 'warning' : 'info',
                8000
            );
        } catch {
            if (uppy.getFile(id)?.data === file.data)
                uppy.info(
                    'Optimization unavailable. Uploading the original.',
                    'warning'
                );
        }
    }
}
