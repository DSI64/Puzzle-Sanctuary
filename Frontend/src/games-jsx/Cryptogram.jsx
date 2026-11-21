
import { useState } from "react";
import "../games-css/Cryptogram.css";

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

    const returnToMenu = () => {
        setScreen("menu");
    };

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

                            <h1 className="cryptogram-title">
                                Cryptogram
                            </h1>

                        </div>

                        <div className="cryptogram-menu-buttons">

                            <button
                                type="button"
                                className="cryptogram-menu-button cryptogram-play-button"
                                onClick={() => setScreen("game")}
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
                                    Repeated coded letters always
                                    represent the same original letter.
                                </p>
                            </div>

                            <div className="cryptogram-instruction">
                                <span>4</span>

                                <p>
                                    Solve the entire message to complete
                                    the cryptogram. You can also give up
                                    to reveal the answer.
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
                TEMPORARY GAME SCREEN
            ======================================== */}

            {screen === "game" && (
                <section className="cryptogram-menu">

                    <div className="cryptogram-menu-content">

                        <div className="cryptogram-title-area">

                            <CryptogramWord />

                            <h1 className="cryptogram-title">
                                Cryptogram
                            </h1>

                        </div>

                        <div className="cryptogram-placeholder">
                            <h2>Game Board Coming Next!</h2>
                        </div>

                        <div className="cryptogram-menu-buttons">

                            <button
                                type="button"
                                className="cryptogram-menu-button"
                                onClick={returnToMenu}
                            >
                                Back to Menu
                            </button>

                        </div>

                    </div>

                </section>
            )}

        </main>
    );
}
