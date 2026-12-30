<template>
    <div
        class="relative grid h-full grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)]"
    >
        <video
            :id="videoId"
            ref="videoElement"
            :class="[
                'col-start-1 row-start-1',
                $attrs.class,
                { 'pointer-events-auto!': showControls || blocked },
            ]"
            :muted="muted"
            :data-banner="priority || undefined"
            :autoplay="priority && autoPlay && !blocked"
            :controls="showControls || blocked"
            :src="mobile ? undefined : video"
            :width="priority ? 1920 : undefined"
            :height="priority ? 1080 : undefined"
            preload="none"
            loop
            disablePictureInPicture
            playsinline
            :poster="poster"
            :title="title"
            @error="recover()"
            @playing="onPlaying"
            @play="starting = true"
            @pause="starting = false"
        >
            <template v-if="mobile && !attempted">
                <source
                    :src="mobile"
                    media="(max-width: 767px)"
                    type="video/mp4"
                />
                <source :src="video" type="video/mp4" @error="recover(true)" />
            </template>
        </video>
        <img
            v-if="
                poster &&
                !hasPlayed &&
                (starting || (!showControls && !blocked))
            "
            :src="poster"
            :class="$attrs.class"
            class="pointer-events-none! z-1 col-start-1 row-start-1"
            alt=""
        />
    </div>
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
    const { hasPlayed, onPlaying } = useVideoCover(videoElement);
    const starting = ref(false);

    const props = withDefaults(
        defineProps<{
            title: string;
            description: string;
            thumbnailImage: string | undefined;
            video: string;
            mobile?: string;
            publicationDate: string;
            withSoundControl?: boolean;
            soundControlBottomClass?: string;
            videoId?: string;
            textColorClass?: string;
            autoPlay?: boolean;
            lazyPoster?: boolean;
            priority?: boolean;
            fallback?: string;
            showControls?: boolean;
        }>(),
        {
            soundControlBottomClass: 'bottom-12',
            videoId: '',
            textColorClass: 'text-website-off-white',
            autoPlay: true,
            fallback: undefined,
            mobile: undefined,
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
    const stream = useStreamPlayer();
    if (props.priority && poster.value) {
        useHead({
            link: [
                {
                    rel: 'preload',
                    as: 'image',
                    href: poster.value,
                    fetchpriority: 'high',
                },
            ],
        });
    }
    const attempted = ref(false);
    const { blocked, active } = useLoopVisibility(
        videoElement,
        props.autoPlay,
        prepare,
        play
    );

    function toggleMute() {
        muted.value = !muted.value;
        if (videoElement.value) videoElement.value.muted = muted.value;
    }

    function prepare() {
        const element = videoElement.value;
        if (element && props.lazyPoster && !posterWidth.value) {
            const width = element.clientWidth * window.devicePixelRatio;
            posterWidth.value =
                [320, 512, 640, 832].find((size) => size >= width) ?? 832;
        }
    }

    async function play() {
        prepare();
        try {
            await videoElement.value?.play();
        } catch (error) {
            if (error instanceof DOMException && error.name === 'AbortError')
                return;
            if (videoElement.value?.error) await recover();
            else blocked.value = true;
        }
    }

    async function recover(sourcesExhausted = false) {
        const element = videoElement.value;
        if (!element || attempted.value || element.error?.code === 1) return;
        if (!sourcesExhausted && !element.error) return;
        if (!props.fallback) {
            blocked.value = true;
            return;
        }
        attempted.value = true;
        await nextTick();
        if (element !== videoElement.value) return;
        element.removeAttribute('src');
        element.load();
        try {
            if ((await stream.load(element, props.fallback)) && active())
                await element.play();
        } catch {
            blocked.value = true;
        }
    }
    onMounted(() => {
        const element = videoElement.value;
        if (element?.error) void recover();
        else if (
            props.mobile &&
            element?.networkState === HTMLMediaElement.NETWORK_NO_SOURCE
        )
            void recover(true);
    });
</script>
