/* The page: controls, texts, the energy bar, the current chart and the animated tube. The physics is in physics.js. */

const TEXTS = {
  en: {
    title: 'Photoelectric effect',
    idea: 'Light can knock electrons out of a metal. Whether it works is decided by the wavelength. The brightness only decides how many come out.',
    ultraviolet: 'ultraviolet',
    invisible: ', invisible',
    wavelength: 'Wavelength',
    metal: 'Metal',
    brightness: 'Brightness',
    voltage: 'Voltage',
    current: 'Current',
    pause: 'Pause',
    play: 'Play',
    metals: { sodium: 'sodium', zinc: 'zinc', copper: 'copper', platinum: 'platinum' },
    lights: ['Ultraviolet', 'Violet', 'Blue', 'Green', 'Yellow', 'Orange', 'Red'],
    limit: (metal, value) => `releases electrons from ${metal}, up to ${value}`,
    dark: 'The lamp is off.',
    nothing: (light, metal) => `${light} light releases no electrons from ${metal}, however bright it is.`,
    flying: (light, metal) => `${light} light releases electrons from ${metal}.`,
    slowed: 'The voltage slows the electrons down. Only the fast ones get across.',
    stopped: 'The voltage turns all electrons back. No current flows.',
    energyTitle: 'Energy of one photon',
    enough: (photon, metal, need, left) =>
      `The photon brings ${photon}. An electron needs ${need} to leave ${metal}. At most ${left} are left for its flight.`,
    short: (photon, metal, need, missing) =>
      `The photon brings ${photon}. An electron needs ${need} to leave ${metal}. It is ${missing} short.`,
    chart: (stop) => (stop ? `The current stops at ${stop}.` : 'No current flows at any voltage.'),
    stop: (value) => `stops at ${value}`,
    tryTitle: 'Try this',
    setUp: 'Set up',
    experiments: [
      ['Is bright light enough?', 'Shine red light on sodium and turn the brightness all the way up.'],
      ['Where is the limit?', 'Move the wavelength slowly to the left until the first electrons fly. Then choose another metal.'],
      ['How much energy do the electrons have?', 'Lower the voltage until the current stops. The number of volts is the energy of the fastest electrons in electronvolts.'],
    ],
  },
  de: {
    title: 'Fotoeffekt',
    idea: 'Licht kann Elektronen aus einem Metall schlagen. Ob das klappt, entscheidet die Wellenlänge. Die Helligkeit bestimmt nur, wie viele es sind.',
    ultraviolet: 'ultraviolett',
    invisible: ', unsichtbar',
    wavelength: 'Wellenlänge',
    metal: 'Metall',
    brightness: 'Helligkeit',
    voltage: 'Spannung',
    current: 'Strom',
    pause: 'Pause',
    play: 'Weiter',
    metals: { sodium: 'Natrium', zinc: 'Zink', copper: 'Kupfer', platinum: 'Platin' },
    lights: ['Ultraviolettes', 'Violettes', 'Blaues', 'Grünes', 'Gelbes', 'Oranges', 'Rotes'],
    limit: (metal, value) => `löst Elektronen aus ${metal}, bis ${value}`,
    dark: 'Die Lampe ist aus.',
    nothing: (light, metal) => `${light} Licht löst keine Elektronen aus ${metal}, egal wie hell es ist.`,
    flying: (light, metal) => `${light} Licht löst Elektronen aus ${metal}.`,
    slowed: 'Die Spannung bremst die Elektronen. Nur die schnellen kommen drüben an.',
    stopped: 'Die Spannung schickt alle Elektronen zurück. Es fließt kein Strom.',
    energyTitle: 'Energie eines Photons',
    enough: (photon, metal, need, left) =>
      `Das Photon bringt ${photon} mit. Um ${metal} zu verlassen, braucht ein Elektron ${need}. Für den Flug bleiben höchstens ${left}.`,
    short: (photon, metal, need, missing) =>
      `Das Photon bringt ${photon} mit. Um ${metal} zu verlassen, braucht ein Elektron ${need}. Es fehlen ${missing}.`,
    chart: (stop) => (stop ? `Der Strom hört bei ${stop} auf.` : 'Bei keiner Spannung fließt Strom.'),
    stop: (value) => `Ende bei ${value}`,
    tryTitle: 'Zum Ausprobieren',
    setUp: 'Einstellen',
    experiments: [
      ['Reicht helles Licht?', 'Beleuchte Natrium mit rotem Licht und drehe die Helligkeit ganz auf.'],
      ['Wo liegt die Grenze?', 'Schiebe die Wellenlänge langsam nach links, bis die ersten Elektronen fliegen. Nimm dann ein anderes Metall.'],
      ['Wie viel Energie haben die Elektronen?', 'Senke die Spannung, bis kein Strom mehr fließt. Die Zahl der Volt ist die Energie der schnellsten Elektronen in Elektronenvolt.'],
    ],
  },
};

