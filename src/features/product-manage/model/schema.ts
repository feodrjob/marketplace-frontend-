import { z } from 'zod';

export const productFormSchema = z.object({
  title: z.string().trim().min(1, 'Укажите название').max(255, 'Название не длиннее 255 символов'),
  categoryId: z.string().trim().min(1, 'Выберите категорию'),
  price: z
    .string()
    .trim()
    .min(1, 'Укажите цену')
    .regex(/^\d+$/, 'Цена — целое число рублей')
    .refine((value) => Number(value) >= 1, 'Цена должна быть больше 0')
    .refine((value) => Number(value) <= 10_000_000, 'Слишком большая цена'),
  stock: z
    .string()
    .trim()
    .min(1, 'Укажите остаток на складе')
    .regex(/^\d+$/, 'Остаток — целое число')
    .refine((value) => Number(value) <= 1_000_000, 'Слишком большой остаток'),
  description: z.string().trim(),
  sellerId: z.string(),
});

/** У админа при создании продавец обязателен, у продавца поле не используется. */
export const adminProductFormSchema = productFormSchema.extend({
  sellerId: z.string().trim().min(1, 'Укажите продавца'),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
