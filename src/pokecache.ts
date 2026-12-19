// Une entree du cache : la valeur, et le moment ou elle a ete rangee.
// La date est un nombre de millisecondes (Date.now()) plutot qu'un objet
// Date : la comparaison se fait par une soustraction, sans conversion.
export type CacheEntry<T> = {
  createdAt: number;
  val: T;
};

// Cache en memoire a peremption. Garde les reponses deja obtenues pour
// ne pas redemander deux fois la meme chose au reseau, mais les oublie
// au bout d'un moment : sans cela, explorer longtemps ferait grossir le
// cache indefiniment, et les donnees finiraient par dater.
export class Cache {
  // unknown plutot que any : le contenu est reellement inconnu a ce
  // niveau, et unknown oblige l'appelant a dire ce qu'il attend au lieu
  // de laisser passer n'importe quoi en silence.
  #cache = new Map<string, CacheEntry<unknown>>();
  #interval: number;
  #reapIntervalId: NodeJS.Timeout | undefined = undefined;

  // Le meme intervalle sert deux roles : la periode entre deux passages
  // de nettoyage, et l'age maximal d'une entree. Une entree peut donc
  // survivre jusqu'au passage suivant sa peremption — au pire deux fois
  // l'intervalle.
  constructor(interval: number) {
    this.#interval = interval;
    this.#startReapLoop();
  }

  // Le generique T sert le confort d'appel, pas la surete : rien ne
  // verifie a l'execution que la valeur rangee sous une cle est bien du
  // type demande a la relecture. C'est a l'appelant d'etre coherent.
  add<T>(key: string, val: T): void {
    this.#cache.set(key, { createdAt: Date.now(), val });
  }

  get<T>(key: string): T | undefined {
    const entree = this.#cache.get(key);
    if (entree === undefined) {
      return undefined;
    }
    return entree.val as T;
  }

  // Supprime les entrees trop vieilles. Parcourir toute la Map a chaque
  // passage est acceptable ici : elle contient au plus quelques dizaines
  // d'entrees.
  #reap(): void {
    const limite = Date.now() - this.#interval;
    for (const [cle, entree] of this.#cache) {
      if (entree.createdAt < limite) {
        this.#cache.delete(cle);
      }
    }
  }

  #startReapLoop(): void {
    this.#reapIntervalId = setInterval(() => this.#reap(), this.#interval);
  }

  // Un intervalle actif empeche Node de s'arreter : tant qu'un minuteur
  // est en attente, la boucle d'evenements a quelque chose a faire et le
  // processus reste en vie. Sans cette methode, le programme ne rendrait
  // jamais la main de lui-meme, et un test laisserait tourner un
  // minuteur apres sa fin.
  stopReapLoop(): void {
    if (this.#reapIntervalId !== undefined) {
      clearInterval(this.#reapIntervalId);
      this.#reapIntervalId = undefined;
    }
  }
}
