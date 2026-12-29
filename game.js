const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");

if (!context) {
  throw new Error("This browser does not support the 2D canvas API.");
}

const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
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
let lastPointerClientX = null;
let lastPointerClientY = null;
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
  { x: 465, y: 95, width: 20, height: 180 },
  { x: 465, y: 365, width: 20, height: 180 },
];
const mirrors = [
  { x1: 335, y1: 230, x2: 375, y2: 270, rotationSpeed: 0.38 },
  { x1: 560, y1: 430, x2: 600, y2: 390, rotationSpeed: -0.27 },
  { x1: 658, y1: 185, x2: 658, y2: 275, wallMounted: true },
];
const enemies = [
  {
    type: "wraith",
    label: "WRAITH",
    x: 355,
    y: 400,
    anchorX: 355,
    anchorY: 400,
    radius: 18,
    phase: 0,
  },
  {
    type: "stalker",
    label: "STALKER",
    x: 580,
    y: 230,
    anchorX: 580,
    anchorY: 230,
    patrolAxis: "x",
    patrolMin: 535,
    patrolMax: 625,
    patrolDirection: 1,
    alertRange: 200,
    speed: 82,
    velocityX: 0,
    velocityY: 0,
    radius: 17,
    lastSeenX: 580,
    lastSeenY: 230,
    searchTime: 0,
    memoryDuration: 3.8,
  },
  {
    type: "stalker",
    label: "STALKER",
    x: 590,
    y: 335,
    anchorX: 590,
    anchorY: 335,
    patrolAxis: "x",
    patrolMin: 550,
    patrolMax: 625,
    patrolDirection: -1,
    alertRange: 260,
    speed: 92,
    velocityX: 0,
    velocityY: 0,
    radius: 17,
    lastSeenX: 590,
    lastSeenY: 335,
    searchTime: 0,
    memoryDuration: 4,
  },
  {
    type: "hunter",
    label: "HUNTER",
    x: 820,
    y: 470,
    anchorX: 820,
    anchorY: 470,
    patrolAxis: "y",
    patrolMin: 420,
    patrolMax: 575,
    patrolDirection: 1,
    alertRange: 540,
    speed: 135,
    velocityX: 0,
    velocityY: 0,
    radius: 19,
  },
  {
    type: "wraith",
    label: "WRAITH",
    x: 300,
    y: 305,
    anchorX: 300,
    anchorY: 305,
    radius: 18,
    phase: 1.4,
  },
  {
    type: "wraith",
    label: "WRAITH",
    x: 790,
    y: 300,
    anchorX: 790,
    anchorY: 300,
    radius: 18,
    phase: 2.2,
  },
  {
    type: "stalker",
    label: "STALKER",
    x: 90,
    y: 490,
    anchorX: 90,
    anchorY: 490,
    patrolAxis: "y",
    patrolMin: 425,
    patrolMax: 555,
    patrolDirection: -1,
    alertRange: 230,
    speed: 96,
    velocityX: 0,
    velocityY: 0,
    radius: 17,
    lastSeenX: 90,
    lastSeenY: 490,
    searchTime: 0,
    memoryDuration: 4.5,
  },
  {
    type: "stalker",
    label: "STALKER",
    x: 820,
    y: 90,
    anchorX: 820,
    anchorY: 90,
    patrolAxis: "x",
    patrolMin: 760,
    patrolMax: 885,
    patrolDirection: -1,
    alertRange: 300,
    speed: 100,
    velocityX: 0,
    velocityY: 0,
    radius: 17,
    lastSeenX: 820,
    lastSeenY: 90,
    searchTime: 0,
    memoryDuration: 4.8,
  },
  {
    type: "hunter",
    label: "HUNTER",
    x: 560,
    y: 100,
    anchorX: 560,
    anchorY: 100,
    patrolAxis: "x",
    patrolMin: 520,
    patrolMax: 625,
    patrolDirection: 1,
    alertRange: 580,
    speed: 148,
    velocityX: 0,
    velocityY: 0,
    radius: 19,
  },
];
const initialEnemyStates = enemies.map((enemy) => ({ ...enemy }));
const tutorialMirrors = [mirrors[0]];
const tutorialEnemies = [
  {
    type: "wraith",
    label: "WRAITH",
    x: 355,
    y: 400,
    radius: 18,
  },
  {
    type: "stalker",
    label: "STALKER",
    x: 355,
    y: 470,
    radius: 17,
  },
];
const banishedEnemies = new Set();
const pressureSwitches = [
  { x: 120, y: 205, radius: 22, label: "A", activated: false },
  { x: 560, y: 455, radius: 22, label: "B", activated: false },
  { x: 835, y: 210, radius: 22, label: "C", activated: false },
];
const mirrorChargeShards = [
  { x: 120, y: 320, radius: 12, collected: false },
  { x: 370, y: 320, radius: 12, collected: false },
  { x: 560, y: 455, radius: 12, collected: false },
  { x: 530, y: 335, radius: 12, collected: false },
  { x: 75, y: 100, radius: 12, collected: false },
  { x: 330, y: 180, radius: 12, collected: false },
  { x: 420, y: 450, radius: 12, collected: false },
  { x: 600, y: 120, radius: 12, collected: false },
  { x: 700, y: 100, radius: 12, collected: false },
  { x: 880, y: 300, radius: 12, collected: false },
  { x: 820, y: 570, radius: 12, collected: false },
  { x: 250, y: 430, radius: 12, collected: false },
];
const timeBonuses = [
  { x: 300, y: 420, radius: 14, seconds: 15, collected: false },
  { x: 620, y: 340, radius: 14, seconds: 15, collected: false },
];
const falseReflections = [
  { x1: 355, y1: 250, x2: 425, y2: 320, phase: 0 },
  { x1: 580, y1: 410, x2: 645, y2: 345, phase: Math.PI },
];
const decoys = [
  { x: 405, y: 335, radius: 15, label: "DECOY" },
  { x: 700, y: 340, radius: 15, label: "DECOY" },
];
const lever = { x: 835, y: 320, activated: false };
const exitDoor = { x: canvas.width - 32, y: 265, width: 12, height: 110 };
const colliders = [...walls, ...glassBarriers];
const rayObstacles = [
  ...walls.map((rectangle) => ({ rectangle, type: "wall" })),
  ...glassBarriers.map((rectangle) => ({ rectangle, type: "glass" })),
];
const MAX_RAY_REFLECTIONS = 8;
const MAX_RAY_DISTANCE = Math.hypot(canvas.width, canvas.height) * 2;
const RAY_EPSILON = 0.01;
const RAY_PARALLEL_EPSILON = 1e-9;
const MAX_MIRROR_CHARGE = 10;
const MIRROR_BOUNCE_TIME_BONUS = 5;
const DECOY_TIME_PENALTY = 6;
const SWITCH_SYNC_WINDOW = 30;
const SWITCH_COMPLETION_TIME_BONUS = 10;
const ENEMY_CONTACT_TIME_DRAIN = 5;
const MAX_GAME_TIME = 210;
let previousTime = null;
let hasExited = false;
let exitUnlocked = false;
let hasTimedOut = false;
let tutorialActive = true;
let tutorialStarted = false;
let handheldMirrorRaised = false;
let mirrorCharge = 0;
let remainingTime = 150;
let elapsedTime = 0;
let score = 0;
let switchSyncTime = null;
let switchPuzzleRewarded = false;
let playerThreatened = false;
let screenShakeClock = 0;
let screenShakeDuration = 0;
let screenShakeIntensity = 0;
let audioContext = null;
let masterAudioGain = null;
let mirrorHumGain = null;
let mirrorHumActive = false;
let audioMuted = false;
let audioUnavailable = !AudioContextConstructor;
let nextHeartbeatTime = 0;

const glowingParticles = Array.from({ length: 36 }, (_, index) => ({
  x: (index * 173.3 + 41) % canvas.width,
  y: (index * 97.7 + 23) % canvas.height,
  radius: 0.8 + index % 3 * 0.45,
  speed: 8 + index % 5 * 2,
  phase: index * 1.71,
}));

