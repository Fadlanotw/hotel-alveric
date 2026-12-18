import crypto from 'crypto';
import { query } from './db';

export const hariIni = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); // WIB
export const tglValid = (s) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s ?? '')) return false;
  const [tahun, bulan, hari] = s.split('-').map(Number);
  const d = new Date(Date.UTC(tahun, bulan - 1, hari));
  return d.getUTCFullYear() === tahun && d.getUTCMonth() === bulan - 1 && d.getUTCDate() === hari;
};
export const malam = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
export const kodeBaru = () => 'ALV-' + crypto.randomBytes(3).toString('hex').toUpperCase();
export const tgl = (s) => new Date(s + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

// Kamar yang tidak bentrok dengan reservasi aktif pada rentang tanggal
export const kamarTersedia = (masuk, keluar) => query(
  `SELECT k.* FROM kamar k WHERE NOT EXISTS (SELECT 1 FROM reservasi r WHERE r.kamar_id=k.id
   AND r.status IN ('menunggu','dikonfirmasi','check_in') AND r.check_in < $1 AND r.check_out > $2)
   ORDER BY k.harga, k.nomor`, [keluar, masuk]);

export const INFO = {
  Standard: { judul: 'Kamar Standard', teks: 'Kamar 28 m² yang tenang dengan tempat tidur queen, jendela lebar, dan sentuhan oriental yang hangat.', fas: ['28 m²', 'Queen bed', 'Wi-Fi gratis', 'Sarapan harian'] },
  Deluxe: { judul: 'Kamar Deluxe', teks: 'Kamar 40 m² dengan area duduk, pemandangan kota, dan kamar mandi marmer dengan bathtub.', fas: ['40 m²', 'King bed', 'Pemandangan kota', 'Bathtub marmer'] },
  Suite: { judul: 'Signature Suite', teks: 'Suite 75 m² dengan ruang tamu terpisah, layanan butler, dan akses lounge eksklusif.', fas: ['75 m²', 'Ruang tamu', 'Layanan butler', 'Akses lounge'] }
};
