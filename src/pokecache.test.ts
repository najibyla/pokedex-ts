import { describe, expect, test } from "vitest";

import { Cache } from "./pokecache.js";

// Intervalle long pour les tests qui ne s'interessent pas a la
// peremption : rien ne doit disparaitre pendant qu'ils tournent.
const LONG = 60_000;

describe("Cache, rangement et relecture", () => {
  // Chaque test arrete son minuteur dans un finally : un intervalle
  // encore actif empeche Node de rendre la main, et le ferait meme si
  // une assertion echouait avant.
  test("rend la valeur rangee sous une cle", () => {
    const cache = new Cache(LONG);
    try {
      cache.add("https://example.com/a", { nom: "premiere" });
      expect(cache.get<{ nom: string }>("https://example.com/a")).toEqual({
        nom: "premiere",
      });
    } finally {
      cache.stopReapLoop();
    }
  });

  // Cle absente : undefined, et non une erreur. C'est ce qui permet a
  // l'appelant de distinguer un echec de cache d'une valeur trouvee.
  test("rend undefined pour une cle absente", () => {
    const cache = new Cache(LONG);
    try {
      expect(cache.get("https://example.com/jamais-vue")).toBeUndefined();
    } finally {
      cache.stopReapLoop();
    }
  });

  test("remplace la valeur d'une cle existante", () => {
    const cache = new Cache(LONG);
    try {
      cache.add("cle", "ancienne");
      cache.add("cle", "nouvelle");
      expect(cache.get<string>("cle")).toBe("nouvelle");
    } finally {
      cache.stopReapLoop();
    }
  });

  // Deux cles dans le meme cache : chacune garde sa valeur. Ce test
  // attraperait une implementation qui ne retiendrait que la derniere.
  test("ne melange pas deux cles distinctes", () => {
    const cache = new Cache(LONG);
    try {
      cache.add("a", 1);
      cache.add("b", 2);
      expect(cache.get<number>("a")).toBe(1);
      expect(cache.get<number>("b")).toBe(2);
    } finally {
      cache.stopReapLoop();
    }
  });

  // Les valeurs falsy doivent survivre : get doit distinguer "range la
  // valeur 0" de "rien sous cette cle". Une implementation ecrite avec
  // `|| undefined` echouerait ici.
  test("distingue une valeur falsy d'une absence", () => {
    const cache = new Cache(LONG);
    try {
      cache.add("zero", 0);
      cache.add("vide", "");
      expect(cache.get<number>("zero")).toBe(0);
      expect(cache.get<string>("vide")).toBe("");
      expect(cache.get("absente")).toBeUndefined();
    } finally {
      cache.stopReapLoop();
    }
  });
});

describe("Cache, peremption", () => {
  // Une entree fraiche doit rester accessible : le nettoyage ne doit pas
  // etre trop zele.
  test("garde une entree fraiche", () => {
    const cache = new Cache(LONG);
    try {
      cache.add("fraiche", "valeur");
      expect(cache.get<string>("fraiche")).toBe("valeur");
    } finally {
      cache.stopReapLoop();
    }
  });

  // expect.poll reinterroge jusqu'a ce que la condition soit vraie,
  // plutot que de verifier une seule fois a un instant precis. Un simple
  // setTimeout suivi d'une assertion serait fragile : le nettoyage et le
  // test ne sont pas synchronises, et le minuteur de Node n'est pas
  // garanti a la milliseconde pres.
  test("oublie une entree perimee", async () => {
    const cache = new Cache(20);
    try {
      cache.add("perimee", "valeur");
      await expect
        .poll(() => cache.get<string>("perimee"), { timeout: 2000 })
        .toBeUndefined();
    } finally {
      cache.stopReapLoop();
    }
  });

  // stopReapLoop doit pouvoir etre appele deux fois sans dommage : un
  // appelant ne devrait pas avoir a savoir si le minuteur tourne encore.
  test("stopReapLoop est idempotent", () => {
    const cache = new Cache(LONG);
    cache.stopReapLoop();
    expect(() => cache.stopReapLoop()).not.toThrow();
  });
});
