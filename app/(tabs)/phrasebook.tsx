import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { listPhrases, Phrase, removePhrase } from "../constants/phrasebookStorage";

const FILTERS: Phrase["category"][] = ["All", "Daily", "Travel", "Work"];

export default function PhrasebookScreen() {
  const [items, setItems] = useState<Phrase[]>([]);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Phrase["category"]>("All");

  const load = async () => setItems(await listPhrases());

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return items.filter((p) => {
      const matchesFilter = filter === "All" ? true : p.category === filter;
      const matchesQuery =
        !query ||
        p.input.toLowerCase().includes(query) ||
        p.output.toLowerCase().includes(query);
      return matchesFilter && matchesQuery;
    });
  }, [items, q, filter]);

  const onDelete = (id: string) => {
    Alert.alert("Delete?", "Remove this phrase from Phrasebook?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await removePhrase(id);
          load();
        },
      },
    ]);
  };

  return (
    <View style={styles.page}>
      <Text style={styles.h1}>Saved Phrases</Text>

      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder="Search saved phrases..."
        style={styles.search}
      />

      <View style={styles.chips}>
        {FILTERS.map((f) => {
          const active = f === filter;
          return (
            <Pressable
              key={f}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {f}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(x) => x.id}
        contentContainerStyle={{ paddingBottom: 24 }}
        renderItem={({ item }) => (
          <Pressable onLongPress={() => onDelete(item.id)} style={styles.card}>
            <Text style={styles.in}>{item.input}</Text>
            <Text style={styles.out}>{item.output}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No saved phrases yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#fff", padding: 16 },
  h1: { fontSize: 20, fontWeight: "800", marginBottom: 10 },
  search: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  chips: { flexDirection: "row", gap: 8, marginBottom: 10, flexWrap: "wrap" },
  chip: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#fff",
  },
  chipActive: { backgroundColor: "#111827", borderColor: "#111827" },
  chipText: { fontWeight: "700" },
  chipTextActive: { color: "#fff" },

  card: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  in: { fontSize: 16, fontWeight: "700", marginBottom: 8 },
  out: { fontSize: 16 },
  empty: { marginTop: 20, color: "#64748b" },
});
