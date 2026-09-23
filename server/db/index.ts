import { Pool, PoolConfig } from 'pg';
import fs from 'fs';
import path from 'path';

let pool: Pool | null = null;
let isConnected = false;
let lastDbError: string | null = null;

export function getDatabasePool(): Pool | null {
  if (pool) return pool;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    lastDbError = 'DATABASE_URL environment variable is not defined';
    return null;
  }

  try {
    const config: PoolConfig = {
      connectionString,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
      ssl: connectionString.includes('supabase.co') || connectionString.includes('sslmode=require') 
        ? { rejectUnauthorized: false } 
        : undefined
    };

    pool = new Pool(config);

    pool.on('error', (err) => {
      console.error('PostgreSQL unexpected pool error:', err.message);
      isConnected = false;
      lastDbError = err.message;
    });

    return pool;
  } catch (err: any) {
    lastDbError = err.message;
    return null;
  }
}

export async function query<T = any>(text: string, params: any[] = []): Promise<T[]> {
  const p = getDatabasePool();
  if (!p) {
    throw new Error(lastDbError || 'Database connection pool unavailable');
  }

  const client = await p.connect();
  try {
    const start = Date.now();
    const res = await client.query(text, params);
    const duration = Date.now() - start;
    if (duration > 1000) {
      console.warn(`Slow PostgreSQL query (${duration}ms):`, text.substring(0, 80));
    }
    isConnected = true;
    lastDbError = null;
    return res.rows as T[];
  } catch (err: any) {
    lastDbError = err.message;
    throw err;
  } finally {
    client.release();
  }
}

export async function initDatabase(): Promise<{ success: boolean; message: string }> {
  const p = getDatabasePool();
  if (!p) {
    console.warn('PostgreSQL: DATABASE_URL not set or invalid. Running in resilient cached memory mode.');
    return { success: false, message: lastDbError || 'DATABASE_URL not set' };
  }

  try {
    const testRes = await p.query('SELECT 1 as alive');
    if (testRes.rows.length > 0) {
      isConnected = true;
      lastDbError = null;
      console.log('PostgreSQL database connected successfully.');

      // Run schema initialization
      const schemaPath = path.join(__dirname, 'satellite_schema.sql');
      if (fs.existsSync(schemaPath)) {
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');
        await p.query(schemaSql);
        console.log('Satellite database schema verified and initialized.');
      }
      return { success: true, message: 'Database initialized successfully' };
    }
    return { success: false, message: 'No rows returned on ping' };
  } catch (err: any) {
    isConnected = false;
    lastDbError = err.message;
    console.warn('PostgreSQL database connection check failed:', err.message);
    return { success: false, message: err.message };
  }
}

export function getDatabaseHealth() {
  return {
    connected: isConnected,
    error: lastDbError,
    activeConnections: pool ? pool.totalCount : 0,
    idleConnections: pool ? pool.idleCount : 0
  };
}
