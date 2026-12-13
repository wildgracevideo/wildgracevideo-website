<template>
    <main
        class="mx-auto flex min-h-dvh max-w-3xl flex-col items-center justify-center gap-8 px-6 py-12 text-center"
    >
        <NuxtImg
            :src="config.public.websiteIcon"
            alt="Wild Grace Videography"
            width="140"
            height="90"
        />
        <div class="flex w-full items-center gap-4">
            <hr class="flex-1 border-current" />
            <span class="subheading-font tracking-widest">{{
                error.statusCode
            }}</span>
            <hr class="flex-1 border-current" />
        </div>
        <h1 class="heading-font text-5xl md:text-7xl">{{ title }}</h1>
        <p class="max-w-md">
            {{
                missing
                    ? 'The page you’re looking for may have moved. Explore our latest work or head back home.'
                    : 'We couldn’t load this page. Please try again in a moment.'
            }}
        </p>
        <div class="subheading-font flex flex-wrap justify-center gap-6">
            <a class="rounded-xl border-2 border-current px-5 py-2" href="/"
                >Back home</a
            >
            <a class="px-2 py-2 underline underline-offset-4" href="/portfolio"
                >View portfolio</a
            >
        </div>
    </main>
</template>

<script setup lang="ts">
    import type { NuxtError } from '#app';

    const props = defineProps<{ error: NuxtError }>();
    const config = useRuntimeConfig();
    const missing = computed(() => props.error.statusCode === 404);
    const title = computed(() =>
        missing.value ? 'This page is out of frame' : 'Something went wrong'
    );
    useSeoMeta({
        title: () => `${title.value} | Wild Grace Videography`,
        robots: 'noindex',
    });
    useHead({ htmlAttrs: { lang: 'en' } });
</script>

<style>
    @import '~/assets/css/main.css';
</style>
