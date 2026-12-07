import { TRACKED } from './stores.js'
import { CATEGORIES } from './categories.js'
// extra terms the hourly job records, so products enter the price history before anyone searches them
export const BRANDS = [
  'elvive', 'nivea', 'dove', 'garnier', 'head & shoulders', 'schauma', 'axe', 'colgate', 'oral-b', 'pampers',
  'persil', 'ariel', 'lenor', 'somat', 'finish', 'frosch', 'tempo', 'zewa',
  'nutella', 'milka', 'ritter sport', 'lindt', 'haribo', 'kinder', 'oreo', 'pringles', 'funny-frisch', 'lorenz',
  'jacobs', 'tchibo', 'lavazza', 'dallmayr', 'nescafe', 'senseo',
  'coca-cola', 'pepsi', 'fanta', 'monster', 'red bull', 'capri-sun', 'volvic', 'gerolsteiner',
  'krombacher', 'warsteiner', 'bitburger', 'beck\'s', 'jägermeister',
  'barilla', 'dr. oetker', 'knorr', 'maggi', 'iglo', 'müller', 'ehrmann', 'philadelphia', 'leerdammer',
]

// every term the hourly job records, and which ones a given hour takes (rotates through all)
export const RECORD_QUERIES = [...new Set([...TRACKED.map((t) => t.query), ...CATEGORIES.map((c) => c.query), ...BRANDS])]
export const PER_RUN = 6 // in parallel; ~0.4 s each, well inside a scheduled function's 30 s
export const queriesFor = (hour) => Array.from({ length: PER_RUN }, (_, i) => RECORD_QUERIES[(hour * PER_RUN + i) % RECORD_QUERIES.length])
