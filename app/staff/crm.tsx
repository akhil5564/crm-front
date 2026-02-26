import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
  Modal,
  TextInput,
  ScrollView,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../../api/api";

interface Note {
  note: string;
  createdAt: string;
}

interface FollowUp {
  date: string;
  description: string;
}

interface Lead {
  _id?: string;
  name: string;
  email: string;
  phone?: string;
  employeeId: string;
  employeeName?: string;
  status: "New" | "Contacted" | "Follow-up" | "Won" | "Lost";
  notes: Note[];
  followUps: FollowUp[];
}

export default function StaffCRM() {

  const [leads, setLeads] = useState<Lead[]>([]);
  const [employeeId, setEmployeeId] = useState("");

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  const [note, setNote] = useState("");
  const [followDate, setFollowDate] = useState("");
  const [followDesc, setFollowDesc] = useState("");

  // ✅ Load logged-in staff
  useEffect(() => {

    const loadUser = async () => {

      const userData = await AsyncStorage.getItem("user");

      if (userData) {

        const user = JSON.parse(userData);

        setEmployeeId(user.employeeId);

        fetchLeads(user.employeeId);

      }

    };

    loadUser();

  }, []);

  // ✅ Fetch ONLY staff leads
  const fetchLeads = async (empId: string) => {

    try {

      const res = await API.get("/crm");

      const myLeads = res.data.filter(
        (lead: Lead) => lead.employeeId === empId
      );

      setLeads(myLeads);

    } catch (error) {

      Alert.alert("Error", "Failed to load leads");

    }

  };

  // ✅ Update status
  const updateStatus = async (leadId: string, status: Lead["status"]) => {

    try {

      await API.put(`/crm/${leadId}`, {
        status: status,
      });

      fetchLeads(employeeId);

    } catch {

      Alert.alert("Error updating status");

    }

  };

  // ✅ Add note
  const addNote = async () => {

    if (!selectedLead?._id) return;

    try {

      const updatedNotes = [
        ...selectedLead.notes,
        {
          note: note,
          createdAt: new Date().toISOString(),
        },
      ];

      await API.put(`/crm/${selectedLead._id}`, {
        notes: updatedNotes,
      });

      setNote("");
      setModalVisible(false);

      fetchLeads(employeeId);

    } catch {

      Alert.alert("Failed to add note");

    }

  };

  // ✅ Add follow-up
  const addFollowUp = async () => {

    if (!selectedLead?._id) return;

    try {

      const updatedFollowUps = [
        ...selectedLead.followUps,
        {
          date: followDate,
          description: followDesc,
        },
      ];

      await API.put(`/crm/${selectedLead._id}`, {
        followUps: updatedFollowUps,
      });

      setFollowDate("");
      setFollowDesc("");

      setModalVisible(false);

      fetchLeads(employeeId);

    } catch {

      Alert.alert("Failed to add follow-up");

    }

  };

  // UI
  return (

    <View style={styles.container}>

      <Text style={styles.title}>
        My Leads
      </Text>

      <FlatList
        data={leads}
        keyExtractor={(item) => item._id || ""}
        renderItem={({ item }) => (

          <View style={styles.card}>

            <Text>Name: {item.name}</Text>

            <Text>Email: {item.email}</Text>

            <Text>Phone: {item.phone}</Text>

            <Text>Status: {item.status}</Text>

            {/* Status buttons */}

            <View style={styles.row}>

              <TouchableOpacity
                style={styles.btn}
                onPress={() =>
                  updateStatus(item._id!, "Contacted")
                }
              >
                <Text style={styles.btnText}>Contacted</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.btn}
                onPress={() =>
                  updateStatus(item._id!, "Won")
                }
              >
                <Text style={styles.btnText}>Won</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.btn}
                onPress={() =>
                  updateStatus(item._id!, "Lost")
                }
              >
                <Text style={styles.btnText}>Lost</Text>
              </TouchableOpacity>

            </View>

            <TouchableOpacity
              style={styles.noteBtn}
              onPress={() => {
                setSelectedLead(item);
                setModalVisible(true);
              }}
            >
              <Text style={styles.btnText}>
                Add Note / Follow-up
              </Text>
            </TouchableOpacity>

          </View>

        )}
      />

      {/* Modal */}

      <Modal visible={modalVisible} animationType="slide">

        <ScrollView style={styles.modal}>

          <Text style={styles.title}>
            Add Note / Follow-up
          </Text>

          <TextInput
            placeholder="Note"
            style={styles.input}
            value={note}
            onChangeText={setNote}
          />

          <TouchableOpacity
            style={styles.btn}
            onPress={addNote}
          >
            <Text style={styles.btnText}>
              Save Note
            </Text>
          </TouchableOpacity>

          <TextInput
            placeholder="Follow-up Date"
            style={styles.input}
            value={followDate}
            onChangeText={setFollowDate}
          />

          <TextInput
            placeholder="Description"
            style={styles.input}
            value={followDesc}
            onChangeText={setFollowDesc}
          />

          <TouchableOpacity
            style={styles.btn}
            onPress={addFollowUp}
          >
            <Text style={styles.btnText}>
              Save Follow-up
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => setModalVisible(false)}
          >
            <Text style={styles.btnText}>
              Close
            </Text>
          </TouchableOpacity>

        </ScrollView>

      </Modal>

    </View>

  );

}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 20,
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },

  card: {
    backgroundColor: "#fff",
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
  },

  row: {
    flexDirection: "row",
    marginTop: 10,
  },

  btn: {
    backgroundColor: "#2563eb",
    padding: 10,
    marginRight: 5,
    borderRadius: 6,
  },

  noteBtn: {
    backgroundColor: "#10b981",
    padding: 10,
    marginTop: 10,
    borderRadius: 6,
  },

  cancelBtn: {
    backgroundColor: "#ef4444",
    padding: 10,
    marginTop: 10,
    borderRadius: 6,
  },

  btnText: {
    color: "#fff",
  },

  modal: {
    padding: 20,
  },

  input: {
    borderWidth: 1,
    padding: 10,
    marginBottom: 10,
  },

});
