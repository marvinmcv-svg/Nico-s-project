import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/manrope';
import './style.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import {
  createIcons, createElement, ChevronUp, ChevronDown, Sparkles, BookOpen, HeartHandshake, ArrowDown, Target,
  ShoppingCart, Scale, GraduationCap, Info, MapPin, Puzzle, DoorOpen, ShieldCheck, MousePointerClick, Lightbulb,
  CalendarRange, Landmark, CreditCard, Ear, Handshake, Presentation, RefreshCw, Repeat, ClipboardCheck,
  MessageCircleHeart, Check, TriangleAlert, CircleCheck, Zap, Smile,
} from 'lucide';
import { initNetwork } from './network.js';

gsap.registerPlugin(ScrollTrigger, SplitText);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DESKTOP = '(min-width: 901px) and (min-height: 560px)';
const isDesktop = () => matchMedia(DESKTOP).matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

createIcons({
  icons: {
    ChevronUp, ChevronDown, Sparkles, BookOpen, HeartHandshake, ArrowDown, Target, ShoppingCart, Scale, GraduationCap,
    Info, MapPin, Puzzle, DoorOpen, ShieldCheck, MousePointerClick, Lightbulb, CalendarRange, Landmark, CreditCard, Ear,
    Handshake, Presentation, RefreshCw, Repeat, ClipboardCheck, MessageCircleHeart, Check,
  },
});

/* ---------------- Smooth scroll ---------------- */
const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: !reduce });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
lenis.stop();

const net = initNetwork($('#netCanvas'));

/* ---------------- Build data-driven visuals ---------------- */
$$('.waffle').forEach((w) => { const on = +w.dataset.on; w.innerHTML = Array.from({ length: 100 }, (_, i) => `<i class="${i < on ? 'on' : ''}"></i>`).join(''); });
$$('.squares').forEach((s) => { s.innerHTML = '<i></i>'.repeat(+s.dataset.n); });

