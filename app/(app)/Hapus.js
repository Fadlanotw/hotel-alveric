'use client';

export default function Hapus({ tanya }) {
  return <button className="bad" onClick={(e) => { if (!confirm(tanya)) e.preventDefault(); }}>Hapus</button>;
}
