const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");

if (!context) {
  throw new Error("This browser does not support the 2D canvas API.");
}

const movementKeys = new Set(["KeyW", "KeyA", "KeyS", "KeyD"]);
const pressedKeys = new Set();
const player = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  velocityX: 0,
  velocityY: 0,
  radius: 18,
  speed: 280,
};
const mouse = {
  x: player.x + 120,
  y: player.y,
};
let previousTime = null;

window.addEventListener("keydown", (event) => {
  if (movementKeys.has(event.code)) {
    pressedKeys.add(event.code);
    event.preventDefault();
  }
});

window.addEventListener("keyup", (event) => {
  pressedKeys.delete(event.code);
});

window.addEventListener("blur", () => {
  pressedKeys.clear();
});

canvas.addEventListener("pointermove", (event) => {
  const bounds = canvas.getBoundingClientRect();
  if (bounds.width === 0 || bounds.height === 0) {
    return;
  }

  mouse.x = ((event.clientX - bounds.left) / bounds.width) * canvas.width;
  mouse.y = ((event.clientY - bounds.top) / bounds.height) * canvas.height;
});

function update(deltaTime) {
  let directionX = Number(pressedKeys.has("KeyD")) - Number(pressedKeys.has("KeyA"));
  let directionY = Number(pressedKeys.has("KeyS")) - Number(pressedKeys.has("KeyW"));
  const directionLength = Math.hypot(directionX, directionY);

  if (directionLength > 0) {
    directionX /= directionLength;
    directionY /= directionLength;
  }

  const targetVelocityX = directionX * player.speed;
  const targetVelocityY = directionY * player.speed;
  const response = 1 - Math.exp(-(directionLength > 0 ? 12 : 9) * deltaTime);
  player.velocityX += (targetVelocityX - player.velocityX) * response;
  player.velocityY += (targetVelocityY - player.velocityY) * response;
  player.x += player.velocityX * deltaTime;
  player.y += player.velocityY * deltaTime;

  const maxX = canvas.width - player.radius;
  const maxY = canvas.height - player.radius;

  if (player.x < player.radius) {
    player.x = player.radius;
    player.velocityX = Math.max(0, player.velocityX);
  } else if (player.x > maxX) {
    player.x = maxX;
    player.velocityX = Math.min(0, player.velocityX);
  }

  if (player.y < player.radius) {
    player.y = player.radius;
    player.velocityY = Math.max(0, player.velocityY);
  } else if (player.y > maxY) {
    player.y = maxY;
    player.velocityY = Math.min(0, player.velocityY);
  }
}

function render() {
  context.clearRect(0, 0, canvas.width, canvas.height);

  const aimAngle = Math.atan2(mouse.y - player.y, mouse.x - player.x);

  context.save();
  context.translate(player.x, player.y);
  context.rotate(aimAngle);
  context.fillStyle = "#f4c95d";
  context.fillRect(4, -5, 32, 10);
  context.restore();

  context.beginPath();
  context.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  context.fillStyle = "#63d6c5";
  context.fill();
  context.beginPath();
  context.arc(player.x, player.y, 7, 0, Math.PI * 2);
  context.fillStyle = "#e9fffb";
  context.fill();

  context.beginPath();
  context.arc(mouse.x, mouse.y, 9, 0, Math.PI * 2);
  context.strokeStyle = "#f4c95d";
  context.lineWidth = 2;
  context.stroke();
  context.beginPath();
  context.moveTo(mouse.x - 13, mouse.y);
  context.lineTo(mouse.x + 13, mouse.y);
  context.moveTo(mouse.x, mouse.y - 13);
  context.lineTo(mouse.x, mouse.y + 13);
  context.stroke();

  context.fillStyle = "#a7a7b7";
  context.font = "14px system-ui, sans-serif";
  context.fillText("WASD to move  ·  Mouse to aim", 20, canvas.height - 20);
}

function gameLoop(timestamp) {
  const deltaTime = previousTime === null
    ? 0
    : Math.max(0, Math.min((timestamp - previousTime) / 1000, 0.05));
  previousTime = timestamp;

  update(deltaTime);
  render();
  window.requestAnimationFrame(gameLoop);
}

window.requestAnimationFrame(gameLoop);
