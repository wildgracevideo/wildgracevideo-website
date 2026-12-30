// A browser can clear its native poster as soon as play() is called, before
// decoding has caught up. Keep the cover until two frames advance.
export function useVideoCover(element: Ref<HTMLVideoElement | undefined>) {
    const hasPlayed = ref(false);
    let frameId: number | undefined;

    function stopWatching() {
        const video = element.value;
        if (frameId !== undefined) video?.cancelVideoFrameCallback(frameId);
        frameId = undefined;
        video?.removeEventListener('timeupdate', revealOnProgress);
    }

    function revealOnProgress() {
        const video = element.value;
        if (!video || video.paused || video.seeking || video.readyState < 3)
            return;
        stopWatching();
        hasPlayed.value = true;
    }

    function onPlaying() {
        const video = element.value;
        if (!video || hasPlayed.value || frameId !== undefined) return;
        if (!video.requestVideoFrameCallback) {
            video.addEventListener('timeupdate', revealOnProgress);
            return;
        }
        let firstTime: number | undefined;
        frameId = video.requestVideoFrameCallback(function reveal(_, frame) {
            if (firstTime === undefined || frame.mediaTime === firstTime) {
                firstTime = frame.mediaTime;
                frameId = video.requestVideoFrameCallback(reveal);
                return;
            }
            frameId = undefined;
            hasPlayed.value = true;
        });
    }

    // Native autoplay may have started before hydration.
    onMounted(() => {
        const video = element.value;
        if (video && !video.paused && video.readyState >= 3) onPlaying();
    });
    onBeforeUnmount(stopWatching);
    return { hasPlayed, onPlaying };
}
