<template>
    <Html lang="en">
        <SchemaOrgOrganization
            name="Wild Grace Productions" :logo="runtimeConfig.public.websiteIcon" :same-as="[
            'https://www.instagram.com/wildgracevideo/',
            'https://www.facebook.com/wildgracevideo/',
            'https://www.linkedin.com/company/wild-grace-videography/about/',
            'https://www.tiktok.com/@wildgracevideo',
            'https://www.youtube.com/@carlykreiger4352',
        ]" />
        <SchemaOrgWebSite
    name="Wild Grace Productions" :url="siteUrl"
            description="Wild Grace Productions is a Denver, Colorado-based video production company that produces creative and memorable video content to make your business stand out." />
        <NuxtLayout>
            <NuxtPage />
        </NuxtLayout>
    </Html>
</template>

<script setup lang="ts">
const runtimeConfig = useRuntimeConfig();
let siteUrl = runtimeConfig.public.siteUrl;
siteUrl = siteUrl.endsWith('/') ?
    siteUrl.slice(0, -1) :
    siteUrl;

if (import.meta.client && import.meta.env.PROD) {
    const nuxtApp = useNuxtApp();
    const { initialize } = useGtag();
    const pixel = useScriptMetaPixel({
        id: '7800015660048842',
        scriptOptions: { trigger: 'manual', warmupStrategy: 'dns-prefetch' },
    });
    onNuxtReady(() => {
        const loadAnalytics = () => {
            nuxtApp.runWithContext(() => initialize());
            void pixel.load();
        };
        if (document.readyState === 'complete') loadAnalytics();
        else window.addEventListener('load', loadAnalytics, { once: true });
    });
}
</script>
