import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "../constants/firebase";

// Send a message and increment unread count for receiver
export const sendMessage = async (chatId: string, text: string, receiverId?: string) => {
  if (!auth.currentUser) return;
  await addDoc(collection(db, "chats", chatId, "messages"), {
    text,
    senderId: auth.currentUser.uid,
    createdAt: serverTimestamp(),
    read: false,
  });
  if (receiverId) {
    await incrementUnreadCount(chatId, receiverId);
  }
};

// Increment unread count for receiver
export const incrementUnreadCount = async (chatId: string, userId: string) => {
  const chatDocRef = doc(db, "chats", chatId, "unread", userId);
  const chatDocSnap = await getDoc(chatDocRef);
  if (chatDocSnap.exists()) {
    const current = chatDocSnap.data().count || 0;
    await updateDoc(chatDocRef, { count: current + 1 });
  } else {
    // If doc doesn't exist, create it with setDoc
    const { setDoc } = await import("firebase/firestore");
    await setDoc(chatDocRef, { count: 1 });
  }
};

// Reset unread count when user opens chat
export const resetUnreadCount = async (chatId: string, userId: string) => {
  const chatDocRef = doc(db, "chats", chatId, "unread", userId);
  const chatDocSnap = await getDoc(chatDocRef);
  if (chatDocSnap.exists()) {
    await updateDoc(chatDocRef, { count: 0 });
  } else {
    const { setDoc } = await import("firebase/firestore");
    await setDoc(chatDocRef, { count: 0 });
  }
};

// Listen for messages in real-time (limit listener frequency to avoid backend overload)
let lastSnapshotTime = 0;
export const listenMessages = (chatId: string, callback: any) => {
  const q = query(
    collection(db, "chats", chatId, "messages"),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snapshot) => {
    const now = Date.now();
    // Only process snapshot if at least 1000ms since last
    if (now - lastSnapshotTime > 1000) {
      lastSnapshotTime = now;
      const msgs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      callback(msgs.reverse());
    }
  });
};
