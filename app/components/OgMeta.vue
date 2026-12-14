<template>
    <Meta name="description" :content="description" />
    <Meta property="og:description" :content="description" />
    <Meta name="twitter:description" :content="description" />
    <Meta name="twitter:title" :content="title" />
    <Meta property="og:title" :content="title" />
    <Meta property="og:url" :content="canonicalUrl" />
    <Meta name="twitter:url" :content="canonicalUrl" />
    <Meta property="og:type" content="website" />
    <Meta name="twitter:domain" :content="`${siteUrl.substring(8)}`" />
    <Meta property="og:image" :content="iconLocation" />
    <Meta property="og:image:type" content="image/webp" />
    <Meta property="og:image:width" content="1200" />
    <Meta property="og:image:height" content="630" />
    <Meta property="twitter:image" :content="iconLocation" />
    <Link rel="canonical" :href="canonicalUrl" />
    <SchemaOrgBreadcrumb
        v-if="parent"
        :item-list-element="[
            { name: 'Home', item: `${siteUrl}/` },
            parent,
            { name: title, item: canonicalUrl },
        ]"
    />
</template>

<script setup lang="ts">
    const runtimeConfig = useRuntimeConfig();
    const siteUrl = runtimeConfig.public.siteUrl as string;
    const route = useRoute();
    const canonicalUrl = computed(
        () => `${siteUrl}${route.path.replace(/\/+$/, '')}/`
    );
    const parent = computed(() => {
        if (route.path.startsWith('/service-overview/'))
            return { name: 'Services', item: `${siteUrl}/services/` };
        if (/^\/case-stud(y|ies)\//.test(route.path))
            return { name: 'Portfolio', item: `${siteUrl}/portfolio/` };
        if (route.path.startsWith('/products/'))
            return { name: 'Shop', item: `${siteUrl}/shop/` };
    });
    const props = defineProps<{
        description: string;
        title: string;
        icon?: string;
    }>();
    const iconName = props.icon || runtimeConfig.public.websiteIcon;
    let iconLocation = runtimeConfig.public.siteUrl;
    if (!iconName.startsWith('https')) {
        if (!iconName.startsWith('/')) {
            iconLocation += '/';
        }
        iconLocation += iconName;
    } else {
        iconLocation = iconName;
    }
    iconLocation += '?width=1200&height=630&format=webp';
    useHead({
        title: props.title,
    });
</script>
