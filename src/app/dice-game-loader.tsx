'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

const DiceGameClient = dynamic(() => import('./dice-game-client'), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-screen items-center justify-center bg-bg font-mono text-sm text-muted">
      Loading...
    </div>
  ),
});

const fallback = (
  <div className="flex min-h-screen items-center justify-center bg-bg font-mono text-sm text-muted">Loading...</div>
);

export default function DiceGameLoader() {
  return (
    <Suspense fallback={fallback}>
      <DiceGameClient />
    </Suspense>
  );
}

