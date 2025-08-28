import { Colors } from "@/constants/Colors";
import { getAllUsers } from "@/constants/userService";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { getAuth } from "firebase/auth";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSelector } from "react-redux";
import tw from "tailwind-react-native-classnames";

const users = [
  { name: "My status", img: require("../../../assets/images/icon.png") },
  { name: "Adil", img: require("../../../assets/images/react-logo.png") },
  {
    name: "Marina",
    img: require("../../../assets/images/partial-react-logo.png"),
  },
  { name: "Dean", img: require("../../../assets/images/adaptive-icon.png") },
  { name: "Max", img: require("../../../assets/images/favicon.png") },
];

const chats = [
  {
    name: "Alex Linderson",
    msg: "How are you today?",
    img: require("../../../assets/images/react-logo.png"),
    time: "2 min ago",
    unread: 3,
  },
  {
    name: "Team Align",
    msg: "Don't miss to attend the meeting.",
    img: require("../../../assets/images/partial-react-logo.png"),
    time: "2 min ago",
    unread: 4,
  },
  {
    name: "John Ahraham",
    msg: "Hey! Can you join the meeting?",
    img: require("../../../assets/images/adaptive-icon.png"),
    time: "2 min ago",
    unread: 2,
  },
  {
    name: "Sabila Sayma",
    msg: "How are you today?",
    img: require("../../../assets/images/favicon.png"),
    time: "2 min ago",
    unread: 1,
  },
  {
    name: "John Borino",
    msg: "Have a good day 🌸",
    img: require("../../../assets/images/icon.png"),
    time: "2 min ago",
    unread: 0,
  },
];

