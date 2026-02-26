import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
  Platform,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../../api/api";

interface Leave {
  _id: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
  remarks?: string;
}

export default function StaffLeave() {
  const [employeeId, setEmployeeId] = useState<string | null>(null);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [totalLeaveDays, setTotalLeaveDays] = useState(0);

  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);
  const [reason, setReason] = useState("Sick");

  // Load logged-in user
  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await AsyncStorage.getItem("user");
        if (userData) {
          const user = JSON.parse(userData);
          if (!user.employeeId) {
            Alert.alert("Error", "Logged-in user has no employeeId");
            return;
          }
          setEmployeeId(user.employeeId);
        } else {
          Alert.alert("Error", "User not found in storage");
        }
      } catch (err) {
        console.error(err);
        Alert.alert("Error", "Failed to load user data");
      }
    };
    loadUser();
  }, []);

  // Calculate days between two dates
  const calculateDays = (from: string, to: string) => {
    const fromDateObj = new Date(from);
    const toDateObj = new Date(to);
    const diffTime = toDateObj.getTime() - fromDateObj.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  // Fetch leave history
  const fetchLeaves = async () => {
    if (!employeeId) return;
    try {
      setLoading(true);
      const res = await API.get<Leave[]>(`/leaves/my/${employeeId}`);
      setLeaves(res.data);

      // Calculate total leave days
      const totalDays = res.data.reduce((acc, leave) => {
        return acc + calculateDays(leave.fromDate, leave.toDate);
      }, 0);
      setTotalLeaveDays(totalDays);
    } catch (err: any) {
      console.error(err);
      Alert.alert("Error", err.response?.data?.message || "Failed to fetch leaves");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (employeeId) fetchLeaves();
  }, [employeeId]);

  const applyLeave = async () => {
    if (!employeeId) return Alert.alert("Error", "Employee not found");
    if (!fromDate || !toDate || !reason) return Alert.alert("Error", "Please fill all fields");
    if (toDate < fromDate) return Alert.alert("Error", "To date cannot be before From date");

    try {
      setSubmitting(true);
      await API.post("/leaves", {
        employeeId,
        fromDate: fromDate.toISOString(),
        toDate: toDate.toISOString(),
        reason,
      });

      Alert.alert("Success", "Leave applied successfully!");
      setFromDate(null);
      setToDate(null);
      setReason("Sick");
      fetchLeaves();
    } catch (err: any) {
      console.error(err);
      Alert.alert("Error", err.response?.data?.message || "Failed to apply leave");
    } finally {
      setSubmitting(false);
    }
  };

  const renderLeave = ({ item }: { item: Leave }) => {
    const days = calculateDays(item.fromDate, item.toDate);
    const statusColor =
      item.status === "Approved" ? "#28a745" :
      item.status === "Rejected" ? "#dc3545" : "#ffc107";

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.date}>
            {new Date(item.fromDate).toDateString()} → {new Date(item.toDate).toDateString()}
          </Text>
          <Text style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            {item.status}
          </Text>
        </View>
        <Text style={styles.info}>Days: {days}</Text>
        <Text style={styles.info}>Reason: {item.reason}</Text>
        {item.remarks && <Text style={styles.info}>Remarks: {item.remarks}</Text>}
      </View>
    );
  };

  // Cross-platform date picker
  const renderDatePicker = (
    label: string,
    date: Date | null,
    setDate: (d: Date) => void,
    showPicker: boolean,
    setShowPicker: (b: boolean) => void
  ) => {
    if (Platform.OS === "web") {
      return (
        <div style={{ marginBottom: 10 }}>
          <label>{label}</label>
          <input
            type="date"
            value={date ? date.toISOString().substring(0, 10) : ""}
            onChange={(e) => setDate(new Date(e.target.value))}
            style={{ display: "block", padding: 10, borderRadius: 8, border: "1px solid #ccc", width: "100%", marginTop: 5 }}
          />
        </div>
      );
    }
    return (
      <>
        <TouchableOpacity onPress={() => setShowPicker(true)} style={styles.dateInput}>
          <Text>{date ? date.toDateString() : label}</Text>
        </TouchableOpacity>
        {showPicker && (
          <DateTimePicker
            value={date || new Date()}
            mode="date"
            display={Platform.OS === "android" ? "default" : "calendar"}
            onChange={(_, selectedDate) => {
              setShowPicker(Platform.OS === "ios");
              if (selectedDate) setDate(selectedDate);
            }}
          />
        )}
      </>
    );
  };

  if (!employeeId) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <Text>Please log in to view leave page</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Apply for Leave</Text>

      {renderDatePicker("Select From Date", fromDate, setFromDate, showFromPicker, setShowFromPicker)}
      {renderDatePicker("Select To Date", toDate, setToDate, showToPicker, setShowToPicker)}

      <View style={styles.pickerWrapper}>
        <Picker selectedValue={reason} onValueChange={setReason} style={styles.picker}>
          <Picker.Item label="Sick" value="Sick" />
          <Picker.Item label="Medical" value="Medical" />
          <Picker.Item label="Casual" value="Casual" />
          <Picker.Item label="Emergency" value="Emergency" />
        </Picker>
      </View>

      <TouchableOpacity style={styles.submitButton} onPress={applyLeave} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Apply Leave</Text>}
      </TouchableOpacity>

      {/* Leave Summary */}
      {leaves.length > 0 && (
        <View style={styles.summaryCard}>
          <Text style={styles.summaryText}>Total Leaves Taken: {totalLeaveDays} day{totalLeaveDays > 1 ? "s" : ""}</Text>
        </View>
      )}

      <Text style={[styles.title, { marginTop: 20 }]}>My Leave History</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#007bff" style={{ marginTop: 20 }} />
      ) : leaves.length === 0 ? (
        <Text style={styles.noLeaves}>No leave requests found.</Text>
      ) : (
        <FlatList
          data={leaves}
          keyExtractor={(item) => item._id}
          renderItem={renderLeave}
          scrollEnabled={false}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f5f7fa" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 12, textAlign: "center" },
  dateInput: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, marginBottom: 10, backgroundColor: "#fff" },
  pickerWrapper: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, overflow: "hidden", marginBottom: 10, backgroundColor: "#fff" },
  picker: { height: 50, width: "100%" },
  submitButton: { backgroundColor: "#007bff", padding: 14, borderRadius: 8, alignItems: "center", marginBottom: 20 },
  btnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 12, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  date: { fontSize: 16, fontWeight: "bold" },
  statusBadge: { color: "#fff", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, fontWeight: "bold" },
  info: { fontSize: 14, marginBottom: 2 },
  noLeaves: { textAlign: "center", marginTop: 20, color: "#6c757d", fontSize: 16 },
  summaryCard: { backgroundColor: "#e0f7fa", padding: 12, borderRadius: 8, marginBottom: 12, alignItems: "center" },
  summaryText: { fontSize: 16, fontWeight: "bold", color: "#00796b" },
});
