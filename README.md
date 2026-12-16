# Restaurant reservations • A file-backed CLI

A small Node CLI stores restaurants, bookings and service status as JSON. Its key invariant is that checking off one reservation must leave every other restaurant’s bookings intact.

## How it works

[app.js](app.js) parses flags and prints the schedule. [reservations.js](reservations.js) owns persistence, time windows and check-off order. Use Node 18 or newer. The three JSON stores are relative to the working directory.

Try `node app.js --addRest Cafe "Corner cafe"`, then `node app.js --addResv Cafe "Jan 01 2030 18:00:00" 2` and `node app.js --allResv Cafe`. The data stays local. Use a separate directory for experiments.

## Local setup

```sh
npm ci && npm test
```

## Results and limits

The [regression test](reservations.test.js) passed in a temporary directory. It covers cross-restaurant isolation, earliest check-off, a year boundary, unknown restaurants and malformed JSON. Files with invalid JSON are preserved for recovery.
