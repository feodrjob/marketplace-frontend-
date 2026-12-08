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
