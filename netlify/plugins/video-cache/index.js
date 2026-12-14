const file = '.cache/video-probes.json';

export async function onPreBuild({ utils }) {
    try {
        await utils.cache.restore(file);
    } catch (error) {
        console.warn('Rebuilding video cache:', error.message);
    }
}

export async function onPostBuild({ utils }) {
    try {
        await utils.cache.save(file);
    } catch (error) {
        console.warn('Could not save video cache:', error.message);
    }
}
