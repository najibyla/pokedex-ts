import type { State } from "./state.js";

// Liste les Pokemon qu'on peut rencontrer dans une zone.
//
// La reponse passe par le cache de PokeAPI : reexplorer une zone deja
// visitee ne redemande rien au reseau.
export async function commandExplore(
  state: State,
  ...args: string[]
): Promise<void> {
  // Sans argument, on ne devine pas : mieux vaut dire quoi taper que
  // d'interroger l'API avec une URL incomplete.
  if (args.length === 0) {
    console.log("you must provide a location area name");
    return;
  }

  const nomZone = args[0];
  console.log(`Exploring ${nomZone}...`);

  const zone = await state.pokeapi.fetchLocation(nomZone);

  console.log("Found Pokemon:");
  for (const rencontre of zone.pokemon_encounters) {
    console.log(` - ${rencontre.pokemon.name}`);
  }
}
