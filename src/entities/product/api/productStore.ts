import { PRODUCT_CATEGORY_LABELS } from '../model/categories';
import type { Product } from '../model/types';

/** Статусы, которые ведёт кабинет продавца и админка. */
export type MockProductStatus = 'ACTIVE' | 'HIDDEN' | 'ARCHIVED';

export interface MockCategory {
  id: string;
  parentId: string | null;
  name: string;
  slug: string;
  sortOrder: number;
}

export interface MockSeller {
  id: string;
  companyName: string;
}

export interface MockProduct extends Product {
  status: MockProductStatus;
  /** Товар уже попадал в заказы: удаление вернёт 409 и переведёт его в архив. */
  hasOrders: boolean;
}

export const MOCK_CATEGORY_IDS: Record<string, string> = {
  electronics: '11111111-1111-1111-1111-111111111111',
  smartphones: '11111111-1111-1111-1111-111111111112',
  audio: '11111111-1111-1111-1111-111111111113',
  headphones: '11111111-1111-1111-1111-111111111114',
  computers: '11111111-1111-1111-1111-111111111115',
  gadgets: '11111111-1111-1111-1111-111111111116',
  clothes: '22222222-2222-2222-2222-222222222222',
  clothing: '22222222-2222-2222-2222-222222222223',
  shoes: '22222222-2222-2222-2222-222222222224',
  accessories: '22222222-2222-2222-2222-222222222225',
  home: '33333333-3333-3333-3333-333333333333',
  lighting: '33333333-3333-3333-3333-333333333334',
  kitchen: '33333333-3333-3333-3333-333333333335',
  textiles: '33333333-3333-3333-3333-333333333336',
};

export const MOCK_CATEGORIES: MockCategory[] = [
  {
    id: MOCK_CATEGORY_IDS.electronics,
    parentId: null,
    name: PRODUCT_CATEGORY_LABELS.electronics,
    slug: 'electronics',
    sortOrder: 1,
  },
  {
    id: MOCK_CATEGORY_IDS.smartphones,
    parentId: MOCK_CATEGORY_IDS.electronics,
    name: 'Смартфоны',
    slug: 'smartphones',
    sortOrder: 1,
  },
  {
    id: MOCK_CATEGORY_IDS.audio,
    parentId: MOCK_CATEGORY_IDS.electronics,
    name: 'Аудио',
    slug: 'audio',
    sortOrder: 2,
  },
  {
    id: MOCK_CATEGORY_IDS.headphones,
    parentId: MOCK_CATEGORY_IDS.audio,
    name: 'Наушники',
    slug: 'headphones',
    sortOrder: 1,
  },
  {
    id: MOCK_CATEGORY_IDS.computers,
    parentId: MOCK_CATEGORY_IDS.electronics,
    name: 'Компьютеры',
    slug: 'computers',
    sortOrder: 3,
  },
  {
    id: MOCK_CATEGORY_IDS.gadgets,
    parentId: MOCK_CATEGORY_IDS.electronics,
    name: 'Гаджеты',
    slug: 'gadgets',
    sortOrder: 4,
  },
  {
    id: MOCK_CATEGORY_IDS.clothes,
    parentId: null,
    name: PRODUCT_CATEGORY_LABELS.clothes,
    slug: 'clothes',
    sortOrder: 2,
  },
  {
    id: MOCK_CATEGORY_IDS.clothing,
    parentId: MOCK_CATEGORY_IDS.clothes,
    name: 'Одежда',
    slug: 'clothing',
    sortOrder: 1,
  },
  {
    id: MOCK_CATEGORY_IDS.shoes,
    parentId: MOCK_CATEGORY_IDS.clothes,
    name: 'Обувь',
    slug: 'shoes',
    sortOrder: 2,
  },
  {
    id: MOCK_CATEGORY_IDS.accessories,
    parentId: MOCK_CATEGORY_IDS.clothes,
    name: 'Аксессуары',
    slug: 'accessories',
    sortOrder: 3,
  },
  {
    id: MOCK_CATEGORY_IDS.home,
    parentId: null,
    name: PRODUCT_CATEGORY_LABELS.home,
    slug: 'home',
    sortOrder: 3,
  },
  {
    id: MOCK_CATEGORY_IDS.lighting,
    parentId: MOCK_CATEGORY_IDS.home,
    name: 'Освещение',
    slug: 'lighting',
    sortOrder: 1,
  },
  {
    id: MOCK_CATEGORY_IDS.kitchen,
    parentId: MOCK_CATEGORY_IDS.home,
    name: 'Посуда',
    slug: 'kitchen',
    sortOrder: 2,
  },
  {
    id: MOCK_CATEGORY_IDS.textiles,
    parentId: MOCK_CATEGORY_IDS.home,
    name: 'Текстиль',
    slug: 'textiles',
    sortOrder: 3,
  },
];

