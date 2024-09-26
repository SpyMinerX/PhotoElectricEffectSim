# Photoelectric effect

Light can knock electrons out of a metal. This page shows when that works and how much energy the electrons have. You
choose the metal, the colour and brightness of the light and a voltage, and watch what happens in the tube.

I made the first version in 2024 to use it at school. The page is in English and German.
([Deutsche Fassung weiter unten](#auf-deutsch))

![The simulation: a violet beam of light hits a sodium plate in a glass tube. White electrons fly from it to the plate on the other side. Below the tube, a spectrum shows which wavelengths release electrons.](images/simulation.png)

## Try it

Download this repository (Code, then Download ZIP), unpack it and open `index.html` in a browser. It needs nothing else,
not even an internet connection.

If other devices in the same network should open it too, for example in a classroom, install
[Node.js](https://nodejs.org) and start the small server that comes with it:

```sh
npm install
npm start
```

It prints two addresses, one for your own computer and one for the other devices.

## What to look for

- Shine red light on sodium and turn the brightness all the way up. Nothing happens, because no single photon of red
  light carries enough energy.
- Move the wavelength slowly to the left until the first electrons fly. The limit is different for every metal: 544 nm
  for sodium, 288 nm for zinc, 264 nm for copper and 195 nm for platinum.
- Lower the voltage until the current stops. The number of volts is the energy of the fastest electrons in
  electronvolts.

## How it works

A photon with the wavelength $\lambda$ carries the energy $hc/\lambda$. An electron needs at least the work function $W$
to leave the metal. What is left over is its energy of motion, at most

$$E_{\text{max}} = \frac{hc}{\lambda} - W$$

If the photon brings less than $W$, no electrons come out. Brighter light means more photons and therefore more
electrons, but not faster ones.

A negative voltage $U$ slows the electrons down. Only those with more energy than $e|U|$ reach the other plate. When
$e|U|$ is as large as $E_{\text{max}}$, the current stops.

Most electrons are slower than the fastest ones. The program assumes that the share

$$\left(1 - \frac{e|U|}{E_{\text{max}}}\right)^2$$

still arrives. The chart uses this formula, and the electrons in the tube get their energies from the same assumption.

The work functions come from [HyperPhysics](https://hyperphysics.gsu.edu/hbase/Tables/photoelec.html).

### What it leaves out

- Real light needs far more photons for each electron. The tube shows 6 electrons for every 10 photons, so that there is
  something to see.
- The electrons fly in slow motion and straight across. Real ones leave the metal in all directions, so a real current
  still grows a little above 0 V.
- In a real tube the other plate is made of a different metal. This shifts the voltage at which the current stops.
- The size of the current is made up: 1 µA at full brightness when all electrons arrive. The same brightness always
  means the same number of photons, whatever the wavelength.

### Files

- `physics.js`: the formulas
- `scripts.js`: controls, texts, chart and animation
- `tests/`: checks of the formulas, run them with `npm test`

## Licence

[MIT](LICENSE). You may use, change and share everything here if you keep the licence text.

## Auf Deutsch

Licht kann Elektronen aus einem Metall schlagen. Diese Seite zeigt, wann das klappt und wie viel Energie die Elektronen
haben. Du wählst das Metall, die Farbe und Helligkeit des Lichts und eine Spannung und siehst, was in der Röhre passiert.
Die erste Fassung habe ich 2024 für die Schule gemacht.

So startest du sie: das Repository herunterladen (Code, dann Download ZIP), entpacken und `index.html` im Browser öffnen.
Internet brauchst du dafür nicht. Sollen andere Geräte im selben Netz die Seite auch öffnen, zum Beispiel im
Klassenzimmer, installierst du [Node.js](https://nodejs.org) und führst `npm install` und `npm start` aus. Das Programm
nennt dann zwei Adressen, eine für deinen Computer und eine für die anderen Geräte.

Die Seite rechnet mit der Gleichung von oben: Energie des Photons minus Ablösearbeit gleich Energie der schnellsten
Elektronen. Vereinfacht ist sie trotzdem. In Wirklichkeit braucht es viel mehr Photonen für jedes Elektron, die
Elektronen fliegen in alle Richtungen, und das Metall der zweiten Platte verschiebt die Spannung, bei der der Strom
aufhört. Die Größe des Stroms ist ausgedacht.

Du darfst alles unter der [MIT-Lizenz](LICENSE) nutzen, ändern und weitergeben.
