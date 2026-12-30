import type {
    CommandItem,
    CommandType,
    Direction,
    ErrorReason,
    LevelDefinition,
    MovementMode,
    ObstacleDefinition,
    Position,
    SimulationResult,
    StepEvent,
} from './types';

export const DIR_VECTORS: Record<Direction, Position> = {
    up: { x: 0, y: -1 },
    right: { x: 1, y: 0 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
};

export const DIR_ORDER: Direction[] = ['up', 'right', 'down', 'left'];

export const DIR_DEGREES: Record<Direction, number> = {
    up: 0,
    right: 90,
    down: 180,
    left: 270,
};

export function rotateLeft(dir: Direction): Direction {
    const idx = DIR_ORDER.indexOf(dir);
    return DIR_ORDER[(idx + 3) % 4];
}

export function rotateRight(dir: Direction): Direction {
    const idx = DIR_ORDER.indexOf(dir);
    return DIR_ORDER[(idx + 1) % 4];
}

export function posKey(pos: Position): string {
    return `${pos.x},${pos.y}`;
}

export function isInsideBoard(pos: Position, level: LevelDefinition): boolean {
    return pos.x >= 0 && pos.x < level.cols && pos.y >= 0 && pos.y < level.rows;
}

function getObstacleAt(pos: Position, level: LevelDefinition): ObstacleDefinition | undefined {
    return level.obstacles.find((obs) => obs.x === pos.x && obs.y === pos.y);
}

function findCavePartner(cave: ObstacleDefinition, level: LevelDefinition): ObstacleDefinition | undefined {
    if (!cave.pair) return undefined;
    return level.obstacles.find(
        (obs) => obs.type === 'cave' && obs.pair === cave.pair && (obs.x !== cave.x || obs.y !== cave.y)
    );
}

function hasStarAt(pos: Position, level: LevelDefinition, collected: Set<string>): boolean {
    const key = posKey(pos);
    if (collected.has(key)) return false;
    return level.stars.some((s) => s.x === pos.x && s.y === pos.y);
}

function obstacleToError(obs: ObstacleDefinition): ErrorReason {
    switch (obs.type) {
        case 'asteroid':
            return 'asteroid';
        case 'crater':
            return 'crater';
        case 'alien':
            return 'alien';
        case 'cave':
            return 'cave';
    }
}

export function getAvailableCommands(level: LevelDefinition, mode: MovementMode): CommandType[] {
    const base: CommandType[] =
        mode === 'absolute' ? ['up', 'right', 'down', 'left'] : ['forward', 'turnLeft', 'turnRight'];

    if (level.allowJump) {
        base.push('jump');
    }
    if (level.allowRepeat) {
        base.push('repeat2', 'repeat3');
    }
    return base;
}

interface ExpandedCommand {
    commandIndex: number;
    commandId: string;
    commandType: CommandType;
    repeatIteration?: number;
}

function expandQueue(queue: CommandItem[]): { expanded: ExpandedCommand[]; errorAt?: ExpandedCommand } {
    const expanded: ExpandedCommand[] = [];
    let lastExecutableType: CommandType | null = null;

    for (let i = 0; i < queue.length; i++) {
        const item = queue[i];
        if (item.type === 'repeat2' || item.type === 'repeat3') {
            if (!lastExecutableType) {
                return {
                    expanded,
                    errorAt: {
                        commandIndex: i,
                        commandId: item.id,
                        commandType: item.type,
                    },
                };
            }
            const times = item.type === 'repeat2' ? 2 : 3;
            for (let r = 1; r <= times; r++) {
                expanded.push({
                    commandIndex: i,
                    commandId: item.id,
                    commandType: lastExecutableType,
                    repeatIteration: r,
                });
            }
        } else {
            lastExecutableType = item.type;
            expanded.push({
                commandIndex: i,
                commandId: item.id,
                commandType: item.type,
            });
        }
    }

    return { expanded };
}

/**
 * Simulates a command queue against a level definition.
 * Pure function — safe for unit tests and step-by-step UI playback.
 */
export function simulateLevel(level: LevelDefinition, queue: CommandItem[], _mode: MovementMode): SimulationResult {
    let pos: Position = { x: level.start.x, y: level.start.y };
    let dir: Direction = level.start.dir;
    const collected = new Set<string>();
    const steps: StepEvent[] = [];
    let victory = false;
    let errorStepIndex: number | null = null;
    let errorCommandId: string | null = null;
    let roverUsed = false;

    const snapshotStars = (): Position[] =>
        Array.from(collected).map((k) => {
            const [x, y] = k.split(',').map(Number);
            return { x, y };
        });

    const collectAt = (p: Position, newly: Position[]) => {
        if (hasStarAt(p, level, collected)) {
            collected.add(posKey(p));
            newly.push({ x: p.x, y: p.y });
        }
    };

    const { expanded, errorAt } = expandQueue(queue);

    // If a repeat block had nothing before it, run up to that index then report error
    if (errorAt && expanded.length === 0) {
        steps.push({
            commandIndex: errorAt.commandIndex,
            commandId: errorAt.commandId,
            commandType: errorAt.commandType,
            status: 'error',
            reason: 'repeatNeedsPrev',
            from: { ...pos },
            to: { ...pos },
            dir,
            action: 'error',
            collectedStars: snapshotStars(),
            newlyCollectedStars: [],
            triggeredRover: false,
            teleported: false,
            reachedGoal: false,
        });
        return {
            steps,
            victory: false,
            starsCollected: collected.size,
            totalStars: level.stars.length,
            errorStepIndex: errorAt.commandIndex,
            errorCommandId: errorAt.commandId,
            finalPos: pos,
            finalDir: dir,
        };
    }

    for (const entry of expanded) {
        if (victory) break;

        const from = { ...pos };
        const cmd = entry.commandType;
        const newlyCollected: Position[] = [];

        // Turn-only commands (rotation mode)
        if (cmd === 'turnLeft' || cmd === 'turnRight') {
            dir = cmd === 'turnLeft' ? rotateLeft(dir) : rotateRight(dir);
            steps.push({
                commandIndex: entry.commandIndex,
                commandId: entry.commandId,
                commandType: cmd,
                status: 'ok',
                from,
                to: { ...pos },
                dir,
                action: 'turn',
                collectedStars: snapshotStars(),
                newlyCollectedStars: [],
                triggeredRover: false,
                teleported: false,
                reachedGoal: false,
                repeatIteration: entry.repeatIteration,
            });
            continue;
        }

        // Determine movement direction
        let moveDir: Direction = dir;
        if (cmd === 'up' || cmd === 'right' || cmd === 'down' || cmd === 'left') {
            moveDir = cmd;
            dir = cmd;
        }

        const vec = DIR_VECTORS[moveDir];

        // Jump over 1 tile (lands 2 tiles ahead)
        if (cmd === 'jump') {
            const mid: Position = { x: pos.x + vec.x, y: pos.y + vec.y };
            const dest: Position = { x: pos.x + vec.x * 2, y: pos.y + vec.y * 2 };

            if (!isInsideBoard(dest, level)) {
                errorStepIndex = entry.commandIndex;
                errorCommandId = entry.commandId;
                steps.push({
                    commandIndex: entry.commandIndex,
                    commandId: entry.commandId,
                    commandType: cmd,
                    status: 'error',
                    reason: 'outOfBounds',
                    from,
                    to: from,
                    dir,
                    action: 'error',
                    collectedStars: snapshotStars(),
                    newlyCollectedStars: [],
                    triggeredRover: false,
                    teleported: false,
                    reachedGoal: false,
                    repeatIteration: entry.repeatIteration,
                });
                break;
            }

            // Cannot jump over tall asteroids or aliens
            const midObs = getObstacleAt(mid, level);
            if (midObs && (midObs.type === 'asteroid' || midObs.type === 'alien')) {
                errorStepIndex = entry.commandIndex;
                errorCommandId = entry.commandId;
                steps.push({
                    commandIndex: entry.commandIndex,
                    commandId: entry.commandId,
                    commandType: cmd,
                    status: 'error',
                    reason: obstacleToError(midObs),
                    from,
                    to: from,
                    dir,
                    action: 'error',
                    collectedStars: snapshotStars(),
                    newlyCollectedStars: [],
                    triggeredRover: false,
                    teleported: false,
                    reachedGoal: false,
                    repeatIteration: entry.repeatIteration,
                });
                break;
            }

            const destObs = getObstacleAt(dest, level);
            if (destObs && destObs.type !== 'cave') {
                errorStepIndex = entry.commandIndex;
                errorCommandId = entry.commandId;
                steps.push({
                    commandIndex: entry.commandIndex,
                    commandId: entry.commandId,
                    commandType: cmd,
                    status: 'error',
                    reason: obstacleToError(destObs),
                    from,
                    to: from,
                    dir,
                    action: 'error',
                    collectedStars: snapshotStars(),
                    newlyCollectedStars: [],
                    triggeredRover: false,
                    teleported: false,
                    reachedGoal: false,
                    repeatIteration: entry.repeatIteration,
                });
                break;
            }

            pos = dest;
            collectAt(pos, newlyCollected);

            let teleported = false;
            if (destObs && destObs.type === 'cave') {
                const partner = findCavePartner(destObs, level);
                if (!partner) {
                    errorStepIndex = entry.commandIndex;
                    errorCommandId = entry.commandId;
                    steps.push({
                        commandIndex: entry.commandIndex,
                        commandId: entry.commandId,
                        commandType: cmd,
                        status: 'error',
                        reason: 'cave',
                        from,
                        to: from,
                        dir,
                        action: 'error',
                        collectedStars: snapshotStars(),
                        newlyCollectedStars: [],
                        triggeredRover: false,
                        teleported: false,
                        reachedGoal: false,
                        repeatIteration: entry.repeatIteration,
                    });
                    break;
                }
                pos = { x: partner.x, y: partner.y };
                teleported = true;
                collectAt(pos, newlyCollected);
            }

            let triggeredRover = false;
            if (!roverUsed && level.rover && pos.x === level.rover.x && pos.y === level.rover.y) {
                roverUsed = true;
                triggeredRover = true;
                while (true) {
                    const next: Position = { x: pos.x + vec.x, y: pos.y + vec.y };
                    if (!isInsideBoard(next, level)) break;
                    const nextObs = getObstacleAt(next, level);
                    if (nextObs) break;
                    pos = next;
                    collectAt(pos, newlyCollected);
                    if (pos.x === level.goal.x && pos.y === level.goal.y) break;
                }
            }

            const reachedGoal = pos.x === level.goal.x && pos.y === level.goal.y;
            if (reachedGoal) victory = true;

            steps.push({
                commandIndex: entry.commandIndex,
                commandId: entry.commandId,
                commandType: cmd,
                status: 'ok',
                from,
                to: { ...pos },
                dir,
                action: triggeredRover ? 'rover' : teleported ? 'teleport' : 'jump',
                collectedStars: snapshotStars(),
                newlyCollectedStars: newlyCollected,
                triggeredRover,
                teleported,
                reachedGoal,
                repeatIteration: entry.repeatIteration,
            });
            continue;
        }

        // Standard 1-tile step
        const dest: Position = { x: pos.x + vec.x, y: pos.y + vec.y };
        if (!isInsideBoard(dest, level)) {
            errorStepIndex = entry.commandIndex;
            errorCommandId = entry.commandId;
            steps.push({
                commandIndex: entry.commandIndex,
                commandId: entry.commandId,
                commandType: cmd,
                status: 'error',
                reason: 'outOfBounds',
                from,
                to: from,
                dir,
                action: 'error',
                collectedStars: snapshotStars(),
                newlyCollectedStars: [],
                triggeredRover: false,
                teleported: false,
                reachedGoal: false,
                repeatIteration: entry.repeatIteration,
            });
            break;
        }

        const obs = getObstacleAt(dest, level);
        if (obs && obs.type !== 'cave') {
            errorStepIndex = entry.commandIndex;
            errorCommandId = entry.commandId;
            steps.push({
                commandIndex: entry.commandIndex,
                commandId: entry.commandId,
                commandType: cmd,
                status: 'error',
                reason: obstacleToError(obs),
                from,
                to: from,
                dir,
                action: 'error',
                collectedStars: snapshotStars(),
                newlyCollectedStars: [],
                triggeredRover: false,
                teleported: false,
                reachedGoal: false,
                repeatIteration: entry.repeatIteration,
            });
            break;
        }

        pos = dest;
        collectAt(pos, newlyCollected);

        let teleported = false;
        if (obs && obs.type === 'cave') {
            const partner = findCavePartner(obs, level);
            if (!partner) {
                errorStepIndex = entry.commandIndex;
                errorCommandId = entry.commandId;
                steps.push({
                    commandIndex: entry.commandIndex,
                    commandId: entry.commandId,
                    commandType: cmd,
                    status: 'error',
                    reason: 'cave',
                    from,
                    to: from,
                    dir,
                    action: 'error',
                    collectedStars: snapshotStars(),
                    newlyCollectedStars: [],
                    triggeredRover: false,
                    teleported: false,
                    reachedGoal: false,
                    repeatIteration: entry.repeatIteration,
                });
                break;
            }
            pos = { x: partner.x, y: partner.y };
            teleported = true;
            collectAt(pos, newlyCollected);
        }

        let triggeredRover = false;
        if (!roverUsed && level.rover && pos.x === level.rover.x && pos.y === level.rover.y) {
            roverUsed = true;
            triggeredRover = true;
            while (true) {
                const next: Position = { x: pos.x + vec.x, y: pos.y + vec.y };
                if (!isInsideBoard(next, level)) break;
                const nextObs = getObstacleAt(next, level);
                if (nextObs) break;
                pos = next;
                collectAt(pos, newlyCollected);
                if (pos.x === level.goal.x && pos.y === level.goal.y) break;
            }
        }

        const reachedGoal = pos.x === level.goal.x && pos.y === level.goal.y;
        if (reachedGoal) victory = true;

        steps.push({
            commandIndex: entry.commandIndex,
            commandId: entry.commandId,
            commandType: cmd,
            status: 'ok',
            from,
            to: { ...pos },
            dir,
            action: triggeredRover ? 'rover' : teleported ? 'teleport' : 'move',
            collectedStars: snapshotStars(),
            newlyCollectedStars: newlyCollected,
            triggeredRover,
            teleported,
            reachedGoal,
            repeatIteration: entry.repeatIteration,
        });
    }

    // Handle repeat error that occurred after valid preceding commands
    if (!victory && errorStepIndex === null && errorAt) {
        errorStepIndex = errorAt.commandIndex;
        errorCommandId = errorAt.commandId;
        steps.push({
            commandIndex: errorAt.commandIndex,
            commandId: errorAt.commandId,
            commandType: errorAt.commandType,
            status: 'error',
            reason: 'repeatNeedsPrev',
            from: { ...pos },
            to: { ...pos },
            dir,
            action: 'error',
            collectedStars: snapshotStars(),
            newlyCollectedStars: [],
            triggeredRover: false,
            teleported: false,
            reachedGoal: false,
        });
    }

    return {
        steps,
        victory,
        starsCollected: collected.size,
        totalStars: level.stars.length,
        errorStepIndex,
        errorCommandId,
        finalPos: pos,
        finalDir: dir,
    };
}
