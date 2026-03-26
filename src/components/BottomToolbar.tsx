import { Button } from '@heroui/react';
import { useState } from 'react';
import { useCallback } from 'react';
import { FaChartSimple, FaExpand, FaGear, FaHeart, FaKeyboard, FaQuestion, FaRegHeart, FaShield } from 'react-icons/fa6';
import { gameApi } from '../lib/api';
import { useSearchParams } from 'next/navigation';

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
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState('Waiting...');
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(0);
  const notify = useCallback((msg: string) => setStatus(msg), []);
  const likeGame = useCallback(async () => {
    if (liked) return;
    try {
      const res = await gameApi.like(token as string);
      setLikes(res.likes);
      setLiked(res.liked);
    } catch {
      notify('Could not register like.');
    }
  }, [liked, token, notify]);
  return (
    <div className='w-full'>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <Button size="sm" color='warning' variant="flat" onPress={likeGame} isDisabled={liked} className='text-danger'>
          {liked ? <FaHeart className='text-base text-danger' /> : <FaRegHeart className='text-base text-danger' />} {likes}
        </Button>
        <div className="flex flex-wrap justify-end gap-2">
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
        </div>
      </div>
      {!token && (
        <div className="mt-2 text-center text-xs text-muted">
          For production, open this game from the{' '}
          <a href="http://localhost:3002" className="text-gold underline">
            casino platform
          </a>
          .
        </div>
      )}
    </div>
  );
}
