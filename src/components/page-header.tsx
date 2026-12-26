import Link from 'next/link';

export function PageHeader({
  title,
  backTo,
  backLabel,
}: {
  title: string;
  backTo: string;
  backLabel: string;
}) {
  return (
    <header className="flex flex-col gap-1">
      <Link href={backTo} className="self-start py-3 text-neutral-400 text-sm">
        ← {backLabel}
      </Link>
      <h1 className="font-bold text-3xl">{title}</h1>
    </header>
  );
}
