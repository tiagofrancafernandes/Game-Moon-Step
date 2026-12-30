<script setup lang="ts">
import type { CommandItem, CommandType } from '@/engine/types';
import type { BlockStatus } from '@/stores/gameStore';
import { useI18n } from '@/i18n';

defineProps<{
    queue: CommandItem[];
    maxBlocks: number;
    statuses: Record<string, BlockStatus>;
    disabled?: boolean;
    dropHighlight?: boolean;
}>();

const emit = defineEmits<{
    (e: 'remove', index: number): void;
    (e: 'clear'): void;
}>();

const { t } = useI18n();

const CMD_ICONS: Record<CommandType, string> = {
    up: 'tabler:arrow-up',
    right: 'tabler:arrow-right',
    down: 'tabler:arrow-down',
    left: 'tabler:arrow-left',
    forward: 'tabler:arrow-up',
    turnLeft: 'tabler:corner-up-left',
    turnRight: 'tabler:corner-up-right',
    jump: 'tabler:chevrons-up',
    repeat2: 'tabler:repeat',
    repeat3: 'tabler:repeat',
};

function chipClasses(status: BlockStatus | undefined): string {
    switch (status) {
        case 'active':
            return 'bg-[var(--color-active-bg)] text-[var(--color-active-ink)] border-[var(--color-active-border)] animate-block-active shadow-md';
        case 'ok':
            return 'bg-[var(--color-success-bg)] text-[var(--color-success-ink)] border-[var(--color-success-solid)]';
        case 'error':
            return 'bg-[var(--color-error-container)] text-[var(--color-on-error-container)] border-[var(--color-error)] animate-tico-shake';
        default:
            return 'bg-[var(--color-surface-card)] text-[var(--color-on-surface)] border-[var(--color-outline-variant)] hover:border-[var(--color-primary)]';
    }
}
</script>

<template>
    <div class="flex flex-col gap-2">
        <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
                <h2 class="text-base font-bold text-[var(--color-on-surface)]">{{ t('play.queueTitle') }}</h2>
                <span
                    class="font-mono text-xs px-2 py-0.5 rounded-full bg-[var(--color-surface-variant)] text-[var(--color-on-surface)]"
                >
                    {{ t('play.queueCount', { count: queue.length, max: maxBlocks }) }}
                </span>
            </div>
            <button
                v-if="queue.length > 0"
                type="button"
                :disabled="disabled"
                class="text-xs font-bold px-2.5 py-1 rounded-full bg-[var(--color-surface-container)] text-[var(--color-on-surface-variant)] hover:bg-[var(--color-error-container)] hover:text-[var(--color-on-error-container)] transition-colors inline-flex items-center gap-1 disabled:opacity-40"
                @click="emit('clear')"
            >
                <iconify-icon icon="tabler:trash" class="text-sm"></iconify-icon>
                <span>{{ t('play.clearBtn') }}</span>
            </button>
        </div>

        <div
            data-queue-drop="true"
            :class="[
                'min-h-[84px] lg:min-h-[140px] p-2.5 rounded-2xl bg-[var(--color-surface-low)] border-2 border-dashed flex flex-wrap content-start gap-2 queue-scroll overflow-x-auto transition-colors',
                dropHighlight
                    ? 'border-[var(--color-primary-container)] bg-[var(--color-cyan-light)]/35 ring-2 ring-[var(--color-primary-container)]/30'
                    : 'border-[var(--color-outline-variant)]',
            ]"
        >
            <div
                v-if="queue.length === 0"
                class="w-full py-4 text-center text-sm text-[var(--color-on-surface-variant)] flex items-center justify-center gap-2"
            >
                <iconify-icon icon="tabler:hand-click" class="text-xl opacity-70"></iconify-icon>
                <span>{{ t('play.emptyQueue') }}</span>
            </div>

            <button
                v-for="(item, idx) in queue"
                :key="item.id"
                type="button"
                :disabled="disabled"
                :class="[
                    'toy-btn inline-flex items-center gap-1.5 pl-2 pr-2.5 py-1.5 rounded-full border-2 text-xs sm:text-sm font-bold disabled:opacity-90',
                    chipClasses(statuses[item.id]),
                ]"
                @click="emit('remove', idx)"
            >
                <span class="font-mono text-[11px] opacity-60">{{ String(idx + 1).padStart(2, '0') }}</span>
                <iconify-icon :icon="CMD_ICONS[item.type]" class="text-base"></iconify-icon>
                <span>{{ t(`commands.${item.type}`) }}</span>
                <iconify-icon v-if="!disabled" icon="tabler:x" class="text-sm opacity-50"></iconify-icon>
            </button>
        </div>
    </div>
</template>
