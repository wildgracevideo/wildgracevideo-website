<template>
    <source :src="source" :type="type" />
</template>

<script setup lang="ts">
    const props = defineProps<{ video: string }>();
    // Publish the same verified playlist as VideoObject and the sitemap.
    // Shaka takes over with the DASH manifest when playback is requested.
    const source = useState(`stream:${props.video}`, () => {
        if (import.meta.server) {
            const config = useRuntimeConfig();
            const url = new URL(props.video, config.public.siteUrl);
            return config.videoIndex[url.href]?.hls ?? props.video;
        }
        return props.video;
    });
    const type = computed(() =>
        source.value.endsWith('.m3u8')
            ? 'application/vnd.apple.mpegurl'
            : 'application/dash+xml'
    );
</script>
