<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { ACCENT_COLORS, AVATAR_OPTIONS, useProfileStore, type PlayerProfile } from '@/stores/profileStore';
import { useToastStore } from '@/stores/toastStore';
import { useI18n } from '@/i18n';
import { soundEngine } from '@/utils/soundEngine';
import AppHeader from '@/components/AppHeader.vue';
import LevelAvatar from '@/components/LevelAvatar.vue';
import CartoonModal from '@/components/CartoonModal.vue';
import ConfirmModal from '@/components/ConfirmModal.vue';

const router = useRouter();
const profileStore = useProfileStore();
const toastStore = useToastStore();
const { t } = useI18n();

const formModalOpen = ref(false);
const editingId = ref<string | null>(null);
const formName = ref('');
const formAvatar = ref(AVATAR_OPTIONS[0].id);
const formColor = ref(ACCENT_COLORS[0].value);

const deleteTarget = ref<PlayerProfile | null>(null);

function openCreate() {
    soundEngine.click();
    editingId.value = null;
    formName.value = '';
    formAvatar.value = AVATAR_OPTIONS[profileStore.profiles.length % AVATAR_OPTIONS.length].id;
    formColor.value = ACCENT_COLORS[profileStore.profiles.length % ACCENT_COLORS.length].value;
    formModalOpen.value = true;
}

function openEdit(profile: PlayerProfile) {
    soundEngine.click();
    editingId.value = profile.id;
    formName.value = profile.name;
    formAvatar.value = profile.avatar;
    formColor.value = profile.accentColor;
    formModalOpen.value = true;
}

function saveProfile() {
    const clean = formName.value.trim();
    if (!clean) return;
    if (editingId.value) {
        profileStore.updateProfile(editingId.value, {
            name: clean,
            avatar: formAvatar.value,
            accentColor: formColor.value,
        });
        toastStore.show(t('profiles.updatedToast'), 'success');
    } else {
        const created = profileStore.createProfile(clean, formAvatar.value, formColor.value);
        toastStore.show(t('profiles.createdToast', { name: created.name }), 'success');
    }
    soundEngine.success();
    formModalOpen.value = false;
}

function pickProfile(profile: PlayerProfile) {
    soundEngine.click();
    profileStore.selectProfile(profile.id);
    toastStore.show(t('profiles.selectedToast', { name: profile.name }), 'info', 2200);
    router.push('/');
}

function requestDelete(profile: PlayerProfile) {
    if (profileStore.profiles.length <= 1) {
        soundEngine.error();
        toastStore.show(t('profiles.minOneProfile'), 'warning');
        return;
    }
    deleteTarget.value = profile;
}

function confirmDelete() {
    if (!deleteTarget.value) return;
    profileStore.deleteProfile(deleteTarget.value.id);
    deleteTarget.value = null;
    soundEngine.remove();
    toastStore.show(t('profiles.deletedToast'), 'info');
}
</script>

