<template>
    <div
        class="bg-website-tertiary text-website-off-white flex flex-col-reverse items-center px-4 py-16 lg:flex-row lg:px-16"
    >
        <FileOrVideo
            parent-class="pointer-events-none z-0 cursor-default mx-auto lg:my-16 my-4 shrink-0"
            class="rendering-crisp-edges aspect-square h-56 w-56 rounded-[50%] object-cover object-center"
            :file="testimonial.file"
            sizes="224px"
            :with-sound-control="false"
        />
        <div class="max-w-2xl">
            <Markdown
                :markdown-string="`### ${testimonial.author}`"
                component-class="no-default-format mx-4 text-center lg:text-4xl text-2xl subheading-font"
            />
            <Markdown
                :markdown-string="`${testimonial.comment}`"
                component-class="mx-auto text-center lg:py-12 py-8"
            />
        </div>
    </div>
</template>

<script lang="ts" setup>
    import type { CmsAboutTestimonial } from '~~/shared/types/cms';

    defineProps<{
        testimonial: CmsAboutTestimonial;
    }>();
</script>
