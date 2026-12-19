import type { State } from "./state.js";

// Quitte le programme immediatement. Le code de sortie 0 signale une fin
// normale : c'est l'utilisateur qui a demande l'arret, pas une erreur.
//
// rl.close() avant process.exit() : l'interface readline a mis le
// terminal dans un mode particulier pour lire caractere par caractere,
// et c'est close() qui le remet en etat. Sortir sans fermer laisserait
// potentiellement le terminal de l'utilisateur dans un etat bancal.
export async function commandExit(state: State): Promise<void> {
  console.log("Closing the Pokedex... Goodbye!");
  // Arrete le minuteur du cache : sans cela, l'intervalle garderait
  // le processus Node en vie.
  state.pokeapi.closeCache();
  state.rl.close();
  process.exit(0);
}
