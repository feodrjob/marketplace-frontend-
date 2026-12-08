import type { AxiosRequestConfig } from 'axios';
import { PRODUCT_CATEGORY_LABELS } from '../model/categories';
import type {
  CreateProductData,
  Product,
  ProductFilters,
  ProductListResponse,
} from '../model/types';

const PAGE_SIZE = 20;
const DAY_MS = 24 * 60 * 60 * 1000;

const CATEGORY_IDS: Record<string, string> = {
  electronics: '11111111-1111-1111-1111-111111111111',
  clothes: '22222222-2222-2222-2222-222222222222',
  home: '33333333-3333-3333-3333-333333333333',
};

const MOCK_CATEGORIES = Object.entries(CATEGORY_IDS).map(([slug, id], index) => ({
  id,
  parentId: null,
  name: PRODUCT_CATEGORY_LABELS[slug] ?? slug,
  slug,
  sortOrder: index + 1,
  children: [],
}));

interface ProductSeed {
  title: string;
  category: string;
  price: number;
  seller: { id: string; companyName?: string | null };
  description?: string;
}

const PRODUCT_SEEDS: ProductSeed[] = [
  {
    title: 'Беспроводные наушники Pro',
    category: 'electronics',
    price: 4990,
    seller: { id: 'seller-1', companyName: 'CyberGear' },
    description: 'Накладные наушники с активным шумоподавлением и зарядкой на 30 часов.',
  },
  {
    title: 'Умные часы FitPulse',
    category: 'electronics',
    price: 8490,
    seller: { id: 'seller-1', companyName: 'CyberGear' },
    description: 'Часы с пульсометром, сном и уведомлениями со смартфона.',
  },
  {
    title: 'Механическая клавиатура RGB',
    category: 'electronics',
    price: 6200,
    seller: { id: 'seller-2', companyName: 'ТехноМаркет' },
    description: 'Клавиатура с горячей заменой переключателей и подсветкой.',
  },
  {
    title: 'Портативная колонка Boom',
    category: 'electronics',
    price: 3500,
    seller: { id: 'seller-2', companyName: 'ТехноМаркет' },
    description: 'Колонка с защитой от брызг и Bluetooth 5.3.',
  },
  {
    title: 'Худи базовое Oversize',
    category: 'clothes',
    price: 4200,
    seller: { id: 'seller-3', companyName: 'Стиль' },
    description: 'Плотное худи свободного кроя из хлопка.',
  },
  {
    title: 'Футболка хлопковая',
    category: 'clothes',
    price: 1800,
    seller: { id: 'seller-3', companyName: 'Стиль' },
    description: 'Базовая футболка из плотного хлопка, прямой крой.',
  },
  {
    title: 'Джинсы прямые',
    category: 'clothes',
    price: 5400,
    seller: { id: 'seller-3', companyName: 'Стиль' },
    description: 'Джинсы с высокой посадкой и прямым кроем.',
  },
  {
    title: 'Кроссовки Everyday',
    category: 'clothes',
    price: 6900,
    seller: { id: 'seller-4', companyName: 'Лавка Уюта' },
    description: 'Лёгкие кроссовки для города и прогулок.',
  },
  {
    title: 'Рюкзак городской',
    category: 'clothes',
    price: 3900,
    seller: { id: 'seller-4', companyName: 'Лавка Уюта' },
    description: 'Рюкзак с отделением для ноутбука 14 дюймов.',
  },
  {
    title: 'Лампа настольная',
    category: 'home',
    price: 2400,
    seller: { id: 'seller-4', companyName: 'Лавка Уюта' },
    description: 'Настольная лампа с тёплым и холодным светом.',
  },
  {
    title: 'Кружка керамическая',
    category: 'home',
    price: 900,
    seller: { id: 'seller-4', companyName: 'Лавка Уюта' },
    description: 'Керамическая кружка 350 мл, можно мыть в посудомойке.',
  },
  {
    title: 'Плед вязаный',
    category: 'home',
    price: 3200,
    seller: { id: 'seller-3', companyName: 'Стиль' },
    description: 'Мягкий плед 130 на 170 см из смесовой пряжи.',
  },
  {
    title: 'Наушники TWS Mini',
    category: 'electronics',
    price: 2900,
    seller: { id: 'seller-1', companyName: 'CyberGear' },
    description: 'Компактные TWS-наушники с кейсом для зарядки.',
  },
  {
    title: 'Мышь беспроводная',
    category: 'electronics',
    price: 1700,
    seller: { id: 'seller-2', companyName: 'ТехноМаркет' },
    description: 'Беспроводная мышь с тихими кнопками и USB-C.',
  },
  {
    title: 'Монитор 24 дюйма',
    category: 'electronics',
    price: 15900,
    seller: { id: 'seller-2', companyName: 'ТехноМаркет' },
    description: 'Монитор Full HD с частотой 100 Гц и тонкими рамками.',
  },
  {
    title: 'Хаб USB-C',
    category: 'electronics',
    price: 2800,
    seller: { id: 'seller-1', companyName: 'CyberGear' },
    description: 'Хаб с HDMI, USB 3.0 и кардридером.',
  },
  {
    title: 'Свитшот с капюшоном',
    category: 'clothes',
    price: 3800,
    seller: { id: 'seller-3', companyName: 'Стиль' },
    description: 'Свитшот из футера с мягкой изнанкой.',
  },
  {
    title: 'Шапка вязаная',
    category: 'clothes',
    price: 1400,
    seller: { id: 'seller-4', companyName: 'Лавка Уюта' },
    description: 'Тёплая шапка с отворотом, подходит на осень и зиму.',
  },
  {
    title: 'Носки набор 3 пары',
    category: 'clothes',
    price: 800,
    seller: { id: 'seller-3', companyName: 'Стиль' },
    description: 'Набор базовых носков из хлопка, размеры 39-45.',
  },
  {
    title: 'Органайзер для стола',
    category: 'home',
    price: 1600,
    seller: { id: 'seller-4', companyName: 'Лавка Уюта' },
    description: 'Деревянный органайзер с отделениями для мелочей.',
  },
  {
    title: 'Термокружка 500 мл',
    category: 'home',
    price: 2100,
    seller: { id: 'seller-2', companyName: 'ТехноМаркет' },
    description: 'Термокружка из нержавеющей стали, держит тепло 8 часов.',
  },
  {
    title: 'Настольные часы',
    category: 'home',
    price: 1300,
    seller: { id: 'seller-4', companyName: 'Лавка Уюта' },
    description: 'Минималистичные часы с подсветкой и будильником.',
  },
  {
    title: 'Сумка через плечо',
    category: 'clothes',
    price: 3100,
    seller: { id: 'seller-3', companyName: 'Стиль' },
    description: 'Компактная сумка с регулируемым ремнём.',
  },
  {
    title: 'Кабель USB-C 2 м',
    category: 'electronics',
    price: 1100,
    seller: { id: 'seller-1', companyName: 'CyberGear' },
    description: 'Кабель для зарядки и передачи данных, 100 Вт.',
  },
];

