
import { useMemo, useState, useRef, useEffect } from "react";
import "./MazeBoard.css";
import Character from "./Character";
import ChristmasTree from "./ChristmasTree";
import DifficultyOverlay from "./DifficultyOverlay";

const FESTIVE = true;

const MOVE_DISPLAY_MS = 500;   // how long a character shows his move direction

const MAZE_DIRECTIONS = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
];
const MAX_MAZE_GENERATION_ATTEMPTS = 80;

function shuffle(items) {
    const shuffledItems = [...items];
    for (let index = shuffledItems.length - 1; index > 0; index -= 1) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [shuffledItems[index], shuffledItems[randomIndex]] = [
            shuffledItems[randomIndex],
            shuffledItems[index],
        ];
    }
    return shuffledItems;
}

function isWalkable(maze, row, col) {
    return maze[row]?.[col] !== undefined && maze[row][col] !== 1;
}

function getWalkableNeighborCount(maze, row, col) {
    return MAZE_DIRECTIONS.reduce(
        (count, [rowChange, colChange]) =>
            count + (isWalkable(maze, row + rowChange, col + colChange) ? 1 : 0),
        0
    );
}

function createBaseMaze(size) {
    const maze = Array.from({ length: size }, () =>
        Array(size).fill(1)
    );

    function carvePath(row, col) {
        maze[row][col] = 0;

        const directions = shuffle([
            [-2, 0],
            [2, 0],
            [0, -2],
            [0, 2],
        ]);

        for (const [dr, dc] of directions) {
            const nextRow = row + dr;
            const nextCol = col + dc;

            if (
                nextRow > 0 &&
                nextRow < size - 1 &&
                nextCol > 0 &&
                nextCol < size - 1 &&
                maze[nextRow][nextCol] === 1
            ) {
                maze[row + dr / 2][col + dc / 2] = 0;
                carvePath(nextRow, nextCol);
            }
        }
    }

    carvePath(1, 1);
    maze[1][1] = 2;
    return maze;
}

function countMazeTopology(maze) {
    let walkableSpaces = 0;
    let totalDegrees = 0;
    let deadEnds = 0;
    let intersections = 0;

    for (let row = 1; row < maze.length - 1; row += 1) {
        for (let col = 1; col < maze[row].length - 1; col += 1) {
            if (!isWalkable(maze, row, col)) continue;

            walkableSpaces += 1;
            const degree = getWalkableNeighborCount(maze, row, col);
            totalDegrees += degree;
            if (degree === 1) deadEnds += 1;
            if (degree >= 3) intersections += 1;
        }
    }

    const edgeCount = totalDegrees / 2;
    return {
        walkableSpaces,
        deadEnds,
        intersections,
        alternativeRoutes: Math.max(0, edgeCount - walkableSpaces + 1),
    };
}

function addBraidedPassages(maze, size, targetLoops) {
    for (let loop = 0; loop < targetLoops; loop += 1) {
        const candidates = [];

        for (let row = 1; row < size - 1; row += 1) {
            for (let col = 1; col < size - 1; col += 1) {
                if (maze[row][col] !== 1) continue;

                const neighbors = MAZE_DIRECTIONS
                    .map(([rowChange, colChange]) => ({
                        row: row + rowChange,
                        col: col + colChange,
                    }))
                    .filter(({ row: neighborRow, col: neighborCol }) =>
                        isWalkable(maze, neighborRow, neighborCol)
                    );

                if (neighbors.length < 2) continue;

                const neighboringDeadEnds = neighbors.filter(
                    ({ row: neighborRow, col: neighborCol }) =>
                        getWalkableNeighborCount(maze, neighborRow, neighborCol) === 1
                ).length;
                candidates.push({ row, col, neighboringDeadEnds });
            }
        }

        if (candidates.length === 0) return;

        const fewestDeadEndNeighbors = Math.min(
            ...candidates.map(({ neighboringDeadEnds }) => neighboringDeadEnds)
        );
        const preferredCandidates = candidates.filter(
            ({ neighboringDeadEnds }) =>
                neighboringDeadEnds === fewestDeadEndNeighbors
        );
        const selected = preferredCandidates[
            Math.floor(Math.random() * preferredCandidates.length)
        ];
        maze[selected.row][selected.col] = 0;
    }
}

