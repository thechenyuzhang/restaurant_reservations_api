# Restaurant reservations · A file-backed Node.js CLI

Two restaurants share one set of JSON files. When a host checks in the earliest party at one restaurant, every booking at the other restaurant must survive. The command-line interface makes this small but consequential data-integrity problem easy to reproduce.

## A New Year's Eve regression case

The [automated test](reservations.test.js) inserts the later booking at restaurant A first. This catches an implementation that simply removes the first matching row.

| Restaurant | Local time | Party | After checking off A |
|---|---|---:|---|
| A | Jan 1, 02:00 | 4 | Remains |
| A | Dec 31, 23:55 | 2 | Removed |
| B | Jan 1, 00:15 | 5 | Remains |

Two reservations should remain. A separate query for the hour starting at 23:30 must still find B across the year boundary. Together these cases exercise ordering, isolation and time arithmetic.

## Reproduce locally

Use Node 18 or newer and install the dependencies from the repository root.

```sh
npm ci
npm test
```

The test runs in a temporary directory. To explore the CLI without modifying existing records, keep the program path and switch to a new working directory.

```sh
cli="$PWD/app.js"
cd "$(mktemp -d)" || exit 1
node "$cli" --addRest Cafe "Corner cafe"
node "$cli" --addResv Cafe "Jan 01 2030 18:00:00" 2
node "$cli" --allResv Cafe
node "$cli" --checkOff Cafe
node "$cli" --allRest
```

## How storage behaves

[app.js](app.js) parses arguments and formats the schedule. [reservations.js](reservations.js) owns the data files, time windows and order of removal. The three stores are relative to the current working directory. A malformed JSON file raises an error and remains available for recovery.

The regression suite passed for the cross-restaurant example, unknown restaurants, duplicate creation and malformed JSON. It exercises a single process. Supporting simultaneous hosts would require a separate test of concurrent reads and writes and a strategy for coordinating them.

[Chenyu Zhang](https://www.chenyuzhang.com/) · [More projects](https://www.chenyuzhang.com/#home)
