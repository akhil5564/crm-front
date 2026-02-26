import { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import API from "../../api/api";

interface Leave {
  _id: string;
  employeeId: string;
  employeeName: string; // Employee name included
  role: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: string;
  remarks: string;
}

export default function LeaveApproval() {
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [remarksMap, setRemarksMap] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const adminName = "Admin";

  // Fetch leaves from backend
  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const res = await API.get("/leaves");
      setLeaves(res.data);
    } catch (err: any) {
      Alert.alert("Error", err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  // Update remarks per leave
  const updateRemarks = (id: string, text: string) => {
    setRemarksMap((prev) => ({ ...prev, [id]: text }));
  };

  // Approve or reject leave
  const handleLeaveAction = async (id: string, action: "approve" | "reject") => {
    try {
      setUpdatingId(id);
      await API.put(`/leaves/${action}/${id}`, {
        remarks: remarksMap[id] || "",
        adminName,
      });
      Alert.alert("Success", `Leave ${action === "approve" ? "approved" : "rejected"}!`);
      fetchLeaves();
      setRemarksMap((prev) => ({ ...prev, [id]: "" })); // clear remark
    } catch (err: any) {
      Alert.alert("Error", err.response?.data?.message || err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const renderLeave = ({ item }: { item: Leave }) => {
    const isPending = item.status === "Pending";
    const isUpdating = updatingId === item._id;

    return (
      <View style={styles.card}>
        <Text style={styles.name}>{item.employeeName}</Text>
        <Text style={styles.info}>ID: {item.employeeId}</Text>
        <Text style={styles.info}>Role: {item.role}</Text>
        <Text style={styles.info}>
          Leave: {new Date(item.fromDate).toDateString()} to {new Date(item.toDate).toDateString()}
        </Text>
        <Text style={styles.info}>Reason: {item.reason}</Text>
        <Text style={styles.info}>Status: {item.status}</Text>
        {item.remarks ? <Text style={styles.info}>Remarks: {item.remarks}</Text> : null}

        {isPending && (
          <>
            <TextInput
              style={styles.input}
              placeholder="Enter remarks"
              value={remarksMap[item._id] || ""}
              onChangeText={(text) => updateRemarks(item._id, text)}
            />
            <View style={styles.row}>
              <TouchableOpacity
                style={[styles.button, styles.approve]}
                onPress={() => handleLeaveAction(item._id, "approve")}
                disabled={isUpdating}
              >
                {isUpdating ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Approve</Text>}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.reject]}
                onPress={() => handleLeaveAction(item._id, "reject")}
                disabled={isUpdating}
              >
                {isUpdating ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Reject</Text>}
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Leave Approval</Text>
      {leaves.length === 0 ? (
        <Text style={styles.noLeaves}>No leave requests found.</Text>
      ) : (
        <FlatList
          data={leaves}
          keyExtractor={(item) => item._id}
          renderItem={renderLeave}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f8f9fa" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 16, textAlign: "center" },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  name: { fontSize: 18, fontWeight: "bold", marginBottom: 4, color: "#007bff" }, // Highlight employee name
  info: { fontSize: 14, marginBottom: 2 },
  row: { flexDirection: "row", justifyContent: "flex-start", marginTop: 8 },
  button: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 6, marginRight: 10 },
  approve: { backgroundColor: "green" },
  reject: { backgroundColor: "red" },
  btnText: { color: "#fff", fontWeight: "bold" },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 8, marginTop: 8, borderRadius: 6 },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  noLeaves: { textAlign: "center", marginTop: 50, fontSize: 16, color: "#6c757d" },
});

