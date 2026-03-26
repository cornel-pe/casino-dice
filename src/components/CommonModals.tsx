import { Modal, ModalBody, ModalContent, ModalHeader } from '@heroui/react';
import type { ReactNode } from 'react';

type CommonModalsProps = {
  showStats: boolean;
  setShowStats: (open: boolean) => void;
  showFairness: boolean;
  setShowFairness: (open: boolean) => void;
  /** When false, the Fairness modal is not rendered (host page can provide its own). */
  includeFairnessModal?: boolean;
  showHelp: boolean;
  setShowHelp: (open: boolean) => void;
  showKeyboard: boolean;
  setShowKeyboard: (open: boolean) => void;
  showSettings: boolean;
  setShowSettings: (open: boolean) => void;
  statsContent: ReactNode;
  fairnessContent: ReactNode;
  helpContent: ReactNode;
  keyboardContent: ReactNode;
  settingsContent: ReactNode;
  helpTitle?: string;
};

export default function CommonModals({
  showStats,
  setShowStats,
  showFairness,
  setShowFairness,
  includeFairnessModal = true,
  showHelp,
  setShowHelp,
  showKeyboard,
  setShowKeyboard,
  showSettings,
  setShowSettings,
  statsContent,
  fairnessContent,
  helpContent,
  keyboardContent,
  settingsContent,
  helpTitle = 'Help',
}: CommonModalsProps) {
  return (
    <>
      <Modal isOpen={showStats} onOpenChange={setShowStats}>
        <ModalContent className="border border-border bg-surface text-white">
          <ModalHeader>Stats</ModalHeader>
          <ModalBody className="pb-6 text-sm text-muted">{statsContent}</ModalBody>
        </ModalContent>
      </Modal>
      {includeFairnessModal && (
        <Modal isOpen={showFairness} onOpenChange={setShowFairness} size="2xl" scrollBehavior="inside">
          <ModalContent className="border border-border bg-surface text-white">
            <ModalHeader>Fairness</ModalHeader>
            <ModalBody className="pb-6 text-sm text-muted">{fairnessContent}</ModalBody>
          </ModalContent>
        </Modal>
      )}
      <Modal isOpen={showHelp} onOpenChange={setShowHelp}>
        <ModalContent className="border border-border bg-surface text-white">
          <ModalHeader>{helpTitle}</ModalHeader>
          <ModalBody className="pb-6 text-sm text-muted">{helpContent}</ModalBody>
        </ModalContent>
      </Modal>
      <Modal isOpen={showKeyboard} onOpenChange={setShowKeyboard}>
        <ModalContent className="border border-border bg-surface text-white">
          <ModalHeader>Shortcuts</ModalHeader>
          <ModalBody className="pb-6 text-sm text-muted">{keyboardContent}</ModalBody>
        </ModalContent>
      </Modal>
      <Modal isOpen={showSettings} onOpenChange={setShowSettings}>
        <ModalContent className="border border-border bg-surface text-white">
          <ModalHeader>Settings</ModalHeader>
          <ModalBody className="space-y-3 pb-6">{settingsContent}</ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
}
