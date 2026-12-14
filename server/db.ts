import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL;
const poolSize = Number.parseInt(process.env.DATABASE_POOL_SIZE || '10', 10);

if (!connectionString) {
  throw new Error('DATABASE_URL is required. Configure it in the server environment.');
}
if (!Number.isInteger(poolSize) || poolSize < 1 || poolSize > 50) {
  throw new Error('DATABASE_POOL_SIZE must be an integer between 1 and 50.');
}

export const pool = new Pool({
  connectionString,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : false,
  max: poolSize,
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
});
