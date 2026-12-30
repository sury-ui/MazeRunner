
const canvas = document.getElementById("mazeCanvas");
const ctx = canvas.getContext("2d");

const generateBtn = document.getElementById("generateBtn");
const resetBtn = document.getElementById("resetBtn");
const solveBtn = document.getElementById("solveBtn");

const speedSlider = document.getElementById("speedSlider");
const speedValue = document.getElementById("speedValue");
const showExploration = document.getElementById("showExploration");

let maze = [];
let exploredCells = [];
let shortestPath = [];

let rows = 0;
let cols = 0;

let requestVersion = 0;
let animating = false;

const cellSize = 28;

let start = { row: 1, col: 1 };
let end = { row: 19, col: 29 };

const wallMessages = [
    "Bro thinks he's a ghost.",
    "That is a wall. Remarkable discovery.",
    "Collision detected. Common sense unavailable.",
    "Unfortunately, you cannot phase through matter.",
    "The wall remains undefeated.",
    "Outstanding navigational skills."
];


// ==============================
// STATUS AND RESET
// ==============================

function setStatus(message) {
    document.getElementById("status").textContent = message;
}

function clearSolution() {

    requestVersion++;
    animating = false;

    exploredCells = [];
    shortestPath = [];

    document.getElementById("exploredCount")
        .textContent = "0";

    document.getElementById("pathLength")
        .textContent = "--";
}


// ==============================
// MAZE GENERATION
// ==============================

async function generateMaze() {

    generateBtn.disabled = true;
    solveBtn.disabled = true;
    resetBtn.disabled = true;

    clearSolution();

    if (maze.length > 0) {
        drawMaze();
    }

    setStatus("Generating a new inconvenience...");

    try {

        const response = await fetch("/api/maze", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Maze request failed.");
        }

        maze = await response.json();

        rows = maze.length;
        cols = maze[0].length;

        canvas.width = cols * cellSize;
        canvas.height = rows * cellSize;

        start = { row: 1, col: 1 };

        end = {
            row: rows - 2,
            col: cols - 2
        };

        document.getElementById("mazeSize")
            .textContent = rows + " × " + cols;

        drawMaze();

        setStatus("Maze generated. Good luck, civilian.");

    } catch (error) {

        setStatus(
            "Backend unavailable. Academic crisis detected."
        );

        console.error(error);

    } finally {

        generateBtn.disabled = false;
        resetBtn.disabled = false;
        solveBtn.disabled = maze.length === 0;
    }
}


// ==============================
// DRAWING THE MAZE
// ==============================

