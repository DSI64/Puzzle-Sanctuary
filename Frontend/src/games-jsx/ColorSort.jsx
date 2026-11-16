import { useEffect, useRef, useState } from "react";
import "../games-css/ColorSort.css";

const ballColors = [
    "coral",
    "yellow",
    "pink",
    "blue",
    "green",
    "coral",
    "yellow",
];

const logoRows = [
    [
        { letter: "C", color: "coral" },
        { letter: "O", color: "yellow" },
        { letter: "L", color: "pink" },
        { letter: "O", color: "blue" },
        { letter: "R", color: "green" },
    ],
    [
        { letter: "S", color: "yellow" },
        { letter: "O", color: "pink" },
        { letter: "R", color: "blue" },
        { letter: "T", color: "green" },
    ],
];

const GAME_COLORS = [
    "coral",
    "yellow",
    "pink",
    "blue",
    "green",
    "purple",
    "orange",
    "teal",
    "red",
    "indigo",
];

const BALLS_PER_POLE = 4;
const TIME_ATTACK_START_TIME = 60;
const TIME_ATTACK_MAX_TIME = 120;
const HIGH_SCORE_STORAGE_KEY = "colorSortHighScores";

function getColorCountForLevel(level) {
    if (level <= 5) return 3;
    if (level <= 10) return 4;
    if (level <= 20) return 5;
    if (level <= 30) return 6;
    if (level <= 40) return 7;

    return Math.min(
        GAME_COLORS.length,
        8 + Math.floor((level - 41) / 10)
    );
}

function shuffleArray(array) {
    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
}

function isPuzzleSolved(poles) {
    return poles.every(
        (pole) =>
            pole.length === 0 ||
            (pole.length === BALLS_PER_POLE &&
                pole.every((ball) => ball === pole[0]))
    );
}

function createPuzzle(level) {
    const colorCount = getColorCountForLevel(level);
    const levelColors = GAME_COLORS.slice(0, colorCount);

    const balls = levelColors.flatMap((color) =>
        Array(BALLS_PER_POLE).fill(color)
    );

    let shuffledBalls;
    let poles;

    do {
        shuffledBalls = shuffleArray(balls);
        poles = [];

        for (let i = 0; i < levelColors.length; i++) {
            poles.push(
                shuffledBalls.slice(
                    i * BALLS_PER_POLE,
                    (i + 1) * BALLS_PER_POLE
                )
            );
        }
    } while (
        poles.some(
            (pole) =>
                pole.length === BALLS_PER_POLE &&
                pole.every((ball) => ball === pole[0])
        )
    );

    // Two empty poles are available on every stage.
    poles.push([]);
    poles.push([]);

    return poles;
}

function getTimeAttackBonus(elapsedSeconds) {
    return Math.max(2, 12 - Math.floor(elapsedSeconds / 5));
}

function loadHighScores() {
    try {
        const savedScores = localStorage.getItem(HIGH_SCORE_STORAGE_KEY);
        return savedScores ? JSON.parse(savedScores) : [];
    } catch (error) {
        console.error("Could not load Color Sort high scores:", error);
        return [];
    }
}

function sortHighScores(scores) {
    return [...scores]
        .sort((a, b) => {
            if (b.stages !== a.stages) {
                return b.stages - a.stages;
            }

            if (b.highestStage !== a.highestStage) {
                return b.highestStage - a.highestStage;
            }

            return a.moves - b.moves;
        })
        .slice(0, 10);
}

