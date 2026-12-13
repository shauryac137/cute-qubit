import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDb } from './db.js';
import { buildApp } from './app.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  process.loadEnvFile(envPath);
}
const dbPath = process.env.DATABASE_PATH || path.join(__dirname, 'data', 'app.db');
const port = Number(process.env.PORT || 3001);
const db = createDb(dbPath);
const app = buildApp({ db, isProduction: process.env.NODE_ENV === 'production' });

app.listen(port, () => {
  console.log(`[cute-qubit] API listening on http://localhost:${port}`);
  console.log(`[cute-qubit] Database: ${dbPath}`);
});