// Everything the player sees on top of the scene: hotspot glows + labels, the HUD
// (dusk meter, score, fireflies, item counter), the journal, the inventory strip,
// the dialogue box, and the title / pause / win / lose screens.
import { FIELD, FONT, ITEMS, PALETTE, SCENES } from './config.js';
import { duskPhase, paintScene } from './scenes.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(42,31,46,0.92)';
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawHotspots(ctx, game) {
  for (const hs of SCENES[game.scene].hotspots) {
    if (hs.kind === 'firefly' && game.flags.fireflies[hs.firefly]) continue;
    if (hs.kind === 'pickup' && game.flags.found[hs.item] && hs.item !== 'sumbu') continue;
    if (hs.kind === 'pickup' && hs.item === 'sumbu' && game.inventory.includes('sumbu')) continue;
    const cx = hs.x + hs.w / 2;
    const cy = hs.y + hs.h / 2;
    const hovered = game.hover === hs.id;
    // Glow outline.
    ctx.save();
    ctx.strokeStyle = hovered ? '#ffd166' : 'rgba(255,209,102,0.65)';
    ctx.lineWidth = hovered ? 4 : 2.5;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -game.time * 24;
    rr(ctx, hs.x, hs.y, hs.w, hs.h, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    // Label pill above the hotspot.
    ctx.font = 'bold 15px ' + FONT;
    const tw = ctx.measureText(hs.label).width + 18;
    const lx = Math.max(4, Math.min(FIELD.width - tw - 4, cx - tw / 2));
    const ly = Math.max(60, hs.y - 30);
    ctx.fillStyle = hovered ? 'rgba(255,209,102,0.95)' : 'rgba(42,31,46,0.85)';
    rr(ctx, lx, ly, tw, 24, 12);
    ctx.fill();
    ctx.fillStyle = hovered ? '#2a1f2e' : '#ffd166';
    ctx.textAlign = 'center';
    ctx.fillText(hs.label, lx + tw / 2, ly + 17);
    ctx.textAlign = 'left';
  }
}

function drawHUD(ctx, game) {
  // Top bar.
  ctx.fillStyle = 'rgba(20,14,24,0.85)';
  ctx.fillRect(0, 0, FIELD.width, 56);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 20px ' + FONT;
  ctx.fillText('WARUNG SENJA', 16, 36);
  // Dusk meter: SENJA → MALAM.
  const phase = duskPhase(game);
  const mx = 480, mw = 320;
  ctx.fillStyle = '#3a2b1f';
  rr(ctx, mx, 16, mw, 22, 11); ctx.fill();
  const g = ctx.createLinearGradient(mx, 0, mx + mw, 0);
  g.addColorStop(0, '#ff9a3d');
  g.addColorStop(0.5, '#e07a5f');
  g.addColorStop(1, '#2c3e6b');
  ctx.fillStyle = g;
  rr(ctx, mx, 16, mw * phase, 22, 11); ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  rr(ctx, mx, 16, mw, 22, 11); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 13px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText('SENJA', mx - 34, 32);
  ctx.fillText('MALAM', mx + mw + 38, 32);
  ctx.textAlign = 'left';
  const minutes = Math.max(0, Math.ceil(game.duskLeft / 6));
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 13px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText(`${minutes} mnt lagi`, mx + mw / 2, 52);
  ctx.textAlign = 'left';
  // Right: score chips.
  const chips = [
    `Barang ${game.foundCount()}/3`,
    `✦ Kunang ${game.fireflyCount()}/3`,
    `Skor ${game.computeScore().total}`,
  ];
  let cx = FIELD.width - 16;
  ctx.font = 'bold 15px ' + FONT;
  for (let i = chips.length - 1; i >= 0; i -= 1) {
    const w = ctx.measureText(chips[i]).width + 20;
    cx -= w;
    ctx.fillStyle = 'rgba(255,209,102,0.16)';
    rr(ctx, cx, 12, w, 30, 15); ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(chips[i], cx + 10, 33);
    cx -= 10;
  }
}

function drawJournal(ctx, game) {
  const quests = game.quests();
  panel(ctx, 16, 72, 218, 30 + quests.length * 30);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 16px ' + FONT;
  ctx.fillText('📖 JURNAL', 30, 94);
  ctx.font = '14px ' + FONT;
  quests.forEach((q, i) => {
    const y = 122 + i * 30;
    ctx.fillStyle = q.done ? '#c8f169' : PALETTE.text;
    ctx.fillText(q.done ? '✓' : '○', 30, y);
    ctx.fillStyle = q.done ? '#9db48a' : PALETTE.text;
    const text = q.text.length > 26 ? q.text.slice(0, 26) + '…' : q.text;
    ctx.fillText(text, 52, y);
  });
}

function drawInventory(ctx, game) {
  const y = 640;
  panel(ctx, 16, y, 1248, 64);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 15px ' + FONT;
  ctx.fillText('TAS', 32, y + 39);
  const slotW = 96;
  for (let i = 0; i < 6; i += 1) {
    const x = 96 + i * (slotW + 10);
    const id = game.inventory[i];
    ctx.fillStyle = game.selected === id ? 'rgba(255,209,102,0.35)' : 'rgba(255,255,255,0.08)';
    rr(ctx, x, y + 8, slotW, 48, 8); ctx.fill();
    ctx.strokeStyle = game.selected === id ? '#ffd166' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = game.selected === id ? 3 : 1.5;
    ctx.stroke();
    if (id) {
      const item = ITEMS[id];
      ctx.fillStyle = item.color;
      ctx.beginPath(); ctx.arc(x + 24, y + 32, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2a1f2e';
      ctx.font = 'bold 15px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText(item.glyph, x + 24, y + 37);
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.text;
      ctx.font = '13px ' + FONT;
      const short = { kerupuk: 'Kerupuk', minyak: 'Minyak', sumbu: 'Sumbu', korek: 'Korek', lampuIsi: 'Lampu Isi', lampuSiap: 'Lampu ★' }[id] ?? item.name;
      ctx.fillText(short, x + 44, y + 36);
    }
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px ' + FONT;
  ctx.fillText('Klik barang untuk memilih • klik barang lain untuk menggabung', 760, y + 39);
}

function drawDialogue(ctx, game) {
  const d = game.dialogue;
  if (!d) return;
  const y = 508;
  panel(ctx, 240, y, 800, 124);
  ctx.fillStyle = d.color;
  ctx.font = 'bold 17px ' + FONT;
  ctx.fillText(d.name, 264, y + 28);
  const shown = d.text.slice(0, Math.floor(game.typeShown));
  ctx.fillStyle = PALETTE.text;
  ctx.font = '17px ' + FONT;
  // Word-wrap the shown text.
  const words = shown.split(' ');
  let line = '';
  let ly = y + 56;
  for (const w of words) {
    if (ctx.measureText(line + w + ' ').width > 740) {
      ctx.fillText(line, 264, ly);
      line = '';
      ly += 24;
    }
    line += w + ' ';
  }
  ctx.fillText(line, 264, ly);
  if (d.trade) {
    ctx.fillStyle = '#c8f169';
    rr(ctx, 264, y + 92, 180, 28, 14); ctx.fill();
    ctx.fillStyle = '#2a1f2e';
    ctx.font = 'bold 14px ' + FONT;
    ctx.fillText('⇄ Tukar Kerupuk', 280, y + 111);
  }
  if (d.choices.length > 0) {
    let cx = 460;
    game._choiceRects = [];
    for (const c of d.choices) {
      const w = ctx.measureText(c.text).width + 24;
      game._choiceRects.push({ x: cx, w });
      ctx.fillStyle = 'rgba(255,209,102,0.2)';
      rr(ctx, cx, y + 92, w, 28, 14); ctx.fill();
      ctx.strokeStyle = '#ffd166';
      ctx.stroke();
      ctx.fillStyle = PALETTE.text;
      ctx.font = '14px ' + FONT;
      ctx.fillText(c.text, cx + 12, y + 111);
      cx += w + 10;
    }
  } else {
    game._choiceRects = [];
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '12px ' + FONT;
  ctx.textAlign = 'right';
  ctx.fillText('Klik untuk lanjut', 1024, y + 111);
  ctx.textAlign = 'left';
}

function drawToast(ctx, game) {
  if (!game.toast) return;
  ctx.font = 'bold 17px ' + FONT;
  const w = ctx.measureText(game.toast).width + 32;
  ctx.fillStyle = 'rgba(42,31,46,0.95)';
  rr(ctx, (FIELD.width - w) / 2, 66, w, 36, 18); ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.textAlign = 'center';
  ctx.fillText(game.toast, FIELD.width / 2, 90);
  ctx.textAlign = 'left';
}

function drawParticles(ctx, game) {
  for (const p of game.particles) {
    ctx.globalAlpha = Math.max(0, p.life / 0.7);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(20,10,24,0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 84px ' + FONT;
  ctx.fillText('WARUNG SENJA', 640, 250);
  ctx.fillStyle = '#fff3e0';
  ctx.font = '28px ' + FONT;
  ctx.fillText('Misteri Lampu Terakhir', 640, 300);
  ctx.fillStyle = '#d8b48f';
  ctx.font = '19px ' + FONT;
  ctx.fillText('Lampu warung mati saat senja. Bantu Nara mencari Minyak, Sumbu, dan Korek —', 640, 380);
  ctx.fillText('lalu nyalakan lampu sebelum malam tiba!', 640, 408);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 20px ' + FONT;
  const pulse = 0.6 + 0.4 * Math.sin(game.time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('▶  KLIK UNTUK MULAI  ◀', 640, 500);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#d8b48f';
  ctx.font = '16px ' + FONT;
  ctx.fillText('Klik hotspot yang bercahaya • Bicara dengan Ibu & Pak Dedi • Gabung barang di tas', 640, 560);
  ctx.fillText('3 adegan • 2 teman bicara • 3 kunang-kunang tersembunyi • Mochi si kucing menemanimu', 640, 588);
  ctx.textAlign = 'left';
}

function drawEnd(ctx, game, won) {
  ctx.fillStyle = won ? 'rgba(20,30,10,0.55)' : 'rgba(20,10,30,0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, 340, 130, 600, 440);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#ffd166' : '#b8c0d8';
  ctx.font = 'bold 52px ' + FONT;
  ctx.fillText(won ? 'WARUNG TERANG!' : 'MALAM TIBA...', 640, 210);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '20px ' + FONT;
  ctx.fillText(
    won ? 'Lampu menyala, tamu berdatangan, warung hidup lagi!' : game.loseReason || 'Lampu belum menyala.',
    640, 252,
  );
  if (won && game.winScore) {
    const s = game.winScore;
    ctx.font = 'bold 22px ' + FONT;
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`SKOR AKHIR: ${s.total}`, 640, 310);
    ctx.font = '19px ' + FONT;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(`Barang ditemukan: ${s.items}`, 640, 352);
    ctx.fillText(`Kunang-kunang: ${s.fireflies}`, 640, 384);
    ctx.fillText(`Bonus sisa senja (${s.minutesLeft} mnt): ${s.timeBonus}`, 640, 416);
  } else {
    ctx.font = '19px ' + FONT;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(`Barang ditemukan: ${game.foundCount()}/3  •  Kunang-kunang: ${game.fireflyCount()}/3`, 640, 352);
  }
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 20px ' + FONT;
  const pulse = 0.6 + 0.4 * Math.sin(game.time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('↻  KLIK UNTUK MAIN LAGI', 640, 510);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function draw(game) {
    ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
    if (game.screen === 'title') {
      // Title over a live dusk warung backdrop.
      paintScene(ctx, game);
      drawTitle(ctx, game);
      return;
    }
    paintScene(ctx, game);
    drawParticles(ctx, game);
    if (game.screen === 'play' || game.screen === 'paused') {
      drawHotspots(ctx, game);
      drawHUD(ctx, game);
      drawJournal(ctx, game);
      drawInventory(ctx, game);
      drawDialogue(ctx, game);
      drawToast(ctx, game);
      if (game.screen === 'paused') {
        ctx.fillStyle = 'rgba(20,10,24,0.6)';
        ctx.fillRect(0, 0, FIELD.width, FIELD.height);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffd166';
        ctx.font = 'bold 48px ' + FONT;
        ctx.fillText('JEDA', 640, 340);
        ctx.fillStyle = PALETTE.text;
        ctx.font = '20px ' + FONT;
        ctx.fillText('Tekan P atau klik untuk lanjut', 640, 390);
        ctx.textAlign = 'left';
      }
    } else if (game.screen === 'win') {
      drawHUD(ctx, game);
      drawEnd(ctx, game, true);
    } else if (game.screen === 'lose') {
      drawHUD(ctx, game);
      drawEnd(ctx, game, false);
    }
  }
  return { draw };
}
