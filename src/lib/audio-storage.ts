import { openDB, DBSchema, IDBPDatabase } from 'idb';

const DB_NAME = 'homevoice-db';
const DB_VERSION = 1;
const STORE_NAME = 'audio';
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export interface StoredAudio {
  id: 'primary';
  blob: Blob;
  filename: string;
  mimeType: string;
  duration: number;
  uploadedAt: Date;
}

interface HomeVoiceDB extends DBSchema {
  [STORE_NAME]: {
    key: string;
    value: StoredAudio;
  };
}

let dbPromise: Promise<IDBPDatabase<HomeVoiceDB>> | null = null;

function getDB(): Promise<IDBPDatabase<HomeVoiceDB>> {
  if (!dbPromise) {
    dbPromise = openDB<HomeVoiceDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export async function initDB(): Promise<void> {
  await getDB();
}

export class AudioStorageError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'AudioStorageError';
  }
}

function getAudioDuration(blob: Blob): Promise<number> {
  return new Promise((resolve, reject) => {
    const audio = new Audio();
    const url = URL.createObjectURL(blob);

    audio.addEventListener('loadedmetadata', () => {
      URL.revokeObjectURL(url);
      resolve(audio.duration);
    });

    audio.addEventListener('error', () => {
      URL.revokeObjectURL(url);
      reject(new AudioStorageError('Failed to load audio file', 'INVALID_AUDIO'));
    });

    audio.src = url;
  });
}

export async function saveAudio(file: File): Promise<StoredAudio> {
  // Validate file size
  if (file.size > MAX_FILE_SIZE) {
    throw new AudioStorageError(
      `File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit`,
      'FILE_TOO_LARGE'
    );
  }

  // Validate file type
  if (!file.type.startsWith('audio/')) {
    throw new AudioStorageError(
      'Invalid file type. Please upload an audio file.',
      'INVALID_TYPE'
    );
  }

  // Get audio duration
  const duration = await getAudioDuration(file);

  const storedAudio: StoredAudio = {
    id: 'primary',
    blob: file,
    filename: file.name,
    mimeType: file.type,
    duration,
    uploadedAt: new Date(),
  };

  const db = await getDB();
  await db.put(STORE_NAME, storedAudio);

  return storedAudio;
}

export async function getAudio(): Promise<StoredAudio | undefined> {
  const db = await getDB();
  return db.get(STORE_NAME, 'primary');
}

export async function deleteAudio(): Promise<void> {
  const db = await getDB();
  await db.delete(STORE_NAME, 'primary');
}

export async function hasAudio(): Promise<boolean> {
  const audio = await getAudio();
  return audio !== undefined;
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}
