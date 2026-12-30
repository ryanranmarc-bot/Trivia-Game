
import { useEffect, useRef, useState } from "react";
import "./App.css";
import questions from "./data";
import QuestionCard from "./components/QuestionCard";
import MazeBoard, { generateMaze } from "./components/MazeBoard";
import Character from "./components/Character";
import { CHARACTER_OPTIONS } from "./components/characterOptions";

const pictureGuesserTitles = {
  "arrow": "Arrow",
  "back-to-the-future-1": "Back to the Future",
  "back-to-the-future-2": "Back to the Future Part II",
  "back-to-the-future-3": "Back to the Future Part III",
  "cmiyc": "Catch Me If You Can",
  "curious-george-boofest": "Curious George: A Halloween Boo Fest",
  "curious-george-very-monkey-christmas": "Curious George: A Very Monkey Christmas",
  "curious-george-very-monkey-curious": "Curious George: A Very Monkey Christmas",
  "curoius-george-very-monkey-christmas": "Curious George: A Very Monkey Christmas",
  "forrest-gump": "Forrest Gump",
  "glee": "Glee",
  "hawaii-5o": "Hawaii Five-0",
  "home-alone-1": "Home Alone",
  "home-alone-2": "Home Alone 2: Lost in New York",
  "home-along-2": "Home Alone 2: Lost in New York",
  "hsm1": "High School Musical",
  "hsm2": "High School Musical 2",
  "hsm3": "High School Musical 3: Senior Year",
  "miss-congeniality": "Miss Congeniality",
  "project-hm": "Project Hail Mary",
  "rwrb": "Red, White & Royal Blue",
  "santa-clause-1": "The Santa Clause",
  "santa-clause-2": "The Santa Clause 2",
  "santa-clause-3": "The Santa Clause 3: The Escape Clause",
  "spiderman-ffh": "Spider-Man: Far From Home",
  "spiderman-homecoming": "Spider-Man: Homecoming",
  "spiderman-nwh": "Spider-Man: No Way Home",
  "the-proposal": "The Proposal",
  "tpg": "The Perfect Game",
  "vampire-diaries": "The Vampire Diaries",
  "wild-kratts-creature-christmas": "Wild Kratts: A Creature Christmas",
  "zack-and-cody": "The Suite Life of Zack & Cody",
};

const pictureGuesserPointsByDifficulty = {
  easy: 1,
  medium: 2,
  hard: 3,
};

const pictureGuesserRevealEffects = ["Blur", "Magnify", "Pixelate"];
const pictureGuesserPixelSizes = [4, 8, 16, 32, 64, 128, 256, 512, 1024];

const pictureGuesserImages = Object.entries(
  import.meta.glob("./assets/picture-guesser/**/*.{jpg,jpeg,png,webp}", {
    eager: true,
    import: "default",
    query: "?url",
  })
).map(([path, src]) => {
  const filename = path.split("/").pop();
  const titleKey = filename.replace(/\.(jpg|jpeg|png|webp)$/i, "").replace(/-(easy|medium|hard)$/i, "");
  const difficulty = path
    .split("/")
    .find((segment) => segment in pictureGuesserPointsByDifficulty);
  const points = pictureGuesserPointsByDifficulty[difficulty];

  if (points === undefined) {
    throw new Error(`Picture Guesser image has no difficulty folder: ${path}`);
  }

  return {
    src,
    title: pictureGuesserTitles[titleKey] || titleKey,
    points,
  };
});

const questionCategories = [...new Set(questions.map(({ category }) => category))]
  .sort((first, second) => first.localeCompare(second));

const PLAYER_SETTINGS_STORAGE_KEY = "trivia-quest-player-settings";
const PLAYER_PROFILE_STORAGE_KEYS = {
  individual: `${PLAYER_SETTINGS_STORAGE_KEY}-individual`,
  teams: `${PLAYER_SETTINGS_STORAGE_KEY}-teams`,
};

function loadStoredSettings(storageKey) {
  try {
    const storedSettings = window.localStorage.getItem(storageKey);
    if (!storedSettings) return null;

    const parsedSettings = JSON.parse(storedSettings);
    if (!parsedSettings || typeof parsedSettings !== "object" || Array.isArray(parsedSettings)) {
      throw new Error("Saved player settings must be an object.");
    }

    return parsedSettings;
  } catch (error) {
    console.error(`Unable to load saved player settings from ${storageKey}.`, error);
    return null;
  }
}

function createPlayerProfile(settings, style) {
  const defaultName = style === "individual" ? "Player" : "Team";
  const playerCount =
    Number.isInteger(settings?.playerCount) && settings.playerCount >= 1 && settings.playerCount <= 6
      ? settings.playerCount
      : style === "individual"
        ? 3
        : 1;
  const playerNames = Array.from({ length: 6 }, (_, index) =>
    typeof settings?.playerNames?.[index] === "string"
      ? settings.playerNames[index]
      : `${defaultName} ${index + 1}`
  );
  const playerColors = Array.from({ length: 6 }, (_, index) => {
    const savedColor = settings?.playerColors?.[index]?.circle;
    return {
      circle:
        typeof savedColor === "string" && /^#[0-9a-f]{6}$/i.test(savedColor)
          ? savedColor
          : "#f8f8f8",
    };
  });
  const playerCharacters = Array.from({ length: 6 }, (_, index) => {
    const savedCharacter = settings?.playerCharacters?.[index];
    return CHARACTER_OPTIONS.some(({ id }) => id === savedCharacter)
      ? savedCharacter
      : "pepperoni";
  });
  const savedPlayers = Array.isArray(settings?.savedPlayers)
    ? settings.savedPlayers.flatMap((savedPlayer) => {
      if (
        !savedPlayer ||
        typeof savedPlayer.name !== "string" ||
        !savedPlayer.name.trim() ||
        !CHARACTER_OPTIONS.some(({ id }) => id === savedPlayer.characterId)
      ) {
        return [];
      }

      return [{
        name: savedPlayer.name.trim(),
        color:
          typeof savedPlayer.color === "string" &&
            /^#[0-9a-f]{6}$/i.test(savedPlayer.color)
            ? savedPlayer.color
            : "#f8f8f8",
        characterId: savedPlayer.characterId,
      }];
    })
    : playerNames.flatMap((name, index) =>
      name.trim() && name !== `${defaultName} ${index + 1}`
        ? [{
          name: name.trim(),
          color: playerColors[index].circle,
          characterId: playerCharacters[index],
        }]
        : []
    );
  const uniqueSavedPlayers = [
    ...new Map(
      savedPlayers.map((savedPlayer) => [
        savedPlayer.name.toLocaleLowerCase(),
        savedPlayer,
      ])
    ).values(),
  ];

  return {
    playerCount,
    playerNames,
    playerColors,
    playerCharacters,
    savedPlayers: uniqueSavedPlayers,
  };
}

function loadPlayerSettings() {
  const sharedSettings = loadStoredSettings(PLAYER_SETTINGS_STORAGE_KEY);
  const legacyProfile = sharedSettings?.playerCount ? sharedSettings : null;
  const individualSettings =
    loadStoredSettings(PLAYER_PROFILE_STORAGE_KEYS.individual) ||
    (sharedSettings?.playStyle === "individual" ? legacyProfile : null);
  const teamSettings =
    loadStoredSettings(PLAYER_PROFILE_STORAGE_KEYS.teams) ||
    (sharedSettings?.playStyle === "teams" ? legacyProfile : null);

  return {
    playStyle: sharedSettings?.playStyle,
    mazeEnding: sharedSettings?.mazeEnding,
    profiles: {
      individual: createPlayerProfile(individualSettings, "individual"),
      teams: createPlayerProfile(teamSettings, "teams"),
    },
  };
}

