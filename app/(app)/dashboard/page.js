import { requireUser } from '../../../lib/auth';
import { query } from '../../../lib/db';
import { rupiah } from '../../../lib/format';
import { hariIni, tgl } from '../../../lib/booking';
import Go from '../Go';
import Nav from '../Nav';

export const metadata = { title: 'Dashboard - Alveric Hotel' };

function Tabel({ judul, kepala, baris }) {
  return (
    <div className="card scroll">
      <h2>{judul}</h2>
      <table>
        <thead><tr>{kepala.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{baris.map((b, i) => <tr key={i}>{b.map((isi, j) => <td key={j}>{isi}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

const Badge = ({ children }) => <span className="badge">{children}</span>;

const menu = {
  admin: ['Menu Admin', 'Kelola Data Kamar', 'Lihat Pembayaran'],
  petugas: ['Menu Petugas', 'Ubah Status Kamar', 'Input Pembayaran'],
  manager: ['Menu Manager', 'Lihat Data Kamar', 'Lihat Pembayaran']
};

export default async function Dashboard() {
  const { role } = await requireUser();
  const [k] = await query(`SELECT COUNT(*) total,
    COUNT(*) FILTER (WHERE status='tersedia') tersedia,
    COUNT(*) FILTER (WHERE status='terisi') terisi FROM kamar`);
  const [p] = await query('SELECT COALESCE(SUM(jumlah),0) total FROM pembayaran');
  const [rv] = await query(`SELECT COUNT(*) FILTER (WHERE status='menunggu') menunggu,
    COUNT(*) FILTER (WHERE status IN ('dikonfirmasi','check_in')) aktif FROM reservasi`);
  const today = hariIni();
  const [arrivals, departures] = await Promise.all([
    query(`SELECT r.kode, r.nama_tamu, r.status, k.nomor FROM reservasi r
      JOIN kamar k ON k.id=r.kamar_id
      WHERE r.check_in=$1 AND r.status IN ('menunggu','dikonfirmasi')
      ORDER BY r.nama_tamu`, [today]),
    query(`SELECT r.kode, r.nama_tamu, k.nomor FROM reservasi r
      JOIN kamar k ON k.id=r.kamar_id
      WHERE r.check_out=$1 AND r.status='check_in'
      ORDER BY r.nama_tamu`, [today])
  ]);
  const stats = [['Jumlah Kamar', k.total], ['Kamar Tersedia', k.tersedia],
    ['Kamar Terisi', k.terisi], ['Reservasi Menunggu', rv.menunggu], ['Reservasi Aktif', rv.aktif],
    ['Check-in Hari Ini', arrivals.length], ['Check-out Hari Ini', departures.length], ['Total Pembayaran', rupiah(p.total)]];
  let tabel;

  if (role === 'admin') {
    const users = await query('SELECT nama, username, role FROM users ORDER BY id');
    stats.push(['Jumlah Pengguna', users.length]);
    tabel = <Tabel judul="Daftar Pengguna" kepala={['Nama', 'Username', 'Role']}
      baris={users.map((u) => [u.nama, u.username, <Badge>{u.role}</Badge>])} />;
  } else if (role === 'petugas') {
    const last = await query(`SELECT p.tanggal, p.nama_tamu, p.jumlah, k.nomor FROM pembayaran p
      LEFT JOIN kamar k ON k.id=p.kamar_id ORDER BY p.id DESC LIMIT 5`);
    tabel = <Tabel judul="Pembayaran Terakhir" kepala={['Tanggal', 'Tamu', 'Kamar', 'Jumlah']}
      baris={last.map((r) => [r.tanggal, r.nama_tamu, r.nomor ?? '-', rupiah(r.jumlah)])} />;
  } else {
    const metode = await query('SELECT metode, COUNT(*) n, SUM(jumlah) t FROM pembayaran GROUP BY metode');
    const tipe = await query(`SELECT tipe, COUNT(*) n,
      COUNT(*) FILTER (WHERE status='tersedia') a,
      COUNT(*) FILTER (WHERE status='terisi') b
      FROM kamar GROUP BY tipe`);
    tabel = (
      <>
        <Tabel judul="Laporan Pembayaran per Metode" kepala={['Metode', 'Jumlah Transaksi', 'Total']}
          baris={metode.map((r) => [<Badge>{r.metode}</Badge>, r.n, rupiah(r.t)])} />
        <Tabel judul="Kamar per Tipe" kepala={['Tipe', 'Jumlah', 'Tersedia', 'Terisi']}
          baris={tipe.map((r) => [r.tipe, r.n, r.a, r.b])} />
      </>
    );
  }

  const [judul, satu, dua] = menu[role];
  const terbaru = await query(`SELECT r.kode, r.nama_tamu, r.check_in, r.status, k.nomor FROM reservasi r JOIN kamar k ON k.id=r.kamar_id ORDER BY r.id DESC LIMIT 5`);
  return (
    <>
      <h1>Dashboard {role[0].toUpperCase() + role.slice(1)}</h1>
      <Nav role={role} />
      <div className="stats">
        {stats.map(([label, value]) => <div className="stat" key={label}>{label}<b>{value}</b></div>)}
      </div>
      <div className="card">
        <h2>{judul}</h2>
        <p><Go href="/kamar">{satu}</Go> <Go href="/pembayaran" className="sec">{dua}</Go> <Go href="/reservasi" className="sec">Reservasi</Go> {role === 'admin' && <Go href="/pengguna" className="sec">Kelola Pengguna</Go>}</p>
      </div>
      <h2>Jadwal Hari Ini · {tgl(today)}</h2>
      <div className="schedule">
        <section className="card">
          <h3>Kedatangan · {arrivals.length}</h3>
          {arrivals.length ? (
            <ul className="schedule-list">{arrivals.map((r) => (
              <li key={r.kode}>
                <span><b>{r.nama_tamu}</b><small>Kode {r.kode}</small></span>
                <span>Kamar {r.nomor}<small>{r.status.replace('_', '-')}</small></span>
              </li>
            ))}</ul>
          ) : <p className="muted">Tidak ada check-in terjadwal hari ini.</p>}
        </section>
        <section className="card">
          <h3>Keberangkatan · {departures.length}</h3>
          {departures.length ? (
            <ul className="schedule-list">{departures.map((r) => (
              <li key={r.kode}>
                <span><b>{r.nama_tamu}</b><small>Kode {r.kode}</small></span>
                <span>Kamar {r.nomor}<small>Check-out hari ini</small></span>
              </li>
            ))}</ul>
          ) : <p className="muted">Tidak ada check-out terjadwal hari ini.</p>}
        </section>
      </div>
      <Tabel judul="Reservasi Terbaru" kepala={['Kode', 'Tamu', 'Kamar', 'Check-in', 'Status']}
        baris={terbaru.map((r) => [r.kode, r.nama_tamu, r.nomor, r.check_in, <span className={`badge ${r.status}`}>{r.status.replace('_', '-')}</span>])} />
      {tabel}
    </>
  );
}
