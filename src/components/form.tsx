import type { InputHTMLAttributes, ReactNode } from 'react';

export function TextField({
  label,
  hint,
  ...input
}: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-2">
      <span className="font-semibold">{label}</span>
      <input {...input} className="h-12 rounded-xl bg-neutral-900 px-4" />
      {hint && <span className="text-neutral-400 text-sm">{hint}</span>}
    </label>
  );
}

export function SubmitButton({ isPending, children }: { isPending: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={isPending}
      className="h-12 cursor-pointer rounded-xl bg-lime-400 font-semibold text-neutral-950 disabled:opacity-60"
    >
      {children}
    </button>
  );
}

export function FormError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="text-red-400 text-sm empty:hidden">
      {children}
    </p>
  );
}