function triggerScreenShake(intensity, duration) {
  screenShakeIntensity = Math.max(screenShakeIntensity, intensity);
  screenShakeDuration = Math.max(screenShakeDuration, duration);
}

function updateScreenShake(deltaTime) {
  screenShakeClock += deltaTime;
  if (screenShakeDuration <= 0) {
    screenShakeIntensity = 0;
    return;
  }

  screenShakeDuration = Math.max(0, screenShakeDuration - deltaTime);
  screenShakeIntensity *= Math.exp(-12 * deltaTime);
  if (screenShakeDuration === 0) {
    screenShakeIntensity = 0;
  }
}

function getScreenShakeOffset() {
  const phase = screenShakeClock * 52;
  return {
    x: Math.sin(phase) * screenShakeIntensity,
    y: Math.cos(phase * 1.37) * screenShakeIntensity * 0.75,
  };
}

function activateGameAudio() {
  if (audioUnavailable || !AudioContextConstructor) {
    audioUnavailable = true;
    return false;
  }

  if (audioContext === null) {
    try {
      audioContext = new AudioContextConstructor();
    } catch (error) {
      audioUnavailable = true;
      console.error("Unable to initialize game audio.", error);
      return false;
    }

    masterAudioGain = audioContext.createGain();
    masterAudioGain.gain.value = audioMuted ? 0 : 0.28;
    masterAudioGain.connect(audioContext.destination);

    const ambienceFilter = audioContext.createBiquadFilter();
    ambienceFilter.type = "lowpass";
    ambienceFilter.frequency.value = 150;
    const ambienceGain = audioContext.createGain();
    ambienceGain.gain.value = 0.16;
    ambienceFilter.connect(ambienceGain);
    ambienceGain.connect(masterAudioGain);

    const drone = audioContext.createOscillator();
    drone.type = "sine";
    drone.frequency.value = 43;
    drone.connect(ambienceFilter);
    drone.start();

    const undertone = audioContext.createOscillator();
    undertone.type = "triangle";
    undertone.frequency.value = 46.3;
    undertone.connect(ambienceFilter);
    undertone.start();

    const droneLfo = audioContext.createOscillator();
    const lfoDepth = audioContext.createGain();
    droneLfo.frequency.value = 0.12;
    lfoDepth.gain.value = 1.4;
    droneLfo.connect(lfoDepth);
    lfoDepth.connect(drone.frequency);
    droneLfo.start();

    const humFilter = audioContext.createBiquadFilter();
    humFilter.type = "lowpass";
    humFilter.frequency.value = 520;
    mirrorHumGain = audioContext.createGain();
    mirrorHumGain.gain.value = 0.0001;
    humFilter.connect(mirrorHumGain);
    mirrorHumGain.connect(masterAudioGain);

    const mirrorHum = audioContext.createOscillator();
    mirrorHum.type = "triangle";
    mirrorHum.frequency.value = 148;
    mirrorHum.connect(humFilter);
    mirrorHum.start();

    const mirrorOvertone = audioContext.createOscillator();
    mirrorOvertone.type = "sine";
    mirrorOvertone.frequency.value = 221;
    mirrorOvertone.connect(humFilter);
    mirrorOvertone.start();
  }

  if (audioContext.state === "suspended") {
    const resumePromise = audioContext.resume();
    if (resumePromise && typeof resumePromise.catch === "function") {
      resumePromise.catch((error) => {
        audioUnavailable = true;
        console.error("Unable to resume game audio.", error);
      });
    }
  }

  syncMirrorHum();
  return true;
}

function syncMirrorHum() {
  if (!audioContext || !mirrorHumGain || audioUnavailable) {
    return;
  }

  const shouldHum = handheldMirrorRaised &&
    !tutorialActive &&
    !audioMuted &&
    !hasExited &&
    !hasTimedOut;
  if (shouldHum === mirrorHumActive) {
    return;
  }

  mirrorHumActive = shouldHum;
  const now = audioContext.currentTime;
  mirrorHumGain.gain.cancelScheduledValues(now);
  mirrorHumGain.gain.setTargetAtTime(shouldHum ? 0.045 : 0.0001, now, 0.12);
}

function playGameTone(startFrequency, endFrequency, duration, waveform, volume, delay = 0) {
  if (!audioContext || audioMuted || audioUnavailable || audioContext.state === "closed") {
    return;
  }

  const startTime = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(startFrequency, startTime);
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, startTime + duration);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(gain);
  gain.connect(masterAudioGain);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.02);
}

function playGameSound(sound) {
  switch (sound) {
    case "mirror":
      playGameTone(250, 74, 0.28, "triangle", 0.055);
      break;
    case "banish":
      playGameTone(480, 92, 0.3, "sine", 0.09);
      playGameTone(760, 190, 0.22, "triangle", 0.045, 0.035);
      break;
    case "decoy":
      playGameTone(165, 470, 0.24, "sawtooth", 0.055);
      break;
    case "shard":
      playGameTone(680, 1120, 0.16, "sine", 0.05);
      break;
    case "time":
      playGameTone(420, 860, 0.24, "triangle", 0.06);
      break;
    case "switch":
      playGameTone(260, 510, 0.14, "square", 0.035);
      break;
    case "switch-complete":
      playGameTone(420, 760, 0.24, "triangle", 0.055);
      playGameTone(620, 980, 0.28, "sine", 0.045, 0.1);
      break;
    case "switch-reset":
      playGameTone(230, 58, 0.3, "sawtooth", 0.06);
      break;
    case "lever":
      playGameTone(190, 480, 0.2, "square", 0.04);
      break;
    case "impact":
      playGameTone(78, 36, 0.18, "sine", 0.12);
      break;
    case "exit":
      playGameTone(360, 72, 0.42, "sine", 0.1);
      break;
    case "restart":
      playGameTone(110, 220, 0.24, "triangle", 0.045);
      break;
    default:
      break;
  }
}

function updateGameAudio() {
  if (!audioContext) {
    return;
  }

  syncMirrorHum();
  if (audioUnavailable || audioMuted || tutorialActive || hasExited || hasTimedOut) {
    return;
  }

  const now = audioContext.currentTime;
  if (!playerThreatened && remainingTime > 20) {
    nextHeartbeatTime = now + 0.2;
    return;
  }

  if (now >= nextHeartbeatTime) {
    const interval = playerThreatened ? 0.52 : 0.82;
    const volume = playerThreatened ? 0.12 : 0.075;
    playGameTone(58, 37, 0.14, "sine", volume);
    playGameTone(47, 31, 0.17, "sine", volume * 0.8, 0.18);
    nextHeartbeatTime = now + interval;
  }
}

function toggleGameAudio() {
  if (!activateGameAudio()) {
    return;
  }

  audioMuted = !audioMuted;
  const now = audioContext.currentTime;
  masterAudioGain.gain.cancelScheduledValues(now);
  masterAudioGain.gain.setTargetAtTime(audioMuted ? 0 : 0.28, now, 0.035);
  syncMirrorHum();
}

