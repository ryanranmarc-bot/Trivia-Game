
import { useState } from "react";
import "./App.css";
import questions from "./data";
import QuestionCard from "./components/QuestionCard";
import MazeBoard, { generateMaze } from "./components/MazeBoard";

const pictureGuesserImages = Object.values(
  import.meta.glob("./assets/picture-guesser/**/*.{jpg,jpeg,png,webp}", {
    eager: true,
    import: "default",
    query: "?url",
  })
);

function App() {
  const [question, setQuestion] = useState(null);
  const [pictureGuesserImage, setPictureGuesserImage] = useState(null);
  const [pictureGuesserRound, setPictureGuesserRound] = useState(0);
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

  const handleCountChange = (newCount) => {
    if (newCount < 1 || newCount > 6) return;

    setPlayerCount(newCount);
    setPlayerNames(
      Array.from(
        { length: newCount },
        (_, i) => `${playStyle === "individual" ? "Player" : "Team"} ${i + 1}`
      )
    );
  };

  const [playerColors, setPlayerColors] = useState(
    Array.from({ length: 6 }, () => ({ circle: "#f8f8f8" }))
  );

  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [turnDifficulty, setTurnDifficulty] = useState(null);
  const [movesEarned, setMovesEarned] = useState(0);

  const [playerPositions, setPlayerPositions] = useState([
    { row: 1, col: 1 },
    { row: 1, col: 1 },
    { row: 1, col: 1 },
  ]);

  function choosePictureGuesserImage() {
    if (pictureGuesserImages.length === 0) {
      throw new Error("No Picture Guesser images are available.");
    }

    const randomIndex = Math.floor(Math.random() * pictureGuesserImages.length);
    setPictureGuesserImage(pictureGuesserImages[randomIndex]);
    setPictureGuesserRound((round) => round + 1);
  }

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
          <h1 className="title">Trivia Quest</h1>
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

            <button
              className="game-mode-card"
              onClick={() => {
                setGameMode("picture");
                setScreen("setup");
              }}
            >
              <img
                src="Picture-Guesser.jpg"
                alt="Picture Guesser"
                className="game-mode-image"
              />
              <h2 className="game-mode-title">Picture Guesser</h2>
              <p className="game-mode-description">Guess the movie/TV show first to score points.</p>
            </button>
          </div>
        </>
      )}



      {screen === "setup" && (

        <div className="title-screen">

          <button
            className="home-button"
            onClick={() => setScreen("home")}
          >
            ← Back
          </button>

          <header>
            <h2 className="player-setup-title">PLAYER SETUP</h2>
            <p className="player-setup-subtitle">
              Choose how you want to play
            </p>
          </header>

          <div className="play-style-selection">
            <h3 className="play-style-title">Play Style</h3>

            <div className="play-style-buttons">
              <button
                className={`play-style-card ${playStyle === "individual" ? "selected" : ""
                  }`}
                onClick={() => {
                  setPlayStyle("individual");
                  setPlayerCount(1);
                  setPlayerNames(["Player 1"]);
                }}
              >
                Individual Players
              </button>

              <button
                className={`play-style-card ${playStyle === "teams" ? "selected" : ""
                  }`}
                onClick={() => {
                  setPlayStyle("teams");
                  setPlayerCount(1);
                  setPlayerNames(["Team 1"]);
                }}
              >
                Teams
              </button>
            </div>
          </div>

          <div className="players-selection">
            <div className="player-count-selection">
              <h3 className="player-count-title">
                {playStyle === "individual"
                  ? "Players"
                  : "Teams"}
              </h3>

              <div className="player-count-setup">
                <div className="setup-count">
                  <button
                    type="button"
                    onClick={() => handleCountChange(playerCount - 1)}
                    disabled={playerCount <= 1}
                  >
                    -
                  </button>

                  <span>{playerCount}</span>

                  <button
                    type="button"
                    onClick={() => handleCountChange(playerCount + 1)}
                    disabled={playerCount >= 6}
                  >
                    +
                  </button>
                </div>


                <div className="player-name-list">

                  {playerNames.map((name, index) => (
                    <div className="player-name-field" key={index}>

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
                        <input
                          type="color"
                          value={playerColors[index]?.circle || "#f8f8f8"}
                          onChange={(e) => {
                            const updatedColors = [...playerColors];
                            updatedColors[index] = {
                              ...updatedColors[index],
                              circle: e.target.value,
                            };
                            setPlayerColors(updatedColors);
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {gameMode === "maze" && (
            <div className="board-size-selection">

              <h3 className="board-size-title">Maze Size</h3>

              <div className="board-size-options">
                {[9, 15, 21, 30, 50].map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`board-size-card ${boardSize === size ? "selected" : ""
                      }`}
                    onClick={() => setBoardSize(size)}
                  >
                    <p className="maze-size-numbers">{size} × {size}</p>
                    <span>
                      {size === 9
                        ? " Small"
                        : size === 15
                          ? " Medium"
                          : size === 21
                            ? " Large"
                            : size === 30
                              ? " Extra Large"
                              : size === 50
                                ? " Huge"
                                : ""}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="setup-footer">

            <button
              className="Questions-setup-button"
              onClick={() => setScreen("menu")}
            >
              Question Setup
            </button>

            <button
              className="continue-setup-button"
              onClick={() => {
                if (gameMode === "picture") {
                  if (!window.confirm("Are you sure you want to play Picture Guesser?")) {
                    return;
                  }

                  choosePictureGuesserImage();
                  setScreen("pictureGuesser");
                  return;
                }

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
              Continue
            </button>
          </div>
        </div>
      )
      }

      {screen === "pictureGuesser" && pictureGuesserImage && (
        <div className="setup-screen picture-guesser-screen">
          <h1 className="setup-title">Picture Guesser</h1>
          <p>Guess the movie or TV show!</p>
          <img
            key={pictureGuesserRound}
            className="picture-guesser-image"
            src={pictureGuesserImage}
            alt="Picture Guesser clue"
          />
          <div className="setup-actions">
            <button
              className="setup-back-button"
              onClick={() => setScreen("setup")}
            >
              Back to Setup
            </button>
            <button
              onClick={choosePictureGuesserImage}
            >
              Next Picture
            </button>
          </div>
        </div>
      )}

      {
        screen === "turnDifficulty" && (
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
        )
      }


      {
        screen === "menu" && (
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


        )
      }

      {
        screen === "card" && question && (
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
        )
      }


      {
        screen === "turnQuestion" && question && (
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
        )
      }

      {
        screen === "turnResult" && (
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
        )
      }


      {
        screen === "maze" && gameMode === "maze" && (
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
        )
      }
    </div >
  );
}

export default App;
