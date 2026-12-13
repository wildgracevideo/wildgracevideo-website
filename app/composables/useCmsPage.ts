export async function useCmsPage<T>(stem: string) {
    const { data, error } = await useAsyncData(stem, () =>
        queryCollection('content').where('stem', '=', stem).first()
    );
    if (error.value) throw error.value;
    if (!data.value?.meta) {
        throw createError({
            statusCode: 404,
            statusMessage: 'Page Not Found',
            fatal: import.meta.client,
        });
    }
    return data.value.meta as T;
}
