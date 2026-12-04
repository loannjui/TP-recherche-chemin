import AutomatonWithPathFinding from "./AutomatonWithPathFinding.js";
import Circle from "./Circle.js";
import Destination from "./Destination.js";
import PathFollower from "./PathFollower.js";
import Tweens from "./Tween.js";

// Creates the terrain, the circle and the destination, and links them together.
export default class Game {
  constructor({ width, height, tileSize = 25, speed = 0.3 }) {
    this.automaton = new AutomatonWithPathFinding({ width, height, tileSize });
    const startCell = this.generateTerrain();

    this.circle = new Circle({
      pos: this.automaton.cellToPosition(startCell),
      cell: startCell,
      radius: tileSize * 0.4,
    });
    this.tweens = new Tweens();
    this.follower = new PathFollower({
      circle: this.circle,
      grid: this.automaton,
      tweens: this.tweens,
      speed,
    });
    this.destination = new Destination();
  }

  // Generate caves until one has a free cell, and return that cell
  generateTerrain() {
    let cell = null;
    while (!cell) {
      this.automaton.randomise(0.55);
      this.automaton.generate();
      cell = this.automaton.getRandomFreeCell();
    }
    return cell;
  }

  // Choose the cell at canvas position (x, y) as destination and start moving
  selectDestination(x, y) {
    if (this.follower.isMoving()) return; // ignore new destinations while moving

    const cell = this.automaton.positionToCell({ x, y });
    if (!this.automaton.isFree(cell.row, cell.col)) return; // outside or wall

    this.automaton.flowFieldTo(cell.row, cell.col);

    const { row, col } = this.circle.cell;
    const alreadyThere = row === cell.row && col === cell.col;
    // false on the circle's cell: already there, or no path to the destination
    const hasPath = this.automaton.flowMap[row][col] !== false;

    this.destination.set(cell, !alreadyThere && !hasPath);
    if (hasPath) this.follower.moveToNextCell();
  }

  // Only the tweens move things
  update(dt) {
    this.tweens.update(dt);
  }

  // Draw order: cave, arrows, destination, circle
  draw(ctx) {
    this.automaton.draw(ctx);
    if (!this.destination.unreachable) this.automaton.drawFlowMap(ctx);
    this.destination.draw(ctx, this.automaton);
    this.circle.draw(ctx);
  }
}