function findShortestPaths(maze, size) {
    const distances = Array.from({ length: size }, () => Array(size).fill(-1));
    const parents = Array.from({ length: size }, () => Array(size).fill(null));
    const queue = [{ row: 1, col: 1 }];
    let queueIndex = 0;
    distances[1][1] = 0;

    while (queueIndex < queue.length) {
        const current = queue[queueIndex];
        queueIndex += 1;

        for (const [rowChange, colChange] of MAZE_DIRECTIONS) {
            const row = current.row + rowChange;
            const col = current.col + colChange;
            if (
                !isWalkable(maze, row, col) ||
                distances[row][col] !== -1
            ) {
                continue;
            }

            distances[row][col] = distances[current.row][current.col] + 1;
            parents[row][col] = current;
            queue.push({ row, col });
        }
    }

    return { distances, parents };
}

function createCenteredEnding(maze, size) {
    const exit = {
        row: Math.floor(size / 2),
        col: Math.floor(size / 2),
    };
    const entranceOptions = shuffle(MAZE_DIRECTIONS.map(([rowChange, colChange]) => ({
        row: exit.row + rowChange,
        col: exit.col + colChange,
    })));

    for (const entrance of entranceOptions) {
        const candidateMaze = maze.map((row) => [...row]);
        candidateMaze[exit.row][exit.col] = 1;
        const exitNeighbors = MAZE_DIRECTIONS.map(([rowChange, colChange]) => ({
            row: exit.row + rowChange,
            col: exit.col + colChange,
        }));

        for (const neighbor of exitNeighbors) {
            candidateMaze[neighbor.row][neighbor.col] = 1;
        }
        candidateMaze[entrance.row][entrance.col] = 0;

        const entrancePaths = findShortestPaths(candidateMaze, size);
        if (entrancePaths.distances[entrance.row][entrance.col] < 0) continue;

        candidateMaze[exit.row][exit.col] = 0;
        const reachablePaths = findShortestPaths(candidateMaze, size);
        if (reachablePaths.distances[exit.row][exit.col] < 0) continue;

        for (let row = 1; row < size - 1; row += 1) {
            for (let col = 1; col < size - 1; col += 1) {
                if (
                    isWalkable(candidateMaze, row, col) &&
                    reachablePaths.distances[row][col] < 0
                ) {
                    candidateMaze[row][col] = 1;
                }
            }
        }

        candidateMaze[exit.row][exit.col] = 3;
        const entranceCount = MAZE_DIRECTIONS.filter(([rowChange, colChange]) =>
            isWalkable(
                candidateMaze,
                exit.row + rowChange,
                exit.col + colChange
            )
        ).length;

        if (entranceCount === 1) return { maze: candidateMaze, exit };
    }

    return null;
}

function reconstructPath(parents, end) {
    const path = [];
    let current = end;

    while (current) {
        path.push(current);
        if (current.row === 1 && current.col === 1) break;
        current = parents[current.row][current.col];
    }

    const start = path[path.length - 1];
    if (!start || start.row !== 1 || start.col !== 1) return null;
    return path.reverse();
}

function countPathTurns(path) {
    let turns = 0;
    let previousDirection = null;

    for (let index = 1; index < path.length; index += 1) {
        const direction = [
            path[index].row - path[index - 1].row,
            path[index].col - path[index - 1].col,
        ];

        if (
            previousDirection &&
            (direction[0] !== previousDirection[0] ||
                direction[1] !== previousDirection[1])
        ) {
            turns += 1;
        }
        previousDirection = direction;
    }

    return turns;
}

function getExitCandidates(size) {
    const lastPassage = size % 2 === 0 ? size - 3 : size - 2;
    const candidates = new Map();

    for (let coordinate = 1; coordinate <= lastPassage; coordinate += 2) {
        for (const exit of [
            { row: 1, col: coordinate },
            { row: lastPassage, col: coordinate },
            { row: coordinate, col: 1 },
            { row: coordinate, col: lastPassage },
        ]) {
            if (exit.row === 1 && exit.col === 1) continue;
            candidates.set(`${exit.row},${exit.col}`, exit);
        }
    }

    return [...candidates.values()];
}

