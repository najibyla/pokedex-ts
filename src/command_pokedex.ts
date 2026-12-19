import type { State } from "./state.js";

// Liste les Pokemon attrapes. Ne prend aucun argument.
export async function commandPokedex(state: State): Promise<void> {
  const noms = Object.keys(state.pokedex);

  // Pokedex vide : le dire plutot que d'afficher un en-tete suivi de
  // rien, ce qui laisserait croire a un bogue.
  if (noms.length === 0) {
    console.log("your Pokedex is empty, go catch some Pokemon!");
    return;
  }

  console.log("Your Pokedex:");
  for (const nom of noms) {
    console.log(` - ${nom}`);
  }
}
