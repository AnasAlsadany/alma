import { Injectable } from '@angular/core';
interface StoredData<T> {
    data: T;
    expiresAt: number;
    version?: string;
}
@Injectable({
    providedIn: 'root'
})
export class LocalStorageService {
    private readonly DEFAULT_EXPIRATION = 3 * 24 * 60 * 60 * 1000;
    get<T>(key: string, defaultValue?: T): T | null {
        try {
            if (typeof window === 'undefined' || !window.localStorage) {
                return defaultValue ?? null;
            }
            const stored = localStorage.getItem(key);
            if (!stored) {
                return defaultValue ?? null;
            }
            const parsed: StoredData<T> = JSON.parse(stored);
            if (this.isExpired(parsed.expiresAt)) {
                this.remove(key);
                return defaultValue ?? null;
            }
            return parsed.data;
        }
        catch (error) {
            return defaultValue ?? null;
        }
    }
    set<T>(key: string, value: T, expirationMs?: number): void {
        try {
            if (typeof window === 'undefined' || !window.localStorage) {
                return;
            }
            const expiration = expirationMs ?? this.DEFAULT_EXPIRATION;
            const expiresAt = Date.now() + expiration;
            const data: StoredData<T> = {
                data: value,
                expiresAt,
                version: '1.0'
            };
            localStorage.setItem(key, JSON.stringify(data));
        }
        catch (error) {
        }
    }
    remove(key: string): void {
        try {
            if (typeof window === 'undefined' || !window.localStorage) {
                return;
            }
            localStorage.removeItem(key);
        }
        catch (error) {
        }
    }
    clear(): void {
        try {
            if (typeof window === 'undefined' || !window.localStorage) {
                return;
            }
            localStorage.clear();
        }
        catch (error) {
        }
    }
    isExpired(expiresAt: number): boolean {
        return Date.now() > expiresAt;
    }
    migrateOldFormat<T>(key: string, defaultValue?: T): T | null {
        try {
            if (typeof window === 'undefined' || !window.localStorage) {
                return defaultValue ?? null;
            }
            const stored = localStorage.getItem(key);
            if (!stored) {
                return defaultValue ?? null;
            }
            try {
                const parsed: StoredData<T> = JSON.parse(stored);
                if (parsed.expiresAt !== undefined) {
                    return this.get(key, defaultValue);
                }
            }
            catch {
            }
            try {
                const oldData = JSON.parse(stored) as T;
                this.set(key, oldData);
                return oldData;
            }
            catch {
                return defaultValue ?? null;
            }
        }
        catch (error) {
            return defaultValue ?? null;
        }
    }
}
