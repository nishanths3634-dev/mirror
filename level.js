// Keep level data in the canvas's logical coordinate space.
globalThis.MirrorLevel = (() => {
  const levelPresets = [
    {
      title: "First Reflection",
      timeLimit: 130,
      walls: [
        { x: 235, y: 105, width: 20, height: 175 },
        { x: 235, y: 360, width: 20, height: 180 },
        { x: 485, y: 160, width: 190, height: 20 },
      ],
      glass: [],
      mirrors: [
        { x1: 335, y1: 230, x2: 375, y2: 270 },
        { x1: 650, y1: 440, x2: 690, y2: 400 },
      ],
      enemies: [
        { type: "wraith", x: 355, y: 400, phase: 0 },
        { type: "stalker", x: 650, y: 230, range: 40, speed: 75, alertRange: 190 },
      ],
      switches: [{ x: 120, y: 205, label: "A" }],
      shards: [[120, 320], [310, 320], [450, 450], [700, 115], [835, 470]],
      bonuses: [{ x: 450, y: 220, seconds: 15 }],
      decoys: [],
      falseReflections: [],
    },
    {
      title: "Split Hall",
      timeLimit: 140,
      walls: [
        { x: 210, y: 95, width: 20, height: 190 },
        { x: 210, y: 355, width: 20, height: 190 },
        { x: 405, y: 145, width: 190, height: 20 },
        { x: 560, y: 300, width: 20, height: 190 },
      ],
      glass: [{ x: 470, y: 95, width: 18, height: 165 }],
      mirrors: [
        { x1: 335, y1: 230, x2: 375, y2: 270, rotationSpeed: 0.16 },
        { x1: 610, y1: 435, x2: 650, y2: 395 },
      ],
      enemies: [
        { type: "wraith", x: 365, y: 410, phase: 0.5 },
        { type: "stalker", x: 610, y: 205, range: 45, speed: 78 },
        { type: "hunter", x: 815, y: 470, axis: "y", range: 55, speed: 105 },
      ],
      switches: [{ x: 120, y: 205, label: "A" }, { x: 560, y: 455, label: "B" }],
      shards: [[120, 320], [335, 320], [470, 320], [620, 500], [700, 110], [850, 430]],
      bonuses: [{ x: 390, y: 470, seconds: 15 }],
      decoys: [],
      falseReflections: [],
    },
    {
      title: "Glass Passage",
      timeLimit: 150,
      walls: [
        { x: 198, y: 90, width: 22, height: 190 },
        { x: 198, y: 360, width: 22, height: 210 },
        { x: 295, y: 112, width: 210, height: 22 },
        { x: 285, y: 510, width: 260, height: 22 },
        { x: 660, y: 145, width: 22, height: 170 },
        { x: 730, y: 365, width: 22, height: 170 },
      ],
      glass: [
        { x: 465, y: 95, width: 20, height: 180 },
        { x: 465, y: 365, width: 20, height: 180 },
      ],
      mirrors: [
        { x1: 335, y1: 230, x2: 375, y2: 270 },
        { x1: 560, y1: 430, x2: 600, y2: 390, rotationSpeed: -0.18 },
        { x1: 658, y1: 185, x2: 658, y2: 275, wallMounted: true },
      ],
      enemies: [
        { type: "wraith", x: 300, y: 305, phase: 1.4 },
        { type: "wraith", x: 790, y: 300, phase: 2.2 },
        { type: "stalker", x: 580, y: 230, range: 45, speed: 82 },
        { type: "hunter", x: 820, y: 470, axis: "y", range: 70, speed: 118 },
      ],
      switches: [{ x: 120, y: 205, label: "A" }, { x: 560, y: 455, label: "B" }],
      shards: [[120, 320], [370, 320], [530, 335], [75, 100], [600, 120], [820, 570], [250, 430]],
      bonuses: [{ x: 300, y: 420, seconds: 15 }],
      decoys: [],
      falseReflections: [],
    },
    {
      title: "Turning Mirrors",
      timeLimit: 160,
      walls: [
        { x: 225, y: 100, width: 22, height: 190 },
        { x: 225, y: 365, width: 22, height: 175 },
        { x: 390, y: 155, width: 180, height: 22 },
        { x: 465, y: 345, width: 22, height: 180 },
        { x: 670, y: 110, width: 22, height: 180 },
      ],
      glass: [{ x: 465, y: 95, width: 18, height: 145 }],
      mirrors: [
        { x1: 335, y1: 230, x2: 375, y2: 270, rotationSpeed: 0.24 },
        { x1: 555, y1: 430, x2: 595, y2: 390, rotationSpeed: -0.2 },
        { x1: 700, y1: 365, x2: 740, y2: 405 },
      ],
      enemies: [
        { type: "wraith", x: 355, y: 400, phase: 0.3 },
        { type: "wraith", x: 760, y: 300, phase: 1.7 },
        { type: "stalker", x: 570, y: 220, range: 45, speed: 88 },
        { type: "stalker", x: 805, y: 100, axis: "y", range: 40, speed: 85 },
        { type: "hunter", x: 810, y: 475, axis: "y", range: 65, speed: 125 },
      ],
      switches: [{ x: 120, y: 205, label: "A" }, { x: 560, y: 455, label: "B" }],
      shards: [[120, 320], [335, 320], [530, 335], [610, 500], [700, 100], [820, 570], [260, 450]],
      bonuses: [{ x: 300, y: 420, seconds: 15 }],
      decoys: [{ x: 405, y: 335, radius: 15, label: "DECOY" }],
      falseReflections: [{ x1: 355, y1: 250, x2: 425, y2: 320, phase: 0 }],
    },
    {
      title: "False Reflections",
      timeLimit: 170,
      walls: [
        { x: 198, y: 90, width: 22, height: 190 },
        { x: 198, y: 360, width: 22, height: 210 },
        { x: 295, y: 112, width: 210, height: 22 },
        { x: 285, y: 510, width: 260, height: 22 },
        { x: 660, y: 145, width: 22, height: 170 },
        { x: 730, y: 365, width: 22, height: 170 },
      ],
      glass: [
        { x: 465, y: 95, width: 20, height: 180 },
        { x: 465, y: 365, width: 20, height: 180 },
      ],
      mirrors: [
        { x1: 335, y1: 230, x2: 375, y2: 270, rotationSpeed: 0.28 },
        { x1: 560, y1: 430, x2: 600, y2: 390, rotationSpeed: -0.24 },
        { x1: 658, y1: 185, x2: 658, y2: 275, wallMounted: true },
      ],
      enemies: [
        { type: "wraith", x: 300, y: 305, phase: 0.8 },
        { type: "wraith", x: 790, y: 300, phase: 2.2 },
        { type: "stalker", x: 580, y: 230, range: 45, speed: 94 },
        { type: "stalker", x: 90, y: 490, axis: "y", range: 55, speed: 92 },
        { type: "hunter", x: 820, y: 470, axis: "y", range: 70, speed: 132 },
        { type: "hunter", x: 560, y: 100, range: 55, speed: 138 },
      ],
      switches: [
        { x: 120, y: 205, label: "A" },
        { x: 560, y: 455, label: "B" },
        { x: 835, y: 210, label: "C" },
      ],
      shards: [[120, 320], [370, 320], [530, 335], [75, 100], [600, 120], [700, 100], [820, 570], [250, 430]],
      bonuses: [{ x: 300, y: 420, seconds: 15 }, { x: 620, y: 340, seconds: 15 }],
      decoys: [{ x: 405, y: 335, radius: 15, label: "DECOY" }, { x: 700, y: 340, radius: 15, label: "DECOY" }],
      falseReflections: [
        { x1: 355, y1: 250, x2: 425, y2: 320, phase: 0 },
        { x1: 580, y1: 410, x2: 645, y2: 345, phase: Math.PI },
      ],
    },
    {
      title: "The Long Dark",
      timeLimit: 185,
      walls: [
        { x: 198, y: 90, width: 22, height: 190 },
        { x: 198, y: 360, width: 22, height: 210 },
        { x: 295, y: 112, width: 210, height: 22 },
        { x: 285, y: 510, width: 260, height: 22 },
        { x: 660, y: 145, width: 22, height: 170 },
        { x: 730, y: 365, width: 22, height: 170 },
        { x: 465, y: 280, width: 170, height: 18 },
      ],
      glass: [
        { x: 465, y: 95, width: 20, height: 165 },
        { x: 465, y: 385, width: 20, height: 160 },
      ],
      mirrors: [
        { x1: 335, y1: 230, x2: 375, y2: 270, rotationSpeed: 0.32 },
        { x1: 560, y1: 430, x2: 600, y2: 390, rotationSpeed: -0.27 },
        { x1: 658, y1: 185, x2: 658, y2: 275, wallMounted: true },
      ],
      enemies: [
        { type: "wraith", x: 355, y: 400, phase: 0 },
        { type: "wraith", x: 300, y: 305, phase: 1.4 },
        { type: "wraith", x: 790, y: 300, phase: 2.2 },
        { type: "stalker", x: 580, y: 230, range: 45, speed: 98 },
        { type: "stalker", x: 590, y: 335, range: 40, speed: 102 },
        { type: "stalker", x: 820, y: 90, range: 55, speed: 105 },
        { type: "hunter", x: 820, y: 470, axis: "y", range: 70, speed: 142 },
      ],
      switches: [
        { x: 120, y: 205, label: "A" },
        { x: 560, y: 455, label: "B" },
        { x: 835, y: 210, label: "C" },
      ],
      shards: [[120, 320], [370, 320], [530, 335], [75, 100], [600, 120], [700, 100], [820, 570], [250, 430], [420, 450]],
      bonuses: [{ x: 300, y: 420, seconds: 15 }, { x: 620, y: 340, seconds: 15 }],
      decoys: [{ x: 405, y: 335, radius: 15, label: "DECOY" }, { x: 700, y: 340, radius: 15, label: "DECOY" }],
      falseReflections: [
        { x1: 355, y1: 250, x2: 425, y2: 320, phase: 0 },
        { x1: 580, y1: 410, x2: 645, y2: 345, phase: Math.PI },
      ],
    },
    {
      title: "Final Reflection",
      timeLimit: 195,
      useFinalChallenge: true,
    },
  ];

  function createEnemy(spawn, index, levelNumber, width, height) {
    const { type, x, y } = spawn;
    const radius = type === "hunter" ? 19 : type === "stalker" ? 17 : 18;
    const enemy = {
      type,
      label: type.toUpperCase(),
      x,
      y,
      anchorX: x,
      anchorY: y,
      radius,
    };

    if (type === "wraith") {
      enemy.phase = spawn.phase === undefined ? index * 1.1 : spawn.phase;
      return enemy;
    }

    const axis = spawn.axis || "x";
    const coordinate = axis === "x" ? x : y;
    const axisLength = axis === "x" ? width : height;
    const range = spawn.range || 55;
    Object.assign(enemy, {
      patrolAxis: axis,
      patrolMin: Math.max(35, coordinate - range),
      patrolMax: Math.min(axisLength - 35, coordinate + range),
      patrolDirection: index % 2 === 0 ? 1 : -1,
      alertRange: spawn.alertRange || 150 + levelNumber * 30,
      speed: spawn.speed || 65 + levelNumber * 12,
      velocityX: 0,
      velocityY: 0,
    });

    if (type === "stalker") {
      Object.assign(enemy, {
        lastSeenX: x,
        lastSeenY: y,
        searchTime: 0,
        memoryDuration: 3 + levelNumber * 0.2,
      });
    }

    return enemy;
  }

  function createLevel(width, height, levelNumber = 1) {
    if (!Number.isInteger(levelNumber) || levelNumber < 1 || levelNumber > levelPresets.length) {
      throw new RangeError(`Unknown campaign level: ${levelNumber}`);
    }

    const preset = levelPresets[levelNumber - 1];
    let walls = [
      { x: 0, y: 0, width: width, height: 20 },
      { x: 0, y: height - 20, width: width, height: 20 },
      { x: 0, y: 0, width: 20, height: height },
      { x: width - 20, y: 0, width: 20, height: 265 },
      { x: width - 20, y: 375, width: 20, height: height - 375 },
      { x: 198, y: 90, width: 22, height: 190 },
      { x: 198, y: 360, width: 22, height: 210 },
      { x: 295, y: 112, width: 210, height: 22 },
      { x: 285, y: 510, width: 260, height: 22 },
      { x: 660, y: 145, width: 22, height: 170 },
      { x: 730, y: 365, width: 22, height: 170 },
    ];
    let glassBarriers = [
      { x: 465, y: 95, width: 20, height: 180 },
      { x: 465, y: 365, width: 20, height: 180 },
    ];
    let mirrors = [
      { x1: 335, y1: 230, x2: 375, y2: 270, rotationSpeed: 0.38 },
      { x1: 560, y1: 430, x2: 600, y2: 390, rotationSpeed: -0.27 },
      { x1: 658, y1: 185, x2: 658, y2: 275, wallMounted: true },
    ];
    let enemies = [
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
    let pressureSwitches = [
      { x: 120, y: 205, radius: 22, label: "A", activated: false },
      { x: 560, y: 455, radius: 22, label: "B", activated: false },
      { x: 835, y: 210, radius: 22, label: "C", activated: false },
    ];
    let mirrorChargeShards = [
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
    let timeBonuses = [
      { x: 300, y: 420, radius: 14, seconds: 15, collected: false },
      { x: 620, y: 340, radius: 14, seconds: 15, collected: false },
    ];
    let falseReflections = [
      { x1: 355, y1: 250, x2: 425, y2: 320, phase: 0 },
      { x1: 580, y1: 410, x2: 645, y2: 345, phase: Math.PI },
    ];
    let decoys = [
      { x: 405, y: 335, radius: 15, label: "DECOY" },
      { x: 700, y: 340, radius: 15, label: "DECOY" },
    ];

    if (!preset.useFinalChallenge) {
      walls = [...walls.slice(0, 5), ...preset.walls];
      glassBarriers = preset.glass;
      mirrors = preset.mirrors;
      enemies = preset.enemies.map((spawn, index) =>
        createEnemy(spawn, index, levelNumber, width, height)
      );
      pressureSwitches = preset.switches.map((pressureSwitch) => ({
        ...pressureSwitch,
        radius: 22,
        activated: false,
      }));
      mirrorChargeShards = preset.shards.map(([x, y]) => ({
        x,
        y,
        radius: 12,
        collected: false,
      }));
      timeBonuses = preset.bonuses.map((bonus) => ({
        ...bonus,
        radius: 14,
        collected: false,
      }));
      falseReflections = preset.falseReflections;
      decoys = preset.decoys;
    }

    const initialEnemyStates = enemies.map((enemy) => ({ ...enemy }));
    const tutorialMirrors = [levelPresets[0].mirrors[0]];
    const lever = { x: 835, y: 320, activated: false };
    const exitDoor = { x: width - 32, y: 265, width: 12, height: 110 };
    const colliders = [...walls, ...glassBarriers];
    const rayObstacles = [
      ...walls.map((rectangle) => ({ rectangle, type: "wall" })),
      ...glassBarriers.map((rectangle) => ({ rectangle, type: "glass" })),
    ];
    return {
      levelNumber,
      levelCount: levelPresets.length,
      title: preset.title,
      timeLimit: preset.timeLimit,
      walls,
      glassBarriers,
      mirrors,
      enemies,
      initialEnemyStates,
      tutorialMirrors,
      tutorialEnemies,
      banishedEnemies,
      pressureSwitches,
      mirrorChargeShards,
      timeBonuses,
      falseReflections,
      decoys,
      lever,
      exitDoor,
      colliders,
      rayObstacles,
    };
  }

  return { createLevel, levelCount: levelPresets.length };
})();
