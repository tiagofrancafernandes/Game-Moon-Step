<script setup lang="ts">
import CartoonModal from './CartoonModal.vue';
import { useI18n } from '@/i18n';

withDefaults(
    defineProps<{
        open: boolean;
        title: string;
        description: string;
        confirmLabel: string;
        cancelLabel?: string;
        danger?: boolean;
    }>(),
    {
        cancelLabel: '',
        danger: false,
    }
);

const emit = defineEmits<{
    (e: 'confirm'): void;
    (e: 'close'): void;
}>();

const { t } = useI18n();
</script>

<template>
    <CartoonModal :open="open" :title="title" @close="emit('close')">
        <p class="text-base text-[var(--color-on-surface-variant)] mb-6">
            {{ description }}
        </p>
        <div class="flex flex-col-reverse sm:flex-row gap-3 justify-end">
            <button
                type="button"
                class="toy-btn toy-btn-surface px-5 py-3 rounded-full text-sm font-bold"
                @click="emit('close')"
            >
                {{ cancelLabel || t('profiles.cancel') }}
            </button>
            <button
                type="button"
                :class="[
                    'toy-btn px-5 py-3 rounded-full text-sm font-bold text-white border-2 border-white/20',
                    {
                        'bg-[var(--color-error)] shadow-[0_4px_0_var(--shadow-error)]': danger,
                        'toy-btn-primary': !danger,
                    },
                ]"
                @click="emit('confirm')"
            >
                {{ confirmLabel }}
            </button>
        </div>
    </CartoonModal>
</template>
