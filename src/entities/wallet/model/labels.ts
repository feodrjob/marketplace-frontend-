import type { BonusOperationType } from '@/shared/api/generated/commerce';

export const OPERATION_TYPE_LABELS: Record<BonusOperationType, string> = {
  SELF_TOPUP: 'Пополнение через СБП',
  ADMIN_TOPUP: 'Начисление администратором',
  ORDER_PAYMENT: 'Оплата заказа',
  ORDER_REFUND: 'Возврат за заказ',
};
