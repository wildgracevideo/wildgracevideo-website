import type { ContentCollectionItem } from '@nuxt/content';
import { queryCollection } from '@nuxt/content/server';
import type {
    Changefreq,
    ImageEntry,
    SitemapUrl,
    SitemapUrlInput,
    VideoEntry,
} from '#sitemap/types';

// CMS collections aren't necessarily named after their public routes.
const publicPaths: Record<string, string> = {
    'case-study-2': 'case-study',
    'case-study': 'case-studies',
    product: 'products',
    'service-landing-page': 'service-overview',
    'custom-portfolio': 'portfolio',
};

function pagePath(stem: string) {
    const [collection, slug] = stem.split('/');
    if (!collection || !slug) return `/${stem}`;
    if (collection === slug)
        return collection === 'home' ? '/' : `/${collection}`;
    return publicPaths[collection]
        ? `/${publicPaths[collection]}/${slug}`
        : `/${stem}`;
}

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

function parseImageOrVideo(file: {
    file: string;
    seoDescription: string;
    seoTitle: string;
    thumbnailImage?: string;
    publicationDate?: string;
}): ImageEntry | VideoEntry | null {
    let data;
    if (/\.(mp4|mpd|webm)(?:\?|$)/i.test(file.file)) {
        const thumbnailLoc = getThumbnailLoc(file.thumbnailImage);
        if (!thumbnailLoc) {
            return null;
        }
        data = {
            title: file.seoTitle,
            thumbnail_loc: thumbnailLoc,
            description: file.seoDescription,
            content_loc: file.file,
            requires_subscription: false,
            live: false,
            publication_date: file.publicationDate,
        };
    } else if (
        file.seoDescription &&
        /\.(avif|gif|jpe?g|png|svg|webp)(?:\?|$)/i.test(file.file)
    ) {
        data = {
            loc: file.file,
            title: file.seoTitle,
            caption: file.seoDescription,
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
            const loc = pagePath(it.stem);
            const sitemap = it.meta.sitemap as SitemapConfig;
            const lastModDate = new Date(sitemap.lastmod);
            const additionalImages: ImageEntry[] = [];
            const additionalVideos: VideoEntry[] = [];
            const files = findImagesAndVideos(it);
            const uniqueFiles = new Map(files.map((item) => [item.file, item]));
            Array.from(uniqueFiles.values())
                .map(parseImageOrVideo)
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
    sitemapUrls.push({
        loc: `${runtimeConfig.public.siteUrl}/shop`,
        lastmod: '2024-02-28T22:13:00.000Z',
        changefreq: 'monthly',
    });
    return sitemapUrls satisfies SitemapUrlInput[];
});

function getThumbnailLoc(
    thumbnailImage: string | undefined
): string | undefined {
    if (!thumbnailImage) return;
    return new URL(thumbnailImage, useRuntimeConfig().public.siteUrl).href;
}

interface FileDescription {
    seoDescription: string;
    seoTitle: string;
    publicationDate: string;
    file: string;
    thumbnailImage: string | undefined;
}

function findImagesAndVideos(data: ContentCollectionItem): FileDescription[] {
    const results: FileDescription[] = [];

    function recursiveSearch(obj: unknown) {
        if (typeof obj === 'object' && obj !== null) {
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
                    results.push({
                        seoTitle: obj.seoTitle as string,
                        seoDescription: obj.seoDescription as string,
                        publicationDate: obj.publicationDate as string,
                        file: media,
                        thumbnailImage,
                    });
                }
            }
            Object.values(obj).forEach(recursiveSearch);
        }
    }

    recursiveSearch(data.meta);
    return results;
}
