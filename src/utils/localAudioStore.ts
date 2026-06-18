/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const DB_NAME = 'phone-recordings-db';
const STORE_NAME = 'recordings';
const DB_VERSION = 1;

function getDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      reject(request.error || new Error('فشل فتح قاعدة بيانات التسجيلات'));
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onupgradeneeded = (event) => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
  });
}

/**
 * Saves a local recording file for a specific custom reciter and surah ID.
 */
export async function saveLocalRecording(reciterId: string, surahId: number, file: Blob): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const key = `${reciterId}_${surahId}`;
    
    const request = store.put(file, key);

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = () => {
      reject(request.error || new Error('فشل حفظ ملف التسجيل الصوتي'));
    };
  });
}

/**
 * Retrieves a local recording file for a specific custom reciter and surah ID.
 */
export async function getLocalRecording(reciterId: string, surahId: number): Promise<Blob | null> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const key = `${reciterId}_${surahId}`;

    const request = store.get(key);

    request.onsuccess = () => {
      resolve(request.result || null);
    };

    request.onerror = () => {
      reject(request.error || new Error('فشل جلب ملف التسجيل الصوتي'));
    };
  });
}

/**
 * Deletes a local recording file for a specific custom reciter and surah ID.
 */
export async function deleteLocalRecording(reciterId: string, surahId: number): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const key = `${reciterId}_${surahId}`;

    const request = store.delete(key);

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = () => {
      reject(request.error || new Error('فشل حذف ملف التسجيل الصوتي'));
    };
  });
}

/**
 * Lists all surah IDs that have local recordings under a specific custom reciter.
 */
export async function listLocalRecordingsForReciter(reciterId: string): Promise<number[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    
    const request = store.getAllKeys();

    request.onsuccess = () => {
      const keys = request.result as string[];
      const prefix = `${reciterId}_`;
      const surahIds = keys
        .filter(key => key.startsWith(prefix))
        .map(key => parseInt(key.replace(prefix, ''), 10))
        .filter(id => !isNaN(id));
      resolve(surahIds);
    };

    request.onerror = () => {
      reject(request.error || new Error('فشل جلب قائمة السور المسجلة'));
    };
  });
}

/**
 * Deletes all local recordings associated with a specific custom reciter.
 */
export async function deleteAllRecordingsForReciter(reciterId: string): Promise<void> {
  const db = await getDB();
  const keys = await new Promise<string[]>((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAllKeys();
    request.onsuccess = () => resolve(request.result as string[]);
    request.onerror = () => reject(request.error);
  });

  const prefix = `${reciterId}_`;
  const keysToDelete = keys.filter(key => key.startsWith(prefix));

  if (keysToDelete.length === 0) return;

  const transaction = db.transaction(STORE_NAME, 'readwrite');
  const store = transaction.objectStore(STORE_NAME);

  for (const key of keysToDelete) {
    store.delete(key);
  }

  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error('فشل حذف تسجيلات القارئ'));
  });
}
