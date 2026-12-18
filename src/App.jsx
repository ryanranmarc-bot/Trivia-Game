
import { useState } from "react";
import "./App.css";
import questions from "./data";
import QuestionCard from "./components/QuestionCard";
import MazeBoard, { generateMaze } from "./components/MazeBoard";

function App() {
  const [question, setQuestion] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [category, setCategory] = useState("All");
  const [usedQuestions, setUsedQuestions] = useState([]);
  const [difficulty, setDifficulty] = useState("All");
  const [screen, setScreen] = useState("home");
  const [gameMode, setGameMode] = useState(null);
  const [boardSize, setBoardSize] = useState(15);
  const [maze, setMaze] = useState(null);

  const [playStyle, setPlayStyle] = useState("individual");
  const [playerCount, setPlayerCount] = useState(3);
  const [playerNames, setPlayerNames] = useState([
    "Player 1",
    "Player 2",
    "Player 3",
  ]);

  const [playerColors, setPlayerColors] = useState([
    { circle: "#f59e0b" },
    { circle: "#ef4444" },
    { circle: "#9333ea" },
  ]);

  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [turnDifficulty, setTurnDifficulty] = useState(null);
  const [movesEarned, setMovesEarned] = useState(0);

  const [playerPositions, setPlayerPositions] = useState([
    { row: 1, col: 1 },
    { row: 1, col: 1 },
    { row: 1, col: 1 },
  ]);

  function generateQuestion() {
    const filteredQuestions = questions.filter((q) => {
      const categoryMatch =
        category === "All" || q.category === category;

      const difficultyMatch =
        difficulty === "All" || q.difficulty === difficulty;

      return categoryMatch && difficultyMatch;
    });

    const availableQuestions = filteredQuestions.filter(
      (q) => !usedQuestions.includes(`${q.category}-${q.id}`)
    );

    if (availableQuestions.length === 0) {
      alert(
        "No more questions available in this category and difficulty. Please change your selections."
      );
      return;
    }

    const randomIndex = Math.floor(
      Math.random() * availableQuestions.length
    );

    const selectedQuestion = availableQuestions[randomIndex];

    setQuestion(selectedQuestion);

    setUsedQuestions([
      ...usedQuestions,
      `${selectedQuestion.category}-${selectedQuestion.id}`
    ]);

    setShowAnswer(false);
    setScreen("card");
  }


  function generateTurnQuestionFor(selectedDifficulty) {
    const filteredQuestions = questions.filter((q) => {
      const categoryMatch =
        category === "All" || q.category === category;

      return categoryMatch && q.difficulty === selectedDifficulty;
    });

    const availableQuestions = filteredQuestions.filter(
      (q) => !usedQuestions.includes(`${q.category}-${q.id}`)
    );

    if (availableQuestions.length === 0) {
      alert(
        `No more ${selectedDifficulty} questions available in this category.`
      );
      setScreen("turnDifficulty");
      return;
    }

    const randomIndex = Math.floor(
      Math.random() * availableQuestions.length
    );

    const selectedQuestion = availableQuestions[randomIndex];

    setQuestion(selectedQuestion);

    setTurnDifficulty(selectedDifficulty);

    setUsedQuestions([
      ...usedQuestions,
      `${selectedQuestion.category}-${selectedQuestion.id}`,
    ]);

    setShowAnswer(false);
    setScreen("turnQuestion");
  }


  return (
    <div className="app">

      {screen === "home" && (
        <>

          <svg class="crest" viewBox="0 0 44 44" aria-hidden="true">
            <defs>
              <linearGradient id="crest-gold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#fff1a8" />
                <stop offset="1" stop-color="#b8860b" />
              </linearGradient>
            </defs>
            <circle cx="22" cy="22" r="19" fill="none" stroke="url(#crest-gold)" stroke-width="2.5" />
            <circle cx="22" cy="22" r="14.5" fill="none" stroke="url(#crest-gold)" stroke-width="1" opacity=".6" />
            <text x="22" y="30" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="900" font-size="22" fill="url(#crest-gold)">?</text>
          </svg>
          <h1 class="game-title">Trivia Quest</h1>
          <p className="game-subtitle">Choose Your Adventure</p>

          <div className="game-mode-container">
            <button
              className="game-mode-card"
              onClick={() => {
                setGameMode("maze");
                setScreen("setup");
              }}
            >
              <img
                src="Maze-Mode.jpg"
                alt="Maze Mode"
                className="game-mode-image"
              />
              <h2 className="game-mode-title">Maze Mode</h2>
              <p className="game-mode-description">Answer. Move. Escape.</p>
            </button>

            <button
              className="game-mode-card"
              onClick={() => {
                setGameMode("board");
                setScreen("setup");
              }}
            >
              <img
                src="Game-Board.jpg"
                alt="Board Game"
                className="game-mode-image"
              />
              <h2 className="game-mode-title">Board Game</h2>
              <p className="game-mode-description">Answer your way to victory.</p>
            </button>
          </div>
        </>
      )}

      {screen === "setup" && (
        <div className="setup-screen">
          <h1 className="setup-title">PLAYER SETUP</h1>
          <p className="setup-subtitle">
            Choose your players and get ready to play.
          </p>

          <div>
            <h3>How are you playing?</h3>

            <button
              className={`play-style-card ${playStyle === "individual" ? "selected" : ""
                }`}
              onClick={() => {
                setPlayStyle("individual");
                setPlayerCount(3);
                setPlayerNames(["Player 1", "Player 2", "Player 3"]);
              }}
            >
              Individual Players
            </button>

            <button
              className={`play-style-card ${playStyle === "teams" ? "selected" : ""
                }`}
              onClick={() => {
                setPlayStyle("teams");
                setPlayerCount(2);
                setPlayerNames(["Team 1", "Team 2"]);
              }}
            >
              Teams
            </button>
          </div>

          <div>
            <h3>
              {playStyle === "individual"
                ? "Number of Players"
                : "Number of Teams"}
            </h3>

            <select className="setup-count"
              value={playerCount}
              onChange={(e) => {
                const count = Number(e.target.value);
                setPlayerCount(count);
                setPlayerNames(
                  Array.from(
                    { length: count },
                    (_, i) =>
                      `${playStyle === "individual" ? "Player" : "Team"} ${i + 1}`
                  )
                );
              }}
            >
              {(playStyle === "individual"
                ? [1, 2, 3, 4, 5, 6, 7, 8]
                : [2, 3]
              ).map((count) => (
                <option key={count} value={count}>
                  {count}
                </option>
              ))}
            </select>
          </div>


          {gameMode === "maze" && (
            <div className="board-size-selection">
              <h3>Maze Size</h3>
              <p>Choose the size of your maze.</p>

              <div className="board-size-options">
                {[9, 15, 21, 30].map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`board-size-card ${boardSize === size ? "selected" : ""
                      }`}
                    onClick={() => setBoardSize(size)}
                  >
                    <strong>{size} × {size}</strong>
                    <span>
                      {size === 9
                        ? " Small"
                        : size === 15
                          ? " Medium"
                          : size === 21
                            ? " Large"
                            : " Extra Large"}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}


          <div className="player-name-list">
            <h3>
              {playStyle === "individual"
                ? "Player Names"
                : "Team Names"}
            </h3>

            {playerNames.map((name, index) => (
              <div className="player-name-field" key={index}>
                <label>
                  {playStyle === "individual" ? "Player" : "Team"} {index + 1}
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    const updatedNames = [...playerNames];
                    updatedNames[index] = e.target.value;
                    setPlayerNames(updatedNames);
                  }}
                  placeholder="Enter name"
                />

                <div className="player-color-settings">

                  <label>
                    Circle Color
                    <input
                      type="color"
                      value={playerColors[index]?.circle || "#f59e0b"}
                      onChange={(e) => {
                        const updatedColors = [...playerColors];
                        updatedColors[index] = {
                          ...updatedColors[index],
                          circle: e.target.value,
                        };
                        setPlayerColors(updatedColors);
                      }}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>

          <button
            className="Questions-setup-button"
            onClick={() => setScreen("menu")}
          >
            Questions Setup
          </button>

          <button
            className="home-button"
            onClick={() => setScreen("home")}
          >
            ← Back to Home
          </button>



          <button
            className="selection-button"
            onClick={() => {
              setCurrentPlayerIndex(0);
              setTurnDifficulty(null);
              setQuestion(null);
              setShowAnswer(false);
              setUsedQuestions([]);

              setPlayerPositions(
                Array.from({ length: playerCount }, () => ({
                  row: 1,
                  col: 1,
                }))
              );

              setMaze(generateMaze(boardSize));

              if (gameMode === "maze") {
                setScreen("maze");
              } else {
                setScreen("turnDifficulty");
              }
            }}
          >
            Continue →
          </button>
        </div>
      )}


      {screen === "turnDifficulty" && (
        <div className="setup-screen">
          <h1 className="setup-title">CHOOSE YOUR DIFFICULTY</h1>

          <h2>
            {playerNames[currentPlayerIndex]}'s Turn
          </h2>

          <p>Choose how challenging your question will be.</p>

          <div className="game-mode-container">
            <button
              className="selection-button"
              onClick={() => {
                setTurnDifficulty("Easy");
                generateTurnQuestionFor("Easy");
              }}
            >
              Easy
              <p>1 Move</p>
            </button>

            <button
              className="selection-button"
              onClick={() => {
                setTurnDifficulty("Medium");
                generateTurnQuestionFor("Medium");
              }}
            >
              Medium
              <p>2 Moves</p>
            </button>

            <button
              className="selection-button"
              onClick={() => {
                setTurnDifficulty("Hard");
                generateTurnQuestionFor("Hard");
              }}
            >
              Hard
              <p>3 Moves</p>
            </button>
          </div>
        </div>
      )}


      {screen === "menu" && (
        <>
          <h1>🎲 Ryan's Trivia Game</h1>

          <div>
            <h3>Category</h3>

            <button
              className={`selection-button ${category === "All" ? "selected" : ""}`}
              onClick={() => {
                setCategory("All");
                setUsedQuestions([]);
              }}
            >
              All
            </button>

            <button
              className={`selection-button ${category === "Friends" ? "selected" : ""}`}
              onClick={() => {
                setCategory("Friends");
                setUsedQuestions([]);
              }}
            >
              Friends
            </button>

            <button
              className={`selection-button ${category === "Back to the Future" ? "selected" : ""}`}
              onClick={() => {
                setCategory("Back to the Future");
                setUsedQuestions([]);
              }}
            >
              Back to the Future
            </button>

            <button
              className={`selection-button ${category === "Gilligan's Island" ? "selected" : ""}`}
              onClick={() => {
                setCategory("Gilligan's Island");
                setUsedQuestions([]);
              }}
            >
              Gilligan's Island
            </button>
          </div>

          <div>
            <h3>Difficulty</h3>

            <button
              className={`selection-button ${difficulty === "All" ? "selected" : ""}`}
              onClick={() => {
                setDifficulty("All");
                setUsedQuestions([]);
              }}
            >
              All
            </button>

            <button
              className={`selection-button ${difficulty === "Easy" ? "selected" : ""}`}
              onClick={() => {
                setDifficulty("Easy");
                setUsedQuestions([]);
              }}
            >
              Easy
            </button>

            <button
              className={`selection-button ${difficulty === "Medium" ? "selected" : ""}`}
              onClick={() => {
                setDifficulty("Medium");
                setUsedQuestions([]);
              }}
            >
              Medium
            </button>

            <button
              className={`selection-button ${difficulty === "Hard" ? "selected" : ""}`}
              onClick={() => {
                setDifficulty("Hard");
                setUsedQuestions([]);
              }}
            >
              Hard
            </button>
          </div>

          <div>
            <h3>GO!</h3>

            <button
              className="selection-button"
              onClick={generateQuestion}
            >
              Draw Card
            </button>
          </div>

          <button
            className="home-button"
            onClick={() => setScreen("home")}
          >
            ← Back to Home
          </button>

          <button
            className="home-button"
            onClick={() => setScreen("setup")}
          >
            ← Back to Player Setup
          </button>

        </>


      )}

      {screen === "card" && question && (
        <>
          <QuestionCard
            question={question}
            showAnswer={showAnswer}
            setShowAnswer={setShowAnswer}
          />

          <button
            className="selection-button"
            onClick={() => setScreen("menu")}
          >
            Back to Menu
          </button>
        </>
      )}


      {screen === "turnQuestion" && question && (
        <div className="setup-screen">
          <h1 className="setup-title">
            {playerNames[currentPlayerIndex]}'s Turn
          </h1>

          <p>
            Difficulty: <strong>{turnDifficulty}</strong>
          </p>

          <QuestionCard
            question={question}
            showAnswer={showAnswer}
            setShowAnswer={setShowAnswer}
          />

          {!showAnswer && (
            <p>Answer the question, then reveal the answer.</p>
          )}


          {showAnswer && (
            <div>
              <p>Did you answer correctly?</p>

              <button
                className="selection-button"
                onClick={() => {
                  const moves =
                    turnDifficulty === "Easy" ? 1 :
                      turnDifficulty === "Medium" ? 2 : 3;

                  setMovesEarned(moves);
                  setScreen("turnResult");
                }}
              >
                Correct!
              </button>

              <button
                className="selection-button"
                onClick={() => {
                  setTurnDifficulty(null);
                  setCurrentPlayerIndex(
                    (currentPlayerIndex + 1) % playerCount
                  );
                  setScreen("turnDifficulty");
                }}
              >
                Incorrect
              </button>
            </div>
          )}

        </div>
      )}

      {screen === "turnResult" && (
        <div className="setup-screen">
          <h1 className="setup-title">CORRECT!</h1>

          <h2>
            {playerNames[currentPlayerIndex]}
          </h2>

          <p>You earned:</p>

          <h1>
            {movesEarned} {movesEarned === 1 ? "Move" : "Moves"}!
          </h1>


          <button
            className="selection-button"
            onClick={() => {
              if (gameMode === "maze") {
                setScreen("maze");
              } else {
                setTurnDifficulty(null);
                setCurrentPlayerIndex(
                  (currentPlayerIndex + 1) % playerCount
                );
                setScreen("turnDifficulty");
              }
            }}
          >
            {gameMode === "maze" ? "Enter Maze →" : "Next Turn →"}
          </button>

        </div>
      )}


      {screen === "maze" && gameMode === "maze" && (
        <>
          <MazeBoard
            size={boardSize}
            maze={maze}
            movesAvailable={movesEarned}
            onMovesUsed={() => {
              setMovesEarned((previous) => Math.max(0, previous - 1));
            }}
            onTurnEnd={() => {
              setTurnDifficulty(null);
              setCurrentPlayerIndex(
                (currentPlayerIndex + 1) % playerCount
              );
              setScreen("turnDifficulty");
            }}
            playerNames={playerNames}
            playerColors={playerColors}
            playerPositions={playerPositions}
            setPlayerPositions={setPlayerPositions}
            currentPlayerIndex={currentPlayerIndex}
          />

          <button
            className="selection-button"
            onClick={() => setScreen("turnDifficulty")}
          >
            Answer Question to Earn Moves
          </button>

          <button
            className="home-button"
            onClick={() => setScreen("menu")}
          >
            ← Back to Menu
          </button>

          <button
            className="home-button"
            onClick={() => setScreen("home")}
          >
            ← Back to Home
          </button>
        </>
      )}
    </div>
  );
}

export default App;
