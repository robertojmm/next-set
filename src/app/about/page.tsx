import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { requireUser } from '@/auth/session';
import { AppVersion } from '@/components/app-version';
import { PageHeader } from '@/components/page-header';
import { getTexts } from '@/i18n/server';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).about.title };
}

export default async function AboutPage() {
  const user = await requireUser();
  const { about: texts, account, exercises, more } = await getTexts();

  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 p-5">
      <PageHeader title={texts.title} backTo="/more" backLabel={more.title} />
      <p className="text-neutral-300">{texts.summary}</p>

      <Card title={texts.whatWeKeep}>
        <ul className="flex list-disc flex-col gap-2 pl-4.5">
          {texts.kept.map(item => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Card>

      <Card title={texts.whoElse}>
        <p>{texts.hosting}</p>
        <p>{texts.noAds}</p>
        {!user.isDemo && (
          <p>
            {texts.yourChoice}{' '}
            <Link href="/account" className="underline">
              {account.title}
            </Link>
            .
          </p>
        )}
      </Card>

      <Card title={texts.credits}>
        <p>
          {texts.exercisesFrom}{' '}
          <ExternalLink href="https://github.com/yuhonas/free-exercise-db">
            free-exercise-db
          </ExternalLink>
          , {texts.publicDomain}
        </p>
        <p>
          {exercises.drawingsBy}{' '}
          <ExternalLink href="https://github.com/everkinetic/data">Everkinetic</ExternalLink>,{' '}
          {exercises.via} <ExternalLink href="https://wger.de">wger</ExternalLink>,{' '}
          {exercises.resized} ·{' '}
          <ExternalLink href="https://creativecommons.org/licenses/by-sa/3.0/">
            CC BY-SA 3.0
          </ExternalLink>
        </p>
      </Card>

      <div className="text-center">
        <AppVersion />
      </div>
    </main>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-xl bg-neutral-900 p-4 text-neutral-300 text-sm">
      <h2 className="font-semibold text-base text-neutral-100">{title}</h2>
      {children}
    </section>
  );
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="underline">
      {children}
    </a>
  );
}
