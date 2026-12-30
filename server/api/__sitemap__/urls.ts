import type { ContentCollectionItem } from '@nuxt/content';
import { queryCollection } from '@nuxt/content/server';
import type {
    Changefreq,
    ImageEntry,
    SitemapUrl,
    SitemapUrlInput,
    VideoEntry,
} from '#sitemap/types';

import { pagePath } from '~~/shared/lib/content-routes';
import { placementKey } from '~~/shared/lib/playback.mjs';
import {
    seoImageUrl,
    type VideoIndex,
    videoMetadata,
} from '~~/shared/lib/seo-media';

interface SitemapConfig {
    lastmod: string;
    changefreq: Changefreq;
    include: boolean;
}

function isImage(
    sitemapFile: ImageEntry | VideoEntry
): sitemapFile is ImageEntry {
    return (sitemapFile as ImageEntry).loc !== undefined;
}

function parseImageOrVideo(
    file: FileDescription,
    siteUrl: string,
    videoIndex: VideoIndex
): ImageEntry | VideoEntry | null {
    let data;
    if (/\.(mp4|mpd|webm)(?:\?|$)/i.test(file.file)) {
        const { contentUrl, thumbnailUrl, duration } = videoMetadata(
            file.file,
            file.thumbnailImage,
            siteUrl,
            videoIndex
        );
        if (!thumbnailUrl) {
            return null;
        }
        data = {
            title: file.seoTitle,
            thumbnail_loc: thumbnailUrl,
            description: file.seoDescription,
            content_loc: contentUrl,
            duration,
            requires_subscription: false,
            live: false,
            publication_date: file.publicationDate,
        };
    } else if (
        file.seoDescription &&
        /\.(avif|gif|jpe?g|png|svg|webp)(?:\?|$)/i.test(file.file)
    ) {
        data = {
            loc: seoImageUrl(file.file, siteUrl),
        };
    } else {
        return null;
    }
    return data;
}

export default defineSitemapEventHandler(async (e) => {
    const runtimeConfig = useRuntimeConfig(e);
    const content = await queryCollection(e, 'content').all();
    const sitemapUrls: SitemapUrl[] = content
        .filter((it) => !!it.meta.sitemap)
        .filter((it) => (it.meta.sitemap as SitemapConfig)?.include)
        .map((it) => {
            const loc = pagePath(it.stem).replace(/\/?$/, '/');
            const sitemap = it.meta.sitemap as SitemapConfig;
            const lastModDate = new Date(sitemap.lastmod);
            const additionalImages: ImageEntry[] = [];
            const additionalVideos: VideoEntry[] = [];
            const files = findImagesAndVideos(
                it,
                runtimeConfig.public.videoChoices
            );
            const uniqueFiles = new Map(files.map((item) => [item.file, item]));
            Array.from(uniqueFiles.values())
                .map((file) =>
                    parseImageOrVideo(
                        file,
                        runtimeConfig.public.siteUrl,
                        runtimeConfig.videoIndex
                    )
                )
                .filter((it) => it != null)
                .forEach((imageOrVideo) => {
                    if (isImage(imageOrVideo)) {
                        additionalImages.push(imageOrVideo);
                    } else {
                        additionalVideos.push(imageOrVideo);
                    }
                });
            return {
                loc: `${runtimeConfig.public.siteUrl}${loc}`,
                lastmod: Number.isNaN(lastModDate.getTime())
                    ? undefined
                    : lastModDate.toISOString().slice(0, 10),
                changefreq: sitemap.changefreq,
                images: additionalImages,
                videos: additionalVideos,
            };
        });
    sitemapUrls.push({ loc: `${runtimeConfig.public.siteUrl}/get-started/` });
    return sitemapUrls satisfies SitemapUrlInput[];
});

interface FileDescription {
    seoDescription: string;
    seoTitle: string;
    publicationDate: string;
    file: string;
    thumbnailImage: string | undefined;
}

function findImagesAndVideos(
    data: ContentCollectionItem,
    choices: Record<string, string>
): FileDescription[] {
    const results: FileDescription[] = [];

    function recursiveSearch(obj: unknown) {
        if (typeof obj === 'object' && obj !== null) {
            // Portfolio links display only the poster; the film belongs to
            // the linked case study, not the gallery.
            if ('pagePath' in obj && obj.pagePath && 'videoInfo' in obj) {
                const info = obj.videoInfo as FileDescription | undefined;
                if (info?.thumbnailImage)
                    results.push({ ...info, file: info.thumbnailImage });
                return;
            }
            // Check if the object has all the required fields
            if (
                'seoTitle' in obj &&
                'seoDescription' in obj &&
                'publicationDate' in obj &&
                ('file' in obj || 'video' in obj || 'image' in obj)
            ) {
                const thumbnailImage =
                    'thumbnailImage' in obj &&
                    typeof obj.thumbnailImage === 'string'
                        ? obj.thumbnailImage
                        : undefined;
                // Linked case studies have a thumbnail but no playable video.
                const media = [
                    'file' in obj && obj.file,
                    'video' in obj && obj.video,
                    'image' in obj && obj.image,
                    thumbnailImage,
                ].find(
                    (src): src is string =>
                        typeof src === 'string' && /^(https:\/\/|\/)/.test(src)
                );
                if (media) {
                    const selected =
                        'file' in obj &&
                        /^(service-landing-page|home|about)\//.test(data.stem)
                            ? choices[placementKey(obj)]
                            : undefined;
                    results.push({
                        seoTitle: obj.seoTitle as string,
                        seoDescription: obj.seoDescription as string,
                        publicationDate: obj.publicationDate as string,
                        file: selected || media,
                        thumbnailImage:
                            thumbnailImage ||
                            (selected
                                ? media
                                      .replace('/videos/', '/images/')
                                      .replace('.mpd', '.0000000.jpg')
                                : undefined),
                    });
                }
            }
            Object.values(obj).forEach(recursiveSearch);
        }
    }

    // Legacy service videoInfo is not displayed by the service template.
    if (data.stem.startsWith('service-landing-page/')) {
        recursiveSearch({ ...data.meta, videoInfo: undefined });
    } else {
        recursiveSearch(data.meta);
    }
    return results;
}
