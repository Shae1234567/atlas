// Shared by every Atlas screen: helpers, the bottom menu, and how pressing things feels and sounds
import { ICON } from './icons.js';
import './sync.js'; // sends the log off the phone, if it is connected
export const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], P = new URLSearchParams(location.search), still = matchMedia('(prefers-reduced-motion: reduce)').matches, dpr = Math.min(devicePixelRatio || 1, 3), ph = $('.ph'); window.errs = []; onerror = m => { errs.push(m); };
if (P.has('one')) document.body.classList.add('one');
export const fmt = n => n.toLocaleString('en-CA'), TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = k => 1 - (1 - k) ** 3, ctx = (c, w, h) => { c.width = w * dpr; c.height = h * dpr; const x = c.getContext('2d'); x.scale(dpr, dpr); return x; };
export const heat = (k, a = 1) => { const S = [[46, 13, 9], [128, 34, 23], [255, 90, 67], [255, 226, 216]], v = clamp(k) * 3, i = Math.min(2, v | 0), f = v - i; return `rgba(${S[i].map((c, j) => c + (S[i + 1][j] - c) * f | 0)},${a})`; }; // one hue, dark to hot

// Bottom menu: one drawn icon each, with its own little move when you pick it
const PAGE = { Today: 'today.html', Body: 'body.html', Log: 'log.html', Progress: 'progress.html', Plan: 'plan.html' }, here = ph.dataset.page || 'Today'; // screens not built yet stay put
$('nav').innerHTML = Object.entries(ICON).map(([n, v]) => `<button class="key"${n === here ? ' aria-current="page"' : ''}><span class="f"><svg viewBox="0 0 26 26" aria-hidden="true">${v}</svg>${n}</span></button>`).join('');

// Press feel: the key sinks at once, and makes a soft sound
let AC, mute = P.has('mute'); const tone = (f1, f2, len, vol, type = 'sine', at = 0) => { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at; o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02); }, noise = (hz, q, len, vol) => { const n = AC.sampleRate * len | 0, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q; g.gain.value = vol; s.connect(f).connect(g).connect(AC.destination); s.start(); };
export const snd = kind => { const k = +ph.dataset.sound; if (mute || k === 3) return; AC ||= new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const v = .94 + Math.random() * .12; // never exactly the same twice
  if (kind === 'scrub') return k === 2 ? tone(900 * v, 1300, .03, .02) : noise(4200 * v, 3, .012, .1);
  if (kind === 'tick') return k === 2 ? tone(620 * v, 900, .035, .07) : k === 1 ? noise(5200 * v, 5, .01, .4) : (noise(2300 * v, 1.2, .014, .3), tone(300 * v, 170, .02, .08));
  if (k === 0) kind === 'dn' ? (noise(1500 * v, .9, .035, .55), tone(190 * v, 85, .07, .3)) : noise(2600 * v, 1.4, .018, .16);
  if (k === 1) kind === 'dn' ? (noise(5200 * v, 5, .012, .7), tone(2100 * v, 1500, .018, .05, 'triangle')) : noise(6400 * v, 6, .009, .3);
  if (k === 2) kind === 'dn' ? tone(420 * v, 980 * v, .09, .16) : tone(760 * v, 1350, .05, .05); };
ph.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; b.classList.add('dn'); b.t = performance.now(); snd('dn'); const up = () => { removeEventListener('pointerup', up); removeEventListener('pointercancel', up); setTimeout(() => { b.classList.remove('dn'); snd('up'); }, Math.max(0, 80 - (performance.now() - b.t))); }; addEventListener('pointerup', up); addEventListener('pointercancel', up); });
ph.addEventListener('click', e => { const b = e.target.closest('.key'); if (!b) return; const to = b.closest('nav') && PAGE[b.textContent]; if (to && !location.pathname.endsWith(to)) return go(to); if (b.closest('nav')) $$('nav .key').forEach(x => x === b ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')); b.classList.remove('play'); void b.offsetWidth; b.classList.add('play'); });
ph.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && e.target.closest('button')) snd('dn'); });

// Test switches beside the phone
$$('.o').forEach(o => { const k = o.dataset.k, set = i => { ph.dataset[k] = i; if (window.ready) { snd('dn'); setTimeout(() => snd('up'), 90); } P.has(k) || (localStorage['today4-' + k] = i); [...o.children].forEach((b, j) => b.setAttribute('aria-pressed', j === +i)); }; [...o.children].forEach((b, i) => b.onclick = () => set(i)); set(P.get(k) ?? localStorage['today4-' + k] ?? 0); });

// Open another screen once the key has sunk, keeping the test settings
export const go = (page, extra = {}) => { const q = new URLSearchParams(extra); for (const k of ['one', 'mute']) if (P.has(k)) q.set(k, ''); setTimeout(() => { location.href = page + (q.size ? '?' + q : ''); }, 170); };

