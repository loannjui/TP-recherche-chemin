import Vector2 from "./Vector2.js";

const TAU = Math.PI * 2;

function randomColor() {
  const hue = Math.floor(Math.random() * 359) + 1;
  const sat = Math.floor(Math.random() * 50) + 51;
  const light = Math.floor(Math.random() * 50) + 51;
  return `hsl(${hue}, ${sat}%, ${light}%)`;
}

export default class Circle {
  constructor({
    pos = new Vector2(),
    radius = 100,
    color = randomColor(),
    velocity = new Vector2(),
  } = {}) {
    this.pos = pos;
    this.radius = radius;
    this.color = color;
    this.shadowBlur = 40;
    this.shadowColor = this.color;
    this.velocity = velocity;
  }

  update(deltaTime, ctx, direction) {
    let dt = deltaTime / 1000;

    this.pos.x += direction.x * Math.abs(this.velocity.x) * dt;
    this.pos.y += direction.y * Math.abs(this.velocity.y) * dt;
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.fillStyle = this.color;
    ctx.shadowBlur = this.shadowBlur;
    ctx.shadowColor = this.shadowColor;
    ctx.arc(this.pos.x, this.pos.y, this.radius, 0, TAU);
    ctx.fill();
    ctx.closePath();
  }
}
