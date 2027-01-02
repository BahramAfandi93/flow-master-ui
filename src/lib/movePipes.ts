const OLD_KEY = 'flowmaster-pipe-objects';
const MOVED_KEY = 'flowmaster-pipe-moved';
/** Where public/pipe-app keeps its saved objects, see mesto.js there. */
const NEW_KEY = 'road-objects-v1';

interface OldPipe {
  id?: unknown;
  name?: unknown;
  data?: unknown;
  src?: unknown;
  at?: unknown;
}

/**
 * Copies pipes saved by the previous pipe drawing page into the list of the new one.
 * Runs once per browser. The old list is not changed.
 */
export const movePipes = (): void => {
  try {
    if (localStorage.getItem(MOVED_KEY)) return;
    const old: unknown = JSON.parse(localStorage.getItem(OLD_KEY) ?? '[]');
    const pipes = (Array.isArray(old) ? old : []) as (OldPipe | null)[];
    const objects = JSON.parse(localStorage.getItem(NEW_KEY) ?? '{}');
    pipes.forEach((pipe, index) => {
      if (!pipe || typeof pipe.name !== 'string' || !pipe.data || typeof pipe.data !== 'object') return;
      const id = typeof pipe.id === 'string' && pipe.id ? pipe.id : `old${index}`;
      if (objects[id]) return;
      objects[id] = {
        work: 'rabota-1',
        name: pipe.name,
        // The previous page had only the 500 mm pipe
        data: { dn: '500', ...pipe.data },
        src: typeof pipe.src === 'string' ? pipe.src : JSON.stringify(pipe.src ?? null),
        at: String(pipe.at ?? ''),
      };
    });
    if (pipes.length) localStorage.setItem(NEW_KEY, JSON.stringify(objects));
    localStorage.setItem(MOVED_KEY, '1');
  } catch (error) {
    // No storage or no room: the old list stays, and the next visit tries again
    console.error('Saved pipes were not moved:', error);
  }
};
