import type { State } from "./state.js";

// Affiche les 20 zones suivantes. Chaque appel avance d'une page.
//
// state.nextLocationsURL vaut null au tout premier appel : fetchLocations
// utilise alors son URL par defaut, celle de la premiere page.
export async function commandMapForward(state: State): Promise<void> {
  const page = await state.pokeapi.fetchLocations(
    state.nextLocationsURL ?? undefined,
  );

  // Les deux URL sont mises a jour AVANT l'affichage : si l'affichage
  // echouait, l'etat resterait malgre tout coherent avec ce que l'API
  // vient de renvoyer.
  state.nextLocationsURL = page.next;
  state.prevLocationsURL = page.previous;

  for (const zone of page.results) {
    console.log(zone.name);
  }
}

// Affiche les 20 zones precedentes.
//
// Sur la premiere page, l'API renvoie previous: null. Le programme le
// signale plutot que de refaire inutilement la meme requete.
export async function commandMapBack(state: State): Promise<void> {
  if (state.prevLocationsURL === null) {
    console.log("you're on the first page");
    return;
  }

  const page = await state.pokeapi.fetchLocations(state.prevLocationsURL);

  state.nextLocationsURL = page.next;
  state.prevLocationsURL = page.previous;

  for (const zone of page.results) {
    console.log(zone.name);
  }
}
