import Game from "./classes/Game.js";

const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");

ctx.canvas.width = ctx.canvas.clientWidth;
ctx.canvas.height = ctx.canvas.clientHeight;

const game = new Game({
  width: canvas.width,
  height: canvas.height,
  tileSize: 40,
  gap: 2,
  speed: 0.3, // pixels per millisecond
});

// Touch or click: choose a destination
canvas.addEventListener("pointerdown", (e) => {
  game.selectDestination(e.offsetX, e.offsetY);
});

// Button: generate a new terrain
document.querySelector("#generate").addEventListener("click", () => {
  game.regenerate();
});

/* Main Loop (tick, render and loop management) */
function tickUpdate(dt) {
  game.update(dt);
}

function tickRender() {
  ctx.canvas.width = ctx.canvas.clientWidth;
  ctx.canvas.height = ctx.canvas.clientHeight;
  game.draw(ctx);
}

MainLoop.setUpdate(tickUpdate).setDraw(tickRender).start();

document.addEventListener("visibilitychange", () => {
  document.hidden ? MainLoop.stop() : MainLoop.start();
});
