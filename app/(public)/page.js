import Link from 'next/link';
import Image from 'next/image';
import { query } from '../../lib/db';
import { hariIni } from '../../lib/booking';
import Kartu from './Kartu';

export const dynamic = 'force-dynamic';

const privilege = [['Check-in Lebih Awal', 'Mulai masa inap lebih lancar dan bersantai di kamar lebih cepat.'],
  ['Check-out Lebih Lambat', 'Lebih banyak waktu bersantai sebelum keberangkatan.'], ['Sarapan Harian', 'Awali setiap hari dengan sarapan gratis.'],
  ['Mitra Eksklusif', 'Penawaran khusus dari mitra pilihan kami.'], ['Hadiah Perayaan', 'Kami buat perayaan Anda semakin spesial.'],
  ['Momen Berharga', 'Hadiah sambutan khas untuk setiap tamu.']];
const dine = [
  ['Alveric Grill + Bar', 'Hidangan panggang klasik dengan sentuhan modern.', '/images/dining-grill.webp'],
  ['Jade Cantonese Kitchen', 'Masakan Kanton autentik dengan dim sum buatan tangan.', '/images/dining-jade.webp'],
  ['The Orchid Lounge', 'Teh sore, koktail, dan musik live setiap malam.', '/images/dining-lounge.webp']
];
const spa = [
  ['Signature Spa', 'Ritual relaksasi dengan bahan alami Nusantara.', '/images/spa-signature.webp'],
  ['Pijat Meridian', 'Terapi pijat tradisional yang meredakan ketegangan otot dalam.', '/images/spa-meridian.webp']
];
const promo = [['Menikmati Musim Perayaan', 'Menginap 2 malam, gratis sarapan dan makan malam perayaan.'], ['Staycation Akhir Pekan', 'Diskon 20% untuk menginap Jumat-Minggu.'], ['Paket Romantis', 'Suite, makan malam berdua, dan perawatan spa pasangan.']];

export default async function Beranda() {
  const tipe = await query('SELECT tipe, MIN(harga) harga, COUNT(*) n FROM kamar GROUP BY tipe ORDER BY harga');
  return (
    <>
      <section className="pub-hero">
        <div className="stars">★ ★ ★ ★ ★</div>
        <h1>Kemewahan Kontemporer<br />dengan Pesona Oriental</h1>
        <p className="muted">Layanan legendaris di jantung Jakarta.</p>
        <form action="/pesan" className="bar row">
          <label>Check-in<input type="date" name="in" min={hariIni()} required /></label>
          <label>Check-out<input type="date" name="out" min={hariIni()} required /></label>
          <label>Tamu<select name="tamu"><option>1</option><option>2</option><option>3</option><option>4</option></select></label>
          <button>Cari Kamar</button>
        </form>
      </section>

      <section className="sec-pub" id="tentang">
        <p className="intro">Hotel dan residence mewah kami menyambut Anda dengan layanan tulus dan kemewahan abad ke-21 yang berakar pada nilai-nilai Timur.</p>
      </section>

      <section className="sec-pub">
        <h2>Stay</h2>
        <p className="sub">Temukan kemewahan kontemporer dalam kamar dan suite yang dirancang cermat.</p>
        <div className="grid">{tipe.map((t) => <Kartu key={t.tipe} {...t} />)}</div>
        <p className="tengah"><Link href="/stay" className="btn sec">Lihat Semua Kamar</Link></p>
      </section>

      <section className="sec-pub">
        <h2>Jadikan Pengalaman Anda Istimewa</h2>
        <p className="sub">Keistimewaan Alveric Circle di setiap kunjungan.</p>
        <div className="grid">{privilege.map(([a, b]) => <div className="card" key={a}><h3>{a}</h3><p className="muted">{b}</p></div>)}</div>
      </section>

      <section className="sec-pub" id="pengalaman">
        <h2>Pengalaman</h2>
        <p className="sub">Sentuhan personal untuk setiap momen selama Anda bersama kami.</p>
        <div className="grid">
          <div className="card"><h3>Concierge Personal</h3><p className="muted">Bantuan untuk merencanakan kebutuhan menginap dan permintaan khusus Anda.</p><a href="tel:+622155550100">Hubungi tim kami</a></div>
          <div className="card"><h3>Perayaan Istimewa</h3><p className="muted">Tambahkan sentuhan personal untuk ulang tahun, hari jadi, dan momen penting lainnya.</p><a href="tel:+622155550100">Rencanakan perayaan</a></div>
          <div className="card"><h3>Waktu Bersama Keluarga</h3><p className="muted">Nikmati waktu berkualitas dengan kenyamanan kamar, hidangan, dan layanan hotel.</p><Link href="/stay">Temukan kamar</Link></div>
        </div>
      </section>

      <section className="sec-pub" id="dine">
        <h2>Dine</h2>
        <p className="sub">Bintang Michelin di hati, cita rasa luar biasa di meja.</p>
        <div className="grid">{dine.map(([a, b, src], i) => <div className="kartu" key={a}><div className={`gambar img-d${i}`}><Image src={src} alt={a} fill sizes="(max-width: 700px) 100vw, 33vw" className="foto" /><span>{a}</span></div><div className="isi"><p className="muted">{b}</p></div></div>)}</div>
      </section>

      <section className="sec-pub" id="acara">
        <h2>Meeting &amp; Events</h2>
        <p className="sub">Ruang yang berkesan untuk pertemuan, perayaan, dan acara spesial.</p>
        <div className="grid">
          <div className="kartu event-card">
            <div className="gambar"><Image src="/images/event-ballroom.webp" alt="Ballroom untuk perayaan dan acara Alveric Hotel" fill sizes="(max-width: 700px) 100vw, 50vw" className="foto" /><span>Ballroom &amp; Perayaan</span></div>
            <div className="isi"><p className="muted">Suasana elegan untuk resepsi, jamuan, dan momen spesial bersama orang terdekat.</p><a href="tel:+622155550100">Tanyakan ketersediaan</a></div>
          </div>
          <div className="kartu event-card">
            <div className="gambar"><Image src="/images/event-conference.webp" alt="Presentasi konferensi dan pertemuan bisnis" fill sizes="(max-width: 700px) 100vw, 50vw" className="foto" /><span>Pertemuan &amp; Konferensi</span></div>
            <div className="isi"><p className="muted">Ruang untuk presentasi, konferensi, dan pertemuan profesional.</p><a href="tel:+622155550100">Hubungi tim acara</a></div>
          </div>
        </div>
      </section>

      <section className="sec-pub" id="spa">
        <h2>Wellness</h2>
        <p className="sub">Kuatkan tubuh. Tenangkan pikiran. Segarkan jiwa.</p>
        <div className="grid">{spa.map(([a, b, src], i) => <div className="kartu" key={a}><div className={`gambar img-s${i}`}><Image src={src} alt={a} fill sizes="(max-width: 700px) 100vw, 50vw" className="foto" /><span>{a}</span></div><div className="isi"><p className="muted">{b}</p></div></div>)}</div>
      </section>

      <section className="sec-pub" id="penawaran">
        <h2>Penawaran</h2>
        <div className="grid">{promo.map(([a, b]) => <div className="card" key={a}><h3>{a}</h3><p className="muted">{b}</p><Link href="/pesan" className="btn sec">Pesan Sekarang</Link></div>)}</div>
      </section>
    </>
  );
}
