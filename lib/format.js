export const rupiah = (n) => 'Rp ' + Number(n).toLocaleString('id-ID');
// Kembali ke halaman dengan pesan
export const msg = (path, type, text) => `${path}?${type}=${encodeURIComponent(text)}`;
