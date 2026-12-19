import { createInterface, type Interface } from "readline";

import { getCommands } from "./command.js";
import { PokeAPI, type Pokemon } from "./pokeapi.js";

// Une commande du REPL. Le rappel ne recoit plus le registre mais
// l'etat complet : une seule signature pour toutes les commandes, qui
// n'aura plus a changer quand l'etat s'enrichira.
export type CLICommand = {
  name: string;
  description: string;
  // Le rappel rend une promesse : les commandes qui interrogent le
  // reseau sont forcement asynchrones, et il faut pouvoir les attendre
  // avant de reafficher l'invite.
  //
  // Les arguments supplementaires viennent des mots tapes apres la
  // commande. Un parametre variadique est considere comme facultatif en
  // TypeScript : une commande qui n'en a pas besoin peut simplement les
  // omettre dans sa propre signature.
  callback: (state: State, ...args: string[]) => Promise<void>;
};

// Tout ce que les commandes partagent. Regrouper ici evite de passer une
// liste d'arguments qui s'allongerait a chaque chapitre, et laisse une
// seule place ou chercher quand on se demande ce que le programme sait.
export type State = {
  rl: Interface;
  commands: Record<string, CLICommand>;
  pokeapi: PokeAPI;
  // URL de la page suivante et de la precedente, telles que l'API les
  // renvoie. Nulles aux extremites : c'est ainsi qu'on sait qu'on est
  // sur la premiere page. Les garder dans l'etat permet a map et mapb
  // de se deplacer sans recalculer d'offset.
  nextLocationsURL: string | null;
  prevLocationsURL: string | null;
  // Les Pokemon attrapes, ranges par nom. La fiche complete est gardee
  // telle que l'API l'a rendue : inspect n'a ainsi aucune requete a
  // refaire.
  pokedex: Record<string, Pokemon>;
};

// Construit l'etat initial. La creation de l'interface readline et celle
// du registre vivaient jusqu'ici dans startREPL ; les sortir d'ici rend
// la boucle elle-meme ininteressante, donc facile a lire.
export function initState(): State {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: "Pokedex > ",
  });

  return {
    rl,
    commands: getCommands(),
    // 5 minutes : assez long pour que l'exploration soit fluide,
    // assez court pour ne pas servir indefiniment des donnees figees.
    pokeapi: new PokeAPI(300_000),
    // Au demarrage, aucune page n'a encore ete demandee : fetchLocations
    // utilisera son URL par defaut.
    nextLocationsURL: null,
    prevLocationsURL: null,
    pokedex: {},
  };
}
