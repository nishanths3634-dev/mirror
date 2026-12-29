const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("all seven campaign levels have increasing enemy counts and usable resources", () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(read("level.js"), sandbox);

  const campaign = sandbox.MirrorLevel;
  assert.equal(campaign.levelCount, 7);

  const expectedEnemyCounts = [2, 3, 4, 5, 6, 7, 9];
  const expectedSwitchCounts = [1, 2, 2, 2, 3, 3, 3];
  const signatures = new Set();
  for (let number = 1; number <= campaign.levelCount; number += 1) {
    const level = campaign.createLevel(960, 640, number);
    assert.equal(level.levelNumber, number);
    assert.equal(level.enemies.length, expectedEnemyCounts[number - 1]);
    assert.equal(level.pressureSwitches.length, expectedSwitchCounts[number - 1]);
    assert.ok(level.title.length > 0);
    assert.ok(level.timeLimit > 0 && level.timeLimit <= 210);
    assert.ok(level.mirrors.length >= 1);
    assert.ok(level.pressureSwitches.length >= 1 && level.pressureSwitches.length <= 3);
    assert.ok(level.mirrorChargeShards.length >= level.enemies.length);
    assert.equal(level.banishedEnemies.size, 0);
    assert.equal(level.exitDoor.x, 928);
    assert.ok(level.walls.length >= 5);
    assert.ok(level.enemies.every((enemy) => enemy.x > 20 && enemy.x < 940));
    assert.ok(level.mirrorChargeShards.every((shard) =>
      shard.x >= 20 && shard.x <= 940 && shard.y >= 20 && shard.y <= 620
    ));
    signatures.add(JSON.stringify({
      title: level.title,
      walls: level.walls,
      mirrors: level.mirrors,
      enemies: level.enemies,
    }));
  }

  assert.equal(signatures.size, campaign.levelCount, "each level should have its own layout");
  assert.throws(() => campaign.createLevel(960, 640, 0), /Unknown campaign level/);
  assert.throws(() => campaign.createLevel(960, 640, 8), /Unknown campaign level/);
});

function createGameHarness() {
  const windowHandlers = {};
  const canvasHandlers = {};
  const drawnText = [];
  const bounds = { left: 0, top: 0, width: 960, height: 640 };
  const gradient = { addColorStop() {} };
  const context = new Proxy({}, {
    get(target, key) {
      if (key === "createRadialGradient") {
        return () => gradient;
      }
      if (key === "fillText") {
        return (text) => drawnText.push(String(text));
      }
      if (!(key in target)) {
        target[key] = () => {};
      }
      return target[key];
    },
    set(target, key, value) {
      target[key] = value;
      return true;
    },
  });
  const canvas = {
    width: 960,
    height: 640,
    clientLeft: 0,
    clientTop: 0,
    clientWidth: 960,
    clientHeight: 640,
    getContext: () => context,
    getBoundingClientRect: () => bounds,
    addEventListener: (type, callback) => {
      canvasHandlers[type] = callback;
    },
  };
  const window = {
    addEventListener: (type, callback) => {
      windowHandlers[type] = callback;
    },
    requestAnimationFrame() {},
  };
  const sandbox = {
    console,
    document: { querySelector: () => canvas },
    window,
    requestAnimationFrame() {},
  };
  const sources = ["level.js", "raycasting.js", "audio.js", "game.js"]
    .map(read)
    .join("\n");
  const testHooks = `
    globalThis.__gameTest = {
      completeTutorial,
      render,
      update,
      player,
      get enemies() { return enemies; },
      get pressureSwitches() { return pressureSwitches; },
      get banishedEnemies() { return banishedEnemies; },
      get lever() { return lever; },
      get levelNumber() { return currentLevelNumber; },
      get levelTitle() { return levelData.title; },
      get timeLimit() { return levelData.timeLimit; },
      get exited() { return hasExited; },
      get timedOut() { return hasTimedOut; },
      get tutorial() { return tutorialActive; },
      get score() { return score; },
      get glassCount() { return glassBarriers.length; },
      setTimeRemaining(value) { remainingTime = value; },
      prepareLevelExit() {
        enemies.forEach((enemy) => banishedEnemies.add(enemy));
        pressureSwitches.forEach((pressureSwitch) => { pressureSwitch.activated = true; });
        lever.activated = true;
        exitUnlocked = true;
        player.x = canvas.width - player.radius;
        player.y = 320;
        player.velocityX = 0;
        player.velocityY = 0;
      },
    };
  `;

  vm.createContext(sandbox);
  vm.runInContext(`${sources}\n${testHooks}`, sandbox);
  return { game: sandbox.__gameTest, windowHandlers, canvasHandlers, drawnText };
}

test("the tutorial leads through all seven levels to campaign completion", () => {
  const { game, windowHandlers, canvasHandlers, drawnText } = createGameHarness();
  game.render();
  assert.ok(drawnText.includes("AWAKENING"));
  game.completeTutorial();
  assert.equal(game.levelNumber, 1);
  assert.equal(game.tutorial, false);

  for (let number = 1; number <= 7; number += 1) {
    assert.equal(game.levelNumber, number);
    assert.ok(game.timeLimit > 0);
    game.render();
    game.prepareLevelExit();
    game.update(0.01);
    assert.equal(game.exited, true, `level ${number} should be completable`);
    assert.equal(game.score, number * 500);
    game.render();

    if (number === 7) {
      assert.ok(drawnText.includes("CAMPAIGN COMPLETE"));
      assert.equal(game.score, 3500);
      windowHandlers.keydown({
        code: "Enter",
        repeat: false,
        preventDefault() {},
      });
      assert.equal(game.levelNumber, 1);
      assert.equal(game.tutorial, true);
      assert.equal(game.score, 0);
      continue;
    }

    if (number % 2 === 0) {
      canvasHandlers.pointerdown({ button: 0, clientX: 480, clientY: 320 });
    } else {
      windowHandlers.keydown({
        code: "Enter",
        repeat: false,
        preventDefault() {},
      });
    }
    assert.equal(game.levelNumber, number + 1);
    assert.equal(game.exited, false);
    assert.equal(game.enemies.length, [2, 3, 4, 5, 6, 7, 9][number]);
    if (number === 1) {
      assert.equal(game.glassCount, 1);
    }
    if (number === 2) {
      game.setTimeRemaining(0);
      game.update(0.01);
      assert.equal(game.timedOut, true);
      windowHandlers.keydown({
        code: "KeyR",
        repeat: false,
        preventDefault() {},
      });
      assert.equal(game.timedOut, false);
      assert.equal(game.levelNumber, 3);
      assert.equal(game.timeLimit, 150);
      assert.equal(game.banishedEnemies.size, 0);
    }
  }
});
