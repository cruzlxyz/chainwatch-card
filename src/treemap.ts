/**
 * Squarified treemap layout (Bruls, Huizing & van Wijk).
 *
 * Layout runs in a normalised box (TREE_W × TREE_H) and the card renders it
 * with percentage positions, so it stays responsive without recomputation.
 */

export interface TreeItem {
  key: string;
  value: number;
}

export interface TreeRect extends TreeItem {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Relative area, 0…1 — used to decide whether a tile can hold text. */
  share: number;
}

export const TREE_W = 100;
export const TREE_H = 46;

/** Worst aspect ratio of a row of areas laid along `side`. */
function worst(rowAreas: number[], side: number): number {
  const sum = rowAreas.reduce((a, b) => a + b, 0);
  if (sum <= 0 || side <= 0) return Infinity;
  const max = Math.max(...rowAreas);
  const min = Math.min(...rowAreas);
  if (min <= 0) return Infinity;
  const s2 = sum * sum;
  const side2 = side * side;
  return Math.max((side2 * max) / s2, s2 / (side2 * min));
}

/** Lay out `items` (any order) inside a `w` × `h` box. */
export function squarify(items: TreeItem[], w = TREE_W, h = TREE_H): TreeRect[] {
  const positive = items.filter((i) => i.value > 0).sort((a, b) => b.value - a.value);
  if (!positive.length) return [];

  const total = positive.reduce((a, b) => a + b.value, 0);
  const scale = (w * h) / total;
  const areas = positive.map((i) => ({ ...i, area: i.value * scale, share: i.value / total }));

  const out: TreeRect[] = [];
  let x = 0;
  let y = 0;
  let bw = w;
  let bh = h;
  let i = 0;

  while (i < areas.length && bw > 0.01 && bh > 0.01) {
    const side = Math.min(bw, bh);
    const horizontal = bw >= bh;

    // Grow the row while it improves the worst aspect ratio.
    let rowAreas: number[] = [areas[i].area];
    let j = i + 1;
    while (j < areas.length) {
      const candidate = [...rowAreas, areas[j].area];
      if (worst(candidate, side) > worst(rowAreas, side)) break;
      rowAreas = candidate;
      j += 1;
    }

    const rowSum = rowAreas.reduce((a, b) => a + b, 0);
    const thickness = side > 0 ? rowSum / side : 0;
    let cursor = 0;

    for (let k = i; k < j; k += 1) {
      const length = thickness > 0 ? areas[k].area / thickness : 0;
      out.push(
        horizontal
          ? { ...areas[k], x, y: y + cursor, w: thickness, h: length }
          : { ...areas[k], x: x + cursor, y, w: length, h: thickness },
      );
      cursor += length;
    }

    if (horizontal) {
      x += thickness;
      bw -= thickness;
    } else {
      y += thickness;
      bh -= thickness;
    }
    i = j;
  }

  return out;
}
