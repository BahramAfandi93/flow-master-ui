import data from "@/data/rainMap.json";

// Traced from the contour map of Azerbaijan. Coordinates are pixels of that image.
// `grid` holds one byte per `step` px: 0-199 = interpolated value (30 + byte / 2),
// 200+ = area with only one contour line around it, as an index into LEVELS.

export type Point = [number, number];
export type RainMapReading =
  | { value: number; note: "onLine" | "closeTo" | "aboveHighest" | "belowLowest" | "pastLine"; line: number }
  | { value: number; note: "between"; low: number; high: number }
  | { value: number; note: "nakhchivan" }
  | { value: null; note: "outside" };

export const MAP_WIDTH = 945;
export const MAP_HEIGHT = 741;
export const LEVELS = [30, 40, 50, 60, 80, 100];

/** The source map has no lines in Nakhchivan, so one fixed value is used there. */
export const NAKHCHIVAN_VALUE = 60;

const ON_LINE_PX = 2.5;
const BORDER_TOLERANCE_PX = 12;

const toPoints = (flat: number[]): Point[] => {
  const points: Point[] = [];
  for (let i = 0; i < flat.length; i += 2) points.push([flat[i], flat[i + 1]]);
  return points;
};

export const mainland = toPoints(data.land);
export const nakhchivan = toPoints(data.nax);
export const contours = data.lines.map((line) => ({ value: line.v, points: toPoints(line.p) }));
export const gridSize = { width: data.w, height: data.h, step: data.step };

const grid = Uint8Array.from(atob(data.grid), (c) => c.charCodeAt(0));

const cellAt = (column: number, row: number) => {
  const c = Math.max(0, Math.min(data.w - 1, column));
  const r = Math.max(0, Math.min(data.h - 1, row));
  const byte = grid[r * data.w + c];
  return byte >= 200 ? { value: LEVELS[byte - 200], flat: true } : { value: 30 + byte / 2, flat: false };
};

export const gridValue = (index: number) => cellAt(index % data.w, Math.floor(index / data.w)).value;

const isInside = (polygon: Point[], x: number, y: number) => {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};

const distanceTo = (points: Point[], x: number, y: number) => {
  let best = Infinity;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const dx = points[i][0] - ax;
    const dy = points[i][1] - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
  }
  return best;
};

/** Rain intensity at a map point: a line's own number on the line, interpolated between lines. */
export const readRainMap = (x: number, y: number): RainMapReading => {
  if (!isInside(mainland, x, y)) {
    if (isInside(nakhchivan, x, y)) return { value: NAKHCHIVAN_VALUE, note: "nakhchivan" };
    const toMainland = distanceTo(mainland, x, y);
    const toNakhchivan = distanceTo(nakhchivan, x, y);
    if (Math.min(toMainland, toNakhchivan) > BORDER_TOLERANCE_PX) return { value: null, note: "outside" };
    if (toNakhchivan < toMainland) return { value: NAKHCHIVAN_VALUE, note: "nakhchivan" };
  }

  let nearest = { value: 0, distance: Infinity };
  for (const { value, points } of contours) {
    const distance = distanceTo(points, x, y);
    if (distance < nearest.distance) nearest = { value, distance };
  }
  if (nearest.distance < ON_LINE_PX) return { value: nearest.value, note: "onLine", line: nearest.value };

  const gx = (x - 1) / data.step;
  const gy = (y - 1) / data.step;
  const cell = cellAt(Math.round(gx), Math.round(gy));
  if (cell.flat) {
    const note =
      cell.value === LEVELS[LEVELS.length - 1] ? "aboveHighest" : cell.value === LEVELS[0] ? "belowLowest" : "pastLine";
    return { value: cell.value, note, line: cell.value };
  }

  const column = Math.floor(gx);
  const row = Math.floor(gy);
  const fx = gx - column;
  const fy = gy - row;
  const top = cellAt(column, row).value * (1 - fx) + cellAt(column + 1, row).value * fx;
  const bottom = cellAt(column, row + 1).value * (1 - fx) + cellAt(column + 1, row + 1).value * fx;
  const exact = top * (1 - fy) + bottom * fy;
  const value = Math.round(exact);

  if (Math.abs(exact - nearest.value) < 0.5) return { value, note: "closeTo", line: nearest.value };
  return {
    value,
    note: "between",
    low: [...LEVELS].reverse().find((level) => level <= exact) ?? LEVELS[0],
    high: LEVELS.find((level) => level > exact) ?? LEVELS[LEVELS.length - 1],
  };
};

