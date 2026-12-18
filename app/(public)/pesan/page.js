import Link from 'next/link';
import { redirect } from 'next/navigation';
import { query } from '../../../lib/db';
import { rupiah } from '../../../lib/format';
import { INFO, hariIni, tglValid, malam, kodeBaru, kamarTersedia, tgl } from '../../../lib/booking';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Pesan Kamar - Alveric Hotel' };

async function pesan(formData) {
  'use server';
  const f = (k) => String(formData.get(k) ?? '').trim();
  const masuk = f('in'), keluar = f('out'), kamarId = Number(f('kamar')), tamu = Math.min(Math.max(parseInt(f('tamu'), 10) || 1, 1), 6);
  const nama = f('nama'), email = f('email'), telp = f('telepon'), minta = f('permintaan').slice(0, 255);
  const metode = f('metode_pembayaran');
  const back = (t) => redirect(`/pesan?in=${masuk}&out=${keluar}&tamu=${tamu}&kamar=${kamarId}&metode=${encodeURIComponent(metode)}&err=${encodeURIComponent(t)}`);
  if (!tglValid(masuk) || !tglValid(keluar) || masuk < hariIni() || keluar <= masuk) back('Tanggal tidak valid');
  if (!nama || !/^\S+@\S+\.\S+$/.test(email) || !telp) back('Nama, email yang valid, dan telepon wajib diisi');
  if (!['tunai', 'transfer', 'kartu'].includes(metode)) back('Pilih metode pembayaran yang tersedia');
  const [k] = await query('SELECT * FROM kamar WHERE id=$1', [kamarId]);
  if (!k || !(await kamarTersedia(masuk, keluar)).some((x) => x.id === kamarId)) back('Maaf, kamar sudah tidak tersedia pada tanggal itu');
  const kode = kodeBaru();
  await query(`INSERT INTO reservasi (kode,nama_tamu,email,telepon,kamar_id,check_in,check_out,jumlah_tamu,permintaan,total,metode_pembayaran)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`, [kode, nama, email, telp, kamarId, masuk, keluar, tamu, minta || null, k.harga * malam(masuk, keluar), metode]);
  redirect(`/cek?kode=${kode}&email=${encodeURIComponent(email)}&baru=1`);
}

export default async function Pesan({ searchParams }) {
  const { in: masuk = '', out: keluar = '', tamu = '1', kamar = '', metode = 'tunai', err } = await searchParams;
  const valid = tglValid(masuk) && tglValid(keluar) && masuk >= hariIni() && keluar > masuk;
  const daftar = valid ? await kamarTersedia(masuk, keluar) : [];
  const pilih = valid ? daftar.find((k) => k.id === Number(kamar)) : undefined;
  const n = valid ? malam(masuk, keluar) : 0;
  const qs = `in=${masuk}&out=${keluar}&tamu=${tamu}`;

  return (
    <div className="sec-pub kecil">
      <h2>Pesan Kamar</h2>
      {err && <div className="err">{err}</div>}
      {masuk && !valid && <div className="err">Tanggal tidak valid. Check-out harus setelah check-in.</div>}
      <form action="/pesan" className="card row">
        <label>Check-in<input type="date" name="in" min={hariIni()} defaultValue={tglValid(masuk) ? masuk : ''} required /></label>
        <label>Check-out<input type="date" name="out" min={hariIni()} defaultValue={tglValid(keluar) ? keluar : ''} required /></label>
        <label>Tamu<select name="tamu" defaultValue={tamu}><option>1</option><option>2</option><option>3</option><option>4</option></select></label>
        <button>Cari Kamar</button>
      </form>

      {valid && !pilih && (
        <div className="card scroll">
          <h3>Kamar tersedia · {tgl(masuk)} – {tgl(keluar)} ({n} malam)</h3>
          {daftar.length === 0 ? <p className="muted">Tidak ada kamar kosong pada tanggal ini.</p> : (
            <table>
              <thead><tr><th>Kamar</th><th>Tipe</th><th>Harga / malam</th><th>Total</th><th></th></tr></thead>
              <tbody>{daftar.map((k) => (
                <tr key={k.id}><td>{k.nomor}</td><td>{INFO[k.tipe]?.judul ?? k.tipe}</td><td>{rupiah(k.harga)}</td><td>{rupiah(k.harga * n)}</td>
                  <td><Link href={`/pesan?${qs}&kamar=${k.id}`} className="btn">Pilih</Link></td></tr>
              ))}</tbody>
            </table>
          )}
        </div>
      )}

      {pilih && (
        <form action={pesan} className="card">
          <h3>Data Tamu</h3>
          <p className="muted">Kamar {pilih.nomor} ({pilih.tipe}) · {tgl(masuk)} – {tgl(keluar)} · {n} malam · <b className="harga">{rupiah(pilih.harga * n)}</b></p>
          <input type="hidden" name="in" value={masuk} /><input type="hidden" name="out" value={keluar} />
          <input type="hidden" name="tamu" value={tamu} /><input type="hidden" name="kamar" value={pilih.id} />
          <div className="row">
            <label>Nama lengkap<input name="nama" maxLength={100} required /></label>
            <label>Email<input name="email" type="email" maxLength={100} required /></label>
            <label>Telepon<input name="telepon" maxLength={30} required /></label>
          </div>
          <div className="row" style={{ marginTop: 8 }}>
            <label>Permintaan khusus (opsional)<input name="permintaan" maxLength={255} /></label>
          </div>
          <fieldset className="payment-options">
            <legend>Metode pembayaran</legend>
            <label className="payment-option">
              <input type="radio" name="metode_pembayaran" value="tunai" defaultChecked={metode === 'tunai'} required />
              <span><b>Tunai</b><small>Bayar di hotel</small></span>
            </label>
            <label className="payment-option">
              <input type="radio" name="metode_pembayaran" value="transfer" defaultChecked={metode === 'transfer'} />
              <span><b>Transfer bank</b><small>Detail pembayaran diberikan petugas</small></span>
            </label>
            <label className="payment-option">
              <input type="radio" name="metode_pembayaran" value="kartu" defaultChecked={metode === 'kartu'} />
              <span><b>Kartu debit/kredit</b><small>Diproses di hotel, bukan di situs ini</small></span>
            </label>
            <p className="payment-note">Pilihan ini mencatat preferensi Anda. Pembayaran akan diverifikasi oleh petugas hotel.</p>
          </fieldset>
          <div className="booking-actions">
            <button>Konfirmasi Pemesanan</button>
            <Link href={`/pesan?${qs}`} className="btn sec">Ganti Kamar</Link>
          </div>
        </form>
      )}
    </div>
  );
}
