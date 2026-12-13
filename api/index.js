import { createDb } from '../server/db.js';
import { buildApp } from '../server/app.js';

const dbPath = process.env.DATABASE_PATH || '/tmp/cute-qubit.db';
let cachedApp;

export default function handler(req, res) {
  if (!cachedApp) {
    const db = createDb(dbPath);
    cachedApp = buildApp({ db, isProduction: true });
  }
  return cachedApp(req, res);
}
