import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { addPhrase } from "../constants/phrasebookStorage";
import type { Direction } from "../constants/settingsStorage";
import { getSettings } from "../constants/settingsStorage";
import { translateText } from "../constants/translate-api";

export default function HomeScreen() {
  const [direction, setDirection] = useState<Direction>("EN_TO_NE");
  const [autoSave, setAutoSave] = useState(false);

  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const s = await getSettings();
      setDirection(s.defaultDirection);
      setAutoSave(s.autoSave);
    })();
  }, []);

  const from = useMemo(() => (direction === "EN_TO_NE" ? "en" : "ne"), [direction]);
  const to = useMemo(() => (direction === "EN_TO_NE" ? "ne" : "en"), [direction]);

  const onSwap = () => {
    setDirection((d) => (d === "EN_TO_NE" ? "NE_TO_EN" : "EN_TO_NE"));
    setInput(output ? output : input);
    setOutput("");
  };

  const onTranslate = async () => {
    const text = input.trim();
    if (!text) {
      Alert.alert("Type text to translate...");
      return;
    }

    setLoading(true);
    setOutput("");

    try {
      const translated = await translateText(text, from, to);
      setOutput(translated);

      if (autoSave) {
        await addPhrase({
          direction,
          input: text,
          output: translated,
          category: "All",
        });
      }
    } catch (e: any) {
      Alert.alert("Translation failed", e?.message || "Network request failed");
    } finally {
      setLoading(false);
    }
  };

  const onSave = async () => {
    if (!input.trim() || !output.trim()) {
      Alert.alert("Nothing to save", "Translate something first.");
      return;
    }

    await addPhrase({
      direction,
      input: input.trim(),
      output: output.trim(),
      category: "All",
    });

    Alert.alert("Saved", "Added to Phrasebook ✅");
  };

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.h1}>EN ⇄ NP Interpreter</Text>

      <View style={styles.langRow}>
        <Pressable style={styles.langBtn} onPress={() => setDirection("EN_TO_NE")}>
          <Text style={styles.langBtnText}>EN</Text>
        </Pressable>

        <Pressable style={styles.swapBtn} onPress={onSwap}>
          <Text style={styles.swapText}>⇄</Text>
        </Pressable>

        <Pressable style={styles.langBtn} onPress={() => setDirection("NE_TO_EN")}>
          <Text style={styles.langBtnText}>नेपाली</Text>
        </Pressable>
      </View>

      <Text style={styles.label}>Type text to translate...</Text>

      <TextInput
        value={input}
        onChangeText={setInput}
        placeholder={direction === "EN_TO_NE" ? "Enter English text" : "नेपाली लेख्नुहोस्..."}
        style={styles.input}
        multiline
      />

      <Pressable
        style={[styles.primaryBtn, loading && { opacity: 0.7 }]}
        onPress={onTranslate}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.primaryText}>Translate</Text>
        )}
      </Pressable>

      <Text style={styles.label}>Translation:</Text>

      <View style={styles.outputBox}>
        <Text style={styles.outputText}>{output || "Translation will appear here..."}</Text>
      </View>

      <Pressable style={styles.secondaryBtn} onPress={onSave}>
        <Text style={styles.secondaryText}>Save to Phrasebook</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, paddingBottom: 24, backgroundColor: "#fff" },
  h1: { fontSize: 22, fontWeight: "700", marginBottom: 12 },

  langRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  langBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  langBtnText: { fontSize: 16, fontWeight: "700" },
  swapBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
  },
  swapText: { fontSize: 18, fontWeight: "800" },

  label: { marginTop: 8, marginBottom: 6, color: "#334155", fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    padding: 12,
    minHeight: 110,
    textAlignVertical: "top",
  },

  primaryBtn: {
    marginTop: 14,
    backgroundColor: "#166534",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  primaryText: { color: "#fff", fontSize: 16, fontWeight: "800" },

  outputBox: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    padding: 12,
    minHeight: 120,
  },
  outputText: { fontSize: 16 },

  secondaryBtn: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    backgroundColor: "#f8fafc",
  },
  secondaryText: { fontSize: 15, fontWeight: "700" },
});
