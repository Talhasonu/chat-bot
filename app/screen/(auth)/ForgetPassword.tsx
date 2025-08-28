import { Colors } from "@/constants/Colors";
import { router } from "expo-router";
import React from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import tw from "tailwind-react-native-classnames";
import Logo from "../../../assets/images/logoline.svg";
import Toast from "react-native-toast-message";

interface FormData {
  email: string;
}

const ForgetPassword: React.FC = () => {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>();
  const [loading, setLoading] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null); // message state will not be used for UI
  const [error, setError] = React.useState<string | null>(null);
  const { sendPasswordResetEmail } = require("firebase/auth");
  const { auth } = require("@/constants/firebase");

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setMessage(null);
    setError(null);
    try {
      await sendPasswordResetEmail(auth, data.email);
      // Show toast notification using react-native-toast-message
      try {
        Toast.show({
          type: "success",
          text1: "Password reset email sent!",
          text2: "Please check your inbox.",
        });
      } catch {}
    } catch (err: any) {
      setError(err.message || "Failed to send reset email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={tw`bg-white h-full relative `}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={true}
      >
        <View
          style={[
            tw`pt-16 h-3/5 `,
            { borderBottomStartRadius: 180 },
            { backgroundColor: Colors.light.primaryGreen },
          ]}
        >
          <View style={tw`flex items-center justify-center w-full`}>
            <Logo width={240} height={100} />
          </View>
          <Text style={tw`text-2xl text-white mb-6 text-center mt-8`}>
            Forget Password
          </Text>
        </View>

        <View
          style={tw`flex-1 w-full justify-center items-center absolute top-1/3 mt-10`}
        >
          <View style={tw`w-10/12 bg-gray-100 p-6 rounded-lg`}>
            <Text
              style={[tw`text-base mb-1`, { color: Colors.light.primaryGreen }]}
            >
              Email
            </Text>
            <Controller
              control={control}
              name="email"
              rules={{
                required: "Email is required",
                pattern: {
                  value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
                  message: "Invalid email address",
                },
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={[
                    tw`border-b border-gray-300 py-2 mb-1`,
                    { color: Colors.light.lightBlack },
                  ]}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  placeholderTextColor={tw.color("text-gray-400")}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              )}
            />
            {errors.email && (
              <Text style={tw`text-red-500 w-full text-right mb-2`}>
                {errors.email.message}
              </Text>
            )}

            <TouchableOpacity
              style={[
                tw`mt-6  py-3 rounded-lg items-center`,
                { backgroundColor: Colors.light.primaryGreen },
              ]}
              onPress={handleSubmit(onSubmit)}
              disabled={loading}
            >
              <Text style={tw`text-white text-base font-semibold`}>
                {loading ? "Sending..." : "Reset Password"}
              </Text>
            </TouchableOpacity>
            {/* Message removed, toast will be shown instead */}
            {error && (
              <Text style={tw`text-red-500 w-full text-center mt-2`}>
                {error}
              </Text>
            )}
          </View>
          <View style={tw`flex-row justify-center mt-4`}>
            <Text style={tw`text-gray-600`}>Remembered your password? </Text>
            <TouchableOpacity
              onPress={() => router.push("/screen/(auth)/Login")}
            >
              <Text
                style={[
                  tw` font-semibold`,
                  { color: Colors.light.primaryGreen },
                ]}
              >
                Log in
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default ForgetPassword;