const EXPERIMENTS = [
  { metal: 'sodium', wavelength: 650, brightness: 0.4, voltage: 0 },
  { metal: 'sodium', wavelength: 600, brightness: 0.6, voltage: 0 },
  { metal: 'sodium', wavelength: 350, brightness: 0.8, voltage: 0 },
];

const LIGHT_NAMES_UP_TO = [380, 430, 490, 570, 590, 625, Infinity]; // nm, in the order of TEXTS.*.lights
const [SHORTEST, LONGEST] = [150, 750]; // nm
const [LOWEST_VOLTAGE, HIGHEST_VOLTAGE] = [-6, 3]; // V
const ENERGY_SCALE = Physics.photonEnergy(SHORTEST); // eV, full width of the energy bar

const element = (id) => document.getElementById(id);
const state = { metal: 'sodium', wavelength: 420, brightness: 0.5, voltage: 0 };
let language = navigator.language.startsWith('de') ? 'de' : 'en';

const work = () => Physics.METALS[state.metal].work;
const fastest = () => Physics.fastest(state.wavelength, work());
const number = (value, digits) =>
  value.toLocaleString(language, { minimumFractionDigits: digits, maximumFractionDigits: digits }).replace('-', '−');
const css = (rgb) => `rgb(${rgb.join(' ')})`;
/** Ultraviolet light is shown in a pale violet, because the eye cannot see it. */
const lightParts = () => Physics.lightColor(state.wavelength) ?? [176, 160, 226];
const lightColor = () => css(lightParts());

/* Controls and texts */

function buildPage() {
  const steps = [];
  for (let wavelength = 380; wavelength <= LONGEST; wavelength += 10) {
    steps.push(`${css(Physics.lightColor(wavelength))} ${share(wavelength)}`);
  }
  document.documentElement.style.setProperty('--spectrum', `linear-gradient(90deg, #16131f, #2a2146 ${share(379)}, ${steps.join(', ')})`);

  for (const [name, metal] of Object.entries(Physics.METALS)) {
    const label = document.createElement('label');
    const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'metal', value: name });
    label.style.setProperty('--metal', metal.color);
    label.append(input, document.createElement('span'));
    input.addEventListener('change', () => startOver({ metal: name }));
    element('metals').append(label);
  }

  EXPERIMENTS.forEach((settings) => {
    const item = document.createElement('li');
    const button = Object.assign(document.createElement('button'), { type: 'button' });
    button.addEventListener('click', () => {
      startOver(settings);
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.querySelector('.head').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
    });
    item.append(document.createElement('h3'), document.createElement('p'), button);
    element('experiments').append(item);
  });

  for (let voltage = LOWEST_VOLTAGE; voltage <= HIGHEST_VOLTAGE; voltage += 1) {
    const tick = document.createElement('span');
    tick.style.setProperty('--at', voltageShare(voltage));
    tick.textContent = `${voltage}`.replace('-', '−') + (voltage === HIGHEST_VOLTAGE ? ' V' : '');
    element('voltage-scale').append(tick);
  }
}

/** Position on the wavelength scale. The middle of the handle does not reach the very edge. */
function share(wavelength) {
  const part = (wavelength - SHORTEST) / (LONGEST - SHORTEST);
  return `calc(${part} * (100% - var(--thumb)) + var(--thumb) / 2)`;
}

/** The same for the voltage scale, as a number from 0 to 1. */
const voltageShare = (voltage) => (voltage - LOWEST_VOLTAGE) / (HIGHEST_VOLTAGE - LOWEST_VOLTAGE);

