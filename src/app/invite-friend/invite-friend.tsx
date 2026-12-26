'use client';

import { useState, useTransition } from 'react';

import { FormError } from '@/components/form';
import { useTexts } from '@/i18n/language-provider';

import { inviteFriend } from './actions';

const BUTTON =
  'h-12 flex-1 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900 disabled:opacity-40';

export function InviteFriend() {
  const texts = useTexts();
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
        setProblem(created ? null : texts.invite.tooMany);
      } catch {
        setProblem(texts.invite.failed);
      }
    });
  }

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setIsCopied(true);
    } catch {
      setProblem(texts.invite.copyFailed);
    }
  }

  async function share(url: string) {
    try {
      await navigator.share({ title: 'Next Set', text: texts.invite.shareText, url });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        setProblem(texts.invite.shareFailed);
      }
    }
  }

  if (!link) {
    return (
      <>
        <p className="text-neutral-300">{texts.invite.about}</p>
        <p className="text-neutral-400 text-sm">{texts.invite.limit}</p>
        <button
          type="button"
          onClick={invite}
          disabled={isPending}
          className="h-12 cursor-pointer rounded-xl bg-lime-400 font-semibold text-neutral-950 disabled:opacity-60"
        >
          {texts.invite.create}
        </button>
        <FormError>{problem}</FormError>
      </>
    );
  }

  return (
    <section className="flex flex-col gap-3 rounded-xl bg-neutral-900 p-4">
      <h2 className="font-semibold">{texts.invite.title}</h2>
      <p className="text-neutral-400 text-sm">{texts.invite.explanation}</p>
      <p className="select-all break-all rounded-lg bg-neutral-950 p-3 text-sm">{link}</p>
      <div className="flex gap-2">
        {'share' in navigator && (
          <button type="button" onClick={() => share(link)} className={BUTTON}>
            {texts.invite.share}
          </button>
        )}
        <button type="button" onClick={() => copy(link)} className={BUTTON}>
          {isCopied ? texts.copied : texts.copy}
        </button>
      </div>
      <FormError>{problem}</FormError>
    </section>
  );
}
