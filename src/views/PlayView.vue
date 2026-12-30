<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useGameStore } from '@/stores/gameStore';
import { useProfileStore } from '@/stores/profileStore';
import { useToastStore } from '@/stores/toastStore';
import type { CommandType } from '@/engine/types';
import { useI18n } from '@/i18n';
import AppHeader from '@/components/AppHeader.vue';
import GameBoard from '@/components/GameBoard.vue';
import CommandPalette from '@/components/CommandPalette.vue';
import SequenceQueue from '@/components/SequenceQueue.vue';
import VictoryModal from '@/components/VictoryModal.vue';

const route = useRoute();
const router = useRouter();
const gameStore = useGameStore();
const profileStore = useProfileStore();
const toastStore = useToastStore();
const { t } = useI18n();

watch(
    () => route.params.levelId,
    (id) => {
        const numericId = Number(id);
        if (numericId > 0) {
            gameStore.loadLevel(numericId);
        }
    },
    { immediate: true }
);

onBeforeUnmount(() => {
    gameStore.resetBoard(true);
});

const statusText = computed(() => {
    if (gameStore.statusOverrideKey) {
        return t(gameStore.statusOverrideKey);
    }
    switch (gameStore.status) {
        case 'running':
            return t('play.statusRunning');
        case 'error':
            return gameStore.lastErrorReason
                ? t(`play.errors.${gameStore.lastErrorReason}`)
                : t('play.errors.outOfBounds');
        case 'incomplete':
            return t('play.statusIncomplete');
        case 'victory':
            return t('play.statusVictory');
        default:
            return gameStore.level ? t(gameStore.level.hintKey) : t('play.statusIdle');
    }
});

const statusClasses = computed(() => {
    switch (gameStore.status) {
        case 'error':
            return 'bg-[var(--color-error-container)] text-[var(--color-on-error-container)] border-[var(--color-error)]';
        case 'victory':
            return 'bg-[var(--color-success-bg)] text-[var(--color-success-ink)] border-[var(--color-success-solid)]';
        case 'running':
            return 'bg-[var(--color-active-bg)] text-[var(--color-active-ink)] border-[var(--color-active-border)]';
        case 'incomplete':
            return 'bg-[var(--color-warning-bg)] text-[var(--color-warning-ink)] border-[var(--color-secondary-container)]';
        default:
            return 'bg-[var(--color-surface-low)] text-[var(--color-on-surface)] border-[var(--color-outline-variant)]';
    }
});

const statusIcon = computed(() => {
    switch (gameStore.status) {
        case 'error':
            return 'tabler:alert-circle-filled';
        case 'victory':
            return 'tabler:confetti';
        case 'running':
            return 'tabler:player-play-filled';
        case 'incomplete':
            return 'tabler:bulb-filled';
        default:
            return 'tabler:info-circle-filled';
    }
});

function handleAdd(cmd: CommandType) {
    const added = gameStore.addCommand(cmd);
    if (!added && !gameStore.isPlaying) {
        toastStore.show(t('play.statusQueueFull'), 'warning', 2200);
    }
}

function handleNext() {
    const nextId = gameStore.currentLevelId + 1;
    gameStore.victoryModalOpen = false;
    router.push(`/play/${nextId}`);
}

function handleReplay() {
    gameStore.resetBoard(false);
}

function handleMap() {
    gameStore.victoryModalOpen = false;
    router.push('/levels');
}

function hasObstacleType(type: 'asteroid' | 'crater' | 'alien' | 'cave'): boolean {
    return Boolean(gameStore.level?.obstacles.some((o) => o.type === type));
}
</script>

