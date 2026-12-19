import { configDefaults, defineConfig } from "vitest/config";

// `npm run build` compile tout src/**/*.ts vers dist/, fichiers de test
// compris. Sans cette exclusion, vitest executerait deux copies de
// chaque suite : la source et une version compilee qui peut dater. Une
// regression dans src/ se retrouverait noyee a cote d'un ancien dist/
// qui, lui, passe encore.
//
// configDefaults.exclude conserve les exclusions d'origine
// (node_modules, etc.) au lieu de les ecraser.
export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, "dist/**"],
  },
});
