import type { State } from "./state.js";

// Seuil de capture. Le tirage se fait sur l'experience de base du
// Pokemon : plus elle est elevee, plus l'intervalle est large et moins
// le tirage a de chances de tomber sous le seuil. Un Pokemon commun
// (experience de base autour de 60) est attrape environ deux fois sur
// trois ; un legendaire (autour de 340) une fois sur huit.
const SEUIL_CAPTURE = 40;

// Tente d'attraper un Pokemon et, en cas de reussite, l'ajoute au
// Pokedex de l'utilisateur.
export async function commandCatch(
  state: State,
  ...args: string[]
): Promise<void> {
  if (args.length === 0) {
    console.log("you must provide a pokemon name");
    return;
  }

  const nom = args[0];

  // Message affiche AVANT la requete et le tirage : l'utilisateur voit
  // que quelque chose se passe pendant l'appel reseau, qui peut prendre
  // un instant.
  console.log(`Throwing a Pokeball at ${nom}...`);

  const pokemon = await state.pokeapi.fetchPokemon(nom);

  if (Math.random() * pokemon.base_experience < SEUIL_CAPTURE) {
    console.log(`${nom} was caught!`);
    console.log("You may now inspect it with the inspect command.");
    // La fiche complete est rangee, pas seulement le nom : inspect n'a
    // ainsi aucune requete a refaire.
    state.pokedex[nom] = pokemon;
  } else {
    console.log(`${nom} escaped!`);
  }
}
