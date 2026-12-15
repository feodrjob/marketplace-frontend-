import { parsePhoneNumberFromString } from 'libphonenumber-js/min';

// E.164 допускает до 15 цифр. Лимит строки больше, чтобы влезал формат
// вида +7 (999) 123-45-67, но количество цифр всё равно ограничено.
export const PHONE_MAX_LENGTH = 18;
export const PHONE_MAX_DIGITS = 15;

export function normalizePhoneNumber(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    return '';
  }

  const phone = parsePhoneNumberFromString(trimmed, 'RU');
  return phone?.isValid() ? phone.number : trimmed;
}

export function isValidPhoneNumber(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) {
    return true;
  }
  if (trimmed.length > PHONE_MAX_LENGTH) {
    return false;
  }

  const digits = trimmed.replace(/\D/g, '');
  if (digits.length > PHONE_MAX_DIGITS) {
    return false;
  }

  return Boolean(parsePhoneNumberFromString(trimmed, 'RU')?.isValid());
}
