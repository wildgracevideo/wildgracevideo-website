<template>
    <img
        :width="width"
        :height="height"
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
            width?: number | string;
            height?: number | string;
        }>(),
        {
            fallbackWidth: 1280,
            alt: '',
            sizes: undefined,
            width: undefined,
            height: undefined,
        }
    );
    const image = useImage();
    // Use the Nuxt Image provider without NuxtImg's inline SSR onerror handler.
    const variants = computed(() =>
        image.getSizes(props.src, {
            sizes: props.sizes,
            modifiers:
                !props.sizes && props.width
                    ? {
                          width: Number(props.width),
                          height: Number(props.height) || undefined,
                      }
                    : {},
        })
    );
    // Keep Nuxt Image's full DPR range. Only cap the non-responsive src.
    const fallback = computed(() => {
        const fixed = props.sizes?.match(/^(\d+)px$/);
        return image(props.src, {
            width: fixed
                ? Number(fixed[1])
                : Number(props.width) || props.fallbackWidth,
        });
    });
</script>
