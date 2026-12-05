const LENGTH_CM = { cm: 1, in: 2.54 };
const MASS_G = { g: 1, oz: 28.349523125 };
const VOLUME_ML = { mL: 1, tsp: 4.92892159375, tbsp: 14.78676478125, cup: 236.5882365 };

function positive(value, label) {
  if (!Number.isFinite(value) || value <= 0) throw new Error(`Enter a positive number for ${label}.`);
  return value;
}
function whole(value, label) {
  if (!Number.isSafeInteger(value) || value < 1) throw new Error(`Enter a whole number of ${label}, at least 1.`);
  return value;
}
function unitScale(table, unit) {
  if (!Object.hasOwn(table, unit)) throw new Error(`Unsupported unit: ${unit}.`);
  return table[unit];
}
export function convertLength(value, from, to) {
  return positive(value, 'pan size') * unitScale(LENGTH_CM, from) / unitScale(LENGTH_CM, to);
}
export function panArea(pan) {
  const length = convertLength(pan.length, pan.unit, 'cm');
  const count = whole(pan.count, 'pans');
  if (pan.shape === 'round') return positive(Math.PI * (length / 2) ** 2 * count, 'pan area');
  if (pan.shape === 'rectangle') return positive(length * convertLength(pan.width, pan.unit, 'cm') * count, 'pan area');
  throw new Error('Choose a round or rectangular pan.');
}
export function scalingFactor(recipe, target) {
  if (target.mode === 'pans') return positive(panArea(target.pan) / panArea(recipe.pan), 'pan ratio');
  if (target.mode === 'servings') return whole(target.servings, 'servings') / whole(recipe.servings, 'original servings');
  throw new Error('Choose a pan or servings.');
}
export function convertAmount(value, from, to) {
  positive(value, 'ingredient amount');
  if (from === 'each' && to === 'each') return value;
  const units = [MASS_G, VOLUME_ML].find(table => Object.hasOwn(table, from) && Object.hasOwn(table, to));
  if (!units) throw new Error('Convert mass to mass or volume to volume.');
  return positive(value * units[from] / units[to], 'converted amount');
}
export function scaleIngredient(item, factor, mass = 'original', volume = 'original') {
  const unit = Object.hasOwn(MASS_G, item.unit) && mass !== 'original' ? mass :
    Object.hasOwn(VOLUME_ML, item.unit) && volume !== 'original' ? volume : item.unit;
  return { name: item.name, unit, amount: convertAmount(item.amount * positive(factor, 'scale factor'), item.unit, unit) };
}
export function formatAmount(value) {
  positive(value, 'amount');
  return new Intl.NumberFormat('en-US', { maximumSignificantDigits: 4, useGrouping: false }).format(value);
}
export function describePan(pan) {
  panArea(pan);
  const size = pan.shape === 'round' ? `${formatAmount(pan.length)} ${pan.unit} round` :
    `${formatAmount(pan.length)} × ${formatAmount(pan.width)} ${pan.unit} rectangular`;
  return `${pan.count} × ${size} pan${pan.count === 1 ? '' : 's'}`;
}
const text = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max;
export function validateRecipe(recipe) {
  if (!recipe || !text(recipe.title,100) || !text(recipe.oven,150) || !Array.isArray(recipe.steps) ||
      !recipe.steps.length || recipe.steps.length > 30 || !recipe.steps.every(s => text(s,600))) {
    throw new Error('The card needs a title, oven guidance, and preparation steps.');
  }
  whole(recipe.servings, 'original servings');
  if (!recipe.pan) throw new Error('The card needs an original pan.');
  panArea(recipe.pan);
  if (!Array.isArray(recipe.ingredients) || !recipe.ingredients.length || recipe.ingredients.length > 100) {
    throw new Error('Add between 1 and 100 ingredients.');
  }
  for (const item of recipe.ingredients) {
    if (!item || !text(item.name,120)) throw new Error('Give every ingredient a name.');
    convertAmount(item.amount, item.unit, item.unit);
  }
  return recipe;
}
