import { describe, expect, it } from 'vitest';
import { computePlannedPath, getExactDropTarget, isTileValidForDrop, simulateLevel } from '../gameEngine';
import { getLevelById, LEVELS } from '../levels';
import type { CommandItem, CommandType } from '../types';

function makeQueue(types: CommandType[]): CommandItem[] {
    return types.map((type, idx) => ({ id: `cmd-${idx}`, type }));
}

const ABSOLUTE_SOLUTIONS: Record<number, CommandType[]> = {
    1: ['right', 'right', 'right'],
    2: ['up', 'up', 'right', 'right'],
    3: ['right', 'up', 'right', 'right', 'up', 'right'],
    4: ['right', 'right', 'right', 'up', 'up', 'up'],
    5: ['up', 'left', 'left', 'up', 'up', 'up', 'right', 'right'],
    6: ['up', 'up', 'up', 'right', 'right', 'up', 'right', 'right'],
    7: ['right', 'jump', 'right'],
    8: ['up', 'jump', 'up', 'right', 'right', 'jump', 'right'],
    9: ['right', 'jump', 'right', 'up', 'jump', 'up', 'up', 'right'],
    10: ['up', 'right'],
    11: ['right', 'up', 'right', 'up', 'right'],
    12: ['right', 'jump', 'right', 'up', 'right'],
};

const ROTATION_SOLUTIONS: Record<number, CommandType[]> = {
    1: ['forward', 'forward', 'forward'],
    2: ['forward', 'forward', 'turnRight', 'forward', 'forward'],
    3: [
        'forward',
        'turnLeft',
        'forward',
        'turnRight',
        'forward',
        'forward',
        'turnLeft',
        'forward',
        'turnRight',
        'forward',
    ],
    4: ['forward', 'forward', 'forward', 'turnLeft', 'forward', 'forward', 'forward'],
    5: [
        'forward',
        'turnLeft',
        'forward',
        'forward',
        'turnRight',
        'forward',
        'forward',
        'forward',
        'turnRight',
        'forward',
        'forward',
    ],
    6: [
        'forward',
        'forward',
        'forward',
        'turnRight',
        'forward',
        'forward',
        'turnLeft',
        'forward',
        'turnRight',
        'forward',
        'forward',
    ],
    7: ['forward', 'jump', 'forward'],
    8: ['forward', 'jump', 'forward', 'turnRight', 'forward', 'forward', 'jump', 'forward'],
    9: ['forward', 'jump', 'forward', 'turnLeft', 'forward', 'jump', 'forward', 'forward', 'turnRight', 'forward'],
    10: ['forward', 'turnRight', 'forward'],
    11: ['forward', 'turnLeft', 'forward', 'turnRight', 'forward', 'turnLeft', 'forward', 'turnRight', 'forward'],
    12: ['forward', 'jump', 'forward', 'turnLeft', 'forward', 'turnRight', 'forward'],
};

describe('GameEngine core mechanics', () => {
    it('detects out-of-bounds error and preserves queue info', () => {
        const lvl = getLevelById(1)!;
        const result = simulateLevel(lvl, makeQueue(['up', 'up', 'up']), 'absolute');
        expect(result.victory).toBe(false);
        expect(result.errorStepIndex).toBe(2);
        expect(result.steps[2].reason).toBe('outOfBounds');
    });

    it('detects asteroid collision and prevents jumping over asteroids', () => {
        const lvl = getLevelById(4)!;
        const res = simulateLevel(lvl, makeQueue(['up', 'right']), 'absolute');
        expect(res.victory).toBe(false);
        expect(res.errorStepIndex).toBe(1);
        expect(res.steps[1].reason).toBe('asteroid');

        const jumpRes = simulateLevel(lvl, makeQueue(['up', 'jump']), 'absolute');
        expect(jumpRes.victory).toBe(false);
        expect(jumpRes.steps[1].reason).toBe('asteroid');
    });

    it('fails when walking into a crater, succeeds when jumping over it', () => {
        const lvl = getLevelById(7)!;
        const walk = simulateLevel(lvl, makeQueue(['right', 'right']), 'absolute');
        expect(walk.victory).toBe(false);
        expect(walk.steps[1].reason).toBe('crater');

        const jump = simulateLevel(lvl, makeQueue(['right', 'jump', 'right']), 'absolute');
        expect(jump.victory).toBe(true);
        expect(jump.starsCollected).toBe(2);
    });

    it('triggers Moon Rover zoom and collects stars along the way', () => {
        const lvl = getLevelById(10)!;
        const res = simulateLevel(lvl, makeQueue(['up', 'right']), 'absolute');
        expect(res.victory).toBe(true);
        expect(res.starsCollected).toBe(3);
        expect(res.steps[1].triggeredRover).toBe(true);
    });

    it('teleports through paired caves', () => {
        const lvl = getLevelById(11)!;
        const res = simulateLevel(lvl, makeQueue(['right', 'up', 'right']), 'absolute');
        expect(res.steps[2].teleported).toBe(true);
        expect(res.finalPos).toEqual({ x: 4, y: 1 });
    });

    it('expands repeat2 and repeat3 blocks and errors when repeat is first', () => {
        const lvl = getLevelById(1)!;
        const err = simulateLevel(lvl, makeQueue(['repeat2']), 'absolute');
        expect(err.victory).toBe(false);
        expect(err.errorStepIndex).toBe(0);
        expect(err.steps[0].reason).toBe('repeatNeedsPrev');

        const ok = simulateLevel(lvl, makeQueue(['right', 'repeat2']), 'absolute');
        expect(ok.victory).toBe(true);
        expect(ok.starsCollected).toBe(1);
    });
});

