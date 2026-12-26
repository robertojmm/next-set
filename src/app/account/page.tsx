import type { Metadata } from 'next';
import Link from 'next/link';

import { findRecoveryCodeDate } from '@/auth/recovery.service';
import { requireMember } from '@/auth/session';
import { LocalDate } from '@/components/local-date';
import { MenuGroup, MenuLink } from '@/components/menu';
import { PageHeader } from '@/components/page-header';
import { getDatabase } from '@/database/connection';
import { getTexts } from '@/i18n/server';

import { DownloadLinks } from './download-links';

const CARD = 'flex flex-col gap-3 rounded-xl bg-neutral-900 p-4';
const BUTTON = 'flex h-12 items-center justify-center rounded-xl border font-semibold';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).account.title };
}

export default async function AccountPage({ searchParams }: PageProps<'/account'>) {
  const user = await requireMember();
  const { account: texts, download, more, recovery } = await getTexts();
  const { password } = await searchParams;
  const codeDate = await findRecoveryCodeDate(getDatabase(), user.id);

  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 p-5">
      <PageHeader title={texts.title} backTo="/more" backLabel={more.title} />

      {password === 'changed' && (
        <p role="status" className="text-lime-400 text-sm">
          {texts.passwordChanged}
        </p>
      )}

      <MenuGroup>
        <MenuLink href="/account/password" icon="key">
          {texts.changePassword}
        </MenuLink>
      </MenuGroup>

      <section className={CARD}>
        <h2 className="font-semibold">{recovery.code}</h2>
        <p className="text-neutral-400 text-sm">
          {codeDate && (
            <>
              {recovery.haveCodeSince} <LocalDate value={codeDate} />.{' '}
            </>
          )}
          {texts.whyCode}
        </p>
        <Link href="/recovery-code" className={`${BUTTON} border-neutral-700 hover:bg-neutral-800`}>
          {codeDate ? recovery.replace : recovery.create}
        </Link>
      </section>

      <section className={CARD}>
        <h2 className="font-semibold">{download.title}</h2>
        <p className="text-neutral-400 text-sm">{download.about}</p>
        <DownloadLinks />
        <p className="text-neutral-400 text-sm">{download.formats}</p>
      </section>

      <section className={CARD}>
        <h2 className="font-semibold">{texts.delete}</h2>
        <p className="text-neutral-400 text-sm">{texts.whatIsDeleted}</p>
        <Link
          href="/account/delete"
          className={`${BUTTON} border-red-900 text-red-400 hover:bg-neutral-800`}
        >
          {texts.deleteMine}
        </Link>
      </section>
    </main>
  );
}
