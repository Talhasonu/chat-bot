import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import tw from "tailwind-react-native-classnames";
import Facebook from "../assets/images/facebook.svg";
import Google from "../assets/images/google.svg";
import Ios from "../assets/images/ios.svg";
import Logo from "../assets/images/logoline.svg";
import { Colors } from "@/constants/Colors";
import { router } from "expo-router";
const AuthSplashScreen = () => {
  return (
    <View style={tw`flex-1`}>
      <LinearGradient
        colors={["#000000", "#2d1743", "#000000"]}
        locations={[0, 0.2, 0.8]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 1.5, y: 1 }}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          opacity: 0.9,
        }}
      />
      <View style={tw`flex-1 justify-center items-center px-6`}>
        {/* Logo */}
        <View style={tw`mb-6`}>
          <Logo width={77} height={20} />
        </View>
        {/* Title */}
        <Text
          style={[
            tw`text-white font-normal  mb-2`,
            { fontSize: 68 },
          ]}
        >
          Connect friends
          <Text
            style={[
              tw`text-white font-semibold  mb-2`,
              { fontSize: 68 },
            ]}
          >
            {" "}
            easily & quickly
          </Text>
        </Text>
        {/* Subtitle */}
        <Text style={[tw` text-base mb-8`, { color: Colors.light.grayText }]}>
          Our chat app is the perfect way to stay connected with friends and
          family.
        </Text>
        {/* Social Buttons */}
        <View style={tw`flex-row justify-center mb-4`}>
          <TouchableOpacity style={tw`mx-2`}>
            <Facebook width={48} height={48} />
          </TouchableOpacity>
          <TouchableOpacity style={tw`mx-2`}>
            <Google width={48} height={48} />
          </TouchableOpacity>
          <TouchableOpacity style={tw`mx-2`}>
            <Ios width={48} height={48} />
          </TouchableOpacity>
        </View>
        {/* OR Divider */}
        <View style={tw`flex-row items-center w-full mb-4`}>
          <View style={tw`flex-1 h-px bg-gray-700`} />
          <Text style={tw`mx-2 text-gray-400`}>OR</Text>
          <View style={tw`flex-1 h-px bg-gray-700`} />
        </View>
        {/* Email Signup Button */}
        <TouchableOpacity onPress={() => router.push("/screen/Signup")} style={tw`bg-white rounded-xl w-full mt-3 py-3`}>
          <Text style={[tw` text-base text-center font-medium`, { color: Colors.light.lightBlack }]}>
            Sign up with mail
          </Text>
        </TouchableOpacity>
        {/* Login Link */}
        <View style={tw`flex-row mt-10`}>
          <Text style={[tw`font-normal text-sm text-white`]}>
            Already have an account?{" "}
          </Text>
          <TouchableOpacity onPress={() => router.push("/screen/Login")}>
          <Text style={tw`text-white text-sm font-medium`}>Log in</Text>

          </TouchableOpacity>
      </View>

    </View>
    </View>
  );
};

export default AuthSplashScreen;
