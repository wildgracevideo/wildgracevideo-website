<template>
    <OgMeta :title="pageTitle" :description="description" />
    <SchemaOrgWebPage :name="pageTitle" />
    <h1 class="heading-font mb-8 text-center text-4xl">{{ heading }}</h1>
    <div
        v-if="categoryLabels"
        role="group"
        aria-label="Filter portfolio by category"
        class="subheading-font flex flex-wrap justify-center gap-x-6 gap-y-2 px-4 text-sm sm:text-base"
    >
        <button
            v-for="(label, category) in { all: 'All', ...categoryLabels }"
            :key="category"
            type="button"
            class="min-h-11 cursor-pointer border-b-2 px-1 uppercase transition-colors"
            :class="
                activeCategory === category
                    ? 'border-current'
                    : 'border-transparent hover:border-current'
            "
            :aria-pressed="activeCategory === category"
            @click="activeCategory = category"
        >
            {{ label }}
        </button>
    </div>
    <div
        class="subheading-font mx-0 mb-16 grid grid-cols-1 gap-1.5 sm:mx-8 xl:grid-cols-2"
        :class="categoryLabels ? 'mt-8' : 'mt-16'"
    >
        <section
            v-for="(item, index) in filteredVideos"
            :id="
                categoryLabels &&
                item.videoInfo?.video?.includes('/ATTA_Elevate_Denver_Promo_')
                    ? 'elevate-denver'
                    : undefined
            "
            :key="item.pagePath || item.videoInfo?.video || item.title"
            class="w-full"
            :class="{ 'portfolio-item': categoryLabels }"
        >
            <NuxtLink
                v-if="item.pagePath"
                class="group relative block h-full cursor-pointer"
                :to="item.pagePath"
                no-prefetch
            >
                <span
                    v-if="item.title"
                    class="text-website-off-white absolute top-1/2 left-1/2 z-10 -translate-x-1/2 text-center font-bold opacity-100 group-hover:opacity-0"
                    >{{ item.title }}</span
                >
                <ResponsiveImage
                    v-if="item.videoInfo"
                    :fallback-width="960"
                    :src="item.videoInfo.thumbnailImage"
                    :alt="item.videoInfo.seoDescription"
                    class="aspect-video h-full w-full object-cover object-center brightness-50 duration-300 ease-linear hover:brightness-100"
                    :sizes="thumbnailSizes"
                    :loading="index === 0 ? 'eager' : 'lazy'"
                    :fetchpriority="index === 0 ? 'high' : undefined"
                />
            </NuxtLink>
            <ImagePreviewLazyVideo
                v-else-if="item.videoInfo"
                :video="item.videoInfo"
                :video-title="item.title"
                :sizes="thumbnailSizes"
                :priority="index === 0"
            />
        </section>
    </div>
</template>

<script setup lang="ts">
    import type { CmsPortfolio } from '~~/shared/types/cms';

    export interface Portfolio {
        pageTitle: string;
        description: string;
        heading: string;
        categoryLabels?: CmsPortfolio['categoryLabels'];
        videos: {
            categories?: string[];
            videoInfo?: VideoInfo | null;
            title: string;
            pagePath?: string | null;
        }[];
    }

    const props = defineProps<Portfolio>();
    const activeCategory = ref('all');
    const filteredVideos = computed(() =>
        activeCategory.value === 'all'
            ? props.videos
            : props.videos.filter(
                  (item) => item.categories?.includes(activeCategory.value)
              )
    );

    const thumbnailSizes =
        'xs:100vw 412:100vw sm:100vw md:100vw lg:100vw 1279:100vw xl:50vw 2xl:50vw 1920:50vw';
</script>

<style scoped>
    @media (prefers-reduced-motion: no-preference) {
        .portfolio-item {
            animation: fade-in 200ms ease-out;
        }
    }

    @keyframes fade-in {
        from {
            opacity: 0;
        }
    }
</style>
