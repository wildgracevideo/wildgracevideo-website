<template>
    <div>
        <h1 class="my-8 ml-8 text-2xl">Media Library</h1>
        <div v-if="currentFolder[0] === 'videos'" class="mx-8 mb-4 text-sm">
            <p>
                Fast start moves MP4 metadata to the front for earlier playback.
                Large files need a smaller encode to reduce file size.
            </p>
            <p v-for="(message, name) in reports" :key="name" role="status">
                {{ name }}: {{ message }}
            </p>
        </div>
        <div
            class="border-website-tertiary my-8 flex w-full flex-row justify-between pl-8 text-lg"
        >
            <div>
                <button
                    v-if="currentFolder.length > 0"
                    class="cursor-hover text-website-primary mr-2 inline underline"
                    @click="() => goUpDirectory()"
                >
                    Back
                </button>
                <h2 class="inline">{{ currentFolder.join('/') || '/' }}</h2>
            </div>
            <div
                v-if="
                    currentFolder.length > 0 &&
                    (currentFolder[0] === 'images' ||
                        currentFolder[0] === 'videos' ||
                        currentFolder[0] === 'svgs' ||
                        currentFolder[0] === 'freebies')
                "
            >
                <UButton
                    color="warning"
                    size="lg"
                    variant="solid"
                    label="Create Folder"
                    class="mr-8"
                    @click="
                        async (_) => {
                            showCreateFolder = true;
                        }
                    "
                />
                <UButton
                    color="success"
                    size="lg"
                    variant="solid"
                    label="Upload"
                    class="mr-8"
                    @click="async (_) => launchUppyModal()"
                />
            </div>
        </div>
        <UTable
            :columns="columns"
            :data="files || []"
            :loading="loading"
            loading-color="success"
            class="min-h-96"
        >
            <template #lastModified-cell="{ row }: { row: TableRow<S3Object> }">
                <span>
                    {{ transformDateTime(row.getValue('lastModified')) }}
                </span>
            </template>

            <template #name-cell="{ row }: { row: TableRow<S3Object> }">
                <button
                    class="text-website-off-black cursor-pointer underline"
                    @click="() => handleNameClick(row.original)"
                >
                    {{ row.getValue('name') }}
                </button>
            </template>

            <template #size-cell="{ row }: { row: TableRow<S3Object> }">
                <span>
                    {{ formatBytes(row.getValue('size')) }}
                </span>
            </template>

            <template #action-cell="{ row }: { row: TableRow<S3Object> }">
                <div class="flex flex-row justify-end">
                    <ClipboardIcon
                        v-if="!row.original.isFolder"
                        class="mr-4 h-6 w-6 cursor-pointer"
                        fill="gray"
                        @click="() => copyToClipboard(row.getValue('name'))"
                    />
                    <TrashIcon
                        v-if="currentFolder.length > 0"
                        class="mx-4 inline h-6 w-6 cursor-pointer"
                        @click="
                            () => {
                                selectedObject = row.original;
                                showDeleteConfirmation = true;
                            }
                        "
                    />
                </div>
            </template>
        </UTable>
        <UModal v-model:open="showCreateFolder">
            <template #content>
                <UCard>
                    <template #header> Folder name </template>
                    <UFormField
                        class="mx-8"
                        label="Folder Name"
                        :error="folderNameError"
                    >
                        <UInput
                            v-model="createFolderName"
                            color="neutral"
                            variant="outline"
                            placeholder="Folder name"
                        />
                    </UFormField>
                    <template #footer>
                        <div class="flex flex-row justify-end">
                            <UButton
                                label="Cancel"
                                color="error"
                                class="ml-auto"
                                @click="showCreateFolder = false"
                            />
                            <UButton
                                class="mx-4"
                                label="Create"
                                color="success"
                                @click="createFolderAction"
                            />
                        </div>
                    </template>
                </UCard>
            </template>
        </UModal>

        <UModal v-model:open="showDeleteConfirmation">
            <template #content>
                <UCard>
                    <template #header>
                        Are you sure you want to delete
                        <b> {{ selectedObject?.name }} </b>?
                        {{
                            selectedObject?.isFolder
                                ? ' \n(Folder must be empty to delete)'
                                : ''
                        }}
                    </template>
                    <span class="float-right my-4">
                        <UButton
                            label="No"
                            color="error"
                            class="mx-4"
                            @click="showDeleteConfirmation = false"
                        />
                        <UButton
                            label="Yes"
                            color="success"
                            @click="deleteAction"
                        />
                    </span>
                </UCard>
            </template>
        </UModal>

        <UModal
            v-model:open="showShakaModal"
            :ui="{
                content:
                    'top-[7dvh] translate-y-0 max-h-[86dvh] overflow-y-auto',
            }"
        >
            <template #content>
                <UCard class="max-h-[85dvh] overflow-y-auto">
                    <template #header> Video preview </template>
                    <video
                        v-if="!copy"
                        ref="videoElement"
                        controls
                        muted
                        disablePictureInPicture
                        playsinline
                        autoplay
                    ></video>
                    <div class="mt-4 space-y-2 text-sm break-all">
                        <p>Stream: {{ selectedVideoFileName }}</p>
                        <p v-if="direct">
                            MP4:
                            <a
                                class="underline"
                                :href="direct"
                                target="_blank"
                                rel="noopener"
                                >{{ direct }}</a
                            >
                        </p>
                        <p role="status">{{ inspection }}</p>
                        <template v-if="original && !copy">
                            <p>
                                This video lacks fast start. Create a copy that
                                starts playing sooner without changing video
                                quality. New eligible uploads are optimized
                                automatically.
                            </p>
                            <UButton
                                :loading="optimizing"
                                label="Optimize existing video for web"
                                @click="makeCopy"
                            />
                        </template>
                        <template v-if="copy">
                            <p>{{ copy.name }}</p>
                            <UButton
                                label="Queue versioned copy for upload"
                                @click="queueCopy"
                            />
                            <video
                                controls
                                playsinline
                                muted
                                :src="preview"
                                aria-label="Optimized copy preview"
                            />
                        </template>
                    </div>
                </UCard>
            </template>
        </UModal>
    </div>
