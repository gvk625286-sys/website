import { getDb } from '../src/lib/db';
console.log('HIVE database is seeded automatically on first API/SSR request. Path:', process.env.DATABASE_PATH || './data/hive.db');
const db = getDb();
console.log('Tables ready:', db.prepare("SELECT COUNT(*) AS count FROM sqlite_master WHERE type='table'").get());
