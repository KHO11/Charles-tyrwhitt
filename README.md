# Charles Tyrwhitt task

Transform the recommendation carousel into a static grid layout, adhering to the below
rules:
o Desktop ≥1024px → 4 columns
o Tablet 768–1023px → 3 columns
o Mobile &lt;768px → 2 columns
2. Add a position badge (1, 2, 3…) in the top-left corner of each tile.
3. Code should be idempotent: re-running in console shouldn’t duplicate things.
4. The code should also not affect anything else on the page, only the recommendation
carousel should be modified.
