import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { build } from '../build.mjs';
import { convertLength, panArea, scalingFactor, convertAmount, scaleIngredient, formatAmount, describePan, validateRecipe } from '../src/kitchen.mjs';

const rect = {shape:'rectangle', length:8, width:8, unit:'in', count:1};
const round = {shape:'round', length:15.24, unit:'cm', count:2};
const source = {pan:rect, servings:12};
const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-9, `${a} vs ${b}`);

test('different shapes, unit systems and number of pans', () => {
  const factor = scalingFactor(source,{mode:'pans',pan:round});
  near(factor,18*Math.PI/64);
  near(scalingFactor({pan:round},{mode:'pans',pan:rect})*factor,1);
  assert.equal(formatAmount(130*factor),'114.9');
});
test('inches and centimeters preserve an existing pan', () => {
  near(convertLength(8,'in','cm'),20.32);
  near(panArea(rect),panArea({...rect,length:20.32,width:20.32,unit:'cm'}));
  assert.match(describePan(round), /2 × 15.24 cm round pans/);
});
test('serving mode scales once regardless of pans', () => {
  assert.equal(scalingFactor(source,{mode:'servings',servings:18,pan:round}),1.5);
  assert.throws(()=>scalingFactor(source,{mode:'servings',servings:2.4}));
});
test('weighed ingredients and US spoons convert independently', () => {
  near(convertAmount(1,'oz','g'),28.349523125);
  near(convertAmount(1,'cup','tbsp'),16);
  near(convertAmount(1,'tbsp','tsp'),3);
  near(convertAmount(1,'cup','mL'),236.5882365);
  assert.throws(()=>convertAmount(1,'cup','g'));
  assert.throws(()=>convertAmount(1,'oz','mL'));
  assert.equal(scaleIngredient({amount:1,unit:'each',name:'Egg'},0.5,'g','mL').amount,0.5);
});
test('small recipe quantities stay nonzero and bad dimensions are rejected', () => {
  assert.equal(formatAmount(0.000012345),'0.00001235');
  for (const pan of [{...rect,width:0},{...rect,count:1.5},{...rect,length:NaN},{...rect,unit:'foot'}]) {
    assert.throws(()=>panArea(pan));
  }
  assert.throws(()=>convertAmount(1,'constructor','constructor'));
});
test('all contributed recipes validate and the standalone page matches source',async () => {
  const root = new URL('../', import.meta.url);
  const files = await readdir(new URL('recipes/',root));
  for (const filename of files) {
    const card = JSON.parse(await readFile(new URL('recipes/'+filename,root),'utf8'));
    validateRecipe(card);
    assert.throws(()=>validateRecipe({...card,ingredients:[{name:'Water',amount:1,unit:'unknown'}]}));
  }
  assert.ok(files.length>=3);
  const output=await build();
  assert.equal(output,await readFile(new URL('index.html',root),'utf8'));
  assert.doesNotMatch(output,/<script[^>]+src=/);
});
