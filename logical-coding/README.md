# Logical coding

`node question1-mergeProducts.js` prints merged quantities and a total of `124000`. The function assumes duplicate IDs have the same price. A Map preserves insertion order; time and extra space are both O(n).

`node question2-debounce.js` prints only the final call after about 400 ms. Each call clears the previous timer. The returned function has `cancel()` for cleanup and preserves arguments and `this`.
