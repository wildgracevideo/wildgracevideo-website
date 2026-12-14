<template>
    <img
        :sizes="variants.sizes"
        :srcset="variants.srcset"
        :src="fallback"
        :alt="alt"
    />
</template>

<script setup lang="ts">
    const props = withDefaults(
        defineProps<{
            src: string;
            alt?: string;
            sizes?: string;
            fallbackWidth?: number;
        }>(),
        { fallbackWidth: 1280, alt: '', sizes: undefined }
    );
    const image = useImage();
    const variants = computed(() =>
        image.getSizes(props.src, { sizes: props.sizes })
    );
    // Keep Nuxt Image's full DPR range. Only cap the non-responsive src.
    const fallback = computed(() => {
        const fixed = props.sizes?.match(/^(\d+)px$/);
        return image(props.src, {
            width: fixed ? Number(fixed[1]) : props.fallbackWidth,
        });
    });
</script>
