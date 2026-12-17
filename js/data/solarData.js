/**
 * Datos bilingües (ES / EN) del Sistema Solar.
 * Orbitales y físicos: NASA Planetary Fact Sheets (valores redondeados).
 * Conteo de lunas: anuncios del Minor Planet Center a abril de 2026.
 */

export const LANGS = ['es', 'en'];
export const SUN_R = 10;
export const PROP_EARTH = 0.62;
export const LEVEL_DY = 13;

/* ------------------------------------------------------------------
   Sol y planetas (a = semieje visual en unidades de escena; au = real)
   ------------------------------------------------------------------ */
export const SUN_DATA = {
  key: 'sun', color: '#ffb347', diameterKm: 1392700,
  name: { es: 'Sol', en: 'Sun' }
};

export const DEFS = {
  mercury: { name: { es: 'Mercurio', en: 'Mercury' }, color: '#b9b0a6', level: 1,  a: 22,  au: 0.387, e: 0.2056, inc: 7.00,  node: 48.33,  peri: 77.46,  L0: 252.25, period: 87.969,   dayH: 1407.6, tilt: 0.03,   vis: 0.9,  rel: 0.383, diameterKm: 4879,   atmo: null, rough: 0.95, inner: true },
  venus:   { name: { es: 'Venus',    en: 'Venus' },   color: '#e8c98a', level: 2,  a: 30,  au: 0.723, e: 0.0068, inc: 3.39,  node: 76.68,  peri: 131.53, L0: 181.98, period: 224.701,  dayH: 5832.5, tilt: 177.4,  vis: 1.45, rel: 0.949, diameterKm: 12104,  atmo: [1.0, 0.82, 0.5, 0.8, 2.2], rough: 0.9, inner: true },
  earth:   { name: { es: 'Tierra',   en: 'Earth' },   color: '#5aa7ff', level: 3,  a: 40,  au: 1.000, e: 0.0167, inc: 0.00,  node: 0.00,   peri: 102.94, L0: 100.46, period: 365.256,  dayH: 23.93,  tilt: 23.44,  vis: 1.55, rel: 1.0,   diameterKm: 12742,  atmo: [0.32, 0.62, 1.0, 1.9, 2.2], rough: 1 },
  mars:    { name: { es: 'Marte',    en: 'Mars' },    color: '#e07a4f', level: 4,  a: 51,  au: 1.524, e: 0.0934, inc: 1.85,  node: 49.56,  peri: 336.04, L0: 355.45, period: 686.98,   dayH: 24.62,  tilt: 25.19,  vis: 1.1,  rel: 0.532, diameterKm: 6779,   atmo: [1.0, 0.6, 0.42, 0.3, 3.0], rough: 0.95 },
  jupiter: { name: { es: 'Júpiter',  en: 'Jupiter' }, color: '#d8b48a', level: 6,  a: 92,  au: 5.203, e: 0.0489, inc: 1.30,  node: 100.46, peri: 14.75,  L0: 34.40,  period: 4332.59,  dayH: 9.93,   tilt: 3.13,   vis: 5.2,  rel: 11.21, diameterKm: 139820, atmo: null, rough: 0.85 },
  saturn:  { name: { es: 'Saturno',  en: 'Saturn' },  color: '#e6cf9a', level: 7,  a: 125, au: 9.537, e: 0.0565, inc: 2.49,  node: 113.67, peri: 92.43,  L0: 49.94,  period: 10759.22, dayH: 10.66,  tilt: 26.73,  vis: 4.4,  rel: 9.45,  diameterKm: 116460, atmo: null, rough: 0.85 },
  uranus:  { name: { es: 'Urano',    en: 'Uranus' },  color: '#9fe0ea', level: 8,  a: 158, au: 19.19, e: 0.0457, inc: 0.77,  node: 74.01,  peri: 170.96, L0: 313.23, period: 30688.5,  dayH: 17.24,  tilt: 97.77,  vis: 2.7,  rel: 4.01,  diameterKm: 50724,  atmo: [0.6, 0.92, 1.0, 0.45, 2.6], rough: 0.85 },
  neptune: { name: { es: 'Neptuno',  en: 'Neptune' }, color: '#4f7dff', level: 9,  a: 186, au: 30.07, e: 0.0113, inc: 1.77,  node: 131.78, peri: 44.97,  L0: 304.88, period: 60182,    dayH: 16.11,  tilt: 28.32,  vis: 2.6,  rel: 3.88,  diameterKm: 49244,  atmo: [0.4, 0.6, 1.0, 0.45, 2.6], rough: 0.85 },
  pluto:   { name: { es: 'Plutón',   en: 'Pluto' },   color: '#cdb59a', level: 10, a: 214, au: 39.48, e: 0.2488, inc: 17.16, node: 110.30, peri: 224.07, L0: 238.93, period: 90560,    dayH: 153.3,  tilt: 122.53, vis: 0.55, rel: 0.186, diameterKm: 2377,   atmo: null, rough: 0.95 }
};

export const BELT_LEVEL = 5;

/* ------------------------------------------------------------------
   Lunas. distK = distancia visual en radios del planeta (comprimida).
   Los periodos conservan sus proporciones reales; las lunas de los
   gigantes se ralentizan ×5 (MOON_TIME_SCALE) para que se aprecien.
   ------------------------------------------------------------------ */
export const MOON_TIME_SCALE = 0.2;
export const MOONS = {
  moon:     { parent: 'earth',   name: { es: 'Luna',      en: 'Moon' },     color: '#c9ccd6', diameterKm: 3474, rel: 0.273, vis: 0.42, period: 27.32,  inc: 5.14, tex: 'moon' },
  io:       { parent: 'jupiter', name: { es: 'Ío',        en: 'Io' },       color: '#e8d36a', diameterKm: 3643, rel: 0.286, vis: 0.36, distK: 1.6,  period: 1.769,  inc: 0.05, tex: 'io' },
  europa:   { parent: 'jupiter', name: { es: 'Europa',    en: 'Europa' },   color: '#d9cbb0', diameterKm: 3122, rel: 0.245, vis: 0.31, distK: 2.0,  period: 3.551,  inc: 0.47, tex: 'europa' },
  ganymede: { parent: 'jupiter', name: { es: 'Ganímedes', en: 'Ganymede' }, color: '#a99c8a', diameterKm: 5268, rel: 0.413, vis: 0.52, distK: 2.55, period: 7.155,  inc: 0.2,  tex: 'ganymede' },
  callisto: { parent: 'jupiter', name: { es: 'Calisto',   en: 'Callisto' }, color: '#8a8074', diameterKm: 4821, rel: 0.378, vis: 0.48, distK: 3.25, period: 16.69,  inc: 0.2,  tex: 'callisto' },
  titan:    { parent: 'saturn',  name: { es: 'Titán',     en: 'Titan' },    color: '#e0a64a', diameterKm: 5150, rel: 0.404, vis: 0.5,  distK: 3.4,  period: 15.945, inc: 0.35, tex: 'titan' }
};

export const SELECTOR = ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
export const SUB_MOONS = { earth: ['moon'], jupiter: ['io', 'europa', 'ganymede', 'callisto'], saturn: ['titan'] };
export const COMPARE_KEYS = ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'io', 'europa', 'ganymede', 'callisto', 'saturn', 'titan', 'uranus', 'neptune', 'pluto'];
export const COMPARE_PRESETS = [['earth', 'jupiter'], ['sun', 'earth'], ['earth', 'moon'], ['jupiter', 'saturn'], ['earth', 'mars'], ['ganymede', 'mercury']];

