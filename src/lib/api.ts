const BASE = process.env.NEXT_PUBLIC_GAME_API || 'http://localhost:3003';

async function apiFetch<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || `HTTP ${res.status}`);
  }

  return (await res.json()) as T;
}

export type DiceStartResponse = {
  roundId: string;
  newBalance: number;
  serverSeedHash: string;
  clientSeed: string;
  rollType: 'under' | 'over';
  target: number;
  multiplier: number;
  fairness: {
    serverSeedHash: string;
    clientSeed: string;
    nonce: number;
  };
};

export type DiceFairnessReveal = {
  serverSeed: string;
  serverSeedHash: string;
  clientSeed: string;
  publicSeed?: string;
  eisBlockHeight?: number;
  nonce?: number;
  ticket?: number;
  roll?: number;
};

export type DiceRollResponse = {
  roundId: string;
  roll: number;
  win: boolean;
  payout: number;
  multiplier: number;
  newBalance: number;
  xp: number;
  fairness: DiceFairnessReveal;
};

export type MetaResponse = {
  ok: true;
  likes: number;
  liked: boolean;
  houseEdge?: number;
  baseMultiplier?: number;
};

export const gameApi = {
  startRound: (
    token: string | undefined,
    betAmount: number,
    rollType: 'under' | 'over',
    target: number,
    clientSeed?: string,
  ) =>
    apiFetch<DiceStartResponse & { ok: true }>('POST', '/dice/round/start', {
      token,
      betAmount,
      rollType,
      target,
      clientSeed,
    }),

  roll: (roundId: string) =>
    apiFetch<DiceRollResponse & { ok: true }>('POST', '/dice/round/roll', { roundId }),
  like: (token?: string) => apiFetch<MetaResponse>('POST', '/mines/like', { token }),

};
