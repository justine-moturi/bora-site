import '@fontsource-variable/sora';
import '@fontsource-variable/noto-sans';
import './style.css';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!calm) document.documentElement.classList.add('anim');

const NS = 'http://www.w3.org/2000/svg';
const el = (parent, tag, attrs) => {
  const node = document.createElementNS(NS, tag);
  for (const k in attrs) node.setAttribute(k, attrs[k]);
  parent.appendChild(node);
  return node;
};

/* Organic contour lines, as on the brand's shirt. They trace once on load. */
function topo(svg, color, cx, cy) {
  svg.innerHTML = '';
  const { clientWidth: w, clientHeight: h } = svg;
  for (let i = 1; i <= 16; i++) {
    let d = '';
    for (let a = 0; a <= 90; a++) {
      const t = (a / 90) * Math.PI * 2;
      const r = i * 52 * (1 + 0.13 * Math.sin(3 * t + i * 0.35) + 0.07 * Math.sin(5 * t - i * 0.5));
      d += (a ? 'L' : 'M') + (w * cx + r * Math.cos(t) * 1.25).toFixed(1) + ' ' + (h * cy + r * Math.sin(t) * 0.8).toFixed(1);
    }
    el(svg, 'path', { d, stroke: color, pathLength: 1 }).style.setProperty('--i', i);
  }
}
const lines = () => {
  topo($('#topo1'), '#f0eef7', 0.93, 0.12);
  topo($('#topo2'), '#17175c', 0.82, 0.55);
};
lines();
$$('.topo').forEach((s) => {
  s.classList.add('draw');
  setTimeout(() => s.classList.remove('draw'), 4200);
});
addEventListener('resize', lines);

/* The circle: 12 members, each a segment that fills as the group repays. */
const ring = $('#ring');
const range = $('#step');
const N = 12;
const pace = [9, 11, 10, 13, 8, 12, 10, 13, 11, 9, 12, 13];
const pt = (r, a) => [220 + r * Math.cos(a), 220 + r * Math.sin(a)];
const segments = [];
const dots = [];
for (let i = 0; i < N; i++) {
  const a = (i / N) * Math.PI * 2 - Math.PI / 2 + 0.03;
  const b = ((i + 1) / N) * Math.PI * 2 - Math.PI / 2 - 0.03;
  const [x1, y1] = pt(170, a), [x2, y2] = pt(170, b), [x3, y3] = pt(128, b), [x4, y4] = pt(128, a);
  const seg = el(ring, 'path', { class: 'm', d: `M${x1} ${y1}A170 170 0 0 1 ${x2} ${y2}L${x3} ${y3}A128 128 0 0 0 ${x4} ${y4}Z` });
  seg.style.setProperty('--i', i);
  segments.push(seg);
  const [x, y] = pt(198, (a + b) / 2);
  dots.push(el(ring, 'circle', { class: 'm', cx: x, cy: y, r: 10 }));
}
const big = el(ring, 'text', { x: 220, y: 226, 'font-size': 56, 'font-weight': 600 });
el(ring, 'text', { x: 220, y: 260, 'font-size': 18 }).textContent = 'repaid by the group';

function draw() {
  const step = +range.value;
  let sum = 0;
  pace.forEach((p, i) => {
    const f = Math.min(1, step / p);
    sum += f;
    segments[i].setAttribute('fill', f >= 1 ? '#33CC33' : f > 0.5 ? '#1f8f4b' : f > 0 ? '#1c4a5c' : '#1b1b62');
    dots[i].setAttribute('fill', f >= 1 ? '#EE8004' : '#34346f');
  });
  big.textContent = Math.round((sum / N) * 100) + '%';
}