export function diameterOf(key) {
  if (key === 'sun') return SUN_DATA.diameterKm;
  if (DEFS[key]) return DEFS[key].diameterKm;
  if (MOONS[key]) return MOONS[key].diameterKm;
  return 1;
}
export function nameOf(key, lang) {
  if (key === 'sun') return SUN_DATA.name[lang];
  if (DEFS[key]) return DEFS[key].name[lang];
  if (MOONS[key]) return MOONS[key].name[lang];
  return key;
}

/* ------------------------------------------------------------------
   Fichas de datos
   ------------------------------------------------------------------ */
export const INFO = {
  sun: {
    es: { type: 'Estrella · Enana amarilla G2V', rows: [['Diámetro', '1 392 700 km'], ['Distancia a la Tierra', '149.6 millones km'], ['Rotación', '≈ 25 días (ecuador)'], ['Órbita galáctica', '≈ 230 millones de años'], ['Planetas', '8'], ['Temperatura superficial', '≈ 5 500 °C']], fact: 'Concentra cerca del 99.8 % de toda la masa del sistema solar. Su luz tarda unos 8 minutos y 20 segundos en llegar a la Tierra.' },
    en: { type: 'Star · G2V yellow dwarf', rows: [['Diameter', '1,392,700 km'], ['Distance from Earth', '149.6 million km'], ['Rotation', '≈ 25 days (equator)'], ['Galactic orbit', '≈ 230 million years'], ['Planets', '8'], ['Surface temperature', '≈ 5,500 °C']], fact: 'It holds about 99.8% of all the mass in the solar system. Its light takes about 8 minutes and 20 seconds to reach Earth.' }
  },
  mercury: {
    es: { type: 'Planeta rocoso · 1.º desde el Sol', rows: [['Diámetro', '4 879 km'], ['Distancia al Sol', '57.9 millones km'], ['Duración del día', '58.6 días'], ['Duración del año', '88 días'], ['Lunas', '0'], ['Temperatura media', '167 °C']], fact: 'Un día solar completo (de un amanecer al siguiente) dura 176 días terrestres: el equivalente a dos de sus años.' },
    en: { type: 'Rocky planet · 1st from the Sun', rows: [['Diameter', '4,879 km'], ['Distance from the Sun', '57.9 million km'], ['Length of day', '58.6 days'], ['Length of year', '88 days'], ['Moons', '0'], ['Mean temperature', '167 °C']], fact: 'A full solar day (sunrise to sunrise) lasts 176 Earth days: as long as two of its years.' }
  },
  venus: {
    es: { type: 'Planeta rocoso · 2.º desde el Sol', rows: [['Diámetro', '12 104 km'], ['Distancia al Sol', '108.2 millones km'], ['Duración del día', '243 días (retrógrado)'], ['Duración del año', '225 días'], ['Lunas', '0'], ['Temperatura media', '464 °C']], fact: 'Es el planeta más caliente aunque Mercurio está más cerca del Sol: su densa atmósfera de CO₂ provoca un efecto invernadero extremo. Además, su día dura más que su año.' },
    en: { type: 'Rocky planet · 2nd from the Sun', rows: [['Diameter', '12,104 km'], ['Distance from the Sun', '108.2 million km'], ['Length of day', '243 days (retrograde)'], ['Length of year', '225 days'], ['Moons', '0'], ['Mean temperature', '464 °C']], fact: 'It is the hottest planet even though Mercury is closer to the Sun: its thick CO₂ atmosphere drives an extreme greenhouse effect. Its day is also longer than its year.' }
  },
  earth: {
    es: { type: 'Planeta rocoso · 3.º desde el Sol', rows: [['Diámetro', '12 742 km'], ['Distancia al Sol', '149.6 millones km'], ['Duración del día', '23 h 56 min'], ['Duración del año', '365.25 días'], ['Lunas', '1'], ['Temperatura media', '15 °C']], fact: 'Es el único mundo conocido con vida y con océanos de agua líquida en la superficie, que cubren alrededor del 71 % del planeta.' },
    en: { type: 'Rocky planet · 3rd from the Sun', rows: [['Diameter', '12,742 km'], ['Distance from the Sun', '149.6 million km'], ['Length of day', '23 h 56 min'], ['Length of year', '365.25 days'], ['Moons', '1'], ['Mean temperature', '15 °C']], fact: 'It is the only known world with life and with liquid-water oceans on its surface, covering about 71% of the planet.' }
  },
  moon: {
    es: { type: 'Satélite natural de la Tierra', rows: [['Diámetro', '3 474 km'], ['Distancia a la Tierra', '384 400 km'], ['Día lunar', '29.5 días'], ['Órbita', '27.3 días'], ['Gravedad', '16.5 % de la terrestre'], ['Temperatura', '−173 a 127 °C']], fact: 'Siempre muestra la misma cara a la Tierra por acoplamiento de marea, y se aleja de nosotros unos 3.8 cm cada año.' },
    en: { type: "Earth's natural satellite", rows: [['Diameter', '3,474 km'], ['Distance from Earth', '384,400 km'], ['Lunar day', '29.5 days'], ['Orbit', '27.3 days'], ['Gravity', "16.5% of Earth's"], ['Temperature', '−173 to 127 °C']], fact: 'Tidal locking means it always shows the same face to Earth, and it drifts away from us by about 3.8 cm every year.' }
  },
  mars: {
    es: { type: 'Planeta rocoso · 4.º desde el Sol', rows: [['Diámetro', '6 779 km'], ['Distancia al Sol', '227.9 millones km'], ['Duración del día', '24 h 37 min'], ['Duración del año', '687 días'], ['Lunas', '2 · Fobos y Deimos'], ['Temperatura media', '−65 °C']], fact: 'Alberga el Monte Olimpo, un volcán de unos 22 km de altura: casi tres veces el Everest.' },
    en: { type: 'Rocky planet · 4th from the Sun', rows: [['Diameter', '6,779 km'], ['Distance from the Sun', '227.9 million km'], ['Length of day', '24 h 37 min'], ['Length of year', '687 days'], ['Moons', '2 · Phobos and Deimos'], ['Mean temperature', '−65 °C']], fact: 'It is home to Olympus Mons, a volcano about 22 km high: nearly three times the height of Everest.' }
  },
  jupiter: {
    es: { type: 'Gigante gaseoso · 5.º desde el Sol', rows: [['Diámetro', '139 820 km'], ['Distancia al Sol', '778.5 millones km'], ['Duración del día', '9 h 56 min'], ['Duración del año', '11.9 años'], ['Lunas', '115'], ['Temperatura media', '−110 °C']], fact: 'La Gran Mancha Roja es una tormenta anticiclónica más ancha que la Tierra que se observa de forma continua desde hace casi dos siglos.', note: true },
    en: { type: 'Gas giant · 5th from the Sun', rows: [['Diameter', '139,820 km'], ['Distance from the Sun', '778.5 million km'], ['Length of day', '9 h 56 min'], ['Length of year', '11.9 years'], ['Moons', '115'], ['Mean temperature', '−110 °C']], fact: 'The Great Red Spot is an anticyclonic storm wider than Earth that has been observed continuously for almost two centuries.', note: true }
  },
  saturn: {
    es: { type: 'Gigante gaseoso · 6.º desde el Sol', rows: [['Diámetro', '116 460 km'], ['Distancia al Sol', '1 432 millones km'], ['Duración del día', '10 h 33 min'], ['Duración del año', '29.4 años'], ['Lunas', '292'], ['Temperatura media', '−140 °C']], fact: 'Su densidad media es menor que la del agua. Sus anillos están formados por miles de millones de fragmentos de hielo y roca.', note: true },
    en: { type: 'Gas giant · 6th from the Sun', rows: [['Diameter', '116,460 km'], ['Distance from the Sun', '1.43 billion km'], ['Length of day', '10 h 33 min'], ['Length of year', '29.4 years'], ['Moons', '292'], ['Mean temperature', '−140 °C']], fact: 'Its average density is lower than that of water. Its rings are made of billions of chunks of ice and rock.', note: true }
  },
  uranus: {
    es: { type: 'Gigante helado · 7.º desde el Sol', rows: [['Diámetro', '50 724 km'], ['Distancia al Sol', '2 867 millones km'], ['Duración del día', '17 h 14 min (retrógrado)'], ['Duración del año', '84 años'], ['Lunas', '29'], ['Temperatura media', '−195 °C']], fact: 'Gira «acostado»: su eje está inclinado unos 98°, así que cada polo pasa cerca de 42 años con luz continua y otros 42 a oscuras.', note: true },
    en: { type: 'Ice giant · 7th from the Sun', rows: [['Diameter', '50,724 km'], ['Distance from the Sun', '2.87 billion km'], ['Length of day', '17 h 14 min (retrograde)'], ['Length of year', '84 years'], ['Moons', '29'], ['Mean temperature', '−195 °C']], fact: 'It spins "on its side": its axis is tilted about 98°, so each pole gets roughly 42 years of daylight followed by 42 years of darkness.', note: true }
  },
  neptune: {
    es: { type: 'Gigante helado · 8.º desde el Sol', rows: [['Diámetro', '49 244 km'], ['Distancia al Sol', '4 495 millones km'], ['Duración del día', '16 h 6 min'], ['Duración del año', '164.8 años'], ['Lunas', '16'], ['Temperatura media', '−200 °C']], fact: 'Tiene los vientos más rápidos medidos en el sistema solar: superan los 2 000 km/h.', note: true },
    en: { type: 'Ice giant · 8th from the Sun', rows: [['Diameter', '49,244 km'], ['Distance from the Sun', '4.50 billion km'], ['Length of day', '16 h 6 min'], ['Length of year', '164.8 years'], ['Moons', '16'], ['Mean temperature', '−200 °C']], fact: 'It has the fastest winds measured in the solar system: over 2,000 km/h.', note: true }
  },
  pluto: {
    es: { type: 'Planeta enano · Cinturón de Kuiper', rows: [['Diámetro', '2 377 km'], ['Distancia al Sol', '5 906 millones km'], ['Duración del día', '6.4 días (retrógrado)'], ['Duración del año', '248 años'], ['Lunas', '5 · Caronte y otras 4'], ['Temperatura media', '−229 °C']], fact: 'Su «corazón», Tombaugh Regio, es una enorme llanura de hielo de nitrógeno. Desde 2006 se clasifica como planeta enano.' },
    en: { type: 'Dwarf planet · Kuiper Belt', rows: [['Diameter', '2,377 km'], ['Distance from the Sun', '5.91 billion km'], ['Length of day', '6.4 days (retrograde)'], ['Length of year', '248 years'], ['Moons', '5 · Charon and 4 others'], ['Mean temperature', '−229 °C']], fact: 'Its "heart", Tombaugh Regio, is a vast plain of nitrogen ice. It has been classified as a dwarf planet since 2006.' }
  },
  io: {
    es: { type: 'Luna galileana de Júpiter', rows: [['Diámetro', '3 643 km'], ['Distancia a Júpiter', '421 700 km'], ['Órbita', '1.77 días'], ['Rotación', 'Sincrónica'], ['Gravedad', '18 % de la terrestre'], ['Temperatura', '≈ −130 °C (media)']], fact: 'Es el cuerpo con mayor actividad volcánica conocido del sistema solar: tiene cientos de volcanes activos.' },
    en: { type: 'Galilean moon of Jupiter', rows: [['Diameter', '3,643 km'], ['Distance from Jupiter', '421,700 km'], ['Orbit', '1.77 days'], ['Rotation', 'Synchronous'], ['Gravity', "18% of Earth's"], ['Temperature', '≈ −130 °C (mean)']], fact: 'It is the most volcanically active body known in the solar system, with hundreds of active volcanoes.' }
  },
  europa: {
    es: { type: 'Luna galileana de Júpiter', rows: [['Diámetro', '3 122 km'], ['Distancia a Júpiter', '670 900 km'], ['Órbita', '3.55 días'], ['Rotación', 'Sincrónica'], ['Gravedad', '13.4 % de la terrestre'], ['Temperatura', '≈ −160 °C (ecuador)']], fact: 'Bajo su corteza de hielo hay un océano global de agua salada que podría contener el doble de agua que todos los océanos de la Tierra.' },
    en: { type: 'Galilean moon of Jupiter', rows: [['Diameter', '3,122 km'], ['Distance from Jupiter', '670,900 km'], ['Orbit', '3.55 days'], ['Rotation', 'Synchronous'], ['Gravity', "13.4% of Earth's"], ['Temperature', '≈ −160 °C (equator)']], fact: "Beneath its icy crust lies a global saltwater ocean that may hold twice as much water as all of Earth's oceans." }
  },
  ganymede: {
    es: { type: 'Luna galileana de Júpiter', rows: [['Diámetro', '5 268 km'], ['Distancia a Júpiter', '1 070 400 km'], ['Órbita', '7.15 días'], ['Rotación', 'Sincrónica'], ['Gravedad', '14.6 % de la terrestre'], ['Temperatura', '≈ −160 °C (media)']], fact: 'Es la luna más grande del sistema solar, mayor incluso que Mercurio, y la única con campo magnético propio.' },
    en: { type: 'Galilean moon of Jupiter', rows: [['Diameter', '5,268 km'], ['Distance from Jupiter', '1,070,400 km'], ['Orbit', '7.15 days'], ['Rotation', 'Synchronous'], ['Gravity', "14.6% of Earth's"], ['Temperature', '≈ −160 °C (mean)']], fact: 'It is the largest moon in the solar system, bigger even than Mercury, and the only moon with its own magnetic field.' }
  },
  callisto: {
    es: { type: 'Luna galileana de Júpiter', rows: [['Diámetro', '4 821 km'], ['Distancia a Júpiter', '1 882 700 km'], ['Órbita', '16.7 días'], ['Rotación', 'Sincrónica'], ['Gravedad', '12.6 % de la terrestre'], ['Temperatura', '≈ −139 °C (media)']], fact: 'Su superficie es una de las más craterizadas del sistema solar y apenas ha cambiado en unos 4 000 millones de años.' },
    en: { type: 'Galilean moon of Jupiter', rows: [['Diameter', '4,821 km'], ['Distance from Jupiter', '1,882,700 km'], ['Orbit', '16.7 days'], ['Rotation', 'Synchronous'], ['Gravity', "12.6% of Earth's"], ['Temperature', '≈ −139 °C (mean)']], fact: 'Its surface is one of the most heavily cratered in the solar system and has barely changed in about 4 billion years.' }
  },
  titan: {
    es: { type: 'Luna mayor de Saturno', rows: [['Diámetro', '5 150 km'], ['Distancia a Saturno', '1 221 870 km'], ['Órbita', '15.9 días'], ['Rotación', 'Sincrónica'], ['Gravedad', '13.8 % de la terrestre'], ['Temperatura', '≈ −179 °C']], fact: 'Es la única luna con una atmósfera densa —más densa que la de la Tierra— y con lagos y mares de metano y etano líquidos en su superficie.' },
    en: { type: "Saturn's largest moon", rows: [['Diameter', '5,150 km'], ['Distance from Saturn', '1,221,870 km'], ['Orbit', '15.9 days'], ['Rotation', 'Synchronous'], ['Gravity', "13.8% of Earth's"], ['Temperature', '≈ −179 °C']], fact: "It is the only moon with a thick atmosphere —denser than Earth's— and with lakes and seas of liquid methane and ethane on its surface." }
  }
};

