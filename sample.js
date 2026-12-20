// Sample history: 16 made-up weeks from the real plan, so every page shows the same numbers.
import { LIFTS, PLAN, load } from './data.js';
export const DAY = 864e5, TODAY = new Date(2026, 11, 14), WEEKS = 16, OFF = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4 };
const rnd = n => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
export const e1 = (w, r) => w * (1 + r / 30); // Epley estimate of a one-rep best
const missed = new Set(['3-2', '6-3', '9-1']);
export const LOG = [];
const best = {};
for (let w = 0; w < WEEKS; w++) PLAN.forEach((d, di) => {
  if (missed.has(`${w}-${di}`)) return;
  const date = new Date(TODAY - (WEEKS - w) * 7 * DAY + OFF[d.day] * DAY), lifts = d.lifts.map(({ id, sets, lo, hi }, li) => {
    const L = LIFTS[id], grow = (.72 + .28 * (w + di * .2) / WEEKS) * (1 + (rnd(li + id.charCodeAt(0)) - .5) * .12 * (1 - w / WEEKS)), wt = L.step ? Math.max(L.step, Math.round(L.w * grow / (L.step / 2)) * L.step / 2) : 0, top = Math.round(lo + (hi - lo) * (.25 + .6 * rnd(w * 7 + di * 3 + li)));
    const reps = Array.from({ length: sets }, (_, s) => Math.max(lo - 1, top - (s > 0) - (s > 1 && rnd(w + li) > .5))), score = L.step ? e1(wt, reps[0]) : reps[0], rec = w > 0 && score > (best[id] || 0) + .01; best[id] = Math.max(best[id] || 0, score);
    return { id, w: wt, reps, score, rec };
  });
  LOG.push({ week: w, di, day: d.day, name: d.name, date, lifts, sets: lifts.reduce((a, l) => a + l.reps.length, 0), lb: Math.round(lifts.reduce((a, l) => a + l.w * l.reps.reduce((x, y) => x + y, 0), 0)), min: Math.round(50 + lifts.length * .8 + rnd(w * 3 + di) * 9), start: 16.25 + rnd(w + di * 9) * .5, recs: lifts.filter(l => l.rec).length, muscles: load(d.lifts) });
});
export const weekly = f => Array.from({ length: WEEKS }, (_, w) => LOG.filter(s => s.week === w).reduce((a, s) => a + f(s), 0));
export const curve = id => { let last = null; return Array.from({ length: WEEKS }, (_, w) => { const v = LOG.filter(s => s.week === w).flatMap(s => s.lifts).filter(l => l.id === id).map(l => l.score); return last = v.length ? Math.max(...v) : last; }).map((v, _, a) => Math.round(v ?? a.find(x => x !== null))); };
export const bestSet = id => LOG.flatMap(s => s.lifts.map(l => ({ ...l, date: s.date }))).filter(l => l.id === id).reduce((a, b) => b.score >= (a?.score || 0) ? b : a, null);
export const weight = Array.from({ length: WEEKS }, (_, w) => +(150 + 2.5 * (w / (WEEKS - 1)) ** .9 + (rnd(w + 40) - .5) * .5 * (w < WEEKS - 1)).toFixed(1));
export const muscleWeeks = m => weekly(s => s.muscles[m] || 0);
export const growth = ids => { const g = ids.map(id => { const c = curve(id); return c.at(-1) / Math.min(c[0], c[1]) - 1; }); return Math.round(100 * g.reduce((a, b) => a + b, 0) / g.length); };
export function rested(m, now = TODAY) { const s = [...LOG].reverse().find(x => x.muscles[m]); if (!s) return 100; const days = (now - s.date) / DAY; return Math.round(Math.min(1, days / (1.4 + s.muscles[m] * .55)) * 100); } // shortcut: rule-of-thumb guess from sets and days, not a medical reading
