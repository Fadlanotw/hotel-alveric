'use client';
import { useRouter } from 'next/navigation';

export default function Go({ href, className, children }) {
  const router = useRouter();
  return <button type="button" className={className} onClick={() => router.push(href)}>{children}</button>;
}
