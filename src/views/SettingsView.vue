<script setup lang="ts">
import { ref } from 'vue';
import { useProfileStore, type GameSpeed, type ThemeMode } from '@/stores/profileStore';
import { useToastStore } from '@/stores/toastStore';
import type { MovementMode } from '@/engine/types';
import type { Locale } from '@/i18n';
import { useI18n } from '@/i18n';
import { soundEngine } from '@/utils/soundEngine';
import AppHeader from '@/components/AppHeader.vue';
import ConfirmModal from '@/components/ConfirmModal.vue';

const profileStore = useProfileStore();
const toastStore = useToastStore();
const { t } = useI18n();

const resetModalOpen = ref(false);

function setLocale(locale: Locale) {
    profileStore.updatePreferences({ locale });
    soundEngine.click();
    toastStore.show(t('settings.savedToast'), 'success', 1800);
}

function setTheme(theme: ThemeMode) {
    profileStore.updatePreferences({ theme });
    soundEngine.click();
    toastStore.show(t('settings.savedToast'), 'success', 1800);
}

function setSound(soundEnabled: boolean) {
    profileStore.updatePreferences({ soundEnabled });
    if (soundEnabled) soundEngine.click();
    toastStore.show(t('settings.savedToast'), 'success', 1800);
}

function setSpeed(speed: GameSpeed) {
    profileStore.updatePreferences({ speed });
    soundEngine.click();
    toastStore.show(t('settings.savedToast'), 'success', 1800);
}

function setMovementMode(movementMode: MovementMode) {
    profileStore.updatePreferences({ movementMode });
    soundEngine.click();
    toastStore.show(t('settings.savedToast'), 'success', 1800);
}

function confirmReset() {
    profileStore.resetProfileProgress();
    resetModalOpen.value = false;
    soundEngine.remove();
    toastStore.show(t('settings.resetToast'), 'info');
}
</script>

