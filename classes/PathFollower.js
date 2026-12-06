/* Moves a circle cell by cell by following the flow map of a grid.
 One tween per cell, and only one active at a time.*/
export default class PathFollower {
  constructor({ circle, grid, tweens, speed = 0.3 }) {
    this.circle = circle;
    this.grid = grid; // AutomatonWithPathFinding with an up-to-date flowMap
    this.tweens = tweens;
    this.speed = speed; // pixels per millisecond
    this.moveTween = null;
  }

  isMoving() {
    return this.moveTween !== null;
  }

  /* Read the next cell in flowMap and animate the circle to its center.
  When the segment is done, start the next one, until flowMap gives false.*/
  moveToNextCell() {
    const next = this.grid.flowMap[this.circle.cell.row][this.circle.cell.col];
    if (!next) {
      this.moveTween = null; // arrived
      return;
    }
    // fixed during the whole tween
    const start = this.circle.pos.clone();
    const end = this.grid.cellToPosition(next);
    // diagonals take longer
    const duration = start.distanceTo(end) / this.speed;

    this.moveTween = this.tweens.create({
      from: 0,
      to: 1,
      dur: duration,
      ease: "linear",
      animate: (progress) => {
        // clone() so start stays the same during the whole tween
        this.circle.pos = start.clone().lerp(end, progress);
      },
      onComplete: () => {
        this.circle.cell = next;
        this.moveToNextCell();
      },
    });
  }
}
