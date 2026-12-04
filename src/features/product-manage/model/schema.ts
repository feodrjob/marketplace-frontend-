import { z } from 'zod';

export const productFormSchema = z.object({
  title: z.string().trim().min(1, 'Укажите название').max(120, 'Название не длиннее 120 символов'),
  categoryId: z.string().trim().min(1, 'Выберите категорию'),
  price: z
    .string()
    .trim()
    .min(1, 'Укажите цену')
    .regex(/^\d+$/, 'Цена — целое число рублей')
    .refine((value) => Number(value) >= 1, 'Цена должна быть больше 0')
    .refine((value) => Number(value) <= 10_000_000, 'Слишком большая цена'),
  description: z.string().trim().max(2000, 'Описание не длиннее 2000 символов'),
  sellerId: z.string(),
});

/** У админа при создании продавец обязателен, у продавца поле не используется. */
export const adminProductFormSchema = productFormSchema.extend({
  sellerId: z.string().trim().min(1, 'Укажите продавца'),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
