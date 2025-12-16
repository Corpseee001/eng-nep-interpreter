import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Direction } from "./settingsStorage";

export type Phrase = {
  id: string;
  direction: Direction;
  input: string;
  output: string;
  createdAt: number;
  category: "All" | "Daily" | "Travel" | "Work";
};

const KEY = "eng_nep_phrasebook_v1";

async function readAll(): Promise<Phrase[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeAll(items: Phrase[]) {
  await AsyncStorage.setItem(KEY, JSON.stringify(items));
}

export async function listPhrases(): Promise<Phrase[]> {
  const all = await readAll();
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function addPhrase(p: Omit<Phrase, "id" | "createdAt">) {
  const all = await readAll();
  const newItem: Phrase = {
    ...p,
    id: `${Date.now()}_${Math.random().toString(16).slice(2)}`,
    createdAt: Date.now(),
  };
  await writeAll([newItem, ...all]);
  return newItem;
}

export async function removePhrase(id: string) {
  const all = await readAll();
  await writeAll(all.filter((x) => x.id !== id));
}

export async function clearAllPhrases() {
  await AsyncStorage.removeItem(KEY);
}
