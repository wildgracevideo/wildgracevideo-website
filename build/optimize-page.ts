import type { Nitro, PrerenderRoute } from 'nitropack';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export function optimizePage(route: PrerenderRoute, nitro: Nitro) {
    if (!route.fileName?.endsWith('.html') || !route.contents) return;

    // Nuxt 3 can link shared component CSS even when it's already inline.
    // Keep the client manifest intact for SPA navigation and client-only pages.
    route.contents = route.contents.replace(
        /<head\b[^>]*>[\s\S]*?<\/head>/i,
        (head) => {
            const styles = new Set(
                Array.from(
                    head.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi),
                    (m) => m[1]?.trim()
                )
            );
            return head.replace(
                /<link\b[^>]*rel="stylesheet"[^>]*>/gi,
                (link) => {
                    const file = link.match(
                        /href="(\/_nuxt\/[\w.-]+\.css)"/
                    )?.[1];
                    if (!file || link.includes('media=')) return link;
                    // Nitro copies client files to publicDir after prerendering.
                    const path = join(
                        nitro.options.buildDir,
                        'dist/client',
                        file
                    );
                    if (!existsSync(path)) return link;
                    const css = readFileSync(path, 'utf8').trim();
                    return styles.has(css) ? '' : link;
                }
            );
        }
    );
}
