const get = id => document.getElementById(id);
const cards = JSON.parse(get('catalog').textContent);
get('sample').href = URL.createObjectURL(new Blob([JSON.stringify(cards[0],null,2)],{type:'application/json'}));
const appendOption = (index, title) => get('recipe').add(new Option(title, String(index)));
cards.forEach((card, index) => appendOption(index, card.title));
let previousUnit = 'in';
function resetRecipe() {
  const recipe = cards[Number(get('recipe').value)];
  previousUnit = recipe.pan.unit;
  for (const field of ['shape','unit','length','count']) get(field).value = recipe.pan[field];
  get('width').value = recipe.pan.width ?? recipe.pan.length;
  get('servings').value = recipe.servings;
  get('notes').value = '';
  get('from').textContent = `Written for ${describePan(recipe.pan)}, ${recipe.servings} servings.`;
  render();
}
function makeText(tag, content) {
  const element = document.createElement(tag);
  element.textContent = content;
  return element;
}
function render() {
  const recipe = cards[Number(get('recipe').value)];
  const panMode = get('mode').value === 'pans';
  const round = get('shape').value === 'round';
  get('pan-fields').hidden = !panMode;
  get('serving-fields').hidden = panMode;
  get('width-line').hidden = round;
  get('first-dim').textContent = round ? 'Diameter' : 'Length';
  get('card-title').textContent = recipe.title;
  try {
    const pan = {shape:get('shape').value, unit:get('unit').value, length:get('length').valueAsNumber,
      width:get('width').valueAsNumber, count:get('count').valueAsNumber};
    const servings = get('servings').valueAsNumber;
    const factor = scalingFactor(recipe, {mode:get('mode').value, pan, servings});
    const rows = recipe.ingredients.map(item => {
      const { name, amount, unit } = scaleIngredient(item, factor, get('mass').value, get('volume').value);
      const row = document.createElement('tr');
      row.append(makeText('td',name),makeText('td',formatAmount(amount)+' '+unit));
      return row;
    });
    get('amounts').replaceChildren(...rows);
    get('steps').replaceChildren(...recipe.steps.map(s=>makeText('li',s)));
    get('oven').textContent = recipe.oven;
    get('summary').textContent = panMode ? `${describePan(pan)} · ${formatAmount(factor)}× recipe · about ${formatAmount(recipe.servings*factor)} servings` :
      `${servings} servings · ${formatAmount(factor)}× recipe`;
    get('error').hidden = true;
    get('card-body').hidden = false;
    get('print').disabled = false;
  } catch (error) {
    get('summary').textContent = 'Adjust the quantity to finish this card.';
    get('error').textContent = error.message;
    get('error').hidden = false;
    get('card-body').hidden = true;
    get('print').disabled = true;
  }
}
get('recipe').addEventListener('change',resetRecipe);
get('unit').addEventListener('change',() => {
  const nextUnit = get('unit').value;
  for (const id of ['length','width']) {
    const n = get(id).valueAsNumber;
    if (Number.isFinite(n) && n > 0) get(id).value = Number(convertLength(n,previousUnit,nextUnit).toPrecision(12));
  }
  previousUnit = nextUnit;
  render();
});
for (const id of ['mode','shape','volume','mass']) get(id).addEventListener('change',render);
for (const id of ['length','width','count','servings']) get(id).addEventListener('input',render);
get('notes').addEventListener('input',()=> {get('printed-notes').textContent=get('notes').value;});
window.addEventListener('beforeprint',()=>{get('printed-notes').textContent=get('notes').value;});
get('print').addEventListener('click',()=>window.print());
get('upload').addEventListener('change',async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    if (file.size > 100_000) throw new Error('Choose a JSON card under 100 KB.');
    const card = validateRecipe(JSON.parse(await file.text()));
    cards.push(card);
    appendOption(cards.length-1,card.title);
    get('recipe').value = cards.length-1;
    resetRecipe();
    get('file-status').textContent = 'Loaded your recipe for this session.';
  } catch (error) {
    get('file-status').textContent = error instanceof SyntaxError ? 'This file could not be read as JSON.' : error.message;
  }
  event.target.value = '';
});
resetRecipe();
