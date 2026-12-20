// name, reps low, reps high, direct muscles, helper muscles, sample weight, weight step, cues, mistake
const L = (n, lo, hi, p, s, w, step, cues, no) => ({ n, lo, hi, p, s, w, step, cues, no });
export const LIFTS = {
  ip: L('Machine incline press', 6, 10, ['chest'], ['delts_front', 'triceps'], 60, 5, ['Seat so the handles start at upper chest', 'Shoulder blades back and down on the pad', 'Lower slowly until you feel a chest stretch'], 'Shoulders rolling forward at the top'),
  cg: L('Close-grip pulldown', 8, 12, ['lats'], ['biceps', 'upperBack'], 80, 5, ['Thighs locked under the pad', 'Drive your elbows down to your sides', 'Let your arms go fully long at the top'], 'Leaning way back to swing the weight'),
  cr: L('Chest-supported row', 8, 12, ['upperBack'], ['lats', 'delts_rear', 'biceps'], 70, 5, ['Chest stays on the pad the whole set', 'Pull your elbows back, then squeeze', 'Reach forward at the bottom'], 'Lifting your chest off the pad'),
  cl: L('Cable lateral raise', 12, 20, ['delts_side'], [], 10, 2.5, ['Soft bend in the elbow, and keep it there', 'Lead with your elbow, out and up', 'Stop at shoulder height, lower slowly'], 'Shrugging your shoulder to your ear'),
  oe: L('Overhead cable extension', 10, 15, ['triceps'], [], 30, 5, ['Elbows up and still', 'Full stretch behind your head', 'Finish with straight arms'], 'Arching your lower back'),
  bc: L('Bayesian cable curl', 10, 15, ['biceps'], ['forearms'], 15, 2.5, ['Cable behind you, arm back', 'Keep the elbow still', 'Open all the way at the bottom'], 'Elbow swinging forward'),
  wc: L('Reverse wrist curl', 12, 20, ['forearms'], [], 15, 2.5, ['Forearm flat on the bench, palm down', 'Only your wrist moves', 'Slow on the way down'], 'Lifting your forearm off the bench'),
  sp: L('Machine shoulder press', 8, 12, ['delts_front'], ['delts_side', 'triceps'], 45, 5, ['Back flat on the pad', 'Handles start at ear height', 'Press up without locking hard'], 'Arching off the pad'),
  wp: L('Lat pulldown', 8, 12, ['lats'], ['upperBack', 'biceps'], 75, 5, ['Hands just outside your shoulders', 'Elbows down and slightly in', 'Bar to upper chest'], 'Pulling behind your neck'),
  pd: L('Pec deck', 10, 15, ['chest'], [], 60, 5, ['Handles at chest height', 'Hug a big tree', 'Slow back to a deep stretch'], 'Bending your elbows more as you get tired'),
  ml: L('Machine lateral raise', 12, 20, ['delts_side'], [], 30, 5, ['Pads just above your elbows', 'Push out, not up', 'Pause at the top'], 'Bouncing at the bottom'),
  rf: L('Reverse pec deck', 12, 20, ['delts_rear'], ['upperBack'], 40, 5, ['Chest on the pad', 'Arms wide, soft elbows', 'Stop in line with your body'], 'Squeezing so far that your back takes over'),
  tp: L('Triceps pushdown', 10, 15, ['triceps'], [], 35, 5, ['Elbows pinned to your sides', 'Straighten fully', 'Back up to chest height'], 'Leaning your body over it'),
  pc: L('Preacher curl', 8, 12, ['biceps'], ['forearms'], 30, 5, ['Armpits snug on the pad', 'Lower nearly straight', 'No bounce at the bottom'], 'Lifting your elbows off the pad'),
  dp: L('Incline dumbbell press', 6, 10, ['chest'], ['delts_front', 'triceps'], 25, 5, ['Bench at about 30 degrees', 'Elbows about 45 degrees out', 'Dumbbells to the sides of your chest'], 'Elbows flared straight out'),
  sr: L('Seated cable row', 8, 12, ['upperBack'], ['lats', 'biceps'], 70, 5, ['Sit tall', 'Pull to your belly button', 'Reach forward without rounding'], 'Rocking back and forth'),
  ic: L('Incline dumbbell curl', 8, 12, ['biceps'], ['forearms'], 12.5, 2.5, ['Lie back, arms hanging', 'Elbows stay behind you', 'Full stretch every rep'], 'Swinging the dumbbells'),
  cc: L('Crunch machine', 10, 15, ['abs'], ['obliques'], 50, 5, ['Back on the pad, feet hooked', 'Curl ribs to hips', 'Slow back up'], 'Pulling with your arms'),
  sj: L('Squat jumps', 3, 5, [], ['quads'], 0, 0, ['Dip fast, jump as high as you can', 'Land soft and quiet', 'Reset between every jump'], 'Rushing the reps'),
  pj: L('Pogo jumps', 20, 20, [], ['calves'], 0, 0, ['Stiff ankles, barely bend your knees', 'Quick off the floor', 'Stay tall'], 'Sinking into each jump'),
  bs: L('Bulgarian split squat', 8, 12, ['quads', 'glutes'], ['adductors'], 20, 5, ['Front foot flat', 'Drop straight down', 'Stop 1 or 2 reps before failure'], 'Front knee caving in'),
  rd: L('Dumbbell RDL', 8, 10, ['hamstrings', 'glutes'], ['lowerBack'], 35, 5, ['Push your hips back', 'Flat back, weights close to your legs', 'Stop 1 or 2 reps before failure'], 'Rounding your back'),
  nh: L('Nordic curl', 3, 5, ['hamstrings'], [], 0, 0, ['Heels locked under the pad', 'Straight line from knee to head', 'Fall as slowly as you can'], 'Bending at the hips'),
  ca: L('Standing calf raise', 8, 15, ['calves'], [], 90, 5, ['Deep stretch at the bottom', 'All the way up on your toes', 'Pause at the top'], 'Bouncing'),
  cp: L('Copenhagen plank', 15, 30, ['adductors'], ['abs'], 0, 0, ['Top knee on the bench', 'Lift your hips into a straight line', 'Breathe'], 'Hips sagging'),
  fp: L('Flat dumbbell press', 8, 12, ['chest'], ['delts_front', 'triceps'], 30, 5, ['Feet flat, shoulder blades pinned', 'Lower to the sides of your chest', 'Press up and slightly in'], 'Elbows flared straight out'),
  le: L('Leg extension, leaning back', 10, 15, ['quads'], [], 70, 5, ['Lean the backrest back', 'Knee lined up with the pivot', 'Squeeze hard at the top'], 'Kicking the weight up'),
  lc: L('Seated leg curl', 10, 15, ['hamstrings'], [], 60, 5, ['Thigh pad locked down tight', 'Lean forward a little', 'Slow back to a full stretch'], 'Hips lifting off the seat'),
  hc: L('Hammer curl', 8, 12, ['biceps', 'forearms'], [], 12.5, 2.5, ['Palms face each other', 'Elbows pinned to your sides', 'Lower all the way down'], 'Swinging your body'),
  wf: L('Wrist curl, palms up', 12, 20, ['forearms'], [], 15, 2.5, ['Forearms on a bench, palms up', 'Let the bar roll to your fingers', 'Curl your wrists all the way up'], 'Lifting your forearms off the bench'),
  kr: L('Hanging knee raise', 8, 15, ['abs'], [], 0, 0, ['Hang still', 'Curl your hips up', 'Lower slowly'], 'Swinging'),
};
// Split v5 (docs/plan-split-v5.md, checked by tests/split.mjs): one upper day 3x a week, straight sets. Abs live on leg day.
// A + would join a pair (one set of each back to back, then one rest); v5 has none.
export const V5 = { Mon: 'ip3 cl3 sp2 cr2 wp2 pd2 rf2 pc2 oe2 hc2 tp2 wf2', Tue: 'sj3 bs4 rd3 nh2 le3 lc3 ca4 cp2 cc2' };
export const PLAN = [
  { day: 'Mon', name: 'Upper body', lifts: V5.Mon },
  { day: 'Tue', name: 'Legs', lifts: V5.Tue },
  { day: 'Wed', name: 'Upper body', lifts: V5.Mon },
  { day: 'Fri', name: 'Upper body', lifts: V5.Mon },
].map(d => ({ ...d, lifts: d.lifts.split(' ').flatMap(g => g.split('+').map((t, k) => ({ id: t.slice(0, 2), sets: +t[2], lo: LIFTS[t.slice(0, 2)].lo, hi: LIFTS[t.slice(0, 2)].hi, pair: k > 0 }))) }));
export const MUSCLE = { chest: 'Chest', lats: 'Lats', upperBack: 'Upper back', delts_side: 'Side delts', delts_front: 'Front delts', delts_rear: 'Rear delts', biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms', abs: 'Abs', quads: 'Quads', hamstrings: 'Hamstrings', glutes: 'Glutes', calves: 'Calves', adductors: 'Groin' };
export function load(lifts, done) { // direct set = 1, helper set = half
  const t = {}; lifts.forEach((l, i) => { const n = done ? done[i] : l.sets; LIFTS[l.id].p.forEach(m => t[m] = (t[m] || 0) + n); LIFTS[l.id].s.forEach(m => t[m] = (t[m] || 0) + n / 2); }); return t;
}
// Names short enough for a phone row
export const SHORT = { ip: 'Incline press', sp: 'Shoulder press', cg: 'Pulldown', rf: 'Rear delt fly', cl: 'Lateral raise', oe: 'Overhead ext', bc: 'Cable curl', wf: 'Wrist curl', tp: 'Pushdown' };