function translate() {
  const text = TEXTS[language];
  document.documentElement.lang = language;
  document.title = text.title;
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = text[node.dataset.text];
  for (const button of document.querySelectorAll('[data-language]')) {
    button.setAttribute('aria-pressed', button.dataset.language === language);
  }
  for (const label of element('metals').children) {
    const name = text.metals[label.querySelector('input').value];
    label.querySelector('span').textContent = name[0].toUpperCase() + name.slice(1);
  }
  [...element('experiments').children].forEach((item, index) => {
    const [title, task] = text.experiments[index];
    item.querySelector('h3').textContent = title;
    item.querySelector('p').textContent = task;
    const button = item.querySelector('button');
    button.textContent = text.setUp;
    button.setAttribute('aria-label', `${text.setUp}: ${title}`);
  });
  element('pause').textContent = animation.running ? text.pause : text.play;
}

function situation() {
  const text = TEXTS[language];
  const light = text.lights[LIGHT_NAMES_UP_TO.findIndex((end) => state.wavelength < end)];
  const metal = text.metals[state.metal];
  if (state.brightness === 0) return text.dark;
  if (fastest() === 0) return text.nothing(light, metal);
  if (Physics.arriving(state.voltage, fastest()) < 0.0005) return text.stopped; // too few to measure
  if (state.voltage < 0) return text.slowed;
  return text.flying(light, metal);
}

function change(settings) {
  Object.assign(state, settings);
  show();
}

/** For a new metal or a new experiment: no electrons from before are left in the tube. */
function startOver(settings) {
  change(settings);
  settle();
}

function show() {
  const text = TEXTS[language];
  const metal = text.metals[state.metal];
  const photon = Physics.photonEnergy(state.wavelength);
  const left = fastest();
  const limit = Physics.limit(work());
  const values = {
    wavelength: `${number(state.wavelength, 0)} nm`,
    brightness: `${number(state.brightness * 100, 0)} %`,
    voltage: `${number(state.voltage, 2)} V`,
  };

  element('wavelength').value = state.wavelength;
  element('brightness').value = Math.round(state.brightness * 100);
  element('voltage').value = state.voltage;
  for (const [id, value] of Object.entries(values)) {
    element(`${id}-value`).textContent = value;
    element(id).setAttribute('aria-valuetext', value);
  }
  document.querySelector(`[name="metal"][value="${state.metal}"]`).checked = true;

  document.documentElement.style.setProperty('--light', lightColor());
  element('limit').style.setProperty('--limit', (limit - SHORTEST) / (LONGEST - SHORTEST));
  element('limit-text').textContent = text.limit(metal, `${number(limit, 0)} nm`);
  if (element('situation').textContent !== situation()) element('situation').textContent = situation();

  const energy = (value) => `${number(value, 2)} eV`;
  element('energy-used').style.width = `${(Math.min(photon, work()) / ENERGY_SCALE) * 100}%`;
  element('energy-left').style.width = `${(left / ENERGY_SCALE) * 100}%`;
  element('energy-need').style.left = `${(work() / ENERGY_SCALE) * 100}%`;
  element('energy-need').dataset.value = energy(work());
  element('energy-text').textContent =
    left > 0
      ? text.enough(energy(photon), metal, energy(work()), energy(left))
      : text.short(energy(photon), metal, energy(work()), energy(work() - photon));

  const flowing = Physics.current(state.wavelength, work(), state.brightness, state.voltage);
  element('current-value').textContent = `${number(flowing, 2)} µA`;
  drawChart(flowing);
  if (!animation.running) settle();
}

/* Current over voltage. The voltage slider below the chart is its horizontal axis. */

const chart = element('chart');

function chartArea() {
  const thumb = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--thumb'));
  return { left: thumb / 2, right: chart.clientWidth - thumb / 2, top: 30, bottom: chart.clientHeight - 6 };
}

