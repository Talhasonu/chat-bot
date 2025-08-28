import {
  listenMessages,
  resetUnreadCount,
  sendMessage,
} from "@/constants/chatService";
import { Colors } from "@/constants/Colors";
import { auth } from "@/constants/firebase";

import * as Clipboard from "expo-clipboard";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Entypo from "react-native-vector-icons/Entypo";
import Feather from "react-native-vector-icons/Feather";
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import tw from "tailwind-react-native-classnames";

interface Message {
  id: string;
  text: string;
  senderId: string;
  createdAt?: any; // Firestore Timestamp
}

const ChatScreen = () => {
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [copied, setCopied] = useState(false);
  const params = useLocalSearchParams();
  let user = null;
  try {
    let userParam = params.user;
    if (Array.isArray(userParam)) {
      userParam = userParam[0];
    }
    user = userParam ? JSON.parse(userParam) : null;
  } catch (e) {
    user = null;
  }

  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", () =>
      setKeyboardOpen(true)
    );
    const hideSub = Keyboard.addListener("keyboardDidHide", () =>
      setKeyboardOpen(false)
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Listen for messages for this chat
  useEffect(() => {
    if (!user || !auth.currentUser) return;
    // Create a unique chatId for the two users (sorted)
    const chatId = [auth.currentUser.uid, user.id].sort().join("_");
    const unsubscribe = listenMessages(chatId, (msgs: Message[]) => {
      setMessages(msgs);
      if (auth.currentUser) {
        resetUnreadCount(chatId, auth.currentUser.uid);
      }
    });
    // return () => unsubscribe && unsubscribe();
  }, [user]);

  // If no user, show error
  if (!user) {
    return (
      <SafeAreaView style={tw`flex-1 items-center justify-center bg-white`}>
        <Text style={tw`text-lg text-red-500`}>User not found!</Text>
      </SafeAreaView>
    );
  }

  const renderMessage = ({ item }: { item: Message }) => {
    const isMe = item.senderId === auth.currentUser?.uid;
    return (
      <View style={isMe ? tw`items-end` : tw`flex-row items-start mb-2`}>
        {!isMe && (
          <View style={tw`flex-col`}>
            <View style={tw`flex-row items-center mb-1`}>
              <Image
                source={user.avatar}
                style={[tw`w-8 h-8 rounded-full mr-2`, { resizeMode: "cover" }]}
              />
              <Text style={tw`text-base font-medium text-black`}>
                {user.name}
              </Text>
            </View>
            <View style={tw`flex-col mt-1 ml-10`}>
              <View
                style={tw`bg-gray-100 px-4 py-2 max-w-xs rounded-l-xl rounded-br-xl`}
              >
                <Text style={tw`text-gray-900`}>{item.text}</Text>
              </View>
              <Text style={tw`text-xs text-right text-gray-400 my-1`}>
                {item.createdAt?.toDate
                  ? item.createdAt
                      .toDate()
                      .toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                  : ""}
              </Text>
            </View>
          </View>
        )}
        {isMe && (
          <View style={tw`flex-col mt-1`}>
            <View
              style={[
                tw`px-4 py-2 max-w-xs rounded-l-xl rounded-br-xl`,
                { backgroundColor: Colors.light.primaryGreen },
              ]}
            >
              <Text style={tw`text-white`}>{item.text}</Text>
            </View>
            <Text style={tw`text-xs text-right text-gray-400 my-1`}>
              {item.createdAt?.toDate
                ? item.createdAt
                    .toDate()
                    .toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                : ""}
            </Text>
          </View>
        )}
        {isMe && <View style={tw`w-8 h-8`} />}
      </View>
    );
  };

  return (
    <SafeAreaView style={tw`flex-1 bg-white`}>
      {/* Header */}
      <View
        style={tw`flex-row items-center px-4 py-3 pt-10 bg-white border-b border-gray-200`}
      >
        {/* Back icon */}
        <TouchableOpacity onPress={() => router.back()} style={tw`mr-3`}>
          <Ionicons
            name="arrow-back"
            size={24}
            style={[tw``, { color: Colors.light.lightBlack }]}
          />
        </TouchableOpacity>
        <Image
          source={user.avatar}
          style={[tw`w-10 h-10 rounded-full mr-3`, { resizeMode: "cover" }]}
        />
        <View style={tw`flex-1`}>
          <Text
            style={[
              tw`text-base font-medium`,
              { color: Colors.light.lightBlack },
            ]}
          >
            {user.name}
          </Text>
          <Text style={[tw`text-xs `, { color: Colors.light.primaryGray }]}>
            {" "}
            {user.status}{" "}
          </Text>
        </View>
        <View style={tw`flex-row items-center`}>
          <TouchableOpacity style={tw`mx-2`}>
            <Ionicons
              name="call-outline"
              size={24}
              style={[tw``, { color: Colors.light.lightBlack }]}
            />
          </TouchableOpacity>
          <TouchableOpacity style={tw`mx-2`}>
            <Ionicons
              name="videocam-outline"
              size={24}
              style={[tw``, { color: Colors.light.lightBlack }]}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Chat messages and input area */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0}
      >
        {/* Today divider */}
        <View style={tw`items-center my-6`}>
          <Text
            style={[
              tw`text-xs font-medium bg-white px-2`,
              { color: Colors.light.lightBlack },
            ]}
          >
            Today
          </Text>
        </View>
        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={tw`px-4 pb-2 `}
          style={tw`flex-1 bg-white `}
          inverted={false}
        />
        {/* Input area at bottom, not absolutely positioned */}
        <View
          style={tw`bg-white border-t border-gray-200 flex-row items-center px-4 py-3`}
        >
          <TouchableOpacity style={tw`mr-2`}>
            <Entypo
              name="attachment"
              size={24}
              style={[tw``, { color: Colors.light.lightBlack }]}
            />
          </TouchableOpacity>
          <View style={tw`flex-1 relative`}>
            <TextInput
              style={tw`bg-gray-100 rounded-lg px-4 py-2 text-base text-gray-900 pr-10`}
              placeholder="Write your message"
              value={input}
              onChangeText={(text) => {
                setInput(text);
                setIsTyping(text.length > 0);
              }}
            />
            <TouchableOpacity
              style={{
                position: "absolute",
                right: 10,
                top: 12,
                opacity: input.length > 0 ? 1 : 0.5,
              }}
              disabled={input.length === 0}
              onPress={async () => {
                if (input.length > 0) {
                  await Clipboard.setStringAsync(input);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1000);
                }
              }}
            >
              <Feather
                name="copy"
                size={22}
                color={input.length > 0 ? Colors.light.primaryGray : "#ccc"}
              />
              {copied && (
                <View
                  style={{
                    position: "absolute",
                    top: -45,
                    right: -10,
                    backgroundColor: Colors.light.primaryGreen,
                    paddingHorizontal: 8,
                    paddingVertical: 12,
                    borderRadius: 8,
                    width: 60,
                  }}
                >
                  <Text style={{ color: "#fff", fontSize: 12 }}>Copied</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
          {/* Show send icon if keyboard is open, else show camera/mic */}
          {keyboardOpen || input.length > 0 ? (
            <TouchableOpacity
              style={tw`ml-2`}
              onPress={async () => {
                if (!input.trim() || !auth.currentUser || !user) return;
                const chatId = [auth.currentUser.uid, user.id].sort().join("_");
                await sendMessage(chatId, input.trim(), user.id);
                setInput("");
              }}
            >
              <MaterialIcons
                name="send"
                size={24}
                color="white"
                style={[
                  tw`p-2 text-white rounded-full`,
                  { backgroundColor: Colors.light.primaryGreen },
                ]}
              />
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity style={tw`ml-2`}>
                <Feather
                  name="camera"
                  size={24}
                  style={[tw``, { color: Colors.light.lightBlack }]}
                />
              </TouchableOpacity>
              <TouchableOpacity style={tw`ml-2`}>
                <MaterialCommunityIcons
                  name="microphone-outline"
                  size={24}
                  style={[tw``, { color: Colors.light.lightBlack }]}
                />
              </TouchableOpacity>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ChatScreen;