<template>
    <div v-if="gameStore.level" class="min-h-screen flex flex-col">
        <AppHeader
            :title="`${t('play.levelBadge', { id: gameStore.level.id })} • ${t(gameStore.level.titleKey)}`"
            :subtitle="
                profileStore.preferences.movementMode === 'absolute' ? t('play.modeBadgeAbs') : t('play.modeBadgeRot')
            "
            back-to="/levels"
        >
            <template #actions>
                <button
                    type="button"
                    class="toy-btn toy-btn-surface w-10 h-10 rounded-full inline-flex items-center justify-center"
                    :aria-label="t('nav.settings')"
                    @click="router.push('/settings')"
                >
                    <iconify-icon
                        icon="tabler:settings"
                        class="text-xl text-[var(--color-on-surface-variant)]"
                    ></iconify-icon>
                </button>
            </template>
        </AppHeader>

        <main
            class="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-5 py-3 sm:py-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
        >
            <!-- Board Column -->
            <section class="lg:col-span-7 flex flex-col gap-3">
                <div class="toy-card p-3 sm:p-5 flex flex-col gap-3">
                    <!-- Status Banner -->
                    <div
                        :class="[
                            'px-3.5 py-2.5 rounded-2xl border-2 flex items-center gap-2.5 text-xs sm:text-sm font-bold transition-colors',
                            statusClasses,
                        ]"
                        role="status"
                        aria-live="polite"
                    >
                        <iconify-icon :icon="statusIcon" class="text-xl shrink-0"></iconify-icon>
                        <span>{{ statusText }}</span>
                    </div>

                    <GameBoard
                        :level="gameStore.level"
                        :tico-pos="gameStore.ticoPos"
                        :tico-dir="gameStore.ticoDir"
                        :tico-anim="gameStore.ticoAnim"
                        :collected-stars="gameStore.collectedStars"
                        :rover-active="gameStore.roverActive"
                    />

                    <!-- Compact Legend -->
                    <div
                        class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-[var(--color-on-surface-variant)]"
                    >
                        <span class="inline-flex items-center gap-1">
                            <span class="w-3 h-3 rounded-full bg-[var(--color-primary-container)]"></span>
                            {{ t('play.legendTico') }}
                        </span>
                        <span class="inline-flex items-center gap-1">
                            <iconify-icon
                                :icon="gameStore.level.goalType === 'rocket' ? 'tabler:rocket' : 'tabler:flag-3-filled'"
                                class="text-[var(--color-secondary-container)]"
                            ></iconify-icon>
                            {{ t('play.legendGoal') }}
                        </span>
                        <span v-if="hasObstacleType('asteroid')" class="inline-flex items-center gap-1">
                            <iconify-icon icon="tabler:meteor" class="text-sm"></iconify-icon>
                            {{ t('play.legendAsteroid') }}
                        </span>
                        <span v-if="hasObstacleType('crater')" class="inline-flex items-center gap-1">
                            <iconify-icon icon="tabler:circle-dotted" class="text-[var(--color-jump)]"></iconify-icon>
                            {{ t('play.legendCrater') }}
                        </span>
                        <span v-if="hasObstacleType('alien')" class="inline-flex items-center gap-1">
                            <iconify-icon icon="tabler:alien" class="text-[var(--color-success-solid)]"></iconify-icon>
                            {{ t('play.legendAlien') }}
                        </span>
                        <span v-if="hasObstacleType('cave')" class="inline-flex items-center gap-1">
                            <iconify-icon icon="tabler:topology-ring-3" class="text-[var(--color-jump)]"></iconify-icon>
                            {{ t('play.legendCave') }}
                        </span>
                        <span v-if="gameStore.level.rover" class="inline-flex items-center gap-1">
                            <iconify-icon icon="tabler:car-suv" class="text-[var(--color-cyan)]"></iconify-icon>
                            {{ t('play.legendRover') }}
                        </span>
                        <span v-if="gameStore.level.stars.length > 0" class="inline-flex items-center gap-1">
                            <iconify-icon icon="tabler:star-filled" class="text-amber-400"></iconify-icon>
                            {{ t('play.legendStar') }}
                        </span>
                    </div>
                </div>
            </section>

            <!-- Controls Column -->
            <section class="lg:col-span-5 flex flex-col gap-3.5">
                <!-- Sequence Queue + Actions -->
                <article class="toy-card p-3.5 sm:p-5 flex flex-col gap-3.5">
                    <SequenceQueue
                        :queue="gameStore.queue"
                        :max-blocks="gameStore.level.maxBlocks"
                        :statuses="gameStore.blockStatuses"
                        :disabled="gameStore.isPlaying"
                        @remove="gameStore.removeCommand"
                        @clear="gameStore.clearQueue"
                    />

                    <div class="flex items-center gap-2">
                        <button
                            type="button"
                            :disabled="gameStore.isPlaying || gameStore.queue.length === 0"
                            class="toy-btn toy-btn-success flex-1 py-3.5 rounded-full text-base font-bold inline-flex items-center justify-center gap-2 disabled:opacity-50"
                            @click="gameStore.runSequence"
                        >
                            <iconify-icon
                                :icon="gameStore.isPlaying ? 'tabler:loader-2' : 'tabler:player-play-filled'"
                                :class="['text-xl', { 'animate-spin': gameStore.isPlaying }]"
                            ></iconify-icon>
                            <span>{{ gameStore.isPlaying ? t('play.playingBtn') : t('play.playBtn') }}</span>
                        </button>

                        <button
                            type="button"
                            :disabled="gameStore.isPlaying || gameStore.queue.length === 0"
                            class="toy-btn toy-btn-surface w-12 h-12 rounded-full inline-flex items-center justify-center disabled:opacity-40"
                            :aria-label="t('play.undoBtn')"
                            @click="gameStore.popCommand"
                        >
                            <iconify-icon icon="tabler:backspace" class="text-xl"></iconify-icon>
                        </button>

                        <button
                            type="button"
                            class="toy-btn toy-btn-surface w-12 h-12 rounded-full inline-flex items-center justify-center"
                            :aria-label="t('play.resetBtn')"
                            @click="gameStore.resetBoard(true)"
                        >
                            <iconify-icon icon="tabler:refresh" class="text-xl"></iconify-icon>
                        </button>
                    </div>
                </article>

                <!-- Block Palette -->
                <article class="toy-card p-3.5 sm:p-5 flex flex-col gap-3">
                    <div class="flex items-baseline justify-between gap-2">
                        <h2 class="text-base font-bold">{{ t('play.paletteTitle') }}</h2>
                        <span class="text-xs text-[var(--color-on-surface-variant)]">{{ t('play.paletteHint') }}</span>
                    </div>
                    <CommandPalette
                        :commands="gameStore.availableCommands"
                        :disabled="gameStore.isPlaying"
                        @add="handleAdd"
                    />
                </article>
            </section>
        </main>

        <VictoryModal
            :open="gameStore.victoryModalOpen"
            :level-id="gameStore.level.id"
            :stars-earned="gameStore.lastStarsEarned"
            :total-stars="gameStore.level.stars.length"
            :blocks-used="gameStore.queue.length"
            @next="handleNext"
            @replay="handleReplay"
            @map="handleMap"
            @close="gameStore.victoryModalOpen = false"
        />
    </div>
</template>
