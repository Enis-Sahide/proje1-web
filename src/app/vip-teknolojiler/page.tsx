"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function VIPHubRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/breathwork');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <div className="w-10 h-10 rounded-full border-2 border-[#D4AF37] border-t-transparent animate-spin" />
    </div>
  );
}