describe('computePlannedPath neutral preview', () => {
    it('returns numbered tile markers in absolute mode without error flags', () => {
        const lvl = getLevelById(1)!;
        const markers = computePlannedPath(lvl, makeQueue(['right', 'right']), 'absolute');
        expect(markers).toHaveLength(2);
        expect(markers[0]).toMatchObject({ x: 1, y: 2, dir: 'right', commandIndex: 0 });
        expect(markers[1]).toMatchObject({ x: 2, y: 2, dir: 'right', commandIndex: 1 });
    });

    it('stops silently before an obstacle or board edge', () => {
        const lvl = getLevelById(4)!;
        const markers = computePlannedPath(lvl, makeQueue(['up', 'right', 'up']), 'absolute');
        expect(markers).toHaveLength(1);
        expect(markers[0]).toMatchObject({ x: 0, y: 3, dir: 'up', commandIndex: 0 });
    });

    it('tracks turns and jumps in rotation mode', () => {
        const lvl = getLevelById(7)!;
        const markers = computePlannedPath(lvl, makeQueue(['forward', 'jump']), 'rotation');
        expect(markers).toHaveLength(2);
        expect(markers[0]).toMatchObject({ x: 1, y: 2, dir: 'right', action: 'move' });
        expect(markers[1]).toMatchObject({ x: 3, y: 2, dir: 'right', action: 'jump' });
    });
});

describe('getExactDropTarget & isTileValidForDrop', () => {
    it('targets the exact directional tile for absolute commands', () => {
        const lvl = getLevelById(4)!;
        const anchor = { x: 2, y: 2 };
        expect(getExactDropTarget(lvl, anchor, 'up', 'up')).toEqual({ x: 2, y: 1 });
        expect(getExactDropTarget(lvl, anchor, 'up', 'down')).toEqual({ x: 2, y: 3 });
        expect(getExactDropTarget(lvl, anchor, 'up', 'left')).toEqual({ x: 1, y: 2 });
        expect(getExactDropTarget(lvl, anchor, 'up', 'right')).toEqual({ x: 3, y: 2 });
        // Rejects wrong neighbor and accepts only exact tile
        expect(isTileValidForDrop({ x: 3, y: 2 }, anchor, 'up', 'right', lvl)).toBe(true);
        expect(isTileValidForDrop({ x: 2, y: 1 }, anchor, 'up', 'right', lvl)).toBe(false);
    });

    it('returns null when destination falls outside the board', () => {
        const lvl = getLevelById(1)!;
        expect(getExactDropTarget(lvl, { x: 0, y: 0 }, 'up', 'up')).toBeNull();
        expect(isTileValidForDrop({ x: 0, y: 0 }, { x: 0, y: 0 }, 'up', 'up', lvl)).toBe(false);
    });

    it('targets forward, jump (2 ahead), turns (anchor), and repeat destination', () => {
        const lvl = getLevelById(7)!;
        expect(getExactDropTarget(lvl, { x: 1, y: 2 }, 'right', 'forward')).toEqual({ x: 2, y: 2 });
        expect(getExactDropTarget(lvl, { x: 1, y: 2 }, 'right', 'jump')).toEqual({ x: 3, y: 2 });
        expect(getExactDropTarget(lvl, { x: 1, y: 2 }, 'right', 'turnLeft')).toEqual({ x: 1, y: 2 });
        expect(getExactDropTarget(lvl, { x: 1, y: 2 }, 'right', 'turnRight')).toEqual({ x: 1, y: 2 });
        expect(getExactDropTarget(lvl, { x: 0, y: 2 }, 'right', 'repeat2', 'right')).toEqual({ x: 2, y: 2 });
        expect(getExactDropTarget(lvl, { x: 0, y: 2 }, 'right', 'repeat2', null)).toBeNull();
    });
});

describe('All 12 levels are solvable', () => {
    for (const lvl of LEVELS) {
        it(`Level ${lvl.id} solvable in absolute mode within maxBlocks`, () => {
            const solution = ABSOLUTE_SOLUTIONS[lvl.id];
            expect(solution).toBeDefined();
            expect(solution.length).toBeLessThanOrEqual(lvl.maxBlocks);
            const res = simulateLevel(lvl, makeQueue(solution), 'absolute');
            expect(res.victory).toBe(true);
        });

        it(`Level ${lvl.id} solvable in rotation mode within maxBlocks`, () => {
            const solution = ROTATION_SOLUTIONS[lvl.id];
            expect(solution).toBeDefined();
            expect(solution.length).toBeLessThanOrEqual(lvl.maxBlocks);
            const res = simulateLevel(lvl, makeQueue(solution), 'rotation');
            expect(res.victory).toBe(true);
        });
    }
});
