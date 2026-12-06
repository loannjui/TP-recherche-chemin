import Automaton from "./Automaton.js";
import Vector2 from "./Vector2D.js";

export default class AutomatonWithPathFinding extends Automaton {
  constructor(options = {}) {
    super(options);
    this.initFlowMap();
  }

  // Free = inside the grid and not a wall
  isFree(row, col) {
    return (
      row >= 0 &&
      col >= 0 &&
      row < this.rows &&
      col < this.cols &&
      this.cells[row][col]
    );
  }

  // Cell -> center of the cell in pixels
  cellToPosition({ row, col }) {
    return new Vector2({
      x: this.originX + col * this.tileSize + this.tileSize / 2,
      y: this.originY + row * this.tileSize + this.tileSize / 2,
    });
  }

  // Pixels -> cell under that point
  positionToCell({ x, y }) {
    return {
      row: Math.floor((y - this.originY) / this.tileSize),
      col: Math.floor((x - this.originX) / this.tileSize),
    };
  }

  // Random free cell, or null if there is none
  getRandomFreeCell() {
    const freeCells = [];
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        if (this.cells[row][col]) freeCells.push({ row, col });
      }
    }
    if (freeCells.length === 0) return null;
    return freeCells[Math.floor(Math.random() * freeCells.length)];
  }

  /* The 8 free cells around. A diagonal needs both sides free
   so the circle doesn't cut through a wall corner.*/
  getWalkableNeighbors({ row, col }) {
    const neighbors = [];
    for (let dRow = -1; dRow <= 1; dRow++) {
      for (let dCol = -1; dCol <= 1; dCol++) {
        if (dRow === 0 && dCol === 0) continue;
        if (!this.isFree(row + dRow, col + dCol)) continue;

        const isDiagonal = dRow !== 0 && dCol !== 0;
        if (
          isDiagonal &&
          (!this.isFree(row + dRow, col) || !this.isFree(row, col + dCol))
        ) {
          continue;
        }

        neighbors.push({ row: row + dRow, col: col + dCol });
      }
    }
    return neighbors;
  }

  // Empty the flow map. false = no next cell (wall, unreachable or destination)
  initFlowMap() {
    this.flowMap = [];
    for (let row = 0; row < this.rows; row++) {
      this.flowMap[row] = [];
      for (let col = 0; col < this.cols; col++) {
        this.flowMap[row][col] = false;
      }
    }
  }

  // Each reachable cell stores the next cell to go to.
  flowFieldTo(row, col) {
    this.initFlowMap();
    // cells to explore, in order
    const frontier = [{ row, col }];
    // Mark the destination as visited
    this.flowMap[row][col] = { row, col };

    while (frontier.length > 0) {
      const cell = frontier.shift();

      this.getWalkableNeighbors(cell).forEach((next) => {
        // Not visited yet
        if (this.flowMap[next.row][next.col] === false) {
          frontier.push(next);
          // From "next", go to "cell"
          this.flowMap[next.row][next.col] = cell;
        }
      });
    }
    // The destination has no next cell
    this.flowMap[row][col] = false;
  }

  // Draw an arrow in each cell, towards its next cell
  drawFlowMap(ctx) {
    const s = this.tileSize / 2;
    ctx.strokeStyle = "hsl(344, 42%, 19%)";
    ctx.fillStyle = "hsl(344, 42%, 19%)";

    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        const next = this.flowMap[row][col];
        if (!next) continue;

        ctx.save();
        /* Move to the cell center and turn towards the next cell,
         then draw an arrow pointing right */
        const center = this.cellToPosition({ row, col });
        ctx.translate(center.x, center.y);
        ctx.rotate(Math.atan2(next.row - row, next.col - col));

        ctx.beginPath();
        ctx.moveTo(-s * 0.7, 0);
        ctx.lineTo(0, 0);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(s * 0.7, 0);
        ctx.lineTo(0, -s * 0.4);
        ctx.lineTo(0, s * 0.4);
        ctx.fill();

        ctx.restore();
      }
    }
  }
}