export const MOCK_SELLERS: MockSeller[] = [
  { id: 'seller-1', companyName: 'CyberGear' },
  { id: 'seller-2', companyName: 'ТехноМаркет' },
  { id: 'seller-3', companyName: 'Стиль' },
  { id: 'seller-4', companyName: 'Лавка Уюта' },
];

interface ProductSeed {
  title: string;
  category: string;
  price: number;
  seller: MockSeller;
  description?: string;
}

const PRODUCT_SEEDS: ProductSeed[] = [
  {
    title: 'Беспроводные наушники Pro',
    category: 'electronics',
    price: 4990,
    seller: MOCK_SELLERS[0],
    description: 'Накладные наушники с активным шумоподавлением и зарядкой на 30 часов.',
  },
  {
    title: 'Умные часы FitPulse',
    category: 'electronics',
    price: 8490,
    seller: MOCK_SELLERS[0],
    description: 'Часы с пульсометром, сном и уведомлениями со смартфона.',
  },
  {
    title: 'Механическая клавиатура RGB',
    category: 'electronics',
    price: 6200,
    seller: MOCK_SELLERS[1],
    description: 'Клавиатура с горячей заменой переключателей и подсветкой.',
  },
  {
    title: 'Портативная колонка Boom',
    category: 'electronics',
    price: 3500,
    seller: MOCK_SELLERS[1],
    description: 'Колонка с защитой от брызг и Bluetooth 5.3.',
  },
  {
    title: 'Худи базовое Oversize',
    category: 'clothes',
    price: 4200,
    seller: MOCK_SELLERS[2],
    description: 'Плотное худи свободного кроя из хлопка.',
  },
  {
    title: 'Футболка хлопковая',
    category: 'clothes',
    price: 1800,
    seller: MOCK_SELLERS[2],
    description: 'Базовая футболка из плотного хлопка, прямой крой.',
  },
  {
    title: 'Джинсы прямые',
    category: 'clothes',
    price: 5400,
    seller: MOCK_SELLERS[2],
    description: 'Джинсы с высокой посадкой и прямым кроем.',
  },
  {
    title: 'Кроссовки Everyday',
    category: 'clothes',
    price: 6900,
    seller: MOCK_SELLERS[3],
    description: 'Лёгкие кроссовки для города и прогулок.',
  },
  {
    title: 'Рюкзак городской',
    category: 'clothes',
    price: 3900,
    seller: MOCK_SELLERS[3],
    description: 'Рюкзак с отделением для ноутбука 14 дюймов.',
  },
  {
    title: 'Лампа настольная',
    category: 'home',
    price: 2400,
    seller: MOCK_SELLERS[3],
    description: 'Настольная лампа с тёплым и холодным светом.',
  },
  {
    title: 'Кружка керамическая',
    category: 'home',
    price: 900,
    seller: MOCK_SELLERS[3],
    description: 'Керамическая кружка 350 мл, можно мыть в посудомойке.',
  },
  {
    title: 'Плед вязаный',
    category: 'home',
    price: 3200,
    seller: MOCK_SELLERS[2],
    description: 'Мягкий плед 130 на 170 см из смесовой пряжи.',
  },
  {
    title: 'Наушники TWS Mini',
    category: 'electronics',
    price: 2900,
    seller: MOCK_SELLERS[0],
    description: 'Компактные TWS-наушники с кейсом для зарядки.',
  },
  {
    title: 'Мышь беспроводная',
    category: 'electronics',
    price: 1700,
    seller: MOCK_SELLERS[1],
    description: 'Беспроводная мышь с тихими кнопками и USB-C.',
  },
  {
    title: 'Монитор 24 дюйма',
    category: 'electronics',
    price: 15900,
    seller: MOCK_SELLERS[1],
    description: 'Монитор Full HD с частотой 100 Гц и тонкими рамками.',
  },
  {
    title: 'Хаб USB-C',
    category: 'electronics',
    price: 2800,
    seller: MOCK_SELLERS[0],
    description: 'Хаб с HDMI, USB 3.0 и кардридером.',
  },
  {
    title: 'Свитшот с капюшоном',
    category: 'clothes',
    price: 3800,
    seller: MOCK_SELLERS[2],
    description: 'Свитшот из футера с мягкой изнанкой.',
  },
  {
    title: 'Шапка вязаная',
    category: 'clothes',
    price: 1400,
    seller: MOCK_SELLERS[3],
    description: 'Тёплая шапка с отворотом, подходит на осень и зиму.',
  },
  {
    title: 'Носки набор 3 пары',
    category: 'clothes',
    price: 800,
    seller: MOCK_SELLERS[2],
    description: 'Набор базовых носков из хлопка, размеры 39-45.',
  },
  {
    title: 'Органайзер для стола',
    category: 'home',
    price: 1600,
    seller: MOCK_SELLERS[3],
    description: 'Деревянный органайзер с отделениями для мелочей.',
  },
  {
    title: 'Термокружка 500 мл',
    category: 'home',
    price: 2100,
    seller: MOCK_SELLERS[1],
    description: 'Термокружка из нержавеющей стали, держит тепло 8 часов.',
  },
  {
    title: 'Настольные часы',
    category: 'home',
    price: 1300,
    seller: MOCK_SELLERS[3],
    description: 'Минималистичные часы с подсветкой и будильником.',
  },
  {
    title: 'Сумка через плечо',
    category: 'clothes',
    price: 3100,
    seller: MOCK_SELLERS[2],
    description: 'Компактная сумка с регулируемым ремнём.',
  },
  {
    title: 'Кабель USB-C 2 м',
    category: 'electronics',
    price: 1100,
    seller: MOCK_SELLERS[0],
    description: 'Кабель для зарядки и передачи данных, 100 Вт.',
  },
  {
    title: 'Смарт-лампа Yeelight',
    category: 'home',
    price: 3300,
    seller: MOCK_SELLERS[1],
    description: 'Лампа с регулировкой яркости и температуры через приложение.',
  },
  {
    title: 'Куртка демисезонная',
    category: 'clothes',
    price: 7800,
    seller: MOCK_SELLERS[2],
    description: 'Лёгкая куртка с водоотталкивающей тканью.',
  },
  {
    title: 'Набор полотенец',
    category: 'home',
    price: 1200,
    seller: MOCK_SELLERS[3],
    description: 'Три махровых полотенца разных размеров.',
  },
  {
    title: 'Powerbank 20000',
    category: 'electronics',
    price: 2600,
    seller: MOCK_SELLERS[0],
    description: 'Внешний аккумулятор с быстрой зарядкой USB-C.',
  },
];

