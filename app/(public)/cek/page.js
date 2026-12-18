import { redirect } from 'next/navigation';
import { query } from '../../../lib/db';
import { rupiah } from '../../../lib/format';
import { tgl, malam } from '../../../lib/booking';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Cek Reservasi - Alveric Hotel' };

async function batal(formData) {
  'use server';
  const kode = String(formData.get('kode')), email = String(formData.get('email'));
  await query("UPDATE reservasi SET status='batal' WHERE kode=$1 AND email=$2 AND status IN ('menunggu','dikonfirmasi')", [kode, email]);
  redirect(`/cek?kode=${kode}&email=${encodeURIComponent(email)}&dibatalkan=1`);
}

export default async function Cek({ searchParams }) {
  const { kode = '', email = '', baru, dibatalkan } = await searchParams;
  let r;
  if (kode && email) [r] = await query(`SELECT r.*, k.nomor, k.tipe FROM reservasi r JOIN kamar k ON k.id=r.kamar_id
    WHERE r.kode=$1 AND r.email=$2`, [kode.trim().toUpperCase(), email.trim()]);
  return (
    <div className="sec-pub kecil">
      <h2>Cek Reservasi</h2>
      {baru && r && <div className="okmsg">Reservasi berhasil dibuat. Simpan kode <b>{r.kode}</b> untuk mengecek atau membatalkan pesanan.</div>}
      {dibatalkan && <div className="okmsg">Reservasi dibatalkan.</div>}
      {kode && email && !r && <div className="err">Reservasi tidak ditemukan. Periksa kode dan email Anda.</div>}
      <form className="card row">
        <label>Kode reservasi<input name="kode" defaultValue={kode} placeholder="ALV-XXXXXX" required /></label>
        <label>Email<input name="email" type="email" defaultValue={email} required /></label>
        <button>Cari</button>
      </form>
      {r && (
        <div className="card">
          <h3>{r.kode} <span className={`badge ${r.status}`}>{r.status.replace('_', '-')}</span></h3>
          <table><tbody>
            <tr><th>Tamu</th><td>{r.nama_tamu} ({r.jumlah_tamu} orang)</td></tr>
            <tr><th>Kamar</th><td>{r.nomor} - {r.tipe}</td></tr>
            <tr><th>Menginap</th><td>{tgl(r.check_in)} – {tgl(r.check_out)} ({malam(r.check_in, r.check_out)} malam)</td></tr>
            <tr><th>Total</th><td>{rupiah(r.total)}</td></tr>
            <tr><th>Metode pembayaran</th><td>{{ tunai: 'Tunai', transfer: 'Transfer bank', kartu: 'Kartu debit/kredit' }[r.metode_pembayaran] ?? 'Tunai'}</td></tr>
          </tbody></table>
          {['menunggu', 'dikonfirmasi'].includes(r.status) && (
            <form action={batal} style={{ marginTop: 14 }}>
              <input type="hidden" name="kode" value={r.kode} /><input type="hidden" name="email" value={r.email} />
              <button className="bad">Batalkan Reservasi</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
