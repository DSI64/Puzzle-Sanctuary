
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

function ColorSortLogo() {
    return (
        <div className="colorSort-logo" aria-label="Color Sort">
            {/* COLOR and SORT lettering */}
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

            {/* Long horizontal ball conveyor */}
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
    const [notice, setNotice] = useState("");

    const handleMenuClick = (option) => {
        setNotice(`${option} will be added later.`);
    };

    return (
        <div className="colorSort-page">
            <main className="colorSort-menu">
                <div className="colorSort-menu-content">
                    <ColorSortLogo />

                    <div className="colorSort-menu-buttons">
                        <button
                            className="colorSort-menu-button colorSort-play-button"
                            onClick={() => handleMenuClick("Play")}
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
        </div>
    );
}
