'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';

import { authClient } from '@/auth/auth-client';
import { FormError, SubmitButton, TextField } from '@/components/form';

export function SignInForm() {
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
      setError(describeError(response.error.status));
      setIsPending(false);
      return;
    }

    router.replace('/');
    router.refresh();
  }

  return (
    <form onSubmit={signIn} className="flex flex-col gap-5">
      <TextField
        label="Username"
        name="username"
        autoComplete="username"
        autoCapitalize="none"
        required
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
      <FormError>{error}</FormError>
      <SubmitButton isPending={isPending}>Sign in</SubmitButton>
    </form>
  );
}

function describeError(status: number): string {
  if (status === 429) {
    return 'Too many attempts. Wait a few seconds and try again.';
  }
  if (status >= 400 && status < 500) {
    return 'Wrong username or password.';
  }

  return 'Something went wrong. Try again.';
}
