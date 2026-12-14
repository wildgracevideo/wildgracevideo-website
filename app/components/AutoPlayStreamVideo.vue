<template>
    <div :class="[$attrs.class, 'relative grid']">
        <video
            :id="videoId"
            ref="videoElement"
            class="col-start-1 row-start-1 h-full w-full object-cover object-center"
            :class="{ 'pointer-events-auto': controlsVisible }"
            :muted="muted"
            loop
            disablePictureInPicture
            playsinline
            :controls="controlsVisible"
            :title="title"
            @playing="hasPlayed = true"
        >
            <SchemaOrgVideo
                :name="title"
                :url="video"
                :content-url="video"
                :upload-date="publicationDate"
                :description="description"
                :thumbnail-url="thumbnail"
            />
        </video>
        <ResponsiveImage
            v-if="!hasPlayed"
            :src="thumbnail"
            :fallback-width="fallbackWidth"
            alt=""
            :sizes="sizes"
            :loading="eagerPoster ? 'eager' : 'lazy'"
            :fetchpriority="eagerPoster ? 'high' : undefined"
            class="pointer-events-none relative col-start-1 row-start-1 h-full w-full object-cover"
        />
        <button
            v-if="!hasPlayed && (!autoPlay || needsInteraction)"
            type="button"
            class="pointer-events-auto absolute inset-0 flex items-center justify-center"
            :aria-label="`Play ${title || 'video'}`"
            :disabled="starting"
            @click="start"
        >
            <span
                class="flex h-16 w-16 items-center justify-center rounded-full bg-black/50"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="white"
                    class="h-8 w-8 translate-x-0.5"
                >
                    <path d="M8 5v14l11-7z" />
                </svg>
            </span>
        </button>
    </div>
    <button
        v-if="withSoundControl"
        :class="`relative ${soundControlBottomClass} z-10 float-right mr-4 ml-auto h-8 w-8 cursor-pointer ${textColorClass} md:h-10 md:w-10`"
        @click="muted = !muted"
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

    defineOptions({ inheritAttrs: false });
    const props = withDefaults(
        defineProps<{
            title: string;
            description: string;
            thumbnailImage?: string;
            video: string;
            publicationDate: string;
            withSoundControl?: boolean;
            soundControlBottomClass?: string;
            videoId?: string;
            textColorClass?: string;
            showControls?: boolean;
            autoPlay?: boolean;
            eagerPoster?: boolean;
            sizes?: string;
            fallbackWidth?: number;
        }>(),
        {
            thumbnailImage: undefined,
            fallbackWidth: undefined,
            videoId: undefined,
            soundControlBottomClass: 'bottom-12',
            textColorClass: 'text-website-off-white',
            autoPlay: true,
            sizes: 'xs:100vw sm:100vw md:80vw lg:80vw xl:80vw 2xl:80vw',
        }
    );

    const thumbnail = computed(
        () =>
            props.thumbnailImage ||
            props.video
                .replace('videos/', 'images/')
                .replace('.mpd', '.0000000.jpg')
    );
    const videoElement = ref<HTMLVideoElement>();
    const muted = ref(props.autoPlay);
    const hasPlayed = ref(false);
    const needsInteraction = ref(false);
    const starting = ref(false);
    const controlsVisible = computed(
        () =>
            hasPlayed.value &&
            (props.showControls || !props.autoPlay || needsInteraction.value)
    );
    const stream = useStreamPlayer();
    let ready = false;
    let observer: IntersectionObserver | undefined;

    async function start() {
        const element = videoElement.value;
        if (!element || starting.value) return;
        starting.value = true;
        try {
            if (!ready) ready = await stream.load(element, props.video);
            if (ready && element === videoElement.value) await element.play();
        } catch (error) {
            needsInteraction.value = true;
            if (
                !(
                    error instanceof DOMException &&
                    error.name === 'NotAllowedError'
                )
            ) {
                console.error('Could not play stream:', error);
            }
        } finally {
            starting.value = false;
        }
    }

    onMounted(() => {
        if (!props.autoPlay) return;
        observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    observer?.disconnect();
                    void start();
                }
            },
            { rootMargin: '200px' }
        );
        observer.observe(videoElement.value!);
    });
    onBeforeUnmount(() => observer?.disconnect());
</script>
