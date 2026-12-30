import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { MovementMode } from '@/engine/types';
import { LEVELS } from '@/engine/levels';
import type { Locale } from '@/i18n';
import { setSoundEnabled } from '@/utils/soundEngine';

export type ThemeMode = 'light' | 'dark';
export type GameSpeed = 'slow' | 'normal' | 'fast';

export interface ProfilePreferences {
    locale: Locale;
    theme: ThemeMode;
    soundEnabled: boolean;
    speed: GameSpeed;
    movementMode: MovementMode;
}

export interface LevelCompletion {
    stars: number;
    bestBlocks: number;
    completedAt: number;
}

export interface ProfileProgress {
    unlockedLevelId: number;
    completedLevels: Record<number, LevelCompletion>;
}

export interface PlayerProfile {
    id: string;
    name: string;
    avatar: string;
    accentColor: string;
    createdAt: number;
    preferences: ProfilePreferences;
    progress: ProfileProgress;
}

interface PersistedState {
    version: number;
    activeProfileId: string;
    profiles: PlayerProfile[];
}

const STORAGE_KEY = 'moon-step:v1';

export const AVATAR_OPTIONS = [
    { id: 'rocket', icon: 'tabler:rocket', label: 'Rocket' },
    { id: 'planet', icon: 'tabler:planet', label: 'Planet' },
    { id: 'star', icon: 'tabler:star-filled', label: 'Star' },
    { id: 'ufo', icon: 'tabler:ufo', label: 'UFO' },
    { id: 'comet', icon: 'tabler:comet', label: 'Comet' },
    { id: 'moon', icon: 'tabler:moon-stars', label: 'Moon' },
];

export const ACCENT_COLORS = [
    { id: 'blue', value: '#2563EB' },
    { id: 'orange', value: '#FD651E' },
    { id: 'purple', value: '#7C3AED' },
    { id: 'green', value: '#16A34A' },
    { id: 'pink', value: '#DB2777' },
    { id: 'cyan', value: '#0284C7' },
];

function createDefaultPreferences(): ProfilePreferences {
    return {
        locale: 'pt-BR',
        theme: 'light',
        soundEnabled: true,
        speed: 'normal',
        movementMode: 'absolute',
    };
}

function createDefaultProfile(name = 'Tico', avatar = 'rocket', accentColor = '#2563EB'): PlayerProfile {
    return {
        id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name,
        avatar,
        accentColor,
        createdAt: Date.now(),
        preferences: createDefaultPreferences(),
        progress: {
            unlockedLevelId: 1,
            completedLevels: {},
        },
    };
}

function loadInitialState(): PersistedState {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw) as PersistedState;
            if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
                return parsed;
            }
        }
    } catch {
        // Fallback to default state if storage is unavailable or corrupted
    }
    const starter = createDefaultProfile('Tico', 'rocket', '#2563EB');
    return {
        version: 1,
        activeProfileId: starter.id,
        profiles: [starter],
    };
}

function applyTheme(theme: ThemeMode) {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('dark', theme === 'dark');
}

function applyLang(locale: Locale) {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = locale;
    const isPt = locale === 'pt-BR';
    document.title = isPt ? 'Moon Step — Tico na Lua' : 'Moon Step — Tico on the Moon';
    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
        desc.setAttribute(
            'content',
            isPt
                ? 'Ajude o pequeno astronauta Tico a atravessar a Lua usando blocos visuais! Um puzzle educativo de lógica e programação (coding-lite) para crianças a partir de 5 anos.'
                : 'Help the little astronaut Tico cross the Moon using visual command blocks! An educational coding-lite logic puzzle game for kids ages 5+.'
        );
    }
}

