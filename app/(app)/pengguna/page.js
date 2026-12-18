import { redirect } from 'next/navigation';
import { requireUser, md5 } from '../../../lib/auth';
import { query } from '../../../lib/db';
import { msg } from '../../../lib/format';
import Nav from '../Nav';

export const metadata = { title: 'Kelola Pengguna - Alveric Hotel' };

const balik = (type, text) => redirect(msg('/pengguna', type, text));
const roles = ['admin', 'petugas', 'manager'];

async function tambah(formData) {
  'use server';
  const user = await requireUser();
  if (user.role !== 'admin') balik('err', 'Hanya admin yang boleh menambah akun');

  const nama = String(formData.get('nama') ?? '').trim();
  const username = String(formData.get('username') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  const role = String(formData.get('role') ?? '');

  if (!nama || nama.length > 100) balik('err', 'Nama wajib diisi dan maksimal 100 karakter');
  if (!/^[a-z0-9._-]{3,50}$/.test(username)) balik('err', 'Username harus 3–50 karakter: huruf, angka, titik, garis bawah, atau tanda hubung');
  if (password.length < 8 || password.length > 128) balik('err', 'Password harus 8–128 karakter');
  if (!roles.includes(role)) balik('err', 'Pilih role yang tersedia');

  try {
    await query('INSERT INTO users (nama,username,password,role) VALUES (?,?,?,?)',
      [nama, username, md5(password), role]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') balik('err', 'Username sudah digunakan');
    throw error;
  }

  balik('ok', `Akun ${username} berhasil ditambahkan`);
}

export default async function Pengguna({ searchParams }) {
  const user = await requireUser();
  const { ok, err } = await searchParams;

  if (user.role !== 'admin') {
    return (
      <>
        <h1>Kelola Pengguna</h1>
        <Nav role={user.role} />
        <div className="err">Halaman ini hanya dapat diakses oleh admin.</div>
      </>
    );
  }

  const users = await query('SELECT id,nama,username,role FROM users ORDER BY nama,username');

  return (
    <>
      <h1>Kelola Pengguna</h1>
      <Nav role={user.role} />
      {ok && <div className="okmsg">{ok}</div>}
      {err && <div className="err">{err}</div>}
      <form action={tambah} className="card row">
        <label>Nama lengkap<input name="nama" maxLength={100} autoComplete="name" required /></label>
        <label>Username<input name="username" minLength={3} maxLength={50} autoComplete="username" required /></label>
        <label>Password (minimal 8 karakter)<input name="password" type="password" minLength={8} maxLength={128} autoComplete="new-password" required /></label>
        <label>Role<select name="role" defaultValue="petugas">
          <option value="petugas">Petugas</option>
          <option value="manager">Manager</option>
          <option value="admin">Admin</option>
        </select></label>
        <button>Tambah Akun</button>
      </form>

      <div className="card scroll">
        <h2>Daftar Akun</h2>
        <table>
          <thead><tr><th>Nama</th><th>Username</th><th>Role</th></tr></thead>
          <tbody>{users.map((u) => (
            <tr key={u.id}>
              <td>{u.nama}</td><td>{u.username}</td><td><span className="badge">{u.role}</span></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
