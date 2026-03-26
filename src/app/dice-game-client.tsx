'use client';

import { useSearchParams } from 'next/navigation';
import DiceModals from '../components/modals/DiceModals';
import DiceLayoutClassic from '../components/ui/DiceLayoutClassic';
import DiceLayoutNew from '../components/ui/DiceLayoutNew';
import { useDiceGame } from '../hooks/useDiceGame';

export default function DiceGameClient() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const uiVariant = (searchParams.get('ui') || 'classic').toLowerCase();

  const game = useDiceGame({ token });
  const Layout = uiVariant === 'new' ? DiceLayoutNew : DiceLayoutClassic;

  return (
    <>
      <Layout {...game} />
      <DiceModals
        fairnessCommit={game.fairnessCommit}
        fairnessReveal={game.fairnessReveal}
        onNotify={game.notify}
        turboMode={game.turboMode}
        setTurboMode={game.setTurboMode}
        allSounds={game.allSounds}
        setAllSounds={game.setAllSounds}
      />
    </>
  );
}
/* LEGACY (pre-refactor) — kept temporarily for reference.
'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Button,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
  Slider,
  Snippet,
  Switch,
  Tab,
  Tabs,
} from '@heroui/react';
import BottomToolbar from '../components/BottomToolbar';
import CommonModals from '../components/CommonModals';
import GameShell from '../components/GameShell';
import { gameApi, type DiceFairnessReveal } from '../lib/api';

type Mode = 'manual' | 'auto';
type RollType = 'under' | 'over';
type Phase = 'idle' | 'awaitingRoll' | 'settled';

const HOUSE_EDGE_NUM = 98;
const MIN_MULTIPLIER = 1.03;
const MAX_MULTIPLIER = 98;
const MIN_CHANCE = 1;
const MAX_CHANCE = 95;

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);
const parseNum = (v: string, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

const chanceToMultiplier = (chance: number) => +(HOUSE_EDGE_NUM / clamp(chance, MIN_CHANCE, MAX_CHANCE)).toFixed(2);
const multiplierToChance = (multiplier: number) => +(HOUSE_EDGE_NUM / clamp(multiplier, MIN_MULTIPLIER, MAX_MULTIPLIER)).toFixed(2);

type FairnessCopyRowProps = {
  label: string;
  value: string;
  onCopied?: () => void;
};

function FairnessCopyRow({ label, value, onCopied }: FairnessCopyRowProps) {
  return (
    <div className="space-y-1.5">
      <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</div>
      <Snippet
        fullWidth
        size="sm"
        variant="bordered"
        hideSymbol
        codeString={value}
        classNames={{
          base: 'w-full max-w-full min-w-0 bg-surface2 border-border shadow-none',
          pre: 'max-h-28 overflow-y-auto whitespace-pre-wrap break-all py-2 px-2 text-xs font-mono leading-snug text-foreground',
        }}
        onCopy={onCopied}
      >
        {value}
      </Snippet>
    </div>
  );
}

export default function DiceGameClient() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [mode, setMode] = useState<Mode>('manual');
  const [rollType, setRollType] = useState<RollType>('under');
  const [phase, setPhase] = useState<Phase>('idle');

  const [betAmount, setBetAmount] = useState(5);
  const [balance, setBalance] = useState(0);
  const [multiplier, setMultiplier] = useState(2.51);
  const [winChance, setWinChance] = useState(39);
  const [target, setTarget] = useState(39);
  const [lastRoll, setLastRoll] = useState<number | null>(null);
  const [status, setStatus] = useState('Set your odds, then place your bet.');
  const [loading, setLoading] = useState(false);
  const [roundId, setRoundId] = useState<string | null>(null);
  const [lastWin, setLastWin] = useState<boolean | null>(null);

  const [autoNumberOfBets, setAutoNumberOfBets] = useState('∞');
  const [autoMaxBet, setAutoMaxBet] = useState(0);
  const [autoStopProfit, setAutoStopProfit] = useState(0);
  const [autoStopLoss, setAutoStopLoss] = useState(0);
  const [autoOnWinPct, setAutoOnWinPct] = useState(0);
  const [autoOnLosePct, setAutoOnLosePct] = useState(0);

  const [showStats, setShowStats] = useState(false);
  const [showFairness, setShowFairness] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [turboMode, setTurboMode] = useState(false);
  const [allSounds, setAllSounds] = useState(true);

  const [clientSeedInput, setClientSeedInput] = useState('');
  const [fairnessCommit, setFairnessCommit] = useState<{
    roundId: string;
    serverSeedHash: string;
    clientSeed: string;
  } | null>(null);
  const [fairnessReveal, setFairnessReveal] = useState<DiceFairnessReveal | null>(null);

  useEffect(() => {
    setClientSeedInput((prev) => {
      if (prev) return prev;
      return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : 'client-seed';
    });
  }, []);

  useEffect(() => {
    if (!token) {
      setStatus('Standalone: bets use the games API (MODE=standalone). Open from the platform for a real session.');
    }
  }, [token]);

  const notify = useCallback((msg: string) => setStatus(msg), []);
  const onFairnessCopied = useCallback(() => notify('Copied to clipboard.'), [notify]);

  const toggleFullscreen = async () => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
    else await document.exitFullscreen();
  };

  const minTarget = rollType === 'under' ? 2 : 4;
  const maxTarget = rollType === 'under' ? 95 : 98;

  const winRangeText = useMemo(() => {
    if (rollType === 'under') return `1 ~ ${target}`;
    return `${target} ~ 95`;
  }, [rollType, target]);

  const controlsLocked = phase !== 'idle';

  const setFromChance = (chance: number) => {
    const c = clamp(chance, MIN_CHANCE, MAX_CHANCE);
    setWinChance(c);
    setMultiplier(chanceToMultiplier(c));
    setTarget(clamp(Math.round(c), minTarget, maxTarget));
  };

  const setFromMultiplier = (m: number) => {
    const mult = clamp(m, MIN_MULTIPLIER, MAX_MULTIPLIER);
    setMultiplier(mult);
    const c = multiplierToChance(mult);
    setWinChance(c);
    setTarget(clamp(Math.round(c), minTarget, maxTarget));
  };

  const quickBet = (n: number) => setBetAmount(n);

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
      setStatus(
        res.win
          ? `Win! Rolled ${res.roll}. Payout $${res.payout.toFixed(2)}`
          : `Lose. Rolled ${res.roll}.`,
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error';
      notify(`Error: ${message}`);
    } finally {
      setLoading(false);
    }
  }, [roundId, phase, notify]);

  const primaryAction = async () => {
    if (phase === 'idle') {
      await startRound();
      return;
    }
    if (phase === 'awaitingRoll') {
      await rollDice();
      return;
    }
    resetRoundUi();
  };

  const primaryLabel =
    phase === 'idle' ? (mode === 'manual' ? 'Bet' : 'Start Auto Bet') : phase === 'awaitingRoll' ? 'Roll' : 'Play again';

  const uiVariant = (searchParams.get('ui') || 'classic').toLowerCase();

  const renderClassic = () => (
    <>
      <GameShell
        leftPanel={
          <>
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold text-white">Dice</span>
              <span className="text-sm font-semibold text-muted">${balance.toFixed(2)}</span>
            </div>

            <Tabs
              selectedKey={mode}
              onSelectionChange={(key) => setMode(String(key) as Mode)}
              variant="underlined"
              fullWidth
              color="primary"
              classNames={{ tabList: 'scrollbar-hide!' }}
              isDisabled={controlsLocked}
            >
              <Tab key="manual" title="Manual" />
              <Tab key="auto" title="Auto" />
            </Tabs>

            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-muted">
              <span>Amount</span>
              <span>${betAmount.toFixed(2)}</span>
            </div>

            <div className="flex min-h-12 items-stretch overflow-hidden rounded-lg border border-border bg-surface2">
              <Input
                type="number"
                value={String(betAmount)}
                onChange={(e) => setBetAmount(Math.max(0, parseNum(e.target.value, 0)))}
                isDisabled={controlsLocked}
                classNames={{
                  base: 'min-w-0 flex-1',
                  inputWrapper: 'h-12 min-h-12 rounded-none border-none bg-transparent px-3 shadow-none',
                  input: 'text-lg font-medium text-white!',
                }}
              />
              <div className="flex shrink-0 items-center gap-1 border-l border-border pl-1 pr-2">
                <Button
                  size="sm"
                  variant="flat"
                  color="primary"
                  className="min-w-9 px-2 text-white"
                  onPress={() => setBetAmount((v) => +(v / 2).toFixed(2))}
                  isDisabled={controlsLocked}
                >
                  /2
                </Button>
                <Button
                  size="sm"
                  variant="flat"
                  color="primary"
                  className="min-w-9 px-2 text-white"
                  onPress={() => setBetAmount((v) => +(v * 2).toFixed(2))}
                  isDisabled={controlsLocked}
                >
                  x2
                </Button>
                <Button
                  size="sm"
                  variant="flat"
                  color="primary"
                  className="min-w-9 px-2 text-white"
                  onPress={() => setBetAmount(balance)}
                  isDisabled={controlsLocked}
                >
                  Max
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[1, 10, 100, 1000].map((n) => (
                <Button
                  key={n}
                  size="sm"
                  variant="flat"
                  color="primary"
                  className="font-bold text-white"
                  onPress={() => quickBet(n)}
                  isDisabled={controlsLocked}
                >
                  {n >= 1000 ? '1K' : n}
                </Button>
              ))}
            </div>

            {phase === 'idle' && (
              <div>
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">Client seed</div>
                <Input
                  size="sm"
                  value={clientSeedInput}
                  onChange={(e) => setClientSeedInput(e.target.value.slice(0, 128))}
                  placeholder="Used for the roll ticket (with server seed + block hash)"
                  classNames={{
                    inputWrapper: 'border-border bg-surface2',
                    input: 'text-sm text-muted!',
                  }}
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                label="Multiplier, x"
                value={String(multiplier)}
                onChange={(e) => setFromMultiplier(parseNum(e.target.value, multiplier))}
                isDisabled={controlsLocked}
                classNames={{
                  inputWrapper: 'bg-surface2 border-border focus:bg-primary hover:bg-primary',
                  input: 'text-white!',
                }}
              />
              <Input
                type="number"
                label="Win chance, %"
                value={String(winChance)}
                onChange={(e) => setFromChance(parseNum(e.target.value, winChance))}
                isDisabled={controlsLocked}
                classNames={{
                  inputWrapper: 'bg-surface2 focus:bg-primary border-border',
                  input: 'text-white!',
                }}
              />
            </div>
            {mode === 'auto' && (
              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Number of bets"
                  value={autoNumberOfBets}
                  onChange={(e) => setAutoNumberOfBets(e.target.value)}
                  isDisabled={controlsLocked}
                  classNames={{ inputWrapper: 'bg-surface2 border-border', input: 'text-white!' }}
                />
                <Input
                  type="number"
                  label="Max bet"
                  value={String(autoMaxBet)}
                  onChange={(e) => setAutoMaxBet(Math.max(0, parseNum(e.target.value, 0)))}
                  isDisabled={controlsLocked}
                  classNames={{ inputWrapper: 'bg-surface2 border-border', input: 'text-white!' }}
                />
                <Input
                  type="number"
                  label="Stop on profit"
                  value={String(autoStopProfit)}
                  onChange={(e) => setAutoStopProfit(parseNum(e.target.value, 0))}
                  isDisabled={controlsLocked}
                  classNames={{ inputWrapper: 'bg-surface2 border-border', input: 'text-white!' }}
                />
                <Input
                  type="number"
                  label="Stop on loss"
                  value={String(autoStopLoss)}
                  onChange={(e) => setAutoStopLoss(parseNum(e.target.value, 0))}
                  isDisabled={controlsLocked}
                  classNames={{ inputWrapper: 'bg-surface2 border-border', input: 'text-white!' }}
                />
                <Input
                  type="number"
                  label="On win, % increase"
                  value={String(autoOnWinPct)}
                  onChange={(e) => setAutoOnWinPct(parseNum(e.target.value, 0))}
                  isDisabled={controlsLocked}
                  classNames={{ inputWrapper: 'bg-surface2 border-border', input: 'text-white!' }}
                />
                <Input
                  type="number"
                  label="On lose, % increase"
                  value={String(autoOnLosePct)}
                  onChange={(e) => setAutoOnLosePct(parseNum(e.target.value, 0))}
                  isDisabled={controlsLocked}
                  classNames={{ inputWrapper: 'bg-surface2 border-border', input: 'text-white!' }}
                />
              </div>
            )}

            <Button
              color="primary"
              className="font-bold text-black"
              onPress={primaryAction}
              isDisabled={loading}
            >
              {primaryLabel}
            </Button>

            {(phase === 'awaitingRoll' || phase === 'settled') && roundId && (
              <div className="rounded-lg border border-border bg-surface2 px-3 py-2 text-[10px] text-muted">
                <span className="tracking-widest">Round</span>
                <div className="mt-1 break-all font-mono text-white">{roundId}</div>
              </div>
            )}
          </>
        }
        rightPanel={
          <>
            <div className="flex items-center justify-center gap-2">
              <Button
                size="sm"
                variant={rollType === 'under' ? 'solid' : 'flat'}
                color={rollType === 'under' ? 'primary' : 'default'}
                className={rollType === 'under' ? 'text-black' : ''}
                isDisabled={controlsLocked}
                onPress={() => {
                  setRollType('under');
                  setTarget((v) => clamp(v, 2, 95));
                }}
              >
                Roll Under
              </Button>
              <Button
                size="sm"
                variant={rollType === 'over' ? 'solid' : 'flat'}
                color={rollType === 'over' ? 'primary' : 'default'}
                className={rollType === 'over' ? 'text-black' : ''}
                isDisabled={controlsLocked}
                onPress={() => {
                  setRollType('over');
                  setTarget((v) => clamp(v, 4, 98));
                }}
              >
                Roll Over
              </Button>
            </div>

            <div className="rounded-xl border border-border bg-black/30 p-5 min-h-[300px] items-center flex-col flex justify-center">
              <div className="mb-4 grid grid-cols-3 items-center text-center w-full">
                <div>
                  <div className="text-5xl font-extrabold tabular-nums text-white">{target.toString().padStart(2, '0')}</div>
                  <div className="text-xs text-muted">{rollType === 'under' ? 'Roll Under' : 'Roll Over'}</div>
                </div>
                <div className="text-4xl">🎲</div>
                <div>
                  <div
                    className={`text-5xl font-extrabold tabular-nums ${
                      lastWin === true ? 'text-accent' : lastWin === false ? 'text-danger' : 'text-white'
                    }`}
                  >
                    {lastRoll != null ? lastRoll.toString().padStart(2, '0') : '—'}
                  </div>
                  <div className="text-xs text-muted">Lucky number</div>
                </div>
              </div>

              <Slider
                aria-label="Dice target"
                minValue={minTarget}
                maxValue={maxTarget}
                value={target}
                fillOffset={rollType === 'over' ? maxTarget : undefined}
                onChange={(v) => {
                  const value = Number(v);
                  setTarget(value);
                  setFromChance(value);
                }}
                color="warning"
                step={1}
                className="px-2 w-full"
                isDisabled={controlsLocked}
              />
              <div className="mt-2 w-full text-center text-xs text-muted">Win range: {winRangeText}</div>
            </div>

            <div className="rounded-lg border border-border bg-surface2 px-4 py-2 text-center text-sm font-semibold text-white">
              Multiplier <span className="text-primary">x{multiplier.toFixed(2)}</span>
            </div>
            <div className="rounded-lg border border-border bg-surface2 px-4 py-2 text-xs text-muted">{status}</div>
          </>
        }
        toolbar={
          <BottomToolbar
            onStats={() => setShowStats(true)}
            onFairness={() => setShowFairness(true)}
            onHelp={() => setShowHelp(true)}
            onKeyboard={() => setShowKeyboard(true)}
            onFullscreen={toggleFullscreen}
            onSettings={() => setShowSettings(true)}
          />
        }
        
      />

      <Modal isOpen={showFairness} onOpenChange={setShowFairness} size="2xl" scrollBehavior="inside">
        <ModalContent className="border border-border bg-surface text-white">
          <ModalHeader className="flex flex-col gap-1 border-b border-border pb-3">
            <span className="text-lg font-semibold">Fairness</span>
            <span className="text-xs font-normal text-muted">
              After you place a bet, the server returns a hash of the server seed. When you roll, an EOS block hash is mixed in to
              produce the outcome; the server seed is then revealed for verification (same scheme as Coinflip).
            </span>
          </ModalHeader>
          <ModalBody className="space-y-6 pb-6 pt-4">
            {fairnessCommit ? (
              <>
                <FairnessCopyRow label="Round id" value={fairnessCommit.roundId} onCopied={onFairnessCopied} />
                <FairnessCopyRow
                  label="Server seed hash (SHA-256, committed before roll)"
                  value={fairnessCommit.serverSeedHash}
                  onCopied={onFairnessCopied}
                />
                <FairnessCopyRow label="Client seed" value={fairnessCommit.clientSeed} onCopied={onFairnessCopied} />
              </>
            ) : (
              <div className="text-sm text-muted">Place a bet to commit a round; the server seed hash and client seed appear here.</div>
            )}

            {fairnessReveal ? (
              <>
                <FairnessCopyRow label="Server seed (revealed after roll)" value={fairnessReveal.serverSeed} onCopied={onFairnessCopied} />
                {fairnessReveal.publicSeed != null && (
                  <FairnessCopyRow
                    label="Public seed (EOS block id at roll time)"
                    value={fairnessReveal.publicSeed}
                    onCopied={onFairnessCopied}
                  />
                )}
                <div className="grid gap-2 text-xs font-mono text-foreground sm:grid-cols-2">
                  {fairnessReveal.nonce != null && (
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">Nonce</div>
                      <div>{fairnessReveal.nonce}</div>
                    </div>
                  )}
                  {fairnessReveal.ticket != null && (
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">Ticket (0–999999)</div>
                      <div>{fairnessReveal.ticket}</div>
                    </div>
                  )}
                  {fairnessReveal.roll != null && (
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">Roll (1–95)</div>
                      <div>{fairnessReveal.roll}</div>
                    </div>
                  )}
                </div>
                <p className="text-[11px] leading-relaxed text-muted">
                  Verify: SHA-256(server seed as UTF-8 hex string) must equal the committed hash. Ticket = first 8 hex chars of
                  SHA-512(serverSeed:clientSeed:publicSeed:nonce:roundId) as int mod 1&nbsp;000&nbsp;000. Roll = (ticket mod 95) + 1.
                  Compare with the backend implementation in <span className="font-mono">provablyFair.ts</span>.
                </p>
              </>
            ) : (
              fairnessCommit && (
                <p className="text-xs text-muted">Roll once to reveal the server seed, public seed, ticket, and final face.</p>
              )
            )}
          </ModalBody>
        </ModalContent>
      </Modal>

      <CommonModals
        showStats={showStats}
        setShowStats={setShowStats}
        showFairness={showFairness}
        setShowFairness={setShowFairness}
        includeFairnessModal={false}
        showHelp={showHelp}
        setShowHelp={setShowHelp}
        showKeyboard={showKeyboard}
        setShowKeyboard={setShowKeyboard}
        showSettings={showSettings}
        setShowSettings={setShowSettings}
        statsContent="Wins/losses, streak and PnL can be added here."
        fairnessContent=""
        helpTitle="How Dice works"
        helpContent={
          <ul className="list-inside list-disc space-y-1">
            <li>Manual: set amount, roll under/over, and target. Optionally edit your client seed.</li>
            <li>Click Bet: your stake is taken and the server seed hash is committed (see Fairness).</li>
            <li>Click Roll: the server derives a 1–95 result; win/lose uses your locked target and payout uses the server multiplier.</li>
            <li>Win chance and multiplier in the UI follow 98 / chance; the server recomputes multiplier from your target when you bet.</li>
          </ul>
        }
        keyboardContent="Keyboard support placeholder."
        settingsContent={
          <>
            <Switch isSelected={turboMode} onValueChange={setTurboMode}>
              Turbo mode
            </Switch>
            <Switch isSelected={allSounds} onValueChange={setAllSounds}>
              All sounds
            </Switch>
          </>
        }
      />
    </>
  );
  // New layout scaffold: edit this function to change button positions/classNames/layout.
  const renderNew = () => renderClassic();

  return uiVariant === 'new' ? renderNew() : renderClassic();
}
*/
