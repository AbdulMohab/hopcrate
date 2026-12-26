// The example city. The 3D story, the price and the tracking map all use this one street grid.
export const PITCH = 14;            // size of one block in the 3D scene
export const COLS = 10, ROWS = 8;   // number of blocks on the map
const MILES = 0.6;                  // length of one block
export type Cell = [number, number];
export const DISTRICTS = [
  { id: 'depot', name: 'Harbor Gate', at: [0, 4] }, { id: 'mill', name: 'Old Mill', at: [2, 1] }, { id: 'north', name: 'Northfield', at: [5, 0] },
  { id: 'glass', name: 'Glassworks', at: [8, 1] }, { id: 'market', name: 'Market Row', at: [4, 3] }, { id: 'station', name: 'Station Quarter', at: [6, 4] },
  { id: 'elm', name: 'Elm Park', at: [8, 5] }, { id: 'kiln', name: 'Kiln Lane', at: [2, 6] }, { id: 'college', name: 'College Hill', at: [5, 7] },
  { id: 'south', name: 'South Quay', at: [9, 8] }, { id: 'orchard', name: 'Orchard End', at: [10, 3] }, { id: 'west', name: 'West Dock', at: [0, 7] },
] as { id: string; name: string; at: Cell }[];
export const district = (id: unknown) => DISTRICTS.find((d) => d.id === id);

/** Streets from one place to another: along, down, along. */
export function route(a: Cell, b: Cell): Cell[] {
  if (a[0] === b[0] && a[1] === b[1]) return [a, [a[0] + (a[0] < COLS ? 1 : -1), a[1]], b];
  const mid = Math.round((a[0] + b[0]) / 2);
  const all: Cell[] = [a, [mid, a[1]], [mid, b[1]], b];
  return all.filter((p, i) => !i || p[0] !== all[i - 1][0] || p[1] !== all[i - 1][1]);
}
export const miles = (a: Cell, b: Cell) => Math.max(0.8, Math.round((Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])) * MILES * 10) / 10);

/** The delivery in the 3D story: Harbor Gate to Elm Park. */
export const STORY: Cell[] = [[0, 4], [2, 4], [2, 2], [5, 2], [5, 5], [8, 5]];
