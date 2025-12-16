import AsyncStorage from "@react-native-async-storage/async-storage";

export type Direction = "EN_TO_NE" | "NE_TO_EN";

export type AppSettings = {
  defaultDirection: Direction;
  autoSave: boolean;
};

const KEY = "eng_nep_settings_v1";

const DEFAULTS: AppSettings = {
  defaultDirection: "EN_TO_NE",
  autoSave: false,
};

export async function getSettings(): Promise<AppSettings> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return DEFAULTS;
  try {
    const parsed = JSON.parse(raw);
    return { ...DEFAULTS, ...parsed };
  } catch {
    return DEFAULTS;
  }
}

export async function saveSettings(s: AppSettings) {
  await AsyncStorage.setItem(KEY, JSON.stringify(s));
}
