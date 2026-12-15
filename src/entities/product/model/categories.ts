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

export interface CategoryGroup {
  group: string;
  items: CategoryOption[];
}

/**
 * Группы для одного Select: корневая категория — заголовок,
 * листья внутри — выбираемые значения. Так дерево остаётся читаемым,
 * но фильтр не разрастается на два поля.
 */
function getCategoryGroups(
  categories: CategoryResponse[],
  categoryValue: (category: CategoryResponse) => string
): CategoryGroup[] {
  const groups: CategoryGroup[] = [];

  for (const root of categories) {
    if (root.children.length === 0) {
      groups.push({
        group: root.name,
        items: [{ value: categoryValue(root), label: root.name }],
      });
      continue;
    }

    const items: CategoryOption[] = [];

    const walk = (nodes: CategoryResponse[], parentLabel: string) => {
      for (const node of nodes) {
        const label = parentLabel ? `${parentLabel} / ${node.name}` : node.name;

        if (node.children.length === 0) {
          items.push({ value: categoryValue(node), label });
        } else {
          walk(node.children, label);
        }
      }
    };

    walk(root.children, '');
    if (items.length > 0) {
      groups.push({ group: root.name, items });
    }
  }

  return groups;
}

/** Группы листьев для фильтра каталога: значение — slug категории. */
export function getCategorySlugGroups(categories: CategoryResponse[]): CategoryGroup[] {
  return getCategoryGroups(categories, (category) => category.slug);
}

/** Группы листьев для формы/фильтров товаров: значение — id категории. */
export function getCategoryIdGroups(categories: CategoryResponse[]): CategoryGroup[] {
  return getCategoryGroups(categories, (category) => category.id);
}
