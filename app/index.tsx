import { onAuthStateChanged } from "firebase/auth";
import React from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { auth } from "../constants/firebase";
import store from "../store";
import { clearUser, setUser } from "../store/authSlice";
import Login from "./screen/(auth)/Login";
import HomePage from "./screen/home/HomePage";

import AuthSplashScreen from "../components/AuthSplashScreen";
import SplashScreen from "../components/SplashScreen";

function IndexContent() {
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.auth.user);
  const [showSplash, setShowSplash] = React.useState(true);
  const [showAuthSplash, setShowAuthSplash] = React.useState(false);

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        dispatch(
          setUser({
            uid: currentUser.uid,
            email: currentUser.email,
            displayName: currentUser.displayName,
            photoURL: currentUser.photoURL,
            emailVerified: currentUser.emailVerified,
          })
        );
      } else {
        dispatch(clearUser());
      }
    });
    return () => unsubscribe();
  }, [dispatch]);

  if (showSplash) {
    return (
      <SplashScreen
        onFinish={() => {
          setShowSplash(false);
          setShowAuthSplash(true);
        }}
      />
    );
  }

  if (showAuthSplash) {
    return <AuthSplashScreen />;
  }

  return user ? <HomePage /> : <Login />;
}

export default function Index() {
  return (
    <Provider store={store}>
      <IndexContent />
    </Provider>
  );
}
