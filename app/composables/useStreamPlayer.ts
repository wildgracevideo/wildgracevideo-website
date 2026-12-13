type ConnectionHint = {
    saveData?: boolean;
    downlink?: number;
    effectiveType?: string;
};

async function importShaka() {
    const { default: shaka } = await import('shaka-player');
    shaka.polyfill.installAll();
    return shaka;
}

let library: ReturnType<typeof importShaka> | undefined;

function initialBandwidth() {
    const { connection } = navigator as Navigator & {
        connection?: ConnectionHint;
    };
    if (
        window.innerWidth < 1024 ||
        connection?.saveData ||
        ['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? '')
    ) {
        return 350_000;
    }
    const desktopEstimate = 10_000_000;
    const downlink = Math.min(connection?.downlink || 10, 10) * 1_000_000;
    if (downlink <= 1_000_000 || downlink === desktopEstimate) return downlink;

    // Chrome can report a conservative downlink before it has sampled this
    // connection. A recent, uncached app download can already demonstrate HD
    // headroom. Include request latency in the rate, and exclude cache hits.
    const since = performance.now() - 10_000;
    const downloads = performance.getEntriesByType(
        'resource'
    ) as PerformanceResourceTiming[];
    const fastDownload = downloads.some(
        (entry) =>
            entry.name.startsWith(`${location.origin}/_nuxt/`) &&
            entry.responseEnd >= since &&
            entry.transferSize > 100_000 &&
            entry.duration > 0 &&
            (entry.encodedBodySize * 8_000) / entry.duration >= desktopEstimate
    );
    return fastDownload ? desktopEstimate : downlink;
}

export function useStreamPlayer() {
    let player: shaka.Player | undefined;
    let generation = 0;
    let detached = Promise.resolve();

    function stop() {
        generation++;
        if (player) {
            detached = player.destroy();
            player = undefined;
        }
    }

    onScopeDispose(stop);

    async function load(element: HTMLVideoElement, url: string) {
        stop();
        const current = generation;
        try {
            library ??= importShaka().catch((error) => {
                library = undefined;
                throw error;
            });
            const shaka = await library;
            await detached;
            if (current !== generation) return false;

            player = new shaka.Player();
            player.configure({
                abr: {
                    enabled: true,
                    defaultBandwidthEstimate: initialBandwidth(),
                    useNetworkInformation: false,
                },
                streaming: { bufferingGoal: 6, rebufferingGoal: 1 },
                manifest: { dash: { ignoreMinBufferTime: true } },
            });
            await player.attach(element);
            if (current !== generation) return false;
            await player.load(url);
            return current === generation;
        } catch (error) {
            if (current !== generation) return false;
            stop();
            throw error;
        }
    }

    return { load, stop };
}
