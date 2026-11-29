// The night picture the puzzle is made of, painted once onto its own canvas: a crescent
// moon over quiet hills, a small house with one warm window, an owl on a branch, and stars.
// The renderer cuts this picture into eight wedges; each wedge shows its own slice, so the
// picture is whole only when every piece has been turned back to rest.

const SIZE = 720;
const CENTRE = SIZE / 2;

/** A soft ellipse of light, used for clouds and for the moon's glow. */
function puff(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** The crescent moon: a pale disc with a bite taken out of it by a sky-coloured disc. */
function crescentMoon(ctx, x, y, radius) {
  const glow = ctx.createRadialGradient(x, y, radius * 0.4, x, y, radius * 2.4);
  glow.addColorStop(0, 'rgba(242, 212, 146, 0.34)');
  glow.addColorStop(1, 'rgba(242, 212, 146, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius * 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2d492';
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c3763';
  ctx.beginPath();
  ctx.arc(x + radius * 0.52, y - radius * 0.28, radius * 0.86, 0, Math.PI * 2);
  ctx.fill();
}

/** The little house with one warm window, and the owl asleep on its branch. */
function houseAndOwl(ctx) {
  // House: a dark shape with a steep roof, a door, and one lit window.
  ctx.fillStyle = '#101736';
  ctx.beginPath();
  ctx.moveTo(196, 560);
  ctx.lineTo(196, 470);
  ctx.lineTo(262, 424);
  ctx.lineTo(328, 470);
  ctx.lineTo(328, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0b1030';
  ctx.beginPath();
  ctx.moveTo(186, 474);
  ctx.lineTo(262, 414);
  ctx.lineTo(338, 474);
  ctx.lineTo(328, 486);
  ctx.lineTo(196, 486);
  ctx.closePath();
  ctx.fill();
  // The one warm window, and the door beneath it.
  ctx.fillStyle = '#ffcf7d';
  ctx.fillRect(240, 488, 26, 30);
  ctx.fillStyle = '#1a2145';
  ctx.fillRect(250, 488, 2, 30);
  ctx.fillRect(240, 502, 26, 2);
  ctx.fillStyle = '#232c55';
  ctx.fillRect(288, 516, 22, 44);
  // Branch, and the owl: a small round body, folded wings, closed eyes.
  ctx.strokeStyle = '#0d1330';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(470, 560);
  ctx.quadraticCurveTo(540, 528, 612, 542);
  ctx.stroke();
  ctx.fillStyle = '#141b3d';
  ctx.beginPath();
  ctx.ellipse(548, 516, 26, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(548, 496, 18, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ear tufts and closed, sleeping eyes.
  ctx.beginPath();
  ctx.moveTo(534, 484);
  ctx.lineTo(530, 470);
  ctx.lineTo(542, 482);
  ctx.closePath();
  ctx.moveTo(562, 484);
  ctx.lineTo(566, 470);
  ctx.lineTo(554, 482);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8d97c4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(540, 496, 4, Math.PI * 0.15, Math.PI * 0.85);
  ctx.arc(556, 496, 4, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
}

/** Paint the whole night picture once and hand back its canvas. */
export function createNightPicture(random) {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');

  // The round sky, lighter at its heart and deeper toward the rim.
  const sky = ctx.createRadialGradient(CENTRE, CENTRE, 40, CENTRE, CENTRE, CENTRE);
  sky.addColorStop(0, '#33407a');
  sky.addColorStop(0.55, '#263069');
  sky.addColorStop(1, '#1a2148');
  ctx.fillStyle = sky;
  ctx.beginPath();
  ctx.arc(CENTRE, CENTRE, CENTRE, 0, Math.PI * 2);
  ctx.fill();

  // Stars: seeded, so the same seed paints the same sky.
  for (let index = 0; index < 150; index += 1) {
    const angle = random() * Math.PI * 2;
    const distance = Math.sqrt(random()) * (CENTRE - 18);
    const x = CENTRE + Math.cos(angle) * distance;
    const y = CENTRE + Math.sin(angle) * distance;
    const size = 0.7 + random() * 1.7;
    ctx.fillStyle = `rgba(223, 230, 255, ${0.35 + random() * 0.55})`;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }
  // A few bright stars with a soft cross of light.
  for (let index = 0; index < 7; index += 1) {
    const angle = random() * Math.PI * 2;
    const distance = 60 + random() * (CENTRE - 110);
    const x = CENTRE + Math.cos(angle) * distance;
    const y = CENTRE + Math.sin(angle) * distance;
    ctx.strokeStyle = 'rgba(233, 238, 255, 0.8)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - 7, y);
    ctx.lineTo(x + 7, y);
    ctx.moveTo(x, y - 7);
    ctx.lineTo(x, y + 7);
    ctx.stroke();
  }

  // Drifting clouds, low and slow, drawn before the moon so it shines through them.
  puff(ctx, 210, 210, 110, 26, 'rgba(178, 190, 235, 0.10)');
  puff(ctx, 520, 150, 130, 24, 'rgba(178, 190, 235, 0.09)');
  puff(ctx, 430, 300, 100, 22, 'rgba(178, 190, 235, 0.08)');

  crescentMoon(ctx, 492, 176, 62);

  // Quiet hills along the bottom, one behind the other.
  ctx.fillStyle = '#1d2650';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(200, 452, 400, 540);
  ctx.quadraticCurveTo(560, 606, 720, 520);
  ctx.lineTo(720, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#141a38';
  ctx.beginPath();
  ctx.moveTo(0, 620);
  ctx.quadraticCurveTo(240, 528, 470, 600);
  ctx.quadraticCurveTo(600, 640, 720, 596);
  ctx.lineTo(720, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();

  houseAndOwl(ctx);

  // A few fireflies low over the grass, still and soft.
  for (let index = 0; index < 9; index += 1) {
    const x = 60 + random() * 600;
    const y = 600 + random() * 80;
    ctx.fillStyle = `rgba(190, 220, 160, ${0.25 + random() * 0.3})`;
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas;
}
