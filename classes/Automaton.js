import { moduloEuclidian } from "../lib/math.js";

export default class Automaton {
  constructor({
    width = window.innerWidth,
    height = window.innerHeight,
    tileSize = window.innerWidth / 500,
    colorAlive = "hsl(344, 77%, 48%)",
    colorDead = "hsl(344, 42%, 19%)",
    gap = 2,

    birth = new Set([6, 7, 8]),
    survival = new Set([3, 4, 5, 6, 7, 8]),
  } = {}) {
    this.width = width;
    this.height = height;
    this.tileSize = tileSize;
    this.colorAlive = colorAlive;
    this.colorDead = colorDead;
    this.gap = gap;

    // the last column/row may go past the edge, so the whole canvas is covered
    this.cols = Math.ceil(width / tileSize);
    this.rows = Math.ceil(height / tileSize);
    // the overflow is split between both sides, so the grid is centred on the canvas
    this.originX = Math.round((width - this.cols * tileSize) / 2);
    this.originY = Math.round((height - this.rows * tileSize) / 2);
    this.cells = Array.from({ length: this.rows }, () =>
      Array(this.cols).fill(false),
    );

    this.birth = birth;
    this.survival = survival;
  }

  // alive (true) = floor, dead (false) = wall
  isBorder(x, y) {
    return x === 0 || y === 0 || x === this.cols - 1 || y === this.rows - 1;
  }

  // prob = proportion of alive cells (floor). Borders are always walls.
  randomise(prob) {
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        this.cells[y][x] = !this.isBorder(x, y) && Math.random() < prob;
      }
    }
  }

  // Create a cave 
  generate(iterations = 8) {
    /* Rule B678/S345678: a wall becomes floor with 6, 7 or 8 floor
    neighbours, floor survives with at least 3 floor neighbours */
    this.birth = new Set([6, 7, 8]);
    this.survival = new Set([3, 4, 5, 6, 7, 8]);
    for (let i = 0; i < iterations; i++) this.update();
  }

  draw(ctx) {
    // half the gap on each side, so the square stays centred in its cell
    const offset = this.gap / 2;
    const size = this.tileSize - this.gap;
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        ctx.fillStyle = this.cells[y][x] ? this.colorAlive : this.colorDead;
        ctx.fillRect(
          this.originX + x * this.tileSize + offset,
          this.originY + y * this.tileSize + offset,
          size,
          size,
        );
      }
    }
  }

  countNeighbours(x, y) {
    let count = 0;
    for (let dy = -1; dy < 2; dy++) {
      for (let dx = -1; dx < 2; dx++) {
        if (dx === 0 && dy === 0) continue;
        const ny = moduloEuclidian(y + dy, this.rows);
        const nx = moduloEuclidian(x + dx, this.cols);
        if (this.cells[ny][nx]) count++;
      }
    }
    return count;
  }

  // One generation. Borders stay walls.
  update() {
    const next = this.cells.map((row, y) =>
      row.map((alive, x) => {
        if (this.isBorder(x, y)) return false;
        const nNeigbours = this.countNeighbours(x, y);
        return alive
          ? this.survival.has(nNeigbours)
          : this.birth.has(nNeigbours);
      }),
    );
    this.cells = next;
  }
}
