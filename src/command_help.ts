import type { CLICommand } from "./command.js";

// Affiche la liste des commandes disponibles.
//
// Le texte est engendre a partir du registre, et non ecrit en dur :
// ajouter une commande la fait apparaitre ici automatiquement. Une liste
// recopiee a la main finirait par mentir, c'est inevitable.
export function commandHelp(commands: Record<string, CLICommand>): void {
  console.log("Welcome to the Pokedex!");
  console.log("Usage:");
  console.log("");
  for (const commande of Object.values(commands)) {
    console.log(`${commande.name}: ${commande.description}`);
  }
}
