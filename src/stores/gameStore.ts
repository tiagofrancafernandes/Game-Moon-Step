import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { computePlannedPath, getAvailableCommands, simulateLevel } from '@/engine/gameEngine';
import { getLevelById } from '@/engine/levels';
import type {
    CommandItem,
    CommandType,
    Direction,
    ErrorReason,
    LevelDefinition,
    PlannedTileMarker,
    Position,
} from '@/engine/types';
import { useProfileStore } from './profileStore';
import { soundEngine } from '@/utils/soundEngine';

export type BlockStatus = 'idle' | 'active' | 'ok' | 'error';
export type GameStatus = 'idle' | 'running' | 'error' | 'incomplete' | 'victory';
export type TicoAnim = 'none' | 'hop' | 'jump' | 'shake' | 'celebrate';

export const useGameStore = defineStore('game', () => {
    const profileStore = useProfileStore();

    const currentLevelId = ref<number>(1);
    const queue = ref<CommandItem[]>([]);
    const blockStatuses = ref<Record<string, BlockStatus>>({});
    const activeCommandIndex = ref<number | null>(null);
    const ticoPos = ref<Position>({ x: 0, y: 0 });
    const ticoDir = ref<Direction>('right');
    const ticoAnim = ref<TicoAnim>('none');
    const collectedStars = ref<Position[]>([]);
    const status = ref<GameStatus>('idle');
    const lastErrorReason = ref<ErrorReason | null>(null);
    const statusOverrideKey = ref<string | null>(null);
    const isPlaying = ref(false);
    const victoryModalOpen = ref(false);
    const lastStarsEarned = ref(0);
    const roverActive = ref(false);

    let runToken = 0;

    const level = computed<LevelDefinition | undefined>(() => getLevelById(currentLevelId.value));

    const availableCommands = computed<CommandType[]>(() => {
        if (!level.value) return [];
        return getAvailableCommands(level.value, profileStore.preferences.movementMode);
    });

    const plannedMarkers = computed<PlannedTileMarker[]>(() => {
        if (!level.value || queue.value.length === 0) return [];
        return computePlannedPath(level.value, queue.value, profileStore.preferences.movementMode);
    });

    const anchorPos = computed<Position>(() => {
        if (plannedMarkers.value.length > 0) {
            const last = plannedMarkers.value[plannedMarkers.value.length - 1];
            return { x: last.x, y: last.y };
        }
        if (level.value) {
            return { x: level.value.start.x, y: level.value.start.y };
        }
        return { x: 0, y: 0 };
    });

    const anchorDir = computed<Direction>(() => {
        if (plannedMarkers.value.length > 0) {
            return plannedMarkers.value[plannedMarkers.value.length - 1].dir;
        }
        return level.value?.start.dir ?? 'right';
    });

    const lastExecutableCommandType = computed<CommandType | null>(() => {
        for (let i = queue.value.length - 1; i >= 0; i--) {
            const t = queue.value[i].type;
            if (t !== 'repeat2' && t !== 'repeat3') {
                return t;
            }
        }
        return null;
    });

    const stepDelayMs = computed(() => {
        switch (profileStore.preferences.speed) {
            case 'slow':
                return 720;
            case 'fast':
                return 280;
            default:
                return 480;
        }
    });

    function clearStatuses() {
        blockStatuses.value = {};
        activeCommandIndex.value = null;
        lastErrorReason.value = null;
        statusOverrideKey.value = null;
    }

    function resetBoard(keepQueue = true) {
        runToken++;
        isPlaying.value = false;
        victoryModalOpen.value = false;
        roverActive.value = false;
        ticoAnim.value = 'none';
        status.value = 'idle';
        collectedStars.value = [];
        clearStatuses();
        if (level.value) {
            ticoPos.value = { x: level.value.start.x, y: level.value.start.y };
            ticoDir.value = level.value.start.dir;
        }
        if (!keepQueue) {
            queue.value = [];
        }
    }

    function loadLevel(id: number) {
        currentLevelId.value = id;
        resetBoard(false);
    }

    function addCommand(type: CommandType): boolean {
        if (isPlaying.value || !level.value) return false;
        if (queue.value.length >= level.value.maxBlocks) {
            soundEngine.error();
            return false;
        }
        const id = `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        queue.value.push({ id, type });
        if (status.value !== 'idle') {
            resetBoard(true);
        }
        soundEngine.click();
        return true;
    }

    function removeCommand(index: number) {
        if (isPlaying.value || index < 0 || index >= queue.value.length) return;
        // Truncate from the removed step onward so the trail stays continuous
        queue.value.splice(index);
        resetBoard(true);
        soundEngine.remove();
    }

    function popCommand() {
        if (isPlaying.value || queue.value.length === 0) return;
        queue.value.pop();
        resetBoard(true);
        soundEngine.remove();
    }

    function clearQueue() {
        if (isPlaying.value) return;
        resetBoard(false);
        soundEngine.remove();
    }

    function moveCommand(fromIndex: number, toIndex: number) {
        if (isPlaying.value) return;
        if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
        if (fromIndex >= queue.value.length || toIndex >= queue.value.length) return;
        const [item] = queue.value.splice(fromIndex, 1);
        queue.value.splice(toIndex, 0, item);
        resetBoard(true);
        soundEngine.click();
    }

    function wait(ms: number) {
        return new Promise((resolve) => window.setTimeout(resolve, ms));
    }

    async function runSequence() {
        if (isPlaying.value || !level.value || queue.value.length === 0) return;

        resetBoard(true);
        const myToken = ++runToken;
        isPlaying.value = true;
        status.value = 'running';

        const result = simulateLevel(level.value, queue.value, profileStore.preferences.movementMode);

        for (const step of result.steps) {
            if (myToken !== runToken) return;

            activeCommandIndex.value = step.commandIndex;
            blockStatuses.value = {
                ...blockStatuses.value,
                [step.commandId]: 'active',
            };

            if (step.status === 'error') {
                ticoDir.value = step.dir;
                ticoAnim.value = 'shake';
                soundEngine.error();
                blockStatuses.value = {
                    ...blockStatuses.value,
                    [step.commandId]: 'error',
                };
                status.value = 'error';
                lastErrorReason.value = step.reason ?? null;
                isPlaying.value = false;
                window.setTimeout(() => {
                    if (myToken === runToken) ticoAnim.value = 'none';
                }, 460);
                return;
            }

            // Execute valid step visuals
            ticoDir.value = step.dir;
            ticoPos.value = { ...step.to };
            collectedStars.value = [...step.collectedStars];

            if (step.triggeredRover) {
                roverActive.value = true;
                ticoAnim.value = 'hop';
                statusOverrideKey.value = 'play.statusRover';
                soundEngine.rover();
            } else if (step.teleported) {
                ticoAnim.value = 'jump';
                statusOverrideKey.value = 'play.statusTeleport';
                soundEngine.teleport();
            } else if (step.action === 'jump') {
                ticoAnim.value = 'jump';
                statusOverrideKey.value = null;
                soundEngine.jump();
            } else {
                ticoAnim.value = 'hop';
                statusOverrideKey.value = null;
                soundEngine.step();
            }

            if (step.newlyCollectedStars.length > 0) {
                window.setTimeout(() => {
                    if (myToken === runToken) soundEngine.star();
                }, 140);
            }

            await wait(Math.max(180, stepDelayMs.value * 0.65));
            if (myToken !== runToken) return;

            blockStatuses.value = {
                ...blockStatuses.value,
                [step.commandId]: 'ok',
            };
            soundEngine.success();
            ticoAnim.value = 'none';

            await wait(Math.max(90, stepDelayMs.value * 0.35));
        }

        if (myToken !== runToken) return;
        activeCommandIndex.value = null;

        if (result.victory) {
            status.value = 'victory';
            ticoAnim.value = 'celebrate';
            lastStarsEarned.value = Math.max(1, result.starsCollected);
            profileStore.recordLevelWin(level.value.id, result.starsCollected, queue.value.length);
            soundEngine.victory();
            isPlaying.value = false;
            await wait(350);
            if (myToken === runToken) {
                victoryModalOpen.value = true;
            }
        } else {
            status.value = 'incomplete';
            isPlaying.value = false;
        }
    }

    return {
        currentLevelId,
        level,
        availableCommands,
        plannedMarkers,
        anchorPos,
        anchorDir,
        lastExecutableCommandType,
        queue,
        blockStatuses,
        activeCommandIndex,
        ticoPos,
        ticoDir,
        ticoAnim,
        collectedStars,
        status,
        lastErrorReason,
        statusOverrideKey,
        isPlaying,
        victoryModalOpen,
        lastStarsEarned,
        roverActive,
        loadLevel,
        resetBoard,
        addCommand,
        removeCommand,
        popCommand,
        clearQueue,
        moveCommand,
        runSequence,
    };
});
