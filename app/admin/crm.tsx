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
  ScrollView,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import API from "../../api/api";

interface User {
  _id?: string;
  employeeId: string;
  name: string;
  email: string;
  role: string;
}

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
  createdAt?: string;
}

export default function CRM() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);

  const [form, setForm] = useState<Lead>({
    name: "",
    email: "",
    phone: "",
    employeeId: "",
    status: "New",
    notes: [],
    followUps: [],
  });

  // Fetch leads
  const fetchLeads = async () => {
    try {
      const res = await API.get<Lead[]>("/crm");
      setLeads(res.data);
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Could not fetch leads");
    }
  };

  // Fetch employees
  const fetchEmployees = async () => {
    try {
      const res = await API.get<User[]>("/users");
      setEmployees(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLeads();
    fetchEmployees();
  }, []);

  // Save lead
  const saveLead = async () => {
    if (!form.name || !form.email || !form.employeeId) {
      Alert.alert("Validation", "Name, Email, and Employee are required");
      return;
    }

    try {
      if (editingLead && editingLead._id) {
        await API.put(`/crm/${editingLead._id}`, form);
        Alert.alert("Lead updated");
      } else {
        await API.post("/crm", form);
        Alert.alert("Lead created");
      }

      setModalVisible(false);
      setEditingLead(null);
      setForm({
        name: "",
        email: "",
        phone: "",
        employeeId: "",
        status: "New",
        notes: [],
        followUps: [],
      });
      fetchLeads();
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Could not save lead");
    }
  };

  const deleteLead = (id?: string) => {
  if (!id) return;

  const isWeb = typeof window !== "undefined" && window.confirm;

  if (isWeb) {
    // Web browser
    const confirmed = window.confirm("Are you sure you want to delete this lead?");
    if (confirmed) handleDelete(id);
  } else {
    // Mobile
    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to delete this lead?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Yes", onPress: () => handleDelete(id) },
      ],
      { cancelable: true }
    );
  }
};


  const handleDelete = async (id: string) => {
    try {
      // Correct
       await API.delete(`/crm/${id}`); 

      setLeads((prev) => prev.filter((lead) => lead._id !== id));
      Alert.alert("Lead deleted successfully");
    } catch (err: any) {
      console.error(err);
      Alert.alert("Failed to delete lead", err.message);
    }
  };

  const editLead = (lead: Lead) => {
    setEditingLead(lead);
    setForm(lead);
    setModalVisible(true);
  };

  // ✅ Add note dynamically
  const addNote = () => {
    setForm({ ...form, notes: [...form.notes, { note: "", createdAt: new Date().toISOString() }] });
  };

  const updateNote = (index: number, text: string) => {
    const newNotes = [...form.notes];
    newNotes[index].note = text;
    setForm({ ...form, notes: newNotes });
  };

  const removeNote = (index: number) => {
    const newNotes = [...form.notes];
    newNotes.splice(index, 1);
    setForm({ ...form, notes: newNotes });
  };

  // ✅ Add follow-up dynamically
  const addFollowUp = () => {
    setForm({ ...form, followUps: [...form.followUps, { date: "", description: "" }] });
  };

  const updateFollowUp = (index: number, field: "date" | "description", value: string) => {
    const newFollowUps = [...form.followUps];
    newFollowUps[index][field] = value;
    setForm({ ...form, followUps: newFollowUps });
  };

  const removeFollowUp = (index: number) => {
    const newFollowUps = [...form.followUps];
    newFollowUps.splice(index, 1);
    setForm({ ...form, followUps: newFollowUps });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Manage Leads</Text>

      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => {
          setEditingLead(null);
          setModalVisible(true);
        }}
      >
        <Text style={styles.btnText}>+ Add Lead</Text>
      </TouchableOpacity>

      <FlatList
        data={leads}
        keyExtractor={(item) => item._id || ""}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardText}>Name: {item.name}</Text>
            <Text style={styles.cardText}>Email: {item.email}</Text>
            <Text style={styles.cardText}>Phone: {item.phone || "-"}</Text>
            <Text style={styles.cardText}>Employee: {item.employeeName || item.employeeId}</Text>
            <Text style={styles.cardText}>Status: {item.status}</Text>

            <Text style={[styles.subTitle]}>Notes:</Text>
            {item.notes?.map((n, i) => (
              <Text key={i} style={styles.noteText}>- {n.note}</Text>
            ))}

            <Text style={[styles.subTitle]}>Follow-ups:</Text>
            {item.followUps?.map((f, i) => (
              <Text key={i} style={styles.noteText}>
                - {f.date} | {f.description}
              </Text>
            ))}

            <View style={styles.row}>
              <TouchableOpacity style={styles.editBtn} onPress={() => editLead(item)}>
                <Text style={styles.btnText}>Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteLead(item._id)}>
                <Text style={styles.btnText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {/* Modal */}
      <Modal visible={modalVisible} animationType="slide">
        <ScrollView style={styles.modal}>
          <Text style={styles.title}>{editingLead ? "Edit Lead" : "Add Lead"}</Text>

          <TextInput placeholder="Name" style={styles.input} value={form.name} onChangeText={(t) => setForm({ ...form, name: t })} />
          <TextInput placeholder="Email" style={styles.input} value={form.email} onChangeText={(t) => setForm({ ...form, email: t })} />
          <TextInput placeholder="Phone" style={styles.input} value={form.phone} onChangeText={(t) => setForm({ ...form, phone: t })} />

          {/* Employee */}
          <View style={styles.dropdown}>
            <Picker selectedValue={form.employeeId} onValueChange={(v) => setForm({ ...form, employeeId: v })}>
              <Picker.Item label="Select Employee" value="" />
              {employees.map((emp) => (
                <Picker.Item key={emp._id} label={`${emp.name} (${emp.employeeId})`} value={emp.employeeId} />
              ))}
            </Picker>
          </View>

          {/* Status */}
          <View style={styles.dropdown}>
            <Picker
              selectedValue={form.status}
              onValueChange={(v) => setForm({ ...form, status: v as Lead["status"] })}
            >
              <Picker.Item label="New" value="New" />
              <Picker.Item label="Contacted" value="Contacted" />
              <Picker.Item label="Follow-up" value="Follow-up" />
              <Picker.Item label="Won" value="Won" />
              <Picker.Item label="Lost" value="Lost" />
            </Picker>
          </View>

          {/* Notes Section */}
          <Text style={styles.sectionTitle}>Notes</Text>
          {form.notes.map((n, i) => (
            <View key={i} style={styles.noteRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Note"
                value={n.note}
                onChangeText={(t) => updateNote(i, t)}
              />
              <TouchableOpacity onPress={() => removeNote(i)} style={styles.deleteSmallBtn}>
                <Text style={styles.btnText}>X</Text>
              </TouchableOpacity>
            </View>
          ))}
          <TouchableOpacity style={styles.addSmallBtn} onPress={addNote}>
            <Text style={styles.btnText}>+ Add Note</Text>
          </TouchableOpacity>

          {/* Follow-ups Section */}
          <Text style={styles.sectionTitle}>Follow-ups</Text>
          {form.followUps.map((f, i) => (
            <View key={i} style={styles.noteRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Date (YYYY-MM-DD)"
                value={f.date}
                onChangeText={(t) => updateFollowUp(i, "date", t)}
              />
              <TextInput
                style={[styles.input, { flex: 2 }]}
                placeholder="Description"
                value={f.description}
                onChangeText={(t) => updateFollowUp(i, "description", t)}
              />
              <TouchableOpacity onPress={() => removeFollowUp(i)} style={styles.deleteSmallBtn}>
                <Text style={styles.btnText}>X</Text>
              </TouchableOpacity>
            </View>
          ))}
          <TouchableOpacity style={styles.addSmallBtn} onPress={addFollowUp}>
            <Text style={styles.btnText}>+ Add Follow-up</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.saveBtn} onPress={saveLead}>
            <Text style={styles.btnText}>{editingLead ? "Update" : "Save"}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
            <Text style={styles.btnText}>Cancel</Text>
          </TouchableOpacity>
        </ScrollView>
      </Modal>
    </View>
  );
}

