import type { Metadata } from 'next';

import { requireUser } from '@/auth/session';
import { AppVersion } from '@/components/app-version';
import { Icon } from '@/components/icon';
import { MENU_ROW, MenuGroup, MenuLink } from '@/components/menu';
import { PageHeader } from '@/components/page-header';
import { LanguagePicker } from '@/i18n/language-picker';
import { getTexts } from '@/i18n/server';
import { getPushPublicKey } from '@/notifications/push';

import { InstallButton } from './install-button';
import { SignOutButton } from './sign-out-button';
import { TestNotification } from './test-notification';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).more.title };
}

export default async function MorePage() {
  const user = await requireUser();
  const texts = await getTexts();

  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 p-5">
      <PageHeader title={texts.more.title} backTo="/" backLabel={texts.homeLink} />

      {user.isDemo && <p className="text-neutral-300 text-sm">{texts.more.demoNotice}</p>}

      {!user.isDemo && (
        <MenuGroup>
          <MenuLink href="/invite-friend" icon="invite">
            {texts.invite.button}
          </MenuLink>
          <InstallButton />
        </MenuGroup>
      )}

      <MenuGroup>
        <div className={MENU_ROW}>
          <Icon name="globe" />
          <span className="flex-1">{texts.language}</span>
          <LanguagePicker />
        </div>
        {!user.isDemo && <TestNotification publicKey={getPushPublicKey()} />}
      </MenuGroup>

      <MenuGroup>
        {!user.isDemo && (
          <MenuLink href="/account" icon="key">
            {texts.account.title}
          </MenuLink>
        )}
        <MenuLink href="/about" icon="info">
          {texts.about.link}
        </MenuLink>
      </MenuGroup>

      <MenuGroup>
        <SignOutButton label={user.isDemo ? texts.more.leaveDemo : texts.more.signOut} />
      </MenuGroup>

      <div className="text-center">
        <AppVersion />
      </div>
    </main>
  );
}
