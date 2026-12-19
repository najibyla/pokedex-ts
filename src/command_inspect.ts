import type { State } from "./state.js";

// Affiche la fiche d'un Pokemon deja attrape.
//
// Aucune requete reseau : tout vient du Pokedex de l'utilisateur, rempli
// au moment de la capture. C'est aussi ce qui donne son sens au jeu — on
// ne consulte que ce qu'on a vu.
export async function commandInspect(
  state: State,
  ...args: string[]
): Promise<void> {
  if (args.length === 0) {
    console.log("you must provide a pokemon name");
    return;
  }

  const nom = args[0];
  const pokemon = state.pokedex[nom];

  if (pokemon === undefined) {
    console.log("you have not caught that pokemon");
    return;
  }

  console.log(`Name: ${pokemon.name}`);
  console.log(`Height: ${pokemon.height}`);
  console.log(`Weight: ${pokemon.weight}`);

  console.log("Stats:");
  for (const stat of pokemon.stats) {
    console.log(`  -${stat.stat.name}: ${stat.base_stat}`);
  }

  console.log("Types:");
  for (const type of pokemon.types) {
    console.log(`  - ${type.type.name}`);
  }
}
