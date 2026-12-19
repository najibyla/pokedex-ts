import { createInterface } from "readline";

import { getCommands } from "./command.js";

// Boucle lire-evaluer-afficher. Le programme ne rend jamais la main de
// lui-meme : il attend une ligne, la traite, puis reaffiche l'invite.
//
// createInterface branche la lecture sur l'entree standard et l'ecriture
// sur la sortie standard. Le "prompt" n'est pas affiche automatiquement :
// c'est .prompt() qui l'ecrit, et il faut donc le rappeler apres CHAQUE
// ligne traitee, sinon l'utilisateur tape dans le vide.
export function startREPL(): void {
  // Construit une seule fois pour toute la session, puis passe a
  // chaque rappel : inutile de le reconstruire a chaque ligne saisie.
  const commandes = getCommands();

  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: "Pokedex > ",
  });

  rl.prompt();

  rl.on("line", (ligne) => {
    const mots = cleanInput(ligne);

    // Ligne vide : on ne dit rien et on redonne la main. Sans ce
    // retour anticipe, mots[0] vaudrait undefined et s'afficherait tel
    // quel.
    if (mots.length === 0) {
      rl.prompt();
      return;
    }

    // Le premier mot est la commande ; le reste servira d'arguments
    // dans les chapitres suivants.
    const nom = mots[0];
    const commande = commandes[nom];

    if (commande === undefined) {
      console.log("Unknown command");
      rl.prompt();
      return;
    }

    // Le rappel est fourni par le registre, donc potentiellement
    // faillible : une erreur levee ici ne doit pas faire tomber tout le
    // REPL. On la signale et on rend la main.
    try {
      commande.callback(commandes);
    } catch (err) {
      console.log(err);
    }

    rl.prompt();
  });
}

// Normalise la ligne saisie par l'utilisateur avant toute interpretation.
//
// Trois traitements, dans cet ordre :
//   - trim()        : retire les espaces de debut et de fin, qui sinon
//                     produiraient des mots vides aux extremites ;
//   - toLowerCase() : les commandes sont insensibles a la casse, donc
//                     "Catch PIKACHU" doit valoir "catch pikachu" ;
//   - split(/\s+/)  : decoupe sur une SUITE d'espaces plutot que sur un
//                     seul, ce qui evite les chaines vides quand
//                     l'utilisateur en tape plusieurs a la suite.
//
// Cas particulier : une chaine vide ou faite d'espaces donne [""] apres
// trim + split, et non []. Le filtre final ecarte ces chaines vides pour
// que l'appelant puisse se contenter de tester la longueur du tableau.
export function cleanInput(input: string): string[] {
  return input
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((mot) => mot.length > 0);
}
