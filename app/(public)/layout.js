import Link from 'next/link';

export const metadata = { title: 'Alveric Hotel - Hotel & Residence Mewah' };

export default function PublicLayout({ children }) {
  return (
    <>
      <header className="pub-top">
        <nav>
          <Link href="/stay">Stay</Link>
          <Link href="/#pengalaman">Pengalaman</Link>
          <Link href="/#dine">Dine</Link>
          <Link href="/#spa">Spa</Link>
          <Link href="/#acara">Meeting &amp; Events</Link>
          <Link href="/#penawaran">Penawaran</Link>
        </nav>
        <Link href="/" className="brand">ALVERIC<span>HOTEL</span></Link>
        <nav className="r">
          <Link href="/cek">Cek Reservasi</Link>
          <Link href="/login">Login Staff</Link>
          <Link href="/pesan" className="btn">Pesan</Link>
        </nav>
      </header>
      {children}
      <footer className="foot">
        <div className="foot-in">
          <div><b className="brand">ALVERIC</b><p className="muted">Alveric Hotel &amp; Residence<br />Layanan Tamu &amp; Concierge<br /><a href="tel:+622155550100">+62 21 5555 0100</a></p></div>
          <div><h4>Corporate</h4><Link href="/#tentang">Tentang Kami</Link><Link href="/#acara">Meeting &amp; Events</Link><Link href="/#penawaran">Penawaran</Link><Link href="/login">Login Staff</Link></div>
          <div><h4>Explore</h4><Link href="/stay">Kamar &amp; Suite</Link><Link href="/#pengalaman">Pengalaman</Link><Link href="/#dine">Restoran</Link><Link href="/#spa">Spa</Link></div>
          <div><h4>Support</h4><Link href="/cek">Ubah/Batalkan Reservasi</Link><Link href="/pesan">Pesan Kamar</Link></div>
        </div>
        <div className="foot-bot">2026 © Alveric Hotel &amp; Residence</div>
      </footer>
    </>
  );
}
