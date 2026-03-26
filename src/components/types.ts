import type { DiceMode, DiceRollType } from '../hooks/useDiceGame';

export type DiceUiProps = {
  mode: DiceMode;
  setMode: (m: DiceMode) => void;
  rollType: DiceRollType;
  setRollType: (r: DiceRollType) => void;

  controlsLocked: boolean;

  betAmount: number;
  setBetAmount: (n: number | ((prev: number) => number)) => void;
  balance: number;

  multiplier: number;
  winChance: number;
  target: number;
  minTarget: number;
  maxTarget: number;
  winRangeText: string;
  setTarget: (n: number | ((prev: number) => number)) => void;
  setFromChance: (n: number) => void;
  setFromMultiplier: (n: number) => void;

  clientSeedInput: string;
  setClientSeedInput: (s: string) => void;

  autoNumberOfBets: string;
  setAutoNumberOfBets: (s: string) => void;
  autoMaxBet: number;
  setAutoMaxBet: (n: number) => void;
  autoStopProfit: number;
  setAutoStopProfit: (n: number) => void;
  autoStopLoss: number;
  setAutoStopLoss: (n: number) => void;
  autoOnWinPct: number;
  setAutoOnWinPct: (n: number) => void;
  autoOnLosePct: number;
  setAutoOnLosePct: (n: number) => void;

  primaryLabel: string;
  primaryColor: 'primary' | 'danger';
  loading: boolean;
  primaryAction: () => void | Promise<void>;

  lastRoll: number | null;
  lastWin: boolean | null;
  status: string;
};
