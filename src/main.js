import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/manrope';
import './style.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { initHero } from './hero.js';
import { initNetwork } from './network.js';

gsap.registerPlugin(ScrollTrigger, SplitText);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = matchMedia('(hover: none)').matches;

/* ---------------- Smooth scroll (Lenis) ---------------- */
const lenis = new Lenis({ duration: 1.25, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: !reduce });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
lenis.stop();
document.body.classList.add('is-loading');

/* ---------------- Three.js scenes ---------------- */
const hero = initHero(document.getElementById('heroCanvas'));
const net = initNetwork(document.getElementById('netCanvas'));

/* ---------------- Preloader ---------------- */
const loaderNum = document.getElementById('loaderNum');
const counter = { v: 0 };
const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
const loadTl = gsap.timeline({ paused: true });
loadTl
  .to(counter, { v: 100, duration: reduce ? 0.2 : 1.8, ease: 'power2.inOut', onUpdate: () => (loaderNum.textContent = Math.round(counter.v)) })
  .to('.loader__coin', { scale: 0, duration: 0.4, ease: 'back.in(2)' })
  .to('#loader', { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '-=0.1')
  .add(() => { document.body.classList.remove('is-loading'); lenis.start(); document.getElementById('loader').remove(); })
  .add(heroIntro(), '-=0.6');
gsap.set('#loader', { clipPath: 'inset(0 0 0% 0)' });
fontsReady.then(() => { buildSplits(); loadTl.play(); ScrollTrigger.refresh(); });

function heroIntro() {
  const tl = gsap.timeline();
  const lines = document.querySelectorAll('.hero__title .line');
  lines.forEach((l) => { l.innerHTML = `<span>${l.innerHTML}</span>`; });
  const split = SplitText.create('.hero__title .line > span', { type: 'chars' });
  tl.to(hero, { intro: 1, duration: 2.2, ease: 'expo.out' }, 0)
    .from(split.chars, { yPercent: 120, rotate: 12, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.025 }, 0.1)
    .from('.hero__eyebrow', { y: 30, opacity: 0, duration: 0.8, ease: 'power3.out' }, 0.2)
    .from('.hero__sub', { y: 30, opacity: 0, duration: 0.9, ease: 'power3.out' }, 0.6)
    .from('.hero__meta', { opacity: 0, duration: 1 }, 0.9)
    .from('.nav', { y: -60, opacity: 0, duration: 0.9, ease: 'power3.out' }, 0.5);
  return tl;
}

/* ---------------- Hero scroll ---------------- */
gsap.to(hero, { progress: 1, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true} });
ScrollTrigger.create({ trigger: '.hero', start: 'top bottom', end: 'bottom top', onToggle: (s) => (hero.visible = s.isActive) });
gsap.to('.hero__inner', { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

/* ---------------- Marquee ---------------- */
const mq = gsap.to('.marquee__track', { xPercent: -50, duration: 22, ease: 'none', repeat: -1 });
ScrollTrigger.create({ onUpdate: (s) => gsap.to(mq, { timeScale: s.direction * (1 + Math.min(Math.abs(s.getVelocity()) / 400, 5)), duration: 0.3, overwrite: true }) });

/* ---------------- Split text reveals ---------------- */
function buildSplits() {
  document.querySelectorAll('.split').forEach((el) => {
    const s = SplitText.create(el, { type: 'words', mask: 'words' });
    gsap.from(s.words, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: el, start: 'top 85%' } });
  });
  // Big idea: word by word scrubbed lighting
  const big = SplitText.create('#bigText', { type: 'words', wordsClass: 'w' });
  gsap.to(big.words, { opacity: 1, color: (i) => (i >= 4 && i <= 9 ? '#F2B94B' : '#F9F7F1'), stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '#bigText', start: 'top 80%', end: 'bottom 35%', scrub: true } });
}

