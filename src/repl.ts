import type { State } from "./state.js";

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

// Boucle lire-evaluer-afficher. Le programme ne rend jamais la main de
// lui-meme : il attend une ligne, la traite, puis reaffiche l'invite.
//
// La boucle ne cree plus rien : l'interface readline et le registre lui
// arrivent par l'etat. Elle ne fait plus que lire, chercher, appeler.
export function startREPL(state: State): void {
  // Le "prompt" n'est pas affiche automatiquement : c'est .prompt() qui
  // l'ecrit, et il faut donc le rappeler apres CHAQUE ligne traitee,
  // sinon l'utilisateur tape dans le vide.
  state.rl.prompt();

  // Le rappel est asynchrone : les commandes reseau doivent etre
  // attendues, sinon l'invite se reafficherait avant les resultats et la
  // sortie serait melangee.
  state.rl.on("line", async (ligne) => {
    const mots = cleanInput(ligne);

    // Ligne vide : on ne dit rien et on redonne la main. Sans ce
    // retour anticipe, mots[0] vaudrait undefined.
    if (mots.length === 0) {
      state.rl.prompt();
      return;
    }

    // Le premier mot est la commande, les suivants ses arguments.
    const nom = mots[0];
    const args = mots.slice(1);
    const commande = state.commands[nom];

    if (commande === undefined) {
      console.log("Unknown command");
      state.rl.prompt();
      return;
    }

    // Le rappel vient du registre et interroge le reseau : une panne de
    // connexion ou une reponse d'erreur ne doit pas faire tomber tout le
    // REPL. Sans le await dans le try, la promesse rejetee echapperait a
    // ce bloc et remonterait en erreur non capturee.
    try {
      await commande.callback(state, ...args);
    } catch (err) {
      console.log(err);
    }

    state.rl.prompt();
  });
}
