/** One text in all languages: Russian, Azerbaijani, English. */
export type Texts = string[];
export type Translate = (texts: Texts) => string;

export interface PipeField {
  id: string;
  label: Texts;
  unit?: Texts;
  min?: number;
  max?: number;
  wide?: boolean;
  /** A field without a kind is a number. */
  kind?: 'select' | 'check' | 'points';
  opts?: [string, Texts][];
  cols?: Texts[];
  when?: (data: PipeData) => boolean;
}

export interface GroundPoint {
  x: number;
  z: number;
}

export type PipeValue = number | string | boolean | GroundPoint[];
export type PipeData = Record<string, PipeValue>;

/** The part of the uploaded DXF that is kept together with a saved pipe. */
export interface PipeSource {
  askPav?: boolean;
  [key: string]: unknown;
}

export interface PipeSection {
  station: number;
  bad?: boolean;
  d: PipeData;
}

export interface PipeResult {
  error?: undefined;
  warn: Texts[];
  [key: string]: unknown;
}

export interface PipeQuestion {
  id: string;
  q: Texts;
  hint?: Texts;
  opts: [PipeValue, Texts][];
  own?: boolean;
  /** Recalculates the values that depend on this answer. */
  after?: (data: PipeData) => PipeData;
}

export interface BillGroup {
  title: Texts;
  total?: boolean;
  rows: [Texts, Texts, number, number][];
}

export interface PipeView {
  title: Texts;
  main?: boolean;
  draw: (result: PipeResult, width: number, t: Translate) => { w: number; h: number; o: string };
}

export interface PipeWork {
  id: string;
  title: Texts;
  note: Texts;
  accept: Texts;
  none: Texts;
  pick: Texts;
  groups: { title: Texts; open?: boolean; fields: PipeField[] }[];
  sample: { name: Texts; data: PipeData };
  calc: (data: PipeData) => PipeResult | { error: Texts };
  keys: (result: PipeResult) => [Texts, string, Texts?][];
  drawings: PipeView[];
  bill: (result: PipeResult) => BillGroup[];
  info: (result: PipeResult) => Texts[];
  read: (entities: unknown[]) => PipeSection[];
  fill: (section: PipeSection) => PipeData;
  pack: (entities: unknown[], section: PipeSection) => PipeSource;
  ask: (data: PipeData, source: PipeSource) => PipeQuestion[];
  make: (data: PipeData, result: PipeResult, source: PipeSource | null, template: string) => string;
  ready: (source: PipeSource | null) => Texts | null;
  pickName: (section: PipeSection) => Texts;
  fileName: (data: PipeData) => string;
  objName: (data: PipeData) => Texts;
}

declare const work: PipeWork;
export default work;
