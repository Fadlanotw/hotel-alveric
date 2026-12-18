'use client';
import { usePathname } from 'next/navigation';
import Go from './Go';

const menu = [['/dashboard', 'Dashboard'], ['/reservasi', 'Reservasi'], ['/kamar', 'Data Kamar'], ['/pembayaran', 'Pembayaran']];

export default function Nav({ role }) {
  const path = usePathname();
  const items = role === 'admin' ? [...menu, ['/pengguna', 'Kelola Pengguna']] : menu;
  return (
    <div className="tabs">
      {items.map(([url, label]) => (
        <Go key={url} href={url} className={path === url ? 'on' : ''}>{label}</Go>
      ))}
    </div>
  );
}
