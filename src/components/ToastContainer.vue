<script setup lang="ts">
import { useToastStore, type ToastKind } from '@/stores/toastStore';

const toastStore = useToastStore();

function iconFor(kind: ToastKind, custom?: string): string {
    if (custom) return custom;
    switch (kind) {
        case 'success':
            return 'tabler:circle-check-filled';
        case 'warning':
            return 'tabler:alert-triangle-filled';
        case 'error':
            return 'tabler:alert-circle-filled';
        default:
            return 'tabler:info-circle-filled';
    }
}

function classesFor(kind: ToastKind): string {
    switch (kind) {
        case 'success':
            return 'bg-[var(--color-success-bg)] text-[var(--color-success-ink)] border-[var(--color-success-solid)]';
        case 'warning':
            return 'bg-[var(--color-warning-bg)] text-[var(--color-warning-ink)] border-[var(--color-secondary-container)]';
        case 'error':
            return 'bg-[var(--color-error-container)] text-[var(--color-on-error-container)] border-[var(--color-error)]';
        default:
            return 'bg-[var(--color-surface-card)] text-[var(--color-on-surface)] border-[var(--color-primary-container)]';
    }
}
</script>

<template>
    <div
        class="fixed top-4 left-1/2 -translate-x-1/2 z-[60] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm pointer-events-none"
        aria-live="polite"
    >
        <TransitionGroup name="fade-scale">
            <div
                v-for="item in toastStore.items"
                :key="item.id"
                :class="[
                    'pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl border-2 shadow-lg text-sm',
                    classesFor(item.kind),
                ]"
            >
                <iconify-icon :icon="iconFor(item.kind, item.icon)" class="text-xl shrink-0"></iconify-icon>
                <span class="flex-1 leading-snug">{{ item.message }}</span>
                <button
                    type="button"
                    class="w-7 h-7 rounded-full inline-flex items-center justify-center opacity-70 hover:opacity-100"
                    @click="toastStore.dismiss(item.id)"
                >
                    <iconify-icon icon="tabler:x" class="text-base"></iconify-icon>
                </button>
            </div>
        </TransitionGroup>
    </div>
</template>
