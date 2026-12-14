// The loader has no DOM of its own. Mount it with the form rather than
// hydrating an empty component before the page content.
export function useRecaptchaLoader() {
    const { recaptchaSiteKey } = useRuntimeConfig().public;

    function load() {
        if (document.getElementById('recaptcha-loader')) return;
        const script = document.createElement('script');
        script.id = 'recaptcha-loader';
        script.src = `https://www.google.com/recaptcha/api.js?render=${recaptchaSiteKey}`;
        script.defer = true;
        document.body.appendChild(script);
    }

    onMounted(() => {
        window.addEventListener('scroll', load, { once: true, passive: true });
        window.addEventListener('focusin', load, { once: true });
    });
    onBeforeUnmount(() => {
        window.removeEventListener('scroll', load);
        window.removeEventListener('focusin', load);
    });
}
