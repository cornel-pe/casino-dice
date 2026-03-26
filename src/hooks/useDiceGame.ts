import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { gameApi, type DiceFairnessReveal } from '../lib/api';

export type DiceMode = 'manual' | 'auto';
export type DiceRollType = 'under' | 'over';
export type DicePhase = 'idle' | 'awaitingRoll' | 'settled';

const HOUSE_EDGE_NUM = 98;
const MIN_MULTIPLIER = 1.03;
const MAX_MULTIPLIER = 98;
const MIN_CHANCE = 1;
const MAX_CHANCE = 95;
const MIN_BET = 0.01;

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

export const parseNum = (v: string, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

const chanceToMultiplier = (chance: number) => +(HOUSE_EDGE_NUM / clamp(chance, MIN_CHANCE, MAX_CHANCE)).toFixed(2);
const multiplierToChance = (multiplier: number) =>
  +(HOUSE_EDGE_NUM / clamp(multiplier, MIN_MULTIPLIER, MAX_MULTIPLIER)).toFixed(2);

/** `null` = no limit (infinity). */
function parseBetsLimit(raw: string): number | null {
  const t = raw.trim().toLowerCase();
  if (t === '' || t === '∞' || t === 'inf' || t === 'infinity') return null;
  const n = Number(t);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(Math.floor(n), 1_000_000);
}

export type DiceFairnessCommit = {
  roundId: string;
  serverSeedHash: string;
  clientSeed: string;
};

export function useDiceGame(params: { token: string | null }) {
  const { token } = params;

  const [mode, setMode] = useState<DiceMode>('manual');
  const [rollType, setRollType] = useState<DiceRollType>('under');
  const [phase, setPhase] = useState<DicePhase>('idle');

  const [betAmount, setBetAmount] = useState(5);
  const [balance, setBalance] = useState(0);
  const [multiplier, setMultiplier] = useState(2.51);
  const [winChance, setWinChance] = useState(39);
  const [target, setTarget] = useState(39);
  const [lastRoll, setLastRoll] = useState<number | null>(null);
  const [lastWin, setLastWin] = useState<boolean | null>(null);
  const [status, setStatus] = useState('Set your odds, then place your bet.');

  const [loading, setLoading] = useState(false);
  const [roundId, setRoundId] = useState<string | null>(null);

  const [autoNumberOfBets, setAutoNumberOfBets] = useState('∞');
  const [autoMaxBet, setAutoMaxBet] = useState(0);
  const [autoStopProfit, setAutoStopProfit] = useState(0);
  const [autoStopLoss, setAutoStopLoss] = useState(0);
  const [autoOnWinPct, setAutoOnWinPct] = useState(0);
  const [autoOnLosePct, setAutoOnLosePct] = useState(0);

  const [turboMode, setTurboMode] = useState(false);
  const [allSounds, setAllSounds] = useState(true);

  const [clientSeedInput, setClientSeedInput] = useState('');
  const [fairnessCommit, setFairnessCommit] = useState<DiceFairnessCommit | null>(null);
  const [fairnessReveal, setFairnessReveal] = useState<DiceFairnessReveal | null>(null);

  const [isAutoRunning, setIsAutoRunning] = useState(false);
  const autoStopRequestedRef = useRef(false);
  const autoRunningLockRef = useRef(false);

  const notify = useCallback((msg: string) => setStatus(msg), []);

  useEffect(() => {
    setClientSeedInput((prev) => {
      if (prev) return prev;
      return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : 'client-seed';
    });
  }, []);

  useEffect(() => {
    if (!token) {
      notify('Standalone: bets use the games API (MODE=standalone). Open from the platform for a real session.');
    }
  }, [token, notify]);

  const minTarget = rollType === 'under' ? 2 : 4;
  const maxTarget = rollType === 'under' ? 95 : 98;

  const winRangeText = useMemo(() => {
    if (rollType === 'under') return `1 ~ ${target}`;
    return `${target} ~ 95`;
  }, [rollType, target]);

  const controlsLocked = phase !== 'idle' || isAutoRunning;

  const capStake = useCallback(
    (amount: number) => {
      let x = +amount.toFixed(2);
      if (autoMaxBet > 0) x = Math.min(x, autoMaxBet);
      return Math.max(MIN_BET, x);
    },
    [autoMaxBet],
  );

  const setFromChance = useCallback(
    (chance: number) => {
      const c = clamp(chance, MIN_CHANCE, MAX_CHANCE);
      setWinChance(c);
      setMultiplier(chanceToMultiplier(c));
      setTarget(clamp(Math.round(c), minTarget, maxTarget));
    },
    [minTarget, maxTarget],
  );

  const setFromMultiplier = useCallback(
    (m: number) => {
      const mult = clamp(m, MIN_MULTIPLIER, MAX_MULTIPLIER);
      setMultiplier(mult);
      const c = multiplierToChance(mult);
      setWinChance(c);
      setTarget(clamp(Math.round(c), minTarget, maxTarget));
    },
    [minTarget, maxTarget],
  );

  const resetRoundUi = useCallback(() => {
    setPhase('idle');
    setRoundId(null);
    setLastRoll(null);
    setLastWin(null);
    setFairnessCommit(null);
    setFairnessReveal(null);
    notify('Set your odds, then place your bet.');
  }, [notify]);

  const startRound = useCallback(async () => {
    if (betAmount <= 0) {
      notify('Enter a valid bet amount.');
      return;
    }
    setLoading(true);
    notify('Committing round (server seed hash)...');
    try {
      const res = await gameApi.startRound(
        token || undefined,
        betAmount,
        rollType,
        target,
        clientSeedInput.trim() || undefined,
      );
      setRoundId(res.roundId);
      setBalance(res.newBalance);
      setTarget(res.target);
      setRollType(res.rollType);
      setMultiplier(res.multiplier);
      const c = multiplierToChance(res.multiplier);
      setWinChance(Math.round(c));
      setFairnessCommit({
        roundId: res.roundId,
        serverSeedHash: res.serverSeedHash,
        clientSeed: res.clientSeed,
      });
      setFairnessReveal(null);
      setLastRoll(null);
      setLastWin(null);
      setPhase('awaitingRoll');
      notify(`Round ready. SHA-256(server seed) is committed. Balance $${res.newBalance.toFixed(2)}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error';
      notify(`Error: ${message}`);
    } finally {
      setLoading(false);
    }
  }, [token, betAmount, rollType, target, clientSeedInput, notify]);

  const rollDice = useCallback(async () => {
    if (!roundId || phase !== 'awaitingRoll') return;
    setLoading(true);
    notify('Rolling...');
    try {
      const res = await gameApi.roll(roundId);
      setBalance(res.newBalance);
      setLastRoll(res.roll);
      setLastWin(res.win);
      setFairnessReveal(res.fairness);
      setPhase('settled');
      notify(res.win ? `Win! Rolled ${res.roll}. Payout $${res.payout.toFixed(2)}` : `Lose. Rolled ${res.roll}.`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error';
      notify(`Error: ${message}`);
    } finally {
      setLoading(false);
    }
  }, [roundId, phase, notify]);

  const stopAuto = useCallback(() => {
    autoStopRequestedRef.current = true;
  }, []);

  const runAuto = useCallback(async () => {
    if (autoRunningLockRef.current) return;
    if (betAmount <= 0) {
      notify('Enter a valid base bet amount.');
      return;
    }

    const betsLimit = parseBetsLimit(autoNumberOfBets);
    autoStopRequestedRef.current = false;
    autoRunningLockRef.current = true;
    setIsAutoRunning(true);

    let sessionPnL = 0;
    let betsDone = 0;
    let currentBet = capStake(betAmount);
    let stopReason: string | null = null;

    try {
      while (!autoStopRequestedRef.current) {
        if (betsLimit !== null && betsDone >= betsLimit) {
          stopReason = `Hit bet limit (${betsLimit})`;
          break;
        }
        if (autoStopProfit > 0 && sessionPnL >= autoStopProfit) {
          stopReason = `Stop on profit $${autoStopProfit.toFixed(2)}`;
          break;
        }
        if (autoStopLoss > 0 && sessionPnL <= -autoStopLoss) {
          stopReason = `Stop on loss $${autoStopLoss.toFixed(2)}`;
          break;
        }

        currentBet = capStake(currentBet);

        const progress = betsLimit != null ? `${betsDone + 1} / ${betsLimit}` : `${betsDone + 1}`;
        notify(`Auto · ${progress} · stake $${currentBet.toFixed(2)} · session PnL $${sessionPnL.toFixed(2)}`);

        let startRes: Awaited<ReturnType<typeof gameApi.startRound>>;
        try {
          startRes = await gameApi.startRound(
            token || undefined,
            currentBet,
            rollType,
            target,
            clientSeedInput.trim() || undefined,
          );
        } catch (err: unknown) {
          stopReason = err instanceof Error ? err.message : 'Start failed';
          break;
        }

        setBalance(startRes.newBalance);
        setFairnessCommit({
          roundId: startRes.roundId,
          serverSeedHash: startRes.serverSeedHash,
          clientSeed: startRes.clientSeed,
        });

        let rollRes: Awaited<ReturnType<typeof gameApi.roll>>;
        try {
          rollRes = await gameApi.roll(startRes.roundId);
        } catch (err: unknown) {
          stopReason = err instanceof Error ? err.message : 'Roll failed';
          break;
        }

        setBalance(rollRes.newBalance);
        setLastRoll(rollRes.roll);
        setLastWin(rollRes.win);
        setFairnessReveal(rollRes.fairness);

        const roundPnL = rollRes.win ? rollRes.payout - currentBet : -currentBet;
        sessionPnL += roundPnL;
        betsDone += 1;

        if (rollRes.win) currentBet = currentBet * (1 + autoOnWinPct / 100);
        else currentBet = currentBet * (1 + autoOnLosePct / 100);

        if (!turboMode) {
          await new Promise((r) => setTimeout(r, 320));
        }
      }
    } finally {
      const cancelled = autoStopRequestedRef.current;
      autoRunningLockRef.current = false;
      setIsAutoRunning(false);
      autoStopRequestedRef.current = false;

      setBetAmount(capStake(currentBet));
      setPhase('idle');
      setRoundId(null);
      setFairnessCommit(null);

      if (betsDone === 0) {
        setLastRoll(null);
        setLastWin(null);
        setFairnessReveal(null);
      }

      const summary = `${betsDone} bet(s) · session PnL $${sessionPnL.toFixed(2)}`;
      if (stopReason) notify(`Auto ended: ${stopReason}. ${summary}`);
      else if (cancelled) notify(`Auto cancelled. ${summary}`);
      else notify(`Auto finished. ${summary}`);
    }
  }, [
    token,
    betAmount,
    rollType,
    target,
    clientSeedInput,
    autoNumberOfBets,
    autoMaxBet,
    autoStopProfit,
    autoStopLoss,
    autoOnWinPct,
    autoOnLosePct,
    capStake,
    turboMode,
    notify,
  ]);

  const primaryColor: 'danger' | 'primary' = mode === 'auto' && isAutoRunning ? 'danger' : 'primary';

  const primaryLabel =
    mode === 'auto' && isAutoRunning
      ? 'Stop auto'
      : phase === 'idle'
        ? mode === 'manual'
          ? 'Bet'
          : 'Start Auto Bet'
        : phase === 'awaitingRoll'
          ? 'Roll'
          : 'Play again';

  const primaryAction = useCallback(async () => {
    if (mode === 'auto' && isAutoRunning) {
      stopAuto();
      return;
    }
    if (mode === 'auto' && phase === 'idle' && !isAutoRunning) {
      await runAuto();
      return;
    }
    if (phase === 'idle') {
      await startRound();
      return;
    }
    if (phase === 'awaitingRoll') {
      await rollDice();
      return;
    }
    resetRoundUi();
  }, [mode, isAutoRunning, phase, stopAuto, runAuto, startRound, rollDice, resetRoundUi]);

  return {
    // state
    token,
    mode,
    rollType,
    phase,
    betAmount,
    balance,
    multiplier,
    winChance,
    target,
    lastRoll,
    lastWin,
    status,
    loading,
    roundId,
    autoNumberOfBets,
    autoMaxBet,
    autoStopProfit,
    autoStopLoss,
    autoOnWinPct,
    autoOnLosePct,
    turboMode,
    allSounds,
    clientSeedInput,
    fairnessCommit,
    fairnessReveal,
    isAutoRunning,

    // derived
    minTarget,
    maxTarget,
    winRangeText,
    controlsLocked,
    primaryLabel,
    primaryColor,

    // setters/actions
    setMode,
    setRollType,
    setBetAmount,
    setAutoNumberOfBets,
    setAutoMaxBet,
    setAutoStopProfit,
    setAutoStopLoss,
    setAutoOnWinPct,
    setAutoOnLosePct,
    setTurboMode,
    setAllSounds,
    setClientSeedInput,
    setTarget,
    setFromChance,
    setFromMultiplier,
    notify,
    startRound,
    rollDice,
    primaryAction,
  };
}

