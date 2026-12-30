<script setup lang="ts">
import { computed } from 'vue';
import type { Direction, LevelDefinition, ObstacleDefinition, Position } from '@/engine/types';
import type { TicoAnim } from '@/stores/gameStore';
import { DIR_DEGREES, posKey } from '@/engine/gameEngine';

const props = defineProps<{
    level: LevelDefinition;
    ticoPos: Position;
    ticoDir: Direction;
    ticoAnim: TicoAnim;
    collectedStars: Position[];
    roverActive: boolean;
}>();

const collectedSet = computed(() => new Set(props.collectedStars.map(posKey)));

const cells = computed(() => {
    const list: Array<{ x: number; y: number; key: string }> = [];
    for (let y = 0; y < props.level.rows; y++) {
        for (let x = 0; x < props.level.cols; x++) {
            list.push({ x, y, key: `${x},${y}` });
        }
    }
    return list;
});

function getObstacle(x: number, y: number): ObstacleDefinition | undefined {
    return props.level.obstacles.find((o) => o.x === x && o.y === y);
}

function isGoal(x: number, y: number): boolean {
    return props.level.goal.x === x && props.level.goal.y === y;
}

function isStart(x: number, y: number): boolean {
    return props.level.start.x === x && props.level.start.y === y;
}

function hasUncollectedStar(x: number, y: number): boolean {
    if (collectedSet.value.has(`${x},${y}`)) return false;
    return props.level.stars.some((s) => s.x === x && s.y === y);
}

function hasRover(x: number, y: number): boolean {
    if (props.roverActive || !props.level.rover) return false;
    return props.level.rover.x === x && props.level.rover.y === y;
}

function isTicoHere(x: number, y: number): boolean {
    return props.ticoPos.x === x && props.ticoPos.y === y;
}

const ticoRotation = computed(() => DIR_DEGREES[props.ticoDir]);

const ticoFacingStyle = computed(() => ({
    transform: `rotate(${ticoRotation.value}deg)`,
}));

const ticoAnimClass = computed(() => {
    switch (props.ticoAnim) {
        case 'hop':
            return 'animate-tico-hop';
        case 'jump':
            return 'animate-tico-jump';
        case 'shake':
            return 'animate-tico-shake';
        case 'celebrate':
            return 'animate-tico-celebrate';
        default:
            return '';
    }
});

const iconSizeClass = computed(() => {
    const maxDim = Math.max(props.level.cols, props.level.rows);
    if (maxDim >= 7) return 'text-xl sm:text-3xl';
    if (maxDim >= 6) return 'text-2xl sm:text-4xl';
    return 'text-3xl sm:text-5xl';
});

function tileBgClass(x: number, y: number): string {
    const obs = getObstacle(x, y);
    if (isGoal(x, y)) {
        return 'bg-[var(--color-warning-bg)] border-[var(--color-secondary-container)] shadow-[inset_0_-3px_0_rgba(167,58,0,0.2)]';
    }
    if (obs?.type === 'asteroid') {
        return 'bg-[var(--color-surface-highest)] border-[var(--color-outline)]/60 shadow-[inset_0_-3px_0_rgba(0,0,0,0.12)]';
    }
    if (obs?.type === 'crater') {
        return 'bg-[var(--color-surface-high)] border-dashed border-[var(--color-jump)]/70';
    }
    if (obs?.type === 'alien') {
        return 'bg-[var(--color-success-bg)]/60 border-[var(--color-success-solid)]/40';
    }
    if (obs?.type === 'cave') {
        return 'bg-[var(--color-jump-light)] border-[var(--color-jump)] animate-cave-pulse';
    }
    if (isStart(x, y)) {
        return 'bg-[var(--color-cyan-light)]/70 border-[var(--color-primary)]/40';
    }
    return 'bg-[var(--color-surface-card)] border-[var(--color-outline-variant)] shadow-[inset_0_-3px_0_var(--shadow-toy)]';
}
</script>

