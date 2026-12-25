// Number formatting shared by panels, labels and reports. All values are mm.

// Tape reading from the laser beam down to level z: "12.5", or "↑ 3 above" when z is above the beam.
export function beamDown(z, beam) {
  return z > beam ? '↑ ' + +(z - beam).toFixed(1) + ' above' : String(+(beam - z).toFixed(1))
}

// Full tape label, e.g. "↓ 12.5 mm" or "↑ 3 above mm".
export const tape = (z, beam) => (z > beam ? '' : '↓ ') + beamDown(z, beam) + ' mm'

// Whole mm with an explicit + for positive values.
export const signed = n => (Math.round(n) > 0 ? '+' : '') + Math.round(n)

// One decimal with a typographic minus.
export const signedTenth = n => String(Math.round(n * 10) / 10).replace('-', '−')

// One decimal, trailing zeros dropped.
export const tenth = n => +n.toFixed(1)

export const coordinates = (x, y) => '(' + +x.toFixed(1) + ', ' + +y.toFixed(1) + ')'
