<template>
    <div :key="$.vnode.key || undefined" :class="parentClass">
        <AutoPlayVideo
            v-if="
                native ||
                file.file.endsWith('mp4') ||
                file.file.endsWith('webm')
            "
            :key="native || file.file"
            :video="native || file.file"
            :mobile="
                native && priority
                    ? choices[`${placementKey(file)}:mobile`]
                    : undefined
            "
            :priority="priority"
            :fallback="native ? file.file : undefined"
            :show-controls="showControls"
            :description="file.seoDescription"
            :title="file.seoTitle"
            :thumbnail-image="
                file.thumbnailImage ||
                (native
                    ? file.file
                          .replace('/videos/', '/images/')
                          .replace('.mpd', '.0000000.jpg')
                    : undefined)
            "
            :publication-date="file.publicationDate"
            :class="`pointer-events-none cursor-default ${
                $attrs.class as string
            }`"
            :with-sound-control="withSoundControl"
            :auto-play="autoPlay"
        />
        <AutoPlayStreamVideo
            v-else-if="file.file.endsWith('mpd')"
            :key="file.file"
            :sizes="sizes"
            :fallback-width="fallbackWidth"
            :eager-poster="priority"
            :video="file.file"
            :description="file.seoDescription"
            :title="file.seoTitle"
            :thumbnail-image="file.thumbnailImage"
            :publication-date="file.publicationDate"
            :class="`${
                showControls ? '' : 'pointer-events-none cursor-default'
            } ${$attrs.class as string}`"
            :with-sound-control="withSoundControl"
            :show-controls="showControls ?? false"
            :auto-play="autoPlay"
        />
        <template v-else>
            <ResponsiveImage
                :fallback-width="fallbackWidth"
                :width="width"
                :height="height"
                :class="`cursor-default ${$attrs.class as string}`"
                :src="file.file"
                :alt="decorative ? '' : file.seoDescription"
                :sizes="sizes"
                :loading="priority || !isLazy ? 'eager' : 'lazy'"
                :fetchpriority="priority ? 'high' : undefined"
            />
            <SchemaOrgImage
                v-if="!decorative && file.seoDescription"
                :name="file.seoTitle"
                :url="file.file"
                :description="file.seoDescription"
            />
        </template>
    </div>
</template>

<script setup lang="ts">
    import type { FileInfo } from '~~/shared/types/cms';
    import { placementKey } from '~~/shared/lib/playback.mjs';

    export type FileConfig = {
        file: FileInfo;
        sizes?: string;
        fallbackWidth?: number;
        width?: number;
        height?: number;
        isLazy?: boolean;
        priority?: boolean;
        decorative?: boolean;
        withSoundControl?: boolean;
        showControls?: boolean;
        parentClass?: string;
        autoPlay?: boolean;
    };
    const props = withDefaults(defineProps<FileConfig>(), {
        autoPlay: true,
        isLazy: true,
        width: undefined,
        height: undefined,
        fallbackWidth: undefined,
        sizes: undefined,
        parentClass: undefined,
    });
    const choices = useRuntimeConfig().public.videoChoices;
    const native = computed(
        () => props.autoPlay && choices[placementKey(props.file)]
    );

    defineOptions({
        inheritAttrs: false,
    });
</script>
