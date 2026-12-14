<template>
    <video
        :id="videoId"
        ref="videoElement"
        :class="`${$attrs.class as string}`"
        :muted="autoPlay"
        preload="none"
        loop
        disablePictureInPicture
        playsinline
        :poster="poster"
        :title="title"
    >
        <source
            :src="video"
            :type="video.endsWith('.webm') ? 'video/webm' : 'video/mp4'"
        />
    </video>
    <button
        v-if="withSoundControl"
        :class="`relative ${soundControlBottomClass} z-10 float-right mr-4 ml-auto h-8 w-8 cursor-pointer ${textColorClass} md:h-10 md:w-10`"
        @click="toggleMute"
    >
        <span class="sr-only">{{
            muted ? 'Unmute Video Audio' : 'Mute Video Audio'
        }}</span>
        <SpeakerXMarkIcon v-if="muted" />
        <SpeakerWaveIcon v-else />
    </button>
</template>

<script setup lang="ts">
    import {
        SpeakerWaveIcon,
        SpeakerXMarkIcon,
    } from '@heroicons/vue/24/outline';

    const videoElement = ref<HTMLVideoElement>();

    const props = withDefaults(
        defineProps<{
            title: string;
            description: string;
            thumbnailImage: string | undefined;
            video: string;
            publicationDate: string;
            withSoundControl?: boolean;
            soundControlBottomClass?: string;
            videoId?: string;
            textColorClass?: string;
            autoPlay?: boolean;
            lazyPoster?: boolean;
        }>(),
        {
            soundControlBottomClass: 'bottom-12',
            videoId: '',
            textColorClass: 'text-website-off-white',
            autoPlay: true,
        }
    );

    useVideoSchema(props);
    const muted = ref(props.autoPlay);
    const img = useImage();
    const posterWidth = ref(props.lazyPoster ? 0 : 1280);
    const poster = computed(() =>
        props.thumbnailImage && posterWidth.value
            ? img(props.thumbnailImage, {
                  width: posterWidth.value,
              })
            : undefined
    );
    let observer: IntersectionObserver | undefined;

    function toggleMute() {
        muted.value = !muted.value;
        if (videoElement.value) videoElement.value.muted = muted.value;
    }

    onMounted(() => {
        function handleIntersection(entries: IntersectionObserverEntry[]) {
            entries.map((entry: IntersectionObserverEntry) => {
                if (entry.isIntersecting) {
                    if (props.lazyPoster) {
                        const width =
                            entry.boundingClientRect.width *
                            window.devicePixelRatio;
                        posterWidth.value =
                            [320, 512, 640, 832].find(
                                (size) => size >= width
                            ) ?? 832;
                    }
                    if (props.autoPlay) {
                        videoElement.value!.play();
                    }
                    observer?.unobserve(entry.target);
                }
            });
        }

        observer = new IntersectionObserver(handleIntersection, {
            rootMargin: '200px',
        });
        observer.observe(videoElement.value!);
    });
    onBeforeUnmount(() => observer?.disconnect());
</script>