window.addEventListener("keydown", (event) => {
  if (event.code === "KeyV") {
    event.preventDefault();
    if (!event.repeat) {
      toggleGameAudio();
    }
    return;
  }

  if (!event.repeat) {
    activateGameAudio();
  }

  if (event.code === "KeyR") {
    event.preventDefault();
    if (!event.repeat) {
      restartChallenge();
    }
    return;
  }

  if (event.code === "Enter" && tutorialActive && !tutorialStarted) {
    event.preventDefault();
    startTutorial();
    return;
  }

  if (event.code === "Space") {
    event.preventDefault();
    if (!event.repeat) {
      banishReflectedEnemies();
    }
    return;
  }

  if (event.code === "KeyE") {
    event.preventDefault();
    if (!event.repeat) {
      pullLever();
    }
    return;
  }

  if (event.code === "KeyM") {
    event.preventDefault();
    if (!event.repeat && !tutorialActive) {
      handheldMirrorRaised = !handheldMirrorRaised;
      syncMirrorHum();
      playGameSound("mirror");
    }
    return;
  }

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

function updateMouseFromPointer(event) {
  const bounds = canvas.getBoundingClientRect();
  const borderLeft = canvas.clientLeft || 0;
  const borderTop = canvas.clientTop || 0;
  const contentWidth = canvas.clientWidth || bounds.width - borderLeft * 2;
  const contentHeight = canvas.clientHeight || bounds.height - borderTop * 2;
  if (contentWidth <= 0 || contentHeight <= 0) {
    return false;
  }

  lastPointerClientX = event.clientX;
  lastPointerClientY = event.clientY;
  mouse.x = Math.max(
    0,
    Math.min(canvas.width, (event.clientX - bounds.left - borderLeft) / contentWidth * canvas.width),
  );
  mouse.y = Math.max(
    0,
    Math.min(canvas.height, (event.clientY - bounds.top - borderTop) / contentHeight * canvas.height),
  );
  return true;
}

canvas.addEventListener("pointermove", updateMouseFromPointer);
window.addEventListener("resize", () => {
  if (lastPointerClientX !== null && lastPointerClientY !== null) {
    updateMouseFromPointer({
      clientX: lastPointerClientX,
      clientY: lastPointerClientY,
    });
  }
});

canvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) {
    return;
  }

  activateGameAudio();
  if (hasExited || hasTimedOut) {
    restartChallenge();
    return;
  }

  if (tutorialActive && !tutorialStarted) {
    startTutorial();
    return;
  }

  if (updateMouseFromPointer(event)) {
    banishReflectedEnemies();
  }
});

function getActiveEnemies() {
  return tutorialActive ? tutorialEnemies : enemies;
}

function getActiveDecoys() {
  return tutorialActive ? [] : decoys;
}

function getActiveMirrors() {
  if (tutorialActive) {
    return tutorialMirrors;
  }

  const activeMirrors = mirrors.map((mirror) => {
    if (!mirror.rotationSpeed) {
      return mirror;
    }

    const centerX = (mirror.x1 + mirror.x2) / 2;
    const centerY = (mirror.y1 + mirror.y2) / 2;
    const halfLength = Math.hypot(mirror.x2 - mirror.x1, mirror.y2 - mirror.y1) / 2;
    const angle = Math.atan2(mirror.y2 - mirror.y1, mirror.x2 - mirror.x1) +
      elapsedTime * mirror.rotationSpeed;
    const offsetX = Math.cos(angle) * halfLength;
    const offsetY = Math.sin(angle) * halfLength;

    return {
      ...mirror,
      x1: centerX - offsetX,
      y1: centerY - offsetY,
      x2: centerX + offsetX,
      y2: centerY + offsetY,
    };
  });

  return handheldMirrorRaised
    ? [...activeMirrors, getHandheldMirror()]
    : activeMirrors;
}

function getHandheldMirror() {
  const aimX = mouse.x - player.x;
  const aimY = mouse.y - player.y;
  const aimLength = Math.hypot(aimX, aimY);
  const directionX = aimLength > 0 ? aimX / aimLength : 1;
  const directionY = aimLength > 0 ? aimY / aimLength : 0;
  const aimAngle = Math.atan2(directionY, directionX);
  const centerX = player.x + directionX * 32;
  const centerY = player.y + directionY * 32;
  const mirrorAngle = aimAngle + Math.PI / 4;
  const halfLength = 18;
  const offsetX = Math.cos(mirrorAngle) * halfLength;
  const offsetY = Math.sin(mirrorAngle) * halfLength;

  return {
    x1: centerX - offsetX,
    y1: centerY - offsetY,
    x2: centerX + offsetX,
    y2: centerY + offsetY,
    handheld: true,
  };
}

function startTutorial() {
  tutorialStarted = true;
  player.x = 300;
  player.y = 250;
  player.velocityX = 0;
  player.velocityY = 0;
  mouse.x = 500;
  mouse.y = 250;
  mirrorCharge = tutorialEnemies.length;
  banishedEnemies.clear();
}

function completeTutorial() {
  tutorialActive = false;
  tutorialStarted = false;
  player.x = 92;
  player.y = canvas.height / 2;
  player.velocityX = 0;
  player.velocityY = 0;
  mouse.x = player.x + 120;
  mouse.y = player.y;
  handheldMirrorRaised = false;
  mirrorCharge = 0;
  remainingTime = 150;
  elapsedTime = 0;
  score = 0;
  banishedEnemies.clear();
}

function restartChallenge() {
  hasExited = false;
  exitUnlocked = false;
  hasTimedOut = false;
  tutorialActive = false;
  tutorialStarted = false;
  handheldMirrorRaised = false;
  mirrorCharge = 0;
  remainingTime = 150;
  elapsedTime = 0;
  score = 0;
  switchSyncTime = null;
  switchPuzzleRewarded = false;
  playerThreatened = false;
  screenShakeClock = 0;
  screenShakeDuration = 0;
  screenShakeIntensity = 0;
  nextHeartbeatTime = 0;
  previousTime = null;
  pressedKeys.clear();

  player.x = 92;
  player.y = canvas.height / 2;
  player.velocityX = 0;
  player.velocityY = 0;
  mouse.x = player.x + 120;
  mouse.y = player.y;

  enemies.forEach((enemy, index) => Object.assign(enemy, initialEnemyStates[index]));
  for (const pressureSwitch of pressureSwitches) {
    pressureSwitch.activated = false;
  }
  for (const shard of mirrorChargeShards) {
    shard.collected = false;
  }
  for (const bonus of timeBonuses) {
    bonus.collected = false;
  }
  lever.activated = false;
  banishedEnemies.clear();
  syncMirrorHum();
  playGameSound("restart");
}

function update(deltaTime) {
  updateScreenShake(deltaTime);
  updateGameAudio();
  if (hasExited || hasTimedOut || (tutorialActive && !tutorialStarted)) {
    return;
  }

  if (!tutorialActive) {
    remainingTime = Math.max(0, remainingTime - deltaTime);
    elapsedTime += deltaTime;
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
      resolveCollision(player, obstacle);
    }
    if (!exitUnlocked) {
      resolveCollision(player, exitDoor);
    }
  }

  const canCrossExit = exitUnlocked &&
    player.y >= exitDoor.y + player.radius &&
    player.y <= exitDoor.y + exitDoor.height - player.radius;
  const maxX = canCrossExit
    ? canvas.width - player.radius
    : canvas.width - walls[3].width - player.radius;
  player.x = Math.max(walls[2].width + player.radius, Math.min(maxX, player.x));
  player.y = Math.max(
    walls[0].height + player.radius,
    Math.min(canvas.height - walls[1].height - player.radius, player.y),
  );

  if (tutorialActive) {
    return;
  }

  updatePressureSwitches(deltaTime);
  collectPickups();
  updateEnemies(deltaTime);
  if (remainingTime <= 0) {
    hasTimedOut = true;
    pressedKeys.clear();
    return;
  }

  exitUnlocked = lever.activated &&
    pressureSwitches.every((pressureSwitch) => pressureSwitch.activated) &&
    enemies.every((enemy) => banishedEnemies.has(enemy));
  if (exitUnlocked && player.x >= canvas.width - player.radius - 5 && player.y >= 290 && player.y <= 350) {
    hasExited = true;
    score += 500;
    triggerScreenShake(9, 0.36);
    playGameSound("exit");
  }
}