<template>
    <div class="rounded-3xl bg-[var(--color-surface-low)] border-2 border-[var(--color-outline-variant)] p-2.5 sm:p-4">
        <div
            class="grid gap-1.5 sm:gap-2.5 mx-auto w-full max-w-[540px]"
            :style="{
                gridTemplateColumns: `repeat(${level.cols}, minmax(0, 1fr))`,
            }"
            role="grid"
            :aria-label="`Moon grid ${level.cols} by ${level.rows}`"
        >
            <div
                v-for="cell in cells"
                :key="cell.key"
                :class="[
                    'relative aspect-square rounded-2xl border-2 flex items-center justify-center transition-colors select-none',
                    tileBgClass(cell.x, cell.y),
                ]"
                role="gridcell"
            >
                <!-- Subtle start pad dot -->
                <span
                    v-if="isStart(cell.x, cell.y) && !isTicoHere(cell.x, cell.y)"
                    class="w-3 h-3 rounded-full bg-[var(--color-primary)]/30"
                ></span>

                <!-- Obstacles -->
                <iconify-icon
                    v-if="getObstacle(cell.x, cell.y)?.type === 'asteroid'"
                    icon="tabler:meteor"
                    :class="[iconSizeClass, 'text-[var(--color-on-surface-variant)]']"
                ></iconify-icon>

                <iconify-icon
                    v-else-if="getObstacle(cell.x, cell.y)?.type === 'crater'"
                    icon="tabler:circle-dotted"
                    :class="[iconSizeClass, 'text-[var(--color-jump)]']"
                ></iconify-icon>

                <iconify-icon
                    v-else-if="getObstacle(cell.x, cell.y)?.type === 'alien' && !isTicoHere(cell.x, cell.y)"
                    icon="tabler:alien"
                    :class="[iconSizeClass, 'text-[var(--color-success-solid)] animate-goal-float']"
                ></iconify-icon>

                <iconify-icon
                    v-else-if="getObstacle(cell.x, cell.y)?.type === 'cave' && !isTicoHere(cell.x, cell.y)"
                    icon="tabler:topology-ring-3"
                    :class="[iconSizeClass, 'text-[var(--color-jump)]']"
                ></iconify-icon>

                <!-- Star collectible -->
                <iconify-icon
                    v-if="hasUncollectedStar(cell.x, cell.y) && !isTicoHere(cell.x, cell.y)"
                    icon="tabler:star-filled"
                    :class="[
                        'text-amber-400 drop-shadow-sm animate-star-twinkle absolute',
                        level.cols >= 7 ? 'text-lg sm:text-2xl' : 'text-xl sm:text-3xl',
                    ]"
                ></iconify-icon>

                <!-- Moon Rover pickup -->
                <div
                    v-if="hasRover(cell.x, cell.y) && !isTicoHere(cell.x, cell.y)"
                    class="w-4/5 h-4/5 rounded-xl bg-[var(--color-cyan-light)] border-2 border-[var(--color-cyan)] flex items-center justify-center"
                >
                    <iconify-icon
                        icon="tabler:car-suv"
                        :class="[iconSizeClass, 'text-[var(--color-cyan)]']"
                    ></iconify-icon>
                </div>

                <!-- Goal (Rocket / Flag) -->
                <iconify-icon
                    v-if="isGoal(cell.x, cell.y) && !isTicoHere(cell.x, cell.y)"
                    :icon="level.goalType === 'rocket' ? 'tabler:rocket' : 'tabler:flag-3-filled'"
                    :class="[
                        iconSizeClass,
                        'text-[var(--color-secondary-container)] animate-goal-float drop-shadow-sm',
                    ]"
                ></iconify-icon>

                <!-- Tico (Astronaut) -->
                <div
                    v-if="isTicoHere(cell.x, cell.y)"
                    :class="[
                        'relative z-10 w-[86%] h-[86%] rounded-full flex items-center justify-center border-2 border-white shadow-md transition-transform duration-200',
                        ticoAnimClass,
                        {
                            'bg-[var(--color-primary-container)]': !roverActive,
                            'bg-[var(--color-cyan)]': roverActive,
                        },
                    ]"
                >
                    <!-- Directional gaze cone + pointer on badge rim -->
                    <div
                        class="pointer-events-none absolute inset-0 transition-transform duration-200 ease-out"
                        :style="{ transform: `rotate(${ticoRotation}deg)` }"
                        aria-hidden="true"
                    >
                        <!-- Soft 2D sight cone pointing to the next tile -->
                        <div
                            class="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-8 opacity-55"
                            style="
                                clip-path: polygon(50% 100%, 0% 0%, 100% 0%);
                                background: linear-gradient(to top, rgba(250, 204, 21, 0.75), rgba(250, 204, 21, 0));
                            "
                        ></div>
                        <!-- Bold directional nose pill -->
                        <div
                            class="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-amber-300 border-2 border-white shadow-sm flex items-center justify-center"
                        >
                            <iconify-icon
                                icon="tabler:chevron-up"
                                class="text-amber-950 text-sm font-bold"
                            ></iconify-icon>
                        </div>
                    </div>

                    <div
                        class="relative z-10 flex items-center justify-center transition-transform duration-200 ease-out"
                        :style="ticoFacingStyle"
                    >
                        <iconify-icon
                            :icon="roverActive ? 'tabler:car-suv' : 'fluent-emoji-flat:astronaut'"
                            :class="[
                                'drop-shadow-sm',
                                roverActive ? 'text-white' : '',
                                level.cols >= 7 ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-5xl',
                            ]"
                        ></iconify-icon>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
