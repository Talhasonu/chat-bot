import { useNavigation } from "@react-navigation/native";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import type { RouteProp } from "@react-navigation/native";

type StatusViewerRouteProp = RouteProp<any, any>;

interface StatusViewerProps {
  route: StatusViewerRouteProp;
}

const StatusViewer: React.FC<StatusViewerProps> = ({ route }) => {
  const navigation = useNavigation();
  const { user } = route.params || {};

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.closeBtn}
        onPress={() => navigation.goBack()}
      >
        <Text style={{ color: "#fff", fontSize: 18 }}>×</Text>
      </TouchableOpacity>
      <Image source={{ uri: user?.avatar }} style={styles.image} />
      <Text style={styles.name}>{user?.name}</Text>
      {/* Add status content here */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  closeBtn: {
    position: "absolute",
    top: 40,
    right: 20,
    zIndex: 2,
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 100,
    marginBottom: 20,
  },
  name: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
  },
});

export default StatusViewer;
