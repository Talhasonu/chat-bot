import { Colors } from "@/constants/Colors";
import { signupUser } from "@/constants/userService";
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
import { useDispatch } from "react-redux";
import tw from "tailwind-react-native-classnames";
import Logo from "../../../assets/images/logoline.svg";
interface FormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const Signup: React.FC = () => {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>();
  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [firebaseError, setFirebaseError] = useState<string | null>(null);

  const onSubmit = async (data: FormData) => {
    setFirebaseError(null);
    if (data.password !== data.confirmPassword) {
      setFirebaseError("Passwords do not match");
      Toast.show({
        type: "error",
        text1: "Signup Error",
        text2: "Passwords do not match",
      });
      return;
    }
    try {
      await signupUser(data.email, data.password, data.name);
      Toast.show({
        type: "success",
        text1: "Signup Successful",
        text2: "Account created successfully!",
      });
      router.replace("/screen/Login");
    } catch (error: any) {
      setFirebaseError(error.message);
      Toast.show({
        type: "error",
        text1: "Signup Error",
        text2: error.message,
      });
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

            <Text style={tw`text-2xl text-white mb-6 text-center mt-4`}>
              Create Your Free Account
            </Text>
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
                Name
              </Text>
              <Controller
                control={control}
                name="name"
                rules={{ required: "Name is required" }}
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
                  />
                )}
              />
              {errors.name && (
                <Text style={tw`text-red-500 w-full text-right mb-2`}>
                  {errors.name.message}
                </Text>
              )}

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
                      {},
                    ]}
                  >
                    <TextInput
                      style={[
                        tw`flex-1 text-green-700`,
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

              <Text
                style={[
                  tw`text-base mb-1`,
                  { color: Colors.light.primaryGreen },
                ]}
              >
                Confirm Password
              </Text>
              <Controller
                control={control}
                name="confirmPassword"
                rules={{
                  required: "Confirm Password is required",
                  validate: (value) =>
                    value === control._formValues.password ||
                    "Passwords do not match",
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <View
                    style={[
                      tw`flex-row items-center border-b border-gray-300 mb-1`,
                      { paddingBottom: 8 },
                    ]}
                  >
                    <TextInput
                      style={[
                        tw`flex-1 text-green-700`,
                        { paddingVertical: 0 },
                        { color: Colors.light.lightBlack },
                      ]}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      placeholderTextColor={tw.color("text-gray-400")}
                      secureTextEntry={!showConfirmPassword}
                    />
                    <TouchableOpacity
                      onPress={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                    >
                      <Icon
                        name={showConfirmPassword ? "eye-off" : "eye"}
                        size={22}
                        color={tw.color("text-gray-400")}
                      />
                    </TouchableOpacity>
                  </View>
                )}
              />
              {errors.confirmPassword && (
                <Text style={tw`text-red-500 w-full text-right mb-2`}>
                  {errors.confirmPassword.message}
                </Text>
              )}

              {firebaseError && (
                <Text style={tw`text-red-500 w-full text-center mb-2`}>
                  {firebaseError}
                </Text>
              )}
              <TouchableOpacity
                style={[
                  tw`mt-6 py-3 rounded-lg items-center`,
                  { backgroundColor: Colors.light.primaryGreen },
                ]}
                onPress={handleSubmit(onSubmit)}
              >
                <Text style={tw`text-white text-base font-semibold`}>
                  Create an account
                </Text>
              </TouchableOpacity>
            </View>
            <View style={tw`flex-row justify-center mt-4`}>
              <Text style={tw`text-gray-600`}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.push("/screen/Login")}>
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
    </>
  );
};

export default Signup;
