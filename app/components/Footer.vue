<template>
    <footer
        class="bg-website-background relative z-50 overflow-hidden pt-8 pb-8"
    >
        <p class="mb-6 text-center text-xl">CARLY KREIGER</p>
        <address class="mx-4 text-center text-xs italic">
            <a href="tel:+12039063837">203.906.3837</a> |
            <a href="mailto:carly@wildgracevideo.com"
                >carly@wildgracevideo.com</a
            >
            | Denver, CO
        </address>
        <IndustryLinks
            v-if="!$route.path.match(/^\/portfolio\/.+/)"
            class="mt-6 text-sm"
        />
        <div class="mx-auto mt-4 w-fit text-xs">
            <NuxtLink class="mr-4" to="/privacy-policy"
                >Privacy Policy</NuxtLink
            >
            <NuxtLink to="/terms">Terms of Use</NuxtLink>
        </div>
        <SocialMediaIcons
            icon-fill="rgb(var(--color-website-primary))"
            class="mx-auto mt-8 -mb-8"
            :icon-size="80"
        />
    </footer>
</template>
