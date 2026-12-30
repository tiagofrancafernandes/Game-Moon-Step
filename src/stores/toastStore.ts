import { defineStore } from 'pinia';
import { ref } from 'vue';

export type ToastKind = 'info' | 'success' | 'warning' | 'error';

export interface ToastItem {
    id: string;
    message: string;
    kind: ToastKind;
    icon?: string;
}

export const useToastStore = defineStore('toasts', () => {
    const items = ref<ToastItem[]>([]);

    function show(message: string, kind: ToastKind = 'info', duration = 3000, icon?: string) {
        const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        if (items.value.length >= 3) {
            items.value.shift();
        }
        items.value.push({ id, message, kind, icon });
        window.setTimeout(() => {
            dismiss(id);
        }, duration);
    }

    function dismiss(id: string) {
        const idx = items.value.findIndex((t) => t.id === id);
        if (idx !== -1) {
            items.value.splice(idx, 1);
        }
    }

    return { items, show, dismiss };
});