type LabelSide = "right" | "top" | "left" | "bottom";
interface Town {
  az: string;
  en: string;
  ru: string;
  x: number;
  y: number;
  side: LabelSide;
}

const town = (az: string, en: string, ru: string, x: number, y: number, side: LabelSide = "right"): Town => ({
  az, en, ru, x, y, side,
});

export const towns: Town[] = [
  town("Zaqatala", "Zagatala", "Загатала", 280, 36),
  town("Şəki", "Shaki", "Шеки", 394, 158),
  town("Qəbələ", "Gabala", "Габала", 499, 199, "top"),
  town("Qusar", "Gusar", "Гусар", 592, 103, "left"),
  town("Quba", "Guba", "Губа", 603, 117, "bottom"),
  town("Xudat", "Khudat", "Худат", 628, 54),
  town("Xaçmaz", "Khachmaz", "Хачмаз", 651, 93),
  town("Siyəzən", "Siyazan", "Сиазань", 697, 176),
  town("Sumqayıt", "Sumgait", "Сумгаит", 786, 272),
  town("Maştağa", "Mashtagha", "Маштага", 842, 282),
  town("Bakı", "Baku", "Баку", 822, 318, "bottom"),
  town("Ağstafa", "Aghstafa", "Агстафа", 124, 164),
  town("Qazax", "Gazakh", "Газах", 109, 171, "bottom"),
  town("Tovuz", "Tovuz", "Товуз", 149, 189),
  town("Şəmkir", "Shamkir", "Шамкир", 212, 227),
  town("Gəncə", "Ganja", "Гянджа", 267, 254),
  town("Gədəbəy", "Gadabay", "Гедабек", 176, 281),
  town("Goranboy", "Goranboy", "Геранбой", 258, 281, "bottom"),
  town("Mingəçevir", "Mingachevir", "Мингячевир", 373, 242),
  town("Yevlax", "Yevlakh", "Евлах", 388, 279),
  town("Naftalan", "Naftalan", "Нафталан", 337, 299),
  town("Tərtər", "Tartar", "Тертер", 355, 337),
  town("Göyçay", "Goychay", "Гёйчай", 480, 266),
  town("Kürdəmir", "Kurdamir", "Кюрдамир", 548, 330),
  town("Ağdam", "Aghdam", "Агдам", 349, 405),
  town("Xankəndi", "Khankendi", "Ханкенди", 332, 418),
  town("Şuşa", "Shusha", "Шуша", 320, 444),
  town("Laçın", "Lachin", "Лачин", 290, 480),
  town("Ağcabədi", "Aghjabadi", "Агджабеди", 434, 398),
  town("Beyləqan", "Beylagan", "Бейлаган", 458, 456),
  town("Sabirabad", "Sabirabad", "Сабирабад", 603, 402, "top"),
  town("Qazıməmməd", "Gazimammad", "Казимагомед", 676, 389, "top"),
  town("Ələt", "Alat", "Алят", 747, 407),
  town("Əli Bayramlı", "Ali Bayramli", "Али-Байрамлы", 675, 422),
  town("Salyan", "Salyan", "Сальян", 680, 481),
  town("Biləsuvar", "Bilasuvar", "Билясувар", 613, 516, "top"),
  town("Cəlilabad", "Jalilabad", "Джалилабад", 566, 554, "bottom"),
  town("Masallı", "Masally", "Масаллы", 634, 604, "left"),
  town("Yardımlı", "Yardimli", "Ярдымлы", 565, 634, "top"),
  town("Lerik", "Lerik", "Лерик", 590, 660, "top"),
  town("Lənkəran", "Lankaran", "Ленкорань", 662, 665),
  town("Astara", "Astara", "Астара", 668, 726),
  town("Şahbuz", "Shahbuz", "Шахбуз", 133, 524),
  town("Naxçıvan", "Nakhchivan", "Нахчыван", 102, 571),
  town("Ordubad", "Ordubad", "Ордубад", 200, 632, "top"),
  town("Şərur", "Sharur", "Шарур", 31, 493, "top"),
];

/** Where each contour's number is printed: [value, x, y]. */
export const contourLabels: [number, number, number][] = [
  [100, 378, 130], [80, 400, 205], [60, 468, 281], [60, 638, 165], [50, 672, 160], [50, 535, 319],
  [40, 648, 346], [30, 754, 341], [60, 195, 224], [80, 265, 320], [100, 284, 432], [40, 668, 547],
  [50, 638, 584], [60, 634, 635], [80, 646, 653], [100, 634, 706],
];
