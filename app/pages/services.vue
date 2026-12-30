<template>
    <OgMeta
        :title="page.title"
        :description="page.description"
        :icon="hero.image"
    />
    <div class="services-page text-website-tertiary -mt-8">
        <section class="hero backdrop flex items-center">
            <ResponsiveImage
                :src="hero.image"
                alt=""
                class="object-[50%_62%]"
                :sizes="backgroundSizes"
                fetchpriority="high"
            />
            <div>
                <h1>
                    <span class="uppercase">{{ hero.heading }}</span>
                    <em v-if="hero.accent" class="block">{{ hero.accent }}</em>
                </h1>
                <p class="max-w-[32em] text-pretty">{{ hero.description }}</p>
                <NuxtLink class="project-button" :to="projectButton.path">
                    {{ projectButton.label }} <ArrowUpRightIcon />
                </NuxtLink>
            </div>
        </section>

        <section
            class="work grid items-baseline gap-y-8 md:grid-cols-[1fr_auto]"
        >
            <h2>
                {{ services.heading }}
                <em v-if="services.accent">{{ services.accent }}</em>
            </h2>
            <NuxtLink
                :to="services.portfolioPath"
                class="portfolio-link order-last mx-auto md:order-none md:mx-0"
            >
                {{ services.portfolioLabel }} <ArrowUpRightIcon />
            </NuxtLink>
            <div
                class="col-span-full grid gap-x-[3.6vw] gap-y-12 md:grid-cols-2 lg:gap-y-[4.7vw]"
            >
                <NuxtLink
                    v-for="item in services.items"
                    :key="item.pagePath"
                    :to="item.pagePath"
                    :aria-label="item.linkLabel"
                    class="group flex flex-col items-start"
                >
                    <div
                        class="mb-5 aspect-video w-full overflow-hidden md:mb-6 md:aspect-[1.92]"
                    >
                        <ResponsiveImage
                            :src="item.image"
                            :alt="item.alt"
                            sizes="xs:88vw sm:88vw md:42vw lg:42vw xl:42vw 2xl:660px"
                            :fallback-width="832"
                            loading="lazy"
                            class="size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                        />
                    </div>
                    <h3>{{ item.title }}</h3>
                    <p class="mt-3 mb-4 max-w-[56ch] text-pretty">
                        {{ item.description }}
                    </p>
                    <span class="case-link mt-auto group-hover:border-current"
                        >{{ item.linkLabel }} <ArrowUpRightIcon
                    /></span>
                </NuxtLink>
            </div>
        </section>

        <IndustryLinks class="mb-16" />
        <section
            class="process bg-website-tertiary grid items-center gap-12 lg:grid-cols-[0.82fr_1fr] lg:gap-[9%]"
        >
            <div
                class="relative aspect-[1.08] w-[93%] sm:aspect-[1.55] lg:aspect-[4/5] lg:w-full"
            >
                <ResponsiveImage
                    :src="process.image"
                    :alt="process.alt"
                    sizes="xs:82vw sm:82vw md:82vw lg:36vw xl:36vw 2xl:560px"
                    loading="lazy"
                    class="absolute inset-0 size-full object-cover object-[50%_47%]"
                />
                <ResponsiveImage
                    :src="process.stamp"
                    alt=""
                    sizes="xs:20vw sm:20vw md:20vw lg:10vw xl:10vw 2xl:150px"
                    loading="lazy"
                    class="bg-website-background absolute -right-[7%] bottom-[7.5%] aspect-square w-[26%] -rotate-10 rounded-full object-contain p-[1%] lg:-right-[11%]"
                />
            </div>
            <div>
                <h2 class="mb-5">
                    {{ process.heading }}
                    <em v-if="process.accent">{{ process.accent }}</em>
                </h2>
                <p>{{ process.description }}</p>
                <ol
                    class="divide-website-off-white/30 border-website-off-white/30 mt-8 divide-y border-t"
                >
                    <li
                        v-for="(step, index) in process.steps"
                        :key="step.title"
                        class="grid grid-cols-[2.5em_1fr] py-5 last:pb-0 lg:grid-cols-[3em_1fr]"
                    >
                        <span aria-hidden="true" class="step-number">{{
                            String(index + 1).padStart(2, '0')
                        }}</span>
                        <div>
                            <h3 class="mb-2">{{ step.title }}</h3>
                            <p>{{ step.description }}</p>
                        </div>
                    </li>
                </ol>
            </div>
        </section>

        <figure class="text-center">
            <svg
                viewBox="0 0 36 30"
                class="fill-website-primary mx-auto mb-6 w-8"
                aria-hidden="true"
            >
                <path
                    d="M14 1C5 6 1 13 1 20a7 7 0 1 0 8-7c1-4 3-7 7-10zM33 1C24 6 20 13 20 20a7 7 0 1 0 8-7c1-4 3-7 7-10z"
                />
            </svg>
            <blockquote class="mx-auto max-w-[23em] text-balance">
                {{ testimonial.comment }}
            </blockquote>
            <figcaption
                class="mt-7 text-[0.68rem] font-semibold tracking-[0.15em] uppercase"
            >
                {{ testimonial.author }} <span class="mx-2 opacity-60">/</span>
                {{ testimonial.company }}
            </figcaption>
        </figure>

        <section class="closing backdrop text-center text-balance">
            <ResponsiveImage
                :src="closing.image"
                alt=""
                :sizes="backgroundSizes"
                loading="lazy"
                class="object-[50%_58%]"
            />
            <h2>
                {{ closing.heading }}
                <em v-if="closing.accent" class="max-md:block">{{
                    closing.accent
                }}</em>
            </h2>
            <p class="mx-auto mt-6 max-w-[36em]">{{ closing.description }}</p>
            <NuxtLink class="project-button mx-auto" :to="projectButton.path">
                {{ projectButton.label }} <ArrowUpRightIcon />
            </NuxtLink>
        </section>
    </div>
