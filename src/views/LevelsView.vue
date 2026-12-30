<script setup lang="ts">
import { useRouter } from 'vue-router';
import { getLevelsByWorld, WORLDS } from '@/engine/levels';
import type { LevelDefinition } from '@/engine/types';
import { useProfileStore } from '@/stores/profileStore';
import { useToastStore } from '@/stores/toastStore';
import { useI18n } from '@/i18n';
import { soundEngine } from '@/utils/soundEngine';
import AppHeader from '@/components/AppHeader.vue';

const router = useRouter();
const profileStore = useProfileStore();
const toastStore = useToastStore();
const { t } = useI18n();

function openLevel(lvl: LevelDefinition) {
    if (!profileStore.isLevelUnlocked(lvl.id)) {
        soundEngine.error();
        toastStore.show(t('levels.lockedToast', { prev: lvl.id - 1 }), 'warning', 2600, 'tabler:lock');
        return;
    }
    soundEngine.click();
    router.push(`/play/${lvl.id}`);
}

function worldBadgeClass(accent: string): string {
    switch (accent) {
        case 'cyan':
            return 'bg-[var(--color-cyan-light)] text-[var(--color-cyan)]';
        case 'purple':
            return 'bg-[var(--color-jump-light)] text-[var(--color-jump)]';
        case 'orange':
            return 'bg-[var(--color-repeat-light)] text-[var(--color-repeat)]';
        default:
            return 'bg-[var(--color-surface-variant)] text-[var(--color-primary)]';
    }
}
</script>

<template>
    <div class="min-h-screen flex flex-col">
        <AppHeader :title="t('levels.title')" :subtitle="t('levels.subtitle')" back-to="/">
            <template #actions>
                <div
                    class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--color-surface-low)] border-2 border-[var(--color-outline-variant)] text-xs font-bold"
                >
                    <iconify-icon icon="tabler:star-filled" class="text-amber-400 text-base"></iconify-icon>
                    <span class="font-mono">{{ profileStore.totalStarsEarned }}</span>
                </div>
            </template>
        </AppHeader>

        <main class="max-w-4xl w-full mx-auto px-4 py-6 flex flex-col gap-6">
            <section v-for="world in WORLDS" :key="world.id" class="flex flex-col gap-3">
                <div class="flex items-center gap-3">
                    <div
                        :class="[
                            'w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shrink-0 border-2 border-black/5',
                            worldBadgeClass(world.accent),
                        ]"
                    >
                        <iconify-icon :icon="world.icon"></iconify-icon>
                    </div>
                    <div>
                        <h2 class="font-headline text-2xl sm:text-3xl leading-none">{{ t(world.titleKey) }}</h2>
                        <p class="text-xs sm:text-sm text-[var(--color-on-surface-variant)]">
                            {{ t(world.subtitleKey) }}
                        </p>
                    </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <button
                        v-for="lvl in getLevelsByWorld(world.id)"
                        :key="lvl.id"
                        type="button"
                        :class="[
                            'toy-btn toy-card p-4 text-left flex flex-col gap-3 relative overflow-hidden',
                            {
                                'opacity-65 grayscale-[0.25]': !profileStore.isLevelUnlocked(lvl.id),
                                'border-[var(--color-success-solid)]/60': Boolean(
                                    profileStore.getLevelCompletion(lvl.id)
                                ),
                                'border-[var(--color-primary-container)] ring-2 ring-[var(--color-primary-container)]/25':
                                    profileStore.isLevelUnlocked(lvl.id) && !profileStore.getLevelCompletion(lvl.id),
                            },
                        ]"
                        @click="openLevel(lvl)"
                    >
                        <div class="flex items-center justify-between gap-2">
                            <span
                                :class="[
                                    'font-mono text-xs font-bold px-2.5 py-1 rounded-full',
                                    profileStore.isLevelUnlocked(lvl.id)
                                        ? 'bg-[var(--color-primary-container)] text-white'
                                        : 'bg-[var(--color-surface-highest)] text-[var(--color-on-surface-variant)]',
                                ]"
                            >
                                {{ t('play.levelBadge', { id: lvl.id }) }}
                            </span>

                            <iconify-icon
                                v-if="!profileStore.isLevelUnlocked(lvl.id)"
                                icon="tabler:lock-filled"
                                class="text-xl text-[var(--color-on-surface-variant)]"
                            ></iconify-icon>
                            <iconify-icon
                                v-else-if="profileStore.getLevelCompletion(lvl.id)"
                                icon="tabler:circle-check-filled"
                                class="text-xl text-[var(--color-success-solid)]"
                            ></iconify-icon>
                        </div>

                        <div>
                            <h3 class="text-base font-bold leading-snug">{{ t(lvl.titleKey) }}</h3>
                            <p class="text-xs text-[var(--color-on-surface-variant)] mt-0.5">
                                {{ t('levels.gridSize', { cols: lvl.cols, rows: lvl.rows }) }}
                            </p>
                        </div>

                        <div
                            class="flex items-center justify-between pt-2 border-t border-[var(--color-outline-variant)]/50"
                        >
                            <div class="flex items-center gap-0.5">
                                <iconify-icon
                                    v-for="s in Math.max(1, lvl.stars.length)"
                                    :key="s"
                                    :icon="
                                        s <= (profileStore.getLevelCompletion(lvl.id)?.stars ?? 0)
                                            ? 'tabler:star-filled'
                                            : 'tabler:star'
                                    "
                                    :class="[
                                        'text-lg',
                                        s <= (profileStore.getLevelCompletion(lvl.id)?.stars ?? 0)
                                            ? 'text-amber-400'
                                            : 'text-[var(--color-outline-variant)]',
                                    ]"
                                ></iconify-icon>
                            </div>

                            <span
                                v-if="profileStore.getLevelCompletion(lvl.id)"
                                class="font-mono text-[11px] text-[var(--color-on-surface-variant)]"
                            >
                                {{
                                    t('levels.bestLabel', {
                                        best: profileStore.getLevelCompletion(lvl.id)?.bestBlocks ?? 0,
                                    })
                                }}
                            </span>
                            <span
                                v-else-if="profileStore.isLevelUnlocked(lvl.id)"
                                class="text-xs font-bold text-[var(--color-primary)] inline-flex items-center gap-1"
                            >
                                {{ t('levels.playLevel') }}
                                <iconify-icon icon="tabler:arrow-right" class="text-sm"></iconify-icon>
                            </span>
                            <span v-else class="text-xs text-[var(--color-on-surface-variant)]">
                                {{ t('levels.locked') }}
                            </span>
                        </div>
                    </button>
                </div>
            </section>
        </main>
    </div>
</template>
