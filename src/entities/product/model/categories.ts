import type { CategoryResponse } from '@/shared/api/generated/catalog';

export const PRODUCT_CATEGORY_LABELS: Record<string, string> = {
  electronics: 'Электроника',
  clothes: 'Одежда',
  home: 'Дом',
};

export function getProductCategoryLabel(category: string): string {
  return PRODUCT_CATEGORY_LABELS[category] ?? category;
}

export interface CategoryOption {
  value: string;
  label: string;
}

/**
 * Превращает дерево категорий из Catalog в плоский список для Select.
 * Значение — categoryId, потому что создание товара принимает именно его.
 */
export function getCategoryOptions(categories: CategoryResponse[]): CategoryOption[] {
  const options: CategoryOption[] = [];

  const walk = (items: CategoryResponse[], depth: number) => {
    for (const item of items) {
      options.push({
        value: item.id,
        label: `${'— '.repeat(depth)}${item.name}`,
      });
      if (item.children.length > 0) {
        walk(item.children, depth + 1);
      }
    }
  };

  walk(categories, 0);
  return options;
}

/**
 * Листья дерева категорий. Товары лежат именно в листьях, поэтому фильтр
 * получает существующий slug, а не slug корневой категории.
 */
export function getCategorySlugOptions(categories: CategoryResponse[]): CategoryOption[] {
  const options: CategoryOption[] = [];

  const walk = (items: CategoryResponse[], parentLabel: string) => {
    for (const item of items) {
      const label = parentLabel ? `${parentLabel} / ${item.name}` : item.name;

      if (item.children.length === 0) {
        options.push({ value: item.slug, label });
      } else {
        walk(item.children, label);
      }
    }
  };

  walk(categories, '');
  return options;
}
