const RU_NUMBER_FORMATTER = new Intl.NumberFormat('ru-RU');
const RU_DATE_FORMATTER = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

export const Formatter = {
  number(value: number): string {
    return RU_NUMBER_FORMATTER.format(value);
  },
  price(value: number, currency = '₽'): string {
    return `${RU_NUMBER_FORMATTER.format(value)} ${currency}`;
  },
  date(value: string): string {
    return RU_DATE_FORMATTER.format(new Date(value));
  },
} as const;