// Styles (keeping your color scheme)
const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f0f4f8" },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 20, color: "#1e3a8a" },
  addBtn: { backgroundColor: "#3b82f6", padding: 16, borderRadius: 12, marginBottom: 20, shadowColor: "#000", shadowOpacity: 0.2, shadowOffset: { width: 0, height: 2 }, shadowRadius: 4, elevation: 4 },
  card: { backgroundColor: "#fff", padding: 18, borderRadius: 12, marginBottom: 12, shadowColor: "#000", shadowOpacity: 0.1, shadowOffset: { width: 0, height: 2 }, shadowRadius: 6, elevation: 3 },
  cardText: { fontSize: 16, marginBottom: 4, color: "#1f2937" },
  row: { flexDirection: "row", marginTop: 12, justifyContent: "flex-end" },
  editBtn: { backgroundColor: "#10b981", paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, marginRight: 10, shadowColor: "#000", shadowOpacity: 0.15, shadowOffset: { width: 0, height: 1 }, shadowRadius: 3, elevation: 2 },
  deleteBtn: { backgroundColor: "#ef4444", paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, shadowColor: "#000", shadowOpacity: 0.15, shadowOffset: { width: 0, height: 1 }, shadowRadius: 3, elevation: 2 },
  saveBtn: { backgroundColor: "#3b82f6", padding: 16, borderRadius: 12, marginTop: 12, shadowColor: "#000", shadowOpacity: 0.2, shadowOffset: { width: 0, height: 2 }, shadowRadius: 4, elevation: 3 },
  cancelBtn: { backgroundColor: "#9ca3af", padding: 16, borderRadius: 12, marginTop: 10 },
  btnText: { color: "#fff", fontWeight: "bold", textAlign: "center", fontSize: 16 },
  modal: { flex: 1, padding: 24, backgroundColor: "#f0f4f8" },
  input: { borderWidth: 1, padding: 14, marginBottom: 12, borderRadius: 10, backgroundColor: "#fff", borderColor: "#d1d5db", fontSize: 16 },
  dropdown: { borderWidth: 1, borderRadius: 10, marginBottom: 12, backgroundColor: "#fff", borderColor: "#d1d5db" },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginTop: 12, marginBottom: 6, color: "#1e3a8a" },
  noteRow: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  deleteSmallBtn: { backgroundColor: "#ef4444", padding: 10, borderRadius: 8, marginLeft: 6 },
  addSmallBtn: { backgroundColor: "#3b82f6", padding: 12, borderRadius: 8, marginBottom: 12, alignItems: "center" },
  subTitle: { fontWeight: "bold", marginTop: 8, color: "#1e3a8a" },
  noteText: { fontSize: 14, color: "#374151", marginLeft: 6 },
});
