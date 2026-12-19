import type { State } from "./state.js";

// Affiche la liste des commandes disponibles.
//
// Le texte est engendre a partir du registre, et non ecrit en dur :
// ajouter une commande la fait apparaitre ici automatiquement. Une liste
// recopiee a la main finirait par mentir, c'est inevitable.
export async function commandHelp(state: State): Promise<void> {
  console.log("Welcome to the Pokedex!");
  console.log("Usage:");
  console.log("");
  for (const commande of Object.values(state.commands)) {
    console.log(`${commande.name}: ${commande.description}`);
  }
}
