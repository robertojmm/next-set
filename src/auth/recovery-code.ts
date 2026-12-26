import { createHash, randomBytes } from 'node:crypto';

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const CODE = /^[0-9A-HJKMNP-TV-Z]{16}$/;
const LOOK_ALIKES: Record<string, string> = { O: '0', I: '1', L: '1', U: 'V' };

export function generateRecoveryCode(): string {
  const characters = Array.from(randomBytes(16), byte => ALPHABET[byte % ALPHABET.length]);

  return characters.join('').replace(/.{4}(?=.)/g, '$&-');
}

export function hashRecoveryCode(text: string): string | undefined {
  const code = text
    .toUpperCase()
    .replace(/[\s-]/g, '')
    .replace(/[OILU]/g, letter => LOOK_ALIKES[letter]);

  return CODE.test(code) ? createHash('sha256').update(code).digest('hex') : undefined;
}
