import Link from 'next/link';
import Image from 'next/image';
import { INFO } from '../../lib/booking';
import { rupiah } from '../../lib/format';

const gambarKamar = {
  Standard: { src: '/images/room-standard.webp', alt: 'Kamar hotel Standard dengan tempat tidur queen dan suasana hangat' },
  Deluxe: { src: '/images/room-deluxe.webp', alt: 'Area duduk kamar Deluxe dengan jendela besar dan cahaya alami' },
  Suite: { src: '/images/room-suite.webp', alt: 'Ruang suite modern dengan sofa, meja, dan interior kayu' }
};

// Kartu satu tipe kamar (harga mulai dari)
export default function Kartu({ tipe, harga, n }) {
  const i = INFO[tipe] ?? { judul: tipe, teks: '', fas: [] };
  const gambar = gambarKamar[tipe] ?? gambarKamar.Standard;
  return (
    <div className="kartu">
      <div className={`gambar img-${tipe}`}>
        <Image src={gambar.src} alt={gambar.alt} fill sizes="(max-width: 700px) 100vw, 33vw" className="foto" />
        <span>{i.judul}</span>
      </div>
      <div className="isi">
        <p className="muted">{i.teks}</p>
        <p className="fas">{i.fas.map((f) => <em key={f}>{f}</em>)}</p>
        <p><b className="harga">{rupiah(harga)}</b> <span className="muted">/ malam · {n} kamar</span></p>
        <Link href="/pesan" className="btn">Pesan</Link>
      </div>
    </div>
  );
}
