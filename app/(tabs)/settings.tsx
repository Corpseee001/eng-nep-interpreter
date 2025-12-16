import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Switch, Text, View } from "react-native";
import type { Direction } from "../constants/settingsStorage";
import { getSettings, saveSettings } from "../constants/settingsStorage";

export default function SettingsScreen() {
  const [direction, setDirection] = useState<Direction>("EN_TO_NE");
  const [autoSave, setAutoSave] = useState(false);

  useEffect(() => {
    (async () => {
      const s = await getSettings();
      setDirection(s.defaultDirection);
      setAutoSave(s.autoSave);
    })();
  }, []);

  const onSave = async () => {
    await saveSettings({ defaultDirection: direction, autoSave });
    Alert.alert("Saved", "Settings updated ✅");
  };

  return (
    <View style={styles.page}>
      <Text style={styles.h1}>Settings</Text>

      <View style={styles.row}>
        <Text style={styles.label}>Default Direction</Text>
        <View style={styles.dirRow}>
          <Pressable
            style={[styles.dirBtn, direction === "EN_TO_NE" && styles.dirBtnActive]}
            onPress={() => setDirection("EN_TO_NE")}
          >
            <Text style={[styles.dirText, direction === "EN_TO_NE" && styles.dirTextActive]}>
              EN → NE
            </Text>
          </Pressable>

          <Pressable
            style={[styles.dirBtn, direction === "NE_TO_EN" && styles.dirBtnActive]}
            onPress={() => setDirection("NE_TO_EN")}
          >
            <Text style={[styles.dirText, direction === "NE_TO_EN" && styles.dirTextActive]}>
              NE → EN
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Auto-save translations</Text>
        <Switch value={autoSave} onValueChange={setAutoSave} />
      </View>

      <Pressable style={styles.saveBtn} onPress={onSave}>
        <Text style={styles.saveText}>Save Settings</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#fff", padding: 16 },
  h1: { fontSize: 20, fontWeight: "800", marginBottom: 14 },
  row: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  label: { fontSize: 16, fontWeight: "700", marginBottom: 10 },
  dirRow: { flexDirection: "row", gap: 10 },
  dirBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  dirBtnActive: { backgroundColor: "#111827", borderColor: "#111827" },
  dirText: { fontWeight: "800" },
  dirTextActive: { color: "#fff" },

  saveBtn: {
    marginTop: 8,
    backgroundColor: "#1d4ed8",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  saveText: { color: "#fff", fontWeight: "800", fontSize: 16 },
});
