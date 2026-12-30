<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useProfileStore } from '@/stores/profileStore';
import { useI18n } from '@/i18n';
import { soundEngine } from '@/utils/soundEngine';

const props = withDefaults(
    defineProps<{
        title: string;
        subtitle?: string;
        backTo?: string;
        showQuickControls?: boolean;
    }>(),
    {
        subtitle: '',
        backTo: '',
        showQuickControls: true,
    }
);

const router = useRouter();
const profileStore = useProfileStore();
const { t } = useI18n();

function handleBack() {
    soundEngine.click();
    if (props.backTo) {
        router.push(props.backTo);
    } else {
        router.back();
    }
}

function toggleSound() {
    const next = !profileStore.preferences.soundEnabled;
    profileStore.updatePreferences({ soundEnabled: next });
    if (next) soundEngine.click();
}

function toggleLanguage() {
    const next = profileStore.preferences.locale === 'pt-BR' ? 'en' : 'pt-BR';
    profileStore.updatePreferences({ locale: next });
    soundEngine.click();
}
</script>

<template>
    <header
        class="sticky top-0 z-20 w-full backdrop-blur-md border-b-2 border-[var(--color-outline-variant)] bg-[var(--color-surface)]/90"
    >
        <div class="max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
            <div class="flex items-center gap-3 min-w-0">
                <button
                    v-if="backTo"
                    type="button"
                    class="toy-btn toy-btn-surface w-11 h-11 rounded-2xl inline-flex items-center justify-center shrink-0"
                    :aria-label="t('nav.back')"
                    @click="handleBack"
                >
                    <iconify-icon icon="tabler:arrow-left" class="text-xl"></iconify-icon>
                </button>
                <div class="min-w-0">
                    <h1 class="font-headline text-2xl sm:text-3xl leading-none truncate text-[var(--color-on-surface)]">
                        {{ title }}
                    </h1>
                    <p
                        v-if="subtitle"
                        class="text-xs sm:text-sm text-[var(--color-on-surface-variant)] truncate mt-0.5"
                    >
                        {{ subtitle }}
                    </p>
                </div>
            </div>

            <div v-if="showQuickControls" class="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <slot name="actions" />

                <button
                    type="button"
                    class="toy-btn toy-btn-surface h-10 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-bold"
                    :aria-label="t('settings.language')"
                    @click="toggleLanguage"
                >
                    <iconify-icon icon="tabler:language" class="text-base text-[var(--color-primary)]"></iconify-icon>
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
                        :class="[
                            'text-xl',
                            {
                                'text-[var(--color-primary)]': profileStore.preferences.soundEnabled,
                                'text-[var(--color-on-surface-variant)]': !profileStore.preferences.soundEnabled,
                            },
                        ]"
                    ></iconify-icon>
                </button>
            </div>
        </div>
    </header>
</template>
