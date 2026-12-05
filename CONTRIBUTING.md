# Add a preparation card

1. Copy [recipes/apricot-oat-squares.json](recipes/apricot-oat-squares.json) to a descriptive kebab-case filename in `recipes/`. Give the card its own title. Contribute original wording and instructions you are entitled to publish under the MIT license.
2. Describe the original yield as a positive integer in `servings`. Set `pan.shape` to `round` or `rectangle`, `pan.unit` to `cm` or `in`, and `pan.count` to a positive integer. For a round pan `length` is its internal diameter. For a rectangle include positive `length` and `width`. All dimensions within one pan use the same unit.
3. Give each ingredient a `name`, positive numerical `amount`, and a unit of `g`, `oz`, `mL`, `tsp`, `tbsp`, `cup`, or `each`. Cups and spoons use US customary volume. For a number of eggs that will be divided, provide a measured shell-free weight if you know it.
4. Add oven guidance in `oven` and ordered instruction strings in `steps`. Include an observable doneness cue. Specify ingredient amounts in the ingredient list so that scaled versions have a single source of quantities.
5. Run `node build.mjs` and `node --test`. Commit the JSON and updated `index.html`. Preview the recipe in a browser and its print layout. In your pull request mention which size you baked or calculated and whether you tested it in a kitchen.
