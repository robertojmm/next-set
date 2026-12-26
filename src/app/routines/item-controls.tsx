import { useTexts } from '@/i18n/language-provider';

export function ItemControls({
  name,
  onRemove,
  onMoveUp,
  onMoveDown,
}: {
  name: string;
  onRemove: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}) {
  const texts = useTexts().editor;
  const controls = [
    { label: texts.moveUp(name), symbol: '↑', onClick: onMoveUp },
    { label: texts.moveDown(name), symbol: '↓', onClick: onMoveDown },
    { label: texts.remove(name), symbol: '×', onClick: onRemove },
  ];

  return (
    <div className="flex shrink-0">
      {controls.map(({ label, symbol, onClick }) => (
        <button
          key={symbol}
          type="button"
          aria-label={label}
          disabled={!onClick}
          onClick={onClick}
          className="size-10 cursor-pointer text-lg text-neutral-400 hover:text-neutral-100 disabled:cursor-default disabled:opacity-25"
        >
          {symbol}
        </button>
      ))}
    </div>
  );
}
