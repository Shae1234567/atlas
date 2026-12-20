// Workout logic shared by the workout list, the Log tab, Today and Body, and by tests/train.mjs. No page code here.
// A workout: { date: 'YYYY-MM-DD', di: plan day index, name, min, t0, lifts: [{ id, sets: [{ w, r } or null] }] }
import { LIFTS, PLAN } from './data.js';
import { schedule, REST, DAYS, readBackup } from './rules.js';

export const fresh = () => ({ app: 'tide', plan: PLAN.map(d => ({ day: d.day, name: d.name, lifts: d.lifts.map(({ id, sets, pair }) => ({ id, sets, pair })) })), game: 'Sat', start: {}, log: [], weigh: [], seat: {}, goal: null, cur: null });
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// Every screen opens saved data through this. Saved text that can't be read (or loses workouts on reading) is copied to tide-broken
// before any save can overwrite it. A workout left open on an earlier day goes into the log (dropped if no sets), so today starts clean.
// shortcut: "earlier day" is the calendar date, so a workout run past midnight closes on reload; fine unless he trains that late
// An untouched older default plan (v4, or v5 with crunches on upper days) moves to the current one; a plan you edited stays as it is.
const V5A = 'Mon Upper body ip3 cl3 sp2 cr2 wp2 pd2 rf2 pc2 oe2 hc2 tp2 wf2 cc2|Tue Legs sj3 bs4 rd3 nh2 le3 lc3 ca4 cp2|Wed Upper body ip3 cl3 sp2 cr2 wp2 pd2 rf2 pc2 oe2 hc2 tp2 wf2 cc2|Fri Upper body ip3 cl3 sp2 cr2 wp2 pd2 rf2 pc2 oe2 hc2 tp2 wf2 cc2';
const V4KEY = 'Mon Upper A ip4 cl3 cg3 rf3 oe3+bc3 wc2+cc3|Tue Legs sj3 bs4 rd3 nh2 le3+lc3 ca4+cp2|Wed Upper B sp3 ml4 wp3 cr3 pd3 oe3+pc3 kr3|Fri Upper C fp3 cl3 sr3 wp3 rf3+cc3 ic3+oe3';
export const planKey = p => p.map(d => `${d.day} ${d.name} ${d.lifts.map((l, i) => (i ? (l.pair ? '+' : ' ') : '') + l.id + l.sets).join('')}`).join('|');
export const openDB = (store = globalThis.localStorage, now = new Date()) => { const raw = store?.tide || '', db = raw ? readBackup(raw) : null; let n = 0; try { n = Math.min(3000, JSON.parse(raw).log?.length || 0); } catch {}
  if (raw && (!db || db.log.length < n) && !store['tide-broken']) store['tide-broken'] = raw;
  const S = db || fresh(); if ([V4KEY, V5A].includes(planKey(S.plan))) S.plan = fresh().plan; if (S.cur && S.cur.date !== iso(now)) { if (S.cur.lifts.some(l => l.sets.some(Boolean))) S.log.push(S.cur); S.cur = null; } globalThis.navigator?.storage?.persist?.().catch(() => {}); return S; };
export const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const monday = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
export const e1 = (w, r) => w * (1 + r / 30); // Epley estimate of a one-rep best
const score = (id, x) => LIFTS[id].step ? e1(x.w, x.r) : x.r;

// Every logged set of a lift, oldest workout first: [{ date, sets }]
export const history = (log, id) => log.flatMap(w => w.lifts.filter(l => l.id === id && l.sets.some(Boolean)).map(l => ({ date: w.date, sets: l.sets.filter(Boolean) })));
export const last = (log, id) => history(log, id).at(-1)?.sets || null;
export const best = (log, id) => Math.max(0, ...history(log, id).flatMap(h => h.sets.map(x => score(id, x))));

