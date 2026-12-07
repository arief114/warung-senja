// The game state and every rule: scenes, inventory, combining, dialogue, quests,
// the dusk timer, fireflies, and the win/lose conditions. Input and the screenshot
// stager both call these same functions, so a staged scene is a real game state.
import { COMBINES, DUSK_SECONDS, FIREFLY_POINTS, ITEMS, QUESTS, SCENES } from './config.js';
import { DIALOGUE, EXAMINE } from './dialogue.js';

export const EVENT_NONE = 0;
export const EVENT_PICKUP = 1;
export const EVENT_TRADE = 2;
export const EVENT_COMBINE = 4;
export const EVENT_WIN = 8;
export const EVENT_LOSE = 16;
export const EVENT_FIREFLY = 32;
export const EVENT_TALK = 64;

export function createGame() {
  const game = {
    screen: 'title', // title | play | paused | win | lose
    scene: 'warung',
    duskLeft: DUSK_SECONDS, // real seconds left before nightfall
    inventory: [],
    selected: null, // selected inventory item id
    flags: {
      lampLit: false,
      gaveKerupuk: false,
      fireflies: { warung: false, kebun: false, gudang: false },
      found: { kerupuk: false, minyak: false, sumbu: false, korek: false },
    },
    dialogue: null, // { npc, text, choices, trade }
    toast: '',
    toastUntil: 0,
    time: 0,
    hover: null, // hotspot id under the cursor
    mouse: { x: 640, y: 360 },
    cat: { x: 700, y: 560 },
    particles: [],
    typeShown: 0, // typewriter progress for the dialogue text
    winScore: null, // { items, fireflies, timeBonus, total } once won
    loseReason: '',
  };

  function reset() {
    game.screen = 'play';
    game.scene = 'warung';
    game.duskLeft = DUSK_SECONDS;
    game.inventory = [];
    game.selected = null;
    game.flags = {
      lampLit: false,
      gaveKerupuk: false,
      fireflies: { warung: false, kebun: false, gudang: false },
      found: { kerupuk: false, minyak: false, sumbu: false, korek: false },
    };
    game.dialogue = null;
    game.toast = '';
    game.particles = [];
    game.winScore = null;
    game.loseReason = '';
  }

  function showToast(text) {
    game.toast = text;
    game.toastUntil = game.time + 2.5;
  }

  function say(npcId) {
    const npc = DIALOGUE[npcId];
    const line = npc.lines.find((l) => l.when(game)) ?? npc.lines[npc.lines.length - 1];
    // When the line itself offers the trade, the trade button covers it: drop the
    // duplicate "Tukar Kerupuk" choice so it never appears twice.
    const choices = (npc.choices ?? []).filter((c) => !c.when || c.when(game)).filter((c) => !(line.trade && c.trade));
    game.dialogue = { npc: npcId, name: npc.name, color: npc.color, text: line.text, choices, trade: !!line.trade };
    game.typeShown = 0;
    return EVENT_TALK;
  }

  function pickup(itemId) {
    if (game.inventory.includes(itemId)) return EVENT_NONE;
    game.inventory.push(itemId);
    game.flags.found[itemId] = true;
    showToast(`${ITEMS[itemId].name} masuk inventaris! (+${ITEMS[itemId].points})`);
    burst(game.mouse.x, game.mouse.y, '#ffd166');
    return EVENT_PICKUP;
  }

  function collectFirefly(sceneId) {
    if (game.flags.fireflies[sceneId]) return EVENT_NONE;
    game.flags.fireflies[sceneId] = true;
    showToast(`Kunang-kunang tertangkap! (+${FIREFLY_POINTS})`);
    burst(game.mouse.x, game.mouse.y, '#c8f169');
    return EVENT_FIREFLY;
  }

  function burst(x, y, color) {
    for (let i = 0; i < 14; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * 90;
      game.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, life: 0.7, color });
    }
  }

  function tryCombine(otherId) {
    const a = game.selected;
    if (!a || a === otherId) return EVENT_NONE;
    const combo = COMBINES.find(
      (c) => (c.a === a && c.b === otherId) || (c.a === otherId && c.b === a),
    );
    if (!combo) {
      showToast('Dua barang itu tidak bisa digabung.');
      game.selected = null;
      return EVENT_NONE;
    }
    game.inventory = game.inventory.filter((id) => id !== a && id !== otherId);
    game.inventory.push(combo.result);
    game.selected = null;
    showToast(combo.text);
    burst(game.mouse.x, game.mouse.y, '#ffdf6b');
    return EVENT_COMBINE;
  }

  function tradeKerupuk() {
    if (!game.inventory.includes('kerupuk') || game.flags.gaveKerupuk) return EVENT_NONE;
    game.inventory = game.inventory.filter((id) => id !== 'kerupuk');
    game.inventory.push('korek');
    game.flags.gaveKerupuk = true;
    game.flags.found.korek = true;
    showToast('Pak Dedi memberi Korek Api! (+100)');
    game.dialogue = null;
    return EVENT_TRADE;
  }

  function lightLamp() {
    if (game.flags.lampLit) return EVENT_NONE;
    if (!game.inventory.includes('lampuSiap')) {
      const have = ['minyak', 'sumbu', 'korek'].filter((id) => game.inventory.includes(id) || game.flags.found[id]);
      game.dialogue = {
        npc: null, name: 'Lampu', color: '#ffd166',
        text: game.inventory.includes('lampuIsi')
          ? 'Lampu sudah terisi — tinggal korek untuk menyalakannya.'
          : 'Lampu ini butuh Minyak, Sumbu, dan Korek. Cari ketiganya dulu!',
        choices: [], trade: false,
      };
      game.typeShown = 0;
      return EVENT_TALK;
    }
    game.inventory = game.inventory.filter((id) => id !== 'lampuSiap');
    game.flags.lampLit = true;
    game.winScore = computeScore();
    game.screen = 'win';
    burst(645, 130, '#ffdf6b');
    return EVENT_WIN;
  }

  function computeScore() {
    const items = ['kerupuk', 'minyak', 'sumbu', 'korek'].filter((id) => game.flags.found[id]).length * 100;
    const fireflies = Object.values(game.flags.fireflies).filter(Boolean).length * FIREFLY_POINTS;
    const minutesLeft = Math.max(0, Math.ceil(game.duskLeft / 6));
    const timeBonus = minutesLeft * 10;
    return { items, fireflies, timeBonus, minutesLeft, total: items + fireflies + timeBonus };
  }

  function moveScene(to) {
    if (!SCENES[to]) return EVENT_NONE;
    game.scene = to;
    game.dialogue = null;
    game.hover = null;
    return EVENT_NONE;
  }

  function clickHotspot(id) {
    const hs = SCENES[game.scene].hotspots.find((h) => h.id === id);
    if (!hs) return EVENT_NONE;
    if (hs.kind === 'nav') return moveScene(hs.to);
    if (hs.kind === 'talk') return say(hs.npc);
    if (hs.kind === 'lamp') return lightLamp();
    if (hs.kind === 'firefly') return collectFirefly(hs.firefly);
    if (hs.kind === 'pickup') {
      if (hs.item === 'sumbu' && !game.flags.found.sumbu) {
        // The wick is hidden under the jasmine pot: first click lifts the pot.
        game.flags.found.sumbu = true; // mark examined so the next click takes it
        game.dialogue = {
          npc: null, name: 'Pot Melati', color: '#e0aaff',
          text: 'Di bawah pot melati ada Sumbu! Klik lagi untuk mengambilnya.',
          choices: [], trade: false,
        };
        game.typeShown = 0;
        return EVENT_TALK;
      }
      return pickup(hs.item);
    }
    if (hs.kind === 'examine') {
      game.dialogue = {
        npc: null, name: hs.label, color: '#d8b48f',
        text: EXAMINE[hs.id] ?? 'Tidak ada yang istimewa.',
        choices: [], trade: false,
      };
      game.typeShown = 0;
      return EVENT_TALK;
    }
    return EVENT_NONE;
  }

  function clickInventory(index) {
    const id = game.inventory[index];
    if (!id) return EVENT_NONE;
    if (game.selected && game.selected !== id) return tryCombine(id);
    game.selected = game.selected === id ? null : id;
    return EVENT_NONE;
  }

  function chooseDialogue(choiceIndex) {
    if (!game.dialogue) return EVENT_NONE;
    const choice = game.dialogue.choices[choiceIndex];
    if (!choice) return EVENT_NONE;
    if (choice.trade) return tradeKerupuk();
    game.dialogue = { ...game.dialogue, text: choice.reply, choices: [], trade: false };
    game.typeShown = 0;
    return EVENT_TALK;
  }

  function closeDialogue() {
    game.dialogue = null;
  }

  function quests() {
    const have3 = ['minyak', 'sumbu', 'korek'].every((id) => game.flags.found[id]);
    const combined = game.inventory.includes('lampuIsi') || game.inventory.includes('lampuSiap') || game.flags.lampLit;
    return QUESTS.map((q) => ({
      ...q,
      done: q.id === 'cari' ? have3 : q.id === 'gabung' ? combined : game.flags.lampLit,
    }));
  }

  function foundCount() {
    return ['minyak', 'sumbu', 'korek'].filter((id) => game.flags.found[id]).length;
  }

  function fireflyCount() {
    return Object.values(game.flags.fireflies).filter(Boolean).length;
  }

  function step(dt) {
    game.time += dt;
    if (game.screen === 'play') {
      game.duskLeft -= dt;
      if (game.duskLeft <= 0) {
        game.duskLeft = 0;
        game.screen = 'lose';
        game.loseReason = 'Malam tiba dan lampu belum menyala...';
        return EVENT_LOSE;
      }
    }
    // Typewriter: reveal dialogue text over time.
    if (game.dialogue && game.typeShown < game.dialogue.text.length) {
      game.typeShown = Math.min(game.dialogue.text.length, game.typeShown + dt * 60);
    }
    // Cat follows the cursor with a lag, and stays on the ground.
    const dx = game.mouse.x - game.cat.x;
    game.cat.x += dx * Math.min(1, dt * 3);
    game.cat.y = 596;
    // Particles fade.
    for (const p of game.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 160 * dt;
      p.life -= dt;
    }
    game.particles = game.particles.filter((p) => p.life > 0);
    if (game.toast && game.time > game.toastUntil) game.toast = '';
    return EVENT_NONE;
  }

  // The returned object IS the live state: methods mutate it in place, so the renderer
  // always reads current values.
  Object.assign(game, {
    reset, step, clickHotspot, clickInventory, chooseDialogue, closeDialogue,
    say, pickup, tradeKerupuk, lightLamp, moveScene, collectFirefly,
    quests, foundCount, fireflyCount, computeScore, showToast,
  });
  return game;
}
