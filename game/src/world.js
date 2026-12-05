// State dunia ARUNIKA: posisi kapal, fisika, scan, mining, badai surya dan misi.

import { ASTEROID_COUNT, BELT, PLANETS, SITES, STAR, STATION, TUNING, WORLD_WIDTH, WORLD_HEIGHT, LOG_STARTERS } from './config.js';

function mulberry(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function planetPosition(planet, time) {
  const angle = planet.angle + time * planet.speed;
  return { x: STAR.x + Math.cos(angle) * planet.orbit, y: STAR.y + Math.sin(angle) * planet.orbit * 0.82 };
}

export function sitePosition(site, time) {
  if (site.planet === null) return { x: site.x, y: site.y };
  const planet = PLANETS.find((p) => p.id === site.planet);
  const pos = planetPosition(planet, time);
  return { x: pos.x + site.dx, y: pos.y + site.dy };
}

export function createWorld(seed = 20261205) {
  const rand = mulberry(seed);
  const asteroids = [];
  for (let i = 0; i < ASTEROID_COUNT; i++) {
    const angle = rand() * Math.PI * 2;
    const radius = BELT.inner + rand() * (BELT.outer - BELT.inner);
    asteroids.push({
      x: BELT.cx + Math.cos(angle) * radius,
      y: BELT.cy + Math.sin(angle) * radius * 0.82,
      r: 7 + rand() * 13,
      mined: false,
      spin: rand() * Math.PI * 2,
    });
  }
  return {
    time: 0,
    status: 'briefing',
    ship: { x: STATION.x + 90, y: STATION.y + 60, vx: 0, vy: 0, angle: -0.6, thrusting: false },
    fuel: TUNING.fuelStart,
    titanium: 0,
    helium: 0,
    scanned: [],
    log: [...LOG_STARTERS],
    asteroids,
    storm: { active: false, timer: TUNING.stormEverySec, left: 0, count: 0 },
    scanProgress: 0,
    scanTarget: null,
    score: 0,
    message: '',
    messageTimer: 0,
    trail: [],
  };
}

export function nearestSite(world) {
  let best = null;
  let bestDist = Infinity;
  for (const site of SITES) {
    if (world.scanned.includes(site.id)) continue;
    const pos = sitePosition(site, world.time);
    const d = Math.hypot(world.ship.x - pos.x, world.ship.y - pos.y);
    if (d < bestDist) { bestDist = d; best = { site, pos, dist: d }; }
  }
  return best;
}

export function nearestAsteroid(world) {
  let best = null;
  let bestDist = Infinity;
  for (const rock of world.asteroids) {
    if (rock.mined) continue;
    const d = Math.hypot(world.ship.x - rock.x, world.ship.y - rock.y);
    if (d < bestDist) { bestDist = d; best = { rock, dist: d }; }
  }
  return best;
}

function addLog(world, line) {
  world.log.push(line);
  if (world.log.length > 7) world.log.shift();
}

export function stepWorld(world, input, dt) {
  if (world.status !== 'play') return;
  world.time += dt;
  const ship = world.ship;

  // Kemudi: kiri/kanan memutar kapal, atas/W thrust maju.
  if (input.left) ship.angle -= TUNING.turnSpeed * dt;
  if (input.right) ship.angle += TUNING.turnSpeed * dt;
  ship.thrusting = Boolean(input.up);
  if (ship.thrusting && world.fuel > 0) {
    ship.vx += Math.cos(ship.angle) * TUNING.thrust * dt;
    ship.vy += Math.sin(ship.angle) * TUNING.thrust * dt;
    world.fuel -= TUNING.fuelThrustPerSec * dt;
  }
  world.fuel -= TUNING.fuelIdlePerSec * dt;

  // Gravitasi bintang + slingshot planet terdekat.
  const dxStar = STAR.x - ship.x;
  const dyStar = STAR.y - ship.y;
  const distStar = Math.max(180, Math.hypot(dxStar, dyStar));
  const pullStar = TUNING.starGravity / (distStar * distStar);
  ship.vx += (dxStar / distStar) * pullStar * dt * 60;
  ship.vy += (dyStar / distStar) * pullStar * dt * 60;
  for (const planet of PLANETS) {
    const pos = planetPosition(planet, world.time);
    const dx = pos.x - ship.x;
    const dy = pos.y - ship.y;
    const d = Math.hypot(dx, dy);
    if (d > planet.size + 30 && d < 420) {
      const pull = TUNING.planetGravity / (d * d);
      ship.vx += (dx / d) * pull * dt * 60;
      ship.vy += (dy / d) * pull * dt * 60;
    }
  }

  // Badai surya: dorongan acak + bahan bakar terkuras lebih cepat.
  const storm = world.storm;
  if (!storm.active) {
    storm.timer -= dt;
    if (storm.timer <= 0) {
      storm.active = true;
      storm.left = TUNING.stormLengthSec;
      storm.count += 1;
      world.fuel -= 2;
      addLog(world, `BADAI SURYA #${storm.count} — berlindung di balik planet!`);
      world.message = 'BADAI SURYA!';
      world.messageTimer = 2.5;
    }
  } else {
    storm.left -= dt;
    world.fuel -= TUNING.fuelStormPerSec * dt;
    ship.vx += (Math.sin(world.time * 3.1) * 26) * dt;
    ship.vy += (Math.cos(world.time * 2.7) * 26) * dt;
    if (storm.left <= 0) {
      storm.active = false;
      storm.timer = TUNING.stormEverySec;
      addLog(world, 'Badai surya reda — sistem kembali normal');
    }
  }

  // Gesekan ringan + gerak.
  ship.vx *= (1 - TUNING.drag * dt);
  ship.vy *= (1 - TUNING.drag * dt);
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.x = Math.max(60, Math.min(WORLD_WIDTH - 60, ship.x));
  ship.y = Math.max(60, Math.min(WORLD_HEIGHT - 60, ship.y));

  // Jejak mesin untuk render.
  world.trail.push({ x: ship.x, y: ship.y, life: 0.5 });
  if (world.trail.length > 26) world.trail.shift();
  for (const dot of world.trail) dot.life -= dt;

  // Scan situs (tahan Spasi di dekat situs) dan mining asteroid.
  const site = nearestSite(world);
  const rock = nearestAsteroid(world);
  world.scanTarget = null;
  if (input.scan) {
    if (site && site.dist < TUNING.scanRange) {
      world.scanTarget = site.site.id;
      world.scanProgress += dt;
      if (world.scanProgress >= TUNING.scanTime) {
        world.scanned.push(site.site.id);
        world.scanProgress = 0;
        world.helium += 6 + world.scanned.length * 2;
        world.titanium += 4;
        addLog(world, site.site.find);
        world.message = `DITEMUKAN: ${site.site.name}`;
        world.messageTimer = 2.5;
      }
    } else if (rock && rock.dist < TUNING.mineRange) {
      world.scanTarget = 'mine';
      world.scanProgress += dt;
      if (world.scanProgress >= 0.7) {
        rock.rock.mined = true;
        world.scanProgress = 0;
        world.titanium += 9;
        addLog(world, `Asteroid ditambang — titanium +9 (total ${world.titanium})`);
        world.message = 'TITANIUM +9';
        world.messageTimer = 1.8;
      }
    } else {
      world.scanProgress = 0;
    }
  } else {
    world.scanProgress = 0;
  }

  if (world.messageTimer > 0) world.messageTimer -= dt;

  // Kembali ke pangkalan dengan 4+ situs = misi selesai. Bahan bakar habis = kalah.
  const homeDist = Math.hypot(ship.x - STATION.x, ship.y - STATION.y);
  const speed = Math.hypot(ship.vx, ship.vy);
  if (world.scanned.length >= TUNING.sitesToWin && homeDist < 110 && speed < 90) {
    world.status = 'won';
    world.score = Math.round(world.fuel * 10 + world.titanium * 15 + world.helium * 20 + world.scanned.length * 250);
    addLog(world, `MISI SELESAI — kembali ke Pangkalan Fajar, skor ${world.score}`);
  }
  if (world.fuel <= 0) {
    world.fuel = 0;
    world.status = 'lost';
    addLog(world, 'Bahan bakar habis — KRI Arunika terombang-ambing di antariksa dalam');
  }
}

export function missionObjective(world) {
  if (world.scanned.length >= TUNING.sitesToWin) {
    return 'KEMBALI KE PANGKALAN FAJAR — misi hampir selesai';
  }
  return `SCAN ${TUNING.sitesToWin - world.scanned.length} SITUS LAGI, LALU PULANG`;
}
