export function responsiveBackground(src: string) {
    const url = src.split('?')[0];
    return {
        '--mobile-bg': `url('${url}?format=auto&width=1024')`,
        '--desktop-bg': `url('${url}?format=webp&width=2000')`,
    };
}
