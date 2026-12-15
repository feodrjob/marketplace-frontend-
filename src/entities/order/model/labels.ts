import type { OrderStatus } from '@/shared/api/generated/commerce';

export type OrderPerspective = 'buyer' | 'staff';

const STATUS_LABELS: Record<OrderStatus, Record<OrderPerspective, string>> = {
  PAID: {
    buyer: 'Оплачен, собирается',
    staff: 'Ждёт подтверждения',
  },
  IN_PROGRESS: {
    buyer: 'Собирается',
    staff: 'Собирается',
  },
  COMPLETED: {
    buyer: 'Получен',
    staff: 'Завершён',
  },
  CANCELLED: {
    buyer: 'Отменён',
    staff: 'Отменён',
  },
};

const STATUS_COLORS: Record<OrderStatus, string> = {
  PAID: 'brandBlue',
  IN_PROGRESS: 'orange',
  COMPLETED: 'green',
  CANCELLED: 'gray',
};

export function getOrderStatusLabel(status: OrderStatus, perspective: OrderPerspective): string {
  return STATUS_LABELS[status][perspective];
}

export function getOrderStatusColor(status: OrderStatus): string {
  return STATUS_COLORS[status];
}

export const ORDER_STATUSES: OrderStatus[] = ['PAID', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

export function getOrderStatusFilterOptions(perspective: OrderPerspective) {
  return ORDER_STATUSES.map((status) => ({
    value: status,
    label: getOrderStatusLabel(status, perspective),
  }));
}
