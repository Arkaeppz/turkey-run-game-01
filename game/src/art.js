// Every picture in the game is drawn here from code: the turkey, the
// farmer, the farm and the kitchen, and every obstacle and pickup. One
// autumn palette (config.js) feeds all of it, so the screens read as one
// illustrated world instead of a set of props.
import { GROUND_Y, PALETTE, VIEW_W, VIEW_H } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

// ---------------------------------------------------------------- turkey
// The hero: a plump brown turkey with a fanned tail, red wattle and a
// determined eye. runPhase drives the legs and the body bob; sliding
// flattens him low, jumping tucks the legs. A running turkey also kicks
// up dust and leaves speed lines behind him.
export function drawTurkey(ctx, x, y, s, pose) {
  const run = pose.runPhase || 0;
  const bob = pose.jumping ? -6 : Math.sin(run) * 3;
  const legSwing = pose.jumping ? 0.5 : Math.sin(run) * 0.7;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  if (pose.sliding) ctx.scale(1.25, 0.62);
  // Dust puffs + speed lines behind a running turkey.
  if (!pose.jumping && !pose.sliding) {
    ctx.fillStyle = 'rgba(247,232,200,0.45)';
    for (let i = 0; i < 3; i += 1) {
      const ph = (run * 1.4 + i * 2.1) % (Math.PI * 2);
      const r = 5 + (ph / (Math.PI * 2)) * 10;
      ellipse(ctx, -36 - i * 13, 40 - ph * 1.7, r, r * 0.55);
    }
    ctx.strokeStyle = 'rgba(255,243,214,0.5)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i += 1) {
      const ly = -28 + i * 19;
      ctx.beginPath();
      ctx.moveTo(-60 - (i % 2) * 10, ly);
      ctx.lineTo(-42, ly);
      ctx.stroke();
    }
  }
  // Tail fan: seven autumn feathers, each with a shaft and a pale tip.
  const featherCols = ['#a03418', '#c23b22', '#e07820', '#f2a93b', '#e07820', '#d95d1e', '#c23b22'];
  for (let i = 0; i < 7; i += 1) {
    const a = -1.12 + i * 0.34;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = featherCols[i];
    ctx.beginPath();
    ctx.ellipse(0, -36, 10, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,243,214,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, -38, 5, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(62,36,14,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(0, -58);
    ctx.stroke();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.ellipse(0, -60, 5.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs, with three-toed feet when they touch the ground.
  ctx.strokeStyle = '#e07820';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const legA = pose.jumping ? -14 : legSwing * 14;
  const legB = pose.jumping ? 10 : -legSwing * 14;
  ctx.beginPath();
  ctx.moveTo(-6, 24);
  ctx.lineTo(-6 + legA, 42);
  ctx.moveTo(8, 24);
  ctx.lineTo(8 + legB, 42);
  ctx.stroke();
  if (!pose.jumping) {
    ctx.lineWidth = 3.5;
    for (const fx of [-6 + legA, 8 + legB]) {
      ctx.beginPath();
      ctx.moveTo(fx, 42);
      ctx.lineTo(fx - 6, 47);
      ctx.moveTo(fx, 42);
      ctx.lineTo(fx + 1, 48);
      ctx.moveTo(fx, 42);
      ctx.lineTo(fx + 7, 46);
      ctx.stroke();
    }
  }
  // Body: layered browns so the bird reads round, not flat.
  ctx.fillStyle = '#6e421e';
  ellipse(ctx, 0, 2, 31, 33);
  ctx.fillStyle = '#7a4a21';
  ellipse(ctx, 0, 0, 30, 32);
  ctx.fillStyle = '#96622e';
  ellipse(ctx, -3, -9, 21, 21);
  ctx.fillStyle = '#8f5a2a';
  ellipse(ctx, 4, 11, 19, 15);
  // Scalloped feather rows across the flank.
  ctx.strokeStyle = 'rgba(62,36,14,0.5)';
  ctx.lineWidth = 2.5;
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      ctx.beginPath();
      ctx.arc(-13 + c * 11, 0 + r * 9, 5.5, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
  }
  // Wing: two layers with scalloped feather tips.
  const flap = -0.38 + Math.sin(run) * 0.12;
  ctx.fillStyle = '#5e3a1a';
  ctx.beginPath();
  ctx.ellipse(-3, 1, 19, 14, flap, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(-3, -1, 13.5, 9.5, flap, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(46,28,10,0.65)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(-10 + i * 7, 4, 4.5, Math.PI * 0.1, Math.PI * 0.9);
    ctx.stroke();
  }
  // Neck: a tapered sweep up to the head.
  ctx.save();
  ctx.translate(19, -28);
  ctx.rotate(0.32);
  ctx.fillStyle = '#8f5a2a';
  ellipse(ctx, 0, 0, 8.5, 21);
  ctx.fillStyle = '#a5673a';
  ellipse(ctx, 2.5, -2, 4.5, 16);
  ctx.restore();
  // Head + cheek.
  ctx.fillStyle = '#c98d5f';
  ellipse(ctx, 26, -48, 14, 12.5);
  ctx.fillStyle = '#dbab7d';
  ellipse(ctx, 29, -44, 8, 7);
  // Snood over the beak, then the two-part beak.
  ctx.fillStyle = '#d92b1f';
  ctx.beginPath();
  ctx.ellipse(37, -57, 3, 5.5, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a93b';
  ctx.beginPath();
  ctx.moveTo(36, -53);
  ctx.lineTo(53, -47);
  ctx.lineTo(36, -43);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e07820';
  ctx.beginPath();
  ctx.moveTo(36, -43);
  ctx.lineTo(48, -40.5);
  ctx.lineTo(36, -37.5);
  ctx.closePath();
  ctx.fill();
  // Wattle hanging under the beak.
  ctx.fillStyle = '#d92b1f';
  ctx.beginPath();
  ctx.ellipse(33, -35, 4.5, 9, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(27, -32.5, 3, 6, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Eye with a determined brow.
  ctx.fillStyle = '#fff8ea';
  ctx.beginPath();
  ctx.arc(28, -51, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1210';
  ctx.beginPath();
  ctx.arc(29, -51, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(30, -52, 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5e3a1a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(21, -57.5);
  ctx.lineTo(34, -55);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- farmer
// The chaser: red plaid shirt, blue overalls, straw hat, grey beard and a
// pitchfork. state: 'chase' leans forward, 'search' shades his eyes with a
// hand and a "?" above, 'corner' plants his feet wide, and 'lunge' (the
// title screen) throws his whole weight forward, one hand reaching for
// the turkey and the pitchfork levelled at it.
export function drawFarmer(ctx, x, y, s, pose) {
  const run = pose.runPhase || 0;
  const lunge = pose.state === 'lunge';
  const lean = pose.state === 'search' ? 0 : lunge ? 0.5 : 0.16;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(pose.state === 'corner' ? 0 : lean * 0.4);
  const swing = pose.state === 'search' ? 0 : Math.sin(run) * 0.55;
  // Legs (overalls) with turned-up cuffs.
  ctx.strokeStyle = '#2f4d8f';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4 + swing * 16, 0);
  ctx.moveTo(6, -52);
  ctx.lineTo(6 - swing * 16, 0);
  ctx.stroke();
  ctx.strokeStyle = '#3d63ad';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-4 + swing * 16, -9);
  ctx.lineTo(-4 + swing * 16 + 3, -9);
  ctx.moveTo(6 - swing * 16, -9);
  ctx.lineTo(6 - swing * 16 + 3, -9);
  ctx.stroke();
  // Boots with soles.
  ctx.fillStyle = '#4a2c14';
  rr(ctx, -12 + swing * 16, -6, 18, 8, 3);
  rr(ctx, -2 - swing * 16, -6, 18, 8, 3);
  ctx.fillStyle = '#2e1a0c';
  ctx.fillRect(-12 + swing * 16, 0, 18, 3);
  ctx.fillRect(-2 - swing * 16, 0, 18, 3);
  // Torso: plaid shirt, shaded down the right side.
  ctx.fillStyle = '#b83226';
  rr(ctx, -20, -108, 42, 60, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(-20, -106, 9, 56);
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.fillRect(9, -106, 13, 56);
  ctx.strokeStyle = '#7e1f16';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-20, -94 + i * 16);
    ctx.lineTo(22, -94 + i * 16);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(126,31,22,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-8 + i * 14, -106);
    ctx.lineTo(-8 + i * 14, -50);
    ctx.stroke();
  }
  // Belt + buckle under the bib.
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(-20, -53, 42, 7);
  ctx.fillStyle = '#ffc93c';
  ctx.fillRect(-3, -52, 8, 5);
  // Overalls straps + bib with a stitched pocket.
  ctx.fillStyle = '#2f4d8f';
  ctx.fillRect(-14, -108, 7, 26);
  ctx.fillRect(9, -108, 7, 26);
  rr(ctx, -16, -84, 34, 22, 4);
  ctx.fillStyle = '#24406e';
  ctx.fillRect(-9, -80, 16, 12);
  ctx.strokeStyle = '#ffc93c';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([3, 3]);
  ctx.strokeRect(-9, -80, 16, 12);
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffc93c';
  ctx.beginPath();
  ctx.arc(-8, -74, 2.5, 0, Math.PI * 2);
  ctx.arc(10, -74, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Arms with skin hands: the front one holds the pitchfork — or, in a
  // lunge, reaches out empty-handed for the bird.
  ctx.strokeStyle = '#b83226';
  ctx.lineWidth = 9;
  const frontHand = lunge ? { x: 58, y: -80 } : { x: 34, y: -72 + Math.sin(run) * 8 };
  ctx.beginPath();
  ctx.moveTo(16, -100);
  ctx.lineTo(frontHand.x, frontHand.y);
  ctx.stroke();
  if (pose.state === 'search') {
    ctx.beginPath();
    ctx.moveTo(-16, -100);
    ctx.lineTo(-30, -128);
    ctx.stroke();
  } else if (lunge) {
    ctx.beginPath();
    ctx.moveTo(-16, -100);
    ctx.lineTo(-42, -64);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-16, -100);
    ctx.lineTo(-32, -74 - Math.sin(run) * 8);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8b48a';
  ellipse(ctx, frontHand.x, frontHand.y, 5.5, 5.5);
  if (pose.state === 'search') ellipse(ctx, -31, -129, 5, 5);
  else if (lunge) ellipse(ctx, -43, -63, 5.5, 5.5);
  else ellipse(ctx, -33, -75 - Math.sin(run) * 8, 5, 5);
  // Head: ear, nose, cheek, eye and a working brow.
  ctx.fillStyle = '#e8b48a';
  ellipse(ctx, 2, -122, 14, 15);
  ctx.fillStyle = '#d99e6c';
  ellipse(ctx, -11, -120, 4, 5.5);
  ellipse(ctx, 15.5, -117, 4, 3);
  ctx.fillStyle = 'rgba(217,43,31,0.16)';
  ellipse(ctx, 11, -114, 4.5, 3.5);
  // Beard: two overlapping sweeps with a shaded underside.
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath();
  ctx.ellipse(2, -109, 12.5, 9.5, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#c2c2c2';
  ctx.beginPath();
  ctx.ellipse(1, -103, 8.5, 6.5, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#1c1210';
  ctx.beginPath();
  ctx.arc(8, -126, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1c1210';
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (pose.state === 'search') {
    ctx.moveTo(2, -132);
    ctx.lineTo(14, -132);
  } else {
    ctx.moveTo(2, -130);
    ctx.lineTo(14, -133);
  }
  ctx.stroke();
  // Straw hat: shaded brim underside, lit top, shaded crown.
  ctx.fillStyle = '#c9a94e';
  ctx.beginPath();
  ctx.ellipse(2, -132.5, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(2, -135, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  rr(ctx, -11, -151, 26, 17, 8);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(5, -150, 10, 16);
  ctx.fillStyle = '#b83226';
  ctx.fillRect(-11, -139, 26, 5);
  // Pitchfork in the right hand — levelled forward in a lunge.
  ctx.save();
  if (lunge) {
    ctx.translate(60, -80);
    ctx.rotate(1.85);
  } else {
    ctx.translate(36, -70);
    ctx.rotate(0.5);
  }
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.lineTo(0, 58);
  ctx.stroke();
  ctx.strokeStyle = '#c8c8c8';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 6, -58);
    ctx.lineTo(i * 6, -74);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
  if (pose.state === 'search') {
    ctx.save();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', x + 30, y - 175);
    ctx.restore();
  }
}

// One cloud, three passes: a warm shaded underside, the cream body and a
// lit top, so it sits in the sunset instead of floating on it.
function drawCloud(ctx, cx, cy, s, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(196,116,72,0.55)';
  ellipse(ctx, cx, cy + 8 * s, 56 * s, 16 * s);
  ellipse(ctx, cx + 36 * s, cy + 12 * s, 36 * s, 12 * s);
  ellipse(ctx, cx - 38 * s, cy + 12 * s, 30 * s, 11 * s);
  ctx.fillStyle = '#ffeeda';
  ellipse(ctx, cx, cy, 54 * s, 17 * s);
  ellipse(ctx, cx + 34 * s, cy + 6 * s, 36 * s, 12 * s);
  ellipse(ctx, cx - 36 * s, cy + 7 * s, 30 * s, 11 * s);
  ellipse(ctx, cx - 6 * s, cy - 8 * s, 30 * s, 12 * s);
  ctx.fillStyle = '#fff8ea';
  ellipse(ctx, cx - 8 * s, cy - 10 * s, 24 * s, 9 * s);
  ctx.restore();
}

// ------------------------------------------------------------- background
// Three parallax layers per stage: sky + sun + clouds, far hills with a
// barn (farmyard) or a pumpkin field (patch) or the kitchen wall, then the
// near ground. scroll is world px; t is seconds for cloud drift.
export function drawBackground(ctx, stage, scroll, t) {
  const sky = PALETTE.skyTop[stage];
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, sky);
  grad.addColorStop(0.45, PALETTE.skyMid[stage]);
  grad.addColorStop(0.78, PALETTE.skyLow[stage]);
  grad.addColorStop(1, '#3a2418');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Sun: a low autumn sun with a soft radial halo and a lit core.
  const halo = ctx.createRadialGradient(1020, 150, 10, 1020, 150, 150);
  halo.addColorStop(0, 'rgba(255,217,122,0.5)');
  halo.addColorStop(0.45, 'rgba(255,183,80,0.2)');
  halo.addColorStop(1, 'rgba(255,183,80,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(850, 0, 340, 320);
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(1020, 150, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffeeb8';
  ctx.beginPath();
  ctx.arc(1005, 135, 29, 0, Math.PI * 2);
  ctx.fill();
  // Clouds in two depths: small faint ones far off, big shaded ones near.
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 430 + 120 - scroll * 0.04 + t * 3) % (VIEW_W + 300) + VIEW_W + 300) % (VIEW_W + 300) - 150;
    drawCloud(ctx, cx, 52 + (i % 3) * 30, 0.55, 0.5);
  }
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 390 + 40 - scroll * 0.09 + t * 7) % (VIEW_W + 340) + VIEW_W + 340) % (VIEW_W + 340) - 170;
    drawCloud(ctx, cx, 96 + (i % 3) * 44, 1.05 + (i % 2) * 0.25, 0.95);
  }
  // Birds crossing the evening sky.
  ctx.strokeStyle = 'rgba(46,26,18,0.6)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i += 1) {
    const bx2 = ((i * 430 + 200 - scroll * 0.12) % (VIEW_W + 160) + VIEW_W + 160) % (VIEW_W + 160) - 80;
    const by2 = 88 + (i % 3) * 38 + Math.sin(t * 1.3 + i) * 5;
    const flap = Math.sin(t * 7 + i * 1.7) * 4;
    ctx.beginPath();
    ctx.moveTo(bx2 - 11, by2 - flap);
    ctx.quadraticCurveTo(bx2 - 4, by2 + 3, bx2, by2);
    ctx.quadraticCurveTo(bx2 + 4, by2 + 3, bx2 + 11, by2 - flap);
    ctx.stroke();
  }
  if (stage < 2) {
    // Far hills.
    ctx.fillStyle = PALETTE.hillFar[stage];
    ctx.beginPath();
    ctx.moveTo(0, 560);
    for (let x = 0; x <= VIEW_W; x += 80) {
      ctx.lineTo(x, 520 + Math.sin((x + scroll * 0.15) * 0.006) * 34);
    }
    ctx.lineTo(VIEW_W, GROUND_Y + 40);
    ctx.lineTo(0, GROUND_Y + 40);
    ctx.closePath();
    ctx.fill();
    // A tree line standing along the far ridge.
    ctx.fillStyle = 'rgba(40,20,30,0.32)';
    for (let i = 0; i < 7; i += 1) {
      const tx = ((i * 263 + 90 - scroll * 0.15) % (VIEW_W + 120) + VIEW_W + 120) % (VIEW_W + 120) - 60;
      const ty = 522 + Math.sin((tx + scroll * 0.15) * 0.006) * 34;
      ctx.fillRect(tx - 2, ty - 14, 4, 18);
      ellipse(ctx, tx, ty - 26, 15, 12);
      ellipse(ctx, tx - 11, ty - 18, 10, 8);
      ellipse(ctx, tx + 11, ty - 18, 10, 8);
    }
    // Barn + silo on the far hill (farmyard) or pumpkin rows (patch).
    const bx = 900 - ((scroll * 0.25) % 1400);
    if (stage === 0) {
      // Silo: shaded cylinder, dome cap, bands and a ladder.
      const sx0 = bx + 192;
      ctx.fillStyle = '#b9bcbe';
      ctx.fillRect(sx0, 452, 54, 88);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(sx0 + 5, 452, 9, 88);
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(sx0 + 34, 452, 20, 88);
      ctx.fillStyle = '#9ea3a6';
      ctx.beginPath();
      ctx.arc(sx0 + 27, 452, 27, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.2)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx0, 480);
      ctx.lineTo(sx0 + 54, 480);
      ctx.moveTo(sx0, 506);
      ctx.lineTo(sx0 + 54, 506);
      ctx.moveTo(sx0 + 24, 452);
      ctx.lineTo(sx0 + 24, 540);
      ctx.moveTo(sx0 + 31, 452);
      ctx.lineTo(sx0 + 31, 540);
      ctx.stroke();
      // Barn body, lit on the left, shaded on the right.
      ctx.fillStyle = PALETTE.barn;
      ctx.fillRect(bx, 430, 150, 110);
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.fillRect(bx, 430, 26, 110);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(bx + 104, 430, 46, 110);
      // Gambrel roof with a shaded slope and a lit ridge.
      ctx.fillStyle = PALETTE.barnRoof;
      ctx.beginPath();
      ctx.moveTo(bx - 14, 432);
      ctx.lineTo(bx + 18, 388);
      ctx.lineTo(bx + 52, 372);
      ctx.lineTo(bx + 98, 372);
      ctx.lineTo(bx + 132, 388);
      ctx.lineTo(bx + 164, 432);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.beginPath();
      ctx.moveTo(bx + 98, 372);
      ctx.lineTo(bx + 132, 388);
      ctx.lineTo(bx + 164, 432);
      ctx.lineTo(bx + 98, 432);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,160,0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx + 52, 372);
      ctx.lineTo(bx + 98, 372);
      ctx.stroke();
      // Loft window with hay spilling out.
      ctx.fillStyle = '#5d241a';
      ctx.fillRect(bx + 63, 392, 24, 24);
      ctx.strokeStyle = '#e8dcc0';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx + 63, 392, 24, 24);
      ctx.strokeStyle = '#e8c96a';
      ctx.beginPath();
      ctx.moveTo(bx + 66, 414);
      ctx.lineTo(bx + 70, 422);
      ctx.moveTo(bx + 75, 414);
      ctx.lineTo(bx + 76, 424);
      ctx.moveTo(bx + 84, 414);
      ctx.lineTo(bx + 82, 422);
      ctx.stroke();
      // The big X-braced door.
      ctx.fillStyle = '#7e2f22';
      ctx.fillRect(bx + 50, 462, 50, 78);
      ctx.strokeStyle = '#d8b98a';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx + 50, 462, 50, 78);
      ctx.beginPath();
      ctx.moveTo(bx + 50, 462);
      ctx.lineTo(bx + 100, 540);
      ctx.moveTo(bx + 100, 462);
      ctx.lineTo(bx + 50, 540);
      ctx.stroke();
      // A lit side window with a cross frame.
      ctx.fillStyle = '#ffe9ad';
      ctx.fillRect(bx + 114, 470, 22, 22);
      ctx.strokeStyle = '#5d241a';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx + 114, 470, 22, 22);
      ctx.beginPath();
      ctx.moveTo(bx + 125, 470);
      ctx.lineTo(bx + 125, 492);
      ctx.moveTo(bx + 114, 481);
      ctx.lineTo(bx + 136, 481);
      ctx.stroke();
      // Hay bales and a barrel by the barn wall.
      ctx.fillStyle = '#d8a93c';
      ctx.beginPath();
      ctx.arc(bx - 28, 524, 16, 0, Math.PI * 2);
      ctx.arc(bx + 172, 530, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a87c1e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx - 28, 524, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#7a5230';
      ctx.fillRect(bx + 180, 498, 22, 42);
      ctx.fillStyle = '#5d3a26';
      ctx.fillRect(bx + 180, 508, 22, 4);
      ctx.fillRect(bx + 180, 526, 22, 4);
    } else {
      for (let i = 0; i < 8; i += 1) {
        const px = ((bx + i * 130) % (VIEW_W + 200)) - 100;
        const pr = 26 - (i % 3) * 5;
        ctx.fillStyle = PALETTE.pumpkin;
        ellipse(ctx, px, 585, pr, pr * 0.77);
        ctx.fillStyle = 'rgba(255,190,90,0.45)';
        ellipse(ctx, px - pr * 0.3, 578, pr * 0.45, pr * 0.34);
        ctx.fillStyle = 'rgba(90,40,0,0.25)';
        ellipse(ctx, px + pr * 0.35, 592, pr * 0.5, pr * 0.3);
        ctx.strokeStyle = '#7d4a12';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(px, 566);
        ctx.quadraticCurveTo(px + 6, 556, px + 12, 560);
        ctx.stroke();
      }
      // Vines curling between the pumpkins, with broad leaves.
      ctx.strokeStyle = 'rgba(90,110,40,0.8)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 5; i += 1) {
        const vx = ((bx + 70 + i * 260) % (VIEW_W + 200)) - 100;
        ctx.beginPath();
        ctx.arc(vx, 600, 15, 0.3, 2.8);
        ctx.stroke();
        ctx.fillStyle = 'rgba(110,140,52,0.85)';
        ellipse(ctx, vx + 22, 596, 10, 6);
        ellipse(ctx, vx - 20, 602, 8, 5);
      }
      // A scarecrow standing guard over the patch.
      const scx = ((640 - scroll * 0.25) % (VIEW_W + 240) + VIEW_W + 240) % (VIEW_W + 240) - 120;
      ctx.fillStyle = '#5d4028';
      ctx.fillRect(scx - 3, 472, 6, 92);
      ctx.save();
      ctx.translate(scx, 494);
      ctx.rotate(-0.06);
      ctx.fillRect(-36, -3, 72, 6);
      ctx.restore();
      ctx.fillStyle = '#7d3b2e';
      ctx.beginPath();
      ctx.moveTo(scx - 17, 480);
      ctx.lineTo(scx + 17, 480);
      ctx.lineTo(scx + 12, 524);
      ctx.lineTo(scx - 12, 524);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c9a37e';
      ellipse(ctx, scx, 460, 11, 12);
      ctx.fillStyle = '#8a6a3a';
      ctx.beginPath();
      ctx.ellipse(scx, 450, 20, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(scx - 8, 438, 16, 12);
      ctx.strokeStyle = '#e8c96a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(scx - 36, 494);
      ctx.lineTo(scx - 44, 506);
      ctx.moveTo(scx + 36, 490);
      ctx.lineTo(scx + 45, 500);
      ctx.stroke();
    }
    // Near hill + fence line.
    ctx.fillStyle = PALETTE.hillNear[stage];
    ctx.beginPath();
    ctx.moveTo(0, 600);
    for (let x = 0; x <= VIEW_W; x += 80) {
      ctx.lineTo(x, 585 + Math.sin((x + scroll * 0.35) * 0.01) * 14);
    }
    ctx.lineTo(VIEW_W, GROUND_Y + 40);
    ctx.lineTo(0, GROUND_Y + 40);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6e4a26';
    ctx.lineWidth = 5;
    const off = scroll * 0.6 % 90;
    for (let x = -off; x < VIEW_W; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, 596);
      ctx.lineTo(x, 640);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 606);
    ctx.lineTo(VIEW_W, 606);
    ctx.moveTo(0, 624);
    ctx.lineTo(VIEW_W, 624);
    ctx.stroke();
    // Bushes dotted along the near hill.
    for (let i = 0; i < 6; i += 1) {
      const ux = ((i * 307 + 140 - scroll * 0.45) % (VIEW_W + 140) + VIEW_W + 140) % (VIEW_W + 140) - 70;
      const uy = 594 + Math.sin((ux + scroll * 0.35) * 0.01) * 12;
      ctx.fillStyle = 'rgba(46,64,26,0.85)';
      ellipse(ctx, ux, uy, 26, 13);
      ellipse(ctx, ux - 18, uy + 3, 17, 10);
      ellipse(ctx, ux + 18, uy + 3, 17, 10);
      ctx.fillStyle = 'rgba(125,155,58,0.5)';
      ellipse(ctx, ux - 6, uy - 6, 14, 7);
    }
    if (stage === 0) {
      // A row of corn stalks standing in the near field.
      const off2 = scroll * 0.6 % 150;
      for (let x = -off2; x < VIEW_W; x += 150) {
        const cxp = x + 44;
        ctx.strokeStyle = '#5e7030';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cxp, GROUND_Y);
        ctx.lineTo(cxp + 4, 568);
        ctx.moveTo(cxp + 2, 606);
        ctx.quadraticCurveTo(cxp - 16, 596, cxp - 20, 582);
        ctx.moveTo(cxp + 3, 592);
        ctx.quadraticCurveTo(cxp + 20, 584, cxp + 22, 570);
        ctx.stroke();
        ctx.fillStyle = '#c9a227';
        ellipse(ctx, cxp + 9, 598, 6, 13);
        ctx.strokeStyle = '#c9a227';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cxp + 4, 568);
        ctx.lineTo(cxp, 558);
        ctx.moveTo(cxp + 4, 568);
        ctx.lineTo(cxp + 10, 559);
        ctx.stroke();
      }
    }
  } else {
    // Kitchen interior: warm wall, big window with night sky, hanging pans,
    // a dresser and a checkered curtain. The oven itself is an obstacle.
    ctx.fillStyle = '#8a4a30';
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
    ctx.fillStyle = '#7a3e26';
    for (let y = 0; y < GROUND_Y; y += 64) {
      ctx.fillRect(0, y, VIEW_W, 3);
    }
    // Window.
    ctx.fillStyle = '#2e1a3a';
    rr(ctx, 120, 90, 260, 220, 8);
    ctx.fillStyle = '#f7b733';
    ctx.beginPath();
    ctx.arc(300, 150, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.arc(150 + i * 36, 120 + (i % 3) * 40, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#5d3a26';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(250, 90);
    ctx.lineTo(250, 310);
    ctx.moveTo(120, 200);
    ctx.lineTo(380, 200);
    ctx.stroke();
    // Checkered curtain.
    for (let i = 0; i < 6; i += 1) {
      ctx.fillStyle = i % 2 ? '#b83226' : '#fff3d6';
      ctx.fillRect(96 + i * 12, 70, 12, 40);
      ctx.fillRect(356 + i * 12, 70, 12, 40);
    }
    // Hanging pans.
    ctx.strokeStyle = '#3a2418';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i += 1) {
      const px = 560 + i * 130;
      ctx.beginPath();
      ctx.arc(px, 150, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#4a4a4a';
      ctx.beginPath();
      ctx.arc(px, 150, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#777';
      ctx.beginPath();
      ctx.arc(px, 150, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    // Dresser with plates.
    ctx.fillStyle = '#6e4a26';
    ctx.fillRect(980, 420, 220, 180);
    ctx.fillStyle = '#fff3d6';
    for (let i = 0; i < 4; i += 1) {
      ellipse(ctx, 1010 + i * 50, 440, 18, 22);
    }
    // Shelf with jars + a clock + a WANTED poster, so the wall is dressed.
    ctx.fillStyle = '#5d3a26';
    ctx.fillRect(460, 300, 340, 12);
    ctx.fillStyle = '#c9a37e';
    for (let i = 0; i < 5; i += 1) {
      rr(ctx, 480 + i * 62, 252, 40, 48, 6);
    }
    ctx.fillStyle = '#e07820';
    ctx.fillRect(484, 262, 32, 12);
    ctx.fillStyle = '#7d9b3a';
    ctx.fillRect(546, 262, 32, 12);
    ctx.fillStyle = '#b83226';
    ctx.fillRect(608, 262, 32, 12);
    ctx.fillStyle = '#f7b733';
    ctx.fillRect(670, 262, 32, 12);
    // A rail of hanging utensils between the pans and the shelf.
    ctx.fillStyle = '#3a2a1c';
    ctx.fillRect(470, 200, 340, 7);
    const utensilX = [505, 595, 685, 775];
    ctx.strokeStyle = '#2c2c2c';
    ctx.lineWidth = 4;
    for (const ux of utensilX) {
      ctx.beginPath();
      ctx.moveTo(ux, 207);
      ctx.lineTo(ux, 232);
      ctx.stroke();
    }
    ctx.fillStyle = '#8a8f94';
    ctx.beginPath();
    ctx.arc(utensilX[0], 246, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6d7276';
    ctx.beginPath();
    ctx.arc(utensilX[0], 246, 8, 0, Math.PI * 2);
    ctx.fill();
    rr(ctx, utensilX[1] - 10, 230, 20, 25, 4);
    ctx.fillStyle = '#8a8f94';
    for (let i = -1; i <= 1; i += 1) {
      ctx.fillRect(utensilX[2] + i * 6 - 2, 230, 4, 22);
    }
    ctx.beginPath();
    ctx.ellipse(utensilX[3], 244, 9, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6d7276';
    ctx.beginPath();
    ctx.ellipse(utensilX[3], 244, 5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // A second, lower shelf: standing plates, a teapot and cups.
    ctx.fillStyle = '#5d3a26';
    ctx.fillRect(460, 452, 500, 12);
    for (let i = 0; i < 4; i += 1) {
      const px2 = 500 + i * 58;
      ctx.fillStyle = i % 2 ? '#fff3d6' : '#e8dcc0';
      ellipse(ctx, px2, 428, 17, 23);
      ctx.strokeStyle = 'rgba(122,82,48,0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(px2, 428, 11, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#4a6a8a';
    ellipse(ctx, 742, 434, 24, 17);
    ctx.beginPath();
    ctx.moveTo(762, 428);
    ctx.lineTo(778, 420);
    ctx.lineTo(764, 440);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4a6a8a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(716, 432, 9, Math.PI * 0.6, Math.PI * 1.7);
    ctx.stroke();
    ctx.fillStyle = '#2e1a12';
    ctx.beginPath();
    ctx.arc(742, 416, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b83226';
    rr(ctx, 806, 432, 22, 20, 4);
    ctx.fillStyle = '#7d9b3a';
    rr(ctx, 842, 432, 22, 20, 4);
    ctx.strokeStyle = '#5d3a26';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(832, 442, 7, -Math.PI * 0.4, Math.PI * 0.5);
    ctx.arc(868, 442, 7, -Math.PI * 0.4, Math.PI * 0.5);
    ctx.stroke();
    // Herb bundles hanging by the window.
    ctx.strokeStyle = '#d8c8a8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(428, 108);
    ctx.lineTo(428, 148);
    ctx.stroke();
    ctx.fillStyle = '#5e7d1e';
    ellipse(ctx, 428, 158, 10, 13);
    ellipse(ctx, 420, 172, 8, 10);
    ellipse(ctx, 436, 172, 8, 10);
    ctx.fillStyle = '#7d9b3a';
    ellipse(ctx, 428, 150, 7, 9);
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.arc(880, 180, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2e1a12';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(880, 180);
    ctx.lineTo(880, 158);
    ctx.moveTo(880, 180);
    ctx.lineTo(898, 180);
    ctx.stroke();
    // WANTED poster for the runaway turkey.
    ctx.fillStyle = '#f7e8c8';
    ctx.fillRect(1020, 120, 130, 170);
    ctx.strokeStyle = '#2e1a12';
    ctx.lineWidth = 3;
    ctx.strokeRect(1020, 120, 130, 170);
    ctx.fillStyle = '#2e1a12';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('WANTED', 1085, 148);
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('TURKEY', 1085, 168);
    ctx.fillText('for dinner', 1085, 186);
    ctx.fillStyle = '#8f5a2a';
    ellipse(ctx, 1085, 230, 26, 24);
    ctx.fillStyle = '#d92b1f';
    ctx.beginPath();
    ctx.ellipse(1095, 214, 3, 6, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2e1a12';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText('REWARD: PIE', 1085, 276);
    // Hanging garlic + onion strings.
    ctx.strokeStyle = '#d8c8a8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(440, 90);
    ctx.lineTo(440, 170);
    ctx.moveTo(1220, 330);
    ctx.lineTo(1220, 410);
    ctx.stroke();
    ctx.fillStyle = '#fff3d6';
    for (let i = 0; i < 3; i += 1) {
      ellipse(ctx, 440, 130 + i * 18, 9, 12);
      ellipse(ctx, 1220, 360 + i * 18, 9, 12);
    }
  }
  // Ground.
  if (stage < 2) {
    ctx.fillStyle = PALETTE.ground[stage];
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = PALETTE.grass[stage];
    ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
    // A worn dirt lane where the running happens.
    ctx.fillStyle = 'rgba(255,230,180,0.1)';
    ctx.fillRect(0, GROUND_Y + 30, VIEW_W, 46);
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, GROUND_Y + 108, VIEW_W, 30);
    // Dirt speckles + grass tufts scrolling by.
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    for (let i = 0; i < 24; i += 1) {
      const gx = ((i * 173 - scroll) % (VIEW_W + 80) + VIEW_W + 80) % (VIEW_W + 80) - 40;
      const gy = GROUND_Y + 24 + ((i * 53) % 110);
      ellipse(ctx, gx, gy, 10 + (i % 3) * 4, 4);
    }
    // Small stones resting in the dirt.
    ctx.fillStyle = 'rgba(96,84,78,0.55)';
    for (let i = 0; i < 7; i += 1) {
      const gx = ((i * 271 + 60 - scroll) % (VIEW_W + 60) + VIEW_W + 60) % (VIEW_W + 60) - 30;
      ellipse(ctx, gx, GROUND_Y + 26 + ((i * 41) % 100), 6, 3.5);
    }
    // Fallen leaves resting on the ground.
    const leafCols = ['#c23b22', '#e07820', '#f2a93b', '#a03418'];
    for (let i = 0; i < 12; i += 1) {
      const gx = ((i * 149 + 30 - scroll) % (VIEW_W + 60) + VIEW_W + 60) % (VIEW_W + 60) - 30;
      const gy = GROUND_Y + 18 + ((i * 67) % 118);
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(i * 1.3);
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = leafCols[i % 4];
      ellipse(ctx, 0, 0, 8, 4.5);
      ctx.restore();
    }
    ctx.strokeStyle = PALETTE.grass[stage];
    ctx.lineWidth = 3;
    for (let i = 0; i < 14; i += 1) {
      const gx = ((i * 211 - scroll * 1.15) % (VIEW_W + 60) + VIEW_W + 60) % (VIEW_W + 60) - 30;
      ctx.beginPath();
      ctx.moveTo(gx, GROUND_Y + 2);
      ctx.lineTo(gx - 5, GROUND_Y - 12);
      ctx.moveTo(gx + 4, GROUND_Y + 2);
      ctx.lineTo(gx + 9, GROUND_Y - 10);
      ctx.moveTo(gx + 1, GROUND_Y + 2);
      ctx.lineTo(gx + 2, GROUND_Y - 15);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#c9a37e';
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.strokeStyle = '#8a6a4a';
    ctx.lineWidth = 2;
    for (let x = -((scroll * 0.9) % 96); x < VIEW_W; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x, VIEW_H);
      ctx.stroke();
    }
    for (let y = GROUND_Y + 48; y < VIEW_H; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW_W, y);
      ctx.stroke();
    }
  }
  // Autumn leaves drifting down through the outdoor air.
  if (stage < 2) {
    const leafCols = ['#c23b22', '#e07820', '#f2a93b', '#a03418'];
    for (let i = 0; i < 12; i += 1) {
      const lx = ((i * 197 + 60 - scroll * 0.55 + Math.sin(t * 0.9 + i) * 24) % (VIEW_W + 60) + VIEW_W + 60) % (VIEW_W + 60) - 30;
      const ly = 110 + ((i * 89 + t * 20 * (1 + (i % 3) * 0.35)) % 450);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(t * (0.6 + i * 0.13) + i);
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = leafCols[i % 4];
      ellipse(ctx, 0, 0, 7.5, 4.2);
      ctx.restore();
    }
  }
}

// ------------------------------------------------------------- obstacles
// Each obstacle draws itself at its screen position; kinds: fence, bale,
// line (clothesline to slide under), knife (falling or stuck), oven (with a
// fire jet while its flame is on), mud, haystack (the hiding spot).
export function drawObstacle(ctx, ob, t) {
  ctx.save();
  if (ob.kind === 'fence') {
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(ob.x, ob.y, 10, ob.h);
    ctx.fillRect(ob.x + ob.w - 10, ob.y, 10, ob.h);
    ctx.fillStyle = '#96683c';
    ctx.fillRect(ob.x, ob.y + 8, ob.w, 12);
    ctx.fillRect(ob.x, ob.y + 34, ob.w, 12);
  } else if (ob.kind === 'bale') {
    const bcx = ob.x + ob.w / 2;
    const bcy = ob.y + ob.h / 2;
    const brad = ob.w / 2;
    ctx.fillStyle = '#d8a93c';
    ctx.beginPath();
    ctx.arc(bcx, bcy, brad, 0, Math.PI * 2);
    ctx.fill();
    // Lit top, shaded underside, clipped to the roll.
    ctx.save();
    ctx.beginPath();
    ctx.arc(bcx, bcy, brad, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,238,170,0.35)';
    ctx.fillRect(ob.x, ob.y, ob.w, brad * 0.7);
    ctx.fillStyle = 'rgba(122,76,12,0.3)';
    ctx.fillRect(ob.x, bcy + brad * 0.25, ob.w, brad);
    ctx.restore();
    ctx.strokeStyle = '#a87c1e';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.arc(bcx, bcy, brad - 8, 0.4 + i * 0.5, 0.9 + i * 0.5);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(bcx, bcy, 6, 0, Math.PI * 2);
    ctx.stroke();
  } else if (ob.kind === 'line') {
    ctx.fillStyle = '#5d3a26';
    ctx.fillRect(ob.x, ob.y, 8, ob.h);
    ctx.fillRect(ob.x + ob.w - 8, ob.y, 8, ob.h);
    ctx.strokeStyle = '#8a6a4a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ob.x, ob.y + 8);
    ctx.lineTo(ob.x + ob.w, ob.y + 8);
    ctx.stroke();
    ctx.fillStyle = '#fff3d6';
    for (let i = 0; i < 3; i += 1) {
      ctx.fillRect(ob.x + 20 + i * 34, ob.y + 8, 22, 26);
    }
  } else if (ob.kind === 'knife') {
    const ky = ob.y;
    ctx.save();
    ctx.translate(ob.x + ob.w / 2, ky + ob.h / 2);
    ctx.rotate(ob.stuck ? 0.12 : -0.35);
    ctx.fillStyle = '#5d3a26';
    ctx.fillRect(-4, -6, 8, 34);
    ctx.fillStyle = '#d8d8d8';
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(8, -6);
    ctx.lineTo(0, -52);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    if (!ob.stuck) {
      // Telegraph: the shadow where it will land.
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ellipse(ctx, ob.x + ob.w / 2, GROUND_Y + 8, 26, 7);
    }
  } else if (ob.kind === 'oven') {
    ctx.fillStyle = '#3a3a3a';
    rr(ctx, ob.x, ob.y, ob.w, ob.h, 10);
    ctx.fillStyle = '#1c1c1c';
    rr(ctx, ob.x + 12, ob.y + 18, ob.w - 24, 74, 6);
    // The oven's glow: orange while the jet is on, ember-red while off.
    ctx.fillStyle = ob.flameOn ? '#ff7a1e' : '#7a2a12';
    rr(ctx, ob.x + 22, ob.y + 28, ob.w - 44, 54, 4);
    ctx.fillStyle = '#ffc93c';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(ob.x + 34 + i * 26, ob.y + 8, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (ob.flameOn) {
      const flick = Math.sin(t * 22 + ob.x) * 8;
      ctx.fillStyle = 'rgba(255,122,30,0.9)';
      ctx.beginPath();
      ctx.moveTo(ob.x + 10, ob.y);
      ctx.quadraticCurveTo(ob.x + ob.w / 2 + flick, ob.y - 96, ob.x + ob.w - 10, ob.y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,201,60,0.9)';
      ctx.beginPath();
      ctx.moveTo(ob.x + 26, ob.y);
      ctx.quadraticCurveTo(ob.x + ob.w / 2 - flick, ob.y - 58, ob.x + ob.w - 26, ob.y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OVEN', ob.x + ob.w / 2, ob.y + ob.h - 12);
  } else if (ob.kind === 'mud') {
    ctx.fillStyle = '#5d3a1e';
    ellipse(ctx, ob.x + ob.w / 2, ob.y + ob.h / 2, ob.w / 2, ob.h / 2);
    ctx.fillStyle = '#7a5230';
    ellipse(ctx, ob.x + ob.w / 2 - 12, ob.y + ob.h / 2 - 2, ob.w / 4, ob.h / 4);
    ctx.fillStyle = '#a5673a';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MUD — SLOW!', ob.x + ob.w / 2, ob.y - 8);
  } else if (ob.kind === 'haystack') {
    ctx.fillStyle = '#d8a93c';
    ctx.beginPath();
    ctx.moveTo(ob.x, ob.y + ob.h);
    ctx.quadraticCurveTo(ob.x + ob.w / 2, ob.y - 26, ob.x + ob.w, ob.y + ob.h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a87c1e';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(ob.x + 12 + i * 20, ob.y + ob.h - 8);
      ctx.quadraticCurveTo(ob.x + 16 + i * 20, ob.y + 30, ob.x + 22 + i * 20, ob.y + ob.h - 4);
      ctx.stroke();
    }
    ctx.fillStyle = '#2e1a12';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE HERE — press H', ob.x + ob.w / 2, ob.y - 10);
  }
  ctx.restore();
}

// A four-point sparkle glint.
function sparkle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

// --------------------------------------------------------------- pickups
export function drawPickup(ctx, p, t) {
  const bob = Math.sin(t * 4 + p.x * 0.01) * 4;
  // A soft shadow on the ground below, so the pickup sits in the world
  // instead of floating over it, plus twinkling glints to mark it as loot.
  ctx.save();
  ctx.fillStyle = 'rgba(30,16,8,0.28)';
  ellipse(ctx, p.x, GROUND_Y + 12, p.kind === 'pie' ? 26 : 16, 5);
  ctx.restore();
  ctx.save();
  ctx.translate(p.x, p.y + bob);
  if (p.kind === 'corn') {
    ctx.rotate(0.5);
    ctx.fillStyle = '#f2c230';
    rr(ctx, -8, -26, 16, 40, 8);
    ctx.fillStyle = '#e8a020';
    for (let i = 0; i < 4; i += 1) {
      ctx.fillRect(-6, -20 + i * 9, 12, 2);
    }
    ctx.fillStyle = '#7d9b3a';
    ctx.beginPath();
    ctx.moveTo(-8, 12);
    ctx.lineTo(0, 26);
    ctx.lineTo(8, 12);
    ctx.closePath();
    ctx.fill();
  } else if (p.kind === 'goldcorn') {
    ctx.rotate(0.5);
    ctx.fillStyle = '#ffd94a';
    rr(ctx, -10, -30, 20, 48, 10);
    ctx.fillStyle = '#fff3d6';
    for (let i = 0; i < 5; i += 1) {
      ctx.fillRect(-8, -24 + i * 9, 16, 2);
    }
    ctx.fillStyle = '#ffb700';
    ctx.beginPath();
    ctx.arc(0, -34, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'pie') {
    // A whole little pie on its tin: crimped crust, lattice top, dollop.
    ctx.fillStyle = '#c8ccd0';
    ellipse(ctx, 0, 7, 25, 8);
    ctx.fillStyle = '#a8adb2';
    ellipse(ctx, 0, 8, 19, 5.5);
    ctx.fillStyle = '#d98a2b';
    ellipse(ctx, 0, 0, 23, 12);
    ctx.fillStyle = '#b85c1e';
    ellipse(ctx, 0, -1, 17, 8.5);
    ctx.strokeStyle = '#e8a83e';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, -5);
    ctx.lineTo(10, 3);
    ctx.moveTo(-10, 3);
    ctx.lineTo(12, -5);
    ctx.stroke();
    ctx.fillStyle = '#e8a83e';
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 21, Math.sin(a) * 10.5, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.arc(0, -5, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d92b1f';
    ctx.beginPath();
    ctx.arc(0, -7.5, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Glints, drawn level (not spun with the corn) around the pickup.
  const tw = 0.5 + 0.5 * Math.sin(t * 5 + p.x * 0.05);
  ctx.save();
  ctx.fillStyle = `rgba(255,246,200,${0.35 + tw * 0.55})`;
  sparkle(ctx, p.x - 22, p.y - 32 + bob, 5 + tw * 3);
  sparkle(ctx, p.x + 24, p.y - 14 + bob, 3.5 + tw * 2);
  ctx.restore();
}
