// The game itself: the turkey's run, the obstacles, the pickups, the stages
// and the win/lose conditions. Everything advances in fixed 1/60 s steps
// from one seeded RNG stream, so a seed replays the same run.
import { ESCAPE_DISTANCE, FARMER, GROUND_Y, PHYSICS, PLAYER_X, STAGES, START_LIVES, STEP } from './config.js';
import { createFarmer, stepFarmer } from './farmer.js';

export const EVENT_HIT = 1;
export const EVENT_PICKUP = 2;
export const EVENT_SPOTTED = 4;
export const EVENT_HID = 8;
export const EVENT_OVER = 16;
export const EVENT_KNIFE = 32;
export const EVENT_NEAR = 64;

const PX_PER_M = 30;
const PLAYER_W = 46;
const PLAYER_H = 96;
const SLIDE_H = 40;

function stageIndex(distance) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (distance >= STAGES[i].from) return i;
  }
  return 0;
}

export function createWorld(random) {
  const world = {
    random,
    state: null,
    farmer: createFarmer(),
    best: 0,
  };

  function reset() {
    world.state = {
      time: 0,
      distance: 0,
      score: 0,
      scoreFrac: 0,
      lives: START_LIVES,
      stamina: PHYSICS.staminaMax,
      speed: PHYSICS.runSpeed,
      scroll: 0,
      playerY: 0,
      playerVy: 0,
      jumps: 0,
      slideTimer: 0,
      hurtTimer: 0,
      runPhase: 0,
      hiding: false,
      over: null,
      entities: [],
      spawnCursor: 900,
      popups: [],
      trauma: 0,
      hitstop: 0,
      demo: false,
    };
    world.farmer = createFarmer();
  }

  function popup(text, x, y) {
    // Stack simultaneous popups upward so they never print over each other.
    const stack = world.state.popups.length;
    world.state.popups.push({ text, x, y: y - stack * 26, t: 0, life: 1.1 });
  }

  function playerBox() {
    const s = world.state;
    const h = s.slideTimer > 0 ? SLIDE_H : PLAYER_H;
    const feetY = GROUND_Y - s.playerY;
    return { x: PLAYER_X - PLAYER_W / 2, y: feetY - h, w: PLAYER_W, h };
  }

  function screenX(wx) {
    return PLAYER_X + (wx - world.state.distance * PX_PER_M);
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function spawnPattern() {
    const s = world.state;
    const stage = stageIndex(s.distance);
    const r = world.random;
    const at = s.spawnCursor;
    const roll = r.next();
    if (stage === 0) {
      if (roll < 0.3) addObstacle('fence', at, 26, 64);
      else if (roll < 0.5) addObstacle('bale', at, 54, 54);
      else if (roll < 0.65) addObstacle('line', at, 90, 90);
      else if (roll < 0.8) addObstacle('mud', at, 110, 18);
      else if (roll < 0.9) addObstacle('haystack', at, 100, 92);
      else addKnife(at + 60);
      s.spawnCursor += r.range(340, 520);
    } else if (stage === 1) {
      if (roll < 0.24) addObstacle('fence', at, 26, 64);
      else if (roll < 0.42) addObstacle('bale', at, 54, 54);
      else if (roll < 0.58) addObstacle('line', at, 90, 90);
      else if (roll < 0.72) addKnife(at + 40);
      else if (roll < 0.84) addObstacle('mud', at, 110, 18);
      else if (roll < 0.92) addObstacle('haystack', at, 100, 92);
      else addObstacle('fence', at, 26, 64);
      s.spawnCursor += r.range(340, 460);
    } else {
      if (roll < 0.3) addObstacle('oven', at, 96, 96);
      else if (roll < 0.52) addKnife(at + 40);
      else if (roll < 0.68) addObstacle('line', at, 90, 90);
      else if (roll < 0.84) addObstacle('bale', at, 54, 54);
      else addObstacle('fence', at, 26, 64);
      s.spawnCursor += r.range(320, 420);
    }
    // A corn trail after most patterns, sometimes a golden corn or pie.
    if (r.next() < 0.55) {
      const base = at + r.range(120, 200);
      for (let i = 0; i < 3; i += 1) {
        s.entities.push({ kind: 'corn', wx: base + i * 44, y: GROUND_Y - 120 - (i === 1 ? 36 : 0), w: 26, h: 44, taken: false });
      }
    } else if (r.next() < 0.14) {
      s.entities.push({ kind: 'goldcorn', wx: at + 150, y: GROUND_Y - 170, w: 30, h: 52, taken: false });
    } else if (r.next() < 0.12) {
      s.entities.push({ kind: 'pie', wx: at + 150, y: GROUND_Y - 120, w: 44, h: 34, taken: false });
    }
  }

  function addObstacle(kind, wx, w, h) {
    world.state.entities.push({ kind, wx, y: GROUND_Y - h, w, h, passed: false, near: false, cycle: world.random.range(0, 2.4), flameOn: false });
  }

  function addKnife(wx) {
    world.state.entities.push({ kind: 'knife', wx, y: GROUND_Y - 430, w: 18, h: 58, state: 'telegraph', timer: 0.45, vy: 0, stuck: false, passed: false, near: false });
  }

  function obstacleBox(ob) {
    const x = screenX(ob.wx);
    if (ob.kind === 'oven') {
      return { x, y: GROUND_Y - ob.h, w: ob.w, h: ob.h };
    }
    if (ob.kind === 'line') {
      // The bar + laundry hang high: a sliding turkey (40 px) slips under,
      // a standing one (96 px) does not.
      return { x, y: GROUND_Y - 90, w: ob.w, h: 34 };
    }
    if (ob.kind === 'knife') {
      return { x: x - 4, y: ob.y, w: ob.w + 8, h: ob.stuck ? 42 : ob.h };
    }
    return { x, y: ob.y, w: ob.w, h: ob.h };
  }

  function flameBox(ob) {
    const x = screenX(ob.wx);
    // The visible jet is taller than the hitbox: a narrow escape stays fair.
    return { x: x + 10, y: GROUND_Y - 138, w: ob.w - 20, h: 42 };
  }

  function step(dt, actions, sprintHeld, slideHeld, events) {
    const s = world.state;
    const f = world.farmer;
    s.time += dt;
    if (s.hitstop > 0) {
      s.hitstop -= dt;
      return;
    }
    if (s.demo) {
      s.runPhase += dt * 9;
      s.scroll += 90 * dt;
      return;
    }
    const stage = stageIndex(s.distance);
    const inKitchen = stage === 2;

    // --- sprint + stamina
    const wantSprint = sprintHeld && s.stamina > 5 && !s.hiding;
    if (wantSprint) s.stamina = Math.max(0, s.stamina - PHYSICS.staminaDrain * dt);
    else s.stamina = Math.min(PHYSICS.staminaMax, s.stamina + PHYSICS.staminaRegen * dt);
    let speed = wantSprint ? PHYSICS.sprintSpeed : PHYSICS.runSpeed;
    speed += stage * 18;
    if (s.hurtTimer > 0) speed *= 0.8;
    if (s.hiding) speed = 0;
    s.speed = speed;

    // --- mud slows the turkey (the farmer closes in)
    const pbox = playerBox();
    let inMud = false;
    for (const ob of s.entities) {
      if (ob.kind === 'mud' && overlaps(pbox, { x: screenX(ob.wx), y: GROUND_Y - 18, w: ob.w, h: 18 })) inMud = true;
    }
    if (inMud) s.speed *= 0.55;

    // --- jump / double jump / slide
    const grounded = s.playerY <= 0;
    if (actions.jump && !s.hiding) {
      if (grounded) {
        s.playerVy = PHYSICS.jumpVelocity;
        s.jumps = 1;
        s.playerY = 0.5;
        events.jump = true;
      } else if (s.jumps < 2) {
        s.playerVy = PHYSICS.doubleJumpVelocity;
        s.jumps = 2;
        events.jump = true;
      }
    }
    if (slideHeld && grounded && !s.hiding) s.slideTimer = PHYSICS.slideTime;
    else if (s.slideTimer > 0) s.slideTimer -= dt;
    if (actions.slide && grounded && !s.hiding) s.slideTimer = PHYSICS.slideTime;

    // --- vertical physics
    if (!grounded || s.playerVy !== 0) {
      s.playerVy += PHYSICS.gravity * dt;
      s.playerY -= s.playerVy * dt;
      if (s.playerY <= 0) {
        s.playerY = 0;
        s.playerVy = 0;
        s.jumps = 0;
      }
    }
    s.runPhase += dt * (speed / 34);
    if (s.hurtTimer > 0) s.hurtTimer -= dt;
    if (s.trauma > 0) s.trauma = Math.max(0, s.trauma - dt * 1.6);

    // --- distance + score
    const prevDist = s.distance;
    s.distance += (s.speed * dt) / PX_PER_M;
    s.scroll = s.distance * PX_PER_M;
    s.scoreFrac += (s.speed * dt) / PX_PER_M;
    if (s.scoreFrac >= 1) {
      s.score += Math.floor(s.scoreFrac);
      s.scoreFrac -= Math.floor(s.scoreFrac);
    }

    // --- hide: press H beside a haystack
    if (actions.hide && !s.hiding && grounded) {
      for (const ob of s.entities) {
        if (ob.kind === 'haystack' && Math.abs(screenX(ob.wx) + ob.w / 2 - PLAYER_X) < 150) {
          s.hiding = true;
          events.hid = true;
          break;
        }
      }
    }

    // --- farmer AI
    const prevFarmerState = f.state;
    stepFarmer(f, dt, s.speed, s.hiding, inKitchen, s.hurtTimer > 0);
    if (prevFarmerState === 'search' && f.state === 'chase' && s.hiding) {
      s.hiding = false;
      s.score += 25;
      popup('HIDDEN! +25', PLAYER_X - 40, GROUND_Y - 170);
    }
    if (f.spotted && !s.spottedShown) {
      s.spottedShown = true;
      events.spotted = true;
      popup('SPOTTED!', PLAYER_X - 60, GROUND_Y - 200);
    }
    if (!f.spotted) s.spottedShown = false;
    if (f.gap <= FARMER.catchGap + 1) {
      s.over = 'caught';
      events.over = true;
      return;
    }

    // --- spawn ahead, cull behind
    while (s.spawnCursor < s.distance * PX_PER_M + 1500) spawnPattern();
    s.entities = s.entities.filter((ob) => screenX(ob.wx) + ob.w > -80);

    // --- knives fall, ovens cycle
    for (const ob of s.entities) {
      if (ob.kind === 'knife') {
        if (ob.state === 'telegraph') {
          // The knife only starts its drop once the turkey is close: it is a
          // threat to a turkey that slows down, and a stuck blade to hop for
          // one that keeps running.
          if (screenX(ob.wx) - PLAYER_X < 700) ob.timer -= dt;
          if (ob.timer <= 0) {
            ob.state = 'falling';
            events.knife = true;
          }
        } else if (ob.state === 'falling') {
          ob.vy += 2600 * dt;
          ob.y += ob.vy * dt;
          if (ob.y >= GROUND_Y - 42) {
            ob.y = GROUND_Y - 42;
            ob.state = 'stuck';
            ob.stuck = true;
            s.trauma = Math.min(1, s.trauma + 0.25);
          }
        }
      } else if (ob.kind === 'oven') {
        ob.cycle += dt;
        if (ob.cycle >= 2.4) ob.cycle -= 2.4;
        ob.flameOn = ob.cycle >= 0.4 && ob.cycle <= 1.3;
      }
    }

    // --- collisions + pickups
    const box = playerBox();
    const invuln = s.hurtTimer > 0;
    for (const ob of s.entities) {
      if (ob.taken) continue;
      if (ob.kind === 'corn' || ob.kind === 'goldcorn' || ob.kind === 'pie') {
        const pb = { x: screenX(ob.wx) - ob.w / 2, y: ob.y - ob.h / 2, w: ob.w, h: ob.h };
        if (overlaps(box, pb)) {
          ob.taken = true;
          const pts = ob.kind === 'corn' ? 10 : ob.kind === 'goldcorn' ? 50 : 25;
          s.score += pts;
          events.pickup = true;
          popup(`+${pts}`, screenX(ob.wx) - 10, ob.y - 60);
        }
        continue;
      }
      if (ob.kind === 'haystack' || ob.kind === 'mud') continue;
      const obox = obstacleBox(ob);
      if (!ob.passed && screenX(ob.wx) + ob.w < PLAYER_X - PLAYER_W / 2) {
        ob.passed = true;
        if (ob.near) {
          s.score += 5;
          events.near = true;
          popup('CLOSE! +5', PLAYER_X - 30, GROUND_Y - 190);
        }
      }
      if (!invuln && overlaps(box, obox)) {
        // A jump that is clearing the top by a hair counts as a near miss, not a hit.
        if (box.y + box.h <= obox.y + 12 && s.playerVy < 0) {
          ob.near = true;
          continue;
        }
        s.lives -= 1;
        s.hurtTimer = PHYSICS.hurtInvuln;
        s.hitstop = 0.07;
        s.trauma = 1;
        f.gap = Math.max(FARMER.catchGap + 30, f.gap - 30);
        events.hit = true;
        popup('OUCH!', PLAYER_X - 30, GROUND_Y - 180);
        if (s.lives <= 0) {
          s.over = 'caught';
          events.over = true;
          return;
        }
        continue;
      }
      // Near-miss watch: overlapping horizontally while clearing vertically.
      if (!ob.passed && box.x < obox.x + obox.w && box.x + box.w > obox.x) {
        if (box.y + box.h <= obox.y + 34) ob.near = true;
      }
      if (ob.kind === 'oven' && ob.flameOn && !invuln) {
        if (overlaps(box, flameBox(ob))) {
          s.lives -= 1;
          s.hurtTimer = PHYSICS.hurtInvuln;
          s.hitstop = 0.07;
          s.trauma = 1;
          f.gap = Math.max(FARMER.catchGap + 30, f.gap - 30);
          events.hit = true;
          popup('BURNED!', PLAYER_X - 40, GROUND_Y - 180);
          if (s.lives <= 0) {
            s.over = 'caught';
            events.over = true;
            return;
          }
        }
      }
    }

    // --- popups age
    for (const p of s.popups) p.t += dt;
    s.popups = s.popups.filter((p) => p.t < p.life);

    // --- escape?
    if (s.distance >= ESCAPE_DISTANCE) {
      s.over = 'escaped';
      events.over = true;
    }
  }

  function jumpTo(distance) {
    const s = world.state;
    s.distance = distance;
    s.scroll = distance * PX_PER_M;
    // Score is one point a metre, so a staged late run must carry the
    // points its distance already earned, or the HUD contradicts itself.
    s.score = Math.floor(distance);
    s.scoreFrac = 0;
    s.entities = [];
    s.spawnCursor = distance * PX_PER_M + 500;
  }

  reset();
  return {
    get state() {
      return world.state;
    },
    get farmer() {
      return world.farmer;
    },
    reset,
    step,
    jumpTo,
    stageIndex: () => stageIndex(world.state.distance),
    playerBox,
    screenX,
    setDemo(on) {
      world.state.demo = on;
    },
  };
}
