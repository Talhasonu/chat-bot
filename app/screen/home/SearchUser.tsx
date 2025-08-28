import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const dummyUsers = [
  { id: "1", name: "Alex Linderson" },
  { id: "2", name: "Team Align" },
  { id: "3", name: "John Ahraham" },
  { id: "4", name: "Sabila Sayma" },
  { id: "5", name: "John Borino" },
];

const SearchUser = () => {
  const [query, setQuery] = useState("");
  const router = useRouter();
  const filtered = dummyUsers.filter((u) =>
    u.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Search user..."
        value={query}
        onChangeText={setQuery}
      />
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.item}
            onPress={() =>
              router.push({
                pathname: "/screen/home/ChatScreen",
                params: { user: JSON.stringify(item) },
              })
            }
          >
            <Text style={styles.name}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#111", padding: 16 },
  input: {
    backgroundColor: "#222",
    color: "#fff",
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  item: { padding: 12, borderBottomWidth: 1, borderBottomColor: "#333" },
  name: { color: "#fff", fontSize: 18 },
});

export default SearchUser;
