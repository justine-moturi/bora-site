import '@fontsource-variable/sora';
import '@fontsource-variable/noto-sans';
import './style.css';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!calm) document.documentElement.classList.add('anim');

const NAVY = '#050542', GREEN = '#33CC33', AMBER = '#EE8004', ORCHID = '#E157C7', SNOW = '#FFF6EA';

/* Hero: a market seen from above. Each stall is [x, y, radius]; the five largest have a trader underneath. */
const root = document.documentElement;
const market = $('.market');
const stalls = [[431, 710, 136], [720, 223, 130], [817, 666, 126], [132, 626, 124], [306, 229, 120], [542, 497, 88], [175, 406, 84], [888, 377, 82], [723, 464, 80], [898, 86, 78], [358, 457, 76], [239, 790, 56], [592, 69, 54], [466, 327, 52], [169, 103, 50], [465, 102, 48], [578, 351, 46]];
// photo, its size when the stall is 1 unit in radius, and the point of the photo to centre on
const traders = [
  ['reel-market-stall', 1280 / 720, 4.6, 0.55, 0.42],
  ['reel-fruit-seller', 1280 / 720, 3.9, 0.41, 0.43],
  ['reel-rice-sellers', 1280 / 720, 5.4, 0.62, 0.3],
  ['vegetable-business-800', 1600 / 1142, 5.2, 0.27, 0.25],
  ['market-women-800', 1600 / 1067, 4.4, 0.24, 0.36],
];
const cloths = [[NAVY, SNOW], [GREEN, SNOW], [ORCHID, SNOW], [NAVY, GREEN], [ORCHID, NAVY], [SNOW, GREEN], [SNOW, ORCHID], [GREEN, NAVY]];
const produce = [['#E2401B', '#C93213'], [GREEN, '#239b23'], ['#FFC53D', '#f0ae14'], ['#8f2f7d', '#74215f']];
const at = (r, a) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;

