// The screenshot scenes behind ?shot=cover|farm|kitchen|end. Each one plays
// the real rules forward from a fresh world with a simple autopilot (jump
// the fence, slide the line, sprint when the farmer closes in), so the frame
// is what a real run looks like — and the same seed always gives the same
// frame, because the world is seeded and the pilot is deterministic.
import { GROUND_Y, PLAYER_X, STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 6;
const FARM_SECONDS = 26;
const KITCHEN_SECONDS = 9;
const END_LIMIT_SECONDS = 600;

// How far ahead, in px, the pilot reads an obstacle before reacting.
const LOOKAHEAD = 300;

function autopilot(world) {
  const s = world.state;
  const f = world.farmer;
  let jump = false;
  let slide = false;
  let sprint = f.gap < 110 && s.stamina > 10;
  for (const ob of s.entities) {
    const sx = world.screenX(ob.wx);
    const ahead = sx - PLAYER_X;
    if (ahead < -40 || ahead > LOOKAHEAD) continue;
    if (ob.kind === 'corn' || ob.kind === 'goldcorn' || ob.kind === 'pie' || ob.kind === 'haystack' || ob.kind === 'mud') continue;
    if (ob.kind === 'line') {
      if (ahead < 130 && s.playerY <= 0) slide = true;
      continue;
    }
    if (ob.kind === 'knife' && ob.state !== 'stuck') continue;
    if (ob.kind === 'oven') {
      // The oven is wide: jump it late.
      if (ahead < 115 && s.playerY <= 0) jump = true;
      continue;
    }
    if (ahead < 150 && s.playerY <= 0) jump = true;
  }
  // (No double jump here: the pilot's single hops are timed to the gaps,
  // and a second hop mid-flight only overshoots the landing onto the next
  // obstacle. Human players still have the double jump on SPACE.)
  // A stuck knife right in front of the turkey: hop it.
  for (const ob of s.entities) {
    if (ob.kind !== 'knife' || !ob.stuck) continue;
    const ahead = world.screenX(ob.wx) - PLAYER_X;
    if (ahead > 0 && ahead < 120 && s.playerY <= 0) jump = true;
  }
  return { jump, slide, sprint };
}

function playSteps(world, seconds, pilot) {
  const events = {};
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const a = pilot ? autopilot(world) : { jump: false, slide: false, sprint: false };
    world.step(STEP, a, a.sprint, a.slide, events);
    if (world.state.over) break;
  }
}

// Set `world` to the named scene and return the screen to draw over it and
// the best score to show. Any unknown name is the cover.
export function stageShot(name, world) {
  world.reset();
  if (name === 'farm') {
    playSteps(world, FARM_SECONDS, true);
    // Stage the chase pressure the way a real close call looks.
    world.farmer.gap = 88;
    world.farmer.spotted = true;
    // Dress the frame with the props a real run throws at you — a fence,
    // a haystack, a bale and a pie in shot range, wherever the seeded run
    // did not already leave one there.
    const s = world.state;
    const put = (kind, sx, dims) => {
      const inFrame = s.entities.some((ob) => ob.kind === kind && Math.abs(world.screenX(ob.wx) - sx) < 130);
      if (!inFrame) {
        s.entities.push({ kind, taken: false, passed: false, near: false, cycle: 0.9, flameOn: false, wx: s.distance * 30 + (sx - PLAYER_X), ...dims });
      }
    };
    put('fence', 700, { y: GROUND_Y - 64, w: 26, h: 64 });
    put('haystack', 985, { y: GROUND_Y - 92, w: 100, h: 92 });
    put('bale', 1145, { y: GROUND_Y - 54, w: 54, h: 54 });
    put('pie', 590, { y: GROUND_Y - 120, w: 44, h: 34 });
    return { screen: SCREEN_PLAY, best: 1240 };
  }
  if (name === 'kitchen') {
    world.jumpTo(950);
    playSteps(world, KITCHEN_SECONDS, true);
    world.farmer.gap = 74;
    world.farmer.spotted = true;
    // Step on until the turkey is clear of any oven: the frame should catch
    // the escape past the oven, not the turkey standing inside it.
    const events = {};
    for (let i = 0; i < 90; i += 1) {
      const s = world.state;
      const nearOven = s.entities.some((ob) => ob.kind === 'oven' && Math.abs(world.screenX(ob.wx) + ob.w / 2 - PLAYER_X) < 150);
      if (!nearOven || s.over) break;
      const a = autopilot(world);
      world.step(STEP, a, a.sprint, a.slide, events);
    }
    // Guarantee an oven with its jet lit inside the frame.
    const s = world.state;
    const hasOven = s.entities.some((ob) => ob.kind === 'oven' && world.screenX(ob.wx) > 500 && world.screenX(ob.wx) < 1150);
    if (!hasOven) {
      const wx = s.distance * 30 + 620;
      s.entities.push({ kind: 'oven', wx, y: GROUND_Y - 96, w: 96, h: 96, passed: false, near: false, cycle: 0.9, flameOn: true });
    }
    // A line of towels on the right dresses the mid frame if the run did
    // not already leave one there.
    const hasLine = s.entities.some((ob) => ob.kind === 'line' && world.screenX(ob.wx) > 700 && world.screenX(ob.wx) < 1250);
    if (!hasLine) {
      s.entities.push({ kind: 'line', wx: s.distance * 30 + (1050 - PLAYER_X), y: GROUND_Y - 90, w: 90, h: 90, passed: false, near: false });
    }
    return { screen: SCREEN_PLAY, best: 1240 };
  }
  if (name === 'end') {
    playSteps(world, END_LIMIT_SECONDS, true);
    const over = world.state.over === 'escaped';
    return { screen: SCREEN_OVER, best: over ? world.state.score : 1240 };
  }
  for (let i = 0; i < START_SECONDS / STEP; i += 1) {
    world.setDemo(true);
    world.step(STEP, { jump: false, slide: false, sprint: false }, false, false, {});
  }
  world.setDemo(false);
  return { screen: SCREEN_TITLE, best: 1240 };
}
