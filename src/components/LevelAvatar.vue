<script setup lang="ts">
import { computed } from 'vue';
import { AVATAR_OPTIONS } from '@/stores/profileStore';

const props = withDefaults(
    defineProps<{
        avatar: string;
        color: string;
        size?: 'sm' | 'md' | 'lg';
    }>(),
    {
        size: 'md',
    }
);

const iconName = computed(() => {
    return AVATAR_OPTIONS.find((a) => a.id === props.avatar)?.icon ?? 'tabler:rocket';
});

const sizeClasses = computed(() => {
    switch (props.size) {
        case 'sm':
            return 'w-9 h-9 text-lg rounded-xl';
        case 'lg':
            return 'w-16 h-16 text-3xl rounded-2xl';
        default:
            return 'w-12 h-12 text-2xl rounded-2xl';
    }
});
</script>

<template>
    <div
        :class="[
            'inline-flex items-center justify-center text-white shrink-0 border-2 border-white/30 shadow-sm',
            sizeClasses,
        ]"
        :style="{ backgroundColor: color, boxShadow: '0 3px 0 rgba(0,0,0,0.18)' }"
        aria-hidden="true"
    >
        <iconify-icon :icon="iconName"></iconify-icon>
    </div>
</template>
