// L'extension est .js et non .ts : Node execute le JavaScript compile,
// et le projet n'utilise aucun empaqueteur qui reecrirait les chemins.
// TypeScript accepte cette ecriture et resout bien vers les .ts.
import { startREPL } from "./repl.js";
import { initState } from "./state.js";

function main() {
  const state = initState();
  startREPL(state);
}

main();