</template>

<script lang="ts" setup>
    import { ClipboardIcon, TrashIcon } from '@heroicons/vue/24/outline';
    import { Uppy } from '@uppy/core';
    import Dashboard from '@uppy/dashboard';
    import AwsS3 from '@uppy/aws-s3';
    import type { TableRow } from '@nuxt/ui';
    import { limits } from '~~/shared/lib/playback.mjs';
    import { prepareUploads } from '~/lib/upload-video.mjs';
    import type { S3Object } from '~~/shared/lib/aws';

    import '@uppy/core/dist/style.min.css';
    import '@uppy/dashboard/dist/style.min.css';

    const columns = [
        { accessorKey: 'name', header: 'Name' },
        { accessorKey: 'lastModified', header: 'Last Modified' },
        { accessorKey: 'size', header: 'Size' },
        { accessorKey: 'action', header: '' },
    ];

    definePageMeta({ middleware: 'auth', layout: 'admin' });
    useHead({
        title: 'WGV Admin | Media',
    });

    const route = useRoute();
    const queryFolder = route.query.folder;
    let folder: string[] = [];
    if (queryFolder && queryFolder !== '/') {
        folder = queryFolder.split('/');
    }
    const currentFolder = ref(folder);

    const runtimeConfig = useRuntimeConfig();

    const loading = ref(true);

    const showDeleteConfirmation = ref(false);
    const showCreateFolder = ref(false);

    const selectedObject: Ref<S3Object | null> = ref(null);

    const files: Ref<S3Object[]> = ref([]);

    const createFolderName = ref('');

    const folderNameError: Ref<string | boolean> = ref(false);

    const showShakaModal = ref(false);

    const selectedVideoFileName = ref('');
    const reports = ref<Record<string, string>>({});
    const direct = ref('');
    const inspection = ref('');
    const original = shallowRef<File>();
    const copy = shallowRef<File>();
    const preview = ref('');
    const optimizing = ref(false);
    let read: AbortController | undefined;
    function resetPreview() {
        read?.abort();
        original.value = copy.value = undefined;
        if (preview.value) URL.revokeObjectURL(preview.value);
        preview.value = direct.value = inspection.value = '';
    }
    watch(showShakaModal, (open) => {
        if (!open) resetPreview();
    });
    onBeforeUnmount(() => {
        resetPreview();
        uppy?.destroy();
    });

    async function inspectExisting(row: S3Object) {
        resetPreview();
        if (!/\.mp4$/i.test(row.name)) return;
        direct.value =
            runtimeConfig.public.cloudfrontUrl +
            '/' +
            [...currentFolder.value, row.name]
                .map(encodeURIComponent)
                .join('/');
        if (!(Number(row.size) < limits.bytes)) {
            inspection.value =
                'Use streaming for this file or upload a smaller encode.';
            return;
        }
        read = new AbortController();
        const { signal } = read;
        try {
            if (!(await $fetch('/api/admin/user', { signal })))
                throw new Error();
            const response = await fetch(direct.value, {
                signal,
                redirect: 'error',
            });
            if (
                !response.ok ||
                Number(response.headers.get('content-length')) !==
                    Number(row.size)
            )
                throw new Error();
            const file = new File([await response.blob()], row.name, {
                type: 'video/mp4',
            });
            const { optimizeVideo } = await import('~/lib/optimize-video.mjs');
            const result = await optimizeVideo(file, false);
            if (signal.aborted) return;
            inspection.value = [result.summary, result.warning].join(' ');
            if (result.canOptimize) original.value = file;
        } catch {
            if (!signal.aborted)
                inspection.value =
                    'Cannot verify browser access or file size. Original retained.';
        }
    }
    async function makeCopy() {
        const source = original.value;
        if (!source || optimizing.value) return;
        optimizing.value = true;
        try {
            const { optimizeVideo } = await import('~/lib/optimize-video.mjs');
            const result = await optimizeVideo(source);
            if (original.value !== source) return;
            inspection.value = [result.summary, result.warning].join(' ');
            if (result.file === source) return;
            const stem = source.name.slice(0, -4).replace(/[^a-z0-9_-]/gi, '_');
            copy.value = new File(
                [result.file],
                `${stem}-web-${crypto.randomUUID()}.mp4`,
                { type: 'video/mp4' }
            );
            preview.value = URL.createObjectURL(copy.value);
        } catch {
            inspection.value = 'Could not create preview. Original retained.';
        } finally {
            optimizing.value = false;
        }
    }
    function queueCopy() {
        if (!copy.value) return;
        uppy.addFile(copy.value);
        showShakaModal.value = false;
        launchUppyModal();
    }

    const { push } = useRouter();

    const fetchFiles = async () => {
        try {
            files.value = [];
            loading.value = true;
            const prefix = currentFolder.value.join('/') + '/';
            const data = await $fetch(
                `/api/admin/media?prefix=${prefix || '/'}`
            );

            files.value = data.filter(
                (it) => it.name !== currentFolder.value.join('/')
            );
        } catch (error) {
            console.error('Error fetching files:', error);
        }
        loading.value = false;
    };

    function transformDateTime(dateString: string) {
        try {
            const localDate = new Date(dateString);
            return new Intl.DateTimeFormat(undefined, {
                timeStyle: 'short',
                dateStyle: 'medium',
            }).format(localDate);
        } catch {
            return dateString;
        }
    }

    async function goUpDirectory() {
        if (currentFolder.value.length > 0) {
            currentFolder.value.pop();
            push({
                query: {
                    folder: currentFolder.value.join('/'),
                },
            });

            await fetchFiles();
        }
    }

    const handleNameClick = (row: S3Object) => {
        if (row.isFolder) {
            handleFolderClick(row.name);
        } else {
            if (currentFolder.value && currentFolder.value[0] === 'videos') {
                selectedVideoFileName.value = getCloudFrontUrl(row.name);
                void inspectExisting(row);
                showShakaModal.value = true;
            } else {
                previewFile(row.name);
            }
        }
    };

    const handleFolderClick = async (folderName: string) => {
        const lastFolderName =
            folderName.replace(/\/$/, '').split('/').pop() ?? '';
        currentFolder.value.push(lastFolderName);
        push({
            query: {
                folder: currentFolder.value.join('/'),
            },
        });
        await fetchFiles();
    };

    function getCloudFrontUrl(fileName: string) {
        let content = runtimeConfig.public.cloudfrontUrl;
        if (currentFolder.value.length > 0) {
            content += '/' + currentFolder.value.join('/');
            if (currentFolder.value[0] === 'videos') {
                const fileNameWithoutPrefix = fileName.replace(/\.[^/.]+$/, '');
                return (
                    content +
                    '/' +
                    fileNameWithoutPrefix.replaceAll(' ', '+') +
                    '/' +
                    fileNameWithoutPrefix +
                    '.mpd'
                );
            }
        }
        return content + '/' + fileName;
    }

    const previewFile = async (file: string) => {
        try {
            await navigateTo(getCloudFrontUrl(file), { external: true });
        } catch (error) {
            console.error('Error previewing file:', error);
        }
    };

    function formatBytes(bytes, decimals = 2) {
        if (!+bytes) {
            return '-';
        }

        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

        const i = Math.floor(Math.log(bytes) / Math.log(k));

        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${
            sizes[i]
        }`;
    }

    let uppy: Uppy;
    function createUppy() {
        const MiB = 0x10_00_00;
        uppy = new Uppy({}).use(Dashboard).use(AwsS3, {
            async getUploadParameters(file) {
                const signS3Response = await $fetch(
                    `/api/admin/media/sign-s3`,
                    {
                        method: 'POST',
                        body: {
                            prefix: folder.join('/'),
                            filename: file.name,
                            contentType: file.type,
                        },
                    }
                );
                return {
                    method: signS3Response.method,
                    url: signS3Response.url,
                    fields: signS3Response.fields, // For presigned PUT uploads, this should be left empty.
                    headers: {
                        'Content-Type': file.type,
                    },
                };
            },
            shouldUseMultipart: (file) =>
                file?.size ? file!.size > 100 * MiB : false,
            async createMultipartUpload(file, signal) {
                signal?.throwIfAborted();

                const metadata = {};

                Object.keys(file.meta || {}).forEach((key) => {
                    if (file.meta[key] != null) {
                        metadata[key] = file.meta[key].toString();
                    }
                });

                try {
                    return await $fetch('/api/admin/media/multipart', {
                        method: 'POST',
                        headers: {
                            accept: 'application/json',
                            'Content-Type': 'application/json',
                        },
                        body: {
                            filename: file.name,
                            prefix: folder.join('/'),
                            type: file.type,
                            metadata,
                        },
                        signal,
                    });
                } catch (e: unknown) {
                    console.error('Failed to created multipart upload', e);
                    throw new Error('Failed to created multipart upload', {
                        cause: e,
                    });
                }
            },
            async abortMultipartUpload(file, { key, uploadId, signal }) {
                const filename = encodeURIComponent(key);
                const uploadIdEnc = encodeURIComponent(uploadId);
                try {
                    return (response = await $fetch(
                        `/api/admin/media/multipart/${uploadIdEnc}?key=${filename}`,
                        {
                            method: 'DELETE',
                            signal,
                        }
                    ));
                } catch (e: unknown) {
                    console.error('Failed to abort multipart upload', e);
                    throw new Error('Failed to abort multipart upload', {
                        cause: e,
                    });
                }
            },
            async signPart(_file, options) {
                const { uploadId, key, partNumber, signal } = options;

                signal?.throwIfAborted();

                if (uploadId == null || key == null || partNumber == null) {
                    throw new Error(
                        'Cannot sign without a key, an uploadId, and a partNumber'
                    );
                }

                const filename = encodeURIComponent(key);
                try {
                    return await $fetch(
                        `/api/admin/media/multipart/${uploadId}/${partNumber}?key=${filename}`,
                        { signal }
                    );
                } catch (e: unknown) {
                    console.error('Failed to signPart', e);
                    throw new Error('Failed to signPart', {
                        cause: e,
                    });
                }
            },
            async listParts(
                _file,
                { key, uploadId }: { key: string; uploadId: string },
                signal
            ) {
                signal?.throwIfAborted();

                const filename = encodeURIComponent(key);
                try {
                    return await $fetch(
                        `/api/admin/media/multipart/${uploadId}?key=${filename}`,
                        { signal }
                    );
                } catch (e: unknown) {
                    console.error('Failed to listParts', e);
                    throw new Error('Failed to listParts', {
                        cause: e,
                    });
                }
            },
            async completeMultipartUpload(
                _file,
                {
                    key,
                    uploadId,
                    parts,
                }: {
                    key: string;
                    uploadId: string;
                    parts: Record<string, unknown>;
                },
                signal
            ) {
                signal?.throwIfAborted();

                const filename = encodeURIComponent(key);
                const uploadIdEnc = encodeURIComponent(uploadId);
                try {
                    return await $fetch(
                        `/api/admin/media/multipart/${uploadIdEnc}/complete?key=${filename}`,
                        {
                            method: 'POST',
                            headers: {
                                accept: 'application/json',
                            },
                            body: { parts },
                            signal,
                        }
                    );
                } catch (e: unknown) {
                    console.error('Failed to complete multipart upload', e);
                    throw new Error('Failed to complete multipart upload', {
                        cause: e,
                    });
                }
            },
        });

        uppy.addPreProcessor(async (ids) => {
            if (currentFolder.value[0] !== 'videos') return;
            await prepareUploads(uppy, ids, reports.value);
        });
        uppy.on('complete', (result) => {
            console.log(
                'Upload complete! We’ve uploaded these files:',
                result.successful
            );
        });

        uppy.on('upload-success', (file, _data) => {
            console.log(
                'Upload success! We’ve uploaded this file:',
                file?.meta['name']
            );
        });

        uppy.on('dashboard:modal-closed', async () => {
            await fetchFiles();
        });
    }

    function launchUppyModal() {
        if (
            currentFolder.value &&
            currentFolder.value.length > 0 &&
            currentFolder.value[0] === 'images'
        ) {
            uppy.setOptions({
                restrictions: { allowedFileTypes: ['image/*'] },
            });
        } else if (
            currentFolder.value &&
            currentFolder.value.length > 0 &&
            currentFolder.value[0] === 'videos'
        ) {
            uppy.setOptions({
                restrictions: { allowedFileTypes: ['video/*'] },
            });
        } else if (
            currentFolder.value &&
            currentFolder.value.length > 0 &&
            currentFolder.value[0] === 'svgs'
        ) {
            uppy.setOptions({
                restrictions: { allowedFileTypes: ['.svg'] },
            });
        }
        const dashboard = uppy.getPlugin('Dashboard');
        dashboard.openModal();
    }

    const toast = useToast();

    const deleteAction = async () => {
        try {
            let key;
            if (currentFolder.value && currentFolder.value.length > 0) {
                key =
                    currentFolder.value.join('/') +
                    '/' +
                    selectedObject.value?.name;
            } else {
                key = selectedObject.value?.name;
            }
            await $fetch(`/api/admin/media?key=${key}`, {
                method: 'delete',
            });
            toast.add({
                title: `Successfully deleted ${selectedObject?.value?.name}.`,
                color: 'success',
                icon: 'i-heroicons-check-badge',
            });
            await fetchFiles();
        } catch (e) {
            if (selectedObject.value?.isFolder) {
                toast.add({
                    title: `Failed to delete the folder, ${selectedObject?.value?.name}, folders must be empty to delete.`,
                    color: 'error',
                    icon: 'i-heroicons-information-circle',
                });
            } else {
                toast.add({
                    title: `Failed to delete the file, ${selectedObject?.value?.name}.`,
                    color: 'error',
                    icon: 'i-heroicons-information-circle',
                });
            }
            console.error(e);
        } finally {
            showDeleteConfirmation.value = false;
        }
    };

    const createFolderAction = async () => {
        if (!createFolderName.value) {
            folderNameError.value =
                'Folder name cannot contain a / nor be empty.';
        } else {
            const prefix = currentFolder.value.join('/') + '/';
            try {
                await $fetch(
                    `/api/admin/media/create-folder?key=${prefix}${createFolderName.value}`,
                    {
                        method: 'post',
                    }
                );
                toast.add({
                    title: `Successfully created the folder ${createFolderName.value}.`,
                    color: 'success',
                    icon: 'i-heroicons-check-badge',
                });
                showCreateFolder.value = false;
                await fetchFiles();
            } catch (e: unknown) {
                toast.add({
                    title: `Failed to create the folder ${createFolderName.value}.`,
                    color: 'error',
                    icon: 'i-heroicons-information-circle',
                });
                console.error(e);
                if (e.hasOwnProperty('data')) {
                    const errorBody = e.data;
                    if (errorBody?.statusMessage) {
                        folderNameError.value = errorBody!.statusMessage;
                    }
                }
            }
        }
    };

    const videoElement = ref<HTMLVideoElement>();
    const stream = useStreamPlayer();
    watch([videoElement, selectedVideoFileName], async ([element, url]) => {
        if (!element || !url) {
            stream.stop();
            return;
        }
        try {
            await stream.load(element, url);
        } catch (error) {
            console.error('Could not load video preview:', error);
        }
    });

    let copyToClipboard = (_: string) => {};
    onMounted(async () => {
        try {
            await fetchFiles();
        } catch (e: unknown) {
            console.error(e);
        }
        loading.value = false;
        createUppy();

        copyToClipboard = async (file: string) => {
            if (
                typeof window !== 'undefined' &&
                window &&
                window.navigator?.clipboard
            ) {
                try {
                    await window.navigator?.clipboard?.writeText(
                        getCloudFrontUrl(file)
                    );
                    toast.add({
                        title: `Successfully copied file url.`,
                        color: 'success',
                        icon: 'i-heroicons-check-badge',
                    });
                } catch (error) {
                    console.error(
                        'Error copying file content to clipboard:',
                        error
                    );
                }
            }
        };
    });
</script>
