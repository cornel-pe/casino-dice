'use client';

import BottomToolbar from "../BottomToolbar";
import { DiceUiProps } from "../types";
import { Button, Input, Slider, Tab, Tabs } from '@heroui/react';
import GameShell from '../GameShell';
import type { DiceMode } from '../../hooks/useDiceGame';
import { parseNum } from '../../hooks/useDiceGame';
import { useUiStore } from '../../state/uiStore';

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

/**
 * New layout scaffold.
 * Customize this component freely (positions/classNames/structure) while keeping props identical.
 */
export default function DiceLayoutNew(props: DiceUiProps) {
  const openModal = useUiStore((s) => s.open);

  const toggleFullscreen = async () => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
    else await document.exitFullscreen();
  };

  const quickBet = (n: number) => props.setBetAmount(n);

  return (
    <GameShell
      leftPanel={
        <>
          <div
            style={{
              fontFamily:
                'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
            }}
          >
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-xs font-semibold uppercase tracking-[0.22em] text-muted">Dice</div>
                <div className="text-[10px] text-muted/80">Neon layout</div>
              </div>
              <div className="rounded-full border border-border bg-surface2 px-3 py-1 text-xs font-semibold tabular-nums text-white">
                ${props.balance.toFixed(2)}
              </div>
            </div>
          </div>

          <Tabs
            selectedKey={props.mode}
            onSelectionChange={(key) => props.setMode(String(key) as DiceMode)}
            variant="solid"
            fullWidth
            color="primary"
            classNames={{
              tabList: 'bg-black/40 border border-border/60 rounded-xl p-1 scrollbar-hide!',
              tab: 'font-bold data-[selected=true]:shadow-[0_0_24px_rgba(168,85,247,0.35)]',
              tabContent: 'text-white/80 font-bold group-data-[selected=true]:text-black',
            }}
            isDisabled={props.controlsLocked}
          >
            <Tab key="manual" title="Manual" />
            <Tab key="auto" title="Auto" />
          </Tabs>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-border bg-black/25 px-3 py-2">
              <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">Bet</div>
              <div className="mt-1 text-lg font-bold tabular-nums text-white">${props.betAmount.toFixed(2)}</div>
            </div>
            <div className="rounded-xl border border-border bg-black/25 px-3 py-2 text-right">
              <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">Action</div>
              <div className="mt-1 text-xs font-semibold text-muted">{props.primaryLabel}</div>
            </div>
          </div>

          <div className="flex min-h-12 items-stretch overflow-hidden rounded-xl border border-border bg-surface2">
            <Input
              type="number"
              value={String(props.betAmount)}
              onChange={(e) => props.setBetAmount(Math.max(0, parseNum(e.target.value, 0)))}
              isDisabled={props.controlsLocked}
              classNames={{
                base: 'min-w-0 flex-1',
                inputWrapper:
                  'h-12 min-h-12 rounded-none border-none bg-transparent px-3 shadow-none data-[hover=true]:bg-transparent group-data-[focus=true]:bg-transparent',
                input: 'text-lg font-semibold text-white! tabular-nums',
              }}
            />
            <div className="flex shrink-0 items-center gap-1 border-l border-border pl-1 pr-2">
              <Button
                size="sm"
                variant="solid"
                className="min-w-9 px-2 font-bold text-white bg-primary/10"
                onPress={() => props.setBetAmount((v) => +(v / 2).toFixed(2))}
                isDisabled={props.controlsLocked}
              >
                /2
              </Button>
              <Button
                size="sm"
                variant="solid"
                className="min-w-9 px-2 font-bold text-white bg-primary/10"
                onPress={() => props.setBetAmount((v) => +(v * 2).toFixed(2))}
                isDisabled={props.controlsLocked}
              >
                x2
              </Button>
              <Button
                size="sm"
                variant="solid"
                className="min-w-9 px-2 font-bold text-white bg-primary/10"
                onPress={() => props.setBetAmount(props.balance)}
                isDisabled={props.controlsLocked}
              >
                Max
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 overflow-x-auto rounded-xl  bg-black/20 scrollbar-hide">
            {[1, 10, 100, 1000].map((n) => (
              <Button
                key={n}
                size="sm"
                variant="solid"
                className="shrink-0 font-extrabold bg-primary/10"
                onPress={() => quickBet(n)}
                isDisabled={props.controlsLocked}
              >
                {n >= 1000 ? '1K' : n}
              </Button>
            ))}
          </div>

          {!props.controlsLocked && (
            <div>
              <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">Client seed</div>
              <Input
                size="sm"
                value={props.clientSeedInput}
                onChange={(e) => props.setClientSeedInput(e.target.value.slice(0, 128))}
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
              value={String(props.multiplier)}
              onChange={(e) => props.setFromMultiplier(parseNum(e.target.value, props.multiplier))}
              isDisabled={props.controlsLocked}
              classNames={{
                inputWrapper: 'bg-surface2 border-border focus:bg-primary hover:bg-primary',
                input: 'text-white!',
              }}
            />
            <Input
              type="number"
              label="Win chance, %"
              value={String(props.winChance)}
              onChange={(e) => props.setFromChance(parseNum(e.target.value, props.winChance))}
              isDisabled={props.controlsLocked}
              classNames={{
                inputWrapper: 'bg-surface2 focus:bg-primary border-border',
                input: 'text-white!',
              }}
            />
          </div>

          {props.mode === 'auto' && (
            <div className="grid grid-cols-2 gap-2">
              <Input
                label="Number of bets"
                placeholder="∞ or a number"
                value={props.autoNumberOfBets}
                onChange={(e) => props.setAutoNumberOfBets(e.target.value)}
                isDisabled={props.controlsLocked}
                classNames={{ inputWrapper: 'bg-surface2 border-border', input: 'text-white!' }}
              />
              <Input
                type="number"
                label="Max bet (0 = no cap)"
                value={String(props.autoMaxBet)}
                onChange={(e) => props.setAutoMaxBet(Math.max(0, parseNum(e.target.value, 0)))}
                isDisabled={props.controlsLocked}
                classNames={{ inputWrapper: 'bg-surface2 border-border', input: 'text-white!' }}
              />
              <Input
                type="number"
                label="Stop on profit (0 = off)"
                value={String(props.autoStopProfit)}
                onChange={(e) => props.setAutoStopProfit(parseNum(e.target.value, 0))}
                isDisabled={props.controlsLocked}
                classNames={{ inputWrapper: 'bg-surface2 border-border', input: 'text-white!' }}
              />
              <Input
                type="number"
                label="Stop on loss (0 = off)"
                value={String(props.autoStopLoss)}
                onChange={(e) => props.setAutoStopLoss(parseNum(e.target.value, 0))}
                isDisabled={props.controlsLocked}
                classNames={{ inputWrapper: 'bg-surface2 border-border', input: 'text-white!' }}
              />
              <Input
                type="number"
                label="On win, % increase"
                value={String(props.autoOnWinPct)}
                onChange={(e) => props.setAutoOnWinPct(parseNum(e.target.value, 0))}
                isDisabled={props.controlsLocked}
                classNames={{ inputWrapper: 'bg-surface2 border-border', input: 'text-white!' }}
              />
              <Input
                type="number"
                label="On lose, % increase"
                value={String(props.autoOnLosePct)}
                onChange={(e) => props.setAutoOnLosePct(parseNum(e.target.value, 0))}
                isDisabled={props.controlsLocked}
                classNames={{ inputWrapper: 'bg-surface2 border-border', input: 'text-white!' }}
              />
            </div>
          )}

          <Button
            color={props.primaryColor}
            variant={props.primaryColor === 'danger' ? 'solid' : 'shadow'}
            radius="full"
            className={`h-12 font-extrabold tracking-wide ${props.primaryColor === 'danger' ? 'text-white' : 'text-black'}`}
            onPress={props.primaryAction}
            isDisabled={props.loading && props.primaryColor !== 'danger'}
          >
            {props.primaryLabel}
          </Button>
        </>
      }
      rightPanel={
        <>
          <div className="grid grid-cols-2 gap-2">
            <Button
              size="sm"
              variant={props.rollType === 'under' ? 'shadow' : 'bordered'}
              color={props.rollType === 'under' ? 'primary' : 'default'}
              className={`font-extrabold ${props.rollType === 'under' ? 'text-black' : 'text-white'}`}
              isDisabled={props.controlsLocked}
              onPress={() => {
                props.setRollType('under');
                props.setTarget((v) => clamp(v, 2, 95));
              }}
            >
              UNDER
            </Button>
            <Button
              size="sm"
              variant={props.rollType === 'over' ? 'shadow' : 'bordered'}
              color={props.rollType === 'over' ? 'primary' : 'default'}
              className={`font-extrabold ${props.rollType === 'over' ? 'text-black' : 'text-white'}`}
              isDisabled={props.controlsLocked}
              onPress={() => {
                props.setRollType('over');
                props.setTarget((v) => clamp(v, 4, 98));
              }}
            >
              OVER
            </Button>
          </div>

          <div className="min-h-[300px] flex flex-col justify-center relative overflow-hidden rounded-2xl border border-border bg-[url('/assets/images/dice.png')] p-5 bg-cover bg-center">
            <div className="pointer-events-none absolute inset-0 opacity-60 bg-black/40" />

            <div className="relative grid grid-cols-3 items-center text-center">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">Target</div>
                <div className="mt-1 text-5xl font-extrabold tabular-nums text-white">{props.target.toString().padStart(2, '0')}</div>
              </div>
              <div className="text-4xl drop-shadow-[0_0_18px_rgba(34,211,238,0.35)]">🎲</div>
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">Roll</div>
                <div
                  className={`mt-1 text-5xl font-extrabold tabular-nums ${
                    props.lastWin === true ? 'text-accent' : props.lastWin === false ? 'text-danger' : 'text-white'
                  }`}
                >
                  {props.lastRoll != null ? props.lastRoll.toString().padStart(2, '0') : '—'}
                </div>
              </div>
            </div>

            <div className="relative mt-5">
              <Slider
                aria-label="Dice target"
                minValue={props.minTarget}
                maxValue={props.maxTarget}
                value={props.target}
                fillOffset={props.rollType === 'over' ? props.maxTarget : undefined}
                onChange={(v) => {
                  const value = Number(v);
                  props.setTarget(value);
                  props.setFromChance(value);
                }}
                color="primary"
                step={1}
                className="px-1"
                isDisabled={props.controlsLocked}
                classNames={{
                  track: 'h-3 bg-black/40',
                  filler: `h-3 ${props.rollType === 'over' ? 'bg-gradient-to-r ' : 'bg-gradient-to-l '} from-purple-500 via-cyan-400 to-amber-300`,
                  thumb:
                    'size-6 border-2 border-white bg-black shadow-[0_0_0_6px_rgba(168,85,247,0.20)] data-[dragging=true]:shadow-[0_0_0_10px_rgba(34,211,238,0.18)]',
                }}
              />
              <div className="mt-3 text-center text-xs font-semibold text-muted">
                Win range <span className="text-white">{props.winRangeText}</span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-surface2 px-4 py-2 text-center text-sm font-semibold text-white">
            Multiplier <span className="text-primary">x{props.multiplier.toFixed(2)}</span>
          </div>
          <div className="rounded-lg border border-border bg-surface2 px-4 py-2 text-xs text-muted">{props.status}</div>
        </>
      }
      toolbar={
        <BottomToolbar
          onStats={() => openModal('stats')}
          onFairness={() => openModal('fairness')}
          onHelp={() => openModal('help')}
          onKeyboard={() => openModal('keyboard')}
          onFullscreen={toggleFullscreen}
          onSettings={() => openModal('settings')}
        />
      }
    />
  );
}

