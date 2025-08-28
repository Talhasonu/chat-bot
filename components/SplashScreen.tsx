import React, { useEffect } from "react";
import tw from "tailwind-react-native-classnames";
import Logo from "../assets/images/logo.svg";
import { View } from "react-native";

type Props = {
  onFinish: () => void;
};

const SplashScreen: React.FC<Props> = ({ onFinish }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onFinish();
    }, 2000);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <View style={tw`flex-1 justify-center items-center bg-white`}>
      <Logo width={154} height={123} /> 
    </View>
  );
};

export default SplashScreen;
