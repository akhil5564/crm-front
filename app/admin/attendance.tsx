import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../../api/api";

interface Attendance {
  _id: string;
  name: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  checkIn?: string;
  checkOut?: string;
  status?: "Present" | "Partial" | "Absent" | "Leave";
}

interface Employee {
  employeeId: string;
  name: string;
}

export default function AdminAttendanceInteractive() {
  const [attendanceData, setAttendanceData] = useState<Attendance[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const DAYS_RANGE = 30;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      const attRes = await API.get<Attendance[]>("/attendance/all", {
        headers: { Authorization: token || "" },
      });
      setAttendanceData(attRes.data);

      const empRes = await API.get<Employee[]>("/users", {
        headers: { Authorization: token || "" },
      });
      setEmployees(empRes.data);
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  // MARK ATTENDANCE INTERACTIVELY
  const markAttendance = async (
    employeeId: string,
    status: "Present" | "Partial" | "Absent"
  ) => {
    try {
      const token = await AsyncStorage.getItem("token");
      const now = new Date().toISOString();

      let payload: any = { employeeId, date: selectedDate, status };

      if (status === "Present" || status === "Partial") {
        payload.checkIn = now;

        // keep existing Check-Out if present
        const existingRecord = attendanceData.find(
          (r) =>
            r.employeeId === employeeId &&
            r.date.split("T")[0] === selectedDate
        );
        if (existingRecord?.checkOut) payload.checkOut = existingRecord.checkOut;
      } else if (status === "Absent") {
        payload.checkIn = null;
        payload.checkOut = null;
      }

      await API.put("/attendance/update", payload, {
        headers: { Authorization: token || "" },
      });

      // Update state locally for instant UI feedback
      setAttendanceData((prev) => {
        const otherRecords = prev.filter(
          (r) =>
            !(
              r.employeeId === employeeId &&
              r.date.split("T")[0] === selectedDate
            )
        );
        return [...otherRecords, { ...payload }];
      });
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Failed to update attendance");
    }
  };

  // SET CHECK-OUT INTERACTIVELY
  const setCheckOut = async (employeeId: string) => {
    try {
      const token = await AsyncStorage.getItem("token");
      const now = new Date().toISOString();

      await API.put(
        "/attendance/update",
        { employeeId, date: selectedDate, checkOut: now },
        { headers: { Authorization: token || "" } }
      );

      // Update state locally
      setAttendanceData((prev) =>
        prev.map((r) =>
          r.employeeId === employeeId && r.date.split("T")[0] === selectedDate
            ? { ...r, checkOut: now }
            : r
        )
      );
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Failed to update Check-Out");
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  // CALENDAR ROW
  const renderCalendarRow = () => {
    const today = new Date();
    const dates: string[] = [];
    for (let i = 0; i < DAYS_RANGE; i++) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      dates.push(d.toISOString().split("T")[0]);
    }

    return (
      <ScrollView horizontal style={{ marginBottom: 10 }}>
        {dates.map((date) => (
          <TouchableOpacity
            key={date}
            style={[
              styles.dayBox,
              { backgroundColor: selectedDate === date ? "#2563eb" : "#e5e7eb" },
            ]}
            onPress={() => setSelectedDate(date)}
          >
            <Text
              style={[
                styles.dayText,
                { color: selectedDate === date ? "#fff" : "#111827" },
              ]}
            >
              {date.split("-")[2]}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  const selectedDisplay = employees.map((emp) => {
    const record = attendanceData.find(
      (r) => r.employeeId === emp.employeeId && r.date.split("T")[0] === selectedDate
    );
    return {
      employeeId: emp.employeeId,
      name: emp.name,
      status: record?.status || "Absent",
      checkIn: record?.checkIn,
      checkOut: record?.checkOut,
    };
  });

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Admin Attendance</Text>
      {renderCalendarRow()}

      <FlatList
        data={selectedDisplay}
        keyExtractor={(item) => `${item.employeeId}-${selectedDate}`}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardName}>{item.name}</Text>

            <View style={{ flexDirection: "row", marginTop: 5 }}>
              {["Present", "Partial", "Absent"].map((statusOption) => (
                <TouchableOpacity
                  key={statusOption}
                  style={[
                    styles.statusBtn,
                    {
                      backgroundColor:
                        item.status === statusOption ? "#2563eb" : "#e5e7eb",
                    },
                  ]}
                  onPress={() =>
                    markAttendance(
                      item.employeeId,
                      statusOption as "Present" | "Partial" | "Absent"
                    )
                  }
                >
                  <Text
                    style={{
                      color: item.status === statusOption ? "#fff" : "#111827",
                      fontWeight: "600",
                    }}
                  >
                    {statusOption}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {item.checkIn && (
              <Text style={styles.infoText}>
                Check-In: {new Date(item.checkIn).toLocaleTimeString()}
              </Text>
            )}
            {item.checkOut && (
              <Text style={styles.infoText}>
                Check-Out: {new Date(item.checkOut).toLocaleTimeString()}
              </Text>
            )}

            {item.status !== "Absent" && (
              <TouchableOpacity
                style={styles.checkOutBtn}
                onPress={() => setCheckOut(item.employeeId)}
              >
                <Text style={{ color: "#fff", fontWeight: "600" }}>
                  Set Check-Out
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f9fafb" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 26, fontWeight: "700", color: "#111827", marginBottom: 15 },
  dayBox: {
    width: 50,
    height: 50,
    marginRight: 5,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },
  dayText: { fontWeight: "700" },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  cardName: { fontSize: 16, fontWeight: "600", color: "#111827", marginBottom: 5 },
  statusBtn: { padding: 8, borderRadius: 6, marginRight: 5 },
  infoText: { marginTop: 4, color: "#374151" },
  checkOutBtn: {
    marginTop: 8,
    backgroundColor: "red",
    padding: 8,
    borderRadius: 6,
    width: 120,
    alignItems: "center",
  },
});