<template>
    <div class="min-h-screen flex flex-col">
        <AppHeader
            :title="t('settings.title')"
            :subtitle="t('settings.subtitle', { name: profileStore.activeProfile.name })"
            back-to="/"
            :show-quick-controls="false"
        />

        <main class="max-w-xl w-full mx-auto px-4 py-6 flex flex-col gap-4">
            <!-- Language -->
            <section class="toy-card p-4 flex flex-col gap-3">
                <div class="flex items-center gap-2">
                    <iconify-icon icon="tabler:language" class="text-xl text-[var(--color-primary)]"></iconify-icon>
                    <h2 class="text-base font-bold">{{ t('settings.language') }}</h2>
                </div>
                <div class="grid grid-cols-2 gap-2.5">
                    <button
                        type="button"
                        :class="[
                            'toy-btn py-3 rounded-2xl text-sm font-bold',
                            profileStore.preferences.locale === 'pt-BR' ? 'toy-btn-primary' : 'toy-btn-surface',
                        ]"
                        @click="setLocale('pt-BR')"
                    >
                        Português (BR)
                    </button>
                    <button
                        type="button"
                        :class="[
                            'toy-btn py-3 rounded-2xl text-sm font-bold',
                            profileStore.preferences.locale === 'en' ? 'toy-btn-primary' : 'toy-btn-surface',
                        ]"
                        @click="setLocale('en')"
                    >
                        English (EN)
                    </button>
                </div>
            </section>

            <!-- Theme -->
            <section class="toy-card p-4 flex flex-col gap-3">
                <div class="flex items-center gap-2">
                    <iconify-icon
                        icon="tabler:palette"
                        class="text-xl text-[var(--color-secondary-container)]"
                    ></iconify-icon>
                    <h2 class="text-base font-bold">{{ t('settings.theme') }}</h2>
                </div>
                <div class="grid grid-cols-2 gap-2.5">
                    <button
                        type="button"
                        :class="[
                            'toy-btn py-3 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2',
                            profileStore.preferences.theme === 'light' ? 'toy-btn-primary' : 'toy-btn-surface',
                        ]"
                        @click="setTheme('light')"
                    >
                        <iconify-icon icon="tabler:sun-filled" class="text-lg"></iconify-icon>
                        <span>{{ t('settings.themeLight') }}</span>
                    </button>
                    <button
                        type="button"
                        :class="[
                            'toy-btn py-3 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2',
                            profileStore.preferences.theme === 'dark' ? 'toy-btn-primary' : 'toy-btn-surface',
                        ]"
                        @click="setTheme('dark')"
                    >
                        <iconify-icon icon="tabler:moon-stars" class="text-lg"></iconify-icon>
                        <span>{{ t('settings.themeDark') }}</span>
                    </button>
                </div>
            </section>

            <!-- Sound -->
            <section class="toy-card p-4 flex flex-col gap-3">
                <div class="flex items-center gap-2">
                    <iconify-icon icon="tabler:volume" class="text-xl text-[var(--color-primary)]"></iconify-icon>
                    <h2 class="text-base font-bold">{{ t('settings.sound') }}</h2>
                </div>
                <div class="grid grid-cols-2 gap-2.5">
                    <button
                        type="button"
                        :class="[
                            'toy-btn py-3 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2',
                            profileStore.preferences.soundEnabled ? 'toy-btn-success' : 'toy-btn-surface',
                        ]"
                        @click="setSound(true)"
                    >
                        <iconify-icon icon="tabler:volume" class="text-lg"></iconify-icon>
                        <span>{{ t('settings.soundOn') }}</span>
                    </button>
                    <button
                        type="button"
                        :class="[
                            'toy-btn py-3 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2',
                            !profileStore.preferences.soundEnabled ? 'toy-btn-secondary' : 'toy-btn-surface',
                        ]"
                        @click="setSound(false)"
                    >
                        <iconify-icon icon="tabler:volume-off" class="text-lg"></iconify-icon>
                        <span>{{ t('settings.soundOff') }}</span>
                    </button>
                </div>
            </section>

            <!-- Speed -->
            <section class="toy-card p-4 flex flex-col gap-3">
                <div class="flex items-center gap-2">
                    <iconify-icon icon="tabler:gauge" class="text-xl text-[var(--color-jump)]"></iconify-icon>
                    <h2 class="text-base font-bold">{{ t('settings.speed') }}</h2>
                </div>
                <div class="grid grid-cols-3 gap-2">
                    <button
                        v-for="sp in ['slow', 'normal', 'fast'] as GameSpeed[]"
                        :key="sp"
                        type="button"
                        :class="[
                            'toy-btn py-2.5 rounded-2xl text-xs sm:text-sm font-bold',
                            profileStore.preferences.speed === sp ? 'toy-btn-purple' : 'toy-btn-surface',
                        ]"
                        @click="setSpeed(sp)"
                    >
                        {{
                            sp === 'slow'
                                ? t('settings.speedSlow')
                                : sp === 'fast'
                                  ? t('settings.speedFast')
                                  : t('settings.speedNormal')
                        }}
                    </button>
                </div>
            </section>

            <!-- Movement Mode -->
            <section class="toy-card p-4 flex flex-col gap-3">
                <div class="flex items-center gap-2">
                    <iconify-icon icon="tabler:compass" class="text-xl text-[var(--color-primary)]"></iconify-icon>
                    <h2 class="text-base font-bold">{{ t('settings.movementMode') }}</h2>
                </div>
                <div class="flex flex-col gap-2.5">
                    <button
                        type="button"
                        :class="[
                            'toy-btn p-3.5 rounded-2xl text-left flex flex-col gap-0.5',
                            profileStore.preferences.movementMode === 'absolute'
                                ? 'toy-btn-primary'
                                : 'toy-btn-surface',
                        ]"
                        @click="setMovementMode('absolute')"
                    >
                        <span class="text-sm font-bold">{{ t('settings.modeAbsolute') }}</span>
                        <span class="text-xs opacity-85">{{ t('settings.modeAbsoluteDesc') }}</span>
                    </button>
                    <button
                        type="button"
                        :class="[
                            'toy-btn p-3.5 rounded-2xl text-left flex flex-col gap-0.5',
                            profileStore.preferences.movementMode === 'rotation'
                                ? 'toy-btn-primary'
                                : 'toy-btn-surface',
                        ]"
                        @click="setMovementMode('rotation')"
                    >
                        <span class="text-sm font-bold">{{ t('settings.modeRotation') }}</span>
                        <span class="text-xs opacity-85">{{ t('settings.modeRotationDesc') }}</span>
                    </button>
                </div>
            </section>

            <!-- Reset progress -->
            <section class="toy-card p-4 flex flex-col gap-3">
                <div class="flex items-center gap-2">
                    <iconify-icon icon="tabler:refresh-alert" class="text-xl text-[var(--color-error)]"></iconify-icon>
                    <h2 class="text-base font-bold">{{ t('settings.resetSection') }}</h2>
                </div>
                <button
                    type="button"
                    class="toy-btn toy-btn-surface py-3 rounded-full text-sm font-bold text-[var(--color-error)] inline-flex items-center justify-center gap-2"
                    @click="resetModalOpen = true"
                >
                    <iconify-icon icon="tabler:trash" class="text-lg"></iconify-icon>
                    <span>{{ t('settings.resetBtn', { name: profileStore.activeProfile.name }) }}</span>
                </button>
            </section>
        </main>

        <ConfirmModal
            :open="resetModalOpen"
            :title="t('settings.resetTitle')"
            :description="t('settings.resetDesc', { name: profileStore.activeProfile.name })"
            :confirm-label="t('settings.resetConfirm')"
            :danger="true"
            @confirm="confirmReset"
            @close="resetModalOpen = false"
        />
    </div>
</template>
