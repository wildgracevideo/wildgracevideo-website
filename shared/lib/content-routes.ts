// CMS collection directories differ from their public route prefixes.
export const contentRoutes: Record<string, string> = {
    'case-study-2': 'case-study',
    'case-study': 'case-studies',
    product: 'products',
    'service-landing-page': 'service-overview',
    'custom-portfolio': 'portfolio',
};

export function pagePath(stem: string) {
    const [collection, slug] = stem.split('/');
    if (!collection || !slug) return `/${stem}`;
    if (contentRoutes[collection])
        return `/${contentRoutes[collection]}/${slug}`;
    if (collection === slug)
        return collection === 'home' ? '/' : `/${collection}`;
    return `/${stem}`;
}
