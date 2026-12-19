import AsyncStorage from '@react-native-async-storage/async-storage';

import type { AppState, Inventory, LocalAccount, UserData } from '../types/models';

const APP_STATE_KEY = '@campusflow/app-state';
const ACCOUNTS_KEY = '@campusflow/accounts';
const userDataKey = (userId: string) => `@campusflow/user-data/${userId}`;
const INVENTORY_KEY = '@campusflow/inventory';

export async function loadAppState(): Promise<AppState | null> {
  const rawState = await AsyncStorage.getItem(APP_STATE_KEY);
  return rawState ? (JSON.parse(rawState) as AppState) : null;
}

export async function saveAppState(state: AppState): Promise<void> {
  await AsyncStorage.setItem(APP_STATE_KEY, JSON.stringify(state));
}

export async function loadAccounts(): Promise<LocalAccount[]> {
  const rawAccounts = await AsyncStorage.getItem(ACCOUNTS_KEY);
  return rawAccounts ? (JSON.parse(rawAccounts) as LocalAccount[]) : [];
}

export async function saveAccounts(accounts: LocalAccount[]): Promise<void> {
  await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export async function loadUserData(userId: string): Promise<UserData | null> {
  const value = await AsyncStorage.getItem(userDataKey(userId));
  return value ? (JSON.parse(value) as UserData) : null;
}
export async function saveUserData(userId: string, data: UserData): Promise<void> {
  await AsyncStorage.setItem(userDataKey(userId), JSON.stringify(data));
}
export async function loadInventory(): Promise<Inventory | null> {
  const value = await AsyncStorage.getItem(INVENTORY_KEY);
  return value ? (JSON.parse(value) as Inventory) : null;
}
export async function saveInventory(inventory: Inventory): Promise<void> {
  await AsyncStorage.setItem(INVENTORY_KEY, JSON.stringify(inventory));
}
