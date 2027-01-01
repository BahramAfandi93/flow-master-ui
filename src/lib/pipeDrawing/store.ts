import work, { PipeData, PipeField, PipeResult, PipeSource, PipeValue } from './work';

/** What the user typed: numbers stay text until they are parsed. */
export type FormPoint = { x: string | number; z: string | number };
export type FormValue = string | number | boolean | FormPoint[];
export type FormData = Record<string, FormValue>;

export interface SavedPipe {
  id: string;
  name: string;
  data: FormData;
  src: PipeSource | null;
  at: string;
}

export interface Draft {
  id: string;
  name: string;
  data: FormData;
  step: 'file' | 'pick' | 'ask' | 'done';
  question: number;
  /** Ids of the questions that already have an answer. */
  seen: string[];
  src: PipeSource | null;
}

export type FieldError = { kind: 'number' | 'points' } | { kind: 'range'; min: number; max: number };

const OBJECTS_KEY = 'flowmaster-pipe-objects';
const DRAFT_KEY = 'flowmaster-pipe-draft';

export const fields: PipeField[] = work.groups.flatMap((group) => group.fields);

const copy = <T,>(value: T): T => JSON.parse(JSON.stringify(value));

export const toNumber = (value: unknown): number => {
  const text = String(value ?? '').replace(/\s/g, '').replace(',', '.').replace('−', '-');
  return /^-?(\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : NaN;
};

export const isShown = (field: PipeField, data: PipeData): boolean => !field.when || field.when(data);

/** Keeps only known fields of the right type, so an old or foreign file cannot break the page. */
export const cleanData = (raw: unknown): FormData => {
  const source = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const result: FormData = {};
  for (const field of fields) {
    const value = source[field.id];
    const fallback = copy(work.sample.data[field.id]) as FormValue;
    if (field.kind === 'points') {
      result[field.id] = Array.isArray(value)
        ? value.map((point) => ({ x: point?.x ?? '', z: point?.z ?? '' }))
        : fallback;
    } else if (field.kind === 'check') {
      result[field.id] = typeof value === 'boolean' ? value : fallback;
    } else if (field.kind === 'select') {
      result[field.id] = field.opts.some(([id]) => id === value) ? (value as string) : fallback;
    } else {
      result[field.id] = typeof value === 'number' || typeof value === 'string' ? value : fallback;
    }
  }
  return result;
};

export const parseForm = (form: FormData): { data: PipeData; errors: Record<string, FieldError> } => {
  const data: PipeData = {};
  const errors: Record<string, FieldError> = {};
  for (const field of fields) {
    const value = form[field.id];
    if (field.kind === 'points') {
      const points = (value as FormPoint[]).map((point) => ({ x: toNumber(point.x), z: toNumber(point.z) }));
      points.forEach((point, i) => {
        if (!isFinite(point.x) || !isFinite(point.z)) errors[`${field.id}${i}`] = { kind: 'number' };
      });
      if (points.length < 2) errors[field.id] = { kind: 'points' };
      data[field.id] = points;
    } else {
      data[field.id] = field.kind ? (value as PipeValue) : toNumber(value);
    }
  }
  for (const field of fields) {
    if (field.kind) continue;
    const value = data[field.id] as number;
    if (!isShown(field, data)) {
      if (!isFinite(value)) data[field.id] = work.sample.data[field.id];
    } else if (!isFinite(value)) {
      errors[field.id] = { kind: 'number' };
    } else if (value < field.min || value > field.max) {
      errors[field.id] = { kind: 'range', min: field.min, max: field.max };
    }
  }
  return { data, errors };
};

export const newDraft = (name: string): Draft => ({
  id: '',
  name,
  data: cleanData(null),
  step: 'file',
  question: 0,
  seen: [],
  src: null,
});

const readJson = (key: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};

const cleanSource = (raw: unknown): PipeSource | null => {
  const source = raw as PipeSource | null;
  return source && typeof source === 'object' && Array.isArray(source.E) ? source : null;
};

const cleanPipe = (raw: unknown): SavedPipe | null => {
  const pipe = raw as Record<string, unknown> | null;
  if (!pipe || typeof pipe !== 'object' || typeof pipe.name !== 'string' || !pipe.data) return null;
  let src = pipe.src;
  // The original package stored the source as JSON text
  if (typeof src === 'string') {
    try {
      src = JSON.parse(src);
    } catch {
      src = null;
    }
  }
  return {
    id: typeof pipe.id === 'string' && pipe.id ? pipe.id : newId(),
    name: pipe.name.slice(0, 80),
    data: cleanData(pipe.data),
    src: cleanSource(src),
    at: String(pipe.at ?? ''),
  };
};

export const newId = (): string => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const loadPipes = (): SavedPipe[] => {
  const raw = readJson(OBJECTS_KEY);
  return Array.isArray(raw) ? raw.map(cleanPipe).filter(Boolean) : [];
};

/** Throws when the browser has no room left or blocks storage. */
export const storePipes = (pipes: SavedPipe[]): void => localStorage.setItem(OBJECTS_KEY, JSON.stringify(pipes));

export const loadDraft = (name: string): Draft => {
  const raw = readJson(DRAFT_KEY) as Draft | null;
  if (!raw || typeof raw !== 'object') return newDraft(name);
  const src = cleanSource(raw.src);
  const resumable = raw.step === 'done' || (raw.step === 'ask' && src);
  if (!resumable) return newDraft(name);
  return {
    id: String(raw.id ?? ''),
    name: String(raw.name ?? name),
    data: cleanData(raw.data),
    step: raw.step,
    question: Number.isInteger(raw.question) ? Math.max(0, raw.question) : 0,
    seen: Array.isArray(raw.seen) ? raw.seen : [],
    src,
  };
};

export const storeDraft = (draft: Draft): void => {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // The page still works, the draft is just not remembered
  }
};

/** Same format as the original package, so its exported lists can be loaded here. */
export const pipesToFile = (pipes: SavedPipe[]): string =>
  JSON.stringify({
    road: 1,
    objects: pipes.map(({ name, data, src, at }) => ({ work: work.id, name, data, src: JSON.stringify(src), at })),
  });

/** Returns null when the file is not a list of pipes. */
export const pipesFromFile = (text: string): SavedPipe[] | null => {
  try {
    const objects = JSON.parse(text).objects as { work?: string }[];
    const pipes = objects
      .filter((item) => item?.work === work.id)
      .map((item) => cleanPipe({ ...item, id: '' }))
      .filter(Boolean);
    return pipes.length ? pipes : null;
  } catch {
    return null;
  }
};

export const downloadFile = (name: string, content: string, type: string): void => {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
};

/** Builds the DXF and downloads it. The sheet template is loaded only when it is needed. */
export const downloadDxf = async (data: PipeData, result: PipeResult, src: PipeSource | null): Promise<string> => {
  const { default: template } = await import('./template.txt?raw');
  const name = `${work.fileName(data)}.dxf`;
  downloadFile(name, work.make(data, result, src, template), 'application/dxf');
  return name;
};
