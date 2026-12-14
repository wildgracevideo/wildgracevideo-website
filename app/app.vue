<template>
    <Html lang="en">
        <SchemaOrgOrganization
            name="Wild Grace Productions"
            :logo="runtimeConfig.public.websiteIcon"
            telephone="+12039063837"
            email="carly@wildgracevideo.com"
            :address="{
                '@type': 'PostalAddress',
                addressLocality: 'Denver',
                addressRegion: 'CO',
                addressCountry: 'US',
            }"
            :same-as="[
                'https://www.instagram.com/wildgracevideo/',
                'https://www.facebook.com/wildgracevideo/',
                'https://www.linkedin.com/company/wild-grace-videography/about/',
                'https://www.tiktok.com/@wildgracevideo',
                'https://www.youtube.com/@carlykreiger4352',
            ]"
        />
        <SchemaOrgWebSite
            name="Wild Grace Productions"
            :url="`${runtimeConfig.public.siteUrl}/`"
            description="Wild Grace Productions is a Denver, Colorado-based video production company that produces creative and memorable video content to make your business stand out."
        />
        <NuxtLayout>
            <NuxtPage />
        </NuxtLayout>
    </Html>
</template>

<script setup lang="ts">
    const runtimeConfig = useRuntimeConfig();

    if (import.meta.client && import.meta.env.PROD) {
        const nuxtApp = useNuxtApp();
        const { initialize, gtag } = useGtag();
        const route = useRoute();
        const pixel = useScriptMetaPixel({
            id: '7800015660048842',
            scriptOptions: {
                trigger: 'manual',
                warmupStrategy: 'dns-prefetch',
            },
        });
        onNuxtReady(() => {
            const loadAnalytics = () => {
                nuxtApp.runWithContext(() => initialize());
                watch(
                    () => route.path,
                    (path) => {
                        if (/^\/case-stud(y|ies)\//.test(path)) {
                            gtag('event', 'case_study_view', {
                                case_study: path,
                            });
                        }
                    },
                    { immediate: true }
                );
                document.addEventListener(
                    'click',
                    (event) => {
                        if (!(event.target instanceof Element)) return;
                        const link = event.target.closest('a');
                        if (!link) return;
                        if (link.protocol === 'mailto:')
                            gtag('event', 'email_click');
                        else if (link.protocol === 'tel:')
                            gtag('event', 'phone_click');
                        else if (
                            link.origin === location.origin &&
                            /^\/get-started\/?$/.test(link.pathname)
                        )
                            gtag('event', 'contact_click');
                    },
                    true
                );
                void pixel.load();
            };
            if (document.readyState === 'complete') loadAnalytics();
            else window.addEventListener('load', loadAnalytics, { once: true });
        });
    }
</script>
