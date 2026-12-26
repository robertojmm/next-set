import type { DrawingSource } from '@/exercises/drawing-source';
import { getTexts } from '@/i18n/server';

const LINKS = {
  everkinetic: { name: 'Everkinetic', href: 'https://github.com/everkinetic/data' },
  wger: { name: 'wger', href: 'https://wger.de' },
  workoutGuide: {
    name: 'Bryl Lim (Workout Guide)',
    href: 'https://github.com/bryllim/workout-guide',
  },
  version3: { name: 'CC BY-SA 3.0', href: 'https://creativecommons.org/licenses/by-sa/3.0/' },
  version4: { name: 'CC BY-SA 4.0', href: 'https://creativecommons.org/licenses/by-sa/4.0/' },
};

export async function DrawingCredit({ source }: { source: DrawingSource }) {
  const texts = (await getTexts()).exercises;

  if (source === 'workout-guide') {
    return (
      <>
        {texts.drawingsBy} <CreditLink to="workoutGuide" />, {texts.basedOn}{' '}
        <CreditLink to="everkinetic" />, {texts.adapted} · <CreditLink to="version4" />
      </>
    );
  }

  if (source === 'wger') {
    return (
      <>
        {texts.drawingsBy} <CreditLink to="everkinetic" />, {texts.via} <CreditLink to="wger" />,{' '}
        {texts.adapted} · <CreditLink to="version3" />
      </>
    );
  }

  return (
    <>
      {texts.drawingsBy} <CreditLink to="everkinetic" />, {texts.adapted} ·{' '}
      <CreditLink to="version4" />
    </>
  );
}

function CreditLink({ to }: { to: keyof typeof LINKS }) {
  const { name, href } = LINKS[to];

  return (
    <a href={href} className="underline">
      {name}
    </a>
  );
}