gsap.utils.toArray('.reveal').forEach((el) => {
  gsap.from(el, { y: 50, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
});

/* ---------------- Card entrances ---------------- */
gsap.utils.toArray('.cards3, .steps3, .stats').forEach((grid) => {
  gsap.from(grid.children, { y: 120, rotateX: -35, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, transformOrigin: '50% 100%', scrollTrigger: { trigger: grid, start: 'top 85%' } });
});
gsap.from('.flip', { y: 140, rotateY: -90, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.flips', start: 'top 85%' } });
document.querySelectorAll('.flip').forEach((f) => {
  f.addEventListener('click', () => f.classList.toggle('is-flipped'));
  f.addEventListener('keydown', (e) => { if (e.key === 'Enter') f.classList.toggle('is-flipped'); });
});

/* ---------------- 3D tilt cards ---------------- */
if (!isTouch) {
  document.querySelectorAll('.tilt').forEach((el) => {
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' });
    const sc = gsap.quickTo(el, 'scale', { duration: 0.6, ease: 'power3.out' });
    gsap.set(el, { transformPerspective: 900 });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      ry((x - 0.5) * 22); rx((0.5 - y) * 22); sc(1.04);
      el.style.setProperty('--mx', `${x * 100}%`);
      el.style.setProperty('--my', `${y * 100}%`);
    });
    el.addEventListener('pointerleave', () => { rx(0); ry(0); sc(1); });
  });
}

/* ---------------- Root causes: horizontal scroll ---------------- */
const track = document.getElementById('causesTrack');
const hDist = () => track.scrollWidth - innerWidth;
const hTween = gsap.to(track, {
  x: () => -hDist(), ease: 'none',
  scrollTrigger: { id: 'causes', trigger: '.causes', pin: '.causes__pin', start: 'top top', end: () => '+=' + hDist(), scrub: 1, invalidateOnRefresh: true },
});
gsap.to('#causesBar', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.causes', start: 'top top', end: () => '+=' + hDist(), scrub: true } });
gsap.utils.toArray('.hcard').forEach((c) => {
  gsap.from(c, { rotateY: -30, rotateZ: 4, y: 60, opacity: 0.2, ease: 'power2.out', scrollTrigger: { trigger: c, containerAnimation: hTween, start: 'left 95%', end: 'left 60%', scrub: true } });
});

/* ---------------- Implications: stacking cards ---------------- */
const stackCards = gsap.utils.toArray('.stack__card');
stackCards.forEach((card, i) => {
  if (i === stackCards.length - 1) return;
  gsap.to(card, { scale: 0.88 + i * 0.03, filter: 'brightness(.85)', rotateX: 8, ease: 'none', scrollTrigger: { trigger: stackCards[i + 1], start: 'top bottom', end: 'top 14%', scrub: true } });
});

/* ---------------- Evidence: counters + rings ---------------- */
document.querySelectorAll('.count').forEach((el) => {
  const obj = { v: 0 };
  gsap.to(obj, { v: +el.dataset.to, duration: 2.2, ease: 'power3.out', onUpdate: () => (el.textContent = Math.round(obj.v)), scrollTrigger: { trigger: el, start: 'top 85%' } });
});
document.querySelectorAll('.ring__fg').forEach((c) => {
  const C = 2 * Math.PI * 52;
  gsap.set(c, { strokeDasharray: C, strokeDashoffset: C });
  gsap.to(c, { strokeDashoffset: C * (1 - c.dataset.pct / 100), duration: 2.2, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 85%' } });
});

/* ---------------- Course: 3D carousel ---------------- */
gsap.timeline({ scrollTrigger: { id: 'course', trigger: '.course', pin: '.course__pin', start: 'top top', end: '+=300%', scrub: 1 } })
  .fromTo('#ring', { rotateY: 30, rotateX: -8 }, { rotateY: -300, rotateX: 4, ease: 'none' });
gsap.from('.mod', { opacity: 0, y: 200, stagger: 0.08, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.course', start: 'top 60%' } });

/* ---------------- Launch timeline ---------------- */
const path = document.getElementById('tlPath');
const len = path.getTotalLength();
gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
gsap.to(path, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '#timeline', start: 'top 80%', end: 'bottom 60%', scrub: true } });
gsap.from('.tstep', { y: 80, opacity: 0, stagger: 0.18, duration: 1, ease: 'back.out(1.6)', scrollTrigger: { trigger: '#timeline', start: 'top 75%' } });
gsap.from('.tstep__dot', { scale: 0, rotate: -180, stagger: 0.18, duration: 1, ease: 'back.out(2)', scrollTrigger: { trigger: '#timeline', start: 'top 75%' } });
gsap.from('.formula > *', { scale: 0.4, opacity: 0, stagger: 0.08, duration: 0.7, ease: 'back.out(2)', scrollTrigger: { trigger: '.formula', start: 'top 88%' } });

/* ---------------- Big idea network ---------------- */
ScrollTrigger.create({ trigger: '.bigidea', start: 'top bottom', end: 'bottom top', onToggle: (s) => (net.visible = s.isActive) });
gsap.to(net, { progress: 1, ease: 'none', scrollTrigger: { trigger: '.bigidea', start: 'top 70%', end: 'bottom 60%', scrub: true } });
gsap.from('.big1, .big2', { xPercent: (i) => (i ? 30 : -30), opacity: 0, ease: 'none', scrollTrigger: { trigger: '.bigidea__cta', start: 'top 95%', end: 'top 55%', scrub: true } });

/* ---------------- About ---------------- */
gsap.fromTo('.about__photo img', { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
gsap.from('.about__photo', { clipPath: 'inset(100% 0 0 0 round 32px)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: '.about', start: 'top 70%' } });

/* ---------------- Thanks ---------------- */
gsap.from('.thanks__title span', { yPercent: 100, rotate: (i) => (i ? 8 : -8), opacity: 0, stagger: 0.15, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.thanks', start: 'top 70%' } });

/* ---------------- Scroll progress bar ---------------- */
gsap.to('#progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

/* ---------------- Custom cursor ---------------- */
if (!isTouch) {
  const cur = document.getElementById('cursor'), dot = document.getElementById('cursorDot');
  const cx = gsap.quickTo(cur, 'x', { duration: 0.5, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: 0.5, ease: 'power3' });
  addEventListener('pointermove', (e) => { cx(e.clientX); cy(e.clientY); gsap.set(dot, { x: e.clientX, y: e.clientY }); });
  document.querySelectorAll('a, button, .tilt, .flip, .sim__toggle, .hcard, .mod').forEach((el) => {
    el.addEventListener('pointerenter', () => cur.classList.add('is-hover'));
    el.addEventListener('pointerleave', () => cur.classList.remove('is-hover'));
  });
}

/* ---------------- Nav anchors via Lenis ---------------- */
document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  const id = a.getAttribute('href');
  lenis.scrollTo(id === '#top' ? 0 : id, { duration: 1.6 });
}));

/* ---------------- Interactive budget simulator ---------------- */
const WEEKS = [210, 150, 260, 125];
const ITEMS = [
  { name: 'Rent & utilities', tag: 'Essential', need: 70, c: '#162640' },
  { name: 'Food', tag: 'Essential', need: 50, c: '#1A8984' },
  { name: 'Transport', tag: 'Essential', need: 20, c: '#3cc4bd' },
  { name: 'Phone repair', tag: 'Unexpected', need: 40, c: '#E0705C', surprise: true },
  { name: 'School shoes goal', tag: 'Small goal', need: 30, c: '#F2B94B' },
  { name: 'Buffer for next week', tag: 'Flexible', need: 60, c: '#9db4cf', rest: true },
];
let week = 0;
const planEl = document.getElementById('plan');
const surpriseEl = document.getElementById('surprise');
planEl.innerHTML = ITEMS.map((it, i) => `
  <div class="pl" data-i="${i}" style="--c:${it.c}">
    <div class="pl__name">${it.name}<small>${it.tag}</small></div>
    <div class="pl__bar"><div class="pl__fill"></div></div>
    <div class="pl__val">0</div>
  </div>`).join('');
const incomeObj = { v: 0 };

function runSim() {
  const income = WEEKS[week];
  const surprise = surpriseEl.checked;
  let left = income;
  const result = ITEMS.map((it) => {
    if (it.surprise && !surprise) return { a: 0, hidden: true };
    const want = it.rest ? left : it.need;
    const a = Math.max(0, Math.min(left, want));
    left -= a;
    return { a, short: !it.rest && a < it.need };
  });
  planEl.querySelectorAll('.pl').forEach((row, i) => {
    const r = result[i], it = ITEMS[i];
    gsap.to(row, { height: r.hidden ? 0 : 'auto', opacity: r.hidden ? 0 : 1, marginTop: r.hidden ? -16 : 0, duration: 0.5, ease: 'power3.out' });
    row.querySelector('.pl__fill').style.width = `${Math.min(100, (r.a / it.need) * 100)}%`;
    const v = row.querySelector('.pl__val');
    const o = { v: +v.textContent || 0 };
    gsap.to(o, { v: r.a, duration: 0.9, ease: 'power3.out', onUpdate: () => (v.textContent = Math.round(o.v)) });
    v.style.color = r.short ? '#E0705C' : '';
  });
  gsap.to(incomeObj, { v: income, duration: 0.9, ease: 'power3.out', onUpdate: () => (document.getElementById('incomeVal').textContent = Math.round(incomeObj.v)) });
  const pile = document.getElementById('coinPile');
  pile.innerHTML = '<i></i>'.repeat(Math.round(income / 10));
  gsap.from(pile.children, { y: -40, opacity: 0, scale: 0, stagger: 0.015, duration: 0.5, ease: 'back.out(3)' });

  const essentials = 140;
  let msg;
  if (income < essentials) msg = `⚠️ This week's income (${income}) doesn't cover essentials (${essentials}). The plan protects rent and food first. Reflection: what support or information would help — and which questions should we ask before borrowing?`;
  else if (surprise && result[4].short) msg = `💥 The unexpected expense pushed the small goal back. That's not failure — it's exactly why a flexible plan and a small buffer matter.`;
  else if (result[5].a > 0) msg = `✅ Essentials covered, goal funded, and ${result[5].a} coins saved as a buffer for a harder week. Good weeks can help prepare for bad ones.`;
  else msg = `🙂 Essentials and the goal are covered, but nothing is left for a buffer this week. What could change next week?`;
  document.getElementById('simMsg').textContent = msg;
}
document.querySelectorAll('#weeks button').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('#weeks button').forEach((x) => x.classList.remove('is-active'));
  b.classList.add('is-active');
  week = +b.dataset.w;
  runSim();
}));
surpriseEl.addEventListener('change', runSim);
ScrollTrigger.create({ trigger: '.sim', start: 'top 75%', once: true, onEnter: runSim });

/* ---------------- Presentation mode: section dots + arrow keys ---------------- */
const sections = gsap.utils.toArray('[data-section]');
const dotsEl = document.getElementById('dots');
sections.forEach((s, i) => {
  const b = document.createElement('button');
  b.innerHTML = `<span>${s.dataset.section}</span>`;
  b.setAttribute('aria-label', s.dataset.section);
  b.addEventListener('click', () => lenis.scrollTo(stopFor(s), { duration: 1.6 }));
  dotsEl.appendChild(b);
  ScrollTrigger.create({ trigger: s, start: 'top 50%', end: 'bottom 50%', onToggle: (st) => st.isActive && setDot(i) });
});
function setDot(i) { dotsEl.querySelectorAll('button').forEach((b, j) => b.classList.toggle('is-active', i === j)); }
function stopFor(s) { return s.getBoundingClientRect().top + scrollY; }

function stops() {
  const list = [];
  sections.forEach((s) => {
    const top = stopFor(s);
    list.push(top);
    if (s.id === 'causes' || s.id === 'course') {
      const st = ScrollTrigger.getById(s.id);
      const n = s.id === 'causes' ? 5 : 6;
      for (let k = 1; k <= n; k++) list.push(st.start + ((st.end - st.start) * k) / n);
    }
    if (s.id === 'implications') {
      const stack = document.querySelector('.stack');
      let acc = stack.getBoundingClientRect().top + scrollY;
      document.querySelectorAll('.stack__card').forEach((c, k) => {
        if (k) list.push(acc - innerHeight * 0.14);
        acc += c.offsetHeight + parseFloat(getComputedStyle(c).marginBottom);
      });
    }
  });
  return [...new Set(list.map(Math.round))].sort((a, b) => a - b);
}
addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('input, textarea')) return;
  if ((e.key === ' ' || e.key === 'Enter') && e.target.closest && e.target.closest('button, label, .flip')) return;
  const next = ['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key);
  const prev = ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key);
  if (!next && !prev) return;
  e.preventDefault();
  const y = lenis.targetScroll ?? scrollY;
  const list = stops();
  const target = next ? list.find((v) => v > y + 5) : [...list].reverse().find((v) => v < y - 5);
  if (target !== undefined) lenis.scrollTo(target, { duration: 1.4 });
});

addEventListener('load', () => ScrollTrigger.refresh());
