// Run with: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const Physics = require('../physics.js');

const { METALS } = Physics;
const near = (actual, expected, tolerance) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not close to ${expected}`);

test('energy of a photon matches textbook values', () => {
  near(Physics.photonEnergy(400), 3.1, 0.001);
  near(Physics.photonEnergy(620), 2.0, 0.001);
});

test('every metal has its own limit', () => {
  near(Physics.limit(METALS.sodium.work), 543.8, 0.1);
  near(Physics.limit(METALS.zinc.work), 288.3, 0.1);
  near(Physics.limit(METALS.copper.work), 263.8, 0.1);
  near(Physics.limit(METALS.platinum.work), 195.3, 0.1);
});

test('light beyond the limit releases nothing, however bright it is', () => {
  assert.equal(Physics.current(650, METALS.sodium.work, 1, 6), 0);
  assert.equal(Physics.fastest(650, METALS.sodium.work), 0);
});

test('the current follows the brightness and not the wavelength', () => {
  const { work } = METALS.sodium;
  assert.equal(Physics.current(400, work, 0.5, 0), Physics.current(200, work, 0.5, 0));
  near(Physics.current(400, work, 1, 0), 2 * Physics.current(400, work, 0.5, 0), 1e-12);
});

test('the energy follows the wavelength and not the brightness', () => {
  near(Physics.fastest(400, METALS.sodium.work), 3.1 - 2.28, 0.001);
  assert.ok(Physics.fastest(300, METALS.sodium.work) > Physics.fastest(400, METALS.sodium.work));
});

test('the current stops exactly at the voltage that equals the energy of the fastest electrons', () => {
  const { work } = METALS.sodium;
  const stop = -Physics.fastest(400, work);
  assert.equal(Physics.current(400, work, 1, stop), 0);
  assert.ok(Physics.current(400, work, 1, stop + 0.01) > 0);
  assert.equal(Physics.current(400, work, 1, stop - 1), 0);
});

test('stopping voltages over frequency give a line with the slope h / e', () => {
  const frequency = (wavelength) => 299792458 / (wavelength * 1e-9);
  const [a, b] = [250, 500];
  const slope =
    (Physics.fastest(a, METALS.sodium.work) - Physics.fastest(b, METALS.sodium.work)) / (frequency(a) - frequency(b));
  near(slope * 1.602176634e-19, 6.62607e-34, 1e-39);
});

test('the flying electrons fit the calculated current', () => {
  const energy = 2;
  const steps = 20000;
  for (const voltage of [-0.4, -1, -1.6]) {
    let count = 0;
    for (let step = 0; step < steps; step++) {
      if (Physics.randomElectron(energy, (step + 0.5) / steps) > -voltage) count++;
    }
    near(count / steps, Physics.arriving(voltage, energy), 0.001);
  }
});

test('colours: blue at 460 nm, green at 520 nm, red at 700 nm, none in the ultraviolet', () => {
  const strongest = (wavelength) => Physics.lightColor(wavelength).indexOf(Math.max(...Physics.lightColor(wavelength)));
  assert.deepEqual([460, 520, 700].map(strongest), [2, 1, 0]);
  assert.equal(Physics.lightColor(300), null);
  for (let wavelength = 380; wavelength <= 750; wavelength++) {
    assert.ok(Physics.lightColor(wavelength).every((part) => part >= 0 && part <= 255));
  }
});
