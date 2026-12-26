export function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return JSON.parse(removeMarkdownEscapes(text));
  }
}

function removeMarkdownEscapes(text: string): string {
  return text
    .replace(/&#x20;|&#32;|&nbsp;|\u00a0/gi, ' ')
    .replace(/\\(["\\/bfnrtu])|\\/g, (_, escaped?: string) => (escaped ? `\\${escaped}` : ''));
}