/* Each payment travels from a member towards the centre. */
function coins(step) {
  for (let j = 0; j < 4; j++) {
    const i = (step * 5 + j * 3) % N;
    if (step > pace[i]) continue;
    const a = ((i + 0.5) / N) * Math.PI * 2 - Math.PI / 2;
    const [cx, cy] = pt(150, a);
    const coin = el(ring, 'circle', { cx, cy, r: 5, fill: '#fff' });
    coin.animate(
      [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${-Math.cos(a) * 55}px,${-Math.sin(a) * 55}px)`, opacity: 0 }],
      { duration: 600, delay: j * 70, easing: 'ease-in', fill: 'both' },
    ).onfinish = () => coin.remove();
  }
}

const play = $('.play');
let playing = !calm, seen = false, started = false, timer;
const label = () => (play.textContent = playing ? 'Pause' : 'Play');
function tick() {
  clearTimeout(timer);
  if (!playing || !seen || document.hidden) return;
  let step = +range.value;
  let wait = 520;
  if (step < 13) {
    range.value = ++step;
    draw();
    coins(step);
    if (step === 13) { ring.classList.add('full'); wait = 2200; }
  } else {
    ring.classList.remove('full');
    range.value = 0;
    draw();
    wait = 900;
  }
  timer = setTimeout(tick, wait);
}
play.addEventListener('click', () => { playing = !playing; label(); tick(); });
range.addEventListener('input', () => { playing = false; label(); clearTimeout(timer); draw(); });
document.addEventListener('visibilitychange', tick);
label();
draw();
new IntersectionObserver(([e]) => {
  seen = e.isIntersecting;
  if (seen && !started && !calm) {
    started = true;
    range.value = 0;
    draw();
    timer = setTimeout(tick, 2400);
  } else tick();
}, { threshold: 0.35 }).observe($('.circle'));

/* Reveal on scroll, with the figures counting up. */
function count(node) {
  const full = node.textContent;
  const m = full.match(/^(\+?)([\d,]+)(.*)$/);
  if (!m) return;
  const to = +m[2].replaceAll(',', '');
  const t0 = performance.now();
  (function step(t) {
    const k = Math.max(0, Math.min(1, (t - t0) / 1200));
    node.textContent = k < 1 ? m[1] + Math.round(to * (1 - (1 - k) ** 3)).toLocaleString('en-US') + m[3] : full;
    if (k < 1) requestAnimationFrame(step);
  })(t0);
}
if (!calm) {
  const reveal = $$('figure.band figcaption,#how .two>div,.app .intro>*,.phones figure,.stats>div,.quotes article,.photos img,.story>*,#team h2,.team>div,.end .box');
  const once = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    once.unobserve(e.target);
    if (e.target.matches('.stats>div')) count(e.target.querySelector('.num'));
  }), { threshold: 0.2 });
  reveal.forEach((node) => {
    node.classList.add('r');
    node.style.setProperty('--d', [...node.parentNode.children].indexOf(node) % 4);
    once.observe(node);
  });
}

/* Scroll-linked: the rail beside the steps, the photo and the phones. */
const list = $('ol');
const steps = $$('ol li');
const rail = document.createElement('li');
rail.className = 'rail';
rail.setAttribute('aria-hidden', 'true');
rail.style.cssText = 'display:block;padding:0;border:0;opacity:1';
rail.innerHTML = '<i></i>';
list.append(rail);
const photo = $('figure.band img');
const phones = $$('.phones img');
let queued = false;
function onScroll() {
  queued = false;
  const h = innerHeight;
  const first = steps[0].getBoundingClientRect();
  const last = steps.at(-1).getBoundingClientRect();
  rail.style.height = last.top - first.top + 'px';
  rail.style.setProperty('--p', Math.max(0, Math.min(1, (h * 0.65 - first.top - 43) / (last.top - first.top))));
  steps.forEach((s) => s.classList.toggle('on', s.getBoundingClientRect().top < h * 0.68));
  if (calm) return;
  const f = photo.getBoundingClientRect();
  if (f.bottom > 0 && f.top < h) photo.style.objectPosition = `50% ${20 + (60 * (h - f.top)) / (h + f.height)}%`;
  const box = $('.phones').getBoundingClientRect();
  const k = Math.max(-1, Math.min(1, (box.top + box.height / 2 - h / 2) / h));
  phones.forEach((p, i) => (p.style.transform = innerWidth > 900 ? `translateY(${k * [30, 70, 45][i]}px)` : ''));
}
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);
onScroll();

/* Logo strip: the list is written once here and doubled for a seamless loop. */
const logos = [
  ['logo-dartmouth.webp', 'Dartmouth', 'tall'], ['logo-uon.webp', 'University of Nairobi', 'tall'],
  ['logo-trivelta.webp', 'Trivelta'], ['logo-rebet.svg', 'ReBet'], ['logo-somtel.webp', 'Somtel', 'tall'],
  ['logo-later.svg', 'Later'], ['logo-plymouth-rock.svg', 'Plymouth Rock Assurance'],
];
const row = (hidden) => `<ul${hidden ? ' aria-hidden="true"' : ''}>${logos
  .map(([file, name, cls = '']) => `<li><img class="${cls}" src="/assets/${file}" alt="${hidden ? '' : name}"></li>`)
  .join('')}</ul>`;
$('.track').innerHTML = row(false) + row(true);
const toggle = $('.toggle');
toggle.addEventListener('click', () => {
  const paused = $('.logos').classList.toggle('paused');
  toggle.setAttribute('aria-pressed', paused);
  toggle.textContent = paused ? 'Play' : 'Pause';
});
