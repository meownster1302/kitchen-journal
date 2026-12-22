import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ingredients from '../data/ingredients.json';
import seedRecipes from '../data/recipes.json';
import plans from '../data/weeklyPlans.json';
import { defaultOwned, indexById, resolvePlan, diffSauces } from './calc.js';
import { todayISO, mondayOf } from './health.js';

const KEY = 'kitchen-journal:v1';

export const ingMap = indexById(ingredients);
export { ingredients, plans };

const makeDefault = () => ({
  week: 'A',
  overrides: { A: {}, B: {} }, // overrides[week][day][meal] = { recipeId, mult }
  checked: { A: {}, B: {} }, // grocery checks per week
  owned: defaultOwned(ingredients), // pantry toggles
  customRecipes: [],
  prepChecks: {}, // key `${week}-${session}` -> { taskId: true }
  profile: {
    name: '',
    sex: 'female',
    age: 24,
    heightCm: 152.4, // 5 ft 0 in
    activity: 'light',
    goalKg: 57.8, // top of the WHO healthy-BMI range at this height
    programStart: mondayOf(todayISO()),
  },
  logs: [{ id: 'start', date: todayISO(), weight: 70.45 }],
  workoutChecks: {}, // `${absWeek}-${day}` -> { done: bool, ex: { exerciseId: true } }
});

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return makeDefault();
    const parsed = JSON.parse(raw);
    const d = makeDefault();
    return {
      ...d,
      ...parsed,
      overrides: { ...d.overrides, ...parsed.overrides },
      checked: { ...d.checked, ...parsed.checked },
      owned: { ...d.owned, ...parsed.owned },
      profile: { ...d.profile, ...parsed.profile },
      logs: parsed.logs || d.logs,
      workoutChecks: parsed.workoutChecks || {},
    };
  } catch {
    return makeDefault();
  }
}

