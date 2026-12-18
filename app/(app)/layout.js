import { redirect } from 'next/navigation';
import { requireUser, destroySession } from '../../lib/auth';

async function logout() {
  'use server';
  await destroySession();
  redirect('/login');
}

export default async function AppLayout({ children }) {
  const user = await requireUser();
  return (
    <>
      <header className="top">
        <b className="brand">ALVERIC<span>HOTEL</span></b>
        <span>{user.nama} <em>({user.role})</em>
          <form action={logout}><button>Logout</button></form></span>
      </header>
      <main className="wrap">{children}</main>
    </>
  );
}