// Next weight: last time's working weight, one step up if every set reached the top of the rep range. First time: your starting weight, or the app's guess.
export function target(id, prev, start) {
  const L = LIFTS[id]; if (!prev?.length) return { w: start ?? L.w, up: false, first: true };
  const w = Math.max(...prev.map(x => x.w)), up = !!L.step && prev.every(x => x.r >= L.hi); return { w: w + (up ? L.step : 0), up, first: false };
}
// Same weight and reps three workouts in a row
export const stuck = (log, id) => { const h = history(log, id).slice(-3).map(h => JSON.stringify(h.sets)); return h.length === 3 && h.every(x => x === h[0]); };
export const STUCK = 'Same numbers 3 workouts in a row. Next time drop the weight 10% and build back up with clean, slow reps.';
// Two warm-up sets for the first lift of the day: about 50% for 10, then 75% for 5, on the lift's own steps
export const warmups = (id, w) => { const s = LIFTS[id].step; return s ? [[.5, 10], [.75, 5]].map(([k, r]) => ({ w: Math.max(s, Math.round(w * k / s) * s), r })) : []; };
// Rest after a set of lift i. Inside a pair the first lift gets none; the pair rests once, after its 2nd lift, for the longer of the two.
export const restAfter = (lifts, i) => { if (lifts[i + 1]?.pair) return 0; let a = i; while (a > 0 && lifts[a].pair) a--; return Math.max(...lifts.slice(a, i + 1).map(l => REST[l.id] ?? 90)); };

// After a set of lift i: the lift to go to (k, -1 when its whole pair is done) and the rest before it. Paired lifts alternate: A1 B1 rest A2 B2 rest.
// left[x] = sets lift x still has to do
export const after = (lifts, left, i) => { let a = i, b = i; while (a > 0 && lifts[a].pair) a--; while (lifts[b + 1]?.pair) b++; const g = Array.from({ length: b - a + 1 }, (_, x) => a + x), at = g.indexOf(i);
  const k = [...g.slice(at + 1), ...g.slice(0, at + 1)].find(x => left[x] > 0); return { k: k ?? -1, rest: k === undefined || k <= i ? restAfter(lifts, b) : 0 }; };

// The next workout from the saved plan. A missed day slides the queue; a workout already logged today moves it to the next one.
// Already trained today? The next workout starts tomorrow
export const upcoming = (S, today, n = 1) => { const prev = S.log.at(-1), di = prev ? prev.di : S.plan.length - 1, from = prev?.date === iso(today) ? new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1) : today; return schedule(S.plan, Math.min(di, S.plan.length - 1), from, 14, S.game).slice(0, n); };
// Sets done this week per lift, for the muscle counts on Body
export const thisWeek = (log, today) => { const m = iso(monday(today)); return log.filter(w => w.date >= m); };
export const weighDue = (S, today) => !S.weigh.some(w => w.date >= iso(monday(today)));
export const workout = (S, di, today) => ({ date: iso(today), di, name: S.plan[di].name, min: 0, t0: Date.now(), lifts: S.plan[di].lifts.map(l => ({ id: l.id, sets: Array(l.sets).fill(null) })) });
// Totals for a logged workout: sets, pounds, records (a set that beat every earlier best of that lift)
export const totals = (log, w) => { const k = log.indexOf(w), before = k < 0 ? log : log.slice(0, k); let sets = 0, lb = 0, recs = []; for (const l of w.lifts) { let b = best(before, l.id); for (const x of l.sets) if (x) { sets++; lb += x.w * x.r; if (before.length && history(before, l.id).length && score(l.id, x) > b + .01) { recs.push({ id: l.id, ...x }); } b = Math.max(b, score(l.id, x)); } } return { sets, lb: Math.round(lb), recs }; };
// Design preview only: the made-up history from sample.js in the saved-workout shape
export const fromSample = LOG => LOG.map(s => ({ date: iso(s.date), di: s.di, name: s.name, min: s.min, t0: 0, lifts: s.lifts.map(l => ({ id: l.id, sets: l.reps.map(r => ({ w: l.w, r })) })) }));

