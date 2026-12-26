'use client';

import { useState, useTransition } from 'react';

import { FormError } from '@/components/form';

import { inviteFriend } from './actions';

const BUTTON =
  'h-12 flex-1 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900 disabled:opacity-40';

export function InviteFriend() {
  const [link, setLink] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [isPending, startTransition] = useTransition();

  function invite() {
    setProblem(null);
    startTransition(async () => {
      try {
        const created = await inviteFriend();

        setLink(created);
        setProblem(
          created
            ? null
            : 'You already have 3 invitations waiting. Each one is freed when it is used, or after 7 days.',
        );
      } catch {
        setProblem('The invitation could not be created. Try again.');
      }
    });
  }

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setIsCopied(true);
    } catch {
      setProblem('It could not be copied. Select the link and copy it by hand.');
    }
  }

  async function share(url: string) {
    try {
      await navigator.share({ title: 'Next Set', text: 'Join me on Next Set', url });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        setProblem('It could not be shared. Copy the link instead.');
      }
    }
  }

  if (!link) {
    return (
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={invite}
          disabled={isPending}
          className="cursor-pointer p-2 text-lime-400 text-sm disabled:opacity-40"
        >
          Invite a friend
        </button>
        <FormError>{problem}</FormError>
      </div>
    );
  }

  return (
    <section className="flex flex-col gap-3 rounded-xl bg-neutral-900 p-4">
      <h2 className="font-semibold">Send this link to your friend</h2>
      <p className="text-neutral-400 text-sm">
        It creates one account and lasts 7 days. You will not see it again.
      </p>
      <p className="select-all break-all rounded-lg bg-neutral-950 p-3 text-sm">{link}</p>
      <div className="flex gap-2">
        {'share' in navigator && (
          <button type="button" onClick={() => share(link)} className={BUTTON}>
            Share
          </button>
        )}
        <button type="button" onClick={() => copy(link)} className={BUTTON}>
          {isCopied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <FormError>{problem}</FormError>
    </section>
  );
}
