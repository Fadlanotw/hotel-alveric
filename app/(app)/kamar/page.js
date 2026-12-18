import { redirect } from 'next/navigation';
import { requireUser } from '../../../lib/auth';
import { query } from '../../../lib/db';
import { rupiah, msg } from '../../../lib/format';
import Hapus from '../Hapus';
import Go from '../Go';
import Nav from '../Nav';

export const metadata = { title: 'Data Kamar - Alveric Hotel' };

const balik = (type, text) => redirect(msg('/kamar', type, text));
const cekStatus = (v) => (v === 'terisi' ? 'terisi' : 'tersedia');

async function simpan(formData) {
  'use server';
  const user = await requireUser();
  if (user.role !== 'admin') balik('err', 'Anda tidak punya izin untuk aksi ini');
  const id = Number(formData.get('id')) || 0;
  const nomor = String(formData.get('nomor') ?? '').trim();
  const tipe = String(formData.get('tipe') ?? '');
  const harga = parseInt(formData.get('harga'), 10);
  const data = [nomor, tipe, harga, cekStatus(formData.get('status'))];
  if (!nomor || !tipe || !(harga > 0)) balik('err', 'Nomor, tipe, dan harga wajib diisi');
  try {
    if (id) await query('UPDATE kamar SET nomor=$1, tipe=$2, harga=$3, status=$4 WHERE id=$5', [...data, id]);
    else await query('INSERT INTO kamar (nomor,tipe,harga,status) VALUES ($1,$2,$3,$4)', data);
  } catch (x) {
    if (x.code !== '23505') throw x;
    balik('err', 'Nomor kamar sudah ada');
  }
  balik('ok', id ? 'Kamar diperbarui' : 'Kamar ditambahkan');
}

async function ubahStatus(formData) {
  'use server';
  const user = await requireUser();
  if (user.role === 'manager') balik('err', 'Anda tidak punya izin untuk aksi ini');
  await query('UPDATE kamar SET status=$1 WHERE id=$2', [cekStatus(formData.get('status')), Number(formData.get('id'))]);
  balik('ok', 'Status kamar diperbarui');
}

async function hapus(formData) {
  'use server';
  const user = await requireUser();
  if (user.role !== 'admin') balik('err', 'Anda tidak punya izin untuk aksi ini');
  await query('DELETE FROM kamar WHERE id=$1', [Number(formData.get('id'))]);
  balik('ok', 'Kamar dihapus');
}

export default async function Kamar({ searchParams }) {
  const { role } = await requireUser();
  const { ok, err, edit } = await searchParams;
  const admin = role === 'admin';
  const rows = await query('SELECT * FROM kamar ORDER BY nomor');
  const lama = admin ? rows.find((k) => k.id === Number(edit)) : undefined;

  return (
    <>
      <h1>Data Kamar</h1>
      <Nav role={role} />
      {ok && <div className="okmsg">{ok}</div>}
      {err && <div className="err">{err}</div>}
      {admin && (
        <form action={simpan} className="card row" key={lama?.id ?? 'baru'}>
          <input type="hidden" name="id" value={lama?.id ?? ''} />
          <label>Nomor kamar<input name="nomor" maxLength={10} defaultValue={lama?.nomor} required /></label>
          <label>Tipe<select name="tipe" defaultValue={lama?.tipe}>
            <option>Standard</option><option>Deluxe</option><option>Suite</option></select></label>
          <label>Harga per malam<input name="harga" type="number" min="1" defaultValue={lama?.harga} required /></label>
          <label>Status<select name="status" defaultValue={lama?.status}>
            <option>tersedia</option><option>terisi</option></select></label>
          <button>{lama ? 'Simpan Perubahan' : 'Tambah Kamar'}</button>
          {lama && <Go href="/kamar" className="sec">Batal</Go>}
        </form>
      )}
      <div className="card scroll">
        <table>
          <thead><tr><th>Nomor</th><th>Tipe</th><th>Harga</th><th>Status</th>{role !== 'manager' && <th>Aksi</th>}</tr></thead>
          <tbody>
            {rows.map((k) => (
              <tr key={k.id}>
                <td>{k.nomor}</td><td>{k.tipe}</td><td>{rupiah(k.harga)}</td>
                <td><span className={`badge ${k.status}`}>{k.status}</span></td>
                {role !== 'manager' && <td>
                  {admin && (
                    <form action={hapus}>
                      <Go href={`/kamar?edit=${k.id}`} className="sec">Edit</Go>{' '}
                      <input type="hidden" name="id" value={k.id} />
                      <Hapus tanya={`Hapus kamar ${k.nomor}?`} />
                    </form>
                  )}
                  {role === 'petugas' && (
                    <form action={ubahStatus}>
                      <input type="hidden" name="id" value={k.id} />
                      <select name="status" defaultValue={k.status} key={k.status}>
                        <option>tersedia</option><option>terisi</option></select>{' '}
                      <button>Simpan</button>
                    </form>
                  )}
                </td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
