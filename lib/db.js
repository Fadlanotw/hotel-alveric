// Default: MySQL Laragon. Untuk Railway, isi lewat environment variable
import mysql from 'mysql2/promise';

const pool = globalThis.pool ??= mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hotel_uprak',
  dateStrings: true
});

export async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}
