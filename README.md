# Restaurant reservations · Who gets checked in first?

When a host checks off the next party, the oldest entry in a file might be a later booking or belong to another restaurant. I used a small Node.js CLI to explore how to make that operation predictable with shared JSON files.

## One check-in on New Year's Eve

[The regression test](reservations.test.js) deliberately inserts A's later booking first.

| Restaurant | Local time | Party | After checking off A |
|---|---|---:|---|
| A | Jan 1, 02:00 | 4 | Remains |
| A | Dec 31, 23:55 | 2 | Removed |
| B | Jan 1, 00:15 | 5 | Remains |

[The reservation logic](reservations.js#L140-L165) finds the earliest timestamp among rows for A, then removes one row from the full list. Two bookings survive. Starting at 23:30, a one-hour query crosses midnight and finds only B. The comparison includes both ends of the hour, so adjacent windows can count a booking on their shared boundary twice.

The local suite passed this case, duplicate restaurant creation, check-off for an unknown restaurant and malformed JSON handling. Keeping the files readable makes a failed operation easy to inspect. Separate file writes leave concurrent hosts and interrupted updates outside the single-process guarantee.

<details>
<summary>Reproduce the case and try the CLI in a temporary directory</summary>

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

[app.js](app.js) parses arguments and formats the schedule. The restaurant, reservation and status files are relative to the working directory. A malformed reservation file raises an error and remains intact for recovery.

</details>

[Chenyu Zhang](https://www.chenyuzhang.com/) · [More projects](https://www.chenyuzhang.com/#home)
