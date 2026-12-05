// Panggung deterministik untuk screenshot: tiap nama shot menata dunia ke satu
// momen gameplay yang lengkap (kapal + planet + HUD + log dalam satu frame).

import { PLANETS, STATION } from './config.js';
import { planetPosition } from './world.js';

function putShipNear(world, x, y, angle) {
  world.ship.x = x;
  world.ship.y = y;
  world.ship.vx = 0;
  world.ship.vy = 0;
  world.ship.angle = angle;
  world.ship.thrusting = true;
}

export function stageShot(name, world) {
  world.status = 'play';
  world.time = 120;
  if (name === 'mine') {
    // Kapal menambang di sabuk asteroid, satu situs sudah ter-scan.
    // Pilih asteroid paling atas sabuk supaya Bintang Fajar tidak terpotong di tepi frame.
    const rock = world.asteroids.reduce((a, b) => (b.y < a.y ? b : a));
    putShipNear(world, rock.x - 70, rock.y + 40, 0.15);
    world.scanTarget = 'mine';
    world.scanProgress = 0.45;
    world.scanned = ['monolit'];
    world.titanium = 27;
    world.helium = 12;
    world.fuel = 71;
    world.log.push('Monolit Arunika — menara hitam berdenyut, 41°C');
    world.log.push('Asteroid ditambang — titanium +9 (total 27)');
    world.message = 'MENAMBANG ASTEROID…';
    world.messageTimer = 99;
    return;
  }
  if (name === 'storm') {
    // Badai surya aktif saat kapal melintasi dekat Bintang Fajar.
    putShipNear(world, 2100 - 560, 1400 + 180, -0.4);
    world.storm.active = true;
    world.storm.left = 6;
    world.storm.count = 1;
    world.scanned = ['monolit', 'kawah'];
    world.titanium = 41;
    world.helium = 24;
    world.fuel = 58;
    world.log.push('Monolit Arunika — menara hitam berdenyut, 41°C');
    world.log.push('Kawah Suralaya — kristal besi di dasar kawah, 212°C');
    world.log.push('BADAI SURYA #1 — berlindung di balik planet!');
    world.message = 'BADAI SURYA!';
    world.messageTimer = 99;
    return;
  }
  if (name === 'end') {
    // Layar misi selesai: 4 situs ter-scan, kapal pulang ke pangkalan.
    world.status = 'won';
    world.scanned = ['monolit', 'kawah', 'danau', 'reruntuhan'];
    world.titanium = 63;
    world.helium = 44;
    world.fuel = 34;
    world.score = 2340;
    world.ship.x = STATION.x + 40;
    world.ship.y = STATION.y + 30;
    world.log.push('Monolit Arunika — menara hitam berdenyut, 41°C');
    world.log.push('Kawah Suralaya — kristal besi di dasar kawah, 212°C');
    world.log.push('Danau Metana Candramawa — lautan metana, -178°C');
    world.log.push('Reruntuhan Kirana — kota kuno di cincin, -96°C');
    world.log.push('MISI SELESAI — kembali ke Pangkalan Fajar, skor 2340');
    return;
  }
  // Cover (default 'cover'/'play'): kapal mendekati Kirana bercincin,
  // 2 situs ter-scan, HUD + log penuh dalam satu frame.
  const kirana = PLANETS.find((p) => p.id === 'kirana');
  const pos = planetPosition(kirana, world.time);
  putShipNear(world, pos.x - 235, pos.y + 105, -0.35);
  world.scanned = ['monolit', 'danau'];
  world.titanium = 42;
  world.helium = 18;
  world.fuel = 78;
  world.log.push('Monolit Arunika — menara hitam berdenyut, 41°C');
  world.log.push('Danau Metana Candramawa — lautan metana, -178°C');
  world.log.push('Reruntuhan Kirana terdeteksi — 412 km di depan');
  world.message = 'DITEMUKAN: Danau Metana Candramawa';
  world.messageTimer = 99;
}
