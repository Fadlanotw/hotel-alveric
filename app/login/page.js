import Link from 'next/link';
import { redirect } from 'next/navigation';
import { query } from '../../lib/db';
import { md5, createSession } from '../../lib/auth';

async function login(formData) {
  'use server';
  const username = String(formData.get('username') ?? '').trim().toLowerCase();
  // 1. Password yang diketik diubah menjadi hash MD5
  const hash = md5(String(formData.get('password') ?? ''));
  // 2. Hash dibandingkan dengan hash di database
  const [user] = await query('SELECT id FROM users WHERE username=$1 AND password=$2', [username, hash]);
  if (!user) redirect('/login?err=1');
  await createSession(user.id);
  redirect('/dashboard');
}

export const metadata = { title: 'Login - Alveric Hotel' };

export default async function Login({ searchParams }) {
  const { err } = await searchParams;
  return (
    <div className="hero">
      <div className="login card">
        <div className="crest"><i>A</i></div>
        <div className="stars">★ ★ ★ ★ ★</div>
        <h2>ALVERIC</h2>
        <div className="tag">Hotel &amp; Residence</div>
        {err && <div className="err">Username atau password salah</div>}
        <form action={login}>
          <input name="username" placeholder="Username" required autoFocus autoComplete="username" autoCapitalize="none" spellCheck={false} />
          <input name="password" type="password" placeholder="Password" required autoComplete="current-password" />
          <button>Masuk</button>
        </form>
        <p className="login-return">Ingin melihat website hotel? <Link href="/">Kembali ke beranda</Link></p>
      </div>
    </div>
  );
}
