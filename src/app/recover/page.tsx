import type { Metadata } from 'next';

import { RecoverForm } from './recover-form';

export const metadata: Metadata = { title: 'Recover your account' };

export default function RecoverPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-5">
      <RecoverForm />
    </main>
  );
}