function getMazeRequirements(size, walkableSpaces) {
    return {
        minimumPathLength: Math.max(size, Math.ceil(walkableSpaces * 0.1)),
        minimumTurns: Math.max(3, Math.ceil(size * 0.22)),
        minimumDeadEnds: Math.max(
            2,
            Math.ceil(Math.sqrt(walkableSpaces) * 0.18)
        ),
        minimumIntersections: Math.max(
            2,
            Math.ceil(Math.sqrt(walkableSpaces) * 0.12)
        ),
        minimumAlternativeRoutes: Math.max(
            1,
            Math.floor(walkableSpaces * 0.015)
        ),
    };
}

function measureExit(maze, exit, paths) {
    const path = reconstructPath(paths.parents, exit);
    if (!path) return null;

    return {
        exit,
        pathLength: paths.distances[exit.row][exit.col],
        turns: countPathTurns(path),
    };
}

function meetsMazeRequirements(measurement, topology, requirements) {
    return (
        measurement.pathLength >= requirements.minimumPathLength &&
        measurement.turns >= requirements.minimumTurns &&
        topology.deadEnds >= requirements.minimumDeadEnds &&
        topology.intersections >= requirements.minimumIntersections &&
        topology.alternativeRoutes >= requirements.minimumAlternativeRoutes
    );
}

function chooseNonExtremeExit(candidates) {
    const nearestCandidates = [...candidates].sort(
        (first, second) => first.pathLength - second.pathLength
    );
    const poolSize = Math.max(1, Math.ceil(nearestCandidates.length * 0.75));
    const preferredPool = nearestCandidates.slice(0, poolSize);
    return preferredPool[Math.floor(Math.random() * preferredPool.length)];
}

function scoreFallbackCandidate(measurement, topology, requirements) {
    return (
        Math.min(measurement.pathLength / requirements.minimumPathLength, 1.5) +
        Math.min(measurement.turns / requirements.minimumTurns, 1.5) +
        Math.min(topology.deadEnds / requirements.minimumDeadEnds, 1) +
        Math.min(topology.intersections / requirements.minimumIntersections, 1) +
        Math.min(
            topology.alternativeRoutes / requirements.minimumAlternativeRoutes,
            1
        )
    );
}

function validateMaze(maze, size, exit, requirements) {
    const topology = countMazeTopology(maze);
    const paths = findShortestPaths(maze, size);
    const measurement = measureExit(maze, exit, paths);
    let reachableSpaces = 0;

    for (const row of paths.distances) {
        for (const distance of row) {
            if (distance >= 0) reachableSpaces += 1;
        }
    }

    return {
        measurement,
        score: measurement
            ? scoreFallbackCandidate(measurement, topology, requirements)
            : -1,
        isValid:
            Boolean(measurement) &&
            reachableSpaces === topology.walkableSpaces &&
            meetsMazeRequirements(measurement, topology, requirements),
    };
}

