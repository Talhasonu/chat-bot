import { Tabs } from "expo-router";
import React from "react";
import { Platform } from "react-native";

import { HapticTab } from "@/components/HapticTab";
import TabBarBackground from "@/components/ui/TabBarBackground";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { AntDesign, MaterialIcons } from "@expo/vector-icons";
import tw from "tailwind-react-native-classnames";

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.light.primaryGreen,
        tabBarInactiveTintColor: "#797C7B",
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarBackground: TabBarBackground,
        tabBarStyle: Platform.select({
          ios: {
            // Use a transparent background on iOS to show the blur effect
            position: "absolute",
          },
          default: {},
        }),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Message",
          tabBarIcon: ({ focused }) => (
            <AntDesign
              name="message1"
              size={24}
              style={[
                tw``,
                { color: focused ? Colors.light.primaryGreen : Colors.light.primaryGray },
              ]}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: "Groups",
          tabBarIcon: ({ focused }) => (
            <MaterialIcons
              name="groups"
              size={24}
              style={[
                tw``,
                { color: focused ? Colors.light.primaryGreen : Colors.light.primaryGray },
              ]}
            />
          ),
        }}
      />
    </Tabs>
  );
}
