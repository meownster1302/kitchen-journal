// 8-week home strength block for fat loss + muscle, using a backpack, 1 L bottles, a chair and stairs.
// After week 8 the block repeats as "Cycle 2" with ~2 kg more in the backpack.

export const PROGRAM_WEEKS = 8;

export const PHASES = [
  { weeks: [1, 2], name: 'Foundation', level: 0, sets: 2, reps: '10', time: 20, load: 3, rest: '60–75 s', tempo: '2 s down · 1 s up', focus: 'Learn the movements. Finish every set feeling you had 3–4 reps left.' },
  { weeks: [3, 4], name: 'Build', level: 1, sets: 3, reps: '10–12', time: 30, load: 5, rest: '60 s', tempo: '2 s down · 1 s up', focus: 'Third set added. When you hit 12 clean reps on every set, add load next session.' },
  { weeks: [5, 6], name: 'Strength', level: 2, sets: 3, reps: '8–12', time: 40, load: 6.5, rest: '75 s', tempo: '3 s down · pause · 1 s up', focus: 'Harder versions, slower lowering. This is where muscle is built.' },
  { weeks: [7], name: 'Push', level: 2, sets: 4, reps: '8–12', time: 45, load: 8, rest: '75–90 s', tempo: '3 s down · pause · 1 s up', focus: 'Peak week: 4 sets, heaviest pack. Keep form strict.' },
  { weeks: [8], name: 'Deload & retest', level: 1, sets: 2, reps: '10', time: 30, load: 4, rest: '60 s', tempo: '2 s down · 1 s up', focus: 'Lighter week so your body catches up. Retest push-ups and plank, and log them in Profile.' },
];

export const PACKING = {
  3: '2 × 1 L bottles + 1 textbook',
  4: '3 × 1 L bottles + 1 textbook',
  5: '3 × 1 L bottles + 2 textbooks',
  6.5: '4 × 1 L bottles + 2–3 textbooks',
  8: '5 × 1 L bottles + 3 textbooks',
};

// Each exercise: variants by level 0/1/2, kind: reps | perSide | time
export const EXERCISES = {
  squat: { variants: ['Chair sit-to-stand', 'Backpack goblet squat', 'Backpack goblet squat, 3 s lower'], kind: 'reps', gear: ['Sturdy chair', 'Backpack hugged to chest', 'Backpack hugged to chest'], cue: 'Feet shoulder-width, sit hips back, knees track over toes, chest proud.' },
  pushup: { variants: ['Incline push-up (hands on table)', 'Incline push-up (hands on bed/sofa)', 'Knee push-up on floor'], kind: 'reps', gear: 'Table / bed', cue: 'Body in one line, elbows ~45° from your sides, chest to the edge.' },
  lunge: { variants: ['Supported split squat (hold a chair)', 'Bodyweight reverse lunge', 'Backpack reverse lunge'], kind: 'perSide', gear: ['Chair for balance', 'Bodyweight', 'Backpack on both shoulders'], cue: 'Long step back, back knee drops straight down, push through the front heel.' },
  press: { variants: ['Seated 1 L bottle press', 'Standing 1 L bottle press', 'Standing bottle press, 3 s lower'], kind: 'reps', gear: '1–2 × 1 L bottles', cue: 'Ribs down, squeeze glutes, press straight up beside your ears.' },
  calf: { variants: ['Calf raise holding a wall', 'Calf raise on a stair edge', 'Backpack calf raise on a stair'], kind: 'reps', gear: 'Wall / stair', cue: 'Full stretch at the bottom, pause 1 s at the top.' },
  deadbug: { variants: ['Dead bug, feet tap', 'Dead bug, opposite arm & leg', 'Dead bug holding a 1 L bottle'], kind: 'perSide', gear: 'Mat', cue: 'Lower back pressed into the floor the whole time; breathe out as you reach.' },
  rdl: { variants: ['Backpack Romanian deadlift', 'Backpack Romanian deadlift, 3 s lower', 'Staggered-stance backpack RDL'], kind: 'reps', gear: 'Backpack held in front', cue: 'Soft knees, push hips back until you feel the hamstrings, flat back.' },
  bridge: { variants: ['Glute bridge', 'Backpack glute bridge (pack on hips)', 'Single-leg glute bridge'], kind: 'reps', gear: ['Mat', 'Mat + backpack on hips', 'Mat'], cue: 'Drive through heels, squeeze glutes hard at the top for 2 s.' },
  row: { variants: ['Two-hand backpack row', 'Backpack row, 2 s squeeze', 'Single-arm backpack row (hand on chair)'], kind: 'reps', gear: 'Backpack', cue: 'Hinge forward, pull the pack to your belly, shoulder blades together.' },
  rearfly: { variants: ['Bent-over bottle reverse fly', 'Bent-over bottle reverse fly', 'Reverse fly, 2 s hold'], kind: 'reps', gear: '2 × 1 L bottles', cue: 'Slight bend in elbows, lead with the backs of your hands.' },
  curl: { variants: ['1 L bottle curl', '1 L bottle hammer curl', 'Backpack curl (hold by straps)'], kind: 'reps', gear: 'Bottles / backpack', cue: 'Elbows pinned to your sides, slow on the way down.' },
  plank: { variants: ['Knee plank', 'Forearm plank', 'Forearm plank + shoulder taps'], kind: 'time', gear: 'Mat', cue: 'Squeeze glutes and pull belly button in — don’t let the hips sag.' },
  birddog: { variants: ['Bird dog', 'Bird dog, 2 s hold', 'Bird dog elbow-to-knee'], kind: 'perSide', gear: 'Mat', cue: 'Reach long, keep hips level as if a cup of chai sits on your back.' },
  stepup: { variants: ['Step-up onto bottom stair', 'Step-up holding 1 L bottles', 'Backpack step-up'], kind: 'perSide', gear: 'Stair / sturdy step', cue: 'Whole foot on the step, drive through the heel, control the step down.' },
  floorpress: { variants: ['Floor press with 1 L bottles', 'Backpack floor press', 'Backpack floor press, 3 s lower'], kind: 'reps', gear: 'Bottles / backpack', cue: 'Lie down, knees bent, press up, lower until the elbows touch the floor.' },
  carry: { variants: ['Suitcase carry (backpack in one hand) — 20 m', 'Suitcase carry — 30 m', 'Suitcase carry — 40 m'], kind: 'perSide', gear: 'Backpack', cue: 'Walk tall, don’t lean toward the load. Switch hands each round.', fixed: true },
  wallsit: { variants: ['Wall sit (high)', 'Wall sit (thighs ~parallel)', 'Wall sit holding the backpack'], kind: 'time', gear: 'Wall', cue: 'Back flat on the wall, knees over ankles, breathe steadily.' },
  lateral: { variants: ['1 L bottle lateral raise', '1 L bottle lateral raise', 'Lateral raise, 2 s hold'], kind: 'reps', gear: '2 × 1 L bottles', cue: 'Raise to shoulder height with a soft elbow, pinkies slightly up.' },
};

