import axios from 'axios';

export interface BanNotice {
  reason: string;
  bannedAt?: string;
  expiresAt?: string | null;
}

const BAN_NOTICE_KEY = 't_market_ban_notice';

function parseNotice(data: unknown): BanNotice | null {
  if (typeof data !== 'object' || data === null) {
    return null;
  }
  const payload = data as {
    type?: unknown;
    reason?: unknown;
    bannedAt?: unknown;
    expiresAt?: unknown;
  };
  if (typeof payload.reason !== 'string' || !payload.reason.trim()) {
    return null;
  }
  if (payload.type !== undefined && payload.type !== 'AccountBanned') {
    return null;
  }
  return {
    reason: payload.reason.trim(),
    bannedAt: typeof payload.bannedAt === 'string' ? payload.bannedAt : undefined,
    expiresAt:
      typeof payload.expiresAt === 'string' || payload.expiresAt === null
        ? (payload.expiresAt as string | null)
        : undefined,
  };
}

export function getBanDetails(error: unknown): BanNotice | null {
  if (!axios.isAxiosError(error)) {
    return null;
  }
  if (error.response?.status !== 403) {
    return null;
  }
  return parseNotice(error.response?.data);
}

export function saveBanNotice(notice: BanNotice): void {
  try {
    sessionStorage.setItem(BAN_NOTICE_KEY, JSON.stringify(notice));
  } catch {
    // sessionStorage недоступен — уведомление всё равно показано на форме входа.
  }
}

export function readBanNotice(): BanNotice | null {
  try {
    const raw = sessionStorage.getItem(BAN_NOTICE_KEY);
    if (!raw) {
      return null;
    }
    return parseNotice(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function clearBanNotice(): void {
  try {
    sessionStorage.removeItem(BAN_NOTICE_KEY);
  } catch {
    // ignore
  }
}
