// Shared constants for Turkey Run: one autumn palette drives the sky, the
// ground, the HUD and the characters, so every screen reads as one game.
export const VIEW_W = 1280;
export const VIEW_H = 800;
export const GROUND_Y = 648;
export const STEP = 1 / 60;
export const BEST_KEY = 'turkey-run-best';
export const ESCAPE_DISTANCE = 1200; // metres to the kitchen back door
export const START_LIVES = 3;
export const PLAYER_X = 340; // the turkey's fixed screen x while running

// Stage bands by distance (metres): the farmyard, the pumpkin patch, the kitchen.
export const STAGES = [
  { name: 'THE FARMYARD', from: 0, to: 350, sky: 0 },
  { name: 'THE PUMPKIN PATCH', from: 350, to: 800, sky: 1 },
  { name: 'THE KITCHEN', from: 800, to: ESCAPE_DISTANCE, sky: 2 },
];

export const PALETTE = {
  skyTop: ['#7d4a8c', '#8a4f7e', '#5d3a5e'],
  skyMid: ['#e07840', '#e88a4a', '#c96a3a'],
  skyLow: ['#f7b733', '#f2a93b', '#e8a33c'],
  sun: '#ffd97a',
  hillFar: ['#8a5a7d', '#7d5270', '#6b4a63'],
  hillNear: ['#6e4a3a', '#64422f', '#4a3226'],
  ground: ['#a5673a', '#96603a', '#5d3a26'],
  grass: ['#7d9b3a', '#6f8f33', '#4a5e22'],
  barn: '#a03d2d',
  barnRoof: '#6e2b20',
  pumpkin: '#e07820',
  cream: '#fff3d6',
  ink: '#2e1a12',
  danger: '#d92b1f',
  gold: '#ffc93c',
};

export const PHYSICS = {
  gravity: 2600,
  jumpVelocity: -980,
  doubleJumpVelocity: -820,
  runSpeed: 340,
  sprintSpeed: 470,
  slideTime: 0.55,
  staminaMax: 100,
  staminaDrain: 34,
  staminaRegen: 22,
  hurtInvuln: 1.4,
  hurtKnock: 150,
};

export const FARMER = {
  startGap: 260, // px behind the turkey when the run begins
  catchGap: 26, // gap at or below this = caught
  baseSpeed: 318,
  chaseBoost: 30, // extra speed while the turkey is hurt or slow
  searchTime: 1.7, // seconds the farmer hunts a haystack before giving up
  kitchenBoost: 26, // extra speed in the kitchen stage
};
