import { describe, expect, test } from "vitest";

import { cleanInput } from "./repl.js";

// describe.each engendre un cas de test par entree du tableau : la
// logique de verification n'est ecrite qu'une fois, et ajouter un cas ne
// coute qu'une ligne.
describe.each([
  // Le cas de l'enonce : espaces en trop partout.
  {
    input: "  hello  world  ",
    expected: ["hello", "world"],
  },
  // Casse melangee : les commandes doivent rester insensibles a la casse.
  {
    input: "Charmander Bulbasaur PIKACHU",
    expected: ["charmander", "bulbasaur", "pikachu"],
  },
  // Un seul mot, sans espace superflu : le chemin le plus simple.
  {
    input: "help",
    expected: ["help"],
  },
  // Tabulations et sauts de ligne sont des espaces au sens de \s, pas
  // seulement l'espace ordinaire.
  {
    input: "\tcatch\n  pikachu \t",
    expected: ["catch", "pikachu"],
  },
  // Chaine vide : doit rendre un tableau vide, et non [""]. C'est ce cas
  // qui justifie le filtre dans cleanInput.
  {
    input: "",
    expected: [],
  },
  // Que des espaces : meme exigence que la chaine vide.
  {
    input: "   ",
    expected: [],
  },
])("cleanInput($input)", ({ input, expected }) => {
  test(`Expected: ${expected}`, () => {
    const actual = cleanInput(input);
    expect(actual).toEqual(expected);
  });
});