/* ---------------- Preloader + hero intro ---------------- */
const intro = gsap.timeline({ paused: true });
intro
  .from('.loader__name span', { yPercent: 110, duration: 0.8, ease: 'expo.out', stagger: 0.1 })
  .to('#loaderBar', { scaleX: 1, duration: reduce ? 0.2 : 0.9, ease: 'power2.inOut' }, 0.15)
  .to('#loader', { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut' }, '+=0.1')
  .add(() => { document.body.classList.remove('is-loading'); lenis.start(); $('#loader').remove(); })
  .add(heroIntro(), '-=0.55');
gsap.set('#loader', { clipPath: 'inset(0 0 0% 0)' });

function heroIntro() {
  const mark = $('.hl__mark path');
  const L = mark.getTotalLength();
  gsap.set(mark, { strokeDasharray: L, strokeDashoffset: L });
  return gsap.timeline()
    .from('.nav', { y: -30, autoAlpha: 0, duration: 0.8, ease: 'power3.out' }, 0)
    .from('.hero__hello', { y: 24, autoAlpha: 0, duration: 0.8, ease: 'power3.out' }, 0)
    .from('.hero__title .ln', { yPercent: 60, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.1 }, 0.1)
    .to(mark, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, 0.7)
    .from('.hero__shape', { scale: 0.7, autoAlpha: 0, duration: 1.2, ease: 'expo.out', transformOrigin: '50% 80%' }, 0.1)
    .from('.hero__photo', { clipPath: 'inset(100% 0 0 0 round 999px 999px 28px 28px)', duration: 1.3, ease: 'expo.inOut' }, 0.15)
    .from('.hero__photo img', { scale: 1.25, duration: 1.6, ease: 'expo.out' }, 0.3)
    .from('.tag', { scale: 0.6, autoAlpha: 0, duration: 0.7, ease: 'back.out(2)', stagger: 0.12 }, 0.9)
    .from('.hero__sub', { y: 24, autoAlpha: 0, duration: 0.8, ease: 'power3.out' }, 0.5)
    .from('.agenda li', { y: 16, autoAlpha: 0, duration: 0.5, ease: 'power3.out', stagger: 0.04 }, 0.7)
    .from('.hero__scroll', { autoAlpha: 0, duration: 0.6 }, 1.2)
    .add(() => {
      if (reduce) return;
      $$('.tag').forEach((t, i) => gsap.to(t, { y: i % 2 ? 10 : -10, duration: 2.4 + i * 0.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    });
}

/* ---------------- Helpers ---------------- */
const fadeIn = (targets, trigger, vars = {}) =>
  gsap.from(targets, { y: 36, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, ...vars, scrollTrigger: { trigger: trigger || targets, start: 'top 86%', once: true } });

function splitHeading(el) {
  const s = SplitText.create(el, { type: 'words', mask: 'words' });
  gsap.from(s.words, { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
}

function drawPath(p) { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); return L; }

/* ---------------- Build every scroll animation in page order ---------------- */
function build() {
  const mm = gsap.matchMedia();

  // HERO parallax
  gsap.to('.hero__figure', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // WHY
  const why = SplitText.create('.why__q', { type: 'lines', mask: 'lines' });
  gsap.from(why.lines, { yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.why', start: 'top 72%', once: true } });
  fadeIn('.why__body > *', '.why__body');

  // 1 ISSUE
  splitHeading($('#issue .title'));
  fadeIn('#issue .lead');
  fadeIn('.points li', '.points');
  gsap.timeline({ scrollTrigger: { trigger: '.receipt-wrap', start: 'top 80%', once: true } })
    .from('.receipt', { y: -60, autoAlpha: 0, rotate: -8, duration: 1, ease: 'expo.out' })
    .from('.receipt li', { x: -14, autoAlpha: 0, duration: 0.4, stagger: 0.12, ease: 'power2.out' }, 0.4)
    .from('.receipt__total b', { scale: 0, duration: 0.6, ease: 'back.out(3)' })
    .from('.sticky-note', { y: 40, rotate: 18, autoAlpha: 0, duration: 0.8, ease: 'back.out(1.8)' }, '-=0.3');
  fadeIn('.pull');

  // 2 CAUSES
  const track = $('#causesTrack');
  mm.add(DESKTOP, () => {
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const tween = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { id: 'causes', trigger: '.causes', pin: '.causes__pin', start: 'top top', end: () => '+=' + dist(), scrub: 0.8, invalidateOnRefresh: true },
    });
    gsap.to('#causesBar', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.causes', start: 'top top', end: () => '+=' + dist(), scrub: true, invalidateOnRefresh: true } });
    $$('.cause').forEach((c) => {
      gsap.from(c, { y: 50, autoAlpha: 0.35, ease: 'power2.out', scrollTrigger: { trigger: c, containerAnimation: tween, start: 'left 100%', end: 'left 70%', scrub: true } });
    });
    $$('.art-income rect').forEach((r) => gsap.from(r, { scaleY: 0, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: { trigger: '.causes', start: 'top 40%', end: 'top top', scrub: true } }));
  });
  mm.add(`not ${DESKTOP}`, () => { fadeIn('.cause', null, { stagger: 0 }); });
  fadeIn('.causes__head .lead', '.causes__head');

  // 3 IMPLICATIONS
  const lnA = $('#lnA'), lnB = $('#lnB');
  const steps = $$('#implSteps li');
  const setStep = (i) => steps.forEach((s, j) => s.classList.toggle('is-active', i === j));
  mm.add(DESKTOP, () => {
    const LA = drawPath(lnA), LB = drawPath(lnB);
    gsap.set(['#m1', '#m2', '#m3'], { autoAlpha: 0 });
    gsap.set('#gapArea', { autoAlpha: 0 });
    const tl = gsap.timeline({
      scrollTrigger: {
        id: 'implications', trigger: '.impl', pin: '.impl__pin', start: 'top top', end: '+=180%', scrub: 0.6,
        onUpdate: (s) => setStep(Math.min(2, Math.floor(s.progress * 3 * 0.999))),
      },
    });
    tl.to([lnA, lnB], { strokeDashoffset: 0, ease: 'none', duration: 3 }, 0)
      .to('#m1', { autoAlpha: 1, duration: 0.3 }, 0.3)
      .to('#gapArea', { autoAlpha: 1, duration: 2 }, 0.6)
      .to('#m2', { autoAlpha: 1, duration: 0.3 }, 1.4)
      .to('#m3', { autoAlpha: 1, duration: 0.3 }, 2.5);
    return () => { gsap.set([lnA, lnB], { strokeDasharray: 'none', strokeDashoffset: 0 }); void LA; void LB; };
  });
  mm.add(`not ${DESKTOP}`, () => {
    steps.forEach((s) => s.classList.add('is-active'));
    drawPath(lnA); drawPath(lnB);
    gsap.to([lnA, lnB], { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', scrollTrigger: { trigger: '#gapChart', start: 'top 80%', once: true } });
  });

  // 4 EVIDENCE
  splitHeading($('#evidence .title'));
  fadeIn('#evidence .lead');
  $$('.fact').forEach((f) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: f, start: 'top 82%', once: true } });
    tl.from(f, { y: 50, autoAlpha: 0, duration: 0.9, ease: 'power3.out' });
    const dots = $$('.waffle i, .squares i', f);
    if (dots.length) tl.from(dots, { scale: 0, autoAlpha: 0, duration: 0.35, ease: 'back.out(2)', stagger: { each: 0.008, from: 'start' } }, 0.2);
    const bars = $$('.compare__bar', f);
    if (bars.length) tl.from(bars, { scaleX: 0, duration: 1.2, ease: 'expo.out', stagger: 0.2 }, 0.3);
    $$('.count', f).forEach((el) => {
      const o = { v: 0 };
      tl.to(o, { v: +el.dataset.to, duration: 1.6, ease: 'power3.out', onUpdate: () => (el.textContent = Math.round(o.v)) }, 0.2);
    });
  });

  // 5 SOLUTION
  splitHeading($('#solution .title'));
  fadeIn('#solution .lead');
  fadeIn('.acc', '#accord', { y: 60, stagger: 0.08 });
  fadeIn('.hint');

  // 6 COURSE
  const ring = $('#ring');
  const mods = $$('#modlist li');
  const setMod = (i) => mods.forEach((m, j) => m.classList.toggle('is-active', i === j));
  mm.add(DESKTOP, () => {
    const size = () => {
      const w = $('#carousel').clientWidth, h = $('#carousel').clientHeight;
      const cw = Math.round(Math.min(250, w * 0.34, (h * 0.86) / 1.3));
      ring.style.setProperty('--cw', cw + 'px');
      $$('.mod', ring).forEach((m) => m.style.setProperty('--r', Math.round(cw * 0.866 + 34) + 'px'));
    };
    size();
    ScrollTrigger.addEventListener('refreshInit', size);
    const st = { id: 'course', trigger: '.course', pin: '.course__pin', start: 'top top', end: '+=250%', scrub: 0.6,
      snap: reduce ? false : { snapTo: 1 / 5, duration: { min: 0.2, max: 0.6 }, delay: 0.1, ease: 'power2.inOut' },
      onUpdate: (s) => setMod(Math.round(s.progress * 5)) };
    gsap.fromTo(ring, { rotateY: 0, rotateX: -6 }, { rotateY: -300, rotateX: -6, ease: 'none', scrollTrigger: st });
    gsap.from('.mod', { autoAlpha: 0, y: 80, stagger: 0.06, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.course', start: 'top 60%', once: true } });
    mods.forEach((m, i) => m.addEventListener('click', () => {
      const t = ScrollTrigger.getById('course');
      lenis.scrollTo(t.start + ((t.end - t.start) * i) / 5, { duration: 1 });
    }));
    return () => ScrollTrigger.removeEventListener('refreshInit', size);
  });
  mm.add(`not ${DESKTOP}`, () => { fadeIn('.mod', '#ring', { stagger: 0.06 }); });

  // 7 ACTIVITY
  splitHeading($('#activity .title'));
  fadeIn('#activity .lead');
  fadeIn('.sim');
  ScrollTrigger.create({ trigger: '.sim', start: 'top 75%', once: true, onEnter: runSim });
  fadeIn('.flow li', '.flow');
  fadeIn('.keyline');

  // 8 LAUNCH
  splitHeading($('#launch .title'));
  fadeIn('#launch .lead');
  const path = $('#tlPath');
  gsap.from(path, { opacity: 0, duration: 1.2, scrollTrigger: { trigger: '#timeline', start: 'top 80%', once: true } });
  gsap.to(path, { strokeDashoffset: -240, duration: 6, ease: 'none', repeat: -1 });
  gsap.from('.tstep', { y: 50, autoAlpha: 0, stagger: 0.15, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '#timeline', start: 'top 78%', once: true } });
  gsap.from('.tstep__dot', { scale: 0, rotate: -90, stagger: 0.15, duration: 0.9, ease: 'back.out(2)', scrollTrigger: { trigger: '#timeline', start: 'top 78%', once: true } });
  gsap.from('.formula > *', { scale: 0.5, autoAlpha: 0, stagger: 0.07, duration: 0.6, ease: 'back.out(2)', scrollTrigger: { trigger: '.formula', start: 'top 88%', once: true } });

  // 9 IMPACT
  splitHeading($('#impact .title'));
  fadeIn('#impact .lead');
  fadeIn('.measure', '.measures');
  fadeIn('.success');

  // BIG IDEA
  ScrollTrigger.create({ trigger: '.bigidea', start: 'top bottom', end: 'bottom top', onToggle: (s) => (net.visible = s.isActive) });
  gsap.to(net, { progress: 1, ease: 'none', scrollTrigger: { trigger: '.bigidea', start: 'top 70%', end: 'bottom 60%', scrub: true } });
  const big = SplitText.create('#bigText', { type: 'words', wordsClass: 'w' });
  gsap.to(big.words, { opacity: 1, color: (i) => (i >= 4 && i <= 9 ? '#F2B94B' : '#F7F3EA'), stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '#bigText', start: 'top 80%', end: 'bottom 40%', scrub: true } });
  fadeIn('.bigidea__sub');
  gsap.from('.big1, .big2', { x: (i) => (i ? 60 : -60), autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.15, scrollTrigger: { trigger: '.bigidea__cta', start: 'top 88%', once: true } });

  // THANKS
  gsap.from('.thanks__title span', { yPercent: 60, autoAlpha: 0, stagger: 0.12, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.thanks', start: 'top 70%', once: true } });
  fadeIn('.thanks__who, .thanks__q', '.thanks');

  // Global progress bar + chapter indicator
  gsap.to('#progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  $$('[data-section]').forEach((s) => {
    ScrollTrigger.create({ trigger: s, start: 'top 50%', end: 'bottom 50%', onToggle: (st) => st.isActive && setChapter(s) });
  });

  ScrollTrigger.sort();
  ScrollTrigger.refresh();
}

/* ---------------- Accordion (solution) ---------------- */
const accs = $$('.acc');
const openAcc = (a) => accs.forEach((x) => { const on = x === a; x.classList.toggle('is-open', on); x.setAttribute('aria-selected', on); });
accs.forEach((a) => {
  a.addEventListener('click', () => openAcc(a));
  a.addEventListener('focus', () => openAcc(a));
  a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') openAcc(a); });
});

/* ---------------- Chapter indicator ---------------- */
function setChapter(s) {
  $('#chapNum').textContent = s.dataset.num;
  $('#chapName').textContent = s.dataset.section;
}

/* ---------------- Nav anchors ---------------- */
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  const id = a.getAttribute('href');
  lenis.scrollTo(id === '#top' ? 0 : id, { duration: 1.4 });
}));

/* ---------------- Budget simulator ---------------- */
const WEEKS = [210, 150, 260, 125];
const ITEMS = [
  { name: 'Rent & utilities', tag: 'Essential', need: 70, c: '#142338' },
  { name: 'Food', tag: 'Essential', need: 50, c: '#17736e' },
  { name: 'Transport', tag: 'Essential', need: 20, c: '#4fd1c5' },
  { name: 'Phone repair', tag: 'Unexpected', need: 40, c: '#b9472f', surprise: true },
  { name: 'School shoes', tag: 'Small goal', need: 30, c: '#f2b94b' },
  { name: 'Buffer for next week', tag: 'Flexible', need: 60, c: '#8fa9c7', rest: true },
];
let week = 0;
const planEl = $('#plan'), splitEl = $('#split'), surpriseEl = $('#surprise');
planEl.innerHTML = ITEMS.map((it) => `
  <div class="pl" style="--c:${it.c}">
    <div class="pl__name">${it.name}<small>${it.tag}</small></div>
    <div class="pl__bar"><div class="pl__fill"></div></div>
    <div class="pl__val">$0</div>
  </div>`).join('');
splitEl.innerHTML = ITEMS.map((it) => `<i style="--c:${it.c}"></i>`).join('');
const incomeObj = { v: 0 };
const icon = (node) => createElement(node).outerHTML;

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
  $$('.pl', planEl).forEach((row, i) => {
    const r = result[i], it = ITEMS[i];
    row.classList.toggle('is-hidden', !!r.hidden);
    $('.pl__fill', row).style.width = `${Math.min(100, (r.a / it.need) * 100)}%`;
    const v = $('.pl__val', row);
    const o = { v: +v.textContent.replace('$', '') || 0 };
    gsap.to(o, { v: r.a, duration: 0.8, ease: 'power3.out', onUpdate: () => (v.textContent = '$' + Math.round(o.v)) });
    v.classList.toggle('is-short', r.short);
  });
  $$('i', splitEl).forEach((seg, i) => (seg.style.flexGrow = result[i].a));
  gsap.to(incomeObj, { v: income, duration: 0.8, ease: 'power3.out', onUpdate: () => ($('#incomeVal').textContent = Math.round(incomeObj.v)) });

  const essentials = 140;
  let msg, ic;
  if (income < essentials) { ic = TriangleAlert; msg = `This week's income ($${income}) doesn't cover essentials ($${essentials}). The plan protects rent and food first. Reflection: what support or information would help, and which questions should we ask before borrowing?`; }
  else if (surprise && result[4].short) { ic = Zap; msg = `The unexpected expense pushed the small goal back. That's not failure. It's exactly why a flexible plan and a small buffer matter.`; }
  else if (result[5].a > 0) { ic = CircleCheck; msg = `Essentials covered, goal funded, and $${result[5].a} set aside as a buffer for a harder week. Good weeks can help prepare for bad ones.`; }
  else { ic = Smile; msg = `Essentials and the goal are covered, but nothing is left for a buffer this week. What could change next week?`; }
  $('#simMsg').innerHTML = `${icon(ic)}<span>${msg}</span>`;
}
$$('#weeks button').forEach((b) => b.addEventListener('click', () => {
  $$('#weeks button').forEach((x) => x.classList.remove('is-active'));
  b.classList.add('is-active');
  week = +b.dataset.w;
  runSim();
}));
surpriseEl.addEventListener('change', runSim);

/* ---------------- Presenter navigation (keys + nav buttons) ---------------- */
const sections = $$('[data-section]');
const docTop = (el) => el.getBoundingClientRect().top + scrollY;
function stops() {
  const list = [];
  sections.forEach((s) => {
    list.push(docTop(s));
    const sub = { causes: 5, implications: 3, course: 6 }[s.id];
    const st = sub && ScrollTrigger.getById(s.id);
    if (st) for (let k = 1; k < sub; k++) list.push(st.start + ((st.end - st.start) * k) / (sub - 1));
  });
  return [...new Set(list.map(Math.round))].sort((a, b) => a - b);
}
function step(dir) {
  const y = lenis.targetScroll ?? scrollY;
  const list = stops();
  const target = dir > 0 ? list.find((v) => v > y + 5) : [...list].reverse().find((v) => v < y - 5);
  if (target !== undefined) lenis.scrollTo(target, { duration: 1.2 });
}
$('#nextBtn').addEventListener('click', () => step(1));
$('#prevBtn').addEventListener('click', () => step(-1));
addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('input, textarea')) return;
  if ((e.key === ' ' || e.key === 'Enter') && e.target.closest && e.target.closest('button, label, a')) return;
  const next = ['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key);
  const prev = ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key);
  if (!next && !prev) return;
  e.preventDefault();
  step(next ? 1 : -1);
});

/* ---------------- Start ---------------- */
const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
const imagesReady = Promise.all($$('img').map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; }))));
Promise.all([fontsReady, imagesReady]).then(() => { build(); intro.play(); });
addEventListener('load', () => ScrollTrigger.refresh());
