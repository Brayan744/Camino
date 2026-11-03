// Geografía simplificada (aproximada, no a escala cartográfica) para dibujar los mapas de los viajes.
// Todas las coordenadas son [longitud, latitud].

export const SEAS = [
  {
    // Mar Mediterráneo oriental (la costa se recorre de oeste a este y se vuelve por el norte)
    id: "med",
    pts: [
      [20, 31.6], [24, 31.9], [27, 31.4], [29.9, 31.2], [31, 31.55], [32.3, 31.25], [33.5, 31.1], [34.2, 31.3],
      [34.45, 31.5], [34.65, 31.8], [34.75, 32.05], [34.95, 32.5], [35.05, 32.8], [35.1, 33.0], [35.2, 33.3],
      [35.5, 33.9], [35.8, 34.4], [35.95, 34.7], [36.0, 35.2], [35.9, 35.6], [36.0, 36.0], [35.85, 36.3],
      [36.15, 36.7], [35.7, 36.75], [34.9, 36.7], [34.65, 36.8], [33.9, 36.38], [32.8, 36.05], [32.0, 36.55],
      [30.7, 36.9], [29.1, 36.6], [28, 36.8], [26, 36.9], [20, 37],
    ],
  },
  {
    // Mar Rojo con los golfos de Suez y de Aqaba (la península del Sinaí queda entre los dos)
    id: "red",
    pts: [
      [32.55, 30.0], [32.66, 29.12], [33.1, 28.35], [33.8, 27.26], [34.0, 26.5], [36.0, 26.5], [35.7, 27.35],
      [35.3, 28.4], [34.95, 29.3], [35.0, 29.53], [34.89, 29.49], [34.67, 29.03], [34.5, 28.5], [34.25, 27.73],
      [33.6, 28.24], [33.1, 29.05], [32.7, 29.6],
    ],
  },
  {
    // Golfo Pérsico
    id: "gulf",
    pts: [
      [48.55, 29.95], [49.3, 30.0], [50.2, 29.5], [50.9, 28.9], [52.5, 27.9], [52.5, 22], [51.2, 24], [50.2, 26.4],
      [49.5, 27], [48.7, 28.3], [48.0, 29.4],
    ],
  },
];

// Islas (se pintan como tierra encima del mar)
export const LANDS = [
  { id: "chipre", pts: [[32.27, 35.1], [32.4, 34.7], [33.0, 34.55], [33.6, 34.9], [34.0, 35.05], [34.6, 35.7], [33.9, 35.35], [33.3, 35.35], [32.9, 35.4]] },
];

export const LAKES = [
  { id: "muerto", pts: [[35.5, 31.77], [35.57, 31.55], [35.52, 31.2], [35.45, 31.05], [35.38, 31.15], [35.4, 31.5]] },
  { id: "galilea", pts: [[35.55, 32.9], [35.65, 32.85], [35.62, 32.7], [35.5, 32.75]] },
];

export const RIVERS = [
  { id: "nilo", pts: [[32.9, 24.1], [32.65, 25.7], [31.2, 27.2], [31.1, 28.0], [31.1, 29.1], [31.25, 30.05]] },
  { id: "rosetta", pts: [[31.25, 30.05], [30.8, 30.9], [30.4, 31.45]] },
  { id: "damieta", pts: [[31.25, 30.05], [31.6, 30.8], [31.8, 31.45]] },
  { id: "jordan", pts: [[35.57, 32.7], [35.55, 32.3], [35.55, 32.0], [35.5, 31.77]] },
  { id: "eufrates", pts: [[38.0, 36.8], [39.0, 35.95], [40.15, 35.33], [40.9, 34.45], [42.8, 33.65], [43.8, 33.35], [44.4, 32.55], [45.3, 31.3], [46.25, 31.05], [47.45, 31.0], [48.55, 29.95]] },
  { id: "tigris", pts: [[43.1, 36.35], [43.9, 34.2], [44.4, 33.3], [46.0, 32.5], [47.15, 31.85], [47.45, 31.0]] },
];

export const LABELS = [
  { t: "Mar Mediterráneo", lon: 34.1, lat: 34.8, sea: true },
  { t: "Mar Mediterráneo", lon: 32.0, lat: 32.2, sea: true },
  { t: "Mar Muerto", lon: 35.85, lat: 31.3, small: true },
  { t: "Golfo de Suez", lon: 33.2, lat: 28.0, sea: true, small: true },
  { t: "Golfo de Aqaba", lon: 35.15, lat: 28.5, sea: true, small: true },
  { t: "Mar Rojo", lon: 35.0, lat: 26.9, sea: true },
  { t: "Golfo Pérsico", lon: 50.0, lat: 28.4, sea: true },
  { t: "Río Nilo", lon: 31.3, lat: 27.6, small: true },
  { t: "Río Éufrates", lon: 42.0, lat: 34.3, small: true },
  { t: "Río Tigris", lon: 44.9, lat: 34.7, small: true },
  { t: "Río Jordán", lon: 35.15, lat: 32.1, small: true },
  { t: "ARABIA", lon: 41.5, lat: 29.8, big: true },
  { t: "MESOPOTAMIA", lon: 43.5, lat: 32.2, big: true },
  { t: "CANAÁN", lon: 36.1, lat: 32.95, big: true },
  { t: "EGIPTO", lon: 30.6, lat: 28.7, big: true },
  { t: "SINAÍ", lon: 33.55, lat: 29.55, big: true },
];
