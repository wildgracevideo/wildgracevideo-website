// https://nuxt.com/docs/api/configuration/nuxt-config
import type { NitroConfig } from 'nitropack';
import { readdirSync } from 'node:fs';
import { optimizePage } from './build/optimize-page';
import { contentRoutes, pagePath } from './shared/lib/content-routes';

const publicPages = [
    '/',
    '/about',
    '/services',
    '/portfolio',
    '/shop',
    '/privacy-policy',
    '/terms',
    ...Object.keys(contentRoutes).flatMap((collection) =>
        readdirSync(new URL(`./content/${collection}/`, import.meta.url))
            .filter((name) => name.endsWith('.md'))
            .map((name) => pagePath(`${collection}/${name.slice(0, -3)}`))
    ),
];

const SITE_URL = process.env.URL || 'https://www.wildgracevideo.com';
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
        headers: {
            crossOriginEmbedderPolicy: 'unsafe-none', // TODO: Look into this
            contentSecurityPolicy: {
                'default-src': ["'self'", 'https:', '*.wildgracevideo.com'],
                'connect-src': [
                    "'self'",
                    'https:',
                    '*.wildgracevideo.com',
                    'fonts.googleapis.com',
                    'connect.facebook.net',
                    'fonts.gstatic.com',
                    'github.com',
                    'api.github.com',
                    'www.googletagmanager.com',
                ],
                'style-src': [
                    "'self'",
                    "'unsafe-inline'",
                    'https:',
                    '*.wildgracevideo.com',
                    'fonts.googleapis.com',
                    'data:',
                ],
                'script-src': [
                    "'self'",
                    "'unsafe-inline'",
                    "'unsafe-eval'",
                    'https:',
                    '*.wildgracevideo.com',
                    'connect.facebook.net',
                    'blob:',
                    'https://*.wildgracevideo.com',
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
                    'data:',
                    'https:',
                    '*.wildgracevideo.com',
                    'www.googletagmanager.com',
                ],
                'object-src': ["'self'", 'https:', '*.wildgracevideo.com'],
                'media-src': [
                    "'self'",
                    'https:',
                    '*.wildgracevideo.com',
                    'blob:',
                    '*.wildgracevideo.com',
                ],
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
    experimental: { payloadExtraction: false },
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
        awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID_WGV,
        awsSecret: process.env.AWS_SECRET_KEY_ID_WGV,
        awsRegion: process.env.AWS_REGION_WGV,
        clientFromEmailAddress: process.env.CLIENT_FROM_EMAIL_ADDRESS,
        nextAuthSecret: process.env.NEXTAUTH_SECRET,
        recaptchaSecret: process.env.RECAPTCHA_SECRET_KEY,
        formsFromEmail: 'carly@wildgracevideo.com',
        formsToEmail: 'carly@wildgracevideo.com',
        stripeSecretKey: process.env.STRIPE_SECRET_KEY,
        // This is needed as nuxt content is storing a live price
        stripePriceOverride:
            process.env.NODE_ENV !== 'production'
                ? process.env.STRIPE_PRICE_ID
                : '',
        stripeReelIdeasPriceId: process.env.STRIPE_REEL_IDEAS_PRICE_ID,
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
            siteUrl: SITE_URL,
            websiteIcon: WEBSITE_ICON,
            recaptchaSiteKey: '6Ld2tkcpAAAAAK052jkIsYcC5L12ih2pumxlA3e8',
            cloudfrontUrl: CLOUDFRONT_URL,
            reelVideo: {
                mp4Uri: '/wgv-reel-2024-h264.mp4',
                mpegDashFolder: 'wgv-reel-2024-mpeg-dash',
                mpegDashManifestFileName: 'wgv-reel-2024-h264_dash.mpd',
                hlsUri: '/wgv-reel-2024-hls/wgv-reel-2024.m3u8',
            },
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
    },
    app: {
        head: {
            title: 'Wild Grace Videography',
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
            '/get-started',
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
        '/**': { isr: true }, // Build once and cache
        ...Object.fromEntries(
            publicPages.map((path) => [path, { isr: false, prerender: true }])
        ),
        '/get-started': { ssr: false },
        '/admin/**': { isr: false },
        '/admin/media': { ssr: false },
        '/api/**': { isr: false },
        '/case-study-2/**': {
            redirect: { to: '/case-study/**', statusCode: 301 },
        },
        '/case-study/van-essential': {
            redirect: { to: '/case-studies/van-essential', statusCode: 301 },
        },
        '/product/**': {
            redirect: { to: '/products/**', statusCode: 301 },
        },
        '/service-landing-page/**': {
            redirect: { to: '/service-overview/**', statusCode: 301 },
        },
        '/30-day-video-transformation': {
            redirect: {
                to: '/products/30-day-video-transformation',
                statusCode: 301,
            },
        },
        '/video-transformation-for-interior-designers': {
            redirect: {
                to: '/products/video-transformation-for-interior-designers',
                statusCode: 301,
            },
        },
        '/video-content-that-converts': {
            redirect: {
                to: '/services/video-content-that-converts',
                statusCode: 301,
            },
        },
        '/social-media-packages': {
            redirect: {
                to: '/services/social-media-packages',
                statusCode: 301,
            },
        },
        '/who-we-are': {
            redirect: {
                to: '/about',
                statusCode: 301,
            },
        },
        '/behind-the-scenes': {
            redirect: {
                to: '/about',
                statusCode: 301,
            },
        },
    },
    robots: {
        disallow: ['/admin', '/admin/*', '/api', '/api/*', '/links'],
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
