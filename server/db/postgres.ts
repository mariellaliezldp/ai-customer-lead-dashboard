import pg from 'pg';
const { Pool } = pg;

let pool: pg.Pool | null = null;
let isPostgresConnected = false;

export function getPostgresPool(): pg.Pool | null {
  if (pool) return pool;

  const connectionString = process.env.DATABASE_URL;
  const host = process.env.SQL_HOST;
  const user = process.env.SQL_USER;
  const password = process.env.SQL_PASSWORD;
  const database = process.env.SQL_DB_NAME;
  const port = process.env.SQL_PORT ? parseInt(process.env.SQL_PORT, 10) : 5432;

  if (connectionString || (host && user && database)) {
    try {
      pool = connectionString
        ? new Pool({ connectionString, connectionTimeoutMillis: 5000 })
        : new Pool({
            host,
            user,
            password,
            database,
            port,
            max: 10,
            connectionTimeoutMillis: 5000,
          });

      pool.on('error', (err) => {
        console.error('PostgreSQL idle client error:', err.message);
      });

      return pool;
    } catch (err) {
      console.warn('Failed to initialize PostgreSQL pool, falling back to local store:', err);
      return null;
    }
  }

  return null;
}

export async function checkDatabaseConnection(): Promise<{ isPostgres: boolean; message: string }> {
  const p = getPostgresPool();
  if (!p) {
    return {
      isPostgres: false,
      message: 'Running in Local Storage mode (Set SQL_HOST or DATABASE_URL for PostgreSQL)',
    };
  }

  try {
    const client = await p.connect();
    try {
      await client.query('SELECT 1');
      isPostgresConnected = true;
      return { isPostgres: true, message: 'Connected to PostgreSQL database' };
    } finally {
      client.release();
    }
  } catch (err) {
    isPostgresConnected = false;
    return {
      isPostgres: false,
      message: `PostgreSQL connection unavailable (${(err as Error).message}), fallback enabled`,
    };
  }
}
