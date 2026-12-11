import { LoginUserRecord, UserRole } from '../types/academy';

export const ACCOUNTS_STORAGE_KEY = 'gd_registered_accounts_v1';

export interface RegisteredAccount {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  photoUrl?: string;
}

export function loadRegisteredAccounts(): RegisteredAccount[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RegisteredAccount[]) : [];
  } catch {
    return [];
  }
}

export function saveRegisteredAccount(acc: RegisteredAccount): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = loadRegisteredAccounts().filter(
      (item) =>
        item.email.toLowerCase() !== acc.email.toLowerCase() &&
        (!acc.phone || item.phone !== acc.phone)
    );
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify([acc, ...existing].slice(0, 60)));
  } catch {
    // ignore storage errors
  }
}

export function removeRegisteredAccount(email?: string, phone?: string): void {
  if (typeof window === 'undefined') return;
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPhone = (phone || '').replace(/\D/g, '').slice(-10);
  if (!cleanEmail && cleanPhone.length < 10) return;
  try {
    const filtered = loadRegisteredAccounts().filter((item) => {
      const sameEmail = cleanEmail && item.email.toLowerCase() === cleanEmail;
      const samePhone = cleanPhone.length >= 10 && item.phone === cleanPhone;
      return !sameEmail && !samePhone;
    });
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(filtered));
  } catch {
    // ignore storage errors
  }
}

export function updateRegisteredAccountPhoto(
  email?: string,
  phone?: string,
  photoUrl?: string
): void {
  if (typeof window === 'undefined') return;
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPhone = (phone || '').replace(/\D/g, '').slice(-10);
  if (!cleanEmail && cleanPhone.length < 10) return;
  try {
    const accounts = loadRegisteredAccounts().map((item) => {
      const sameEmail = cleanEmail && item.email.toLowerCase() === cleanEmail;
      const samePhone = cleanPhone.length >= 10 && item.phone === cleanPhone;
      if (!sameEmail && !samePhone) return item;
      return { ...item, photoUrl };
    });
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage errors
  }
}

async function sha256Hex(input: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, 40);
  }
  return input.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
}

export async function buildBlockedIdentityKeys(identity: {
  uid?: string;
  email?: string;
  phone?: string;
}): Promise<string[]> {
  const keys: string[] = [];
  const cleanUid = (identity.uid || '').trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100);
  if (cleanUid) {
    keys.push(`uid_${cleanUid}`);
  }
  const cleanEmail = (identity.email || '').trim().toLowerCase();
  if (cleanEmail && !cleanEmail.endsWith('@student.gyandhara.in')) {
    keys.push(`em_${await sha256Hex(`gd_blk_email:${cleanEmail}`)}`);
  }
  const cleanPhone = (identity.phone || '').replace(/\D/g, '').slice(-10);
  if (cleanPhone.length >= 10) {
    keys.push(`ph_${await sha256Hex(`gd_blk_phone:${cleanPhone}`)}`);
  }
  return Array.from(new Set(keys));
}

export function isSameLoginUser(
  a: Pick<LoginUserRecord, 'id' | 'uid' | 'email' | 'phone'>,
  b: { id?: string; uid?: string; email?: string; phone?: string }
): boolean {
  if (b.id && a.id === b.id) return true;
  if (b.uid && a.uid && a.uid === b.uid) return true;
  const emailA = (a.email || '').trim().toLowerCase();
  const emailB = (b.email || '').trim().toLowerCase();
  if (emailA && emailB && emailA === emailB) return true;
  const phoneA = (a.phone || '').replace(/\D/g, '').slice(-10);
  const phoneB = (b.phone || '').replace(/\D/g, '').slice(-10);
  if (phoneA.length >= 10 && phoneB.length >= 10 && phoneA === phoneB) return true;
  return false;
}

export function getDeviceHint(): string {
  if (typeof navigator === 'undefined') return 'Web Browser';
  const ua = navigator.userAgent || '';
  const os = /Android/i.test(ua)
    ? 'Android'
    : /iPhone|iPad|iPod/i.test(ua)
      ? 'iPhone/iOS'
      : /Windows/i.test(ua)
        ? 'Windows'
        : /Mac/i.test(ua)
          ? 'Mac'
          : /Linux/i.test(ua)
            ? 'Linux'
            : 'Device';
  const browser = /Edg\//i.test(ua)
    ? 'Edge'
    : /Chrome\//i.test(ua)
      ? 'Chrome'
      : /Firefox\//i.test(ua)
        ? 'Firefox'
        : /Safari\//i.test(ua)
          ? 'Safari'
          : 'Browser';
  return `${browser} · ${os}`;
}

export function compressAvatarPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const lowerName = file.name.toLowerCase();
    const isImage =
      file.type.startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp)$/i.test(lowerName);
    if (!isImage) {
      reject(new Error('कृपया केवल फोटो फाइल (JPG, PNG या WebP) चुनें।'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('फोटो पढ़ने में त्रुटि आई।'));
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) {
        reject(new Error('खाली इमेज डेटा मिला।'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('यह इमेज फ़ॉर्मेट सपोर्टेड नहीं है — कृपया JPG या PNG चुनें।'));
      img.onload = () => {
        const encode = (maxSize: number, quality: number): string => {
          const ratio = Math.min(1, maxSize / Math.max(img.width || 1, img.height || 1));
          const w = Math.max(1, Math.round((img.width || 1) * ratio));
          const h = Math.max(1, Math.round((img.height || 1) * ratio));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) return '';
          ctx.drawImage(img, 0, 0, w, h);
          return canvas.toDataURL('image/jpeg', quality);
        };

        let out = encode(420, 0.78);
        if (!out || out.length > 140_000) {
          out = encode(320, 0.68);
        }
        if (!out || out.length > 140_000) {
          out = encode(240, 0.55);
        }
        if (!out || out.length > 250_000) {
          reject(new Error('फोटो बहुत बड़ी है — कृपया कोई छोटी फोटो चुनें।'));
          return;
        }
        resolve(out);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}
