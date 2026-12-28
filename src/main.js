import '@fontsource-variable/sora';
import '@fontsource-variable/noto-sans';
import './style.css';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!calm) document.documentElement.classList.add('anim');

/* Hero: the photo, brand colour and app screen change together. */
const hero = $('.hero');
const stage = $('.stage');
const steps = $$('.steps button');
const photos = $$('.photos img');
const screens = $$('.screen');
const pause = $('.pause');
let current = 0;
let paused = calm;
let visible = true;
let timer;

function show(i) {
  current = i;
  stage.dataset.step = i;
  steps.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  photos.forEach((p, n) => p.classList.toggle('on', n === i));
  screens.forEach((s, n) => s.classList.toggle('on', n === i));
}
function schedule() {
  clearTimeout(timer);
  const run = !paused && visible && !document.hidden;
  hero.classList.remove('playing');
  if (!run) return;
  void hero.offsetWidth; // restart the progress bar
  hero.classList.add('playing');
  timer = setTimeout(() => { show((current + 1) % steps.length); schedule(); }, 6000);
}
function setPaused(value, everything = false) {
  paused = value;
  if (everything) document.documentElement.classList.toggle('still', value);
  hero.classList.toggle('paused', paused);
  pause.setAttribute('aria-label', paused ? 'Play animations' : 'Pause animations');
  schedule();
}
steps.forEach((b, i) => b.addEventListener('click', () => { show(i); setPaused(true); }));
pause.addEventListener('click', () => setPaused(!paused, true));
document.addEventListener('visibilitychange', schedule);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; schedule(); }).observe(stage);
setPaused(paused);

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
    if (target.matches('.art,img')) target.classList.add('play-in');
    else if (target.matches('.sweep')) target.classList.add('run');
    else count(target);
  }), { threshold: 0.5 });
  $$('.art,.sweep,[data-count],.frame img').forEach((n) => once.observe(n));

  /* Slow, continuous movement: the ribbon sways like cloth and the contours drift.
     It runs only while on screen, and the pause button stops all of it. */
  const [gap, strand, panel] = $$('.curve.wide path');
  const [gapTall, strandTall, panelTall] = $$('.curve.tall path');
  const ribbon = (time) => {
    const a = 18 * Math.sin(time / 1700);
    const b = 11 * Math.sin(time / 1700 + 1.3);
    gap.setAttribute('d', `M668 -5C${596 + a} 170 ${752 + b} 390 652 605L692 605C${792 + b} 390 ${650 + a} 170 710 -5Z`);
    strand.setAttribute('d', `M668 -5C${596 + a} 170 ${752 + b} 390 652 605L676 605C${776 + b} 390 ${636 + a} 170 696 -5Z`);
    panel.setAttribute('d', `M706 -5C${646 + a} 170 ${788 + b} 390 688 605L1005 605L1005 -5Z`);
    const c = a * 0.7;
    const d = b * -0.9;
    gapTall.setAttribute('d', `M-5 26C120 ${-14 + c} 260 ${66 + d} 405 14L405 38C260 ${92 + d} 120 ${16 + c} -5 54Z`);
    strandTall.setAttribute('d', `M-5 26C120 ${-14 + c} 260 ${66 + d} 405 14L405 26C260 ${80 + d} 120 ${4 + c} -5 42Z`);
    panelTall.setAttribute('d', `M-5 50C120 ${12 + c} 260 ${88 + d} 405 34L405 105L-5 105Z`);
  };
  const scenes = [[stage, ribbon], [contours, (time) => drawContours(time / 5200)]].map(([node, paint]) => {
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
