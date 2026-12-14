import type { ProviderGetImage } from '@nuxt/image';
import { createOperationsGenerator } from '#image';

const operationsGenerator = createOperationsGenerator();

export const getImage: ProviderGetImage = (
    src,
    { modifiers = {}, baseURL } = {}
) => {
    if (!src.startsWith(baseURL)) {
        return {
            url: src,
        };
    }
    const srcWithoutQuery = src.replace(/\?.*$/, '');
    const operations = operationsGenerator(modifiers);
    let operationsArray: string[] = [];
    if (operations) {
        operationsArray = operations.split('/');
    }
    if (!operationsArray.some((it) => /^format=/.test(it))) {
        // CloudFront rewrites auto to a format-specific key before lookup.
        // Preserve transparency for artwork even on clients advertising only JPEG.
        operationsArray.push(
            // Large on-demand AVIF conversions can exceed the CDN timeout.
            Number(modifiers.width) <= 1600 &&
                /\.(jpe?g|avif)$/i.test(srcWithoutQuery)
                ? 'format=auto'
                : 'format=webp'
        );
    }
    const transformedUrl = srcWithoutQuery + '?' + operationsArray.join('&');
    return {
        url: transformedUrl,
    };
};
