import { SaveData } from './types';

const STORAGE_KEY = 'hukum_court_partners_v1';
const memoryFallback = new Map<string, string>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  roundsPlayed: 0,
  teamAWins: 0,
  teamBWins: 0,
  muted: false,
};

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE };
  }
  const obj = raw as Partial<SaveData>;
  return {
    schemaVersion: 1,
    roundsPlayed: Number.isFinite(obj.roundsPlayed) ? Math.max(0, Math.floor(obj.roundsPlayed!)) : 0,
    teamAWins: Number.isFinite(obj.teamAWins) ? Math.max(0, Math.floor(obj.teamAWins!)) : 0,
    teamBWins: Number.isFinite(obj.teamBWins) ? Math.max(0, Math.floor(obj.teamBWins!)) : 0,
    muted: typeof obj.muted === 'boolean' ? obj.muted : false,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const raw = await Promise.race([
        storage.get(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return sanitizeSave(raw);
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }

  try {
    const rawStr = window.localStorage.getItem(STORAGE_KEY);
    if (rawStr) {
      return sanitizeSave(JSON.parse(rawStr));
    }
  } catch {
    const mem = memoryFallback.get(STORAGE_KEY);
    if (mem) {
      try {
        return sanitizeSave(JSON.parse(mem));
      } catch {
        return { ...DEFAULT_SAVE };
      }
    }
  }

  return { ...DEFAULT_SAVE };
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const clean = sanitizeSave(data);
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await storage.set(STORAGE_KEY, clean);
      return;
    } catch {
      // fall through
    }
  }

  const serialized = JSON.stringify(clean);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    memoryFallback.set(STORAGE_KEY, serialized);
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [STORAGE_KEY]: sanitizeSave(getSnapshot()) }),
      { intervalMs: 15000 }
    );
  }
  return () => {};
}
