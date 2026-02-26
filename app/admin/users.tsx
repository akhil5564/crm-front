import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
  Modal,
} from "react-native";

import { Picker } from "@react-native-picker/picker";
import API from "../../api/api";


// ✅ Type definition
interface User {
  _id?: string;
  employeeId: string;
  name: string;
  email: string;
  password: string;
  role: string;
}

export default function ManageUsers() {

  const [users, setUsers] = useState<User[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [form, setForm] = useState<User>({
    employeeId: "",
    name: "",
    email: "",
    password: "",
    role: "Staff",
  });

  useEffect(() => {
    fetchUsers();
  }, []);


  // ✅ FETCH USERS
  const fetchUsers = async () => {
    try {
      const res = await API.get("/users");
      setUsers(res.data);
    } catch (error) {
      Alert.alert("Error fetching users");
    }
  };


  // ✅ SAVE USER
  const saveUser = async () => {

    try {

      if (editingUser && editingUser._id) {

        await API.put(`/users/${editingUser._id}`, form);

        Alert.alert("User updated");

      } else {

        await API.post("/users", form);

        Alert.alert("User added");

      }

      setModalVisible(false);
      setEditingUser(null);

      setForm({
        employeeId: "",
        name: "",
        email: "",
        password: "",
        role: "Staff",
      });

      fetchUsers();

    } catch (error) {
      Alert.alert("Error saving user");
    }

  };


  // ✅ DELETE USER
  // ✅ DELETE USER
// ✅ DELETE USER
// ✅ DELETE USER
const deleteUser = (id?: string) => {
  if (!id) return;

  const isWeb = typeof window !== "undefined" && window.confirm;

  if (isWeb) {
    // For web browser
    const confirmed = window.confirm("Are you sure you want to delete this user?");
    if (confirmed) handleDelete(id);
  } else {
    // For mobile
    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to delete this user?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Yes", onPress: () => handleDelete(id) },
      ],
      { cancelable: true }
    );
  }
};


// ✅ Separate async function to delete
const handleDelete = async (id: string) => {
  try {
    console.log("Sending delete request for ID:", id);
    const res = await API.delete(`/users/${id}`);
    console.log("Delete response:", res.data);

    setUsers((prev) => prev.filter((user) => user._id !== id));
    Alert.alert("User deleted successfully");
  } catch (err: any) {
    console.log("Delete error:", err.response?.data || err.message);
    Alert.alert(
      "Failed to delete user",
      err.response?.data?.message || err.message
    );
  }
};



  // ✅ EDIT USER
  const editUser = (user: User) => {

    setEditingUser(user);

    setForm(user);

    setModalVisible(true);

  };


  // ✅ UI
  return (

    <View style={styles.container}>

      <Text style={styles.title}>Manage Users</Text>

      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => {
          setEditingUser(null);
          setModalVisible(true);
        }}
      >
        <Text style={styles.btnText}>+ Add User</Text>
      </TouchableOpacity>


      <FlatList
        data={users}
        keyExtractor={(item) => item._id || ""}
        renderItem={({ item }) => (

          <View style={styles.card}>

            <Text style={styles.cardText}>ID: {item.employeeId}</Text>
            <Text style={styles.cardText}>Name: {item.name}</Text>
            <Text style={styles.cardText}>Email: {item.email}</Text>
            <Text style={styles.cardText}>Role: {item.role}</Text>

            <View style={styles.row}>

              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => editUser(item)}
              >
                <Text style={styles.btnText}>Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity
  style={styles.deleteBtn}
  onPress={() => {
    console.log("Delete button pressed for id:", item._id);
    deleteUser(item._id || "");
  }}
>
  <Text style={styles.btnText}>Delete</Text>
</TouchableOpacity>


            </View>

          </View>

        )}
      />


      {/* MODAL */}

      <Modal visible={modalVisible} animationType="slide">

        <View style={styles.modal}>

          <Text style={styles.title}>
            {editingUser ? "Edit User" : "Add User"}
          </Text>

          <TextInput
            placeholder="Employee ID"
            value={form.employeeId}
            onChangeText={(text) =>
              setForm({ ...form, employeeId: text })
            }
            style={styles.input}
          />

          <TextInput
            placeholder="Name"
            value={form.name}
            onChangeText={(text) =>
              setForm({ ...form, name: text })
            }
            style={styles.input}
          />

          <TextInput
            placeholder="Email"
            value={form.email}
            onChangeText={(text) =>
              setForm({ ...form, email: text })
            }
            style={styles.input}
          />

          <TextInput
            placeholder="Password"
            value={form.password}
            onChangeText={(text) =>
              setForm({ ...form, password: text })
            }
            style={styles.input}
          />


          {/* ROLE DROPDOWN */}

          <View style={styles.dropdown}>

            <Picker
              selectedValue={form.role}
              onValueChange={(value) =>
                setForm({ ...form, role: value })
              }
            >
              <Picker.Item label="Staff" value="Staff" />
              <Picker.Item label="Manager" value="Manager" />
              <Picker.Item label="Admin" value="Admin" />
            </Picker>

          </View>


          <TouchableOpacity
            style={styles.saveBtn}
            onPress={saveUser}
          >
            <Text style={styles.btnText}>
              {editingUser ? "Update" : "Save"}
            </Text>
          </TouchableOpacity>


          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => setModalVisible(false)}
          >
            <Text style={styles.btnText}>Cancel</Text>
          </TouchableOpacity>

        </View>

      </Modal>

    </View>

  );

}


// ✅ Styles

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f1f5f9",
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 15,
  },

  addBtn: {
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 10,
    marginBottom: 15,
  },

  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 3,
  },

  cardText: {
    fontSize: 16,
    marginBottom: 3,
  },

  row: {
    flexDirection: "row",
    marginTop: 10,
  },

  editBtn: {
    backgroundColor: "#16a34a",
    padding: 10,
    borderRadius: 6,
    marginRight: 10,
  },

  deleteBtn: {
    backgroundColor: "#dc2626",
    padding: 10,
    borderRadius: 6,
  },

  saveBtn: {
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 10,
    marginTop: 10,
  },

  cancelBtn: {
    backgroundColor: "gray",
    padding: 14,
    borderRadius: 10,
    marginTop: 10,
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center",
  },

  modal: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
  },

  input: {
    borderWidth: 1,
    padding: 12,
    marginBottom: 10,
    borderRadius: 8,
    backgroundColor: "#fff",
  },

  dropdown: {
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: "#fff",
  },

});
