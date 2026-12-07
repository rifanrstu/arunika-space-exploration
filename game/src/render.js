// Semua gambar ARUNIKA digambar vektor di canvas: bintang, planet, kapal, HUD, log.

import { MISSION_TARGETS, PLANETS, SITES, STAR, STATION, TUNING, WORLD_WIDTH, WORLD_HEIGHT } from './config.js';
import { planetPosition, sitePosition, nearestSite, nearestAsteroid, missionObjective, currentTarget } from './world.js';

const VIEW_W = 1280;
const VIEW_H = 720;
const HUD_H = 64;

function makeStars(seed) {
  let a = seed;
  const stars = [];
  for (let i = 0; i < 260; i++) {
    a = (a * 1103515245 + 12345) % 2147483648;
    stars.push({ x: (a / 2147483648) * WORLD_WIDTH, y: ((a * 7) % 2147483648) / 2147483648 * WORLD_HEIGHT, r: 0.6 + ((a % 100) / 100) * 1.6, tw: (a % 60) / 60 });
  }
  return stars;
}
const STARS = makeStars(99);

// Dua lapis bintang parallax: lapis jauh bergerak lambat, lapis dekat lebih cepat.
function makeLayer(seed, count) {
  let a = seed;
  const layer = [];
  for (let i = 0; i < count; i++) {
    a = (a * 1103515245 + 12345) % 2147483648;
    layer.push({ x: (a / 2147483648) * VIEW_W, y: ((a * 13) % 2147483648) / 2147483648 * VIEW_H, r: 0.7 + ((a % 100) / 100) * 1.5, tw: (a % 90) / 90 });
  }
  return layer;
}
const FAR_LAYER = makeLayer(7, 110);
const NEAR_LAYER = makeLayer(31, 70);