function ColorSortLogo() {
    return (
        <div className="colorSort-logo" aria-label="Color Sort">
            <div className="colorSort-logo-letters">
                {logoRows.map((row, rowIndex) => (
                    <div className="colorSort-logo-row" key={rowIndex}>
                        {row.map((item, index) => (
                            <div className="colorSort-logo-letter" key={index}>
                                <span className={`colorSort-letter-${item.color}`}>
                                    {item.letter}
                                </span>
                            </div>
                        ))}
                    </div>
                ))}
            </div>

            <div className="colorSort-logo-conveyor" aria-hidden="true">
                <div className="colorSort-logo-conveyor-track">
                    {ballColors.map((color, index) => (
                        <div
                            key={index}
                            className={`colorSort-logo-ball colorSort-ball-${color}`}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

export default function ColorSort() {
    const [screen, setScreen] = useState("menu");

    const [poles, setPoles] = useState([]);
    const [selectedPole, setSelectedPole] = useState(null);

    const [level, setLevel] = useState(1);
    const [moves, setMoves] = useState(0);
    const [totalMoves, setTotalMoves] = useState(0);
    const [levelsCompleted, setLevelsCompleted] = useState(0);

    const [timeRemaining, setTimeRemaining] = useState(
        TIME_ATTACK_START_TIME
    );

    const [gameOver, setGameOver] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [stageComplete, setStageComplete] = useState(false);

    const [lastBonus, setLastBonus] = useState(0);
    const [lastCompletedLevel, setLastCompletedLevel] = useState(null);
    const [pendingNextLevel, setPendingNextLevel] = useState(null);

    const [highScores, setHighScores] = useState(loadHighScores);

    // Tracks how long the current stage has been active.
    const levelStartTimeRef = useRef(Date.now());

    // Used to exclude paused time from the stage completion bonus.
    const pauseStartedAtRef = useRef(null);

    // Prevents the same run from being saved more than once.
    const highScoreSavedRef = useRef(false);

    const startGame = () => {
        const startingLevel = 1;

        setPoles(createPuzzle(startingLevel));
        setSelectedPole(null);

        setLevel(startingLevel);
        setMoves(0);
        setTotalMoves(0);
        setLevelsCompleted(0);
        setTimeRemaining(TIME_ATTACK_START_TIME);

        setGameOver(false);
        setIsPaused(false);
        setStageComplete(false);

        setLastBonus(0);
        setLastCompletedLevel(null);
        setPendingNextLevel(null);

        highScoreSavedRef.current = false;
        pauseStartedAtRef.current = null;
        levelStartTimeRef.current = Date.now();

        setScreen("game");
    };

    const returnToMenu = () => {
        setSelectedPole(null);
        setIsPaused(false);
        setStageComplete(false);
        setScreen("menu");
    };

    const pauseGame = () => {
        if (gameOver || stageComplete || isPaused) return;

        pauseStartedAtRef.current = Date.now();
        setIsPaused(true);
        setSelectedPole(null);
    };

    const resumeGame = () => {
        if (!isPaused) return;

        // Exclude paused time from the stage completion bonus.
        if (pauseStartedAtRef.current !== null) {
            const pausedDuration =
                Date.now() - pauseStartedAtRef.current;

            levelStartTimeRef.current += pausedDuration;
        }

        pauseStartedAtRef.current = null;
        setIsPaused(false);
    };

    const continueToNextStage = () => {
        if (pendingNextLevel === null) return;

        const nextLevel = pendingNextLevel;

        setLevel(nextLevel);
        setPoles(createPuzzle(nextLevel));
        setSelectedPole(null);
        setMoves(0);

        setStageComplete(false);
        setPendingNextLevel(null);
        levelStartTimeRef.current = Date.now();
    };

    const handlePoleClick = (poleIndex) => {
        if (
            gameOver ||
            isPaused ||
            stageComplete ||
            timeRemaining <= 0 ||
            poles.length === 0
        ) {
            return;
        }

        // Select a pole containing balls.
        if (selectedPole === null) {
            if (poles[poleIndex].length > 0) {
                setSelectedPole(poleIndex);
            }

            return;
        }

        // Clicking the selected pole cancels the selection.
        if (selectedPole === poleIndex) {
            setSelectedPole(null);
            return;
        }

        const sourcePole = poles[selectedPole];
        const destinationPole = poles[poleIndex];

        if (sourcePole.length === 0) {
            setSelectedPole(null);
            return;
        }

        const movingBall = sourcePole[sourcePole.length - 1];

        const canMove =
            destinationPole.length < BALLS_PER_POLE &&
            (destinationPole.length === 0 ||
                destinationPole[destinationPole.length - 1] === movingBall);

        if (!canMove) {
            setSelectedPole(null);
            return;
        }

        const updatedPoles = poles.map((pole) => [...pole]);

        updatedPoles[selectedPole].pop();
        updatedPoles[poleIndex].push(movingBall);

        setSelectedPole(null);
        setTotalMoves((previousMoves) => previousMoves + 1);
        setMoves((previousMoves) => previousMoves + 1);

        if (isPuzzleSolved(updatedPoles)) {
            const elapsedSeconds = Math.floor(
                (Date.now() - levelStartTimeRef.current) / 1000
            );

            const bonusTime = getTimeAttackBonus(elapsedSeconds);
            const completedLevel = level;
            const nextLevel = level + 1;

            setLevelsCompleted((previousLevels) => previousLevels + 1);
            setLastCompletedLevel(completedLevel);
            setLastBonus(bonusTime);
            setPendingNextLevel(nextLevel);

            // Add the bonus now, but do not start the next stage yet.
            setTimeRemaining((remaining) =>
                Math.min(TIME_ATTACK_MAX_TIME, remaining + bonusTime)
            );

            // Show the completion screen and freeze the countdown.
            setStageComplete(true);
            return;
        }

        setPoles(updatedPoles);
    };

    // Save each completed run once the timer expires.
    useEffect(() => {
        if (!gameOver || highScoreSavedRef.current) return;

        highScoreSavedRef.current = true;

        // Only add runs that completed at least one stage.
        if (levelsCompleted < 1) return;

        const newScore = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            stages: levelsCompleted,
            highestStage: level,
            moves: totalMoves,
            date: new Date().toLocaleDateString(),
        };

        setHighScores((previousScores) => {
            const updatedScores = sortHighScores([
                ...previousScores,
                newScore,
            ]);

            try {
                localStorage.setItem(
                    HIGH_SCORE_STORAGE_KEY,
                    JSON.stringify(updatedScores)
                );
            } catch (error) {
                console.error("Could not save Color Sort high scores:", error);
            }

            return updatedScores;
        });
    }, [gameOver, levelsCompleted, level, totalMoves]);

    // Countdown runs only during active gameplay.
    useEffect(() => {
        if (
            screen !== "game" ||
            gameOver ||
            isPaused ||
            stageComplete
        ) {
            return undefined;
        }

        if (timeRemaining <= 0) {
            setGameOver(true);
            setSelectedPole(null);
            return undefined;
        }

        const countdown = setTimeout(() => {
            setTimeRemaining((remaining) =>
                Math.max(0, remaining - 1)
            );
        }, 1000);

        return () => clearTimeout(countdown);
    }, [
        screen,
        gameOver,
        isPaused,
        stageComplete,
        timeRemaining,
    ]);

    return (
        <div className="colorSort-page">
            {/* MAIN MENU */}
            {screen === "menu" && (
                <main className="colorSort-menu">
                    <div className="colorSort-menu-content">
                        <ColorSortLogo />

                        <div className="colorSort-menu-buttons">
                            <button
                                type="button"
                                className="colorSort-menu-button colorSort-play-button"
                                onClick={startGame}
                            >
                                Play
                            </button>

                            <button
                                type="button"
                                className="colorSort-menu-button"
                                onClick={() => setScreen("highScores")}
                            >
                                High Scores
                            </button>
                        </div>
                    </div>
                </main>
            )}

            {/* HIGH SCORES */}
            {screen === "highScores" && (
                <main className="colorSort-menu colorSort-highScores-menu">
                    <div className="colorSort-menu-content colorSort-highScores-content">
                        <div className="colorSort-highScores-heading">
                            <p className="colorSort-highScores-label">
                                TIME ATTACK
                            </p>
                            <h1>High Scores</h1>
                            <p>
                                Your best runs are ranked by stages completed.
                            </p>
                        </div>

                        {highScores.length === 0 ? (
                            <div className="colorSort-no-scores">
                                <span className="colorSort-no-scores-icon" aria-hidden="true">
                                    ★
                                </span>
                                <h2>No Scores Yet</h2>
                                <p>
                                    Complete a Time Attack run to add your
                                    first score to the leaderboard.
                                </p>
                            </div>
                        ) : (
                            <div className="colorSort-highScores-table">
                                <div className="colorSort-score-row colorSort-score-header">
                                    <span>Rank</span>
                                    <span>Stages</span>
                                    <span>Highest Stage</span>
                                    <span>Moves</span>
                                    <span>Date</span>
                                </div>

                                {highScores.map((score, index) => (
                                    <div
                                        className={`colorSort-score-row ${
                                            index === 0
                                                ? "colorSort-score-first"
                                                : ""
                                        }`}
                                        key={score.id}
                                    >
                                        <span className="colorSort-score-rank">
                                            {index + 1}
                                        </span>
                                        <span>{score.stages}</span>
                                        <span>{score.highestStage}</span>
                                        <span>{score.moves}</span>
                                        <span>{score.date}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        <button
                            type="button"
                            className="colorSort-control-button colorSort-play-button colorSort-highScores-back"
                            onClick={() => setScreen("menu")}
                        >
                            Back to Menu
                        </button>
                    </div>
                </main>
            )}

            {/* GAME */}
            {screen === "game" && (
                <main className="colorSort-game">
                    <header className="colorSort-game-header">
                        <p className="colorSort-game-label">
                            PUZZLE SANCTUARY
                        </p>

                        <h1>Color Sort</h1>

                        <div className="colorSort-game-hud">
                            <div className="colorSort-game-stats">
                                <div
                                    className={`colorSort-stat ${
                                        timeRemaining <= 10
                                            ? "colorSort-stat-low-time"
                                            : ""
                                    }`}
                                >
                                    <span>Time Left</span>
                                    <strong>{timeRemaining}s</strong>
                                </div>

                                <div className="colorSort-stat">
                                    <span>Moves</span>
                                    <strong>{moves}</strong>
                                </div>
                            </div>

                            {!gameOver && !stageComplete && !isPaused && (
                                <button
                                    type="button"
                                    className="colorSort-pause-button"
                                    onClick={pauseGame}
                                >
                                    <span aria-hidden="true">Ⅱ</span>
                                    Pause
                                </button>
                            )}
                        </div>
                    </header>

                    <p className="colorSort-instructions">
                        Sort each color into its own pole before time runs out.
                    </p>

                    <div className="colorSort-board">
                        <div className="colorSort-poles">
                            {poles.map((pole, poleIndex) => {
                                const isSelected = selectedPole === poleIndex;
                                const isComplete =
                                    pole.length === BALLS_PER_POLE &&
                                    pole.every((ball) => ball === pole[0]);

                                return (
                                    <button
                                        key={poleIndex}
                                        type="button"
                                        className={`colorSort-pole ${
                                            isSelected ? "selected" : ""
                                        } ${isComplete ? "complete" : ""}`}
                                        onClick={() => handlePoleClick(poleIndex)}
                                        aria-label={`Pole ${poleIndex + 1}, ${pole.length} balls`}
                                        disabled={
                                            gameOver ||
                                            isPaused ||
                                            stageComplete
                                        }
                                    >
                                        <span className="colorSort-pole-rod" />

                                        <span className="colorSort-pole-stack">
                                            {pole.map((color, ballIndex) => (
                                                <span
                                                    key={ballIndex}
                                                    className={`colorSort-game-ball colorSort-ball-${color}`}
                                                />
                                            ))}
                                        </span>

                                        <span className="colorSort-pole-base" />
                                    </button>
                                );
                            })}
                        </div>

                        {/* PAUSE SCREEN */}
                        {isPaused && !gameOver && (
                            <div
                                className="colorSort-overlay"
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="colorSort-pause-title"
                            >
                                <section className="colorSort-overlay-card">
                                    <p className="colorSort-overlay-label">
                                        TAKE A BREATHER
                                    </p>

                                    <h2 id="colorSort-pause-title">
                                        Game Paused
                                    </h2>

                                    <p>
                                        Your time is safe. Resume whenever
                                        you're ready!
                                    </p>

                                    <div className="colorSort-overlay-actions">
                                        <button
                                            type="button"
                                            className="colorSort-control-button colorSort-play-button"
                                            onClick={resumeGame}
                                        >
                                            Resume
                                        </button>

                                        <button
                                            type="button"
                                            className="colorSort-control-button"
                                            onClick={returnToMenu}
                                        >
                                            Main Menu
                                        </button>
                                    </div>
                                </section>
                            </div>
                        )}

                        {/* STAGE COMPLETE SCREEN */}
                        {stageComplete && !gameOver && (
                            <div
                                className="colorSort-overlay"
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="colorSort-stage-title"
                            >
                                <section className="colorSort-overlay-card colorSort-stage-card">
                                    <p className="colorSort-overlay-label">
                                        STAGE {lastCompletedLevel}
                                    </p>

                                    <h2 id="colorSort-stage-title">
                                        Stage Complete!
                                    </h2>

                                    <p>
                                        Great job! You sorted every ball.
                                    </p>

                                    <div className="colorSort-bonus-display">
                                        <span>Time Gained</span>
                                        <strong>+{lastBonus}s</strong>
                                    </div>

                                    <div className="colorSort-time-total">
                                        <span>Time Remaining</span>
                                        <strong>{timeRemaining}s</strong>
                                    </div>

                                    <button
                                        type="button"
                                        className="colorSort-control-button colorSort-play-button colorSort-continue-button"
                                        onClick={continueToNextStage}
                                    >
                                        Continue to Stage {pendingNextLevel}
                                    </button>
                                </section>
                            </div>
                        )}

                        {/* GAME OVER SCREEN */}
                        {gameOver && (
                            <div
                                className="colorSort-overlay"
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="colorSort-game-over-title"
                            >
                                <section className="colorSort-overlay-card colorSort-game-over-card">
                                    <p className="colorSort-overlay-label">
                                        TIME'S UP!
                                    </p>

                                    <h2 id="colorSort-game-over-title">
                                        Run Complete!
                                    </h2>

                                    <p>
                                        You cleared <strong>{levelsCompleted}</strong>{" "}
                                        {levelsCompleted === 1 ? "stage" : "stages"}.
                                    </p>

                                    <div className="colorSort-final-stats">
                                        <div>
                                            <span>Highest stage reached</span>
                                            <strong>{level}</strong>
                                        </div>

                                        <div>
                                            <span>Total moves</span>
                                            <strong>{totalMoves}</strong>
                                        </div>
                                    </div>

                                    <div className="colorSort-overlay-actions">
                                        <button
                                            type="button"
                                            className="colorSort-control-button colorSort-play-button"
                                            onClick={startGame}
                                        >
                                            Play Again
                                        </button>

                                        <button
                                            type="button"
                                            className="colorSort-control-button"
                                            onClick={returnToMenu}
                                        >
                                            Main Menu
                                        </button>
                                    </div>
                                </section>
                            </div>
                        )}
                    </div>
                </main>
            )}
        </div>
    );
}
