# Recipe Rescue Cards

Your recipe fills one 8-inch square tin. You have two 6-inch rounds. How much batter should you mix? Recipe Rescue Cards calculates **0.8836× the original recipe**, scales each ingredient, and makes a preparation card you can print or save as a PDF.

**[Open the kitchen calculator](https://golden007-prog.github.io/recipe-rescue-cards/)** · [Download the offline page](https://github.com/Golden007-prog/recipe-rescue-cards/raw/main/index.html)

[![Apricot oat squares scaled to two six-inch round pans, with the ingredient amounts recalculated at 0.8836 times the recipe.](docs/preview.png)](https://golden007-prog.github.io/recipe-rescue-cards/)

## At the mixing bowl

1. Choose apricot oat squares, cocoa sesame shortbread, or lemon berry snack cake. To use your own recipe, expand **Use your own recipe**, save the sample JSON, edit it, and import it. Imported cards stay in that browser session.
2. Select **Pans on hand**, enter the inside dimensions and count, or choose **Number of servings** for a batch-size calculation. Changing inches to centimeters converts the numbers already entered.
3. Choose your preferred units. Grams and avoirdupois ounces measure mass. Milliliters, US teaspoons, US tablespoons, and US cups measure volume. Weighed ingredients stay weighed, and volume measurements stay within the selected volume units. Items measured by count keep their fractional scaled amounts.
4. Add timing notes and choose **Print preparation card**. Printed cards contain the ingredients, pan or yield, oven guidance, preparation steps, and your notes.

Open the downloaded `index.html` directly in a browser. The page includes the calculator, styles and recipe catalog and works on a disconnected device. It uses no tracking, accounts, or external fonts.

## The calculation

For straight-sided pans, the scale factor is total target base area divided by total recipe base area. Round base area is π × (diameter ÷ 2)². Rectangular base area is length × width. Each area includes the number of pans and is calculated in square centimeters. In servings mode the factor is requested servings divided by original servings.

For the example above, two 6-inch rounds have about 56.55 square inches of area. Dividing by 64 gives 0.8836. A 130 g measure becomes 114.9 g. Results retain their calculation precision until displayed to four significant digits.

The calculation assumes comparable batter depth and sufficient headroom. Sloped, fluted, tube, or irregular pans need a different volume model. Cutting size affects the estimated serving count. Oven temperature stays as written, and baking time is recorded by hand. The three original recipes are example cards and have not been kitchen-tested.

## Develop and contribute

Requires Node.js 18 or newer. No dependencies to install.

```sh
node build.mjs
node --test
```

Add a recipe under [recipes](recipes/) and rebuild the standalone page. [Contribution guide](CONTRIBUTING.md)

The reusable math is in [src/kitchen.mjs](src/kitchen.mjs). The static page is built from an HTML template, the browser interface, this module, and validated JSON cards.

## Sources and related work

- King Arthur Baking explains round and rectangular pan geometry and the depth assumption in [The essential alternative baking pan sizes](https://www.kingarthurbaking.com/blog/2019/04/23/the-essential-alternative-baking-pan-sizes).
- NIST documents customary-to-metric [volume conversions](https://nvlpubs.nist.gov/nistpubs/Legacy/LC/nbslettercircular1098.pdf) and [length and weight conversions](https://www.nist.gov/system/files/documents/2025/12/23/2026_HB130-IV_A_UPLR-20251215.pdf).
- [BakersMath Pan Size Calculator](https://bakersmath.co/pan-size-calculator) is another tool for comparing tins. Recipe Rescue Cards combines this calculation with portable recipe data, ingredient conversion, and a printable offline card.

[MIT license](LICENSE)