export function generateMaze(size, endingMode = "randomized") {
    if (!Number.isInteger(size) || size < 5) {
        throw new RangeError("Maze size must be an integer of at least 5.");
    }
    if (endingMode !== "randomized" && endingMode !== "centered") {
        throw new RangeError(`Unsupported maze ending: ${endingMode}.`);
    }

    let bestFallback = null;

    for (let attempt = 0; attempt < MAX_MAZE_GENERATION_ATTEMPTS; attempt += 1) {
        let maze = createBaseMaze(size);
        const initialTopology = countMazeTopology(maze);
        const loopTarget = Math.max(
            1,
            Math.round(initialTopology.walkableSpaces * 0.035)
        );
        addBraidedPassages(maze, size, loopTarget);

        let exitOptions;
        if (endingMode === "centered") {
            const centeredEnding = createCenteredEnding(maze, size);
            if (!centeredEnding) continue;
            maze = centeredEnding.maze;
            exitOptions = [centeredEnding.exit];
        } else {
            exitOptions = getExitCandidates(size);
        }

        const topology = countMazeTopology(maze);
        const requirements = getMazeRequirements(size, topology.walkableSpaces);
        const paths = findShortestPaths(maze, size);
        const candidates = exitOptions
            .filter(({ row, col }) => isWalkable(maze, row, col))
            .map((exit) => measureExit(maze, exit, paths))
            .filter(Boolean);

        if (candidates.length === 0) continue;

        const qualifyingCandidates = candidates.filter((candidate) =>
            meetsMazeRequirements(candidate, topology, requirements)
        );
        const selectedExit = qualifyingCandidates.length > 0
            ? chooseNonExtremeExit(qualifyingCandidates)
            : [...candidates].sort(
                (first, second) =>
                    scoreFallbackCandidate(second, topology, requirements) -
                    scoreFallbackCandidate(first, topology, requirements)
            )[0];

        maze[selectedExit.exit.row][selectedExit.exit.col] = 3;
        const validation = validateMaze(
            maze,
            size,
            selectedExit.exit,
            requirements
        );

        if (!bestFallback || validation.score > bestFallback.score) {
            bestFallback = {
                maze: maze.map((row) => [...row]),
                score: validation.score,
            };
        }

        if (validation.isValid) return maze;
    }

    if (bestFallback) return bestFallback.maze;
    throw new Error(`Unable to generate a reachable maze of size ${size}.`);
}

    function MazeBoard({
        size = 25,
        maze,
        showWholeMaze,
        setShowWholeMaze,
        movesAvailable = 0,
        onMovesUsed,
        onTurnEnd,
        onChooseDifficulty,
        completedPlayerIndices = [],
        onPlayerWins,
        onContinueGame,
        onRestart,
        playerNames,
        playerColors,
        playerCharacters,
        playerPositions,
        setPlayerPositions,
        currentPlayerIndex,
        showDifficultyOnMount = false,
        onDifficultyClosed,
    }) {

        const mazeContainerRef = useRef(null);
        const answerButtonRef = useRef(null);
        const [isFullscreen, setIsFullscreen] = useState(
            () => Boolean(document.fullscreenElement)
        );
        const [showDifficulty, setShowDifficulty] = useState(showDifficultyOnMount);

        function closeDifficulty() {
            setShowDifficulty(false);
            onDifficultyClosed?.();
            answerButtonRef.current?.focus();
        }

        function handleTurnEnd() {
            setTurnComplete(false);
            setShowDifficulty(true);
            onTurnEnd();
        }

        useEffect(() => {
            if (!showDifficulty) return;

            function handleEscape(event) {
                if (event.key === "Escape") {
                    event.preventDefault();
                    closeDifficulty();
                }
            }

            window.addEventListener("keydown", handleEscape);
            return () => window.removeEventListener("keydown", handleEscape);
        }, [showDifficulty]);

        async function toggleFullscreen() {
            if (!document.fullscreenElement) {
                const fullscreenTarget =
                    mazeContainerRef.current?.closest(".app") || mazeContainerRef.current;
                await fullscreenTarget?.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        }

        useEffect(() => {
            function handleFullscreenChange() {
                setIsFullscreen(Boolean(document.fullscreenElement));
            }

            document.addEventListener("fullscreenchange", handleFullscreenChange);

            return () => {
                document.removeEventListener(
                    "fullscreenchange",
                    handleFullscreenChange
                );
            };
        }, []);

        useEffect(() => {
            const timers = facingTimers.current;
            return () => Object.values(timers).forEach(clearTimeout);
        }, []);

        const viewSize = 5;
        const viewRadius = Math.floor(viewSize / 2);
        const gridSize = showWholeMaze ? size : viewSize;

        const playerPosition = playerPositions[currentPlayerIndex] || ({
            row: 1,
            col: 1,
        });

        const [hasWon, setHasWon] = useState(false);
        const [turnComplete, setTurnComplete] = useState(false);
        const [playerFacings, setPlayerFacings] = useState({});
        const facingTimers = useRef({});

        const [discoveredTiles, setDiscoveredTiles] = useState(
            new Set(["1,1"])
        );


        function moveTo(row, col) {
            if (movesAvailable <= 0) return;
            if (hasWon) return;

            const rowDistance = Math.abs(row - playerPosition.row);
            const colDistance = Math.abs(col - playerPosition.col);

            // Only allow movement to an adjacent tile.
            if (rowDistance + colDistance !== 1) return;

            // Prevent movement through walls.
            if (maze[row][col] === 1) return;

            setPlayerFacings((previous) => ({
                ...previous,
                [currentPlayerIndex]:
                    row < playerPosition.row ? "up" :
                        row > playerPosition.row ? "down" :
                            col < playerPosition.col ? "left" : "right",
            }));

            clearTimeout(facingTimers.current[currentPlayerIndex]);
            const movingPlayerIndex = currentPlayerIndex;
            facingTimers.current[movingPlayerIndex] = setTimeout(() => {
                setPlayerFacings((previous) => {
                    const updated = { ...previous };
                    delete updated[movingPlayerIndex];
                    return updated;
                });
            }, MOVE_DISPLAY_MS);

            setPlayerPositions((previous) =>
                previous.map((position, index) =>
                    index === currentPlayerIndex
                        ? { row, col }
                        : position
                )
            );
            onMovesUsed();

            if (movesAvailable === 1 && maze[row][col] !== 3) {
                setTurnComplete(true);
            }

            setDiscoveredTiles((previous) => {
                const updated = new Set(previous);
                updated.add(`${row},${col}`);
                return updated;
            });

            // Check whether the player reached the exit.
            if (maze[row][col] === 3) {
                setHasWon(true);
                onPlayerWins?.(currentPlayerIndex);
            }
        }

        function movePlayer(rowChange, colChange) {
            moveTo(
                playerPosition.row + rowChange,
                playerPosition.col + colChange
            );
        }

        function restartMaze() {
            setPlayerPositions(
                playerPositions.map(() => ({ row: 1, col: 1 }))
            );
            setDiscoveredTiles(new Set(["1,1"]));
            setHasWon(false);
            setTurnComplete(false);
            setPlayerFacings({});
            setShowWholeMaze(false);
            onRestart?.();
        }

        function continueGame() {
            setHasWon(false);
            setTurnComplete(false);
            setPlayerFacings({});
            onContinueGame?.();
        }

        if (hasWon) {
            const isFinalWinner = completedPlayerIndices.length >= playerPositions.length;
            const finishPlace = completedPlayerIndices.indexOf(currentPlayerIndex) + 1;
            const finishPlaceSuffix =
                finishPlace % 100 >= 11 && finishPlace % 100 <= 13
                    ? "th"
                    : finishPlace % 10 === 1
                        ? "st"
                        : finishPlace % 10 === 2
                            ? "nd"
                            : finishPlace % 10 === 3
                                ? "rd"
                                : "th";
            return (
                <div className="maze-container maze-victory-screen">
                    <div className="victory-content">
                        <div className="victory-icon">🏆</div>

                        <Character
                            character={playerCharacters?.[currentPlayerIndex] || "pepperoni"}
                            accent={playerColors[currentPlayerIndex]?.circle || "#f59e0b"}
                            size={88}
                            title={playerNames[currentPlayerIndex]}
                        />

                        <p className="victory-eyebrow">Maze completed</p>
                        <h1>
                            {playerNames[currentPlayerIndex] || `Player ${currentPlayerIndex + 1}`} got {finishPlace}{finishPlaceSuffix}
                        </h1>
                        <p>
                            {isFinalWinner
                                ? "Everyone has made it through the maze!"
                                : "Congratulations! You successfully escaped the maze."}
                        </p>

                        {isFinalWinner ? (
                            <button
                                className="maze-gold-button"
                                onClick={restartMaze}
                            >
                                Play Again
                            </button>
                        ) : (
                            <button
                                className="maze-gold-button"
                                onClick={continueGame}
                            >
                                Continue the Game
                            </button>
                        )}
                    </div>
                </div>
            );
        }

        return (
            <div
                ref={mazeContainerRef}
                className={`maze-container ${FESTIVE ? "festive" : ""} ${isFullscreen ? "maze-fullscreen" : ""}`}
            >
                <section className="maze-board-panel" aria-label="Maze board">
                    <div className="maze-viewport">
                        <div
                            className={`maze-grid ${showWholeMaze ? "maze-full-view" : "maze-hidden"}`}
                            style={{
                                gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                                gridTemplateRows: `repeat(${gridSize}, minmax(0, 1fr))`,
                            }}
                        >
                            {Array.from({ length: gridSize * gridSize }, (_, index) => {
                                const rowIndex = showWholeMaze
                                    ? Math.floor(index / gridSize)
                                    : playerPosition.row + Math.floor(index / gridSize) - viewRadius;
                                const colIndex = showWholeMaze
                                    ? index % gridSize
                                    : playerPosition.col + (index % gridSize) - viewRadius;

                                const insideMaze =
                                    rowIndex >= 0 &&
                                    rowIndex < size &&
                                    colIndex >= 0 &&
                                    colIndex < size;

                                const cell = insideMaze ? maze[rowIndex][colIndex] : 1;

                                const isPlayer =
                                    rowIndex === playerPosition.row &&
                                    colIndex === playerPosition.col;

                                const isDiscovered = discoveredTiles.has(
                                    `${rowIndex},${colIndex}`
                                );

                                const isNearby =
                                    Math.abs(rowIndex - playerPosition.row) <= 1 &&
                                    Math.abs(colIndex - playerPosition.col) <= 1;

                                const playersOnTile = playerPositions
                                    .map((position, index) => ({ position, index }))
                                    .filter(({ index }) =>
                                        !completedPlayerIndices.includes(index)
                                    )
                                    .filter(({ position }) =>
                                        position.row === rowIndex &&
                                        position.col === colIndex
                                    );

                                return (
                                    <div
                                        key={`${rowIndex}-${colIndex}`}
                                        className={`maze-cell ${cell === 1 ? "wall" :
                                            cell === 2 ? "start" :
                                                cell === 3 ? "exit" : "path"
                                            } ${isPlayer ? "player" : ""} ${isDiscovered ? "discovered" : ""
                                            } ${isNearby ? "nearby" : ""} ${!insideMaze ? "outside-maze" : ""
                                            }`}
                                        onClick={() => {
                                            if (insideMaze) {
                                                moveTo(rowIndex, colIndex);
                                            }
                                        }}
                                    >
                                        {cell === 3 && (
                                            <span className="maze-exit-flag" aria-hidden="true">🏁</span>
                                        )}
                                        {FESTIVE &&
                                            insideMaze &&
                                            cell === 1 &&
                                            (rowIndex * 7 + colIndex * 13) % 5 === 0 && (
                                                <ChristmasTree />
                                            )}
                                        <div
                                            className={`maze-player-markers ${playersOnTile.length === 1 ? "one-player" :
                                                playersOnTile.length === 2 ? "two-players" :
                                                    playersOnTile.length === 3 ? "three-players" :
                                                        playersOnTile.length === 4 ? "four-players" :
                                                            "many-players"
                                                }`}
                                        >
                                            {playersOnTile.map(({ index }) => (
                                                <span
                                                    key={index}
                                                    className={`maze-player-marker ${index === currentPlayerIndex ? "active-player" : ""
                                                        }`}
                                                    title={playerNames[index]}
                                                >
                                                    <Character
                                                        character={playerCharacters?.[index] || "pepperoni"}
                                                        accent={playerColors[index]?.circle || "#f59e0b"}
                                                        facing={playerFacings[index] || "down"}
                                                        title={playerNames[index]}
                                                    />
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                <aside className="maze-side-panel" aria-label="Turn controls">
                    <header className="maze-turn-header">
                        <Character
                            character={playerCharacters?.[currentPlayerIndex] || "pepperoni"}
                            accent={playerColors[currentPlayerIndex]?.circle || "#f59e0b"}
                            size={52}
                            className="maze-turn-character"
                            title={playerNames[currentPlayerIndex] || "Current player"}
                        />
                        <div>
                            <h2>{playerNames[currentPlayerIndex] || `Player ${currentPlayerIndex + 1}`}'s turn</h2>
                            <p>Find the exit!</p>
                        </div>
                    </header>

                    <div className="maze-divider" />

                    <section className="maze-moves" aria-label={`${movesAvailable} moves left`}>
                        <div className="maze-moves-label">
                            <span>Moves left</span>
                            <div className="maze-move-pips" aria-hidden="true">
                                {[0, 1, 2].map((pip) => (
                                    <span
                                        key={pip}
                                        className={pip < movesAvailable ? "filled" : ""}
                                    />
                                ))}
                            </div>
                        </div>
                        <strong className="maze-moves-count">{movesAvailable}</strong>
                    </section>

                    <div className="maze-controls" aria-label="Movement controls">
                        <button
                            onClick={() => movePlayer(-1, 0)}
                            disabled={movesAvailable === 0 || maze[playerPosition.row - 1]?.[playerPosition.col] === 1}
                            aria-label="Move up"
                        >
                            ↑
                        </button>

                        <div className="maze-control-middle">
                            <button
                                onClick={() => movePlayer(0, -1)}
                                disabled={movesAvailable === 0 || maze[playerPosition.row]?.[playerPosition.col - 1] === 1}
                                aria-label="Move left"
                            >
                                ←
                            </button>

                            <button
                                onClick={() => movePlayer(1, 0)}
                                disabled={movesAvailable === 0 || maze[playerPosition.row + 1]?.[playerPosition.col] === 1}
                                aria-label="Move down"
                            >
                                ↓
                            </button>

                            <button
                                onClick={() => movePlayer(0, 1)}
                                disabled={movesAvailable === 0 || maze[playerPosition.row]?.[playerPosition.col + 1] === 1}
                                aria-label="Move right"
                            >
                                →
                            </button>
                        </div>
                    </div>

                    {turnComplete && (
                        <div className="maze-turn-complete">
                            <h3>Turn Complete!</h3>
                            <p>You have used all your moves.</p>
                        </div>
                    )}

                    <button
                        ref={answerButtonRef}
                        className={`maze-gold-button maze-answer-button ${movesAvailable === 0 ? "maze-answer-pulse" : ""}`}
                        onClick={turnComplete ? handleTurnEnd : () => setShowDifficulty(true)}
                    >
                        {turnComplete ? "Next Turn →" : "Answer Question to Earn Moves"}
                    </button>

                    <button className="maze-fullscreen-button" onClick={toggleFullscreen}>
                        {isFullscreen ? "✕ Exit Full Screen" : "⛶ Full Screen"}
                    </button>

                    <div className="maze-legend" aria-label="Maze legend">
                        <span><i className="maze-legend-start" />Start</span>
                        <span><i className="maze-legend-path" />Path</span>
                        <span><i className="maze-legend-exit" />Exit</span>
                    </div>

                    <button
                        className="maze-reveal-button"
                        type="button"
                        onClick={() => {
                            if (showWholeMaze) {
                                setShowWholeMaze(false);
                            } else if (window.confirm("Are you sure you want to see the maze?")) {
                                setShowWholeMaze(true);
                            }
                        }}
                    >
                        {showWholeMaze ? "Return to Player View" : "Zoom Out to See Whole Maze"}
                    </button>
                </aside>
                {showDifficulty && (
                    <DifficultyOverlay
                        playerName={playerNames[currentPlayerIndex] || `Player ${currentPlayerIndex + 1}`}
                        playerColor={playerColors[currentPlayerIndex]?.circle || "#f8f8f8"}
                        playerCharacter={playerCharacters?.[currentPlayerIndex] || "pepperoni"}
                        onChoose={(selectedDifficulty) => {
                            setShowDifficulty(false);
                            onDifficultyClosed?.();
                            onChooseDifficulty(selectedDifficulty);
                        }}
                        onBack={closeDifficulty}
                    />
                )}
            </div>
        );
    }

export default MazeBoard;