export function useAppState() {
  const [state, setState] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or unavailable — app keeps working in memory */
    }
  }, [state]);

  const recipes = useMemo(() => [...seedRecipes, ...state.customRecipes], [state.customRecipes]);
  const recipeMap = useMemo(() => indexById(recipes), [recipes]);
  const recipeMapRef = useRef(recipeMap);
  recipeMapRef.current = recipeMap;
  const plan = useMemo(
    () => resolvePlan(plans[state.week], state.overrides[state.week], recipeMap),
    [state.week, state.overrides, recipeMap]
  );

  const setWeek = useCallback((week) => setState((s) => ({ ...s, week })), []);

  const setMeal = useCallback((day, meal, patch) => {
    setState((s) => {
      const w = s.week;
      const cur = s.overrides[w]?.[day]?.[meal] || {};
      const next = { ...cur, ...patch };
      const base = plans[w].days[day][meal];
      // swapping to another recipe drops the old recipe's sauce tweaks unless new ones are passed
      if (patch.recipeId && patch.recipeId !== (cur.recipeId || base) && !('sauces' in patch)) delete next.sauces;
      if ('sauces' in patch) {
        const recipe = recipeMapRef.current[next.recipeId || base];
        next.sauces = diffSauces(recipe, { ...(cur.sauces || {}), ...patch.sauces });
        if (!next.sauces) delete next.sauces;
      }
      if (next.recipeId === base) delete next.recipeId;
      if (next.mult === 1) delete next.mult;
      const dayO = { ...(s.overrides[w]?.[day] || {}) };
      if (Object.keys(next).length) dayO[meal] = next;
      else delete dayO[meal];
      return { ...s, overrides: { ...s.overrides, [w]: { ...s.overrides[w], [day]: dayO } } };
    });
  }, []);

  const resetMeal = useCallback((day, meal) => {
    setState((s) => {
      const w = s.week;
      const dayO = { ...(s.overrides[w]?.[day] || {}) };
      delete dayO[meal];
      return { ...s, overrides: { ...s.overrides, [w]: { ...s.overrides[w], [day]: dayO } } };
    });
  }, []);

  const toggleChecked = useCallback((id) => {
    setState((s) => {
      const c = { ...s.checked[s.week] };
      if (c[id]) delete c[id];
      else c[id] = true;
      return { ...s, checked: { ...s.checked, [s.week]: c } };
    });
  }, []);

  const clearChecked = useCallback(() => setState((s) => ({ ...s, checked: { ...s.checked, [s.week]: {} } })), []);

  const toggleOwned = useCallback((id) => setState((s) => ({ ...s, owned: { ...s.owned, [id]: !s.owned[id] } })), []);

  const saveCustomRecipe = useCallback((recipe) => {
    setState((s) => {
      const exists = s.customRecipes.some((r) => r.id === recipe.id);
      const list = exists ? s.customRecipes.map((r) => (r.id === recipe.id ? recipe : r)) : [...s.customRecipes, recipe];
      return { ...s, customRecipes: list };
    });
  }, []);

  const deleteCustomRecipe = useCallback((id) => {
    setState((s) => {
      // drop any plan overrides that pointed at this recipe
      const overrides = {};
      for (const w of Object.keys(s.overrides)) {
        overrides[w] = {};
        for (const [day, meals] of Object.entries(s.overrides[w])) {
          overrides[w][day] = {};
          for (const [m, o] of Object.entries(meals)) {
            if (o.recipeId === id) {
              const { recipeId, sauces, ...rest } = o;
              if (Object.keys(rest).length) overrides[w][day][m] = rest;
            } else overrides[w][day][m] = o;
          }
        }
      }
      return { ...s, customRecipes: s.customRecipes.filter((r) => r.id !== id), overrides };
    });
  }, []);

  const togglePrep = useCallback((sessionKey, taskId) => {
    setState((s) => {
      const cur = { ...(s.prepChecks[sessionKey] || {}) };
      if (cur[taskId]) delete cur[taskId];
      else cur[taskId] = true;
      return { ...s, prepChecks: { ...s.prepChecks, [sessionKey]: cur } };
    });
  }, []);

  const resetPrep = useCallback(
    (sessionKey) => setState((s) => ({ ...s, prepChecks: { ...s.prepChecks, [sessionKey]: {} } })),
    []
  );

  const updateProfile = useCallback((patch) => setState((s) => ({ ...s, profile: { ...s.profile, ...patch } })), []);

  const saveLog = useCallback((entry) => {
    setState((s) => {
      // one entry per date: replace same-date entries
      const others = s.logs.filter((l) => l.id !== entry.id && l.date !== entry.date);
      const logs = [...others, entry].sort((a, b) => a.date.localeCompare(b.date));
      return { ...s, logs };
    });
  }, []);

  const deleteLog = useCallback((id) => setState((s) => ({ ...s, logs: s.logs.filter((l) => l.id !== id) })), []);

  const toggleWorkout = useCallback((key, exId, allIds) => {
    setState((s) => {
      const cur = s.workoutChecks[key] || { done: false, ex: {} };
      let next;
      if (exId) {
        const ex = { ...cur.ex };
        if (ex[exId]) delete ex[exId];
        else ex[exId] = true;
        const done = allIds ? allIds.every((id) => ex[id]) : cur.done;
        next = { ...cur, ex, done };
      } else {
        const done = !cur.done;
        next = { done, ex: allIds && done ? Object.fromEntries(allIds.map((i) => [i, true])) : allIds ? {} : cur.ex };
      }
      return { ...s, workoutChecks: { ...s.workoutChecks, [key]: next } };
    });
  }, []);

  const resetWeekPlan = useCallback(() => setState((s) => ({ ...s, overrides: { ...s.overrides, [s.week]: {} } })), []);

  const resetAll = useCallback(() => {
    localStorage.removeItem(KEY);
    setState(makeDefault());
  }, []);

  return {
    state,
    recipes,
    recipeMap,
    plan,
    actions: {
      setWeek, setMeal, resetMeal, toggleChecked, clearChecked, toggleOwned,
      saveCustomRecipe, deleteCustomRecipe, togglePrep, resetPrep, resetWeekPlan, resetAll,
      updateProfile, saveLog, deleteLog, toggleWorkout,
    },
  };
}
