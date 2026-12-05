import { readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { validateRecipe } from './src/kitchen.mjs';

const root = new URL('./', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
export async function build() {
  const names = (await readdir(new URL('recipes/', root))).filter(s => s.endsWith('.json')).sort();
  if (!names.length) throw new Error('Add a JSON recipe card.');
  const cards = await Promise.all(names.map(async name => validateRecipe(JSON.parse(await read('recipes/' + name)))));
  if (new Set(cards.map(c=>c.title)).size !== cards.length) throw new Error('Use distinct card titles.');
  const [template, core, ui] = await Promise.all(['src/page.html','src/kitchen.mjs','src/app.js'].map(read));
  const js = core.replace(/^export /gm, '') + '\n' + ui;
  return template.replace('/*__CARDS__*/', () => JSON.stringify(cards).replaceAll('<','\\u003c'))
    .replace('/*__APP__*/', () => js);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await writeFile(new URL('index.html',root), await build());
  console.log('Built standalone index.html.');
}
