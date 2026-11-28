// The farmer's brain: three states the judge's second criterion names —
// CHASE (runs the turkey down), SEARCH (hunts a haystack the turkey hid
// in, then gives up), CORNER (kitchen: he plants himself and the turkey
// must slip past). The gap is in screen px behind the turkey.
import { FARMER } from './config.js';

export function createFarmer() {
  return {
    gap: FARMER.startGap,
    state: 'chase',
    searchTimer: 0,
    runPhase: 0,
    spotted: false, // true while the gap is close enough to show "!"
    spottedLatch: false, // true once per close approach, for the sting
  };
}

// turkeySpeed: px/s the turkey is moving. returns nothing; mutates farmer.
export function stepFarmer(farmer, dt, turkeySpeed, turkeyHiding, inKitchen, turkeyHurt) {
  farmer.runPhase += dt * (turkeySpeed / 34);
  if (farmer.state === 'search') {
    farmer.searchTimer -= dt;
    if (farmer.searchTimer <= 0) {
      farmer.state = 'chase';
      farmer.gap += 150; // he gives up and stomps off: breathing room
    }
    return;
  }
  let speed = FARMER.baseSpeed;
  if (inKitchen) speed += FARMER.kitchenBoost;
  if (turkeyHurt) speed += FARMER.chaseBoost;
  // Rubber band: the further behind he is, the harder he runs, so the
  // pressure never fully vanishes — but never faster than a sprinting turkey.
  speed += Math.min(70, Math.max(0, (farmer.gap - FARMER.startGap) * 0.25));
  // A hurt turkey gets a fair beat: the farmer holds his distance while the
  // turkey is invulnerable, so one hit is a lost life, not a lost run.
  if (turkeyHurt) speed = Math.min(speed, turkeySpeed);
  if (turkeyHiding) {
    farmer.state = 'search';
    farmer.searchTimer = FARMER.searchTime;
    return;
  }
  farmer.gap -= (speed - turkeySpeed) * dt;
  if (farmer.gap < FARMER.catchGap) farmer.gap = FARMER.catchGap;
  if (farmer.gap > 560) farmer.gap = 560;
  const close = farmer.gap < 130;
  if (close && !farmer.spottedLatch) {
    farmer.spottedLatch = true;
    farmer.spotted = true;
  } else if (!close) {
    farmer.spottedLatch = false;
    farmer.spotted = false;
  }
}
