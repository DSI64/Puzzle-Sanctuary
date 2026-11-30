import { useCallback, useEffect, useState } from "react";
import "../games-css/Cryptogram.css";

const API_BASE_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:3001"
).replace(/\/$/, "");

const KEYBOARD_ROWS = [
    "QWERTYUIOP",
    "ASDFGHJKL",
    "ZXCVBNM",
];

// ========================================
// SUBSTITUTION CIPHER
// ========================================

function createSubstitutionCipher() {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    let shuffled;

    // Generate a one-to-one substitution with no letter replacing itself.
    do {
        shuffled = [...alphabet];

        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));

            [shuffled[i], shuffled[j]] = [
                shuffled[j],
                shuffled[i],
            ];
        }
    } while (
        shuffled.some((letter, index) => letter === alphabet[index])
    );

    const encryptMap = {};
    const decryptMap = {};

    alphabet.forEach((letter, index) => {
        encryptMap[letter] = shuffled[index];
        decryptMap[shuffled[index]] = letter;
    });

    return { encryptMap, decryptMap };
}

// ========================================
// ENCRYPT MESSAGE
// ========================================

function encryptMessage(message, cipher) {
    return message
        .toUpperCase()
        .replace(/[A-Z]/g, (letter) => cipher[letter]);
}

// ========================================
// GET UNIQUE ENCRYPTED LETTERS
// ========================================

function getUniqueCipherLetters(message) {
    return [...new Set(message.match(/[A-Z]/g) || [])];
}

// ========================================
// FORMAT TIMER
// ========================================

function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60)
        .toString()
        .padStart(2, "0");
    const seconds = (totalSeconds % 60)
        .toString()
        .padStart(2, "0");

    return `${minutes}:${seconds}`;
}

// ========================================
// INCOMPLETE WORD ABOVE TITLE
// ========================================

function CryptogramWord() {
    const letters = ["D", "", "C", "", "D", "E"];

    return (
        <div
            className="cryptogram-title-word"
            role="img"
            aria-label="DECODE with two missing letters"
        >
            {letters.map((letter, index) => (
                <div
                    className="cryptogram-word-character"
                    key={index}
                >
                    <span
                        className={
                            letter
                                ? "cryptogram-word-letter"
                                : "cryptogram-word-blank"
                        }
                    >
                        {letter}
                    </span>
                    <span className="cryptogram-word-index">
                        {index + 1}
                    </span>
                </div>
            ))}
        </div>
    );
}

// ========================================
// MAIN CRYPTOGRAM COMPONENT
// ========================================