// Часть товаров сразу скрыта или отправлена в архив, чтобы в кабинете было что показать.
const SEED_STATUS: Record<number, MockProductStatus> = {
  2: 'HIDDEN',
  7: 'ARCHIVED',
  12: 'HIDDEN',
  15: 'ARCHIVED',
};

// Эти товары уже встречались в заказах: удаление переведёт их в архив.
const SEED_WITH_ORDERS = new Set([0, 2, 8, 20]);

// Товары лежат в листовых категориях, как на реальном бэкенде.
const SEED_CATEGORY_SLUGS: Record<number, string> = {
  0: 'headphones',
  1: 'gadgets',
  2: 'computers',
  3: 'audio',
  4: 'clothing',
  5: 'clothing',
  6: 'clothing',
  7: 'shoes',
  8: 'accessories',
  9: 'lighting',
  10: 'kitchen',
  11: 'textiles',
  12: 'headphones',
  13: 'computers',
  14: 'computers',
  15: 'computers',
  16: 'clothing',
  17: 'clothing',
  18: 'clothing',
  19: 'kitchen',
  20: 'kitchen',
  21: 'kitchen',
  22: 'accessories',
  23: 'computers',
  24: 'lighting',
  25: 'clothing',
  26: 'textiles',
  27: 'gadgets',
};

