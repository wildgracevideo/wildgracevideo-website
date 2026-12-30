// https://nuxt.com/docs/api/configuration/nuxt-config
import type { NitroConfig } from 'nitropack';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { optimizePage } from './build/optimize-page';
import { contentRoutes, pagePath } from './shared/lib/content-routes';
import type { VideoIndex } from './shared/lib/seo-media';

// A clean checkout can run nuxt prepare/dev without contacting the CDN.
const metadataFile = new URL('./.cache/video-metadata.json', import.meta.url);
const choicesFile = new URL('./.cache/video-choices.json', import.meta.url);
const videoIndex: VideoIndex = existsSync(metadataFile)
    ? JSON.parse(readFileSync(metadataFile, 'utf8'))
    : {};

const publicPages = [
    '/',
    '/about',
    '/services',
    '/get-started',
    '/portfolio',
    '/privacy-policy',
    '/terms',
    ...Object.keys(contentRoutes).flatMap((collection) =>
        readdirSync(new URL(`./content/${collection}/`, import.meta.url))
            .filter((name) => name.endsWith('.md'))
            .map((name) => pagePath(`${collection}/${name.slice(0, -3)}`))
    ),
];

// Resolve legacy paths directly to the current template and trailing slash.
const legacyRedirects: Record<string, string> = {
    '/who-we-are': '/about/',
    '/behind-the-scenes': '/about/',
    '/video-content-that-converts': '/services/',
    '/social-media-packages': '/services/',
};
for (const path of publicPages) {
    const [, section, slug] = path.split('/');
    if (section === 'case-study' || section === 'case-studies') {
        legacyRedirects[`/case-study-2/${slug}`] = `${path}/`;
        if (section === 'case-studies')
            legacyRedirects[`/case-study/${slug}`] = `${path}/`;
    } else if (section === 'service-overview') {
        legacyRedirects[`/service-landing-page/${slug}`] = `${path}/`;
    }
}

const SITE_URL = (process.env.URL || 'https://www.wildgracevideo.com').replace(
    /\/+$/,
    ''
);
const CLOUDFRONT_URL = 'https://content.wildgracevideo.com';
const APP_ICON =
    CLOUDFRONT_URL + '/Website-Main/WildGraceProductionsAppIcon.png';
const ANDROID_SITE_MANIFEST_URL =
    CLOUDFRONT_URL + '/Website-Main/site.manifest';
const WEBSITE_ICON =
    CLOUDFRONT_URL + '/images/Website-Main/WildGraceProductionsLogo.webp';
const GA_MEASUREMENT_ID = 'G-FDBGKZY0J2';

process.env['NEXTAUTH_URL'] = process.env.DEPLOY_PRIME_URL;

let securityConfig = {};
if (process.env.NODE_ENV === 'production') {
    securityConfig = {
        nonce: true,
        sri: true,
        ssg: { hashScripts: true },
        headers: {
            crossOriginEmbedderPolicy: 'unsafe-none',
            contentSecurityPolicy: {
                'default-src': ["'self'", 'https:'],
                'connect-src': ["'self'", 'https:', 'blob:'],
                'style-src': ["'self'", "'unsafe-inline'", 'https:', 'data:'],
                // Nuxt Security substitutes a request nonce for SSR and
                // generates hashes instead for prerendered documents.
                'script-src': [
                    "'self'",
                    "'strict-dynamic'",
                    "'nonce-{{nonce}}'",
                    "'wasm-unsafe-eval'",
                ],
                'script-src-attr': ["'none'"],
                'worker-src': ["'self'", 'blob:'],
                'font-src': ["'self'", 'data:', 'https:'],
                'img-src': ["'self'", 'data:', 'https:', 'blob:'],
                'object-src': ["'none'"],
                'media-src': ["'self'", 'https:', 'blob:'],
            },
            permissionsPolicy: {
                fullscreen: ['self'],
            },
        },
    };
} else {
    securityConfig = {
        headers: {
            crossOriginEmbedderPolicy: 'unsafe-none',
            contentSecurityPolicy: {
                'default-src': [
                    "'self'",
                    'http://localhost:3000',
                    'http://localhost:24678',
                    'http://localhost:8081',
                    'ws:',
                    'https:',
                    '*.wildgracevideo.com',
                ],
                'style-src': [
                    "'self'",
                    "'unsafe-inline'",
                    'http://localhost:3000',
                    'https:',
                    '*.wildgracevideo.com',
                    'fonts.googleapis.com',
                    'data:',
                ],
                'script-src': [
                    "'self'",
                    "'unsafe-inline'",
                    "'unsafe-eval'",
                    'http://localhost:3000',
                    'https:',
                    'connect.facebook.net',
                    'blob:',
                    'http://localhost:3000',
                    'https://www.googletagmanager.com',
                ],
                'script-src-attr': ["'unsafe-inline'"],
                'font-src': [
                    "'self'",
                    'data:',
                    'https:',
                    '*.wildgracevideo.com',
                    'fonts.gstatic.com',
                ],
                'img-src': [
                    "'self'",
                    'localhost:3000',
                    'data:',
                    'https:',
                    '*.wildgracevideo.com',
                    'www.googletagmanager.com',
                ],
                'object-src': [
                    "'self'",
                    'http://localhost:3000',
                    'https:',
                    '*.wildgracevideo.com',
                ],
                'media-src': [
                    "'self'",
                    'http://localhost:3000',
                    'ws:',
                    'https:',
                    '*.wildgracevideo.com',
                    'blob:',
                    'http://localhost:3000',
                ],
                'upgrade-insecure-requests': false,
            },
            permissionsPolicy: {
                fullscreen: ['self', 'http://*.wildgracevideo.com'],
            },
        },
    };
}