function App() {
  const pictureGuesserImageRef = useRef(null);
  const pictureGuesserImagePoolRef = useRef([]);
  const returnToMazeFullscreenRef = useRef(false);
  const [savedPlayerSettings] = useState(loadPlayerSettings);
  const [isMazeFullscreen, setIsMazeFullscreen] = useState(false);
  const [pictureGuesserRevealMode, setPictureGuesserRevealMode] = useState("Blur");
  const [pictureGuesserActiveRevealMode, setPictureGuesserActiveRevealMode] = useState("Blur");
  const [pictureGuesserMagnifyOrigin, setPictureGuesserMagnifyOrigin] = useState("50% 50%");
  const [pictureGuesserPixelFrames, setPictureGuesserPixelFrames] = useState([]);
  const [pictureGuesserPixelFrameIndex, setPictureGuesserPixelFrameIndex] = useState(0);
  const [pictureGuesserPixelationError, setPictureGuesserPixelationError] = useState(null);
  const [question, setQuestion] = useState(null);
  const [pictureGuesserImage, setPictureGuesserImage] = useState(null);
  const [pictureGuesserRound, setPictureGuesserRound] = useState(0);
  const [pictureGuesserPaused, setPictureGuesserPaused] = useState(false);
  const [pictureGuesserDialogStep, setPictureGuesserDialogStep] = useState(null);
  const [pictureGuesserCountdown, setPictureGuesserCountdown] = useState(3);
  const [pictureGuesserAnswerRevealed, setPictureGuesserAnswerRevealed] = useState(false);
  const [pictureGuesserScoreAwarded, setPictureGuesserScoreAwarded] = useState(false);
  const [pictureGuesserScores, setPictureGuesserScores] = useState([]);
  const [pictureGuesserCurrentPlayerIndex, setPictureGuesserCurrentPlayerIndex] = useState(null);
  const [pictureGuesserGuessStyle, setPictureGuesserGuessStyle] = useState("Until Correct");
  const [pictureGuesserTargetScore, setPictureGuesserTargetScore] = useState(20);
  const [pictureGuesserWinnerIndex, setPictureGuesserWinnerIndex] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [category, setCategory] = useState("All");
  const [usedQuestions, setUsedQuestions] = useState([]);
  const [difficulty, setDifficulty] = useState("All");
  const [screen, setScreen] = useState("home");
  const [gameMode, setGameMode] = useState(null);
  const [showMazeDifficultyOnReturn, setShowMazeDifficultyOnReturn] = useState(false);
  const [playerShowSelections, setPlayerShowSelections] = useState(() =>
    Array.from({ length: 6 }, () => null)
  );
  const [openPlayerShowSelector, setOpenPlayerShowSelector] = useState(null);
  const [openSavedPlayerSelector, setOpenSavedPlayerSelector] = useState(null);
  const [boardSize, setBoardSize] = useState(15);
  const [mazeEnding, setMazeEnding] = useState(() =>
    savedPlayerSettings?.mazeEnding === "centered" ? "centered" : "randomized"
  );
  const [timerEnabled, setTimerEnabled] = useState(
    () => savedPlayerSettings?.timerEnabled === true
  );
  const [timerSeconds, setTimerSeconds] = useState(() => {
    const savedSeconds = Number(savedPlayerSettings?.timerSeconds);
    return Number.isInteger(savedSeconds) && savedSeconds > 0
      ? savedSeconds
      : 30;
  });
  const [questionTimerRemaining, setQuestionTimerRemaining] = useState(30);
  const [questionTimerPaused, setQuestionTimerPaused] = useState(false);
  const [maze, setMaze] = useState(null);
  const [showWholeMaze, setShowWholeMaze] = useState(false);

  const [playStyle, setPlayStyle] = useState(() =>
    savedPlayerSettings?.playStyle === "teams" ? "teams" : "individual"
  );
  const [playerProfiles, setPlayerProfiles] = useState(
    () => savedPlayerSettings.profiles
  );
  const {
    playerCount,
    playerNames,
    playerColors,
    playerCharacters,
    savedPlayers,
  } =
    playerProfiles[playStyle];

  function updatePlayerProfile(setting, value) {
    setPlayerProfiles((previous) => {
      const currentProfile = previous[playStyle];
      const updatedValue =
        typeof value === "function" ? value(currentProfile[setting]) : value;

      return {
        ...previous,
        [playStyle]: {
          ...currentProfile,
          [setting]: updatedValue,
        },
      };
    });
  }

  const setPlayerCount = (value) => updatePlayerProfile("playerCount", value);
  const setPlayerNames = (value) => updatePlayerProfile("playerNames", value);
  const setPlayerColors = (value) => updatePlayerProfile("playerColors", value);
  const setPlayerCharacters = (value) =>
    updatePlayerProfile("playerCharacters", value);

  function savePlayerPreset(playerIndex, updates = {}) {
    const name = (updates.name ?? playerNames[playerIndex]).trim();
    const defaultName = playStyle === "individual" ? "Player" : "Team";
    if (!name || name === `${defaultName} ${playerIndex + 1}`) return;

    const savedPlayer = {
      name,
      color: updates.color ?? playerColors[playerIndex]?.circle ?? "#f8f8f8",
      characterId: updates.characterId ?? playerCharacters[playerIndex],
    };

    setPlayerProfiles((previous) => {
      const currentProfile = previous[playStyle];
      const remainingSavedPlayers = currentProfile.savedPlayers.filter(
        ({ name: savedName }) =>
          savedName.toLocaleLowerCase() !== name.toLocaleLowerCase()
      );

      return {
        ...previous,
        [playStyle]: {
          ...currentProfile,
          savedPlayers: [...remainingSavedPlayers, savedPlayer],
        },
      };
    });
  }

  function removeSavedPlayer(name) {
    setPlayerProfiles((previous) => {
      const currentProfile = previous[playStyle];

      return {
        ...previous,
        [playStyle]: {
          ...currentProfile,
          savedPlayers: currentProfile.savedPlayers.filter(
            (savedPlayer) =>
              savedPlayer.name.toLocaleLowerCase() !== name.toLocaleLowerCase()
          ),
        },
      };
    });
  }

  const savedPlayerOptions = savedPlayers.map((savedPlayer, index) => {
    const characterId = savedPlayer.characterId;
    const character = CHARACTER_OPTIONS.find(({ id }) => id === characterId);

    return {
      id: `${index}`,
      name: savedPlayer.name,
      color: savedPlayer.color,
      characterId,
      characterName: character?.name,
    };
  });

  function getSelectedQuestionCategories(playerIndex, selections = playerShowSelections) {
    const selection = selections[playerIndex];
    if (!Array.isArray(selection)) return questionCategories;

    const selectedCategories = questionCategories.filter((show) =>
      selection.includes(show)
    );
    return selectedCategories.length > 0 ? selectedCategories : questionCategories;
  }

  function getPlayerQuestionCategories(playerIndex) {
    if (gameMode !== "maze" && gameMode !== "board") return null;
    return getSelectedQuestionCategories(playerIndex);
  }

  function togglePlayerQuestionCategory(playerIndex, selectedCategory) {
    setPlayerShowSelections((previous) => {
      const currentSelection = getSelectedQuestionCategories(playerIndex, previous);
      const nextSelection = currentSelection.includes(selectedCategory)
        ? currentSelection.filter((show) => show !== selectedCategory)
        : [...currentSelection, selectedCategory];

      if (nextSelection.length === 0) return previous;
      const nextStoredSelection =
        nextSelection.length === questionCategories.length ? null : nextSelection;

      return previous.map((shows, index) =>
        index === playerIndex ? nextStoredSelection : shows
      );
    });
    setUsedQuestions([]);
  }

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PLAYER_SETTINGS_STORAGE_KEY,
        JSON.stringify({ playStyle, mazeEnding, timerEnabled, timerSeconds })
      );
      window.localStorage.setItem(
        PLAYER_PROFILE_STORAGE_KEYS[playStyle],
        JSON.stringify({
          playerCount,
          playerNames,
          playerColors,
          playerCharacters,
          savedPlayers,
        })
      );
    } catch (error) {
      console.error("Unable to save player settings.", error);
    }
  }, [
    playStyle,
    playerCount,
    playerNames,
    playerColors,
    playerCharacters,
    savedPlayers,
    mazeEnding,
    timerEnabled,
    timerSeconds,
  ]);

  const handleCountChange = (newCount) => {
    if (newCount < 1 || newCount > 6) return;

    setPlayerCount(newCount);
    setPlayerNames((previous) =>
      Array.from({ length: 6 }, (_, index) =>
        previous[index] ?? `${playStyle === "individual" ? "Player" : "Team"} ${index + 1}`
      )
    );
    setPlayerColors((previous) =>
      Array.from({ length: 6 }, (_, index) =>
        previous[index] || { circle: "#f8f8f8" }
      )
    );
    setPlayerCharacters((previous) =>
      Array.from({ length: 6 }, (_, index) =>
        previous[index] || "pepperoni"
      )
    );
    setPlayerShowSelections((previous) =>
      Array.from({ length: 6 }, (_, index) =>
        index < Math.min(playerCount, newCount) ? previous[index] : null
      )
    );
    setOpenPlayerShowSelector(null);
    setOpenSavedPlayerSelector(null);
  };

  function removePlayer(playerIndex) {
    if (playerCount <= 1 || playerIndex < 0 || playerIndex >= playerCount) return;

    setPlayerCount(playerCount - 1);
    setPlayerNames((previous) => {
      const remainingNames = previous.filter((_, index) => index !== playerIndex);
      return Array.from({ length: 6 }, (_, index) =>
        remainingNames[index] ??
        `${playStyle === "individual" ? "Player" : "Team"} ${index + 1}`
      );
    });
    setPlayerColors((previous) => {
      const remainingColors = previous.filter((_, index) => index !== playerIndex);
      return Array.from({ length: 6 }, (_, index) =>
        remainingColors[index] || { circle: "#f8f8f8" }
      );
    });
    setPlayerCharacters((previous) => {
      const remainingCharacters = previous.filter((_, index) => index !== playerIndex);
      return Array.from({ length: 6 }, (_, index) =>
        remainingCharacters[index] || "pepperoni"
      );
    });
    setPlayerShowSelections((previous) => {
      const remainingSelections = previous
        .slice(0, playerCount)
        .filter((_, index) => index !== playerIndex);
      return [
        ...remainingSelections,
        ...Array.from({ length: 6 - remainingSelections.length }, () => null),
      ];
    });
    setOpenPlayerShowSelector(null);
    setOpenSavedPlayerSelector(null);
  }

  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [turnDifficulty, setTurnDifficulty] = useState(null);
  const [movesEarned, setMovesEarned] = useState(0);
  const [movesRemoved, setMovesRemoved] = useState(0);

  const maxMovesRemoved =
    turnDifficulty === "Medium" ? 1 : turnDifficulty === "Hard" ? 2 : 0;
  const correctMoveAward =
    (turnDifficulty === "Easy" ? 1 : turnDifficulty === "Medium" ? 2 : 3) -
    movesRemoved;

  const [playerPositions, setPlayerPositions] = useState([
    { row: 1, col: 1 },
    { row: 1, col: 1 },
    { row: 1, col: 1 },
  ]);
  const [completedMazePlayerIndices, setCompletedMazePlayerIndices] = useState([]);

  function getNextActivePlayerIndex(startIndex) {
    for (let offset = 1; offset <= playerCount; offset += 1) {
      const nextIndex = (startIndex + offset) % playerCount;
      if (!completedMazePlayerIndices.includes(nextIndex)) return nextIndex;
    }

    return startIndex;
  }

  useEffect(() => {
    function handleFullscreenChange() {
      const isFullscreen = Boolean(
        document.fullscreenElement?.classList.contains("app")
      );
      setIsMazeFullscreen(isFullscreen);

      if (!isFullscreen) {
        returnToMazeFullscreenRef.current = false;
      }
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    if (
      screen !== "turnQuestion" ||
      !timerEnabled ||
      questionTimerPaused ||
      showAnswer ||
      questionTimerRemaining <= 0
    ) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setQuestionTimerRemaining((remaining) =>
        Math.max(0, remaining - 1)
      );
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [screen, timerEnabled, questionTimerPaused, showAnswer, questionTimerRemaining]);

  async function exitMazeFullscreen() {
    if (document.fullscreenElement?.classList.contains("app")) {
      await document.exitFullscreen();
    }
  }

  function returnToMaze() {
    setScreen("maze");
    if (!returnToMazeFullscreenRef.current) return;

    returnToMazeFullscreenRef.current = false;
    window.requestAnimationFrame(() => {
      const mazeContainer = document.querySelector(
        ".maze-screen .maze-container"
      );
      if (!mazeContainer || document.fullscreenElement) return;

      const appRoot = mazeContainer.closest(".app");
      appRoot?.requestFullscreen().catch((error) => {
        console.error("Could not restore maze fullscreen.", error);
      });
    });
  }

  useEffect(() => {
    if (
      pictureGuesserDialogStep !== "countdown" &&
      pictureGuesserDialogStep !== "nextGuessCountdown"
    ) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      if (pictureGuesserCountdown === 1) {
        setPictureGuesserCountdown(0);
        if (pictureGuesserDialogStep === "countdown") {
          setPictureGuesserDialogStep("result");
        } else {
          setPictureGuesserDialogStep(null);
          setPictureGuesserPaused(false);
        }
      } else {
        setPictureGuesserCountdown((countdown) => countdown - 1);
      }
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [pictureGuesserCountdown, pictureGuesserDialogStep]);

  useEffect(() => {
    if (
      !pictureGuesserImage ||
      pictureGuesserActiveRevealMode !== "Pixelate"
    ) {
      return undefined;
    }

    let cancelled = false;

    const sourceImage = new Image();
    sourceImage.onload = () => {
      if (cancelled) return;

      const maxSide = Math.max(sourceImage.naturalWidth, sourceImage.naturalHeight);
      const frames = pictureGuesserPixelSizes
        .filter((pixelSize) => pixelSize < maxSide)
        .map((pixelSize) => {
          const scale = pixelSize / maxSide;
          const smallCanvas = document.createElement("canvas");
          smallCanvas.width = Math.max(
            1,
            Math.round(sourceImage.naturalWidth * scale)
          );
          smallCanvas.height = Math.max(
            1,
            Math.round(sourceImage.naturalHeight * scale)
          );

          const smallContext = smallCanvas.getContext("2d");
          if (!smallContext) {
            setPictureGuesserPixelationError(
              "Could not create the pixelation canvas."
            );
            return null;
          }
          smallContext.drawImage(
            sourceImage,
            0,
            0,
            smallCanvas.width,
            smallCanvas.height
          );

          const pixelCanvas = document.createElement("canvas");
          pixelCanvas.width = sourceImage.naturalWidth;
          pixelCanvas.height = sourceImage.naturalHeight;
          const pixelContext = pixelCanvas.getContext("2d");
          if (!pixelContext) {
            setPictureGuesserPixelationError(
              "Could not create the pixelation canvas."
            );
            return null;
          }
          pixelContext.imageSmoothingEnabled = false;
          pixelContext.drawImage(
            smallCanvas,
            0,
            0,
            pixelCanvas.width,
            pixelCanvas.height
          );
          return pixelCanvas.toDataURL("image/png");
        });

      if (cancelled) return;
      if (frames.some((frame) => frame === null)) return;
      setPictureGuesserPixelFrames([...frames, pictureGuesserImage.src]);
    };
    sourceImage.onerror = () => {
      if (!cancelled) {
        setPictureGuesserPixelationError(
          "Could not load the image for pixelation."
        );
      }
    };
    sourceImage.src = pictureGuesserImage.src;

    return () => {
      cancelled = true;
    };
  }, [pictureGuesserActiveRevealMode, pictureGuesserImage]);

  useEffect(() => {
    if (
      pictureGuesserActiveRevealMode !== "Pixelate" ||
      pictureGuesserPaused ||
      pictureGuesserAnswerRevealed ||
      pictureGuesserPixelFrames.length === 0 ||
      pictureGuesserPixelFrameIndex >= pictureGuesserPixelFrames.length - 1
    ) {
      return undefined;
    }

    const interval = 10000 / (pictureGuesserPixelFrames.length - 1);
    const timer = window.setTimeout(() => {
      setPictureGuesserPixelFrameIndex((index) => index + 1);
    }, interval);

    return () => window.clearTimeout(timer);
  }, [
    pictureGuesserActiveRevealMode,
    pictureGuesserAnswerRevealed,
    pictureGuesserPaused,
    pictureGuesserPixelFrameIndex,
    pictureGuesserPixelFrames,
  ]);

  function choosePictureGuesserImage() {
    if (pictureGuesserImages.length === 0) {
      throw new Error("No Picture Guesser images are available.");
    }

    if (pictureGuesserImagePoolRef.current.length === 0) {
      const shuffledImages = [...pictureGuesserImages];
      for (let index = shuffledImages.length - 1; index > 0; index -= 1) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [shuffledImages[index], shuffledImages[randomIndex]] = [
          shuffledImages[randomIndex],
          shuffledImages[index],
        ];
      }

      if (
        shuffledImages.length > 1 &&
        pictureGuesserImage &&
        shuffledImages[shuffledImages.length - 1].src ===
        pictureGuesserImage.src
      ) {
        const swapIndex = Math.floor(Math.random() * (shuffledImages.length - 1));
        [
          shuffledImages[swapIndex],
          shuffledImages[shuffledImages.length - 1],
        ] = [
            shuffledImages[shuffledImages.length - 1],
            shuffledImages[swapIndex],
          ];
      }

      pictureGuesserImagePoolRef.current = shuffledImages;
    }

    const nextImage = pictureGuesserImagePoolRef.current.pop();
    const nextRevealMode =
      pictureGuesserRevealMode === "Shuffle"
        ? pictureGuesserRevealEffects[
        Math.floor(Math.random() * pictureGuesserRevealEffects.length)
        ]
        : pictureGuesserRevealMode;

    setPictureGuesserImage(nextImage);
    setPictureGuesserActiveRevealMode(nextRevealMode);
    setPictureGuesserMagnifyOrigin(
      `${Math.random() * 100}% ${Math.random() * 100}%`
    );
    setPictureGuesserPixelFrames([]);
    setPictureGuesserPixelFrameIndex(0);
    setPictureGuesserPixelationError(null);
    setPictureGuesserPaused(false);
    setPictureGuesserDialogStep(null);
    setPictureGuesserAnswerRevealed(false);
    setPictureGuesserScoreAwarded(false);
    setPictureGuesserCurrentPlayerIndex(null);
    setPictureGuesserRound((round) => round + 1);
  }

  function getPictureGuesserPlayerName(name, index) {
    return (
      name.trim() ||
      `${playStyle === "individual" ? "Player" : "Team"} ${index + 1}`
    );
  }

  function choosePictureGuesserPlayer(index) {
    setPictureGuesserCurrentPlayerIndex(index);
    if (pictureGuesserGuessStyle === "One Per Image") {
      revealPictureGuesserImage();
      setPictureGuesserDialogStep("result");
      return;
    }

    setPictureGuesserCountdown(3);
    setPictureGuesserDialogStep("countdown");
  }

  function closePictureGuesserDialog() {
    setPictureGuesserDialogStep(null);
    setPictureGuesserPaused(false);
  }

  function revealPictureGuesserImage() {
    setPictureGuesserAnswerRevealed(true);
    if (pictureGuesserActiveRevealMode === "Pixelate") {
      setPictureGuesserPixelFrameIndex(pictureGuesserPixelSizes.length);
    } else {
      const image = pictureGuesserImageRef.current;
      if (image) {
        if (pictureGuesserActiveRevealMode === "Magnify") {
          const currentTransform = window.getComputedStyle(image).transform;
          image.style.animation = "none";
          image.style.transform = currentTransform;
          image.style.transition = "transform 700ms ease-out";
          window.requestAnimationFrame(() => {
            image.style.transform = "scale(1)";
          });
        } else {
          const currentFilter = window.getComputedStyle(image).filter;
          image.style.animation = "none";
          image.style.filter = currentFilter;
          image.style.transition = "filter 700ms linear";
          window.requestAnimationFrame(() => {
            image.style.filter = "blur(0px)";
          });
        }
      }
    }
    setPictureGuesserPaused(false);
  }

  function revealPictureGuesserAnswer() {
    let winnerFound = false;

    if (
      !pictureGuesserScoreAwarded &&
      pictureGuesserCurrentPlayerIndex !== null
    ) {
      const updatedScore =
        (pictureGuesserScores[pictureGuesserCurrentPlayerIndex] || 0) +
        pictureGuesserImage.points;

      setPictureGuesserScores((scores) => {
        const updatedScores = [...scores];
        updatedScores[pictureGuesserCurrentPlayerIndex] = updatedScore;
        return updatedScores;
      });
      setPictureGuesserScoreAwarded(true);

      if (updatedScore >= pictureGuesserTargetScore) {
        winnerFound = true;
        setPictureGuesserWinnerIndex(pictureGuesserCurrentPlayerIndex);
      }
    }

    revealPictureGuesserImage();

    if (winnerFound) {
      setPictureGuesserDialogStep("winner");
      setPictureGuesserPaused(false);
    } else {
      closePictureGuesserDialog();
    }
  }

  function continuePictureGuesserGuessing() {
    if (pictureGuesserGuessStyle === "One Per Image") {
      choosePictureGuesserImage();
      return;
    }

    setPictureGuesserCountdown(3);
    setPictureGuesserDialogStep("nextGuessCountdown");
  }

  function skipPictureGuesserCountdown() {
    if (pictureGuesserDialogStep === "nextGuessCountdown") {
      setPictureGuesserDialogStep(null);
      setPictureGuesserPaused(false);
      return;
    }

    setPictureGuesserCountdown(0);
    setPictureGuesserDialogStep("result");
  }

  function generateQuestion() {
    const allowedCategories = getPlayerQuestionCategories(currentPlayerIndex);
    const filteredQuestions = questions.filter((q) => {
      const categoryMatch =
        (category === "All" || q.category === category) &&
        (!allowedCategories || allowedCategories.includes(q.category));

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
    const allowedCategories = getPlayerQuestionCategories(currentPlayerIndex);
    const filteredQuestions = questions.filter((q) => {
      const categoryMatch =
        (category === "All" || q.category === category) &&
        (!allowedCategories || allowedCategories.includes(q.category));

      return categoryMatch && q.difficulty === selectedDifficulty;
    });

    const availableQuestions = filteredQuestions.filter(
      (q) => !usedQuestions.includes(`${q.category}-${q.id}`)
    );

    if (availableQuestions.length === 0) {
      alert(
        `No more ${selectedDifficulty} questions available in this category.`
      );
      setScreen(gameMode === "maze" ? "maze" : "turnDifficulty");
      return;
    }

    const randomIndex = Math.floor(
      Math.random() * availableQuestions.length
    );

    const selectedQuestion = availableQuestions[randomIndex];

    setQuestion(selectedQuestion);

    setTurnDifficulty(selectedDifficulty);
    setMovesRemoved(0);

    setUsedQuestions([
      ...usedQuestions,
      `${selectedQuestion.category}-${selectedQuestion.id}`,
    ]);

    setShowAnswer(false);
    setQuestionTimerRemaining(timerEnabled ? timerSeconds : 0);
    setQuestionTimerPaused(false);
    setScreen("turnQuestion");
  }

  function advanceToNextPlayer() {
    setTurnDifficulty(null);
    setMovesRemoved(0);
    setCurrentPlayerIndex((index) =>
      gameMode === "maze"
        ? getNextActivePlayerIndex(index)
        : (index + 1) % playerCount
    );

    if (gameMode === "maze") {
      setShowMazeDifficultyOnReturn(true);
      setScreen("maze");
    } else {
      setScreen("turnDifficulty");
    }
  }

  function skipTurnQuestion() {
    const skippedQuestionId = `${question.category}-${question.id}`;
    setUsedQuestions((used) =>
      used.filter((usedQuestionId) => usedQuestionId !== skippedQuestionId)
    );
    advanceToNextPlayer();
  }

  function awardTurnMoves(moves) {
    setMovesEarned(moves);
    setScreen("turnResult");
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
                  setOpenSavedPlayerSelector(null);
                }}
              >
                Individual Players
              </button>

              <button
                className={`play-style-card ${playStyle === "teams" ? "selected" : ""
                  }`}
                onClick={() => {
                  setPlayStyle("teams");
                  setOpenSavedPlayerSelector(null);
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

                  {playerNames.slice(0, playerCount).map((name, index) => {
                    const selectedShows = getSelectedQuestionCategories(index);
                    const playerLabel = name || `Player ${index + 1}`;

                    return (
                      <div className="player-setup-card" key={index}>
                        <div className="player-name-field">
                          <div className="player-name-input-row">
                            <div className="player-name-combo">
                              <input
                                type="text"
                                value={name}
                                aria-label={`${playStyle === "individual" ? "Player" : "Team"} ${index + 1} name`}
                                onChange={(e) => {
                                  const updatedNames = [...playerNames];
                                  updatedNames[index] = e.target.value;
                                  setPlayerNames(updatedNames);
                                }}
                                onBlur={() => savePlayerPreset(index)}
                                placeholder="Enter name"
                              />
                              <button
                                className="saved-player-dropdown-toggle"
                                type="button"
                                aria-label={`Choose a saved ${playStyle === "individual" ? "player" : "team"} name`}
                                aria-haspopup="menu"
                                aria-expanded={openSavedPlayerSelector === index}
                                aria-controls={
                                  openSavedPlayerSelector === index
                                    ? `saved-player-menu-${index}`
                                    : undefined
                                }
                                onClick={() =>
                                  setOpenSavedPlayerSelector(
                                    openSavedPlayerSelector === index ? null : index
                                  )
                                }
                              >
                                <span aria-hidden="true">▾</span>
                              </button>
                              {openSavedPlayerSelector === index && (
                                <div
                                  id={`saved-player-menu-${index}`}
                                  className="saved-player-menu"
                                  role="menu"
                                  aria-label={`Saved ${playStyle === "individual" ? "players" : "teams"}`}
                                >
                                  {savedPlayerOptions.length > 0 ? (
                                    savedPlayerOptions.map((savedPlayer) => (
                                      <div className="saved-player-menu-row" role="none" key={savedPlayer.id}>
                                        <button
                                          className="saved-player-menu-item"
                                          type="button"
                                          role="menuitem"
                                          onClick={() => {
                                            const updatedNames = [...playerNames];
                                            updatedNames[index] = savedPlayer.name;
                                            setPlayerNames(updatedNames);

                                            const updatedColors = [...playerColors];
                                            updatedColors[index] = {
                                              ...updatedColors[index],
                                              circle: savedPlayer.color,
                                            };
                                            setPlayerColors(updatedColors);

                                            const updatedCharacters = [...playerCharacters];
                                            updatedCharacters[index] = savedPlayer.characterId;
                                            setPlayerCharacters(updatedCharacters);
                                            setOpenSavedPlayerSelector(null);
                                          }}
                                        >
                                          <span>{savedPlayer.name}</span>
                                          <span className="saved-player-character">
                                            {savedPlayer.characterName}
                                          </span>
                                        </button>
                                        <button
                                          className="saved-player-remove"
                                          type="button"
                                          role="menuitem"
                                          aria-label={`Remove ${savedPlayer.name} from saved ${playStyle === "individual" ? "players" : "teams"}`}
                                          onClick={() => removeSavedPlayer(savedPlayer.name)}
                                        >
                                          -
                                        </button>
                                      </div>
                                    ))
                                  ) : (
                                    <span className="saved-player-menu-empty">
                                      No saved names yet
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                            <button
                              className="player-remove-button"
                              type="button"
                              aria-label={`Remove ${playerLabel} from the game`}
                              disabled={playerCount <= 1}
                              onClick={() => removePlayer(index)}
                            >
                              -
                            </button>
                          </div>

                          <div className="player-color-settings">
                            <input
                              type="color"
                              aria-label={`${name || `Player ${index + 1}`} accent color`}
                              value={playerColors[index]?.circle || "#f8f8f8"}
                              onChange={(e) => {
                                const updatedColors = [...playerColors];
                                updatedColors[index] = {
                                  ...updatedColors[index],
                                  circle: e.target.value,
                                };
                                setPlayerColors(updatedColors);
                                savePlayerPreset(index, { color: e.target.value });
                              }}
                            />
                          </div>
                        </div>

                        <div
                          className="player-character-options"
                          role="group"
                          aria-label={`${name || `Player ${index + 1}`} character selection`}
                        >
                          {CHARACTER_OPTIONS.map(({ id, name: characterName }) => (
                            <button
                              className={`player-character-option ${playerCharacters[index] === id ? "selected" : ""}`}
                              type="button"
                              key={id}
                              aria-label={`${name || `Player ${index + 1}`}: select ${characterName}`}
                              aria-pressed={playerCharacters[index] === id}
                              onClick={() => {
                                const updatedCharacters = [...playerCharacters];
                                updatedCharacters[index] = id;
                                setPlayerCharacters(updatedCharacters);
                                savePlayerPreset(index, { characterId: id });
                              }}
                            >
                              <Character
                                character={id}
                                accent={playerColors[index]?.circle || "#f8f8f8"}
                                size={36}
                                title={characterName}
                              />
                              <span>{characterName}</span>
                            </button>
                          ))}
                        </div>

                        {(gameMode === "maze" || gameMode === "board") && (
                          <div className="player-show-selection">
                            <button
                              className="player-show-selection-toggle"
                              type="button"
                              aria-expanded={openPlayerShowSelector === index}
                              aria-controls={
                                openPlayerShowSelector === index
                                  ? `player-show-selector-${index}`
                                  : undefined
                              }
                              onClick={() => setOpenPlayerShowSelector(
                                openPlayerShowSelector === index ? null : index
                              )}
                            >
                              <span>Questions</span>
                              <strong>
                                {selectedShows.length === questionCategories.length
                                  ? "All shows"
                                  : `${selectedShows.length} selected`}
                              </strong>
                              <span aria-hidden="true">
                                {openPlayerShowSelector === index ? "−" : "+"}
                              </span>
                            </button>

                            {openPlayerShowSelector === index && (
                              <div
                                className="player-show-selection-menu"
                                id={`player-show-selector-${index}`}
                                role="group"
                                aria-label={`${playerLabel} question shows`}
                              >
                                <div className="player-show-selection-heading">
                                  <span>Choose shows for {playerLabel}</span>
                                </div>

                                {questionCategories.map((show) => (
                                  <label className="player-show-selection-option" key={show}>
                                    <input
                                      type="checkbox"
                                      checked={selectedShows.includes(show)}
                                      disabled={
                                        selectedShows.length === 1 &&
                                        selectedShows.includes(show)
                                      }
                                      onChange={() =>
                                        togglePlayerQuestionCategory(index, show)
                                      }
                                    />
                                    <span>{show}</span>
                                  </label>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {gameMode === "maze" && (
            <div className="board-size-selection">

              <h3 className="board-size-title">Maze Size</h3>

              <div className="board-size-options">
                {[5, 9, 15, 21, 30, 50].map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`board-size-card ${boardSize === size ? "selected" : ""
                      }`}
                    onClick={() => setBoardSize(size)}
                  >
                    <p className="maze-size-numbers">{size} × {size}</p>
                    <span>
                      {size === 5
                        ? " Very Small"
                        : size === 9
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

          {gameMode === "maze" && (
            <div className="board-size-selection maze-ending-selection">
              <h3 className="board-size-title">Maze Ending</h3>
              <div className="board-size-options maze-ending-options">
                <button
                  type="button"
                  aria-pressed={mazeEnding === "randomized"}
                  className={`board-size-card ${mazeEnding === "randomized" ? "selected" : ""}`}
                  onClick={() => setMazeEnding("randomized")}
                >
                  <strong>Randomized maze ending</strong>
                  <span>The exit appears at a random edge location.</span>
                </button>
                <button
                  type="button"
                  aria-pressed={mazeEnding === "centered"}
                  className={`board-size-card ${mazeEnding === "centered" ? "selected" : ""}`}
                  onClick={() => setMazeEnding("centered")}
                >
                  <strong>Centered maze ending</strong>
                  <span>The exit is in the center with one entrance.</span>
                </button>
              </div>
            </div>
          )}

          <div className="board-size-selection timer-selection">
            <h3 className="board-size-title">Answer Timer</h3>
            <div className="timer-selection-content">
              <div className="timer-enabled-options">
                <button
                  type="button"
                  aria-pressed={!timerEnabled}
                  className={`board-size-card ${!timerEnabled ? "selected" : ""}`}
                  onClick={() => setTimerEnabled(false)}
                >
                  <strong>Off</strong>
                  <span>No answer timer</span>
                </button>
                <button
                  type="button"
                  aria-pressed={timerEnabled}
                  className={`board-size-card ${timerEnabled ? "selected" : ""}`}
                  onClick={() => setTimerEnabled(true)}
                >
                  <strong>On</strong>
                  <span>Time each answer</span>
                </button>
              </div>
              {timerEnabled && (
                <label className="timer-duration-field">
                  <span>Time per question</span>
                  <div className="timer-duration-input">
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={timerSeconds}
                      aria-label="Answer timer duration in seconds"
                      onChange={(event) => {
                        const value = Number(event.target.value);
                        if (Number.isSafeInteger(value) && value > 0) {
                          setTimerSeconds(value);
                        }
                      }}
                    />
                    <span>seconds</span>
                  </div>
                </label>
              )}
            </div>
          </div>

          {gameMode === "picture" && (
            <div className="picture-guesser-target-selection">
              <h3 className="picture-guesser-target-title">Points to Win</h3>
              <div className="picture-guesser-target-options">
                {[
                  { name: "Quick", points: 10 },
                  { name: "Normal", points: 20 },
                  { name: "Long", points: 30 },
                ].map(({ name, points }) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={pictureGuesserTargetScore === points}
                    className={`picture-guesser-target-card ${pictureGuesserTargetScore === points ? "selected" : ""
                      }`}
                    onClick={() => setPictureGuesserTargetScore(points)}
                  >
                    <strong>{name}</strong>
                    <span>{points} points</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {gameMode === "picture" && (
            <div className="picture-guesser-target-selection picture-guesser-reveal-selection">
              <h3 className="picture-guesser-target-title">Reveal</h3>
              <div className="picture-guesser-target-options">
                {[...pictureGuesserRevealEffects, "Shuffle"].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={pictureGuesserRevealMode === mode}
                    className={`picture-guesser-target-card ${pictureGuesserRevealMode === mode ? "selected" : ""
                      }`}
                    onClick={() => setPictureGuesserRevealMode(mode)}
                  >
                    <strong>{mode}</strong>
                  </button>
                ))}
              </div>
            </div>
          )}

          {gameMode === "picture" && (
            <div className="picture-guesser-target-selection picture-guesser-guess-style-selection">
              <h3 className="picture-guesser-target-title">Guess Style</h3>
              <div className="picture-guesser-target-options">
                {[
                  {
                    name: "One Per Image",
                    description: "Only one person guesses. If wrong, move on.",
                  },
                  {
                    name: "Until Correct",
                    description: "Everyone can guess until someone is correct.",
                  },
                ].map(({ name, description }) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={pictureGuesserGuessStyle === name}
                    className={`picture-guesser-target-card ${pictureGuesserGuessStyle === name ? "selected" : ""
                      }`}
                    onClick={() => setPictureGuesserGuessStyle(name)}
                  >
                    <strong>{name}</strong>
                    <span>{description}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="setup-footer">

            <button
              className="continue-setup-button"
              onClick={() => {
                if (gameMode === "picture") {
                  setPictureGuesserDialogStep(null);
                  setPictureGuesserPaused(false);
                  setPictureGuesserWinnerIndex(null);
                  setPictureGuesserScores(
                    Array.from({ length: playerCount }, () => 0)
                  );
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
                setCompletedMazePlayerIndices([]);

                setMaze(generateMaze(boardSize, mazeEnding));
                setShowWholeMaze(false);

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
          <div className="picture-guesser-image-frame">
            <span
              className="picture-guesser-points-badge"
              aria-label={`${pictureGuesserImage.points} ${pictureGuesserImage.points === 1 ? "point" : "points"
                }`}
            >
              <strong>{pictureGuesserImage.points}</strong>
            </span>
            <img
              ref={pictureGuesserImageRef}
              key={pictureGuesserRound}
              className={`picture-guesser-image ${pictureGuesserActiveRevealMode.toLowerCase()} ${pictureGuesserPaused ? "paused" : ""
                } ${pictureGuesserAnswerRevealed ||
                  (pictureGuesserActiveRevealMode === "Pixelate" &&
                    pictureGuesserPixelFrames.length > 0 &&
                    pictureGuesserPixelFrameIndex >=
                    pictureGuesserPixelFrames.length - 1)
                  ? "revealed"
                  : ""
                } ${pictureGuesserActiveRevealMode === "Pixelate" &&
                  pictureGuesserPixelFrames.length === 0 &&
                  !pictureGuesserPixelationError
                  ? "pixelation-loading"
                  : ""
                }`}
              style={{
                "--picture-guesser-magnify-origin": pictureGuesserMagnifyOrigin,
              }}
              src={
                pictureGuesserActiveRevealMode === "Pixelate"
                  ? pictureGuesserPixelFrames[pictureGuesserPixelFrameIndex] ||
                  pictureGuesserImage.src
                  : pictureGuesserImage.src
              }
              alt="Picture Guesser clue"
              onClick={() => {
                if (pictureGuesserAnswerRevealed) return;
                setPictureGuesserPaused(true);
                setPictureGuesserDialogStep("players");
              }}
            />
          </div>
          {pictureGuesserPixelationError && (
            <p className="picture-guesser-pixelation-error" role="alert">
              {pictureGuesserPixelationError}
            </p>
          )}
          {pictureGuesserAnswerRevealed && (
            <p className="picture-guesser-answer">
              {pictureGuesserImage.title}
            </p>
          )}
          {pictureGuesserDialogStep && (
            <div className="picture-guesser-modal-backdrop">
              <section
                className="picture-guesser-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="picture-guesser-modal-title"
              >
                {pictureGuesserDialogStep === "players" && (
                  <>
                    <h2 id="picture-guesser-modal-title">
                      {pictureGuesserGuessStyle === "One Per Image"
                        ? "Who guessed first?"
                        : "Who is guessing?"}
                    </h2>
                    <p>
                      {pictureGuesserGuessStyle === "One Per Image"
                        ? "Choose the first guesser. The answer will be revealed right away."
                        : "All other players should look away while the selected player guesses."}
                    </p>
                    <div className="picture-guesser-player-list">
                      {playerNames.slice(0, playerCount).map((name, index) => {
                        return (
                          <button
                            className="picture-guesser-player"
                            key={index}
                            onClick={() => choosePictureGuesserPlayer(index)}
                          >
                            <span
                              className="picture-guesser-player-color"
                              style={{
                                backgroundColor:
                                  playerColors[index]?.circle || "#f8f8f8",
                              }}
                            />
                            {getPictureGuesserPlayerName(name, index)}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
                {pictureGuesserDialogStep === "countdown" && (
                  <>
                    <p className="picture-guesser-countdown">
                      {pictureGuesserCountdown}
                    </p>
                    <button
                      className="picture-guesser-skip-countdown"
                      onClick={skipPictureGuesserCountdown}
                    >
                      Click to skip countdown
                    </button>
                  </>
                )}
                {pictureGuesserDialogStep === "nextGuessCountdown" && (
                  <>
                    <p>Other players can keep guessing!</p>
                    <p className="picture-guesser-countdown">
                      {pictureGuesserCountdown}
                    </p>
                    <button
                      className="picture-guesser-skip-countdown"
                      onClick={skipPictureGuesserCountdown}
                    >
                      Click to skip countdown
                    </button>
                  </>
                )}
                {pictureGuesserDialogStep === "result" && (
                  <>
                    <h2
                      id="picture-guesser-modal-title"
                      className="picture-guesser-answer-title"
                    >
                      {pictureGuesserImage.title}
                    </h2>
                    <p className="picture-guesser-guess-prompt">
                      {pictureGuesserGuessStyle === "One Per Image"
                        ? `${getPictureGuesserPlayerName(
                          playerNames[pictureGuesserCurrentPlayerIndex],
                          pictureGuesserCurrentPlayerIndex
                        )} guessed first. Did they get it right?`
                        : "Did you get it right?"}
                    </p>
                    <div className="picture-guesser-result-actions">
                      <button onClick={revealPictureGuesserAnswer}>Yes!</button>
                      <button
                        className="picture-guesser-no-button"
                        autoFocus
                        onClick={continuePictureGuesserGuessing}
                      >
                        No
                      </button>
                    </div>
                  </>
                )}
                {pictureGuesserDialogStep === "winner" &&
                  pictureGuesserWinnerIndex !== null && (
                    <>
                      <h2 id="picture-guesser-modal-title">
                        {getPictureGuesserPlayerName(
                          playerNames[pictureGuesserWinnerIndex],
                          pictureGuesserWinnerIndex
                        )}{" "}
                        wins!
                      </h2>
                      <p>
                        They reached {pictureGuesserScores[pictureGuesserWinnerIndex]}{" "}
                        points!
                      </p>
                      <div className="picture-guesser-result-actions">
                        <button
                          onClick={() => {
                            setPictureGuesserScores(
                              Array.from({ length: playerCount }, () => 0)
                            );
                            setPictureGuesserWinnerIndex(null);
                            choosePictureGuesserImage();
                          }}
                        >
                          Play Again
                        </button>
                        <button
                          onClick={() => {
                            setPictureGuesserWinnerIndex(null);
                            setPictureGuesserDialogStep(null);
                            setPictureGuesserPaused(false);
                            setScreen("setup");
                          }}
                        >
                          Back to Setup
                        </button>
                      </div>
                    </>
                  )}
              </section>
            </div>
          )}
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
          <div className="picture-guesser-scoreboard">
            {playerNames.slice(0, playerCount).map((name, index) => {
              const score = pictureGuesserScores[index] || 0;
              const displayName = getPictureGuesserPlayerName(name, index);
              const progress = Math.min(
                (score / pictureGuesserTargetScore) * 100,
                100
              );

              return (
                <div className="picture-guesser-score" key={index}>
                  <div className="picture-guesser-score-header">
                    <div className="picture-guesser-score-player">
                      <span
                        className="picture-guesser-player-color"
                        style={{
                          backgroundColor:
                            playerColors[index]?.circle || "#f8f8f8",
                        }}
                      />
                      <span>{displayName}</span>
                    </div>
                    <strong>
                      {score} / {pictureGuesserTargetScore}
                    </strong>
                  </div>
                  <div
                    className="picture-guesser-score-progress"
                    role="progressbar"
                    aria-label={`${displayName} score`}
                    aria-valuemin={0}
                    aria-valuemax={pictureGuesserTargetScore}
                    aria-valuenow={Math.min(score, pictureGuesserTargetScore)}
                  >
                    <div
                      className="picture-guesser-score-progress-fill"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              );
            })}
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

              <button
                className={`selection-button ${category === "Ice Age" ? "selected" : ""}`}
                onClick={() => {
                  setCategory("Ice Age");
                  setUsedQuestions([]);
                }}
              >
                Ice Age
              </button>

              <button
                className={`selection-button ${category === "Kung Fu Panda" ? "selected" : ""}`}
                onClick={() => {
                  setCategory("Kung Fu Panda");
                  setUsedQuestions([]);
                }}
              >
                Kung Fu Panda
              </button>

              <button
                className={`selection-button ${category === "Hawaii Five-0" ? "selected" : ""}`}
                onClick={() => {
                  setCategory("Hawaii Five-0");
                  setUsedQuestions([]);
                }}
              >
                Hawaii Five-0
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
          <div className="setup-screen turn-question-screen">
            <header className="turn-question-player">
              <Character
                character={playerCharacters[currentPlayerIndex] || "pepperoni"}
                accent={playerColors[currentPlayerIndex]?.circle || "#f8f8f8"}
                size={68}
                title={playerNames[currentPlayerIndex]}
              />
              <div className="turn-question-player-name">
                <span className="turn-question-eyebrow">Answering player</span>
                <h1>{playerNames[currentPlayerIndex]}'s turn</h1>
              </div>
              <span className="turn-question-difficulty">
                {turnDifficulty} · {turnDifficulty === "Easy" ? "1 move" : turnDifficulty === "Medium" ? "2 moves" : "3 moves"}
              </span>
              {timerEnabled && (
                <div className="turn-question-timer-group">
                  <span
                    className={`turn-question-timer ${questionTimerRemaining <= timerSeconds * 0.1
                        ? "timer-red"
                        : questionTimerRemaining <= timerSeconds * 0.5
                          ? "timer-yellow"
                          : "timer-normal"
                      }`}
                    role="timer"
                    aria-live="off"
                  >
                    {Math.floor(questionTimerRemaining / 60)
                      .toString()
                      .padStart(2, "0")}
                    :
                    {(questionTimerRemaining % 60).toString().padStart(2, "0")}
                  </span>
                  <button
                    className="turn-question-timer-pause"
                    type="button"
                    disabled={questionTimerRemaining <= 0 || showAnswer}
                    onClick={() => setQuestionTimerPaused((paused) => !paused)}
                  >
                    {questionTimerPaused ? "Resume" : "Pause"}
                  </button>
                </div>
              )}
            </header>

            <section className="turn-question-card" aria-label="Question">
              <div className="turn-question-show">
                <span className="turn-question-eyebrow">TV show</span>
                <h2>{question.category}</h2>
              </div>

              <div className="turn-question-prompt">
                <span className="turn-question-eyebrow">Question</span>
                <p>{question.question}</p>
              </div>

              {showAnswer ? (
                <div className="turn-question-answer" aria-live="polite">
                  <span className="turn-question-eyebrow">Answer</span>
                  <p>{question.answer}</p>
                </div>
              ) : (
                <>
                  <p className="turn-question-instruction">Answer out loud, then reveal the answer.</p>
                  <div className="turn-question-actions">
                    <button
                      className="turn-question-reveal"
                      type="button"
                      onClick={() => setShowAnswer(true)}
                    >
                      Reveal Answer
                    </button>
                    <button
                      className="turn-question-unknown"
                      type="button"
                      onClick={skipTurnQuestion}
                    >
                      I Don't Know
                    </button>
                  </div>
                </>
              )}
            </section>

            {showAnswer && (
              <section className="turn-question-result" aria-label="Answer result">
                <p>
                  {turnDifficulty === "Easy"
                    ? `Did ${playerNames[currentPlayerIndex]} answer correctly?`
                    : `How should ${playerNames[currentPlayerIndex]}'s answer be scored?`}
                </p>
                <div
                  className={`turn-question-actions turn-question-result-actions ${maxMovesRemoved > 0 ? "has-move-adjustment" : ""
                    }`}
                >
                  <button
                    className="turn-question-correct"
                    type="button"
                    onClick={() => awardTurnMoves(correctMoveAward)}
                  >
                    Correct! ({correctMoveAward} {correctMoveAward === 1 ? "move" : "moves"})
                  </button>

                  {maxMovesRemoved > 0 && (
                    <button
                      className="turn-question-minus"
                      type="button"
                      aria-label="Remove one move from the correct answer award"
                      disabled={movesRemoved >= maxMovesRemoved}
                      onClick={() =>
                        setMovesRemoved((removed) =>
                          Math.min(removed + 1, maxMovesRemoved)
                        )
                      }
                    >
                      -
                    </button>
                  )}

                  <button
                    className="turn-question-incorrect"
                    type="button"
                    onClick={advanceToNextPlayer}
                  >
                    Incorrect
                  </button>
                </div>
              </section>
            )}
          </div>
        )
      }

      {
        screen === "turnResult" && (
          <div className="setup-screen turn-result-screen">
            <div className="turn-result-player">
              <Character
                character={playerCharacters[currentPlayerIndex] || "pepperoni"}
                accent={playerColors[currentPlayerIndex]?.circle || "#f8f8f8"}
                size={68}
                title={playerNames[currentPlayerIndex]}
              />
              <div>
                <span className="turn-question-eyebrow">Answering player</span>
                <h2>{playerNames[currentPlayerIndex]}</h2>
              </div>
            </div>

            <p className="turn-result-status">
              {movesEarned < (
                turnDifficulty === "Easy" ? 1 :
                  turnDifficulty === "Medium" ? 2 : 3
              ) ? "Partial credit!" : "Correct!"}
            </p>
            <p className="turn-result-earned">You earned</p>
            <p className="turn-result-moves">
              {movesEarned} <span>{movesEarned === 1 ? "Move" : "Moves"}</span>
            </p>

            <button
              className="maze-gold-button maze-answer-button"
              onClick={() => {
                if (gameMode === "maze") {
                  returnToMaze();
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

            <button
              className="turn-result-back-button"
              type="button"
              onClick={() => setScreen("turnQuestion")}
            >
              ← Back to Question
            </button>
          </div>
        )
      }


      {
        screen === "maze" && gameMode === "maze" && (
          <div className="maze-screen">
            <button
              className="maze-screen-back-button"
              onClick={() => setScreen("setup")}
            >
              ← Back to Player Setup
            </button>

            <MazeBoard
              size={boardSize}
              maze={maze}
              showWholeMaze={showWholeMaze}
              setShowWholeMaze={setShowWholeMaze}
              movesAvailable={movesEarned}
              onMovesUsed={() => {
                setMovesEarned((previous) => Math.max(0, previous - 1));
              }}
              onChooseDifficulty={(d) => {
                returnToMazeFullscreenRef.current = Boolean(
                  document.fullscreenElement?.classList.contains("app")
                );
                setTurnDifficulty(d);
                generateTurnQuestionFor(d);
              }}
              onTurnEnd={() => {
                setTurnDifficulty(null);
                setCurrentPlayerIndex(getNextActivePlayerIndex(currentPlayerIndex));
                setScreen("maze");
              }}
              completedPlayerIndices={completedMazePlayerIndices}
              onPlayerWins={(playerIndex) => {
                setCompletedMazePlayerIndices((previous) =>
                  previous.includes(playerIndex)
                    ? previous
                    : [...previous, playerIndex]
                );
              }}
              onContinueGame={() => {
                setCurrentPlayerIndex(getNextActivePlayerIndex(currentPlayerIndex));
                setMovesEarned(0);
              }}
              onRestart={() => {
                setCompletedMazePlayerIndices([]);
                setCurrentPlayerIndex(0);
                setMovesEarned(0);
                setTurnDifficulty(null);
              }}
              playerNames={playerNames}
              playerColors={playerColors}
              playerCharacters={playerCharacters}
              playerPositions={playerPositions}
              setPlayerPositions={setPlayerPositions}
              currentPlayerIndex={currentPlayerIndex}
              showDifficultyOnMount={showMazeDifficultyOnReturn}
              onDifficultyClosed={() => setShowMazeDifficultyOnReturn(false)}
            />
          </div>
        )
      }
    </div >
  );
}

export default App;
