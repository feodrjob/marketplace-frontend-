export const ELocalKey = {
  ACCESS_TOKEN: 'access_token',
  // Маркер «сессия когда-то открывалась»: позволяет на холодном старте
  // не дёргать /auth/refresh у анонимного пользователя.
  AUTH_SESSION: 'auth_session',
  GUEST_CART: 'guest_cart',
  THEME_PREFERENCE: 't_market_theme',
} as const;

export type LocalStorageKey = (typeof ELocalKey)[keyof typeof ELocalKey];
