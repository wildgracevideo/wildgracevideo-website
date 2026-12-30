<template>
    <div
        ref="player"
        class="fullscreen:bg-black relative grid w-full min-w-0 place-items-center"
    >
        <button
            v-if="!hasPlayed"
            type="button"
            class="group relative z-10 col-start-1 row-start-1 block w-full cursor-pointer disabled:cursor-wait"
            :disabled="videoPlaying"
            :aria-label="`Play ${videoTitle || video.seoTitle}`"
            @click="videoClick"
        >
            <span
                class="text-website-off-white absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 px-4 font-bold drop-shadow-md"
            >
                <PlayIcon class="h-10 w-10" aria-hidden="true" />
                {{ videoTitle }}
            </span>
            <ResponsiveImage
                :fallback-width="960"
                :src="thumbnailImageResolved"
                alt=""
                class="w-full brightness-50 duration-300 ease-linear hover:brightness-100"
                :class="`${aspectRatio} ${imageClass}`"
                :sizes="sizes"
                :loading="priority ? 'eager' : 'lazy'"
                :fetchpriority="priority ? 'high' : undefined"
            />
        </button>
        <video
            v-show="videoPlaying"
            ref="videoElement"
            class="col-start-1 row-start-1 w-full cursor-pointer"
            :class="`${aspectRatio} ${videoClass}`"
            loop
            playsinline
            controls
            preload="none"
            :title="video.seoTitle"
            @playing="onPlaying"
            @playing.once="trackPlay"
        >
            <StreamSource :video="video.video" />
        </video>
        <button
            type="button"
            class="absolute top-4 right-4 z-20 hidden rounded-full bg-black/60 px-4 py-2 text-white [:fullscreen>&]:block"
            @click="exitFullscreen"
        >
            Exit fullscreen
        </button>
    </div>
</template>

<script setup lang="ts">
    import { PlayIcon } from '@heroicons/vue/24/outline';
    import type { VideoInfo } from '~~/shared/types/cms';

    const props = withDefaults(
        defineProps<{
            video: VideoInfo;
            videoTitle?: string;
            videoClass?: string;
            imageClass?: string;
            sizes: string;
            priority?: boolean;
            fullScreenClick?: boolean;
            aspectRatio?: string;
        }>(),
        {
            videoTitle: undefined,
            videoClass: '',
            imageClass: '',
            fullScreenClick: true,
            aspectRatio: 'aspect-video',
        }
    );

    useVideoSchema({
        video: props.video.video,
        title: props.video.seoTitle,
        description: props.video.seoDescription,
        publicationDate: props.video.publicationDate,
        thumbnailImage: props.video.thumbnailImage,
    });
    const videoPlaying = ref(false);
    const { gtag } = useGtag();
    function trackPlay() {
        if (props.videoTitle)
            gtag('event', 'portfolio_video_play', {
                video_title: props.videoTitle,
            });
    }

    const videoElement = ref<
        HTMLVideoElement & { webkitEnterFullscreen?: () => void }
    >();
    const stream = useStreamPlayer();
    const player = ref<HTMLDivElement>();
    const { hasPlayed, onPlaying } = useVideoCover(videoElement);

    function exitFullscreen() {
        if (player.value && document.fullscreenElement === player.value)
            void document.exitFullscreen();
    }

    const thumbnailImageResolved = !props.video.thumbnailImage
        ? props.video.video
              .replace('videos/', 'images/')
              .replace('.mpd', '.0000000.jpg')
        : props.video.thumbnailImage;

    async function videoClick() {
        videoPlaying.value = true;
        await nextTick();
        const element = videoElement.value;
        if (!element) return;
        const container = player.value;
        if (props.fullScreenClick && container?.requestFullscreen) {
            // Include the preview while the first segment loads.
            void container.requestFullscreen().catch(() => {});
        }
        try {
            if (!(await stream.load(element, props.video.video))) return;
            await element.play();
            if (props.fullScreenClick && !container?.requestFullscreen) {
                element.webkitEnterFullscreen?.();
            }
        } catch (error) {
            exitFullscreen();
            videoPlaying.value = false;
            if (
                error instanceof DOMException &&
                (error.name === 'NotAllowedError' ||
                    error.name === 'AbortError')
            )
                return;
            console.error('Could not play preview:', error);
            stream.stop();
        }
    }
</script>
