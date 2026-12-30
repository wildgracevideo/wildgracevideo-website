// Run after nuxt build. Check prerendered HTML before hydration or interaction.
import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync } from 'node:fs';
import { load } from 'js-yaml';

const root = '.output/public';
const read = (path) => readFileSync(path, 'utf8');
let videos = 0;
for (const path of globSync(`${root}/**/index.html`)) {
    const html = read(path);
    for (const [video] of html.matchAll(/<video\b[^>]*>[\s\S]*?<\/video>/g)) {
        videos++;
        assert.match(video, /<(?:video|source)\b[^>]* src="[^"]+"/, path);
        assert.match(video, /preload="none"/, path);
        for (const [, asset] of video.matchAll(/(?:poster|src)="(\/[^"]+)"/g))
            assert.ok(existsSync(root + asset), `${path}: missing ${asset}`);
    }
    for (const [image] of html.matchAll(/<img\b[^>]*>/g))
        assert.match(image, / alt(?:[ =>])/, path);
}
assert.ok(videos, 'Build the site before checking its videos');

for (const path of [
    ...globSync('content/service-landing-page/*.md'),
    'content/case-study-2/hotel-teatro.md',
]) {
    const page = load(read(path).split(/^---\s*$/m)[1]);
    const route = page.overviewVideo ? 'case-study' : 'service-overview';
    const html = read(`${root}/${route}/${page.path}/index.html`);
    const media = page.overviewVideo
        ? [
              page.overviewVideo,
              ...page.btsFiles,
              ...page.problemProcessResultSection.files,
          ]
        : [
              page.fileInfo,
              page.overview.fileInfo,
              ...page.files,
              ...page.callsToAction.map((cta) => cta.fileInfo),
          ];
    for (const item of media) {
        if (!/\.(png|jpe?g|webp|avif)$/i.test(item.file)) continue;
        const alt = item.seoDescription
            ?.replaceAll('&', '&amp;')
            .replaceAll('"', '&quot;');
        assert.ok(
            alt && html.includes(`alt="${alt}"`),
            `${path}: ${item.file}`
        );
    }
}
console.log(`Verified ${videos} video sources and image alt attributes.`);
