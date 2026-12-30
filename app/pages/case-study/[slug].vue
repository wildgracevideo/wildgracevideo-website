<template>
    <OgMeta
        :title="seoTitle"
        :description="seoDescription"
        :icon="caseStudyData.webpagePreviewFile"
    />
    <SchemaOrgWebPage :name="seoTitle" />
    <section class="bg-website-tertiary text-website-off-white -mt-10 pb-12">
        <h1
            class="heading-font mx-auto pt-24 text-center text-4xl underline decoration-[0.75px] underline-offset-[3rem] md:text-6xl"
        >
            {{ pageTitle }}
        </h1>
        <h2 class="mx-auto my-24 w-[60%] text-center">{{ pageSubtitle }}</h2>
        <div class="mx-auto mb-12 w-[90%] md:w-[70%]">
            <AutoPlayStreamVideo
                :title="overviewVideo.seoTitle"
                :description="overviewVideo.seoDescription"
                :thumbnail-image="overviewVideo.thumbnailImage"
                eager-poster
                sizes="xs:90vw 412:90vw sm:90vw md:70vw lg:70vw xl:70vw 2xl:70vw"
                :publication-date="overviewVideo.publicationDate"
                :video="overviewVideo.video"
                :with-sound-control="false"
                :auto-play="false"
                video-id="overview-video"
                class="mb-12 h-full w-full object-cover object-center"
            />
        </div>
        <div
            class="grid w-full grid-cols-1 flex-wrap gap-2 px-2 pb-8 md:grid-cols-3"
        >
            <FileOrVideo
                v-for="file in caseStudyData.btsFiles"
                :key="file.seoTitle"
                parent-class="relative z-0 cursor-default h-64"
                class="h-full w-full object-cover object-center"
                :file="file"
                :fallback-width="800"
                sizes="xs:96vw 412:96vw sm:98vw md:32vw lg:32vw xl:33vw 2xl:33vw"
                :with-sound-control="false"
                :auto-play="false"
            />
        </div>
    </section>
    <section
        class="text-website-off-black bg-website-off-white grid grid-cols-1 md:grid-cols-2"
    >
        <div>
            <div
                v-for="item in problemProcessResults"
                :key="item.title"
                class="mx-auto mt-24 text-center"
            >
                <h3 class="heading-font mb-16 text-2xl">{{ item.title }}</h3>
                <p class="mx-auto w-3/4">{{ item.description }}</p>
            </div>
            <DefaultButton
                title="BOOK A CALL"
                class="mx-auto my-12 md:my-24"
                to="/get-started"
            />
        </div>
        <div class="flex flex-col gap-32 py-32">
            <FileOrVideo
                v-for="file in caseStudyData.problemProcessResultSection.files"
                :key="file.seoTitle"
                :parent-class="`relative z-0 cursor-default mx-auto ${
                    file.isVertical
                        ? 'aspect-photo w-1/2'
                        : 'aspect-video w-3/4'
                }`"
                class="h-full w-full object-cover object-center"
                :file="file"
                :fallback-width="800"
                :sizes="
                    file.isVertical
                        ? 'xs:50vw 412:50vw sm:50vw md:25vw lg:25vw xl:25vw 2xl:25vw'
                        : 'xs:75vw 412:75vw sm:75vw md:38vw lg:38vw xl:38vw 2xl:38vw'
                "
                :with-sound-control="false"
                :show-controls="true"
                :auto-play="false"
            />
        </div>
    </section>
    <TestimonialOverview
        v-if="
            caseStudyData.testimonialSection &&
            caseStudyData.testimonialSection.length > 0
        "
        :testimonial="caseStudyData.testimonialSection[0]!"
        class="w-full"
    />
    <section
        v-if="btsVideo"
        class="bg-website-primary text-website-off-white pb-12 md:pb-24"
    >
        <MarkdownHeaderWithLine
            :header-markdown="`### behind the scenes`"
            class="pt-12 pb-32 pl-12"
        />
        <div class="mx-auto mb-12 w-[90%] md:w-[70%]">
            <FileOrVideo
                :file="btsVideo"
                :with-sound-control="false"
                :show-controls="true"
                :auto-play="false"
                video-id="bts-video"
                class="h-full w-full object-cover object-center"
            />
        </div>
        <div class="flex w-full flex-row justify-center">
            <DefaultButton
                title="BACK TO PORTFOLIO"
                to="/portfolio"
                :light="true"
            />
        </div>
    </section>
    <IndustryLinks
        v-if="caseStudyData.relatedIndustries?.length"
        :industries="caseStudyData.relatedIndustries"
        class="my-16"
    />
</template>

<script setup lang="ts">
    import type { CmsCaseStudy2 } from '~~/shared/types/cms';

    const route = useRoute();
    const caseStudyData = await useCmsPage<CmsCaseStudy2>(
        `case-study-2/${route.params.slug}`
    );

    const seoTitle = caseStudyData.seoTitle;
    const seoDescription = caseStudyData.seoDescription;
    const pageTitle = caseStudyData.pageTitle;
    const pageSubtitle = caseStudyData.pageSubtitle;
    const overviewVideo = caseStudyData.overviewVideo;

    const btsVideo =
        caseStudyData.btsVideo && caseStudyData.btsVideo.length > 0
            ? caseStudyData.btsVideo[0]
            : null;

    const problemProcessResults = [
        {
            title: 'Problem',
            description: caseStudyData.problemProcessResultSection.problemText,
        },
        {
            title: 'Process',
            description: caseStudyData.problemProcessResultSection.processText,
        },
        {
            title: 'Result',
            description: caseStudyData.problemProcessResultSection.resultText,
        },
    ];
</script>
