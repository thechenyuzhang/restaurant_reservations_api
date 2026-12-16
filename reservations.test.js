const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

test('reservations are isolated across restaurants and calendar boundaries', t => {
  const cwd = process.cwd();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'reservations-'));
  t.after(() => {
    process.chdir(cwd);
    fs.rmSync(dir, { recursive: true, force: true });
  });
  process.chdir(dir);
  const api = require('./reservations');
  api.addRestaurant('A', 'Diner');
  api.addRestaurant('B', 'Cafe');
  assert.deepEqual(api.addRestaurant('A', 'Duplicate'), []);
  api.addReservation('A', 'Jan 01 2025 02:00:00', 4);
  api.addReservation('A', 'Dec 31 2024 23:55:00', 2);
  api.addReservation('B', 'Jan 01 2025 00:15:00', 5);
  assert.equal(api.checkOffEarliestReservation('A').people, 2);
  assert.equal(api.getAllReservationsForRestaurant('B').length, 1);
  assert.equal(api.getSystemStatus().totalReservations, 2);
  assert.equal(api.checkOffEarliestReservation('C'), undefined);
  assert.deepEqual(api.getReservationsForHour('Dec 31 2024 23:30:00').map(r => r.restaurant), ['B']);
  fs.writeFileSync('reservations.json', '{broken');
  assert.throws(() => api.getAllReservations(), SyntaxError);
  assert.equal(fs.readFileSync('reservations.json', 'utf8'), '{broken');
});
