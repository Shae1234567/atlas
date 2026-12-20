// Split rules for any week plan, shared by the Plan screen and tests/split.mjs.
// A plan is [{ day: 'Mon', name: 'Upper body', lifts: [{ id, sets, pair }] }]; pair = done back to back with the lift before it.
import { LIFTS, MUSCLE } from './data.js';

// Rest seconds after each set (split v4 prescription). Lifts done one side at a time take twice as long.
export const REST = { hc: 90, wf: 90, ip: 120, dp: 150, fp: 120, sp: 120, cg: 120, wp: 120, cr: 120, sr: 120, cl: 90, ml: 90, rf: 90, pd: 90, oe: 90, tp: 90, bc: 90, pc: 90, ic: 90, wc: 75, cc: 90, kr: 75, sj: 120, pj: 60, bs: 120, rd: 150, le: 90, nh: 150, lc: 90, ca: 90, cp: 60 };
const ONE_SIDE = new Set(['bs', 'cp']), LEGS = ['quads', 'hamstrings', 'glutes', 'calves', 'adductors'], UPPER = ['chest', 'lats', 'upperBack', 'delts_side', 'delts_rear', 'biceps', 'triceps']; // abs train once, on leg day (owner's call)
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], BEFORE = { Sat: 'Fri', Sun: 'Sat' };
export const RULES = [['size', '13 lifts or fewer a day'], ['time', '90 min or less a day'], ['twice', 'Every upper muscle 2+ days a week'], ['perday', '11 sets max per muscle a day'], ['game', 'No legs the day before a game'], ['delts', 'Side delts in the first 2 lifts of upper days'], ['volume', 'Enough weekly sets for chest, lats, side delts and arms']];

export const groups = lifts => lifts.reduce((g, l) => (l.pair && g.length ? g.at(-1).push(l) : g.push([l]), g), []);
const work = id => { const { lo, hi } = LIFTS[id]; return ((id === 'cp' ? (lo + hi) / 2 : (lo + hi) / 2 * 3) + 10) * (ONE_SIDE.has(id) ? 2 : 1); };
// Minutes: 5 min warm-up, 2 warm-up sets on the first lift, 3 s a rep, 45 s between lifts, rest after each round
export const mins = (lifts, busy = 1) => { let t = 300 + 180; for (const g of groups(lifts)) { const n = Math.max(...g.map(l => l.sets)); t += 45 * busy * g.length + g.reduce((a, l) => a + l.sets * work(l.id), 0) + (g.length > 1 ? 15 * n : 0) + n * Math.max(...g.map(l => REST[l.id] ?? 90)) * busy; } return Math.round(t / 60); };
export const hasLegs = lifts => lifts.some(l => LEGS.some(m => LIFTS[l.id].p.includes(m) || LIFTS[l.id].s.includes(m)));

// Sets per muscle: direct sets count 1, helper sets count half
export function tally(plan) {
  const t = {}; for (const { day, lifts } of plan) for (const { id, sets } of lifts) for (const [ms, w] of [[LIFTS[id].p, 1], [LIFTS[id].s, .5]]) for (const m of ms) {
    const x = t[m] ??= { direct: 0, frac: 0, days: new Set(), any: new Set(), day: {} }; x.frac += sets * w; x.day[day] = (x.day[day] || 0) + sets * w; x.any.add(day); if (w === 1) { x.direct += sets; x.days.add(day); } }
  return t;
}

// Every broken rule, in plain words. day is set when the problem belongs to one day.
export function problems(plan, game = 'Sat') {
  const t = tally(plan), bad = [], add = (rule, text, day = null) => bad.push({ rule, text, day }), name = m => MUSCLE[m] || m, low = m => name(m).toLowerCase();
  for (const { day, lifts } of plan) { if (lifts.length > 13) add('size', `${day} has ${lifts.length} lifts. Max 13.`, day); const m = mins(lifts); if (m > 90) add('time', `${day} takes about ${m} min. Max 90.`, day); }
  for (const m of UPPER) { const n = t[m]?.days.size || 0; if (n < 2) add('twice', `${name(m)} ${n ? 'only 1 day' : 'no days'} a week. Needs 2.`); }
  if ((t.forearms?.any.size || 0) < 2) add('twice', 'Forearms under 2 days a week. Needs 2.');
  for (const [m, x] of Object.entries(t)) for (const [d, n] of Object.entries(x.day)) if (n > 11) add('perday', `${name(m)} ${n} sets on ${d}. Max 11.`, d);
  const eve = plan.find(d => d.day === BEFORE[game]); if (eve) for (const { id } of eve.lifts) if (hasLegs([{ id }])) add('game', `${LIFTS[id].n} the day before a game.`, eve.day);
  for (const { day, lifts } of plan) if (!hasLegs(lifts) && !lifts.slice(0, 2).some(l => LIFTS[l.id].p.includes('delts_side'))) add('delts', `${day}: move a side delt lift into the first 2.`, day);
  if ((t.triceps?.frac || 0) < 13) add('volume', `Triceps only ${t.triceps?.frac || 0} sets a week. Needs 13.`);
  for (const [m, need] of [['chest', 10], ['lats', 9], ['delts_side', 10], ['biceps', 10]]) if ((t[m]?.frac || 0) < need) add('volume', `${name(m)} only ${t[m]?.frac || 0} sets a week. Needs ${need}.`); // lats 9: the owner's call in split v5
  return bad;
}

