import { useEffect, useRef } from "react";
import "./DifficultyOverlay.css";
import Character from "./Character";

const difficulties = [
    { name: "Easy", moves: 1, tone: "#4ade80" },
    { name: "Medium", moves: 2, tone: "#f59e0b" },
    { name: "Hard", moves: 3, tone: "#ef4444" },
];

function DifficultyOverlay({ playerName, playerColor, playerCharacter, onChoose, onBack }) {
    const firstDifficultyButtonRef = useRef(null);

    useEffect(() => {
        firstDifficultyButtonRef.current?.focus();
    }, []);

    return (
        <div className="difficulty-overlay-backdrop">
            <section
                className="difficulty-overlay-panel"
                role="dialog"
                aria-modal="true"
                aria-labelledby="difficulty-overlay-title"
            >
                <button
                    className="difficulty-overlay-back-button"
                    type="button"
                    onClick={onBack}
                >
                    ← Back to maze
                </button>

                <header className="difficulty-overlay-header">
                    <Character
                        character={playerCharacter || "pepperoni"}
                        accent={playerColor}
                        size={48}
                        title={playerName}
                    />
                    <div>
                        <h2 id="difficulty-overlay-title">Choose your difficulty</h2>
                        <p>{playerName}'s turn · Harder questions earn more moves</p>
                    </div>
                </header>

                <div className="difficulty-overlay-grid">
                    {difficulties.map(({ name, moves, tone }, index) => (
                        <button
                            key={name}
                            ref={index === 0 ? firstDifficultyButtonRef : null}
                            className="difficulty-overlay-choice"
                            type="button"
                            onClick={() => onChoose(name)}
                        >
                            <span className="difficulty-overlay-name">
                                <span
                                    className="difficulty-overlay-dot"
                                    style={{ backgroundColor: tone }}
                                    aria-hidden="true"
                                />
                                {name}
                            </span>
                            <span className="difficulty-overlay-move-count">+{moves}</span>
                            <span className="difficulty-overlay-move-label">
                                {moves === 1 ? "move" : "moves"}
                            </span>
                            <span className="difficulty-overlay-pips" aria-hidden="true">
                                {[0, 1, 2].map((pip) => (
                                    <span key={pip} className={pip < moves ? "filled" : ""} />
                                ))}
                            </span>
                        </button>
                    ))}
                </div>
            </section>
        </div>
    );
}

export default DifficultyOverlay;
