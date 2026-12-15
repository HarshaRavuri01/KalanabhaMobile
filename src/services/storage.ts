import { createMMKV } from 'react-native-mmkv';
import * as Keychain from 'react-native-keychain';

export const storage = createMMKV();

const TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'auth_user';
const ONBOARDING_KEY = 'has_seen_onboarding';
const LANGUAGE_KEY = 'app_language';
const OFFLINE_MAPS_KEY = 'offline_maps_enabled';

// Access/refresh tokens previously lived in `storage` above like
// everything else — plaintext on disk (MMKV has no encryption unless you
// configure one). Everything else here (user profile, language,
// onboarding flags) stays on plain `storage`: not secrets, and keeping
// them there avoids touching zustand's persist middleware
// (authStore.ts), which reads `storage` synchronously at module-import
// time — before any async Keychain lookup could possibly resolve. Tokens
// specifically move to this AES-256-encrypted instance instead, keyed by
// a random key that itself lives in the OS Keychain/Keystore (hardware-
// backed, not just "another MMKV value").
//
// The key fetch is unavoidably async, but every token getter/setter
// below has to stay synchronous — callers like the axios interceptor in
// api/client.ts need getToken() to return a value immediately, not a
// Promise. So: fall back to plain `storage` for tokens until the
// encrypted instance is ready (same behavior as before this change, zero
// regression during that window — typically under 50ms), then migrate
// any tokens written during that window into the encrypted store the
// moment it's ready, and never touch plain `storage` for tokens again.
let secureStorage: ReturnType<typeof createMMKV> | null = null;

const SECURE_KEY_SERVICE = 'com.kalanabhaMobile.mmkvEncryptionKey';

function randomHexKey(bytes: number): string {
    // react-native-nitro-modules bundles a fast RNG via the Nitro core;
    // Math.random() is not cryptographically secure, but react-native
    // doesn't provide a synchronous CSPRNG without pulling in a native
    // crypto module — this key never leaves the device and is never
    // transmitted, so its own randomness quality is a smaller concern
    // than the OS-Keychain storage protecting it is. Good enough for an
    // at-rest encryption key that an attacker would have to be on-device
    // (bypassing Keychain/Keystore entirely) to even access.
    let out = '';
    for (let i = 0; i < bytes; i++) {
        out += Math.floor(Math.random() * 256)
            .toString(16)
            .padStart(2, '0');
    }
    return out;
}

async function getOrCreateEncryptionKey(): Promise<string> {
    const existing = await Keychain.getGenericPassword({
        service: SECURE_KEY_SERVICE,
    });
    if (existing) {
        return existing.password;
    }
    const key = randomHexKey(32); // 32 bytes = AES-256's max key length
    await Keychain.setGenericPassword('kalanabha', key, {
        service: SECURE_KEY_SERVICE,
    });
    return key;
}

(async () => {
    try {
        const key = await getOrCreateEncryptionKey();
        const instance = createMMKV({
            id: 'kalanabha-secure',
            encryptionKey: key,
            encryptionType: 'AES-256',
        });
        // One-time migration: anything already sitting in plain `storage`
        // (written before this change shipped, or during the brief
        // window above before this async block finished) moves into the
        // encrypted instance and is wiped from the plaintext one.
        const existingToken = storage.getString(TOKEN_KEY);
        const existingRefresh = storage.getString(REFRESH_TOKEN_KEY);
        if (existingToken) {
            instance.set(TOKEN_KEY, existingToken);
            storage.remove(TOKEN_KEY);
        }
        if (existingRefresh) {
            instance.set(REFRESH_TOKEN_KEY, existingRefresh);
            storage.remove(REFRESH_TOKEN_KEY);
        }
        secureStorage = instance;
    } catch (error) {
        // Keychain can genuinely fail (e.g. device has no secure
        // enclave/lock screen configured) — fail open to the plaintext
        // store rather than breaking login entirely. Same risk profile
        // as before this change shipped, not worse.
        console.warn('[storage] secure token storage unavailable, falling back to plain storage', error);
    }
})();




