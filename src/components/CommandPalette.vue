<script setup lang="ts">
import type { CommandType } from '@/engine/types';
import { useI18n } from '@/i18n';

defineProps<{
    commands: CommandType[];
    disabled?: boolean;
}>();

const emit = defineEmits<{
    (e: 'add', type: CommandType): void;
    (e: 'drag-start', type: CommandType, event: PointerEvent): void;
    (e: 'hover-start', type: CommandType): void;
    (e: 'hover-end'): void;
}>();

const { t } = useI18n();

const CMD_META: Record<CommandType, { icon: string; btnClass: string }> = {
    up: { icon: 'tabler:arrow-up', btnClass: 'toy-btn-primary' },
    right: { icon: 'tabler:arrow-right', btnClass: 'toy-btn-primary' },
    down: { icon: 'tabler:arrow-down', btnClass: 'toy-btn-primary' },
    left: { icon: 'tabler:arrow-left', btnClass: 'toy-btn-primary' },
    forward: { icon: 'tabler:arrow-up', btnClass: 'toy-btn-primary' },
    turnLeft: { icon: 'tabler:corner-up-left', btnClass: 'toy-btn-surface' },
    turnRight: { icon: 'tabler:corner-up-right', btnClass: 'toy-btn-surface' },
    jump: { icon: 'tabler:chevrons-up', btnClass: 'toy-btn-purple' },
    repeat2: { icon: 'tabler:repeat', btnClass: 'toy-btn-repeat' },
    repeat3: { icon: 'tabler:repeat', btnClass: 'toy-btn-repeat' },
};
</script>

<template>
    <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5">
        <button
            v-for="cmd in commands"
            :key="cmd"
            type="button"
            :disabled="disabled"
            :class="[
                'toy-btn rounded-2xl px-3 py-3 sm:py-3.5 flex flex-col items-center justify-center gap-1 min-h-[68px] disabled:opacity-50 touch-none select-none cursor-grab active:cursor-grabbing',
                CMD_META[cmd].btnClass,
            ]"
            @pointerdown="emit('drag-start', cmd, $event)"
            @pointerenter="emit('hover-start', cmd)"
            @pointerleave="emit('hover-end')"
            @keydown.enter.prevent="emit('add', cmd)"
            @keydown.space.prevent="emit('add', cmd)"
        >
            <span class="inline-flex items-center gap-1 pointer-events-none">
                <iconify-icon :icon="CMD_META[cmd].icon" class="text-2xl sm:text-3xl"></iconify-icon>
                <span v-if="cmd === 'repeat2'" class="font-mono text-sm">2×</span>
                <span v-if="cmd === 'repeat3'" class="font-mono text-sm">3×</span>
            </span>
            <span class="text-xs sm:text-sm font-bold leading-none pointer-events-none">
                {{ t(`commands.${cmd}`) }}
            </span>
        </button>
    </div>
</template>
