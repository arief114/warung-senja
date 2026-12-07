// Painted scenes, drawn in code: the sky shifts from dusk orange to night blue as the
// dusk meter drains, and each of the 3 scenes has its own backdrop, props and characters.
import { FIELD, NARA_POS, PALETTE } from './config.js';

function lerp(a, b, t) { return a + (b - a) * t; }
function mixColor(c1, c2, t) {
  const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const [r1, g1, b1] = p(c1);
  const [r2, g2, b2] = p(c2);
  return `rgb(${Math.round(lerp(r1, r2, t))},${Math.round(lerp(g1, g2, t))},${Math.round(lerp(b1, b2, t))})`;
}

/** 0 = full dusk, 1 = full night. */
export function duskPhase(game) {
  return 1 - game.duskLeft / 180;
}

export function paintSky(ctx, game) {
  const t = duskPhase(game);
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  g.addColorStop(0, mixColor(PALETTE.duskSkyTop, PALETTE.nightSkyTop, t));
  g.addColorStop(0.55, mixColor(PALETTE.duskSkyMid, PALETTE.nightSkyMid, t));
  g.addColorStop(1, mixColor(PALETTE.duskSkyBot, PALETTE.nightSkyBot, t));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, 430);
  // Sun sinking, moon rising.
  const sunY = 120 + t * 260;
  ctx.globalAlpha = Math.max(0, 1 - t * 1.6);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(1050, sunY, 46, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  if (t > 0.45) {
    ctx.globalAlpha = (t - 0.45) * 1.6;
    ctx.fillStyle = '#f1faee';
    ctx.beginPath(); ctx.arc(220, 90, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = mixColor(PALETTE.nightSkyTop, PALETTE.nightSkyTop, 0);
    ctx.beginPath(); ctx.arc(232, 82, 26, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Stars fade in as night falls.
  if (t > 0.3) {
    ctx.fillStyle = '#ffffff';
    const stars = [[80, 60], [300, 40], [480, 90], [640, 50], [820, 70], [980, 40], [1160, 90], [150, 130], [560, 130], [900, 140]];
    ctx.globalAlpha = (t - 0.3) * 1.2;
    for (const [x, y] of stars) { ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  // Distant rooftops silhouette.
  ctx.fillStyle = mixColor('#5b2d5e', '#0d1330', t);
  ctx.beginPath();
  ctx.moveTo(0, 430); ctx.lineTo(0, 380); ctx.lineTo(120, 380); ctx.lineTo(160, 350); ctx.lineTo(260, 350);
  ctx.lineTo(300, 385); ctx.lineTo(520, 385); ctx.lineTo(560, 360); ctx.lineTo(700, 360); ctx.lineTo(740, 390);
  ctx.lineTo(1000, 390); ctx.lineTo(1040, 355); ctx.lineTo(1160, 355); ctx.lineTo(1200, 385); ctx.lineTo(1280, 385);
  ctx.lineTo(1280, 430); ctx.closePath(); ctx.fill();
}

function ground(ctx, game, color) {
  const t = duskPhase(game);
  ctx.fillStyle = mixColor(color, '#1a2233', t * 0.7);
  ctx.fillRect(0, 430, FIELD.width, 290);
}

function stringLights(ctx, game) {
  const t = duskPhase(game);
  ctx.strokeStyle = '#3a2b1f';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(60, 60); ctx.quadraticCurveTo(640, 130, 1220, 60); ctx.stroke();
  for (let i = 0; i < 9; i += 1) {
    const x = 120 + i * 130;
    const y = 60 + Math.sin((i / 8) * Math.PI) * 42;
    const glow = 0.5 + t * 0.5;
    ctx.globalAlpha = glow;
    ctx.fillStyle = ['#ffd166', '#ff8fab', '#8ecae6'][i % 3];
    ctx.beginPath(); ctx.arc(x, y + 14, 7, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = glow * 0.35;
    ctx.beginPath(); ctx.arc(x, y + 14, 16, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function paintLamp(ctx, game, x, y, lit) {
  // Hanging oil lamp: pole, chain, glass, flame + glow when lit.
  ctx.strokeStyle = '#3a2b1f';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y - 46); ctx.lineTo(x, y - 8); ctx.stroke();
  if (lit) {
    const g = ctx.createRadialGradient(x, y + 18, 4, x, y + 18, 150);
    g.addColorStop(0, 'rgba(255,223,107,0.55)');
    g.addColorStop(1, 'rgba(255,223,107,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y + 18, 150, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(x - 22, y - 10, 44, 8);
  ctx.fillStyle = lit ? '#ffe9a8' : '#8d99ae';
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 2); ctx.lineTo(x + 16, y - 2); ctx.lineTo(x + 10, y + 34); ctx.lineTo(x - 10, y + 34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(x - 12, y + 34, 24, 6);
  if (lit) {
    ctx.fillStyle = '#ff9f1c';
    ctx.beginPath(); ctx.ellipse(x, y + 16, 6, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.ellipse(x, y + 18, 3, 7, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function paintStall(ctx, game) {
  // The warung: striped awning, wooden counter, jars, hanging lamp, tables.
  const t = duskPhase(game);
  // Awning
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#e63946' : '#fff3e0';
    ctx.fillRect(240 + i * 100, 150, 100, 46);
  }
  ctx.fillStyle = mixColor('#8b5a2b', '#3a2b1f', t * 0.5);
  ctx.fillRect(240, 196, 800, 10);
  // Counter
  ctx.fillStyle = mixColor('#a4713b', '#5b3a1e', t * 0.5);
  ctx.fillRect(280, 420, 720, 130);
  ctx.fillStyle = mixColor('#7a4f27', '#402a14', t * 0.5);
  ctx.fillRect(280, 420, 720, 14);
  // Jars on the counter (kerupuk jar glows when it is the pickup)
  ctx.fillStyle = '#f4d35e';
  ctx.fillRect(880, 380, 70, 60);
  ctx.fillStyle = '#fff3e0';
  ctx.fillRect(880, 380, 70, 12);
  ctx.fillStyle = '#e07a5f';
  ctx.fillRect(760, 390, 50, 50);
  ctx.fillStyle = '#8ecae6';
  ctx.fillRect(660, 395, 44, 45);
  // Hanging lamp over the stall
  paintLamp(ctx, game, 645, 130, game.flags.lampLit);
  // Tables with stools
  for (const [tx] of [[1030], [180]]) {
    ctx.fillStyle = mixColor('#a4713b', '#5b3a1e', t * 0.5);
    ctx.fillRect(tx, 480, 130, 12);
    ctx.fillRect(tx + 56, 492, 16, 70);
    ctx.fillStyle = mixColor('#e07a5f', '#7a3a2e', t * 0.4);
    ctx.fillRect(tx - 14, 540, 40, 26);
    ctx.fillRect(tx + 104, 540, 40, 26);
  }
  // Sign (hidden on the title / end screens, where big text sits over it).
  if (game.screen === 'play' || game.screen === 'paused') {
    ctx.fillStyle = '#2a1f2e';
    ctx.fillRect(480, 210, 320, 54);
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 3;
    ctx.strokeRect(480, 210, 320, 54);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WARUNG SENJA', 640, 248);
    ctx.textAlign = 'left';
  }
}

function paintGarden(ctx, game) {
  const t = duskPhase(game);
  // Fence
  ctx.fillStyle = mixColor('#8b5a2b', '#4a2f16', t * 0.5);
  for (let x = 40; x < 1280; x += 90) ctx.fillRect(x, 400, 14, 130);
  ctx.fillRect(0, 420, 1280, 10);
  ctx.fillRect(0, 480, 1280, 10);
  // Mango tree
  ctx.fillStyle = mixColor('#6b4226', '#3a2412', t * 0.5);
  ctx.fillRect(185, 300, 42, 230);
  ctx.fillStyle = mixColor('#2d6a4f', '#173b2a', t * 0.5);
  for (const [x, y, r] of [[150, 270, 70], [230, 240, 80], [290, 290, 60], [120, 320, 50]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffb703';
  for (const [x, y] of [[170, 300], [240, 280], [200, 250], [280, 320]]) {
    ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
  }
  // Jasmine pot (the wick hides under it)
  ctx.fillStyle = '#b5651d';
  ctx.beginPath(); ctx.moveTo(380, 470); ctx.lineTo(480, 470); ctx.lineTo(465, 540); ctx.lineTo(395, 540); ctx.closePath(); ctx.fill();
  ctx.fillStyle = mixColor('#2d6a4f', '#173b2a', t * 0.5);
  for (const [x, y] of [[400, 460], [430, 440], [460, 460], [415, 430], [445, 425]]) {
    ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#fff';
  for (const [x, y] of [[408, 448], [438, 432], [452, 452]]) {
    ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
  }
  // Bushes + path
  ctx.fillStyle = mixColor('#40916c', '#1f4d33', t * 0.5);
  for (const [x, y, r] of [[700, 540, 46], [1080, 530, 52], [980, 560, 40]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = mixColor('#c9a876', '#6b5636', t * 0.5);
  ctx.beginPath(); ctx.ellipse(640, 610, 420, 26, 0, 0, Math.PI * 2); ctx.fill();
}

function paintShed(ctx, game) {
  const t = duskPhase(game);
  // Wooden walls
  ctx.fillStyle = mixColor('#7a5230', '#3f2a17', t * 0.5);
  ctx.fillRect(0, 0, 1280, 430);
  ctx.fillStyle = mixColor('#6b4226', '#33200f', t * 0.5);
  for (let x = 0; x < 1280; x += 110) ctx.fillRect(x, 0, 8, 430);
  ctx.fillRect(0, 200, 1280, 8);
  // Window with dusk light
  ctx.fillStyle = '#2a1f2e';
  ctx.fillRect(120, 90, 180, 160);
  const wg = ctx.createLinearGradient(120, 90, 300, 250);
  wg.addColorStop(0, mixColor('#ff9a3d', '#0b1035', t));
  wg.addColorStop(1, mixColor('#7b2d8b', '#2c3e6b', t));
  ctx.fillStyle = wg;
  ctx.fillRect(132, 102, 156, 136);
  ctx.fillStyle = '#2a1f2e';
  ctx.fillRect(204, 102, 12, 136);
  ctx.fillRect(132, 164, 156, 12);
  // Shelf with jars
  ctx.fillStyle = mixColor('#a4713b', '#5b3a1e', t * 0.5);
  ctx.fillRect(620, 300, 420, 14);
  ctx.fillStyle = '#8ecae6'; ctx.fillRect(660, 250, 46, 50);
  ctx.fillStyle = '#e07a5f'; ctx.fillRect(740, 255, 40, 45);
  ctx.fillStyle = '#f4d35e'; ctx.fillRect(820, 245, 52, 55);
  // Oil can
  ctx.fillStyle = '#4a6fa5';
  ctx.fillRect(470, 460, 70, 70);
  ctx.fillStyle = '#35557f';
  ctx.fillRect(470, 460, 70, 12);
  ctx.beginPath(); ctx.moveTo(540, 470); ctx.lineTo(566, 452); ctx.lineTo(566, 470); ctx.closePath(); ctx.fill();
  // Wooden chest
  ctx.fillStyle = mixColor('#8b5a2b', '#4a2f16', t * 0.5);
  ctx.fillRect(810, 460, 140, 80);
  ctx.fillStyle = mixColor('#6b4226', '#33200f', t * 0.5);
  ctx.fillRect(810, 460, 140, 16);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(872, 480, 16, 26);
  // Floor
  ctx.fillStyle = mixColor('#5b3a1e', '#2e1c0d', t * 0.5);
  ctx.fillRect(0, 540, 1280, 180);
}

/** Nara, the player character: teenager, orange shirt, dark hair, standing. */
export function paintNara(ctx, x, y) {
  ctx.fillStyle = '#1d3557';
  ctx.beginPath(); ctx.arc(x, y - 118, 26, 0, Math.PI * 2); ctx.fill(); // hair
  ctx.fillStyle = '#f1c27d';
  ctx.beginPath(); ctx.arc(x, y - 110, 22, 0, Math.PI * 2); ctx.fill(); // face
  ctx.fillStyle = '#1d3557';
  ctx.beginPath(); ctx.arc(x, y - 122, 22, Math.PI, 0); ctx.fill(); // hair top
  ctx.fillStyle = '#f4a261';
  ctx.beginPath(); ctx.moveTo(x - 26, y - 88); ctx.lineTo(x + 26, y - 88); ctx.lineTo(x + 30, y - 10); ctx.lineTo(x - 30, y - 10); ctx.closePath(); ctx.fill(); // shirt
  ctx.fillStyle = '#264653';
  ctx.fillRect(x - 26, y - 10, 22, 62);
  ctx.fillRect(x + 4, y - 10, 22, 62);
  ctx.fillStyle = '#1d3557';
  ctx.fillRect(x - 30, y - 84, 12, 44);
  ctx.fillRect(x + 18, y - 84, 12, 44);
  // Eyes
  ctx.fillStyle = '#1d3557';
  ctx.beginPath(); ctx.arc(x - 8, y - 112, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 8, y - 112, 2.5, 0, Math.PI * 2); ctx.fill();
}

/** Ibu: pink hijab, glasses, apron. */
export function paintIbu(ctx, x, y) {
  ctx.fillStyle = '#ff8fab';
  ctx.beginPath(); ctx.arc(x, y - 112, 30, 0, Math.PI * 2); ctx.fill(); // hijab
  ctx.fillStyle = '#f1c27d';
  ctx.beginPath(); ctx.arc(x, y - 108, 21, 0, Math.PI * 2); ctx.fill(); // face
  ctx.fillStyle = '#ff8fab';
  ctx.beginPath(); ctx.arc(x, y - 118, 21, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#1d3557';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x - 8, y - 110, 6, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 8, y - 110, 6, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 2, y - 110); ctx.lineTo(x + 2, y - 110); ctx.stroke();
  ctx.fillStyle = '#e07a5f';
  ctx.beginPath(); ctx.moveTo(x - 28, y - 84); ctx.lineTo(x + 28, y - 84); ctx.lineTo(x + 32, y - 6); ctx.lineTo(x - 32, y - 6); ctx.closePath(); ctx.fill(); // dress
  ctx.fillStyle = '#fff3e0';
  ctx.beginPath(); ctx.moveTo(x - 20, y - 80); ctx.lineTo(x + 20, y - 80); ctx.lineTo(x + 24, y - 6); ctx.lineTo(x - 24, y - 6); ctx.closePath(); ctx.fill(); // apron
  ctx.fillStyle = '#264653';
  ctx.fillRect(x - 26, y - 6, 22, 58);
  ctx.fillRect(x + 4, y - 6, 22, 58);
}

/** Pak Dedi: cap, moustache, green shirt. */
export function paintDedi(ctx, x, y) {
  ctx.fillStyle = '#f1c27d';
  ctx.beginPath(); ctx.arc(x, y - 112, 23, 0, Math.PI * 2); ctx.fill(); // face
  ctx.fillStyle = '#2d6a4f';
  ctx.beginPath(); ctx.arc(x, y - 124, 22, Math.PI, 0); ctx.fill(); // cap
  ctx.fillRect(x - 22, y - 128, 46, 8);
  ctx.fillStyle = '#1d3557';
  ctx.beginPath(); ctx.arc(x - 8, y - 114, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 8, y - 114, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2b1f';
  ctx.fillRect(x - 10, y - 100, 20, 6); // moustache
  ctx.fillStyle = '#90be6d';
  ctx.beginPath(); ctx.moveTo(x - 28, y - 88); ctx.lineTo(x + 28, y - 88); ctx.lineTo(x + 32, y - 8); ctx.lineTo(x - 32, y - 8); ctx.closePath(); ctx.fill(); // shirt
  ctx.fillStyle = '#264653';
  ctx.fillRect(x - 26, y - 8, 22, 60);
  ctx.fillRect(x + 4, y - 8, 22, 60);
}

/** Mochi the cat: follows the cursor, sits on the ground. */
export function paintCat(ctx, game) {
  const { x, y } = game.cat;
  ctx.strokeStyle = '#b5893c';
  ctx.lineWidth = 2;
  // Tail first (behind the body).
  ctx.beginPath(); ctx.moveTo(x - 24, y - 14); ctx.quadraticCurveTo(x - 46, y - 30, x - 38, y - 48); ctx.stroke();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath(); ctx.ellipse(x, y - 18, 26, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.stroke();
  // Stripes on the back.
  ctx.beginPath(); ctx.moveTo(x - 8, y - 32); ctx.lineTo(x - 8, y - 22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 2, y - 33); ctx.lineTo(x + 2, y - 23); ctx.stroke();
  // Head + ears.
  ctx.beginPath(); ctx.arc(x + 24, y - 30, 13, 0, Math.PI * 2); ctx.fill();
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 16, y - 40); ctx.lineTo(x + 18, y - 52); ctx.lineTo(x + 24, y - 42); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 26, y - 42); ctx.lineTo(x + 32, y - 52); ctx.lineTo(x + 34, y - 40); ctx.closePath(); ctx.fill();
  // Face: eyes, nose, whiskers.
  ctx.fillStyle = '#1d3557';
  ctx.beginPath(); ctx.arc(x + 28, y - 32, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 20, y - 28, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e07a5f';
  ctx.beginPath(); ctx.arc(x + 33, y - 26, 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff3e0';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + 34, y - 27); ctx.lineTo(x + 44, y - 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 34, y - 25); ctx.lineTo(x + 44, y - 23); ctx.stroke();
}

/** Fireflies: glow dots that drift; uncaught ones pulse in the scene. Only the
 * current scene's firefly is drawn (each scene hides one). */
export function paintFireflies(ctx, game) {
  const t = duskPhase(game);
  if (t < 0.35) return; // they only come out as night approaches
  const spots = { warung: [1120, 180, 0], kebun: [700, 180, 2], gudang: [1060, 200, 4] };
  const [fx, fy, seed] = spots[game.scene];
  if (game.flags.fireflies[game.scene]) return;
  const glow = 0.4 + 0.6 * Math.sin(game.time * 3);
  ctx.fillStyle = `rgba(200,241,105,${0.5 + glow * 0.4})`;
  const ox = Math.sin(game.time * 0.7 + seed) * 14;
  const oy = Math.cos(game.time * 0.9 + seed) * 10;
  ctx.beginPath(); ctx.arc(fx + ox, fy + oy, 5, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.25;
  ctx.beginPath(); ctx.arc(fx + ox, fy + oy, 13, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
}

/** Paint the current scene's backdrop + characters (not HUD). */
export function paintScene(ctx, game) {
  if (game.scene === 'kebun') {
    paintSky(ctx, game);
    ground(ctx, game, '#2d6a4f');
    paintGarden(ctx, game);
    paintDedi(ctx, 890, 520);
  } else if (game.scene === 'gudang') {
    paintShed(ctx, game);
  } else {
    paintSky(ctx, game);
    ground(ctx, game, '#8b5a2b');
    paintStall(ctx, game);
    paintIbu(ctx, 335, 520);
    stringLights(ctx, game);
  }
  paintNara(ctx, NARA_POS[game.scene].x, NARA_POS[game.scene].y);
  paintFireflies(ctx, game);
  paintCat(ctx, game);
}
