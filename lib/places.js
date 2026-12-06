// Big Dutch cities, to say "± 20 km van Nijmegen" instead of a bare PLZ
const NL_CITIES = [
  ['Amsterdam', 52.370, 4.895], ['Rotterdam', 51.922, 4.479], ['Den Haag', 52.070, 4.300], ['Utrecht', 52.091, 5.122],
  ['Eindhoven', 51.441, 5.478], ['Groningen', 53.219, 6.567], ['Tilburg', 51.556, 5.091], ['Breda', 51.589, 4.776],
  ['Nijmegen', 51.842, 5.853], ['Arnhem', 51.985, 5.899], ['Enschede', 52.221, 6.894], ['Apeldoorn', 52.211, 5.969],
  ['Zwolle', 52.517, 6.083], ['Maastricht', 50.851, 5.691], ['Venlo', 51.370, 6.172], ['Heerlen', 50.888, 5.980],
  ['Emmen', 52.786, 6.898], ['Doetinchem', 51.965, 6.289], ['Hengelo', 52.266, 6.793], ['Roermond', 51.194, 5.987],
]

export function kmBetween(lat1, lon1, lat2, lon2) {
  const r = Math.PI / 180
  const a = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(a))
}

export function nearestNl(lat, lon) {
  const [name, km] = NL_CITIES.map(([n, a, b]) => [n, kmBetween(lat, lon, a, b)]).sort((x, y) => x[1] - y[1])[0]
  return `± ${Math.max(5, Math.round(km / 5) * 5)} km van ${name}`
}

// German towns along the whole Dutch border (Emden → Aken), plus two big cities.
// show: in the default suggestion list; all of them are used to find the nearest one from a Dutch location
const NDS = 'Nedersaksen', NRW = 'Noordrijn-Westfalen'
export const BORDER_PLACES = [
  ['Emden', '26725', 53.367, 7.206, NDS], ['Leer', '26789', 53.233, 7.457, NDS], ['Papenburg', '26871', 53.077, 7.411, NDS],
  ['Meppen', '49716', 52.695, 7.291, NDS], ['Lingen (Ems)', '49808', 52.522, 7.317, NDS], ['Bad Bentheim', '48455', 52.307, 7.116, NDS],
  ['Nordhorn', '48529', 52.436, 7.071, NDS, true], ['Gronau', '48599', 52.209, 7.026, NRW, true], ['Ahaus', '48683', 52.076, 7.005, NRW],
  ['Vreden', '48691', 52.036, 6.824, NRW], ['Bocholt', '46395', 51.838, 6.615, NRW, true], ['Emmerich am Rhein', '46446', 51.832, 6.243, NRW, true],
  ['Kleve', '47533', 51.790, 6.138, NRW, true], ['Goch', '47574', 51.676, 6.159, NRW, true], ['Kevelaer', '47623', 51.583, 6.248, NRW],
  ['Straelen', '47638', 51.444, 6.269, NRW], ['Nettetal', '41334', 51.316, 6.271, NRW], ['Mönchengladbach', '41061', 51.185, 6.442, NRW],
  ['Heinsberg', '52525', 51.063, 6.096, NRW], ['Geilenkirchen', '52511', 50.966, 6.119, NRW], ['Aken (Aachen)', '52062', 50.776, 6.084, NRW, true],
  ['Düsseldorf', '40213', 51.227, 6.773, NRW, true], ['Keulen (Köln)', '50667', 50.938, 6.960, NRW, true],
].map(([name, plz, lat, lon, region, show = false]) => ({ name, plz, lat, lon, region, show }))

// from a location outside Germany (e.g. at home in NL): the closest German border town
export function nearestGerman(lat, lon) {
  const [p, km] = BORDER_PLACES.map((b) => [b, kmBetween(lat, lon, b.lat, b.lon)]).sort((x, y) => x[1] - y[1])[0]
  return { ...p, dist: `± ${Math.max(5, Math.round(km / 5) * 5)} km van jou` }
}

const STATES = { 'Nordrhein-Westfalen': 'Noordrijn-Westfalen', Niedersachsen: 'Nedersaksen', Bayern: 'Beieren', Hessen: 'Hessen' }
export const stateNl = (s) => STATES[s] ?? s ?? ''
