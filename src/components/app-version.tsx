import { version } from '../../package.json';

const REPOSITORY = 'https://github.com/robertojmm/next-set';

export function AppVersion() {
  const commit = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);

  return (
    <p className="text-neutral-400 text-xs">
      v{version}
      {commit && ` · ${commit}`}
      {' · '}
      <a href={REPOSITORY} className="underline">
        GitHub
      </a>
    </p>
  );
}