function drawParallaxLayer(ctx, cam, layer, factor, time, baseAlpha) {
  for (const star of layer) {
    const sx = ((star.x - cam.x * factor) % VIEW_W + VIEW_W) % VIEW_W;
    const sy = ((star.y - cam.y * factor) % VIEW_H + VIEW_H) % VIEW_H;
    ctx.globalAlpha = baseAlpha * (0.5 + 0.5 * Math.abs(Math.sin(time * 1.2 + star.tw * 6)));
    ctx.fillStyle = '#e8f1ff';
    ctx.beginPath();
    ctx.arc(sx, sy, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function cameraFor(world) {
  const x = Math.max(0, Math.min(WORLD_WIDTH - VIEW_W, world.ship.x - VIEW_W / 2));
  const y = Math.max(0, Math.min(WORLD_HEIGHT - VIEW_H, world.ship.y - VIEW_H / 2));
  return { x, y };
}

function drawBackground(ctx, cam, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#050914');
  grad.addColorStop(0.55, '#0a1030');
  grad.addColorStop(1, '#12082e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Nebula multi-warna: ungu, magenta, teal, biru, jingga.
  for (const [nx, ny, nr, color] of [[500, 300, 420, 'rgba(124,58,237,0.13)'], [3400, 2000, 520, 'rgba(45,212,191,0.10)'], [1800, 2400, 380, 'rgba(224,120,64,0.09)'], [2900, 600, 460, 'rgba(219,39,119,0.08)'], [900, 2100, 430, 'rgba(59,130,246,0.09)'], [3600, 1200, 340, 'rgba(245,158,11,0.07)']]) {
    const g = ctx.createRadialGradient(nx - cam.x, ny - cam.y, 0, nx - cam.x, ny - cam.y, nr);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(nx - cam.x - nr, ny - cam.y - nr, nr * 2, nr * 2);
  }
  drawParallaxLayer(ctx, cam, FAR_LAYER, 0.22, time, 0.55);
  drawParallaxLayer(ctx, cam, NEAR_LAYER, 0.5, time, 0.9);
  for (const star of STARS) {
    const sx = star.x - cam.x;
    const sy = star.y - cam.y;
    if (sx < -4 || sx > VIEW_W + 4 || sy < -4 || sy > VIEW_H + 4) continue;
    ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(time * 1.4 + star.tw * 6));
    ctx.fillStyle = '#e8f1ff';
    ctx.beginPath();
    ctx.arc(sx, sy, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawStar(ctx, cam, time) {
  const sx = STAR.x - cam.x;
  const sy = STAR.y - cam.y;
  const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 320);
  glow.addColorStop(0, 'rgba(255,214,102,0.85)');
  glow.addColorStop(0.35, 'rgba(255,150,50,0.28)');
  glow.addColorStop(1, 'rgba(255,150,50,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sx - 320, sy - 320, 640, 640);
  ctx.fillStyle = '#ffd666';
  ctx.beginPath();
  ctx.arc(sx, sy, STAR.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(sx - 28, sy - 28, STAR.radius * 0.55, 0, Math.PI * 2);
  ctx.fill();
  if (sx > 60 && sx < VIEW_W - 60 && sy > -40 && sy < VIEW_H - 40) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BINTANG FAJAR', sx, sy + STAR.radius + 26);
  }
}

function drawPlanet(ctx, cam, world, planet) {
  const pos = planetPosition(planet, world.time);
  const px = pos.x - cam.x;
  const py = pos.y - cam.y;
  if (px < -220 || px > VIEW_W + 220 || py < -220 || py > VIEW_H + 220) return;
  // Atmosfer.
  const glow = ctx.createRadialGradient(px, py, planet.size * 0.7, px, py, planet.size * 1.5);
  glow.addColorStop(0, planet.atmosphere + '55');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(px - planet.size * 1.6, py - planet.size * 1.6, planet.size * 3.2, planet.size * 3.2);
  // Cincin.
  if (planet.ring) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-0.35);
    ctx.strokeStyle = planet.ringColor;
    ctx.lineWidth = 7;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.ellipse(0, 0, planet.size * 1.85, planet.size * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.restore();
  }
  // Badan planet + bayangan + sabuk awan.
  ctx.fillStyle = planet.color;
  ctx.beginPath();
  ctx.arc(px, py, planet.size, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.arc(px + planet.size * 0.3, py + planet.size * 0.2, planet.size * 0.85, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(px, py - planet.size * 0.25, planet.size * 0.55, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(px, py + planet.size * 0.35, planet.size * 0.6, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  // Nama + jarak dari kapal.
  const dist = Math.round(Math.hypot(world.ship.x - pos.x, world.ship.y - pos.y));
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(planet.name.toUpperCase(), px, py + planet.size + 24);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#9fd8ff';
  ctx.fillText(`${dist} km`, px, py + planet.size + 42);
}

function drawSites(ctx, cam, world) {
  for (const site of SITES) {
    const pos = sitePosition(site, world.time);
    const sx = pos.x - cam.x;
    const sy = pos.y - cam.y;
    if (sx < -40 || sx > VIEW_W + 40 || sy < -40 || sy > VIEW_H + 40) continue;
    const done = world.scanned.includes(site.id);
    const pulse = 1 + 0.12 * Math.sin(world.time * 4);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(pulse, pulse);
    ctx.strokeStyle = done ? '#34d399' : '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = done ? '#34d399' : '#ffd166';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = done ? '#34d399' : '#ffe9a8';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(done ? `✓ ${site.name}` : `◇ ${site.name}`, sx, sy - 22);
  }
}

function drawAsteroids(ctx, cam, world) {
  for (const rock of world.asteroids) {
    const rx = rock.x - cam.x;
    const ry = rock.y - cam.y;
    if (rx < -30 || rx > VIEW_W + 30 || ry < -30 || ry > VIEW_H + 30) continue;
    ctx.fillStyle = rock.mined ? 'rgba(120,120,130,0.35)' : '#8a7f72';
    ctx.beginPath();
    for (let i = 0; i < 7; i++) {
      const a = rock.spin + (i / 7) * Math.PI * 2;
      const rr = rock.r * (0.8 + 0.25 * Math.sin(i * 2.7));
      const vx = rx + Math.cos(a) * rr;
      const vy = ry + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function drawStation(ctx, cam) {
  const sx = STATION.x - cam.x;
  const sy = STATION.y - cam.y;
  ctx.fillStyle = '#1f2937';
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(sx, sy, STATION.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(sx - 34, sy - 4, 14, 8);
  ctx.fillRect(sx + 20, sy - 4, 14, 8);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PANGKALAN FAJAR', sx, sy - STATION.radius - 12);
  ctx.fillStyle = '#9fd8ff';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('pulang ke sini setelah 3 target misi ter-scan', sx, sy + STATION.radius + 20);
}

function drawShip(ctx, cam, world) {
  const ship = world.ship;
  const sx = ship.x - cam.x;
  const sy = ship.y - cam.y;
  // Jejak mesin: titik pijar yang membesar lalu redup di belakang kapal.
  for (const dot of world.trail) {
    if (dot.life <= 0) continue;
    ctx.globalAlpha = Math.max(0, dot.life) * 0.65;
    ctx.fillStyle = dot.life > 0.3 ? '#ffb347' : '#2fd4c4';
    ctx.beginPath();
    ctx.arc(dot.x - cam.x, dot.y - cam.y, 2 + dot.life * 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(ship.angle);
  // Api thrust.
  if (ship.thrusting && world.fuel > 0) {
    const flame = 16 + Math.random() * 14;
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.moveTo(-14, -6);
    ctx.lineTo(-14 - flame, 0);
    ctx.lineTo(-14, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe66d';
    ctx.beginPath();
    ctx.moveTo(-14, -3);
    ctx.lineTo(-14 - flame * 0.55, 0);
    ctx.lineTo(-14, 3);
    ctx.closePath();
    ctx.fill();
  }
  // Lambung KRI Arunika: panah vektor putih-teal dengan garis merah khas.
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#0ea5a5';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(-14, -12);
  ctx.lineTo(-7, 0);
  ctx.lineTo(-14, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e11d48';
  ctx.fillRect(-4, -3, 10, 6);
  ctx.fillStyle = '#0ea5a5';
  ctx.beginPath();
  ctx.arc(8, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Lingkaran scan saat memindai.
  if (world.scanProgress > 0) {
    const target = world.scanTarget === 'mine' ? nearestAsteroid(world) : nearestSite(world);
    if (target) {
      const tp = world.scanTarget === 'mine' ? { x: target.rock.x, y: target.rock.y } : target.pos;
      ctx.strokeStyle = '#2fd4c4';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(tp.x - cam.x, tp.y - cam.y, 26 + world.scanProgress * 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(tp.x - cam.x, tp.y - cam.y);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KRI ARUNIKA', sx, sy - 30);
}

function drawParticlesAndPopups(ctx, cam, world) {
  // Pecahan kristal beterbangan dari scan/mining.
  for (const dot of world.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, dot.life));
    ctx.fillStyle = dot.color;
    ctx.save();
    ctx.translate(dot.x - cam.x, dot.y - cam.y);
    ctx.rotate(dot.life * 6);
    ctx.fillRect(-dot.size / 2, -dot.size / 2, dot.size, dot.size);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  // Popup skor melayang: +400 SCAN, +135 TITANIUM, dst.
  ctx.textAlign = 'center';
  for (const popup of world.popups) {
    ctx.globalAlpha = Math.max(0, Math.min(1, popup.life));
    ctx.fillStyle = popup.color;
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillText(popup.text, popup.x - cam.x, popup.y - cam.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawTargetGuide(ctx, cam, world) {
  const target = currentTarget(world);
  const ship = world.ship;
  const sx = ship.x - cam.x;
  const sy = ship.y - cam.y;
  const dest = target ? target.pos : { x: STATION.x, y: STATION.y };
  const dx = dest.x - ship.x;
  const dy = dest.y - ship.y;
  const dist = Math.round(Math.hypot(dx, dy));
  const angle = Math.atan2(dy, dx);
  // Cincin berdenyut di target aktif.
  const tx = dest.x - cam.x;
  const ty = dest.y - cam.y;
  if (tx > -60 && tx < VIEW_W + 60 && ty > -60 && ty < VIEW_H + 60) {
    const pulse = 20 + 5 * Math.sin(world.time * 5);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(tx, ty, pulse + 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(target ? '▼ TARGET MISI' : '▼ PULANG', tx, ty - pulse - 24);
    ctx.textAlign = 'left';
  }
  // Panah penunjuk di sisi kapal + jarak.
  ctx.save();
  ctx.translate(sx + Math.cos(angle) * 58, sy + Math.sin(angle) * 58);
  ctx.rotate(angle);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.moveTo(13, 0);
  ctx.lineTo(-7, -8);
  ctx.lineTo(-7, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const perpX = -Math.sin(angle);
  const perpY = Math.cos(angle);
  ctx.fillText(`${dist} km`, sx + Math.cos(angle) * 88 + perpX * 10, sy + Math.sin(angle) * 88 + perpY * 10 + 4);
  ctx.textAlign = 'left';
}

function drawHud(ctx, world) {
  // Bilah atas: judul + angka resource besar.
  ctx.fillStyle = 'rgba(3,7,18,0.88)';
  ctx.fillRect(0, 0, VIEW_W, HUD_H);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ARUNIKA', 16, 28);
  ctx.fillStyle = '#9fd8ff';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('EKSPEDISI BINTANG FAJAR', 16, 48);
  const stats = [
    ['SKOR', String(world.scoreLive), '#ffd166'],
    ['BAHAN BAKAR', `${Math.max(0, Math.round(world.fuel))}%`, world.fuel < 25 ? '#ff6b6b' : '#7ee787'],
    ['TITANIUM', String(world.titanium), '#e8e8e8'],
    ['HELIUM-3', String(world.helium), '#c4b5fd'],
    ['SITUS', `${world.scanned.length}/6`, '#2fd4c4'],
  ];
  let x = 300;
  for (const [label, value, color] of stats) {
    ctx.fillStyle = '#8ea2c0';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText(label, x, 20);
    ctx.fillStyle = color;
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(value, x, 50);
    x += label === 'BAHAN BAKAR' ? 165 : 130;
  }
  // Bilah bahan bakar + lambung (hull) bertumpuk di bawah angka bahan bakar.
  ctx.fillStyle = '#8ea2c0';
  ctx.font = 'bold 9px system-ui, sans-serif';
  ctx.fillText('BB', 448, 59);
  ctx.fillText('HL', 448, 69);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(466, 52, 110, 5);
  ctx.fillRect(466, 62, 110, 5);
  ctx.fillStyle = world.fuel < 25 ? '#ff6b6b' : '#2fd4c4';
  ctx.fillRect(466, 52, 110 * Math.max(0, world.fuel) / 100, 5);
  ctx.fillStyle = world.hull < 40 ? '#ff6b6b' : '#7ee787';
  ctx.fillRect(466, 62, 110 * Math.max(0, world.hull) / 100, 5);
  // Misi.
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(missionObjective(world), VIEW_W - 16, 28);
  ctx.fillStyle = '#8ea2c0';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('WASD / panah terbang · Spasi scan & mining · M mouse menu', VIEW_W - 16, 48);
  ctx.textAlign = 'left';
}

function drawMinimap(ctx, world) {
  const mw = 190;
  const mh = 126;
  const mx = 16;
  const my = VIEW_H - mh - 16;
  ctx.fillStyle = 'rgba(3,7,18,0.82)';
  ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1;
  ctx.strokeRect(mx, my, mw, mh);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('PETA SISTEM BINTANG FAJAR', mx + 8, my + 15);
  const sx = (v) => mx + 8 + (v / WORLD_WIDTH) * (mw - 16);
  const sy = (v) => my + 22 + (v / WORLD_HEIGHT) * (mh - 30);
  ctx.fillStyle = '#ffd666';
  ctx.beginPath();
  ctx.arc(sx(STAR.x), sy(STAR.y), 6, 0, Math.PI * 2);
  ctx.fill();
  for (const planet of PLANETS) {
    const pos = planetPosition(planet, world.time);
    ctx.fillStyle = planet.color;
    ctx.beginPath();
    ctx.arc(sx(pos.x), sy(pos.y), 4, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const site of SITES) {
    const pos = sitePosition(site, world.time);
    ctx.fillStyle = world.scanned.includes(site.id) ? '#34d399' : '#ffd166';
    ctx.fillRect(sx(pos.x) - 2, sy(pos.y) - 2, 4, 4);
  }
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(sx(world.ship.x), sy(world.ship.y), 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.beginPath();
  ctx.arc(sx(world.ship.x), sy(world.ship.y), 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#8ea2c0';
  ctx.font = '10px system-ui, sans-serif';
  ctx.fillText('● kapal   ◆ situs   ● planet', mx + 8, my + mh - 6);
}

function drawChecklist(ctx, world) {
  const pw = 252;
  const px = 16;
  const py = HUD_H + 12;
  const ph = 34 + MISSION_TARGETS.length * 24 + 26;
  ctx.fillStyle = 'rgba(3,7,18,0.85)';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(px, py, pw, ph);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('TARGET MISI', px + 12, py + 21);
  ctx.font = '13px system-ui, sans-serif';
  const active = currentTarget(world);
  MISSION_TARGETS.forEach((id, i) => {
    const site = SITES.find((s) => s.id === id);
    const done = world.scanned.includes(id);
    const isActive = active && active.site.id === id;
    const y = py + 46 + i * 24;
    ctx.fillStyle = done ? '#34d399' : isActive ? '#ffd166' : '#64748b';
    ctx.fillText(done ? '✓' : isActive ? '▸' : '○', px + 12, y);
    ctx.fillStyle = done ? '#34d399' : isActive ? '#ffe9a8' : '#8ea2c0';
    ctx.font = isActive ? 'bold 13px system-ui, sans-serif' : '13px system-ui, sans-serif';
    ctx.fillText(site.name, px + 32, y);
    ctx.font = '13px system-ui, sans-serif';
  });
  const homeY = py + 46 + MISSION_TARGETS.length * 24;
  const allDone = !active;
  ctx.fillStyle = allDone ? '#ffd166' : '#64748b';
  ctx.fillText(allDone ? '▸' : '○', px + 12, homeY);
  ctx.fillStyle = allDone ? '#ffe9a8' : '#8ea2c0';
  ctx.font = allDone ? 'bold 13px system-ui, sans-serif' : '13px system-ui, sans-serif';
  ctx.fillText('Pulang ke Pangkalan Fajar', px + 32, homeY);
  ctx.font = '13px system-ui, sans-serif';
}

function drawLog(ctx, world) {
  const lw = 330;
  const lx = VIEW_W - lw - 16;
  const ly = HUD_H + 12;
  const lh = 30 + world.log.length * 22;
  ctx.fillStyle = 'rgba(3,7,18,0.85)';
  ctx.fillRect(lx, ly, lw, lh);
  ctx.strokeStyle = '#2fd4c4';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(lx, ly, lw, lh);
  ctx.fillStyle = '#2fd4c4';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('LOG PENEMUAN', lx + 12, ly + 20);
  ctx.font = '12px system-ui, sans-serif';
  world.log.forEach((line, i) => {
    ctx.fillStyle = i === world.log.length - 1 ? '#ffe9a8' : '#c7d2e8';
    ctx.fillText(line.slice(0, 52), lx + 12, ly + 44 + i * 22);
  });
}

function drawStormBanner(ctx, world) {
  if (!world.storm.active) return;
  ctx.fillStyle = 'rgba(255,80,40,0.12)';
  ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  // Gelombang partikel surya: garis-garis oranye beterbangan memenuhi layar.
  const wave = Math.floor(world.time * 9);
  for (let i = 0; i < 46; i++) {
    const seed = i * 137 + wave * 61;
    const sx = ((seed * 7919) % 1400) - 60;
    const sy = HUD_H + ((seed * 104729) % 620);
    const len = 26 + (seed % 40);
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(255,190,80,0.75)' : 'rgba(255,110,50,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + len, sy + len * 0.22);
    ctx.stroke();
  }
  ctx.fillStyle = '#ff8a5c';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`⚠ BADAI SURYA — ${Math.ceil(world.storm.left)} dtk — HULL ${Math.round(world.hull)}% ⚠`, VIEW_W / 2, HUD_H + 30);
  ctx.textAlign = 'left';
}

function drawMessage(ctx, world) {
  if (world.messageTimer <= 0 || !world.message) return;
  ctx.font = 'bold 24px system-ui, sans-serif';
  const w = ctx.measureText(world.message).width + 36;
  ctx.fillStyle = 'rgba(3,7,18,0.82)';
  ctx.fillRect((VIEW_W - w) / 2, VIEW_H - 238, w, 40);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.fillText(world.message, VIEW_W / 2, VIEW_H - 210);
  ctx.textAlign = 'left';
}

function drawHint(ctx, world) {
  const site = nearestSite(world);
  const rock = nearestAsteroid(world);
  let hint = '';
  if (site && site.dist < TUNING.scanRange) hint = `TAHAN SPASI — memindai ${site.site.name}… ${Math.round(world.scanProgress * 100)}%`;
  else if (rock && rock.dist < TUNING.mineRange) hint = 'TAHAN SPASI — menambang asteroid…';
  else if (site) hint = `Situs terdekat: ${site.site.name} — ${Math.round(site.dist)} km`;
  if (!hint) return;
  ctx.fillStyle = 'rgba(3,7,18,0.8)';
  const w = ctx.measureText(hint).width + 24;
  ctx.fillRect((VIEW_W - w) / 2, VIEW_H - 52, w, 30);
  ctx.fillStyle = '#2fd4c4';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(hint, VIEW_W / 2, VIEW_H - 32);
  ctx.textAlign = 'left';
}

function drawOverlay(ctx, world) {
  ctx.fillStyle = 'rgba(3,7,18,0.97)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  if (world.status === 'briefing') {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 54px system-ui, sans-serif';
    ctx.fillText('ARUNIKA', VIEW_W / 2, 150);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('EKSPEDISI BINTANG FAJAR', VIEW_W / 2, 190);
    ctx.fillStyle = '#c7d2e8';
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText('KRI Arunika menjelajahi sistem Bintang Fajar: 5 planet, sabuk asteroid,', VIEW_W / 2, 250);
    ctx.fillText('dan sebuah stasiun karam. Ikuti PANAH EMAS: scan 3 target misi berurutan', VIEW_W / 2, 276);
    ctx.fillText('(Monolit Arunika → Reruntuhan Kirana → Stasiun Karam), tambang titanium,', VIEW_W / 2, 302);
    ctx.fillText('lalu pulang sebelum bahan bakar habis. Waspadai badai surya.', VIEW_W / 2, 328);
    ctx.fillStyle = '#2fd4c4';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText('WASD / panah — terbang      Spasi — scan & mining      Mouse — menu', VIEW_W / 2, 372);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('TEKAN ENTER ATAU KLIK UNTUK BERANGKAT', VIEW_W / 2, 420);
    ctx.fillStyle = '#8ea2c0';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('Misi: 3 target berurutan · skor naik tiap aksi · hindari badai surya', VIEW_W / 2, 486);
  } else if (world.status === 'won') {
    ctx.fillStyle = '#7ee787';
    ctx.font = 'bold 48px system-ui, sans-serif';
    ctx.fillText('MISI SELESAI!', VIEW_W / 2, 140);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText(`SKOR ${world.score}`, VIEW_W / 2, 215);
    ctx.fillStyle = '#c7d2e8';
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText('KRI Arunika kembali ke Pangkalan Fajar. Bintang Fajar kini punya peta.', VIEW_W / 2, 258);
    // Ringkasan statistik ekspedisi.
    const mins = Math.floor(world.time / 60);
    const secs = Math.floor(world.time % 60);
    const statsRows = [
      ['Target misi ter-scan', '3 / 3'],
      ['Total situs ter-scan', `${world.scanned.length} / 6`],
      ['Titanium terkumpul', String(world.titanium)],
      ['Helium-3 terkumpul', String(world.helium)],
      ['Kristal terkumpul', String(world.crystals)],
      ['Bahan bakar sisa', `${Math.max(0, Math.round(world.fuel))}%`],
      ['Hull tersisa', `${Math.round(world.hull)}%`],
      ['Waktu ekspedisi', `${mins}:${String(secs).padStart(2, '0')}`],
    ];
    ctx.font = '16px system-ui, sans-serif';
    statsRows.forEach(([label, value], i) => {
      const y = 306 + i * 27;
      ctx.fillStyle = '#8ea2c0';
      ctx.textAlign = 'right';
      ctx.fillText(label, VIEW_W / 2 - 16, y);
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(value, VIEW_W / 2 + 16, y);
      ctx.font = '16px system-ui, sans-serif';
      ctx.textAlign = 'center';
    });
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('TEKAN R UNTUK EKSPEDISI BARU', VIEW_W / 2, 560);
  } else if (world.status === 'lost') {
    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 48px system-ui, sans-serif';
    ctx.fillText('BAHAN BAKAR HABIS', VIEW_W / 2, 170);
    ctx.fillStyle = '#c7d2e8';
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText('KRI Arunika terombang-ambing di antariksa dalam. Pangkalan Fajar', VIEW_W / 2, 225);
    ctx.fillText('menunggu sinyal yang tak pernah datang. Rencanakan rute lebih hemat.', VIEW_W / 2, 251);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('TEKAN R UNTUK MENCOBA LAGI', VIEW_W / 2, 330);
  }
  ctx.textAlign = 'left';
}

export function renderGame(ctx, world) {
  const cam = cameraFor(world);
  drawBackground(ctx, cam, world.time);
  drawStar(ctx, cam, world.time);
  for (const planet of PLANETS) drawPlanet(ctx, cam, world, planet);
  drawAsteroids(ctx, cam, world);
  drawStation(ctx, cam);
  drawSites(ctx, cam, world);
  drawShip(ctx, cam, world);
  drawParticlesAndPopups(ctx, cam, world);
  drawStormBanner(ctx, world);
  drawHud(ctx, world);
  drawMinimap(ctx, world);
  drawLog(ctx, world);
  if (world.status === 'play') {
    drawChecklist(ctx, world);
    drawTargetGuide(ctx, cam, world);
    drawMessage(ctx, world);
    drawHint(ctx, world);
  }
  if (world.status !== 'play') drawOverlay(ctx, world);
}
