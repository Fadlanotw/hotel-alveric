// Sesi login: cookie berisi id pengguna yang ditandatangani
import crypto from 'crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { query } from './db';

const secret = globalThis.secret ??= process.env.SESSION_SECRET || crypto.randomBytes(32);
const sign = (id) => crypto.createHmac('sha256', secret).update(String(id)).digest('hex');
export const md5 = (text) => crypto.createHash('md5').update(text).digest('hex');

export async function createSession(id) {
  (await cookies()).set('sesi', `${id}.${sign(id)}`, { httpOnly: true, sameSite: 'lax' });
}

export async function destroySession() {
  (await cookies()).delete('sesi');
}

export async function requireUser() {
  const [id, mac] = ((await cookies()).get('sesi')?.value ?? '').split('.');
  if (id && mac === sign(id)) {
    const [user] = await query('SELECT id, nama, role FROM users WHERE id=$1', [id]);
    if (user) return user;
  }
  redirect('/login');
}