// Lifts that can stand in for this one: same main muscle (or same helper, for jumps), not already in the day
export const swaps = (id, dayLifts) => { const L = LIFTS[id], key = L.p[0] || L.s[0], used = new Set(dayLifts.map(l => l.id)); return Object.keys(LIFTS).filter(k => !used.has(k) && (LIFTS[k].p[0] || LIFTS[k].s[0]) === key); };

// Which workout lands on each coming day. A missed day slides the queue, so no workout is lost.
// Legs never go on the day before a game: the next upper day goes first and legs wait.
export function schedule(plan, lastDone, from, days, game = 'Sat') {
  const n = plan.length, order = Array.from({ length: n }, (_, k) => (lastDone + 1 + k) % n), out = [];
  for (let i = 0; i < days; i++) {
    const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i), wd = DAYS[(date.getDay() + 6) % 7];
    if (!plan.some(d => d.day === wd)) continue;
    const k = order.findIndex(j => !(wd === BEFORE[game] && hasLegs(plan[j].lifts))); if (k < 0) continue;
    const [j] = order.splice(k, 1); order.push(j); out.push({ date, di: j, name: plan[j].name, slid: plan[j].day !== wd });
  }
  return out;
}

// A backup file is outside data: check every field before trusting it
export function readBackup(raw) {
  let s; try { s = JSON.parse(raw); } catch { return null; }
  const day = d => d && DAYS.includes(d.day) && typeof d.name === 'string' && d.name.length <= 20 && Array.isArray(d.lifts) && d.lifts.length <= 16 && d.lifts.every(l => l && Object.hasOwn(LIFTS, l.id) && Number.isInteger(l.sets) && l.sets >= 1 && l.sets <= 6);
  if (!s || s.app !== 'tide' || !Array.isArray(s.plan) || s.plan.length < 1 || s.plan.length > 7 || !s.plan.every(day) || new Set(s.plan.map(d => d.day)).size !== s.plan.length || !BEFORE[s.game]) return null;
  const start = {}; for (const [id, w] of Object.entries(s.start || {})) if (Object.hasOwn(LIFTS, id) && typeof w === 'number' && w >= 0 && w <= 1000) start[id] = w;
  // Logged workouts, weigh-ins and seat notes: drop anything malformed instead of refusing the whole file
  const date = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d), num = (x, a, b) => typeof x === 'number' && x >= a && x <= b;
  const set = x => x && num(x.w, 0, 1000) && Number.isInteger(x.r) && x.r >= 0 && x.r <= 100, lift = l => l && Object.hasOwn(LIFTS, l.id) && Array.isArray(l.sets) && l.sets.length <= 10 && l.sets.every(x => x === null || set(x));
  const work = w => w && date(w.date) && Number.isInteger(w.di) && typeof w.name === 'string' && w.name.length <= 20 && Array.isArray(w.lifts) && w.lifts.length <= 16 && w.lifts.every(lift);
  const copy = w => ({ date: w.date, di: w.di, name: w.name, min: num(w.min, 0, 600) ? w.min : 0, t0: num(w.t0, 0, 1e14) ? w.t0 : 0, lifts: w.lifts.map(l => ({ id: l.id, sets: l.sets.map(x => x && { w: x.w, r: x.r }) })) });
  const log = (Array.isArray(s.log) ? s.log.slice(-3000) : []).filter(work).map(copy), weigh = (Array.isArray(s.weigh) ? s.weigh.slice(-1000) : []).filter(w => w && date(w.date) && num(w.lb, 40, 500)).map(w => ({ date: w.date, lb: w.lb }));
  const seat = {}; for (const [id, t] of Object.entries(s.seat || {})) if (Object.hasOwn(LIFTS, id) && typeof t === 'string') seat[id] = t.slice(0, 80);
  return { app: 'tide', plan: s.plan.map(d => ({ day: d.day, name: d.name, lifts: d.lifts.map(l => ({ id: l.id, sets: l.sets, pair: !!l.pair })) })), game: s.game, start, log, weigh, seat, goal: num(s.goal, 40, 500) ? s.goal : null, cur: work(s.cur) ? copy(s.cur) : null };
}
