'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loading } from '@/components/ui';

// Od oka+ je ugašen: sve je besplatno. Stari linkovi vode na arhivu.
export default function Plus() {
  const router = useRouter();
  useEffect(() => { router.replace('/arhiva/'); }, [router]);
  return <Loading h={520} />;
}
