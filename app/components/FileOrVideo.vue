<template>
    <div :key="$.vnode.key || undefined" :class="parentClass">
        <AutoPlayVideo
            v-if="file.file.endsWith('mp4') || file.file.endsWith('webm')"
            :key="file.file"
            :video="file.file"
            :description="file.seoDescription"
            :title="file.seoTitle"
            :thumbnail-image="file.thumbnailImage"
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
                v-if="file.seoDescription"
                :name="file.seoTitle"
                :url="file.file"
                :description="file.seoDescription"
            />
        </template>
    </div>
</template>

<script setup lang="ts">
    import type { FileInfo } from '~~/shared/types/cms';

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
    withDefaults(defineProps<FileConfig>(), {
        autoPlay: true,
        isLazy: true,
        width: undefined,
        height: undefined,
        fallbackWidth: undefined,
        sizes: undefined,
        parentClass: undefined,
    });

    defineOptions({
        inheritAttrs: false,
    });
</script>