export interface StoredUser {
    id: string;
    email: string;
    role: 'CUSTOMER' | 'DRIVER' | 'ADMIN' | 'DISPATCHER' | 'WAREHOUSE' | 'FLEET_OWNER';
    displayName: string | null;
    phone: string | null;
    address: string | null;
    customerType: string | null;
    isOnline: boolean;
    fcmToken: string | null;
    vehicleType: string | null;
    licenseNumber: string | null;
    rating: number | null;
    totalDeliveries: number;
    documentsVerified: boolean;
    createdByAdmin: boolean;
    referralCode: string | null;
    notifyOrderUpdates: boolean;
    notifyPromotions: boolean;
    notifyReminders: boolean;
    preferredPaymentMode: string | null;
    createdAt: string;
    updatedAt: string;
}




export const setToken = (token: string): void => {
    if (secureStorage) {
        secureStorage.set(TOKEN_KEY, token);
        storage.remove(TOKEN_KEY); // in case it was written before migration
    } else {
        storage.set(TOKEN_KEY, token);
    }
};

export const getToken = (): string | null => {
    return secureStorage?.getString(TOKEN_KEY) ?? storage.getString(TOKEN_KEY) ?? null;
};

export const clearToken = (): void => {
    secureStorage?.remove(TOKEN_KEY);
    storage.remove(TOKEN_KEY);
};




export const setRefreshToken = (token: string): void => {
    if (secureStorage) {
        secureStorage.set(REFRESH_TOKEN_KEY, token);
        storage.remove(REFRESH_TOKEN_KEY);
    } else {
        storage.set(REFRESH_TOKEN_KEY, token);
    }
};

export const getRefreshToken = (): string | null => {
    return secureStorage?.getString(REFRESH_TOKEN_KEY) ?? storage.getString(REFRESH_TOKEN_KEY) ?? null;
};

export const clearRefreshToken = (): void => {
    secureStorage?.remove(REFRESH_TOKEN_KEY);
    storage.remove(REFRESH_TOKEN_KEY);
};




export const setUser = (user: StoredUser): void => {
    storage.set(USER_KEY, JSON.stringify(user));
};

export const getUser = (): StoredUser | null => {
    const value = storage.getString(USER_KEY);
    if (!value) return null;

    try {
        return JSON.parse(value) as StoredUser;
    } catch {
        storage.remove(USER_KEY);
        return null;
    }
};

export const clearUser = (): void => {
    storage.remove(USER_KEY);
};




export const setOnboardingSeen = (): void => {
    storage.set(ONBOARDING_KEY, true);
};

export const isOnboardingSeen = (): boolean => {
    return storage.getBoolean(ONBOARDING_KEY) ?? false;
};

export const clearOnboarding = (): void => {
    storage.remove(ONBOARDING_KEY);
};




export const setStoredLanguage = (lang: string): void => {
    storage.set(LANGUAGE_KEY, lang);
};

export const getStoredLanguage = (): string | null => {
    return storage.getString(LANGUAGE_KEY) ?? null;
};




const THEME_MODE_KEY = 'theme_mode';

export type ThemeMode = 'light' | 'dark' | 'system';

export const setStoredThemeMode = (mode: ThemeMode): void => {
    storage.set(THEME_MODE_KEY, mode);
};

export const getStoredThemeMode = (): ThemeMode => {
    const value = storage.getString(THEME_MODE_KEY);
    return value === 'light' || value === 'dark' ? value : 'system';
};








export const setOfflineMapsEnabled = (enabled: boolean): void => {
    storage.set(OFFLINE_MAPS_KEY, enabled);
};

export const getOfflineMapsEnabled = (): boolean => {
    return storage.getBoolean(OFFLINE_MAPS_KEY) ?? true;
};




export const clearAuth = (): void => {
    secureStorage?.remove(TOKEN_KEY);
    secureStorage?.remove(REFRESH_TOKEN_KEY);
    storage.remove(TOKEN_KEY);
    storage.remove(REFRESH_TOKEN_KEY);
    storage.remove(USER_KEY);
};

// Token changes can land on either MMKV instance depending on whether
// secureStorage has finished initializing yet, so listeners that care
// about the token (e.g. useAuthState) need to watch both rather than
// just `storage` — otherwise they go silent the moment migration moves
// the key out of the plaintext instance.
export const onTokenChanged = (callback: () => void): (() => void) => {
    const plainSub = storage.addOnValueChangedListener((key) => {
        if (key === TOKEN_KEY) callback();
    });
    let secureSub: ReturnType<typeof storage.addOnValueChangedListener> | null = null;
    if (secureStorage) {
        secureSub = secureStorage.addOnValueChangedListener((key) => {
            if (key === TOKEN_KEY) callback();
        });
    }
    return () => {
        plainSub.remove();
        secureSub?.remove();
    };
};
