import pg from 'pg';

const { Pool, types } = pg;
types.setTypeParser(1114, (value) => value);
types.setTypeParser(1082, (value) => value);

function getPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL environment variable is required.');
  }

  return globalThis.postgresPool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 10000
  });
}

export async function query(sql, params = []) {
  const { rows } = await getPool().query(sql, params);
  return rows;
}
