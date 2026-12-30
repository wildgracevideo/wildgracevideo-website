<template>
    <nav
        v-if="links.length"
        aria-label="Video production by industry"
        class="flex flex-wrap justify-center gap-x-8 gap-y-3 px-4 text-center underline underline-offset-4"
    >
        <NuxtLink v-for="link in links" :key="link.to" :to="link.to">
            {{ link.label }}
        </NuxtLink>
    </nav>
</template>

<script setup lang="ts">
    import { pagePath } from '~~/shared/lib/content-routes';
    import type { CmsServiceLandingPage } from '~~/shared/types/cms';

    const props = defineProps<{ industries?: string[] }>();

    // Share the small link list between the page and footer. Filter per instance.
    const { data } = await useAsyncData('industry-navigation', async () => {
        const pages = await queryCollection('content')
            .where('stem', 'LIKE', 'service-landing-page/%')
            .select('stem', 'meta')
            .all();
        return pages
            .map(({ stem, meta }) => {
                const page = meta as unknown as CmsServiceLandingPage;
                return {
                    path: page.path,
                    to: `${pagePath(stem)}/`,
                    label: page.navigationLabel?.trim() || page.pageTitle,
                    visible: page.includeInNavigation !== false,
                    order: page.navigationOrder ?? 100,
                };
            })
            .sort(
                (a, b) =>
                    a.order - b.order || a.label.localeCompare(b.label, 'en')
            );
    });

    const links = computed(() =>
        (data.value ?? []).filter((link) =>
            props.industries
                ? props.industries.includes(link.path)
                : link.visible
        )
    );
</script>
