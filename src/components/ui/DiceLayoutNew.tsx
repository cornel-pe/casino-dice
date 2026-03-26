'use client';

import BottomToolbar from "../BottomToolbar";
import { DiceUiProps } from "../types";
import { Button, Input, Slider, Tab, Tabs } from '@heroui/react';
import GameShell from '../GameShell';
import type { DiceMode } from '../../hooks/useDiceGame';
import { parseNum } from '../../hooks/useDiceGame';
import { useUiStore } from '../../state/uiStore';
import { clamp } from "framer-motion";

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
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-white">Dice</span>
            <span className="text-sm font-semibold text-muted">${props.balance.toFixed(2)}</span>
          </div>

          <Tabs
            selectedKey={props.mode}
            onSelectionChange={(key) => props.setMode(String(key) as DiceMode)}
            variant="solid"
            fullWidth
            color="primary"
            classNames={{
              tabList: 'bg-black/50 scrollbar-hide!',
              tab: 'font-bold ',
              tabContent: 'text-white/80 font-bold group-data-[selected=true]:text-black',
            }}
            isDisabled={props.controlsLocked}
          >
            <Tab key="manual" title="Manual" />
            <Tab key="auto" title="Auto" />
          </Tabs>

          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-muted">
            <span>Amount</span>
            <span>${props.betAmount.toFixed(2)}</span>
          </div>

          <div className="flex min-h-12 items-stretch overflow-hidden rounded-lg border border-border bg-surface2">
            <Input
              type="number"
              value={String(props.betAmount)}
              onChange={(e) => props.setBetAmount(Math.max(0, parseNum(e.target.value, 0)))}
              isDisabled={props.controlsLocked}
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
                onPress={() => props.setBetAmount((v) => +(v / 2).toFixed(2))}
                isDisabled={props.controlsLocked}
              >
                /2
              </Button>
              <Button
                size="sm"
                variant="flat"
                color="primary"
                className="min-w-9 px-2 text-white"
                onPress={() => props.setBetAmount((v) => +(v * 2).toFixed(2))}
                isDisabled={props.controlsLocked}
              >
                x2
              </Button>
              <Button
                size="sm"
                variant="flat"
                color="primary"
                className="min-w-9 px-2 text-white"
                onPress={() => props.setBetAmount(props.balance)}
                isDisabled={props.controlsLocked}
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
                isDisabled={props.controlsLocked}
              >
                {n >= 1000 ? '1K' : n}
              </Button>
            ))}
          </div>

          {!props.controlsLocked && (
            <div>
              <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">Client seed</div>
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
            className={`font-bold ${props.primaryColor === 'danger' ? 'text-white' : 'text-black'}`}
            onPress={props.primaryAction}
            isDisabled={props.loading && props.primaryColor !== 'danger'}
          >
            {props.primaryLabel}
          </Button>
        </>
      }
      rightPanel={
        <>
          <div className="flex items-center justify-center gap-2">
            <Button
              size="sm"
              variant={props.rollType === 'under' ? 'solid' : 'flat'}
              color={props.rollType === 'under' ? 'primary' : 'default'}
              className={props.rollType === 'under' ? 'text-black' : ''}
              isDisabled={props.controlsLocked}
              onPress={() => {
                props.setRollType('under');
                props.setTarget((v) => clamp(v, 2, 95));
              }}
            >
              Roll Under
            </Button>
            <Button
              size="sm"
              variant={props.rollType === 'over' ? 'solid' : 'flat'}
              color={props.rollType === 'over' ? 'primary' : 'default'}
              className={props.rollType === 'over' ? 'text-black' : ''}
              isDisabled={props.controlsLocked}
              onPress={() => {
                props.setRollType('over');
                props.setTarget((v) => clamp(v, 4, 98));
              }}
            >
              Roll Over
            </Button>
          </div>

          <div className="rounded-xl border border-border bg-black/30 p-5 min-h-[300px] items-center flex-col flex justify-center">
            <div className="mb-4 grid grid-cols-3 items-center text-center w-full">
              <div>
                <div className="text-5xl font-extrabold tabular-nums text-white">{props.target.toString().padStart(2, '0')}</div>
                <div className="text-xs text-muted">{props.rollType === 'under' ? 'Roll Under' : 'Roll Over'}</div>
              </div>
              <div className="text-4xl">🎲</div>
              <div>
                <div
                  className={`text-5xl font-extrabold tabular-nums ${
                    props.lastWin === true ? 'text-accent' : props.lastWin === false ? 'text-danger' : 'text-white'
                  }`}
                >
                  {props.lastRoll != null ? props.lastRoll.toString().padStart(2, '0') : '—'}
                </div>
                <div className="text-xs text-muted">Lucky number</div>
              </div>
            </div>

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
              className="px-2 w-full"
              isDisabled={props.controlsLocked}
            />
            <div className="mt-2 text-center text-xs text-muted">Win range: {props.winRangeText}</div>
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

