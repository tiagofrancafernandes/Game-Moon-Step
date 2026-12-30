<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useProfileStore } from '@/stores/profileStore';
import { useI18n } from '@/i18n';
import { LEVELS } from '@/engine/levels';
import { soundEngine } from '@/utils/soundEngine';
import LevelAvatar from '@/components/LevelAvatar.vue';

const router = useRouter();
const profileStore = useProfileStore();
const { t } = useI18n();

const nextLevelId = computed(() => Math.min(profileStore.progress.unlockedLevelId, LEVELS.length));

function goTo(path: string) {
    soundEngine.click();
    router.push(path);
}

function toggleLang() {
    const next = profileStore.preferences.locale === 'pt-BR' ? 'en' : 'pt-BR';
    profileStore.updatePreferences({ locale: next });
    soundEngine.click();
}

function toggleSound() {
    const next = !profileStore.preferences.soundEnabled;
    profileStore.updatePreferences({ soundEnabled: next });
    if (next) soundEngine.click();
}

function toggleTheme() {
    const next = profileStore.preferences.theme === 'light' ? 'dark' : 'light';
    profileStore.updatePreferences({ theme: next });
    soundEngine.click();
}
</script>

<template>
    <div class="min-h-screen flex flex-col justify-between p-4 sm:p-6 max-w-lg mx-auto">
        <!-- Top Utility Bar -->
        <header class="flex items-center justify-between gap-2">
            <button
                type="button"
                class="toy-btn toy-btn-surface pl-2 pr-3.5 py-1.5 rounded-full inline-flex items-center gap-2.5 max-w-[60%]"
                @click="goTo('/profiles')"
            >
                <LevelAvatar
                    :avatar="profileStore.activeProfile.avatar"
                    :color="profileStore.activeProfile.accentColor"
                    size="sm"
                />
                <span class="text-sm font-bold truncate">{{ profileStore.activeProfile.name }}</span>
            </button>

            <div class="flex items-center gap-1.5">
                <button
                    type="button"
                    class="toy-btn toy-btn-surface w-10 h-10 rounded-full inline-flex items-center justify-center"
                    :aria-label="t('settings.theme')"
                    @click="toggleTheme"
                >
                    <iconify-icon
                        :icon="profileStore.preferences.theme === 'dark' ? 'tabler:sun-filled' : 'tabler:moon-stars'"
                        class="text-xl text-[var(--color-secondary-container)]"
                    ></iconify-icon>
                </button>
                <button
                    type="button"
                    class="toy-btn toy-btn-surface h-10 px-3 rounded-full inline-flex items-center gap-1 text-xs font-bold"
                    :aria-label="t('settings.language')"
                    @click="toggleLang"
                >
                    <span>{{ profileStore.preferences.locale === 'pt-BR' ? 'PT' : 'EN' }}</span>
                </button>
                <button
                    type="button"
                    class="toy-btn toy-btn-surface w-10 h-10 rounded-full inline-flex items-center justify-center"
                    :aria-label="t('settings.sound')"
                    @click="toggleSound"
                >
                    <iconify-icon
                        :icon="profileStore.preferences.soundEnabled ? 'tabler:volume' : 'tabler:volume-off'"
                        class="text-xl text-[var(--color-primary)]"
                    ></iconify-icon>
                </button>
            </div>
        </header>

        <!-- Hero Card -->
        <main class="flex-1 flex flex-col items-center justify-center py-6 gap-6 text-center">
            <div class="relative">
                <div
                    class="w-32 h-32 sm:w-36 sm:h-36 rounded-[36px] bg-[var(--color-primary-container)] text-white flex items-center justify-center border-4 border-white/40 shadow-[0_10px_0_var(--shadow-primary)]"
                >
                    <iconify-icon icon="tabler:rocket" class="text-7xl animate-goal-float"></iconify-icon>
                </div>
                <iconify-icon
                    icon="tabler:star-filled"
                    class="text-4xl text-amber-400 absolute -top-3 -right-4 animate-star-twinkle drop-shadow"
                ></iconify-icon>
                <iconify-icon
                    icon="tabler:sparkles"
                    class="text-3xl text-[var(--color-secondary-container)] absolute -bottom-2 -left-4 animate-star-twinkle"
                ></iconify-icon>
            </div>

            <div>
                <h1 class="font-headline text-6xl sm:text-7xl text-[var(--color-on-surface)] leading-none">
                    {{ t('app.title') }}
                </h1>
                <p class="text-base sm:text-lg text-[var(--color-on-surface-variant)] mt-2">
                    {{ t('app.subtitle') }}
                </p>
            </div>

            <!-- Active Profile Progress Pill -->
            <div class="toy-card px-5 py-3 flex items-center justify-center gap-5 w-full max-w-xs">
                <div class="flex items-center gap-2">
                    <iconify-icon
                        icon="tabler:flag-3-filled"
                        class="text-xl text-[var(--color-primary)]"
                    ></iconify-icon>
                    <span class="text-sm font-bold">
                        {{ t('home.progressLabel', { done: profileStore.completedCount, total: LEVELS.length }) }}
                    </span>
                </div>
                <div class="w-px h-5 bg-[var(--color-outline-variant)]"></div>
                <div class="flex items-center gap-1.5">
                    <iconify-icon icon="tabler:star-filled" class="text-xl text-amber-400"></iconify-icon>
                    <span class="text-sm font-bold font-mono">{{ profileStore.totalStarsEarned }}</span>
                </div>
            </div>

            <!-- Primary CTA Stack -->
            <div class="w-full max-w-xs flex flex-col gap-3">
                <button
                    type="button"
                    class="toy-btn toy-btn-primary w-full py-4 rounded-full text-xl font-bold inline-flex items-center justify-center gap-2.5"
                    @click="goTo(`/play/${nextLevelId}`)"
                >
                    <iconify-icon icon="tabler:player-play-filled" class="text-2xl"></iconify-icon>
                    <span>
                        {{
                            profileStore.completedCount > 0
                                ? t('home.continueLevel', { id: nextLevelId })
                                : t('home.play')
                        }}
                    </span>
                </button>

                <button
                    type="button"
                    class="toy-btn toy-btn-secondary w-full py-3.5 rounded-full text-base font-bold inline-flex items-center justify-center gap-2"
                    @click="goTo('/levels')"
                >
                    <iconify-icon icon="tabler:map" class="text-xl"></iconify-icon>
                    <span>{{ t('home.levelsBtn') }}</span>
                </button>

                <div class="grid grid-cols-2 gap-3 pt-1">
                    <button
                        type="button"
                        class="toy-btn toy-btn-surface py-3 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-1.5"
                        @click="goTo('/profiles')"
                    >
                        <iconify-icon icon="tabler:users" class="text-lg text-[var(--color-primary)]"></iconify-icon>
                        <span>{{ t('nav.profiles') }}</span>
                    </button>
                    <button
                        type="button"
                        class="toy-btn toy-btn-surface py-3 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-1.5"
                        @click="goTo('/settings')"
                    >
                        <iconify-icon
                            icon="tabler:settings-filled"
                            class="text-lg text-[var(--color-on-surface-variant)]"
                        ></iconify-icon>
                        <span>{{ t('nav.settings') }}</span>
                    </button>
                </div>
            </div>
        </main>

        <footer class="text-center text-xs text-[var(--color-on-surface-variant)] pb-2">
            {{ t('app.tagline') }}
        </footer>
    </div>
</template>
