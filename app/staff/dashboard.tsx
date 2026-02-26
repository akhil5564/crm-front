import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
  Dimensions,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../../api/api";

const { width, height } = Dimensions.get("window");

export default function StaffDashboard() {
  const router = useRouter();

  const [profileModal, setProfileModal] = useState(false);

  const [name, setName] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");

  const [editEmail, setEditEmail] = useState(false);
  const [editPassword, setEditPassword] = useState(false);

  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    const loadUser = async () => {
      const userData = await AsyncStorage.getItem("user");
      if (userData) {
        const user = JSON.parse(userData);
        setName(user.name);
        setEmployeeId(user.employeeId);
        setRole(user.role);
        setEmail(user.email);
      }
    };
    loadUser();
  }, []);

  // ✅ FIXED API PATH HERE
  const updateUser = async (updatedFields: any) => {
    try {
      const userData = await AsyncStorage.getItem("user");

      if (!userData) {
        Alert.alert("User not found");
        return false;
      }

      const parsedUser = JSON.parse(userData);

      const response = await API.put("/users/update-profile", {
        employeeId: parsedUser.employeeId,
        ...updatedFields,
      });

      const updatedUser = response.data.user;

      await AsyncStorage.setItem("user", JSON.stringify(updatedUser));

      setName(updatedUser.name);
      setEmployeeId(updatedUser.employeeId);
      setRole(updatedUser.role);
      setEmail(updatedUser.email);

      return true;
    } catch (error: any) {
      console.log("UPDATE ERROR:", error?.response?.data || error.message);
      Alert.alert("Error", error?.response?.data?.message || "Update failed");
      return false;
    }
  };

  const updateEmail = async () => {
    if (!newEmail.trim()) {
      Alert.alert("Enter new email");
      return;
    }

    const success = await updateUser({ email: newEmail });

    if (success) {
      setEditEmail(false);
      setNewEmail("");
      Alert.alert("Success", "Email updated successfully ✅");
    }
  };

  const updatePassword = async () => {
    if (!newPassword || !confirmPassword) {
      Alert.alert("Fill all fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Passwords do not match");
      return;
    }

    const success = await updateUser({ password: newPassword });

    if (success) {
      setEditPassword(false);
      setNewPassword("");
      setConfirmPassword("");
      Alert.alert("Success", "Password updated successfully ✅");
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem("user");
    await AsyncStorage.removeItem("token");
    router.replace("/");
  };

  const Card = ({ title, emoji, onPress }: any) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.85} onPress={onPress}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.cardText}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.wrapper}>
      <ImageBackground
       source={require("../../assets/images/b.jpeg")}
        style={styles.background}
        imageStyle={styles.imageStyle}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.welcome}>Welcome {name} 👋</Text>
            <Text style={styles.subTitle}>{role} Dashboard</Text>
          </View>

          <View style={styles.grid}>
            <Card title="Attendance" emoji="🕒" onPress={() => router.push("/staff/attendence")} />
            <Card title="CRM" emoji="📊" onPress={() => router.push("/staff/crm")} />
            <Card title="calander" emoji="📅" onPress={() => router.push("/staff/calender")} />
            <Card title="Leave" emoji="🌐" onPress={() => router.push("/staff/leave")} />
            <Card title="Profile" emoji="👤" onPress={() => setProfileModal(true)} />
            <Card title="Logout" emoji="🚪" onPress={logout} />
          </View>
        </ScrollView>
      </ImageBackground>

      {/* PROFILE MODAL */}
      <Modal visible={profileModal} animationType="slide" transparent>
        <View style={styles.modalWrapper}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>My Profile</Text>

            <Text style={styles.label}>Name</Text>
            <TextInput style={styles.input} value={name} editable={false} />

            <Text style={styles.label}>Employee ID</Text>
            <TextInput style={styles.input} value={employeeId} editable={false} />

            <Text style={styles.label}>Role</Text>
            <TextInput style={styles.input} value={role} editable={false} />

            {/* EMAIL */}
            <View style={styles.fieldRow}>
              <Text style={styles.label}>Email</Text>
              {!editEmail && (
                <TouchableOpacity onPress={() => setEditEmail(true)}>
                  <Text style={styles.updateBtn}>Update</Text>
                </TouchableOpacity>
              )}
            </View>

            <TextInput style={styles.input} value={email} editable={false} />

            {editEmail && (
              <>
                <TextInput
                  style={styles.input}
                  placeholder="New Email"
                  value={newEmail}
                  onChangeText={setNewEmail}
                />
                <TouchableOpacity style={styles.saveBtn} onPress={updateEmail}>
                  <Text style={styles.btnText}>Confirm</Text>
                </TouchableOpacity>
              </>
            )}

            {/* PASSWORD */}
            <View style={styles.fieldRow}>
              <Text style={styles.label}>Password</Text>
              {!editPassword && (
                <TouchableOpacity onPress={() => setEditPassword(true)}>
                  <Text style={styles.updateBtn}>Update</Text>
                </TouchableOpacity>
              )}
            </View>

            <TextInput style={styles.input} value="********" editable={false} />

            {editPassword && (
              <>
                <TextInput
                  style={styles.input}
                  placeholder="New Password"
                  secureTextEntry
                  value={newPassword}
                  onChangeText={setNewPassword}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Confirm Password"
                  secureTextEntry
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />
                <TouchableOpacity style={styles.saveBtn} onPress={updatePassword}>
                  <Text style={styles.btnText}>Confirm</Text>
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => {
                setEditEmail(false);
                setEditPassword(false);
                setProfileModal(false);
              }}
            >
              <Text style={styles.btnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  background: { flex: 1, width: "100%", height: "100%" },
  imageStyle: { resizeMode: "cover" },
  container: { flexGrow: 1, minHeight: height, padding: 25, paddingTop: 70 },
  header: { marginBottom: 35 },
  welcome: { fontSize: 28, fontWeight: "700" },
  subTitle: { fontSize: 16 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  card: {
    width: width > 900 ? "30%" : "48%",
    backgroundColor: "#fff",
    paddingVertical: 35,
    borderRadius: 20,
    marginBottom: 22,
    alignItems: "center",
  },
  emoji: { fontSize: 38 },
  cardText: { fontSize: 16, fontWeight: "600" },
  modalWrapper: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 20,
  },
  modalTitle: { fontSize: 22, fontWeight: "700", marginBottom: 20 },
  label: { fontSize: 16, marginBottom: 5 },
  input: { borderWidth: 1, padding: 12, marginBottom: 15, borderRadius: 8 },
  fieldRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  updateBtn: { color: "#2563eb", fontWeight: "600" },
  saveBtn: { backgroundColor: "#2563eb", padding: 14, borderRadius: 10, marginBottom: 10 },
  cancelBtn: { backgroundColor: "gray", padding: 14, borderRadius: 10, marginTop: 10 },
  btnText: { color: "#fff", textAlign: "center" },
});