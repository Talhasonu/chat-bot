import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { collection, getDocs, getFirestore } from "firebase/firestore";

// Analytics ko import mat karo directly

const firebaseConfig = {
  apiKey: "AIzaSyDCF79H-v7x2mAWW7P-UoNZX6GXUV4mSf8",
  authDomain: "chatbot-1c549.firebaseapp.com",
  projectId: "chatbot-1c549",
  storageBucket: "chatbot-1c549.firebasestorage.app",
  // storageBucket: "chatbot-1c549.appspot.com",
  messagingSenderId: "519429592473",
  appId: "1:519429592473:web:51b454f089dc37e773ef08",
  measurementId: "G-NKSMXJPR8W"
};

const app = initializeApp(firebaseConfig);

// Analytics only on client-side
let analytics: any = null;
if (typeof window !== "undefined") {
  import("firebase/analytics").then(({ getAnalytics, isSupported }) => {
    isSupported().then((yes) => {
      if (yes) {
        analytics = getAnalytics(app);
      }
    });
  });
}

export const auth = getAuth(app);
export const db = getFirestore(app);
export { analytics };

// Fetch all users from Firestore 'users' collection
export async function getAllUsers() {
  const usersCol = collection(db, "users");
  const userSnapshot = await getDocs(usersCol);
  return userSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}
