export type JsonValue = Record<string, unknown>;

export function readJson<T extends JsonValue>(key: string): T | null {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    try {
        return JSON.parse(raw) as T;
    } catch {
        return null;
    }
}

export function writeJson(key: string, value: JsonValue): void {
    sessionStorage.setItem(key, JSON.stringify(value));
}

export function readString(key: string, fallback = ""): string {
    const value = sessionStorage.getItem(key);
    return value ?? fallback;
}

export function readNumber(key: string, fallback = 0): number {
    const value = sessionStorage.getItem(key);
    if (!value) return fallback;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
}