function canopy(r, i) {
  const n = r > 100 ? 12 : r > 60 ? 10 : 8;
  const [one, two] = cloths[i % cloths.length];
  const step = (Math.PI * 2) / n;
  let cloth = '';
  let edge = '';
  for (let k = 0; k < n; k++) {
    const s = k * step;
    const dip = at(r * 0.93, s + step / 2);
    cloth += `<path fill="${k % 2 ? two : one}" d="M0 0L${at(r, s)}Q${dip} ${at(r, s + step)}Z"/><path fill="#050542" opacity=".1" d="M0 0L${at(r, s)}Q${at(r * 0.955, s + step / 4)} ${at(r * 0.957, s + step / 2)}Z"/>`;
    edge += `${k ? '' : `M${at(r, 0)}`}Q${dip} ${at(r, s + step)}`;
  }
  const ring = i % 3 === 1 ? `<circle r="${r * 0.58}" fill="none" stroke="${one}" stroke-width="${r * 0.13}"/>` : '';
  return `<g class="canopy"><g transform="translate(${r * 0.07} ${r * 0.11})"><path d="${edge}Z" fill="${NAVY}" opacity=".25"/></g><g class="rock">${cloth}${ring}<circle r="${r * 0.09}" fill="${one === SNOW ? two : one}"/><circle r="${r * 0.045}" fill="#fff"/></g></g>`;
}
function underneath(r, i) {
  const R = r * 0.89;
  if (traders[i]) {
    const [name, ratio, scale, fx, fy] = traders[i];
    const w = r * scale;
    const hgt = w / ratio;
    return `<clipPath id="c${i}"><circle r="${R}"/></clipPath><image clip-path="url(#c${i})" href="/assets/${name}.webp" x="${-w * fx}" y="${-hgt * fy}" width="${w}" height="${hgt}" preserveAspectRatio="none"/><circle r="${R}" fill="none" stroke="#fff" stroke-width="${r * 0.05}"/>`;
  }
  const [fruit, shade] = produce[i % produce.length];
  let out = `<circle r="${r * 0.84}" fill="#8a4a12"/><circle r="${r * 0.76}" fill="#b0641e"/>`;
  [[0, 1], [0.27, 6], [0.54, 12]].forEach(([d, n]) => {
    for (let k = 0; k < n; k++) {
      const p = at(r * d, (k / n) * Math.PI * 2 + d).split(' ');
      out += `<circle cx="${p[0]}" cy="${p[1]}" r="${r * 0.135}" fill="${k % 3 ? fruit : shade}"/>`;
    }
  });
  return out;
}
/* Shoppers walk below the stalls, so they pass in and out of sight and never cross a face. */
const routes = [
  'M-40 250C180 160 330 420 520 330S820 180 1040 300', 'M1040 610C820 700 640 470 450 590S160 660 -40 540',
  'M330 -40C420 160 250 330 380 500S560 740 470 900', 'M690 900C640 700 820 560 700 380S610 130 740 -40',
  'M-40 760C200 720 380 820 600 760S880 700 1040 790', 'M1040 90C860 150 640 40 470 110S130 90 -40 60',
];
const shoppers = Array.from({ length: 14 }, (_, i) => ({ route: i % routes.length, offset: (i * 0.381) % 1, speed: 30 + ((i * 7) % 5) * 4 }));
const coats = [NAVY, SNOW, ORCHID, GREEN, '#E2401B'];
const shopper = (_, i) => `<g class="shopper"><ellipse cx="3" cy="5" rx="10" ry="19" fill="${NAVY}" opacity=".2"/><ellipse rx="9" ry="18" fill="${coats[i % 5]}"/>${i % 2 ? `<circle r="13" fill="#8a4a12"/><circle r="10.5" fill="#b0641e"/>${[[0, -5], [5, 2], [-5, 3], [0, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${produce[i % 4][0]}"/>`).join('')}` : `<circle r="9" fill="${i % 4 ? '#1A1A1A' : coats[(i + 2) % 5]}"/>`}</g>`;

const order = stalls.map((s, i) => [Math.hypot(s[0] - 500, s[1] - 430), i]).sort((p, q) => p[0] - q[0]).map(([, i]) => i);
market.innerHTML = `${routes.map((d) => `<path class="route" d="${d}" fill="none"/>`).join('')}
  <g>${shoppers.map(shopper).join('')}</g>
  <g>${stalls.map(([x, y, r], i) => `<g transform="translate(${x} ${y})">${underneath(r, i)}</g>`).join('')}</g>
  <g>${stalls.map(([x, y, r], i) => `<g class="stall" data-i="${i}" style="--n:${order.indexOf(i)}" transform="translate(${x} ${y})"><circle r="${r}" fill="transparent"/>${canopy(r, i)}</g>`).join('')}</g>`;

const parasols = $$('.stall');
const routeNodes = $$('.route');
const lengths = routeNodes.map((p) => p.getTotalLength());
const shopperNodes = $$('.shopper');
function walk(time) {
  shoppers.forEach((s, i) => {
    const len = lengths[s.route];
    const d = (s.offset * len + (time / 1000) * s.speed) % len;
    const p = routeNodes[s.route].getPointAtLength(d);
    const q = routeNodes[s.route].getPointAtLength(Math.min(len, d + 2));
    const turn = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI + 5 * Math.sin(time / 170 + i);
    shopperNodes[i].setAttribute('opacity', Math.max(0, Math.min(1, d / 50, (len - d) / 50)).toFixed(2));
    shopperNodes[i].setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${turn.toFixed(1)})`);
  });
}
walk(0);

/* Fold a parasol back by hand, or let the market show one trader at a time. */
let held = 0;
parasols.forEach((p) => {
  p.addEventListener('click', () => { held = Date.now(); p.classList.toggle('away'); });
});
let next = 0;
function reveal() {
  if (document.hidden || root.classList.contains('still') || Date.now() - held < 9000) return;
  parasols.forEach((p, i) => p.classList.toggle('away', i === next));
  next = (next + 1) % traders.length;
}
if (calm) parasols.forEach((p, i) => p.classList.toggle('away', i < 2));
else setTimeout(() => { reveal(); setInterval(reveal, 3800); }, 2900);

const pause = $('.pause');
if (calm) pause.remove();
pause.addEventListener('click', () => {
  const still = root.classList.toggle('still');
  pause.setAttribute('aria-label', still ? 'Play animations' : 'Pause animations');
});

/* A saving group, built from the simple round shapes of the logo. */
const N = '#050542', G = '#33CC33', A = '#EE8004', O = '#E157C7', HAIR = '#1A1A1A';
const group = [
  { cloth: A, skin: '#6b3f22', hair: 'wrap', wrap: N, trim: N },
  { cloth: N, skin: '#8a5532', hair: 'afro', trim: O },
  { cloth: G, skin: '#53301b', hair: 'short', trim: N },
  { cloth: O, skin: '#7a4a2a', hair: 'wrap', wrap: G, trim: N },
  { cloth: A, skin: '#5e3820', hair: 'afro', trim: G },
  { cloth: N, skin: '#8a5532', hair: 'wrap', wrap: O, trim: A },
];
const hairBack = { afro: (x, y) => `<circle fill="${HAIR}" cx="${x}" cy="${y + 50}" r="47"/>`, wrap: () => '', short: () => '' };
const hairFront = {
  afro: (x, y) => `<path fill="${HAIR}" d="M${x - 33} ${y + 56}C${x - 34} ${y + 14} ${x + 34} ${y + 14} ${x + 33} ${y + 56}C${x + 26} ${y + 40} ${x - 26} ${y + 40} ${x - 33} ${y + 56}Z"/>`,
  short: (x, y) => `<path fill="${HAIR}" d="M${x - 33} ${y + 56}C${x - 34} ${y + 14} ${x + 34} ${y + 14} ${x + 33} ${y + 56}C${x + 26} ${y + 40} ${x - 26} ${y + 40} ${x - 33} ${y + 56}Z"/>`,
  wrap: (x, y, c) => `<ellipse fill="${c}" cx="${x + 14}" cy="${y + 6}" rx="21" ry="17" transform="rotate(24 ${x + 14} ${y + 6})"/><path fill="${c}" d="M${x - 36} ${y + 58}C${x - 44} ${y - 4} ${x + 44} ${y - 4} ${x + 36} ${y + 58}C${x + 14} ${y + 36} ${x - 14} ${y + 36} ${x - 36} ${y + 58}Z"/>`,
};
const person = (p, i) => {
  const x = 60 + i * 97;
  const y = i % 2 ? 14 : 36;
  const beads = [-24, -12, 0, 12, 24].map((d) => `<circle fill="${p.trim}" cx="${x + d}" cy="${y + 126 - (d * d) / 48}" r="5"/>`).join('');
  return `<g class="person" style="--n:${i}"><g class="sway">${hairBack[p.hair](x, y)}
    <path fill="${p.cloth}" stroke="#FFF6EA" stroke-width="4" d="M${x - 58} 290V${y + 172}C${x - 58} ${y + 80} ${x + 58} ${y + 80} ${x + 58} ${y + 172}V290Z"/>
    <path fill="${p.skin}" d="M${x - 12} ${y + 80}h24v22a12 12 0 0 1-24 0z"/>${beads}
    <circle fill="${p.skin}" cx="${x}" cy="${y + 62}" r="33"/>${hairFront[p.hair](x, y, p.wrap)}
    ${p.hair === 'short' ? '' : `<circle fill="${A === p.cloth ? G : A}" cx="${x - 33}" cy="${y + 78}" r="5"/><circle fill="${A === p.cloth ? G : A}" cx="${x + 33}" cy="${y + 78}" r="5"/>`}</g></g>`;
};
$('#people').innerHTML = `<svg viewBox="-5 -4 610 244" preserveAspectRatio="xMidYMax meet">${group.map(person).join('')}</svg>`;

/* Group score dial. */
let ticks = '';
for (let i = 0; i <= 30; i++) {
  const a = Math.PI + (i / 30) * Math.PI;
  const p = (r) => `${(200 + r * Math.cos(a)).toFixed(1)} ${(190 + r * Math.sin(a)).toFixed(1)}`;
  ticks += `<path class="${i < 25 ? 'tick' : ''}" style="--n:${i}" d="M${p(132)}L${p(172)}" stroke="${i < 25 ? '#E157C7' : '#f0bfe5'}" stroke-width="8" stroke-linecap="round"/>`;
}
$('#dial').innerHTML = `<svg viewBox="0 0 400 205">${ticks}<g fill="#050542"><circle cx="200" cy="112" r="21"/><circle cx="150" cy="128" r="16"/><circle cx="250" cy="128" r="16"/><path d="M160 192c0-66 80-66 80 0zM118 192c0-52 40-54 50-32-10 8-14 20-14 32zM282 192c0-52-40-54-50-32 10 8 14 20 14 32z"/></g></svg>`;

/* Contour lines, as on the brand's shirt. */
const contours = $('.contours');
function drawContours(phase = 0) {
  const { clientWidth: w, clientHeight: h } = contours;
  let out = '';
  for (let i = 1; i <= 9; i++) {
    let d = '';
    for (let a = 0; a <= 120; a++) {
      const t = (a / 120) * Math.PI * 2;
      const r = i * 58 * (1 + 0.13 * Math.sin(3 * t + i * 0.35 + phase) + 0.07 * Math.sin(5 * t - i * 0.5 - phase * 1.4));
      d += `${a ? 'L' : 'M'}${(w * 0.93 + r * Math.cos(t) * 1.3).toFixed(1)} ${(h * 0.2 + r * Math.sin(t) * 0.8).toFixed(1)}`;
    }
    out += `<path d="${d}"/>`;
  }
  contours.innerHTML = out;
}
drawContours();
addEventListener('resize', () => drawContours());

/* Things that happen once, when they come into view. Text is never hidden. */
function count(node) {
  const full = node.textContent;
  const [, before, digits, after] = full.match(/^(\D*)([\d,]+)(.*)$/);
  const to = +digits.replaceAll(',', '');
  const start = performance.now();
  (function step(now) {
    const k = Math.max(0, Math.min(1, (now - start) / 1300));
    node.textContent = k < 1 ? before + Math.round(to * (1 - (1 - k) ** 3)).toLocaleString('en-US') + after : full;
    if (k < 1) requestAnimationFrame(step);
  })(start);
}
if (!calm) {
  const once = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    once.unobserve(target);
    if (target.matches('.art,img,.phone')) target.classList.add('play-in');
    else if (target.matches('.sweep')) target.classList.add('run');
    else count(target);
  }), { threshold: 0.5 });
  $$('.art,.phone,.sweep,[data-count],.frame img').forEach((n) => once.observe(n));

  /* Slow, continuous movement: shoppers cross the market and the contours drift.
     It runs only while on screen, and the pause button stops all of it. */
  const scenes = [[market, walk], [contours, (time) => drawContours(time / 5200)]].map(([node, paint]) => {
    const scene = { paint, on: false };
    new IntersectionObserver(([e]) => { scene.on = e.isIntersecting; }).observe(node);
    return scene;
  });
  let clock = 0;
  let last = 0;
  requestAnimationFrame(function frame(now) {
    const delta = now - last;
    if (delta > 30) {
      last = now;
      if (!document.documentElement.classList.contains('still')) {
        clock += Math.min(delta, 60);
        scenes.forEach((s) => s.on && s.paint(clock));
      }
    }
    requestAnimationFrame(frame);
  });

  /* The message and repayment tiles replay while they are on screen. */
  $$('.sms,.early').forEach((art) => {
    let replay;
    new IntersectionObserver(([e]) => {
      clearInterval(replay);
      if (!e.isIntersecting) return;
      replay = setInterval(() => {
        if (document.hidden || document.documentElement.classList.contains('still')) return;
        art.classList.remove('play-in');
        void art.offsetWidth;
        art.classList.add('play-in');
      }, 8000);
    }, { threshold: 0.5 }).observe(art);
  });
}
