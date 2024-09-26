/* The physics of the photoelectric effect.
   Wavelengths are in nanometres, energies in electronvolts, voltages in volts, currents in microamperes. */

const Physics = (() => {
  const HC = 1239.842; // Planck's constant times the speed of light, in eV nm

  // Work functions as listed by HyperPhysics (from the Handbook of Chemistry and Physics)
  const METALS = {
    sodium: { work: 2.28, color: '#c3c7cf' },
    zinc: { work: 4.3, color: '#9fb0be' },
    copper: { work: 4.7, color: '#c9713f' },
    platinum: { work: 6.35, color: '#dcdad4' },
  };

  const FULL_CURRENT = 1; // current at full brightness when every released electron arrives

  /** Energy of one photon. */
  const photonEnergy = (wavelength) => HC / wavelength;

  /** Longest wavelength that still releases electrons from a metal. */
  const limit = (work) => HC / work;

  /** Energy of the fastest electrons, 0 if none are released. */
  const fastest = (wavelength, work) => Math.max(0, photonEnergy(wavelength) - work);

  /** Share of the released electrons that reaches the other plate.
      A negative voltage turns back every electron with less energy than the voltage takes away. */
  function arriving(voltage, energy) {
    if (energy <= 0) return 0;
    if (voltage >= 0) return 1;
    return Math.max(0, 1 + voltage / energy) ** 2;
  }

  /** The current depends on the number of photons (brightness from 0 to 1), not on their energy. */
  const current = (wavelength, work, brightness, voltage) =>
    FULL_CURRENT * brightness * arriving(voltage, fastest(wavelength, work));

  /** Energy of one released electron. Most are slower than the fastest ones, because they start deeper in the metal. */
  const randomElectron = (energy, random = Math.random()) => energy * (1 - Math.sqrt(random));

  /** Approximate colour of visible light as [red, green, blue], null for invisible light. */
  function lightColor(wavelength) {
    if (wavelength < 380 || wavelength > 750) return null;
    const between = (from, to) => (wavelength - from) / (to - from);
    let rgb;
    if (wavelength < 440) rgb = [1 - between(380, 440), 0, 1];
    else if (wavelength < 490) rgb = [0, between(440, 490), 1];
    else if (wavelength < 510) rgb = [0, 1, 1 - between(490, 510)];
    else if (wavelength < 580) rgb = [between(510, 580), 1, 0];
    else if (wavelength < 645) rgb = [1, 1 - between(580, 645), 0];
    else rgb = [1, 0, 0];
    // The eye is weak at both ends of the spectrum, so the colours fade there.
    const fade = Math.min(1, 0.45 + 0.55 * between(380, 420), 0.45 + 0.55 * (1 - between(680, 750)));
    return rgb.map((part) => Math.round(255 * (part * fade) ** 0.8));
  }

  return { METALS, FULL_CURRENT, photonEnergy, limit, fastest, arriving, current, randomElectron, lightColor };
})();

if (typeof module !== 'undefined') module.exports = Physics;
