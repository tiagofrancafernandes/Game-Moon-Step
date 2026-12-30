<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import ToastContainer from '@/components/ToastContainer.vue';

const route = useRoute();
const transitionName = ref('fade-scale');

watch(
    () => route.meta.depth,
    (toDepth, fromDepth) => {
        const to = Number(toDepth ?? 0);
        const from = Number(fromDepth ?? 0);
        if (to > from) {
            transitionName.value = 'slide-forward';
        } else if (to < from) {
            transitionName.value = 'slide-back';
        } else {
            transitionName.value = 'fade-scale';
        }
    }
);
</script>

<template>
    <div class="min-h-screen bg-[var(--color-bg)] text-[var(--color-on-surface)] overflow-x-hidden relative">
        <ToastContainer />
        <RouterView v-slot="{ Component, route: currentRoute }">
            <Transition :name="transitionName" mode="out-in">
                <component :is="Component" :key="currentRoute.fullPath" />
            </Transition>
        </RouterView>
    </div>
</template>
