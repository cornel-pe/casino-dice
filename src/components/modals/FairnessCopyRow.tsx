import { Snippet } from '@heroui/react';

export type FairnessCopyRowProps = {
  label: string;
  value: string;
  onCopied?: () => void;
};

export default function FairnessCopyRow({ label, value, onCopied }: FairnessCopyRowProps) {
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

