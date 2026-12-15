import { useSyncExternalStore } from 'react';
import { ELocalKey } from '@/shared/config';

export interface GuestCartItem {
  productId: string;
  quantity: number;
}

const EMPTY: GuestCartItem[] = [];
const listeners = new Set<() => void>();

let snapshot: GuestCartItem[] = EMPTY;
let initialized = false;

function normalize(items: unknown): GuestCartItem[] {
  if (!Array.isArray(items)) {
    return EMPTY;
  }

  const byProduct = new Map<string, number>();
  for (const item of items) {
    if (typeof item !== 'object' || item === null) {
      continue;
    }
    const productId = (item as { productId?: unknown }).productId;
    const quantity = (item as { quantity?: unknown }).quantity;
    if (typeof productId !== 'string' || !productId) {
      continue;
    }
    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1) {
      continue;
    }
    byProduct.set(productId, (byProduct.get(productId) ?? 0) + quantity);
  }

  return Array.from(byProduct, ([productId, quantity]) => ({ productId, quantity }));
}

function readFromStorage(): GuestCartItem[] {
  if (typeof window === 'undefined') {
    return EMPTY;
  }
  try {
    const raw = window.localStorage.getItem(ELocalKey.GUEST_CART);
    if (!raw) {
      return EMPTY;
    }
    return normalize(JSON.parse(raw));
  } catch {
    return EMPTY;
  }
}

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

function ensureLoaded() {
  if (!initialized) {
    snapshot = readFromStorage();
    initialized = true;
  }
}

function write(items: GuestCartItem[]) {
  snapshot = items;
  initialized = true;
  if (typeof window !== 'undefined') {
    if (items.length === 0) {
      window.localStorage.removeItem(ELocalKey.GUEST_CART);
    } else {
      window.localStorage.setItem(ELocalKey.GUEST_CART, JSON.stringify(items));
    }
  }
  emit();
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === ELocalKey.GUEST_CART) {
      snapshot = readFromStorage();
      initialized = true;
      emit();
    }
  });
}

export const guestCartStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot(): GuestCartItem[] {
    ensureLoaded();
    return snapshot;
  },
  getServerSnapshot(): GuestCartItem[] {
    return EMPTY;
  },
  add(productId: string, quantity = 1) {
    ensureLoaded();
    const existing = snapshot.find((item) => item.productId === productId);
    const next = existing
      ? snapshot.map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + quantity } : item
        )
      : [...snapshot, { productId, quantity }];
    write(next);
  },
  setQuantity(productId: string, quantity: number) {
    ensureLoaded();
    if (quantity < 1) {
      write(snapshot.filter((item) => item.productId !== productId));
      return;
    }
    write(snapshot.map((item) => (item.productId === productId ? { ...item, quantity } : item)));
  },
  remove(productId: string) {
    ensureLoaded();
    write(snapshot.filter((item) => item.productId !== productId));
  },
  clear() {
    write(EMPTY);
  },
};

export function useGuestCart(): GuestCartItem[] {
  return useSyncExternalStore(
    guestCartStore.subscribe,
    guestCartStore.getSnapshot,
    guestCartStore.getServerSnapshot
  );
}

export function getGuestCartCount(items: GuestCartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
