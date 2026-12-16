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

export interface CategoryGroup {
  group: string;
  items: CategoryOption[];
}

/** Все slug'и категорий, которые можно передать в фильтр каталога. */
export function getCategoryFilterSlugs(categories: CategoryResponse[]): string[] {
  const slugs: string[] = [];

  const walk = (nodes: CategoryResponse[]) => {
    for (const node of nodes) {
      slugs.push(node.slug);
      if (node.children.length > 0) {
        walk(node.children);
      }
    }
  };

  walk(categories);
  return slugs;
}

/** Slug'и листьев категории: товары привязаны только к листьям. */
export function getCategoryLeafSlugs(category: CategoryResponse): string[] {
  if (category.children.length === 0) {
    return [category.slug];
  }

  return category.children.flatMap((child) => getCategoryLeafSlugs(child));
}

function findCategoryBySlug(categories: CategoryResponse[], slug: string): CategoryResponse | null {
  for (const category of categories) {
    if (category.slug === slug) {
      return category;
    }

    const nested = findCategoryBySlug(category.children, slug);
    if (nested) {
      return nested;
    }
  }

  return null;
}

function findCategoryById(categories: CategoryResponse[], id: string): CategoryResponse | null {
  for (const category of categories) {
    if (category.id === id) {
      return category;
    }

    const nested = findCategoryById(category.children, id);
    if (nested) {
      return nested;
    }
  }

  return null;
}

function getCategoryLeafIds(category: CategoryResponse): string[] {
  if (category.children.length === 0) {
    return [category.id];
  }

  return category.children.flatMap((child) => getCategoryLeafIds(child));
}

/** Раскрывает выбранную категорию (корень или лист) в id листьев для фильтра. */
export function resolveCategoryIdToLeafIds(categories: CategoryResponse[], id: string): string[] {
  const category = findCategoryById(categories, id);
  return category ? getCategoryLeafIds(category) : [];
}

/**
 * Раскрывает выбранную категорию (корень или лист) в список slug'ов листьев
 * для API: бэкенд фильтрует товары только по листьям, а корень — это все его листья.
 */
export function resolveCategorySlugToLeafSlugs(
  categories: CategoryResponse[],
  slug: string
): string[] {
  const category = findCategoryBySlug(categories, slug);
  return category ? getCategoryLeafSlugs(category) : [];
}

/**
 * Группы для одного Select: корневая категория — заголовок,
 * листья внутри — выбираемые значения. Так дерево остаётся читаемым,
 * но фильтр не разрастается на два поля.
 */
function getCategoryGroups(
  categories: CategoryResponse[],
  categoryValue: (category: CategoryResponse) => string,
  includeRootOption: boolean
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

    const items: CategoryOption[] = includeRootOption
      ? [{ value: categoryValue(root), label: `${root.name} (все)` }]
      : [];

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

/**
 * Группы для фильтра каталога: значение — slug категории.
 * Корень тоже выбирается и означает «все товары раздела».
 */
export function getCategorySlugGroups(categories: CategoryResponse[]): CategoryGroup[] {
  return getCategoryGroups(categories, (category) => category.slug, true);
}

/** Группы для формы: значение — id категории, только листья. */
export function getCategoryIdGroups(categories: CategoryResponse[]): CategoryGroup[] {
  return getCategoryGroups(categories, (category) => category.id, false);
}

/** Группы для фильтров товаров: корень тоже выбирается и означает все подкатегории. */
export function getCategoryIdFilterGroups(categories: CategoryResponse[]): CategoryGroup[] {
  return getCategoryGroups(categories, (category) => category.id, true);
}