export default function Cryptogram() {
    const [screen, setScreen] = useState("menu");
    const [gameMode, setGameMode] = useState("normal");
    const [givenLetters, setGivenLetters] = useState([]);

    // Puzzle information
    const [puzzle, setPuzzle] = useState(null);
    const [cipherText, setCipherText] = useState("");
    const [solutionMap, setSolutionMap] = useState({});
    const [guesses, setGuesses] = useState({});

    // Gameplay state
    const [selectedCipherLetter, setSelectedCipherLetter] = useState(null);
    const [secondsElapsed, setSecondsElapsed] = useState(0);
    const [isTimerPaused, setIsTimerPaused] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // End-game state
    const [result, setResult] = useState(null);
    const [showGiveUpConfirm, setShowGiveUpConfirm] = useState(false);

    // Device detection
    const [isMobile, setIsMobile] = useState(false);

    // ========================================
    // DETECT MOBILE SCREEN
    // ========================================

    useEffect(() => {
        const mediaQuery = window.matchMedia("(max-width: 760px)");
        const updateDevice = () => {
            setIsMobile(mediaQuery.matches);
        };

        updateDevice();

        if (mediaQuery.addEventListener) {
            mediaQuery.addEventListener("change", updateDevice);

            return () => {
                mediaQuery.removeEventListener("change", updateDevice);
            };
        }

        mediaQuery.addListener(updateDevice);
        return () => {
            mediaQuery.removeListener(updateDevice);
        };
    }, []);

    // ========================================
    // LOAD A NEW PUZZLE
    // ========================================

    const startNewGame = async (mode = gameMode) => {
        const selectedMode = mode === "easy" ? "easy" : "normal";

        setGameMode(selectedMode);
        setScreen("game");
        setLoading(true);
        setError("");

        setPuzzle(null);
        setCipherText("");
        setSolutionMap({});
        setGuesses({});
        setGivenLetters([]);
        setSelectedCipherLetter(null);
        setSecondsElapsed(0);
        setIsTimerPaused(false);

        setResult(null);
        setShowGiveUpConfirm(false);

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/cryptogram/random`
            );

            const data = await response.json();

            if (!response.ok || !data.success || !data.puzzle) {
                throw new Error(
                    data.message || "Unable to retrieve a puzzle."
                );
            }

            const originalQuote = data.puzzle.quote?.trim();

            if (!originalQuote || !/[A-Za-z]/.test(originalQuote)) {
                throw new Error("The API returned an invalid quote.");
            }

            // Create a fresh cipher for this puzzle.
            const { encryptMap, decryptMap } = createSubstitutionCipher();

            const encryptedMessage = encryptMessage(
                originalQuote,
                encryptMap
            );

            // Only store the letters actually used in the message.
            const usedLetters = [
                ...new Set(encryptedMessage.match(/[A-Z]/g) || []),
            ];

            const messageSolution = {};

            usedLetters.forEach((letter) => {
                messageSolution[letter] = decryptMap[letter];
            });

            // Easy Mode randomly reveals about 25% of the unique letters.
            // At least one letter is always left for the player to solve.
            let revealedLetters = [];

            if (selectedMode === "easy" && usedLetters.length > 1) {
                const shuffledLetters = [...usedLetters];

                for (let i = shuffledLetters.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));

                    [shuffledLetters[i], shuffledLetters[j]] = [
                        shuffledLetters[j],
                        shuffledLetters[i],
                    ];
                }

                const revealCount = Math.min(
                    Math.max(1, Math.round(usedLetters.length * 0.25)),
                    usedLetters.length - 1
                );

                revealedLetters = shuffledLetters.slice(0, revealCount);
            }

            // Prefill every occurrence of the revealed encrypted letters.
            const initialGuesses = {};

            revealedLetters.forEach((letter) => {
                initialGuesses[letter] = messageSolution[letter];
            });

            setPuzzle({
                id: data.puzzle.id,
                author: data.puzzle.author || "Unknown",
                quote: originalQuote,
            });

            setCipherText(encryptedMessage);
            setSolutionMap(messageSolution);
            setGuesses(initialGuesses);
            setGivenLetters(revealedLetters);

            // Select the first letter that still needs to be solved.
            const firstAvailableLetter = usedLetters.find(
                (letter) => !revealedLetters.includes(letter)
            );

            setSelectedCipherLetter(firstAvailableLetter || null);
        } catch (error) {
            console.error("Cryptogram loading error:", error);
            setError(
                "We couldn't load a puzzle. Make sure your backend is running and try again."
            );
        } finally {
            setLoading(false);
        }
    };

    // ========================================
    // ENTER A GUESS AND ADVANCE
    // ========================================

    const handleGuess = useCallback(
        (cipherLetter, guessedLetter) => {
            if (
                !cipherLetter ||
                givenLetters.includes(cipherLetter) ||
                !/^[A-Z]$/i.test(guessedLetter)
            ) {
                return;
            }

            const normalizedGuess = guessedLetter.toUpperCase();

            // A revealed Easy Mode letter is a fixed part of the cipher.
            // Do not allow another letter to use its plaintext answer.
            const matchesGivenLetter = givenLetters.some(
                (givenCipherLetter) =>
                    solutionMap[givenCipherLetter] === normalizedGuess
            );

            if (matchesGivenLetter) {
                return;
            }

            const nextGuesses = { ...guesses };

            // A plaintext letter can only belong to one encrypted letter.
            Object.entries(nextGuesses).forEach(
                ([existingCipher, existingGuess]) => {
                    if (
                        existingGuess === normalizedGuess &&
                        existingCipher !== cipherLetter &&
                        !givenLetters.includes(existingCipher)
                    ) {
                        delete nextGuesses[existingCipher];
                    }
                }
            );

            nextGuesses[cipherLetter] = normalizedGuess;
            setGuesses(nextGuesses);

            // Check whether the entire puzzle is solved.
            const solved = Object.entries(solutionMap).every(
                ([encryptedLetter, correctLetter]) => {
                    return nextGuesses[encryptedLetter] === correctLetter;
                }
            );

            if (solved && Object.keys(solutionMap).length > 0) {
                setSelectedCipherLetter(null);
                setResult("completed");
                return;
            }

            // Automatically select the next unsolved encrypted letter.
            const orderedLetters = getUniqueCipherLetters(cipherText).filter(
                (letter) => !givenLetters.includes(letter)
            );

            const currentIndex = orderedLetters.indexOf(cipherLetter);

            if (currentIndex !== -1 && orderedLetters.length > 0) {
                const nextIndex = (currentIndex + 1) % orderedLetters.length;
                setSelectedCipherLetter(orderedLetters[nextIndex]);
            }
        },
        [guesses, solutionMap, cipherText, givenLetters]
    );

    // ========================================
    // CLEAR A GUESS
    // ========================================

    const clearSelectedGuess = useCallback(() => {
        if (
            !selectedCipherLetter ||
            givenLetters.includes(selectedCipherLetter)
        ) {
            return;
        }

        setGuesses((previous) => {
            const next = { ...previous };
            delete next[selectedCipherLetter];
            return next;
        });
    }, [selectedCipherLetter, givenLetters]);

    // ========================================
    // USE A HINT
    // ========================================

    const handleHint = useCallback(() => {
        // Hints are unavailable while the timer is paused.
        // Keep this guard here as well as disabling the button in the UI.
        if (!puzzle || loading || result || isTimerPaused) {
            return;
        }

        // Reveal one unsolved encrypted letter everywhere it appears.
        const availableLetters = getUniqueCipherLetters(cipherText).filter(
            (letter) =>
                !givenLetters.includes(letter) &&
                guesses[letter] !== solutionMap[letter]
        );

        if (availableLetters.length === 0) {
            return;
        }

        // Prefer the selected letter; otherwise choose a random unsolved one.
        const hintedLetter = availableLetters.includes(selectedCipherLetter)
            ? selectedCipherLetter
            : availableLetters[
                  Math.floor(Math.random() * availableLetters.length)
              ];

        const correctLetter = solutionMap[hintedLetter];
        const nextGuesses = { ...guesses };

        // Remove any guess that conflicts with the revealed plaintext letter.
        Object.entries(nextGuesses).forEach(
            ([existingCipher, existingGuess]) => {
                if (
                    existingCipher !== hintedLetter &&
                    existingGuess === correctLetter &&
                    !givenLetters.includes(existingCipher)
                ) {
                    delete nextGuesses[existingCipher];
                }
            }
        );

        nextGuesses[hintedLetter] = correctLetter;

        const nextGivenLetters = [...givenLetters, hintedLetter];

        setGuesses(nextGuesses);
        setGivenLetters(nextGivenLetters);

        // Check whether the hint completed the puzzle.
        const solved = Object.entries(solutionMap).every(
            ([encryptedLetter, answer]) =>
                nextGuesses[encryptedLetter] === answer
        );

        if (solved && Object.keys(solutionMap).length > 0) {
            setSelectedCipherLetter(null);
            setResult("completed");
            return;
        }

        // If the selected letter was revealed, move to another letter.
        if (
            selectedCipherLetter === hintedLetter ||
            !selectedCipherLetter
        ) {
            const remainingLetters = getUniqueCipherLetters(cipherText).filter(
                (letter) => !nextGivenLetters.includes(letter)
            );

            setSelectedCipherLetter(remainingLetters[0] || null);
        }
    }, [
        puzzle,
        loading,
        result,
        isTimerPaused,
        cipherText,
        givenLetters,
        guesses,
        solutionMap,
        selectedCipherLetter,
    ]);

    // ========================================
    // PHYSICAL KEYBOARD AND ARROW NAVIGATION
    // ========================================

    useEffect(() => {
        if (
            screen !== "game" ||
            loading ||
            result ||
            showGiveUpConfirm ||
            !puzzle
        ) {
            return;
        }

        const orderedLetters = getUniqueCipherLetters(cipherText).filter(
            (letter) => !givenLetters.includes(letter)
        );

        if (orderedLetters.length === 0) return;

        const handleKeyDown = (event) => {
            if (event.altKey || event.ctrlKey || event.metaKey) {
                return;
            }

            // Navigate between encrypted letters.
            if (
                event.key === "ArrowRight" ||
                event.key === "ArrowLeft"
            ) {
                event.preventDefault();

                const currentIndex = orderedLetters.indexOf(
                    selectedCipherLetter
                );

                const direction = event.key === "ArrowRight" ? 1 : -1;

                let nextIndex;

                if (currentIndex === -1) {
                    nextIndex =
                        direction === 1 ? 0 : orderedLetters.length - 1;
                } else {
                    nextIndex =
                        (currentIndex + direction + orderedLetters.length) %
                        orderedLetters.length;
                }

                setSelectedCipherLetter(orderedLetters[nextIndex]);
                return;
            }

            // Physical letter input is for desktop.
            if (isMobile || !selectedCipherLetter) {
                return;
            }

            if (/^[a-z]$/i.test(event.key)) {
                event.preventDefault();
                handleGuess(selectedCipherLetter, event.key.toUpperCase());
            } else if (
                event.key === "Backspace" ||
                event.key === "Delete"
            ) {
                event.preventDefault();
                clearSelectedGuess();
            } else if (event.key === "Escape") {
                setSelectedCipherLetter(null);
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [
        screen,
        loading,
        result,
        showGiveUpConfirm,
        puzzle,
        cipherText,
        givenLetters,
        isMobile,
        selectedCipherLetter,
        handleGuess,
        clearSelectedGuess,
    ]);

    // ========================================
    // GAME TIMER
    // ========================================

    useEffect(() => {
        if (
            screen !== "game" ||
            loading ||
            result ||
            showGiveUpConfirm ||
            isTimerPaused ||
            !puzzle
        ) {
            return;
        }

        const timer = setInterval(() => {
            setSecondsElapsed((previous) => previous + 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [
        screen,
        loading,
        result,
        showGiveUpConfirm,
        isTimerPaused,
        puzzle,
    ]);

    // ========================================
    // RETURN TO MAIN MENU
    // ========================================

    const returnToMenu = () => {
        setScreen("menu");
        setGameMode("normal");
        setGivenLetters([]);

        setPuzzle(null);
        setCipherText("");
        setSolutionMap({});
        setGuesses({});
        setSelectedCipherLetter(null);
        setSecondsElapsed(0);
        setIsTimerPaused(false);

        setLoading(false);
        setError("");
        setResult(null);
        setShowGiveUpConfirm(false);
    };

    // ========================================
    // RENDER ENCRYPTED MESSAGE
    // ========================================

    const renderEncryptedMessage = () => {
        const words = cipherText.split(/\s+/).filter(Boolean);

        return words.map((word, wordIndex) => (
            <span
                className="cryptogram-message-word"
                key={wordIndex}
            >
                {Array.from(word).map((character, characterIndex) => {
                    if (!/[A-Z]/.test(character)) {
                        return (
                            <span
                                className="cryptogram-punctuation"
                                key={`${wordIndex}-${characterIndex}`}
                            >
                                {character}
                            </span>
                        );
                    }

                    const isSelected = selectedCipherLetter === character;
                    const hasGuess = Boolean(guesses[character]);
                    const isGiven = givenLetters.includes(character);

                    return (
                        <button
                            type="button"
                            key={`${wordIndex}-${characterIndex}`}
                            className={`cryptogram-letter-cell ${
                                isSelected ? "is-selected" : ""
                            } ${hasGuess ? "has-guess" : ""} ${
                                isGiven ? "is-given" : ""
                            }`}
                            onClick={() => {
                                if (!isGiven) {
                                    setSelectedCipherLetter(character);
                                }
                            }}
                            disabled={isGiven}
                            aria-pressed={isSelected}
                            aria-label={`Encrypted letter ${character}, ${
                                guesses[character] || "no guess"
                            } guessed${isGiven ? ", revealed clue" : ""}`}
                        >
                            <span className="cryptogram-cipher-letter">
                                {character}
                            </span>
                            <span className="cryptogram-player-guess">
                                {guesses[character] || "\u00A0"}
                            </span>
                        </button>
                    );
                })}
            </span>
        ));
    };

    // A hint is available while at least one unique letter is unsolved.
    const canUseHint =
        Boolean(puzzle) &&
        !loading &&
        !result &&
        !isTimerPaused &&
        getUniqueCipherLetters(cipherText).some(
            (letter) =>
                !givenLetters.includes(letter) &&
                guesses[letter] !== solutionMap[letter]
        );

    // ========================================
    // MAIN COMPONENT
    // ========================================

    return (
        <main className="cryptogram-page">
            {/* ========================================
                MAIN MENU
            ======================================== */}

            {screen === "menu" && (
                <section className="cryptogram-menu">
                    <div className="cryptogram-menu-content">
                        <div className="cryptogram-title-area">
                            <CryptogramWord />
                            <h1 className="cryptogram-title">Cryptogram</h1>
                        </div>

                        <div className="cryptogram-menu-buttons">
                            <button
                                type="button"
                                className="cryptogram-menu-button cryptogram-play-button"
                                onClick={() => setScreen("mode")}
                            >
                                Play Game
                            </button>

                            <button
                                type="button"
                                className="cryptogram-menu-button"
                                onClick={() => setScreen("instructions")}
                            >
                                How to Play
                            </button>
                        </div>
                    </div>
                </section>
            )}

            {/* ========================================
                MODE SELECTION
            ======================================== */}

            {screen === "mode" && (
                <section className="cryptogram-menu">
                    <div className="cryptogram-menu-content">
                        <h1 className="cryptogram-screen-title">
                            Choose Your Difficulty
                        </h1>

                        <div className="cryptogram-menu-buttons">
                            <button
                                type="button"
                                className="cryptogram-menu-button"
                                onClick={() => startNewGame("easy")}
                            >
                                Easy Mode
                            </button>

                            <button
                                type="button"
                                className="cryptogram-menu-button"
                                onClick={() => startNewGame("normal")}
                            >
                                Normal Mode
                            </button>

                            <button
                                type="button"
                                className="cryptogram-menu-button"
                                onClick={() => setScreen("menu")}
                            >
                                Back to Menu
                            </button>
                        </div>
                    </div>
                </section>
            )}

            {/* ========================================
                HOW TO PLAY
            ======================================== */}

            {screen === "instructions" && (
                <section className="cryptogram-menu">
                    <div className="cryptogram-instructions-content">
                        <h1 className="cryptogram-screen-title">
                            How to Play
                        </h1>

                        <div className="cryptogram-instructions">
                            <div className="cryptogram-instruction">
                                <span>1</span>
                                <p>
                                    Each letter in the message has been
                                    replaced by another letter.
                                </p>
                            </div>

                            <div className="cryptogram-instruction">
                                <span>2</span>
                                <p>
                                    Select a coded letter and enter the
                                    letter you think it represents.
                                </p>
                            </div>

                            <div className="cryptogram-instruction">
                                <span>3</span>
                                <p>
                                    Repeated coded letters always represent
                                    the same original letter.
                                </p>
                            </div>

                            <div className="cryptogram-instruction">
                                <span>4</span>
                                <p>
                                    Solve the entire message to complete the
                                    cryptogram. You can also give up to reveal
                                    the answer.
                                </p>
                            </div>
                        </div>

                        <div className="cryptogram-controls-note">
                            <p>
                                <strong>Computer:</strong> Select a coded
                                letter and type your guess.
                            </p>
                            <p>
                                <strong>Mobile:</strong> Select a coded
                                letter and use the on-screen keyboard.
                            </p>
                            <p>
                                <strong>Hint:</strong> Reveals one unsolved
                                letter throughout the message.
                            </p>
                            <p>
                                <strong>Pause:</strong> Stops the timer while
                                leaving the puzzle playable.
                            </p>
                        </div>

                        <div className="cryptogram-menu-buttons">
                            <button
                                type="button"
                                className="cryptogram-menu-button cryptogram-play-button"
                                onClick={returnToMenu}
                            >
                                Back to Menu
                            </button>
                        </div>
                    </div>
                </section>
            )}

            {/* ========================================
                GAME SCREEN
            ======================================== */}

            {screen === "game" && (
                <section className="cryptogram-menu">
                    <div className="cryptogram-play-screen">
                        {/* Game Header */}
                        <header className="cryptogram-game-header">
                            <div>
                                <p className="cryptogram-game-eyebrow">
                                    PUZZLE SANCTUARY
                                </p>
                                <h1>Cryptogram</h1>
                            </div>

                            <div className="cryptogram-timer-actions">
                                <div className="cryptogram-timer">
                                    <span>TIME</span>
                                    <strong>{formatTime(secondsElapsed)}</strong>
                                </div>

                                <button
                                    type="button"
                                    className="cryptogram-timer-toggle-button"
                                    onClick={() => {
                                        setIsTimerPaused((previous) => !previous);
                                    }}
                                    disabled={
                                        loading ||
                                        !puzzle ||
                                        Boolean(result) ||
                                        showGiveUpConfirm
                                    }
                                    aria-pressed={isTimerPaused}
                                >
                                    {isTimerPaused ? "Resume" : "Pause"}
                                </button>
                            </div>
                        </header>

                        {/* Loading */}
                        {loading && (
                            <div className="cryptogram-loading">
                                <div className="cryptogram-loading-spinner" />
                                <h2>Getting a new cryptogram...</h2>
                            </div>
                        )}

                        {/* Error */}
                        {!loading && error && (
                            <div className="cryptogram-error">
                                <h2>Couldn't Load Puzzle</h2>
                                <p>{error}</p>

                                <button
                                    type="button"
                                    className="cryptogram-game-button"
                                    onClick={() => startNewGame()}
                                >
                                    Try Again
                                </button>

                                <button
                                    type="button"
                                    className="cryptogram-text-button"
                                    onClick={returnToMenu}
                                >
                                    Main Menu
                                </button>
                            </div>
                        )}

                        {/* Actual Puzzle */}
                        {!loading && !error && puzzle && (
                            <>
                                <div className="cryptogram-game-instructions">
                                    Select an encrypted letter, then enter
                                    your guess.
                                </div>

                                <div className="cryptogram-message-panel">
                                    <div className="cryptogram-message-label">
                                        DECODE THE MESSAGE
                                    </div>

                                    <div className="cryptogram-message">
                                        {renderEncryptedMessage()}
                                    </div>

                                    {puzzle.author &&
                                        puzzle.author !== "Unknown" && (
                                            <p className="cryptogram-message-author">
                                                — {puzzle.author}
                                            </p>
                                        )}
                                </div>

                                {/* Selection and Controls */}
                                <div className="cryptogram-game-controls">
                                    <p>
                                        {selectedCipherLetter ? (
                                            <>
                                                Selected letter:{" "}
                                                <strong>
                                                    {selectedCipherLetter}
                                                </strong>
                                                {isMobile
                                                    ? " — choose your answer below."
                                                    : " — type your guess."}
                                            </>
                                        ) : (
                                            "Select any encrypted letter to begin."
                                        )}
                                    </p>

                                    <div className="cryptogram-game-action-buttons">
                                        <button
                                            type="button"
                                            className="cryptogram-hint-button"
                                            onClick={handleHint}
                                            disabled={!canUseHint}
                                        >
                                            Hint
                                        </button>

                                        <button
                                            type="button"
                                            className="cryptogram-give-up-button"
                                            onClick={() => {
                                                setShowGiveUpConfirm(true);
                                            }}
                                        >
                                            Give Up
                                        </button>
                                    </div>
                                </div>

                                {/* Mobile Keyboard */}
                                {isMobile && (
                                    <div className="cryptogram-mobile-keyboard">
                                        <div className="cryptogram-keyboard-title">
                                            LETTER KEYBOARD
                                        </div>

                                        {KEYBOARD_ROWS.map((row, rowIndex) => (
                                            <div
                                                className="cryptogram-keyboard-row"
                                                key={rowIndex}
                                            >
                                                {row.split("").map((letter) => (
                                                    <button
                                                        type="button"
                                                        key={letter}
                                                        className="cryptogram-keyboard-key"
                                                        onClick={() => {
                                                            if (selectedCipherLetter) {
                                                                handleGuess(
                                                                    selectedCipherLetter,
                                                                    letter
                                                                );
                                                            }
                                                        }}
                                                        disabled={!selectedCipherLetter}
                                                    >
                                                        {letter}
                                                    </button>
                                                ))}
                                            </div>
                                        ))}

                                        <div className="cryptogram-keyboard-actions">
                                            <button
                                                type="button"
                                                className="cryptogram-keyboard-action"
                                                onClick={clearSelectedGuess}
                                                disabled={
                                                    !selectedCipherLetter ||
                                                    !guesses[selectedCipherLetter] ||
                                                    givenLetters.includes(selectedCipherLetter)
                                                }
                                            >
                                                Clear Guess
                                            </button>

                                            <button
                                                type="button"
                                                className="cryptogram-keyboard-action"
                                                onClick={() => {
                                                    setSelectedCipherLetter(null);
                                                }}
                                            >
                                                Done
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {!isMobile && (
                                    <p className="cryptogram-desktop-hint">
                                        Use Backspace to erase a guess. Use the
                                        Left and Right Arrow keys to navigate.
                                    </p>
                                )}
                            </>
                        )}
                    </div>

                    {/* ========================================
                        GIVE UP CONFIRMATION
                    ======================================== */}

                    {showGiveUpConfirm && !result && (
                        <div className="cryptogram-modal-backdrop">
                            <div
                                className="cryptogram-modal-card"
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="cryptogram-give-up-title"
                            >
                                <h2 id="cryptogram-give-up-title">
                                    Give Up?
                                </h2>

                                <p>
                                    Are you sure you want to reveal the
                                    correct answer?
                                </p>

                                <div className="cryptogram-modal-buttons">
                                    <button
                                        type="button"
                                        className="cryptogram-game-button cryptogram-cancel-button"
                                        onClick={() => {
                                            setShowGiveUpConfirm(false);
                                        }}
                                    >
                                        Keep Playing
                                    </button>

                                    <button
                                        type="button"
                                        className="cryptogram-game-button cryptogram-reveal-button"
                                        onClick={() => {
                                            setShowGiveUpConfirm(false);
                                            setSelectedCipherLetter(null);
                                            setResult("gaveUp");
                                        }}
                                    >
                                        Reveal Answer
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ========================================
                        GAME RESULTS
                    ======================================== */}

                    {result && puzzle && (
                        <div className="cryptogram-modal-backdrop">
                            <div
                                className="cryptogram-modal-card cryptogram-result-card"
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="cryptogram-result-title"
                            >
                                <div className="cryptogram-result-icon">
                                    {result === "completed" ? "✓" : "?"}
                                </div>

                                <h2 id="cryptogram-result-title">
                                    {result === "completed"
                                        ? "Cryptogram Completed!"
                                        : "Answer Revealed"}
                                </h2>

                                <p>
                                    {result === "completed"
                                        ? `Great job! You decoded the message in ${formatTime(secondsElapsed)}.`
                                        : "Here's the correct answer to the cryptogram."}
                                </p>

                                <div className="cryptogram-correct-answer">
                                    <span>CORRECT ANSWER</span>
                                    <p>{puzzle.quote}</p>

                                    {puzzle.author &&
                                        puzzle.author !== "Unknown" && (
                                            <small>— {puzzle.author}</small>
                                        )}
                                </div>

                                <div className="cryptogram-modal-buttons">
                                    <button
                                        type="button"
                                        className="cryptogram-game-button cryptogram-play-again-button"
                                        onClick={() => startNewGame()}
                                    >
                                        Play Again
                                    </button>

                                    <button
                                        type="button"
                                        className="cryptogram-game-button cryptogram-menu-return-button"
                                        onClick={returnToMenu}
                                    >
                                        Main Menu
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </section>
            )}
        </main>
    );
}