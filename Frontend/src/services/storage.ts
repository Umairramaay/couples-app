/**
 * Storage Abstraction Layer
 * Allows seamless switching between localStorage (web) and AsyncStorage (mobile)
 * This can be used in both React and React Native applications
 */

export interface IStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
  clear(): Promise<void>;
}

/**
 * Web Storage Implementation (localStorage)
 * Used in React web applications
 */
export class WebStorage implements IStorage {
  async getItem(key: string): Promise<string | null> {
    return localStorage.getItem(key);
  }

  async setItem(key: string, value: string): Promise<void> {
    localStorage.setItem(key, value);
  }

  async removeItem(key: string): Promise<void> {
    localStorage.removeItem(key);
  }

  async clear(): Promise<void> {
    localStorage.clear();
  }
}

/**
 * Mobile Storage Implementation (AsyncStorage)
 * Used in React Native applications
 * 
 * Usage in React Native:
 * ```
 * import AsyncStorage from '@react-native-async-storage/async-storage';
 * export const storage = new MobileStorage(AsyncStorage);
 * ```
 */
export class MobileStorage implements IStorage {
  private asyncStorage: any;

  constructor(asyncStorage: any) {
    this.asyncStorage = asyncStorage;
  }

  async getItem(key: string): Promise<string | null> {
    return this.asyncStorage.getItem(key);
  }

  async setItem(key: string, value: string): Promise<void> {
    await this.asyncStorage.setItem(key, value);
  }

  async removeItem(key: string): Promise<void> {
    await this.asyncStorage.removeItem(key);
  }

  async clear(): Promise<void> {
    await this.asyncStorage.clear();
  }
}

/**
 * Default storage instance for web
 * In React Native, initialize this with MobileStorage(AsyncStorage)
 */
export const storage: IStorage = new WebStorage();
