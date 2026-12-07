// Mouse + keyboard input for a point-and-click game. Clicks are resolved in logical
// 1280x720 coordinates: hotspots, the trade button, dialogue choices, inventory slots,
// and the title / end screens. Hover updates the cursor and the hotspot highlight.
import { FIELD, SCENES } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

export function createInput(canvas, game, hooks) {
  let actions = 0;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  function hotspotAt(x, y) {
    if (game.screen !== 'play') return null;
    for (const hs of SCENES[game.scene].hotspots) {
      if (hs.kind === 'firefly' && game.flags.fireflies[hs.firefly]) continue;
      if (hs.kind === 'pickup' && game.flags.found[hs.item] && hs.item !== 'sumbu') continue;
      if (hs.kind === 'pickup' && hs.item === 'sumbu' && game.inventory.includes('sumbu')) continue;
      if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return hs;
    }
    return null;
  }

  function inventoryAt(x, y) {
    if (game.screen !== 'play' || y < 648 || y > 696) return -1;
    for (let i = 0; i < 6; i += 1) {
      const sx = 96 + i * 106;
      if (x >= sx && x <= sx + 96) return i;
    }
    return -1;
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    game.mouse.x = p.x;
    game.mouse.y = p.y;
    const hs = hotspotAt(p.x, p.y);
    game.hover = hs ? hs.id : null;
    canvas.style.cursor = hs || inventoryAt(p.x, p.y) >= 0 ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event);
    game.mouse.x = p.x;
    game.mouse.y = p.y;
    hooks.onInteract();
    if (game.screen === 'title' || game.screen === 'win' || game.screen === 'lose') {
      actions |= ACTION_CONFIRM;
      return;
    }
    if (game.screen !== 'play') return;
    // Dialogue open: trade button, choices, or click to close. A click on a
    // hotspot dismisses the dialogue AND acts on that hotspot (so "klik lagi"
    // on the jasmine pot really does pick the wick up).
    if (game.dialogue) {
      const d = game.dialogue;
      if (d.trade && p.x >= 264 && p.x <= 444 && p.y >= 600 && p.y <= 628) {
        hooks.onEvent(game.tradeKerupuk());
        return;
      }
      if (d.choices.length > 0) {
        const rects = game._choiceRects ?? [];
        for (let i = 0; i < d.choices.length; i += 1) {
          const r = rects[i] ?? { x: 460 + i * 210, w: 200 };
          if (p.x >= r.x && p.x <= r.x + r.w && p.y >= 600 && p.y <= 628) {
            hooks.onEvent(game.chooseDialogue(i));
            return;
          }
        }
      }
      game.closeDialogue();
      const hs = hotspotAt(p.x, p.y);
      if (hs) hooks.onEvent(game.clickHotspot(hs.id));
      return;
    }
    const slot = inventoryAt(p.x, p.y);
    if (slot >= 0) {
      hooks.onEvent(game.clickInventory(slot));
      return;
    }
    const hs = hotspotAt(p.x, p.y);
    if (hs) hooks.onEvent(game.clickHotspot(hs.id));
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      if (!event.repeat) actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      if (!event.repeat) actions |= ACTION_PAUSE;
    }
  });
  window.addEventListener('blur', () => {});

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
