import { useColorScheme } from "@/hooks/useColorScheme";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import Toast from "react-native-toast-message";
import { Provider } from "react-redux";
import store from "../store";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  if (!loaded) {
    // Async font loading only occurs in development.
    return null;
  }

  return (
    <Provider store={store}>
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen
            name="screen/(auth)/Signup"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="screen/(auth)/Login"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="screen/(auth)/ForgetPassword"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="screen/(auth)/ChangePassword"
            options={{ headerShown: false }}
          />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="screen/home/SearchUser"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="screen/home/StatusViewer"
            options={{ headerShown: false, presentation: "modal" }}
          />
          <Stack.Screen
            name="screen/home/ChatScreen"
            options={{ headerShown: false }}
          />
          <Stack.Screen name="+not-found" />
        </Stack>
        <StatusBar style="auto" />
        <Toast position="top" topOffset={50} />
      </ThemeProvider>
    </Provider>
  );
}
