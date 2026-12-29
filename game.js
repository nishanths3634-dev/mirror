const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");

if (!context) {
  throw new Error("This browser does not support the 2D canvas API.");
}

const movementKeys = new Set(["KeyW", "KeyA", "KeyS", "KeyD"]);
const pressedKeys = new Set();
const player = {
  x: 92,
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
const walls = [
  { x: 0, y: 0, width: canvas.width, height: 20 },
  { x: 0, y: canvas.height - 20, width: canvas.width, height: 20 },
  { x: 0, y: 0, width: 20, height: canvas.height },
  { x: canvas.width - 20, y: 0, width: 20, height: 265 },
  { x: canvas.width - 20, y: 375, width: 20, height: canvas.height - 375 },
  { x: 198, y: 90, width: 22, height: 190 },
  { x: 198, y: 360, width: 22, height: 210 },
  { x: 295, y: 112, width: 210, height: 22 },
  { x: 285, y: 510, width: 260, height: 22 },
  { x: 660, y: 145, width: 22, height: 170 },
  { x: 730, y: 365, width: 22, height: 170 },
];
const glassBarriers = [
  { x: 465, y: 95, width: 20, height: 205 },
  { x: 465, y: 340, width: 20, height: 205 },
];
const colliders = [...walls, ...glassBarriers];
let previousTime = null;
let hasExited = false;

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
  if (hasExited) {
    return;
  }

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

  for (let pass = 0; pass < 3; pass += 1) {
    for (const obstacle of colliders) {
      resolveCollision(obstacle);
    }
  }

  player.x = Math.max(player.radius, Math.min(canvas.width - player.radius, player.x));
  player.y = Math.max(player.radius, Math.min(canvas.height - player.radius, player.y));

  if (player.x >= canvas.width - player.radius - 5 && player.y >= 290 && player.y <= 350) {
    hasExited = true;
  }
}

function resolveCollision(obstacle) {
  const closestX = Math.max(obstacle.x, Math.min(player.x, obstacle.x + obstacle.width));
  const closestY = Math.max(obstacle.y, Math.min(player.y, obstacle.y + obstacle.height));
  const offsetX = player.x - closestX;
  const offsetY = player.y - closestY;
  const distanceSquared = offsetX * offsetX + offsetY * offsetY;
  const radiusSquared = player.radius * player.radius;

  if (distanceSquared >= radiusSquared) {
    return;
  }

  if (distanceSquared === 0) {
    const distances = [
      { distance: player.x - obstacle.x, x: -1, y: 0 },
      { distance: obstacle.x + obstacle.width - player.x, x: 1, y: 0 },
      { distance: player.y - obstacle.y, x: 0, y: -1 },
      { distance: obstacle.y + obstacle.height - player.y, x: 0, y: 1 },
    ];
    const nearestSide = distances.reduce((nearest, side) =>
      side.distance < nearest.distance ? side : nearest
    );

    player.x += nearestSide.x * (nearestSide.distance + player.radius);
    player.y += nearestSide.y * (nearestSide.distance + player.radius);
    stopVelocityInto(nearestSide.x, nearestSide.y);
    return;
  }

  const distance = Math.sqrt(distanceSquared);
  const normalX = offsetX / distance;
  const normalY = offsetY / distance;
  const penetration = player.radius - distance;
  player.x += normalX * penetration;
  player.y += normalY * penetration;
  stopVelocityInto(normalX, normalY);
}

function stopVelocityInto(normalX, normalY) {
  const velocityIntoObstacle = player.velocityX * normalX + player.velocityY * normalY;
  if (velocityIntoObstacle < 0) {
    player.velocityX -= velocityIntoObstacle * normalX;
    player.velocityY -= velocityIntoObstacle * normalY;
  }
}

function drawFloor() {
  const tileSize = 48;
  for (let y = 0; y < canvas.height; y += tileSize) {
    for (let x = 0; x < canvas.width; x += tileSize) {
      context.fillStyle = (x / tileSize + y / tileSize) % 2 === 0 ? "#171a23" : "#191d27";
      context.fillRect(x, y, tileSize, tileSize);
    }
  }
}

function drawWall(wall) {
  context.fillStyle = "#414754";
  context.fillRect(wall.x, wall.y, wall.width, wall.height);
  context.strokeStyle = "#707988";
  context.lineWidth = 2;
  context.strokeRect(wall.x + 1, wall.y + 1, wall.width - 2, wall.height - 2);
  context.strokeStyle = "rgba(255, 255, 255, 0.16)";
  context.beginPath();
  context.moveTo(wall.x + 3, wall.y + 3);
  context.lineTo(wall.x + wall.width - 3, wall.y + 3);
  context.stroke();
}

function drawGlassBarrier(barrier) {
  context.fillStyle = "rgba(88, 213, 231, 0.18)";
  context.fillRect(barrier.x, barrier.y, barrier.width, barrier.height);
  context.strokeStyle = "#73dce8";
  context.lineWidth = 2;
  context.strokeRect(barrier.x + 1, barrier.y + 1, barrier.width - 2, barrier.height - 2);
  context.strokeStyle = "rgba(220, 255, 255, 0.55)";
  context.beginPath();
  context.moveTo(barrier.x + 4, barrier.y + 8);
  context.lineTo(barrier.x + barrier.width - 4, barrier.y + barrier.height - 8);
  context.stroke();
}

function drawExit() {
  context.fillStyle = hasExited ? "rgba(89, 228, 167, 0.35)" : "rgba(89, 228, 167, 0.12)";
  context.fillRect(canvas.width - 20, 265, 20, 110);
  context.strokeStyle = "#59e4a7";
  context.lineWidth = 3;
  context.strokeRect(canvas.width - 24, 263, 24, 114);
  context.fillStyle = "#a8ffda";
  context.font = "bold 14px system-ui, sans-serif";
  context.fillText("EXIT", canvas.width - 75, canvas.height / 2 + 5);
}

function render() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  drawFloor();

  for (const wall of walls) {
    drawWall(wall);
  }
  for (const barrier of glassBarriers) {
    drawGlassBarrier(barrier);
  }
  drawExit();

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

  if (hasExited) {
    context.fillStyle = "rgba(12, 17, 24, 0.78)";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#a8ffda";
    context.font = "bold 36px system-ui, sans-serif";
    context.textAlign = "center";
    context.fillText("EXIT REACHED", canvas.width / 2, canvas.height / 2);
    context.textAlign = "start";
  }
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
