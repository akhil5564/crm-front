import React, { useState, useEffect } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ScrollView,
  ImageBackground,
  ActivityIndicator,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../../api/api";

export default function Profile() {

  const [employeeId, setEmployeeId] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  // ✅ Load user from AsyncStorage
  useEffect(() => {

    const loadUser = async () => {

      try {

        const userData = await AsyncStorage.getItem("user");

        console.log("Stored user:", userData);

        if (userData) {

          const user = JSON.parse(userData);

          setEmployeeId(user.employeeId || "");
          setRole(user.role || "");
          setEmail(user.email || "");

        } else {

          Alert.alert("Error", "User not found. Please login again");

        }

      } catch (error: any) {

        console.log("Load error:", error);
        Alert.alert("Error", "Failed to load profile");

      }

    };

    loadUser();

  }, []);


  // ✅ Update Profile
  const updateProfile = async () => {

  try {

    setLoading(true);

    const userData = await AsyncStorage.getItem("user");

    if (!userData) {
      Alert.alert("Error", "User not found");
      return;
    }

    const user = JSON.parse(userData);

    const response = await API.put("/users/update-profile", {
      employeeId: user.employeeId,
      email: email,
      password: password
    });

    console.log(response.data);

    // update AsyncStorage
    const updatedUser = {
      ...user,
      email: email
    };

    await AsyncStorage.setItem(
      "user",
      JSON.stringify(updatedUser)
    );

    Alert.alert("Success", "Profile updated");

    setPassword("");

  } catch (error) {

    console.log(error);

    Alert.alert("Error", "Update failed");

  } finally {

    setLoading(false);

  }

};


  return (

    <ImageBackground
      source={require("../../assets/images/login.jpeg")}
      style={styles.background}
      resizeMode="cover"
    >

      <ScrollView contentContainerStyle={styles.container}>

        <Text style={styles.title}>
          My Profile
        </Text>


        {/* Employee ID */}
        <Text style={styles.label}>
          Employee ID
        </Text>

        <TextInput
          style={styles.input}
          value={employeeId}
          editable={false}
        />


        {/* Role */}
        <Text style={styles.label}>
          Role
        </Text>

        <TextInput
          style={styles.input}
          value={role}
          editable={false}
        />


        {/* Email */}
        <Text style={styles.label}>
          Email
        </Text>

        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Enter email"
          keyboardType="email-address"
          autoCapitalize="none"
        />


        {/* Password */}
        <Text style={styles.label}>
          New Password
        </Text>

        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Enter new password"
          secureTextEntry
        />


        {/* Button */}
        <TouchableOpacity
          style={styles.saveBtn}
          onPress={updateProfile}
          disabled={loading}
        >

          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>
              Update Profile
            </Text>
          )}

        </TouchableOpacity>

      </ScrollView>

    </ImageBackground>

  );

}


const styles = StyleSheet.create({

  background: {
    flex: 1,
  },

  container: {
    padding: 25,
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#000",
  },

  label: {
    fontSize: 16,
    marginBottom: 6,
    color: "#000",
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    marginBottom: 15,
    borderRadius: 8,
    backgroundColor: "#fff",
  },

  saveBtn: {
    backgroundColor: "#2563eb",
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
    alignItems: "center",
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },

});
