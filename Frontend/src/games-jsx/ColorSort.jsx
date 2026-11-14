
import { useState } from "react";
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

const GAME_COLORS = ["coral", "yellow", "pink", "blue"];
const BALLS_PER_POLE = 4;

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

function createPuzzle() {
    const balls = GAME_COLORS.flatMap((color) =>
        Array(BALLS_PER_POLE).fill(color)
    );

    let shuffledBalls;
    let poles;

    // Avoid starting with an already completed pole.
    do {
        shuffledBalls = shuffleArray(balls);
        poles = [];

        for (let i = 0; i < GAME_COLORS.length; i++) {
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
                pole.every((ball) => ball === pole[0])
        )
    );

    // Two empty poles for extra sorting space.
    poles.push([]);
    poles.push([]);

    return poles;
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
    const [notice, setNotice] = useState("");
    const [poles, setPoles] = useState([]);
    const [selectedPole, setSelectedPole] = useState(null);
    const [moves, setMoves] = useState(0);

    const startGame = () => {
        setPoles(createPuzzle());
        setSelectedPole(null);
        setMoves(0);
        setNotice("");
        setScreen("game");
    };

    const restartGame = () => {
        setPoles(createPuzzle());
        setSelectedPole(null);
        setMoves(0);
    };

    const returnToMenu = () => {
        setSelectedPole(null);
        setNotice("");
        setScreen("menu");
    };

    const handleMenuClick = (option) => {
        setNotice(`${option} will be added later.`);
    };

    const handlePoleClick = (poleIndex) => {
        if (isPuzzleSolved(poles)) return;

        // Select a pole containing balls.
        if (selectedPole === null) {
            if (poles[poleIndex].length > 0) {
                setSelectedPole(poleIndex);
            }
            return;
        }

        // Clicking the selected pole cancels selection.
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

        // Check destination capacity and color.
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

        setPoles(updatedPoles);
        setMoves((previousMoves) => previousMoves + 1);
        setSelectedPole(null);
    };

    const gameWon = poles.length > 0 && isPuzzleSolved(poles);

    return (
        <div className="colorSort-page">
            {screen === "menu" && (
                <main className="colorSort-menu">
                    <div className="colorSort-menu-content">
                        <ColorSortLogo />

                        <div className="colorSort-menu-buttons">
                            <button
                                className="colorSort-menu-button colorSort-play-button"
                                onClick={startGame}
                            >
                                Play
                            </button>

                            <button
                                className="colorSort-menu-button"
                                onClick={() => handleMenuClick("High Scores")}
                            >
                                High Scores
                            </button>

                            <button
                                className="colorSort-menu-button"
                                onClick={() => handleMenuClick("Options")}
                            >
                                Options
                            </button>

                            <button
                                className="colorSort-menu-button"
                                onClick={() => handleMenuClick("How to Play")}
                            >
                                How to Play
                            </button>
                        </div>

                        {notice && (
                            <p className="colorSort-notice" role="status">
                                {notice}
                            </p>
                        )}
                    </div>
                </main>
            )}

            {screen === "game" && (
                <main className="colorSort-game">
                    <header className="colorSort-game-header">
                        <p className="colorSort-game-label">
                            PUZZLE SANCTUARY
                        </p>

                        <h1>Color Sort</h1>

                        <div className="colorSort-move-counter">
                            Moves: <strong>{moves}</strong>
                        </div>
                    </header>

                    <p className="colorSort-instructions">
                        Sort the balls so each pole contains only one color.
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
                                        className={`colorSort-pole ${
                                            isSelected ? "selected" : ""
                                        } ${isComplete ? "complete" : ""}`}
                                        onClick={() => handlePoleClick(poleIndex)}
                                        aria-label={`Pole ${poleIndex + 1}, ${pole.length} balls`}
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
                    </div>

                    {gameWon && (
                        <div className="colorSort-completion">
                            <h2>Great Job!</h2>
                            <p>You sorted all the balls!</p>
                            <p>Total Moves: {moves}</p>

                            <button
                                className="colorSort-control-button colorSort-play-button"
                                onClick={startGame}
                            >
                                Play Again
                            </button>
                        </div>
                    )}

                    {!gameWon && (
                        <div className="colorSort-game-controls">
                            <button
                                className="colorSort-control-button"
                                onClick={restartGame}
                            >
                                Restart
                            </button>

                            <button
                                className="colorSort-control-button"
                                onClick={returnToMenu}
                            >
                                Main Menu
                            </button>
                        </div>
                    )}
                </main>
            )}
        </div>
    );
}