export const useProfileStore = defineStore('profiles', () => {
    const initial = loadInitialState();
    const profiles = ref<PlayerProfile[]>(initial.profiles);
    const activeProfileId = ref<string>(
        initial.profiles.some((p) => p.id === initial.activeProfileId)
            ? initial.activeProfileId
            : initial.profiles[0].id
    );

    const activeProfile = computed<PlayerProfile>(() => {
        return profiles.value.find((p) => p.id === activeProfileId.value) ?? profiles.value[0];
    });

    const preferences = computed<ProfilePreferences>(() => activeProfile.value.preferences);
    const progress = computed<ProfileProgress>(() => activeProfile.value.progress);

    const totalStarsEarned = computed(() => {
        return Object.values(activeProfile.value.progress.completedLevels).reduce((sum, c) => sum + c.stars, 0);
    });

    const completedCount = computed(() => {
        return Object.keys(activeProfile.value.progress.completedLevels).length;
    });

    function persist() {
        const payload: PersistedState = {
            version: 1,
            activeProfileId: activeProfileId.value,
            profiles: profiles.value,
        };
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        } catch {
            // Storage quota or privacy mode fallback
        }
    }

    function syncSideEffects() {
        applyTheme(activeProfile.value.preferences.theme);
        applyLang(activeProfile.value.preferences.locale);
        setSoundEnabled(activeProfile.value.preferences.soundEnabled);
    }

    function init() {
        syncSideEffects();
        persist();
    }

    function selectProfile(id: string) {
        if (!profiles.value.some((p) => p.id === id)) return;
        activeProfileId.value = id;
        syncSideEffects();
        persist();
    }

    function createProfile(name: string, avatar: string, accentColor: string): PlayerProfile {
        const cleanName = name.trim() || 'Astronauta';
        const profile = createDefaultProfile(cleanName, avatar, accentColor);
        profiles.value.push(profile);
        activeProfileId.value = profile.id;
        syncSideEffects();
        persist();
        return profile;
    }

    function updateProfile(id: string, data: { name?: string; avatar?: string; accentColor?: string }) {
        const target = profiles.value.find((p) => p.id === id);
        if (!target) return;
        if (data.name !== undefined) target.name = data.name.trim() || target.name;
        if (data.avatar !== undefined) target.avatar = data.avatar;
        if (data.accentColor !== undefined) target.accentColor = data.accentColor;
        persist();
    }

    function deleteProfile(id: string): boolean {
        if (profiles.value.length <= 1) return false;
        const idx = profiles.value.findIndex((p) => p.id === id);
        if (idx === -1) return false;
        profiles.value.splice(idx, 1);
        if (activeProfileId.value === id) {
            activeProfileId.value = profiles.value[0].id;
            syncSideEffects();
        }
        persist();
        return true;
    }

    function updatePreferences(patch: Partial<ProfilePreferences>) {
        const target = activeProfile.value;
        target.preferences = { ...target.preferences, ...patch };
        syncSideEffects();
        persist();
    }

    function isLevelUnlocked(levelId: number): boolean {
        return levelId <= activeProfile.value.progress.unlockedLevelId;
    }

    function getLevelCompletion(levelId: number): LevelCompletion | undefined {
        return activeProfile.value.progress.completedLevels[levelId];
    }

    function recordLevelWin(levelId: number, starsCollected: number, blocksUsed: number) {
        const prog = activeProfile.value.progress;
        const existing = prog.completedLevels[levelId];
        // Award at least 1 star for completing a level
        const awardedStars = Math.max(1, starsCollected);
        prog.completedLevels[levelId] = {
            stars: existing ? Math.max(existing.stars, awardedStars) : awardedStars,
            bestBlocks: existing ? Math.min(existing.bestBlocks, blocksUsed) : blocksUsed,
            completedAt: Date.now(),
        };
        if (levelId >= prog.unlockedLevelId && levelId < LEVELS.length) {
            prog.unlockedLevelId = levelId + 1;
        }
        persist();
    }

    function resetProfileProgress() {
        activeProfile.value.progress = {
            unlockedLevelId: 1,
            completedLevels: {},
        };
        persist();
    }

    function getProfileStats(profile: PlayerProfile) {
        const done = Object.keys(profile.progress.completedLevels).length;
        const stars = Object.values(profile.progress.completedLevels).reduce((sum, c) => sum + c.stars, 0);
        return { done, total: LEVELS.length, stars };
    }

    return {
        profiles,
        activeProfileId,
        activeProfile,
        preferences,
        progress,
        totalStarsEarned,
        completedCount,
        init,
        selectProfile,
        createProfile,
        updateProfile,
        deleteProfile,
        updatePreferences,
        isLevelUnlocked,
        getLevelCompletion,
        recordLevelWin,
        resetProfileProgress,
        getProfileStats,
    };
});