const DAY_MS = 24 * 60 * 60 * 1000;
// v2: у категорий появились подкатегории, старые seed-товары нужно пересобрать.
const MOCK_PRODUCTS_KEY = 'mock_products_v2';

function isStoredProduct(value: unknown): value is MockProduct {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const product = value as Record<string, unknown>;
  return (
    typeof product.id === 'string' &&
    typeof product.title === 'string' &&
    typeof product.price === 'number' &&
    typeof product.categoryId === 'string' &&
    typeof product.categoryName === 'string' &&
    typeof product.categorySlug === 'string' &&
    Array.isArray(product.images) &&
    typeof product.sellerId === 'string' &&
    (product.companyName === null || typeof product.companyName === 'string') &&
    typeof product.createdAt === 'string' &&
    typeof product.updatedAt === 'string' &&
    typeof product.hasOrders === 'boolean' &&
    (product.status === 'ACTIVE' || product.status === 'HIDDEN' || product.status === 'ARCHIVED')
  );
}

function readStoredProducts(): MockProduct[] | null {
  try {
    const raw = localStorage.getItem(MOCK_PRODUCTS_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return null;
    }

    const products = parsed.filter(isStoredProduct);
    return products.length === parsed.length ? products : null;
  } catch {
    return null;
  }
}

/** Моки переживают F5: иначе созданный товар исчезал бы при перезагрузке. */
export function persistMockProducts(): void {
  try {
    localStorage.setItem(MOCK_PRODUCTS_KEY, JSON.stringify(mockProducts));
  } catch {
    // Приватный режим или переполнение storage не должны ломать приложение.
  }
}

function buildSeedProducts(): MockProduct[] {
  return PRODUCT_SEEDS.map((seed, index) => {
    const createdAt = new Date(Date.now() - index * DAY_MS).toISOString();
    const categorySlug = SEED_CATEGORY_SLUGS[index] ?? seed.category;
    const category = MOCK_CATEGORIES.find((item) => item.slug === categorySlug);
    const categoryId = category?.id ?? MOCK_CATEGORY_IDS[seed.category] ?? seed.category;

    return {
      id: `product-${index + 1}`,
      title: seed.title,
      description: seed.description ?? null,
      price: seed.price,
      categoryId,
      categoryName: category?.name ?? PRODUCT_CATEGORY_LABELS[seed.category] ?? seed.category,
      categorySlug,
      images: [],
      sellerId: seed.seller.id,
      companyName: seed.seller.companyName,
      sellerDescription: null,
      createdAt,
      updatedAt: createdAt,
      status: SEED_STATUS[index] ?? 'ACTIVE',
      hasOrders: SEED_WITH_ORDERS.has(index),
    };
  });
}

export const mockProducts: MockProduct[] = readStoredProducts() ?? buildSeedProducts();

export function findMockCategory(id: string): MockCategory | undefined {
  return MOCK_CATEGORIES.find((category) => category.id === id);
}

export function findMockSeller(id: string): MockSeller | undefined {
  return MOCK_SELLERS.find((seller) => seller.id === id);
}

export function ensureMockSeller(seller: MockSeller): void {
  if (!findMockSeller(seller.id)) {
    MOCK_SELLERS.push(seller);
  }
}

/** Моки отдают копии, иначе React Query видит тот же объект и не перерисовывает список. */
export function cloneMockProduct(product: MockProduct): MockProduct {
  return {
    ...product,
    images: product.images.map((image) => ({ ...image })),
  };
}