/* ------------------------------------------------------------------
   Capas internas (Modo Anatomía)
   r = radio exterior visual (fracción del radio del astro). Las capas
   delgadas se exageran para que sean visibles.
   ------------------------------------------------------------------ */
function L(id, r, color, color2, emissive, es, en, opts = {}) {
  return {
    id, r, color, color2, emissive, ...opts,
    name: { es: es[0], en: en[0] },
    comp: { es: es[1], en: en[1] },
    temp: { es: es[2], en: en[2] },
    thick: { es: es[3], en: en[3] },
    fact: { es: es[4], en: en[4] }
  };
}

export const LAYERS = {
  sun: [
    L('core', 0.25, '#fff7d6', '#ffcf6a', 1.3,
      ['Núcleo', 'Plasma de hidrógeno y helio; aquí ocurre la fusión nuclear', '≈ 15 millones °C', 'Radio ≈ 175 000 km (≈ 25 % del radio)', 'Cada segundo fusiona unos 600 millones de toneladas de hidrógeno en helio.'],
      ['Core', 'Hydrogen and helium plasma, where nuclear fusion happens', '≈ 15 million °C', 'Radius ≈ 175,000 km (≈ 25% of the radius)', 'Every second it fuses about 600 million tonnes of hydrogen into helium.']),
    L('radiative', 0.62, '#ffb347', '#ff8a1e', 0.75,
      ['Zona radiativa', 'Plasma denso de hidrógeno y helio', '≈ 7 a 2 millones °C', '≈ 300 000 km', 'La energía avanza como fotones que rebotan una y otra vez; cruzarla puede tomar decenas de miles de años o más.'],
      ['Radiative zone', 'Dense hydrogen and helium plasma', '≈ 7 to 2 million °C', '≈ 300,000 km', 'Energy moves outward as photons bouncing again and again; crossing it can take tens of thousands of years or more.']),
    L('convective', 0.88, '#ff7a1c', '#ffb347', 0.55,
      ['Zona convectiva', 'Plasma en corrientes de convección', '≈ 2 millones a 5 700 °C', '≈ 200 000 km', 'El plasma caliente sube y el frío baja, como agua hirviendo, y forma los gránulos de la superficie.'],
      ['Convective zone', 'Plasma in convection currents', '≈ 2 million to 5,700 °C', '≈ 200,000 km', 'Hot plasma rises and cooler plasma sinks, like boiling water, creating the granules seen on the surface.']),
    L('photosphere', 0.94, '#ffcf6a', '#ff9a2e', 1.2,
      ['Fotosfera', 'Hidrógeno y helio: la «superficie» visible', '≈ 5 500 °C', '≈ 500 km', 'Aquí aparecen las manchas solares, más frías (≈ 3 500 °C) que su entorno.'],
      ['Photosphere', 'Hydrogen and helium: the visible "surface"', '≈ 5,500 °C', '≈ 500 km', 'Sunspots appear here; they are cooler (≈ 3,500 °C) than their surroundings.'], { surface: true }),
    L('chromosphere', 0.98, '#ff5a3a', '#ff9a6a', 0.5,
      ['Cromosfera', 'Gas de hidrógeno tenue y rojizo', '≈ 4 000 a 25 000 °C', '≈ 2 000 km', 'Su tono rojizo se aprecia durante los eclipses totales.'],
      ['Chromosphere', 'Thin, reddish hydrogen gas', '≈ 4,000 to 25,000 °C', '≈ 2,000 km', 'Its reddish glow can be seen during total solar eclipses.'], { opacity: 0.55 }),
    L('corona', 1.3, '#ffe2b8', '#ffcf90', 0.5,
      ['Corona', 'Plasma muy tenue y extremadamente caliente', '≈ 1 a 3 millones °C', 'Se extiende millones de km', 'Es cientos de veces más caliente que la superficie y origina el viento solar.'],
      ['Corona', 'Very thin, extremely hot plasma', '≈ 1 to 3 million °C', 'Extends millions of km', 'It is hundreds of times hotter than the surface and gives rise to the solar wind.'], { opacity: 0.16 })
  ],
  mercury: [
    L('core', 0.83, '#c9a27a', '#8a6a4e', 0.15,
      ['Núcleo metálico', 'Hierro y níquel, con una parte fundida', 'Miles de °C (est.)', 'Radio ≈ 2 000 km (≈ 85 % del radio)', 'Proporcionalmente es el núcleo más grande de todos los planetas rocosos.'],
      ['Metallic core', 'Iron and nickel, partly molten', 'Thousands of °C (est.)', 'Radius ≈ 2,000 km (≈ 85% of the radius)', 'Proportionally it is the largest core of any rocky planet.']),
    L('mantle', 0.96, '#9a7b62', '#6e5a4a', 0.0,
      ['Manto', 'Rocas de silicato', 'Cientos a miles de °C (est.)', '≈ 400 km', 'Es muy delgado comparado con el de la Tierra o Marte.'],
      ['Mantle', 'Silicate rock', 'Hundreds to thousands of °C (est.)', '≈ 400 km', 'It is very thin compared with the mantles of Earth or Mars.']),
    L('crust', 1.0, '#8d857b', '#5e5852', 0.0,
      ['Corteza', 'Silicatos pobres en hierro', 'Superficie: −173 a 427 °C', '≈ 35 km (est.)', 'Al enfriarse el núcleo, el planeta se encogió y su corteza formó enormes escarpes.'],
      ['Crust', 'Iron-poor silicates', 'Surface: −173 to 427 °C', '≈ 35 km (est.)', 'As the core cooled the planet shrank, and its crust formed huge cliffs called scarps.'], { surface: true }),
    L('exosphere', 1.12, '#d6c8ff', '#9fb8ff', 0.25,
      ['Exosfera', 'Oxígeno, sodio, hidrógeno, helio y potasio', 'Varía con la superficie', 'Muy tenue', 'Es tan tenue que sus átomos casi nunca chocan entre sí.'],
      ['Exosphere', 'Oxygen, sodium, hydrogen, helium and potassium', 'Varies with the surface', 'Extremely thin', 'It is so thin that its atoms almost never collide with each other.'], { opacity: 0.14 })
  ],
  venus: [
    L('core', 0.5, '#e8b070', '#b5763a', 0.35,
      ['Núcleo', 'Hierro y níquel', 'Miles de °C (est.)', 'Radio ≈ 3 000 km (est.)', 'Venus casi no tiene campo magnético propio, posiblemente porque su núcleo no genera una geodinamo activa.'],
      ['Core', 'Iron and nickel', 'Thousands of °C (est.)', 'Radius ≈ 3,000 km (est.)', 'Venus has almost no magnetic field of its own, possibly because its core lacks an active dynamo.']),
    L('mantle', 0.95, '#c46a3a', '#8a3c22', 0.15,
      ['Manto', 'Rocas de silicato', 'Cientos a miles de °C (est.)', '≈ 2 800 km', 'Su calor alimentó un vulcanismo que cubrió gran parte de la superficie.'],
      ['Mantle', 'Silicate rock', 'Hundreds to thousands of °C (est.)', '≈ 2,800 km', 'Its heat fed volcanism that resurfaced much of the planet.']),
    L('crust', 1.0, '#a88a60', '#6e5a3e', 0.0,
      ['Corteza', 'Basalto volcánico', 'Superficie ≈ 464 °C', 'Decenas de km (est.)', 'Gran parte de su superficie es relativamente joven: unos cientos de millones de años.'],
      ['Crust', 'Volcanic basalt', 'Surface ≈ 464 °C', 'Tens of km (est.)', 'Much of its surface is relatively young: a few hundred million years old.']),
    L('atmosphere', 1.16, '#f2d79a', '#e8b860', 0.2,
      ['Atmósfera', '96.5 % CO₂, 3.5 % N₂; nubes de ácido sulfúrico', '≈ 464 °C en superficie', '≈ 250 km', 'La presión en la superficie es unas 92 veces la de la Tierra.'],
      ['Atmosphere', '96.5% CO₂, 3.5% N₂; sulfuric-acid clouds', '≈ 464 °C at the surface', '≈ 250 km', "Surface pressure is about 92 times Earth's."], { opacity: 0.32, surface: true })
  ],
  earth: [
    L('inner-core', 0.19, '#fff3c4', '#ffae42', 1.8,
      ['Núcleo interno', 'Hierro y níquel sólidos', '≈ 5 400 °C', 'Radio ≈ 1 220 km', 'Es sólido por la enorme presión, aunque está casi tan caliente como la superficie del Sol.'],
      ['Inner core', 'Solid iron and nickel', '≈ 5,400 °C', 'Radius ≈ 1,220 km', "It is solid because of immense pressure, even though it is almost as hot as the Sun's surface."]),
    L('outer-core', 0.55, '#ffa53a', '#e0601c', 1.1,
      ['Núcleo externo', 'Hierro y níquel líquidos', '≈ 4 000–5 000 °C', '≈ 2 260 km', 'Sus corrientes de metal fundido generan el campo magnético terrestre.'],
      ['Outer core', 'Liquid iron and nickel', '≈ 4,000–5,000 °C', '≈ 2,260 km', "Currents of molten metal here generate Earth's magnetic field."]),
    L('mantle', 0.94, '#d9541c', '#8a2a12', 0.55,
      ['Manto', 'Silicatos de magnesio y hierro', '≈ 1 000–3 700 °C', '≈ 2 900 km', 'Representa cerca del 84 % del volumen de la Tierra y fluye muy lentamente.'],
      ['Mantle', 'Magnesium and iron silicates', '≈ 1,000–3,700 °C', '≈ 2,900 km', "It makes up about 84% of Earth's volume and flows very slowly."]),
    L('crust', 1.0, '#7a5a3c', '#4e3a28', 0.0,
      ['Corteza', 'Granito (continental) y basalto (oceánico)', 'Superficie ≈ 15 °C; sube ≈ 25 °C por km', '5–70 km', 'Está dividida en placas tectónicas que se mueven unos centímetros al año.'],
      ['Crust', 'Granite (continental) and basalt (oceanic)', 'Surface ≈ 15 °C; rises ≈ 25 °C per km', '5–70 km', 'It is broken into tectonic plates that move a few centimetres per year.'], { surface: true }),
    L('atmosphere', 1.1, '#7fb8ff', '#cfe6ff', 0.25,
      ['Atmósfera', '78 % N₂, 21 % O₂, 1 % Ar', '≈ 15 °C (media en superficie)', '≈ 100 km hasta la línea de Kármán', 'Cerca del 75 % de su masa está en la troposfera, los primeros ~12 km.'],
      ['Atmosphere', '78% N₂, 21% O₂, 1% Ar', '≈ 15 °C (surface mean)', '≈ 100 km to the Kármán line', 'About 75% of its mass sits in the troposphere, the lowest ~12 km.'], { opacity: 0.24 })
  ],
  moon: [
    L('inner-core', 0.14, '#ffe3a6', '#e8a04a', 1.2,
      ['Núcleo interno', 'Hierro sólido', '≈ 1 300–1 400 °C (est.)', 'Radio ≈ 240 km', 'Es diminuto: apenas un 1–2 % de la masa lunar.'],
      ['Inner core', 'Solid iron', '≈ 1,300–1,400 °C (est.)', 'Radius ≈ 240 km', "It is tiny: only about 1–2% of the Moon's mass."]),
    L('outer-core', 0.19, '#f08a3a', '#b5521e', 0.9,
      ['Núcleo externo', 'Hierro líquido', '≈ 1 300–1 400 °C (est.)', '≈ 90 km', 'Su existencia se dedujo de los sismos lunares registrados por las misiones Apolo.'],
      ['Outer core', 'Liquid iron', '≈ 1,300–1,400 °C (est.)', '≈ 90 km', 'Its existence was inferred from moonquakes recorded by the Apollo missions.']),
    L('partial-melt', 0.28, '#c0503a', '#7a2c22', 0.45,
      ['Capa parcialmente fundida', 'Roca parcialmente fundida', 'Cerca del punto de fusión (est.)', '≈ 150 km', 'Rodea al núcleo hasta unos 480 km del centro.'],
      ['Partial-melt layer', 'Partially molten rock', 'Near melting point (est.)', '≈ 150 km', 'It surrounds the core out to about 480 km from the center.']),
    L('mantle', 0.95, '#8a7a6a', '#5a4e44', 0.0,
      ['Manto', 'Silicatos ricos en olivino y piroxeno', 'Aumenta con la profundidad', '≈ 1 200 km', 'Antiguos derrames de lava de su manto formaron los «mares» oscuros.'],
      ['Mantle', 'Olivine- and pyroxene-rich silicates', 'Increases with depth', '≈ 1,200 km', 'Ancient lava flows from its mantle formed the dark "seas" (maria).']),
    L('crust', 1.0, '#b8b6b0', '#7a7874', 0.0,
      ['Corteza', 'Anortosita (roca rica en feldespato)', '−173 a 127 °C en superficie', '≈ 35–45 km (media)', 'Es más gruesa en la cara oculta que en la cara visible.'],
      ['Crust', 'Anorthosite (feldspar-rich rock)', '−173 to 127 °C at the surface', '≈ 35–45 km (mean)', 'It is thicker on the far side than on the near side.'], { surface: true })
  ],
  mars: [
    L('core', 0.54, '#ffb066', '#c8642c', 0.9,
      ['Núcleo', 'Hierro y níquel líquidos con azufre', 'Miles de °C (est.)', 'Radio ≈ 1 830 km', 'La misión InSight midió su tamaño en 2021 «escuchando» martemotos.'],
      ['Core', 'Liquid iron and nickel with sulfur', 'Thousands of °C (est.)', 'Radius ≈ 1,830 km', 'NASA\'s InSight mission measured its size in 2021 by "listening" to marsquakes.']),
    L('mantle', 0.95, '#b8502c', '#7a2e1a', 0.3,
      ['Manto', 'Rocas de silicato', 'Cientos a miles de °C (est.)', '≈ 1 500 km', 'Alimentó volcanes gigantes como el Monte Olimpo.'],
      ['Mantle', 'Silicate rock', 'Hundreds to thousands of °C (est.)', '≈ 1,500 km', 'It fed giant volcanoes such as Olympus Mons.']),
    L('crust', 1.0, '#a8583a', '#6e3a26', 0.0,
      ['Corteza', 'Basalto rico en hierro', 'Superficie ≈ −65 °C (media)', '≈ 24–72 km', 'El óxido de hierro de su superficie le da el color rojizo.'],
      ['Crust', 'Iron-rich basalt', 'Surface ≈ −65 °C (mean)', '≈ 24–72 km', 'Iron oxide on its surface gives it the reddish color.'], { surface: true }),
    L('atmosphere', 1.08, '#ffb38a', '#ffd6b8', 0.2,
      ['Atmósfera', '95 % CO₂, ≈ 3 % N₂, ≈ 2 % Ar', '≈ −65 °C (media)', 'Tenue: < 1 % de la presión terrestre', 'Sus tormentas de polvo pueden cubrir todo el planeta durante semanas.'],
      ['Atmosphere', '95% CO₂, ≈ 3% N₂, ≈ 2% Ar', '≈ −65 °C (mean)', "Thin: < 1% of Earth's pressure", 'Its dust storms can engulf the whole planet for weeks.'], { opacity: 0.18 })
  ],
  jupiter: [
    L('core', 0.22, '#ffe1a6', '#d98a4a', 1.4,
      ['Núcleo', 'Roca, hielo y metales; probablemente «diluido»', '≈ 20 000 °C (est.)', 'Tamaño incierto', 'La misión Juno sugiere que el núcleo no tiene un borde claro, sino que se mezcla con el hidrógeno.'],
      ['Core', 'Rock, ice and metals; probably "dilute"', '≈ 20,000 °C (est.)', 'Uncertain size', 'The Juno mission suggests the core has no sharp edge and blends into the hydrogen around it.']),
    L('metallic', 0.78, '#9a8cc8', '#5a4e8a', 0.45,
      ['Hidrógeno metálico', 'Hidrógeno líquido que conduce electricidad, con helio', 'Miles a decenas de miles de °C (est.)', 'Decenas de miles de km', 'Genera el campo magnético más potente de todos los planetas.'],
      ['Metallic hydrogen', 'Electrically conducting liquid hydrogen, with helium', 'Thousands to tens of thousands of °C (est.)', 'Tens of thousands of km', 'It generates the strongest magnetic field of any planet.']),
    L('molecular', 0.96, '#c8a37a', '#8a6a4e', 0.1,
      ['Hidrógeno molecular', 'Hidrógeno y helio líquidos y gaseosos', 'Disminuye hacia arriba', '≈ 20 000 km (est.)', 'No hay superficie sólida: el gas se vuelve líquido poco a poco con la presión.'],
      ['Molecular hydrogen', 'Liquid and gaseous hydrogen and helium', 'Decreases outward', '≈ 20,000 km (est.)', 'There is no solid surface: the gas gradually turns liquid under pressure.']),
    L('clouds', 1.0, '#e8d4b0', '#b07a52', 0.0,
      ['Atmósfera y nubes', '≈ 90 % H₂, ≈ 10 % He; nubes de amoníaco y agua', '≈ −110 °C (cima de las nubes)', '≈ 50 km de capas de nubes', 'La Gran Mancha Roja es una tormenta más ancha que la Tierra.'],
      ['Atmosphere and clouds', '≈ 90% H₂, ≈ 10% He; ammonia and water clouds', '≈ −110 °C (cloud tops)', '≈ 50 km of cloud layers', 'The Great Red Spot is a storm wider than Earth.'], { surface: true })
  ],
  saturn: [
    L('core', 0.22, '#ffe1a6', '#d9964a', 1.2,
      ['Núcleo', 'Roca y hielo; probablemente «diluido»', '≈ 11 700 °C (est.)', 'Tamaño incierto', 'Las vibraciones de sus anillos ayudaron a deducir que su núcleo es difuso.'],
      ['Core', 'Rock and ice; probably "dilute"', '≈ 11,700 °C (est.)', 'Uncertain size', 'Vibrations in its rings helped show that the core is fuzzy rather than compact.']),
    L('metallic', 0.62, '#9a8cc8', '#5a4e8a', 0.4,
      ['Hidrógeno metálico', 'Hidrógeno metálico líquido y helio', 'Miles de °C (est.)', 'Decenas de miles de km', 'Ahí se genera su campo magnético.'],
      ['Metallic hydrogen', 'Liquid metallic hydrogen and helium', 'Thousands of °C (est.)', 'Tens of thousands of km', 'This is where its magnetic field is generated.']),
    L('molecular', 0.95, '#d8bf8a', '#9a7e52', 0.1,
      ['Hidrógeno molecular', 'Hidrógeno y helio', 'Disminuye hacia arriba', 'Decenas de miles de km', 'Saturno emite más energía de la que recibe del Sol.'],
      ['Molecular hydrogen', 'Hydrogen and helium', 'Decreases outward', 'Tens of thousands of km', 'Saturn radiates more energy than it receives from the Sun.']),
    L('clouds', 1.0, '#ecd8a8', '#b8975e', 0.0,
      ['Atmósfera y nubes', '≈ 96 % H₂, ≈ 3 % He; nubes de amoníaco', '≈ −140 °C', 'Cientos de km de nubes y neblina (est.)', 'En su polo norte hay una tormenta con forma de hexágono.'],
      ['Atmosphere and clouds', '≈ 96% H₂, ≈ 3% He; ammonia clouds', '≈ −140 °C', 'Hundreds of km of clouds and haze (est.)', 'A hexagon-shaped storm spins over its north pole.'], { surface: true }),
    L('ring-c', 0, '#9c8f7c', '#6e6458', 0.0,
      ['Anillo C', 'Hielo de agua con más polvo oscuro', '≈ −180 °C (aprox.)', '≈ 17 500 km de ancho', 'Es más tenue y oscuro que los anillos B y A.'],
      ['C Ring', 'Water ice with more dark dust', '≈ −180 °C (approx.)', '≈ 17,500 km wide', 'It is fainter and darker than the B and A rings.'], { ring: [1.24, 1.53], opacity: 0.55 }),
    L('ring-b', 0, '#e8d4ac', '#c8b48c', 0.05,
      ['Anillo B', 'Partículas de hielo de agua casi puro', '≈ −180 °C (aprox.)', '≈ 25 500 km de ancho', 'Es el anillo más brillante y masivo, aunque en muchas zonas mide solo metros de grosor.'],
      ['B Ring', 'Nearly pure water-ice particles', '≈ −180 °C (approx.)', '≈ 25,500 km wide', 'It is the brightest and most massive ring, yet in many places only meters thick.'], { ring: [1.53, 1.95], opacity: 0.92 }),
    L('ring-a', 0, '#d4c0a0', '#a8967a', 0.0,
      ['Anillo A', 'Fragmentos de hielo de centímetros a metros', '≈ −180 °C (aprox.)', '≈ 14 600 km de ancho', 'La división de Cassini, de unos 4 700 km, lo separa del anillo B.'],
      ['A Ring', 'Ice chunks from centimeters to meters', '≈ −180 °C (approx.)', '≈ 14,600 km wide', 'The Cassini Division, about 4,700 km wide, separates it from the B ring.'], { ring: [2.03, 2.27], opacity: 0.78 })
  ],
  uranus: [
    L('core', 0.2, '#ffd9a0', '#c8864a', 1.0,
      ['Núcleo', 'Roca y metales', '≈ 5 000 °C (est.)', '≈ 20 % del radio (est.)', 'Es pequeño comparado con el tamaño total del planeta.'],
      ['Core', 'Rock and metals', '≈ 5,000 °C (est.)', '≈ 20% of the radius (est.)', 'It is small compared with the planet as a whole.']),
    L('mantle', 0.76, '#5ab8c8', '#2a7a8a', 0.3,
      ['Manto helado', 'Fluido caliente y denso de agua, amoníaco y metano', 'Miles de °C (est.)', 'La mayor parte del planeta', 'Una hipótesis propone que allí podrían «llover» diamantes.'],
      ['Icy mantle', 'Hot, dense fluid of water, ammonia and methane', 'Thousands of °C (est.)', 'Most of the planet', 'One hypothesis suggests it might "rain" diamonds down there.']),
    L('atmosphere', 1.0, '#bfeef2', '#8ad4e0', 0.0,
      ['Atmósfera', '≈ 83 % H₂, 15 % He, 2 % CH₄', '≈ −195 °C', 'Miles de km (est.)', 'Registró la temperatura más baja medida en una atmósfera planetaria: unos −224 °C.'],
      ['Atmosphere', '≈ 83% H₂, 15% He, 2% CH₄', '≈ −195 °C', 'Thousands of km (est.)', 'It holds the coldest temperature measured in a planetary atmosphere: about −224 °C.'], { surface: true }),
    L('rings', 0, '#8a96a0', '#5a646e', 0.0,
      ['Anillos', 'Partículas oscuras de hielo y polvo', '≈ −200 °C (aprox.)', '13 anillos estrechos', 'Son muy oscuros y se descubrieron en 1977 al ocultar una estrella.'],
      ['Rings', 'Dark particles of ice and dust', '≈ −200 °C (approx.)', '13 narrow rings', 'They are very dark and were discovered in 1977 when they blocked the light of a star.'], { ring: [1.64, 2.02], opacity: 0.6 })
  ],
  neptune: [
    L('core', 0.24, '#ffd9a0', '#c8864a', 1.0,
      ['Núcleo', 'Roca y metales', '≈ 5 100 °C (est.)', 'Tamaño parecido al de la Tierra (est.)', 'Su calor interno impulsa la atmósfera más activa de los planetas gigantes.'],
      ['Core', 'Rock and metals', '≈ 5,100 °C (est.)', 'About the size of Earth (est.)', 'Its internal heat powers the most active atmosphere of the giant planets.']),
    L('mantle', 0.78, '#3a6ac8', '#1e3a8a', 0.3,
      ['Manto helado', 'Fluido caliente de agua, amoníaco y metano', 'Miles de °C (est.)', 'La mayor parte del planeta', 'Representa la mayor parte de la masa de Neptuno.'],
      ['Icy mantle', 'Hot fluid of water, ammonia and methane', 'Thousands of °C (est.)', 'Most of the planet', "It makes up most of Neptune's mass."]),
    L('atmosphere', 1.0, '#6a9aff', '#3a62d8', 0.0,
      ['Atmósfera', '≈ 80 % H₂, 19 % He, 1.5 % CH₄', '≈ −200 °C', 'Miles de km (est.)', 'Sus vientos superan los 2 000 km/h.'],
      ['Atmosphere', '≈ 80% H₂, 19% He, 1.5% CH₄', '≈ −200 °C', 'Thousands of km (est.)', 'Its winds exceed 2,000 km/h.'], { surface: true })
  ],
  pluto: [
    L('core', 0.7, '#9a8070', '#6a5446', 0.1,
      ['Núcleo rocoso', 'Roca y posiblemente metales', 'Desconocida (est.)', 'Radio ≈ 850 km (est.)', 'La roca representa más de la mitad de su masa.'],
      ['Rocky core', 'Rock and possibly metals', 'Unknown (est.)', 'Radius ≈ 850 km (est.)', 'Rock makes up more than half of its mass.']),
    L('mantle', 0.95, '#a8d0e8', '#6a9ab8', 0.1,
      ['Manto de hielo de agua', 'Hielo de agua; quizá un océano líquido', 'Muy fría (est.)', '≈ 300 km (est.)', 'Los datos de New Horizons sugieren un océano bajo la superficie.'],
      ['Water-ice mantle', 'Water ice; possibly a liquid ocean', 'Very cold (est.)', '≈ 300 km (est.)', 'New Horizons data suggest an ocean beneath the surface.']),
    L('crust', 1.0, '#d8c4a8', '#a08068', 0.0,
      ['Corteza de hielos', 'Hielos de nitrógeno, metano y monóxido de carbono', '≈ −229 °C', 'Espesor incierto', 'Tombaugh Regio, el «corazón», es una llanura de hielo de nitrógeno.'],
      ['Ice crust', 'Nitrogen, methane and carbon monoxide ices', '≈ −229 °C', 'Uncertain thickness', 'Tombaugh Regio, the "heart", is a plain of nitrogen ice.'], { surface: true }),
    L('atmosphere', 1.12, '#9ac8ff', '#5a8ad8', 0.25,
      ['Atmósfera', 'Nitrógeno, metano y monóxido de carbono', '≈ −220 °C (aprox.)', 'Tenue, con capas de neblina azul', 'Su presión en superficie es unas 100 000 veces menor que la de la Tierra.'],
      ['Atmosphere', 'Nitrogen, methane and carbon monoxide', '≈ −220 °C (approx.)', 'Thin, with layers of blue haze', "Its surface pressure is about 100,000 times lower than Earth's."], { opacity: 0.16 })
  ]
};

