/**
 * JSON-compatible object stored in session storage.
 */
export type JsonValue = Record<string, unknown>;

/**
 * Reads and parses a JSON object from session storage.
 *
 * @template T Expected object shape.
 * @param key Storage key to read.
 * @returns Parsed object or null when the key is missing or invalid.
 */
export function readJson<T extends JsonValue>(key: string): T | null {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    try {
        return JSON.parse(raw) as T;
    } catch {
        return null;
    }
}

/**
 * Serializes and stores a JSON object in session storage.
 *
 * @param key Storage key to write.
 * @param value Object that should be persisted.
 */
export function writeJson(key: string, value: JsonValue): void {
    sessionStorage.setItem(key, JSON.stringify(value));
}

/**
 * Reads a plain string value from session storage.
 *
 * @param key Storage key to read.
 * @param fallback Value returned when the key is missing.
 * @returns Stored string or the provided fallback.
 */
export function readString(key: string, fallback = ""): string {
    const value = sessionStorage.getItem(key);
    return value ?? fallback;
}

/**
 * Reads a numeric value from session storage.
 *
 * @param key Storage key to read.
 * @param fallback Value returned when the key is missing or invalid.
 * @returns Parsed number or the fallback value.
 */
export function readNumber(key: string, fallback = 0): number {
    const value = sessionStorage.getItem(key);
    if (!value) return fallback;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
}
