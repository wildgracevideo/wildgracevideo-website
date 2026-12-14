export default defineNitroPlugin((nitro) => {
    // nuxt-site-config treats manifests as pages and appends a slash during
    // final sitemap normalization, which breaks the CDN's manifest URL.
    nitro.hooks.hook('sitemap:output', (ctx) => {
        ctx.sitemap = ctx.sitemap.replace(
            /(\.(?:m3u8|mpd))\/(?=\?|<\/video:content_loc>)/gi,
            '$1'
        );
    });
});
