<template>
    <PortfolioPage
        v-if="portfolio"
        :page-title="portfolio.title"
        :description="portfolio.description"
        :heading="portfolio.heading"
        :category-labels="portfolio.categoryLabels"
        :videos="portfolio.videos"
    />
    <IndustryLinks class="mb-16" />
</template>

<script setup lang="ts">
    import type { CmsPortfolio } from '~~/shared/types/cms';

    const { data } = await useAsyncData('portfolio', () =>
        queryCollection('content')
            .where('stem', '=', 'portfolio/portfolio')
            .first()
    );
    const portfolio = data!.value!.meta as unknown as CmsPortfolio;
</script>
