export type VideoIndex = Record<string, { duration?: number; hls?: string }>;

export function seoImageUrl(src: string, siteUrl: string) {
    const image = new URL(src, siteUrl);
    // The image service requires a transform for larger originals.
    if (image.href.startsWith('https://content.wildgracevideo.com/images/'))
        image.search = '?width=1280&format=webp';
    return image.href;
}

export function videoMetadata(
    src: string,
    poster: string | undefined,
    siteUrl: string,
    index: VideoIndex
) {
    const url = new URL(src, siteUrl);
    const entry = index[url.href];
    if (
        url.href.startsWith('https://content.wildgracevideo.com/videos/') &&
        url.pathname.endsWith('.mpd')
    ) {
        poster ||= url.href
            .replace('/videos/', '/images/')
            .replace('.mpd', '.0000000.jpg');
    }
    return {
        // Only substitute a companion playlist verified during the build.
        contentUrl: entry?.hls ?? url.href,
        thumbnailUrl: poster ? seoImageUrl(poster, siteUrl) : undefined,
        duration: entry?.duration,
    };
}
