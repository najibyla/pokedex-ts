import { commandExit } from "./command_exit.js";
import { commandHelp } from "./command_help.js";

// Une commande du REPL : son nom, ce qu'elle fait, et la fonction a
// appeler. Le rappel recoit le registre complet parce que certaines
// commandes ont besoin de le parcourir — "help" liste les autres. Celles
// qui n'en ont que faire, comme "exit", ignorent simplement l'argument.
export type CLICommand = {
  name: string;
  description: string;
  callback: (commands: Record<string, CLICommand>) => void;
};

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
    exit: {
      name: "exit",
      description: "Exit the Pokedex",
      callback: commandExit,
    },
  };
}