</template>

<script setup lang="ts">
    import { ArrowUpRightIcon } from '@heroicons/vue/24/outline';
    import type { CmsServices } from '~~/shared/types/cms';

    definePageMeta({ layout: 'no-contact' });

    const backgroundSizes =
        'xs:100vw 412:100vw sm:100vw md:100vw lg:100vw xl:100vw 2xl:100vw 1920:100vw';
    const page = await useCmsPage<CmsServices>('services/services');
    const { hero, projectButton, services, process, testimonial, closing } =
        page;
</script>

<style scoped>
    .services-page {
        --paper: rgb(var(--color-website-background));
        --moss: #62613b;
        line-height: 1.68;
        overflow-wrap: anywhere;
    }
    section,
    figure {
        padding: clamp(4rem, 7.4vw, 7.75rem) max(6.4vw, (100vw - 1350px) / 2);
    }
    h1,
    h2,
    h3 {
        font:
            200 clamp(2.5rem, 5.2vw, 5.3rem) / 1.08 'Stylish Aesthetic',
            serif;
        letter-spacing: -0.018em;
    }
    em,
    blockquote,
    .step-number {
        font:
            italic 430 1.12em/0.98 'Cormorant Garamond',
            serif;
        letter-spacing: -0.026em;
    }
    .backdrop {
        position: relative;
        isolation: isolate;
        background: rgb(var(--color-website-tertiary));
        color: var(--paper);
        font-size: clamp(0.94rem, 1.15vw, 1.125rem);
    }
    .backdrop > img,
    .backdrop::before {
        position: absolute;
        inset: 0;
        z-index: -2;
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    .backdrop::before {
        content: '';
        z-index: -1;
        background: linear-gradient(
                90deg,
                #101409bd,
                #15180d82 34%,
                #0d0f0414 76%
            ),
            linear-gradient(0deg, #1213087d, transparent 40%);
    }
    .hero {
        min-height: clamp(520px, min(70svh, 49vw), 755px);
        padding-block: clamp(62px, 6vw, 105px);
    }
    h1 {
        font-size: clamp(3.8rem, 6.65vw, 6.625rem);
        line-height: 1;
        letter-spacing: 0.006em;
        margin-bottom: 1.7rem;
    }
    .project-button,
    .portfolio-link,
    .case-link {
        display: flex;
        align-items: center;
        width: fit-content;
        gap: 0.8rem;
        font:
            600 0.72rem/1.5 Montserrat,
            sans-serif;
        text-transform: uppercase;
        letter-spacing: 0.105em;
    }
    a svg {
        width: 1.1rem;
        flex-shrink: 0;
    }
    .project-button {
        margin-top: 2rem;
        padding: 1rem 1.5rem;
        gap: 1.4rem;
        border-radius: 9px;
        background: var(--paper);
        color: rgb(var(--color-website-tertiary));
    }
    .project-button:hover {
        background: rgb(var(--color-website-accent));
    }
    .work {
        padding-top: clamp(3.25rem, 5.7vw, 6rem);
    }
    .work em,
    .portfolio-link,
    .case-link,
    figcaption {
        color: var(--moss);
    }
    .portfolio-link,
    .case-link {
        padding-bottom: 0.25rem;
        border-bottom: 1px solid currentColor;
    }
    .case-link {
        font-size: clamp(0.8125rem, 1vw, 0.9375rem);
        font-weight: 550;
        text-transform: none;
        letter-spacing: normal;
        gap: 0.5rem;
        border-color: #76744a80;
    }
    .work h3 {
        font-size: clamp(1.95rem, 3vw, 3.125rem);
    }
    .work p,
    .process p {
        font-size: clamp(0.93rem, 1.06vw, 1.0625rem);
    }
    .process {
        color: var(--paper);
    }
    .process h2 {
        font-size: clamp(2.6rem, 4.65vw, 4.875rem);
    }
    .process h3 {
        font-size: clamp(1.625rem, 2vw, 2.125rem);
    }
    .process p {
        color: #e5e0cd;
        text-wrap: pretty;
    }
    .step-number {
        color: rgb(var(--color-website-off-white));
        font-size: 1.55rem;
    }
    blockquote {
        font-size: clamp(1.7rem, 3.1vw, 3.0625rem);
        line-height: 1.18;
    }
    .closing {
        padding-block: clamp(86px, 9.25vw, 175px);
    }
    .closing::before {
        background: linear-gradient(#19190f69, #1516089e);
    }
    @media (width < 48rem) {
        .hero {
            min-height: clamp(416px, 58svh, 530px);
            padding-block: 55px;
        }
        .hero::before {
            background: linear-gradient(90deg, #121709b8, #1c1d1473);
        }
        .hero > img {
            object-position: 58% 50%;
        }
        h1 {
            font-size: 10.95vw;
            margin-bottom: 1.4rem;
        }
        .project-button {
            padding: 0.9rem 1.1rem;
            font-size: 0.66rem;
            gap: 0.9rem;
        }
    }
</style>
