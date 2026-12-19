import type { CLICommand } from "./state.js";

import { commandExit } from "./command_exit.js";
import { commandHelp } from "./command_help.js";
import { commandMapBack, commandMapForward } from "./command_map.js";

// Le registre est construit par une fonction plutot que pose dans une
// constante : chaque appel rend un objet neuf, que l'appelant ne peut
// pas modifier par inadvertance pour tout le programme.
//
// La cle de l'objet est le mot que l'utilisateur tape. Chercher une
// commande revient donc a un acces direct, sans parcourir de liste.
export function getCommands(): Record<string, CLICommand> {
  return {
    help: {
      name: "help",
      description: "Displays a help message",
      callback: commandHelp,
    },
    map: {
      name: "map",
      description: "Displays the next 20 location areas",
      callback: commandMapForward,
    },
    mapb: {
      name: "mapb",
      description: "Displays the previous 20 location areas",
      callback: commandMapBack,
    },
    exit: {
      name: "exit",
      description: "Exit the Pokedex",
      callback: commandExit,
    },
  };
}
