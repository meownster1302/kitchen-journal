// Health maths. All formulas are standard population estimates — fine for tracking trends, not diagnoses.
export const ACTIVITY = {
  sedentary: { label: 'Mostly sitting', factor: 1.2 },
  light: { label: 'Light (walks + 3 workouts)', factor: 1.375 },
  moderate: { label: 'Moderate (5 active days)', factor: 1.55 },
};

export const ftInToCm = (ft, inch) => (Number(ft) * 12 + Number(inch)) * 2.54;
export const cmToFtIn = (cm) => {
  const total = cm / 2.54;
  let ft = Math.floor(total / 12);
  let inch = Math.round(total - ft * 12);
  if (inch === 12) { ft += 1; inch = 0; }
  return { ft, inch };
};

export const bmi = (kg, cm) => kg / (cm / 100) ** 2;

/** WHO categories plus the Asia-Pacific cut-offs used in India (overweight ≥ 23, obese ≥ 25). */
export function bmiCategory(b) {
  const who =
    b < 18.5 ? 'Underweight' : b < 25 ? 'Healthy' : b < 30 ? 'Overweight' : b < 35 ? 'Obese class I' : b < 40 ? 'Obese class II' : 'Obese class III';
  const asia = b < 18.5 ? 'Underweight' : b < 23 ? 'Healthy' : b < 25 ? 'Overweight' : 'Obese';
  const tone = b < 18.5 ? 'warn' : b < 23 ? 'ok' : b < 25 ? 'warn' : 'over';
  return { who, asia, tone };
}

export const weightForBmi = (b, cm) => b * (cm / 100) ** 2;

/** Mifflin–St Jeor resting energy. */
export function bmr({ sex, age, heightCm }, kg) {
  return 10 * kg + 6.25 * heightCm - 5 * age + (sex === 'male' ? 5 : -161);
}

export function tdee(profile, kg) {
  return bmr(profile, kg) * (ACTIVITY[profile.activity]?.factor || 1.375);
}

/** Deurenberg (1991) body-fat estimate from BMI — rough, ±4–5 %. */
export function bodyFatEstimate({ sex, age }, b) {
  return 1.2 * b + 0.23 * age - 10.8 * (sex === 'male' ? 1 : 0) - 5.4;
}

export function waistToHeight(waist, cm) {
  if (!waist) return null;
  const r = waist / cm;
  return { value: r, tone: r < 0.5 ? 'ok' : r < 0.6 ? 'warn' : 'over', label: r < 0.5 ? 'Low risk' : r < 0.6 ? 'Increased risk' : 'High risk' };
}

export function waistToHip(waist, hip, sex) {
  if (!waist || !hip) return null;
  const r = waist / hip;
  const cut = sex === 'male' ? 0.9 : 0.85;
  return { value: r, tone: r < cut ? 'ok' : 'over', label: r < cut ? 'Within guideline' : `Above ${cut} guideline` };
}

export const todayISO = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export const mondayOf = (iso) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export const daysBetween = (a, b) => Math.round((new Date(`${b}T00:00:00`) - new Date(`${a}T00:00:00`)) / 86400000);

export const fmtDate = (iso, opts = { day: 'numeric', month: 'short' }) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', opts);