function drawChart(flowing) {
  const area = chartArea();
  const x = (voltage) => area.left + voltageShare(voltage) * (area.right - area.left);
  const y = (current) => area.bottom - (current / Physics.FULL_CURRENT) * (area.bottom - area.top);
  const text = TEXTS[language];
  const stop = -fastest();
  const part = (name, attributes, content = '') => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    node.textContent = content;
    return node;
  };

  const curve = [];
  for (let step = 0; step <= 360; step++) {
    const voltage = LOWEST_VOLTAGE + (step / 360) * (HIGHEST_VOLTAGE - LOWEST_VOLTAGE);
    const current = Physics.current(state.wavelength, work(), state.brightness, voltage);
    curve.push(`${x(voltage).toFixed(1)},${y(current).toFixed(1)}`);
  }

  const parts = [
    part('line', { class: 'axis', x1: area.left, x2: area.right, y1: area.bottom, y2: area.bottom }),
    part('line', { class: 'axis', x1: x(0), x2: x(0), y1: area.top, y2: area.bottom }),
    part('text', { x: x(0), y: area.top - 10, 'text-anchor': 'middle' }, `${number(Physics.FULL_CURRENT, 0)} µA`),
    part('polyline', { class: 'curve', points: curve.join(' ') }),
  ];
  if (stop < 0 && state.brightness > 0) {
    const label = text.stop(`${number(stop, 2)} V`);
    const wide = label.length * 7.6; // rough width of the label
    parts.push(
      part('line', { class: 'stop', x1: x(stop), x2: x(stop), y1: area.bottom - 74, y2: area.bottom }),
      part('text', { x: Math.max(x(stop) - 6, wide), y: area.bottom - 80, 'text-anchor': 'end' }, label),
    );
  }
  parts.push(part('circle', { class: 'point', cx: x(state.voltage), cy: y(flowing), r: 8 }));
  chart.replaceChildren(...parts);
  element('chart-text').textContent = text.chart(stop < 0 && state.brightness > 0 ? `${number(stop, 2)} V` : '');
}

function pickVoltage(event) {
  const area = chartArea();
  const part = (event.clientX - chart.getBoundingClientRect().left - area.left) / (area.right - area.left);
  const voltage = LOWEST_VOLTAGE + Math.min(1, Math.max(0, part)) * (HIGHEST_VOLTAGE - LOWEST_VOLTAGE);
  change({ voltage: Math.round(voltage * 50) / 50 || 0 }); // no "minus zero"
}

/* The tube. Lengths are in pixels, times in seconds. */

const canvas = element('scene');
const pen = canvas.getContext('2d');
const animation = { running: false, request: 0, last: 0 };
const PHOTONS_PER_SECOND = 26; // at full brightness
const PHOTON_FLIGHT = 1.1;
const ELECTRON_FLIGHT = 2.2; // time that an electron with 1 eV needs to cross the tube without a voltage
const RELEASING = 0.6; // share of the photons that release an electron, far more than in reality
const MOST_ELECTRONS = 220;

let photons = [];
let electrons = [];
let waiting = 0; // part of the next photon that is already due
let place = {};
let random = Math.random;

function measure() {
  const { width, height } = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);

  const small = width < 640;
  const tube = { left: width * (small ? 0.05 : 0.13), right: width * (small ? 0.95 : 0.87), top: height * 0.24, bottom: height * 0.74 };
  const inset = small ? 14 : 26;
  const plate = small ? 10 : 14;
  place = {
    width, height, small, tube, plate,
    start: tube.left + inset + plate, // front of the metal, where the electrons leave
    end: tube.right - inset - 6, // front of the collecting plate
    top: tube.top + (tube.bottom - tube.top) * 0.14,
    bottom: tube.bottom - (tube.bottom - tube.top) * 0.14,
    lamp: { x: width * (small ? 0.72 : 0.62), y: height * 0.1 },
    wire: height * 0.88,
  };
}

