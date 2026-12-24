
import { useMemo, useState, useRef, useEffect } from "react";
import "./MazeBoard.css";
import Character from "./Character";
import ChristmasTree from "./ChristmasTree";
import DifficultyOverlay from "./DifficultyOverlay";

const FESTIVE = true;

const MOVE_DISPLAY_MS = 500;   // how long a character shows his move direction

export function generateMaze(size) {
    const maze = Array.from({ length: size }, () =>
        Array(size).fill(1)
    );

    function carvePath(row, col) {
        maze[row][col] = 0;

        const directions = [
            [-2, 0],
            [2, 0],
            [0, -2],
            [0, 2],
        ].sort(() => Math.random() - 0.5);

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

    // Choose a random edge for the exit.
    const exitOptions = [
        { row: 1, col: size - 2 },          // Top-right
        { row: size - 2, col: 1 },          // Bottom-left
        { row: size - 2, col: size - 2 },   // Bottom-right
        { row: Math.floor(size / 2), col: size - 2 }, // Right side
        { row: size - 2, col: Math.floor(size / 2) }, // Bottom side
    ];

    const exit = exitOptions[
        Math.floor(Math.random() * exitOptions.length)
    ];

    maze[exit.row][exit.col] = 3;

    return maze;
}

    function MazeBoard({
        size = 25,
        maze,
        movesAvailable = 0,
        onMovesUsed,
        onTurnEnd,
        onChooseDifficulty,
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
                playerNames.map(() => ({ row: 1, col: 1 }))
            );
            setDiscoveredTiles(new Set(["1,1"]));
            setHasWon(false);
            setTurnComplete(false);
            setPlayerFacings({});
        }

        if (hasWon) {
            return (
                <div className="maze-container maze-victory-screen">
                    <div className="victory-content">
                        <div className="victory-icon">🏆</div>

                        <h1>You Reached the Exit!</h1>

                        <p>Congratulations! You successfully escaped the maze!</p>

                        <button
                            className="maze-fullscreen-button"
                            onClick={restartMaze}
                        >
                            Play Again
                        </button>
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
                            className="maze-grid maze-hidden"
                            style={{
                                gridTemplateColumns: `repeat(${viewSize}, minmax(0, 1fr))`,
                                gridTemplateRows: `repeat(${viewSize}, minmax(0, 1fr))`,
                            }}
                        >
                            {Array.from({ length: viewSize * viewSize }, (_, index) => {
                                const rowIndex =
                                    playerPosition.row + Math.floor(index / viewSize) - viewRadius;
                                const colIndex =
                                    playerPosition.col + (index % viewSize) - viewRadius;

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
                </aside>
                {showDifficulty && (
                    <DifficultyOverlay
                        playerName={playerNames[currentPlayerIndex] || `Player ${currentPlayerIndex + 1}`}
                        playerColor={playerColors[currentPlayerIndex]?.circle || "#f8f8f8"}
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