function updatePressureSwitches(deltaTime) {
  for (const pressureSwitch of pressureSwitches) {
    const distance = Math.hypot(player.x - pressureSwitch.x, player.y - pressureSwitch.y);
    if (!pressureSwitch.activated && distance <= player.radius + pressureSwitch.radius) {
      pressureSwitch.activated = true;
      playGameSound("switch");
    }
  }

  const activatedCount = pressureSwitches.filter((pressureSwitch) => pressureSwitch.activated).length;
  if (activatedCount === pressureSwitches.length) {
    switchSyncTime = null;
    if (!switchPuzzleRewarded) {
      remainingTime = Math.min(MAX_GAME_TIME, remainingTime + SWITCH_COMPLETION_TIME_BONUS);
      switchPuzzleRewarded = true;
      triggerScreenShake(2, 0.18);
      playGameSound("switch-complete");
    }
    return;
  }

  if (activatedCount === 0) {
    switchSyncTime = null;
    return;
  }

  if (switchSyncTime === null) {
    switchSyncTime = SWITCH_SYNC_WINDOW;
    return;
  }

  switchSyncTime = Math.max(0, switchSyncTime - deltaTime);
  if (switchSyncTime === 0) {
    for (const pressureSwitch of pressureSwitches) {
      pressureSwitch.activated = false;
    }
    switchSyncTime = null;
    triggerScreenShake(4, 0.24);
    playGameSound("switch-reset");
  }
}

function updateEnemies(deltaTime) {
  const wasThreatened = playerThreatened;
  playerThreatened = false;
  if (tutorialActive) {
    return;
  }

  for (const enemy of enemies) {
    if (banishedEnemies.has(enemy)) {
      continue;
    }

    if (enemy.type === "wraith") {
      enemy.x = enemy.anchorX + Math.sin(elapsedTime * 0.68 + enemy.phase) * 38;
      enemy.y = enemy.anchorY + Math.cos(elapsedTime * 0.9 + enemy.phase) * 24;
      continue;
    }

    const distance = Math.hypot(player.x - enemy.x, player.y - enemy.y);
    const nearestObstacle = distance > 0
      ? findNearestObstacleHit(
        enemy.x,
        enemy.y,
        (player.x - enemy.x) / distance,
        (player.y - enemy.y) / distance,
      )
      : null;
    const canSeePlayer = nearestObstacle === null || nearestObstacle.distance >= distance;

    if (enemy.type === "stalker") {
      if (distance <= enemy.alertRange && canSeePlayer) {
        enemy.lastSeenX = player.x;
        enemy.lastSeenY = player.y;
        enemy.searchTime = enemy.memoryDuration;
      }

      if (enemy.searchTime > 0) {
        enemy.searchTime = Math.max(0, enemy.searchTime - deltaTime);
        const targetX = enemy.lastSeenX - enemy.x;
        const targetY = enemy.lastSeenY - enemy.y;
        if (Math.hypot(targetX, targetY) > enemy.radius) {
          moveEnemy(enemy, targetX, targetY, enemy.speed, deltaTime);
          continue;
        }
      }

      patrolEnemy(enemy, deltaTime);
      continue;
    }

    if (distance <= enemy.alertRange && canSeePlayer) {
      moveEnemy(enemy, player.x - enemy.x, player.y - enemy.y, enemy.speed, deltaTime);
    } else {
      patrolEnemy(enemy, deltaTime);
    }
  }

  playerThreatened = enemies.some((enemy) =>
    !banishedEnemies.has(enemy) &&
    Math.hypot(player.x - enemy.x, player.y - enemy.y) <= player.radius + enemy.radius
  );
  if (playerThreatened) {
    remainingTime = Math.max(0, remainingTime - ENEMY_CONTACT_TIME_DRAIN * deltaTime);
    triggerScreenShake(2, 0.12);
    if (!wasThreatened) {
      playGameSound("impact");
    }
  }
}

function moveEnemy(enemy, directionX, directionY, speed, deltaTime) {
  const directionLength = Math.hypot(directionX, directionY);
  const targetVelocityX = directionLength > 0 ? directionX / directionLength * speed : 0;
  const targetVelocityY = directionLength > 0 ? directionY / directionLength * speed : 0;
  const response = 1 - Math.exp(-8 * deltaTime);
  enemy.velocityX += (targetVelocityX - enemy.velocityX) * response;
  enemy.velocityY += (targetVelocityY - enemy.velocityY) * response;
  enemy.x += enemy.velocityX * deltaTime;
  enemy.y += enemy.velocityY * deltaTime;

  for (let pass = 0; pass < 2; pass += 1) {
    for (const obstacle of colliders) {
      resolveCollision(enemy, obstacle);
    }
    if (!exitUnlocked) {
      resolveCollision(enemy, exitDoor);
    }
  }
}

function patrolEnemy(enemy, deltaTime) {
  const axis = enemy.patrolAxis;
  const coordinate = axis === "x" ? enemy.x : enemy.y;
  const atEnd = enemy.patrolDirection > 0
    ? coordinate >= enemy.patrolMax
    : coordinate <= enemy.patrolMin;
  if (atEnd) {
    enemy.patrolDirection *= -1;
  }

  const targetX = axis === "x"
    ? Math.max(enemy.patrolMin, Math.min(enemy.patrolMax, enemy.x + enemy.patrolDirection * 20))
    : enemy.anchorX;
  const targetY = axis === "y"
    ? Math.max(enemy.patrolMin, Math.min(enemy.patrolMax, enemy.y + enemy.patrolDirection * 20))
    : enemy.anchorY;
  moveEnemy(enemy, targetX - enemy.x, targetY - enemy.y, 38, deltaTime);
}

function collectPickups() {
  for (const shard of mirrorChargeShards) {
    if (
      !shard.collected &&
      mirrorCharge < MAX_MIRROR_CHARGE &&
      Math.hypot(player.x - shard.x, player.y - shard.y) <= player.radius + shard.radius
    ) {
      shard.collected = true;
      mirrorCharge += 1;
      score += 25;
      playGameSound("shard");
    }
  }

  for (const bonus of timeBonuses) {
    if (
      !bonus.collected &&
      Math.hypot(player.x - bonus.x, player.y - bonus.y) <= player.radius + bonus.radius
    ) {
      bonus.collected = true;
      remainingTime = Math.min(MAX_GAME_TIME, remainingTime + bonus.seconds);
      score += 50;
      playGameSound("time");
    }
  }
}

function pullLever() {
  if (
    tutorialActive ||
    hasExited ||
    hasTimedOut ||
    Math.hypot(player.x - lever.x, player.y - lever.y) > player.radius + 32
  ) {
    return false;
  }

  if (
    !pressureSwitches.every((pressureSwitch) => pressureSwitch.activated) ||
    enemies.some((enemy) => !banishedEnemies.has(enemy))
  ) {
    return false;
  }

  lever.activated = true;
  exitUnlocked = true;
  triggerScreenShake(3, 0.2);
  playGameSound("lever");
  return true;
}

function resolveCollision(circle, obstacle) {
  const closestX = Math.max(obstacle.x, Math.min(circle.x, obstacle.x + obstacle.width));
  const closestY = Math.max(obstacle.y, Math.min(circle.y, obstacle.y + obstacle.height));
  const offsetX = circle.x - closestX;
  const offsetY = circle.y - closestY;
  const distanceSquared = offsetX * offsetX + offsetY * offsetY;
  const radiusSquared = circle.radius * circle.radius;

  if (distanceSquared >= radiusSquared) {
    return;
  }

  if (distanceSquared === 0) {
    const distances = [
      { distance: circle.x - obstacle.x, x: -1, y: 0 },
      { distance: obstacle.x + obstacle.width - circle.x, x: 1, y: 0 },
      { distance: circle.y - obstacle.y, x: 0, y: -1 },
      { distance: obstacle.y + obstacle.height - circle.y, x: 0, y: 1 },
    ];
    const nearestSide = distances.reduce((nearest, side) =>
      side.distance < nearest.distance ? side : nearest
    );

    circle.x += nearestSide.x * (nearestSide.distance + circle.radius);
    circle.y += nearestSide.y * (nearestSide.distance + circle.radius);
    stopVelocityInto(circle, nearestSide.x, nearestSide.y);
    return;
  }

  const distance = Math.sqrt(distanceSquared);
  const normalX = offsetX / distance;
  const normalY = offsetY / distance;
  const penetration = circle.radius - distance;
  circle.x += normalX * penetration;
  circle.y += normalY * penetration;
  stopVelocityInto(circle, normalX, normalY);
}