function move(seconds) {
  const gap = place.end - place.start;
  const energy = fastest();

  waiting += PHOTONS_PER_SECOND * state.brightness * seconds;
  for (; waiting >= 1; waiting--) {
    photons.push({ way: 0, y: place.top + 8 + random() * (place.bottom - place.top - 16) });
  }
  photons = photons.filter((photon) => {
    photon.way += seconds / PHOTON_FLIGHT;
    if (photon.way < 1) return true;
    if (energy > 0 && random() < RELEASING && electrons.length < MOST_ELECTRONS) {
      const own = Physics.randomElectron(energy, random());
      electrons.push({ x: place.start, y: photon.y, speed: (gap / ELECTRON_FLIGHT) * Math.sqrt(own) });
    }
    return false;
  });

  // Follows from: speed grows with the square root of the energy, and the voltage adds its energy evenly along the way.
  const push = (gap * state.voltage) / (2 * ELECTRON_FLIGHT ** 2);
  electrons = electrons.filter((electron) => {
    electron.x += electron.speed * seconds + (push * seconds ** 2) / 2;
    electron.speed += push * seconds;
    return electron.x >= place.start && electron.x < place.end;
  });
}

function draw() {
  const { width, height, small, tube, plate, start, end, top, bottom, lamp, wire } = place;
  const color = lightColor();
  const visible = Physics.lightColor(state.wavelength) !== null;
  pen.clearRect(0, 0, width, height);
  pen.lineCap = pen.lineJoin = 'round';

  // Wires, battery and meter
  const battery = width * (small ? 0.24 : 0.3);
  const meter = width * (small ? 0.58 : 0.7);
  pen.strokeStyle = '#8d939c';
  pen.lineWidth = 2;
  pen.beginPath();
  pen.moveTo(start - plate / 2, bottom);
  pen.lineTo(start - plate / 2, wire);
  pen.lineTo(battery - 5, wire);
  pen.moveTo(battery + 5, wire);
  pen.lineTo(meter - 15, wire);
  pen.moveTo(meter + 15, wire);
  pen.lineTo(end + 3, wire);
  pen.lineTo(end + 3, bottom);
  pen.stroke();
  pen.strokeStyle = '#fff';
  pen.beginPath();
  const long = state.voltage < 0 ? -5 : 5; // the longer line is the positive pole
  pen.moveTo(battery + long, wire - 13);
  pen.lineTo(battery + long, wire + 13);
  pen.moveTo(battery - long, wire - 7);
  pen.lineTo(battery - long, wire + 7);
  pen.moveTo(meter + 15, wire);
  pen.arc(meter, wire, 15, 0, 2 * Math.PI);
  pen.stroke();
  pen.fillStyle = '#fff';
  pen.textBaseline = 'middle';
  pen.textAlign = 'center';
  pen.font = '600 15px system-ui, sans-serif';
  pen.fillText('A', meter, wire + 1);
  pen.textAlign = 'left';
  pen.fillText(element('voltage-value').textContent, battery + 16, wire - 14);
  pen.fillText(element('current-value').textContent, meter + 22, wire - 14);

  // Glass tube
  pen.strokeStyle = '#5d636d';
  pen.lineWidth = 2;
  pen.beginPath();
  pen.roundRect(tube.left, tube.top, tube.right - tube.left, tube.bottom - tube.top, (tube.bottom - tube.top) * 0.28);
  pen.stroke();

  // Beam from the lamp to the metal
  const middle = (top + bottom) / 2;
  const angle = Math.atan2(middle - lamp.y, start - lamp.x);
  const side = { x: -Math.sin(angle) * 11, y: Math.cos(angle) * 11 };
  if (state.brightness > 0) {
    pen.save();
    pen.beginPath();
    pen.moveTo(lamp.x - side.x, lamp.y - side.y);
    pen.lineTo(lamp.x + side.x, lamp.y + side.y);
    pen.lineTo(start, top);
    pen.lineTo(start, bottom);
    pen.closePath();
    pen.fillStyle = color;
    pen.globalAlpha = (visible ? 0.14 : 0.07) + (visible ? 0.3 : 0.12) * state.brightness;
    pen.fill();
    if (!visible) {
      pen.clip();
      pen.strokeStyle = color;
      pen.globalAlpha = 0.18 + 0.2 * state.brightness;
      pen.lineWidth = 1;
      pen.beginPath();
      for (let x = -height; x < width; x += 11) {
        pen.moveTo(x, height);
        pen.lineTo(x + height, 0);
      }
      pen.stroke();
    }
    pen.restore();
  }

  // Metal, collecting plate and their charge
  pen.fillStyle = Physics.METALS[state.metal].color;
  pen.fillRect(start - plate, top, plate, bottom - top);
  pen.fillStyle = '#8d939c';
  pen.fillRect(end, top, 6, bottom - top);
  if (Math.abs(state.voltage) >= 0.02) {
    pen.fillStyle = '#fff';
    pen.textAlign = 'center';
    pen.font = '600 20px system-ui, sans-serif';
    pen.fillText(state.voltage > 0 ? '−' : '+', start - plate / 2, top - 11);
    pen.fillText(state.voltage > 0 ? '+' : '−', end + 3, top - 11);
  }

  // Photons as short waves. The shorter the wavelength, the tighter the wave.
  const length = small ? 22 : 30;
  const wave = 4 + ((state.wavelength - SHORTEST) / (LONGEST - SHORTEST)) * 8;
  pen.strokeStyle = css(lightParts().map((part) => Math.round(part + (255 - part) * 0.45)));
  pen.lineWidth = 2;
  for (const photon of photons) {
    const direction = Math.atan2(photon.y - lamp.y, start - lamp.x);
    pen.save();
    pen.translate(lamp.x + (start - lamp.x) * photon.way, lamp.y + (photon.y - lamp.y) * photon.way);
    pen.rotate(direction);
    pen.beginPath();
    for (let x = -length; x <= 0; x += 1) {
      pen.lineTo(x, Math.sin((x / wave) * 2 * Math.PI) * 5 * Math.sin((-x / length) * Math.PI));
    }
    pen.stroke();
    pen.restore();
  }

  // Lamp
  pen.save();
  pen.translate(lamp.x, lamp.y);
  pen.rotate(angle);
  pen.fillStyle = '#3a3f47';
  pen.strokeStyle = '#8d939c';
  pen.lineWidth = 2;
  pen.beginPath();
  pen.roundRect(-34, -14, 34, 28, 5);
  pen.fill();
  pen.stroke();
  pen.fillStyle = state.brightness > 0 ? color : '#17191d';
  pen.fillRect(-3, -11, 5, 22);
  pen.restore();

  // Electrons
  const radius = small ? 5 : 6;
  for (const { x, y } of electrons) {
    pen.fillStyle = '#fff';
    pen.beginPath();
    pen.arc(x, y, radius, 0, 2 * Math.PI);
    pen.fill();
    pen.fillStyle = '#000';
    pen.fillRect(x - radius * 0.5, y - 0.75, radius, 1.5);
  }
}

