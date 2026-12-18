import { query } from '../../../lib/db';
import { rupiah } from '../../../lib/format';
import Kartu from '../Kartu';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Stay - Alveric Hotel' };

export default async function Stay() {
  const tipe = await query('SELECT tipe, MIN(harga) harga, COUNT(*) n FROM kamar GROUP BY tipe ORDER BY harga');
  const kamar = await query('SELECT nomor, tipe, harga FROM kamar ORDER BY nomor');
  return (
    <div className="sec-pub">
      <h2>Stay</h2>
      <p className="sub">Pilih kamar yang sesuai dengan perjalanan Anda.</p>
      <div className="grid">{tipe.map((t) => <Kartu key={t.tipe} {...t} />)}</div>
      <div className="card scroll" style={{ marginTop: 32 }}>
        <h3>Daftar Kamar</h3>
        <table>
          <thead><tr><th>Nomor</th><th>Tipe</th><th>Harga / malam</th></tr></thead>
          <tbody>{kamar.map((k) => <tr key={k.nomor}><td>{k.nomor}</td><td>{k.tipe}</td><td>{rupiah(k.harga)}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
