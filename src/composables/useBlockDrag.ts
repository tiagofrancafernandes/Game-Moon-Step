import { onBeforeUnmount, ref } from 'vue';
import type { CommandType } from '@/engine/types';

export interface UseBlockDragOptions {
    onAdd: (cmd: CommandType) => void;
    isDisabled: () => boolean;
    canDropOnTile?: (tileKey: string, cmd: CommandType) => boolean;
    onRejectDrop?: (cmd: CommandType) => void;
}

const DRAG_THRESHOLD_PX = 8;

/**
 * Universal Pointer-Events drag & drop composable for palette command blocks.
 * Works identically with mouse (desktop) and touch/stylus (mobile/tablet).
 * Short taps below DRAG_THRESHOLD_PX still fire onAdd immediately.
 */
export function useBlockDrag(options: UseBlockDragOptions) {
    const activeCommand = ref<CommandType | null>(null);
    const isDragging = ref(false);
    const ghostPos = ref({ x: 0, y: 0 });
    const hoveredTileKey = ref<string | null>(null);
    const isOverQueue = ref(false);

    let startX = 0;
    let startY = 0;
    let pointerId: number | null = null;

    function hitTest(x: number, y: number) {
        const el = document.elementFromPoint(x, y);
        const tile = el?.closest<HTMLElement>('[data-tile-key]');
        hoveredTileKey.value = tile?.dataset.tileKey ?? null;
        isOverQueue.value = Boolean(el?.closest('[data-queue-drop]'));
    }

    function onPointerMove(e: PointerEvent) {
        if (pointerId !== e.pointerId || !activeCommand.value) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        ghostPos.value = { x: e.clientX, y: e.clientY };

        if (!isDragging.value && Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
            isDragging.value = true;
        }

        if (isDragging.value) {
            hitTest(e.clientX, e.clientY);
        }
    }

    function cleanup() {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerCancel);
        pointerId = null;
        activeCommand.value = null;
        isDragging.value = false;
        hoveredTileKey.value = null;
        isOverQueue.value = false;
    }

    function onPointerUp(e: PointerEvent) {
        if (pointerId !== e.pointerId || !activeCommand.value) return;
        const cmd = activeCommand.value;
        const wasDragging = isDragging.value;
        const tileKey = hoveredTileKey.value;
        const droppedOnQueue = isOverQueue.value;
        cleanup();

        if (options.isDisabled()) return;

        if (!wasDragging || droppedOnQueue) {
            options.onAdd(cmd);
            return;
        }

        if (tileKey) {
            if (!options.canDropOnTile || options.canDropOnTile(tileKey, cmd)) {
                options.onAdd(cmd);
            } else {
                options.onRejectDrop?.(cmd);
            }
        }
    }

    function onPointerCancel(e: PointerEvent) {
        if (pointerId !== e.pointerId) return;
        cleanup();
    }

    function startDrag(cmd: CommandType, e: PointerEvent) {
        if (options.isDisabled() || e.button > 0) return;
        if (pointerId !== null) cleanup();

        pointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        ghostPos.value = { x: e.clientX, y: e.clientY };
        activeCommand.value = cmd;
        isDragging.value = false;
        hoveredTileKey.value = null;
        isOverQueue.value = false;

        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
        window.addEventListener('pointercancel', onPointerCancel);
    }

    onBeforeUnmount(() => {
        cleanup();
    });

    return {
        activeCommand,
        isDragging,
        ghostPos,
        hoveredTileKey,
        isOverQueue,
        startDrag,
    };
}
