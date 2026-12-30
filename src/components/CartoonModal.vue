<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue';
import { useI18n } from '@/i18n';

const props = withDefaults(
    defineProps<{
        open: boolean;
        title?: string;
        closeable?: boolean;
        maxWidthClass?: string;
    }>(),
    {
        title: '',
        closeable: true,
        maxWidthClass: 'max-w-md',
    }
);

const emit = defineEmits<{
    (e: 'close'): void;
}>();

const { t } = useI18n();

function onKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape' && props.open && props.closeable) {
        emit('close');
    }
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
    <Teleport to="body">
        <Transition name="fade-scale">
            <div
                v-if="open"
                class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
                role="dialog"
                aria-modal="true"
                @click.self="closeable && emit('close')"
            >
                <div
                    :class="[
                        'toy-card w-full p-5 sm:p-6 relative max-h-[90vh] overflow-y-auto text-[var(--color-on-surface)]',
                        maxWidthClass,
                    ]"
                >
                    <div v-if="title || closeable" class="flex items-start justify-between gap-3 mb-4">
                        <h2 v-if="title" class="font-headline text-3xl leading-tight">{{ title }}</h2>
                        <button
                            v-if="closeable"
                            type="button"
                            class="toy-btn toy-btn-surface w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 ml-auto"
                            :aria-label="t('common.close')"
                            @click="emit('close')"
                        >
                            <iconify-icon icon="tabler:x" class="text-lg"></iconify-icon>
                        </button>
                    </div>
                    <slot />
                </div>
            </div>
        </Transition>
    </Teleport>
</template>