function stopVelocityInto(circle, normalX, normalY) {
  const velocityIntoObstacle = circle.velocityX * normalX + circle.velocityY * normalY;
  if (velocityIntoObstacle < 0) {
    circle.velocityX -= velocityIntoObstacle * normalX;
    circle.velocityY -= velocityIntoObstacle * normalY;
  }
}

function rayRectangleDistance(originX, originY, directionX, directionY, rectangle) {
  let near = 0;
  let far = Infinity;
  const axes = [
    [originX, directionX, rectangle.x, rectangle.x + rectangle.width],
    [originY, directionY, rectangle.y, rectangle.y + rectangle.height],
  ];

  for (const [origin, direction, minimum, maximum] of axes) {
    if (Math.abs(direction) < RAY_PARALLEL_EPSILON) {
      if (origin < minimum || origin > maximum) {
        return null;
      }
      continue;
    }

    const first = (minimum - origin) / direction;
    const second = (maximum - origin) / direction;
    near = Math.max(near, Math.min(first, second));
    far = Math.min(far, Math.max(first, second));

    if (far < near) {
      return null;
    }
  }

  return far < RAY_EPSILON ? null : near;
}

function findNearestObstacleHit(originX, originY, directionX, directionY) {
  let nearestHit = null;

  for (const { rectangle, type } of rayObstacles) {
    const distance = rayRectangleDistance(originX, originY, directionX, directionY, rectangle);
    if (distance !== null && (nearestHit === null || distance < nearestHit.distance)) {
      nearestHit = { distance, type };
    }
  }

  return nearestHit;
}

function findNearestMirrorHit(originX, originY, directionX, directionY) {
  let nearestHit = null;

  for (const mirror of getActiveMirrors()) {
    const segmentX = mirror.x2 - mirror.x1;
    const segmentY = mirror.y2 - mirror.y1;
    const offsetX = mirror.x1 - originX;
    const offsetY = mirror.y1 - originY;
    const denominator = directionX * segmentY - directionY * segmentX;

    if (Math.abs(denominator) < RAY_PARALLEL_EPSILON) {
      continue;
    }

    const distance = (offsetX * segmentY - offsetY * segmentX) / denominator;
    const segmentPosition = (offsetX * directionY - offsetY * directionX) / denominator;
    if (
      distance > RAY_EPSILON &&
      segmentPosition >= -RAY_PARALLEL_EPSILON &&
      segmentPosition <= 1 + RAY_PARALLEL_EPSILON &&
      (nearestHit === null || distance < nearestHit.distance)
    ) {
      nearestHit = {
        distance,
        x: originX + directionX * distance,
        y: originY + directionY * distance,
        mirror,
      };
    }
  }

  return nearestHit;
}

function traceRay(originX, originY, directionX, directionY) {
  const segments = [];
  let remainingDistance = MAX_RAY_DISTANCE;
  let reflections = 0;

  for (let bounce = 0; bounce <= MAX_RAY_REFLECTIONS; bounce += 1) {
    const obstacleHit = findNearestObstacleHit(originX, originY, directionX, directionY);
    const mirrorHit = findNearestMirrorHit(originX, originY, directionX, directionY);
    const hitMirror = mirrorHit !== null &&
      (obstacleHit === null || mirrorHit.distance < obstacleHit.distance);
    const hit = hitMirror ? mirrorHit : obstacleHit;

    if (hit === null || hit.distance >= remainingDistance) {
      segments.push({
        x1: originX,
        y1: originY,
        x2: originX + directionX * remainingDistance,
        y2: originY + directionY * remainingDistance,
        hitType: "range",
        reflected: reflections > 0,
      });
      break;
    }

    const hitX = originX + directionX * hit.distance;
    const hitY = originY + directionY * hit.distance;
    segments.push({
      x1: originX,
      y1: originY,
      x2: hitX,
      y2: hitY,
      hitType: hitMirror ? "mirror" : hit.type,
      reflected: reflections > 0,
    });
    remainingDistance -= hit.distance;

    if (!hitMirror || reflections === MAX_RAY_REFLECTIONS) {
      break;
    }

    const mirrorX = hit.mirror.x2 - hit.mirror.x1;
    const mirrorY = hit.mirror.y2 - hit.mirror.y1;
    const mirrorLength = Math.hypot(mirrorX, mirrorY);
    const normalX = -mirrorY / mirrorLength;
    const normalY = mirrorX / mirrorLength;
    const projection = directionX * normalX + directionY * normalY;
    directionX -= 2 * projection * normalX;
    directionY -= 2 * projection * normalY;
    originX = hitX + directionX * RAY_EPSILON;
    originY = hitY + directionY * RAY_EPSILON;
    remainingDistance -= RAY_EPSILON;
    if (remainingDistance <= RAY_EPSILON) {
      break;
    }
    reflections += 1;
  }

  return segments;
}

function isEntityRevealed(entity, segments) {
  return getEntityRayDistance(entity, segments) !== null;
}

function getEntityRayDistance(entity, segments) {
  let distanceAlongRay = 0;
  let nearestDistance = null;

  for (const segment of segments) {
    if (!segment.reflected) {
      continue;
    }

    const lineX = segment.x2 - segment.x1;
    const lineY = segment.y2 - segment.y1;
    const lineLength = Math.hypot(lineX, lineY);
    const lineLengthSquared = lineLength * lineLength;
    const projection = lineLengthSquared === 0
      ? 0
      : Math.max(0, Math.min(1, (
        (entity.x - segment.x1) * lineX +
        (entity.y - segment.y1) * lineY
      ) / lineLengthSquared));
    const nearestX = segment.x1 + projection * lineX;
    const nearestY = segment.y1 + projection * lineY;
    const distanceX = entity.x - nearestX;
    const distanceY = entity.y - nearestY;

    if (distanceX * distanceX + distanceY * distanceY <= entity.radius * entity.radius) {
      const hitDistance = distanceAlongRay + projection * lineLength;
      nearestDistance = nearestDistance === null
        ? hitDistance
        : Math.min(nearestDistance, hitDistance);
    }
    distanceAlongRay += lineLength;
  }

  return nearestDistance;
}

function traceAimedRay() {
  const aimX = mouse.x - player.x;
  const aimY = mouse.y - player.y;
  const aimLength = Math.hypot(aimX, aimY);
  const directionX = aimLength > 0 ? aimX / aimLength : 1;
  const directionY = aimLength > 0 ? aimY / aimLength : 0;

  return {
    directionX,
    directionY,
    segments: traceRay(player.x, player.y, directionX, directionY),
  };
}

function banishReflectedEnemies() {
  if (tutorialActive && !tutorialStarted) {
    return 0;
  }
  if (hasExited || hasTimedOut || mirrorCharge === 0) {
    return 0;
  }

  const { segments } = traceAimedRay();
  const mirrorBounceCount = segments.filter((segment) => segment.hitType === "mirror").length;
  if (mirrorBounceCount > 0) {
    playGameSound("mirror");
  }
  if (segments.some((segment) => segment.reflected)) {
    remainingTime = Math.min(MAX_GAME_TIME, remainingTime + MIRROR_BOUNCE_TIME_BONUS);
  }

  const contacts = [
    ...getActiveDecoys().map((decoy) => ({ entity: decoy, isDecoy: true })),
    ...getActiveEnemies()
      .filter((enemy) => !banishedEnemies.has(enemy))
      .map((enemy) => ({ entity: enemy, isDecoy: false })),
  ]
    .map((contact) => ({
      ...contact,
      distance: getEntityRayDistance(contact.entity, segments),
    }))
    .filter((contact) => contact.distance !== null)
    .sort((first, second) => first.distance - second.distance);
  let banishedCount = 0;

  for (const contact of contacts) {
    if (mirrorCharge === 0) {
      break;
    }

    mirrorCharge -= 1;
    if (contact.isDecoy) {
      remainingTime = Math.max(0, remainingTime - DECOY_TIME_PENALTY);
      score = Math.max(0, score - 25);
      triggerScreenShake(3, 0.18);
      playGameSound("decoy");
    } else {
      banishedEnemies.add(contact.entity);
      banishedCount += 1;
      score += 100;
      triggerScreenShake(5, 0.24);
      playGameSound("banish");
    }
  }

  if (banishedCount > 0 && mirrorBounceCount >= 2) {
    score += 50;
  }

  if (remainingTime <= 0) {
    hasTimedOut = true;
    pressedKeys.clear();
  }

  const targets = getActiveEnemies();
  if (
    tutorialActive &&
    tutorialStarted &&
    targets.every((enemy) => banishedEnemies.has(enemy))
  ) {
    completeTutorial();
  }

  return banishedCount;
}

