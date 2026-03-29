import { openDB } from 'idb';

const DB_NAME = 'fairway-tracker';
const DB_VERSION = 1;

let dbPromise;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('rounds')) {
          const roundStore = db.createObjectStore('rounds', { keyPath: 'id' });
          roundStore.createIndex('date', 'date');
          roundStore.createIndex('courseId', 'courseId');
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      },
    });
  }
  return dbPromise;
}

export async function saveRound(round) {
  const db = await getDB();
  await db.put('rounds', round);
}

export async function getRound(id) {
  const db = await getDB();
  return db.get('rounds', id);
}

export async function getAllRounds() {
  const db = await getDB();
  const rounds = await db.getAll('rounds');
  return rounds.sort((a, b) => new Date(b.date) - new Date(a.date));
}

export async function deleteRound(id) {
  const db = await getDB();
  await db.delete('rounds', id);
}

export async function getSetting(key) {
  const db = await getDB();
  const row = await db.get('settings', key);
  return row?.value;
}

export async function setSetting(key, value) {
  const db = await getDB();
  await db.put('settings', { key, value });
}