function frame(now) {
  move(Math.min((now - animation.last) / 1000, 0.05));
  animation.last = now;
  draw();
  animation.request = requestAnimationFrame(frame);
}

/** Fills the tube as if the light had been on for a while. The same settings always give the same picture. */
function settle() {
  let seed = 1;
  random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  photons = [];
  electrons = [];
  waiting = 0;
  for (let step = 0; step < 300; step++) move(1 / 60);
  random = Math.random;
  draw();
}

function play(running) {
  cancelAnimationFrame(animation.request); // there is never more than one loop
  animation.running = running;
  animation.last = performance.now();
  if (running) animation.request = requestAnimationFrame(frame);
  element('pause').textContent = TEXTS[language][running ? 'pause' : 'play'];
}

/* Start */

buildPage();
translate();
measure();
show();
settle();
play(!matchMedia('(prefers-reduced-motion: reduce)').matches);

element('wavelength').addEventListener('input', (event) => change({ wavelength: Number(event.target.value) }));
element('brightness').addEventListener('input', (event) => change({ brightness: Number(event.target.value) / 100 }));
element('voltage').addEventListener('input', (event) => change({ voltage: Number(event.target.value) }));
element('pause').addEventListener('click', () => play(!animation.running));
chart.addEventListener('pointerdown', (event) => {
  chart.setPointerCapture(event.pointerId);
  pickVoltage(event);
});
chart.addEventListener('pointermove', (event) => chart.hasPointerCapture(event.pointerId) && pickVoltage(event));
for (const button of document.querySelectorAll('[data-language]')) {
  button.addEventListener('click', () => {
    language = button.dataset.language;
    translate();
    show();
    if (!animation.running) draw();
  });
}
new ResizeObserver(() => {
  measure();
  show();
  settle();
}).observe(document.querySelector('.scene'));