function drawEnemy(enemy) {
  const x = enemy.x;
  const y = enemy.y;
  const radius = enemy.radius;
  const color = enemy.type === "wraith"
    ? "#b99cff"
    : enemy.type === "stalker"
      ? "#ffc46f"
      : "#ff7484";

  context.save();
  context.shadowColor = color;
  context.shadowBlur = 16;
  context.beginPath();
  if (enemy.type === "wraith") {
    context.arc(x, y - radius * 0.25, radius * 0.65, Math.PI, 0);
    context.lineTo(x + radius * 0.65, y + radius * 0.55);
    context.quadraticCurveTo(x + radius * 0.32, y + radius * 0.28, x, y + radius * 0.62);
    context.quadraticCurveTo(x - radius * 0.32, y + radius * 0.95, x - radius * 0.65, y + radius * 0.55);
  } else if (enemy.type === "stalker") {
    context.moveTo(x, y - radius);
    context.lineTo(x + radius, y);
    context.lineTo(x, y + radius);
    context.lineTo(x - radius, y);
  } else {
    context.moveTo(x + radius, y);
    context.lineTo(x - radius * 0.65, y - radius * 0.8);
    context.lineTo(x - radius * 0.65, y + radius * 0.8);
  }
  context.closePath();
  context.fillStyle = color;
  context.fill();
  context.strokeStyle = "#fff2f2";
  context.lineWidth = 2;
  context.stroke();

  context.shadowBlur = 5;
  context.fillStyle = "#ffffff";
  context.beginPath();
  context.arc(x - 5, y - 3, 2, 0, Math.PI * 2);
  context.arc(x + 5, y - 3, 2, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#ffffff";
  context.font = "bold 10px system-ui, sans-serif";
  context.fillText(enemy.label, x - enemy.label.length * 3, y - radius - 8);
  context.restore();
}

function drawDecoy(decoy) {
  context.save();
  context.globalAlpha = 0.8;
  context.shadowColor = "#dc78ff";
  context.shadowBlur = 16;
  context.beginPath();
  context.arc(decoy.x, decoy.y, decoy.radius, 0, Math.PI * 2);
  context.strokeStyle = "#e5a2ff";
  context.lineWidth = 3;
  context.setLineDash([4, 3]);
  context.stroke();
  context.setLineDash([]);
  context.beginPath();
  context.moveTo(decoy.x - 6, decoy.y - 6);
  context.lineTo(decoy.x + 6, decoy.y + 6);
  context.moveTo(decoy.x + 6, decoy.y - 6);
  context.lineTo(decoy.x - 6, decoy.y + 6);
  context.strokeStyle = "#f5d5ff";
  context.lineWidth = 2;
  context.stroke();
  context.fillStyle = "#e5a2ff";
  context.font = "bold 10px system-ui, sans-serif";
  context.fillText(decoy.label, decoy.x - 18, decoy.y - decoy.radius - 7);
  context.restore();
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

function drawDarkness() {
  context.save();
  const darkness = context.createRadialGradient(
    player.x,
    player.y,
    65,
    player.x,
    player.y,
    Math.max(canvas.width, canvas.height),
  );
  darkness.addColorStop(0, "rgba(2, 4, 10, 0.02)");
  darkness.addColorStop(0.3, "rgba(2, 4, 10, 0.28)");
  darkness.addColorStop(0.68, "rgba(2, 4, 10, 0.68)");
  darkness.addColorStop(1, "rgba(2, 4, 10, 0.82)");
  context.fillStyle = darkness;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.restore();
}

function drawFog() {
  context.save();
  const fogBanks = [
    {
      x: canvas.width * (0.48 + Math.sin(elapsedTime * 0.13) * 0.12),
      y: canvas.height * (0.38 + Math.cos(elapsedTime * 0.1) * 0.1),
      radius: 270,
    },
    {
      x: canvas.width * (0.72 + Math.cos(elapsedTime * 0.09) * 0.1),
      y: canvas.height * (0.7 + Math.sin(elapsedTime * 0.12) * 0.08),
      radius: 230,
    },
  ];

  for (const bank of fogBanks) {
    const gradient = context.createRadialGradient(
      bank.x,
      bank.y,
      8,
      bank.x,
      bank.y,
      bank.radius,
    );
    gradient.addColorStop(0, "rgba(150, 183, 201, 0.01)");
    gradient.addColorStop(0.55, "rgba(150, 183, 201, 0.12)");
    gradient.addColorStop(1, "rgba(150, 183, 201, 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }

  context.restore();
}

function drawGlowingParticles() {
  context.save();
  context.shadowColor = "#a7edff";
  context.shadowBlur = 9;

  for (const particle of glowingParticles) {
    const drift = screenShakeClock * particle.speed;
    const x = particle.x + Math.sin(screenShakeClock * 0.35 + particle.phase) * 8;
    const y = (particle.y + canvas.height - (drift % canvas.height)) % canvas.height;
    const pulse = 0.35 + (Math.sin(screenShakeClock * 2 + particle.phase) + 1) * 0.25;

    context.globalAlpha = pulse;
    context.beginPath();
    context.arc(x, y, particle.radius, 0, Math.PI * 2);
    context.fillStyle = "#b8f2ff";
    context.fill();
  }

  context.restore();
}

function drawVignette() {
  context.save();
  const vignette = context.createRadialGradient(
    canvas.width / 2,
    canvas.height / 2,
    130,
    canvas.width / 2,
    canvas.height / 2,
    Math.max(canvas.width, canvas.height) * 0.72,
  );
  vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
  vignette.addColorStop(0.62, "rgba(0, 0, 0, 0.08)");
  vignette.addColorStop(1, "rgba(0, 0, 0, 0.5)");
  context.fillStyle = vignette;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.restore();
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

function drawMirror(mirror) {
  context.save();
  context.lineCap = "round";

  if (mirror.wallMounted) {
    context.fillStyle = "#252b36";
    context.fillRect(mirror.x1 - 7, mirror.y1 - 8, 14, mirror.y2 - mirror.y1 + 16);
    context.strokeStyle = "#d6aa61";
    context.lineWidth = 2;
    context.strokeRect(mirror.x1 - 7, mirror.y1 - 8, 14, mirror.y2 - mirror.y1 + 16);
  }

  context.shadowColor = "rgba(152, 235, 255, 0.8)";
  context.shadowBlur = 10;
  context.beginPath();
  context.moveTo(mirror.x1, mirror.y1);
  context.lineTo(mirror.x2, mirror.y2);
  context.strokeStyle = "#46525f";
  context.lineWidth = 12;
  context.stroke();
  context.strokeStyle = "#a8f3ff";
  context.lineWidth = 5;
  context.stroke();
  context.restore();
}

function drawHandheldMirror() {
  const mirror = getHandheldMirror();
  const centerX = (mirror.x1 + mirror.x2) / 2;
  const centerY = (mirror.y1 + mirror.y2) / 2;
  const aimX = centerX - player.x;
  const aimY = centerY - player.y;
  const distance = Math.hypot(aimX, aimY);
  const handleStartX = player.x + aimX / distance * player.radius;
  const handleStartY = player.y + aimY / distance * player.radius;

  context.save();
  context.globalAlpha = handheldMirrorRaised ? 1 : 0.48;
  context.beginPath();
  context.moveTo(handleStartX, handleStartY);
  context.lineTo(centerX, centerY);
  context.strokeStyle = handheldMirrorRaised ? "#e8bd67" : "#6f7784";
  context.lineWidth = 5;
  context.stroke();
  drawMirror(mirror);
  context.restore();
}

function drawPressureSwitch(pressureSwitch) {
  context.beginPath();
  context.arc(pressureSwitch.x, pressureSwitch.y, pressureSwitch.radius, 0, Math.PI * 2);
  context.fillStyle = pressureSwitch.activated ? "#1f806b" : "#353c49";
  context.fill();
  context.strokeStyle = pressureSwitch.activated ? "#7dffcf" : "#808998";
  context.lineWidth = 3;
  context.stroke();

  context.beginPath();
  context.arc(pressureSwitch.x, pressureSwitch.y, 8, 0, Math.PI * 2);
  context.fillStyle = pressureSwitch.activated ? "#b3ffe5" : "#a1a8b4";
  context.fill();
  context.fillStyle = "#e5e9f0";
  context.font = "bold 12px system-ui, sans-serif";
  context.fillText(pressureSwitch.label, pressureSwitch.x - 4, pressureSwitch.y + 4);
}

function drawLever() {
  context.beginPath();
  context.arc(lever.x, lever.y, 15, 0, Math.PI * 2);
  context.fillStyle = lever.activated ? "#1f806b" : "#414754";
  context.fill();
  context.strokeStyle = lever.activated ? "#7dffcf" : "#a7a7b7";
  context.lineWidth = 3;
  context.stroke();

  context.save();
  context.translate(lever.x, lever.y);
  context.rotate(lever.activated ? 0.6 : -0.6);
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(0, 0);
  context.lineTo(0, -25);
  context.strokeStyle = "#e8bd67";
  context.lineWidth = 5;
  context.stroke();
  context.beginPath();
  context.arc(0, -27, 6, 0, Math.PI * 2);
  context.fillStyle = "#fff0b7";
  context.fill();
  context.restore();

  context.fillStyle = "#c3c8d1";
  context.font = "12px system-ui, sans-serif";
  context.fillText("LEVER (E)", lever.x - 30, lever.y + 34);
}

function drawMirrorChargeShard(shard) {
  context.save();
  context.translate(shard.x, shard.y);
  context.rotate(Math.sin(elapsedTime * 2 + shard.x) * 0.12);
  context.shadowColor = "#80f3ff";
  context.shadowBlur = 14;
  context.beginPath();
  context.moveTo(0, -shard.radius);
  context.lineTo(shard.radius * 0.75, 0);
  context.lineTo(0, shard.radius);
  context.lineTo(-shard.radius * 0.75, 0);
  context.closePath();
  context.fillStyle = "#63d6e8";
  context.fill();
  context.strokeStyle = "#d7fcff";
  context.lineWidth = 2;
  context.stroke();
  context.restore();
}

function drawTimeBonus(bonus) {
  context.save();
  context.shadowColor = "#75ffc3";
  context.shadowBlur = 12;
  context.beginPath();
  context.arc(bonus.x, bonus.y, bonus.radius, 0, Math.PI * 2);
  context.fillStyle = "#17624f";
  context.fill();
  context.strokeStyle = "#8effd0";
  context.lineWidth = 2;
  context.stroke();
  context.beginPath();
  context.moveTo(bonus.x, bonus.y - 7);
  context.lineTo(bonus.x, bonus.y);
  context.lineTo(bonus.x + 6, bonus.y + 3);
  context.strokeStyle = "#e2fff3";
  context.lineWidth = 2;
  context.stroke();
  context.fillStyle = "#b8ffe1";
  context.font = "bold 11px system-ui, sans-serif";
  context.fillText(`+${bonus.seconds}s`, bonus.x + 18, bonus.y + 4);
  context.restore();
}

function drawFalseReflections() {
  if (tutorialActive) {
    return;
  }

  context.save();
  context.lineCap = "round";
  context.lineWidth = 2;
  context.strokeStyle = "#dc78ff";
  context.shadowColor = "#d66dff";
  context.shadowBlur = 10;

  for (const reflection of falseReflections) {
    const pulse = (Math.sin(elapsedTime * 3 + reflection.phase) + 1) / 2;
    if (pulse < 0.3) {
      continue;
    }

    context.globalAlpha = 0.2 + pulse * 0.45;
    const deltaX = reflection.x2 - reflection.x1;
    const deltaY = reflection.y2 - reflection.y1;
    for (let start = 0; start < 1; start += 0.24) {
      const end = Math.min(start + 0.1, 1);
      context.beginPath();
      context.moveTo(reflection.x1 + deltaX * start, reflection.y1 + deltaY * start);
      context.lineTo(reflection.x1 + deltaX * end, reflection.y1 + deltaY * end);
      context.stroke();
    }
  }

  context.restore();
}

function drawRay(segments) {
  context.save();
  context.lineCap = "round";
  context.lineWidth = 3;
  context.shadowColor = "rgba(244, 201, 93, 0.75)";
  context.shadowBlur = 14;

  for (const segment of segments) {
    context.beginPath();
    context.moveTo(segment.x1, segment.y1);
    context.lineTo(segment.x2, segment.y2);
    context.strokeStyle = segment.reflected ? "#ffad62" : "#f4c95d";
    context.stroke();
  }

  context.restore();
}

function drawExit() {
  const remainingEnemies = enemies.filter((enemy) => !banishedEnemies.has(enemy)).length;
  context.fillStyle = exitUnlocked
    ? "rgba(89, 228, 167, 0.28)"
    : "rgba(255, 94, 112, 0.3)";
  context.fillRect(canvas.width - 20, 265, 20, 110);
  context.strokeStyle = exitUnlocked ? "#59e4a7" : "#ff7484";
  context.lineWidth = 3;
  context.strokeRect(canvas.width - 24, 263, 24, 114);
  if (!exitUnlocked) {
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(canvas.width - 20, 280);
    context.lineTo(canvas.width, 300);
    context.moveTo(canvas.width, 280);
    context.lineTo(canvas.width - 20, 300);
    context.moveTo(canvas.width - 20, 340);
    context.lineTo(canvas.width, 360);
    context.moveTo(canvas.width, 340);
    context.lineTo(canvas.width - 20, 360);
    context.stroke();
  }

  context.fillStyle = exitUnlocked ? "#a8ffda" : "#ffb0b9";
  context.font = "bold 14px system-ui, sans-serif";
  const exitLabel = tutorialActive
    ? "TRAINING"
    : exitUnlocked
      ? "EXIT"
      : remainingEnemies > 0
        ? `BANISH ${remainingEnemies}`
        : "LOCKED";
  context.fillText(exitLabel, canvas.width - 108, canvas.height / 2 + 5);
}

function drawHud(raySegments) {
  const activatedSwitches = pressureSwitches.filter((pressureSwitch) => pressureSwitch.activated).length;
  const activeEnemies = getActiveEnemies();
  const activeMirrors = getActiveMirrors();
  const mirrorBounces = raySegments.filter((segment) => segment.hitType === "mirror").length;
  const remainingEnemies = activeEnemies.filter((enemy) => !banishedEnemies.has(enemy)).length;
  const chargeCapacity = tutorialActive ? tutorialEnemies.length : MAX_MIRROR_CHARGE;
  const barX = 112;
  const barY = 54;
  const barWidth = 180;
  const barHeight = 12;

  context.fillStyle = "rgba(8, 12, 20, 0.84)";
  context.fillRect(16, 10, canvas.width - 32, 72);
  context.strokeStyle = "#495364";
  context.lineWidth = 1;
  context.strokeRect(16, 10, canvas.width - 32, 72);
  context.fillStyle = "#edf1f7";
  context.font = "bold 14px system-ui, sans-serif";
  context.fillText(`SCORE ${score}`, 30, 36);
  context.fillText(`ENEMIES ${remainingEnemies}/${activeEnemies.length}`, 155, 36);
  context.fillText(`MIRRORS ${activeMirrors.length}`, 330, 36);
  context.fillText(`SWITCHES ${activatedSwitches}/${pressureSwitches.length}`, 455, 36);
  context.fillText(
    tutorialActive ? "STATIC" : `HAND (M) ${handheldMirrorRaised ? "UP" : "DOWN"}`,
    650,
    36,
  );
  context.fillStyle = remainingTime <= 20 || playerThreatened ? "#ff8593" : "#a8ffda";
  context.fillText(`TIME ${Math.ceil(remainingTime)}s`, 820, 36);

  context.fillStyle = "#c3c8d1";
  context.font = "bold 11px system-ui, sans-serif";
  context.fillText("CHARGE", 30, 65);
  context.fillStyle = "#26303a";
  context.fillRect(barX, barY, barWidth, barHeight);
  context.fillStyle = mirrorCharge > 0 ? "#63d6e8" : "#5d6570";
  context.fillRect(barX, barY, barWidth * mirrorCharge / chargeCapacity, barHeight);
  context.strokeStyle = "#8793a3";
  context.strokeRect(barX, barY, barWidth, barHeight);
  context.fillStyle = "#e5e9f0";
  context.fillText(`${mirrorCharge}/${chargeCapacity}`, barX + barWidth + 10, 65);
  context.fillStyle = "#d9a0f2";
  context.fillText(
    tutorialActive ? "TRAINING" : `DECOY -1 CHARGE/-${DECOY_TIME_PENALTY}s`,
    390,
    65,
  );
  context.fillStyle = switchSyncTime === null ? "#c3c8d1" : "#f4c95d";
  context.fillText(
    activatedSwitches === pressureSwitches.length
      ? "SYNC OK"
      : switchSyncTime === null
        ? "SYNC --"
        : `SYNC ${Math.ceil(switchSyncTime)}s`,
    565,
    65,
  );
  context.fillStyle = mirrorBounces >= 2 ? "#a8ffda" : "#c3c8d1";
  context.fillText(`CHAIN ${mirrorBounces}`, 650, 65);
  context.fillStyle = "#ff9caa";
  context.fillText(
    tutorialActive ? "SAFE TUTORIAL" : `TOUCH -${ENEMY_CONTACT_TIME_DRAIN}s/s`,
    740,
    65,
  );
}

function drawTutorialIntro() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  drawFloor();
  drawRay(traceRay(300, 250, 1, 0));
  drawMirror(tutorialMirrors[0]);
  context.fillStyle = "#a8f3ff";
  context.font = "bold 12px system-ui, sans-serif";
  context.fillText("STATIC MIRROR", 316, 218);

  for (const enemy of tutorialEnemies) {
    drawEnemy(enemy);
  }

  context.beginPath();
  context.arc(300, 250, player.radius, 0, Math.PI * 2);
  context.fillStyle = "#63d6c5";
  context.fill();

  context.fillStyle = "rgba(8, 12, 20, 0.92)";
  context.fillRect(32, 24, canvas.width - 64, 158);
  context.strokeStyle = "#596579";
  context.lineWidth = 1;
  context.strokeRect(32, 24, canvas.width - 64, 158);
  context.fillStyle = "#a8ffda";
  context.font = "bold 26px system-ui, sans-serif";
  context.fillText("AWAKENING", 56, 61);
  context.fillStyle = "#edf1f7";
  context.font = "16px system-ui, sans-serif";
  context.fillText("Tutorial · fixed mirror · two enemies", 56, 91);
  context.fillText("Aim through the mirror to reveal the Wraith and Stalker, then banish both.", 56, 120);
  context.fillText("WASD moves · Mouse aims · 2 training charges", 56, 148);
  context.fillStyle = "#f4c95d";
  context.font = "bold 15px system-ui, sans-serif";
  context.fillText("Press ENTER or click to begin", canvas.width - 300, 158);
}

function render() {
  if (tutorialActive && !tutorialStarted) {
    drawTutorialIntro();
    return;
  }

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.save();
  const shake = getScreenShakeOffset();
  context.translate(shake.x, shake.y);
  drawFloor();

  const { directionX, directionY, segments: raySegments } = traceAimedRay();

  for (const wall of walls) {
    drawWall(wall);
  }
  for (const barrier of glassBarriers) {
    drawGlassBarrier(barrier);
  }
  for (const pressureSwitch of pressureSwitches) {
    drawPressureSwitch(pressureSwitch);
  }
  drawLever();
  for (const mirror of getActiveMirrors()) {
    if (!mirror.handheld) {
      drawMirror(mirror);
    }
  }
  drawExit();
  drawFalseReflections();

  for (const shard of mirrorChargeShards) {
    if (!shard.collected) {
      drawMirrorChargeShard(shard);
    }
  }
  for (const bonus of timeBonuses) {
    if (!bonus.collected) {
      drawTimeBonus(bonus);
    }
  }

  if (!tutorialActive) {
    drawDarkness();
    drawFog();
  }
  drawRay(raySegments);

  for (const enemy of getActiveEnemies()) {
    if (!banishedEnemies.has(enemy) && isEntityRevealed(enemy, raySegments)) {
      drawEnemy(enemy);
    }
  }
  for (const decoy of getActiveDecoys()) {
    if (isEntityRevealed(decoy, raySegments)) {
      drawDecoy(decoy);
    }
  }
  if (!tutorialActive) {
    drawGlowingParticles();
  }

  const aimAngle = Math.atan2(directionY, directionX);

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
  if (playerThreatened) {
    context.beginPath();
    context.arc(player.x, player.y, player.radius + 6, 0, Math.PI * 2);
    context.strokeStyle = "#ff7484";
    context.lineWidth = 3;
    context.stroke();
  }
  context.beginPath();
  context.arc(player.x, player.y, 7, 0, Math.PI * 2);
  context.fillStyle = "#e9fffb";
  context.fill();

  if (!tutorialActive) {
    drawHandheldMirror();
  }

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

  context.restore();
  if (!tutorialActive) {
    drawVignette();
  }
  drawHud(raySegments);

  context.fillStyle = "#a7a7b7";
  context.font = "14px system-ui, sans-serif";
  context.fillText(
    tutorialActive
      ? "Tutorial: reflected rays reveal both enemies · Space / click to banish"
      : `FINAL CHALLENGE · banish all 9 · WASD · Mouse · M mirror · Space/click · A/B/C 30s + E exit · ${
        audioUnavailable ? "AUDIO N/A" : `V AUDIO ${audioMuted ? "OFF" : "ON"}`
      }`,
    20,
    canvas.height - 20,
  );

  if (hasExited) {
    context.fillStyle = "rgba(12, 17, 24, 0.78)";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#a8ffda";
    context.font = "bold 36px system-ui, sans-serif";
    context.textAlign = "center";
    context.fillText("EXIT REACHED", canvas.width / 2, canvas.height / 2);
    context.font = "16px system-ui, sans-serif";
    context.fillText("Press R or click to restart", canvas.width / 2, canvas.height / 2 + 38);
    context.textAlign = "start";
  } else if (hasTimedOut) {
    context.fillStyle = "rgba(12, 17, 24, 0.82)";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#ffb0b9";
    context.font = "bold 36px system-ui, sans-serif";
    context.textAlign = "center";
    context.fillText("TIME EXPIRED", canvas.width / 2, canvas.height / 2);
    context.font = "16px system-ui, sans-serif";
    context.fillText("Press R or click to retry", canvas.width / 2, canvas.height / 2 + 38);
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
