import Vector2 from "./Vector2D.js";

const TAU = Math.PI * 2;

export default class Circle {
  constructor({
    pos = new Vector2(),
    radius = 100,
    color = "hsl(129, 77%, 48%)",
    cell = { row: 0, col: 0 },
  } = {}) {
    this.pos = pos;
    this.cell = cell; // current cell { row, col } in the grid
    this.radius = radius;
    this.color = color;
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.fillStyle = this.color;
    ctx.arc(this.pos.x, this.pos.y, this.radius, 0, TAU);
    ctx.fill();
    ctx.closePath();
  }
}