const SESSIONS = {
  A: { title: 'Strength A', subtitle: 'Legs & push', minutes: 35, list: ['squat', 'pushup', 'lunge', 'press', 'calf', 'deadbug'] },
  B: { title: 'Strength B', subtitle: 'Hips, back & core', minutes: 35, list: ['rdl', 'bridge', 'row', 'rearfly', 'curl', 'plank', 'birddog'] },
  C: { title: 'Strength C', subtitle: 'Full-body circuit', minutes: 30, circuit: true, list: ['stepup', 'floorpress', 'carry', 'wallsit', 'lateral', 'deadbug'] },
};

export const WEEK_TEMPLATE = [
  { day: 'Mon', type: 'strength', session: 'A' },
  { day: 'Tue', type: 'walk', title: 'Brisk walk', subtitle: 'Pace where talking is possible, singing isn’t', minutes: 30 },
  { day: 'Wed', type: 'strength', session: 'B' },
  { day: 'Thu', type: 'mobility', title: 'Mobility + easy walk', subtitle: 'Hip openers, cat-cow, thoracic rotations, 20 min walk', minutes: 30 },
  { day: 'Fri', type: 'strength', session: 'C' },
  { day: 'Sat', type: 'walk', title: 'Long walk or stairs', subtitle: '45 min walk, or 10 × 2 flights of stairs', minutes: 45 },
  { day: 'Sun', type: 'rest', title: 'Rest', subtitle: 'Sleep 7–8 h, gentle stretching only', minutes: 0 },
];

export function phaseFor(week) {
  return PHASES.find((p) => p.weeks.includes(week)) || PHASES[0];
}

export function programWeek(startISO, todayISO) {
  const days = Math.max(0, Math.round((new Date(`${todayISO}T00:00:00`) - new Date(`${startISO}T00:00:00`)) / 86400000));
  return Math.floor(days / 7) + 1; // 1-based, can exceed 8 (cycles)
}

/** Everything the Train tab shows for one absolute program week (1, 2, … 9 = cycle 2 week 1). */
export function buildWeek(absWeek) {
  const cycle = Math.floor((absWeek - 1) / PROGRAM_WEEKS) + 1;
  const week = ((absWeek - 1) % PROGRAM_WEEKS) + 1;
  const phase = phaseFor(week);
  const load = phase.load + (cycle - 1) * 2;
  const days = WEEK_TEMPLATE.map((t) => {
    if (t.type !== 'strength') return { ...t, exercises: [] };
    const s = SESSIONS[t.session];
    const exercises = s.list.map((id) => {
      const ex = EXERCISES[id];
      const lvl = Math.min(2, phase.level + (cycle > 1 ? 1 : 0));
      const time = phase.time + (cycle - 1) * 10;
      const dose = ex.fixed ? '' : ex.kind === 'time' ? `${time} s` : ex.kind === 'perSide' ? `${phase.reps} / side` : `${phase.reps} reps`;
      const sets = s.circuit ? `${phase.sets + 1} rounds` : `${phase.sets} sets`;
      return { id, name: ex.variants[lvl], prescription: dose ? `${sets} × ${dose}` : sets, gear: Array.isArray(ex.gear) ? ex.gear[lvl] : ex.gear, cue: ex.cue };
    });
    return { ...t, title: s.title, subtitle: s.subtitle, minutes: s.minutes + (phase.sets > 2 ? 10 : 0), circuit: !!s.circuit, exercises };
  });
  return { absWeek, cycle, week, phase, load, packing: PACKING[phase.load] || `${load} kg of bottles + books`, days };
}
