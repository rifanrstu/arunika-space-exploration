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
    // Kapal menambang di sabuk asteroid: partikel kristal beterbangan + popup skor.
    // Pilih asteroid atas yang jauh dari stasiun, supaya yang ditambang terbaca asteroid.
    const far = world.asteroids.filter((a) => Math.hypot(a.x - STATION.x, a.y - STATION.y) > 520);
    const rock = far.reduce((a, b) => (b.y < a.y ? b : a));
    putShipNear(world, rock.x - 70, rock.y + 40, 0.15);
    world.scanTarget = 'mine';
    world.scanProgress = 0.45;
    world.scanned = ['monolit'];
    world.scoreLive = 535;
    world.titanium = 36;
    world.helium = 12;
    world.crystals = 11;
    world.fuel = 71;
    world.hull = 100;
    for (let i = 0; i < 22; i++) {
      const angle = (i / 22) * Math.PI * 2;
      world.particles.push({
        x: rock.x + Math.cos(angle) * (14 + (i % 5) * 9),
        y: rock.y + Math.sin(angle) * (14 + (i % 5) * 9),
        vx: Math.cos(angle) * 30, vy: Math.sin(angle) * 30,
        life: 99, size: 3 + (i % 4), color: i % 2 ? '#ffd166' : '#2fd4c4',
      });
    }
    world.popups.push({ x: rock.x, y: rock.y - 34, text: '+135 TITANIUM', color: '#e8e8e8', life: 99 });
    world.log.push('Monolit Arunika — menara hitam berdenyut, 41°C');
    world.log.push('Asteroid ditambang — titanium +9 (total 36)');
    world.message = 'MENAMBANG ASTEROID…';
    world.messageTimer = 99;
    return;
  }
  if (name === 'storm') {
    // Badai surya aktif saat kapal melintasi dekat Bintang Fajar, hull menurun.
    putShipNear(world, 2100 - 560, 1400 + 180, -0.4);
    world.storm.active = true;
    world.storm.left = 6;
    world.storm.count = 1;
    world.scanned = ['monolit', 'reruntuhan'];
    world.scoreLive = 935;
    world.titanium = 41;
    world.helium = 24;
    world.crystals = 10;
    world.fuel = 58;
    world.hull = 63;
    world.log.push('Monolit Arunika — menara hitam berdenyut, 41°C');
    world.log.push('Reruntuhan Kirana — kota kuno di cincin, -96°C');
    world.log.push('BADAI SURYA #1 — berlindung di balik planet!');
    world.message = 'BADAI SURYA!';
    world.messageTimer = 99;
    return;
  }
  if (name === 'end') {
    // Layar misi selesai: 3 target + 1 situs bonus, skor akhir besar + statistik.
    world.status = 'won';
    world.time = 754;
    world.scanned = ['monolit', 'reruntuhan', 'stasiun', 'danau'];
    world.scoreLive = 2410;
    world.score = 2840;
    world.titanium = 63;
    world.helium = 44;
    world.crystals = 17;
    world.fuel = 34;
    world.hull = 82;
    world.ship.x = STATION.x + 40;
    world.ship.y = STATION.y + 30;
    world.log.push('Monolit Arunika — menara hitam berdenyut, 41°C');
    world.log.push('Reruntuhan Kirana — kota kuno di cincin, -96°C');
    world.log.push('Stasiun Karam — kapsul penyelamat utuh, sinyal SOS');
    world.log.push('MISI SELESAI — kembali ke Pangkalan Fajar, skor 2840');
    return;
  }
  // Cover (default 'cover'/'play'): kapal mendekati Kirana bercincin, target 1
  // tercentang, target aktif (Reruntuhan Kirana) dilingkari + panah emas menunjuknya.
  const kirana = PLANETS.find((p) => p.id === 'kirana');
  const pos = planetPosition(kirana, world.time);
  putShipNear(world, pos.x - 235, pos.y + 105, -0.35);
  world.scanned = ['monolit'];
  world.scoreLive = 670;
  world.titanium = 31;
  world.helium = 18;
  world.crystals = 8;
  world.fuel = 78;
  world.hull = 96;
  world.log.push('Monolit Arunika — menara hitam berdenyut, 41°C');
  world.log.push('Reruntuhan Kirana terdeteksi — ikuti panah emas');
}