/* ------------------------------------------------------------------
   Textos de la interfaz
   ------------------------------------------------------------------ */
export const UI = {
  es: {
    title: 'Sistema Solar', brandSub: 'Explorador interactivo', loaderSub: 'Explorador interactivo 3D',
    bodies: 'Astros', tour: 'Recorrido', stop: 'Detener', overview: 'Vista general', overviewTip: 'Vista general (Esc)',
    compare: 'Comparar tamaños (C)', capture: 'Captura PNG en HD (P)', audioTip: 'Audio ambiental (M)', projector: 'Modo proyector (H)', langTip: 'Idioma',
    simDate: 'Fecha simulada', paused: 'Pausado', perSecDays: 'días / s', perSecHours: 'h / s',
    orbits: 'Órbitas', labels: 'Etiquetas', visualScale: 'Escala visual',
    orbitsTip: 'Mostrar órbitas (O)', labelsTip: 'Mostrar etiquetas (L)', scaleTip: 'Escala visual: agranda los planetas pequeños. Desactívala para ver tamaños proporcionales entre planetas (el Sol se mantiene reducido). (E)',
    fact: 'Dato curioso', keyFact: 'Dato clave', source: 'Fuente: NASA', moonNote: 'Lunas conocidas a abril de 2026 · Fuentes: NASA y Minor Planet Center',
    tourWord: 'Recorrido', hint: 'Arrastra para orbitar · Rueda o pellizca para acercar · Clic en un astro para enfocarlo · <kbd>X</kbd> despiece · <kbd>H</kbd> proyector',
    explodeTitle: 'Vista explosionada', modeSystem: 'Sistema', modeAnatomy: 'Anatomía', separate: 'Separar', assemble: 'Ensamblar',
    sysTarget: 'Órbitas, planetas y cinturón', anaTarget: 'Anatomía · {name}', anaPick: 'Elige un astro para ver su anatomía',
    viewAnatomy: 'Ver anatomía', exitAnatomy: 'Salir de anatomía', compareShort: 'Comparar', noLayers: 'Este astro no tiene modelo de capas',
    composition: 'Composición', temperature: 'Temperatura', thickness: 'Espesor / extensión', layerOf: 'Anatomía · {name}', back: 'Volver a {name}',
    layersNote: 'Las capas delgadas se exageran para que sean visibles · Valores aproximados (est. = estimado)',
    compareTitle: 'Comparador de tamaño', swap: 'Intercambiar', close: 'Cerrar',
    cmpWider: '{a} es {x}× más ancho que {b}', cmpVolume: 'Volumen: {v}× el de {b}', cmpEqual: 'Tienen prácticamente el mismo tamaño', cmpScale: 'Proporción real de diámetros',
    captured: 'Captura guardada · {w}×{h}', audioOn: 'Audio ambiental activado', audioOff: 'Audio silenciado',
    projectorHint: 'Modo proyector · pulsa H o Esc para salir', exitProjector: 'Salir del modo proyector',
    level: 'N{n}', au: 'UA', axis: 'EJE ECLÍPTICO', liveCore: 'NÚCLEO ≈ 15 MILLONES °C', liveRot: 'ROT.', liveDistEarth: 'DIST. TIERRA', liveDist: 'DIST. ACTUAL', liveLon: 'LONG.', liveOrbit: 'ÓRBITA', liveParent: 'DIST.',
    cdnError: 'No se pudo cargar Three.js desde el CDN. Revisa tu conexión a internet y recarga la página.', initError: 'Ocurrió un error al iniciar la escena: ',
    steps: ['Inicializando motor gráfico…', 'Encendiendo el Sol…', 'Generando campo estelar…', 'Pintando la Vía Láctea…', 'Modelando Mercurio…', 'Envolviendo Venus en nubes…', 'Formando continentes y océanos de la Tierra…', 'Colocando la Luna en órbita…', 'Oxidando la superficie de Marte…', 'Agitando las tormentas de Júpiter…', 'Tejiendo los anillos de Saturno…', 'Inclinando a Urano…', 'Soplando los vientos de Neptuno…', 'Dibujando el corazón de Plutón…', 'Liberando las lunas galileanas y Titán…', 'Formando el cinturón de asteroides…', 'Preparando la vista explosionada…', 'Compilando shaders…', 'Listo para explorar']
  },
  en: {
    title: 'Solar System', brandSub: 'Interactive explorer', loaderSub: 'Interactive 3D explorer',
    bodies: 'Bodies', tour: 'Tour', stop: 'Stop', overview: 'Overview', overviewTip: 'Overview (Esc)',
    compare: 'Compare sizes (C)', capture: 'HD PNG capture (P)', audioTip: 'Ambient audio (M)', projector: 'Projector mode (H)', langTip: 'Language',
    simDate: 'Simulated date', paused: 'Paused', perSecDays: 'days / s', perSecHours: 'h / s',
    orbits: 'Orbits', labels: 'Labels', visualScale: 'Visual scale',
    orbitsTip: 'Show orbits (O)', labelsTip: 'Show labels (L)', scaleTip: 'Visual scale enlarges the small planets. Turn it off to see proportional sizes between planets (the Sun stays reduced). (E)',
    fact: 'Fun fact', keyFact: 'Key fact', source: 'Source: NASA', moonNote: 'Known moons as of April 2026 · Sources: NASA and the Minor Planet Center',
    tourWord: 'Tour', hint: 'Drag to orbit · Scroll or pinch to zoom · Click a body to focus · <kbd>X</kbd> explode · <kbd>H</kbd> projector',
    explodeTitle: 'Exploded view', modeSystem: 'System', modeAnatomy: 'Anatomy', separate: 'Separate', assemble: 'Assemble',
    sysTarget: 'Orbits, planets and belt', anaTarget: 'Anatomy · {name}', anaPick: 'Pick a body to see its anatomy',
    viewAnatomy: 'View anatomy', exitAnatomy: 'Exit anatomy', compareShort: 'Compare', noLayers: 'This body has no layer model',
    composition: 'Composition', temperature: 'Temperature', thickness: 'Thickness / extent', layerOf: 'Anatomy · {name}', back: 'Back to {name}',
    layersNote: 'Thin layers are exaggerated so they are visible · Approximate values (est. = estimated)',
    compareTitle: 'Size comparator', swap: 'Swap', close: 'Close',
    cmpWider: '{a} is {x}× wider than {b}', cmpVolume: 'Volume: {v}× that of {b}', cmpEqual: 'They are practically the same size', cmpScale: 'True diameter ratio',
    captured: 'Capture saved · {w}×{h}', audioOn: 'Ambient audio on', audioOff: 'Audio muted',
    projectorHint: 'Projector mode · press H or Esc to exit', exitProjector: 'Exit projector mode',
    level: 'L{n}', au: 'AU', axis: 'ECLIPTIC AXIS', liveCore: 'CORE ≈ 15 MILLION °C', liveRot: 'ROT.', liveDistEarth: 'DIST. EARTH', liveDist: 'CURRENT DIST.', liveLon: 'LON.', liveOrbit: 'ORBIT', liveParent: 'DIST.',
    cdnError: 'Three.js could not be loaded from the CDN. Check your internet connection and reload the page.', initError: 'An error occurred while starting the scene: ',
    steps: ['Starting graphics engine…', 'Igniting the Sun…', 'Generating the starfield…', 'Painting the Milky Way…', 'Shaping Mercury…', 'Wrapping Venus in clouds…', "Forming Earth's continents and oceans…", 'Placing the Moon in orbit…', 'Rusting the surface of Mars…', "Stirring Jupiter's storms…", "Weaving Saturn's rings…", 'Tilting Uranus…', "Blowing Neptune's winds…", "Drawing Pluto's heart…", 'Releasing the Galilean moons and Titan…', 'Forming the asteroid belt…', 'Preparing the exploded view…', 'Compiling shaders…', 'Ready to explore']
  }
};

export function fmt(str, vars) {
  return str.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : ''));
}