function drawMaze() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Fix the disconnected-square rendering bug.
    ctx.lineWidth = 1;
    ctx.shadowBlur = 0;
    ctx.lineCap = "butt";
    ctx.lineJoin = "miter";

    for (let row = 0; row < rows; row++) {

        for (let col = 0; col < cols; col++) {

            const x = col * cellSize;
            const y = row * cellSize;

            ctx.fillStyle = maze[row][col] === 1
                ? "#334155"
                : "#080d16";

            ctx.fillRect(x, y, cellSize, cellSize);

            ctx.strokeStyle = "#111827";

            ctx.strokeRect(x, y, cellSize, cellSize);
        }
    }

    // Display explored cells.

    for (const cell of exploredCells) {

        ctx.fillStyle = "#373e66";

        ctx.fillRect(
            cell.col * cellSize + 1,
            cell.row * cellSize + 1,
            cellSize - 2,
            cellSize - 2
        );
    }

    // Draw the growing snake.

    if (shortestPath.length > 0) {

        ctx.save();

        ctx.beginPath();

        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = cellSize * 0.45;

        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.shadowColor = "#34d399";
        ctx.shadowBlur = 8;

        shortestPath.forEach(function (cell, index) {

            const x =
                cell.col * cellSize + cellSize / 2;

            const y =
                cell.row * cellSize + cellSize / 2;

            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();

        // Glowing snake head.

        if (animating) {

            const head =
                shortestPath[shortestPath.length - 1];

            const headX =
                head.col * cellSize + cellSize / 2;

            const headY =
                head.row * cellSize + cellSize / 2;

            ctx.beginPath();

            ctx.fillStyle = "#a7f3d0";
            ctx.shadowBlur = 15;

            ctx.arc(
                headX,
                headY,
                cellSize * 0.3,
                0,
                Math.PI * 2
            );

            ctx.fill();
        }

        ctx.restore();
    }

    drawMarker(start, "#60a5fa", "S");
    drawMarker(end, "#f87171", "E");
}


function drawMarker(cell, colour, label) {

    const x = cell.col * cellSize;
    const y = cell.row * cellSize;

    ctx.fillStyle = colour;

    ctx.fillRect(
        x + 2,
        y + 2,
        cellSize - 4,
        cellSize - 4
    );

    ctx.fillStyle = "#080d16";
    ctx.font = "bold 15px Arial";

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillText(
        label,
        x + cellSize / 2,
        y + cellSize / 2
    );
}


// ==============================
// MARKER SELECTION
// ==============================

function getClickedCell(event) {

    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;

    return {
        row: Math.floor(y / cellSize),
        col: Math.floor(x / cellSize)
    };
}


function isValidCell(cell) {

    return cell.row >= 0
        && cell.row < rows
        && cell.col >= 0
        && cell.col < cols
        && maze[cell.row][cell.col] === 0;
}


function showWallMessage() {

    const randomIndex = Math.floor(
        Math.random() * wallMessages.length
    );

    setStatus(wallMessages[randomIndex]);
}


canvas.addEventListener("click", function (event) {

    if (generateBtn.disabled) {
        return;
    }

    const cell = getClickedCell(event);

    if (!isValidCell(cell)) {
        showWallMessage();
        return;
    }

    if (cell.row === end.row && cell.col === end.col) {

        setStatus("Start and destination must be different.");
        return;
    }

    clearSolution();

    start = cell;

    solveBtn.disabled = false;

    drawMaze();

    setStatus(
        "Starting point updated: (" +
        start.row + ", " + start.col + ")"
    );
});


canvas.addEventListener("contextmenu", function (event) {

    event.preventDefault();

    if (generateBtn.disabled) {
        return;
    }

    const cell = getClickedCell(event);

    if (!isValidCell(cell)) {
        showWallMessage();
        return;
    }

    if (cell.row === start.row && cell.col === start.col) {

        setStatus(
            "Generational efficiency. Pick another cell."
        );

        return;
    }

    clearSolution();

    end = cell;

    solveBtn.disabled = false;

    drawMaze();

    setStatus(
        "Destination updated: (" +
        end.row + ", " + end.col + ")"
    );
});


// ==============================
// ANIMATION SYSTEM
// ==============================

function sleep(milliseconds) {

    return new Promise(function (resolve) {

        setTimeout(resolve, milliseconds);
    });
}


function getSpeed() {

    return Number(speedSlider.value);
}


async function animateSolution(result, currentRequest) {

    animating = true;

    // Stage 1: Animate BFS exploration.

    if (showExploration.checked) {

        setStatus("Searching for the shortest route...");

        let index = 0;

        while (index < result.explored.length) {

            if (currentRequest !== requestVersion) {
                return;
            }

            const speed = getSpeed();

            const batchSize = Math.max(
                1,
                Math.floor(speed / 2)
            );

            for (
                let i = 0;
                i < batchSize
                    && index < result.explored.length;
                i++
            ) {

                exploredCells.push(
                    result.explored[index]
                );

                index++;
            }

            document.getElementById("exploredCount")
                .textContent = exploredCells.length;

            drawMaze();

            await sleep(
                Math.max(12, 100 - speed * 9)
            );
        }

    } else {

        document.getElementById("exploredCount")
            .textContent = result.explored.length;
    }

    if (currentRequest !== requestVersion) {
        return;
    }

    // Stop if Java could not find a route.

    if (!result.found) {

        animating = false;

        setStatus(
            "No route found. Academic comeback required."
        );

        drawMaze();

        return;
    }

    // Stage 2: Grow the snake.

    setStatus("Shortest route found. Deploying snake...");

    for (const cell of result.path) {

        if (currentRequest !== requestVersion) {
            return;
        }

        shortestPath.push(cell);

        document.getElementById("pathLength")
            .textContent = Math.max(
                0,
                shortestPath.length - 1
            );

        drawMaze();

        const speed = getSpeed();

        await sleep(
            Math.max(15, 180 - speed * 16)
        );
    }

    if (currentRequest !== requestVersion) {
        return;
    }

    animating = false;

    drawMaze();

    setStatus(
        "The maze has been humbled. " +
        "Route: " + result.pathLength +
        " moves | Time: " +
        result.executionTime.toFixed(3) + " ms"
    );
}


// ==============================
// JAVA BACKEND COMMUNICATION
// ==============================

async function solveMaze() {

    if (maze.length === 0 || generateBtn.disabled) {
        return;
    }

    clearSolution();

    drawMaze();

    const currentRequest = requestVersion;

    solveBtn.disabled = true;

    setStatus(
        "Deploying advanced navigational intelligence..."
    );

    try {

        const response = await fetch("/api/solve", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                maze: maze,
                start: start,
                end: end
            })
        });

        if (!response.ok) {
            throw new Error("Pathfinding failed.");
        }

        const result = await response.json();

        if (currentRequest !== requestVersion) {
            return;
        }

        await animateSolution(result, currentRequest);

    } catch (error) {

        if (currentRequest === requestVersion) {

            animating = false;

            setStatus(
                "Pathfinding system has suffered a skill issue."
            );
        }

        console.error(error);

    } finally {

        if (currentRequest === requestVersion) {

            animating = false;
            solveBtn.disabled = false;
        }
    }
}


// ==============================
// BUTTON CONTROLS
// ==============================

generateBtn.addEventListener("click", generateMaze);

solveBtn.addEventListener("click", solveMaze);

resetBtn.addEventListener("click", function () {

    if (maze.length === 0 || generateBtn.disabled) {
        return;
    }

    clearSolution();

    start = { row: 1, col: 1 };

    end = {
        row: rows - 2,
        col: cols - 2
    };

    solveBtn.disabled = false;

    drawMaze();

    setStatus("System reset. Mistakes forgiven.");
});


speedSlider.addEventListener("input", function () {

    speedValue.textContent = speedSlider.value + "×";
});


// Generate a maze when the page opens.

generateMaze();
