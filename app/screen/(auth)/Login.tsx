import { Colors } from "@/constants/Colors";
import { router } from "expo-router";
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
import { useDispatch, useSelector } from "react-redux";
import tw from "tailwind-react-native-classnames";
import Logo from "../../../assets/images/logoline.svg";
import { login } from "../../../store/authSlice";

interface FormData {
  email: string;
  password: string;
}

const Login: React.FC = () => {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>();
  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [firebaseError, setFirebaseError] = useState<string | null>(null);
  // Get user from Redux
  const user = useSelector((state: any) => state.auth.user);

  const onSubmit = async (data: FormData) => {
    setFirebaseError(null);
    const resultAction = await dispatch<any>(
      login({ email: data.email, password: data.password })
    );
    if (login.rejected.match(resultAction)) {
      const errorMsg = resultAction.payload as string;
      setFirebaseError(errorMsg);
      console.log("Login error:", errorMsg);
      Toast.show({
        type: "error",
        text1: "Login Error",
        text2: errorMsg,
      });
    } else {
      Toast.show({
        type: "success",
        text1: "Login Successful",
        text2: "Welcome back!",
      });

      router.replace("/(tabs)"); // Change this to your main screen route if needed
    }
  };

  return (
    <>
      <View style={tw`bg-white h-full relative`}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={true}
        >
          <View
            style={[
              tw`pt-16 h-3/5  `,
              { borderBottomStartRadius: 180 },
              { backgroundColor: Colors.light.primaryGreen },
            ]}
          >
            <View style={tw`flex items-center justify-center w-full `}>
              <Logo width={240} height={100} />
            </View>
            <Text style={tw`text-2xl text-white mb-2 text-center mt-4`}>
              Welcome Back
            </Text>
            {/* {user && (
              <Text style={tw`text-lg text-white text-center`}>
                {user.displayName || user.email}
              </Text>
            )} */}
          </View>

          <View
            style={tw`flex-1 w-full justify-center items-center  absolute top-1/3 `}
          >
            <View style={tw`w-10/12 bg-gray-100 p-6 rounded-lg `}>
              <Text
                style={[
                  tw`text-base mb-1`,
                  { color: Colors.light.primaryGreen },
                ]}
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
                      tw`border-b border-gray-300 py-2 mb-1 `,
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

              <Text
                style={[
                  tw`text-base mb-1`,
                  { color: Colors.light.primaryGreen },
                ]}
              >
                Password
              </Text>
              <Controller
                control={control}
                name="password"
                rules={{ required: "Password is required" }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <View
                    style={[
                      tw`flex-row items-center border-b border-gray-300 mb-1`,
                      { paddingBottom: 8 },
                    ]}
                  >
                    <TextInput
                      style={[
                        tw`flex-1 `,
                        { paddingVertical: 0 },
                        { color: Colors.light.lightBlack },
                      ]}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      placeholderTextColor={tw.color("text-gray-400")}
                      secureTextEntry={!showPassword}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                    >
                      <Icon
                        name={showPassword ? "eye-off" : "eye"}
                        size={22}
                        color={tw.color("text-gray-400")}
                      />
                    </TouchableOpacity>
                  </View>
                )}
              />
              {errors.password && (
                <Text style={tw`text-red-500 w-full text-right mb-1`}>
                  {errors.password.message}
                </Text>
              )}
              <TouchableOpacity
                style={tw`mt-6 `}
                onPress={() => router.push("/screen/(auth)/ForgetPassword")}
              >
                <Text
                  style={[
                    tw`text-white text-right w-full   text-base  font-semibold`,
                    { color: Colors.light.primaryGreen },
                  ]}
                >
                  Forget Password?
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  tw`mt-6  py-3 rounded-lg items-center`,
                  { backgroundColor: Colors.light.primaryGreen },
                ]}
                onPress={handleSubmit(onSubmit)}
              >
                <Text style={tw`text-white text-base font-semibold`}>
                  Log in
                </Text>
              </TouchableOpacity>
            </View>
            <View style={tw`flex-row justify-center mt-4`}>
              <Text style={tw`text-gray-600`}>Don't have an account? </Text>
              <TouchableOpacity
                onPress={() => router.push("/screen/(auth)/Signup")}
              >
                <Text
                  style={[
                    tw` font-semibold`,
                    { color: Colors.light.primaryGreen },
                  ]}
                >
                  Sign up
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </>
  );
};

export default Login;
