'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { isLoggedIn } from '@/lib/api';

export default function Home() {
  const router = useRouter();
  
  useEffect(() => {
    // Jika sudah login (punya token), ke dashboard.
    // Jika belum, ke halaman login.
    router.replace(isLoggedIn() ? '/dashboard' : '/login');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <p className="text-gray-500 font-medium">Memuat sistem...</p>
    </div>
  );
}
