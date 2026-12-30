<script setup lang="ts">
import { computed } from 'vue';
import CartoonModal from './CartoonModal.vue';
import { useI18n } from '@/i18n';
import { LEVELS } from '@/engine/levels';

const props = defineProps<{
    open: boolean;
    levelId: number;
    starsEarned: number;
    totalStars: number;
    blocksUsed: number;
}>();

const emit = defineEmits<{
    (e: 'replay'): void;
    (e: 'next'): void;
    (e: 'map'): void;
    (e: 'close'): void;
}>();

const { t } = useI18n();

const hasNext = computed(() => props.levelId < LEVELS.length);
const displayStars = computed(() => Math.max(1, Math.min(3, props.starsEarned)));

const confettiPieces = Array.from({ length: 16 }, (_, i) => ({
    id: i,
    left: `${(i * 6.5) % 96}%`,
    color: ['#2563EB', '#FD651E', '#FACC15', '#22C55E', '#7C3AED'][i % 5],
    delay: `${(i % 6) * 0.14}s`,
    duration: `${1.5 + (i % 4) * 0.25}s`,
}));
</script>

<template>
    <CartoonModal :open="open" :closeable="false" max-width-class="max-w-sm">
        <div class="relative overflow-hidden text-center py-2">
            <!-- Confetti layer -->
            <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                <span
                    v-for="piece in confettiPieces"
                    :key="piece.id"
                    class="absolute top-0 w-2.5 h-2.5 rounded-sm opacity-90"
                    :style="{
                        left: piece.left,
                        backgroundColor: piece.color,
                        animation: `confetti-fall ${piece.duration} ease-in ${piece.delay} infinite`,
                    }"
                ></span>
            </div>

            <div class="relative z-10 flex flex-col items-center gap-4">
                <div
                    class="w-20 h-20 rounded-full bg-[var(--color-success-bg)] text-[var(--color-success-solid)] border-4 border-[var(--color-success-solid)]/30 flex items-center justify-center shadow-md"
                >
                    <iconify-icon icon="tabler:rocket" class="text-5xl animate-goal-float"></iconify-icon>
                </div>

                <div>
                    <h2 class="font-headline text-4xl text-[var(--color-on-surface)]">
                        {{ hasNext ? t('victory.title') : t('victory.allDoneTitle') }}
                    </h2>
                    <p class="text-sm text-[var(--color-on-surface-variant)] mt-1">
                        {{ hasNext ? t('victory.subtitle', { id: levelId }) : t('victory.allDoneSubtitle') }}
                    </p>
                </div>

                <!-- Stars -->
                <div class="flex items-center justify-center gap-2 py-1">
                    <iconify-icon
                        v-for="n in Math.max(1, totalStars)"
                        :key="n"
                        :icon="n <= displayStars ? 'tabler:star-filled' : 'tabler:star'"
                        :class="[
                            'text-4xl transition-transform',
                            {
                                'text-amber-400 scale-110': n <= displayStars,
                                'text-[var(--color-outline-variant)]': n > displayStars,
                            },
                        ]"
                    ></iconify-icon>
                </div>

                <div
                    class="w-full rounded-2xl bg-[var(--color-surface-low)] border-2 border-[var(--color-outline-variant)] px-4 py-3 flex items-center justify-around"
                >
                    <div class="flex flex-col items-center">
                        <span class="font-mono text-2xl text-[var(--color-primary)]">{{ blocksUsed }}</span>
                        <span class="text-xs text-[var(--color-on-surface-variant)]">
                            {{ t('victory.blocksUsed') }}
                        </span>
                    </div>
                    <div class="w-px h-8 bg-[var(--color-outline-variant)]"></div>
                    <div class="flex flex-col items-center">
                        <span class="font-mono text-2xl text-amber-500">{{ displayStars }}</span>
                        <span class="text-xs text-[var(--color-on-surface-variant)]">{{ t('victory.stars') }}</span>
                    </div>
                </div>

                <div class="w-full flex flex-col gap-2.5 pt-2">
                    <button
                        v-if="hasNext"
                        type="button"
                        class="toy-btn toy-btn-success w-full py-3.5 rounded-full text-base font-bold inline-flex items-center justify-center gap-2"
                        @click="emit('next')"
                    >
                        <span>{{ t('victory.next') }}</span>
                        <iconify-icon icon="tabler:arrow-right" class="text-xl"></iconify-icon>
                    </button>

                    <div class="flex gap-2.5">
                        <button
                            type="button"
                            class="toy-btn toy-btn-surface flex-1 py-3 rounded-full text-sm font-bold inline-flex items-center justify-center gap-1.5"
                            @click="emit('replay')"
                        >
                            <iconify-icon icon="tabler:refresh" class="text-lg"></iconify-icon>
                            <span>{{ t('victory.replay') }}</span>
                        </button>
                        <button
                            type="button"
                            class="toy-btn toy-btn-surface flex-1 py-3 rounded-full text-sm font-bold inline-flex items-center justify-center gap-1.5"
                            @click="emit('map')"
                        >
                            <iconify-icon icon="tabler:map" class="text-lg"></iconify-icon>
                            <span>{{ t('victory.map') }}</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </CartoonModal>
</template>
