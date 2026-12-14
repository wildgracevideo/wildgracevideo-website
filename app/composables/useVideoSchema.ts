import { videoMetadata } from '~~/shared/lib/seo-media';

export function useVideoSchema(video: {
    video: string;
    title: string;
    description: string;
    publicationDate: string;
    thumbnailImage?: string;
}) {
    if (import.meta.server) {
        const config = useRuntimeConfig();
        const { contentUrl, thumbnailUrl, duration } = videoMetadata(
            video.video,
            video.thumbnailImage,
            config.public.siteUrl,
            config.videoIndex
        );
        if (!thumbnailUrl || !video.publicationDate || !video.title) return;
        useSchemaOrg([
            {
                '@type': 'VideoObject',
                '@id': contentUrl,
                name: video.title,
                description: video.description,
                uploadDate: video.publicationDate,
                contentUrl,
                thumbnailUrl,
                duration: duration ? `PT${duration}S` : undefined,
            },
        ]);
    }
}
