// Loop utama ARUNIKA: briefing -> main -> menang/kalah, plus mode screenshot.

import { createWorld, stepWorld, sitePosition } from './world.js';
import { SITES, STATION } from './config.js';
import { renderGame } from './render.js';
import { createInput } from './input.js';
import { ensureAudio, setEngineSound, scanBeep, mineBeep, stormAlarm, winFanfare } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let world = createWorld();
const input = createInput();

// Kait uji lokal: play-test bisa membaca/menata state dari konsol browser.
window.__arunika = () => world;
window.__arunikaSites = () => SITES.map((s) => ({ id: s.id, ...sitePosition(s, world.time) }));
window.__arunikaStation = () => ({ ...STATION });
let lastStormState = false;
let lastScannedCount = 0;
let lastTitanium = 0;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) {
  stageShot(shotName, world);
}

function restart() {
  world = createWorld();
  lastStormState = false;
  lastScannedCount = 0;
  lastTitanium = 0;
  if (shotName) stageShot(shotName, world);
}

window.addEventListener('keydown', (e) => {
  ensureAudio();
  if (e.code === 'KeyR' && (world.status === 'won' || world.status === 'lost')) restart();
  if (e.code === 'Enter' && world.status === 'briefing') world.status = 'play';
});

window.addEventListener('mousedown', () => {
  ensureAudio();
  if (world.status === 'briefing') world.status = 'play';
});

let lastTime = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (world.status === 'play') {
    stepWorld(world, input, dt);
    const speed = Math.hypot(world.ship.vx, world.ship.vy);
    setEngineSound(speed, world.ship.thrusting);
    if (world.storm.active && !lastStormState) stormAlarm();
    lastStormState = world.storm.active;
    if (world.scanned.length > lastScannedCount) {
      scanBeep();
      lastScannedCount = world.scanned.length;
    }
    if (world.titanium > lastTitanium) {
      mineBeep();
      lastTitanium = world.titanium;
    }
    if (world.status === 'won') winFanfare();
  }
  if (input.clicked) {
    input.clicked = false;
    if (world.status === 'briefing') world.status = 'play';
  }
  renderGame(ctx, world);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
