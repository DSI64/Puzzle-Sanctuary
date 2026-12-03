import { useState } from "react";
import "../games-css/Kakuro.css";

const DIFFICULTIES = [
  { value: "easy", title: "Easy" },
  { value: "medium", title: "Medium" },
  { value: "hard", title: "Hard" },
  { value: "expert", title: "Expert" },
];

// ========================================
// KAKURO TITLE GRAPHIC
// ========================================

function KakuroLogo() {
  // This small 3x3 example is a valid Kakuro arrangement:
  // Across: 2 + 7 + 4 = 13; 8 + 1 + 5 = 14; 6 + 3 + 9 = 18.
  // Down:   2 + 8 + 6 = 16; 7 + 1 + 3 = 11; 4 + 5 + 9 = 18.
  // Every run uses distinct digits, as required by Kakuro rules.
  const clueCells = [
    { row: 0, col: 1, down: "16" },
    { row: 0, col: 2, down: "11" },
    { row: 0, col: 3, down: "18" },
    { row: 1, col: 0, across: "13" },
    { row: 2, col: 0, across: "14" },
    { row: 3, col: 0, across: "18" },
  ];

  const numberCells = [
    { row: 1, col: 1, value: "2" },
    { row: 1, col: 2, value: "7" },
    { row: 1, col: 3, value: "4" },
    { row: 2, col: 1, value: "8" },
    { row: 2, col: 2, value: "1" },
    { row: 2, col: 3, value: "5" },
    { row: 3, col: 1, value: "6" },
    { row: 3, col: 2, value: "3" },
    { row: 3, col: 3, value: "9" },
  ];

  const cellSize = 27;
  const offset = 6;
  const cellPosition = (row, col) => ({
    x: offset + col * cellSize,
    y: offset + row * cellSize,
  });

  return (
    <div
      className="kakuro-menu-logo"
      role="img"
      aria-label="Kakuro example grid with correct Across and Down sums"
    >
      <svg
        viewBox="0 0 120 120"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {Array.from({ length: 4 }, (_, row) =>
          Array.from({ length: 4 }, (_, col) => {
            const { x, y } = cellPosition(row, col);
            return (
              <rect
                key={`cell-${row}-${col}`}
                x={x}
                y={y}
                width={cellSize}
                height={cellSize}
                fill="#ffffff"
                stroke="#354f52"
                strokeWidth="1.5"
              />
            );
          })
        )}

        {/* Solid black starter cell; it does not contain a sum clue. */}
        {(() => {
          const { x, y } = cellPosition(0, 0);
          return (
            <rect
              x={x}
              y={y}
              width={cellSize}
              height={cellSize}
              fill="#354f52"
              stroke="#354f52"
              strokeWidth="1.5"
            />
          );
        })()}

        {clueCells.map((cell) => {
          const { x, y } = cellPosition(cell.row, cell.col);
          return (
            <g key={`clue-${cell.row}-${cell.col}`}>
              <rect
                x={x}
                y={y}
                width={cellSize}
                height={cellSize}
                fill="#354f52"
                stroke="#354f52"
                strokeWidth="1.5"
              />
              <path
                d={`M ${x} ${y} L ${x + cellSize} ${y + cellSize}`}
                stroke="#f7f4e9"
                strokeWidth="1.2"
              />
              {cell.down && (
                <text
                  x={x + cellSize - 4}
                  y={y + 9}
                  textAnchor="end"
                  fontSize="7"
                  fontWeight="700"
                  fill="#f7f4e9"
                >
                  {cell.down}
                </text>
              )}
              {cell.across && (
                <text
                  x={x + 4}
                  y={y + cellSize - 4}
                  textAnchor="start"
                  fontSize="7"
                  fontWeight="700"
                  fill="#f7f4e9"
                >
                  {cell.across}
                </text>
              )}
            </g>
          );
        })}

        {numberCells.map((cell) => {
          const { x, y } = cellPosition(cell.row, cell.col);
          return (
            <text
              key={`number-${cell.row}-${cell.col}`}
              x={x + cellSize / 2}
              y={y + cellSize / 2 + 5}
              textAnchor="middle"
              fontSize="15"
              fontWeight="800"
              fill="#01796f"
            >
              {cell.value}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

// ========================================
// MAIN KAKURO COMPONENT
// ========================================

export default function Kakuro() {
  const [screen, setScreen] = useState("menu");
  const [selectedDifficulty, setSelectedDifficulty] = useState("medium");

  const returnToMenu = () => setScreen("menu");

  return (
    <main className="kakuro-page">
      {/* ========================================
          MAIN MENU
      ======================================== */}
      {screen === "menu" && (
        <section className="kakuro-panel kakuro-main-menu">
          <div className="kakuro-menu-content">
            <div className="kakuro-title-area">
              <div className="kakuro-home-heading">
                <KakuroLogo />
                <div className="kakuro-home-title">
                  <p className="page-label">PUZZLE SANCTUARY</p>
                  <h1 className="kakuro-title">Cross Sums</h1>
                  <span className="kakuro-home-subtitle">KAKURO</span>
                </div>
              </div>
            </div>

            <div className="kakuro-menu-buttons">
              <button
                type="button"
                className="kakuro-menu-button kakuro-play-button"
                onClick={() => setScreen("difficulty")}
              >
                Play Game
              </button>

              <button
                type="button"
                className="kakuro-menu-button"
                onClick={() => setScreen("instructions")}
              >
                How to Play
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ========================================
          DIFFICULTY SELECTION
      ======================================== */}
      {screen === "difficulty" && (
        <section className="kakuro-panel">
          <div className="kakuro-menu-content">
            <h1 className="kakuro-screen-title">Choose Your Difficulty</h1>

            <div className="kakuro-menu-buttons">
              {DIFFICULTIES.map((difficulty) => (
                <button
                  key={difficulty.value}
                  type="button"
                  className="kakuro-menu-button"
                  onClick={() => {
                    setSelectedDifficulty(difficulty.value);
                    setScreen("gamePreview");
                  }}
                >
                  {difficulty.title}
                </button>
              ))}

              <button
                type="button"
                className="kakuro-menu-button"
                onClick={returnToMenu}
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
        <section className="kakuro-panel">
          <div className="kakuro-instructions-content">
            <h1 className="kakuro-screen-title">How to Play</h1>

            <div className="kakuro-instructions">
              <article className="kakuro-instruction">
                <span>1</span>
                <p>
                  Fill each white cell with a number from 1 to 9. Every white
                  cell belongs to one Across run and one Down run.
                </p>
              </article>

              <article className="kakuro-instruction">
                <span>2</span>
                <p>
                  The numbers in the dark diagonal cells show the required
                  totals. Across clues apply to cells on the right, while Down
                  clues apply to cells below.
                </p>
              </article>

              <article className="kakuro-instruction">
                <span>3</span>
                <p>
                  Do not repeat a number within the same Across or Down run.
                  Use the crossing clues to work out which numbers fit.
                </p>
              </article>
            </div>

            <div className="kakuro-controls-note">
              <p>
                <strong>Goal:</strong> Fill every white cell while satisfying
                all Across and Down sums.
              </p>
              <p>
                <strong>Remember:</strong> Each run must use different digits
                from 1 to 9.
              </p>
            </div>

            <div className="kakuro-menu-buttons">
              <button
                type="button"
                className="kakuro-menu-button kakuro-play-button"
                onClick={returnToMenu}
              >
                Back to Menu
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ========================================
          TEMPORARY DESTINATION UNTIL THE PUZZLE
          BOARD IS IMPLEMENTED
      ======================================== */}
      {screen === "gamePreview" && (
        <section className="kakuro-panel">
          <div className="kakuro-menu-content">
            <h1 className="kakuro-screen-title">
              {selectedDifficulty[0].toUpperCase() +
                selectedDifficulty.slice(1)}{" "}
              Mode
            </h1>

            <div className="kakuro-coming-soon">
              <div className="kakuro-coming-icon" aria-hidden="true">
                ▦
              </div>
              <h2>Ready to Play</h2>
              <p>
                Your {selectedDifficulty} Cross Sums puzzle will appear here
                once the game board and number-entry controls are implemented.
              </p>
            </div>

            <div className="kakuro-menu-buttons">
              <button
                type="button"
                className="kakuro-menu-button kakuro-play-button"
                onClick={() => setScreen("difficulty")}
              >
                Back to Difficulty
              </button>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