const DEMO_PRODUCTS: Product[] = PRODUCT_SEEDS.map((seed, index) => {
  // Разные даты добавления, чтобы в каталоге были и свежие товары, и старые.
  const createdAt = new Date(Date.now() - index * DAY_MS).toISOString();

  return {
    id: `product-${index + 1}`,
    title: seed.title,
    description: seed.description ?? null,
    price: seed.price,
    categoryId: CATEGORY_IDS[seed.category] ?? seed.category,
    categoryName: PRODUCT_CATEGORY_LABELS[seed.category] ?? seed.category,
    categorySlug: seed.category,
    images: [],
    sellerId: seed.seller.id,
    companyName: seed.seller.companyName ?? null,
    sellerDescription: null,
    createdAt,
    updatedAt: createdAt,
  };
});

function parseBound(value: string): number | null {
  const number = Number(value.trim());
  return Number.isFinite(number) && number > 0 ? number : null;
}

function queryWords(q: string): string[] {
  return q.toLowerCase().split(/\s+/).filter(Boolean);
}

function matchesQuery(product: Product, words: string[]): boolean {
  if (words.length === 0) {
    return true;
  }

  const haystack = `${product.title} ${product.description ?? ''}`.toLowerCase();
  return words.every((word) => haystack.includes(word));
}

