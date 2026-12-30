export function useLoopVisibility(
    element: Ref<HTMLVideoElement | undefined>,
    auto: boolean,
    prepare: () => void,
    play: () => Promise<void>
) {
    const blocked = ref(!auto);
    let visible = false;
    let suspended = false;
    let paused = false;
    let near: IntersectionObserver | undefined;
    let viewport: IntersectionObserver | undefined;
    const active = () => visible && !suspended && !paused && !blocked.value;
    function pause() {
        const video = element.value;
        if (active() && !document.hidden && video?.paused && !video.ended)
            paused = true;
    }
    function playing() {
        paused = false;
        if ((!visible || suspended) && viewport) element.value?.pause();
    }
    function suspend() {
        suspended = true;
        element.value?.pause();
    }
    function restore() {
        if (document.hidden) return;
        suspended = false;
        if (active() && element.value?.paused) void play();
    }
    function visibilityChanged() {
        if (document.hidden) suspend();
        else restore();
    }
    onMounted(() => {
        const video = element.value!;
        const connection = (
            navigator as Navigator & { connection?: { saveData?: boolean } }
        ).connection;
        blocked.value ||=
            !!connection?.saveData ||
            matchMedia('(prefers-reduced-motion: reduce)').matches;
        video.autoplay = false;
        if (blocked.value) video.pause();
        near = new IntersectionObserver(
            (entries) => {
                if (!entries.some((entry) => entry.isIntersecting)) return;
                near?.disconnect();
                prepare();
            },
            { rootMargin: '200px' }
        );
        near.observe(video);
        if (!auto) return;
        suspended = document.hidden;
        window.addEventListener('pagehide', suspend);
        window.addEventListener('pageshow', restore);
        document.addEventListener('visibilitychange', visibilityChanged);
        video.addEventListener('pause', pause);
        video.addEventListener('playing', playing);
        viewport = new IntersectionObserver((entries) => {
            visible = entries[entries.length - 1].isIntersecting;
            if (!visible) video.pause();
            else if (active()) void play();
        });
        viewport.observe(video);
    });
    onBeforeUnmount(() => {
        visible = false;
        suspended = true;
        window.removeEventListener('pagehide', suspend);
        window.removeEventListener('pageshow', restore);
        document.removeEventListener('visibilitychange', visibilityChanged);
        near?.disconnect();
        viewport?.disconnect();
        element.value?.removeEventListener('pause', pause);
        element.value?.removeEventListener('playing', playing);
        element.value?.pause();
    });
    return { blocked, active };
}
