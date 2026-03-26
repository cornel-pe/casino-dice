'use client';

import { Modal, ModalBody, ModalContent, ModalHeader, Switch } from '@heroui/react';
import FairnessCopyRow from './FairnessCopyRow';
import { useUiStore } from '../../state/uiStore';
import type { DiceFairnessReveal } from '../../lib/api';
import type { DiceFairnessCommit } from '../../hooks/useDiceGame';

export default function DiceModals(props: {
  fairnessCommit: DiceFairnessCommit | null;
  fairnessReveal: DiceFairnessReveal | null;
  onNotify: (msg: string) => void;
  turboMode: boolean;
  setTurboMode: (v: boolean) => void;
  allSounds: boolean;
  setAllSounds: (v: boolean) => void;
}) {
  const { fairnessCommit, fairnessReveal, onNotify } = props;
  const modals = useUiStore((s) => s.modals);
  const set = useUiStore((s) => s.set);

  const onCopied = () => onNotify('Copied to clipboard.');

  return (
    <>
      <Modal isOpen={modals.stats} onOpenChange={(open) => set('stats', open)}>
        <ModalContent className="border border-border bg-surface text-white">
          <ModalHeader>Stats</ModalHeader>
          <ModalBody className="pb-6 text-sm text-muted">Wins/losses, streak and PnL can be added here.</ModalBody>
        </ModalContent>
      </Modal>

      <Modal isOpen={modals.fairness} onOpenChange={(open) => set('fairness', open)} size="2xl" scrollBehavior="inside">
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
                <FairnessCopyRow label="Round id" value={fairnessCommit.roundId} onCopied={onCopied} />
                <FairnessCopyRow
                  label="Server seed hash (SHA-256, committed before roll)"
                  value={fairnessCommit.serverSeedHash}
                  onCopied={onCopied}
                />
                <FairnessCopyRow label="Client seed" value={fairnessCommit.clientSeed} onCopied={onCopied} />
              </>
            ) : (
              <div className="text-sm text-muted">Place a bet to commit a round; the server seed hash and client seed appear here.</div>
            )}

            {fairnessReveal ? (
              <>
                <FairnessCopyRow label="Server seed (revealed after roll)" value={fairnessReveal.serverSeed} onCopied={onCopied} />
                {fairnessReveal.publicSeed != null && (
                  <FairnessCopyRow label="Public seed (EOS block id at roll time)" value={fairnessReveal.publicSeed} onCopied={onCopied} />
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
              fairnessCommit && <p className="text-xs text-muted">Roll once to reveal the server seed, public seed, ticket, and final face.</p>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>

      <Modal isOpen={modals.help} onOpenChange={(open) => set('help', open)}>
        <ModalContent className="border border-border bg-surface text-white">
          <ModalHeader>How Dice works</ModalHeader>
          <ModalBody className="pb-6 text-sm text-muted">
            <ul className="list-inside list-disc space-y-1">
              <li>Manual: set amount, roll under/over, and target. Optionally edit your client seed.</li>
              <li>Bet commits the server seed hash; Roll reveals the result.</li>
              <li>Auto uses stop/limits and win/lose stake scaling.</li>
            </ul>
          </ModalBody>
        </ModalContent>
      </Modal>

      <Modal isOpen={modals.keyboard} onOpenChange={(open) => set('keyboard', open)}>
        <ModalContent className="border border-border bg-surface text-white">
          <ModalHeader>Shortcuts</ModalHeader>
          <ModalBody className="pb-6 text-sm text-muted">Keyboard support placeholder.</ModalBody>
        </ModalContent>
      </Modal>

      <Modal isOpen={modals.settings} onOpenChange={(open) => set('settings', open)} placement="bottom-center" size="sm">
        <ModalContent className="border border-border bg-surface text-white">
          <ModalHeader>Settings</ModalHeader>
          <ModalBody className="space-y-3 pb-6">
            <Switch isSelected={props.turboMode} onValueChange={props.setTurboMode}>
              Turbo mode
            </Switch>
            <Switch isSelected={props.allSounds} onValueChange={props.setAllSounds}>
              All sounds
            </Switch>
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
}

