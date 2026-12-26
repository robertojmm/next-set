'use client';

import { useState } from 'react';

import { Icon } from '@/components/icon';
import { MENU_ROW } from '@/components/menu';
import { useTexts } from '@/i18n/language-provider';
import { askToInstall, isAppleMobile, useIsInstalled } from '@/install/install';

export function InstallButton() {
  const texts = useTexts().install;
  const isInstalled = useIsInstalled();
  const [help, setHelp] = useState('');

  if (isInstalled) {
    return null;
  }

  async function install() {
    setHelp('');

    if (!(await askToInstall())) {
      setHelp(isAppleMobile() ? texts.onApple : texts.fromMenu);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={install}
        className={`${MENU_ROW} cursor-pointer hover:bg-neutral-800`}
      >
        <Icon name="download" />
        {texts.button}
      </button>
      <p role="status" className="pr-4 pb-4 pl-12.5 text-neutral-400 text-sm empty:hidden">
        {help}
      </p>
    </div>
  );
}
