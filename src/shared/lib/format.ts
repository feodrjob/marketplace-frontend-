const RU_NUMBER_FORMATTER = new Intl.NumberFormat('ru-RU');
const RU_DATE_FORMATTER = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});
const RU_DATE_TIME_FORMATTER = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});
const RU_PLURAL_RULES = new Intl.PluralRules('ru-RU');

function bonusWord(value: number): string {
  const abs = Math.abs(value);
  const rule = RU_PLURAL_RULES.select(abs);
  if (rule === 'one' && abs % 100 !== 11) {
    return 'бонус';
  }
  if (rule === 'few' && abs % 100 < 12) {
    return 'бонуса';
  }
  return 'бонусов';
}

function reviewWord(value: number): string {
  const abs = Math.abs(value);
  const rule = RU_PLURAL_RULES.select(abs);
  if (rule === 'one' && abs % 100 !== 11) {
    return 'отзыв';
  }
  if (rule === 'few' && abs % 100 < 12) {
    return 'отзыва';
  }
  return 'отзывов';
}

export const Formatter = {
  number(value: number): string {
    return RU_NUMBER_FORMATTER.format(value);
  },
  price(value: number, currency = '₽'): string {
    return `${RU_NUMBER_FORMATTER.format(value)} ${currency}`;
  },
  bonuses(value: number): string {
    return `${RU_NUMBER_FORMATTER.format(value)} ${bonusWord(value)}`;
  },
  signedBonuses(value: number): string {
    const sign = value > 0 ? '+' : '';
    return `${sign}${RU_NUMBER_FORMATTER.format(value)} ${bonusWord(value)}`;
  },
  reviews(value: number): string {
    return `${RU_NUMBER_FORMATTER.format(value)} ${reviewWord(value)}`;
  },
  date(value: string): string {
    return RU_DATE_FORMATTER.format(new Date(value));
  },
  dateTime(value: string): string {
    return RU_DATE_TIME_FORMATTER.format(new Date(value));
  },
} as const;