const HomePage: React.FC = () => {
  const router = useRouter();
  const [searchVisible, setSearchVisible] = useState(false);
  const { control, watch } = useForm<{ search: string }>({
    defaultValues: { search: "" },
  });
  const searchQuery = watch("search");
  const [usersList, setUsersList] = useState<Array<any>>([]);
  const [loadingUsers, setLoadingUsers] = useState<boolean>(true);
  // Get logged-in user from Redux
  const loggedInUser = useSelector((state: any) => state.auth.user);
  const [lastMessages, setLastMessages] = useState<{
    [userId: string]: string;
  }>({});
  // Add unread count state
  const [unreadCounts, setUnreadCounts] = useState<{
    [userId: string]: number;
  }>({});
  // Add lastMessageTime state
  const [lastMessageTimes, setLastMessageTimes] = useState<{
    [userId: string]: string;
  }>({});

  useEffect(() => {
    const fetchUsers = async () => {
      setLoadingUsers(true);
      try {
        const users = await getAllUsers();
        setUsersList(users);
      } catch (e) {
        setUsersList([]);
      }
      setLoadingUsers(false);
    };
    fetchUsers();
  }, []);

  // Fetch last message for each user
  useEffect(() => {
    const fetchLastMessages = async () => {
      if (!loggedInUser) return;
      const db = getFirestore();
      const results: { [userId: string]: string } = {};
      await Promise.all(
        usersList.map(async (user) => {
          if (!user.id || user.id === loggedInUser.uid) return;
          const chatId = [loggedInUser.uid, user.id].sort().join("_");
          const q = query(
            collection(db, "chats", chatId, "messages"),
            orderBy("createdAt", "desc"),
            limit(1)
          );
          const snap = await getDocs(q);
          if (!snap.empty) {
            const msg = snap.docs[0].data();
            results[user.id] = msg.text || "";
          }
        })
      );
      setLastMessages(results);
    };
    fetchLastMessages();
  }, [usersList, loggedInUser]);

  // Helper for time ago
  function getTimeAgo(date: Date) {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    if (diffMs < 60000) return "now";
    if (diffMs < 3600000) return `${Math.floor(diffMs / 60000)} min ago`;
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  // Debounce listeners to avoid excessive Firestore requests

  function debounce(fn: (...args: any[]) => void, delay: number) {
    let timer: NodeJS.Timeout;
    return (...args: any[]) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  }

  // Real-time last message and time (debounced)
  useEffect(() => {
    if (!loggedInUser) return;
    const db = getFirestore();
    const unsubscribes: (() => void)[] = [];
    usersList.forEach((user) => {
      if (!user.id || user.id === loggedInUser.uid) return;
      const chatId = [loggedInUser.uid, user.id].sort().join("_");
      const q = query(
        collection(db, "chats", chatId, "messages"),
        orderBy("createdAt", "desc"),
        limit(1)
      );
      // Debounce Firestore listener
      const debouncedOnSnapshot = debounce((snap: any) => {
        if (!snap.empty) {
          const msg = snap.docs[0].data();
          setLastMessages((prev) => ({ ...prev, [user.id]: msg.text || "" }));
          if (msg.createdAt && msg.createdAt.toDate) {
            setLastMessageTimes((prev) => ({
              ...prev,
              [user.id]: getTimeAgo(msg.createdAt.toDate()),
            }));
          }
        }
      }, 500); // 500ms debounce
      const unsubscribe = onSnapshot(q, debouncedOnSnapshot);
      unsubscribes.push(unsubscribe);
    });
    return () => {
      unsubscribes.forEach((unsub) => unsub());
    };
  }, [usersList, loggedInUser]);

  // Real-time unread count for chats user hasn't opened (debounced)
  useEffect(() => {
    if (!loggedInUser) return;
    const db = getFirestore();
    const unsubscribes: (() => void)[] = [];
    usersList.forEach((user) => {
      if (!user.id || user.id === loggedInUser.uid) return;
      const chatId = [loggedInUser.uid, user.id].sort().join("_");
      const unreadRef = doc(db, "chats", chatId, "unread", loggedInUser.uid);
      const debouncedUnread = debounce((snap: any) => {
        setUnreadCounts((prev) => ({
          ...prev,
          [user.id]: snap.exists() ? snap.data().count || 0 : 0,
        }));
      }, 500); // 500ms debounce
      const unsubscribe = onSnapshot(unreadRef, debouncedUnread);
      unsubscribes.push(unsubscribe);
    });
    return () => {
      unsubscribes.forEach((unsub) => unsub());
    };
  }, [usersList, loggedInUser]);

  const filteredUsers = usersList.filter((u) =>
    u.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Firebase user profile state
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [name, setName] = useState<string>("");

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const auth = getAuth();
        const user = auth.currentUser;
        if (!user) return;
        const db = getFirestore();
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setProfileImage(data.profileImage || null);
          setName(data.name || "U");
        } else {
          setProfileImage(null);
          setName(user.displayName || "U");
        }
      } catch (e) {
        setProfileImage(null);
        setName("U");
      }
    };
    fetchUserProfile();
  }, []);

  return (
    <View
      style={[
        tw`flex-1  pt-10`,
        { backgroundColor: Colors.light.primaryBlack },
      ]}
    >
      {/* Top Bar */}
      <View style={tw`flex-row items-center justify-between px-5 mb-2`}>
        <TouchableOpacity
          style={tw``}
          onPress={() => setSearchVisible((v) => !v)}
        >
          <Ionicons
            name="search-outline"
            size={24}
            color="white"
            style={[
              tw`border  p-2 rounded-full`,
              { borderColor: Colors.light.borderColor },
            ]}
          />
        </TouchableOpacity>
        <Text style={tw`text-white text-xl font-medium`}>Home</Text>
        {profileImage ? (
          <Image
            source={{ uri: profileImage }}
            style={tw`w-10 h-10 rounded-full`}
          />
        ) : (
          <View
            style={[
              tw`w-10 h-10 rounded-full border-2 border-white bg-gray-700 items-center justify-center`,
            ]}
          >
            <Text style={tw`text-white text-xl font-bold`}>
              {name && name !== "U"
                ? name.charAt(0).toUpperCase()
                : (() => {
                    const user = getAuth().currentUser;
                    return user?.email?.charAt(0).toUpperCase() || "U";
                  })()}
            </Text>
          </View>
        )}
      </View>

      {/* Inline Search Input */}
      {searchVisible && (
        <View style={tw`px-5 mt-2`}>
          <Controller
            control={control}
            name="search"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={tw`bg-gray-800 text-white rounded-lg px-4 py-3 mb-2`}
                placeholder="Search user..."
                placeholderTextColor="#888"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                autoFocus
              />
            )}
          />
        </View>
      )}

      {/* Status List: My Status + Other Users */}
      <View style={tw`px-2 pt-10 pb-5 mx-3 mb-2`}>
        {loadingUsers ? (
          <Text style={tw`text-white text-center`}>Loading users...</Text>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {/* My Status (current user) */}
            {loggedInUser && (
              <TouchableOpacity
                key={loggedInUser.uid}
                style={tw`items-center mx-2`}
                onPress={() =>
                  router.push({
                    pathname: "/screen/home/StatusViewer",
                    params: { user: JSON.stringify(loggedInUser) },
                  })
                }
              >
                <View
                  style={tw`w-14 h-14 rounded-full border-2 border-blue-400 overflow-hidden mb-1 bg-gray-900 items-center justify-center`}
                >
                  {profileImage ? (
                    <Image
                      source={{ uri: profileImage }}
                      style={tw`w-full h-full`}
                    />
                  ) : (
                    <Text style={tw`text-white text-2xl font-bold`}>
                      {name?.charAt(0).toUpperCase() || "U"}
                    </Text>
                  )}
                  <View
                    style={tw`absolute bottom-0 right-0 bg-blue-500 w-4 h-4 rounded-full border-2 border-white`}
                  />
                </View>
                <Text style={tw`text-white text-sm`}>My Status</Text>
              </TouchableOpacity>
            )}
            {/* Other users */}
            {filteredUsers
              .filter((user) => !(loggedInUser && user.id === loggedInUser.uid))
              .map((user) => (
                <TouchableOpacity
                  key={user.id}
                  style={tw`items-center mx-2`}
                  onPress={() =>
                    router.push({
                      pathname: "/screen/home/StatusViewer",
                      params: { user: JSON.stringify(user) },
                    })
                  }
                >
                  <View
                    style={tw`w-14 h-14 rounded-full border-2 border-green-400 overflow-hidden mb-1 bg-gray-900 items-center justify-center`}
                  >
                    {user.profileImage ? (
                      <Image
                        source={{ uri: user.profileImage }}
                        style={tw`w-full h-full`}
                      />
                    ) : (
                      <Text style={tw`text-white text-2xl font-bold`}>
                        {user.name?.charAt(0).toUpperCase() || "U"}
                      </Text>
                    )}
                    <View
                      style={tw`absolute bottom-0 right-0 bg-green-500 w-4 h-4 rounded-full border-2 border-white`}
                    />
                  </View>
                  <Text style={tw`text-white text-sm`}>
                    {user.name || "Unknown"}
                  </Text>
                </TouchableOpacity>
              ))}
          </ScrollView>
        )}
      </View>

      {/* Chat List from Firestore Users */}
      <ScrollView style={tw`flex-1 bg-white rounded-t-3xl`}>
        {filteredUsers.length === 0 ? (
          <View style={tw`items-center justify-center py-10`}>
            <Text style={tw`text-gray-500 text-lg`}>No user found</Text>
          </View>
        ) : (
          filteredUsers.map((user, idx) => (
            <TouchableOpacity
              key={user.id}
              style={tw`flex-row items-center px-5 py-3 pt-7`}
              onPress={() =>
                router.push({
                  pathname: "/screen/home/ChatScreen",
                  params: { user: JSON.stringify(user) },
                })
              }
            >
              <View style={tw`relative mr-3`}>
                {user.profileImage ? (
                  <Image
                    source={{ uri: user.profileImage }}
                    style={tw`w-12 h-12 rounded-full`}
                  />
                ) : (
                  <View
                    style={tw`w-12 h-12 rounded-full bg-gray-700 items-center justify-center`}
                  >
                    <Text style={tw`text-white text-xl font-bold`}>
                      {user.name?.charAt(0).toUpperCase() || "U"}
                    </Text>
                  </View>
                )}
                <View
                  style={tw`absolute bottom-0 right-0 bg-green-500 w-3 h-3 rounded-full border-2 border-black`}
                />
              </View>
              <View style={tw`flex-1`}>
                <Text
                  style={[
                    tw`font-medium text-lg`,
                    { color: Colors.light.primaryBlack },
                  ]}
                >
                  {loggedInUser && user.id === loggedInUser.uid
                    ? `${user.name} (You)`
                    : user.name || "Unknown"}
                </Text>
                <Text
                  style={[tw`text-xs`, { color: Colors.light.primaryGray }]}
                >
                  {lastMessages[user.id]
                    ? lastMessages[user.id]
                    : "Tap to chat"}
                </Text>
              </View>
              {/* Time and unread count */}
              <View style={tw`items-end ml-3`}>
                <Text style={tw`text-xs text-gray-400`}>
                  {lastMessageTimes[user.id] || ""}
                </Text>
                {unreadCounts[user.id] > 0 && (
                  <View
                    style={tw`bg-red-500 rounded-full w-6 h-6 justify-center items-center mt-2`}
                  >
                    <Text style={tw`text-white text-sm font-bold`}>
                      {unreadCounts[user.id]}
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
};

export default HomePage;
