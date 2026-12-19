# pokedex-ts

A command-line Pokedex built as a REPL on top of the [PokeAPI](https://pokeapi.co/).

Explore the Pokemon world area by area, catch what you find, and keep a record
of everything you have caught. Responses are cached in memory, so revisiting a
place you have already been costs nothing.

## Requirements

- Node.js 22.15.0 (an `.nvmrc` is included, so `nvm use` picks it up)

## Install and run

```bash
nvm use
npm install
npm run dev
```

`npm run dev` compiles the TypeScript and starts the REPL in one step. You can
also run the two halves separately with `npm run build` and `npm run start`.

## Commands

| Command | What it does |
|---|---|
| `help` | Lists every available command |
| `map` | Shows the next 20 location areas |
| `mapb` | Shows the previous 20 location areas |
| `explore <location_area>` | Lists the Pokemon found in that area |
| `catch <pokemon_name>` | Tries to catch a Pokemon |
| `inspect <pokemon_name>` | Shows height, weight, stats and types of a Pokemon you have caught |
| `pokedex` | Lists everything you have caught |
| `exit` | Closes the Pokedex |

Commands are case-insensitive, and extra whitespace is ignored.

### A sample session

```
Pokedex > explore pastoria-city-area
Exploring pastoria-city-area...
Found Pokemon:
 - tentacool
 - magikarp
 - gyarados
Pokedex > catch magikarp
Throwing a Pokeball at magikarp...
magikarp was caught!
You may now inspect it with the inspect command.
Pokedex > inspect magikarp
Name: magikarp
Height: 9
Weight: 100
Stats:
  -hp: 20
  -attack: 10
...
```

## How catching works

Each attempt draws a random number across the Pokemon's base experience and
succeeds when it falls below a fixed threshold. The higher the base experience,
the wider the range and the lower the odds — a common Pokemon is caught roughly
two times out of three, a legendary about one time in eight.

Caught Pokemon are stored in full, which is why `inspect` never needs to call
the API again.

## Caching

Every API response is cached under its own URL. Entries expire after five
minutes, and a background timer sweeps the expired ones away. Without that
sweep the cache would grow for as long as the session lasts, and it would keep
serving data that had gone stale.

The timer is stopped when you `exit`. A pending Node.js timer keeps the process
alive, so leaving it running would stop the program from ever shutting down on
its own.

## Tests

```bash
npm run test
```

The suite covers input parsing and the cache, including that entries survive
while fresh, disappear once expired, and that a stored `0` or `""` is still
told apart from a missing key.

## Project layout

```
src/
  main.ts            entry point
  repl.ts            input parsing and the read-eval-print loop
  state.ts           shared state and the CLICommand type
  command.ts         the command registry
  command_*.ts       one file per command
  pokeapi.ts         PokeAPI client and its response types
  pokecache.ts       in-memory cache with expiry
```

Commands all share one signature, `(state, ...args) => Promise<void>`, and are
looked up by name in the registry. Adding a command means writing one file and
adding one entry — `help` picks it up on its own.
