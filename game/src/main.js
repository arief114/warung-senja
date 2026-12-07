// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps, and the renderer paints what is there. The game moves between title, play,
// paused, win and lose screens.
//
// ?seed=N fixes the random pattern. ?shot=start|play|garden|end stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a
// screenshot. window.__game exposes the live state for automated playtests.
import { DUSK_SECONDS, STEP } from './config.js';
import { createRandom } from './random.js';
import { createGame, EVENT_COMBINE, EVENT_FIREFLY, EVENT_LOSE, EVENT_PICKUP, EVENT_TRADE, EVENT_WIN } from './state.js';
import { ACTION_CONFIRM, ACTION_PAUSE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_LOSE, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 7;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();
window.__game = game;

function announce(message) {
  status.textContent = message;
}

function onEvent(event) {
  if (event & EVENT_PICKUP) audio.pickup();
  else if (event & EVENT_FIREFLY) audio.pickup();
  else if (event & EVENT_COMBINE) audio.combine();
  else if (event & EVENT_TRADE) audio.combine();
  else if (event & EVENT_WIN) audio.win();
  else if (event & EVENT_LOSE) audio.lose();
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, game, {
    onInteract() { audio.unlock(); },
    onEvent,
  });
  let accumulator = 0;
  let last = performance.now();

  function startGame() {
    game.reset();
    accumulator = 0;
    announce('Warung Senja. Cari Minyak, Sumbu, dan Korek, lalu nyalakan lampu sebelum malam.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM) {
      if (game.screen === SCREEN_TITLE || game.screen === SCREEN_WIN || game.screen === SCREEN_LOSE) {
        audio.click();
        startGame();
      }
    } else if (actions & ACTION_PAUSE) {
      if (game.screen === SCREEN_PLAY) {
        game.screen = SCREEN_PAUSED;
        announce('Jeda.');
      } else if (game.screen === SCREEN_PAUSED) {
        game.screen = SCREEN_PLAY;
        announce('Lanjut.');
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (game.screen === SCREEN_PLAY || game.screen === SCREEN_TITLE) {
      while (accumulator >= STEP && (game.screen === SCREEN_PLAY || game.screen === SCREEN_TITLE)) {
        const event = game.step(STEP);
        if (event) onEvent(event);
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
      game.step(0); // keep particles/cat/typewriter moving on end screens
    }
    renderer.draw(game);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.screen === SCREEN_PLAY) game.screen = SCREEN_PAUSED;
  });

  announce('Warung Senja. Klik untuk mulai.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
