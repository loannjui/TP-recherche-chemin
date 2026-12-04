import Automaton from "./Automaton.js";
import Vector2 from "./Vector2D.js";

export default class AutomatonWithPathFinding extends Automaton {
  constructor(options = {}) {
    super(options);
    this.initFlowMap();
  }

  // A cell is free if it is inside the grid and alive (floor).
  // No wrapping: outside the grid is never free.
  isFree(row, col) {
    return (
      row >= 0 &&
      col >= 0 &&
      row < this.rows &&
      col < this.cols &&
      this.cells[row][col]
    );
  }

  // Cell { row, col } -> position of its center on the canvas
  cellToPosition({ row, col }) {
    return new Vector2({
      x: col * this.tileSize + this.tileSize / 2,
      y: row * this.tileSize + this.tileSize / 2,
    });
  }

  // Position on the canvas -> cell { row, col } containing it
  positionToCell({ x, y }) {
    return {
      row: Math.floor(y / this.tileSize),
      col: Math.floor(x / this.tileSize),
    };
  }

  // Random free cell, or null if the grid has no free cell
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

  // Moore neighbourhood: the 8 cells around, diagonals included.
  // A diagonal is only allowed if the two cells bordering the move are free,
  // so the circle never cuts the corner of a wall.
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

  // false = no next cell (not visited yet, wall, unreachable or destination)
  initFlowMap() {
    this.flowMap = [];
    for (let row = 0; row < this.rows; row++) {
      this.flowMap[row] = [];
      for (let col = 0; col < this.cols; col++) {
        this.flowMap[row][col] = false;
      }
    }
  }

  // Breadth-first search starting from the destination (must be a free cell).
  // Explores the cave layer by layer and stores, for each reachable cell,
  // the next cell to go to in order to get closer to the destination.
  flowFieldTo(row, col) {
    this.initFlowMap();
    // Queue of cells to explore (first in, first out)
    const frontier = [];
    frontier.push({ row, col });
    // The destination points to itself so it counts as visited
    this.flowMap[row][col] = { row, col };

    while (frontier.length > 0) {
      const cell = frontier.shift();

      this.getWalkableNeighbors(cell).forEach((next) => {
        // Visit each cell only once
        if (this.flowMap[next.row][next.col] === false) {
          frontier.push(next);
          // From "next", go to "cell" to get closer to the destination
          this.flowMap[next.row][next.col] = cell;
        }
      });
    }
    // The destination has no next cell
    this.flowMap[row][col] = false;
  }

  // Draw an arrow in each cell, pointing to its next cell.
  drawFlowMap(ctx) {
    const s = this.tileSize / 2;
    ctx.strokeStyle = "hsl(344, 42%, 19%)";
    ctx.fillStyle = "hsl(344, 42%, 19%)";

    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        const next = this.flowMap[row][col];
        if (!next) continue; // false: no next cell

        ctx.save();
        // The arrow is always drawn pointing right, around (0, 0).
        // Move to the cell center and turn towards the next cell
        ctx.translate(col * this.tileSize + s, row * this.tileSize + s);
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
