import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  Alert,
  StyleSheet,
  ImageBackground
} from "react-native";

import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../../api/api";

export default function Index() {

  const router = useRouter();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const login = async () => {

    if (!email || !password) {
      Alert.alert("Error", "Enter email and password");
      return;
    }

    try {

      const res = await API.post("/auth/login", {
        email,
        password
      });

      const { token, user } = res.data;

      // ✅ Store token
      await AsyncStorage.setItem("token", token);

      // ✅ Store full user info INCLUDING password
      await AsyncStorage.setItem(
        "user",
        JSON.stringify({
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          employeeId: user.employeeId,
          password: password   // 🔥 ADDED THIS
        })
      );

      console.log("User stored:", user);

      // ✅ Navigate based on role
      if (user.role === "Admin") {
        router.replace("/admin/dashboard");
      } else if (user.role === "Manager") {
        router.replace("/manager/dashboard");
      } else {
        router.replace("/staff/dashboard");
      }

    } catch (error: any) {

      Alert.alert(
        "Login Failed",
        error?.response?.data?.error || "Invalid email or password"
      );

    }

  };

  return (

    <ImageBackground
      source={require("../../assets/images/ff.jpeg")}
      style={styles.background}
    >

      <View style={styles.container}>

        <View style={styles.header}>
          <Text style={styles.company}>Bitfix Technology</Text>
          <Text style={styles.heading}>Login</Text>
        </View>

        <TextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          style={styles.input}
        />

        <TextInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={styles.input}
        />

        <Button
          title="Login"
          onPress={login}
          color="#FF00FF"
        />

      </View>

    </ImageBackground>

  );

}

const styles = StyleSheet.create({

  background: {
    flex: 1,
    justifyContent: "center"
  },

  container: {
    padding: 20
  },

  header: {
    alignItems: "center",
    marginBottom: 30
  },

  company: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 5
  },

  heading: {
    fontSize: 20,
    color: "#ffffff"
  },

  input: {
    borderWidth: 1,
    marginBottom: 15,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#fff"
  }

});