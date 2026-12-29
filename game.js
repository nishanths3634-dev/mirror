const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");

if (!context) {
  throw new Error("This browser does not support the 2D canvas API.");
}

let previousTime = 0;

function update(deltaTime) {
  // Update game state here. deltaTime is measured in seconds.
}

function render() {
  context.clearRect(0, 0, canvas.width, canvas.height);
}

function gameLoop(timestamp) {
  const deltaTime = previousTime === 0 ? 0 : (timestamp - previousTime) / 1000;
  previousTime = timestamp;

  update(deltaTime);
  render();
  window.requestAnimationFrame(gameLoop);
}

window.requestAnimationFrame(gameLoop);
