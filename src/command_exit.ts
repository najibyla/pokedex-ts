import type { CLICommand } from "./command.js";

// Quitte le programme immediatement. Le code de sortie 0 signale une fin
// normale : c'est l'utilisateur qui a demande l'arret, pas une erreur.
//
// process.exit() ne rend jamais la main, les lignes qui suivraient ne
// seraient donc jamais executees. L'argument est accepte pour respecter
// la signature commune a toutes les commandes, mais inutilise ici.
export function commandExit(_commands: Record<string, CLICommand>): void {
  console.log("Closing the Pokedex... Goodbye!");
  process.exit(0);
}
