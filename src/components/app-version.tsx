import { version } from '../../package.json';

export function AppVersion() {
  const commit = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);

  return (
    <p className="absolute right-5 bottom-5 text-neutral-500 text-xs">
      v{version}
      {commit && ` · ${commit}`}
    </p>
  );
}