// Progress maths. Weights round to 0.1 lb; perWeek is left raw for the screen to format.
const r1 = x => Math.round(x * 10) / 10, DAY = 864e5;
const sorted = (a, today) => a.filter(x => !today || x.date <= iso(today)).sort((a, b) => a.date < b.date ? -1 : 1);
// Weight toward the goal (asked at the first weigh-in): least-squares line in lb per week; the goal date needs 3 weigh-ins and a rising line
export function weightStats(weigh, today, goal) {
  const w = sorted(weigh, today), n = w.length, now = w.at(-1)?.lb ?? null, t0 = n ? day(w[0].date) : 0, x = w.map(p => (day(p.date) - t0) / DAY), y = w.map(p => p.lb);
  const mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n, d = x.reduce((s, v) => s + (v - mx) ** 2, 0), b = d ? x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) / d : null;
  const perWeek = n < 2 || b === null ? null : b * 7, dateGoal = goal && n >= 3 && perWeek > 0 ? new Date(t0.getFullYear(), t0.getMonth(), t0.getDate() + Math.round(mx + (goal - my) / b)) : null;
  return { now, gap: goal && now !== null ? r1(goal - now) : null, perWeek, dateGoal, flat: n >= 3 && y[n - 1] <= y[n - 2] && y[n - 2] <= y[n - 3] };
}
// Whole Monday-start weeks in a row with every planned workout done, ending last week; this week counts once it is complete
export function streak(log, plan, today) {
  if (!plan.length) return 0; const k = {}; for (const w of log) { const m = iso(monday(day(w.date))); k[m] = (k[m] || 0) + 1; }
  const m = monday(today); let n = (k[iso(m)] || 0) >= plan.length ? 1 : 0;
  for (let d = new Date(m.getFullYear(), m.getMonth(), m.getDate() - 7); (k[iso(d)] || 0) >= plan.length; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 7)) n++;
  return n;
}
// Records, oldest first: heavier than any earlier set of that lift, or more reps at its heaviest weight so far. A lift's first workout is the baseline. Bodyweight lifts (w 0) count reps the same way.
export function records(log) {
  const top = {}, out = [];
  for (const wk of log) for (const l of wk.lifts.filter(l => l.sets.some(Boolean))) { const seen = l.id in top, t = top[l.id] ||= { w: -1, r: 0 }; for (const x of l.sets) if (x) {
    const rec = x.w > t.w || (x.w === t.w && x.r > t.r); if (rec && seen) out.push({ date: wk.date, id: l.id, w: x.w, r: x.r }); if (rec) Object.assign(t, { w: x.w, r: x.r });
  } }
  return out;
}
// One point per workout: that workout's best set (heaviest, then most reps)
export const liftTrend = (log, id) => history(log, id).map(h => { const b = h.sets.reduce((a, x) => x.w > a.w || (x.w === a.w && x.r > a.r) ? x : a); return { date: h.date, w: b.w, r: b.r }; });
// First to last workout: pounds gained, or reps gained for bodyweight lifts; null under 2 workouts
export const change = (log, id) => { const t = liftTrend(log, id); return t.length < 2 ? null : LIFTS[id].step ? r1(t.at(-1).w - t[0].w) : t.at(-1).r - t[0].r; };
// Finish screen: sets and lb, lifts whose best set beat last time (heavier, or more reps at the same weight), record sets by the Progress rule.
// w is the workout just pushed onto log; first: no lift had a last time
export const finish = (log, w) => { const ids = [...new Set(w.lifts.filter(l => l.sets.some(Boolean)).map(l => l.id))], tr = ids.map(id => liftTrend(log, id).slice(-2)), { sets, lb } = totals(log, w);
  return { sets, lb, first: tr.every(t => t.length < 2), up: tr.filter(t => t.length === 2 && (t[1].w > t[0].w || (t[1].w === t[0].w && t[1].r > t[0].r))).length, recs: records(log).filter(x => x.date === w.date).length }; };
// This calendar month: workouts done of planned (plan days that fall inside the month), weight change, records, streak
export function month(log, weigh, plan, today) {
  const m = iso(today).slice(0, 7), end = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  let planned = 0; for (let d = 1; d <= end; d++) planned += plan.filter(p => p.day === DAYS[(new Date(today.getFullYear(), today.getMonth(), d).getDay() + 6) % 7]).length;
  const w = sorted(weigh, today), inM = w.filter(p => p.date.startsWith(m)), base = w.filter(p => p.date < m).at(-1) || inM[0];
  return { done: log.filter(x => x.date.startsWith(m)).length, planned, weightChange: inM.length && base !== inM.at(-1) ? r1(inM.at(-1).lb - base.lb) : null, records: records(log).filter(x => x.date.startsWith(m)).length, streak: streak(log, plan, today) };
}
export const setsText = (sets, bw) => bw ? `${sets.map(x => x.r).join(', ')} reps` : sets.reduce((g, x) => (g.at(-1)?.w === x.w ? g.at(-1).r.push(x.r) : g.push({ w: x.w, r: [x.r] }), g), []).map(g => `${g.w} lb x ${g.r.join(', ')}`).join(' · ');
