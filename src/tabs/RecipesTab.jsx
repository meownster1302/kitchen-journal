import { useMemo, useState } from 'react';
import { Plus, Clock, Trash2, CalendarPlus, Pencil, X } from 'lucide-react';
import { ingMap, ingredients } from '../lib/store.js';
import { DAYS, MEALS, recipeMacros, formatQty, round, withSauces, diffSauces, SAUCE_IDS } from '../lib/calc.js';
import SauceControls, { sauceValues } from '../components/SauceControls.jsx';
import { MacroChips, Sheet, PillToggle } from '../components/ui.jsx';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'egg', label: 'Egg' },
  { value: 'chicken', label: 'Chicken' },
  { value: 'quick', label: 'Quick <15m' },
];
const MEAL_LABEL = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner' };

export default function RecipesTab({ app }) {
  const { recipes } = app;
  const [filter, setFilter] = useState('all');
  const [detail, setDetail] = useState(null);
  const [builder, setBuilder] = useState(null); // null | 'new' | recipe

  const shown = useMemo(
    () =>
      recipes.filter((r) =>
        filter === 'all' ? true : filter === 'quick' ? r.prepMin < 15 : r.protein === filter
      ),
    [recipes, filter]
  );

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <div className="eyebrow">{recipes.length} recipes · allowed ingredients only</div>
          <h2 className="mt-0.5 font-serif text-[24px] leading-tight">Recipe Library</h2>
        </div>
        <button onClick={() => setBuilder('new')} className="inline-flex items-center gap-1.5 rounded-full bg-terracotta px-3.5 py-2 text-xs font-semibold text-canvas shadow-soft active:scale-[0.97]">
          <Plus size={14} /> Custom
        </button>
      </div>

      <PillToggle size="sm" value={filter} onChange={setFilter} options={FILTERS} />

      <div className="space-y-3">
        {shown.map((r, i) => {
          const m = recipeMacros(r, ingMap);
          return (
            <button
              key={r.id}
              onClick={() => setDetail(r)}
              style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }}
              className="card block w-full animate-fadeUp p-4 text-left transition active:scale-[0.99]"
            >
              <div className="flex items-center justify-between">
                <span className="eyebrow">{r.meals.map((x) => MEAL_LABEL[x]).join(' · ')}</span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${r.custom ? 'bg-ink text-canvas' : r.protein === 'chicken' ? 'bg-terracotta-soft text-terracotta-dark' : 'bg-[#F6E9C9] text-[#8A6414]'}`}>
                  {r.custom ? 'Custom' : r.protein === 'chicken' ? 'Chicken' : 'Egg'}
                </span>
              </div>
              <h3 className="mt-1 font-serif text-[18px] leading-snug">{r.name}</h3>
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-soft">
                <span className="num inline-flex items-center gap-1 rounded-full bg-canvas px-2 py-0.5 font-medium"><Clock size={11} /> {r.prepMin} min</span>
                {r.batchPrep && <span className="rounded-full bg-sage-soft px-2 py-0.5 font-semibold text-sage">Batch Prep</span>}
              </div>
              <div className="mt-3"><MacroChips m={m} compact /></div>
            </button>
          );
        })}
        {!shown.length && <p className="py-10 text-center text-sm text-ink-faint">Nothing here yet.</p>}
      </div>

      <RecipeDetail
        key={detail?.id || 'none'}
        recipe={detail}
        onClose={() => setDetail(null)}
        app={app}
        onEdit={(r) => {
          setDetail(null);
          setBuilder(r);
        }}
      />
      {builder && (
        <RecipeBuilder
          initial={builder === 'new' ? null : builder}
          onClose={() => setBuilder(null)}
          onSave={(r) => {
            app.actions.saveCustomRecipe(r);
            setBuilder(null);
          }}
        />
      )}
    </div>
  );
}

function RecipeDetail({ recipe, onClose, app, onEdit }) {
  const [day, setDay] = useState('Mon');
  const [meal, setMeal] = useState('lunch');
  const [added, setAdded] = useState(false);
  const [sauceEdits, setSauceEdits] = useState({});
  if (!recipe) return null;
  const sauces = diffSauces(recipe, sauceEdits);
  const eff = withSauces(recipe, sauces);
  const m = recipeMacros(eff, ingMap);
  return (
    <Sheet
      open={!!recipe}
      onClose={() => {
        setAdded(false);
        onClose();
      }}
      eyebrow={`${recipe.prepMin} min · per serving`}
      title={recipe.name}
    >
      <MacroChips m={m} />
      <div className="mt-4">
        <SauceControls
          base={recipe}
          values={sauceValues(eff)}
          onChange={(id, g) => {
            setSauceEdits((cur) => ({ ...cur, [id]: g }));
            setAdded(false);
          }}
        />
      </div>
      <div className="eyebrow mb-2 mt-5">Other ingredients</div>
      <ul className="card divide-y divide-line">
        {recipe.ingredients.filter((l) => !SAUCE_IDS.includes(l.id)).map((l) => (
          <li key={l.id} className="flex justify-between px-3.5 py-2.5 text-sm">
            <span>{ingMap[l.id].name}</span>
            <span className="num font-semibold">{formatQty(l.qty, ingMap[l.id].unit)}</span>
          </li>
        ))}
      </ul>
      {recipe.steps?.length > 0 && (
        <ol className="mt-4 space-y-2">
          {recipe.steps.map((s, i) => (
            <li key={i} className="flex gap-3 text-sm leading-relaxed text-ink-soft">
              <span className="num font-serif text-terracotta">{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
      )}

      <div className="card-light mt-5 p-3.5">
        <div className="eyebrow mb-2 flex items-center gap-1.5"><CalendarPlus size={12} /> Put it in {app.state.week === 'A' ? 'Week A' : 'Week B'}{sauces && <span className="normal-case tracking-normal text-sage"> · with your sauce changes</span>}</div>
        <div className="flex gap-2">
          <select className="field" value={day} onChange={(e) => { setDay(e.target.value); setAdded(false); }}>
            {DAYS.map((d) => <option key={d}>{d}</option>)}
          </select>
          <select className="field" value={meal} onChange={(e) => { setMeal(e.target.value); setAdded(false); }}>
            {MEALS.map((x) => <option key={x} value={x}>{MEAL_LABEL[x]}</option>)}
          </select>
          <button
            onClick={() => {
              app.actions.setMeal(day, meal, { recipeId: recipe.id, sauces: sauces || {} });
              setAdded(true);
            }}
            className={`shrink-0 rounded-xl px-4 text-sm font-semibold text-canvas transition ${added ? 'bg-sage' : 'bg-ink'}`}
          >
            {added ? 'Added' : 'Add'}
          </button>
        </div>
      </div>

      {recipe.custom && (
        <div className="mt-4 flex gap-2">
          <button onClick={() => onEdit(recipe)} className="btn-ghost"><Pencil size={13} /> Edit</button>
          <button
            onClick={() => {
              if (confirm(`Delete “${recipe.name}”? Any plan slots using it go back to the default.`)) {
                app.actions.deleteCustomRecipe(recipe.id);
                onClose();
              }
            }}
            className="btn-ghost text-terracotta"
          >
            <Trash2 size={13} /> Delete
          </button>
        </div>
      )}
    </Sheet>
  );
}

function RecipeBuilder({ initial, onClose, onSave }) {
  const [name, setName] = useState(initial?.name || '');
  const [meals, setMeals] = useState(initial?.meals || ['lunch']);
  const [prepMin, setPrepMin] = useState(initial?.prepMin || 15);
  const [batchPrep, setBatchPrep] = useState(initial?.batchPrep || false);
  const [lines, setLines] = useState(
    initial?.ingredients?.map((l) => ({ ...l })) || [
      { id: 'egg', qty: 3 },
      { id: 'bread', qty: 2 },
    ]
  );
  const [error, setError] = useState('');

  const valid = lines.filter((l) => ingMap[l.id] && Number(l.qty) > 0).map((l) => ({ id: l.id, qty: Number(l.qty) }));
  const macros = recipeMacros({ ingredients: valid }, ingMap);
  const used = new Set(lines.map((l) => l.id));

  const save = () => {
    if (!name.trim()) return setError('Give it a name.');
    if (!valid.length) return setError('Add at least one ingredient with a quantity.');
    if (!meals.length) return setError('Pick at least one meal slot.');
    const ids = valid.map((l) => l.id);
    const recipe = {
      id: initial?.id || `custom-${Date.now().toString(36)}`,
      name: name.trim(),
      protein: ids.includes('chicken') ? 'chicken' : ids.includes('egg') ? 'egg' : 'none',
      meals,
      prepMin: Number(prepMin) || 10,
      tags: ['Custom', ...(batchPrep ? ['Batch Prep'] : []), `${Number(prepMin) || 10} min`],
      batchPrep,
      eggPrep: batchPrep ? 'scramble' : 'fresh',
      ingredients: valid,
      steps: initial?.steps || [],
      custom: true,
    };
    onSave(recipe);
  };

  return (
    <Sheet
      open
      onClose={onClose}
      eyebrow="Meal Builder"
      title={initial ? 'Edit custom recipe' : 'New custom recipe'}
      footer={
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="eyebrow">Per serving</span>
            <MacroChips m={macros} compact />
          </div>
          {error && <div className="text-xs font-semibold text-danger">{error}</div>}
          <button onClick={save} className="w-full rounded-full bg-terracotta py-2.5 text-sm font-semibold text-canvas active:scale-[0.99]">
            Save recipe
          </button>
        </div>
      }
    >
      <label className="eyebrow">Name</label>
      <input className="field mt-1.5 font-serif text-base" placeholder="e.g. Oregano Egg Rice" value={name} onChange={(e) => { setName(e.target.value); setError(''); }} />

      <div className="mt-4 eyebrow">Meal slots</div>
      <div className="mt-1.5 flex gap-1.5">
        {MEALS.map((m) => {
          const on = meals.includes(m);
          return (
            <button
              key={m}
              onClick={() => setMeals((cur) => (on ? cur.filter((x) => x !== m) : [...cur, m]))}
              className={`flex-1 rounded-full border py-1.5 text-xs font-semibold transition ${on ? 'border-ink bg-ink text-canvas' : 'border-line bg-canvas text-ink-soft'}`}
            >
              {MEAL_LABEL[m]}
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <label className="eyebrow">Prep minutes</label>
          <input type="number" min="1" inputMode="numeric" className="field num mt-1.5" value={prepMin} onChange={(e) => setPrepMin(e.target.value)} />
        </div>
        <div>
          <span className="eyebrow">Batch prep?</span>
          <button
            onClick={() => setBatchPrep((b) => !b)}
            className={`mt-1.5 w-full rounded-xl border py-2.5 text-sm font-semibold transition ${batchPrep ? 'border-sage bg-sage text-canvas' : 'border-line bg-canvas text-ink-soft'}`}
          >
            {batchPrep ? 'Yes — cook ahead' : 'No — cook fresh'}
          </button>
        </div>
      </div>

      <div className="mt-5 eyebrow">Ingredients (allowed list only)</div>
      <div className="mt-2 space-y-2">
        {lines.map((l, i) => {
          const ing = ingMap[l.id];
          const lm = ing && Number(l.qty) > 0 ? recipeMacros({ ingredients: [{ id: l.id, qty: Number(l.qty) }] }, ingMap) : null;
          return (
            <div key={i} className="flex items-center gap-2">
              <select
                className="field flex-[3]"
                value={l.id}
                onChange={(e) => setLines((cur) => cur.map((x, j) => (j === i ? { ...x, id: e.target.value } : x)))}
              >
                {ingredients.map((x) => (
                  <option key={x.id} value={x.id} disabled={x.id !== l.id && used.has(x.id)}>{x.name}</option>
                ))}
              </select>
              <div className="relative flex-[2]">
                <input
                  type="number"
                  min="0"
                  step={ing?.unit === 'g' ? 5 : 1}
                  inputMode="decimal"
                  className="field num pr-12"
                  value={l.qty}
                  onChange={(e) => setLines((cur) => cur.map((x, j) => (j === i ? { ...x, qty: e.target.value } : x)))}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-ink-faint">
                  {ing?.unit === 'pc' ? 'eggs' : ing?.unit === 'slice' ? 'slices' : 'g'}
                </span>
              </div>
              <span className="num w-12 text-right text-[11px] text-ink-faint">{lm ? round(lm.kcal) : '–'}</span>
              <button onClick={() => setLines((cur) => cur.filter((_, j) => j !== i))} className="p-1 text-ink-faint hover:text-terracotta" aria-label="Remove">
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
      <button
        onClick={() => {
          const next = ingredients.find((x) => !used.has(x.id));
          if (next) setLines((cur) => [...cur, { id: next.id, qty: next.unit === 'g' ? 20 : 1 }]);
        }}
        disabled={used.size >= ingredients.length}
        className="btn-ghost mt-3 disabled:opacity-40"
      >
        <Plus size={13} /> Add ingredient
      </button>
    </Sheet>
  );
}