function relevanceScore(product: Product, words: string[]): number {
  const title = product.title.toLowerCase();
  const description = (product.description ?? '').toLowerCase();

  return words.reduce((score, word) => {
    return score + (title.includes(word) ? 3 : 0) + (description.includes(word) ? 1 : 0);
  }, 0);
}

export async function getMockProducts(
  filters: ProductFilters,
  page = 0,
  size = PAGE_SIZE
): Promise<ProductListResponse> {
  const minPrice = parseBound(filters.priceMin);
  const maxPrice = parseBound(filters.priceMax);
  const words = queryWords(filters.q);

  const filtered = DEMO_PRODUCTS.filter((item) => {
    if (filters.category !== 'all' && item.categorySlug !== filters.category) {
      return false;
    }
    if (minPrice !== null && item.price < minPrice) {
      return false;
    }
    if (maxPrice !== null && item.price > maxPrice) {
      return false;
    }
    return matchesQuery(item, words);
  });

  const sorted = [...filtered].sort((a, b) => {
    if (filters.sort === 'price,asc') {
      return a.price - b.price;
    }
    if (filters.sort === 'price,desc') {
      return b.price - a.price;
    }
    if (filters.sort === 'createdAt,asc') {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    if (filters.sort === 'createdAt,desc') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }

    if (words.length > 0) {
      const scoreDiff = relevanceScore(b, words) - relevanceScore(a, words);
      if (scoreDiff !== 0) {
        return scoreDiff;
      }
    }

    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const safePage = Math.max(0, page);
  const safeSize = Math.max(1, size);
  const start = safePage * safeSize;
  const items = sorted.slice(start, start + safeSize);

  return {
    items,
    page: safePage,
    size: safeSize,
    total: sorted.length,
  };
}

export async function getMockProduct(id: string): Promise<Product> {
  const product = DEMO_PRODUCTS.find((item) => item.id === id);
  if (!product) {
    throw new Error('Товар не найден');
  }
  return product;
}

export async function createMockProduct(data: CreateProductData): Promise<Product> {
  const now = new Date().toISOString();
  const product: Product = {
    id: `product-${Date.now()}`,
    title: data.title.trim(),
    description: data.description?.trim() || null,
    price: data.price,
    categoryId: CATEGORY_IDS[data.category] ?? data.category,
    categoryName: PRODUCT_CATEGORY_LABELS[data.category] ?? data.category,
    categorySlug: data.category,
    images: [],
    sellerId: 'seller-demo',
    companyName: 'Мой магазин',
    sellerDescription: null,
    createdAt: now,
    updatedAt: now,
  };
  DEMO_PRODUCTS.unshift(product);
  return product;
}

function parseMockFilters(params: Record<string, unknown>): ProductFilters {
  const rawPrice = String(params['f[price]'] ?? '');
  const [rawMin = '', rawMax = ''] = rawPrice.split(',');

  return {
    q: String(params.q ?? ''),
    category: String(params['f[category]'] ?? 'all'),
    priceMin: rawMin && rawMin !== '0' ? rawMin : '',
    priceMax: rawMax && rawMax !== '999999999' ? rawMax : '',
    sort: String(params.sort ?? ''),
  };
}

/**
 * Отвечает на запросы сгенерированных Orval-хуков каталога, пока включены моки.
 * Живёт только в dev: модуль подгружается динамически из main.tsx.
 */
export async function respondToProductMock(config: AxiosRequestConfig): Promise<unknown> {
  const url = config.url ?? '';
  const method = (config.method ?? 'get').toUpperCase();

  if (method === 'GET' && url === '/api/v1/catalog/categories') {
    return MOCK_CATEGORIES;
  }

  if (method === 'GET' && url === '/api/v1/catalog/products') {
    const params = (config.params ?? {}) as Record<string, unknown>;
    const page = Number(params.page ?? 0);
    const size = Number(params.size ?? PAGE_SIZE);
    return getMockProducts(parseMockFilters(params), page, size);
  }

  if (method === 'GET' && url.startsWith('/api/v1/catalog/products/')) {
    const id = decodeURIComponent(url.split('/').pop() ?? '');
    return getMockProduct(id);
  }

  throw new Error(`Нет мока для ${method} ${url}`);
}
