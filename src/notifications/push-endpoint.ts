const PUSH_HOSTS =
  /^(fcm\.googleapis\.com|web\.push\.apple\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.notify\.windows\.com)$/;

export function isPushEndpoint(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 2000 || !URL.canParse(value)) {
    return false;
  }

  const { protocol, host } = new URL(value);

  return protocol === 'https:' && PUSH_HOSTS.test(host);
}
