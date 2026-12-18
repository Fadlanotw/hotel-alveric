import { redirect } from 'next/navigation';
import { requireUser } from '../../../lib/auth';
import { query } from '../../../lib/db';
import { rupiah, msg } from '../../../lib/format';
import { tgl } from '../../../lib/booking';
import Hapus from '../Hapus';
import Nav from '../Nav';

export const metadata = { title: 'Reservasi - Alveric Hotel' };

const balik = (type, text) => redirect(msg('/reservasi', type, text));
const status = { konfirmasi: 'dikonfirmasi', checkin: 'check_in', checkout: 'check_out', batal: 'batal' };
// Tombol aksi yang tersedia untuk tiap status
const aksi = {
  menunggu: [['konfirmasi', 'Konfirmasi'], ['batal', 'Batal']],
  dikonfirmasi: [['checkin', 'Check-in'], ['batal', 'Batal']],
  check_in: [['checkout', 'Check-out']]
};

async function ubah(formData) {
  'use server';
  const user = await requireUser();
  const id = Number(formData.get('id'));
  const rawAksi = formData.get('aksi');
  const a = typeof rawAksi === 'string' ? rawAksi : '';
  if (!Number.isInteger(id) || id < 1) balik('err', 'Reservasi tidak valid');
  if (a === 'hapus') {
    if (user.role !== 'admin') balik('err', 'Hanya admin yang boleh menghapus reservasi');
    await query('DELETE FROM reservasi WHERE id=$1', [id]);
    balik('ok', 'Reservasi dihapus');
  }
  if (user.role !== 'petugas') balik('err', 'Hanya petugas yang boleh memproses reservasi');
  if (!Object.prototype.hasOwnProperty.call(status, a)) balik('err', 'Aksi tidak dikenal');
  const [r] = await query('SELECT kamar_id FROM reservasi WHERE id=$1', [id]);
  if (!r) balik('err', 'Reservasi tidak ditemukan');
  await query('UPDATE reservasi SET status=$1 WHERE id=$2', [status[a], id]);
  if (a === 'checkin') await query("UPDATE kamar SET status='terisi' WHERE id=$1", [r.kamar_id]);
  if (a === 'checkout') await query("UPDATE kamar SET status='tersedia' WHERE id=$1", [r.kamar_id]);
  balik('ok', 'Status reservasi diperbarui');
}

export default async function Reservasi({ searchParams }) {
  const { role } = await requireUser();
  const { ok, err } = await searchParams;
  const rows = await query(`SELECT r.*, k.nomor FROM reservasi r JOIN kamar k ON k.id=r.kamar_id ORDER BY r.id DESC`);
  return (
    <>
      <h1>Reservasi</h1>
      <Nav role={role} />
      {ok && <div className="okmsg">{ok}</div>}
      {err && <div className="err">{err}</div>}
      <div className="card scroll">
        <table>
          <thead><tr><th>Kode</th><th>Tamu</th><th>Kamar</th><th>Menginap</th><th>Total</th><th>Status</th>{role !== 'manager' && <th>Aksi</th>}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.kode}</td>
                <td>{r.nama_tamu}<br /><small className="muted">{r.telepon}</small></td>
                <td>{r.nomor}</td>
                <td>{tgl(r.check_in)} – {tgl(r.check_out)}</td>
                <td>{rupiah(r.total)}</td>
                <td><span className={`badge ${r.status}`}>{r.status.replace('_', '-')}</span></td>
                {role !== 'manager' && <td>
                  <div className="reservation-actions">
                    {role === 'petugas' && (aksi[r.status] ?? []).map(([v, t]) => (
                      <form action={ubah} key={v}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="aksi" value={v} />
                        <button className={v === 'batal' ? 'bad' : ''}>{t}</button>
                      </form>
                    ))}
                    {role === 'admin' && (
                      <form action={ubah}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="aksi" value="hapus" />
                        <Hapus tanya={`Hapus reservasi ${r.kode}?`} />
                      </form>
                    )}
                  </div>
                </td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
