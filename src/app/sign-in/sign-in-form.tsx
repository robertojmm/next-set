'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';

import { authClient } from '@/auth/auth-client';
import { FormError, SubmitButton, TextField } from '@/components/form';
import { useTexts } from '@/i18n/language-provider';
import type { Texts } from '@/i18n/texts';

export function SignInForm() {
  const texts = useTexts();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    setIsPending(true);

    const response = await authClient.signIn
      .username({
        username: String(form.get('username')),
        password: String(form.get('password')),
      })
      .catch(() => ({ error: { status: 0 } }));

    if (response.error) {
      setError(describeError(response.error.status, texts.signIn));
      setIsPending(false);
      return;
    }

    router.replace('/');
    router.refresh();
  }

  return (
    <form onSubmit={signIn} className="flex flex-col gap-5">
      <TextField
        label={texts.form.username}
        name="username"
        autoComplete="username"
        autoCapitalize="none"
        required
      />
      <TextField
        label={texts.form.password}
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
      <FormError>{error}</FormError>
      <SubmitButton isPending={isPending}>{texts.signIn.title}</SubmitButton>
    </form>
  );
}

function describeError(status: number, texts: Texts['signIn']): string {
  if (status === 429) {
    return texts.tooManyAttempts;
  }
  if (status >= 400 && status < 500) {
    return texts.refused;
  }

  return texts.failed;
}
