// Puzzle Page of the website; Lists the available games on the website
import "../pages-css/Puzzles.css"
import PuzzleCard from "../components/PuzzleCard";
import puzzlePlaceholder from "../assets/placeholder.png";
import slidingPuzzle from "../assets/slidingPuzzle.png";
import mazeIcon from "../assets/maze-icon.png";
import sudokuIcon from "../assets/sudoku-icon.png";
import game2048 from "../assets/2048icon.svg";
import solitaire from "../assets/solitaire.png";
import colorSort from "../assets/colorSort.png";
import Cryptogram from "../assets/Cryptogram.png";

function Puzzles() {
  const puzzles = [ //Gives the name, desciption, and the type of puzzle game it is
    {
      name: "Sliding Puzzle",
      description: "Rearrange and slide the puzzle pieces to reveal a picture!",
      type: "Combination Puzzle",
      image: slidingPuzzle,
      path: "/puzzles/SlidingPuzzle",
    },
    {
      name: "Maze",
      description: "Find your way through the maze.",
      type: "Tour Puzzle",
      image: mazeIcon,
      path: "/puzzles/maze",
    },
    {
      name: "Sudoku",
      description: "Fill the grid with numbers without repeating them in any row, column, or box.",
      type: "Number Puzzle",
      image: sudokuIcon,
      path: "/puzzles/sudoku",
    },
    {
      name: "2048",
      description: "Slide numbers across the board and work your way up to 2048!",
      type: "Number Puzzle",
      image: game2048,
      path: "/puzzles/2048",
    },
    {
      name: "Solitaire",
      description: "Sort a standard 52-card deck into four piles from Ace to King.",
      type: "Logic Puzzle",
      image: solitaire,
      path: "/puzzles/solitaire",
    },
    {
      name: "Color Sort",
      description: "Sort the colors balls and to move to the next level!",
      type: "Logic Puzzle",
      image: colorSort,
      path: "/puzzles/ColorSort",
    },
    {
      name: "Cryptogram",
      description: "Decode the message by figuring out what each letter stands for.",
      type: "Logic Puzzle",
      image: Cryptogram,
      path: "/puzzles/Cryptogram",
    },
    {
      name: "Cross Sums",
      description: "Use number clues to complete every row and column.",
      type: "Numbers Puzzle",
      image: puzzlePlaceholder,
      path: "/puzzles/Kakuro",
    },
    {
      name: "",
      description: "",
      type: "",
      image: puzzlePlaceholder,
    },
    {
      name: "",
      description: "",
      type: "",
      image: puzzlePlaceholder,
    },
    {
      name: "",
      description: "",
      type: "",
      image: puzzlePlaceholder,
    },
    {
      name: "",
      description: "",
      type: "",
      image: puzzlePlaceholder,
    },
    {
      name: "",
      description: "",
      type: "",
      image: puzzlePlaceholder,
    },
    {
      name: "",
      description: "",
      type: "",
      image: puzzlePlaceholder,
    },
    {
      name: "",
      description: "",
      type: "",
      image: puzzlePlaceholder,
    }
  ]

  return (
    <main className="puzzles-page">
      <section className="puzzles-header">
        <p className="page-label">PUZZLE SANCTUARY </p>
        <h1>Puzzle Hub</h1>
        <p>Browse all of the available puzzle games.</p>
      </section>

      <section className="puzzles-list">
        <div className="puzzle-grid">
          {puzzles.map((puzzle) => (
            <PuzzleCard //Here, React creates card for each puzzle on website
              key={puzzle.name}
              name={puzzle.name}
              description={puzzle.description}
              type={puzzle.type}
              image={puzzle.image}
              path={puzzle.path}
            />
          ))}
        </div>
      </section>
    </main>
  );
}

export default Puzzles;