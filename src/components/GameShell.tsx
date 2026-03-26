import { Card, CardBody } from '@heroui/react';
import type { ReactNode } from 'react';

type GameShellProps = {
  leftPanel: ReactNode;
  rightPanel: ReactNode;
  toolbar: ReactNode;
};

export default function GameShell({ leftPanel, rightPanel, toolbar }: GameShellProps) {
  return (
    <div className="min-h-screen bg-bg p-3">
      <div className="mx-auto max-w-[360px] lg:max-w-[1200px]">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[360px_1fr]">
          <Card className="border border-border bg-surface">
            <CardBody className="gap-3">{leftPanel}</CardBody>
          </Card>
          <Card className="border border-border bg-surface">
            <CardBody className="flex min-h-[520px] flex-col gap-4">{rightPanel}</CardBody>
          </Card>
        </div>
        <div className="mt-3 flex flex-wrap justify-end gap-2">{toolbar}</div>
      </div>
    </div>
  );
}
