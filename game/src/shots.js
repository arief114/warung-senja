// The screenshot scenes behind ?shot=start|play|garden|end. Each one plays the real
// rules forward from a fresh game through the same action functions the UI calls, so
// every frame is a state a real player can reach, and the same seed always gives the
// same frame (fixed clock, particles cleared, typewriter completed).
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

function finishDialogue(game) {
  if (game.dialogue) game.typeShown = game.dialogue.text.length;
}

function freeze(game, duskLeft) {
  game.duskLeft = duskLeft;
  game.time = 5;
  game.particles = [];
  game.toast = '';
  game.cat.x = 700;
  game.cat.y = 596;
  game.mouse.x = 640;
  game.mouse.y = 360;
  finishDialogue(game);
}

/** Set `game` to the named scene and return the screen to draw. */
export function stageShot(name, game) {
  game.reset();
  if (name === 'play') {
    // Mid-game in the warung: Minyak + Sumbu + Kerupuk in the bag, Ibu's clue on screen.
    game.clickHotspot('kerupuk');
    game.clickHotspot('nav-gudang');
    game.clickHotspot('minyak');
    game.clickHotspot('nav-warung');
    game.clickHotspot('nav-kebun');
    game.clickHotspot('pot');
    game.clickHotspot('pot');
    game.clickHotspot('nav-warung');
    game.clickHotspot('ibu');
    freeze(game, 100);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'garden') {
    // In the kebun with Pak Dedi: trade line open, one firefly caught, journal mid-way.
    game.clickHotspot('kerupuk');
    game.clickHotspot('nav-gudang');
    game.clickHotspot('minyak');
    game.clickHotspot('nav-warung');
    game.clickHotspot('nav-kebun');
    game.clickHotspot('pot');
    game.clickHotspot('pot');
    game.clickHotspot('kunang2');
    game.clickHotspot('dedi');
    freeze(game, 70);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    // The full win path: trade for the matches, combine, light the lamp.
    game.clickHotspot('kunang1');
    game.clickHotspot('kerupuk');
    game.clickHotspot('nav-gudang');
    game.clickHotspot('minyak');
    game.clickHotspot('nav-warung');
    game.clickHotspot('nav-kebun');
    game.clickHotspot('pot');
    game.clickHotspot('pot');
    game.clickHotspot('dedi');
    game.tradeKerupuk();
    game.clickHotspot('nav-warung');
    const minyakIdx = game.inventory.indexOf('minyak');
    const sumbuIdx = game.inventory.indexOf('sumbu');
    game.clickInventory(minyakIdx);
    game.clickInventory(sumbuIdx);
    const isiIdx = game.inventory.indexOf('lampuIsi');
    const korekIdx = game.inventory.indexOf('korek');
    game.clickInventory(isiIdx);
    game.clickInventory(korekIdx);
    // Set the dusk clock BEFORE lighting: the win score counts the minutes left.
    game.duskLeft = 45;
    game.clickHotspot('lampu');
    freeze(game, 45);
    return { screen: SCREEN_WIN };
  }
  // Default: the title screen over the dusk warung.
  game.screen = 'title';
  freeze(game, 180);
  return { screen: SCREEN_TITLE };
}