const config = {
    css: ['~/assets/css/main.css'],
    features: { inlineStyles: true },
    // Keep data in the document: Nuxt 3's extracted payload cache uses "/"
    // as a storage key for the homepage, which unstorage rejects.
    experimental: {
        payloadExtraction: false,
        defaults: { nuxtLink: { trailingSlash: 'append' as const } },
    },
    nitro: {
        prerender: {
            routes: publicPages,
            crawlLinks: false,
            failOnError: true,
        },
        hooks: {
            // Netlify writes to dist, but Nitro's prerender server can serve stale
            // HTML from a previous local .output build instead of rendering it.
            'prerender:config': (renderer: NitroConfig) => {
                renderer.serveStatic = false;
            },
            'prerender:generate': optimizePage,
        },
    },
    runtimeConfig: {
        videoIndex,
        awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID_WGV,
        awsSecret: process.env.AWS_SECRET_KEY_ID_WGV,
        awsRegion: process.env.AWS_REGION_WGV,
        clientFromEmailAddress: process.env.CLIENT_FROM_EMAIL_ADDRESS,
        nextAuthSecret: process.env.NEXTAUTH_SECRET,
        recaptchaSecret: process.env.RECAPTCHA_SECRET_KEY,
        formsFromEmail: 'carly@wildgracevideo.com',
        formsToEmail: 'carly@wildgracevideo.com',
        stripeSecretKey: process.env.STRIPE_SECRET_KEY,
        sendGridApiKey: process.env.SENDGRID_API_KEY,
        omnisendApiKey: process.env.OMNISEND_API_KEY,
        sendgridWebhookSigningKey: process.env.SENDGRID_WEBHOOK_SIGNING_KEY,
        discoveryCallTemplateId: process.env.DISCOVERY_CALL_TEMPLATE_ID,
        gitProvider: process.env.GIT_PROVIDER || 'github',
        gitProviderClientId: process.env.GITHUB_CLIENT_ID,
        gitProviderClientSecret: process.env.GITHUB_CLIENT_SECRET,
        gitProviderTokenHost:
            process.env.GIT_PROVIDER_TOKEN_HOST || 'https://github.com',
        gitProviderTokenPath:
            process.env.GIT_PROVIDER_TOKEN_PATH || '/login/oauth/access_token',
        gitProviderAuthorizePath:
            process.env.GIT_PROVIDER_AUTHORIZE_PATH || '/login/oauth/authorize',
        gitProviderScopes: process.env.GIT_PROVIDER_SCOPES || 'repo user',
        apiKey: process.env.API_KEY,
        s3MediaBucket: process.env.S3_BUCKET,
        allowedGithubUsers: (process.env.ALLOWED_GITHUB_USERS || '').split(','),
        allowedAuthRedirectHosts: [
            '^localhost:3000$',
            '^localhost$',
            '^www.wildgracevideo.com$',
            '.*wildgracevideo.netlify.app$',
        ],
        public: {
            videoChoices: (existsSync(choicesFile)
                ? JSON.parse(readFileSync(choicesFile, 'utf8'))
                : {}) as Record<string, string>,
            siteUrl: SITE_URL,
            websiteIcon: WEBSITE_ICON,
            recaptchaSiteKey: '6Ld2tkcpAAAAAK052jkIsYcC5L12ih2pumxlA3e8',
            cloudfrontUrl: CLOUDFRONT_URL,
        },
    },
    compatibilityDate: '2025-04-11' as const,
    future: {
        compatibilityVersion: 4 as const,
    },
    colorMode: {
        preference: 'light',
    },
    site: {
        url: SITE_URL,
        name: 'Wild Grace Productions',
        trailingSlash: true,
        defaultLocale: 'en-US',
    },
    app: {
        head: {
            title: 'Wild Grace Productions',
            // Stop parser-created autoplay before hydration on constrained devices.
            script: [
                {
                    innerHTML: `if(navigator.connection?.saveData || matchMedia('(prefers-reduced-motion: reduce)').matches){
                    const guard = new MutationObserver(() => {
                        for(const v of document.querySelectorAll('video[autoplay][data-banner]')){
                            v.autoplay=false; v.preload='none'; v.pause();
                        }
                    });
                    guard.observe(document,{childList:true,subtree:true});
                    document.addEventListener('DOMContentLoaded',()=>guard.disconnect(),{once:true});
                }`,
                },
            ],
            meta: [
                {
                    name: 'viewport',
                    content: 'width=device-width, initial-scale=1',
                },
                { charset: 'utf-8' },
            ],
            link: [
                {
                    rel: 'icon',
                    type: 'image/x-icon',
                    href: CLOUDFRONT_URL + '/Website-Main/wgvp-favicon.ico',
                },
                { rel: 'apple-touch-icon', sizes: '180x180', href: APP_ICON },
                { rel: 'manifest', href: ANDROID_SITE_MANIFEST_URL },
                {
                    rel: 'preconnect',
                    href: 'https://content.wildgracevideo.com',
                    crossorigin: 'anonymous' as const,
                },
            ],
        },
    },
    security: securityConfig,
    postcss: {
        plugins: {
            // https://github.com/nuxt/nuxt/issues/22257#issuecomment-1667578345
            cssnano:
                process.env.NODE_ENV === 'production'
                    ? {
                          preset: [
                              'default',
                              { discardComments: { removeAll: true } },
                          ],
                      }
                    : (false as const), // disable cssnano when not in production
        },
    },
    vite: {
        server: {
            hmr: {
                overlay: false,
            },
        },
    },
    devtools: { enabled: process.env.NODE_ENV !== 'production' },
    sitemap: {
        xslTips: process.env.NODE_ENV !== 'production',
        exclude: [
            '/privacy-policy',
            '/terms',
            '/purchase-success',
            '/admin/*',
            '/admin',
            '/api',
            '/api/*',
            '/links',
        ],
        xsl: false as const,
        sources: ['/api/__sitemap__/urls'],
        excludeAppSources: true as const,
    },
    routeRules: {
        // Never cache HTML containing a per-request nonce.
        '/**': { isr: false },
        ...Object.fromEntries(
            publicPages.map((path) => [path, { isr: false, prerender: true }])
        ),
        '/admin/**': { isr: false },
        '/admin/media': { ssr: false },
        '/api/**': { isr: false },
        '/links': { robots: 'noindex, follow' },
        '/portfolio/*': { robots: 'noindex, follow' },
        ...Object.fromEntries(
            Object.entries(legacyRedirects).map(([from, to]) => [
                from,
                { redirect: { to, statusCode: 301 } },
            ])
        ),
    },
    robots: {
        disallow: ['/admin', '/admin/*', '/api', '/api/*'],
    },
    content: {},
    image: {
        domains: ['content.wildgracevideo.com'],
        provider: 'cloudfrontProvider',
        providers: {
            cloudfrontProvider: {
                name: 'cloudfrontProvider',
                provider: '~/providers/cloudfront-provider.ts',
                options: {
                    baseURL: CLOUDFRONT_URL + '/images',
                },
            },
        },
    },
    gtag: {
        enabled: process.env.NODE_ENV === 'production',
        initMode: 'manual' as const,
        id: GA_MEASUREMENT_ID,
    },
    modules: [
        '@nuxt/ui',
        '@nuxt/image',
        '@nuxt/scripts',
        'nuxt-security',
        'nuxt-gtag',
        'nuxt-schema-org',
        '@nuxtjs/robots',
        '@nuxtjs/sitemap',
        '@nuxt/content',
    ],
};

export default defineNuxtConfig(config);
