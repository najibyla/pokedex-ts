import { Cache } from "./pokecache.js";

// Acces a la PokeAPI. Tout passe par cette classe : le reste du
// programme n'a jamais a connaitre une URL ni la forme brute du JSON,
// ni le fait qu'un cache existe.

export class PokeAPI {
  private static readonly baseURL = "https://pokeapi.co/api/v2";

  // Un seul cache pour toutes les requetes de cette instance. L'URL
  // complete sert de cle : deux appels differents ne peuvent pas se
  // marcher dessus, et les URL de pagination rendues par l'API font des
  // cles naturelles.
  #cache: Cache;

  constructor(cacheInterval: number) {
    this.#cache = new Cache(cacheInterval);
  }

  // Arrete le minuteur de nettoyage. Sans cet appel, l'intervalle
  // maintient le processus Node en vie indefiniment.
  closeCache(): void {
    this.#cache.stopReapLoop();
  }

  // Recupere une page de zones. pageURL permet de reprendre une URL
  // toute faite — celles que l'API renvoie dans next et previous —
  // plutot que de recalculer soi-meme offset et limit. L'API decide de
  // sa propre pagination, c'est a elle de la decrire.
  async fetchLocations(pageURL?: string): Promise<ShallowLocations> {
    const url = pageURL ?? `${PokeAPI.baseURL}/location-area?offset=0&limit=20`;

    // Succes de cache : on rend la valeur telle quelle, sans toucher au
    // reseau. Le test porte sur undefined et non sur la verite de la
    // valeur, pour qu'une reponse legitimement vide reste un succes.
    const enCache = this.#cache.get<ShallowLocations>(url);
    if (enCache !== undefined) {
      return enCache;
    }

    const reponse = await fetch(url);

    // fetch ne leve PAS d'erreur sur un code 404 ou 500 : il ne rejette
    // que sur un echec reseau. Sans ce controle, on tenterait d'analyser
    // une page d'erreur comme si c'etait le resultat attendu.
    if (!reponse.ok) {
      throw new Error(`${reponse.status} ${reponse.statusText} sur ${url}`);
    }

    const donnees = (await reponse.json()) as ShallowLocations;

    // Mise en cache APRES que la requete et l'analyse ont reussi : une
    // reponse d'erreur ou un JSON malforme ne doit pas etre memorise,
    // sinon l'echec se rejouerait a chaque appel jusqu'a la peremption.
    this.#cache.add(url, donnees);

    return donnees;
  }

  // Recupere la fiche complete d'un Pokemon par son nom.
  async fetchPokemon(pokemonName: string): Promise<Pokemon> {
    const url = `${PokeAPI.baseURL}/pokemon/${pokemonName}`;

    const enCache = this.#cache.get<Pokemon>(url);
    if (enCache !== undefined) {
      return enCache;
    }

    const reponse = await fetch(url);

    if (!reponse.ok) {
      throw new Error(`${reponse.status} ${reponse.statusText} sur ${url}`);
    }

    const donnees = (await reponse.json()) as Pokemon;
    this.#cache.add(url, donnees);

    return donnees;
  }

  // Recupere une zone precise, avec la liste des Pokemon qu'on y
  // rencontre.
  async fetchLocation(locationName: string): Promise<Location> {
    const url = `${PokeAPI.baseURL}/location-area/${locationName}`;

    const enCache = this.#cache.get<Location>(url);
    if (enCache !== undefined) {
      return enCache;
    }

    const reponse = await fetch(url);

    if (!reponse.ok) {
      throw new Error(`${reponse.status} ${reponse.statusText} sur ${url}`);
    }

    const donnees = (await reponse.json()) as Location;
    this.#cache.add(url, donnees);

    return donnees;
  }
}

// Une page de resultats. next et previous sont nuls aux extremites :
// c'est ainsi que le programme sait qu'il n'y a pas de page precedente.
export type ShallowLocations = {
  count: number;
  next: string | null;
  previous: string | null;
  results: {
    name: string;
    url: string;
  }[];
};

// Une zone. Seuls les champs reellement utilises sont declares ; l'API
// en renvoie bien d'autres, inutile de les decrire tant qu'on ne s'en
// sert pas.
export type Location = {
  id: number;
  name: string;
  pokemon_encounters: {
    pokemon: {
      name: string;
      url: string;
    };
  }[];
};

// Un Pokemon. Comme pour Location, seuls les champs utilises sont
// declares : l'API en renvoie bien davantage.
export type Pokemon = {
  id: number;
  name: string;
  base_experience: number;
  height: number;
  weight: number;
  stats: {
    base_stat: number;
    stat: {
      name: string;
    };
  }[];
  types: {
    type: {
      name: string;
    };
  }[];
};