// Button icons: any element with data-ico gets its drawn icon put in front of its word (works for buttons drawn later too)
const BI = { clk: '<circle cx="9" cy="9.5" r="5"/><path d="M9 7v2.5l1.8 1.2M1.5 3.5h4M3.5 1.5v4"/>', skip: '<path d="M3 3l7 5-7 5zM12.5 3v10"/>', flag: '<path d="M3.5 15V2M3.5 2.5h9l-2 3 2 3h-9"/>', play: '<path d="M4.5 2.5l9 5.5-9 5.5z"/>', list: '<path d="M2 4h2M2 8h2M2 12h2M6.5 4H14M6.5 8H14M6.5 12H14"/>', down: '<path d="M8 2v9M4 7.5l4 4 4-4M2.5 14h11"/>', up: '<path d="M8 12V3M4 6.5l4-4 4 4M2.5 14h11"/>', reset: '<path d="M3 8a5 5 0 1 0 1.5-3.5M3 2v3h3"/>', edit: '<path d="M10.5 2.5l3 3-8 8H2.5v-3z"/>', swap: '<path d="M2 5h11M10 2l3 3-3 3M14 11H3M6 8l-3 3 3 3"/>', plate: '<circle cx="8" cy="8" r="6"/><circle cx="8" cy="8" r="1.6"/>', bin: '<path d="M2.5 4h11M6 4V2.5h4V4M4 4l.8 9.5h6.4L12 4"/>', undo: '<path d="M5.5 2.5L2.5 5.5l3 3M2.5 5.5H10a3.5 3.5 0 0 1 0 7H6"/>', chart: '<path d="M2 2v12h12M4.5 10.5l3-4 2.5 2.5 4-5.5"/>', body: '<circle cx="8" cy="3" r="1.8"/><path d="M4 6.5h8l-1.5 8h-5z"/>', grid: '<path d="M2 3h12v11H2zM2 6.5h12M6 6.5V14M10 6.5V14"/>' };
const deck = () => $$('[data-ico]:not([data-io])').forEach(b => { b.dataset.io = 1; (b.querySelector('.f') || b).insertAdjacentHTML('afterbegin', `<svg class="bi" viewBox="0 0 16 16" aria-hidden="true">${BI[b.dataset.ico]}</svg>`); }); deck(); new MutationObserver(deck).observe(ph, { childList: true, subtree: true });
// Tips: helper sentences stay hidden until you tap the (?) in that box
ph.addEventListener('click', e => { const q = e.target.closest('.tq'); if (!q) return; const b = q.closest('.box, .cap'); b.classList.toggle('tips'); q.setAttribute('aria-expanded', b.classList.contains('tips')); });

// Screen titles decode in: random characters settle into the real words once, in about 0.6 s. The width is held so nothing around it moves.
addEventListener('DOMContentLoaded', () => requestAnimationFrame(() => { const h = $('h1'); if (!h || still) return; const nodes = [], walk = n => n.nodeType === 3 ? n.data.trim() && nodes.push([n, n.data]) : [...n.childNodes].forEach(walk); walk(h); if (!nodes.length) return;
  const G = 'ABCDEFGHKMNPRSTUVWXYZ#%&*+=<>/', t0 = performance.now(), w = h.style.width; h.setAttribute('aria-label', h.textContent); h.style.width = h.offsetWidth + 'px';
  const step = now => { const k = Math.min(1, (now - t0) / 600); let i = 0; const all = nodes.reduce((a, [, s]) => a + s.length, 0); for (const [n, s] of nodes) n.data = [...s].map(c => (i++ / all) < k * 1.15 - .15 || c === ' ' ? c : (c === c.toLowerCase() ? G[Math.random() * G.length | 0].toLowerCase() : G[Math.random() * G.length | 0])).join(''); if (k < 1) requestAnimationFrame(step); else { nodes.forEach(([n, s]) => n.data = s); h.style.width = w; h.removeAttribute('aria-label'); } };
  requestAnimationFrame(step); }));

// Offline: the saved-copy worker runs on the real web address; on this computer only with ?sw, so edits show at once
if ('serviceWorker' in navigator && (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname) || P.has('sw'))) navigator.serviceWorker.register('sw.js').catch(() => {});

// Folds: a .fold box opens and shuts from its title row (tap, Enter or Space); every screen opens with them shut
{ const ph = $('.ph'), fold = () => $$('.fold>.hd:not([role])').forEach(h => { h.setAttribute('role', 'button'); h.tabIndex = 0; h.setAttribute('aria-expanded', h.parentElement.classList.contains('open')); h.insertAdjacentHTML('beforeend', '<svg class="cv" viewBox="0 0 14 14" aria-hidden="true"><path d="M5 3l4 4-4 4"/></svg>'); }),
    flip = h => { const b = h.parentElement; b.classList.toggle('open'); h.setAttribute('aria-expanded', b.classList.contains('open')); };
  if (ph) { fold(); new MutationObserver(fold).observe(ph, { childList: true, subtree: true });
    ph.addEventListener('click', e => { const h = e.target.closest('.fold>.hd'); if (h && !e.target.closest('button, a, input')) flip(h); });
    ph.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.fold>.hd')) { e.preventDefault(); flip(e.target); } });
    // Swipe between the 5 screens in bar order (not on the workout screen); drags that start on a chart, the rain or the figure stay theirs
    const ORDER = ['today.html', 'body.html', 'log.html', 'progress.html', 'plan.html'], at = ORDER.indexOf(location.pathname.split('/').pop() || 'today.html');
    let sx = null, sy = 0, st = 0;
    if (at >= 0) { ph.addEventListener('touchstart', e => { const t = e.touches[0], tg = e.target; sx = e.touches.length === 1 && !tg.closest('canvas, input, textarea, select') && !(tg.closest('svg') && !tg.closest('button, nav, .hd')) ? t.clientX : null; sy = t.clientY; st = e.timeStamp; }, { passive: true });
      ph.addEventListener('touchend', e => { if (sx === null) return; const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null;
        if (Math.abs(dx) > 60 && Math.abs(dx) > 1.5 * Math.abs(dy) && e.timeStamp - st < 700 && ORDER[at + (dx < 0 ? 1 : -1)]) go(ORDER[at + (dx < 0 ? 1 : -1)]); }, { passive: true }); } } }
