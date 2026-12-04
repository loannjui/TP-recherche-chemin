// Cell chosen by the user, and whether the circle can reach it.
export default class Destination {
  constructor({ color = "hsl(344, 42%, 19%)" } = {}) {
    this.color = color;
    this.cell = null; // { row, col }, null until the first choice
    this.unreachable = false;
  }

  set(cell, unreachable) {
    this.cell = cell;
    this.unreachable = unreachable;
  }

  // Ring around the cell, with a cross if it can't be reached
  draw(ctx, grid) {
    if (!this.cell) return;
    const pos = grid.cellToPosition(this.cell);
    const r = grid.tileSize * 0.45;

    ctx.strokeStyle = this.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
    if (this.unreachable) {
      const c = r * 0.6;
      ctx.moveTo(pos.x - c, pos.y - c);
      ctx.lineTo(pos.x + c, pos.y + c);
      ctx.moveTo(pos.x + c, pos.y - c);
      ctx.lineTo(pos.x - c, pos.y + c);
    }
    ctx.stroke();
  }
}
