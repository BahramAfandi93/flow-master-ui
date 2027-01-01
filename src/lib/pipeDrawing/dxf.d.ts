/** Throws an Error with the message 'binary', 'dwg' or 'notdxf' when the file is not a text DXF. */
export function decode(buffer: ArrayBuffer): string;
export function parse(text: string): { layers: Record<string, number>; ents: unknown[] };
