<template>
    <article
        class="home-page-about-grid-container mx-12 grid grid-cols-1 gap-x-16 lg:grid-cols-2"
    >
        <div class="order-2 lg:order-1">
            <Markdown
                :markdown-string="`## ${titleMarkdown}`"
                component-class="no-default-format strong:font-semibold mb-16 hidden text-4xl lg:block lg:text-5xl heading-font lg:text-left text-center tracking-wider"
            />
            <div
                class="border-website-tertiary -mr-60 hidden border-t lg:block"
            />
            <Markdown
                :markdown-string="textMarkdown"
                component-class="tall-p-margin mt-24"
            />
            <DefaultButton
                :title="aboutMeCta"
                to="/about"
                class="mx-auto mt-16 lg:mx-0"
            />
        </div>
        <div
            class="order-1 flex h-full grow-0 flex-col items-stretch lg:order-2"
        >
            <Markdown
                :markdown-string="`## ${titleMarkdown}`"
                component-class="no-default-format strong:font-semibold mb-12 block text-4xl lg:hidden lg:text-5xl text-center heading-font"
            />
            <div class="relative">
                <FileOrVideo
                    :file="stamp"
                    decorative
                    class="absolute -top-12 -right-12 float-right h-40 w-40 opacity-30 md:-top-28 md:h-60 md:w-60"
                    sizes="md:240px 160px"
                    is-lazy
                />
                <FileOrVideo
                    :file="fileConfig"
                    sizes="xs:75vw 412:78vw sm:85vw md:88vw lg:43vw xl:44vw 2xl:45vw"
                    is-lazy
                    class="aspect-photo mx-auto mb-12 h-[80dvh] object-cover object-center lg:mb-0"
                />
            </div>
        </div>
    </article>
</template>

<script setup lang="ts">
    defineProps<{
        titleMarkdown: string;
        textMarkdown: string;
        fileConfig: FileInfo;
        aboutMeCta: string;
        stamp: FileInfo;
    }>();
</script>