<template>
    <div class="min-h-screen flex flex-col">
        <AppHeader :title="t('profiles.title')" :subtitle="t('profiles.subtitle')" back-to="/" />

        <main class="max-w-2xl w-full mx-auto px-4 py-6 flex flex-col gap-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <article
                    v-for="profile in profileStore.profiles"
                    :key="profile.id"
                    :class="[
                        'toy-card p-4 flex flex-col gap-3 transition-colors',
                        {
                            'border-[var(--color-primary-container)] ring-2 ring-[var(--color-primary-container)]/30':
                                profile.id === profileStore.activeProfileId,
                        },
                    ]"
                >
                    <button
                        type="button"
                        class="flex items-center gap-3 text-left w-full"
                        @click="pickProfile(profile)"
                    >
                        <LevelAvatar :avatar="profile.avatar" :color="profile.accentColor" size="md" />
                        <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-2">
                                <h2 class="text-lg font-bold truncate">{{ profile.name }}</h2>
                                <span
                                    v-if="profile.id === profileStore.activeProfileId"
                                    class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-primary-container)] text-white"
                                >
                                    {{ t('profiles.activeBadge') }}
                                </span>
                            </div>
                            <div class="flex items-center gap-3 text-xs text-[var(--color-on-surface-variant)] mt-1">
                                <span class="inline-flex items-center gap-1">
                                    <iconify-icon
                                        icon="tabler:flag-3-filled"
                                        class="text-[var(--color-primary)]"
                                    ></iconify-icon>
                                    {{
                                        t('profiles.statsLevels', {
                                            done: profileStore.getProfileStats(profile).done,
                                            total: profileStore.getProfileStats(profile).total,
                                        })
                                    }}
                                </span>
                                <span class="inline-flex items-center gap-1">
                                    <iconify-icon icon="tabler:star-filled" class="text-amber-400"></iconify-icon>
                                    {{ profileStore.getProfileStats(profile).stars }}
                                </span>
                            </div>
                        </div>
                    </button>

                    <div
                        class="flex items-center justify-end gap-2 pt-1 border-t border-[var(--color-outline-variant)]/60"
                    >
                        <button
                            type="button"
                            class="toy-btn toy-btn-surface px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1"
                            @click="openEdit(profile)"
                        >
                            <iconify-icon icon="tabler:pencil" class="text-sm"></iconify-icon>
                            <span>{{ t('profiles.editTitle').split(' ')[0] }}</span>
                        </button>
                        <button
                            type="button"
                            class="toy-btn toy-btn-surface px-3 py-1.5 rounded-full text-xs font-bold text-[var(--color-error)] inline-flex items-center gap-1"
                            @click="requestDelete(profile)"
                        >
                            <iconify-icon icon="tabler:trash" class="text-sm"></iconify-icon>
                            <span>{{ t('profiles.delete') }}</span>
                        </button>
                    </div>
                </article>
            </div>

            <button
                type="button"
                class="toy-btn toy-btn-primary w-full py-4 rounded-full text-base font-bold inline-flex items-center justify-center gap-2 mt-2"
                @click="openCreate"
            >
                <iconify-icon icon="tabler:user-plus" class="text-xl"></iconify-icon>
                <span>{{ t('profiles.create') }}</span>
            </button>
        </main>

        <!-- Create / Edit Modal -->
        <CartoonModal
            :open="formModalOpen"
            :title="editingId ? t('profiles.editTitle') : t('profiles.createTitle')"
            @close="formModalOpen = false"
        >
            <form class="flex flex-col gap-5" @submit.prevent="saveProfile">
                <div class="flex justify-center">
                    <LevelAvatar :avatar="formAvatar" :color="formColor" size="lg" />
                </div>

                <label class="flex flex-col gap-1.5">
                    <span class="text-sm font-bold">{{ t('profiles.nameLabel') }}</span>
                    <input
                        v-model="formName"
                        type="text"
                        maxlength="18"
                        required
                        :placeholder="t('profiles.namePlaceholder')"
                        class="w-full px-4 py-3 rounded-2xl bg-[var(--color-surface-low)] border-2 border-[var(--color-outline-variant)] focus:border-[var(--color-primary-container)] focus:outline-none text-base"
                    />
                </label>

                <div>
                    <span class="text-sm font-bold block mb-2">{{ t('profiles.avatarLabel') }}</span>
                    <div class="grid grid-cols-6 gap-2">
                        <button
                            v-for="opt in AVATAR_OPTIONS"
                            :key="opt.id"
                            type="button"
                            :class="[
                                'aspect-square rounded-2xl border-2 inline-flex items-center justify-center text-2xl transition-transform',
                                {
                                    'border-[var(--color-primary-container)] bg-[var(--color-cyan-light)] scale-105':
                                        formAvatar === opt.id,
                                    'border-[var(--color-outline-variant)] bg-[var(--color-surface-low)]':
                                        formAvatar !== opt.id,
                                },
                            ]"
                            @click="formAvatar = opt.id"
                        >
                            <iconify-icon :icon="opt.icon"></iconify-icon>
                        </button>
                    </div>
                </div>

                <div>
                    <span class="text-sm font-bold block mb-2">{{ t('profiles.colorLabel') }}</span>
                    <div class="flex items-center gap-2.5 flex-wrap">
                        <button
                            v-for="c in ACCENT_COLORS"
                            :key="c.id"
                            type="button"
                            :style="{ backgroundColor: c.value }"
                            :class="[
                                'w-10 h-10 rounded-full border-4 transition-transform',
                                {
                                    'border-[var(--color-on-surface)] scale-110': formColor === c.value,
                                    'border-white/60': formColor !== c.value,
                                },
                            ]"
                            @click="formColor = c.value"
                        ></button>
                    </div>
                </div>

                <div class="flex gap-2.5 pt-2">
                    <button
                        type="button"
                        class="toy-btn toy-btn-surface flex-1 py-3 rounded-full text-sm font-bold"
                        @click="formModalOpen = false"
                    >
                        {{ t('profiles.cancel') }}
                    </button>
                    <button type="submit" class="toy-btn toy-btn-primary flex-1 py-3 rounded-full text-sm font-bold">
                        {{ t('profiles.save') }}
                    </button>
                </div>
            </form>
        </CartoonModal>

        <ConfirmModal
            :open="Boolean(deleteTarget)"
            :title="t('profiles.deleteTitle')"
            :description="t('profiles.deleteDesc', { name: deleteTarget?.name ?? '' })"
            :confirm-label="t('profiles.confirmDelete')"
            :danger="true"
            @confirm="confirmDelete"
            @close="deleteTarget = null"
        />
    </div>
</template>
