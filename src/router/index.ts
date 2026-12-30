import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import HomeView from '@/views/HomeView.vue';
import ProfilesView from '@/views/ProfilesView.vue';
import SettingsView from '@/views/SettingsView.vue';
import LevelsView from '@/views/LevelsView.vue';
import PlayView from '@/views/PlayView.vue';
import { getLevelById } from '@/engine/levels';
import { useProfileStore } from '@/stores/profileStore';
import { useToastStore } from '@/stores/toastStore';

const routes: RouteRecordRaw[] = [
    {
        path: '/',
        name: 'home',
        component: HomeView,
        meta: { depth: 0 },
    },
    {
        path: '/profiles',
        name: 'profiles',
        component: ProfilesView,
        meta: { depth: 1 },
    },
    {
        path: '/settings',
        name: 'settings',
        component: SettingsView,
        meta: { depth: 1 },
    },
    {
        path: '/levels',
        name: 'levels',
        component: LevelsView,
        meta: { depth: 2 },
    },
    {
        path: '/play/:levelId',
        name: 'play',
        component: PlayView,
        meta: { depth: 3 },
        beforeEnter: (to) => {
            const levelId = Number(to.params.levelId);
            const lvl = getLevelById(levelId);
            if (!lvl) {
                return { name: 'levels' };
            }
            const profileStore = useProfileStore();
            if (!profileStore.isLevelUnlocked(levelId)) {
                const toastStore = useToastStore();
                const isPt = profileStore.preferences.locale === 'pt-BR';
                toastStore.show(
                    isPt
                        ? `Complete a Fase ${levelId - 1} para liberar esta missão!`
                        : `Complete Level ${levelId - 1} to unlock this mission!`,
                    'warning',
                    3200,
                    'tabler:lock'
                );
                return { name: 'levels' };
            }
            return true;
        },
    },
    {
        path: '/:pathMatch(.*)*',
        redirect: '/',
    },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior() {
        return { top: 0 };
    },
});

export default router;
