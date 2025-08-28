import { Colors } from "@/constants/Colors";
import { useRoute } from "@react-navigation/native";
import { confirmPasswordReset, getAuth } from "firebase/auth";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import Icon from "react-native-vector-icons/Feather";
import tw from "tailwind-react-native-classnames";
import Logo from "../../../assets/images/logoline.svg";

const ChangePassword = () => {
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });
  const route = useRoute();
  const oobCode = (route.params && (route.params as any).oobCode) || "";
  const { router } = require("expo-router");

  const handleChangePassword = async (data: {
    newPassword: string;
    confirmPassword: string;
  }) => {
    if (data.newPassword !== data.confirmPassword) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Passwords do not match.",
      });
      return;
    }
    try {
      const auth = getAuth();
      await confirmPasswordReset(auth, oobCode, data.newPassword);
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Password changed successfully.",
      });
      router.push("/screen/(auth)/Login");
    } catch (error) {
      let errorMsg = "Unknown error";
      if (error && typeof error === "object" && "message" in error) {
        errorMsg = (error as any).message;
      } else if (typeof error === "string") {
        errorMsg = error;
      }
      Toast.show({
        type: "error",
        text1: "Error",
        text2: errorMsg,
      });
    }
  };

  return (
    <View style={tw`bg-white h-full relative`}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={true}
      >
        <View
          style={[
            tw`pt-16 h-3/5`,
            { borderBottomStartRadius: 180 },
            { backgroundColor: Colors.light.primaryGreen },
          ]}
        >
          <View style={tw`flex items-center justify-center w-full`}>
            <Logo width={240} height={100} />
          </View>
          <Text style={tw`text-2xl text-white mb-6 text-center mt-4`}>
            Change Password
          </Text>
        </View>

        <View
          style={tw`flex-1 w-full justify-center items-center absolute top-1/3`}
        >
          <View style={tw`w-10/12 bg-gray-100 p-6 rounded-lg`}>
            <Text
              style={[tw`text-base mb-1`, { color: Colors.light.primaryGreen }]}
            >
              New Password
            </Text>
            <View
              style={[
                tw`flex-row items-center border-b border-gray-300 mb-1`,
                { paddingBottom: 8 },
              ]}
            >
              <Controller
                control={control}
                name="newPassword"
                rules={{
                  required: "New password is required",
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters",
                  },
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[
                      tw`flex-1`,
                      { paddingVertical: 0 },
                      { color: Colors.light.lightBlack },
                    ]}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    placeholder="Enter new password"
                    placeholderTextColor={tw.color("text-gray-400")}
                    secureTextEntry={!showNewPassword}
                    autoCapitalize="none"
                  />
                )}
              />
              <TouchableOpacity
                onPress={() => setShowNewPassword(!showNewPassword)}
              >
                <Icon
                  name={showNewPassword ? "eye-off" : "eye"}
                  size={22}
                  color={tw.color("text-gray-400")}
                />
              </TouchableOpacity>
            </View>
            {errors.newPassword && (
              <Text style={tw`text-red-500 w-full text-right mb-2`}>
                {errors.newPassword.message}
              </Text>
            )}

            <Text
              style={[tw`text-base mb-1`, { color: Colors.light.primaryGreen }]}
            >
              Confirm Password
            </Text>
            <View
              style={[
                tw`flex-row items-center border-b border-gray-300 mb-1`,
                { paddingBottom: 8 },
              ]}
            >
              <Controller
                control={control}
                name="confirmPassword"
                rules={{
                  required: "Confirm password is required",
                  validate: (value) =>
                    value === watch("newPassword") || "Passwords do not match",
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[
                      tw`flex-1`,
                      { paddingVertical: 0 },
                      { color: Colors.light.lightBlack },
                    ]}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    placeholder="Confirm new password"
                    placeholderTextColor={tw.color("text-gray-400")}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                  />
                )}
              />
              <TouchableOpacity
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <Icon
                  name={showConfirmPassword ? "eye-off" : "eye"}
                  size={22}
                  color={tw.color("text-gray-400")}
                />
              </TouchableOpacity>
            </View>
            {errors.confirmPassword && (
              <Text style={tw`text-red-500 w-full text-right mb-2`}>
                {errors.confirmPassword.message}
              </Text>
            )}

            <TouchableOpacity
              style={[
                tw`mt-6 py-3 rounded-lg items-center`,
                { backgroundColor: Colors.light.primaryGreen },
              ]}
              onPress={handleSubmit(handleChangePassword)}
            >
              <Text style={tw`text-white text-base font-semibold`}>
                Change Password
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      <Toast />
    </View>
  );
};

export default ChangePassword;
