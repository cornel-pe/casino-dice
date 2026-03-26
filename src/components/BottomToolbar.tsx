import { Button } from '@heroui/react';
import { FaChartSimple, FaExpand, FaGear, FaKeyboard, FaQuestion, FaShield } from 'react-icons/fa6';

type BottomToolbarProps = {
  onStats: () => void;
  onFairness: () => void;
  onHelp: () => void;
  onKeyboard: () => void;
  onFullscreen?: () => void;
  onSettings: () => void;
};

export default function BottomToolbar({
  onStats,
  onFairness,
  onHelp,
  onKeyboard,
  onFullscreen,
  onSettings,
}: BottomToolbarProps) {
  return (
    <>
      <Button size="sm" variant="flat" isIconOnly color="warning" aria-label="Statistics" onPress={onStats}>
        <FaChartSimple className="text-primary" />
      </Button>
      <Button size="sm" variant="flat" isIconOnly color="warning" aria-label="Fairness" onPress={onFairness}>
        <FaShield className="text-primary" />
      </Button>
      <Button size="sm" variant="flat" isIconOnly color="warning" aria-label="Help" onPress={onHelp}>
        <FaQuestion className="text-primary" />
      </Button>
      <Button size="sm" variant="flat" isIconOnly color="warning" aria-label="Keyboard" onPress={onKeyboard}>
        <FaKeyboard className="text-primary" />
      </Button>
      <Button size="sm" variant="flat" isIconOnly color="warning" aria-label="Fullscreen" onPress={onFullscreen}>
        <FaExpand className="text-primary" />
      </Button>
      <Button size="sm" variant="flat" isIconOnly color="warning" aria-label="Settings" onPress={onSettings}>
        <FaGear className="text-primary" />
      </Button>
    </>
  );
}
